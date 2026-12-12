import * as THREE from 'three';

/**
 * Architectural 3D geometry helpers with exposed rafter tails, recessed screened/glazed
 * slider windows, arched-lite garage doors, sword ferns, and clean world-unit UVs.
 */

export function addShadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

export function createWorldTiledBox(w, h, d, material, tileW = 2.0, tileH = 2.0) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const norm = geo.attributes.normal;
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (nx > 0.5) {
      uv.setXY(i, (z + d / 2) / tileW, (y + h / 2) / tileH);
    } else if (ny > 0.5) {
      uv.setXY(i, (x + w / 2) / tileW, (z + d / 2) / tileW);
    } else {
      uv.setXY(i, (x + w / 2) / tileW, (y + h / 2) / tileH);
    }
  }
  uv.needsUpdate = true;
  return addShadow(new THREE.Mesh(geo, material));
}

export function createGablePrism(span, rise, thickness, material, tileW = 2.0, tileH = 2.0) {
  const shape = new THREE.Shape();
  shape.moveTo(-span / 2, 0);
  shape.lineTo(span / 2, 0);
  shape.lineTo(0, rise);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -thickness / 2);

  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) / tileW, uv.getY(i) / tileH);
  }
  uv.needsUpdate = true;
  return addShadow(new THREE.Mesh(geo, material));
}

/**
 * Symmetrical gable roof with authentic exposed white painted rafter tails,
 * sloped underside sheathing, fascia boards, rake trim, gutters, and ridge cap.
 */
export function createGableRoof({
  span,
  length,
  rise,
  eaveOverhang = 0.55,
  gableOverhang = 0.42,
  thickness = 0.16,
  roofMat,
  trimMat,
  soffitMat,
  gutterMat,
  addGutters = true,
  exposedRafters = true,
  rafterSpacing = 0.62,
}) {
  const group = new THREE.Group();
  const halfSpan = span / 2 + eaveOverhang;
  const fullLen = length + gableOverhang * 2;
  const slopeAngle = Math.atan2(rise, span / 2);
  const slopeDrop = eaveOverhang * Math.tan(slopeAngle);
  const slopeLen = Math.hypot(halfSpan, rise + slopeDrop);

  for (const side of [-1, 1]) {
    // Upper shingled roof deck
    const slab = createWorldTiledBox(slopeLen, thickness, fullLen, roofMat, 1.85, 1.85);
    slab.position.set(
      side * (halfSpan / 2),
      rise - (rise + slopeDrop) / 2 + thickness / 2,
      0
    );
    slab.rotation.z = -side * slopeAngle;
    group.add(slab);

    // Painted white underside tongue-and-groove roof sheathing (visible under open eaves & porch!)
    const underDeck = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.04, 0.035, fullLen - 0.04), soffitMat || trimMat),
      false,
      true
    );
    underDeck.position.set(
      side * (halfSpan / 2),
      rise - (rise + slopeDrop) / 2 - 0.015,
      0
    );
    underDeck.rotation.z = -side * slopeAngle;
    group.add(underDeck);

    // Authentic exposed white painted rafter tails under eave overhang
    if (exposedRafters) {
      const count = Math.max(3, Math.floor(fullLen / rafterSpacing));
      const tailLen = eaveOverhang + 0.18;
      const tailGeo = new THREE.BoxGeometry(tailLen, 0.12, 0.055);
      for (let i = 0; i <= count; i++) {
        const rz = -fullLen / 2 + 0.18 + ((fullLen - 0.36) * i) / count;
        const tail = new THREE.Mesh(tailGeo, trimMat);
        tail.position.set(
          side * (span / 2 + eaveOverhang * 0.48),
          -slopeDrop * 0.52 - 0.07,
          rz
        );
        tail.rotation.z = -side * slopeAngle;
        group.add(tail);
      }
    }

    // Crisp outer eave fascia board + charcoal roof drip-edge flashing lip
    const fascia = addShadow(new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.19, fullLen + 0.04),
      trimMat
    ));
    fascia.position.set(side * (halfSpan + 0.01), -slopeDrop - 0.01, 0);
    group.add(fascia);

    const dripMat = new THREE.MeshStandardMaterial({ color: 0x2c3037, roughness: 0.55, metalness: 0.35 });
    const eaveDrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.032, fullLen + 0.06),
      dripMat
    );
    eaveDrip.position.set(side * (halfSpan + 0.014), -slopeDrop + 0.088, 0);
    group.add(eaveDrip);

    // Aluminum rain gutter with crisp end-caps
    if (addGutters && gutterMat) {
      const gutter = addShadow(new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.1, fullLen + 0.06),
        gutterMat
      ));
      gutter.position.set(side * (halfSpan + 0.085), -slopeDrop - 0.01, 0);
      group.add(gutter);
      for (const ez of [-1, 1]) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.112, 0.025), gutterMat);
        cap.position.set(side * (halfSpan + 0.085), -slopeDrop - 0.01, ez * (fullLen / 2 + 0.03));
        group.add(cap);
      }
    }
  }

  // Rake bargeboard trim & charcoal rake drip-edge on front & back gable edges
  const rakeDripMat = new THREE.MeshStandardMaterial({ color: 0x2c3037, roughness: 0.55, metalness: 0.35 });
  for (const zSide of [-1, 1]) {
    for (const xSide of [-1, 1]) {
      const rake = addShadow(new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.06, 0.18, 0.055),
        trimMat
      ));
      rake.position.set(
        xSide * (halfSpan / 2),
        rise - (rise + slopeDrop) / 2 + 0.01,
        zSide * (fullLen / 2 + 0.01)
      );
      rake.rotation.z = -xSide * slopeAngle;
      group.add(rake);

      const rakeDrip = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.08, 0.032, 0.065),
        rakeDripMat
      );
      rakeDrip.position.set(
        xSide * (halfSpan / 2),
        rise - (rise + slopeDrop) / 2 + 0.105,
        zSide * (fullLen / 2 + 0.015)
      );
      rakeDrip.rotation.z = -xSide * slopeAngle;
      group.add(rakeDrip);
    }
  }

  // Shingled ridge cap
  const ridge = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.09, fullLen + 0.05),
    roofMat
  ));
  ridge.position.set(0, rise + thickness * 0.65, 0);
  group.add(ridge);

  return group;
}

