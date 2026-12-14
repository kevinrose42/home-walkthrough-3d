import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isSRGB = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Vertical grooved T1-11 siding with paired bump map for realistic vertical grooves & woodgrain.
 */
export function createVerticalT11PBR(baseHex = '#b2bdd0', grooves = 12, repeatX = 1, repeatY = 1) {
  const c = makeCanvas(512, 512);
  const b = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(1101);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#c8c8c8';
  bctx.fillRect(0, 0, 512, 512);

  const gw = 512 / grooves;
  for (let i = 0; i < grooves; i++) {
    const x = i * gw;
    // Slight plank-to-plank tonal variation
    const delta = (rng() - 0.5) * 0.05;
    ctx.fillStyle = delta > 0 ? `rgba(255,255,255,${delta})` : `rgba(20,28,42,${-delta})`;
    ctx.fillRect(x, 0, gw, 512);

    // Subtle vertical & arched cathedral cedar grain streaks (v2_13s_entry.jpg, v2_58s_hvac.jpg!)
    for (let k = 0; k < 28; k++) {
      const gx = x + 4 + rng() * (gw - 8);
      const bright = rng() > 0.5;
      ctx.strokeStyle = bright ? 'rgba(255,255,255,0.052)' : 'rgba(26,34,48,0.068)';
      ctx.lineWidth = 1 + rng() * 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + (rng() - 0.5) * 6, 170, gx + (rng() - 0.5) * 6, 340, gx + (rng() - 0.5) * 4, 512);
      ctx.stroke();

      bctx.strokeStyle = bright ? 'rgba(244,244,244,0.26)' : 'rgba(128,128,128,0.26)';
      bctx.lineWidth = 1.3;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      bctx.lineTo(gx + (rng() - 0.5) * 4, 512);
      bctx.stroke();
    }

    // Crisp recessed T1-11 vertical groove
    ctx.fillStyle = 'rgba(22, 30, 44, 0.46)';
    ctx.fillRect(x, 0, 3.8, 512);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.fillRect(x + 3.8, 0, 1.8, 512);

    bctx.fillStyle = '#101010';
    bctx.fillRect(x, 0, 4.2, 512);
    bctx.fillStyle = '#f2f2f2';
    bctx.fillRect(x + 4.2, 0, 2.0, 512);
  }
  // Subtle horizontal 8-ft T1-11 sheet Z-flashing butt-joint seam visible across wall stories (f_028.jpg, f_029.jpg!)
  ctx.fillStyle = 'rgba(22, 28, 40, 0.22)';
  ctx.fillRect(0, 254, 512, 2.5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(0, 256.5, 512, 1.5);
  bctx.fillStyle = '#484848';
  bctx.fillRect(0, 254, 512, 2.5);

  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Architectural charcoal composition shingles with layered tabs, mineral granules, moss hints, and bump map.
 */
export function createShinglePBR(repeatX = 1, repeatY = 1) {
  const c = makeCanvas(512, 512);
  const b = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(707);

  const colors = ['#434853', '#3a3f4a', '#4d525e', '#353a44', '#464c58'];
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 12;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    let x = -(r % 2) * 34;
    while (x < 512) {
      const w = 46 + Math.floor(rng() * 38);
      const col = colors[Math.floor(rng() * colors.length)];
      const thickTab = rng() > 0.45;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w - 2, rh - 2);

      // Architectural laminated shadow & height step
      const bv = thickTab ? 215 : 145;
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, y, w - 2, rh - 3);

      // Mineral granules
      for (let g = 0; g < 65; g++) {
        const gx = x + rng() * (w - 3);
        const gy = y + rng() * (rh - 4);
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(10,12,16,0.14)';
        ctx.fillRect(gx, gy, 2, 2);
        bctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(40,40,40,0.2)';
        bctx.fillRect(gx, gy, 2, 2);
      }

      // Subtle forest redwood roof moss specks
      if (rng() < 0.18) {
        ctx.fillStyle = 'rgba(78, 96, 56, 0.22)';
        ctx.fillRect(x + rng() * 14, y + rh - 10, 12 + rng() * 16, 7);
      }

      // Deep shadow line under shingle course
      ctx.fillStyle = 'rgba(10,12,16,0.45)';
      ctx.fillRect(x, y + rh - 4.5, w, 4.5);
      bctx.fillStyle = '#181818';
      bctx.fillRect(x, y + rh - 4.5, w, 4.5);
      bctx.fillStyle = '#303030';
      bctx.fillRect(x + w - 2, y, 2, rh);

      x += w;
    }
  }

  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Stamped Ashlar Slate concrete pavers with realistic mortar relief & subtle organic weathering.
 */
