export class Minimap {
  constructor(canvas, config = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.bounds = config.bounds ?? { minX: -24, maxX: 24, minZ: -24, maxZ: 24 };
    this.features = config.features ?? []; // { type: 'house'|'porch'|'driveway'|'walkway'|'patio'|'tree'|'fence', ... }
    this.onTeleport = config.onTeleport ?? null;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.size = config.size ?? 168;
    this.canvas.width = this.size * this.dpr;
    this.canvas.height = this.size * this.dpr;
    this.canvas.style.width = `${this.size}px`;
    this.canvas.style.height = `${this.size}px`;

    if (this.onTeleport) {
      this.canvas.style.cursor = 'pointer';
      this.canvas.title = 'Click anywhere on map to walk there';
      this.canvas.addEventListener('click', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const wx = this.bounds.minX + nx * (this.bounds.maxX - this.bounds.minX);
        const wz = this.bounds.minZ + ny * (this.bounds.maxZ - this.bounds.minZ);
        this.onTeleport(wx, wz);
      });
    }
  }

  setConfig(config) {
    if (config.bounds) this.bounds = config.bounds;
    if (config.features) this.features = config.features;
  }

  worldToCanvas(wx, wz) {
    const pad = 10;
    const usable = this.size - pad * 2;
    const nx = (wx - this.bounds.minX) / (this.bounds.maxX - this.bounds.minX);
    const nz = (wz - this.bounds.minZ) / (this.bounds.maxZ - this.bounds.minZ);
    return {
      x: pad + nx * usable,
      y: pad + nz * usable,
    };
  }

  draw(playerX, playerZ, playerYaw, mode = 'walk') {
    const ctx = this.ctx;
    const s = this.size;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Background lawn
    ctx.fillStyle = '#233427';
    ctx.fillRect(0, 0, s, s);

    // Subtle lot border
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, s - 16, s - 16);

    const scaleX = (s - 20) / (this.bounds.maxX - this.bounds.minX);
    const scaleZ = (s - 20) / (this.bounds.maxZ - this.bounds.minZ);

    const drawRect = (f, fill, stroke) => {
      const p = this.worldToCanvas(f.x - f.w / 2, f.z - f.d / 2);
      ctx.fillStyle = fill;
      ctx.fillRect(p.x, p.y, f.w * scaleX, f.d * scaleZ);
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x, p.y, f.w * scaleX, f.d * scaleZ);
      }
    };

    // Pass 1: ground surfaces
    for (const f of this.features) {
      if (f.type === 'street') drawRect(f, '#373c44');
      else if (f.type === 'roadCurve' && f.points && f.points.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#373c44';
        ctx.lineWidth = Math.max(4, (f.width ?? 4.6) * ((scaleX + scaleZ) * 0.5));
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        f.points.forEach((pt, idx) => {
          const cp = this.worldToCanvas(pt.x, pt.z);
          if (idx === 0) ctx.moveTo(cp.x, cp.y);
          else ctx.lineTo(cp.x, cp.y);
        });
        ctx.stroke();
        ctx.restore();
      }
      else if (f.type === 'driveway') drawRect(f, '#585e67');
      else if (f.type === 'walkway') drawRect(f, '#797f85');
      else if (f.type === 'patio') drawRect(f, '#8b7b6b');
      else if (f.type === 'porch') drawRect(f, '#a08c75', 'rgba(255,255,255,0.2)');
    }

    // Pass 2: house structures
    for (const f of this.features) {
      if (f.type === 'house') {
        drawRect(f, '#d7cbb9', '#ffffff');
      } else if (f.type === 'garage') {
        drawRect(f, '#c4b8a6', '#e8e0d4');
      }
    }

    // Pass 3: fences & trees
    for (const f of this.features) {
      if (f.type === 'fence') {
        const p1 = this.worldToCanvas(f.x1, f.z1);
        const p2 = this.worldToCanvas(f.x2, f.z2);
        ctx.strokeStyle = '#b48f62';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      } else if (f.type === 'tree') {
        const p = this.worldToCanvas(f.x, f.z);
        ctx.fillStyle = 'rgba(56, 134, 68, 0.78)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2.6, (f.r ?? 1.4) * scaleX), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Player FOV cone & dot
    const pp = this.worldToCanvas(playerX, playerZ);
    const dirX = -Math.sin(playerYaw);
    const dirZ = -Math.cos(playerYaw);
    const angle = Math.atan2(dirZ, dirX);

    if (mode === 'walk') {
      ctx.save();
      ctx.translate(pp.x, pp.y);
      ctx.rotate(angle);
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      grad.addColorStop(0, 'rgba(255, 224, 130, 0.52)');
      grad.addColorStop(1, 'rgba(255, 224, 130, 0.0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 26, -0.52, 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = mode === 'walk' ? '#ffd166' : '#64d2ff';
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#11161b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // True-North directional compass badge (+X right = True North, +Z down = East)
    const cx = s - 22;
    const cy = 22;
    ctx.fillStyle = 'rgba(15, 20, 26, 0.78)';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Red-tipped compass needle pointing right (+X = North, 2° CCW to true North)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-2 * (Math.PI / 180));
    // Red North arrowhead pointing right
    ctx.fillStyle = '#ef5b4f';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(1, -3.2);
    ctx.lineTo(2.4, 0);
    ctx.lineTo(1, 3.2);
    ctx.closePath();
    ctx.fill();
    // Subtle silver South tail pointing left
    ctx.fillStyle = 'rgba(220, 230, 240, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(-1, -2.6);
    ctx.lineTo(-2.2, 0);
    ctx.lineTo(-1, 2.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#f4f6f8';
    ctx.font = '700 8px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', cx + 4.5, cy - 7.5);

    ctx.restore();
  }
}