/**
 * Recessed architectural window with deep shadow reveal, outer casing, stepped sill & apron,
 * authentic screened-left / reflective-right slider glass panes, and warm interior backing.
 */
export function createWindow({
  width = 1.15,
  height = 1.2,
  trimMat,
  frameMat,
  glassMat,
  screenGlassMat = null,
  glowMat,
  cols = 2,
  rows = 1,
  doubleHung = false,
}) {
  const g = new THREE.Group();
  const trimW = 0.095;
  const depth = 0.13;
  const fMat = frameMat || trimMat;

  // Interior warm room backing (recessed behind outer wall plane)
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.06, height - 0.06),
    glowMat
  );
  back.position.z = 0.012;
  g.add(back);

  // Subtle horizontal interior Venetian blind slats for daytime realism
  const blindMat = new THREE.MeshStandardMaterial({ color: 0xd9d4c8, roughness: 0.85, transparent: true, opacity: 0.35 });
  const blindStrip = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.1, height * 0.28), blindMat);
  blindStrip.position.set(0, height * 0.32, 0.018);
  g.add(blindStrip);

  // Split slider glass: left screened half with subtle dark screen border + right clear reflective half (authentic match to hr_515s.jpg!)
  if (cols === 2 && !doubleHung) {
    const halfW = (width - 0.08) / 2;
    const leftPane = new THREE.Mesh(
      new THREE.PlaneGeometry(halfW, height - 0.08),
      screenGlassMat || glassMat
    );
    leftPane.position.set(-halfW / 2, 0, 0.038);
    g.add(leftPane);

    const screenBorderMat = new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.72 });
    const screenFrameTop = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.018, 0.016), screenBorderMat);
    screenFrameTop.position.set(-halfW / 2, height / 2 - 0.052, 0.044);
    g.add(screenFrameTop);
    const screenFrameBot = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.018, 0.016), screenBorderMat);
    screenFrameBot.position.set(-halfW / 2, -height / 2 + 0.052, 0.044);
    g.add(screenFrameBot);

    const rightPane = new THREE.Mesh(
      new THREE.PlaneGeometry(halfW, height - 0.08),
      glassMat
    );
    rightPane.position.set(halfW / 2, 0, 0.026);
    g.add(rightPane);
  } else {
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 0.06, height - 0.06),
      glassMat
    );
    glass.position.z = 0.032;
    g.add(glass);
  }

  // Outer white casing trim with slight drip cap, projecting sill horn & lower sill apron (v2_58s_hvac.jpg, hr_515s.jpg!)
  const topTrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(width + trimW * 2.15, trimW * 1.15, depth), trimMat));
  topTrim.position.set(0, height / 2 + trimW * 0.45, depth / 2);
  g.add(topTrim);

  const sill = addShadow(new THREE.Mesh(new THREE.BoxGeometry(width + trimW * 2.55, trimW * 0.56, depth + 0.062), trimMat));
  sill.position.set(0, -height / 2 - trimW * 0.16, depth / 2 + 0.028);
  g.add(sill);

  const sillApron = addShadow(new THREE.Mesh(new THREE.BoxGeometry(width + trimW * 2.0, trimW * 0.58, depth * 0.76), trimMat));
  sillApron.position.set(0, -height / 2 - trimW * 0.68, depth * 0.38);
  g.add(sillApron);

  for (const s of [-1, 1]) {
    const sideTrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(trimW, height, depth * 0.85), trimMat));
    sideTrim.position.set(s * (width / 2 + trimW * 0.45), 0, depth * 0.42);
    g.add(sideTrim);

    const sashSide = new THREE.Mesh(new THREE.BoxGeometry(0.045, height - 0.04, 0.06), fMat);
    sashSide.position.set(s * (width / 2 - 0.025), 0, 0.045);
    g.add(sashSide);
  }

  for (const s of [-1, 1]) {
    const sashH = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.048, 0.06), fMat);
    sashH.position.set(0, s * (height / 2 - 0.025), 0.045);
    g.add(sashH);
  }

  // Vertical center slider stile / muntins
  for (let c = 1; c < cols; c++) {
    const x = -width / 2 + (width * c) / cols;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.042, height - 0.06, 0.052), fMat);
    bar.position.set(x, 0, 0.048);
    g.add(bar);
  }
  for (let r = 1; r < rows; r++) {
    const y = -height / 2 + (height * r) / rows;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, 0.04, 0.048), fMat);
    bar.position.set(0, y, 0.048);
    g.add(bar);
  }

  return g;
}

