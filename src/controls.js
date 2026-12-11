import * as THREE from 'three';

export class GameControls {
  constructor(camera, domElement, options = {}) {
    this.camera = camera;
    this.domElement = domElement;

    this.mode = 'walk'; // 'walk' | 'drone'
    this.eyeHeight = options.eyeHeight ?? 1.68;
    this.playerRadius = options.playerRadius ?? 0.42;
    this.walkSpeed = options.walkSpeed ?? 3.1;
    this.sprintSpeed = options.sprintSpeed ?? 6.0;
    this.bounds = options.bounds ?? { minX: -24, maxX: 24, minZ: -24, maxZ: 24 };
    this.colliders = options.colliders ?? []; // Array of { minX, maxX, minZ, maxZ, maxY? }
    this.getGroundHeight = options.getGroundHeight ?? (() => 0);
    this.onModeChange = options.onModeChange ?? (() => {});
    this.onPointerLockChange = options.onPointerLockChange ?? (() => {});
    this.onStep = options.onStep ?? (() => {});

    // Walk state
    this.position = new THREE.Vector3(0, this.eyeHeight, 14);
    this.velocity = new THREE.Vector3();
    this.yaw = 0; // radians, 0 looks toward -Z
    this.pitch = -0.05;
    this.grounded = true;
    this.bobPhase = 0;
    this.bobAmount = 0;
    this.landingDip = 0;
    this.stepAccum = 0;

    // Drone / Orbit state
    this.orbitTarget = new THREE.Vector3(0, 2.6, 0);
    this.orbitRadius = 21;
    this.orbitTheta = 0.55; // azimuth
    this.orbitPhi = 1.08;   // polar angle from +Y

    // Input state
    this.keys = new Set();
    this.isPointerLocked = false;
    this.isDragging = false;
    this.dragButton = 0;
    this.lastPointer = { x: 0, y: 0 };
    this.touchMove = { x: 0, y: 0 };
    this.touchLook = { x: 0, y: 0 };

    // Smooth camera transition
    this.transition = null;

    this._bindEvents();
    this.syncCamera();
  }

  setColliders(colliders) {
    this.colliders = colliders;
  }

  setBounds(bounds) {
    this.bounds = bounds;
  }

  setGroundHeightFn(fn) {
    this.getGroundHeight = fn;
  }

  setMode(mode) {
    if (mode === this.mode) return;
    this.mode = mode;
    if (mode === 'drone' && document.pointerLockElement === this.domElement) {
      document.exitPointerLock?.();
    }
    this.velocity.set(0, 0, 0);
    this.transition = null;
    this.syncCamera();
    this.onModeChange(mode);
  }

  toggleMode() {
    this.setMode(this.mode === 'walk' ? 'drone' : 'walk');
  }

  requestPointerLock() {
    if (this.mode !== 'walk') this.setMode('walk');
    try {
      const p = this.domElement.requestPointerLock?.();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      // Fallback drag-to-look remains active
    }
  }