export function createStampedPaverPBR(repeatX = 1, repeatY = 1) {
  const c = makeCanvas(512, 512);
  const b = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(1202);

  ctx.fillStyle = '#4e4b43';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#1c1c1c';
  bctx.fillRect(0, 0, 512, 512);

  const stones = [
    [0, 0, 168, 128], [168, 0, 174, 128], [342, 0, 170, 128],
    [0, 128, 124, 128], [124, 128, 196, 128], [320, 128, 192, 128],
    [0, 256, 204, 128], [204, 256, 136, 128], [340, 256, 172, 128],
    [0, 384, 152, 128], [152, 384, 182, 128], [334, 384, 178, 128],
  ];
  // Authentic weathered California stamped Ashlar slate concrete tones (warm buff-taupe & slate-grey, not stark white!)
  const palette = ['#9d998d', '#928e83', '#a5a195', '#88847a', '#969287', '#8d897f'];

  for (const [x, y, w, h] of stones) {
    ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    bctx.fillStyle = '#d4d4d4';
    bctx.fillRect(x + 4, y + 4, w - 8, h - 8);

    // Slate stone surface undulation & organic rainwater mottling
    for (let i = 0; i < 18; i++) {
      const sx = x + 8 + rng() * (w - 16);
      const sy = y + 8 + rng() * (h - 16);
      const sr = 12 + rng() * 34;
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      g.addColorStop(0, rng() > 0.45 ? 'rgba(235,230,218,0.1)' : 'rgba(48,44,36,0.13)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

      const bg = bctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      bg.addColorStop(0, rng() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(86,86,86,0.22)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = bg;
      bctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    }

    // Fine aggregate & subtle stone bevel highlight
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(240,236,226,0.07)' : 'rgba(32,30,24,0.1)';
      ctx.fillRect(x + 5 + rng() * (w - 10), y + 5 + rng() * (h - 10), 2.5, 2.5);
    }
    ctx.strokeStyle = 'rgba(240,235,222,0.18)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
  }

  // Subtle diagonal concrete expansion/control joint groove visible across driveway pavers (v3_150s_dino.jpg, f_32_290s.jpg!)
  ctx.strokeStyle = 'rgba(42, 40, 36, 0.34)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();
  bctx.strokeStyle = '#141414';
  bctx.lineWidth = 3.5;
  bctx.beginPath();
  bctx.moveTo(0, 256);
  bctx.lineTo(512, 256);
  bctx.stroke();

  // Subtle moss tint in random grout joints + tiny scattered redwood twigs/leaves
  for (let i = 0; i < 26; i++) {
    const my = Math.floor(rng() * 4) * 128;
    const mx = rng() * 460;
    ctx.fillStyle = 'rgba(66, 84, 44, 0.30)';
    ctx.fillRect(mx, my - 2, 22 + rng() * 35, 5);
  }
  for (let i = 0; i < 32; i++) {
    ctx.save();
    ctx.translate(rng() * 512, rng() * 512);
    ctx.rotate(rng() * Math.PI);
    ctx.fillStyle = rng() > 0.5 ? 'rgba(84, 62, 42, 0.44)' : 'rgba(104, 82, 54, 0.38)';
    ctx.fillRect(-5, -1, 10 + rng() * 6, 2);
    ctx.restore();
  }

  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Reddish-brown cedar/redwood backyard deck planks with paired bump map.
 */
export function createDeckWoodPBR(repeatX = 5, repeatY = 3) {
  const c = makeCanvas(512, 512);
  const b = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(1303);

  const planks = 10;
  const ph = 512 / planks;
  const colors = ['#9a6754', '#8e5d4b', '#a4705c', '#855645', '#956350'];

  ctx.fillStyle = '#2c1b14';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.fillRect(0, y + 2.5, 512, ph - 5);
    bctx.fillStyle = '#d0d0d0';
    bctx.fillRect(0, y + 2.5, 512, ph - 5);

    // Subtle butt-joint seam + paired stainless/dark deck screw indentations along joist lines
    const jx = (i * 173 + 90) % 440 + 36;
    ctx.fillStyle = '#2d1b14';
    ctx.fillRect(jx, y + 2, 2.5, ph - 4);
    bctx.fillStyle = '#202020';
    bctx.fillRect(jx, y + 2, 2.5, ph - 4);
    for (const sx of [64, 192, 320, 448]) {
      for (const syOff of [ph * 0.24, ph * 0.76]) {
        ctx.fillStyle = 'rgba(34, 22, 16, 0.55)';
        ctx.beginPath();
        ctx.arc(sx, y + syOff, 1.8, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = '#383838';
        bctx.beginPath();
        bctx.arc(sx, y + syOff, 2.0, 0, Math.PI * 2);
        bctx.fill();
      }
    }

    for (let k = 0; k < 28; k++) {
      const gy = y + 4 + rng() * (ph - 8);
      const bright = rng() > 0.5;
      ctx.strokeStyle = bright ? 'rgba(255,220,195,0.07)' : 'rgba(35,18,10,0.1)';
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(512, gy + (rng() - 0.5) * 3);
      ctx.stroke();

      bctx.strokeStyle = bright ? 'rgba(245,245,245,0.2)' : 'rgba(120,120,120,0.25)';
      bctx.beginPath();
      bctx.moveTo(0, gy);
      bctx.lineTo(512, gy + (rng() - 0.5) * 3);
      bctx.stroke();
    }
  }

  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Weathered horizontal retaining wall timbers with bump map.
 */
export function createRetainingWallPBR(repeatX = 1, repeatY = 1) {
  const c = makeCanvas(512, 512);
  const b = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(1404);

  const rows = 8;
  const rh = 512 / rows;
  const colors = ['#7c644f', '#6f5946', '#866e58', '#685341'];
  ctx.fillStyle = '#261c14';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < rows; i++) {
    const y = i * rh;
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.fillRect(0, y + 3, 512, rh - 5);
    bctx.fillStyle = '#cecece';
    bctx.fillRect(0, y + 3, 512, rh - 5);

    for (let k = 0; k < 34; k++) {
      const gy = y + 4 + rng() * (rh - 8);
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,235,210,0.06)' : 'rgba(22,15,10,0.12)';
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(512, gy);
      ctx.stroke();
    }
  }
  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Deeply furrowed fibrous Coast Redwood bark PBR pair.
 */
export function createRedwoodBarkPBR(repeatX = 2, repeatY = 6) {
  const c = makeCanvas(256, 512);
  const b = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(1505);

  ctx.fillStyle = '#634b3d';
  ctx.fillRect(0, 0, 256, 512);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, 256, 512);

  // Deep vertical bark furrows & warm fibrous ridges
  for (let i = 0; i < 120; i++) {
    const x = rng() * 256;
    const w = 2 + rng() * 9;
    const ridge = rng() > 0.45;
    ctx.fillStyle = ridge ? 'rgba(128, 96, 76, 0.5)' : 'rgba(34, 24, 18, 0.62)';
    ctx.fillRect(x, 0, w, 512);
    bctx.fillStyle = ridge ? 'rgba(235,235,235,0.65)' : 'rgba(25,25,25,0.75)';
    bctx.fillRect(x, 0, w, 512);
  }
  for (let i = 0; i < 700; i++) {
    const x = rng() * 256;
    const y = rng() * 512;
    const h = 16 + rng() * 44;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(155, 124, 102, 0.28)' : 'rgba(24, 17, 12, 0.4)';
    ctx.fillRect(x, y, 2, h);
    bctx.fillStyle = rng() > 0.5 ? 'rgba(250,250,250,0.35)' : 'rgba(20,20,20,0.45)';
    bctx.fillRect(x, y, 2, h);
  }

  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Feathery Coast Redwood needle-spray alpha-cutout texture for realistic dappled forest boughs!
 */
export function createRedwoodFrondTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = seededRandom(2201);
  ctx.clearRect(0, 0, 512, 512);

  // Central woody branchlet stem + radiating lush feathery sprays of flat redwood needles
  function drawSpray(cx, cy, angle, len, depth) {
    const ex = cx + Math.cos(angle) * len;
    const ey = cy + Math.sin(angle) * len;

    ctx.strokeStyle = depth === 0 ? '#4a3728' : '#354826';
    ctx.lineWidth = depth === 0 ? 7.5 : 3.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    const steps = Math.floor(len / 4.6);
    const innerGreens = ['#1e381b', '#264422', '#2d4f27', '#355c2e'];
    const tipGreens = ['#436d35', '#527c3d', '#5f8743', '#3a6230'];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = cx + (ex - cx) * t;
      const py = cy + (ey - cy) * t;
      const nLen = (1 - t * 0.42) * (depth === 0 ? 32 : 22) * (0.78 + rng() * 0.45);
      const pal = t > 0.55 ? tipGreens : innerGreens;
      for (const side of [-1, 1]) {
        const na = angle + side * (0.64 + (rng() - 0.5) * 0.28);
        ctx.strokeStyle = pal[Math.floor(rng() * pal.length)];
        ctx.lineWidth = 3.6 + rng() * 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(na) * nLen, py + Math.sin(na) * nLen);
        ctx.stroke();
      }
      if (depth === 0 && i % 3 === 0 && t > 0.14 && t < 0.88) {
        for (const side of [-1, 1]) {
          drawSpray(px, py, angle + side * (0.5 + rng() * 0.26), len * (0.52 - t * 0.24), 1);
        }
      }
    }
  }

  // Lush 12-way overlapping redwood bough sprays centered at (256, 256)
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + (rng() - 0.5) * 0.22;
    drawSpray(256, 256, ang, 185 + rng() * 52, 0);
  }
  // Full organic needle body around inner bough so canopies read lush rather than bare
  for (let i = 0; i < 110; i++) {
    const a = rng() * Math.PI * 2;
    const d = rng() * 135;
    const sunlit = d > 75 && rng() > 0.45;
    ctx.fillStyle = sunlit ? '#4f7a3b' : i % 3 === 0 ? '#375f2f' : i % 2 === 0 ? '#244020' : '#2d4f28';
    ctx.beginPath();
    ctx.ellipse(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 19, 7, a + (rng() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * California Sword Fern frond alpha-cutout texture for forest understory!
 */
export function createFernFrondTexture() {
  const c = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  // Central rachis stem
  ctx.strokeStyle = '#4e6f32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 505);
  ctx.lineTo(128, 22);
  ctx.stroke();

  const leaflets = 24;
  for (let i = 0; i < leaflets; i++) {
    const t = i / (leaflets - 1);
    const y = 480 - t * 440;
    const span = Math.sin(t * Math.PI * 0.88 + 0.14) * 108;
    for (const side of [-1, 1]) {
      ctx.fillStyle = i % 2 === 0 ? '#4d7632' : '#5c893b';
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(128 + side * span * 0.55, y - 14, 128 + side * span, y - 8);
      ctx.quadraticCurveTo(128 + side * span * 0.55, y + 6, 128, y + 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial contact shadow decal for grounding vehicles, furniture, hot tub, and sheds.
 */
export function createContactShadowTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0, 'rgba(8, 10, 14, 0.58)');
  g.addColorStop(0.55, 'rgba(8, 10, 14, 0.34)');
  g.addColorStop(1, 'rgba(8, 10, 14, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/**
 * Covered Lounge Porch back wall art: "gather" cursive + warm sunbursts & butterflies (f_28_254s.jpg).
 */
export function createPorchGatherWallTexture() {
  const c = makeCanvas(768, 384);
  const ctx = c.getContext('2d');
  // Soft light blue-grey vertical T1-11 siding backdrop matching interior porch wall (~8" groove spacing across 4.5m)
  ctx.fillStyle = '#aeb9c8';
  ctx.fillRect(0, 0, 768, 384);
  for (let x = 0; x < 768; x += 34) {
    ctx.fillStyle = 'rgba(32,40,54,0.22)';
    ctx.fillRect(x, 0, 2.5, 384);
  }
  // Horizontal mid-wall conduit/trim rail visible behind the dining chairs (v3_25s.jpg, v3_35s.jpg)
  ctx.fillStyle = 'rgba(72,82,96,0.28)';
  ctx.fillRect(0, 258, 768, 5);

  // Delicate woven floral / wreath wall medallions centered cleanly above the 5 chairs (offset slightly left of fridge alcove)
  const cx = 360;
  const discs = [
    [cx - 154, 182, 27, '#a4544c', '#e6c878'],
    [cx - 56, 224, 26, '#cfa852', '#f3e5c2'],
    [cx + 48, 220, 26, '#9b5a52', '#e8d0b8'],
    [cx + 150, 186, 27, '#c99e4b', '#f2e4bd'],
    [cx - 98, 240, 16, '#b88f58', '#e6d3ad'],
  ];
  for (const [dx, dy, dr, col, innerCol] of discs) {
    ctx.fillStyle = col;
    for (let p = 0; p < 10; p++) {
      const a = (p / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(dx + Math.cos(a) * (dr * 0.62), dy + Math.sin(a) * (dr * 0.62), dr * 0.36, dr * 0.22, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = innerCol;
    ctx.beginPath();
    ctx.arc(dx, dy, dr * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4a3c';
    ctx.beginPath();
    ctx.arc(dx, dy, dr * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cursive "gather" wooden script lettering centered cleanly above the chairs
  ctx.fillStyle = '#2d333d';
  ctx.font = 'italic 600 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('gather', cx - 2, 152);

  // Authentic 4-wing butterflies perched above "gather" (v3_35s.jpg!)
  const butterflies = [
    [cx - 160, 108, 1.05, '#c9a14a', -0.18],
    [cx - 64, 102, 0.92, '#4e544a', -0.06],
    [cx + 42, 88, 1.0, '#c49844', 0.14],
    [cx + 152, 112, 1.05, '#525a48', 0.22],
  ];
  for (const [bx, by, sc, col, rot] of butterflies) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(-12, -5, 12, 7.5, -0.55, 0, Math.PI * 2);
    ctx.ellipse(12, -5, 12, 7.5, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-8.5, 6.5, 7.5, 5.2, 0.45, 0, Math.PI * 2);
    ctx.ellipse(8.5, 6.5, 7.5, 5.2, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#25211e';
    ctx.fillRect(-1.5, -9, 3, 18);
    ctx.strokeStyle = '#25211e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-1, -9); ctx.quadraticCurveTo(-5, -15, -8, -14);
    ctx.moveTo(1, -9); ctx.quadraticCurveTo(5, -15, 8, -14);
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Colorful starburst teardrop-petal outdoor deck rugs (f_16_146s.jpg, f_44_398s.jpg).
 */
export function createDeckRugTexture() {
  const c = makeCanvas(512, 384);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ddd7c7';
  ctx.fillRect(0, 0, 512, 384);
  // Subtle woven textile texture
  for (let y = 0; y < 384; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(90,82,66,0.05)' : 'rgba(255,252,244,0.06)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Starburst floral teardrop-petal medallions (chartreuse-yellow, coral-red, sky-blue)
  const bursts = [
    [132, 118, '#b9c255', '#bf5752', '#7ba1b8'],
    [378, 120, '#bf5752', '#b9c255', '#7ba1b8'],
    [256, 268, '#7ba1b8', '#b9c255', '#bf5752'],
    [70, 290, '#b9c255', '#7ba1b8', '#bf5752'],
    [445, 290, '#b9c255', '#bf5752', '#7ba1b8'],
  ];
  function drawTeardrop(x, y, ang, len, wid, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.55, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.55, wid, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  for (const [cx, cy, c1, c2, c3] of bursts) {
    const rings = [
      { r: 16, n: 10, len: 22, wid: 7, col: c1 },
      { r: 44, n: 16, len: 26, wid: 8, col: c2 },
      { r: 76, n: 22, len: 28, wid: 8.5, col: c3 },
    ];
    for (const ring of rings) {
      for (let i = 0; i < ring.n; i++) {
        const a = (i / ring.n) * Math.PI * 2;
        drawTeardrop(cx + Math.cos(a) * ring.r, cy + Math.sin(a) * ring.r, a, ring.len, ring.wid, ring.col);
      }
    }
  }

  ctx.strokeStyle = '#a59e8d';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 376);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrassTexture(baseHex = '#4b7a3d', repeatX = 8, repeatY = 6) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = seededRandom(101);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 65; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 24 + rng() * 68;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const bright = rng() > 0.5;
    g.addColorStop(0, bright ? 'rgba(135, 175, 76, 0.14)' : 'rgba(38, 66, 26, 0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 7000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const len = 3 + rng() * 6;
    const shade = rng();
    ctx.strokeStyle = shade > 0.65
      ? 'rgba(148, 184, 86, 0.3)'
      : shade > 0.3
        ? 'rgba(72, 112, 48, 0.32)'
        : 'rgba(36, 62, 24, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rng() - 0.5) * 3, y - len);
    ctx.stroke();
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createAsphaltTexture(repeatX = 14, repeatY = 2) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = seededRandom(303);
  ctx.fillStyle = '#3b3e45';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle weathered utility trench repair patches & wheel-track wear (vid3 sheet_06 385s, 410s!)
  ctx.fillStyle = 'rgba(44, 47, 52, 0.36)';
  ctx.fillRect(0, 88, 512, 92);
  ctx.fillStyle = 'rgba(72, 74, 78, 0.22)';
  ctx.fillRect(0, 290, 512, 118);
  for (let i = 0; i < 18000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const sz = 1 + rng() * 2;
    const v = Math.floor(45 + rng() * 58);
    ctx.fillStyle = `rgba(${v},${v},${v + 4},0.34)`;
    ctx.fillRect(x, y, sz, sz);
  }
  // Meandering dark tar-sealed pavement cracks
  ctx.strokeStyle = 'rgba(20, 22, 26, 0.45)';
  ctx.lineWidth = 1.6;
  for (let cr = 0; cr < 5; cr++) {
    let cx = rng() * 512;
    let cy = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 12; s++) {
      cx += (rng() - 0.35) * 44;
      cy += (rng() - 0.5) * 38;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createWoodFenceTexture(baseColors = ['#8c6e52', '#7d6148', '#987a5e', '#725740'], repeatX = 3, repeatY = 1) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = seededRandom(808);
  const planks = 12;
  const pw = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const x = i * pw;
    ctx.fillStyle = baseColors[Math.floor(rng() * baseColors.length)];
    ctx.fillRect(x, 0, pw - 2.5, 512);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.58)';
    ctx.fillRect(x + pw - 2.5, 0, 2.5, 512);
    for (let k = 0; k < 24; k++) {
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,235,210,0.06)' : 'rgba(30,18,8,0.1)';
      ctx.beginPath();
      const gx = x + rng() * (pw - 4);
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + (rng() - 0.5) * 4, 512);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createMulchTexture(baseHex = '#49392a', repeatX = 24, repeatY = 24) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = seededRandom(909);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  // Redwood duff: fallen needles, pine twigs, dark earth
  for (let i = 0; i < 2600; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    ctx.fillStyle = rng() > 0.55 ? 'rgba(116, 78, 50, 0.58)' : rng() > 0.25 ? 'rgba(66, 48, 32, 0.55)' : 'rgba(34, 22, 14, 0.6)';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng() * Math.PI);
    ctx.fillRect(-5, -1, 10, 2);
    ctx.restore();
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createIvyPBR(repeatX = 10, repeatY = 8) {
  const c = makeCanvas(512, 512);
  const b = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(1606);

  ctx.fillStyle = '#1e2f19';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#303030';
  bctx.fillRect(0, 0, 512, 512);

  const greens = ['#345229', '#426634', '#2c4722', '#4f763d', '#3a5d2e', '#5a8244'];
  for (let i = 0; i < 2000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 6 + rng() * 12;
    const ang = rng() * Math.PI * 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = greens[Math.floor(rng() * greens.length)];
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.9, -r * 0.1);
    ctx.lineTo(r * 0.55, r * 0.85);
    ctx.lineTo(0, r * 0.6);
    ctx.lineTo(-r * 0.55, r * 0.85);
    ctx.lineTo(-r * 0.9, -r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    bctx.save();
    bctx.translate(x, y);
    bctx.rotate(ang);
    const v = 130 + Math.floor(rng() * 115);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.beginPath();
    bctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }
  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Warm lit interior room backdrop seen behind living-room windows & sliding glass door.
 */
export function createInteriorRoomTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  // Warm beige interior wall gradient + soft ceiling pendant glow
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#5a5042');
  g.addColorStop(0.28, '#8d7b63');
  g.addColorStop(0.65, '#6b5c49');
  g.addColorStop(1, '#3c3329');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Soft warm lamp halo
  const lamp = ctx.createRadialGradient(128, 72, 6, 128, 72, 95);
  lamp.addColorStop(0, 'rgba(255, 232, 185, 0.72)');
  lamp.addColorStop(0.5, 'rgba(255, 204, 130, 0.25)');
  lamp.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle shelving & curtain silhouettes along edges
  ctx.fillStyle = 'rgba(32, 26, 22, 0.45)';
  ctx.fillRect(0, 0, 26, 256);
  ctx.fillRect(230, 0, 26, 256);
  ctx.fillStyle = 'rgba(42, 34, 28, 0.35)';
  ctx.fillRect(36, 118, 184, 8);
  ctx.fillRect(36, 168, 184, 8);
  ctx.fillRect(58, 92, 24, 26);
  ctx.fillRect(154, 142, 34, 26);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Woven rustic heart wreath alpha texture for front-left of garage (f_04_038s.jpg).
 */
export function createHeartWreathTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const rng = seededRandom(3101);

  for (let pass = 0; pass < 9; pass++) {
    ctx.strokeStyle = pass % 2 === 0 ? '#3c322a' : '#57493d';
    ctx.lineWidth = 6 + rng() * 5;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const t = (i / 80) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const px = 128 + hx * 5.6 + (rng() - 0.5) * 9;
      const py = 122 + hy * 5.6 + (rng() - 0.5) * 9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Delicate wrought-iron dragonfly wall ornament alpha texture (f_04_038s.jpg).
 */
export function createDragonflyTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(0.28);
  ctx.fillStyle = '#252930';
  ctx.strokeStyle = '#252930';

  // Slender segmented body & tail
  ctx.beginPath();
  ctx.ellipse(0, -48, 8, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(0, -18, 9, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 88);
  ctx.stroke();

  // Four lacy translucent/outlined wings
  ctx.lineWidth = 5;
  for (const s of [-1, 1]) {
    ctx.fillStyle = 'rgba(42, 48, 56, 0.55)';
    ctx.beginPath();
    ctx.ellipse(s * 54, -28, 50, 14, -s * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(s * 44, -2, 42, 11, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Clean Tesla Powerwall front face texture with chamfer shading, T emblem, and green LED bar.
 */
export function createPowerwallTexture() {
  const c = makeCanvas(256, 384);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 384);
  g.addColorStop(0, '#f7f8fa');
  g.addColorStop(0.5, '#eef0f3');
  g.addColorStop(1, '#dfe3e8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle recessed perimeter reveal
  ctx.strokeStyle = '#c4c9d1';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 240, 368);

  // Tesla T silhouette logo near top center
  ctx.fillStyle = '#9aa2ad';
  ctx.fillRect(108, 72, 40, 5);
  ctx.fillRect(125, 76, 6, 34);

  // Subtle green status LED bar on right edge
  ctx.fillStyle = '#4ad674';
  ctx.fillRect(236, 130, 5, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 360-degree distant misty Santa Cruz redwood mountain ridge backdrop (organic layered canopy, zero sawtooth spikes!).
 */
export function createMountainRidgeTexture() {
  const c = makeCanvas(1024, 256);
  const ctx = c.getContext('2d');
  const rng = seededRandom(4207);
  ctx.clearRect(0, 0, 1024, 256);

  // Layer 1: Soft hazy far blue-green mountain ridge
  const farGrad = ctx.createLinearGradient(0, 56, 0, 210);
  farGrad.addColorStop(0, '#78969e');
  farGrad.addColorStop(1, '#58746d');
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 4) {
    const t = (x / 1024) * Math.PI * 2;
    const y = 96 + Math.sin(t * 2 + 0.4) * 24 + Math.cos(t * 5) * 12 + Math.sin(t * 11) * 5;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1024, 256);
  ctx.closePath();
  ctx.fill();

  // Layer 2: Mid forested ridge with soft organic irregular pine/redwood crown silhouettes
  const midGrad = ctx.createLinearGradient(0, 90, 0, 235);
  midGrad.addColorStop(0, '#4a6851');
  midGrad.addColorStop(1, '#314934');
  ctx.fillStyle = midGrad;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 4) {
    const t = (x / 1024) * Math.PI * 2;
    const y = 128 + Math.sin(t * 3 + 1.6) * 18 + Math.cos(t * 7) * 9;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1024, 256);
  ctx.closePath();
  ctx.fill();
  // Organic irregular tapered conifer tufts along mid ridge
  for (let i = 0; i < 95; i++) {
    const cx = rng() * 1024;
    const t = (cx / 1024) * Math.PI * 2;
    const baseY = 132 + Math.sin(t * 3 + 1.6) * 18 + Math.cos(t * 7) * 9;
    const th = 14 + rng() * 24;
    const tw = 6 + rng() * 8;
    ctx.fillStyle = rng() > 0.45 ? '#426047' : '#38543d';
    for (let k = 0; k < 4; k++) {
      const f = k / 3;
      ctx.beginPath();
      ctx.ellipse(cx + (rng() - 0.5) * 3, baseY - f * th, tw * (1.05 - f * 0.62), 5 + (1 - f) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Layer 3: Closer misty redwood canopy bank blending into ground
  const nearGrad = ctx.createLinearGradient(0, 145, 0, 256);
  nearGrad.addColorStop(0, '#2e492e');
  nearGrad.addColorStop(1, '#1e331f');
  ctx.fillStyle = nearGrad;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 4) {
    const t = (x / 1024) * Math.PI * 2;
    const y = 166 + Math.sin(t * 4 + 0.8) * 12 + Math.cos(t * 9) * 6;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1024, 256);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 110; i++) {
    const cx = rng() * 1024;
    const t = (cx / 1024) * Math.PI * 2;
    const baseY = 170 + Math.sin(t * 4 + 0.8) * 12 + Math.cos(t * 9) * 6;
    const th = 14 + rng() * 26;
    const tw = 7 + rng() * 9;
    ctx.fillStyle = rng() > 0.5 ? '#2a452b' : '#233b24';
    for (let k = 0; k < 4; k++) {
      const f = k / 3;
      ctx.beginPath();
      ctx.ellipse(cx + (rng() - 0.5) * 3, baseY - f * th, tw * (1.05 - f * 0.65), 5.5 + (1 - f) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle horizontal mountain mist veil tying ridges seamlessly to sky
  const mist = ctx.createLinearGradient(0, 70, 0, 220);
  mist.addColorStop(0, 'rgba(210, 228, 240, 0.24)');
  mist.addColorStop(0.55, 'rgba(190, 212, 222, 0.12)');
  mist.addColorStop(1, 'rgba(30, 50, 32, 0.0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 70, 1024, 150);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Warm cedar-brown horizontal Victorian clapboard siding texture (road_sheet_0.jpg 10s-14s).
 */
export function createClapboardTexture(baseHex = '#6d473a', repeatX = 3, repeatY = 3) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = seededRandom(7701);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  const rows = 12;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    const shade = (rng() - 0.5) * 16;
    ctx.fillStyle = shade > 0 ? `rgba(255,235,215,${shade / 260})` : `rgba(20,10,6,${-shade / 240})`;
    ctx.fillRect(0, y, 256, rh);
    // Horizontal lap shadow line
    ctx.fillStyle = 'rgba(22, 12, 8, 0.42)';
    ctx.fillRect(0, y + rh - 2.6, 256, 2.6);
    ctx.fillStyle = 'rgba(255, 240, 225, 0.1)';
    ctx.fillRect(0, y + 0.8, 256, 1.4);
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

/**
 * Weathered reddish-brown brick masonry texture for the Victorian neighbor chimney (road_sheet_0.jpg 10s-12s).
 */
export function createBrickTexture(repeatX = 2, repeatY = 8) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = seededRandom(8102);
  ctx.fillStyle = '#a8a092'; // mortar
  ctx.fillRect(0, 0, 256, 256);
  const cols = 4;
  const rows = 10;
  const bw = 256 / cols;
  const bh = 256 / rows;
  const bricks = ['#945242', '#864839', '#a05d4c', '#7c4235', '#995747'];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = bricks[Math.floor(rng() * bricks.length)];
      ctx.fillRect(col * bw + off + 2.5, r * bh + 2.5, bw - 5, bh - 5);
    }
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

/**
 * Weathered grey-brown horizontal front entry deck planks (fe_20_260s.jpg).
 */
export function createFrontDeckWoodPBR(repeatX = 2, repeatY = 4) {
  const c = makeCanvas(512, 512);
  const b = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rng = seededRandom(4505);

  const planks = 12;
  const ph = 512 / planks;
  const colors = ['#6b635b', '#5e5750', '#746c63', '#564f48', '#675f57'];

  ctx.fillStyle = '#221e1a';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.fillRect(0, y + 2.5, 512, ph - 5);
    bctx.fillStyle = '#cfcfcf';
    bctx.fillRect(0, y + 2.5, 512, ph - 5);

    for (let k = 0; k < 24; k++) {
      const gy = y + 4 + rng() * (ph - 8);
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(230,225,215,0.08)' : 'rgba(25,20,16,0.12)';
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(512, gy + (rng() - 0.5) * 3);
      ctx.stroke();
    }
  }
  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Vertical rustic weathered wood WELCOME porch leaning sign (fe_20_260s.jpg).
 */
export function createWelcomeSignTexture() {
  const c = makeCanvas(128, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6c665f';
  ctx.fillRect(0, 0, 128, 512);
  // Subtle weathered vertical woodgrain streaks
  for (let x = 8; x < 120; x += 9) {
    ctx.fillStyle = x % 18 === 0 ? 'rgba(255,250,242,0.06)' : 'rgba(24,20,16,0.08)';
    ctx.fillRect(x, 0, 3, 512);
  }
  ctx.strokeStyle = '#4e4842';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 504);

  // Stenciled dusty-rose & sage botanical rosettes along left/right edges matching v3_665s_cat.jpg
  for (const [fx, fy, col] of [[24, 138, '#7c8c78'], [104, 212, '#a46462'], [22, 316, '#9c605e'], [102, 412, '#7b8b76']]) {
    ctx.fillStyle = col;
    for (let p = 0; p < 7; p++) {
      const a = (p / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d6c8a8';
    ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  const letters = ['W', 'E', 'L', 'C', 'O', 'M', 'E'];
  ctx.fillStyle = '#ece9e2';
  ctx.font = '700 48px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  letters.forEach((ch, idx) => {
    ctx.fillText(ch, 64, 58 + idx * 64);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Vintage 1970s/80s corrugated aluminum travel trailer siding with white/cream upper,
 * warm beige band, and horizontal brown stripes (exact match to f_02_020s.jpg).
 */
export function createTrailerSidingTexture() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');

  // White upper band (0..78), cream/beige mid band (78..162), dark brown/caramel stripe (162..196), white lower (196..256)
  ctx.fillStyle = '#e4e1d8';
  ctx.fillRect(0, 0, 512, 78);
  ctx.fillStyle = '#d3cbb3';
  ctx.fillRect(0, 78, 512, 84);
  ctx.fillStyle = '#6f4c35';
  ctx.fillRect(0, 162, 512, 22);
  ctx.fillStyle = '#9c6e4b';
  ctx.fillRect(0, 184, 512, 10);
  ctx.fillStyle = '#dedad0';
  ctx.fillRect(0, 194, 512, 62);

  // Crisp horizontal aluminum corrugation ribs
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(0, y, 512, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(0, y + 2, 512, 1.5);
  }

  // Subtle vertical aluminum seam strips
  ctx.fillStyle = 'rgba(70, 66, 60, 0.28)';
  for (const x of [118, 256, 394]) {
    ctx.fillRect(x, 0, 3, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Wooden raised planter box front panel stenciled with "H E R B S" (f_02_020s.jpg & d_22_285s.jpg).
 */
export function createHerbsPlanterTexture() {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4d0c5';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#9e998d';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 124);
  // Subtle horizontal board seam
  ctx.fillStyle = 'rgba(60, 55, 48, 0.28)';
  ctx.fillRect(0, 62, 512, 3);

  ctx.fillStyle = '#242422';
  ctx.font = '800 56px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H  E  R  B  S', 256, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Natural grey/tan river-rock pebble gravel PBR texture (color + bump) for side stepping-stone path (fe_02_224s.jpg, fe_11_242s.jpg).
 */
export function createGravelPBR(repeatX = 4, repeatY = 24) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const b = makeCanvas(256, 256);
  const bctx = b.getContext('2d');
  const rng = seededRandom(7731);

  ctx.fillStyle = '#5c6066';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#303030';
  bctx.fillRect(0, 0, 256, 256);

  const tones = ['#9aa0a6', '#858a90', '#b1b5b8', '#73787d', '#a6a39a', '#64696f', '#c2c4c0'];
  for (let i = 0; i < 650; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const rx = 3.2 + rng() * 5.2;
    const ry = 2.4 + rng() * 4.0;
    const ang = rng() * Math.PI;
    const col = tones[Math.floor(rng() * tones.length)];
    const bv = 135 + Math.floor(rng() * 110);

    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        const px = x + ox;
        const py = y + oy;
        if (px < -12 || px > 268 || py < -12 || py > 268) continue;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(28,30,34,0.38)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();

        bctx.save();
        bctx.translate(px, py);
        bctx.rotate(ang);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.beginPath();
        bctx.ellipse(0, 0, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      }
    }
  }

  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(b, repeatX, repeatY, false),
  };
}

/**
 * Mitsubishi dual-fan heat pump condenser front face with twin circular fan grilles & red badge (fe_08_236s.jpg, fe_39_430s.jpg).
 */
export function createHvacFrontTexture() {
  const c = makeCanvas(256, 384);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d7d5cc';
  ctx.fillRect(0, 0, 256, 384);

  // Subtle panel seam lines
  ctx.strokeStyle = '#9e9c94';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 248, 376);
  ctx.beginPath();
  ctx.moveTo(188, 4);
  ctx.lineTo(188, 380);
  ctx.stroke();

  // Twin stacked circular dark fan openings + horizontal white wire guard bars
  for (const cy of [110, 274]) {
    const cx = 96;
    const r = 74;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
    grad.addColorStop(0, '#3e4246');
    grad.addColorStop(0.55, '#25282c');
    grad.addColorStop(1, '#1a1d20');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle 3-blade fan silhouette
    ctx.fillStyle = '#33373c';
    for (let b = 0; b < 3; b++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(b * ((Math.PI * 2) / 3) + 0.35);
      ctx.beginPath();
      ctx.ellipse(26, 0, 28, 12, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rectangular white wire guard grid over each fan
    ctx.strokeStyle = '#c9c7be';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx - r - 2, cy - r - 2, r * 2 + 4, r * 2 + 4);
    for (let gy = cy - r; gy <= cy + r; gy += 8) {
      ctx.beginPath();
      ctx.moveTo(cx - r - 2, gy);
      ctx.lineTo(cx + r + 2, gy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - 2);
    ctx.lineTo(cx, cy + r + 2);
    ctx.stroke();
  }

  // Red Mitsubishi Electric badge on upper right panel
  ctx.fillStyle = '#b4352f';
  ctx.fillRect(198, 42, 42, 10);
  ctx.fillStyle = '#6c6e72';
  ctx.fillRect(204, 31, 30, 7);
  // Service spec sticker near bottom right
  ctx.fillStyle = '#e5e6e2';
  ctx.fillRect(206, 302, 26, 38);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Molded cream-white resin storage shed double doors with Shaker beveled panels,
 * vertical resin plank grooves, 6 black exterior hinges & padlock hasp (sheet_3.jpg 335s, 344s).
 */
export function createResinShedDoorTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e4e2da';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical molded resin plank ribs
  for (let x = 0; x < 512; x += 24) {
    ctx.fillStyle = x % 48 === 0 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(x, 0, 2, 512);
  }

  // Outer molding border
  ctx.strokeStyle = '#bcbab0';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 504);

  // Two recessed double doors with top & bottom beveled raised Shaker panels
  for (const dx of [18, 266]) {
    const dw = 228;
    ctx.fillStyle = '#ecebe3';
    ctx.fillRect(dx, 18, dw, 476);
    ctx.strokeStyle = '#a8a69d';
    ctx.lineWidth = 3;
    ctx.strokeRect(dx, 18, dw, 476);

    for (const [py, ph] of [[42, 198], [268, 198]]) {
      // Outer bevel shadow
      ctx.fillStyle = '#d3d1c7';
      ctx.fillRect(dx + 22, py, dw - 44, ph);
      // Inner recessed panel face
      ctx.fillStyle = '#ebe9e1';
      ctx.fillRect(dx + 32, py + 10, dw - 64, ph - 20);
      // Crisp top/left highlight + bottom/right shadow
      ctx.strokeStyle = '#f9f8f4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(dx + 32, py + ph - 10);
      ctx.lineTo(dx + 32, py + 10);
      ctx.lineTo(dx + dw - 32, py + 10);
      ctx.stroke();
      ctx.strokeStyle = '#9e9c92';
      ctx.beginPath();
      ctx.moveTo(dx + dw - 32, py + 10);
      ctx.lineTo(dx + dw - 32, py + ph - 10);
      ctx.lineTo(dx + 32, py + ph - 10);
      ctx.stroke();

      // Subtle vertical decorative resin grooves inside panel
      ctx.strokeStyle = 'rgba(130, 128, 118, 0.35)';
      ctx.lineWidth = 1.5;
      for (let gx = dx + 56; gx < dx + dw - 42; gx += 26) {
        ctx.beginPath();
        ctx.moveTo(gx, py + 14);
        ctx.lineTo(gx, py + ph - 14);
        ctx.stroke();
      }
    }
  }

  // Dark vertical center split seam between double doors
  ctx.fillStyle = '#33363b';
  ctx.fillRect(253, 14, 6, 484);

  // 6 Black exterior resin strap hinges (3 left, 3 right — sheet_3.jpg 344s!)
  ctx.fillStyle = '#25282c';
  for (const hy of [76, 250, 424]) {
    ctx.fillRect(8, hy, 26, 22);
    ctx.fillRect(478, hy, 26, 22);
  }

  // Center black handle plates + silver padlock hasp
  ctx.fillStyle = '#222529';
  ctx.fillRect(236, 224, 15, 58);
  ctx.fillRect(261, 224, 15, 58);
  ctx.fillStyle = '#b8bec6';
  ctx.fillRect(247, 246, 18, 22);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Cream woven triangular shade sail dappled with scattered fallen oak/redwood leaves (sheet_2.jpg 299s, 317s).
 */
export function createShadeSailTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = seededRandom(5173);

  ctx.fillStyle = '#e7e1d2';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven canvas fabric grain
  for (let i = 0; i < 512; i += 6) {
    ctx.fillStyle = i % 12 === 0 ? 'rgba(180,170,152,0.16)' : 'rgba(255,255,255,0.12)';
    ctx.fillRect(i, 0, 2, 512);
    ctx.fillRect(0, i, 512, 2);
  }

  // Scattered fallen dried oak & redwood leaves silhouetted through the sunlit cream sail!
  const leafCols = ['#6a5841', '#7d6649', '#564734', '#8b7352', '#4c4132'];
  for (let i = 0; i < 62; i++) {
    const lx = 30 + rng() * 452;
    const ly = 30 + rng() * 452;
    const ang = rng() * Math.PI * 2;
    const len = 10 + rng() * 18;
    const wid = 4 + rng() * 8;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = leafCols[Math.floor(rng() * leafCols.length)];
    ctx.globalAlpha = 0.55 + rng() * 0.35;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
    ctx.fill();
    // Occasional twiglet
    if (rng() > 0.65) {
      ctx.strokeStyle = '#534330';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-len * 1.1, 0);
      ctx.lineTo(len * 1.1, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Woven dark-brown rattan/wicker weave texture for backyard L-sectional base skirt & hanging planter (detail_sheet_1.jpg 184s).
 */
export function createWickerTexture(baseHex = '#4a3a2d', repeatX = 4, repeatY = 2) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const cellW = 32;
  const cellH = 16;
  for (let row = 0; row < 256 / cellH; row++) {
    for (let col = 0; col < 256 / cellW; col++) {
      const x = col * cellW + (row % 2 === 1 ? cellW / 2 : 0) - cellW / 2;
      const y = row * cellH;
      const grad = ctx.createLinearGradient(x, y, x + cellW, y);
      grad.addColorStop(0, 'rgba(18, 12, 8, 0.52)');
      grad.addColorStop(0.5, 'rgba(140, 114, 88, 0.32)');
      grad.addColorStop(1, 'rgba(18, 12, 8, 0.52)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y + 1, cellW - 2, cellH - 2);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(x, y, cellW, 2);
    }
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

/**
 * Craft IPA 6-pack carton texture for the shelf under the "Beer & Water" cooler (sheet_3.jpg 389s).
 */
export function createCraftBeerPackTexture() {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext('2d');
  const cartons = [
    { x: 4, w: 58, bg: '#d9ccb4', accent: '#2c4836', label: 'IPA' },
    { x: 66, w: 58, bg: '#263b52', accent: '#d8a642', label: 'ALE' },
    { x: 128, w: 60, bg: '#e4d8be', accent: '#8e3828', label: 'IPA' },
    { x: 192, w: 60, bg: '#2a2a2c', accent: '#d4b252', label: 'IPA' },
  ];
  ctx.fillStyle = '#332b24';
  ctx.fillRect(0, 0, 256, 128);
  for (const b of cartons) {
    ctx.fillStyle = b.bg;
    ctx.fillRect(b.x, 12, b.w, 112);
    ctx.fillStyle = b.accent;
    ctx.fillRect(b.x + 4, 24, b.w - 8, 22);
    ctx.fillStyle = b.bg === '#2a2a2c' || b.bg === '#263b52' ? '#f3ece0' : '#242220';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, 86);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, 12, b.w, 112);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