/**
 * Sectional carriage-style double garage door with 4 top arched 5-pane mullioned window bays,
 * recessed door opening, panel reliefs, and bottom weather seal (exact match to f_04_038s.jpg).
 */
export function createGarageDoor({
  width = 4.95,
  height = 2.18,
  doorMat,
  trimMat,
  glassMat,
  glowMat,
}) {
  const g = new THREE.Group();

  // Deep crisp surround trim + recessed jamb reveal
  const topT = addShadow(new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.14, 0.22), trimMat));
  topT.position.set(0, height + 0.06, 0.06);
  g.add(topT);
  for (const s of [-1, 1]) {
    const sideT = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, height + 0.12, 0.22), trimMat));
    sideT.position.set(s * (width / 2 + 0.07), height / 2, 0.06);
    g.add(sideT);
  }

  // Recessed dark jamb backing
  const slab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.07), doorMat));
  slab.position.set(0, height / 2, -0.02);
  g.add(slab);

  // Rubber bottom sweep
  const seal = new THREE.Mesh(new THREE.BoxGeometry(width, 0.045, 0.08), new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.9 }));
  seal.position.set(0, 0.022, -0.01);
  g.add(seal);

  // 4 horizontal sectional rows
  const rows = 4;
  const rowH = height / rows;
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x222733, roughness: 0.8 });

  for (let r = 0; r < rows; r++) {
    const cy = r * rowH + rowH / 2;
    if (r > 0) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.02, 0.02, 0.085), seamMat);
      seam.position.set(0, r * rowH, -0.01);
      g.add(seam);
    }

    const panelCount = 4;
    const pw = (width - 0.32) / panelCount;
    for (let c = 0; c < panelCount; c++) {
      const cx = -width / 2 + 0.16 + pw * (c + 0.5);
      if (r === rows - 1 && glassMat && glowMat) {
        // Arched carriage window bay with 4 narrow vertical mullions (= 5 crisp glass lites per bay, f_04_038s.jpg!)
        const winW = pw - 0.16;
        const winH = rowH * 0.6;
        const bk = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), glowMat);
        bk.position.set(cx, cy - 0.01, 0.02);
        g.add(bk);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), glassMat);
        gl.position.set(cx, cy - 0.01, 0.026);
        g.add(gl);
        // Dark window frame & 4 vertical mullions (5 lites!)
        for (let m = 1; m <= 4; m++) {
          const mx = cx - winW / 2 + (winW * m) / 5;
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, winH, 0.02), doorMat);
          bar.position.set(mx, cy - 0.01, 0.032);
          g.add(bar);
        }
        // Subtle gentle-arch valance header corners matching f_04_038s.jpg
        for (const side of [-1, 1]) {
          const corner = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.068, 0.024), doorMat);
          corner.position.set(cx + side * (winW / 2 - 0.075), cy + winH / 2 - 0.03, 0.034);
          corner.rotation.z = side * -0.14;
          g.add(corner);
        }
      } else {
        // Beveled long raised rectangular carriage panel
        const relief = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.16, rowH * 0.62, 0.025), doorMat);
        relief.position.set(cx, cy, 0.02);
        g.add(relief);
        const shadowLine = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.14, rowH * 0.64, 0.008), seamMat);
        shadowLine.position.set(cx, cy, 0.012);
        g.add(shadowLine);
      }
    }
  }

  return g;
}