  teleportTo(waypoint) {
    if (waypoint.mode === 'drone') {
      this.setMode('drone');
      this.orbitTarget.set(waypoint.target[0], waypoint.target[1], waypoint.target[2]);
      this.orbitRadius = waypoint.radius ?? 22;
      this.orbitTheta = waypoint.theta ?? 0.6;
      this.orbitPhi = waypoint.phi ?? 1.05;
      this.syncCamera();
      return;
    }

    if (this.mode !== 'walk') this.setMode('walk');
    const gx = waypoint.pos[0];
    const gz = waypoint.pos[2];
    const groundY = this.getGroundHeight(gx, gz);
    this.position.set(gx, groundY + this.eyeHeight, gz);
    this.velocity.set(0, 0, 0);
    this.grounded = true;

    if (waypoint.lookAt) {
      const dx = waypoint.lookAt[0] - gx;
      const dy = waypoint.lookAt[1] - (groundY + this.eyeHeight);
      const dz = waypoint.lookAt[2] - gz;
      const horiz = Math.hypot(dx, dz) || 1;
      this.yaw = Math.atan2(-dx, -dz);
      this.pitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -1.25, 1.25);
    } else if (typeof waypoint.yaw === 'number') {
      this.yaw = waypoint.yaw;
      this.pitch = waypoint.pitch ?? -0.04;
    }
    this.syncCamera();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      this.keys.add(e.code);
      if (e.code === 'Space' && this.mode === 'walk') {
        e.preventDefault();
        if (this.grounded) {
          this.velocity.y = 5.6;
          this.grounded = false;
        }
      }
      if (e.code === 'Tab') {
        e.preventDefault();
        this.toggleMode();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.isDragging = false;
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === this.domElement;
      this.onPointerLockChange(this.isPointerLocked);
    });

    this.domElement.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.dragButton = e.button;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked && this.mode === 'walk') {
        this.yaw -= e.movementX * 0.0022;
        this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0022, -1.32, 1.32);
        return;
      }
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      if (this.mode === 'walk') {
        this.yaw -= dx * 0.0042;
        this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0038, -1.32, 1.32);
      } else {
        if (this.dragButton === 2 || e.shiftKey) {
          // Pan orbit target
          const panScale = this.orbitRadius * 0.0014;
          const right = new THREE.Vector3(Math.cos(this.orbitTheta), 0, -Math.sin(this.orbitTheta));
          const fwd = new THREE.Vector3(-Math.sin(this.orbitTheta), 0, -Math.cos(this.orbitTheta));
          this.orbitTarget.addScaledVector(right, -dx * panScale);
          this.orbitTarget.addScaledVector(fwd, dy * panScale);
          this.orbitTarget.x = THREE.MathUtils.clamp(this.orbitTarget.x, this.bounds.minX, this.bounds.maxX);
          this.orbitTarget.z = THREE.MathUtils.clamp(this.orbitTarget.z, this.bounds.minZ, this.bounds.maxZ);
        } else {
          this.orbitTheta -= dx * 0.0055;
          this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi - dy * 0.005, 0.16, 1.46);
        }
      }
    });

    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

    this.domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (this.mode === 'drone') {
        this.orbitRadius = THREE.MathUtils.clamp(this.orbitRadius * (1 + e.deltaY * 0.001), 6, 52);
      } else {
        // Subtle step forward/back on scroll in walk mode when not locked
        const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const step = -Math.sign(e.deltaY) * 0.65;
        this._moveHorizontal(forward.x * step, forward.z * step);
      }
    }, { passive: false });

    // Touch look, orbit, 2-finger pinch-zoom & pan support
    let activeTouchId = null;
    let lastPinchDist = null;
    let lastPinchMid = null;

    this.domElement.addEventListener('touchstart', (e) => {
      const tt = e.targetTouches;
      if (tt.length === 1) {
        const t = tt[0];
        activeTouchId = t.identifier;
        this.lastPointer.x = t.clientX;
        this.lastPointer.y = t.clientY;
        lastPinchDist = null;
        lastPinchMid = null;
      } else if (tt.length === 2) {
        activeTouchId = null;
        const t0 = tt[0];
        const t1 = tt[1];
        lastPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        lastPinchMid = { x: (t0.clientX + t1.clientX) * 0.5, y: (t0.clientY + t1.clientY) * 0.5 };
      }
    }, { passive: true });

    this.domElement.addEventListener('touchmove', (e) => {
      const tt = e.targetTouches;
      if (tt.length === 0) return;
      e.preventDefault();
      if (tt.length === 2 && this.mode === 'drone') {
        const t0 = tt[0];
        const t1 = tt[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        const mid = { x: (t0.clientX + t1.clientX) * 0.5, y: (t0.clientY + t1.clientY) * 0.5 };
        if (lastPinchDist && dist > 10) {
          const ratio = lastPinchDist / dist;
          this.orbitRadius = THREE.MathUtils.clamp(this.orbitRadius * ratio, 6, 52);
        }
        if (lastPinchMid) {
          const dx = mid.x - lastPinchMid.x;
          const dy = mid.y - lastPinchMid.y;
          const panScale = this.orbitRadius * 0.0016;
          const right = new THREE.Vector3(Math.cos(this.orbitTheta), 0, -Math.sin(this.orbitTheta));
          const fwd = new THREE.Vector3(-Math.sin(this.orbitTheta), 0, -Math.cos(this.orbitTheta));
          this.orbitTarget.addScaledVector(right, -dx * panScale);
          this.orbitTarget.addScaledVector(fwd, dy * panScale);
          this.orbitTarget.x = THREE.MathUtils.clamp(this.orbitTarget.x, this.bounds.minX, this.bounds.maxX);
          this.orbitTarget.z = THREE.MathUtils.clamp(this.orbitTarget.z, this.bounds.minZ, this.bounds.maxZ);
        }
        lastPinchDist = dist;
        lastPinchMid = mid;
        return;
      }

      for (const t of tt) {
        if (t.identifier === activeTouchId) {
          const dx = t.clientX - this.lastPointer.x;
          const dy = t.clientY - this.lastPointer.y;
          this.lastPointer.x = t.clientX;
          this.lastPointer.y = t.clientY;
          if (this.mode === 'walk') {
            this.yaw -= dx * 0.0048;
            this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0042, -1.3, 1.3);
          } else {
            this.orbitTheta -= dx * 0.006;
            this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi - dy * 0.005, 0.18, 1.45);
          }
          break;
        }
      }
    }, { passive: false });

    const clearTouches = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === activeTouchId) activeTouchId = null;
      }
      const tt = e.targetTouches;
      if (tt.length < 2) {
        lastPinchDist = null;
        lastPinchMid = null;
      }
      if (tt.length === 1 && activeTouchId === null) {
        const t = tt[0];
        activeTouchId = t.identifier;
        this.lastPointer.x = t.clientX;
        this.lastPointer.y = t.clientY;
      }
    };
    this.domElement.addEventListener('touchend', clearTouches, { passive: true });
    this.domElement.addEventListener('touchcancel', clearTouches, { passive: true });
  }

  _resolveCollisions(x, z, footY) {
    const r = this.playerRadius;
    let nx = THREE.MathUtils.clamp(x, this.bounds.minX + r, this.bounds.maxX - r);
    let nz = THREE.MathUtils.clamp(z, this.bounds.minZ + r, this.bounds.maxZ - r);

    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.colliders) {
        if (typeof c.maxY === 'number' && footY >= c.maxY - 0.15) continue;
        const closestX = THREE.MathUtils.clamp(nx, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(nz, c.minZ, c.maxZ);
        const dx = nx - closestX;
        const dz = nz - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < r * r) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = r - dist;
            nx += (dx / dist) * push;
            nz += (dz / dist) * push;
          } else {
            // Inside box: push out along nearest edge
            const dLeft = Math.abs(nx - c.minX);
            const dRight = Math.abs(c.maxX - nx);
            const dTop = Math.abs(nz - c.minZ);
            const dBottom = Math.abs(c.maxZ - nz);
            const m = Math.min(dLeft, dRight, dTop, dBottom);
            if (m === dLeft) nx = c.minX - r;
            else if (m === dRight) nx = c.maxX + r;
            else if (m === dTop) nz = c.minZ - r;
            else nz = c.maxZ + r;
          }
        }
      }
    }
    return { x: nx, z: nz };
  }

  _moveHorizontal(dx, dz) {
    const footY = this.position.y - this.eyeHeight;
    const res = this._resolveCollisions(this.position.x + dx, this.position.z + dz, footY);
    this.position.x = res.x;
    this.position.z = res.z;
  }

  update(dt) {
    const clampedDt = Math.min(dt, 0.05);
    const curveAxis = (v) => Math.sign(v) * (0.35 * Math.abs(v) + 0.65 * v * v);

    if (this.mode === 'drone') {
      // Right stick smoothly orbits drone yaw/pitch simultaneously with left-stick panning
      if (this.touchLook.x !== 0 || this.touchLook.y !== 0) {
        this.orbitTheta -= curveAxis(this.touchLook.x) * 2.1 * clampedDt;
        this.orbitPhi = THREE.MathUtils.clamp(
          this.orbitPhi - curveAxis(this.touchLook.y) * 1.45 * clampedDt,
          0.18,
          1.45
        );
      }

      const moveSpeed = 10 * clampedDt;
      const fwdX = -Math.sin(this.orbitTheta);
      const fwdZ = -Math.cos(this.orbitTheta);
      const rightX = Math.cos(this.orbitTheta);
      const rightZ = -Math.sin(this.orbitTheta);
      let panFwd = 0;
      let panRight = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) panFwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) panFwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) panRight += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) panRight -= 1;
      panFwd += this.touchMove.y;
      panRight += this.touchMove.x;
      const panLen = Math.hypot(panFwd, panRight);
      if (panLen > 1) {
        panFwd /= panLen;
        panRight /= panLen;
      }
      if (panFwd !== 0 || panRight !== 0) {
        this.orbitTarget.x += (fwdX * panFwd + rightX * panRight) * moveSpeed;
        this.orbitTarget.z += (fwdZ * panFwd + rightZ * panRight) * moveSpeed;
      }
      if (this.keys.has('KeyE')) this.orbitTarget.y = Math.min(12, this.orbitTarget.y + 6 * clampedDt);
      if (this.keys.has('KeyQ')) this.orbitTarget.y = Math.max(0.5, this.orbitTarget.y - 6 * clampedDt);
      this.orbitTarget.x = THREE.MathUtils.clamp(this.orbitTarget.x, this.bounds.minX, this.bounds.maxX);
      this.orbitTarget.z = THREE.MathUtils.clamp(this.orbitTarget.z, this.bounds.minZ, this.bounds.maxZ);
      this.syncCamera();
      return;
    }

    // Walk mode — apply Right Stick ("Mouse" look) & keyboard turn first so simultaneous movement steers seamlessly
    if (this.touchLook.x !== 0 || this.touchLook.y !== 0) {
      this.yaw -= curveAxis(this.touchLook.x) * 2.25 * clampedDt;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch + curveAxis(this.touchLook.y) * 1.55 * clampedDt,
        -1.3,
        1.3
      );
    }
    if (this.keys.has('KeyQ')) this.yaw += 1.65 * clampedDt;
    if (this.keys.has('KeyE')) this.yaw -= 1.65 * clampedDt;

    let forwardInput = 0;
    let strafeInput = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forwardInput += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forwardInput -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafeInput += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafeInput -= 1;

    forwardInput += this.touchMove.y;
    strafeInput += this.touchMove.x;

    const len = Math.hypot(forwardInput, strafeInput);
    if (len > 1) {
      forwardInput /= len;
      strafeInput /= len;
    }

    const touchMag = Math.hypot(this.touchMove.x, this.touchMove.y);
    const touchSprint = touchMag > 0.88;
    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || touchSprint;
    const targetSpeed = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'))
      ? this.sprintSpeed
      : touchSprint
        ? this.walkSpeed + (this.sprintSpeed - this.walkSpeed) * 0.72
        : this.walkSpeed;

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    const desiredVx = (fwdX * forwardInput + rightX * strafeInput) * targetSpeed;
    const desiredVz = (fwdZ * forwardInput + rightZ * strafeInput) * targetSpeed;

    const accel = this.grounded ? 14 : 4.5;
    const t = 1 - Math.exp(-accel * clampedDt);
    this.velocity.x += (desiredVx - this.velocity.x) * t;
    this.velocity.z += (desiredVz - this.velocity.z) * t;

    const prevX = this.position.x;
    const prevZ = this.position.z;
    this._moveHorizontal(this.velocity.x * clampedDt, this.velocity.z * clampedDt);

    // Gravity & ground height (supports stairs/porches)
    const groundY = this.getGroundHeight(this.position.x, this.position.z);
    const targetEyeY = groundY + this.eyeHeight;

    if (!this.grounded) {
      this.velocity.y -= 17.5 * clampedDt;
      this.position.y += this.velocity.y * clampedDt;
      if (this.position.y <= targetEyeY) {
        this.position.y = targetEyeY;
        if (this.velocity.y < -3) this.landingDip = Math.min(0.12, -this.velocity.y * 0.014);
        this.velocity.y = 0;
        this.grounded = true;
      }
    } else {
      // Smoothly step up/down stairs/slopes
      const dy = targetEyeY - this.position.y;
      if (dy < -0.65) {
        this.grounded = false;
      } else {
        this.position.y += dy * (1 - Math.exp(-16 * clampedDt));
      }
    }

    // Subtle head-bob & synced footsteps when walking
    const movedDist = Math.hypot(this.position.x - prevX, this.position.z - prevZ);
    const actualSpeed = movedDist / Math.max(clampedDt, 1e-4);
    const targetBob = this.grounded && actualSpeed > 0.25 ? Math.min(1, actualSpeed / this.walkSpeed) : 0;
    this.bobAmount += (targetBob - this.bobAmount) * (1 - Math.exp(-10 * clampedDt));
    if (this.bobAmount > 0.01) {
      this.bobPhase += movedDist * (sprinting ? 2.55 : 3.2);
      this.stepAccum += movedDist;
      const strideLen = sprinting ? 1.55 : 1.05;
      if (this.stepAccum >= strideLen) {
        this.stepAccum = 0;
        this.onStep(this.position.x, this.position.z, sprinting);
      }
    }
    this.landingDip *= Math.exp(-12 * clampedDt);

    this.syncCamera();
  }

  syncCamera() {
    if (this.mode === 'drone') {
      const sinPhi = Math.sin(this.orbitPhi);
      const cx = this.orbitTarget.x + this.orbitRadius * sinPhi * Math.sin(this.orbitTheta);
      const cy = this.orbitTarget.y + this.orbitRadius * Math.cos(this.orbitPhi);
      const cz = this.orbitTarget.z + this.orbitRadius * sinPhi * Math.cos(this.orbitTheta);
      this.camera.position.set(cx, Math.max(1.2, cy), cz);
      this.camera.lookAt(this.orbitTarget);
      return;
    }

    const bobY = Math.sin(this.bobPhase * 2) * 0.038 * this.bobAmount - this.landingDip;
    const bobSide = Math.cos(this.bobPhase) * 0.018 * this.bobAmount;
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    this.camera.position.set(
      this.position.x + rightX * bobSide,
      this.position.y + bobY,
      this.position.z + rightZ * bobSide
    );

    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }
}