export function createShrub({ radius = 0.65, height = 0.8, leafMats, seed = 1 }) {
  const g = new THREE.Group();
  let s = (seed * 4127 + 12345) % 233280;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < 5; i++) {
    const r = radius * (i === 0 ? 0.72 : 0.42 + rand() * 0.25);
    const m = addShadow(new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      leafMats[i % leafMats.length]
    ), false, true);
    const ang = (i / 4) * Math.PI * 2 + rand();
    const d = i === 0 ? 0 : radius * 0.45;
    m.position.set(Math.cos(ang) * d, height * 0.45 + (rand() - 0.5) * 0.14, Math.sin(ang) * d);
    m.scale.set(1.08, height / (radius * 1.48), 1.08);
    g.add(m);
  }
  return g;
}

/**
 * California Redwood Sword Fern cluster using curved alpha-cutout fronds.
 */
export function createSwordFern(fernMat, scale = 1.0, seed = 1) {
  const g = new THREE.Group();
  const count = 7;
  const geo = new THREE.PlaneGeometry(0.42 * scale, 0.92 * scale);
  geo.translate(0, 0.46 * scale, 0);
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + seed * 0.7;
    const frond = new THREE.Mesh(geo, fernMat);
    frond.rotation.y = ang;
    frond.rotation.x = 0.62 + (i % 2) * 0.24;
    g.add(frond);
  }
  return g;
}

export function createFenceRun({ x1, z1, x2, z2, height = 1.85, fenceMat, postMat }) {
  const g = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);

  const panel = createWorldTiledBox(0.08, height, len, fenceMat, 1.8, height);
  panel.position.set((x1 + x2) / 2, height / 2, (z1 + z2) / 2);
  panel.rotation.y = angle;
  g.add(panel);

  // Horizontal cap rail
  const cap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, len + 0.06), postMat || fenceMat));
  cap.position.set((x1 + x2) / 2, height + 0.025, (z1 + z2) / 2);
  cap.rotation.y = angle;
  g.add(cap);

  const steps = Math.max(1, Math.round(len / 2.4));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const post = addShadow(new THREE.Mesh(
      new THREE.BoxGeometry(0.13, height + 0.1, 0.13),
      postMat || fenceMat
    ));
    post.position.set(x1 + dx * t, (height + 0.1) / 2, z1 + dz * t);
    g.add(post);
  }
  return g;
}

/**
 * Detailed 6-panel Front Entry Door with crisp white casing, dark charcoal-navy door leaf,
 * raised panels, handle & deadbolt, and lush evergreen wreath (exact match to fe_20_260s.jpg).
 */
export function createEntryDoor({
  width = 1.02,
  height = 2.15,
  doorMat,
  trimMat,
  hardwareMat,
  withWreath = true,
}) {
  const g = new THREE.Group();

  // Crisp outer white casing surround
  const topF = addShadow(new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.12, 0.14), trimMat));
  topF.position.set(0, height + 0.06, 0.06);
  g.add(topF);
  for (const s of [-1, 1]) {
    const sideF = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, height + 0.12, 0.14), trimMat));
    sideF.position.set(s * (width / 2 + 0.06), height / 2, 0.06);
    g.add(sideF);
  }

  // Dark charcoal-navy door slab
  const leaf = addShadow(new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.065), doorMat));
  leaf.position.set(0, height / 2, 0.03);
  g.add(leaf);

  // 6 sculpted raised architectural panels with subtle inner shadow molding frames (3 rows x 2 columns)
  const panelMat = doorMat.clone();
  panelMat.roughness = 0.56;
  const panelTrimMat = doorMat.clone();
  panelTrimMat.color = doorMat.color.clone().multiplyScalar(0.68);
  panelTrimMat.roughness = 0.72;
  const rowsY = [0.42, 1.06, 1.66];
  const rowsH = [0.44, 0.52, 0.44];
  for (let r = 0; r < 3; r++) {
    for (const px of [-width * 0.21, width * 0.21]) {
      const recess = new THREE.Mesh(new THREE.BoxGeometry(width * 0.34, rowsH[r] + 0.035, 0.014), panelTrimMat);
      recess.position.set(px, rowsY[r], 0.062);
      g.add(recess);
      const p = new THREE.Mesh(new THREE.BoxGeometry(width * 0.29, rowsH[r] - 0.02, 0.024), panelMat);
      p.position.set(px, rowsY[r], 0.069);
      g.add(p);
    }
  }

  // Handle & deadbolt on left side (matching fe_20_260s.jpg!)
  const hMat = hardwareMat || trimMat;
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.065), hMat);
  lever.position.set(-width * 0.38, 0.98, 0.085);
  g.add(lever);
  const deadbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.035, 10), hMat);
  deadbolt.rotation.x = Math.PI / 2;
  deadbolt.position.set(-width * 0.38, 1.15, 0.075);
  g.add(deadbolt);

  // Lush layered evergreen pine-needle & berry front door wreath (fe_20_260s.jpg!)
  if (withWreath) {
    const wreathGroup = new THREE.Group();
    const wMat1 = new THREE.MeshStandardMaterial({ color: 0x264223, roughness: 0.9 });
    const wMat2 = new THREE.MeshStandardMaterial({ color: 0x355830, roughness: 0.88 });
    const wMat3 = new THREE.MeshStandardMaterial({ color: 0x456b39, roughness: 0.86 });
    const berryMat = new THREE.MeshStandardMaterial({ color: 0x9e2524, roughness: 0.42 });
    const ring = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 22), wMat1));
    wreathGroup.add(ring);
    const mats = [wMat1, wMat2, wMat3];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rad = 0.21 + (i % 3) * 0.028;
      const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.115, 5), mats[i % 3]);
      sprig.position.set(Math.cos(a) * rad, Math.sin(a) * rad, 0.032 + (i % 2) * 0.018);
      sprig.rotation.z = a + 0.35 + (i % 3 - 1) * 0.28;
      sprig.rotation.x = 0.32;
      wreathGroup.add(sprig);
      if (i % 5 === 0) {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), berryMat);
        berry.position.set(Math.cos(a + 0.08) * 0.24, Math.sin(a + 0.08) * 0.24, 0.068);
        wreathGroup.add(berry);
      }
    }
    // Subtle pine-cone / crimson ribbon bow accent at bottom of wreath
    const bowMat = new THREE.MeshStandardMaterial({ color: 0x7a2a24, roughness: 0.72 });
    for (const s of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.014, 6, 10), bowMat);
      loop.position.set(s * 0.038, -0.25, 0.068);
      loop.rotation.z = s * 0.4;
      wreathGroup.add(loop);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.11, 0.008), bowMat);
      tail.position.set(s * 0.028, -0.32, 0.065);
      tail.rotation.z = s * 0.18;
      wreathGroup.add(tail);
    }
    wreathGroup.position.set(0, 1.48, 0.088);
    g.add(wreathGroup);
  }

  return g;
}

/**
 * Dark-stained vertical baluster deck railing between (x1,z1) and (x2,z2) at deck top y = baseY.
 */
export function createBalusterRailing({ x1, z1, x2, z2, baseY = 0.68, height = 0.94, woodMat }) {
  const g = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;

  // Wide flat top cap rail (supports pumpkins & planters!) + bottom rail
  const topCap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.055, len + 0.08), woodMat));
  topCap.position.set(cx, baseY + height, cz);
  topCap.rotation.y = angle;
  g.add(topCap);

  const botRail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, len), woodMat));
  botRail.position.set(cx, baseY + 0.09, cz);
  botRail.rotation.y = angle;
  g.add(botRail);

  // Structural corner/mid posts
  const postCount = Math.max(2, Math.round(len / 1.9));
  for (let i = 0; i <= postCount; i++) {
    const t = i / postCount;
    const post = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, height + 0.02, 0.11), woodMat));
    post.position.set(x1 + dx * t, baseY + height / 2, z1 + dz * t);
    g.add(post);
  }

  // Closely spaced vertical balusters (~14cm on center)
  const balCount = Math.max(4, Math.round(len / 0.145));
  const balGeo = new THREE.BoxGeometry(0.04, height - 0.1, 0.04);
  for (let i = 1; i < balCount; i++) {
    const t = i / balCount;
    const bal = new THREE.Mesh(balGeo, woodMat);
    bal.position.set(x1 + dx * t, baseY + height / 2 + 0.02, z1 + dz * t);
    g.add(bal);
  }
  return g;
}

