import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LIDAR_TREES, sampleLidarDem } from './lidarData.js';
import {
  addShadow,
  createWorldTiledBox,
  createGablePrism,
  createGableRoof,
  createWindow,
  createGarageDoor,
  createEntryDoor,
  createBalusterRailing,
  createShrub,
  createSwordFern,
  createFenceRun,
} from './archHelpers.js';
import {
  createVerticalT11PBR,
  createShinglePBR,
  createStampedPaverPBR,
  createDeckWoodPBR,
  createFrontDeckWoodPBR,
  createWelcomeSignTexture,
  createRetainingWallPBR,
  createRedwoodBarkPBR,
  createIvyPBR,
  createRedwoodFrondTexture,
  createFernFrondTexture,
  createContactShadowTexture,
  createPorchGatherWallTexture,
  createDeckRugTexture,
  createInteriorRoomTexture,
  createHeartWreathTexture,
  createDragonflyTexture,
  createPowerwallTexture,
  createMountainRidgeTexture,
  createGrassTexture,
  createAsphaltTexture,
  createWoodFenceTexture,
  createMulchTexture,
  createTrailerSidingTexture,
  createHerbsPlanterTexture,
  createGravelPBR,
  createHvacFrontTexture,
  createClapboardTexture,
  createBrickTexture,
  createResinShedDoorTexture,
  createShadeSailTexture,
  createWickerTexture,
  createCraftBeerPackTexture,
} from './textures.js';

/**
 * Accurate 3D architectural reconstruction of "120 Redwood Grove" ("The Roses")
 * including the full Front Entry Door, Cantilevered 2nd-Story Overhang, Walkable Raised
 * Front Entry Deck & Baluster Railings, Covered Lounge Porch, Driveway, Left Shed Alley,
 * Backyard Deck & Play Lawn, and Coast Redwood Grove.
 *
 * Coordinate System (1 unit = 1 meter):
 *   +Z = Front / Stamped Concrete Driveway / Street
 *   -Z = Backyard / Wood Deck / Turf Play Yard / Redwood Forest
 *   -X = Left Side (facing garage) / Shed Walkway / Retaining Wall / Uphill Ivy Bank & Road
 *   +X = Right Side (facing garage) / Covered Porch / Raised Front Entry Deck & Front Door / Gravel Path
 */
export function buildHomeScene(scene) {
  const exportRoot = new THREE.Group();
  exportRoot.name = 'HomeExteriorModel';
  scene.add(exportRoot);

  const texLoader = new THREE.TextureLoader();

  // =========================================================================
  // 1. PBR MATERIALS
  // =========================================================================
  const sidingPBR = createVerticalT11PBR('#aeb9cb', 12, 1, 1);
  const sidingMat = new THREE.MeshStandardMaterial({
    map: sidingPBR.map,
    bumpMap: sidingPBR.bumpMap,
    bumpScale: 0.032,
    roughness: 0.82,
    metalness: 0.02,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf2f4f7,
    roughness: 0.56,
    metalness: 0.04,
  });

  const soffitMat = new THREE.MeshStandardMaterial({
    color: 0xf7f9fb,
    emissive: 0x7c848e,
    emissiveIntensity: 0.45,
    roughness: 0.84,
  });

  const gutterMat = new THREE.MeshStandardMaterial({
    color: 0xe6eaf0,
    roughness: 0.36,
    metalness: 0.3,
  });

  const roofPBR = createShinglePBR(1, 1);
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofPBR.map,
    bumpMap: roofPBR.bumpMap,
    bumpScale: 0.048,
    roughness: 0.88,
    metalness: 0.05,
  });

  const garageDoorMat = new THREE.MeshStandardMaterial({
    color: 0x3b4356,
    roughness: 0.48,
    metalness: 0.16,
  });

  const frontDoorMat = new THREE.MeshStandardMaterial({
    color: 0x373c46,
    roughness: 0.52,
    metalness: 0.12,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x223344,
    roughness: 0.05,
    metalness: 0.12,
    reflectivity: 1.0,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.42,
  });

  const screenGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x16202a,
    roughness: 0.55,
    metalness: 0.08,
    envMapIntensity: 0.45,
    transparent: true,
    opacity: 0.64,
  });

  const interiorRoomTex = createInteriorRoomTexture();
  const windowGlowMat = new THREE.MeshStandardMaterial({
    map: interiorRoomTex,
    emissive: 0xffc874,
    emissiveMap: interiorRoomTex,
    emissiveIntensity: 0.28,
    roughness: 0.85,
  });

  const stringBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff5dc,
    emissive: 0xffcc70,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });

  const paverPBR = createStampedPaverPBR(1, 1);
  const paverMat = new THREE.MeshStandardMaterial({
    map: paverPBR.map,
    bumpMap: paverPBR.bumpMap,
    bumpScale: 0.045,
    roughness: 0.86,
  });

  const deckPBR = createDeckWoodPBR(5, 3);
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckPBR.map,
    bumpMap: deckPBR.bumpMap,
    bumpScale: 0.035,
    roughness: 0.78,
  });

  const frontDeckPBR = createFrontDeckWoodPBR(2, 4);
  const frontDeckMat = new THREE.MeshStandardMaterial({
    map: frontDeckPBR.map,
    bumpMap: frontDeckPBR.bumpMap,
    bumpScale: 0.042,
    roughness: 0.86,
  });

  const darkDeckWoodMat = new THREE.MeshStandardMaterial({
    color: 0x4c433b,
    roughness: 0.88,
  });

  const retainingPBR = createRetainingWallPBR(1, 1);
  const retainingMat = new THREE.MeshStandardMaterial({
    map: retainingPBR.map,
    bumpMap: retainingPBR.bumpMap,
    bumpScale: 0.05,
    roughness: 0.9,
  });

  const fenceTex = createWoodFenceTexture(['#8c6f54', '#7e634a', '#987b5e', '#725841'], 3, 1);
  const fenceMat = new THREE.MeshStandardMaterial({
    map: fenceTex,
    roughness: 0.88,
  });

  const woodPostMat = new THREE.MeshStandardMaterial({
    color: 0x6d5641,
    roughness: 0.9,
  });

  const turfTex = createGrassTexture('#4b7a3d', 8, 6);
  const turfMat = new THREE.MeshStandardMaterial({
    map: turfTex,
    roughness: 0.96,
  });

  const forestFloorTex = createMulchTexture('#473728', 24, 24);
  const forestFloorMat = new THREE.MeshStandardMaterial({
    map: forestFloorTex,
    roughness: 0.98,
  });

  const ivyPBR = createIvyPBR(11, 8);
  const ivyMat = new THREE.MeshStandardMaterial({
    map: ivyPBR.map,
    bumpMap: ivyPBR.bumpMap,
    bumpScale: 0.08,
    roughness: 0.88,
  });

  const asphaltTex = createAsphaltTexture(14, 2);
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.92,
  });

  const gravelPBR = createGravelPBR(5, 34);
  const gravelMat = new THREE.MeshStandardMaterial({
    map: gravelPBR.map,
    bumpMap: gravelPBR.bumpMap,
    bumpScale: 0.045,
    roughness: 0.94,
  });
  const stepStoneMat = new THREE.MeshStandardMaterial({
    color: 0xc2c5c1,
    roughness: 0.88,
  });

  const barkPBR = createRedwoodBarkPBR(2, 6);
  const redwoodBarkMat = new THREE.MeshStandardMaterial({
    map: barkPBR.map,
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.085,
    roughness: 0.95,
  });

  const frondTex = createRedwoodFrondTexture();
  const redwoodFrondMat = new THREE.MeshStandardMaterial({
    map: frondTex,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });

  const fernTex = createFernFrondTexture();
  const fernMat = new THREE.MeshStandardMaterial({
    map: fernTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.86,
  });

  const contactShadowTex = createContactShadowTexture();
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });

  const shrubLeafMats = [
    new THREE.MeshStandardMaterial({ color: 0x456932, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0x557b3d, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0x395a2a, roughness: 0.88 }),
  ];

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x22262c,
    roughness: 0.4,
    metalness: 0.72,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0x996342,
    roughness: 0.34,
    metalness: 0.78,
  });

  const silverMetalMat = new THREE.MeshStandardMaterial({
    color: 0xc2cad2,
    roughness: 0.28,
    metalness: 0.82,
  });

  const shedWallMat = new THREE.MeshStandardMaterial({
    color: 0xe8e6de,
    roughness: 0.62,
  });

  const coverFabricMat = new THREE.MeshStandardMaterial({
    color: 0x282b31,
    roughness: 0.86,
  });

  const powerwallTex = createPowerwallTexture();
  const powerwallFaceMat = new THREE.MeshStandardMaterial({
    map: powerwallTex,
    roughness: 0.24,
    metalness: 0.12,
  });
  const powerwallSideMat = new THREE.MeshStandardMaterial({
    color: 0xdfe3e8,
    roughness: 0.32,
    metalness: 0.14,
  });
  const powerwallMats = [
    powerwallSideMat, powerwallSideMat, powerwallSideMat, powerwallSideMat,
    powerwallFaceMat, powerwallFaceMat,
  ];

  // =========================================================================
  // 2. HELPERS: COLLIDERS, CONTACT SHADOWS, MINIMAP
  // =========================================================================
  const colliders = [];
  const minimapFeatures = [];
  const animatedFans = [];
  const eveningPointLights = [];

  function addCollider(minX, maxX, minZ, maxZ, maxY = 10) {
    colliders.push({ minX, maxX, minZ, maxZ, maxY });
  }

  function addContactShadow(x, y, z, w, d) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), contactShadowMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    exportRoot.add(m);
    return m;
  }

  // =========================================================================
  // 3. TOPOGRAPHY, 360° MOUNTAIN RIDGE BACKDROP, DRIVEWAY & WALKWAYS
  // =========================================================================
  const ridgeTex = createMountainRidgeTexture();
  ridgeTex.repeat.set(3, 1);
  const ridgeCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(126, 126, 68, 48, 1, true),
    new THREE.MeshBasicMaterial({
      map: ridgeTex,
      transparent: true,
      alphaTest: 0.12,
      side: THREE.BackSide,
      fog: true,
    })
  );
  ridgeCylinder.position.y = 22;
  scene.add(ridgeCylinder);

  // =========================================================================
  // 2. CONTINUOUS HILLSIDE-CARVED MOUNTAIN ROADS: NORTHRIDGE DR -> GLENWOOD DR T-INTERSECTION
  // Verified against 11-min walkthrough (170s-415s, hr_225s.jpg) + 200m aerial ortho + USGS LiDAR DEM!
  // Northridge Dr descends along the left (-X) side past the Victorian neighbor, T-Rex & Cat Mailbox ("120"),
  // sweeps past the driveway & vintage trailer, and meets Glenwood Dr (double-yellow 2-lane road along the
  // flat y ≈ -6.1m LiDAR shelf at x = 25.2) at the iconic "GLENWOOD ACRES" T-intersection!
  // =========================================================================
  const roadCtrlPts = [
    new THREE.Vector3(24.8, -5.95, 45.8),  // Flush T-intersection into Glenwood Dr ("GLENWOOD ACRES" corner!)
    new THREE.Vector3(19.6, -4.05, 41.6),  // Final straight descent past holiday corner mound & STOP stencil
    new THREE.Vector3(13.8, -1.95, 38.2),  // Passing yellow "NO OUTLET" sign behind vintage trailer
    new THREE.Vector3(6.4, -0.45, 36.2),   // Sweeping cleanly past trailer nose & ivy triangle
    new THREE.Vector3(-1.5, 0.0, 32.8),    // Flush y = 0.0 across front driveway mouth
    new THREE.Vector3(-8.4, 0.1, 30.8),    // Sweeping right past Cat Mailbox "120" & front-left driveway corner!
    new THREE.Vector3(-11.0, 0.95, 24.8),  // Climbing gently past blue pots & lower spiral trees
    new THREE.Vector3(-11.8, 1.95, 17.2),  // Passing wooden T-Rex & spiral trees overlooking Tesla/Rogue/Santa
    new THREE.Vector3(-12.4, 2.95, 9.2),   // Passing candy canes & spiral trees above garage & shade sail
    new THREE.Vector3(-13.5, 3.85, 0.5),   // Overlooking left gable end of main 2-story house
    new THREE.Vector3(-15.6, 4.65, -13.0),
  ];
  const roadCurve = new THREE.CatmullRomCurve3(roadCtrlPts, false, 'catmullrom', 0.45);
  const roadWidth = 4.6;
  const roadHalfW = roadWidth / 2;
  const roadSegs = 120;
  const roadSamples = [];

  const rPosArr = [];
  const rUvArr = [];
  const rIdxArr = [];
  let accumLen = 0;
  let prevPt = null;

  for (let i = 0; i <= roadSegs; i++) {
    const t = i / roadSegs;
    const pt = roadCurve.getPoint(t);
    const tan = roadCurve.getTangent(t);
    const nx = -tan.z;
    const nz = tan.x;
    const nLen = Math.hypot(nx, nz) || 1;
    const ux = nx / nLen;
    const uz = nz / nLen;
    if (prevPt) accumLen += pt.distanceTo(prevPt);
    prevPt = pt;

    roadSamples.push({ x: pt.x, y: pt.y, z: pt.z, ux, uz });

    const lx = pt.x - ux * roadHalfW;
    const lz = pt.z - uz * roadHalfW;
    const rx = pt.x + ux * roadHalfW;
    const rz = pt.z + uz * roadHalfW;

    rPosArr.push(lx, pt.y + 0.025, lz);
    rPosArr.push(rx, pt.y + 0.025, rz);
    rUvArr.push(0, accumLen / 5.5);
    rUvArr.push(1, accumLen / 5.5);

    if (i < roadSegs) {
      const base = i * 2;
      rIdxArr.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  function getRoadInfo(x, z) {
    let bestDistSq = Infinity;
    let bestSample = roadSamples[0];
    for (let i = 0; i < roadSamples.length; i++) {
      const s = roadSamples[i];
      const dx = x - s.x;
      const dz = z - s.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestSample = s;
      }
    }
    return { dist: Math.sqrt(bestDistSq), y: bestSample.y, sample: bestSample };
  }

  // Glenwood Dr: wider 2-lane mountain road running along the flat USGS LiDAR ravine floor (x = 25.2, y ≈ -6.1m, z = -42..+64)
  const glenwoodX = 25.2;
  const glenwoodHalfW = 3.05;
  function getGlenwoodY(z) {
    const cz = THREE.MathUtils.clamp(z, -42, 64);
    return sampleLidarDem(glenwoodX, cz);
  }
  function getGlenwoodInfo(x, z) {
    const inZ = z >= -42 && z <= 64;
    const dz = inZ ? 0 : (z < -42 ? -42 - z : z - 64);
    const dx = Math.abs(x - glenwoodX);
    return { dist: Math.hypot(dx, dz), dx, y: getGlenwoodY(z) };
  }

  // Helper to get road centerline (x, y) along the left uphill leg for any z in [-14..30]
  function getLeftRoadAtZ(z) {
    let best = roadSamples[roadSamples.length - 1];
    let bestDz = Infinity;
    for (let i = 0; i < roadSamples.length; i++) {
      const s = roadSamples[i];
      if (s.x > -5.0) continue;
      const dz = Math.abs(s.z - z);
      if (dz < bestDz) {
        bestDz = dz;
        best = s;
      }
    }
    return best;
  }

  // Unified hillside height function: preserves the exact flat house/driveway/patio pad & carved roadbeds
  // inside the walked lot, then blends smoothly into real USGS 3DEP bare-earth LiDAR topography outside!
  function computeSceneGroundY(x, z) {
    let y = -0.04;

    // Right (+X) redwood ravine drops smoothly down
    if (x > 9.6) {
      const dx = Math.min(30, x - 9.6);
      y -= dx * 0.24 + Math.sin(z * 0.22 + x * 0.18) * 0.12;
    }
    // Back (-Z) redwood forest drops gently
    if (z < -18.5) {
      const dz = Math.min(24, -18.5 - z);
      y -= dz * 0.14 + Math.cos(x * 0.3) * 0.14;
    }
    // Left (-X) mountain slope: keep shed alley (z <= 16.9) flat all the way to the sheds (-8.85), then climb up to the road & Victorian neighbor house!
    const hillStartX = z > 16.9 ? -7.2 : -8.85;
    if (x < hillStartX && z < 35.0) {
      const lr = getLeftRoadAtZ(z);
      const roadEdgeHouse = lr.x + roadHalfW;
      const roadEdgeHill = lr.x - roadHalfW;
      const zFade = z > 27.0 ? THREE.MathUtils.clamp(1 - (z - 27.0) / 7.5, 0, 1) : 1;
      if (x >= roadEdgeHouse) {
        const t = THREE.MathUtils.clamp((hillStartX - x) / Math.max(1.5, hillStartX - roadEdgeHouse), 0, 1);
        y = Math.max(y, (lr.y - 0.04) * t * zFade);
      } else if (x >= roadEdgeHill) {
        y = (lr.y - 0.04) * zFade;
      } else {
        const upDx = Math.min(26, roadEdgeHill - x);
        y = (lr.y - 0.04) * zFade + upDx * 0.24;
      }
    }
    // Front (+Z) wooded hillside across Northridge Dr rises smoothly into the redwood slope
    if (z > 34.5) {
      const dz = Math.min(28, z - 34.5);
      y = Math.max(y, -0.04 + dz * 0.26);
    }

    // Outside the inner walked lot & neighboring house pads, blend smoothly into real USGS 3DEP LiDAR DEM!
    const outX = Math.max(0, -19.5 - x, x - 13.5);
    const outZ = Math.max(0, -21.0 - z, z - 38.0);
    const outDist = Math.hypot(outX, outZ);
    if (outDist > 0) {
      const tDem = THREE.MathUtils.clamp(outDist / 10.0, 0, 1);
      const smoothDem = tDem * tDem * (3 - 2 * tDem);
      const lidarY = sampleLidarDem(x, z);
      y = y * (1 - smoothDem) + lidarY * smoothDem;
    }

    // Carve Glenwood Dr flat 2-lane shelf cleanly along x = 25.2 so double-yellow asphalt sits flush on the ravine floor!
    const gi = getGlenwoodInfo(x, z);
    if (gi.dist < glenwoodHalfW + 3.2) {
      const blendG = THREE.MathUtils.clamp(1 - (gi.dist - glenwoodHalfW) / 3.2, 0, 1);
      const smoothG = blendG * blendG * (3 - 2 * blendG);
      y = y * (1 - smoothG) + (gi.y - 0.05) * smoothG;
    }

    // Carve Northridge Dr roadbed cleanly along the entire curving road so terrain hugs the asphalt with zero gaps or z-fighting!
    const ri = getRoadInfo(x, z);
    if (ri.dist < roadHalfW + 2.8) {
      const blend = THREE.MathUtils.clamp(1 - (ri.dist - roadHalfW) / 2.8, 0, 1);
      const smoothB = blend * blend * (3 - 2 * blend);
      const targetRoadGround = ri.y - 0.05;
      y = y * (1 - smoothB) + targetRoadGround * smoothB;
    }

    return y;
  }

  // Hillside-carved ground terrain matching the flat house/driveway pad, the exact curving road grade,
  // and surveyed USGS 3DEP Santa Cruz Mountain hillside & ravine topography!
  const groundGeo = new THREE.PlaneGeometry(224, 224, 112, 112);
  groundGeo.rotateX(-Math.PI / 2);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    gPos.setY(i, computeSceneGroundY(gPos.getX(i), gPos.getZ(i)));
  }
  groundGeo.computeVertexNormals();
  exportRoot.add(addShadow(new THREE.Mesh(groundGeo, forestFloorMat), false, true));

  const curvedRoadGeo = new THREE.BufferGeometry();
  curvedRoadGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPosArr, 3));
  curvedRoadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUvArr, 2));
  curvedRoadGeo.setIndex(rIdxArr);
  curvedRoadGeo.computeVertexNormals();
  const roadAsphaltMat = new THREE.MeshStandardMaterial({
    map: createAsphaltTexture(1, 1),
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  exportRoot.add(addShadow(new THREE.Mesh(curvedRoadGeo, roadAsphaltMat), false, true));

  // Double-yellow-centerline asphalt texture for Glenwood Dr (260s, 330s, 365s, 385s!)
  const gwRoadCanvas = document.createElement('canvas');
  gwRoadCanvas.width = 256; gwRoadCanvas.height = 256;
  const gwrCtx = gwRoadCanvas.getContext('2d');
  gwrCtx.fillStyle = '#5a5d61';
  gwrCtx.fillRect(0, 0, 256, 256);
  for (let n = 0; n < 3200; n++) {
    const shade = 74 + ((n * 37) % 36);
    gwrCtx.fillStyle = `rgb(${shade},${shade + 1},${shade + 3})`;
    gwrCtx.fillRect((n * 73) % 256, (n * 131) % 256, 2, 2);
  }
  // Subtle wheel-track wear & crisp slightly weathered double-yellow centerline
  gwrCtx.fillStyle = 'rgba(42,44,48,0.22)';
  gwrCtx.fillRect(46, 0, 38, 256);
  gwrCtx.fillRect(172, 0, 38, 256);
  gwrCtx.fillStyle = '#c8a63c';
  gwrCtx.fillRect(121, 0, 5, 256);
  gwrCtx.fillRect(130, 0, 5, 256);
  const gwRoadTex = new THREE.CanvasTexture(gwRoadCanvas);
  gwRoadTex.colorSpace = THREE.SRGBColorSpace;
  gwRoadTex.wrapS = THREE.RepeatWrapping;
  gwRoadTex.wrapT = THREE.RepeatWrapping;
  gwRoadTex.repeat.set(1, 18);
  const glenwoodAsphaltMat = new THREE.MeshStandardMaterial({
    map: gwRoadTex,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });

  const glenwoodRoadGeo = new THREE.PlaneGeometry(glenwoodHalfW * 2, 106, 8, 84);
  glenwoodRoadGeo.rotateX(-Math.PI / 2);
  const gwp = glenwoodRoadGeo.attributes.position;
  for (let i = 0; i < gwp.count; i++) {
    const wz = gwp.getZ(i) + 11.0;
    gwp.setX(i, gwp.getX(i) + glenwoodX);
    gwp.setZ(i, wz);
    gwp.setY(i, getGlenwoodY(wz) + 0.035);
  }
  glenwoodRoadGeo.computeVertexNormals();
  exportRoot.add(addShadow(new THREE.Mesh(glenwoodRoadGeo, glenwoodAsphaltMat), false, true));

  minimapFeatures.push({
    type: 'roadCurve',
    width: roadWidth,
    points: roadSamples.filter((_, idx) => idx % 3 === 0).map((s) => ({ x: s.x, z: s.z })),
  });
  minimapFeatures.push({
    type: 'roadCurve',
    width: glenwoodHalfW * 2,
    points: [-38, -20, 0, 20, 40, 58].map((z) => ({ x: glenwoodX, z })),
  });

  // Long Stamped Ashlar Concrete Driveway (+Z: 16.4 .. 28.4) + Smooth Flared Polygonal Road-Mouth Apron!
  const driveway = createWorldTiledBox(14.0, 0.08, 12.0, paverMat, 1.75, 1.75);
  driveway.position.set(0.45, -0.02, 22.4);
  exportRoot.add(driveway);
  minimapFeatures.push({ type: 'driveway', x: 0.45, z: 22.4, w: 14.0, d: 12.0 });

  // Custom flared concrete driveway apron curving smoothly into the road edge with zero boxy overhang!
  const apronShape = new THREE.Shape();
  apronShape.moveTo(-6.55, -27.6);
  apronShape.lineTo(7.45, -27.6);
  apronShape.lineTo(9.4, -29.0);
  apronShape.lineTo(7.2, -32.4);
  apronShape.lineTo(4.6, -32.6);
  apronShape.lineTo(2.4, -32.2);
  apronShape.lineTo(-1.5, -32.1);
  apronShape.lineTo(-6.2, -31.3);
  apronShape.lineTo(-8.4, -29.8);
  apronShape.lineTo(-7.2, -28.1);
  apronShape.closePath();
  const apronGeo = new THREE.ShapeGeometry(apronShape);
  // Rotate from XY to XZ with +Y upward normal: (x, y, 0) -> (x, 0, -y)
  apronGeo.rotateX(-Math.PI / 2);
  const aPos = apronGeo.attributes.position;
  const aUv = apronGeo.attributes.uv;
  for (let i = 0; i < aPos.count; i++) {
    aUv.setXY(i, aPos.getX(i) / 1.75, aPos.getZ(i) / 1.75);
  }
  aUv.needsUpdate = true;
  const driveApron = addShadow(new THREE.Mesh(apronGeo, paverMat), false, true);
  driveApron.position.y = 0.022;
  exportRoot.add(driveApron);
  minimapFeatures.push({ type: 'driveway', x: -1.6, z: 29.7, w: 11.4, d: 4.2 });

  // Left-side stamped concrete walkway (shed alley meeting z=16.5 gate & driveway seamlessly!)
  const leftWalk = createWorldTiledBox(4.0, 0.08, 26.4, paverMat, 1.75, 1.75);
  leftWalk.position.set(-6.7, -0.02, 3.5);
  exportRoot.add(leftWalk);
  minimapFeatures.push({ type: 'walkway', x: -6.7, z: 3.5, w: 4.0, d: 26.4 });

  // Right-side stamped concrete walkway (from front deck steps z=6.8 past spacious covered porch & stepped-out garage wall to driveway z=16.6!)
  const rightWalk = createWorldTiledBox(3.8, 0.08, 9.8, paverMat, 1.75, 1.75);
  rightWalk.position.set(5.55, -0.02, 11.7);
  exportRoot.add(rightWalk);
  minimapFeatures.push({ type: 'walkway', x: 5.55, z: 11.7, w: 3.8, d: 9.8 });

  // Right-side river-rock pebble gravel bed running flush from the house wall (+6.32) to the outer ravine edge (+9.58) (fe_02_224s.jpg, fe_11_242s.jpg!)
  const rightGravel = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.06, 30.5), gravelMat), false, true);
  rightGravel.position.set(7.96, -0.015, 11.05);
  exportRoot.add(rightGravel);
  minimapFeatures.push({ type: 'walkway', x: 7.96, z: 11.05, w: 3.32, d: 30.5 });

  // Smooth pale concrete stepping stones curving past the front deck, HVAC alcove & deeper rear 3-window bay to the backyard gate (f_008, f_023!)
  for (let i = 0; i < 16; i++) {
    const sz = 8.4 - i * 0.78;
    const sx = sz < 0.2 ? 8.58 + Math.sin(i * 0.4) * 0.08 : 8.15 + Math.sin(i * 0.34) * 0.18;
    const stone = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.54), stepStoneMat), false, true);
    stone.position.set(sx, 0.025, sz);
    exportRoot.add(stone);
  }
  // Signature neat row of bright lime-green border shrubs lining the outer (+X) gravel edge along the front walkway (hr_650s.jpg, vid3 070s, 630s, 645s!)
  const limeShrubMats = [
    new THREE.MeshStandardMaterial({ color: 0x7aa444, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0x678f38, roughness: 0.9 }),
  ];
  for (let b = 0; b < 14; b++) {
    const bz = 5.2 + b * 0.94;
    const bx = 9.05 - (bz > 14.0 ? (bz - 14.0) * 0.12 : 0);
    const bush = createShrub({ radius: 0.34 + (b % 3) * 0.05, height: 0.36 + (b % 2) * 0.08, leafMats: limeShrubMats, seed: 700 + b });
    bush.position.set(bx, 0.01, bz);
    exportRoot.add(bush);
  }

  // Low horizontal weathered cedar timber retaining rail & posts along outer right (+X) ravine with hanging grey rail planters (f_023.jpg!)
  const sideRailFence = new THREE.Group();
  for (let p = 0; p < 5; p++) {
    const plank = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 7.6), woodPostMat));
    plank.position.set(9.28, 0.12 + p * 0.2, -0.25);
    sideRailFence.add(plank);
  }
  for (const pz of [-4.05, -2.55, -1.05, 0.45, 1.95, 3.45]) {
    const post = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.12, 0.11), woodPostMat));
    post.position.set(9.34, 0.56, pz);
    sideRailFence.add(post);
  }
  // 3 grey hook-over rail planters mounted along the top edge of the timber ravine rail + 2 overturned pale garden buckets on gravel (v2_44s_rail.jpg!)
  const railPotMat = new THREE.MeshStandardMaterial({ color: 0x6f757c, roughness: 0.72 });
  for (const hz of [-2.95, -1.75, -0.45]) {
    const hookPot = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.095, 0.2, 10), railPotMat));
    hookPot.position.set(9.44, 0.86, hz);
    sideRailFence.add(hookPot);
    const hookStrap = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 5, 10, Math.PI), railPotMat);
    hookStrap.position.set(9.34, 1.02, hz);
    sideRailFence.add(hookStrap);
  }
  const paleBucketMat = new THREE.MeshStandardMaterial({ color: 0xbac0c4, roughness: 0.65 });
  const ovB1 = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, 0.24, 12), paleBucketMat));
  ovB1.position.set(8.98, 0.14, -3.35);
  sideRailFence.add(ovB1);
  const ovB2 = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 12), paleBucketMat));
  ovB2.rotation.z = Math.PI / 2 - 0.14;
  ovB2.position.set(8.95, 0.13, -3.72);
  sideRailFence.add(ovB2);
  // Pale granite slope rock resting on the North ivy bank + 2 weathered cut tree stumps below front entry deck railing (v2_44s_rail.jpg, v3_345s.jpg!)
  const slopeRockY = computeSceneGroundY(12.2, -1.2);
  const slopeRock = addShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0xa8a69c, roughness: 0.94 })));
  slopeRock.scale.set(1.25, 0.75, 0.95);
  slopeRock.position.set(12.2, slopeRockY + 0.16, -1.2);
  sideRailFence.add(slopeRock);
  const cutStumpBarkMat = new THREE.MeshStandardMaterial({ color: 0x564c3d, roughness: 0.96 });
  const cutStumpTopMat = new THREE.MeshStandardMaterial({ color: 0x8f836d, roughness: 0.92 });
  for (const [sx, sz, rad, h] of [[10.35, 5.15, 0.34, 0.62], [10.85, 6.05, 0.25, 0.44]]) {
    const sy = computeSceneGroundY(sx, sz);
    const stump = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.92, rad * 1.18, h, 9), [cutStumpBarkMat, cutStumpTopMat, cutStumpBarkMat]));
    stump.position.set(sx, sy + h * 0.35, sz);
    stump.rotation.set(0.08, sx, -0.06);
    sideRailFence.add(stump);
  }
  exportRoot.add(sideRailFence);

  // Steep ivy-draped North (+X) ravine slope stretching cleanly from retaining rail (x=9.5) down to Glenwood Dr (x=22.1) (hr_320s, hr_345s, hr_395s!)
  const northIvyGeo = new THREE.PlaneGeometry(12.6, 56, 20, 44);
  northIvyGeo.rotateX(-Math.PI / 2);
  const niPos = northIvyGeo.attributes.position;
  for (let i = 0; i < niPos.count; i++) {
    const wx = niPos.getX(i) + 15.8;
    const wz = niPos.getZ(i) + 6.0;
    niPos.setY(i, computeSceneGroundY(wx, wz) + 0.12);
  }
  northIvyGeo.computeVertexNormals();
  const northIvyBank = addShadow(new THREE.Mesh(northIvyGeo, ivyMat), false, true);
  northIvyBank.position.set(15.8, 0, 6.0);
  exportRoot.add(northIvyBank);

  // Low mossy weathered concrete retaining curb wall with square lantern-capped pillars along the far (+X) edge of Glenwood Dr (365s, 385s, f_023!)
  // Leaves a clean open driveway apron in front of neighbor house 3333 (z = -20..-14) flanked by two lantern-capped pillars!
  const ravineCurbMat = new THREE.MeshStandardMaterial({ color: 0x7e8274, roughness: 0.94 });
  const pillarCapMat = new THREE.MeshStandardMaterial({ color: 0xc8c7be, roughness: 0.8 });
  for (let cz = -34; cz < 8; cz += 5.2) {
    const zMid = cz + 2.6;
    if (zMid > -20.5 && zMid < -13.5) continue; // open gravel driveway entrance to 3333!
    const curbY = getGlenwoodY(zMid);
    const seg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 5.26), ravineCurbMat), true, true);
    seg.position.set(glenwoodX + glenwoodHalfW + 0.35, curbY + 0.32, zMid);
    exportRoot.add(seg);
  }
  for (let cz = -34; cz <= 8; cz += 5.2) {
    if (cz > -19.5 && cz < -14.5) continue;
    const capY = getGlenwoodY(cz);
    const px = glenwoodX + glenwoodHalfW + 0.35;
    const cap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.92, 0.48), ravineCurbMat));
    cap.position.set(px, capY + 0.44, cz);
    exportRoot.add(cap);
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), windowGlowMat);
    lantern.position.set(px, capY + 1.0, cz);
    exportRoot.add(lantern);
    const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.1, 4), darkMetalMat);
    lRoof.rotation.y = Math.PI / 4;
    lRoof.position.set(px, capY + 1.15, cz);
    exportRoot.add(lRoof);
  }
  // Glenwood Dr roadside diamond curve warning sign & white reflector paddle posts along the inner ivy shoulder (vid3 sheet_06 385s, 410s, 415s!)
  const gwSignX = glenwoodX - glenwoodHalfW - 0.55;
  const gwSignZ = -11.5;
  const gwSignY = getGlenwoodY(gwSignZ);
  const gwSignPost = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.25, 0.08), woodPostMat));
  gwSignPost.position.set(gwSignX, gwSignY + 1.1, gwSignZ);
  exportRoot.add(gwSignPost);
  const gwDiamSign = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.56, 0.024),
    new THREE.MeshStandardMaterial({ color: 0xe2e4e6, roughness: 0.42 })
  ));
  gwDiamSign.position.set(gwSignX, gwSignY + 2.02, gwSignZ);
  gwDiamSign.rotation.z = Math.PI / 4;
  exportRoot.add(gwDiamSign);
  for (const rz of [-22, 8, 28]) {
    const ry = getGlenwoodY(rz);
    const paddle = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.025), trimMat));
    paddle.position.set(glenwoodX - glenwoodHalfW - 0.35, ry + 0.44, rz);
    exportRoot.add(paddle);
    const refl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.032), new THREE.MeshStandardMaterial({ color: 0xffe254, emissive: 0xd8a820, emissiveIntensity: 0.35 }));
    refl.position.set(glenwoodX - glenwoodHalfW - 0.35, ry + 0.78, rz);
    exportRoot.add(refl);
  }

  // Wooden Utility Poles with 3 Yellow Reflective Safety Bands + Overhead Power Lines along Glenwood Dr (335s, 385s, 410s, 415s!)
  const utilPoleMat = new THREE.MeshStandardMaterial({ color: 0x6b6052, roughness: 0.92 });
  const safetyYellowMat = new THREE.MeshStandardMaterial({ color: 0xd9be34, roughness: 0.48 });
  const poleCoords = [
    [glenwoodX - glenwoodHalfW - 0.65, -24],
    [glenwoodX - glenwoodHalfW - 0.65, -2],
    [glenwoodX - glenwoodHalfW - 0.65, 22],
    [glenwoodX + glenwoodHalfW + 0.75, 44],
  ];
  const poleTopPts = [];
  for (const [px, pz] of poleCoords) {
    const py = computeSceneGroundY(px, pz);
    const poleH = 11.4;
    const pole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, poleH, 10), utilPoleMat));
    pole.position.set(px, py + poleH / 2 - 0.3, pz);
    exportRoot.add(pole);
    // 3 iconic horizontal yellow reflective safety bands wrapping the lower pole (415s!)
    for (let b = 0; b < 3; b++) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.186, 0.11, 10), safetyYellowMat);
      band.position.set(px, py + 1.15 + b * 0.22, pz);
      exportRoot.add(band);
    }
    const crossArm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.14), utilPoleMat));
    crossArm.position.set(px, py + poleH - 0.9, pz);
    exportRoot.add(crossArm);
    poleTopPts.push(new THREE.Vector3(px, py + poleH - 0.85, pz));
  }
  const powerLineMat = new THREE.LineBasicMaterial({ color: 0x1d2024 });
  for (let i = 0; i < poleTopPts.length - 1; i++) {
    for (const dx of [-0.75, 0, 0.75]) {
      const p0 = poleTopPts[i].clone().add(new THREE.Vector3(dx, 0, 0));
      const p1 = poleTopPts[i + 1].clone().add(new THREE.Vector3(dx, 0, 0));
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      mid.y -= 0.55;
      const wireCurve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      exportRoot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wireCurve.getPoints(14)), powerLineMat));
    }
  }

  // =========================================================================
  // ICONIC "GLENWOOD ACRES" T-INTERSECTION (Northridge Dr meets Glenwood Dr — v3_190s_corner.jpg, hr_225s.jpg!)
  // Positioned cleanly on the triangular grassy mound (-Z house-side of Northridge Dr, -X side of Glenwood Dr, 100% off both paved roads!)
  // =========================================================================
  const gaCornerY = computeSceneGroundY(20.4, 38.4);

  // 1) Carved Cedar "GLENWOOD ACRES" Entrance Sign with Twin Green Evergreen Trees on Each End (hr_225s.jpg!)
  const gaCanvas = document.createElement('canvas');
  gaCanvas.width = 512; gaCanvas.height = 128;
  const gac = gaCanvas.getContext('2d');
  gac.fillStyle = '#9a7a52';
  gac.fillRect(0, 0, 512, 128);
  for (let g = 0; g < 18; g++) {
    gac.fillStyle = g % 2 ? 'rgba(65,45,25,0.14)' : 'rgba(180,150,105,0.1)';
    gac.fillRect(0, g * 7, 512, 3);
  }
  // Painted dark green pine trees flanking both sides of the carved lettering
  const drawPine = (cx, baseY, sc) => {
    gac.fillStyle = '#334d36';
    for (let t = 0; t < 4; t++) {
      gac.beginPath();
      gac.moveTo(cx, baseY - (38 + t * 14) * sc);
      gac.lineTo(cx - (24 - t * 4) * sc, baseY - t * 14 * sc);
      gac.lineTo(cx + (24 - t * 4) * sc, baseY - t * 14 * sc);
      gac.closePath();
      gac.fill();
    }
  };
  drawPine(40, 108, 1.0); drawPine(64, 108, 0.78);
  drawPine(448, 108, 0.78); drawPine(472, 108, 1.0);
  gac.fillStyle = '#262b26';
  gac.font = '700 38px Georgia, serif';
  gac.textAlign = 'center';
  gac.textBaseline = 'middle';
  gac.fillText('GLENWOOD ACRES', 256, 66);
  const gaTex = new THREE.CanvasTexture(gaCanvas);
  gaTex.colorSpace = THREE.SRGBColorSpace;
  const gaSignGroup = new THREE.Group();
  const gaBoard = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.62, 0.1),
    [woodPostMat, woodPostMat, woodPostMat, woodPostMat, new THREE.MeshStandardMaterial({ map: gaTex, roughness: 0.84 }), woodPostMat]
  ));
  gaBoard.position.y = 0.78;
  gaSignGroup.add(gaBoard);
  for (const sx of [-0.95, 0.95]) {
    const sp = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), woodPostMat));
    sp.position.set(sx, 0.38, 0);
    gaSignGroup.add(sp);
  }
  gaSignGroup.position.set(20.5, gaCornerY - 0.08, 38.7);
  gaSignGroup.rotation.y = 0.86; // faces cleanly out toward the Glenwood Dr / Northridge Dr T-intersection!
  exportRoot.add(gaSignGroup);

  // 2) Green Double-Blade Street Sign Post ("Northridge Dr" / "Glenwood Dr" — hr_225s.jpg!)
  function createStreetSignBlade(text) {
    const sc = document.createElement('canvas');
    sc.width = 256; sc.height = 64;
    const sctx = sc.getContext('2d');
    sctx.fillStyle = '#2d6348';
    sctx.fillRect(0, 0, 256, 64);
    sctx.strokeStyle = '#e8ece9';
    sctx.lineWidth = 4;
    sctx.strokeRect(4, 4, 248, 56);
    sctx.fillStyle = '#f2f5f2';
    sctx.font = '700 30px system-ui, sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText(text, 128, 34);
    const st = new THREE.CanvasTexture(sc);
    st.colorSpace = THREE.SRGBColorSpace;
    const sm = new THREE.MeshStandardMaterial({ map: st, roughness: 0.45 });
    return new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.02), [silverMetalMat, silverMetalMat, silverMetalMat, silverMetalMat, sm, sm]);
  }
  const streetPostX = 21.65;
  const streetPostZ = 39.8;
  const streetPostY = computeSceneGroundY(streetPostX, streetPostZ);
  const stPole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 2.55, 8), silverMetalMat));
  stPole.position.set(streetPostX, streetPostY + 1.25, streetPostZ);
  exportRoot.add(stPole);
  const nrBlade = createStreetSignBlade('Northridge Dr');
  nrBlade.position.set(streetPostX, streetPostY + 2.48, streetPostZ);
  nrBlade.rotation.y = 0.72;
  exportRoot.add(nrBlade);
  const gwBlade = createStreetSignBlade('Glenwood Dr');
  gwBlade.position.set(streetPostX, streetPostY + 2.28, streetPostZ);
  gwBlade.rotation.y = -Math.PI / 2;
  exportRoot.add(gwBlade);

  // 3) Red Octagonal "STOP" Sign & Painted Asphalt "STOP" Stencil at Northridge Dr / Glenwood Dr T-Intersection (195s, 220s!)
  const stopX = 21.3;
  const stopZ = 47.4;
  const stopY = computeSceneGroundY(stopX, stopZ);
  const stopPole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 2.45, 8), silverMetalMat));
  stopPole.position.set(stopX, stopY + 1.2, stopZ);
  exportRoot.add(stopPole);
  const stopCanvas = document.createElement('canvas');
  stopCanvas.width = 160; stopCanvas.height = 160;
  const stx = stopCanvas.getContext('2d');
  stx.fillStyle = '#b82424';
  stx.fillRect(0, 0, 160, 160);
  stx.fillStyle = '#f4f6f8';
  stx.font = '800 50px system-ui, sans-serif';
  stx.textAlign = 'center';
  stx.textBaseline = 'middle';
  stx.fillText('STOP', 80, 82);
  const stopTex = new THREE.CanvasTexture(stopCanvas);
  stopTex.colorSpace = THREE.SRGBColorSpace;
  const stopOct = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.024, 8),
    [trimMat, new THREE.MeshStandardMaterial({ map: stopTex, roughness: 0.4 }), silverMetalMat]
  );
  stopOct.rotation.x = Math.PI / 2;
  stopOct.rotation.z = Math.PI / 8;
  stopOct.rotation.y = -0.68;
  stopOct.position.set(stopX, stopY + 2.22, stopZ);
  exportRoot.add(stopOct);

  // Faded white "STOP" lettering painted on the Northridge Dr asphalt approaching Glenwood Dr (220s!)
  const asphStopC = document.createElement('canvas');
  asphStopC.width = 256; asphStopC.height = 128;
  const asCtx = asphStopC.getContext('2d');
  asCtx.clearRect(0, 0, 256, 128);
  asCtx.fillStyle = 'rgba(232,234,236,0.52)';
  asCtx.font = '800 84px system-ui, sans-serif';
  asCtx.textAlign = 'center';
  asCtx.textBaseline = 'middle';
  asCtx.fillText('STOP', 128, 66);
  const asphStopTex = new THREE.CanvasTexture(asphStopC);
  asphStopTex.colorSpace = THREE.SRGBColorSpace;
  const asphStopMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.05),
    new THREE.MeshStandardMaterial({ map: asphStopTex, transparent: true, roughness: 0.95 })
  );
  asphStopMesh.rotation.x = -Math.PI / 2;
  asphStopMesh.rotation.z = -0.75;
  const stpRoadInfo = getRoadInfo(20.8, 42.3);
  asphStopMesh.position.set(20.8, stpRoadInfo.y + 0.055, 42.3);
  exportRoot.add(asphStopMesh);

  // 4) Yellow Diamond "NO OUTLET" Sign on Northridge Dr outer shoulder below the trailer (210s!)
  const noOutX = 11.8;
  const noOutZ = 38.6;
  const noOutY = computeSceneGroundY(noOutX, noOutZ);
  const noOutPole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 2.35, 8), silverMetalMat));
  noOutPole.position.set(noOutX, noOutY + 1.15, noOutZ);
  exportRoot.add(noOutPole);
  const noOutC = document.createElement('canvas');
  noOutC.width = 160; noOutC.height = 160;
  const noc = noOutC.getContext('2d');
  noc.fillStyle = '#dcb228';
  noc.fillRect(0, 0, 160, 160);
  noc.strokeStyle = '#1d1e20';
  noc.lineWidth = 8;
  noc.strokeRect(8, 8, 144, 144);
  noc.fillStyle = '#1d1e20';
  noc.font = '800 32px system-ui, sans-serif';
  noc.textAlign = 'center';
  noc.fillText('NO', 80, 68);
  noc.fillText('OUTLET', 80, 112);
  const noOutTex = new THREE.CanvasTexture(noOutC);
  noOutTex.colorSpace = THREE.SRGBColorSpace;
  const noOutSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.56, 0.022),
    [silverMetalMat, silverMetalMat, silverMetalMat, silverMetalMat, new THREE.MeshStandardMaterial({ map: noOutTex, roughness: 0.42 }), silverMetalMat]
  );
  noOutSign.position.set(noOutX, noOutY + 2.1, noOutZ);
  noOutSign.rotation.y = 0.72;
  noOutSign.rotation.z = Math.PI / 4;
  exportRoot.add(noOutSign);

  // 5) Corner Holiday Mound Trio at Glenwood Acres: Polar Bear/Penguin/Gift on Ice Floe, Jack-in-the-Box Bear & Santa Christmas Train (v3_190s_corner.jpg!)
  const gaWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.58 });
  const gaRedMat = new THREE.MeshStandardMaterial({ color: 0xc92c2c, roughness: 0.48 });
  const gaGreenMat = new THREE.MeshStandardMaterial({ color: 0x3b8a46, roughness: 0.52 });
  const gaIceMat = new THREE.MeshStandardMaterial({ color: 0x7da7db, roughness: 0.48 });
  const gaBearMat = new THREE.MeshStandardMaterial({ color: 0xb88652, roughness: 0.72 });
  const gaYellowMat = new THREE.MeshStandardMaterial({ color: 0xe6c844, roughness: 0.52 });

  // A) Polar Bear & Penguin in Santa Hats + Red/Green Wrapped Gift on Rounded Ice Floe (v3_190s_corner.jpg!)
  const polarGroup = new THREE.Group();
  const iceFloe = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.88, 0.26, 16), gaIceMat));
  iceFloe.scale.set(1.28, 1, 0.92);
  iceFloe.position.y = 0.13;
  polarGroup.add(iceFloe);
  const iceTop = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.78, 0.07, 16), gaWhiteMat);
  iceTop.scale.set(1.24, 1, 0.88);
  iceTop.position.y = 0.27;
  polarGroup.add(iceTop);
  const pbBody = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), gaWhiteMat));
  pbBody.scale.set(0.95, 1.25, 0.95);
  pbBody.position.set(0.12, 0.72, 0);
  polarGroup.add(pbBody);
  const pbHead = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), gaWhiteMat));
  pbHead.position.set(0.12, 1.28, 0.08);
  polarGroup.add(pbHead);
  const pbSnout = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), darkMetalMat);
  pbSnout.position.set(0.12, 1.28, 0.34);
  polarGroup.add(pbSnout);
  for (const ex of [-0.14, 0.14]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), gaWhiteMat);
    ear.position.set(0.12 + ex, 1.49, 0.06);
    polarGroup.add(ear);
  }
  const pbHat = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 10), gaRedMat));
  pbHat.position.set(0.12, 1.66, 0.06);
  pbHat.rotation.z = -0.18;
  polarGroup.add(pbHat);
  const pbPom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), gaWhiteMat);
  pbPom.position.set(0.18, 1.82, 0.06);
  polarGroup.add(pbPom);
  const pbScarf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12), gaRedMat);
  pbScarf.rotation.x = Math.PI / 2;
  pbScarf.position.set(0.12, 1.06, 0.04);
  polarGroup.add(pbScarf);
  // Cute black-and-white penguin wearing a red Santa hat beside Polar Bear + red/green gift box between them (v3_190s_corner.jpg!)
  const peng = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), darkMetalMat));
  peng.scale.set(0.85, 1.25, 0.85);
  peng.position.set(-0.46, 0.54, 0.14);
  polarGroup.add(peng);
  const pengBelly = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), gaWhiteMat);
  pengBelly.scale.set(0.82, 1.15, 0.65);
  pengBelly.position.set(-0.46, 0.52, 0.25);
  polarGroup.add(pengBelly);
  const pengBeak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 6), gaYellowMat);
  pengBeak.rotation.x = Math.PI / 2;
  pengBeak.position.set(-0.46, 0.68, 0.34);
  polarGroup.add(pengBeak);
  const pengHat = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 8), gaRedMat);
  pengHat.position.set(-0.46, 0.88, 0.14);
  polarGroup.add(pengHat);
  const pbGift = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.3), gaRedMat));
  pbGift.position.set(-0.08, 0.42, 0.42);
  polarGroup.add(pbGift);
  const pbRib = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.29, 0.06), gaGreenMat);
  pbRib.position.set(-0.08, 0.42, 0.42);
  polarGroup.add(pbRib);
  const pby = computeSceneGroundY(16.8, 34.8);
  polarGroup.position.set(16.8, pby, 34.8);
  polarGroup.rotation.y = 0.5;
  exportRoot.add(polarGroup);

  // B) Teddy Bear in Sky-Blue Top Hat & Overalls Popping Out of Blue/Gold-Star Jack-in-the-Box (v3_190s_corner.jpg!)
  const jackGroup = new THREE.Group();
  const jBox = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.46, 14), gaIceMat));
  jBox.position.y = 0.23;
  jackGroup.add(jBox);
  const jRim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.04, 6, 14), gaIceMat);
  jRim.rotation.x = Math.PI / 2;
  jRim.position.y = 0.45;
  jackGroup.add(jRim);
  const jBear = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), gaIceMat));
  jBear.scale.set(1, 1.2, 0.9);
  jBear.position.y = 0.7;
  jackGroup.add(jBear);
  const jHead = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), gaBearMat));
  jHead.position.y = 1.06;
  jackGroup.add(jHead);
  const jHatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12), gaIceMat);
  jHatBrim.position.y = 1.24;
  jackGroup.add(jHatBrim);
  const jHat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.26, 10), gaIceMat);
  jHat.position.y = 1.38;
  jackGroup.add(jHat);
  const jGift = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), gaYellowMat);
  jGift.position.set(0, 0.66, 0.26);
  jackGroup.add(jGift);
  const jby = computeSceneGroundY(18.5, 36.2);
  jackGroup.position.set(18.5, jby, 36.2);
  jackGroup.rotation.y = 0.8;
  exportRoot.add(jackGroup);

  // C) Santa Christmas Train with Cab Window, Snowflake Boiler & Wrapped Gifts behind "GLENWOOD ACRES" (v3_190s_corner.jpg!)
  const trainGroup = new THREE.Group();
  const loco = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.68), gaGreenMat));
  loco.position.set(-0.68, 0.56, 0);
  trainGroup.add(loco);
  const locoCabWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.71), darkMetalMat);
  locoCabWin.position.set(-0.68, 0.62, 0);
  trainGroup.add(locoCabWin);
  const locoRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 0.74), gaWhiteMat));
  locoRoof.position.set(-0.68, 1.01, 0);
  trainGroup.add(locoRoof);
  const locoFront = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.66, 12), gaRedMat));
  locoFront.rotation.z = Math.PI / 2;
  locoFront.position.set(-1.18, 0.48, 0);
  trainGroup.add(locoFront);
  const locoStack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.28, 10), gaWhiteMat);
  locoStack.position.set(-1.26, 0.9, 0);
  trainGroup.add(locoStack);
  const santaDriver = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), gaRedMat);
  santaDriver.position.set(-1.26, 1.1, 0);
  trainGroup.add(santaDriver);
  const car1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.58, 0.64), gaRedMat));
  car1.position.set(0.35, 0.44, 0);
  trainGroup.add(car1);
  const car1Gift = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.38), gaYellowMat));
  car1Gift.position.set(0.35, 0.84, 0);
  trainGroup.add(car1Gift);
  const car2 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.62), gaWhiteMat));
  car2.position.set(1.22, 0.41, 0);
  trainGroup.add(car2);
  // Miniature festive green Christmas trees riding on the rear train car (v3_225s.jpg!)
  for (const [tx, th, tr] of [[1.08, 0.54, 0.22], [1.44, 0.42, 0.17]]) {
    const miniTree = addShadow(new THREE.Mesh(new THREE.ConeGeometry(tr, th, 8), gaGreenMat));
    miniTree.position.set(tx, 0.67 + th * 0.46, 0);
    trainGroup.add(miniTree);
  }
  // Black-and-white striped front cowcatcher angled at the nose of the Santa locomotive (v3_215s.jpg, v3_225s.jpg!)
  const cowBase = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.68), gaWhiteMat));
  cowBase.position.set(-1.58, 0.22, 0);
  cowBase.rotation.z = 0.28;
  trainGroup.add(cowBase);
  for (let cs = -2; cs <= 2; cs++) {
    const cBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.065), darkMetalMat);
    cBar.position.set(-1.58, 0.22, cs * 0.14);
    cBar.rotation.z = 0.28;
    trainGroup.add(cBar);
  }
  // Red-and-white peppermint pinwheel swirl discs on every Christmas train wheel (v3_225s.jpg!)
  const pepC = document.createElement('canvas');
  pepC.width = 64; pepC.height = 64;
  const pCtx = pepC.getContext('2d');
  pCtx.fillStyle = '#f4f2ee';
  pCtx.fillRect(0, 0, 64, 64);
  for (let w = 0; w < 6; w++) {
    pCtx.fillStyle = w % 2 === 0 ? '#cc242c' : '#f4f2ee';
    pCtx.beginPath();
    pCtx.moveTo(32, 32);
    pCtx.arc(32, 32, 30, (w / 6) * Math.PI * 2, ((w + 1) / 6) * Math.PI * 2);
    pCtx.closePath();
    pCtx.fill();
  }
  const pepTex = new THREE.CanvasTexture(pepC);
  pepTex.colorSpace = THREE.SRGBColorSpace;
  const pepMat = new THREE.MeshStandardMaterial({ map: pepTex, roughness: 0.5 });
  for (const wx of [-1.2, -0.68, 0.15, 0.55, 1.22]) {
    for (const wz of [-0.34, 0.34]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), [gaWhiteMat, pepMat, pepMat]);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.16, wz);
      trainGroup.add(wh);
    }
  }
  // Taut white guy-wire tether anchoring the inflatable train cab down to the hillside mound (v3_215s.jpg!)
  const tetherP0 = new THREE.Vector3(-0.68, 0.96, 0.34);
  const tetherP1 = new THREE.Vector3(-0.35, 0.02, 1.48);
  const tetherDir = tetherP1.clone().sub(tetherP0);
  const tetherMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, tetherDir.length(), 5), gaWhiteMat);
  tetherMesh.position.copy(tetherP0).add(tetherP1).multiplyScalar(0.5);
  tetherMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tetherDir.normalize());
  trainGroup.add(tetherMesh);
  trainGroup.position.set(19.7, gaCornerY + 0.15, 37.8);
  trainGroup.rotation.y = 0.86;
  exportRoot.add(trainGroup);
  // Iconic long mossy fallen timber log resting diagonally across the Glenwood Acres hillside mound between the candy canes and Santa train (v3_215s.jpg!)
  const gaLogP0 = new THREE.Vector3(16.0, computeSceneGroundY(16.0, 35.15) + 0.16, 35.15);
  const gaLogP1 = new THREE.Vector3(19.35, computeSceneGroundY(19.35, 37.15) + 0.18, 37.15);
  const gaLogDir = gaLogP1.clone().sub(gaLogP0);
  const gaLogBarkMat = new THREE.MeshStandardMaterial({ color: 0x4b5239, roughness: 0.96 });
  const gaFallenLog = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, gaLogDir.length(), 10), gaLogBarkMat));
  gaFallenLog.position.copy(gaLogP0).add(gaLogP1).multiplyScalar(0.5);
  gaFallenLog.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), gaLogDir.clone().normalize());
  exportRoot.add(gaFallenLog);
  const gaMossStrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.255, gaLogDir.length() * 0.82, 8, 1, false, -0.7, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x566e38, roughness: 0.95 })
  );
  gaMossStrip.position.copy(gaFallenLog.position);
  gaMossStrip.position.y += 0.035;
  gaMossStrip.quaternion.copy(gaFallenLog.quaternion);
  exportRoot.add(gaMossStrip);

  // Hooked red/white/green candy-cane holiday verge stakes lining the Glenwood Acres corner mound (v3_190s_corner.jpg!)
  for (const [cx, cz] of [[15.2, 34.6], [16.8, 35.9], [18.3, 37.2], [19.8, 38.4], [21.1, 39.4]]) {
    const cy = computeSceneGroundY(cx, cz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.05, 8), gaWhiteMat);
    pole.position.set(cx, cy + 0.52, cz);
    exportRoot.add(pole);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 6, 10, Math.PI), gaRedMat);
    hook.position.set(cx + 0.11, cy + 1.04, cz);
    exportRoot.add(hook);
    for (let s = 0; s < 4; s++) {
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.1, 8), s % 2 === 0 ? gaRedMat : gaGreenMat);
      stripe.position.set(cx, cy + 0.22 + s * 0.22, cz);
      exportRoot.add(stripe);
    }
  }

  // Mossy Vintage 1970s Pale-Green Ford Maverick Abandoned Sedan resting sunken in oak leaves across Glenwood Dr (v3_310s_car.jpg!)
  const oldCarGroup = new THREE.Group();
  const mossyGreenCarMat = new THREE.MeshStandardMaterial({ color: 0x6f8266, roughness: 0.9, metalness: 0.14 });
  const leafDuffMat = new THREE.MeshStandardMaterial({ color: 0x7b6a54, roughness: 0.96 });
  const oldGlassMat = new THREE.MeshStandardMaterial({ color: 0x3b443e, roughness: 0.42, metalness: 0.18 });
  const oldChromeMat = new THREE.MeshStandardMaterial({ color: 0xbac0c4, roughness: 0.34, metalness: 0.72 });
  const ocBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 4.65), mossyGreenCarMat));
  ocBody.position.y = 0.52;
  oldCarGroup.add(ocBody);
  const ocCab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.54, 2.08), mossyGreenCarMat));
  ocCab.position.set(0, 1.06, -0.18);
  oldCarGroup.add(ocCab);
  const ocWind = new THREE.Mesh(new THREE.BoxGeometry(1.57, 0.42, 1.88), oldGlassMat);
  ocWind.position.set(0, 1.04, -0.18);
  oldCarGroup.add(ocWind);
  // Chrome front & rear bumpers, recessed dark grille, round headlights & slim fender antenna (v3_310s_car.jpg!)
  for (const bz of [-2.36, 2.36]) {
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.12, 0.12), oldChromeMat);
    bumper.position.set(0, 0.36, bz);
    oldCarGroup.add(bumper);
  }
  const ocGrille = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 0.08), darkMetalMat);
  ocGrille.position.set(0, 0.58, 2.33);
  oldCarGroup.add(ocGrille);
  for (const hx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 10), oldChromeMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(hx, 0.58, 2.34);
    oldCarGroup.add(hl);
  }
  const ocAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.85, 5), oldChromeMat);
  ocAnt.position.set(-0.78, 1.24, 0.92);
  ocAnt.rotation.x = -0.12;
  oldCarGroup.add(ocAnt);
  // Thick fallen oak-leaf blankets mounded across the hood & roof (v3_310s_car.jpg!)
  const hoodLeaves = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 1.48), leafDuffMat));
  hoodLeaves.position.set(0, 0.86, 1.48);
  oldCarGroup.add(hoodLeaves);
  const roofLeaves = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 1.66), leafDuffMat));
  roofLeaves.position.set(0, 1.35, -0.18);
  oldCarGroup.add(roofLeaves);
  for (const wx of [-0.84, 0.84]) {
    for (const wz of [-1.42, 1.38]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), darkMetalMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.26, wz);
      oldCarGroup.add(tire);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 10), oldChromeMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(wx, 0.26, wz);
      oldCarGroup.add(cap);
    }
  }
  const ocY = computeSceneGroundY(31.8, 12.5);
  oldCarGroup.position.set(31.8, ocY - 0.12, 12.5);
  oldCarGroup.rotation.set(0.08, 0.34, -0.12);
  exportRoot.add(oldCarGroup);

  // Wooden birdhouse mounted flush against the surveyed North-ravine LiDAR redwood trunk [16.83, -3.65, -5.13, tr=0.64] (f_023.jpg, f_024.jpg!)
  const ravineBirdhouse = new THREE.Group();
  const rbhWoodMat = new THREE.MeshStandardMaterial({ color: 0x9b8266, roughness: 0.9 });
  ravineBirdhouse.add(addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.2), rbhWoodMat)));
  const rbhRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.28), rbhWoodMat));
  rbhRoof.position.set(0.02, 0.17, 0);
  rbhRoof.rotation.z = -0.22;
  ravineBirdhouse.add(rbhRoof);
  const rbhHole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10), darkMetalMat);
  rbhHole.rotation.z = Math.PI / 2;
  rbhHole.position.set(-0.1, 0.03, 0);
  ravineBirdhouse.add(rbhHole);
  ravineBirdhouse.position.set(16.14, -0.95, -5.13);
  exportRoot.add(ravineBirdhouse);

  // Organic continuous varied boxwood & fern hedgerow along outer right (+X) ravine edge (80s, 635s, 645s!)
  let hedgeSeed = 8081;
  const hRand = () => { hedgeSeed = (hedgeSeed * 16807) % 2147483647; return (hedgeSeed - 1) / 2147483646; };
  for (let i = 0; i < 32; i++) {
    const hz = 0.2 + i * 0.52 + (hRand() - 0.5) * 0.16;
    const hx = 9.28 + (hRand() - 0.5) * 0.34;
    const rad = 0.28 + hRand() * 0.24;
    const ht = 0.34 + hRand() * 0.26;
    const bx = createShrub({ radius: rad, height: ht, leafMats: shrubLeafMats, seed: 130 + i });
    bx.scale.set(0.9 + hRand() * 0.35, 0.85 + hRand() * 0.3, 1.15 + hRand() * 0.4);
    bx.position.set(hx, 0, hz);
    exportRoot.add(bx);
    if (i % 5 === 2) {
      const bf = createSwordFern(fernMat, 0.72 + hRand() * 0.25, 200 + i);
      bf.position.set(hx + 0.38, -0.04, hz);
      exportRoot.add(bf);
    }
  }
  // Rustic stacked-timber square garden planter box tucked down the right ravine border
  const ravPlanter = new THREE.Group();
  for (let tier = 0; tier < 3; tier++) {
    const py = 0.07 + tier * 0.12;
    for (const s of [-0.34, 0.34]) {
      const logX = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.11, 0.11), woodPostMat));
      logX.position.set(0, py, s);
      ravPlanter.add(logX);
      const logZ = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.8), woodPostMat));
      logZ.position.set(s, py, 0);
      ravPlanter.add(logZ);
    }
  }
  const ravSoil = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.96 }));
  ravSoil.position.y = 0.32;
  ravPlanter.add(ravSoil);
  ravPlanter.position.set(10.35, -0.22, 11.4);
  ravPlanter.rotation.y = 0.18;
  exportRoot.add(ravPlanter);

  // Iconic 6.5m-long Stacked Sawn Redwood/Oak Log Round Wall along Right Driveway Edge with lichen patches, drip line & succulent pots (v3_120s_logs.jpg, v3_150s_dino.jpg!)
  const logEndC = document.createElement('canvas');
  logEndC.width = 128; logEndC.height = 128;
  const lec = logEndC.getContext('2d');
  lec.fillStyle = '#8b8378';
  lec.fillRect(0, 0, 128, 128);
  for (let r = 56; r >= 8; r -= 7) {
    lec.strokeStyle = r % 14 === 0 ? '#686056' : '#a49b8d';
    lec.lineWidth = 2.4;
    lec.beginPath();
    lec.arc(64, 64, r, 0, Math.PI * 2);
    lec.stroke();
  }
  lec.strokeStyle = '#4c463e';
  lec.lineWidth = 2;
  lec.beginPath(); lec.moveTo(64, 64); lec.lineTo(108, 42); lec.moveTo(64, 64); lec.lineTo(26, 94); lec.stroke();
  // Pale sage-yellow lichen colonies encrusting the weathered cut log faces (v3_120s_logs.jpg!)
  lec.fillStyle = 'rgba(182, 186, 134, 0.72)';
  for (const [lx, ly, lr] of [[34, 42, 9], [46, 36, 6], [88, 78, 11], [96, 68, 7], [78, 92, 6]]) {
    lec.beginPath(); lec.arc(lx, ly, lr, 0, Math.PI * 2); lec.fill();
  }
  const logEndTex = new THREE.CanvasTexture(logEndC);
  logEndTex.colorSpace = THREE.SRGBColorSpace;
  const logEndMat = new THREE.MeshStandardMaterial({ map: logEndTex, roughness: 0.94 });
  const logBarkMatA = new THREE.MeshStandardMaterial({ color: 0x5c5349, roughness: 0.96 });
  const logBarkMatB = new THREE.MeshStandardMaterial({ color: 0x6f665a, roughness: 0.95 });
  let logSeed = 1337;
  const logRand = () => { logSeed = (logSeed * 16807) % 2147483647; return (logSeed - 1) / 2147483646; };
  // Continue boxwood border past the stepped-out garage wall from z=13.8..17.8, then build the 4-tier stacked cut-log wall z=18.2..26.3!
  for (let i = 0; i < 8; i++) {
    const bx = createShrub({ radius: 0.34, height: 0.38, leafMats: shrubLeafMats, seed: 310 + i });
    bx.position.set(7.85 + (logRand() - 0.5) * 0.18, 0, 13.8 + i * 0.54);
    exportRoot.add(bx);
  }
  const logTiers = [
    { y: 0.14, count: 25, rMin: 0.11, rMax: 0.18, z0: 18.2, z1: 26.3 },
    { y: 0.40, count: 22, rMin: 0.10, rMax: 0.17, z0: 18.4, z1: 26.0 },
    { y: 0.65, count: 19, rMin: 0.095, rMax: 0.155, z0: 18.7, z1: 25.6 },
    { y: 0.88, count: 15, rMin: 0.085, rMax: 0.14, z0: 19.0, z1: 25.1 },
  ];
  for (const tier of logTiers) {
    for (let i = 0; i < tier.count; i++) {
      const t = tier.count > 1 ? i / (tier.count - 1) : 0.5;
      const lz = tier.z0 + t * (tier.z1 - tier.z0) + (logRand() - 0.5) * 0.09;
      const lr = tier.rMin + logRand() * (tier.rMax - tier.rMin);
      const llen = 0.72 + logRand() * 0.36;
      const lx = 7.98 + (logRand() - 0.5) * 0.16;
      const logMesh = addShadow(new THREE.Mesh(
        new THREE.CylinderGeometry(lr * 0.94, lr, llen, 9),
        [i % 2 === 0 ? logBarkMatA : logBarkMatB, logEndMat, logEndMat]
      ));
      logMesh.rotation.z = Math.PI / 2 + (logRand() - 0.5) * 0.06;
      logMesh.rotation.y = (logRand() - 0.5) * 0.18;
      logMesh.position.set(lx, tier.y + (logRand() - 0.5) * 0.04, lz);
      exportRoot.add(logMesh);
    }
  }
  // Black poly drip-irrigation line, scattered terracotta bricks & lavender/blue succulent pots along base of stacked logs (v3_120s_logs.jpg, v3_150s_dino.jpg!)
  const dripCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(7.24, 0.03, 18.1),
    new THREE.Vector3(7.16, 0.03, 20.1),
    new THREE.Vector3(7.28, 0.03, 22.2),
    new THREE.Vector3(7.18, 0.03, 24.4),
  ]);
  exportRoot.add(new THREE.Mesh(new THREE.TubeGeometry(dripCurve, 24, 0.014, 5, false), darkMetalMat));
  const terraBrickMat = new THREE.MeshStandardMaterial({ color: 0x8f6e59, roughness: 0.92 });
  for (const [bx, bz, bry] of [[7.12, 18.9, 0.35], [7.06, 19.6, -0.42], [7.18, 20.6, 0.18]]) {
    const tBrick = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.21), terraBrickMat));
    tBrick.position.set(bx, 0.03, bz);
    tBrick.rotation.y = bry;
    exportRoot.add(tBrick);
  }
  for (const [px, pz, pCol, pSeed] of [[7.15, 22.1, 0x625a9c, 91], [7.22, 22.7, 0x667892, 92]]) {
    const lPot = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.16, 10), new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.45 })));
    lPot.position.set(px, 0.08, pz);
    exportRoot.add(lPot);
    const lSucc = createShrub({ radius: 0.13, height: 0.13, leafMats: shrubLeafMats, seed: pSeed });
    lSucc.position.set(px, 0.17, pz);
    exportRoot.add(lSucc);
  }

  // =========================================================================
  // ICONIC BLACK-AND-WHITE TUXEDO CAT MAILBOX ("120") + TWO BLUE CERAMIC POTS!
  // Stands RIGHT at the front-left corner of the driveway by the uphill road edge (v3_605s_mailbox.jpg!)
  // =========================================================================
  const mailbox = new THREE.Group();
  const catBlackMat = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.52 });
  const catWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe9e8e2, roughness: 0.7 });
  const catEyeMat = new THREE.MeshStandardMaterial({ color: 0xd8d864, roughness: 0.35 });
  const mbPost = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.15, 0.11), woodPostMat));
  mbPost.position.y = 0.575;
  mailbox.add(mbPost);
  // Crisp vertical "1 2 0" plaque on front of mailbox post + white leaning "1 2 0" sign at base (r_25_050s.jpg!)
  const mbNumCanvas = document.createElement('canvas');
  mbNumCanvas.width = 64; mbNumCanvas.height = 192;
  const mbNctx = mbNumCanvas.getContext('2d');
  mbNctx.fillStyle = '#e7e6e0';
  mbNctx.fillRect(0, 0, 64, 192);
  mbNctx.fillStyle = '#22262c';
  mbNctx.font = '700 44px Georgia, serif';
  mbNctx.textAlign = 'center';
  mbNctx.textBaseline = 'middle';
  mbNctx.fillText('1', 32, 38);
  mbNctx.fillText('2', 32, 96);
  mbNctx.fillText('0', 32, 154);
  const mbNumTex = new THREE.CanvasTexture(mbNumCanvas);
  mbNumTex.colorSpace = THREE.SRGBColorSpace;
  const mbNumMat = new THREE.MeshStandardMaterial({ map: mbNumTex, roughness: 0.65 });
  const postSign = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.44), mbNumMat);
  postSign.position.set(0.058, 0.68, 0);
  postSign.rotation.y = Math.PI / 2;
  mailbox.add(postSign);
  const leanSign = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.48, 0.16), mbNumMat));
  leanSign.position.set(0.14, 0.24, 0.08);
  leanSign.rotation.z = -0.22;
  mailbox.add(leanSign);

  // Tuxedo cat mailbox rounded dome body, painted tuxedo face/bib/eyes, S-curved raised tail, 4 dangling legs with white socks, red flag (v3_605s_mailbox.jpg!)
  const mbBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.19, 0.54), catBlackMat));
  mbBox.position.set(0, 1.21, 0);
  mailbox.add(mbBox);
  const mbDome = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.54, 12, 1, false, 0, Math.PI), catBlackMat));
  mbDome.rotation.z = Math.PI / 2;
  mbDome.rotation.y = Math.PI / 2;
  mbDome.position.set(0, 1.305, 0);
  mailbox.add(mbDome);
  const mbHead = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), catBlackMat));
  mbHead.scale.set(0.95, 1.0, 1.15);
  mbHead.position.set(0, 1.47, 0.21);
  mailbox.add(mbHead);
  const mbMuzzle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), catWhiteMat);
  mbMuzzle.scale.set(1.0, 0.82, 0.9);
  mbMuzzle.position.set(0, 1.43, 0.305);
  mailbox.add(mbMuzzle);
  const mbBib = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), catWhiteMat);
  mbBib.scale.set(0.9, 1.1, 0.55);
  mbBib.position.set(0, 1.36, 0.27);
  mailbox.add(mbBib);
  for (const ex of [-0.058, 0.058]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 4), catBlackMat);
    ear.position.set(ex, 1.59, 0.19);
    mailbox.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), catEyeMat);
    eye.position.set(ex * 0.85, 1.49, 0.315);
    mailbox.add(eye);
  }
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.32, -0.27),
    new THREE.Vector3(0, 1.56, -0.34),
    new THREE.Vector3(0, 1.82, -0.30),
    new THREE.Vector3(0, 1.96, -0.36),
  ]);
  mailbox.add(addShadow(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.024, 7, false), catBlackMat)));
  for (const [lx, lz] of [[-0.09, 0.18], [0.09, 0.18], [-0.09, -0.18], [0.09, -0.18]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.28, 0.068), catBlackMat);
    leg.position.set(lx, 1.03, lz);
    mailbox.add(leg);
    const paw = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.09, 0.092), catWhiteMat);
    paw.position.set(lx, 0.87, lz + 0.02);
    mailbox.add(paw);
  }
  const mbFlag = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.07), new THREE.MeshStandardMaterial({ color: 0xc83232, roughness: 0.5 }));
  mbFlag.position.set(0.14, 1.26, 0.14);
  mailbox.add(mbFlag);

  // Two large cobalt-blue glazed ceramic pots beside the cat mailbox (one upright with twigs, one tipped! v3_605s_mailbox.jpg!)
  const cobaltPotMat = new THREE.MeshStandardMaterial({ color: 0x3b48b4, roughness: 0.28, metalness: 0.16 });
  const potRimMat = new THREE.MeshStandardMaterial({ color: 0x9b8e76, roughness: 0.78 });
  function createBluePot() {
    const p = new THREE.Group();
    const body = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.46, 14), cobaltPotMat));
    body.position.y = 0.23;
    p.add(body);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.24, 0.08, 14), potRimMat);
    rim.position.y = 0.46;
    p.add(rim);
    return p;
  }
  const bluePot1 = createBluePot();
  for (let tw = 0; tw < 5; tw++) {
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.26, 5), woodPostMat);
    twig.position.set((tw - 2) * 0.05, 0.56, (tw % 2 - 0.5) * 0.06);
    twig.rotation.z = (tw - 2) * 0.18;
    bluePot1.add(twig);
  }
  bluePot1.position.set(0.48, 0, -0.02);
  mailbox.add(bluePot1);
  const bluePot2 = createBluePot();
  bluePot2.position.set(0.32, 0.21, -0.62);
  bluePot2.rotation.z = Math.PI / 2 - 0.12;
  bluePot2.rotation.y = 0.35;
  mailbox.add(bluePot2);

  mailbox.position.set(-7.65, 0.02, 27.9);
  mailbox.rotation.y = -0.35;
  exportRoot.add(mailbox);

  // Lush Green Ivy-Covered Uphill Embankment floating cleanly +0.18m over the bare brown terrain slope with zero z-fighting!
  const hillGeo = new THREE.PlaneGeometry(10.5, 44, 24, 44);
  hillGeo.rotateX(-Math.PI / 2);
  const hPos = hillGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const lx = hPos.getX(i);
    const lz = hPos.getZ(i);
    const wx = lx - 10.8;
    const wz = lz + 7.5;
    const lr = getLeftRoadAtZ(wz);
    const wallX = wz > 16.9 ? -6.75 : -8.75;
    const roadEdgeX = lr.x + roadHalfW + 0.05;
    const t = THREE.MathUtils.clamp((wallX - wx) / Math.max(1.2, wallX - roadEdgeX), 0, 1);
    const zFade = wz > 25.0 ? THREE.MathUtils.clamp(1 - (wz - 25.0) / 3.8, 0, 1) : 1;
    // Tuck cleanly below asphalt when past roadEdgeX; lift +0.20m on the ivy slope so lush green ivy blankets the bank cleanly!
    const inRoad = wx < roadEdgeX ? (roadEdgeX - wx) * 0.45 : 0;
    const ivyBlanket = (wx <= wallX + 0.15 && wx >= roadEdgeX) ? 0.20 * Math.sin(t * Math.PI * 0.85 + 0.15) : 0;
    const y = (lr.y - 0.02) * (t * 0.72 + t * t * 0.28) * zFade + ivyBlanket * zFade - inRoad + Math.sin(wz * 0.4 + wx * 0.5) * 0.06 * t * zFade;
    hPos.setY(i, y);
  }
  hillGeo.computeVertexNormals();
  const ivyHill = addShadow(new THREE.Mesh(hillGeo, ivyMat), false, true);
  ivyHill.position.set(-10.8, 0.0, 7.5);
  exportRoot.add(ivyHill);

  // Sculpted 3D Laser-Cut Plywood T-Rex Skeleton biting red-and-white tinsel garland on the ivy bank (v3_580s_trex.jpg!)
  const dinoGroup = new THREE.Group();
  const woodCutMat = new THREE.MeshStandardMaterial({ color: 0xb5ab96, roughness: 0.88 });
  const woodEdgeMat = new THREE.MeshStandardMaterial({ color: 0x8e836e, roughness: 0.92 });
  // S-curved slotted plywood spine & tall upturned segmented tail (v3_580s_trex.jpg!)
  const dinoSpineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.08, -1.42), // tall sweeping tail tip
    new THREE.Vector3(0, 1.54, -0.84), // mid tail
    new THREE.Vector3(0, 1.24, -0.22), // hips
    new THREE.Vector3(0, 1.12, 0.36),  // ribcage spine
    new THREE.Vector3(0, 0.86, 0.88),  // lowered neck dipping toward garland
  ]);
  dinoGroup.add(addShadow(new THREE.Mesh(new THREE.TubeGeometry(dinoSpineCurve, 24, 0.045, 6, false), woodCutMat)));
  // Slotted laser-cut dorsal & tail vertebra cross-plates (v3_580s_trex.jpg!)
  for (let v = 0; v < 14; v++) {
    const t = v / 13;
    const pt = dinoSpineCurve.getPoint(t);
    const finW = t < 0.4 ? 0.24 - t * 0.22 : 0.14;
    const finH = t < 0.4 ? 0.065 : 0.18;
    const fin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(finW, finH, 0.028), v % 2 === 0 ? woodCutMat : woodEdgeMat));
    fin.position.set(pt.x, pt.y + (t < 0.4 ? 0.02 : 0.07), pt.z);
    dinoGroup.add(fin);
  }
  // Wide flat slotted laser-cut curved plywood ribcage plates arching out from the spine (v3_580s_trex.jpg!)
  for (let r = 0; r < 7; r++) {
    const t = 0.40 + r * 0.07;
    const pt = dinoSpineCurve.getPoint(t);
    const ribRad = 0.30 - Math.abs(r - 2.6) * 0.036;
    const ribArc = addShadow(new THREE.Mesh(new THREE.TorusGeometry(ribRad, 0.034, 4, 12, Math.PI * 1.22), woodCutMat));
    ribArc.scale.set(1.0, 1.08, 0.42);
    ribArc.position.set(0, pt.y - ribRad * 0.58, pt.z);
    ribArc.rotation.z = -Math.PI * 0.11;
    dinoGroup.add(ribArc);
  }
  // Fenestrated triangular laser-cut plywood skull with eye & nasal cutouts dipping down to bite the red/white garland (v3_580s_trex.jpg!)
  const skullGroup = new THREE.Group();
  for (const sx of [-0.11, 0.11]) {
    const cheekPlate = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.28, 0.62), woodCutMat));
    cheekPlate.position.set(sx, 0.08, 0.18);
    skullGroup.add(cheekPlate);
    const eyeCut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.032, 8), darkMetalMat);
    eyeCut.rotation.z = Math.PI / 2;
    eyeCut.position.set(sx, 0.12, 0.04);
    skullGroup.add(eyeCut);
    const nasalCut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.16), darkMetalMat);
    nasalCut.position.set(sx, 0.06, 0.26);
    skullGroup.add(nasalCut);
  }
  const snoutBridge = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.62), woodEdgeMat));
  snoutBridge.position.set(0, 0.2, 0.18);
  skullGroup.add(snoutBridge);
  const lowerJaw = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.09, 0.50), woodCutMat));
  lowerJaw.position.set(0, -0.14, 0.15);
  lowerJaw.rotation.x = 0.28;
  skullGroup.add(lowerJaw);
  skullGroup.position.set(0, 0.78, 0.96);
  skullGroup.rotation.x = 0.48;
  dinoGroup.add(skullGroup);
  // Flat slotted plywood hind legs with clawed toes + tiny T-Rex forearms (v3_580s_trex.jpg!)
  for (const sx of [-0.22, 0.22]) {
    const thigh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.72, 0.26), woodCutMat));
    thigh.position.set(sx, 0.88, -0.18);
    thigh.rotation.x = -0.35;
    dinoGroup.add(thigh);
    const shin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.66, 0.16), woodCutMat));
    shin.position.set(sx, 0.34, -0.24);
    shin.rotation.x = 0.22;
    dinoGroup.add(shin);
    const foot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.34), woodCutMat));
    foot.position.set(sx, 0.04, -0.12);
    dinoGroup.add(foot);
    const arm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.28, 0.07), woodCutMat));
    arm.position.set(sx * 0.85, 0.68, 0.54);
    arm.rotation.x = 0.55;
    dinoGroup.add(arm);
  }
  // Plush red-and-white alternating tinsel garland draped right through the T-Rex's jaws (v3_580s_trex.jpg!)
  const candyRedMat = new THREE.MeshStandardMaterial({ color: 0xbd262a, roughness: 0.48 });
  const candyGreenMat = new THREE.MeshStandardMaterial({ color: 0x266b38, roughness: 0.58 });
  const candyWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.58 });
  const tinselMats = [candyRedMat, candyWhiteMat];
  for (let g = 0; g < 16; g++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.105, 0), tinselMats[Math.floor(g / 2) % 2]);
    puff.position.set(-0.78 + g * 0.115, 0.32 + Math.sin(g * 0.45) * 0.16, 1.04 + Math.cos(g * 0.38) * 0.14);
    dinoGroup.add(puff);
  }
  const dinoRoad = getLeftRoadAtZ(16.8);
  dinoGroup.position.set(dinoRoad.x + roadHalfW + 0.92, dinoRoad.y - 0.16, 16.8);
  dinoGroup.rotation.y = 0.62;
  exportRoot.add(dinoGroup);

  // Reusable True 3D Helical Glowing White Spiral Christmas Tree with 5-Pointed Star Topper & Optional Multicolor Fairy Bulbs (v3_150s_dino.jpg!)
  const spiralCoilMat = new THREE.MeshStandardMaterial({
    color: 0xf7f9fc, emissive: 0xffe8ba, emissiveIntensity: 0.42, roughness: 0.38,
  });
  const starWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xfff0c4, emissiveIntensity: 0.6, roughness: 0.35,
  });
  const fairyBulbMats = [
    new THREE.MeshStandardMaterial({ color: 0xff4c58, emissive: 0xff2836, emissiveIntensity: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0x48e070, emissive: 0x22b84a, emissiveIntensity: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0x58a8ff, emissive: 0x2878ff, emissiveIntensity: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0xffd858, emissive: 0xffb820, emissiveIntensity: 0.75 }),
  ];
  const starShape = new THREE.Shape();
  for (let p = 0; p < 10; p++) {
    const a = (p / 10) * Math.PI * 2 + Math.PI / 2;
    const rad = p % 2 === 0 ? 0.16 : 0.068;
    if (p === 0) starShape.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else starShape.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.03, bevelEnabled: false });
  starGeo.translate(0, 0, -0.015);

  function createHelicalSpiralTree(height = 1.85, baseRadius = 0.38, turns = 7.5, multicolor = false) {
    const g = new THREE.Group();
    const pts = [];
    const segs = 72;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const r = baseRadius * (1 - t * 0.96);
      const ang = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(ang) * r, t * height, Math.sin(ang) * r));
    }
    const coilCurve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 84, 0.016, 5, false), spiralCoilMat));
    if (multicolor) {
      for (let b = 0; b < 24; b++) {
        const pt = coilCurve.getPoint(b / 24);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 5, 5), fairyBulbMats[b % fairyBulbMats.length]);
        bulb.position.copy(pt);
        g.add(bulb);
      }
    }
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(baseRadius, 0.014, 5, 18), spiralCoilMat);
    baseRing.rotation.x = Math.PI / 2;
    g.add(baseRing);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, height, 6), spiralCoilMat);
    pole.position.y = height / 2;
    g.add(pole);
    const star = new THREE.Mesh(starGeo, starWhiteMat);
    star.position.y = height + 0.12;
    g.add(star);
    return g;
  }

  // Helper for Hooked Red/White/Green Garland Candy Cane Stakes (r_47_094s.jpg, v3_605s_mailbox.jpg!)
  function createCandyCaneStake() {
    const cc = new THREE.Group();
    const ccMats = [candyRedMat, candyWhiteMat, candyGreenMat];
    for (let seg = 0; seg < 6; seg++) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.19, 8), ccMats[seg % 3]);
      cyl.position.y = 0.06 + seg * 0.19;
      cc.add(cyl);
    }
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.055, 8, 12, Math.PI), candyRedMat);
    hook.position.set(0.125, 1.11, 0);
    cc.add(hook);
    return cc;
  }

  // 5 White Helical Spiral Holiday Trees + Hooked Red/White/Green Garland Candy Canes lining the uphill ivy verge
  const spiralZs = [24.2, 20.6, 16.8, 12.6, 8.4];
  spiralZs.forEach((sz, idx) => {
    const lr = getLeftRoadAtZ(sz);
    const sx = lr.x + roadHalfW + 0.52;
    const sy = lr.y;
    const sp = createHelicalSpiralTree(1.82, 0.38, 7.5, true);
    sp.position.set(sx, sy - 0.12, sz);
    sp.rotation.y = idx * 0.6;
    exportRoot.add(sp);

    const cc = createCandyCaneStake();
    cc.position.set(sx + 0.25, sy - 0.14, sz + 1.25);
    cc.rotation.y = 0.55;
    exportRoot.add(cc);
  });

  // Pair of upright red/white/green candy-cane stakes on the right-hand corner curve of Northridge Dr before the STOP sign (v3_605s_mailbox.jpg!)
  for (const [cx, cy, cz, ry] of [[4.95, -0.06, 34.05, -0.45], [5.95, -0.18, 34.45, -0.22]]) {
    const cornerCane = createCandyCaneStake();
    cornerCane.scale.setScalar(0.88);
    cornerCane.position.set(cx, cy, cz);
    cornerCane.rotation.y = ry;
    exportRoot.add(cornerCane);
  }

  // =========================================================================
  // SINGLE NEIGHBOR HOUSE ACROSS NORTHRIDGE DR: TERRACOTTA-RED VICTORIAN HOME
  // Verified against 200m satellite ortho, USGS LiDAR clearing, v3_135s, v3_158s, v3_160s, v3_595s & f_01_011s!
  // One unified home perched high on the SE wooded bank across Northridge Dr: main 2-story Victorian body with
  // wrap-around cream veranda, rounded right corner turret, glowing ceiling globes, upper gable dormer & twin tall
  // terracotta-clapboard chimneys, seamlessly joined to its cantilevered NE (+X) twin-window gable wing!
  // =========================================================================
  const neighborHouse = new THREE.Group();
  const nbBrownMat = new THREE.MeshStandardMaterial({ map: createClapboardTexture('#865246', 4, 3), roughness: 0.85 });
  const nbFoundMat = new THREE.MeshStandardMaterial({ color: 0x5c3c33, roughness: 0.92 });
  const nbCreamMat = new THREE.MeshStandardMaterial({ color: 0xebe7da, roughness: 0.7 });
  const nbSoffitMat = new THREE.MeshStandardMaterial({ color: 0xd9d3c3, roughness: 0.84 });
  // Deep terracotta-clapboard under-porch skirt & hillside foundation sitting flush beneath the veranda into the steep SE bank (v3_160s.jpg, v3_595s.jpg!)
  const nbFound = addShadow(new THREE.Mesh(new THREE.BoxGeometry(11.8, 5.2, 12.0), nbBrownMat));
  nbFound.position.set(0.05, -0.95, -0.1);
  neighborHouse.add(nbFound);
  const nbBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.2, 8.0), nbBrownMat));
  nbBody.position.y = 3.1;
  neighborHouse.add(nbBody);
  // Warm glowing cream-lit multi-pane windows along the porch-facing facade (v3_595s.jpg!)
  for (const wx of [-3.4, -0.6, 2.2]) {
    const nw = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 0.08), nbCreamMat);
    nw.position.set(wx, 2.75, -4.02);
    neighborHouse.add(nw);
    const ng = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.1), windowGlowMat);
    ng.position.set(wx, 2.75, -4.03);
    neighborHouse.add(ng);
    const mv = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.25, 0.12), nbCreamMat);
    mv.position.set(wx, 2.75, -4.035);
    neighborHouse.add(mv);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.045, 0.12), nbCreamMat);
    mh.position.set(wx, 2.75, -4.035);
    neighborHouse.add(mh);
  }
  // Iconic Cream Wrap-Around Victorian Veranda with Turned Columns, Ornate Brackets, Under-Porch Piers & Vertical Spindle Balusters (v3_595s.jpg, v3_160s.jpg!)
  const nbPorchFloor = addShadow(new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.22, 2.5), nbCreamMat));
  nbPorchFloor.position.set(0.1, 1.65, -5.15);
  neighborHouse.add(nbPorchFloor);
  const nbPorchRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.24, 2.8), nbCreamMat));
  nbPorchRoof.position.set(0.1, 4.25, -5.2);
  neighborHouse.add(nbPorchRoof);
  // Curved corner turret veranda bay on the uphill (-X) right end (v3_158s.jpg, f_01_011s.jpg!)
  const nbTurretFloor = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.22, 14), nbCreamMat));
  nbTurretFloor.position.set(-5.4, 1.65, -4.6);
  neighborHouse.add(nbTurretFloor);
  const nbTurretRoof = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.62, 0.24, 14), nbCreamMat));
  nbTurretRoof.position.set(-5.4, 4.25, -4.6);
  neighborHouse.add(nbTurretRoof);
  for (let p = -5.6; p <= 5.8; p += 1.9) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 2.6, 8), nbCreamMat);
    col.position.set(p, 2.95, -6.2);
    neighborHouse.add(col);
    // Decorative Victorian angled corbel brackets at the top of each porch column (v3_595s.jpg!)
    for (const side of [-1, 1]) {
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), nbCreamMat);
      br.position.set(p + side * 0.18, 4.02, -6.2);
      br.rotation.z = side * 0.62;
      neighborHouse.add(br);
    }
    // Grounded under-porch foundation piers reaching solidly into the hillside slope!
    const pier = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.8, 0.24), nbFoundMat));
    pier.position.set(p, -0.75, -6.1);
    neighborHouse.add(pier);
  }
  neighborHouse.add(createBalusterRailing({
    x1: -5.8, z1: -6.2, x2: 5.9, z2: -6.2,
    baseY: 1.76, height: 0.92, woodMat: nbCreamMat,
  }));
  // Side wrap-around veranda railing return meeting the cantilevered NE wing + glowing warm recessed porch ceiling globe lights (v3_595s.jpg!)
  neighborHouse.add(createBalusterRailing({
    x1: 5.9, z1: -6.2, x2: 5.9, z2: -3.6,
    baseY: 1.76, height: 0.92, woodMat: nbCreamMat,
  }));
  const nbCanMat = new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffd480, emissiveIntensity: 1.45, roughness: 0.25 });
  for (const lx of [-4.2, -1.8, 0.6, 3.0, 5.1]) {
    const canLight = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 10), nbCanMat);
    canLight.position.set(lx, 4.11, -5.25);
    neighborHouse.add(canLight);
  }

  // Attached Cantilevered Left/NE Twin-Window Gable Wing seamlessly joined to the +X side of the Victorian house (v3_135s.jpg, v3_160s.jpg!)
  const nbWing = new THREE.Group();
  const nbWingBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.05, 5.4), nbBrownMat));
  nbWingBody.position.set(0, 3.32, 0);
  nbWing.add(nbWingBody);
  const nbWingSoffit = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.08, 5.44), nbSoffitMat);
  nbWingSoffit.position.set(0, 1.78, 0);
  nbWing.add(nbWingSoffit);
  // Recessed dark under-cantilever crawlspace wall supporting the wing on the steep hillside
  const nbWingSupport = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.8, 4.2), nbFoundMat));
  nbWingSupport.position.set(-0.4, -0.65, 0.5);
  nbWing.add(nbWingSupport);
  const nbWingRoof = createGableRoof({
    span: 5.6, length: 4.7, rise: 1.65, eaveOverhang: 0.42, gableOverhang: 0.35,
    roofMat, trimMat: nbCreamMat, addGutters: false, exposedRafters: false,
  });
  nbWingRoof.rotation.y = Math.PI / 2;
  nbWingRoof.position.set(0.1, 4.82, 0);
  nbWing.add(nbWingRoof);
  // Twin side-by-side white-trimmed multi-pane double-hung windows facing the driveway & trailer (v3_135s.jpg, v3_160s.jpg!)
  for (const wx of [-0.92, 0.92]) {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.46, 0.08), nbCreamMat);
    wf.position.set(wx, 3.35, -2.72);
    nbWing.add(wf);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.26, 0.1), windowGlowMat);
    wg.position.set(wx, 3.35, -2.73);
    nbWing.add(wg);
    const mv = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.26, 0.12), nbCreamMat);
    mv.position.set(wx, 3.35, -2.735);
    nbWing.add(mv);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.045, 0.12), nbCreamMat);
    mh.position.set(wx, 3.35, -2.735);
    nbWing.add(mh);
  }
  // Short far-left white vertical-baluster deck railing tucked beside the cantilevered gable end (v3_135s.jpg, v3_160s.jpg!)
  const nbSideDeck = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 3.6), nbFoundMat));
  nbSideDeck.position.set(2.9, 1.85, 0.2);
  nbWing.add(nbSideDeck);
  nbWing.add(createBalusterRailing({
    x1: 2.2, z1: -1.55, x2: 3.65, z2: -1.55,
    baseY: 1.93, height: 0.9, woodMat: nbCreamMat,
  }));
  nbWing.add(createBalusterRailing({
    x1: 3.65, z1: -1.55, x2: 3.65, z2: 1.9,
    baseY: 1.93, height: 0.9, woodMat: nbCreamMat,
  }));
  nbWing.position.set(7.6, 0, -0.8);
  neighborHouse.add(nbWing);

  // Upper gable roof + front cross-gable dormer with mullioned windows + TWIN tall terracotta-clapboard exterior chimneys (v3_595s.jpg, f_01_011s.jpg!)
  const nbRoof = createGableRoof({
    span: 8.2, length: 11.6, rise: 2.5, eaveOverhang: 0.5, gableOverhang: 0.4,
    roofMat, trimMat: nbCreamMat, addGutters: false, exposedRafters: false,
  });
  nbRoof.rotation.y = Math.PI / 2;
  nbRoof.position.y = 6.2;
  neighborHouse.add(nbRoof);

  const nbDormerGroup = new THREE.Group();
  const nbDormBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.35, 2.4), nbBrownMat));
  nbDormBody.position.set(0, 0.68, 0);
  nbDormerGroup.add(nbDormBody);
  const nbDormRoof = createGableRoof({
    span: 3.1, length: 2.5, rise: 0.95, eaveOverhang: 0.22, gableOverhang: 0.22,
    roofMat, trimMat: nbCreamMat, addGutters: false, exposedRafters: false,
  });
  nbDormRoof.position.set(0, 1.35, 0);
  nbDormerGroup.add(nbDormRoof);
  for (const dx of [-0.65, 0.65]) {
    const dw = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.08), nbCreamMat);
    dw.position.set(dx, 0.72, -1.22);
    nbDormerGroup.add(dw);
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.68, 0.1), windowGlowMat);
    dg.position.set(dx, 0.72, -1.23);
    nbDormerGroup.add(dg);
  }
  nbDormerGroup.position.set(0.6, 5.75, -2.9);
  neighborHouse.add(nbDormerGroup);

  for (const [cx, cw, cd] of [[-4.4, 1.05, 0.95], [4.45, 1.25, 1.05]]) {
    const nbChim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(cw, 10.2, cd), nbBrownMat));
    nbChim.position.set(cx, 4.9, -4.1);
    neighborHouse.add(nbChim);
    const nbCap = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.18, 0.18, cd + 0.18), nbFoundMat);
    nbCap.position.set(cx, 10.02, -4.1);
    neighborHouse.add(nbCap);
    const nbFlue = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.45, 8), darkMetalMat);
    nbFlue.position.set(cx, 10.3, -4.1);
    neighborHouse.add(nbFlue);
  }
  // Seated in its true SE hillside clearing across Northridge Dr (esri_200m.png, v3_135s, v3_160s, v3_595s!) facing NW toward 120's mailbox & driveway
  const nbGroundY = computeSceneGroundY(-23.8, 38.8) - 1.55;
  neighborHouse.position.set(-23.8, nbGroundY, 38.8);
  neighborHouse.rotation.y = -0.90;
  exportRoot.add(neighborHouse);

  // Third Neighbor House ("3333"): Mid-Century Modern Asymmetric Shed/Saltbox House across Glenwood Dr (hr_370s.jpg, 355s, 365s!)
  const rightNeighbor = new THREE.Group();
  const rnWallMat = new THREE.MeshStandardMaterial({
    map: createVerticalT11PBR('#c7cec6', 12, 3, 2).map,
    roughness: 0.84,
  });
  const rnTrimMat = new THREE.MeshStandardMaterial({ color: 0x343230, roughness: 0.72 });
  const rnGarDoorMat = new THREE.MeshStandardMaterial({ color: 0xdfe2df, roughness: 0.62 });
  // Asymmetric peaked front silhouette (local X = width across front facing -Z; peak offset left at x = -2.4, long sweeping slope right to x = +6.4 over 2-car garage!)
  const rnShape = new THREE.Shape();
  rnShape.moveTo(-6.6, 0);
  rnShape.lineTo(6.6, 0);
  rnShape.lineTo(6.6, 2.75);    // low right eave above garage
  rnShape.lineTo(-2.3, 6.15);   // sharp asymmetric Mid-Century peak!
  rnShape.lineTo(-6.6, 3.35);   // steeper left slope
  rnShape.closePath();
  const rnBodyGeo = new THREE.ExtrudeGeometry(rnShape, { depth: 9.6, bevelEnabled: false });
  rnBodyGeo.translate(0, 0, -4.8);
  rightNeighbor.add(addShadow(new THREE.Mesh(rnBodyGeo, rnWallMat)));
  // Deep foundation anchoring solidly into the ravine bank
  const rnFound = addShadow(new THREE.Mesh(new THREE.BoxGeometry(13.4, 3.2, 9.8), nbFoundMat));
  rnFound.position.set(0, -1.6, 0);
  rightNeighbor.add(rnFound);
  // Two dark-shingle asymmetric roof planes overhanging cleanly with crisp dark charcoal fascia bargeboards (sheet_06 370s!)
  const rnLeftLen = Math.hypot(4.3 + 0.55, 2.8 + 0.36);
  const rnLeftSlope = Math.atan2(2.8, 4.3);
  const rnRoofL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(rnLeftLen, 0.24, 10.6), roofMat));
  rnRoofL.position.set(-4.65, 4.78, 0);
  rnRoofL.rotation.z = rnLeftSlope;
  rightNeighbor.add(rnRoofL);
  const rnFasciaL = new THREE.Mesh(new THREE.BoxGeometry(rnLeftLen + 0.08, 0.26, 0.14), rnTrimMat);
  rnFasciaL.position.set(-4.65, 4.76, 5.28);
  rnFasciaL.rotation.z = rnLeftSlope;
  rightNeighbor.add(rnFasciaL);
  const rnRightLen = Math.hypot(8.9 + 0.65, 3.4 + 0.25);
  const rnRightSlope = -Math.atan2(3.4, 8.9);
  const rnRoofR = addShadow(new THREE.Mesh(new THREE.BoxGeometry(rnRightLen, 0.24, 10.6), roofMat));
  rnRoofR.position.set(2.25, 4.46, 0);
  rnRoofR.rotation.z = rnRightSlope;
  rightNeighbor.add(rnRoofR);
  const rnFasciaR = new THREE.Mesh(new THREE.BoxGeometry(rnRightLen + 0.08, 0.26, 0.14), rnTrimMat);
  rnFasciaR.position.set(2.25, 4.44, 5.28);
  rnFasciaR.rotation.z = rnRightSlope;
  rightNeighbor.add(rnFasciaR);
  // Dark brown/charcoal diagonal trim accents framing the peak & garage (hr_370s.jpg!)
  const rnGarTrim = new THREE.Mesh(new THREE.BoxGeometry(5.35, 2.45, 0.08), rnTrimMat);
  rnGarTrim.position.set(2.55, 1.24, 4.82);
  rightNeighbor.add(rnGarTrim);
  const rnGarDoor = addShadow(new THREE.Mesh(new THREE.BoxGeometry(5.05, 2.22, 0.1), rnGarDoorMat));
  rnGarDoor.position.set(2.55, 1.15, 4.84);
  rightNeighbor.add(rnGarDoor);
  // Horizontal embossed garage door panel lines
  for (let row = 0; row < 4; row++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(4.95, 0.03, 0.12), new THREE.MeshStandardMaterial({ color: 0xb6bbb6, roughness: 0.7 }));
    line.position.set(2.55, 0.42 + row * 0.54, 4.85);
    rightNeighbor.add(line);
  }
  // Tall sloped-top trapezoid loft window following the asymmetric Mid-Century roofline + left dark-trimmed windows (hr_370s.jpg!)
  const rnLoftShape = new THREE.Shape();
  rnLoftShape.moveTo(-0.72, 0);
  rnLoftShape.lineTo(0.72, 0);
  rnLoftShape.lineTo(0.72, 1.38);
  rnLoftShape.lineTo(-0.72, 1.94);
  rnLoftShape.closePath();
  const rnLoftFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(rnLoftShape, { depth: 0.1, bevelEnabled: false }), rnTrimMat);
  rnLoftFrame.position.set(-0.95, 3.32, 4.78);
  rightNeighbor.add(rnLoftFrame);
  const rnLoftGlassShape = new THREE.Shape();
  rnLoftGlassShape.moveTo(-0.6, 0.12);
  rnLoftGlassShape.lineTo(0.6, 0.12);
  rnLoftGlassShape.lineTo(0.6, 1.28);
  rnLoftGlassShape.lineTo(-0.6, 1.8);
  rnLoftGlassShape.closePath();
  const rnLoftGlass = new THREE.Mesh(new THREE.ExtrudeGeometry(rnLoftGlassShape, { depth: 0.12, bevelEnabled: false }), glassMat);
  rnLoftGlass.position.set(-0.95, 3.32, 4.79);
  rightNeighbor.add(rnLoftGlass);
  // Dark-trimmed triangular clerestory attic window nestled directly under 3333's long right roof slope beside the loft window (v3_355s.jpg!)
  const rnTriFrameShape = new THREE.Shape();
  rnTriFrameShape.moveTo(0, 0);
  rnTriFrameShape.lineTo(2.45, 0);
  rnTriFrameShape.lineTo(0, 0.94);
  rnTriFrameShape.closePath();
  const rnTriFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(rnTriFrameShape, { depth: 0.1, bevelEnabled: false }), rnTrimMat);
  rnTriFrame.position.set(-0.08, 3.74, 4.78);
  rightNeighbor.add(rnTriFrame);
  const rnTriGlassShape = new THREE.Shape();
  rnTriGlassShape.moveTo(0.11, 0.1);
  rnTriGlassShape.lineTo(2.08, 0.1);
  rnTriGlassShape.lineTo(0.11, 0.82);
  rnTriGlassShape.closePath();
  const rnTriGlass = new THREE.Mesh(new THREE.ExtrudeGeometry(rnTriGlassShape, { depth: 0.12, bevelEnabled: false }), glassMat);
  rnTriGlass.position.set(-0.08, 3.74, 4.79);
  rightNeighbor.add(rnTriGlass);
  // 2 flush rectangular roof skylights seated cleanly on 3333's sweeping right roof plane (v3_355s.jpg!)
  const skyCos = Math.cos(rnRightSlope), skySin = Math.sin(rnRightSlope);
  for (const sOff of [1.45, 2.75]) {
    const sx = 2.25 + sOff * skyCos - 0.15 * skySin;
    const sy = 4.46 + sOff * skySin + 0.15 * skyCos;
    const skyCurb = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 1.38), rnTrimMat));
    skyCurb.position.set(sx, sy, 2.35);
    skyCurb.rotation.z = rnRightSlope;
    rightNeighbor.add(skyCurb);
    const skyPane = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.105, 1.24), glassMat);
    skyPane.position.set(sx, sy + 0.008, 2.35);
    skyPane.rotation.z = rnRightSlope;
    rightNeighbor.add(skyPane);
  }
  // Wild sword-fern clusters sprouting along the gravel apron right in front of 3333's white garage door (v3_355s.jpg!)
  const rnFernMat = new THREE.MeshStandardMaterial({ color: 0x557343, roughness: 0.88, side: THREE.DoubleSide });
  for (const [fx, fz, fsc] of [[1.45, 5.25, 0.95], [2.45, 5.42, 1.15], [4.15, 5.38, 1.05], [5.25, 5.55, 1.2]]) {
    const rFern = createSwordFern(rnFernMat, fsc, Math.round(fx * 10));
    rFern.position.set(fx, 0.04, fz);
    rightNeighbor.add(rFern);
  }
  for (const [wx, wy, ww, wh] of [[-3.7, 3.45, 1.55, 1.15], [-5.2, 1.7, 1.45, 1.15]]) {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.1), rnTrimMat);
    wf.position.set(wx, wy, 4.83);
    rightNeighbor.add(wf);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(ww - 0.18, wh - 0.18, 0.12), glassMat);
    wg.position.set(wx, wy, 4.84);
    rightNeighbor.add(wg);
  }
  // Low concrete planter curb & large lush evergreen privacy bush fronting left half of 3333 + side cedar fence & tarped boat (hr_370s.jpg!)
  const rnCurb = addShadow(new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.52, 0.36), ravineCurbMat));
  rnCurb.position.set(-3.1, 0.26, 6.05);
  rightNeighbor.add(rnCurb);
  const rnBush = createShrub({ radius: 1.55, height: 2.35, leafMats: shrubLeafMats, seed: 333 });
  rnBush.position.set(-2.35, 0.25, 5.45);
  rightNeighbor.add(rnBush);
  const rnSideFence = addShadow(new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.65, 0.14), fenceMat));
  rnSideFence.position.set(9.4, 0.82, 4.4);
  rightNeighbor.add(rnSideFence);
  const rnBoat = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 1.65), new THREE.MeshStandardMaterial({ color: 0x3b4d62, roughness: 0.72 })));
  rnBoat.position.set(9.6, 1.15, 2.8);
  rightNeighbor.add(rnBoat);
  // Bold dark "3333" house numbers above the left edge of the garage door (hr_370s.jpg!)
  const n3333C = document.createElement('canvas');
  n3333C.width = 160; n3333C.height = 56;
  const n3c = n3333C.getContext('2d');
  n3c.clearRect(0, 0, 160, 56);
  n3c.fillStyle = '#2d2d2c';
  n3c.font = '700 38px system-ui, sans-serif';
  n3c.textAlign = 'center';
  n3c.textBaseline = 'middle';
  n3c.fillText('3 3 3 3', 80, 30);
  const n3333Tex = new THREE.CanvasTexture(n3333C);
  n3333Tex.colorSpace = THREE.SRGBColorSpace;
  const n3333Mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.34),
    new THREE.MeshStandardMaterial({ map: n3333Tex, transparent: true, roughness: 0.6 })
  );
  n3333Mesh.position.set(0.35, 3.05, 4.88);
  rightNeighbor.add(n3333Mesh);
  // Tall pale vertical chimney chase & metal flue on the far right corner (hr_370s.jpg!)
  const rnChim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.4, 0.78), rnWallMat));
  rnChim.position.set(6.95, 2.2, 2.8);
  rightNeighbor.add(rnChim);
  const rnFlue = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.95, 10), silverMetalMat);
  rnFlue.position.set(6.95, 4.85, 2.8);
  rightNeighbor.add(rnFlue);
  // Gravel driveway apron bridging 3333 garage out to Glenwood Dr
  const rnDrive = addShadow(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 7.2), gravelMat), false, true);
  rnDrive.position.set(2.2, 0.02, 8.2);
  rightNeighbor.add(rnDrive);

  const rnY = sampleLidarDem(37.5, -16.5);
  rightNeighbor.position.set(37.5, rnY, -16.5);
  rightNeighbor.rotation.y = -Math.PI / 2 - 0.14; // +Z garage facade faces -X cleanly toward Glenwood Dr & 120 Redwood Grove!
  exportRoot.add(rightNeighbor);

  // Detailed Vintage 1970s/80s Travel Trailer + Raised "H E R B S" Wooden Planter Box + Rolled Awning & Rear Spare Tire
  // Tucked cleanly into the far-left (NE) driveway pocket (x=7.2, z=30.8, rotY=-0.76, facing 45° SW toward BOTH garage & cat mailbox!):
  // leaves the driveway exit wide open, lines up Dino -> Santa -> Snowmen -> HERBS side-by-side from every camera angle,
  // and exposes the back long side dead-on behind the yellow "NO OUTLET" sign (v3_85s, v3_130s, v3_145s, v3_210s, v3_605s, v3_612s)!
  const trailerPad = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 6.2), gravelMat), false, true);
  trailerPad.position.set(7.65, -0.025, 31.25);
  trailerPad.rotation.y = -0.76;
  exportRoot.add(trailerPad);
  // Compact rear retaining curb tucked strictly under the outer ravine side (+X/+Z) so nothing juts out into the concrete driveway!
  const trailerPadSkirt = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 5.8), nbFoundMat), false, true);
  trailerPadSkirt.position.set(8.45, -0.62, 31.65);
  trailerPadSkirt.rotation.y = -0.76;
  exportRoot.add(trailerPadSkirt);

  const trailer = new THREE.Group();
  trailer.name = 'VintageCamperTrailer';
  const trailerSidingTex = createTrailerSidingTexture();
  const trailerSidingMat = new THREE.MeshStandardMaterial({
    map: trailerSidingTex,
    roughness: 0.56,
    metalness: 0.24,
  });
  const trailerCreamMat = new THREE.MeshStandardMaterial({ color: 0xe3e0d6, roughness: 0.62, metalness: 0.18 });
  const tireDarkMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.9 });

  // Sculpted side profile with classic slanted front nose (+Z end -> points SE toward road!) and rounded upper corners!
  const trProfile = new THREE.Shape();
  trProfile.moveTo(-2.7, 0.52);
  trProfile.lineTo(2.15, 0.52);   // bottom chassis edge
  trProfile.lineTo(2.75, 1.38);   // slanted front nose toward hitch
  trProfile.lineTo(2.45, 2.52);   // front upper slant
  trProfile.lineTo(-2.55, 2.55);  // roof line
  trProfile.lineTo(-2.72, 2.35);  // rear upper curve
  trProfile.closePath();

  const trW = 2.24;
  const trGeo = new THREE.ExtrudeGeometry(trProfile, {
    depth: trW,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  trGeo.translate(0, 0, -trW / 2);
  // Normalize UVs on extruded sides so horizontal beige/brown trailer stripes map evenly!
  const trUV = trGeo.attributes.uv;
  const trPos = trGeo.attributes.position;
  for (let i = 0; i < trPos.count; i++) {
    const px = trPos.getX(i);
    const py = trPos.getY(i);
    trUV.setXY(i, (px + 2.75) / 5.5, (py - 0.52) / 2.05);
  }
  trUV.needsUpdate = true;
  // Rotate so length runs along local Z (+Z slanted nose toward road, -X long window/HERBS side facing driveway!)
  trGeo.rotateY(-Math.PI / 2);
  trailer.add(addShadow(new THREE.Mesh(trGeo, trailerSidingMat)));

  // Rear bumper, spare tire & small rear window on square -Z rear wall visible from the log wall (v3_130s.jpg!)
  const rearBumper = addShadow(new THREE.Mesh(new THREE.BoxGeometry(trW + 0.08, 0.14, 0.16), darkMetalMat));
  rearBumper.position.set(0, 0.58, -2.82);
  trailer.add(rearBumper);
  const rearSpare = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), tireDarkMat));
  rearSpare.rotation.x = Math.PI / 2;
  rearSpare.position.set(0.52, 0.96, -2.92);
  trailer.add(rearSpare);
  const rearWin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.06), silverMetalMat);
  rearWin.position.set(-0.32, 1.72, -2.78);
  trailer.add(rearWin);
  const rearWinGlass = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.08), glassMat);
  rearWinGlass.position.set(-0.32, 1.72, -2.79);
  trailer.add(rearWinGlass);

  // Rolled-up white camper awning tube along upper roofline + vertical anodized aluminum awning support arm beside HERBS (hr_145s.jpg!)
  const awningRoll = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 4.4, 10), trailerCreamMat));
  awningRoll.rotation.x = Math.PI / 2;
  awningRoll.position.set(-trW / 2 - 0.06, 2.52, -0.15);
  trailer.add(awningRoll);
  const awningArm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.98, 0.075), silverMetalMat));
  awningArm.position.set(-trW / 2 - 0.07, 1.54, 1.96);
  trailer.add(awningArm);

  // Rooftop white AC cowling & roof vent
  const roofAC = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 1.25), trailerCreamMat));
  roofAC.position.set(0, 2.68, -0.35);
  trailer.add(roofAC);
  const roofVent = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.45), trailerCreamMat);
  roofVent.position.set(0, 2.63, 1.25);
  trailer.add(roofVent);

  // Side camper entry door & curtained windows facing -X toward the driveway & cat mailbox!
  const trDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.72, 0.72), trimMat);
  trDoorFrame.position.set(-trW / 2 - 0.04, 1.44, -1.55);
  trailer.add(trDoorFrame);
  const trDoorWin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.44), glassMat);
  trDoorWin.position.set(-trW / 2 - 0.04, 1.88, -1.55);
  trailer.add(trDoorWin);

  // Curtained camper windows on -X (driveway-facing) side with aluminum horizontal jalousie mullions & exterior wall outlet (v3_145s.jpg!)
  const curtainMat = new THREE.MeshStandardMaterial({ color: 0xdedbd2, roughness: 0.9 });
  for (const [wz, ww, wh] of [[1.12, 0.96, 0.64], [-0.48, 0.56, 0.54]]) {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(0.06, wh + 0.08, ww + 0.08), silverMetalMat);
    wf.position.set(-trW / 2 - 0.04, 1.74, wz);
    trailer.add(wf);
    const wc = new THREE.Mesh(new THREE.BoxGeometry(0.07, wh, ww), curtainMat);
    wc.position.set(-trW / 2 - 0.045, 1.74, wz);
    trailer.add(wc);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(0.08, wh, ww), glassMat);
    wg.position.set(-trW / 2 - 0.05, 1.74, wz);
    trailer.add(wg);
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, ww + 0.02), silverMetalMat);
    midBar.position.set(-trW / 2 - 0.055, 1.74, wz);
    trailer.add(midBar);
    const vertBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, wh, 0.022), silverMetalMat);
    vertBar.position.set(-trW / 2 - 0.055, 1.74, wz);
    trailer.add(vertBar);
  }
  const trOutlet = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.13, 0.1), trailerCreamMat);
  trOutlet.position.set(-trW / 2 - 0.055, 0.88, 1.82);
  trailer.add(trOutlet);

  // Chassis A-frame hitch tongue sticking out front (+Z -> road side right of HERBS!) + twin LP propane tanks, battery box, tongue jack & rear stabilizer jacks!
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.95), darkMetalMat);
  tongue.position.set(0, 0.5, 2.75);
  trailer.add(tongue);
  for (const tx of [-0.15, 0.15]) {
    const lpTank = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.44, 12), trailerCreamMat));
    lpTank.position.set(tx, 0.78, 2.66);
    trailer.add(lpTank);
    const lpValve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 8), silverMetalMat);
    lpValve.position.set(tx, 1.04, 2.66);
    trailer.add(lpValve);
  }
  const battBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.2), darkMetalMat));
  battBox.position.set(0, 0.67, 2.38);
  trailer.add(battBox);
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 8), darkMetalMat);
  jack.position.set(0, 0.28, 2.95);
  trailer.add(jack);
  for (const sx of [-0.9, 0.9]) {
    const rearJack = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.54, 6), darkMetalMat);
    rearJack.position.set(sx, 0.27, -2.35);
    trailer.add(rearJack);
  }
  // Raised aluminum tandem wheel-well fender arch & amber/red clearance marker lights (v3_605s_mailbox.jpg!)
  const wheelFender = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 1.56), silverMetalMat));
  wheelFender.position.set(-trW / 2 - 0.04, 0.78, -0.02);
  trailer.add(wheelFender);
  const amberMark = new THREE.MeshStandardMaterial({ color: 0xe69a28, emissive: 0xb86a14, emissiveIntensity: 0.35, roughness: 0.3 });
  const redMark = new THREE.MeshStandardMaterial({ color: 0xc82c2c, emissive: 0x8c1414, emissiveIntensity: 0.35, roughness: 0.3 });
  for (const [mz, mMat] of [[2.15, amberMark], [-2.42, redMark]]) {
    const mLight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.11), mMat);
    mLight.position.set(-trW / 2 - 0.045, 2.38, mz);
    trailer.add(mLight);
  }

  for (const wx of [-trW / 2 + 0.15, trW / 2 - 0.15]) {
    for (const wz of [-0.45, 0.42]) {
      const wheel = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16), tireDarkMat));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.36, wz);
      trailer.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12), silverMetalMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, 0.36, wz);
      trailer.add(hub);
    }
  }

  // Raised Wooden "H E R B S" Planter Box + Coiled Black Hose tucked underneath directly under right camper window (hr_145s.jpg!)
  const herbsBox = new THREE.Group();
  const herbsFaceMat = new THREE.MeshStandardMaterial({ map: createHerbsPlanterTexture(), roughness: 0.85 });
  const herbsWoodMat = new THREE.MeshStandardMaterial({ color: 0xcbc6ba, roughness: 0.88 });
  const hbMats = [herbsFaceMat, herbsFaceMat, herbsWoodMat, herbsWoodMat, herbsWoodMat, herbsWoodMat];
  const hbTrough = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 1.48), hbMats));
  hbTrough.position.y = 0.82;
  herbsBox.add(hbTrough);
  // 4 wooden legs supporting the raised herb box
  for (const lx of [-0.18, 0.18]) {
    for (const lz of [-0.66, 0.66]) {
      const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), herbsWoodMat));
      leg.position.set(lx, 0.36, lz);
      herbsBox.add(leg);
    }
  }
  // Coiled black garden hose resting neatly underneath the HERBS planter trough (hr_145s.jpg!)
  for (let ch = 0; ch < 3; ch++) {
    const hCoil = new THREE.Mesh(new THREE.TorusGeometry(0.24 + ch * 0.018, 0.018, 6, 16), tireDarkMat);
    hCoil.rotation.y = Math.PI / 2;
    hCoil.position.set(0.04 - ch * 0.025, 0.34, 0);
    herbsBox.add(hCoil);
  }
  // Herbs & scattered dry autumn leaves across the top soil of the HERBS planter (v3_605s_mailbox.jpg!)
  const autumnLeafMat = new THREE.MeshStandardMaterial({ color: 0x8f6c42, roughness: 0.9 });
  for (let h = 0; h < 4; h++) {
    const herb = createShrub({ radius: 0.17, height: 0.18, leafMats: shrubLeafMats, seed: 120 + h });
    herb.position.set(0, 0.98, -0.48 + h * 0.32);
    herbsBox.add(herb);
  }
  for (let lf = 0; lf < 10; lf++) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.09), autumnLeafMat);
    leaf.position.set((lf % 3 - 1) * 0.11, 1.02, -0.58 + lf * 0.13);
    leaf.rotation.y = lf * 0.85;
    herbsBox.add(leaf);
  }
  herbsBox.position.set(-trW / 2 - 0.36, 0, 1.15);
  trailer.add(herbsBox);

  // Position trailer tucked into the far-left (NE) corner pocket facing 45° SW toward both garage & cat mailbox!
  trailer.position.set(7.2, 0, 30.8);
  trailer.rotation.y = -0.76;
  exportRoot.add(trailer);
  addContactShadow(7.2, 0.025, 30.8, 4.8, 5.2);
  addCollider(4.9, 9.6, 28.3, 33.3, 3.2);
  minimapFeatures.push({ type: 'garage', x: 7.2, z: 30.8, w: 4.4, d: 4.4 });

  // Lush ivy triangle & small leaning bay/oak sapling tucked directly beside the caravan nose & driveway exit (v3_140s.jpg, v3_165s.jpg, v3_605s.jpg, v3_612s.jpg!)
  const noseIvyMound = addShadow(new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 12, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b5834, roughness: 0.94 })
  ), false, true);
  noseIvyMound.scale.set(1.25, 0.24, 1.25);
  noseIvyMound.position.set(5.15, 0.06, 33.45);
  exportRoot.add(noseIvyMound);
  const noseTreeTrunk = addShadow(new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.115, 3.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x524c44, roughness: 0.95 })
  ));
  noseTreeTrunk.position.set(5.22, 1.68, 33.35);
  noseTreeTrunk.rotation.set(0.14, 0, -0.22);
  exportRoot.add(noseTreeTrunk);
  for (const [cx, cy, cz, cr] of [[4.85, 3.35, 33.65, 1.15], [5.65, 3.65, 33.15, 1.05], [5.15, 4.15, 33.45, 0.95]]) {
    const canopy = addShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), shrubLeafMats[1]));
    canopy.scale.set(1.2, 0.78, 1.15);
    canopy.position.set(cx, cy, cz);
    exportRoot.add(canopy);
  }

  // =========================================================================
  // 4. MAIN 2-STORY HOUSE + CANTILEVERED FRONT ENTRY OVERHANG & FRONT DOOR!
  // =========================================================================
  const houseGroup = new THREE.Group();
  houseGroup.name = 'MainTwoStoryHouse';
  exportRoot.add(houseGroup);

  // Main 2-story footprint verified by new 1080p front-entry video (f_001..f_032) & USGS 3DEP LiDAR:
  //   Width X = -5.60 .. +6.40 (12.0m, center +0.40)
  //   1st floor (y = 0 .. 3.30): rear/main body z = -3.90 .. +3.90, plus left enclosed wing behind sunroom (x = -5.60 .. +3.60, z = +3.90 .. +5.02);
  //     Front entry alcove (x = +3.60 .. +6.40, z = +3.90 .. +5.02) is RECESSED beneath the flush 2nd story!
  //   2nd floor (y = 3.30 .. 6.14): ONE continuous flush front wall at z = +5.02 spanning the full 12.0m width under ONE unbroken gable roof!
  const mainW = 12.0;
  const mainCx = 0.4;
  const mainD = 7.8;          // 1st-floor entry alcove depth (-3.90 .. +3.90)
  const ovD = 1.12;           // front entry recess depth (+3.90 .. +5.02)
  const upperFrontZ = mainD / 2 + ovD; // +5.02
  const fullMainD = mainD + ovD;       // 8.92m full 2nd-story roof & wall span (-3.90 .. +5.02)
  const mainRoofCz = (-mainD / 2 + upperFrontZ) / 2; // +0.56
  const cantileverY = 3.3;
  const mainH = 6.14;
  const mainRise = 1.46;      // 18.1° (3.9:12) USGS 3DEP LiDAR-surveyed pitch!
  const mainMinX = mainCx - mainW / 2; // -5.6
  const mainMaxX = mainCx + mainW / 2; // +6.4

  const mainFound = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(mainW + 0.12, 0.26, mainD + 0.12),
    new THREE.MeshStandardMaterial({ color: 0x7b7d7c, roughness: 0.95 })
  ));
  mainFound.position.set(mainCx, 0.13, 0);
  houseGroup.add(mainFound);

  // 1st-floor main recessed volume (y = 0 .. 3.30, z = -3.90 .. +3.90)
  const mainLowerBody = createWorldTiledBox(mainW, cantileverY, mainD, sidingMat, 2.35, 2.35);
  mainLowerBody.position.set(mainCx, cantileverY / 2, 0);
  houseGroup.add(mainLowerBody);
  // 1st-floor enclosed extension behind left edge & above sunroom roof (inset 2cm from x=3.60 & starting at y=2.84 over sunBox so zero coplanar z-fighting with sunBox or the 3 sunroom windows!)
  const mainLowerLeft = createWorldTiledBox(0.82, cantileverY, ovD, sidingMat, 2.35, 2.35);
  mainLowerLeft.position.set(mainMinX + 0.41, cantileverY / 2, mainD / 2 + ovD / 2);
  houseGroup.add(mainLowerLeft);
  const aboveSunW = 3.58 - (-4.8);
  const aboveSunH = cantileverY - 2.84;
  const mainLowerAboveSun = createWorldTiledBox(aboveSunW, aboveSunH, ovD, sidingMat, 2.35, 2.35);
  mainLowerAboveSun.position.set(-4.8 + aboveSunW / 2, 2.84 + aboveSunH / 2, mainD / 2 + ovD / 2);
  houseGroup.add(mainLowerAboveSun);

  // 2nd-floor ONE continuous flush box spanning full width (-5.60 .. +6.40) and full depth (-3.90 .. +5.02) (f_001.jpg, f_004.jpg!)
  const upperH = mainH - cantileverY;
  const mainUpperBody = createWorldTiledBox(mainW, upperH, fullMainD, sidingMat, 2.35, 2.35);
  mainUpperBody.position.set(mainCx, cantileverY + upperH / 2, mainRoofCz);
  houseGroup.add(mainUpperBody);

  addCollider(mainMinX, mainMaxX, -mainD / 2, mainD / 2, 10);
  minimapFeatures.push({ type: 'house', x: mainCx, z: mainRoofCz, w: mainW, d: fullMainD });

  // Clean corner trim boards on rear & left corners (front-right cantilever corner has a crisp seamless vertical siding mitre per f_004.jpg & f_007.jpg!)
  for (const [cx, cz, h0, h1] of [
    [mainMinX, -mainD / 2, 0, mainH],
    [mainMaxX, -mainD / 2, 0, mainH],
    [mainMinX, upperFrontZ, cantileverY, mainH],
  ]) {
    const corner = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.13, h1 - h0, 0.13), trimMat));
    corner.position.set(cx, (h0 + h1) / 2, cz);
    houseGroup.add(corner);
  }

  // Full-depth Left (-X) & Right (+X) gable triangles spanning z = -3.90 .. +5.02 cleanly under ONE continuous roof!
  for (const side of [-1, 1]) {
    const gx = side < 0 ? mainMinX + 0.11 : mainMaxX - 0.11;
    const gable = createGablePrism(fullMainD, mainRise, 0.24, sidingMat, 2.35, 2.35);
    gable.rotation.y = Math.PI / 2;
    gable.position.set(gx, mainH, mainRoofCz);
    houseGroup.add(gable);

    // Rectangular attic louver vent (on -X tall narrow louver centered under ridge per hr_515s.jpg; on +X high above stairwell window per f_027.jpg!)
    const ventZ = side < 0 ? mainRoofCz : 0.66;
    const ventY = side < 0 ? mainH + mainRise * 0.54 : 6.72;
    const ventW = side < 0 ? 0.34 : 0.34;
    const ventH = side < 0 ? 0.74 : 0.42;
    const vent = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, ventH, ventW), trimMat));
    vent.position.set(side < 0 ? mainMinX - 0.02 : mainMaxX + 0.02, ventY, ventZ);
    houseGroup.add(vent);
    for (let l = 0; l < 6; l++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.02, ventW - 0.08), darkMetalMat);
      slat.position.set(side < 0 ? mainMinX - 0.025 : mainMaxX + 0.025, ventY - ventH * 0.34 + l * (ventH * 0.135), ventZ);
      houseGroup.add(slat);
    }
  }

  // ONE single continuous gable roof over the entire 2-story house & cantilevered front entry (f_001.jpg, f_004.jpg, f_032.jpg!)
  const mainRoof = createGableRoof({
    span: fullMainD,
    length: mainW,
    rise: mainRise,
    eaveOverhang: 0.58,
    gableOverhang: 0.42,
    thickness: 0.18,
    roofMat,
    trimMat,
    soffitMat,
    gutterMat,
    addGutters: true,
    exposedRafters: true,
    rafterSpacing: 0.62,
  });
  mainRoof.rotation.y = Math.PI / 2;
  mainRoof.position.set(mainCx, mainH, mainRoofCz);
  houseGroup.add(mainRoof);

  // Subtle louvered grey eave soffit vents tilted flush against the sloped underside between exposed rafters (f_001.jpg, f_004.jpg!)
  const mainRoofSlope = Math.atan2(mainRise, fullMainD / 2);
  const soffitVentMat = new THREE.MeshStandardMaterial({ color: 0x676f78, roughness: 0.82 });
  for (const vx of [1.2, 2.75, 4.35, 5.75]) {
    const sv = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.14), soffitVentMat);
    sv.position.set(vx, mainH - 0.015, upperFrontZ + 0.16);
    sv.rotation.x = mainRoofSlope;
    houseGroup.add(sv);
  }

  // Continuous upper-front white downspout dropping straight down the flush 2nd-story siding onto the sunroom roof (f_001.jpg, f_004.jpg!)
  const upperDsX = 3.62;
  const upperDsElbowTop = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.56), gutterMat));
  upperDsElbowTop.position.set(upperDsX, mainH - 0.18, upperFrontZ + 0.28);
  upperDsElbowTop.rotation.x = -0.42;
  houseGroup.add(upperDsElbowTop);
  const upperDsPipe = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 0.075), gutterMat));
  upperDsPipe.position.set(upperDsX, mainH - 1.72, upperFrontZ + 0.055);
  houseGroup.add(upperDsPipe);
  const upperDsSpout = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.34), gutterMat);
  upperDsSpout.position.set(upperDsX, 3.06, upperFrontZ + 0.18);
  upperDsSpout.rotation.x = 0.24;
  houseGroup.add(upperDsSpout);

  // --- RECESSED FRONT-ENTRY CANTILEVER UNDERSIDE SOFFIT, EXPOSED JOISTS, LANTERN & WIND CHIME (f_004.jpg, f_007.jpg, f_008.jpg!) ---
  const ovW = mainMaxX - 3.6; // 2.80m (x = +3.60 .. +6.40)
  const ovCx = 3.6 + ovW / 2; // +5.00
  const ovSoffit = addShadow(new THREE.Mesh(new THREE.BoxGeometry(ovW, 0.06, ovD), soffitMat), false, true);
  ovSoffit.position.set(ovCx, cantileverY - 0.01, mainD / 2 + ovD / 2);
  houseGroup.add(ovSoffit);
  for (let j = 0; j <= 5; j++) {
    const jx = 3.68 + ((ovW - 0.16) * j) / 5;
    const joist = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, ovD - 0.04), trimMat);
    joist.position.set(jx, cantileverY - 0.055, mainD / 2 + ovD / 2);
    houseGroup.add(joist);
  }
  // Crisp thin dark metal drip-edge trim wrapping front & right bottom lip of cantilevered 2nd floor (f_004.jpg, f_007.jpg!)
  const dripMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.65 });
  const dripFront = new THREE.Mesh(new THREE.BoxGeometry(ovW + 0.02, 0.016, 0.02), dripMat);
  dripFront.position.set(ovCx, cantileverY - 0.01, upperFrontZ + 0.004);
  houseGroup.add(dripFront);
  const dripRight = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.016, ovD + 0.02), dripMat);
  dripRight.position.set(mainMaxX + 0.004, cantileverY - 0.01, mainD / 2 + ovD / 2);
  houseGroup.add(dripRight);

  // Flush Black Entry Ceiling Lantern mounted under the cantilevered overhang (f_007.jpg, f_008.jpg!)
  const entryFixture = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), darkMetalMat);
  entryFixture.position.set(4.82, 3.2, mainD / 2 + 0.62);
  houseGroup.add(entryFixture);
  const entryBulb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.16), stringBulbMat);
  entryBulb.position.set(4.82, 3.13, mainD / 2 + 0.62);
  houseGroup.add(entryBulb);
  const entryLight = new THREE.PointLight(0xffcf88, 0.25, 12, 1.5);
  entryLight.position.set(4.82, 2.95, mainD / 2 + 0.8);
  houseGroup.add(entryLight);
  eveningPointLights.push({ light: entryLight, maxIntensity: 3.4 });

  // Delicate Hanging Tubular Wind Chime dangling from front-right corner of cantilever ceiling (f_007.jpg, f_008.jpg, f_031.jpg!)
  const entryChimeGroup = new THREE.Group();
  const entryChimeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 8), silverMetalMat);
  entryChimeTop.position.y = -0.18;
  entryChimeGroup.add(entryChimeTop);
  const entryChimeWire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 5), darkMetalMat);
  entryChimeWire.position.y = -0.09;
  entryChimeGroup.add(entryChimeWire);
  for (let t = 0; t < 5; t++) {
    const a = (t / 5) * Math.PI * 2;
    const len = 0.28 + (t % 3) * 0.06;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, len, 6), silverMetalMat);
    tube.position.set(Math.cos(a) * 0.032, -0.22 - len / 2, Math.sin(a) * 0.032);
    entryChimeGroup.add(tube);
  }
  entryChimeGroup.position.set(6.14, cantileverY - 0.04, upperFrontZ - 0.22);
  houseGroup.add(entryChimeGroup);

  // --- 2-STORY STEPPED-OUT REAR RIGHT (+X NORTH) BAY WITH ITS OWN PARALLEL GABLE ROOF (f_001, f_007, f_008, f_012, f_027, f_028 & 43.2 pts/m² LiDAR!) ---
  // LiDAR proves the North bay's front (+Z) eave lands right under the main gable ridge (z ≈ +0.50), with eave height ~0.25m below mainH and ridge ~0.95m below mainRidge!
  const bayOut = 1.48;                 // steps out +1.48m from mainMaxX (6.40 -> 7.88)
  const bayMaxX = mainMaxX + bayOut;   // 7.88
  const bayMinZ = -mainD / 2;          // -3.90 (flush with backyard wall)
  const bayMaxZ = 0.05;                // inside corner right behind Mitsubishi HVAC; +0.44m front eave lands at z=+0.49 right under main ridge (+0.56)!
  const bayD = bayMaxZ - bayMinZ;      // 3.95m
  const bayCz = (bayMinZ + bayMaxZ) / 2; // -1.925
  const bayH = 5.86;                   // matches LiDAR bay eave (~0.28m below mainH, passing cleanly ABOVE the tall stairwell window per f_027 & f_028!)
  const bayRise = 0.78;                // matching ~18° parallel gable pitch (bayRidge = 6.64m, 0.96m below mainRidge 7.60m per USGS LiDAR!)

  const bayFound = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(bayOut + 0.06, 0.26, bayD + 0.08),
    new THREE.MeshStandardMaterial({ color: 0x7b7d7c, roughness: 0.95 })
  ));
  bayFound.position.set(mainMaxX + bayOut / 2, 0.13, bayCz);
  houseGroup.add(bayFound);

  const bayBody = createWorldTiledBox(bayOut, bayH, bayD, sidingMat, 2.35, 2.35);
  bayBody.position.set(mainMaxX + bayOut / 2, bayH / 2, bayCz);
  houseGroup.add(bayBody);
  addCollider(mainMaxX - 0.02, bayMaxX + 0.04, bayMinZ - 0.02, bayMaxZ + 0.02, 10);
  minimapFeatures.push({ type: 'house', x: mainMaxX + bayOut / 2, z: bayCz, w: bayOut, d: bayD });

  // Outer (+X) gable triangle & small rectangular attic louver vent on the stepped-out bay (f_027.jpg!)
  const bayGable = createGablePrism(bayD, bayRise, 0.24, sidingMat, 2.35, 2.35);
  bayGable.rotation.y = Math.PI / 2;
  bayGable.position.set(bayMaxX - 0.11, bayH, bayCz);
  houseGroup.add(bayGable);

  const bayVent = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.36), trimMat));
  bayVent.position.set(bayMaxX + 0.02, bayH + bayRise * 0.45, bayCz);
  houseGroup.add(bayVent);
  for (let l = 0; l < 4; l++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.28), darkMetalMat);
    slat.position.set(bayMaxX + 0.025, bayH + bayRise * 0.45 - 0.08 + l * 0.052, bayCz);
    houseGroup.add(slat);
  }

  // Crisp white corner trim boards on outer corners & white vertical corner downspout on front-outer (+X, +Z) corner (f_012.jpg, f_027.jpg!)
  for (const [bx, bz] of [[bayMaxX, bayMinZ], [bayMaxX, bayMaxZ]]) {
    const bc = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, bayH, 0.11), trimMat));
    bc.position.set(bx, bayH / 2, bz);
    houseGroup.add(bc);
  }
  const bayDsPipe = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.085, bayH - 0.14, 0.085), gutterMat));
  bayDsPipe.position.set(bayMaxX + 0.05, (bayH - 0.14) / 2, bayMaxZ + 0.05);
  houseGroup.add(bayDsPipe);
  const bayDsElbow = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.48), gutterMat));
  bayDsElbow.position.set(bayMaxX + 0.05, bayH - 0.14, bayMaxZ + 0.24);
  bayDsElbow.rotation.x = -0.35;
  houseGroup.add(bayDsElbow);

  // Parallel lower gable roof covering the stepped-out North bay with exposed rafters & white gutters (f_012.jpg, f_027.jpg!)
  const bayRoof = createGableRoof({
    span: bayD,
    length: bayOut + 0.45,
    rise: bayRise,
    eaveOverhang: 0.44,
    gableOverhang: 0.34,
    thickness: 0.16,
    roofMat,
    trimMat,
    soffitMat,
    gutterMat,
    addGutters: true,
    exposedRafters: true,
    rafterSpacing: 0.56,
  });
  bayRoof.rotation.y = Math.PI / 2;
  bayRoof.position.set(mainMaxX + bayOut / 2 - 0.2, bayH, bayCz);
  houseGroup.add(bayRoof);

  // --- HELPER TO PLACE WINDOWS ---
  function placeWindow(parent, cfg, x, y, z, rotY) {
    const win = createWindow({
      trimMat,
      frameMat: trimMat,
      glassMat,
      screenGlassMat,
      glowMat: windowGlowMat,
      doubleHung: false,
      cols: cfg.cols ?? 2,
      rows: cfg.rows ?? 1,
      width: cfg.w,
      height: cfg.h,
    });
    win.position.set(x, y, z);
    win.rotation.y = rotY;
    parent.add(win);
  }

  // --- FRONT ENTRY DOOR & ENTRY WINDOWS ON +Z WALL OF 2-STORY HOUSE (f_001, f_004, f_007, f_008!) ---
  const frontDeckY = 0.68;

  // 2nd-story wide horizontal slider window on the flush upper front wall directly above Front Door (f_001.jpg, f_004.jpg!)
  placeWindow(houseGroup, { w: 1.98, h: 1.12, cols: 2, rows: 1 }, ovCx - 0.08, 5.1, upperFrontZ + 0.01, 0);

  // TWO 2nd-story front slider windows above garage/sunroom roof on the EXACT SAME flush +Z plane (f_09_083s.jpg, hr_585s.jpg!)
  placeWindow(houseGroup, { w: 1.72, h: 1.12, cols: 2, rows: 1 }, -3.85, 5.06, upperFrontZ + 0.01, 0);
  placeWindow(houseGroup, { w: 1.65, h: 1.08, cols: 2, rows: 1 }, -0.35, 5.06, upperFrontZ + 0.01, 0);

  // Left-front upper white downspout elbowing off the continuous front gutter straight down onto the South garage roof slope (f_09_083s.jpg!)
  const leftUpperDsX = -5.42;
  const leftUdsElbow = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.56), gutterMat));
  leftUdsElbow.position.set(leftUpperDsX, mainH - 0.18, upperFrontZ + 0.28);
  leftUdsElbow.rotation.x = -0.42;
  houseGroup.add(leftUdsElbow);
  const leftUdsPipe = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.95, 0.075), gutterMat));
  leftUdsPipe.position.set(leftUpperDsX, mainH - 1.75, upperFrontZ + 0.055);
  houseGroup.add(leftUdsPipe);

  // Dark Charcoal-Navy 6-Panel Front Door with Lush Evergreen Wreath (cleanly clear of left eave!)
  const frontDoor = createEntryDoor({
    width: 1.0,
    height: 2.12,
    doorMat: frontDoorMat,
    trimMat,
    hardwareMat: darkMetalMat,
    withWreath: true,
  });
  frontDoor.position.set(4.82, frontDeckY, mainD / 2 + 0.01);
  houseGroup.add(frontDoor);

  // Black wrought-iron scrolled "WELCOME" topper cutout centered cleanly above Front Door frame (f_007.jpg, f_008.jpg!)
  const welTopCanvas = document.createElement('canvas');
  welTopCanvas.width = 320;
  welTopCanvas.height = 96;
  const wtctx = welTopCanvas.getContext('2d');
  wtctx.clearRect(0, 0, 320, 96);
  // Decorative arched black wrought-iron scroll flourishes framing the lettering
  wtctx.strokeStyle = '#1b1f24';
  wtctx.lineWidth = 4.5;
  wtctx.lineCap = 'round';
  wtctx.beginPath();
  wtctx.moveTo(28, 76);
  wtctx.quadraticCurveTo(160, 62, 292, 76);
  wtctx.stroke();
  wtctx.beginPath();
  wtctx.moveTo(58, 28);
  wtctx.quadraticCurveTo(160, 12, 262, 28);
  wtctx.stroke();
  // 3 cute wrought-iron silhouette birds perched along the top branch above WELCOME (v2_14s.jpg!)
  wtctx.fillStyle = '#1b1f24';
  for (const [bx, by, dir] of [[104, 18, 1], [160, 14, -1], [216, 18, -1]]) {
    wtctx.beginPath(); wtctx.ellipse(bx, by, 10, 6, 0, 0, Math.PI * 2); wtctx.fill();
    wtctx.beginPath(); wtctx.arc(bx + dir * 9, by - 5, 4.5, 0, Math.PI * 2); wtctx.fill();
    wtctx.beginPath(); wtctx.moveTo(bx - dir * 8, by); wtctx.lineTo(bx - dir * 16, by - 4); wtctx.lineTo(bx - dir * 12, by + 3); wtctx.fill();
  }
  for (const [sx, dir] of [[34, 1], [286, -1]]) {
    wtctx.beginPath();
    wtctx.arc(sx + dir * 10, 56, 12, 0, Math.PI * 1.5);
    wtctx.stroke();
  }
  wtctx.fillStyle = '#1b1f24';
  wtctx.font = '700 38px Georgia, serif';
  wtctx.textAlign = 'center';
  wtctx.textBaseline = 'middle';
  wtctx.fillText('WELCOME', 160, 52);
  const welTopTex = new THREE.CanvasTexture(welTopCanvas);
  welTopTex.colorSpace = THREE.SRGBColorSpace;
  const welTopMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.28),
    new THREE.MeshStandardMaterial({ map: welTopTex, transparent: true, alphaTest: 0.25, roughness: 0.45, metalness: 0.35 })
  );
  welTopMesh.position.set(4.82, frontDeckY + 2.36, mainD / 2 + 0.11);
  houseGroup.add(welTopMesh);

  // Tall Vertical Rustic Wooden "WELCOME" Porch Sign standing cleanly clear of door trim (fe_20_260s.jpg!)
  const welSign = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 1.28, 0.045),
    new THREE.MeshStandardMaterial({ map: createWelcomeSignTexture(), roughness: 0.88 })
  ));
  welSign.position.set(5.58, frontDeckY + 0.64, mainD / 2 + 0.22);
  welSign.rotation.x = -0.07;
  houseGroup.add(welSign);

  // Woven Entry Doormat in front of Front Door
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.02, 0.58),
    new THREE.MeshStandardMaterial({ color: 0x8d7658, roughness: 0.96 })
  );
  doormat.position.set(4.82, frontDeckY + 0.015, mainD / 2 + 0.45);
  houseGroup.add(doormat);

  // Tall vertical picture window to the RIGHT of Front Door (f_007.jpg, f_008.jpg!)
  placeWindow(houseGroup, { w: 0.86, h: 2.08, cols: 1, rows: 1 }, 6.02, frontDeckY + 1.08, mainD / 2 + 0.01, 0);

  // Narrow tall sidelight window to the LEFT of Front Door (f_007.jpg, f_008.jpg!)
  placeWindow(houseGroup, { w: 0.42, h: 2.04, cols: 1, rows: 1 }, 4.02, frontDeckY + 1.06, mainD / 2 + 0.01, 0);

  // --- LEFT (-X SOUTH) GABLE WALL WINDOWS, FLOODLIGHT & CORNER CAMERA (verified in full-res hr_515s.jpg & 510s!) ---
  // 2nd floor: rear-left medium slider, center small narrow slider under attic louver vent, front-right wide slider above sunroom roof
  placeWindow(houseGroup, { w: 1.08, h: 1.08, cols: 2, rows: 1 }, mainMinX - 0.01, 4.92, -2.25, -Math.PI / 2);
  placeWindow(houseGroup, { w: 0.78, h: 0.90, cols: 2, rows: 1 }, mainMinX - 0.01, 4.92, 0.05, -Math.PI / 2);
  placeWindow(houseGroup, { w: 1.48, h: 1.05, cols: 2, rows: 1 }, mainMinX - 0.01, 4.78, 2.65, -Math.PI / 2);
  // 1st floor: far rear-left wide kitchen/dining slider, center medium slider, front-right slider with sunlit room interiors (v3_515s.jpg!)
  placeWindow(houseGroup, { w: 1.85, h: 1.18, cols: 2, rows: 1 }, mainMinX - 0.01, 1.55, -2.80, -Math.PI / 2);
  placeWindow(houseGroup, { w: 1.48, h: 1.08, cols: 2, rows: 1 }, mainMinX - 0.01, 1.72, 0.35, -Math.PI / 2);
  placeWindow(houseGroup, { w: 1.15, h: 0.95, cols: 2, rows: 1 }, mainMinX - 0.01, 1.72, 2.65, -Math.PI / 2);
  const leftRoomMat = new THREE.MeshStandardMaterial({ color: 0xc8bfa8, emissive: 0xffe8ba, emissiveIntensity: 0.24, roughness: 0.26 });
  for (const [lz, lw, lh, ly] of [[-2.8, 1.66, 1.02, 1.55], [0.35, 1.3, 0.92, 1.72]]) {
    const lPane = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), leftRoomMat);
    lPane.rotation.y = -Math.PI / 2;
    lPane.position.set(mainMinX - 0.055, ly, lz);
    houseGroup.add(lPane);
  }
  // Upper rear-left twin-head white security floodlight & lower corner dual-lens white security camera with draped cable loop (v3_515s.jpg!)
  const leftFloodBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8), trimMat);
  leftFloodBase.rotation.z = Math.PI / 2;
  leftFloodBase.position.set(mainMinX - 0.025, 5.42, -3.35);
  houseGroup.add(leftFloodBase);
  for (const fz of [-0.11, 0.11]) {
    const lfHead = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.11, 8), trimMat);
    lfHead.rotation.z = Math.PI / 2 + 0.45;
    lfHead.position.set(mainMinX - 0.08, 5.38, -3.35 + fz);
    houseGroup.add(lfHead);
  }
  const leftCornerCam = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.12, 8), trimMat);
  leftCornerCam.rotation.z = Math.PI / 2 + 0.25;
  leftCornerCam.position.set(mainMinX - 0.08, 2.38, -3.78);
  houseGroup.add(leftCornerCam);
  const leftCamCord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(mainMinX - 0.06, 2.36, -3.78),
    new THREE.Vector3(mainMinX - 0.05, 2.02, -3.86),
    new THREE.Vector3(mainMinX - 0.03, 1.88, -3.72)
  ), 10, 0.006, 5, false), trimMat);
  houseGroup.add(leftCamCord);

  // --- RIGHT (+X) STEPPED WALL: WINDOWS, CORAL-PINK LAWN CHAIR & MITSUBISHI HVAC (f_007, f_008, f_027..f_032!) ---

  // 1) Front recessed wall (x = mainMaxX = +6.40, z = +5.02 back to +0.05):
  //    2nd-floor wide 2-pane horizontal slider spanning right over the cantilevered entry corner (f_004, f_007, f_031, f_032!)
  placeWindow(houseGroup, { w: 1.88, h: 1.12, cols: 2, rows: 1 }, mainMaxX + 0.01, 4.98, 3.74, Math.PI / 2);
  //    2nd-floor TALL vertical stairwell picture window tucked cleanly into the inside corner right below bayRoof front eave (f_007, f_008, f_027, f_028!)
  placeWindow(houseGroup, { w: 0.84, h: 1.88, cols: 1, rows: 1 }, mainMaxX + 0.01, 4.44, 0.66, Math.PI / 2);
  const stairGlowC = document.createElement('canvas');
  stairGlowC.width = 128; stairGlowC.height = 288;
  const sgc = stairGlowC.getContext('2d');
  const sgg = sgc.createLinearGradient(0, 0, 0, 288);
  sgg.addColorStop(0, '#cfc8b4'); sgg.addColorStop(0.55, '#b8b29e'); sgg.addColorStop(1, '#8c8a7c');
  sgc.fillStyle = sgg; sgc.fillRect(0, 0, 128, 288);
  // Two warm glowing ceiling pot lights visible up inside the stairwell ceiling (f_028.jpg!)
  sgc.fillStyle = '#fff9df';
  sgc.beginPath(); sgc.arc(54, 52, 10, 0, Math.PI * 2); sgc.fill();
  sgc.beginPath(); sgc.arc(44, 118, 8, 0, Math.PI * 2); sgc.fill();
  const stairGlowTex = new THREE.CanvasTexture(stairGlowC);
  stairGlowTex.colorSpace = THREE.SRGBColorSpace;
  const stairGlowPane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 1.74),
    new THREE.MeshStandardMaterial({ map: stairGlowTex, emissiveMap: stairGlowTex, emissive: new THREE.Color(0xfff0c8), emissiveIntensity: 0.45, roughness: 0.2 })
  );
  stairGlowPane.rotation.y = Math.PI / 2;
  stairGlowPane.position.set(mainMaxX + 0.055, 4.44, 0.66);
  houseGroup.add(stairGlowPane);
  //    1st-floor tall vertical picture window right beside the Front Entry Deck corner with visible sunlit beige cat tree inside (v2_58s_hvac.jpg!)
  placeWindow(houseGroup, { w: 0.96, h: 1.72, cols: 1, rows: 1 }, mainMaxX + 0.01, 1.78, 3.06, Math.PI / 2);
  const sideCatC = document.createElement('canvas');
  sideCatC.width = 144; sideCatC.height = 256;
  const scc = sideCatC.getContext('2d');
  scc.fillStyle = '#c4baa4'; scc.fillRect(0, 0, 144, 256);
  scc.fillStyle = '#8b8070'; scc.fillRect(62, 54, 16, 188); scc.fillRect(28, 86, 86, 14); scc.fillRect(34, 152, 74, 14);
  scc.fillStyle = '#425b36'; scc.beginPath(); scc.arc(28, 206, 22, 0, Math.PI * 2); scc.fill();
  const sideCatTex = new THREE.CanvasTexture(sideCatC);
  sideCatTex.colorSpace = THREE.SRGBColorSpace;
  const sideCatPane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 1.58),
    new THREE.MeshStandardMaterial({ map: sideCatTex, emissiveMap: sideCatTex, emissive: new THREE.Color(0xfff0cc), emissiveIntensity: 0.34, roughness: 0.22 })
  );
  sideCatPane.rotation.y = Math.PI / 2;
  sideCatPane.position.set(mainMaxX + 0.055, 1.78, 3.06);
  houseGroup.add(sideCatPane);
  //    Small high horizontal window directly above the Mitsubishi HVAC unit, vertically stacked below the tall 2nd-floor stairwell window (f_028, f_029!)
  placeWindow(houseGroup, { w: 0.84, h: 0.48, cols: 1, rows: 1 }, mainMaxX + 0.01, 2.52, 0.66, Math.PI / 2);

  // 2) Stepped-out rear right bay (x = +6.40 .. +7.88, z = +0.05 back to -3.90):
  //    FRONT (+Z) face of stepped-out bay: tall vertical picture window with lit indoor Christmas Tree + lower 2-pane horizontal slider transom (v2_13s_entry.jpg, v2_58s_hvac.jpg!)
  placeWindow(houseGroup, { w: 0.96, h: 1.48, cols: 1, rows: 1 }, mainMaxX + bayOut * 0.54, 1.98, bayMaxZ + 0.01, 0);
  const xmasWinC = document.createElement('canvas');
  xmasWinC.width = 160; xmasWinC.height = 240;
  const xwc = xmasWinC.getContext('2d');
  const xbg = xwc.createLinearGradient(0, 0, 0, 240);
  xbg.addColorStop(0, '#cfc8b4'); xbg.addColorStop(1, '#7c7868');
  xwc.fillStyle = xbg; xwc.fillRect(0, 0, 160, 240);
  // Indoor decorated Christmas tree with warm twinkling bulbs & glowing golden star topper (v2_13s_entry.jpg!)
  xwc.fillStyle = '#253d24';
  xwc.beginPath(); xwc.moveTo(92, 34); xwc.lineTo(148, 234); xwc.lineTo(36, 234); xwc.closePath(); xwc.fill();
  xwc.fillStyle = '#fff2b0';
  xwc.beginPath(); xwc.arc(92, 30, 8, 0, Math.PI * 2); xwc.fill();
  const bulbCols = ['#ffe896', '#ff8278', '#8ad2ff', '#ffe29e'];
  for (let b = 0; b < 28; b++) {
    const t = (b + 1) / 29;
    const bx = 92 + Math.sin(b * 3.7) * (t * 44);
    const by = 48 + t * 178;
    xwc.fillStyle = bulbCols[b % bulbCols.length];
    xwc.beginPath(); xwc.arc(bx, by, 3.2, 0, Math.PI * 2); xwc.fill();
  }
  const xmasWinTex = new THREE.CanvasTexture(xmasWinC);
  xmasWinTex.colorSpace = THREE.SRGBColorSpace;
  const xmasWinPane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 1.36),
    new THREE.MeshStandardMaterial({ map: xmasWinTex, emissiveMap: xmasWinTex, emissive: new THREE.Color(0xfff0c8), emissiveIntensity: 0.48, roughness: 0.2 })
  );
  xmasWinPane.position.set(mainMaxX + bayOut * 0.54, 1.98, bayMaxZ + 0.055);
  houseGroup.add(xmasWinPane);
  placeWindow(houseGroup, { w: 0.96, h: 0.4, cols: 2, rows: 1 }, mainMaxX + bayOut * 0.54, 1.02, bayMaxZ + 0.01, 0);
  //    OUTER (+X) face of stepped-out bay: 3 tall 1st-floor picture windows + WIDE 3-pane 2nd-floor horizontal slider (f_027.jpg!)
  placeWindow(houseGroup, { w: 0.96, h: 1.82, cols: 1, rows: 1 }, bayMaxX + 0.01, 1.85, -0.78, Math.PI / 2);
  placeWindow(houseGroup, { w: 0.96, h: 1.82, cols: 1, rows: 1 }, bayMaxX + 0.01, 1.85, -1.92, Math.PI / 2);
  placeWindow(houseGroup, { w: 0.96, h: 1.82, cols: 1, rows: 1 }, bayMaxX + 0.01, 1.85, -3.06, Math.PI / 2);
  placeWindow(houseGroup, { w: 2.32, h: 1.1, cols: 3, rows: 1 }, bayMaxX + 0.01, 4.68, -1.92, Math.PI / 2);

  // Perimeter galvanized crawlspace foundation screen vents along concrete stem-wall base (Pass 3!)
  const ventMeshMat = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.85, metalness: 0.35 });
  for (const [vx, vz, ry] of [
    [bayMaxX + 0.035, -1.25, Math.PI / 2],
    [bayMaxX + 0.035, -2.75, Math.PI / 2],
    [mainMinX - 0.035, -1.65, -Math.PI / 2],
    [mainMinX - 0.035, 1.45, -Math.PI / 2],
    [-3.1, -mainD / 2 - 0.035, Math.PI],
    [3.8, -mainD / 2 - 0.035, Math.PI],
  ]) {
    const fv = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.03), ventMeshMat);
    fv.position.set(vx, 0.14, vz);
    fv.rotation.y = ry;
    houseGroup.add(fv);
  }

  // 3) Grounded Slatted Coral-Pink Plastic Lawn Armchair sitting on the white river pebbles beside the HVAC unit (v2_58s_hvac.jpg!)
  const redChairMat = new THREE.MeshStandardMaterial({ color: 0xc8615d, roughness: 0.62 });
  const adirChair = new THREE.Group();
  for (const lz of [-0.26, 0.26]) {
    const fLeg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.06), redChairMat));
    fLeg.position.set(0.24, 0.28, lz);
    adirChair.add(fLeg);
    const rLeg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), redChairMat));
    rLeg.position.set(-0.24, 0.21, lz);
    rLeg.rotation.z = 0.28;
    adirChair.add(rLeg);
    const arm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.11), redChairMat));
    arm.position.set(0.04, 0.56, lz * 1.08);
    adirChair.add(arm);
  }
  const acSeat = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.52), redChairMat));
  acSeat.position.set(0.02, 0.35, 0);
  acSeat.rotation.z = 0.16;
  adirChair.add(acSeat);
  for (let s = -2; s <= 2; s++) {
    const slatH = 0.72 - Math.abs(s) * 0.045;
    const slat = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.04, slatH, 0.085), redChairMat));
    slat.position.set(-0.26, 0.64 - Math.abs(s) * 0.015, s * 0.105);
    slat.rotation.z = 0.26;
    slat.rotation.x = -s * 0.06;
    adirChair.add(slat);
  }
  adirChair.position.set(mainMaxX + 0.42, 0.015, 1.92);
  adirChair.rotation.y = 0.14;
  houseGroup.add(adirChair);
  addContactShadow(mainMaxX + 0.42, 0.025, 1.92, 0.8, 0.8);

  // 4) Mitsubishi Stacked Dual-Fan Heat Pump Condenser + Isolator Feet, Black Refrigerant Line-Set Loop, GFCI Outlet & Grey Disconnect Box (v2_58s_hvac.jpg!)
  const hvacGroup = new THREE.Group();
  const hvacPad = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 1.12), stepStoneMat));
  hvacPad.position.y = 0.045;
  hvacGroup.add(hvacPad);
  for (const fz of [-0.32, 0.32]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.08), trimMat);
    foot.position.set(0, 0.115, fz);
    hvacGroup.add(foot);
  }
  const hvacSideMat = new THREE.MeshStandardMaterial({ color: 0xd7d5cc, roughness: 0.62, metalness: 0.16 });
  const hvacFrontMat = new THREE.MeshStandardMaterial({ map: createHvacFrontTexture(), roughness: 0.58, metalness: 0.18 });
  const hvacMats = [hvacFrontMat, hvacSideMat, hvacSideMat, hvacSideMat, hvacSideMat, hvacSideMat];
  const hvacBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.34, 0.96), hvacMats));
  hvacBody.position.set(0, 0.81, 0);
  hvacGroup.add(hvacBody);
  const hvacBracket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.05), silverMetalMat);
  hvacBracket.position.set(-0.08, 1.48, 0.36);
  hvacGroup.add(hvacBracket);
  // Cream duplex GFCI exterior wall outlet above top-left corner of Mitsubishi unit (v2_58s_hvac.jpg!)
  const hvacOutlet = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.085), hvacSideMat);
  hvacOutlet.position.set(-0.28, 1.56, 0.34);
  hvacGroup.add(hvacOutlet);
  // Thick black foam-insulated copper refrigerant line-set looping out bottom-right of condenser into alcove corner (v2_58s_hvac.jpg!)
  for (const lOff of [0, 0.05]) {
    const lineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 0.28 + lOff, -0.48),
      new THREE.Vector3(0.08, 0.42 + lOff, -0.62),
      new THREE.Vector3(-0.18, 0.34 + lOff, -0.66),
      new THREE.Vector3(-0.26, 0.22 + lOff, -0.58),
    ]);
    hvacGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lineCurve, 12, 0.022, 6, false), darkMetalMat));
  }
  // Grey NEMA wall electrical disconnect box mounted upper-right of the Mitsubishi unit (v2_58s_hvac.jpg!)
  const discBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.18), new THREE.MeshStandardMaterial({ color: 0x8f949a, roughness: 0.62, metalness: 0.25 })));
  discBox.position.set(-0.24, 1.6, -0.44);
  hvacGroup.add(discBox);
  const discWhip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6), darkMetalMat);
  discWhip.position.set(-0.24, 1.28, -0.44);
  hvacGroup.add(discWhip);
  const hvacConduit = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.09), trimMat);
  hvacConduit.position.set(-0.26, 2.1, -0.55);
  hvacGroup.add(hvacConduit);
  hvacGroup.position.set(mainMaxX + 0.32, 0.015, 0.66);
  houseGroup.add(hvacGroup);

  // --- REAR (-Z) FACADE WINDOWS, SLIDING DOOR, STAIRS, POWERWALLS ---
  placeWindow(houseGroup, { w: 1.9, h: 1.2, cols: 2, rows: 1 }, 1.55, 4.82, -mainD / 2 - 0.01, Math.PI);
  placeWindow(houseGroup, { w: 1.78, h: 1.15, cols: 2, rows: 1 }, -3.65, 1.65, -mainD / 2 - 0.01, Math.PI);

  const sliderDoor = createWindow({
    width: 2.08,
    height: 2.15,
    trimMat,
    frameMat: trimMat,
    glassMat,
    screenGlassMat,
    glowMat: windowGlowMat,
    cols: 2,
    rows: 1,
    doubleHung: false,
  });
  sliderDoor.position.set(0.25, 1.45, -mainD / 2 - 0.01);
  sliderDoor.rotation.y = Math.PI;
  houseGroup.add(sliderDoor);
  // Aluminum vertical pull handle & lower brushed-aluminum sill track on rear sliding glass patio door (f_16_146s.jpg!)
  const sliderAlumMat = new THREE.MeshStandardMaterial({ color: 0xbcc4cc, roughness: 0.34, metalness: 0.72 });
  const sliderHandle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.048), sliderAlumMat);
  sliderHandle.position.set(-0.62, 1.38, -mainD / 2 - 0.08);
  houseGroup.add(sliderHandle);
  const sliderTrack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 0.085), sliderAlumMat);
  sliderTrack.position.set(0.25, 0.38, -mainD / 2 - 0.04);
  houseGroup.add(sliderTrack);
  // Wall-mounted dark utility/pump junction box with twin grey conduits & white outlet receptacle beneath rear-left bedroom window (f_16_146s.jpg!)
  const rearUtilBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.14), darkMetalMat));
  rearUtilBox.position.set(-3.98, 0.74, -mainD / 2 - 0.08);
  houseGroup.add(rearUtilBox);
  const rearUtilOutlet = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.125, 0.045), trimMat);
  rearUtilOutlet.position.set(-3.72, 0.78, -mainD / 2 - 0.03);
  houseGroup.add(rearUtilOutlet);
  for (const cx of [-4.05, -3.92]) {
    const uPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.78, 6), sliderAlumMat);
    uPipe.position.set(cx, 0.38, -mainD / 2 - 0.06);
    houseGroup.add(uPipe);
  }

  // Clean modern rear cedar-tread steps with twin white angled side-handrails & post caps (f_16_146s.jpg, f_19_173s.jpg!)
  const stepZ0 = -mainD / 2;
  for (let s = 0; s < 3; s++) {
    const treadY = 0.2 + (2 - s) * 0.14;
    const treadZ = stepZ0 - 0.22 - s * 0.3;
    const tread = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.32), deckMat));
    tread.position.set(0.25, treadY, treadZ);
    houseGroup.add(tread);
    const riser = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.48, treadY - 0.13, 0.05), trimMat));
    riser.position.set(0.25, (treadY + 0.12) / 2, treadZ - 0.13);
    houseGroup.add(riser);
  }
  for (const hx of [-0.46, 0.96]) {
    const upperPost = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.068, 1.24, 0.068), trimMat));
    upperPost.position.set(hx, 0.76, stepZ0 - 0.12);
    houseGroup.add(upperPost);
    const lowerPost = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.84, 0.068), trimMat));
    lowerPost.position.set(hx, 0.56, stepZ0 - 0.96);
    houseGroup.add(lowerPost);
    for (const [py, pz] of [[1.40, stepZ0 - 0.12], [1.00, stepZ0 - 0.96]]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.025, 0.095), trimMat);
      cap.position.set(hx, py, pz);
      houseGroup.add(cap);
    }
    const pTop = new THREE.Vector3(hx, 1.38, stepZ0 - 0.12);
    const pBot = new THREE.Vector3(hx, 0.98, stepZ0 - 0.96);
    const railLen = pTop.distanceTo(pBot) + 0.08;
    const rail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, railLen), trimMat));
    rail.position.copy(pTop).add(pBot).multiplyScalar(0.5);
    rail.rotation.x = Math.atan2(pTop.y - pBot.y, pTop.z - pBot.z);
    houseGroup.add(rail);
  }

  for (const px of [-1.65, 2.85]) {
    const pw = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.15, 0.16), powerwallMats));
    pw.position.set(px, 1.22, -mainD / 2 - 0.1);
    houseGroup.add(pw);
  }
  // Sweeping curved silver EMT electrical conduits arcing from both Powerwalls cleanly over to the North-bay NEMA panels (f_19_173s.jpg, f_43_389s.jpg!)
  const emtZ = -mainD / 2 - 0.055;
  const emtCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.26, 1.48, emtZ),
      new THREE.Vector3(-1.02, 1.62, emtZ),
      new THREE.Vector3(-0.98, 2.55, emtZ),
      new THREE.Vector3(-0.62, 2.94, emtZ),
      new THREE.Vector3(2.2, 2.96, emtZ),
      new THREE.Vector3(5.6, 2.94, emtZ),
      new THREE.Vector3(6.1, 2.66, emtZ),
      new THREE.Vector3(6.1, 2.02, emtZ),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.24, 1.52, emtZ),
      new THREE.Vector3(3.55, 1.68, emtZ),
      new THREE.Vector3(4.2, 2.1, emtZ),
      new THREE.Vector3(5.75, 2.06, emtZ),
      new THREE.Vector3(6.15, 1.85, emtZ),
    ]),
  ];
  for (const curve of emtCurves) {
    houseGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.02, 8, false), silverMetalMat));
  }

  // Rustic wooden "Beer & Water" beverage cooler with printed Craft IPA 6-pack cartons underneath (sheet_3.jpg 389s!)
  const coolerGroup = new THREE.Group();
  const coolerWoodMat = new THREE.MeshStandardMaterial({ color: 0x4c3f36, roughness: 0.82 });
  const coolerBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.44, 0.46), coolerWoodMat));
  coolerBody.position.y = 0.62;
  coolerGroup.add(coolerBody);
  const coolerLid = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.5), darkMetalMat));
  coolerLid.position.y = 0.86;
  coolerGroup.add(coolerLid);
  for (const lx of [-0.37, 0.37]) {
    for (const lz of [-0.19, 0.19]) {
      const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), coolerWoodMat));
      leg.position.set(lx, 0.21, lz);
      coolerGroup.add(leg);
    }
  }
  const coolerShelf = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.4), coolerWoodMat));
  coolerShelf.position.y = 0.14;
  coolerGroup.add(coolerShelf);
  const bwCanvas = document.createElement('canvas');
  bwCanvas.width = 256;
  bwCanvas.height = 160;
  const bwCtx = bwCanvas.getContext('2d');
  bwCtx.fillStyle = '#e8e2d5';
  bwCtx.fillRect(0, 0, 256, 160);
  bwCtx.strokeStyle = '#3b332d';
  bwCtx.lineWidth = 8;
  bwCtx.strokeRect(6, 6, 244, 148);
  bwCtx.fillStyle = '#242220';
  bwCtx.font = 'bold 42px Georgia, serif';
  bwCtx.textAlign = 'center';
  bwCtx.fillText('Beer &', 128, 66);
  bwCtx.fillText('Water', 128, 118);
  const bwTex = new THREE.CanvasTexture(bwCanvas);
  bwTex.colorSpace = THREE.SRGBColorSpace;
  const bwSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.26),
    new THREE.MeshStandardMaterial({ map: bwTex, roughness: 0.78 })
  );
  bwSign.rotation.y = Math.PI;
  bwSign.position.set(0, 0.62, -0.238);
  coolerGroup.add(bwSign);
  const beerPacks = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.22, 0.18),
    new THREE.MeshStandardMaterial({ map: createCraftBeerPackTexture(), roughness: 0.72 })
  );
  beerPacks.position.set(0, 0.27, -0.04);
  coolerGroup.add(beerPacks);
  coolerGroup.position.set(-0.98, 0.14, -mainD / 2 - 0.34);
  houseGroup.add(coolerGroup);

  // Galvanized NEMA electrical & solar meter panels + round glass utility meter + roof weatherhead mast on North bay rear wall right above workbench (f_19_173s.jpg, f_45_407s.jpg!)
  const meterMat = new THREE.MeshStandardMaterial({ color: 0xbac0c8, roughness: 0.48, metalness: 0.32 });
  const meterDoorMat = new THREE.MeshStandardMaterial({ color: 0xa6aeb8, roughness: 0.52, metalness: 0.28 });
  for (const [mx, my, mw, mh] of [[6.05, 1.82, 0.46, 0.62], [6.68, 2.02, 0.42, 0.54], [6.68, 1.38, 0.38, 0.44], [7.28, 1.98, 0.36, 0.56]]) {
    const panel = addShadow(new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 0.16), meterMat));
    panel.position.set(mx, my, -mainD / 2 - 0.09);
    houseGroup.add(panel);
    const doorLip = new THREE.Mesh(new THREE.BoxGeometry(mw - 0.06, mh - 0.06, 0.025), meterDoorMat);
    doorLip.position.set(mx, my, -mainD / 2 - 0.172);
    houseGroup.add(doorLip);
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.02), darkMetalMat);
    latch.position.set(mx + mw * 0.35, my, -mainD / 2 - 0.19);
    houseGroup.add(latch);
  }
  const glassMeter = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 12), new THREE.MeshPhysicalMaterial({ color: 0xd8e2ec, roughness: 0.15, transparent: true, opacity: 0.65 }));
  glassMeter.rotation.x = Math.PI / 2;
  glassMeter.position.set(6.68, 2.02, -mainD / 2 - 0.22);
  houseGroup.add(glassMeter);
  // Tall vertical galvanized utility service mast pipe & curved weatherhead rising cleanly above rear eave (f_16_146s.jpg, f_19_173s.jpg!)
  const svcMast = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 4.45, 8), silverMetalMat));
  svcMast.position.set(6.68, 4.45, -mainD / 2 - 0.1);
  houseGroup.add(svcMast);
  const weatherhead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), silverMetalMat);
  weatherhead.scale.set(1, 0.8, 1.3);
  weatherhead.position.set(6.68, 6.72, -mainD / 2 - 0.12);
  houseGroup.add(weatherhead);

  for (const dx of [-4.9, -2.42, 5.25]) {
    const ds = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, mainH, 0.08), gutterMat));
    ds.position.set(dx, mainH / 2, -mainD / 2 - 0.06);
    houseGroup.add(ds);
    const elbow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.58), gutterMat);
    elbow.position.set(dx, mainH - 0.18, -mainD / 2 - 0.32);
    elbow.rotation.x = 0.42;
    houseGroup.add(elbow);
  }

  // =========================================================================
  // 5. WALKABLE RAISED FRONT ENTRY DECK, STEPS, RAILINGS & PUMPKINS (fe_20_260s.jpg, fe_11_242s.jpg!)
  // =========================================================================
  const frontDeckGroup = new THREE.Group();
  frontDeckGroup.name = 'RaisedFrontEntryDeck';
  exportRoot.add(frontDeckGroup);

  // Deck spans x = +3.60 .. +6.45 (2.85m wide, outer railing flush with front-right house corner!), z = +3.90 .. +7.35 (3.45m long), top surface y = 0.68m
  const fdMinX = 3.6;
  const fdMaxX = 6.45;
  const fdMinZ = 3.9;
  const fdMaxZ = 7.35;
  const fdW = fdMaxX - fdMinX;
  const fdD = fdMaxZ - fdMinZ;
  const fdCx = (fdMinX + fdMaxX) / 2;
  const fdCz = (fdMinZ + fdMaxZ) / 2;

  // Main horizontal deck plank platform
  const fdSlab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(fdW, 0.14, fdD), frontDeckMat), true, true);
  fdSlab.position.set(fdCx, frontDeckY - 0.07, fdCz);
  frontDeckGroup.add(fdSlab);
  minimapFeatures.push({ type: 'patio', x: fdCx, z: fdCz, w: fdW, d: fdD });

  // Rim joists & vertical timber support posts underneath deck (fe_11_242s.jpg!)
  const rimF = addShadow(new THREE.Mesh(new THREE.BoxGeometry(fdW - 0.04, 0.14, 0.08), darkDeckWoodMat));
  rimF.position.set(fdCx, frontDeckY - 0.21, fdMaxZ - 0.055);
  frontDeckGroup.add(rimF);
  const rimR = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, fdD - 0.04), darkDeckWoodMat));
  rimR.position.set(fdMaxX - 0.055, frontDeckY - 0.21, fdCz);
  frontDeckGroup.add(rimR);

  for (const px of [fdMinX + 0.2, fdMaxX - 0.12]) {
    for (const pz of [fdMinZ + 0.25, fdCz, fdMaxZ - 0.15]) {
      const post = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.13, frontDeckY - 0.1, 0.13), darkDeckWoodMat));
      post.position.set(px, (frontDeckY - 0.1) / 2, pz);
      frontDeckGroup.add(post);
    }
  }
  // Neatly stacked grey concrete paver bricks stored under the front deck beside the gravel path (f_030.jpg!)
  const brickMatA = new THREE.MeshStandardMaterial({ color: 0xa29d93, roughness: 0.94 });
  const brickMatB = new THREE.MeshStandardMaterial({ color: 0x8d887e, roughness: 0.94 });
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const paver = addShadow(new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.068, 0.16),
        (row + col) % 2 === 0 ? brickMatA : brickMatB
      ));
      paver.position.set(fdMaxX - 0.34, 0.045 + row * 0.072, fdMinZ + 0.34 + col * 0.175 + (row % 2) * 0.03);
      frontDeckGroup.add(paver);
    }
  }

  // Dark-Stained Vertical Baluster Railing along outer +X edge of Front Deck (fe_11_242s.jpg, fe_20_260s.jpg!)
  frontDeckGroup.add(createBalusterRailing({
    x1: fdMaxX - 0.08, z1: fdMinZ + 0.05,
    x2: fdMaxX - 0.08, z2: fdMaxZ - 0.05,
    baseY: frontDeckY, height: 0.94, woodMat: darkDeckWoodMat,
  }));
  // Thin collision rail along +X railing edge so player can walk on the deck OR along the gravel path outside without clipping through the balusters!
  addCollider(fdMaxX - 0.18, fdMaxX + 0.08, fdMinZ, fdMaxZ, 2.2);

  // 3 Wide Walkable Front Entry Wooden Steps leading smoothly from stamped walkway (z=8.3) up onto deck (z=7.35, y=0.68)!
  const stepW = 2.05;
  const stepCx = fdMaxX - stepW / 2 - 0.05; // x = 4.45 .. 6.50
  for (let s = 0; s < 3; s++) {
    const sy = 0.22 * (3 - s); // 0.66? Wait: step 0 (top) y=0.51, step 1 y=0.34, step 2 (bottom) y=0.17
    const stepTop = frontDeckY * ((3 - s) / 4); // 0.51, 0.34, 0.17
    const sz = fdMaxZ + 0.16 + s * 0.31;
    const tread = addShadow(new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.07, 0.32), frontDeckMat));
    tread.position.set(stepCx, stepTop - 0.035, sz);
    frontDeckGroup.add(tread);
    const riser = addShadow(new THREE.Mesh(new THREE.BoxGeometry(stepW - 0.06, stepTop - 0.06, 0.06), darkDeckWoodMat));
    riser.position.set(stepCx, (stepTop - 0.06) / 2, sz - 0.13);
    frontDeckGroup.add(riser);
  }

  // Cute White & Lavender-Purple Kids' Mini-Slide with sculpted rounded cloud-car side rails & 3 coral screw-caps perched on left edge of Front Deck steps (v3_20s_slide.jpg!)
  const miniSlide = new THREE.Group();
  const msChute = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 1.08), trimMat));
  msChute.position.set(0, 0.36, 0.42);
  msChute.rotation.x = 0.6;
  miniSlide.add(msChute);
  const msSideMat = new THREE.MeshStandardMaterial({ color: 0x6f6ba0, roughness: 0.58 });
  const msBoltMat = new THREE.MeshStandardMaterial({ color: 0xd86f60, roughness: 0.55 });
  for (const sx of [-0.24, 0.24]) {
    const chuteLip = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 1.06), trimMat));
    chuteLip.position.set(sx, 0.42, 0.42);
    chuteLip.rotation.x = 0.6;
    miniSlide.add(chuteLip);
    // Sculpted rounded lavender-purple cloud-car top handrails resting atop the deck edge
    const wing = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.055, 12, 1, false, 0, Math.PI), msSideMat));
    wing.rotation.z = Math.PI / 2;
    wing.rotation.x = Math.PI / 2;
    wing.position.set(sx, 0.72, -0.02);
    miniSlide.add(wing);
    for (let b = 0; b < 3; b++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.075, 8), msBoltMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(sx, 0.71, -0.1 + b * 0.08);
      miniSlide.add(bolt);
    }
  }
  miniSlide.position.set(4.18, 0, fdMaxZ + 0.04);
  frontDeckGroup.add(miniSlide);

  // Autumn Pumpkins, Gourds, Terracotta & Lavender-Blue Succulent Pots, White Fluted Bowl & Birch Tree along Deck Railing (v3_665s_cat.jpg!)
  const pumpkinColors = [0xd88836, 0xe4dcc8, 0xc76d2e, 0x9aa48a, 0xdba54d];
  function addPumpkin(x, y, z, r, colIdx) {
    const pMat = new THREE.MeshStandardMaterial({ color: pumpkinColors[colIdx % pumpkinColors.length], roughness: 0.68 });
    const body = addShadow(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), pMat));
    body.scale.set(1.14, 0.76, 1.14);
    body.position.set(x, y + r * 0.72, z);
    frontDeckGroup.add(body);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, r * 0.45, 6), woodPostMat);
    stem.position.set(x, y + r * 1.48, z);
    frontDeckGroup.add(stem);
  }

  // Pumpkins & colorful mini succulent pots lined atop the deck railing cap (y = frontDeckY + 0.965, matching v3_665s_cat.jpg!)
  addPumpkin(fdMaxX - 0.08, frontDeckY + 0.965, 4.25, 0.13, 0);
  // Tan saddle planter straddling railing near house end with delicate solar firefly wire-stalk bulbs (v2_14s.jpg!)
  const saddlePlanter = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.44), new THREE.MeshStandardMaterial({ color: 0xa2836a, roughness: 0.82 })));
  saddlePlanter.position.set(fdMaxX - 0.08, frontDeckY + 1.02, 4.68);
  frontDeckGroup.add(saddlePlanter);
  for (let ff = 0; ff < 5; ff++) {
    const a = (ff / 5) * Math.PI * 2 + 0.3;
    const fx = fdMaxX - 0.08 + Math.cos(a) * 0.16;
    const fz = 4.68 + Math.sin(a) * 0.18;
    const fy = frontDeckY + 1.38 + (ff % 2) * 0.12;
    const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(fdMaxX - 0.08, frontDeckY + 1.1, 4.68),
      new THREE.Vector3((fdMaxX - 0.08 + fx) * 0.5, fy + 0.05, (4.68 + fz) * 0.5),
      new THREE.Vector3(fx, fy, fz)
    ), 6, 0.003, 4, false), darkMetalMat);
    frontDeckGroup.add(wire);
    const ffBulb = new THREE.Mesh(new THREE.SphereGeometry(0.015, 5, 5), stringBulbMat);
    ffBulb.position.set(fx, fy, fz);
    frontDeckGroup.add(ffBulb);
  }
  addPumpkin(fdMaxX - 0.08, frontDeckY + 0.965, 5.14, 0.15, 1);
  // Trio of colorful lavender-blue, charcoal & terracotta mini succulent pots (v3_665s_cat.jpg!)
  for (const [pz, pCol, pSeed] of [[5.48, 0x7078b4, 51], [5.72, 0x4b5058, 52], [5.94, 0x9e6c4e, 53]]) {
    const pot = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.14, 10), new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.72 })));
    pot.position.set(fdMaxX - 0.08, frontDeckY + 1.035, pz);
    frontDeckGroup.add(pot);
    const rosette = createShrub({ radius: 0.085, height: 0.09, leafMats: shrubLeafMats, seed: pSeed });
    rosette.position.set(fdMaxX - 0.08, frontDeckY + 1.11, pz);
    frontDeckGroup.add(rosette);
  }
  addPumpkin(fdMaxX - 0.08, frontDeckY + 0.965, 6.24, 0.12, 1);
  // White fluted bowl planter with trailing green succulent tendrils & black curved shepherd hanger hook (v2_14s.jpg!)
  const whiteBowl = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.16, 12), trimMat));
  whiteBowl.position.set(fdMaxX - 0.08, frontDeckY + 1.045, 6.62);
  frontDeckGroup.add(whiteBowl);
  const bowlSucc = createShrub({ radius: 0.17, height: 0.14, leafMats: shrubLeafMats, seed: 66 });
  bowlSucc.position.set(fdMaxX - 0.08, frontDeckY + 1.13, 6.62);
  frontDeckGroup.add(bowlSucc);
  const bowlHook = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(fdMaxX - 0.08, frontDeckY + 1.12, 6.46),
    new THREE.Vector3(fdMaxX - 0.08, frontDeckY + 1.56, 6.62),
    new THREE.Vector3(fdMaxX - 0.08, frontDeckY + 1.12, 6.78),
  ]), 12, 0.007, 5, false), darkMetalMat);
  frontDeckGroup.add(bowlHook);
  addPumpkin(fdMaxX - 0.08, frontDeckY + 0.965, 6.95, 0.11, 3);
  addPumpkin(fdMaxX - 0.08, frontDeckY + 1.12, 6.95, 0.072, 0); // cute stacked mini orange pumpkin atop pale green gourd (v2_14s.jpg!)
  addPumpkin(fdMaxX - 0.08, frontDeckY + 0.965, 7.18, 0.16, 1);

  // Pumpkins clustered along the right deck floor & top step (v3_660s_deck.jpg!)
  addPumpkin(fdMaxX - 0.35, frontDeckY, 5.15, 0.16, 2);
  addPumpkin(fdMaxX - 0.32, frontDeckY, 5.72, 0.2, 0);
  addPumpkin(fdMaxX - 0.42, frontDeckY, 6.35, 0.18, 1);
  addPumpkin(fdMaxX - 0.52, frontDeckY, 6.95, 0.21, 1);
  addPumpkin(fdMaxX - 0.26, frontDeckY, 7.12, 0.16, 1);

  // Tall (~1.85m) floor-standing white-painted lighted winter birch tree in square white base beside bear & agave pot (hr_650s.jpg, 010s, 660s!)
  const twigGroup = new THREE.Group();
  const twigBase = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.24), trimMat));
  twigBase.position.y = 0.018;
  twigGroup.add(twigBase);
  const twigTrunk = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 1.48, 7), trimMat));
  twigTrunk.position.y = 0.76;
  twigGroup.add(twigTrunk);
  for (let b = 0; b < 10; b++) {
    const ang = (b / 10) * Math.PI * 2 + (b % 2) * 0.25;
    const by = 0.88 + (b % 5) * 0.18;
    const len = 0.56 - (b % 3) * 0.09;
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.014, len, 5), trimMat);
    br.position.set(Math.cos(ang) * (len * 0.34), by + len * 0.28, Math.sin(ang) * (len * 0.34));
    br.rotation.z = -Math.cos(ang) * 0.58;
    br.rotation.x = Math.sin(ang) * 0.58;
    twigGroup.add(br);
    const tipBulb = new THREE.Mesh(new THREE.SphereGeometry(0.016, 5, 5), stringBulbMat);
    tipBulb.position.set(Math.cos(ang) * (len * 0.62), by + len * 0.54, Math.sin(ang) * (len * 0.62));
    twigGroup.add(tipBulb);
  }
  twigGroup.position.set(fdMaxX - 0.42, frontDeckY, 6.46);
  frontDeckGroup.add(twigGroup);
  // White hanging/perched succulent basket on front-right railing corner post + yellow smiling garden figurine at bottom of steps (hr_650s.jpg!)
  const cornerBasket = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.18, 12), trimMat));
  cornerBasket.position.set(fdMaxX - 0.08, frontDeckY + 1.05, 7.28);
  frontDeckGroup.add(cornerBasket);
  const cornerSucc = createShrub({ radius: 0.24, height: 0.22, leafMats: shrubLeafMats, seed: 88 });
  cornerSucc.position.set(fdMaxX - 0.08, frontDeckY + 1.15, 7.28);
  frontDeckGroup.add(cornerSucc);
  const stepFigMat = new THREE.MeshStandardMaterial({ color: 0xe6c83e, roughness: 0.52 });
  const stepFigBody = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.28, 10), stepFigMat));
  stepFigBody.position.set(6.62, 0.14, 7.72);
  frontDeckGroup.add(stepFigBody);
  const stepFigHead = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe69a42, roughness: 0.58 })));
  stepFigHead.position.set(6.62, 0.35, 7.72);
  frontDeckGroup.add(stepFigHead);

  // 4 Five-Gallon Water Jugs (3 blue + 1 clear-silver rear jug) lined along left sunroom wall (v3_660s_deck.jpg!)
  const jugMat = new THREE.MeshPhysicalMaterial({ color: 0x4b74b8, roughness: 0.15, transparent: true, opacity: 0.72 });
  const clearJugMat = new THREE.MeshPhysicalMaterial({ color: 0xd4dde6, roughness: 0.15, transparent: true, opacity: 0.65 });
  for (let j = 0; j < 4; j++) {
    const jug = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.45, 12), j === 0 ? clearJugMat : jugMat));
    jug.position.set(3.86, frontDeckY + 0.225, 4.28 + j * 0.31);
    frontDeckGroup.add(jug);
    const jCap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.06, 8), trimMat);
    jCap.position.set(3.86, frontDeckY + 0.48, 4.28 + j * 0.31);
    frontDeckGroup.add(jCap);
  }

  // Carved Wooden Standing Bear Sculpture & Blue Glazed Agave Planter with spiky rosette leaves on front-right deck corner (10s, 15s, hr_650s.jpg!)
  const bearGroup = new THREE.Group();
  const bearWoodMat = new THREE.MeshStandardMaterial({ color: 0x4e463e, roughness: 0.86 });
  const bearSnoutMat = new THREE.MeshStandardMaterial({ color: 0x6f655a, roughness: 0.84 });
  const bTorso = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 10), bearWoodMat));
  bTorso.position.y = 0.22;
  bearGroup.add(bTorso);
  const bHead = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), bearWoodMat));
  bHead.position.set(0, 0.44, 0.02);
  bearGroup.add(bHead);
  const bSnout = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), bearSnoutMat);
  bSnout.position.set(0, 0.42, 0.11);
  bearGroup.add(bSnout);
  for (const sx of [-0.075, 0.075]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), bearWoodMat);
    ear.position.set(sx, 0.53, 0.01);
    bearGroup.add(ear);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), bearWoodMat);
    paw.position.set(sx * 0.9, 0.28, 0.09);
    bearGroup.add(paw);
  }
  bearGroup.position.set(fdMaxX - 0.42, frontDeckY, 6.76);
  bearGroup.rotation.y = 0.35;
  frontDeckGroup.add(bearGroup);
  const deckBluePot = addShadow(new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 0.34, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b4d6e, roughness: 0.38, metalness: 0.14 })
  ));
  deckBluePot.position.set(fdMaxX - 0.35, frontDeckY + 0.17, 6.18);
  frontDeckGroup.add(deckBluePot);
  const agaveMat = new THREE.MeshStandardMaterial({ color: 0x62805c, roughness: 0.72 });
  for (let lf = 0; lf < 8; lf++) {
    const a = (lf / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.26, 4), agaveMat);
    blade.position.set(fdMaxX - 0.35 + Math.cos(a) * 0.09, frontDeckY + 0.39, 6.18 + Math.sin(a) * 0.09);
    blade.rotation.z = -Math.cos(a) * 0.65;
    blade.rotation.x = Math.sin(a) * 0.65;
    frontDeckGroup.add(blade);
  }

  // Cute Tuxedo Cat perched on its multi-tier carpeted cat tree + cat-shaped "KEEP DOOR CLOSED" wooden sign peeking through right front window (v3_665s_cat.jpg!)
  const catWinC = document.createElement('canvas');
  catWinC.width = 160; catWinC.height = 360;
  const cwc = catWinC.getContext('2d');
  cwc.clearRect(0, 0, 160, 360);
  // Multi-tier beige carpeted cat tree (posts, mid cubby box, hammock & top perch!)
  cwc.fillStyle = '#9c9282';
  cwc.fillRect(92, 92, 16, 250);
  cwc.fillRect(36, 175, 14, 168);
  cwc.fillStyle = '#aba192';
  cwc.fillRect(46, 134, 72, 42); // mid cat cubby
  cwc.fillStyle = '#b8afa0';
  cwc.fillRect(62, 84, 76, 16); // top hammock perch
  cwc.fillRect(28, 226, 98, 16); // lower deck
  // Adorable tuxedo cat sitting on top perch (black back/ears, white chest & muzzle, golden eyes!)
  cwc.fillStyle = '#1b1d20';
  cwc.beginPath(); cwc.ellipse(98, 72, 28, 16, 0, 0, Math.PI * 2); cwc.fill();
  cwc.beginPath(); cwc.arc(84, 58, 16, 0, Math.PI * 2); cwc.fill();
  cwc.beginPath(); cwc.moveTo(70, 50); cwc.lineTo(72, 34); cwc.lineTo(82, 46); cwc.fill();
  cwc.beginPath(); cwc.moveTo(98, 50); cwc.lineTo(96, 34); cwc.lineTo(86, 46); cwc.fill();
  cwc.fillStyle = '#f2f2ef';
  cwc.beginPath(); cwc.ellipse(84, 68, 12, 11, 0, 0, Math.PI * 2); cwc.fill();
  cwc.beginPath(); cwc.ellipse(84, 62, 9, 6, 0, 0, Math.PI * 2); cwc.fill();
  cwc.fillStyle = '#d4d88c';
  cwc.beginPath(); cwc.arc(78, 55, 2.8, 0, Math.PI * 2); cwc.arc(90, 55, 2.8, 0, Math.PI * 2); cwc.fill();
  cwc.fillStyle = '#141618';
  cwc.beginPath(); cwc.arc(78, 55, 1.4, 0, Math.PI * 2); cwc.arc(90, 55, 1.4, 0, Math.PI * 2); cwc.fill();
  // Adorable cat-head shaped wooden sign at bottom-left of window: "KEEP DOOR CLOSED" (v3_665s_cat.jpg!)
  cwc.fillStyle = '#b4aa98';
  cwc.beginPath(); cwc.arc(54, 316, 36, 0, Math.PI * 2); cwc.fill();
  cwc.beginPath(); cwc.moveTo(22, 302); cwc.lineTo(26, 268); cwc.lineTo(48, 286); cwc.fill();
  cwc.beginPath(); cwc.moveTo(86, 302); cwc.lineTo(82, 268); cwc.lineTo(60, 286); cwc.fill();
  cwc.fillStyle = '#2d2a26';
  cwc.font = '700 10px system-ui, sans-serif';
  cwc.textAlign = 'center';
  cwc.fillText('KEEP DOOR', 54, 308);
  cwc.fillText('CLOSED', 54, 322);
  const catWinTex = new THREE.CanvasTexture(catWinC);
  catWinTex.colorSpace = THREE.SRGBColorSpace;
  const catWinMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 1.72),
    new THREE.MeshStandardMaterial({ map: catWinTex, transparent: true, opacity: 0.86, roughness: 0.36 })
  );
  catWinMesh.position.set(6.02, frontDeckY + 1.06, mainD / 2 + 0.068);
  houseGroup.add(catWinMesh);

  // =========================================================================
  // 6. FRONT 1-STORY SUNROOM GLASS WALL, COVERED LOUNGE PORCH & GARAGE (+Z)
  // =========================================================================
  const frontWing = new THREE.Group();
  frontWing.name = 'FrontGarageAndLoungeWing';
  exportRoot.add(frontWing);

  // Single-story wing calibrated to USGS 3DEP LiDAR + aerial ortho + Video 3 T1-11 groove measurements:
  // Sunroom (z=3.9..7.2, 3.3m) + Covered Lounge Porch (z=7.2..11.7, 4.5m wide x 4.7m deep) + Stepped-out Garage (z=11.7..16.5, 4.8m deep, +0.85m North step-out!)
  const garW = 8.4;
  const garCx = -0.6;
  const garH = 2.86;
  const garRise = 1.31;
  const slopeTan = garRise / (garW / 2);
  const porchSlopeAngle = Math.atan2(garRise, garW / 2);
  const wingZStart = 3.9;
  const porchZStart = 7.2;
  const porchZEnd = 11.7;
  const porchW = porchZEnd - porchZStart; // 4.50m (real ~14.8ft vs previous cramped 2.60m!)
  const porchCz = (porchZStart + porchZEnd) / 2; // 9.45
  const porchBackX = -1.1; // 4.70m deep (x = -1.1 .. +3.6)
  const wingZEnd = 16.5;
  const wingLen = wingZEnd - wingZStart; // 12.6m
  const garStepOut = 0.85; // Real +0.85-0.90m North (+X) garage wall & eave step-out (v3_05s.jpg, aerial photo & LiDAR!)
  const garStepMaxX = 3.6 + garStepOut; // +4.45
  const garStepEaveH = garH - garStepOut * slopeTan; // 2.595m

  // A) Enclosed Sunroom/Office Volume behind Front Deck (x = -4.8 .. +3.6, z = 3.9 .. 7.2)
  const sunD = porchZStart - wingZStart; // 3.3m
  const sunBox = createWorldTiledBox(garW, garH, sunD, sidingMat, 2.35, 2.35);
  sunBox.position.set(garCx, garH / 2, wingZStart + sunD / 2);
  frontWing.add(sunBox);
  addCollider(-4.8, 3.6, wingZStart, porchZStart, 6);
  minimapFeatures.push({ type: 'house', x: garCx, z: wingZStart + sunD / 2, w: garW, d: sunD });

  // 3 Tall Floor-to-Ceiling Sunroom/Office Glass Windows facing +X onto the Raised Front Deck with warm backlit interior shelving (hr_650s.jpg, 660s!)
  const deckSunC = document.createElement('canvas');
  deckSunC.width = 160; deckSunC.height = 360;
  const dsc = deckSunC.getContext('2d');
  const dsg = dsc.createLinearGradient(0, 0, 0, 360);
  dsg.addColorStop(0, '#eee4c8'); dsg.addColorStop(0.6, '#d9cfa8'); dsg.addColorStop(1, '#bdb392');
  dsc.fillStyle = dsg; dsc.fillRect(0, 0, 160, 360);
  dsc.fillStyle = '#4c4842';
  for (const sy of [78, 152, 226, 294]) dsc.fillRect(14, sy, 132, 7);
  dsc.fillStyle = '#9aa0a8'; dsc.fillRect(28, 42, 66, 32); dsc.fillRect(86, 118, 48, 30);
  dsc.fillStyle = '#6c7c8e'; dsc.fillRect(22, 186, 54, 36); dsc.fillRect(88, 252, 46, 38);
  const deckSunTex = new THREE.CanvasTexture(deckSunC);
  deckSunTex.colorSpace = THREE.SRGBColorSpace;
  const deckSunMat = new THREE.MeshStandardMaterial({
    map: deckSunTex,
    emissiveMap: deckSunTex,
    emissive: new THREE.Color(0xfff0cc),
    emissiveIntensity: 0.36,
    roughness: 0.18,
  });
  for (const wz of [4.65, 5.68, 6.72]) {
    placeWindow(frontWing, { w: 0.88, h: 1.98, cols: 1, rows: 1 }, 3.61, frontDeckY + 1.04, wz, Math.PI / 2);
    const dPane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.84), deckSunMat);
    dPane.rotation.y = Math.PI / 2;
    dPane.position.set(3.655, frontDeckY + 1.04, wz);
    frontWing.add(dPane);
  }

  // B) Left-side Enclosed Hallway beside Covered Porch (x = -4.8 .. -1.1, z = 7.2 .. 11.7)
  const hallW = porchBackX - (-4.8); // 3.70m
  const hallD = porchW; // 4.50m
  const hallBox = createWorldTiledBox(hallW, garH, hallD, sidingMat, 2.35, 2.35);
  hallBox.position.set(-4.8 + hallW / 2, garH / 2, porchCz);
  frontWing.add(hallBox);
  // Real back-right interior corner chase pillar next to copper water-heater pipes & recessed screen door (v3_35s.jpg!)
  const cornerChase = createWorldTiledBox(0.56, garH + 0.96, 0.92, sidingMat, 2.35, 2.35);
  cornerChase.position.set(porchBackX + 0.28, (garH + 0.96) / 2, porchZStart + 0.46);
  frontWing.add(cornerChase);
  addCollider(-4.8, porchBackX, porchZStart, porchZEnd, 6);
  addCollider(porchBackX, porchBackX + 0.56, porchZStart, porchZStart + 0.92, 4);

  // C) Open-Air Walkable Covered Lounge Porch (x = -1.1 .. +3.6 [4.7m deep], z = 7.2 .. 11.7 [4.5m wide] — v3_25s.jpg, v3_30s.jpg, v3_35s.jpg!)
  const porchDepth = 3.6 - porchBackX; // 4.70m
  const porchCx = (porchBackX + 3.6) / 2; // 1.25
  const porchFloor = createWorldTiledBox(porchDepth, 0.08, porchW + 0.08, paverMat, 1.65, 1.65);
  porchFloor.position.set(porchCx, 0.02, porchCz);
  frontWing.add(porchFloor);
  minimapFeatures.push({ type: 'porch', x: porchCx, z: porchCz, w: porchDepth, d: porchW + 0.08 });

  // Vaulted Cathedral Ceiling Side Infill Triangles accurately peaking at ridge (x = garCx = -0.60, y = 4.17) + Exposed White Sloped Ceiling Rafters (v3_35s.jpg!)
  const porchBackY = garH + garRise - (garCx - porchBackX) * slopeTan;
  const porchVaultShape = new THREE.Shape();
  porchVaultShape.moveTo(porchBackX, garH - 0.02);
  porchVaultShape.lineTo(3.6, garH - 0.02);
  porchVaultShape.lineTo(garCx, garH + garRise);
  porchVaultShape.lineTo(porchBackX, porchBackY);
  porchVaultShape.closePath();
  const porchVaultGeo = new THREE.ShapeGeometry(porchVaultShape);
  const porchVaultMat = new THREE.MeshStandardMaterial({ color: 0xaeb9c8, roughness: 0.85, side: THREE.DoubleSide });
  for (const vz of [porchZStart + 0.01, porchZEnd - 0.01]) {
    const vTriMesh = new THREE.Mesh(porchVaultGeo, porchVaultMat);
    vTriMesh.position.z = vz;
    frontWing.add(vTriMesh);
  }
  // Back wall upper infill reaching cleanly up to the vaulted slope at x = porchBackX + 0.01
  const backUpperWall = new THREE.Mesh(
    new THREE.PlaneGeometry(porchW + 0.02, 1.48),
    new THREE.MeshStandardMaterial({ color: 0xaeb9c8, roughness: 0.86 })
  );
  backUpperWall.rotation.y = Math.PI / 2;
  backUpperWall.position.set(porchBackX + 0.01, 3.36, porchCz);
  frontWing.add(backUpperWall);

  // 7 Crisp Exposed White Vaulted Ceiling Rafters + Ridge Beam + Crossbeam inside spacious 4.5m Covered Porch (v3_35s.jpg!)
  const porchRafterLen = Math.hypot(3.6 - garCx, garRise);
  const porchBackRafterLen = Math.hypot(garCx - porchBackX, (garCx - porchBackX) * slopeTan);
  for (let ri = 0; ri < 7; ri++) {
    const rz = porchZStart + 0.16 + (ri / 6) * (porchW - 0.32);
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(porchRafterLen, 0.14, 0.065), trimMat);
    rafter.position.set((garCx + 3.6) / 2, garH + garRise * 0.5 - 0.08, rz);
    rafter.rotation.z = -porchSlopeAngle;
    frontWing.add(rafter);
    const backRafter = new THREE.Mesh(new THREE.BoxGeometry(porchBackRafterLen + 0.06, 0.14, 0.065), trimMat);
    backRafter.position.set((porchBackX + garCx) / 2, (porchBackY + garH + garRise) * 0.5 - 0.08, rz);
    backRafter.rotation.z = porchSlopeAngle;
    frontWing.add(backRafter);
  }
  const porchRidgeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, porchW + 0.04), trimMat);
  porchRidgeTrim.position.set(garCx, garH + garRise - 0.1, porchCz);
  frontWing.add(porchRidgeTrim);
  // White collar crossbeam supporting the brushed-nickel ceiling fan (v3_35s.jpg!)
  const fanCrossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, porchW + 0.02), trimMat);
  fanCrossBeam.position.set(1.52, 3.42, porchCz);
  frontWing.add(fanCrossBeam);

  // TWO Tall Sunlit White-Trimmed Sunroom Interior Glass Windows on right porch wall (z = 7.21 facing +Z, v3_40s.jpg!)
  // Left window (x = 1.05): backlit home office with dual monitors; Right window (x = 2.42): backlit Star Wars & Star Trek LEGO ship display shelf!
  function createSunroomWindowInteriorTex(isLegoShelf) {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 448;
    const ctx = cv.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 448);
    bg.addColorStop(0, '#eee6cc');
    bg.addColorStop(0.55, '#dfd5b8');
    bg.addColorStop(1, '#c6bca0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 448);
    if (!isLegoShelf) {
      ctx.fillStyle = '#d4ccb4'; ctx.fillRect(42, 36, 172, 230);
      ctx.fillStyle = '#5c5f66'; ctx.fillRect(28, 30, 24, 210); ctx.fillRect(204, 30, 24, 210);
      ctx.strokeStyle = '#33363c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(22, 34); ctx.lineTo(234, 34); ctx.stroke();
      ctx.fillStyle = '#cf6d58'; ctx.fillRect(102, 118, 66, 56);
      ctx.fillStyle = '#f2ede0'; ctx.fillRect(82, 108, 104, 14);
      ctx.fillStyle = '#2d3138'; ctx.fillRect(18, 206, 220, 102);
      ctx.fillStyle = '#40454e'; ctx.fillRect(24, 212, 100, 90); ctx.fillRect(132, 212, 100, 90);
      ctx.fillStyle = '#d4d6da'; ctx.fillRect(122, 174, 12, 152);
      ctx.fillStyle = '#ecebe4'; ctx.fillRect(12, 314, 232, 14);
      ctx.fillStyle = '#3d4046'; ctx.fillRect(88, 336, 86, 58);
    } else {
      ctx.strokeStyle = '#2b2e33'; ctx.lineWidth = 7;
      ctx.strokeRect(24, 14, 208, 312);
      for (const sy of [88, 176, 266, 326]) {
        ctx.fillStyle = '#2b2e33'; ctx.fillRect(22, sy, 212, 8);
      }
      ctx.fillStyle = '#a4a8ae';
      ctx.beginPath(); ctx.moveTo(56, 76); ctx.lineTo(212, 74); ctx.lineTo(188, 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7c8188'; ctx.fillRect(156, 40, 34, 20);
      ctx.fillStyle = '#b4b8bc';
      ctx.beginPath(); ctx.ellipse(112, 134, 48, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(132, 142, 68, 14);
      ctx.fillStyle = '#30343a'; ctx.fillRect(136, 156, 8, 20);
      ctx.fillStyle = '#c8ccd0';
      ctx.beginPath(); ctx.moveTo(46, 214); ctx.lineTo(126, 250); ctx.lineTo(120, 256); ctx.lineTo(42, 222); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(46, 254); ctx.lineTo(126, 218); ctx.lineTo(120, 212); ctx.lineTo(42, 246); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b84238'; ctx.fillRect(72, 228, 24, 12);
      ctx.fillStyle = '#333840';
      ctx.beginPath(); ctx.moveTo(154, 192); ctx.lineTo(206, 192); ctx.lineTo(220, 228); ctx.lineTo(206, 262); ctx.lineTo(154, 262); ctx.lineTo(140, 228); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#9ea4ac'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(154, 192); ctx.lineTo(206, 262); ctx.moveTo(206, 192); ctx.lineTo(154, 262); ctx.moveTo(140, 228); ctx.lineTo(220, 228); ctx.stroke();
      ctx.fillStyle = '#e8eaed'; ctx.fillRect(0, 336, 256, 26);
      ctx.fillStyle = '#686d75'; ctx.fillRect(22, 368, 212, 64);
      ctx.fillStyle = '#b6babf';
      ctx.beginPath(); ctx.ellipse(78, 398, 42, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(134, 392, 82, 16);
    }
    const sheen = ctx.createLinearGradient(0, 0, 256, 448);
    sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(1, 'rgba(210,230,255,0.12)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 256, 448);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const sunroomWinSpecs = [
    { x: 1.05, isLego: false },
    { x: 2.42, isLego: true },
  ];
  for (const sw of sunroomWinSpecs) {
    placeWindow(frontWing, { w: 1.08, h: 1.94, cols: 1, rows: 1 }, sw.x, 1.52, porchZStart + 0.01, 0);
    const innerTex = createSunroomWindowInteriorTex(sw.isLego);
    const innerView = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 1.82),
      new THREE.MeshStandardMaterial({
        map: innerTex,
        emissiveMap: innerTex,
        emissive: new THREE.Color(0xfff1d2),
        emissiveIntensity: 0.42,
        roughness: 0.18,
      })
    );
    innerView.position.set(sw.x, 1.52, porchZStart + 0.055);
    frontWing.add(innerView);
  }
  // White louvered exterior foundation air grille centered below right sunroom window (v3_40s.jpg!)
  const sunGrille = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.03), trimMat);
  sunGrille.position.set(2.42, 0.34, porchZStart + 0.02);
  frontWing.add(sunGrille);
  for (let sl = 0; sl < 5; sl++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.014, 0.038), darkMetalMat);
    louver.position.set(2.42, 0.27 + sl * 0.034, porchZStart + 0.025);
    frontWing.add(louver);
  }

  // Spacious colorful patterned outdoor rug centered inside Covered Lounge Porch (v3_25s.jpg, v3_30s.jpg!)
  const porchRug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.85),
    new THREE.MeshStandardMaterial({ map: createDeckRugTexture(), roughness: 0.94 })
  );
  porchRug.rotation.x = -Math.PI / 2;
  porchRug.position.set(1.18, 0.068, 9.58);
  frontWing.add(porchRug);

  // "gather" cursive + floral medallions + 4-wing butterflies wall art across spacious 4.5m back wall (x = -1.08 facing +X, v3_25s.jpg!)
  const gatherWall = new THREE.Mesh(
    new THREE.PlaneGeometry(porchW, 2.75),
    new THREE.MeshStandardMaterial({ map: createPorchGatherWallTexture(), roughness: 0.85 })
  );
  gatherWall.rotation.y = Math.PI / 2;
  gatherWall.position.set(porchBackX + 0.02, 1.48, porchCz);
  frontWing.add(gatherWall);

  // White-trimmed side garage service door directly behind the black RC shelving rack on left interior wall (z = 11.67, v3_25s.jpg, v3_30s.jpg!)
  const garSideDoorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.08, 0.04), trimMat);
  garSideDoorTrim.position.set(-0.12, 1.08, porchZEnd - 0.03);
  frontWing.add(garSideDoorTrim);
  const garSideDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.98, 0.05), new THREE.MeshStandardMaterial({ color: 0x5c6472, roughness: 0.78 }));
  garSideDoorPanel.position.set(-0.12, 1.05, porchZEnd - 0.04);
  frontWing.add(garSideDoorPanel);

  // Wall-mounted flat-screen TV + black 4-tier RC monster-truck shelving rack on left interior wall (z = 11.66 facing -Z, v3_30s.jpg!)
  const porchTV = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.58, 0.055), darkMetalMat);
  porchTV.position.set(1.08, 1.88, porchZEnd - 0.04);
  frontWing.add(porchTV);
  const porchTVScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: 0.18, metalness: 0.25 })
  );
  porchTVScreen.rotation.y = Math.PI;
  porchTVScreen.position.set(1.08, 1.88, porchZEnd - 0.07);
  frontWing.add(porchTVScreen);

  const rackGroup = new THREE.Group();
  for (const rx of [-0.42, 0.42]) {
    for (const rz of [-0.18, 0.18]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.62, 6), darkMetalMat);
      post.position.set(rx, 0.81, rz);
      rackGroup.add(post);
    }
  }
  const rcBodyColors = [0xc93b32, 0x3b6cb8, 0xd8a832];
  for (let sh = 0; sh < 4; sh++) {
    const shelf = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.03, 0.38), darkMetalMat));
    shelf.position.y = 0.16 + sh * 0.46;
    rackGroup.add(shelf);
    if (sh < 3) {
      const rcBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.15, 0.24),
        new THREE.MeshStandardMaterial({ color: rcBodyColors[sh], roughness: 0.45 })
      );
      rcBody.position.set(0, 0.32 + sh * 0.46, 0);
      rackGroup.add(rcBody);
      for (const tx of [-0.18, 0.18]) {
        for (const tz of [-0.13, 0.13]) {
          const rcWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.055, 10), darkMetalMat);
          rcWheel.rotation.x = Math.PI / 2;
          rcWheel.position.set(tx, 0.25 + sh * 0.46, tz);
          rackGroup.add(rcWheel);
        }
      }
    }
  }
  rackGroup.position.set(-0.12, 0.06, porchZEnd - 0.28);
  frontWing.add(rackGroup);

  // Blue & lime-green Step2 toddler spiral water play table + 5-gal water jug + rustic white X trail signpost under TV (v3_30s.jpg!)
  const wtGroup = new THREE.Group();
  const wtBlueMat = new THREE.MeshStandardMaterial({ color: 0x5282c8, roughness: 0.48 });
  const wtLimeMat = new THREE.MeshStandardMaterial({ color: 0x76b83a, roughness: 0.5 });
  const wtBasin = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.16, 14), wtBlueMat));
  wtBasin.position.y = 0.44;
  wtGroup.add(wtBasin);
  for (let l = 0; l < 3; l++) {
    const a = (l / 3) * Math.PI * 2 + 0.4;
    const wtLeg = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.42, 8), wtBlueMat));
    wtLeg.position.set(Math.cos(a) * 0.24, 0.21, Math.sin(a) * 0.24);
    wtGroup.add(wtLeg);
  }
  const wtTower = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.16), wtLimeMat));
  wtTower.position.y = 0.64;
  wtGroup.add(wtTower);
  const wtUpperTray = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.22), wtBlueMat));
  wtUpperTray.position.set(0.06, 0.86, 0);
  wtUpperTray.rotation.z = -0.18;
  wtGroup.add(wtUpperTray);
  wtGroup.position.set(1.12, 0.06, porchZEnd - 0.5);
  frontWing.add(wtGroup);
  const porchJug = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.44, 12), jugMat));
  porchJug.position.set(1.78, 0.28, porchZEnd - 0.4);
  frontWing.add(porchJug);
  const trailPost = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.96, 7), woodPostMat));
  trailPost.position.set(3.15, 0.54, porchZEnd - 0.14);
  frontWing.add(trailPost);
  for (const [py, rz, len] of [[0.82, -0.24, 0.72], [0.58, 0.14, 0.46]]) {
    const plank = addShadow(new THREE.Mesh(new THREE.BoxGeometry(len, 0.11, 0.025), trimMat));
    plank.position.set(3.15, py, porchZEnd - 0.17);
    plank.rotation.z = rz;
    frontWing.add(plank);
  }

  // Rolled-up beige outdoor rug tucked behind the pallet sofa & glossy black-and-white inflatable Halloween eyeball ball by popcorn pallet (v3_25s.jpg, v3_40s.jpg!)
  const rolledRug = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.45, 12), new THREE.MeshStandardMaterial({ color: 0xbcb29d, roughness: 0.92 })));
  rolledRug.rotation.z = Math.PI / 2;
  rolledRug.rotation.y = 0.24;
  rolledRug.position.set(0.92, 0.34, porchZStart + 0.52);
  frontWing.add(rolledRug);
  const eyeBall = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.28 })));
  eyeBall.position.set(2.74, 0.3, porchZStart + 0.98);
  frontWing.add(eyeBall);
  const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), trimMat);
  eyeWhite.position.set(2.74, 0.42, porchZStart + 1.08);
  frontWing.add(eyeWhite);
  const eyePupil = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), darkMetalMat);
  eyePupil.position.set(2.74, 0.47, porchZStart + 1.16);
  frontWing.add(eyePupil);

  // Recessed dark vertical-slat patio door with grey vertical blinds, wooden entry step & copper pipe loop tucked beside freezer (v3_35s.jpg, v3_50s.jpg!)
  const screenDoorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.02, 0.05), trimMat);
  screenDoorTrim.position.set(-0.08, 1.08, porchZStart + 0.02);
  frontWing.add(screenDoorTrim);
  const screenDoorPane = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.92, 0.06), new THREE.MeshStandardMaterial({ color: 0x353940, roughness: 0.78 }));
  screenDoorPane.position.set(-0.08, 1.06, porchZStart + 0.03);
  frontWing.add(screenDoorPane);
  const blindMat = new THREE.MeshStandardMaterial({ color: 0x565c66, roughness: 0.82 });
  for (let bl = 0; bl < 8; bl++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.88, 0.022), blindMat);
    slat.position.set(-0.4 + bl * 0.09, 1.06, porchZStart + 0.065);
    slat.rotation.y = 0.25;
    frontWing.add(slat);
  }
  const doorWoodStep = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 0.34), woodPostMat));
  doorWoodStep.position.set(-0.08, 0.12, porchZStart + 0.22);
  frontWing.add(doorWoodStep);
  const porchPipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(porchBackX + 0.08, 1.15, porchZStart + 1.1),
    new THREE.Vector3(porchBackX + 0.12, 1.56, porchZStart + 1.1),
    new THREE.Vector3(porchBackX + 0.12, 1.56, porchZStart + 0.92),
  ]), 10, 0.012, 6, false), copperMat);
  frontWing.add(porchPipe);

  // White upright refrigerator/freezer + tall brown shipping box + blue Kirkland bottled-water pack in back-right corner (v3_25s.jpg, v3_35s.jpg, v3_50s.jpg!)
  const fridgeMat = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.36, metalness: 0.08 });
  const fridgeBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.68, 0.7), fridgeMat));
  fridgeBody.position.set(-0.02, 0.9, porchZStart + 0.52);
  frontWing.add(fridgeBody);
  const fridgeSeam = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.016, 0.02), darkMetalMat);
  fridgeSeam.position.set(-0.02, 1.24, porchZStart + 0.875);
  frontWing.add(fridgeSeam);
  const porchBoxMat = new THREE.MeshStandardMaterial({ color: 0x9b8870, roughness: 0.9 });
  const tallPorchBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.1, 0.38), porchBoxMat));
  tallPorchBox.position.set(porchBackX + 0.28, 0.61, porchZStart + 1.24);
  frontWing.add(tallPorchBox);
  const waterStand = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.48), trimMat));
  waterStand.position.set(0.46, 0.29, porchZStart + 0.56);
  frontWing.add(waterStand);
  const waterCase = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.24, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x5c88c4, roughness: 0.32, transparent: true, opacity: 0.85 })
  ));
  waterCase.position.set(0.46, 0.64, porchZStart + 0.56);
  frontWing.add(waterCase);

  // Row of 5 realistic full-size upside-down dark-grey upholstered dining chairs centered cleanly under "gather" (v3_25s.jpg!)
  const foldChairMat = new THREE.MeshStandardMaterial({ color: 0x4b5159, roughness: 0.86 });
  for (let fc = 0; fc < 5; fc++) {
    const chZ = 8.92 + fc * 0.44;
    const fch = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.4), foldChairMat));
    fch.position.set(porchBackX + 0.3, 0.32, chZ);
    frontWing.add(fch);
    for (const lx of [-0.15, 0.15]) {
      for (const lz of [-0.14, 0.14]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.34, 5), darkMetalMat);
        leg.position.set(porchBackX + 0.3 + lx, 0.73, chZ + lz);
        frontWing.add(leg);
      }
    }
  }
  // Leaning tall brown box, white panel board & black-and-white contractor yard sign ("831-252-0377") in back-left corner (v3_25s.jpg!)
  const leftPorchBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.32, 0.36), porchBoxMat));
  leftPorchBox.position.set(porchBackX + 0.26, 0.72, porchZEnd - 0.32);
  frontWing.add(leftPorchBox);
  const leanWhitePanel = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.18, 0.38), trimMat));
  leanWhitePanel.position.set(porchBackX + 0.44, 0.65, porchZEnd - 0.34);
  leanWhitePanel.rotation.z = 0.08;
  frontWing.add(leanWhitePanel);
  const signC = document.createElement('canvas');
  signC.width = 160; signC.height = 128;
  const scx = signC.getContext('2d');
  scx.fillStyle = '#24272c'; scx.fillRect(0, 0, 160, 74);
  scx.fillStyle = '#f2f3f5'; scx.fillRect(0, 74, 160, 54);
  scx.fillStyle = '#f2f3f5'; scx.font = '700 18px system-ui, sans-serif'; scx.textAlign = 'center';
  scx.fillText('CONSTRUCTION', 80, 44);
  scx.fillStyle = '#1e2024'; scx.font = '700 19px ui-monospace, monospace';
  scx.fillText('831-252-0377', 80, 106);
  const signTex = new THREE.CanvasTexture(signC);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const yardSign = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.36), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6 }));
  yardSign.position.set(porchBackX + 0.43, 1.56, porchZEnd - 0.32);
  frontWing.add(yardSign);

  // Sculpted Hanging Woven Rattan Basket & Tubular Wind Chime on right side of porch opening (v3_05s.jpg!)
  const wickerBasketMat = new THREE.MeshStandardMaterial({
    map: createWickerTexture('#846a4d', 3, 2),
    roughness: 0.9,
  });
  const basketGroup = new THREE.Group();
  const basketPot = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 0.21, 14), wickerBasketMat));
  basketGroup.add(basketPot);
  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 6, 16), wickerBasketMat);
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.1;
  basketGroup.add(basketRim);
  const hookY = 0.88;
  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2;
    const p0 = new THREE.Vector3(Math.cos(ang) * 0.185, 0.1, Math.sin(ang) * 0.185);
    const p1 = new THREE.Vector3(0, hookY, 0);
    const dir = p1.clone().sub(p0);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, dir.length(), 5), darkMetalMat);
    ch.position.copy(p0).add(p1).multiplyScalar(0.5);
    ch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    basketGroup.add(ch);
  }
  for (let f = 0; f < 14; f++) {
    const a = (f / 14) * Math.PI * 2 + (f % 2) * 0.15;
    const frond = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.34), fernMat);
    frond.position.set(Math.cos(a) * 0.14, 0.11 + (f % 3) * 0.02, Math.sin(a) * 0.14);
    frond.rotation.y = -a + Math.PI / 2;
    frond.rotation.x = 0.72 + (f % 3) * 0.22;
    basketGroup.add(frond);
  }
  basketGroup.position.set(3.1, 2.12, porchZStart + 1.05);
  frontWing.add(basketGroup);

  const chimeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.035, 10), woodPostMat);
  chimeTop.position.set(2.92, 2.48, porchZStart + 1.42);
  frontWing.add(chimeTop);
  const chimeCord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.62, 5), darkMetalMat);
  chimeCord.position.set(2.92, 2.79, porchZStart + 1.42);
  frontWing.add(chimeCord);
  for (let ct = 0; ct < 5; ct++) {
    const a = (ct / 5) * Math.PI * 2;
    const len = 0.32 + ct * 0.045;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, len, 6), silverMetalMat);
    tube.position.set(2.92 + Math.cos(a) * 0.052, 2.44 - len / 2, porchZStart + 1.42 + Math.sin(a) * 0.052);
    frontWing.add(tube);
  }

  // Sculpted Open-Top Blue & Yellow Toddler Bucket Swing on Yellow Chains tucked beside left garage opening post (v3_05s.jpg!)
  const swingGroup = new THREE.Group();
  const swingBlue = new THREE.MeshStandardMaterial({ color: 0x425ec4, roughness: 0.48 });
  const swingYellow = new THREE.MeshStandardMaterial({ color: 0xe6bc38, roughness: 0.52 });
  const swingCoral = new THREE.MeshStandardMaterial({ color: 0xd15848, roughness: 0.56 });
  const swBase = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.36), swingBlue));
  swBase.position.y = 0.72;
  swingGroup.add(swBase);
  const swBack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.36), swingBlue));
  swBack.position.set(-0.14, 0.9, 0);
  swBack.rotation.z = 0.14;
  swingGroup.add(swBack);
  for (const sz of [-0.165, 0.165]) {
    const swSide = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.045), swingBlue));
    swSide.position.set(0, 0.85, sz);
    swingGroup.add(swSide);
  }
  const swLapBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.36), swingYellow);
  swLapBar.position.set(0.15, 0.92, 0);
  swingGroup.add(swLapBar);
  const swTBar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.22, 0.075), swingCoral);
  swTBar.position.set(0.16, 0.82, 0);
  swingGroup.add(swTBar);
  for (const sz of [-0.175, 0.175]) {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 2.25, 6), swingYellow);
    ch.position.set(0.02, 2.04, sz);
    swingGroup.add(ch);
  }
  swingGroup.position.set(2.55, 0, porchZEnd - 0.62);
  frontWing.add(swingGroup);

  // Row of 3 Blue 5-gallon water jugs lined flush against the stepped-out right garage exterior wall (v3_05s.jpg!)
  const waterJugMat = new THREE.MeshPhysicalMaterial({
    color: 0x4c8ad0, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.72,
  });
  for (let wj = 0; wj < 3; wj++) {
    const jug = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.44, 12), waterJugMat));
    jug.position.set(garStepMaxX + 0.22, 0.24, 14.9 + wj * 0.34);
    frontWing.add(jug);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, 0.08, 8), trimMat);
    cap.position.set(garStepMaxX + 0.22, 0.49, 14.9 + wj * 0.34);
    frontWing.add(cap);
  }

  // Porch Opening Header Beam & Connected Copper Rain Chain cleanly inside right corner beside popcorn pallet (v3_05s.jpg, v3_21s.jpg!)
  const porchBeam = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, porchW + 0.08), trimMat));
  porchBeam.position.set(3.52, garH - 0.11, porchCz);
  frontWing.add(porchBeam);

  const rcX = 3.55;
  const rcZ = porchZStart + 0.56;
  const chainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.38, 6), copperMat);
  chainRod.position.set(rcX, 1.42, rcZ);
  frontWing.add(chainRod);
  for (let c = 0; c < 10; c++) {
    const cup = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.085, 8, 1, true), copperMat);
    cup.rotation.x = Math.PI;
    cup.position.set(rcX, 2.48 - c * 0.22, rcZ);
    frontWing.add(cup);
  }
  const rcPot = addShadow(new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.13, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0x9c553b, roughness: 0.85 })
  ));
  rcPot.position.set(rcX, 0.14, rcZ);
  frontWing.add(rcPot);

  // Flush Recessed Skylight & Spinning 7-Blade Ceiling Fan centered on the 4.5m Vaulted Cathedral Ceiling (v3_35s.jpg, aerial_grid.png!)
  const skyTrimFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.24), trimMat);
  skyTrimFrame.position.set(1.05, garH + (3.6 - 1.05) * slopeTan - 0.05, porchCz);
  skyTrimFrame.rotation.z = -porchSlopeAngle;
  frontWing.add(skyTrimFrame);
  const skyPaneInner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0xd6eaff, emissiveIntensity: 0.92, roughness: 0.2 })
  );
  skyPaneInner.rotation.x = Math.PI / 2;
  skyPaneInner.rotation.y = porchSlopeAngle;
  skyPaneInner.position.set(1.05, garH + (3.6 - 1.05) * slopeTan - 0.095, porchCz);
  frontWing.add(skyPaneInner);

  const fanGroup = new THREE.Group();
  fanGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 12), darkMetalMat));
  for (let b = 0; b < 7; b++) {
    const ang = (b / 7) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.018, 0.095), darkMetalMat);
    blade.position.set(Math.cos(ang) * 0.36, 0, Math.sin(ang) * 0.36);
    blade.rotation.y = -ang;
    fanGroup.add(blade);
  }
  const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8), darkMetalMat);
  fanRod.position.y = 0.22;
  fanGroup.add(fanRod);
  fanGroup.position.set(1.52, 2.98, porchCz);
  frontWing.add(fanGroup);
  animatedFans.push(fanGroup);

  // Real Weathered Slatted Wood-Pallet L-Sectional Sofa + Stacked Wood-Pallet Popcorn Corner Table (v3_21s.jpg, v3_25s.jpg, v3_40s.jpg!)
  const palletMat = new THREE.MeshStandardMaterial({ color: 0x9c8e7d, roughness: 0.92 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x525d6d, roughness: 0.88 });
  function createPalletSofaWing(len, cushions) {
    const wing = new THREE.Group();
    for (let ly = 0; ly < 2; ly++) {
      const base = addShadow(new THREE.Mesh(new THREE.BoxGeometry(len, 0.085, 0.72), palletMat));
      base.position.y = 0.08 + ly * 0.16;
      wing.add(base);
    }
    for (let s = 0; s < 4; s++) {
      const slat = addShadow(new THREE.Mesh(new THREE.BoxGeometry(len, 0.11, 0.045), palletMat));
      slat.position.set(0, 0.36 + s * 0.145, -0.32 - s * 0.025);
      slat.rotation.x = -0.18;
      wing.add(slat);
    }
    const postCount = cushions + 1;
    for (let p = 0; p < postCount; p++) {
      const px = -len / 2 + 0.08 + (p / (postCount - 1)) * (len - 0.16);
      const post = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.78, 0.08), palletMat));
      post.position.set(px, 0.44, -0.39);
      post.rotation.x = -0.16;
      wing.add(post);
    }
    const seatC = addShadow(new THREE.Mesh(new THREE.BoxGeometry(len - 0.04, 0.14, 0.64), cushionMat));
    seatC.position.set(0, 0.34, 0.02);
    wing.add(seatC);
    const cW = (len - 0.12) / cushions;
    for (let c = 0; c < cushions; c++) {
      const cx = -len / 2 + 0.06 + cW * (c + 0.5);
      const backC = addShadow(new THREE.Mesh(new THREE.BoxGeometry(cW - 0.04, 0.44, 0.14), cushionMat));
      backC.position.set(cx, 0.59, -0.22);
      backC.rotation.x = -0.18;
      wing.add(backC);
    }
    return wing;
  }
  // Wing 1 along sunroom-window wall (x = 0.65..2.67, z = 7.70, facing +Z toward the TV!)
  const palletWing1 = createPalletSofaWing(2.02, 3);
  palletWing1.position.set(1.66, 0.06, porchZStart + 0.5);
  frontWing.add(palletWing1);
  // Wing 2 along open porch front-right edge (x = 3.04, z = 8.20..9.84, leaving 1.86m wide-open walk-in space from z=9.84..11.7!)
  const palletWing2 = createPalletSofaWing(1.64, 2);
  palletWing2.rotation.y = -Math.PI / 2;
  palletWing2.position.set(3.04, 0.06, 9.02);
  frontWing.add(palletWing2);

  // Stacked wooden pallet corner table supporting the red-roofed glass popcorn popper (v3_21s.jpg!)
  const popPalletTable = new THREE.Group();
  for (let ly = 0; ly < 2; ly++) {
    const pSlab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.72), palletMat));
    pSlab.position.y = 0.08 + ly * 0.17;
    popPalletTable.add(pSlab);
    for (const bx of [-0.32, 0, 0.32]) {
      const pBlock = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.68), palletMat));
      pBlock.position.set(bx, 0.165 + ly * 0.14, 0);
      popPalletTable.add(pBlock);
    }
  }
  popPalletTable.position.set(3.1, 0.06, porchZStart + 0.5);
  frontWing.add(popPalletTable);

  // Red-roofed glass tabletop popcorn machine seated directly atop the stacked wood pallets (v3_21s.jpg, v3_25s.jpg!)
  const popStand = new THREE.Group();
  const popBase = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.34), new THREE.MeshStandardMaterial({ color: 0xcc4638, roughness: 0.44 })));
  popBase.position.y = 0.03;
  popStand.add(popBase);
  const popGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.38, 0.3),
    new THREE.MeshPhysicalMaterial({ color: 0xf4f7fb, roughness: 0.08, transparent: true, opacity: 0.38 })
  );
  popGlass.position.y = 0.24;
  popStand.add(popGlass);
  for (const px of [-0.165, 0.165]) {
    for (const pz of [-0.145, 0.145]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 6), new THREE.MeshStandardMaterial({ color: 0xc9a354, roughness: 0.35, metalness: 0.65 }));
      post.position.set(px, 0.24, pz);
      popStand.add(post);
    }
  }
  const popKettle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.09, 10), silverMetalMat);
  popKettle.position.y = 0.27;
  popStand.add(popKettle);
  const popTop = addShadow(new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.27, 0.14, 4),
    new THREE.MeshStandardMaterial({ color: 0xcc4638, roughness: 0.42 })
  ));
  popTop.rotation.y = Math.PI / 4;
  popTop.position.y = 0.49;
  popStand.add(popTop);
  const popGoldBand = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.028, 0.35), new THREE.MeshStandardMaterial({ color: 0xd2ac52, roughness: 0.35, metalness: 0.65 }));
  popGoldBand.position.y = 0.435;
  popStand.add(popGoldBand);
  for (const sx of [-0.07, 0.07]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.022, 0.022), darkMetalMat);
    sw.position.set(sx, 0.43, 0.185);
    popStand.add(sw);
  }
  const popCord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.55, 0.02),
    new THREE.Vector3(0.16, 0.5, 0.14),
    new THREE.Vector3(0.17, 0.34, 0.18),
  ]), 10, 0.006, 5, false), darkMetalMat);
  popStand.add(popCord);
  popStand.position.set(3.18, 0.37, porchZStart + 0.52);
  frontWing.add(popStand);

  // Small autumn pumpkins clustered on pavers beside the pallet corner & copper rain chain (v3_02s.jpg, v3_21s.jpg!)
  for (const [px, pz, pr, col] of [
    [3.56, porchZStart + 0.22, 0.14, 0xd88836],
    [3.62, porchZStart + 0.42, 0.1, 0xc76d2e],
    [3.58, porchZStart + 0.78, 0.13, 0xe4dcc8],
  ]) {
    const pk = addShadow(new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })));
    pk.scale.set(1.12, 0.76, 1.12);
    pk.position.set(px, 0.05 + pr * 0.72, pz);
    frontWing.add(pk);
  }

  // White 5-gallon round bucket tucked outside the stepped-out garage corner & sage-green planter pot on right gravel shoulder (v3_05s.jpg!)
  const walkWhiteBucket = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.135, 0.34, 12), trimMat));
  walkWhiteBucket.position.set(4.04, 0.17, porchZEnd - 0.22);
  frontWing.add(walkWhiteBucket);
  const gravelSagePot = addShadow(new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0x6f7c6c, roughness: 0.84 })
  ));
  gravelSagePot.position.set(6.92, 0.14, 13.8);
  exportRoot.add(gravelSagePot);

  const porchLight = new THREE.PointLight(0xfff0d4, 0.78, 14, 1.4);
  porchLight.position.set(1.4, 2.85, porchCz);
  frontWing.add(porchLight);
  eveningPointLights.push({ light: porchLight, maxIntensity: 3.4 });

  // D) Enclosed Front Garage Volume (z = 11.7 .. 16.5 [4.8m deep], x = -4.8 .. +4.45 with real +0.85m North step-out!)
  const encGarDepth = wingZEnd - porchZEnd; // 4.80m
  const encGarZ = porchZEnd + encGarDepth / 2; // 14.10
  const garageBox = createWorldTiledBox(garW, garH, encGarDepth, sidingMat, 2.35, 2.35);
  garageBox.position.set(garCx, garH / 2, encGarZ);
  frontWing.add(garageBox);
  // Real stepped-out North (+X) garage bay (x = +3.60 .. +4.45) with sloped top matching the continuous 17.3° roof pitch (v3_05s.jpg!)
  const stepBayShape = new THREE.Shape();
  stepBayShape.moveTo(3.58, 0);
  stepBayShape.lineTo(garStepMaxX, 0);
  stepBayShape.lineTo(garStepMaxX, garStepEaveH);
  stepBayShape.lineTo(3.58, garH);
  stepBayShape.closePath();
  const stepBayGeo = new THREE.ExtrudeGeometry(stepBayShape, { depth: encGarDepth, bevelEnabled: false });
  const sbPos = stepBayGeo.attributes.position;
  const sbNrm = stepBayGeo.attributes.normal;
  const sbUv = stepBayGeo.attributes.uv;
  for (let i = 0; i < sbPos.count; i++) {
    const vx = sbPos.getX(i), vy = sbPos.getY(i), vz = sbPos.getZ(i);
    const nx = Math.abs(sbNrm.getX(i));
    sbUv.setXY(i, (nx > 0.5 ? vz : vx) / 2.35, vy / 2.35);
  }
  sbUv.needsUpdate = true;
  const stepBayMesh = addShadow(new THREE.Mesh(stepBayGeo, sidingMat));
  stepBayMesh.position.z = porchZEnd;
  frontWing.add(stepBayMesh);
  // Crisp white corner trim boards framing the garage step-out & front corners (v3_05s.jpg!)
  for (const [cx, cz, ch] of [
    [3.6, porchZEnd, garH],
    [garStepMaxX, porchZEnd, garStepEaveH],
    [garStepMaxX, wingZEnd, garStepEaveH],
    [-4.8, wingZEnd, garH],
  ]) {
    const cTrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, ch, 0.11), trimMat));
    cTrim.position.set(cx, ch / 2, cz);
    frontWing.add(cTrim);
  }
  addCollider(-4.8, garStepMaxX, porchZEnd, wingZEnd, 6);
  minimapFeatures.push({ type: 'garage', x: (-4.8 + garStepMaxX) / 2, z: encGarZ, w: garW + garStepOut, d: encGarDepth });

  // E) Front Gable Triangle & Seamless Split-Eave Continuous-Slope Gable Roof over Sunroom + Covered Porch + Stepped-Out Garage (v3_05s.jpg, aerial_grid.png!)
  const frontGable = createGablePrism(garW, garRise, 0.24, sidingMat, 2.35, 2.35);
  frontGable.position.set(garCx, garH, wingZEnd - 0.12);
  frontWing.add(frontGable);

  const frontRoof = new THREE.Group();
  const rThick = 0.18;
  const rEaveOv = 0.48;
  const rGableOvFront = 0.54;
  const rZ0 = wingZStart - 0.1; // 3.80
  const rZMid = porchZEnd; // 11.70 (exact garage step-out seam!)
  const rZ1 = wingZEnd + rGableOvFront; // 17.04
  const rFullLen = rZ1 - rZ0; // 13.24
  const rFullCz = (rZ0 + rZ1) / 2;
  const rDripMat = new THREE.MeshStandardMaterial({ color: 0x2c3037, roughness: 0.55, metalness: 0.35 });

  function addWingRoofSlope({ side, halfRun, zStart, zEnd, wallEdge, rafterSpace = 0.62, addFrontRake = false, addStepRake = false }) {
    const segLen = zEnd - zStart;
    const segCz = (zStart + zEnd) / 2;
    const drop = (halfRun - garW / 2) * slopeTan;
    const totalRise = garRise + drop;
    const slopeLen = Math.hypot(halfRun, totalRise);
    const midX = garCx + side * (halfRun / 2);
    const midY = garH + garRise - totalRise / 2;

    const slab = createWorldTiledBox(slopeLen, rThick, segLen, roofMat, 1.85, 1.85);
    slab.position.set(midX, midY + rThick / 2, segCz);
    slab.rotation.z = -side * porchSlopeAngle;
    frontRoof.add(slab);

    const underDeck = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.04, 0.035, segLen - 0.04), soffitMat || trimMat),
      false,
      true
    );
    underDeck.position.set(midX, midY - 0.015, segCz);
    underDeck.rotation.z = -side * porchSlopeAngle;
    frontRoof.add(underDeck);

    // Exposed white painted rafter tails under eave overhang
    const tailCount = Math.max(3, Math.floor(segLen / rafterSpace));
    const tailLen = rEaveOv + 0.18;
    const tailGeo = new THREE.BoxGeometry(tailLen, 0.12, 0.055);
    const eaveY = garH + garRise - halfRun * slopeTan;
    const wallY = garH + garRise - wallEdge * slopeTan;
    for (let i = 0; i <= tailCount; i++) {
      const rz = zStart + 0.18 + ((segLen - 0.36) * i) / tailCount;
      const tail = new THREE.Mesh(tailGeo, trimMat);
      tail.position.set(garCx + side * (wallEdge + rEaveOv * 0.48), (wallY + eaveY) / 2 - 0.07, rz);
      tail.rotation.z = -side * porchSlopeAngle;
      frontRoof.add(tail);
    }

    // Crisp outer white eave fascia, dark drip flashing & aluminum rain gutter
    const fascia = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.19, segLen + 0.04), trimMat));
    fascia.position.set(garCx + side * (halfRun + 0.01), eaveY - 0.01, segCz);
    frontRoof.add(fascia);
    const eaveDrip = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.032, segLen + 0.06), rDripMat);
    eaveDrip.position.set(garCx + side * (halfRun + 0.014), eaveY + 0.088, segCz);
    frontRoof.add(eaveDrip);
    const gutter = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, segLen + 0.06), gutterMat));
    gutter.position.set(garCx + side * (halfRun + 0.085), eaveY - 0.01, segCz);
    frontRoof.add(gutter);
    for (const ez of [zStart - 0.03, zEnd + 0.03]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.112, 0.025), gutterMat);
      cap.position.set(garCx + side * (halfRun + 0.085), eaveY - 0.01, ez);
      frontRoof.add(cap);
    }

    if (addFrontRake) {
      const rake = addShadow(new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.06, 0.18, 0.055), trimMat));
      rake.position.set(midX, midY + 0.01, zEnd + 0.01);
      rake.rotation.z = -side * porchSlopeAngle;
      frontRoof.add(rake);
      const rDrip = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.08, 0.032, 0.065), rDripMat);
      rDrip.position.set(midX, midY + 0.105, zEnd + 0.015);
      rDrip.rotation.z = -side * porchSlopeAngle;
      frontRoof.add(rDrip);
    }
    if (addStepRake) {
      // Crisp exposed white rake bargeboard where garage roof steps out +0.85m past the porch eave (v3_05s.jpg!)
      const stepSpan = garStepOut;
      const stepSlopeLen = Math.hypot(stepSpan, stepSpan * slopeTan);
      const stepMidX = 3.6 + rEaveOv + stepSpan / 2;
      const stepMidY = garH + garRise - (stepMidX - garCx) * slopeTan;
      const stepRake = addShadow(new THREE.Mesh(new THREE.BoxGeometry(stepSlopeLen + 0.06, 0.18, 0.055), trimMat));
      stepRake.position.set(stepMidX, stepMidY + 0.01, zStart - 0.01);
      stepRake.rotation.z = -porchSlopeAngle;
      frontRoof.add(stepRake);
      const stepDrip = new THREE.Mesh(new THREE.BoxGeometry(stepSlopeLen + 0.08, 0.032, 0.065), rDripMat);
      stepDrip.position.set(stepMidX, stepMidY + 0.105, zStart - 0.015);
      stepDrip.rotation.z = -porchSlopeAngle;
      frontRoof.add(stepDrip);
    }
  }

  // 1) Continuous South (-X) roof slope all the way from sunroom to front garage gable
  addWingRoofSlope({ side: -1, halfRun: garW / 2 + rEaveOv, zStart: rZ0, zEnd: rZ1, wallEdge: garW / 2, addFrontRake: true });
  // 2) North (+X) Sunroom & Covered Porch roof slope (z = 3.80 .. 11.70)
  addWingRoofSlope({ side: 1, halfRun: garW / 2 + rEaveOv, zStart: rZ0, zEnd: rZMid, wallEdge: garW / 2 });
  // 3) North (+X) Stepped-Out Garage roof slope extending +0.85m further at exact same pitch (z = 11.70 .. 17.04)
  addWingRoofSlope({ side: 1, halfRun: garW / 2 + garStepOut + rEaveOv, zStart: rZMid, zEnd: rZ1, wallEdge: garW / 2 + garStepOut, addFrontRake: true, addStepRake: true });
  // Continuous ridge cap spanning the entire 1-story wing
  const wingRidgeCap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, rFullLen + 0.06), roofMat));
  wingRidgeCap.position.set(garCx, garH + garRise + rThick * 0.55, rFullCz);
  frontRoof.add(wingRidgeCap);
  frontWing.add(frontRoof);

  // Twin Bubble-Dome Skylights straddling the 1-story wing ridge directly over the spacious Covered Lounge Porch (aerial_grid.png!)
  const skylightDomeMat = new THREE.MeshPhysicalMaterial({ color: 0xecf3f9, roughness: 0.14, metalness: 0.06, transparent: true, opacity: 0.88 });
  const skylightSpecs = [
    { x: garCx - 1.9, y: garH + (garW / 2 - 1.9) * slopeTan + 0.14, z: porchCz, rz: porchSlopeAngle },
    { x: 1.05, y: garH + (3.6 - 1.05) * slopeTan + 0.14, z: porchCz, rz: -porchSlopeAngle },
  ];
  for (const sk of skylightSpecs) {
    const skGrp = new THREE.Group();
    skGrp.position.set(sk.x, sk.y, sk.z);
    skGrp.rotation.z = sk.rz;
    skGrp.add(addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 1.32), trimMat)));
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), skylightDomeMat);
    bubble.scale.set(0.86, 0.44, 1.06);
    bubble.position.y = 0.05;
    skGrp.add(bubble);
    frontWing.add(skGrp);
  }

  // Sunroom-corner white downspout elbowing off the sunroom eave gutter down the post between covered porch & 3 sunroom windows (v3_02s.jpg, v3_21s.jpg!)
  const sunDsElbow = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.08), gutterMat));
  sunDsElbow.position.set(3.86, garH - 0.18, porchZStart + 0.02);
  sunDsElbow.rotation.z = 0.42;
  frontWing.add(sunDsElbow);
  const sunDsPipe = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.08), gutterMat));
  sunDsPipe.position.set(3.66, 1.32, porchZStart + 0.02);
  frontWing.add(sunDsPipe);

  const chimney = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.08, 12), darkMetalMat));
  chimney.position.set(garCx + 0.65, garH + garRise + 0.34, 5.4);
  frontWing.add(chimney);
  const chimneyCap = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 12), darkMetalMat));
  chimneyCap.position.set(garCx + 0.65, garH + garRise + 0.88, 5.4);
  frontWing.add(chimneyCap);
  for (const [vx, vz] of [[-2.5, 5.2], [-2.1, 8.8]]) {
    const ventPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), darkMetalMat);
    ventPipe.position.set(vx, garH + 1.0, vz);
    frontWing.add(ventPipe);
  }

  // --- FRONT GARAGE FACADE DETAILS (z = wingZEnd = 16.5, centered nicely across the stepped-out garage face!) ---
  const garDoorCx = -0.25;
  const garageDoor = createGarageDoor({
    width: 4.88,
    height: 2.15,
    doorMat: garageDoorMat,
    trimMat,
    glassMat,
    glowMat: windowGlowMat,
  });
  garageDoor.position.set(garDoorCx, 0, wingZEnd + 0.01);
  frontWing.add(garageDoor);

  const plaqueTex = texLoader.load('assets/textures/roses_plaque.jpg');
  plaqueTex.colorSpace = THREE.SRGBColorSpace;
  const signPlaque = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.29, 0.045),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.65 })
  ));
  signPlaque.position.set(garDoorCx, 2.48, wingZEnd + 0.04);
  frontWing.add(signPlaque);

  const wreathPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.56),
    new THREE.MeshStandardMaterial({ map: createHeartWreathTexture(), transparent: true, alphaTest: 0.25, roughness: 0.88 })
  );
  wreathPlane.position.set(-3.72, 1.78, wingZEnd + 0.035);
  frontWing.add(wreathPlane);

  const dragonflyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.62),
    new THREE.MeshStandardMaterial({ map: createDragonflyTexture(), transparent: true, alphaTest: 0.2, roughness: 0.45, metalness: 0.5 })
  );
  dragonflyPlane.position.set(3.2, 1.82, wingZEnd + 0.035);
  frontWing.add(dragonflyPlane);

  const numCanvas = document.createElement('canvas');
  numCanvas.width = 96;
  numCanvas.height = 256;
  const nctx = numCanvas.getContext('2d');
  nctx.fillStyle = '#f1f3f5';
  nctx.fillRect(0, 0, 96, 256);
  nctx.fillStyle = '#1b1e23';
  nctx.font = '700 68px system-ui, sans-serif';
  nctx.textAlign = 'center';
  nctx.textBaseline = 'middle';
  nctx.fillText('1', 48, 52);
  nctx.fillText('2', 48, 128);
  nctx.fillText('0', 48, 204);
  const numTex = new THREE.CanvasTexture(numCanvas);
  numTex.colorSpace = THREE.SRGBColorSpace;
  const numPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.56, 0.03),
    new THREE.MeshStandardMaterial({ map: numTex, roughness: 0.5 })
  );
  // Vertical "1 2 0" numbers mounted cleanly on the front-right stepped-out corner trim!
  numPlaque.position.set(garStepMaxX - 0.14, 1.68, wingZEnd + 0.035);
  frontWing.add(numPlaque);

  const charger = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.11), powerwallSideMat));
  charger.position.set(3.35, 1.15, wingZEnd + 0.06);
  frontWing.add(charger);
  const extOutlet = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.07), trimMat));
  extOutlet.position.set(2.92, 1.18, wingZEnd + 0.04);
  frontWing.add(extOutlet);
  const garRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.18, 6), trimMat);
  garRod.position.set(3.98, 0.58, wingZEnd + 0.16);
  garRod.rotation.z = 0.14;
  frontWing.add(garRod);
  const garKeypad = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.05), darkMetalMat));
  garKeypad.position.set(-2.95, 1.48, wingZEnd + 0.03);
  frontWing.add(garKeypad);
  const leftEvCharger = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.12), darkMetalMat));
  leftEvCharger.position.set(-3.58, 1.24, wingZEnd + 0.06);
  frontWing.add(leftEvCharger);
  const leftEvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.1), new THREE.MeshStandardMaterial({ color: 0x3ea85a, emissive: 0x226634, emissiveIntensity: 0.4 }));
  leftEvScreen.position.set(-3.58, 1.29, wingZEnd + 0.125);
  frontWing.add(leftEvScreen);
  // Blue wheeled curbside recycling tote parked beside the left front garage corner with lid propped open by tall cardboard slab (v3_100s.jpg!)
  const recycleBin = new THREE.Group();
  const recycleBlueMat = new THREE.MeshStandardMaterial({ color: 0x2a66a8, roughness: 0.52 });
  const rBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.62), recycleBlueMat));
  rBody.position.y = 0.48;
  recycleBin.add(rBody);
  const rLid = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.66), recycleBlueMat));
  rLid.position.set(0, 1.08, -0.14);
  rLid.rotation.x = -0.52;
  recycleBin.add(rLid);
  const rCardboard = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.92, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xb29e7d, roughness: 0.9 })
  ));
  rCardboard.position.set(0.08, 1.12, 0.06);
  rCardboard.rotation.z = -0.14;
  recycleBin.add(rCardboard);
  for (const wx of [-0.29, 0.29]) {
    const rWhl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), darkMetalMat);
    rWhl.rotation.z = Math.PI / 2;
    rWhl.position.set(wx, 0.1, -0.22);
    recycleBin.add(rWhl);
  }
  recycleBin.position.set(-4.22, 0, wingZEnd + 0.42);
  frontWing.add(recycleBin);
  addCollider(-4.55, -3.88, wingZEnd + 0.08, wingZEnd + 0.78, 1.1);
  // Twin-head white motion-sensor floodlight centered under front garage gable peak
  const floodBase = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), trimMat));
  floodBase.rotation.x = Math.PI / 2;
  floodBase.position.set(garCx, 3.82, wingZEnd + 0.03);
  frontWing.add(floodBase);
  for (const fx of [-0.14, 0.14]) {
    const fHead = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.12, 10), trimMat));
    fHead.rotation.x = Math.PI / 2 + 0.35;
    fHead.rotation.z = fx > 0 ? -0.42 : 0.42;
    fHead.position.set(garCx + fx, 3.82, wingZEnd + 0.09);
    frontWing.add(fHead);
  }
  // White security camera tucked under far-left front garage eave + rear-left corner camera
  const frontCam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.11, 8), trimMat);
  frontCam.rotation.x = Math.PI / 2 + 0.25;
  frontCam.position.set(-4.98, 2.74, wingZEnd + 0.16);
  frontWing.add(frontCam);
  const rearCam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.11, 8), trimMat);
  rearCam.rotation.x = Math.PI / 2 - 0.25;
  rearCam.position.set(-4.92, 2.55, -mainD / 2 - 0.1);
  houseGroup.add(rearCam);
  // White curved right-front garage downspout angled from stepped-out eave gutter onto right corner beside "1 2 0"
  const garDsUpper = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.62, 0.075), gutterMat));
  garDsUpper.position.set(garStepMaxX + 0.22, garStepEaveH - 0.24, wingZEnd + 0.04);
  garDsUpper.rotation.z = -0.78;
  frontWing.add(garDsUpper);
  const garDsVert = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.15, 0.075), gutterMat));
  garDsVert.position.set(garStepMaxX + 0.02, 1.1, wingZEnd + 0.04);
  frontWing.add(garDsVert);
  for (const sy of [0.48, 1.24, 1.96]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.1), gutterMat);
    strap.position.set(garStepMaxX + 0.02, sy, wingZEnd + 0.04);
    frontWing.add(strap);
  }
  const garDsShoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.085), gutterMat);
  garDsShoe.position.set(garStepMaxX + 0.12, 0.08, wingZEnd + 0.04);
  garDsShoe.rotation.z = -0.28;
  frontWing.add(garDsShoe);

  // Tesla charging cable snaking across the pavers and plugging straight into the left-rear taillight port
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.35, 0.98, wingZEnd + 0.08),
    new THREE.Vector3(3.02, 0.08, wingZEnd + 0.65),
    new THREE.Vector3(2.3, 0.035, 17.15),
    new THREE.Vector3(1.9, 0.14, 17.46),
    new THREE.Vector3(1.77, 0.85, 17.64),
  ]);
  exportRoot.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 24, 0.018, 6, false), darkMetalMat));

  const frontLight = new THREE.PointLight(0xffd49a, 0.15, 16, 1.4);
  frontLight.position.set(garCx, 3.7, wingZEnd + 0.8);
  frontWing.add(frontLight);
  eveningPointLights.push({ light: frontLight, maxIntensity: 3.6 });

  // Garage Side Windows (Left -X and stepped-out Right +X wall at x = 4.46, v3_05s.jpg!)
  placeWindow(frontWing, { w: 1.65, h: 0.62, cols: 2, rows: 1 }, -4.81, 2.28, 5.4, -Math.PI / 2);
  placeWindow(frontWing, { w: 0.68, h: 1.02, cols: 2, rows: 1 }, -4.81, 1.86, 9.4, -Math.PI / 2);
  placeWindow(frontWing, { w: 1.42, h: 0.96, cols: 2, rows: 1 }, -4.81, 1.82, 14.1, -Math.PI / 2);
  placeWindow(frontWing, { w: 1.35, h: 0.92, cols: 2, rows: 1 }, garStepMaxX + 0.01, 1.66, 14.1, Math.PI / 2);
  // Left-wing corner white downspout elbowing from South eave gutter (-5.26) onto left garage corner (-4.84, z=4.08)
  const leftWingDsElbow = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.08), gutterMat));
  leftWingDsElbow.position.set(-5.05, garH - 0.16, 4.08);
  leftWingDsElbow.rotation.z = -0.38;
  frontWing.add(leftWingDsElbow);
  const leftWingDsPipe = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.48, 0.08), gutterMat));
  leftWingDsPipe.position.set(-4.84, 1.26, 4.08);
  frontWing.add(leftWingDsPipe);

  // Cafe String Lights with realistic black drop-cord stems & Edison bulb sockets cleanly following the stepped-out garage eave (v3_05s.jpg!)
  const socketMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.78 });
  function addStringLightLine(p1, p2, count = 9, sag = 0.18) {
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = THREE.MathUtils.lerp(p1[0], p2[0], t);
      const y = THREE.MathUtils.lerp(p1[1], p2[1], t) - Math.sin(t * Math.PI) * sag;
      const z = THREE.MathUtils.lerp(p1[2], p2[2], t);
      pts.push(new THREE.Vector3(x, y, z));
      if (i > 0 && i < count) {
        const dropCord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.065, 4), socketMat);
        dropCord.position.set(x, y - 0.032, z);
        exportRoot.add(dropCord);
        const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.038, 6), socketMat);
        socket.position.set(x, y - 0.078, z);
        exportRoot.add(socket);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 6, 6), stringBulbMat);
        bulb.scale.set(0.86, 1.24, 0.86);
        bulb.position.set(x, y - 0.122, z);
        exportRoot.add(bulb);
      }
    }
    exportRoot.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x181a1e })
    ));
  }

  addStringLightLine([-5.35, 2.6, wingZEnd + 0.54], [garCx, 4.22, wingZEnd + 0.54], 8, 0.05);
  addStringLightLine([garCx, 4.22, wingZEnd + 0.54], [garStepMaxX + 0.5, 2.38, wingZEnd + 0.54], 9, 0.05);
  addStringLightLine([-5.38, 2.58, 4.0], [-5.38, 2.58, wingZEnd + 0.4], 15, 0.04);
  addStringLightLine([4.12, 2.62, 4.0], [4.12, 2.62, porchZEnd], 10, 0.04);
  addStringLightLine([garStepMaxX + 0.5, 2.38, porchZEnd], [garStepMaxX + 0.5, 2.38, wingZEnd + 0.4], 7, 0.04);
  addStringLightLine([-4.8, 2.62, 6.2], [-8.58, 2.15, 4.2], 6, 0.22);
  addStringLightLine([-5.6, 2.95, 1.5], [-8.58, 2.45, -1.5], 6, 0.22);

  // =========================================================================
  // 7. TWO-PART SCULPTED VEHICLES IN DRIVEWAY (Tesla Model 3 & Nissan Rogue)
  // =========================================================================
  function createSculptedCar({ color, isSUV = false, plateText = '' }) {
    const car = new THREE.Group();
    // Rich automotive basecoat lacquer without grazing-angle white washout on vertical panels
    const paintMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.34,
      metalness: 0.28,
      envMapIntensity: 0.45,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.88 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x8b939e, roughness: 0.28, metalness: 0.78 });
    const rimDarkMat = new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.45, metalness: 0.6 });
    const carGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x131b26,
      roughness: 0.12,
      metalness: 0.18,
      reflectivity: 0.88,
      envMapIntensity: 0.72,
    });
    const grilleMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.68 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce2ea, roughness: 0.22, metalness: 0.88 });

    const wid = isSUV ? 1.82 : 1.85;
    const wheelR = isSUV ? 0.365 : 0.335;

    // Note: rotateY(+Math.PI/2) maps shape -X -> +Z (FRONT) and shape +X -> -Z (REAR)!
    const lowerProfile = new THREE.Shape();
    if (isSUV) {
      // Smooth aerodynamic Nissan Rogue crossover SUV lower body silhouette
      lowerProfile.moveTo(-2.14, 0.34);
      lowerProfile.quadraticCurveTo(-2.26, 0.56, -2.14, 0.84);  // curved front bumper & fascia
      lowerProfile.quadraticCurveTo(-1.82, 0.98, -1.16, 1.04);  // sculpted hood
      lowerProfile.lineTo(1.88, 1.06);                          // beltline to rear quarter
      lowerProfile.quadraticCurveTo(2.16, 1.04, 2.22, 0.76);    // sculpted rear tailgate
      lowerProfile.quadraticCurveTo(2.23, 0.44, 2.08, 0.36);    // curved rear bumper
      lowerProfile.lineTo(-2.14, 0.34);
    } else {
      // Sleek curved Tesla Model 3 aerodynamic lower body silhouette (f_04_038s.jpg!)
      lowerProfile.moveTo(-2.22, 0.24);
      lowerProfile.quadraticCurveTo(-2.36, 0.42, -2.2, 0.62);   // low rounded Tesla nosecone
      lowerProfile.quadraticCurveTo(-1.76, 0.8, -1.08, 0.88);   // long sleek sloping hood
      lowerProfile.lineTo(1.52, 0.95);                          // clean beltline to rear haunch
      lowerProfile.quadraticCurveTo(2.08, 0.95, 2.24, 0.82);    // ducktail trunk lip
      lowerProfile.quadraticCurveTo(2.32, 0.54, 2.18, 0.28);    // curved rear bumper
      lowerProfile.lineTo(-2.22, 0.24);
    }

    const lowerGeo = new THREE.ExtrudeGeometry(lowerProfile, {
      depth: wid - 0.22,
      curveSegments: 14,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.08,
      bevelSegments: 5,
    });
    lowerGeo.translate(0, 0, -(wid - 0.22) / 2);
    lowerGeo.rotateY(Math.PI / 2);
    car.add(addShadow(new THREE.Mesh(lowerGeo, paintMat)));

    // Sculpted Greenhouse / Cabin with curved windshield & fastback roof arch
    const cabinProfile = new THREE.Shape();
    if (isSUV) {
      cabinProfile.moveTo(-1.14, 1.0);
      cabinProfile.quadraticCurveTo(-0.78, 1.38, -0.32, 1.56);  // raked SUV windshield
      cabinProfile.lineTo(1.26, 1.58);                          // long crossover roofline
      cabinProfile.quadraticCurveTo(1.74, 1.54, 1.98, 1.02);    // sloped rear hatch glass
      cabinProfile.lineTo(-1.14, 1.0);
    } else {
      cabinProfile.moveTo(-1.12, 0.84);
      cabinProfile.quadraticCurveTo(-0.56, 1.3, 0.06, 1.39);    // sleek curved Model 3 windshield
      cabinProfile.quadraticCurveTo(0.66, 1.42, 1.62, 0.94);    // iconic panoramic fastback glass arch
      cabinProfile.lineTo(1.62, 0.86);
      cabinProfile.lineTo(-1.12, 0.84);
    }
    const cabGeo = new THREE.ExtrudeGeometry(cabinProfile, {
      depth: wid - 0.44,
      curveSegments: 14,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.055,
      bevelSegments: 4,
    });
    cabGeo.translate(0, 0, -(wid - 0.44) / 2);
    cabGeo.rotateY(Math.PI / 2);
    car.add(addShadow(new THREE.Mesh(cabGeo, carGlassMat)));

    // Painted curved roof cap & A/C-pillar side trim rails framing the glass greenhouse
    if (isSUV) {
      const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.42, 0.055, 1.62), paintMat);
      roofPanel.position.set(0, 1.615, -0.44);
      car.add(roofPanel);
      // Rear black liftgate roof spoiler lip + rear wiper blade (f_04_038s.jpg!)
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.36, 0.07, 0.22), paintMat);
      spoiler.position.set(0, 1.56, -1.82);
      spoiler.rotation.x = 0.14;
      car.add(spoiler);
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.02), grilleMat);
      wiper.position.set(0.12, 1.15, -2.01);
      wiper.rotation.z = 0.08;
      car.add(wiper);
      // Silver roof rails
      for (const rx of [-0.58, 0.58]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 1.66), chromeMat);
        rail.position.set(rx, 1.665, -0.42);
        car.add(rail);
      }
      // Chrome rear Nissan circular emblem + rear bumper diffuser/silver skid garnish + tow hitch (f_04_038s.jpg!)
      const nBadge = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 6, 16), chromeMat);
      nBadge.position.set(0, 0.97, -2.255);
      car.add(nBadge);
      const nBar = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.025, 0.02), chromeMat);
      nBar.position.set(0, 0.97, -2.26);
      car.add(nBar);
      const rearSkid = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.68, 0.15, 0.08), grilleMat);
      rearSkid.position.set(0, 0.44, -2.285);
      car.add(rearSkid);
      const silverSkid = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.48, 0.055, 0.03), rimMat);
      silverSkid.position.set(0, 0.41, -2.322);
      car.add(silverSkid);
      const hitch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.09), grilleMat);
      hitch.position.set(0, 0.30, -2.29);
      car.add(hitch);
    } else {
      // Tesla Model 3 curved painted A-to-C pillar roof arches + authentic pre-refresh bright chrome side-window surround trim & fender side-repeater cameras (v3_95s.jpg!)
      for (const trimSign of [-1, 1]) {
        const archX = trimSign * (wid / 2 - 0.125);
        const archCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(archX, 0.90, 1.06),
          new THREE.Vector3(archX, 1.91, -0.12),
          new THREE.Vector3(archX, 0.98, -1.56)
        );
        car.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 18, 0.032, 6, false), paintMat));
        const chromeX = trimSign * (wid / 2 - 0.095);
        const winChromeArch = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(chromeX, 0.94, 0.92),
          new THREE.Vector3(chromeX, 1.80, -0.08),
          new THREE.Vector3(chromeX, 0.97, -1.36)
        );
        car.add(new THREE.Mesh(new THREE.TubeGeometry(winChromeArch, 16, 0.015, 5, false), chromeMat));
        const beltChrome = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 2.26), chromeMat);
        beltChrome.position.set(trimSign * (wid / 2 - 0.02), 0.94, -0.22);
        car.add(beltChrome);
        // Sculpted chrome & black front-fender side-repeater autopilot camera badge (v3_95s.jpg!)
        const camBadge = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.042, 0.14), chromeMat);
        camBadge.position.set(trimSign * (wid / 2 + 0.01), 0.74, 0.88);
        car.add(camBadge);
        const camLens = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.045), grilleMat);
        camLens.position.set(trimSign * (wid / 2 + 0.012), 0.74, 0.86);
        car.add(camLens);
      }
      // Silver Tesla "T" nose badge seated cleanly flush on top of the bevelled front hood + rear trunk "T" badge + open left-rear charging port flap & CA HOV decal (f_32_290s.jpg!)
      const tBadge = new THREE.Group();
      const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.016, 0.022), chromeMat);
      tTop.position.set(0, 0, -0.042);
      tBadge.add(tTop);
      const tStem = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.016, 0.095), chromeMat);
      tStem.position.set(0, 0, 0.008);
      tBadge.add(tStem);
      tBadge.position.set(0, 0.742, 2.155);
      tBadge.rotation.x = 0.38;
      car.add(tBadge);
      const rearT = tBadge.clone();
      rearT.position.set(0, 0.87, -2.31);
      rearT.rotation.set(Math.PI / 2, 0, 0);
      car.add(rearT);
      // Open black left-rear charging port flap (+X = driver side when front is +Z!) + plugged-in black connector handle (f_32_290s.jpg!)
      const portHousing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.14), grilleMat);
      portHousing.position.set(wid / 2 - 0.02, 0.86, -2.02);
      car.add(portHousing);
      const portFlap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.14), paintMat);
      portFlap.position.set(wid / 2 + 0.03, 0.94, -2.02);
      portFlap.rotation.z = 0.35;
      car.add(portFlap);
      const plugHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.15, 8), grilleMat);
      plugHandle.rotation.z = Math.PI / 2 + 0.25;
      plugHandle.position.set(wid / 2 + 0.065, 0.84, -2.02);
      car.add(plugHandle);
      // Small oval California HOV clean-air decal on left rear quarter bumper (f_32_290s.jpg!)
      const hovDecal = new THREE.Mesh(new THREE.CircleGeometry(0.048, 10), new THREE.MeshStandardMaterial({ color: 0xb68b86, roughness: 0.45 }));
      hovDecal.rotation.y = Math.PI / 2;
      hovDecal.scale.set(1.35, 0.75, 1);
      hovDecal.position.set(wid / 2 + 0.012, 0.46, -1.86);
      car.add(hovDecal);
    }

    // Dark lower rocker cladding, wheel-arch brow trim & chrome side door handles (v3_95s.jpg!)
    for (const sx of [-wid / 2 + 0.01, wid / 2 - 0.01]) {
      const rocker = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 2.18), grilleMat);
      rocker.position.set(sx, isSUV ? 0.34 : 0.25, 0);
      car.add(rocker);
      for (const hz of [-0.52, 0.32]) {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.032, 0.16), chromeMat);
        handle.position.set(sx + (sx > 0 ? 0.025 : -0.025), isSUV ? 0.94 : 0.8, hz);
        car.add(handle);
      }
    }

    // Sleek lower front air intake grille (positioned cleanly outside ExtrudeGeometry bevelSize=0.08)
    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.56, isSUV ? 0.18 : 0.115, 0.09), grilleMat);
    frontGrille.position.set(0, isSUV ? 0.62 : 0.34, isSUV ? 2.29 : 2.345);
    car.add(frontGrille);

    // Crisp California License Plate (e.g. "7MMA279" on Rogue from f_04_038s.jpg & "8FRZ710" on Tesla from f_32_290s.jpg!)
    let plateMat = trimMat;
    if (plateText) {
      const pc = document.createElement('canvas');
      pc.width = 192; pc.height = 96;
      const pctx = pc.getContext('2d');
      pctx.fillStyle = '#f4f6f9';
      pctx.fillRect(0, 0, 192, 96);
      pctx.strokeStyle = '#8b95a5';
      pctx.lineWidth = 5;
      pctx.strokeRect(2.5, 2.5, 187, 91);
      pctx.fillStyle = '#b42a2a';
      pctx.font = 'italic 700 20px Georgia, serif';
      pctx.textAlign = 'center';
      pctx.fillText('California', 96, 26);
      pctx.fillStyle = '#182850';
      pctx.font = '700 36px ui-monospace, monospace';
      pctx.fillText(plateText, 96, 70);
      const pTex = new THREE.CanvasTexture(pc);
      pTex.colorSpace = THREE.SRGBColorSpace;
      plateMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.45 });
    }
    const plateZ = isSUV ? -2.318 : -2.35;
    const plateY = isSUV ? 0.72 : 0.61;
    const plateBezel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.19, 0.022), grilleMat);
    plateBezel.position.set(0, plateY, plateZ + 0.008);
    car.add(plateBezel);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.165, 0.026), plateMat);
    plate.position.set(0, plateY, plateZ);
    if (plateText) plate.rotation.y = Math.PI; // face -Z rear cleanly left-to-right!
    car.add(plate);

    // Sculpted side mirrors
    for (const sx of [-wid / 2 - 0.08, wid / 2 + 0.08]) {
      const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), paintMat);
      mirror.scale.set(1.25, 0.68, 0.9);
      mirror.position.set(sx, isSUV ? 1.08 : 0.94, 0.48);
      car.add(mirror);
    }

    // 4 Realistic Wheels with dark wheel-well recesses & 5-spoke / Model 3 Aero wheel covers (f_32_290s.jpg!)
    for (const wx of [-wid / 2 + 0.04, wid / 2 - 0.04]) {
      for (const wz of [-1.36, 1.36]) {
        const well = new THREE.Mesh(new THREE.CylinderGeometry(wheelR + 0.055, wheelR + 0.055, 0.18, 16), grilleMat);
        well.rotation.z = Math.PI / 2;
        well.position.set(wx * 0.93, wheelR + 0.02, wz);
        car.add(well);
        const tire = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.23, 20), tireMat));
        tire.rotation.z = Math.PI / 2;
        tire.position.set(wx, wheelR, wz);
        car.add(tire);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.66, wheelR * 0.66, 0.245, 16), isSUV ? rimMat : rimDarkMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, wheelR, wz);
        car.add(rim);
        // 5 sculpted turbine aero blades (Tesla) or alloy spokes (Rogue)
        const spokeSide = wx > 0 ? wx + 0.125 : wx - 0.125;
        for (let sp = 0; sp < 5; sp++) {
          const ang = (sp / 5) * Math.PI * 2;
          const spoke = new THREE.Mesh(
            new THREE.BoxGeometry(0.014, wheelR * 0.54, isSUV ? 0.036 : 0.068),
            isSUV ? chromeMat : new THREE.MeshStandardMaterial({ color: 0x454a52, roughness: 0.42, metalness: 0.55 })
          );
          spoke.position.set(spokeSide, wheelR + Math.cos(ang) * wheelR * 0.3, wz + Math.sin(ang) * wheelR * 0.3);
          spoke.rotation.x = ang;
          car.add(spoke);
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.2, wheelR * 0.2, 0.262, 10), isSUV ? chromeMat : rimDarkMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(wx, wheelR, wz);
        car.add(hub);
      }
    }

    // Swept sculpted LED Headlights (with dark housing surround) & Wrap-Around Crimson Taillights
    const headMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0xdce8ff, emissiveIntensity: 0.45, roughness: 0.16 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xb81a24, emissive: 0x8c1018, emissiveIntensity: 0.45, roughness: 0.22 });
    for (const side of [-1, 1]) {
      const lx = side * wid * 0.34;
      const hlWrap = new THREE.Group();
      const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.45, isSUV ? 0.13 : 0.11, 0.22), grilleMat);
      hlWrap.add(hlHousing);
      const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.41, isSUV ? 0.095 : 0.075, 0.235), headMat);
      hlLens.position.z = 0.008;
      hlWrap.add(hlLens);
      hlWrap.position.set(lx, isSUV ? 0.82 : 0.65, isSUV ? 2.22 : 2.21);
      hlWrap.rotation.x = isSUV ? -0.1 : -0.3;
      hlWrap.rotation.y = side * -0.26;
      hlWrap.rotation.z = side * 0.09;
      car.add(hlWrap);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, isSUV ? 0.14 : 0.1, 0.14), tailMat);
      tl.position.set(lx, isSUV ? 0.94 : 0.84, isSUV ? -2.21 : -2.27);
      tl.rotation.y = side * 0.18;
      car.add(tl);
    }
    return car;
  }

  const tesla = createSculptedCar({ color: 0x751a24, isSUV: false, plateText: '8FRZ710' });
  tesla.position.set(0.95, 0.01, 19.7);
  tesla.rotation.y = 0.08;
  exportRoot.add(tesla);
  addContactShadow(0.95, 0.025, 19.7, 2.35, 5.1);
  addCollider(-0.1, 2.0, 17.3, 22.1, 2.0);

  const nissan = createSculptedCar({ color: 0x30353d, isSUV: true, plateText: '7MMA279' });
  nissan.position.set(-2.55, 0.01, 19.75);
  nissan.rotation.y = Math.PI - 0.03;
  exportRoot.add(nissan);
  addContactShadow(-2.55, 0.025, 19.75, 2.35, 5.0);
  addCollider(-3.6, -1.5, 17.4, 22.2, 2.0);

  // 3 GreenWaste wheeled bins (green compost, blue recycle, grey trash) with hinged lids, rear wheels & white "greenwaste" decal (f_00_002s.jpg, d_03_043s.jpg!)
  const gwCanvas = document.createElement('canvas');
  gwCanvas.width = 160; gwCanvas.height = 96;
  const gwCtx = gwCanvas.getContext('2d');
  gwCtx.clearRect(0, 0, 160, 96);
  gwCtx.fillStyle = 'rgba(242,246,248,0.88)';
  for (let ray = 0; ray < 7; ray++) {
    const a = -Math.PI + (ray / 6) * Math.PI;
    gwCtx.beginPath();
    gwCtx.ellipse(80 + Math.cos(a) * 18, 30 + Math.sin(a) * 12, 9, 3.2, a, 0, Math.PI * 2);
    gwCtx.fill();
  }
  gwCtx.font = '700 22px system-ui, sans-serif';
  gwCtx.textAlign = 'center';
  gwCtx.fillText('greenwaste', 80, 56);
  gwCtx.font = '400 10px system-ui, sans-serif';
  gwCtx.fillText('a brighter shade of green', 80, 72);
  const gwTex = new THREE.CanvasTexture(gwCanvas);
  gwTex.colorSpace = THREE.SRGBColorSpace;
  const gwDecalMat = new THREE.MeshStandardMaterial({ map: gwTex, transparent: true, roughness: 0.7 });

  const binColors = [0x3d6d48, 0x365b84, 0x5c636b];
  for (let i = 0; i < 3; i++) {
    const bz = 22.15 + i * 0.95;
    const binGroup = new THREE.Group();
    const binMat = new THREE.MeshStandardMaterial({ color: binColors[i], roughness: 0.68 });
    const body = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.94, 0.62), binMat));
    body.position.y = 0.51;
    binGroup.add(body);
    const decalF = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), gwDecalMat);
    decalF.position.set(0, 0.68, 0.314);
    binGroup.add(decalF);
    const decalS = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), gwDecalMat);
    decalS.rotation.y = Math.PI / 2;
    decalS.position.set(0.284, 0.68, 0);
    binGroup.add(decalS);
    const lid = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.68), binMat));
    lid.position.set(0.01, 1.01, 0);
    binGroup.add(lid);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.54, 6), darkMetalMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(-0.33, 0.96, 0);
    binGroup.add(handle);
    for (const wz of [-0.26, 0.26]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), darkMetalMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(-0.24, 0.11, wz);
      binGroup.add(wheel);
    }
    binGroup.position.set(-5.95, 0.02, bz);
    exportRoot.add(binGroup);
    addContactShadow(-5.95, 0.025, bz, 0.85, 0.9);
  }
  // Yellow plastic board tucked beside green GreenWaste bin & white diamond-angled notice taped to wooden shed-alley gate (v3_95s.jpg, v3_100s.jpg!)
  const binYellowBoard = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.72, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xd6c848, roughness: 0.65 })
  ));
  binYellowBoard.position.set(-6.34, 0.38, 21.72);
  binYellowBoard.rotation.z = -0.1;
  exportRoot.add(binYellowBoard);
  const gateNotice = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.24), trimMat);
  gateNotice.position.set(-7.32, 1.18, 16.58);
  gateNotice.rotation.z = 0.42;
  exportRoot.add(gateNotice);

  // Cute small white 3-step wooden ladder + framed wall plaque + cluster of white-dome solar mushroom stakes along left driveway wall (hr_095s.jpg!)
  const stepLadder = new THREE.Group();
  for (const sx of [-0.21, 0.21]) {
    const stile = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.86, 0.05), trimMat));
    stile.position.set(sx, 0.43, 0);
    stepLadder.add(stile);
  }
  for (let rung = 0; rung < 3; rung++) {
    const step = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.12), trimMat));
    step.position.set(0, 0.18 + rung * 0.24, 0.03);
    stepLadder.add(step);
  }
  stepLadder.position.set(-6.45, 0.02, 21.25);
  stepLadder.rotation.y = Math.PI / 2;
  stepLadder.rotation.z = -0.14;
  exportRoot.add(stepLadder);
  const wallPlaque = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.54), new THREE.MeshStandardMaterial({ color: 0xb7b2a6, roughness: 0.82 })));
  wallPlaque.position.set(-6.58, 1.28, 21.25);
  exportRoot.add(wallPlaque);
  const mushDomeMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, emissive: 0xfff0c8, emissiveIntensity: 0.35, roughness: 0.35 });
  for (let m = 0; m < 8; m++) {
    const mz = 17.25 + (m % 4) * 0.36;
    const mx = -6.32 + Math.floor(m / 4) * 0.24;
    const mh = 0.55 + (m % 3) * 0.22;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, mh, 6), silverMetalMat);
    stem.position.set(mx, mh / 2, mz);
    exportRoot.add(stem);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mushDomeMat);
    dome.position.set(mx, mh, mz);
    exportRoot.add(dome);
  }

  // =========================================================================
  // 7B. FRONT-RIGHT DRIVEWAY INFLATABLE HOLIDAY DISPLAY (right in front of the Trailer & HERBS planter!
  //     Exact placement & companions from fe_30_280s.jpg, f_31_281s.jpg, d_22_285s.jpg, d_09_114s.jpg!)
  // =========================================================================
  const santaRed = new THREE.MeshStandardMaterial({ color: 0xcc2c2c, roughness: 0.48 });
  const santaWhite = new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.62 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x22242a, roughness: 0.55 });
  const dragonGreen = new THREE.MeshStandardMaterial({ color: 0x458b42, roughness: 0.52 });

  // 1) Tall (~2.45m) Inflatable Santa with cheerful bearded face, gold belt buckle & hugged teddy bear (road_sheet_0.jpg 22s-24s!)
  const santa = new THREE.Group();
  const goldBuckleMat = new THREE.MeshStandardMaterial({ color: 0xe2b644, roughness: 0.35, metalness: 0.65 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xe68c82, roughness: 0.68 });
  const teddyMat = new THREE.MeshStandardMaterial({ color: 0xb68452, roughness: 0.8 });
  const teddySnoutMat = new THREE.MeshStandardMaterial({ color: 0xe2c098, roughness: 0.8 });
  for (const bx of [-0.26, 0.26]) {
    const boot = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), bootMat));
    boot.scale.set(1.0, 0.72, 1.45);
    boot.position.set(bx, 0.2, 0.08);
    santa.add(boot);
  }
  const sLower = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.68, 16), santaRed));
  sLower.position.y = 0.72;
  santa.add(sLower);
  const sFurHem = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.53, 0.14, 16), santaWhite);
  sFurHem.position.y = 0.44;
  santa.add(sFurHem);
  const sBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.49, 0.15, 16), bootMat);
  sBelt.position.y = 1.08;
  santa.add(sBelt);
  const sBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.06), goldBuckleMat);
  sBuckle.position.set(0, 1.08, 0.47);
  santa.add(sBuckle);
  const sUpper = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.49, 16, 12), santaRed));
  sUpper.scale.set(1.0, 0.95, 0.96);
  sUpper.position.y = 1.4;
  santa.add(sUpper);
  // White front coat trim strip + red sleeved arms with white cuffs hugging the teddy bear
  const sCoatTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.65, 0.06), santaWhite);
  sCoatTrim.position.set(0, 1.38, 0.44);
  santa.add(sCoatTrim);
  for (const side of [-1, 1]) {
    const arm = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.56, 10), santaRed));
    arm.position.set(side * 0.4, 1.44, 0.24);
    arm.rotation.z = side * 0.58;
    arm.rotation.x = 0.72;
    santa.add(arm);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 6, 12), santaWhite);
    cuff.position.set(side * 0.26, 1.42, 0.44);
    cuff.rotation.y = side * 0.6;
    santa.add(cuff);
  }
  const sHead = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), new THREE.MeshStandardMaterial({ color: 0xf4cab0, roughness: 0.65 })));
  sHead.position.y = 1.96;
  santa.add(sHead);
  const sBeard = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), santaWhite);
  sBeard.scale.set(1.02, 1.15, 0.74);
  sBeard.position.set(0, 1.78, 0.18);
  santa.add(sBeard);
  // Mustache, nose, eyes & rosy cheeks
  for (const side of [-1, 1]) {
    const stache = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), santaWhite);
    stache.scale.set(1.35, 0.65, 0.75);
    stache.position.set(side * 0.085, 1.88, 0.28);
    santa.add(stache);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), bootMat);
    eye.position.set(side * 0.095, 2.0, 0.27);
    santa.add(eye);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), cheekMat);
    cheek.position.set(side * 0.145, 1.94, 0.24);
    santa.add(cheek);
  }
  const sNose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), cheekMat);
  sNose.position.set(0, 1.94, 0.31);
  santa.add(sNose);
  const sHatTrim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 8, 16), santaWhite);
  sHatTrim.rotation.x = Math.PI / 2;
  sHatTrim.position.y = 2.16;
  santa.add(sHatTrim);
  const sHat = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.56, 12), santaRed));
  sHat.position.set(0, 2.42, -0.05);
  sHat.rotation.x = -0.24;
  santa.add(sHat);
  const sPom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), santaWhite);
  sPom.position.set(0, 2.66, -0.18);
  santa.add(sPom);
  // Cute detailed brown teddy bear hugged in Santa's arms (road_sheet_0.jpg 22s-24s!)
  const teddyGroup = new THREE.Group();
  const tdBody = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), teddyMat);
  tdBody.scale.set(1.0, 1.15, 0.85);
  teddyGroup.add(tdBody);
  const tdHead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), teddyMat);
  tdHead.position.y = 0.21;
  teddyGroup.add(tdHead);
  const tdSnout = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), teddySnoutMat);
  tdSnout.position.set(0, 0.19, 0.11);
  teddyGroup.add(tdSnout);
  for (const side of [-1, 1]) {
    const tEar = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), teddyMat);
    tEar.position.set(side * 0.095, 0.31, 0);
    teddyGroup.add(tEar);
    const tEye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), bootMat);
    tEye.position.set(side * 0.045, 0.23, 0.11);
    teddyGroup.add(tEye);
  }
  teddyGroup.position.set(0, 1.38, 0.49);
  santa.add(teddyGroup);

  santa.position.set(6.72, 0, 28.71);
  santa.rotation.y = -2.33;
  exportRoot.add(santa);
  addContactShadow(6.72, 0.025, 28.71, 1.3, 1.3);
  addCollider(6.12, 7.32, 28.11, 29.31, 2.8);

  // 2) Cute Green Inflatable T-Rex with Wide-Open Toothed Mouth, Pink Tongue, Hugged Teddy Bear & Yellow Gift Box (v3_150s_dino.jpg!)
  const dragon = new THREE.Group();
  const drBellyMat = new THREE.MeshStandardMaterial({ color: 0x9ac86a, roughness: 0.56 });
  const drMouthDark = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.72 });
  const drTongueMat = new THREE.MeshStandardMaterial({ color: 0xd45b58, roughness: 0.62 });
  const drBody = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), dragonGreen));
  drBody.scale.set(0.92, 1.18, 1.15);
  drBody.position.y = 0.52;
  dragon.add(drBody);
  const drBelly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), drBellyMat);
  drBelly.scale.set(0.88, 1.12, 0.72);
  drBelly.position.set(0, 0.52, 0.28);
  dragon.add(drBelly);
  const drNeck = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.58, 10), dragonGreen));
  drNeck.position.set(0.05, 1.04, 0.16);
  drNeck.rotation.x = 0.16;
  drNeck.rotation.z = -0.18;
  dragon.add(drNeck);
  // Tilted playfully upward wide-open mouth T-Rex head with dark maw, pink tongue & twin rows of white pointed teeth (v3_150s_dino.jpg!)
  const drHeadGrp = new THREE.Group();
  const drUpperSnout = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), dragonGreen));
  drUpperSnout.scale.set(0.88, 0.68, 1.48);
  drUpperSnout.position.set(0, 0.15, 0.12);
  drUpperSnout.rotation.x = -0.32;
  drHeadGrp.add(drUpperSnout);
  const drLowerJaw = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), dragonGreen));
  drLowerJaw.scale.set(0.86, 0.48, 1.38);
  drLowerJaw.position.set(0, -0.14, 0.11);
  drLowerJaw.rotation.x = 0.34;
  drHeadGrp.add(drLowerJaw);
  const drMaw = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), drMouthDark);
  drMaw.scale.set(0.82, 0.92, 1.12);
  drMaw.position.set(0, 0.01, 0.1);
  drHeadGrp.add(drMaw);
  const drTongue = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), drTongueMat);
  drTongue.scale.set(0.95, 0.45, 1.25);
  drTongue.position.set(0, -0.09, 0.16);
  drHeadGrp.add(drTongue);
  for (let t = -3; t <= 3; t++) {
    const tx = t * 0.042;
    const tz = 0.34 - Math.abs(t) * 0.032;
    const uTooth = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.055, 4), santaWhite);
    uTooth.rotation.x = Math.PI;
    uTooth.position.set(tx, 0.07, tz);
    drHeadGrp.add(uTooth);
    const lTooth = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.048, 4), santaWhite);
    lTooth.position.set(tx, -0.07, tz - 0.01);
    drHeadGrp.add(lTooth);
  }
  for (const side of [-1, 1]) {
    const drEyeW = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), santaWhite);
    drEyeW.position.set(side * 0.14, 0.25, 0.16);
    drHeadGrp.add(drEyeW);
    const drPupil = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), bootMat);
    drPupil.position.set(side * 0.155, 0.25, 0.205);
    drHeadGrp.add(drPupil);
  }
  drHeadGrp.position.set(0.14, 1.38, 0.24);
  drHeadGrp.rotation.x = -0.22;
  drHeadGrp.rotation.z = -0.34;
  dragon.add(drHeadGrp);
  // Green T-Rex arms hugging a cute tan teddy bear with yellow snout (v3_150s_dino.jpg!)
  for (const side of [-1, 1]) {
    const drArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.34, 8), dragonGreen);
    drArm.position.set(side * 0.24, 0.78, 0.34);
    drArm.rotation.x = 0.92;
    drArm.rotation.z = side * 0.42;
    dragon.add(drArm);
  }
  const drBear = new THREE.Group();
  const dbBody = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), teddyMat);
  dbBody.scale.set(0.95, 1.15, 0.85);
  drBear.add(dbBody);
  const dbHead = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), teddyMat);
  dbHead.position.y = 0.165;
  drBear.add(dbHead);
  const dbSnout = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), new THREE.MeshStandardMaterial({ color: 0xe6d258, roughness: 0.72 }));
  dbSnout.position.set(0, 0.15, 0.09);
  drBear.add(dbSnout);
  const dbNose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), bootMat);
  dbNose.position.set(0, 0.16, 0.13);
  drBear.add(dbNose);
  for (const side of [-1, 1]) {
    const dbEar = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), teddyMat);
    dbEar.position.set(side * 0.075, 0.245, 0);
    drBear.add(dbEar);
    const dbPaw = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), teddyMat);
    dbPaw.position.set(side * 0.11, -0.05, 0.06);
    drBear.add(dbPaw);
  }
  drBear.position.set(0, 0.74, 0.46);
  drBear.rotation.z = 0.18;
  dragon.add(drBear);
  const drTail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 10), dragonGreen);
  drTail.rotation.x = -Math.PI / 2 - 0.22;
  drTail.position.set(0, 0.26, -0.58);
  dragon.add(drTail);
  // Little wrapped yellow gift box with red ribbon at the green T-Rex's feet
  const drGift = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.26), new THREE.MeshStandardMaterial({ color: 0xe6c84e, roughness: 0.6 })));
  drGift.position.set(0, 0.12, 0.56);
  dragon.add(drGift);
  const drRib = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.25, 0.05), santaRed);
  drRib.position.set(0, 0.12, 0.56);
  dragon.add(drRib);
  dragon.position.set(7.33, 0, 27.69);
  dragon.rotation.y = -2.18;
  exportRoot.add(dragon);
  addContactShadow(7.33, 0.025, 27.69, 1.1, 1.2);

  // Subtle white nylon guy-wire tether cords staking Santa & T-Rex back to the caravan & log-wall border (v3_150s.jpg!)
  const tetherMat = new THREE.MeshStandardMaterial({ color: 0xd8dce2, roughness: 0.7 });
  for (const [p1, p2] of [
    [[6.72, 1.45, 28.71], [7.65, 0.14, 29.35]],
    [[6.72, 1.45, 28.71], [6.22, 0.14, 29.85]],
    [[7.33, 1.05, 27.69], [8.35, 0.18, 27.45]],
  ]) {
    const tCurve = new THREE.LineCurve3(new THREE.Vector3(...p1), new THREE.Vector3(...p2));
    exportRoot.add(new THREE.Mesh(new THREE.TubeGeometry(tCurve, 4, 0.005, 4, false), tetherMat));
  }

  // White helical spiral light tree standing on the concrete corner right beside the log wall & green T-Rex (v3_150s.jpg, v3_605s.jpg!)
  const drSpiralTree = createHelicalSpiralTree(1.32, 0.29, 7.0, true);
  drSpiralTree.position.set(7.92, 0.02, 26.99);
  exportRoot.add(drSpiralTree);

  // Large Tan Cardboard Shipping Box, Red Metal Hand-Truck Dolly, Orange Ratchet Strap & Red Mallet along right driveway pavers (v3_85s.jpg, v3_150s.jpg!)
  const shipGroup = new THREE.Group();
  const cardboardMat = new THREE.MeshStandardMaterial({ color: 0xb6a485, roughness: 0.9 });
  const shipBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.86, 1.88), cardboardMat));
  shipBox.position.set(0, 0.45, 0);
  shipGroup.add(shipBox);
  for (const lz of [-0.72, 0.72]) {
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), santaWhite);
    label.rotation.y = -Math.PI / 2;
    label.position.set(-0.332, 0.72, lz);
    shipGroup.add(label);
  }
  // Parked red hand-truck dolly with pneumatic black wheels leaning against the +Z end of the shipping box
  const dollyRedMat = new THREE.MeshStandardMaterial({ color: 0x9b3438, roughness: 0.48, metalness: 0.35 });
  const dolly = new THREE.Group();
  for (const dx of [-0.18, 0.18]) {
    const rail = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.18, 6), dollyRedMat));
    rail.position.set(dx, 0.62, 0);
    dolly.add(rail);
  }
  const handleArch = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.016, 6, 12, Math.PI), dollyRedMat);
  handleArch.position.set(0, 1.21, 0);
  dolly.add(handleArch);
  for (let cr = 0; cr < 3; cr++) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.025), dollyRedMat);
    rung.position.set(0, 0.32 + cr * 0.28, 0);
    dolly.add(rung);
  }
  const toePlate = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.22), dollyRedMat));
  toePlate.position.set(0, 0.03, 0.1);
  dolly.add(toePlate);
  for (const dx of [-0.23, 0.23]) {
    const dw = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), bootMat));
    dw.rotation.z = Math.PI / 2;
    dw.position.set(dx, 0.11, -0.06);
    dolly.add(dw);
    const dhub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.068, 8), silverMetalMat);
    dhub.rotation.z = Math.PI / 2;
    dhub.position.set(dx, 0.11, -0.06);
    dolly.add(dhub);
  }
  dolly.position.set(-0.08, 0, 1.02);
  dolly.rotation.y = 0.25;
  dolly.rotation.x = -0.08;
  shipGroup.add(dolly);
  // Orange tie-down strap & red rubber mallet resting on the pavers beside the dolly (v3_150s_dino.jpg!)
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.02, 1.06),
    new THREE.Vector3(-0.32, 0.018, 1.48),
    new THREE.Vector3(-0.18, 0.018, 1.95),
    new THREE.Vector3(-0.42, 0.018, 2.38),
  ]);
  shipGroup.add(new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 14, 0.016, 4, false), new THREE.MeshStandardMaterial({ color: 0xdf7b2c, roughness: 0.72 })));
  const malletHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.34, 6), woodPostMat);
  malletHandle.rotation.z = Math.PI / 2;
  malletHandle.position.set(-0.34, 0.035, 1.78);
  shipGroup.add(malletHandle);
  const malletHead = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.11, 8), dollyRedMat);
  malletHead.rotation.x = Math.PI / 2;
  malletHead.position.set(-0.19, 0.045, 1.78);
  shipGroup.add(malletHead);
  shipGroup.position.set(6.75, 0.01, 22.2);
  shipGroup.rotation.y = 0.04;
  exportRoot.add(shipGroup);
  addContactShadow(6.75, 0.025, 22.2, 1.2, 2.4);
  addCollider(6.28, 7.28, 21.05, 23.45, 1.2);

  // 3) Cheerful 3-Piece Inflatable Snowmen Family (red-vest top-hat snowman w/ green mittens, green-sweater snowkid & red tumbling elf-snowman — hr_145s.jpg, 140s!)
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xe27228, roughness: 0.55 });
  const greenScarfMat = new THREE.MeshStandardMaterial({ color: 0x3b8a48, roughness: 0.6 });
  function createSnowman(scale = 1.0, vestMat = santaRed, hatType = 'top') {
    const sm = new THREE.Group();
    const b1 = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.36 * scale, 12, 10), santaWhite));
    b1.position.y = 0.32 * scale;
    sm.add(b1);
    const b2 = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.26 * scale, 12, 10), vestMat));
    b2.position.y = 0.78 * scale;
    sm.add(b2);
    const b3 = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.19 * scale, 12, 10), santaWhite));
    b3.position.y = 1.12 * scale;
    sm.add(b3);
    // Carrot nose, coal eyes, rosy cheeks & chest buttons
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032 * scale, 0.16 * scale, 8), carrotMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.12 * scale, 0.24 * scale);
    sm.add(nose);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022 * scale, 6, 6), bootMat);
      eye.position.set(side * 0.068 * scale, 1.17 * scale, 0.175 * scale);
      sm.add(eye);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.05 * scale, 0.34 * scale, 6), santaWhite);
      arm.position.set(side * 0.28 * scale, 0.88 * scale, 0.05 * scale);
      arm.rotation.z = side * -0.78;
      sm.add(arm);
      const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.062 * scale, 8, 6), greenScarfMat);
      mitten.position.set(side * 0.4 * scale, 1.02 * scale, 0.08 * scale);
      sm.add(mitten);
    }
    for (const by of [0.7, 0.82]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025 * scale, 6, 6), bootMat);
      btn.position.set(0, by * scale, 0.255 * scale);
      sm.add(btn);
    }
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.19 * scale, 0.045 * scale, 8, 14), vestMat === santaRed ? greenScarfMat : santaRed);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.96 * scale;
    sm.add(scarf);
    if (hatType === 'top') {
      const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.22 * scale, 0.03 * scale, 12), bootMat);
      hatBrim.position.y = 1.28 * scale;
      sm.add(hatBrim);
      const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.15 * scale, 0.24 * scale, 12), bootMat);
      hatTop.position.y = 1.4 * scale;
      sm.add(hatTop);
    } else {
      const beanie = new THREE.Mesh(new THREE.ConeGeometry(0.17 * scale, 0.28 * scale, 10), santaRed);
      beanie.position.set(0, 1.38 * scale, -0.02 * scale);
      beanie.rotation.x = -0.2;
      sm.add(beanie);
    }
    return sm;
  }
  const bigSnowman = createSnowman(1.0, santaRed, 'top');
  bigSnowman.position.set(5.98, 0, 29.40);
  bigSnowman.rotation.y = -2.36;
  exportRoot.add(bigSnowman);
  addContactShadow(5.98, 0.025, 29.40, 0.85, 0.85);

  const greenSnowkid = createSnowman(0.76, greenScarfMat, 'beanie');
  greenSnowkid.position.set(6.02, 0, 28.88);
  greenSnowkid.rotation.y = -2.30;
  exportRoot.add(greenSnowkid);

  const miniSnowman = createSnowman(0.58, santaRed, 'beanie');
  miniSnowman.position.set(5.53, 0, 29.04);
  miniSnowman.rotation.y = -2.38;
  miniSnowman.rotation.z = 0.42; // playful tumbling pose matching 140s!
  exportRoot.add(miniSnowman);

  // Soft warm glow on the inflatable holiday display & trailer in Evening mode
  const holidayLight = new THREE.PointLight(0xffe1a8, 0.0, 12, 1.5);
  holidayLight.position.set(6.4, 1.9, 28.8);
  exportRoot.add(holidayLight);
  eveningPointLights.push({ light: holidayLight, maxIntensity: 2.6 });

  // =========================================================================
  // 8. LEFT SIDE WALKWAY: PANEL SHEDS, SHADE SAIL & STEPPED RETAINING WALL
  // =========================================================================
  // Shed alley wall (x = -8.75) + stepped driveway retaining wall right beside the 3 GreenWaste bins (x = -6.75, d_03_043s.jpg!)
  const retSections = [
    { x: -6.75, z1: 23.8, z2: 27.6, h: 0.68 },
    { x: -6.75, z1: 20.3, z2: 23.8, h: 1.18 },
    { x: -6.75, z1: 16.9, z2: 20.3, h: 1.65 },
    { x: -8.75, z1: 4.0, z2: 16.9, h: 2.0 },
    { x: -8.75, z1: -3.5, z2: 4.0, h: 2.35 },
    { x: -8.75, z1: -10.0, z2: -3.5, h: 1.9 },
  ];
  for (const sec of retSections) {
    const len = sec.z2 - sec.z1;
    const zc = (sec.z1 + sec.z2) / 2;
    const wall = createWorldTiledBox(0.28, sec.h, len, retainingMat, 2.2, 2.0);
    wall.position.set(sec.x, sec.h / 2, zc);
    exportRoot.add(wall);
    if (sec.z1 >= 16.5) {
      const curb = addShadow(new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, len + 0.04),
        new THREE.MeshStandardMaterial({ color: 0x8a877f, roughness: 0.94 })
      ), false, true);
      curb.position.set(sec.x + 0.2, 0.07, zc);
      exportRoot.add(curb);
    }
    const pCount = Math.max(2, Math.round(len / 2.2));
    for (let i = 0; i <= pCount; i++) {
      const pz = sec.z1 + (len * i) / pCount;
      const post = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, sec.h + 0.12, 0.18), woodPostMat));
      post.position.set(sec.x + 0.16, (sec.h + 0.12) / 2, pz);
      exportRoot.add(post);
    }
  }
  addCollider(-9.2, -8.4, -10.5, 16.9, 4);
  addCollider(-7.1, -6.5, 16.9, 27.6, 3);
  minimapFeatures.push({ type: 'fence', x1: -8.75, z1: -10.0, x2: -8.75, z2: 16.9 });
  minimapFeatures.push({ type: 'fence', x1: -6.75, z1: 16.9, x2: -6.75, z2: 27.6 });

  exportRoot.add(createFenceRun({ x1: -8.6, z1: 16.5, x2: -6.9, z2: 16.5, height: 1.85, fenceMat, postMat: woodPostMat }));
  exportRoot.add(createFenceRun({ x1: -6.9, z1: 16.5, x2: -6.9, z2: 15.1, height: 1.85, fenceMat, postMat: woodPostMat }));

  // Subtly sagged cream fabric triangular shade sail over the shed gate (sheet_2.jpg 299s, 317s!)
  const pA = new THREE.Vector3(-8.45, 2.38, 16.55);
  const pB = new THREE.Vector3(-4.95, 2.58, 16.35);
  const pC = new THREE.Vector3(-7.75, 2.42, 13.75);
  const pM = pA.clone().add(pB).add(pC).multiplyScalar(1 / 3);
  pM.y -= 0.16; // gentle realistic cloth catenary sag
  const pAB = pA.clone().add(pB).multiplyScalar(0.5); pAB.y -= 0.08;
  const pBC = pB.clone().add(pC).multiplyScalar(0.5); pBC.y -= 0.08;
  const pCA = pC.clone().add(pA).multiplyScalar(0.5); pCA.y -= 0.08;
  const sailVerts = [
    ...pA.toArray(), ...pAB.toArray(), ...pM.toArray(),
    ...pAB.toArray(), ...pB.toArray(), ...pM.toArray(),
    ...pB.toArray(), ...pBC.toArray(), ...pM.toArray(),
    ...pBC.toArray(), ...pC.toArray(), ...pM.toArray(),
    ...pC.toArray(), ...pCA.toArray(), ...pM.toArray(),
    ...pCA.toArray(), ...pA.toArray(), ...pM.toArray(),
  ];
  const sailUVs = [
    0, 0, 0.5, 0, 0.35, 0.35,
    0.5, 0, 1, 0, 0.35, 0.35,
    1, 0, 0.5, 0.5, 0.35, 0.35,
    0.5, 0.5, 0, 1, 0.35, 0.35,
    0, 1, 0, 0.5, 0.35, 0.35,
    0, 0.5, 0, 0, 0.35, 0.35,
  ];
  const sailGeo = new THREE.BufferGeometry();
  sailGeo.setAttribute('position', new THREE.Float32BufferAttribute(sailVerts, 3));
  sailGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sailUVs, 2));
  sailGeo.computeVertexNormals();
  exportRoot.add(new THREE.Mesh(
    sailGeo,
    new THREE.MeshStandardMaterial({
      map: createShadeSailTexture(),
      roughness: 0.9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    })
  ));
  // Stainless corner turnbuckles & tension guy cords anchoring all 3 shade-sail vertices + black gate T-latch (f_33_299s.jpg, f_35_317s.jpg!)
  for (const [sp, ap] of [
    [pA, new THREE.Vector3(-8.75, 2.48, 16.65)],
    [pB, new THREE.Vector3(-4.82, 2.72, 16.42)],
    [pC, new THREE.Vector3(-8.68, 2.46, 13.62)],
  ]) {
    const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(sp, ap), 4, 0.008, 5, false), silverMetalMat);
    exportRoot.add(cord);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 5, 10), silverMetalMat);
    ring.position.copy(sp);
    exportRoot.add(ring);
  }
  const alleyGateLatch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.07), darkMetalMat);
  alleyGateLatch.position.set(-7.74, 1.38, 16.53);
  exportRoot.add(alleyGateLatch);

  // Stacked black & clear storage bins, leaning clear lid, chair rack, white 5-gal bucket & pumpkin tucked inside shed-alley gate (f_35_317s.jpg!)
  const blackTote = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.36, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.65 })
  ));
  blackTote.position.set(-7.65, 0.2, 15.85);
  exportRoot.add(blackTote);
  const clearToteMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.35, transparent: true, opacity: 0.72 });
  const clearTote1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.34), clearToteMat));
  clearTote1.position.set(-7.7, 0.52, 15.88);
  clearTote1.rotation.y = 0.14;
  exportRoot.add(clearTote1);
  const clearTote2 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.3), clearToteMat));
  clearTote2.position.set(-7.22, 0.14, 15.65);
  exportRoot.add(clearTote2);
  const leanLid = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.42, 0.03), clearToteMat);
  leanLid.position.set(-7.65, 0.34, 16.28);
  leanLid.rotation.x = -0.18;
  exportRoot.add(leanLid);
  // Wall-mounted black folding chair rack just inside the retaining wall beside "GRAB YOUR GEAR" (f_35_317s.jpg!)
  for (let fc = 0; fc < 3; fc++) {
    const foldChair = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.46), darkMetalMat));
    foldChair.position.set(-8.52 + fc * 0.065, 0.85, 15.45);
    exportRoot.add(foldChair);
  }
  const whiteBucket = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.34, 12), trimMat));
  whiteBucket.position.set(-7.95, 0.17, 15.25);
  exportRoot.add(whiteBucket);
  const gatePumpkin = addShadow(new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xc97b38, roughness: 0.78 })
  ));
  gatePumpkin.scale.set(1.08, 0.86, 1.08);
  gatePumpkin.position.set(-7.05, 0.16, 16.02);
  exportRoot.add(gatePumpkin);
  // Rustic wooden "GRAB YOUR GEAR" plaque mounted on left fence post just inside the shed-alley gate (vid1 sheet_2.jpg 317s!)
  const gearC = document.createElement('canvas');
  gearC.width = 160; gearC.height = 96;
  const gctx = gearC.getContext('2d');
  gctx.fillStyle = '#745e47'; gctx.fillRect(0, 0, 160, 96);
  gctx.strokeStyle = '#3b2e22'; gctx.lineWidth = 6; gctx.strokeRect(3, 3, 154, 90);
  gctx.fillStyle = '#e8dfd0'; gctx.font = '700 22px system-ui, sans-serif'; gctx.textAlign = 'center';
  gctx.fillText('GRAB YOUR', 80, 40);
  gctx.fillText('GEAR', 80, 72);
  const gearTex = new THREE.CanvasTexture(gearC);
  gearTex.colorSpace = THREE.SRGBColorSpace;
  const gearSign = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.4), new THREE.MeshStandardMaterial({ map: gearTex, roughness: 0.85 })));
  gearSign.position.set(-8.58, 1.06, 16.05);
  exportRoot.add(gearSign);
  // 3 slender holiday candy-cane garden stakes lined outside the left shed-alley wooden gate (vid1 sheet_2.jpg 299s!)
  const gateStakeCols = [candyRedMat, candyWhiteMat, candyGreenMat];
  for (let s = 0; s < 3; s++) {
    const sx = -8.15 + s * 0.42;
    const sz = 17.22 + s * 0.08;
    for (let seg = 0; seg < 5; seg++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.22, 6), gateStakeCols[(seg + s) % 3]);
      st.position.set(sx, 0.12 + seg * 0.22, sz);
      exportRoot.add(st);
    }
    const topper = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), silverMetalMat);
    topper.position.set(sx, 1.24, sz);
    exportRoot.add(topper);
  }

  const alleyLight = new THREE.PointLight(0xffcb82, 0.0, 12, 1.6);
  alleyLight.position.set(-6.6, 2.5, 4.5);
  exportRoot.add(alleyLight);
  eveningPointLights.push({ light: alleyLight, maxIntensity: 2.2 });

  const resinShedDoorMat = new THREE.MeshStandardMaterial({
    map: createResinShedDoorTexture(),
    roughness: 0.62,
  });
  const shedLayout = [
    { z: 10.8, pitched: true, sw: 1.02, sh: 1.98, sd: 1.48, hasSolar: true },
    { z: 9.18, pitched: true, sw: 1.02, sh: 1.98, sd: 1.48, hasSolar: false },
    { z: 7.35, pitched: false, sw: 0.96, sh: 1.82, sd: 1.56, hasSolar: false },
    { z: 5.68, pitched: false, sw: 0.96, sh: 1.82, sd: 1.56, hasSolar: false },
  ];
  for (const spec of shedLayout) {
    const shed = new THREE.Group();
    const { sw, sh, sd, pitched, hasSolar } = spec;
    const body = addShadow(new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), shedWallMat));
    body.position.y = sh / 2;
    shed.add(body);
    // Detailed molded resin double-door facade (Shaker panels, vertical ribs, black hinges & padlock hasp — f_37_335s.jpg, f_38_344s.jpg!)
    const doorFace = new THREE.Mesh(new THREE.PlaneGeometry(sd - 0.04, sh - 0.06), resinShedDoorMat);
    doorFace.rotation.y = Math.PI / 2;
    doorFace.position.set(sw / 2 + 0.008, sh / 2, 0);
    shed.add(doorFace);
    if (pitched) {
      // Triangular dark gable louver vent under each pitched Rubbermaid shed peak
      const gableVent = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 3), darkMetalMat);
      gableVent.rotation.z = Math.PI / 2;
      gableVent.position.set(sw / 2 + 0.02, sh + 0.15, 0);
      shed.add(gableVent);
      const sRoof = createGableRoof({
        span: sd, length: sw + 0.06, rise: 0.34, eaveOverhang: 0.08, gableOverhang: 0.06,
        thickness: 0.06, roofMat: darkMetalMat, trimMat: shedWallMat, addGutters: false, exposedRafters: false,
      });
      sRoof.rotation.y = Math.PI / 2;
      sRoof.position.y = sh;
      shed.add(sRoof);
      // Angled grey solar panel motion light mounted at peak of front gable shed + draped black wire & brushed-steel padlock on door hasp (f_37_335s.jpg!)
      if (hasSolar) {
        const solarLight = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.35, metalness: 0.45 })));
        solarLight.position.set(sw / 2 + 0.07, sh + 0.34, 0);
        solarLight.rotation.z = -0.45;
        shed.add(solarLight);
        const solarWireCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sw / 2 + 0.04, sh + 0.28, -0.06),
          new THREE.Vector3(sw / 2 + 0.035, sh - 0.12, -0.18),
          new THREE.Vector3(sw / 2 + 0.045, sh - 0.58, -0.44),
          new THREE.Vector3(sw / 2 + 0.03, sh - 1.02, -0.52),
        ]);
        shed.add(new THREE.Mesh(new THREE.TubeGeometry(solarWireCurve, 12, 0.005, 4, false), darkMetalMat));
        const padlockMat = new THREE.MeshStandardMaterial({ color: 0xb6bec6, roughness: 0.34, metalness: 0.8 });
        const padlockBody = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.055, 0.045), padlockMat);
        padlockBody.position.set(sw / 2 + 0.03, 0.72, 0);
        shed.add(padlockBody);
        const padlockLoop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 5, 10, Math.PI), padlockMat);
        padlockLoop.rotation.y = Math.PI / 2;
        padlockLoop.position.set(sw / 2 + 0.03, 0.752, 0);
        shed.add(padlockLoop);
      }
    } else {
      // Wide gently-sloped dark-grey resin hinged lid + horizontal louvers + black strap hinges (f_38_344s.jpg!)
      const flatLid = addShadow(new THREE.Mesh(new THREE.BoxGeometry(sw + 0.1, 0.09, sd + 0.08), darkMetalMat));
      flatLid.position.set(0.02, sh + 0.04, 0);
      flatLid.rotation.z = -0.05;
      shed.add(flatLid);
      for (const hz of [-sd * 0.46, sd * 0.46]) {
        for (const hy of [0.42, 1.02, 1.56]) {
          const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.08, 0.05), darkMetalMat);
          hinge.position.set(sw / 2 + 0.015, hy, hz);
          shed.add(hinge);
        }
      }
    }
    shed.position.set(-7.95, 0, spec.z);
    exportRoot.add(shed);
    addContactShadow(-7.95, 0.022, spec.z, 1.35, sd + 0.18);
  }
  // Small wooden beam block, pale yellow ball & leaning wood plank tucked on the alley pavers between sheds 2 & 3 (f_37_335s.jpg!)
  const alleyBlock = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.34), woodPostMat));
  alleyBlock.position.set(-7.32, 0.09, 8.26);
  alleyBlock.rotation.y = 0.24;
  exportRoot.add(alleyBlock);
  const alleyBall = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe6e0a8, roughness: 0.62 })));
  alleyBall.position.set(-7.22, 0.105, 8.02);
  exportRoot.add(alleyBall);
  const alleyPlank = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.48, 0.16), fenceMat));
  alleyPlank.position.set(-7.42, 0.74, 8.32);
  alleyPlank.rotation.z = 0.08;
  exportRoot.add(alleyPlank);
  // Leaning black folded canopy bag, purple tarp bundle & stacked white foam boards past the last cabinet (f_38_344s.jpg!)
  const alleyTarpBlack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.32, 0.62), new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.85 })));
  alleyTarpBlack.position.set(-8.12, 0.64, 4.35);
  alleyTarpBlack.rotation.z = -0.14;
  exportRoot.add(alleyTarpBlack);
  const alleyTarpPurple = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.96, 0.56), new THREE.MeshStandardMaterial({ color: 0x5c476e, roughness: 0.86 })));
  alleyTarpPurple.position.set(-8.08, 0.48, 3.72);
  alleyTarpPurple.rotation.z = -0.1;
  exportRoot.add(alleyTarpPurple);
  const foamStack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.46), trimMat));
  foamStack.position.set(-8.18, 0.39, 3.18);
  foamStack.rotation.z = -0.16;
  exportRoot.add(foamStack);
  // Black coiled garden hose mounted on rear-left corner of main house wall (f_38_344s.jpg!)
  const wallHoseMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.62 });
  const hoseHanger = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), darkMetalMat));
  hoseHanger.position.set(-5.64, 1.18, -3.35);
  exportRoot.add(hoseHanger);
  for (let h = 0; h < 4; h++) {
    const coil = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.22 + h * 0.015, 0.019, 6, 18), wallHoseMat));
    coil.rotation.y = Math.PI / 2;
    coil.position.set(-5.67 - h * 0.024, 0.98, -3.35);
    exportRoot.add(coil);
  }
  addCollider(-8.55, -7.35, 2.9, 11.6, 2.5);

  // =========================================================================
  // 9. BACKYARD WOOD DECK, PATIO, HOT TUB, GRILL & PLAY LAWN
  // =========================================================================
  const backDeck = addShadow(new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.18, 5.6), deckMat), false, true);
  backDeck.position.set(0.8, 0.05, -6.7);
  exportRoot.add(backDeck);
  minimapFeatures.push({ type: 'patio', x: 0.8, z: -6.7, w: 10.8, d: 5.6 });

  const rugMat = new THREE.MeshStandardMaterial({ map: createDeckRugTexture(), roughness: 0.95 });
  const deckRug1 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), rugMat);
  deckRug1.rotation.x = -Math.PI / 2;
  deckRug1.position.set(0.2, 0.148, -7.4);
  exportRoot.add(deckRug1);
  const deckRug2 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), rugMat);
  deckRug2.rotation.x = -Math.PI / 2;
  deckRug2.position.set(-2.9, 0.148, -6.1);
  exportRoot.add(deckRug2);

  const hotTub = new THREE.Group();
  const tubMat = new THREE.MeshStandardMaterial({ color: 0x6f7376, roughness: 0.78 });
  const tubLidMat = new THREE.MeshStandardMaterial({ color: 0x828688, roughness: 0.84 });
  const tubBase = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.98, 0.74, 24), tubMat));
  tubBase.position.y = 0.37;
  hotTub.add(tubBase);
  const tubRim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.075, 10, 28), tubLidMat);
  tubRim.rotation.x = Math.PI / 2;
  tubRim.position.y = 0.76;
  hotTub.add(tubRim);
  const tubLid = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.0, 0.12, 24), tubLidMat));
  tubLid.position.y = 0.77;
  hotTub.add(tubLid);
  const foldSeam = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.03, 0.04), darkMetalMat);
  foldSeam.position.set(0, 0.835, 0);
  hotTub.add(foldSeam);
  for (let s = 0; s < 4; s++) {
    const ang = (s / 4) * Math.PI * 2 + 0.4;
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.04), darkMetalMat);
    strap.position.set(Math.cos(ang) * 1.02, 0.56, Math.sin(ang) * 1.02);
    strap.rotation.y = -ang;
    hotTub.add(strap);
  }
  const pumpUnit = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.32), darkMetalMat));
  pumpUnit.position.set(1.04, 0.28, -0.35);
  hotTub.add(pumpUnit);
  hotTub.position.set(3.65, 0.14, -5.15);
  exportRoot.add(hotTub);
  addContactShadow(3.65, 0.145, -5.15, 2.35, 2.35);
  addCollider(2.6, 4.7, -6.2, -4.1, 1.1);

  const genGroup = new THREE.Group();
  const genFrame = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.52), darkMetalMat));
  genFrame.position.y = 0.38;
  genGroup.add(genFrame);
  for (const gx of [-0.36, 0.36]) {
    const gw = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12), darkMetalMat);
    gw.rotation.z = Math.PI / 2;
    gw.position.set(gx, 0.13, 0.12);
    genGroup.add(gw);
  }
  genGroup.position.set(1.6, 0.14, -8.5);
  exportRoot.add(genGroup);

  // Wooden workbench tucked directly under the rear North-bay NEMA electrical panels on the turf strip next to the backyard gate (f_19_173s.jpg, f_45_407s.jpg!)
  const bench = new THREE.Group();
  const bTop = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 0.78), woodPostMat));
  bTop.position.y = 0.84;
  bench.add(bTop);
  const bShelf = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.05, 0.68), woodPostMat));
  bShelf.position.y = 0.24;
  bench.add(bShelf);
  for (const bx of [-0.64, 0.64]) {
    for (const bz of [-0.31, 0.31]) {
      const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.84, 0.08), woodPostMat));
      leg.position.set(bx, 0.42, bz);
      bench.add(leg);
    }
  }
  // Two light-blue kids' plastic chairs (one upright, one tipped!), purple ball & yellow/black cords under the workbench (f_45_407s.jpg!)
  const toddlerBlueMat = new THREE.MeshStandardMaterial({ color: 0x7ea2c6, roughness: 0.52 });
  function createToddlerChair() {
    const tc = new THREE.Group();
    const seat = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.3), toddlerBlueMat));
    seat.position.y = 0.26;
    tc.add(seat);
    const back = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.04), toddlerBlueMat));
    back.position.set(0, 0.42, -0.14);
    back.rotation.x = -0.12;
    tc.add(back);
    for (const lx of [-0.13, 0.13]) {
      for (const lz of [-0.12, 0.12]) {
        const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.26, 6), toddlerBlueMat);
        cl.position.set(lx, 0.13, lz);
        tc.add(cl);
      }
    }
    return tc;
  }
  const tChair1 = createToddlerChair();
  tChair1.position.set(-0.28, 0, -0.58);
  tChair1.rotation.y = 0.55;
  bench.add(tChair1);
  const tChair2 = createToddlerChair();
  tChair2.position.set(-0.08, 0.16, -0.34);
  tChair2.rotation.set(0.72, -0.4, 0.85);
  bench.add(tChair2);
  const purpBall = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5c428c, roughness: 0.48 })));
  purpBall.position.set(0.18, 0.095, -0.18);
  bench.add(purpBall);
  const benchCordY = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.01, 5, 14), new THREE.MeshStandardMaterial({ color: 0xd8c436, roughness: 0.65 }));
  benchCordY.rotation.x = Math.PI / 2;
  benchCordY.position.set(0.38, 0.02, 0.08);
  bench.add(benchCordY);
  const benchCordB = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 0.68, 0.28),
    new THREE.Vector3(0.46, 0.04, 0.18),
    new THREE.Vector3(0.78, 0.03, -0.38),
  ]), 12, 0.011, 5, false), darkMetalMat);
  bench.add(benchCordB);
  bench.position.set(6.98, 0.02, -4.48);
  exportRoot.add(bench);
  addCollider(6.22, 7.74, -4.92, -4.02, 1.0);
  // Two short wooden transition steps stepping cleanly off the right (+X=6.2) deck edge onto the turf corridor toward the gate & workbench (f_19_173s.jpg!)
  for (let st = 0; st < 2; st++) {
    const stepBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.15), deckMat));
    stepBox.position.set(6.36 + st * 0.3, 0.095 - st * 0.055, -5.45);
    exportRoot.add(stepBox);
  }

  // Backyard Patio Dining Table & 6 Slender Bronze-Frame Cream Sling-Back Chairs (f_16_146s.jpg, f_44_398s.jpg!)
  const dining = new THREE.Group();
  const tableTopMat = new THREE.MeshStandardMaterial({ color: 0x8e9296, roughness: 0.62, metalness: 0.28 });
  const frameBronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.55, metalness: 0.45 });
  const slingCreamMat = new THREE.MeshStandardMaterial({ color: 0xd8d1c2, roughness: 0.88 });
  const tableTop = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.045, 1.82), tableTopMat));
  tableTop.position.y = 0.74;
  dining.add(tableTop);
  const umbRing = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 6, 12), frameBronzeMat);
  umbRing.rotation.x = Math.PI / 2;
  umbRing.position.y = 0.766;
  dining.add(umbRing);
  const tableRim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.055, 1.86), frameBronzeMat);
  tableRim.position.y = 0.715;
  dining.add(tableRim);
  for (const tx of [-0.48, 0.48]) {
    for (const tz of [-0.78, 0.78]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.72, 8), frameBronzeMat);
      leg.position.set(tx, 0.36, tz);
      dining.add(leg);
    }
  }
  for (const [cx, cz, ry] of [
    [-0.82, -0.46, Math.PI / 2],
    [-0.82, 0.46, Math.PI / 2],
    [0.82, -0.46, -Math.PI / 2],
    [0.82, 0.46, -Math.PI / 2],
    [0, -1.16, 0],
    [0, 1.16, Math.PI],
  ]) {
    const ch = new THREE.Group();
    // Slender legs & armrests
    for (const lx of [-0.24, 0.24]) {
      const fLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.64, 6), frameBronzeMat);
      fLeg.position.set(lx, 0.32, 0.21);
      ch.add(fLeg);
      const rLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.94, 6), frameBronzeMat);
      rLeg.position.set(lx, 0.47, -0.21);
      rLeg.rotation.x = -0.08;
      ch.add(rLeg);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.44), frameBronzeMat);
      arm.position.set(lx, 0.64, 0);
      ch.add(arm);
    }
    const seat = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.44), slingCreamMat));
    seat.position.set(0, 0.44, 0.02);
    ch.add(seat);
    const back = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.04), slingCreamMat));
    back.position.set(0, 0.7, -0.21);
    back.rotation.x = -0.1;
    ch.add(back);
    ch.position.set(cx, 0, cz);
    ch.rotation.y = ry;
    // Tip the front-right dining chair back onto the patio rug just like f_44_398s.jpg!
    if (cx > 0.5 && cz > 0) {
      ch.position.set(cx + 0.18, 0.18, cz - 0.04);
      ch.rotation.z = -1.16;
    }
    dining.add(ch);
  }
  // Open tan cardboard shipping box with folded flaps + twin sleek conical tabletop citronella torches + diagonal pale-pine leaning plank (f_16_146s.jpg, f_44_398s.jpg!)
  const dBoxMat = new THREE.MeshStandardMaterial({ color: 0xbfa882, roughness: 0.9 });
  const dBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.19, 0.52), dBoxMat));
  dBox.position.set(-0.08, 0.855, 0.24);
  dBox.rotation.y = 0.14;
  dining.add(dBox);
  const dBoxFlap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.22), dBoxMat));
  dBoxFlap.position.set(-0.06, 0.96, 0.56);
  dBoxFlap.rotation.x = 0.36;
  dBoxFlap.rotation.y = 0.14;
  dining.add(dBoxFlap);
  const torchBodyMat = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.34, metalness: 0.65 });
  const torchCapMat = new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.25, metalness: 0.85 });
  for (const [tx, tz] of [[0.14, -0.34], [0.26, -0.26]]) {
    const torchCone = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.052, 0.25, 10), torchBodyMat));
    torchCone.position.set(tx, 0.885, tz);
    dining.add(torchCone);
    const torchSnuffer = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.045, 8), torchCapMat);
    torchSnuffer.position.set(tx, 1.025, tz);
    dining.add(torchSnuffer);
  }
  const leanPlank = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 1.56, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xd6bd92, roughness: 0.86 })
  ));
  leanPlank.position.set(0.48, 0.66, 0.32);
  leanPlank.rotation.set(0.1, 0.18, 0.42);
  dining.add(leanPlank);
  dining.position.set(-2.9, 0.14, -6.1);
  exportRoot.add(dining);
  addCollider(-3.8, -2.0, -7.5, -4.7, 1.0);

  // Sculpted Draped-Tarp Woven Wicker L-Sectional Patio Sofa + Covered Fire-Pit Table (f_16_146s.jpg, f_42_380s.jpg, d_15_184s.jpg!)
  const sectionalGroup = new THREE.Group();
  const wickerBaseMat = new THREE.MeshStandardMaterial({ map: createWickerTexture('#453528', 6, 1), roughness: 0.88 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x26292f, roughness: 0.44, metalness: 0.08 });
  const puddleMat = new THREE.MeshPhysicalMaterial({ color: 0x161c24, roughness: 0.06, metalness: 0.35, reflectivity: 0.92, clearcoat: 0.9 });
  // Long back section (-4.4 .. -1.0, z = -9.32 .. -8.38)
  const wBase1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.16, 0.92), wickerBaseMat));
  wBase1.position.set(-2.6, 0.22, -8.85);
  sectionalGroup.add(wBase1);
  const sSeat1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.36, 0.98), tarpMat));
  sSeat1.position.set(-2.6, 0.45, -8.85);
  sectionalGroup.add(sSeat1);
  const sBack1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.34, 0.34), tarpMat));
  sBack1.position.set(-2.6, 0.76, -9.16);
  sectionalGroup.add(sBack1);
  // Rounded pillowy backrest bolster ridge under waterproof tarp
  const sRidge1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.26, 10), tarpMat);
  sRidge1.rotation.z = Math.PI / 2;
  sRidge1.position.set(-2.6, 0.91, -9.16);
  sectionalGroup.add(sRidge1);

  // Left return arm (-4.48 .. -3.52, z = -8.95 .. -6.75)
  const wBase2 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 2.16), wickerBaseMat));
  wBase2.position.set(-4.0, 0.22, -7.85);
  sectionalGroup.add(wBase2);
  const sSeat2 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.36, 2.24), tarpMat));
  sSeat2.position.set(-4.0, 0.45, -7.85);
  sectionalGroup.add(sSeat2);
  const sBack2 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 2.22), tarpMat));
  sBack2.position.set(-4.3, 0.76, -7.85);
  sectionalGroup.add(sBack2);
  const sRidge2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.18, 10), tarpMat);
  sRidge2.rotation.x = Math.PI / 2;
  sRidge2.position.set(-4.3, 0.91, -7.85);
  sectionalGroup.add(sRidge2);

  // Draped Square Fire-Pit Coffee Table tucked inside the L-sectional (sheet_3.jpg 380s, detail_sheet_1.jpg 184s!)
  const fpBase = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 1.06), wickerBaseMat));
  fpBase.position.set(-2.35, 0.21, -7.58);
  sectionalGroup.add(fpBase);
  const fpTarp = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.34, 1.12), tarpMat));
  fpTarp.position.set(-2.35, 0.44, -7.58);
  sectionalGroup.add(fpTarp);
  const fpPuddle = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), puddleMat);
  fpPuddle.rotation.x = -Math.PI / 2;
  fpPuddle.position.set(-2.35, 0.614, -7.58);
  sectionalGroup.add(fpPuddle);
  exportRoot.add(sectionalGroup);
  addContactShadow(-2.8, 0.145, -8.35, 3.8, 2.8);
  addCollider(-4.5, -1.0, -9.35, -8.35, 1.0);

  // Dark Composite Deck-Edge Step Box along rear edge of wood deck onto turf (detail_sheet_1.jpg 206s!)
  const deckEdgeStep = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.12, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: 0.78 })
  ));
  deckEdgeStep.position.set(-0.2, 0.06, -9.68);
  exportRoot.add(deckEdgeStep);

  // Pair of Folded Dusty-Purple Zero-Gravity Loungers & Cream Side Table with White Hurricane Candle Lantern (detail_sheet_1.jpg 402s!)
  const loungeGroup = new THREE.Group();
  const purpleSlingMat = new THREE.MeshStandardMaterial({ color: 0x6c6582, roughness: 0.84 });
  for (let i = 0; i < 2; i++) {
    const zg = new THREE.Group();
    for (const fx of [-0.26, 0.26]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.96, 6), frameBronzeMat);
      bar.position.set(fx, 0.48, 0);
      zg.add(bar);
    }
    const sling = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.04), purpleSlingMat));
    sling.position.set(0, 0.5, 0);
    zg.add(sling);
    zg.position.set(i * 0.24, 0, i * 0.12);
    zg.rotation.x = 0.22;
    zg.rotation.y = 0.35 + i * 0.18;
    loungeGroup.add(zg);
  }
  const sideTbl = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.42), new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.82 })));
  sideTbl.position.set(0.68, 0.24, -0.05);
  loungeGroup.add(sideTbl);
  const candleLantern = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.16), trimMat));
  candleLantern.position.set(0.68, 0.62, -0.05);
  loungeGroup.add(candleLantern);
  const candleRoof = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.1, 4), trimMat);
  candleRoof.rotation.y = Math.PI / 4;
  candleRoof.position.set(0.68, 0.81, -0.05);
  loungeGroup.add(candleRoof);
  loungeGroup.position.set(3.4, 0.14, -8.55);
  exportRoot.add(loungeGroup);

  // Left Backyard Stamped Concrete Grill & Utility Patio seamlessly bridging Shed Alley -> Backyard Wood Deck (f_41_371s.jpg, f_44_398s.jpg!)
  const grillPatio = createWorldTiledBox(4.1, 0.08, 6.2, paverMat, 1.75, 1.75);
  grillPatio.position.set(-6.65, -0.015, -6.75);
  exportRoot.add(grillPatio);

  // Sculpted Draped Grey Barbecue Grill Cover with sloped hood & side tables (f_41_371s.jpg, f_44_398s.jpg!)
  const bbqGroup = new THREE.Group();
  const bbqMat = new THREE.MeshStandardMaterial({ color: 0x727780, roughness: 0.88 });
  const bbqLower = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 1.48), bbqMat));
  bbqLower.position.y = 0.44;
  bbqGroup.add(bbqLower);
  const bbqHood = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.88, 12, 1, false, 0, Math.PI), bbqMat));
  bbqHood.rotation.z = Math.PI / 2;
  bbqHood.rotation.y = Math.PI / 2;
  bbqHood.position.set(0, 0.88, 0);
  bbqGroup.add(bbqHood);
  const bbqTop = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.92), bbqMat));
  bbqTop.position.set(0, 0.96, 0);
  bbqGroup.add(bbqTop);
  // Crisp white "Royal Gourmet" stencil logo printed across the front sloped grill cover hood (f_41_371s.jpg!)
  const rgC = document.createElement('canvas');
  rgC.width = 256; rgC.height = 96;
  const rgCtx = rgC.getContext('2d');
  rgCtx.clearRect(0, 0, 256, 96);
  rgCtx.fillStyle = 'rgba(236,240,244,0.88)';
  rgCtx.font = 'italic 700 30px Georgia, serif';
  rgCtx.textAlign = 'center';
  rgCtx.fillText('Royal', 128, 38);
  rgCtx.font = '700 28px system-ui, sans-serif';
  rgCtx.fillText('Gourmet', 128, 72);
  const rgTex = new THREE.CanvasTexture(rgC);
  rgTex.colorSpace = THREE.SRGBColorSpace;
  const rgLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.16),
    new THREE.MeshStandardMaterial({ map: rgTex, transparent: true, roughness: 0.85 })
  );
  rgLogo.rotation.y = Math.PI / 2;
  rgLogo.position.set(0.285, 0.99, 0);
  bbqGroup.add(rgLogo);
  bbqGroup.position.set(-7.62, 0.02, -6.2);
  exportRoot.add(bbqGroup);

  // Two Dark Charcoal Wicker-Look Square Outdoor Trash Bins with Flared Hinged Lids & White "TRASH" Label (f_41_371s.jpg!)
  const wickerBinMat = new THREE.MeshStandardMaterial({ color: 0x454442, roughness: 0.86 });
  const trashSignCanvas = document.createElement('canvas');
  trashSignCanvas.width = 128; trashSignCanvas.height = 64;
  const tsCtx = trashSignCanvas.getContext('2d');
  tsCtx.fillStyle = '#f2f0ea';
  tsCtx.fillRect(0, 0, 128, 64);
  tsCtx.fillStyle = '#222428';
  tsCtx.font = 'bold 28px system-ui, sans-serif';
  tsCtx.textAlign = 'center';
  tsCtx.textBaseline = 'middle';
  tsCtx.fillText('TRASH', 64, 34);
  const trashSignTex = new THREE.CanvasTexture(trashSignCanvas);
  trashSignTex.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < 2; i++) {
    const tcan = new THREE.Group();
    const tbody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.78, 0.44), wickerBinMat));
    tbody.position.y = 0.39;
    tcan.add(tbody);
    const tlid = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.07, 0.49), wickerBinMat));
    tlid.position.y = 0.81;
    tcan.add(tlid);
    if (i === 1) {
      const tlbl = new THREE.Mesh(
        new THREE.PlaneGeometry(0.28, 0.16),
        new THREE.MeshStandardMaterial({ map: trashSignTex, roughness: 0.8 })
      );
      tlbl.rotation.x = -Math.PI / 2;
      tlbl.position.set(0, 0.848, 0);
      tcan.add(tlbl);
    }
    tcan.position.set(-7.78, 0.02, -4.65 - i * 0.56);
    exportRoot.add(tcan);
  }

  // Iconic 5-Tier Stacked Hollow Grey Cinder-Block Tower beside the Grill with tucked neon-yellow tennis balls & top tan stone brick (f_41_371s.jpg, f_44_398s.jpg!)
  const cinderGroup = new THREE.Group();
  const cBlockMat = new THREE.MeshStandardMaterial({ color: 0xb0aea6, roughness: 0.95 });
  const cHoleMat = new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.95 });
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const by = 0.1 + row * 0.2;
      const bz = (col - 1) * 0.39;
      const blk = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.19, 0.38), cBlockMat));
      blk.position.set(0, by, bz);
      cinderGroup.add(blk);
      for (const hz of [-0.09, 0.09]) {
        const hole = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.11, 0.11), cHoleMat);
        hole.position.set(0, by, bz + hz);
        cinderGroup.add(hole);
      }
    }
  }
  const tennisBallMat = new THREE.MeshStandardMaterial({ color: 0xd8f034, roughness: 0.72 });
  for (const [tbz, tby] of [[-0.09, 0.70], [0.30, 0.70]]) {
    const tBall = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), tennisBallMat);
    tBall.position.set(0.18, tby, tbz);
    cinderGroup.add(tBall);
  }
  const topBrick = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.065, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xbfb298, roughness: 0.92 })
  ));
  topBrick.position.set(0.04, 1.03, -0.36);
  topBrick.rotation.y = 0.18;
  cinderGroup.add(topBrick);
  cinderGroup.position.set(-7.68, 0.02, -7.65);
  exportRoot.add(cinderGroup);

  // Dark Wrought-Iron Square Bistro Table with 4 graceful S-curved cabriole legs next to the Cinder-Block Tower (f_41_371s.jpg!)
  const bistro = new THREE.Group();
  const bTopMesh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.86), frameBronzeMat));
  bTopMesh.position.y = 0.72;
  bistro.add(bTopMesh);
  for (const bx of [-1, 1]) {
    for (const bz of [-1, 1]) {
      const cabCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx * 0.34, 0.70, bz * 0.34),
        new THREE.Vector3(bx * 0.26, 0.48, bz * 0.26),
        new THREE.Vector3(bx * 0.32, 0.24, bz * 0.32),
        new THREE.Vector3(bx * 0.40, 0.0, bz * 0.40),
      ]);
      bistro.add(addShadow(new THREE.Mesh(new THREE.TubeGeometry(cabCurve, 12, 0.016, 6, false), frameBronzeMat)));
    }
  }
  const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.012, 6, 16), frameBronzeMat);
  bRing.rotation.x = Math.PI / 2;
  bRing.position.y = 0.42;
  bistro.add(bRing);
  bistro.position.set(-7.35, 0.02, -8.85);
  exportRoot.add(bistro);

  // Cafe String Lights draped along the backyard left retaining wall & taller 1.92m rear play-lawn wire deer fence (hr_470s.jpg, hr_495s.jpg!)
  addStringLightLine([-8.55, 2.35, -3.5], [-8.55, 1.92, -10.5], 7, 0.24);
  addStringLightLine([-7.8, 1.88, -10.5], [-7.8, 1.88, -17.5], 7, 0.16);
  addStringLightLine([-7.8, 1.88, -17.5], [9.2, 1.88, -17.5], 12, 0.18);

  const backLight = new THREE.PointLight(0xffcb82, 0.15, 17, 1.4);
  backLight.position.set(0.3, 2.9, -4.8);
  exportRoot.add(backLight);
  eveningPointLights.push({ light: backLight, maxIntensity: 3.4 });

  // --- GREEN ARTIFICIAL-TURF FENCED PLAY LAWN & BACK-RIGHT GATE ENTRY STRIP (fe_00_220s.jpg, fe_36_421s.jpg!) ---
  const playLawn = addShadow(new THREE.Mesh(new THREE.BoxGeometry(17.1, 0.06, 8.2), turfMat), false, true);
  playLawn.position.set(0.75, -0.01, -13.6);
  exportRoot.add(playLawn);
  // Green turf corridor directly inside the backyard gate connecting stepping stones -> backyard deck & play lawn!
  const gateTurf = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 5.8), turfMat), false, true);
  gateTurf.position.set(7.7, -0.01, -6.78);
  exportRoot.add(gateTurf);

  // Continuous horizontal cedar perimeter fence enclosing the ENTIRE right (+X = 9.28) side of the backyard!
  exportRoot.add(createFenceRun({ x1: 9.28, z1: -17.6, x2: 9.28, z2: -3.95, height: 1.68, fenceMat, postMat: woodPostMat }));
  addCollider(9.1, 9.48, -17.6, -3.95, 2.2);
  minimapFeatures.push({ type: 'fence', x1: 9.28, z1: -17.6, x2: 9.28, z2: -3.95 });

  // TALL Exterior Horizontal-Plank Timber Retaining Wall Skirt & Heavy Buttress Posts with top cap rail descending down into the North ravine (hr_345s, hr_395s, hr_425s, 430s-440s!)
  const northRetSkirt = createWorldTiledBox(0.24, 2.55, 18.2, retainingMat, 2.2, 1.8);
  northRetSkirt.position.set(9.34, -1.22, -8.6);
  exportRoot.add(northRetSkirt);
  const northRetCap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 18.3), woodPostMat));
  northRetCap.position.set(9.38, 0.07, -8.6);
  exportRoot.add(northRetCap);
  for (let pz = -17.6; pz <= 0.4; pz += 1.8) {
    const buttress = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.18, 0.18), woodPostMat));
    buttress.position.set(9.48, -0.42, pz);
    exportRoot.add(buttress);
    const bCap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.22), darkMetalMat);
    bCap.position.set(9.48, 1.69, pz);
    exportRoot.add(bCap);
  }
  // Returned rear-corner timber retaining wall wing holding up the back-right play lawn corner above the ravine trail (430s, 435s, 440s!)
  const rearRetWing = createWorldTiledBox(3.4, 2.35, 0.24, retainingMat, 2.2, 1.8);
  rearRetWing.position.set(7.65, -1.12, -17.65);
  exportRoot.add(rearRetWing);
  // White circular PVC drainage weep-pipe outlet protruding through the lower corner face of the timber retaining wall (v3_430s.jpg!)
  const weepPipe = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.24, 10), trimMat));
  weepPipe.rotation.x = Math.PI / 2;
  weepPipe.position.set(9.05, -0.22, -17.82);
  exportRoot.add(weepPipe);
  const weepHole = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), darkMetalMat);
  weepHole.rotation.y = Math.PI;
  weepHole.position.set(9.05, -0.22, -17.942);
  exportRoot.add(weepHole);
  // Weathered diagonal wooden plank pile stacked on the uphill left wooded slope behind the retaining wall (vid3 510s!)
  const plankPile = new THREE.Group();
  for (let pl = 0; pl < 7; pl++) {
    const board = addShadow(new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.045, 2.4 + (pl % 3) * 0.35),
      pl % 2 === 0 ? woodPostMat : fenceMat
    ));
    board.position.set((pl % 3 - 1) * 0.22, 0.04 + Math.floor(pl / 3) * 0.06, (pl % 2) * 0.14);
    board.rotation.y = 0.28 + (pl % 3) * 0.08;
    plankPile.add(board);
  }
  const ppX = -10.8, ppZ = -2.4;
  plankPile.position.set(ppX, computeSceneGroundY(ppX, ppZ) + 0.08, ppZ);
  plankPile.rotation.z = -0.26;
  exportRoot.add(plankPile);

  // Massive Mossy Charred Redwood Stump with Iconic Weathered Red "KEEP OUT" Sign & Fallen Nurse Log outside back-right corner (hr_425s.jpg, 420s-430s!)
  const stumpX = 11.4;
  const stumpZ = -16.4;
  const stumpY = computeSceneGroundY(stumpX, stumpZ);
  const keepOutStump = new THREE.Group();
  const mossyBarkMat = new THREE.MeshStandardMaterial({ color: 0x4d503c, roughness: 0.96 });
  const koStumpBody = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.08, 2.35, 10), mossyBarkMat));
  koStumpBody.position.y = 1.05;
  keepOutStump.add(koStumpBody);
  const koC = document.createElement('canvas');
  koC.width = 192; koC.height = 144;
  const koc = koC.getContext('2d');
  koc.fillStyle = '#a43632';
  koc.fillRect(0, 0, 192, 144);
  koc.strokeStyle = '#3b2e24';
  koc.lineWidth = 10;
  koc.strokeRect(5, 5, 182, 134);
  koc.fillStyle = '#e8e4dc';
  koc.font = '800 50px system-ui, sans-serif';
  koc.textAlign = 'center';
  koc.fillText('KEEP', 96, 62);
  koc.fillText('OUT', 96, 114);
  const koTex = new THREE.CanvasTexture(koC);
  koTex.colorSpace = THREE.SRGBColorSpace;
  const koSign = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.44), new THREE.MeshStandardMaterial({ map: koTex, roughness: 0.78 })));
  koSign.position.set(0.76, 1.55, 0.15);
  koSign.rotation.y = 0.25;
  keepOutStump.add(koSign);
  keepOutStump.position.set(stumpX, stumpY - 0.15, stumpZ);
  exportRoot.add(keepOutStump);
  // Mossy fallen nurse log angled along the ravine trail beside the retaining wall + yellow-sleeved utility guy wire (420s, hr_425s, v3_430s.jpg!)
  const nurseLog = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 4.4, 9), mossyBarkMat));
  nurseLog.rotation.set(0.18, 0.32, Math.PI / 2 - 0.28);
  nurseLog.position.set(11.1, stumpY + 0.32, -18.5);
  exportRoot.add(nurseLog);
  const guyGuardMat = new THREE.MeshStandardMaterial({ color: 0xe6c328, roughness: 0.45 });
  const guyP0 = new THREE.Vector3(12.2, computeSceneGroundY(12.2, -14.8) - 0.05, -14.8);
  const guyP1 = new THREE.Vector3(13.6, guyP0.y + 2.35, -13.9);
  const guyDir = guyP1.clone().sub(guyP0);
  const guySleeve = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, guyDir.length(), 7), guyGuardMat));
  guySleeve.position.copy(guyP0).add(guyP1).multiplyScalar(0.5);
  guySleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), guyDir.clone().normalize());
  exportRoot.add(guySleeve);
  const guyUpperP2 = guyP1.clone().add(guyDir.clone().normalize().multiplyScalar(6.5));
  const guyUpperDir = guyUpperP2.clone().sub(guyP1);
  const guyWire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, guyUpperDir.length(), 5), darkMetalMat);
  guyWire.position.copy(guyP1).add(guyUpperP2).multiplyScalar(0.5);
  guyWire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), guyUpperDir.normalize());
  exportRoot.add(guyWire);

  // Wooden backyard gate opening directly from the stepping-stone path (z=-3.92) INTO the green fenced backyard (fe_00_220s.jpg, f_45_407s.jpg!)
  // Left latch post & short fence wing attached to the deeper stepped-out rear bay corner (x=7.88..8.12)
  exportRoot.add(createFenceRun({ x1: 7.88, z1: -3.92, x2: 8.12, z2: -3.92, height: 1.48, fenceMat, postMat: woodPostMat }));
  // Right gate leaf swung open inward into the backyard from the outer corner (x=9.28, z=-3.95) -> wide walkable entry (x=8.12..9.05)!
  exportRoot.add(createFenceRun({ x1: 9.28, z1: -3.95, x2: 8.95, z2: -4.85, height: 1.48, fenceMat, postMat: woodPostMat }));
  // Diagonal timber Z-brace bar + twin black steel strap hinges & thumb latch on the wooden backyard gate (f_24_218s.jpg, f_45_407s.jpg!)
  const gateP0 = new THREE.Vector3(9.23, 0.24, -4.02);
  const gateP1 = new THREE.Vector3(8.95, 1.24, -4.78);
  const gateBraceDir = gateP1.clone().sub(gateP0);
  const gateBrace = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.055, gateBraceDir.length(), 0.085), woodPostMat));
  gateBrace.position.copy(gateP0).add(gateP1).multiplyScalar(0.5);
  gateBrace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), gateBraceDir.normalize());
  exportRoot.add(gateBrace);
  for (const hy of [0.34, 1.18]) {
    const gHinge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.075, 0.22), darkMetalMat);
    gHinge.position.set(9.21, hy, -4.08);
    gHinge.rotation.y = 0.36;
    exportRoot.add(gHinge);
  }
  const gLatch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.14), darkMetalMat);
  gLatch.position.set(8.96, 1.24, -4.82);
  exportRoot.add(gLatch);

  // Sculpted Ceramic Lantern Owl perched right on the wooden gate rail beside the back-right corner (sheet_3.jpg 416s!)
  const owlGroup = new THREE.Group();
  const owlStoneMat = new THREE.MeshStandardMaterial({ color: 0xa99e76, roughness: 0.78 });
  const owlDarkMat = new THREE.MeshStandardMaterial({ color: 0x2c2922, roughness: 0.9 });
  const owlBody = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), owlStoneMat));
  owlBody.scale.set(0.95, 1.3, 0.85);
  owlBody.position.y = 0.14;
  owlGroup.add(owlBody);
  // Hollow circular candle cutout on owl's lower belly
  const owlCutout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), owlDarkMat);
  owlCutout.rotation.x = Math.PI / 2;
  owlCutout.position.set(0, 0.085, 0.085);
  owlGroup.add(owlCutout);
  // Twin owl ear tufts, large ringed eyes & tiny beak
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 6), owlStoneMat);
    ear.position.set(s * 0.065, 0.285, 0.01);
    ear.rotation.z = s * -0.25;
    owlGroup.add(ear);
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.01, 6, 12), owlStoneMat);
    eyeRing.position.set(s * 0.044, 0.215, 0.086);
    owlGroup.add(eyeRing);
    const eyePupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), owlDarkMat);
    eyePupil.position.set(s * 0.044, 0.215, 0.088);
    owlGroup.add(eyePupil);
  }
  const owlBeak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.045, 5), new THREE.MeshStandardMaterial({ color: 0x877b56, roughness: 0.8 }));
  owlBeak.rotation.x = Math.PI / 2 + 0.35;
  owlBeak.position.set(0, 0.185, 0.105);
  owlGroup.add(owlBeak);
  owlGroup.position.set(8.0, 1.48, -3.92);
  owlGroup.rotation.y = Math.PI;
  exportRoot.add(owlGroup);

  // Complete Bird-Watching Station on right backyard cedar fence corner (front_entry_sheet_0.jpg 220s-230s!)
  const bfPost = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.95, 0.11), woodPostMat));
  bfPost.position.set(9.28, 1.48, -4.02);
  exportRoot.add(bfPost);
  // Smart Camera Bird Feeder (solar roof, dark body, camera lens, seed perch tray)
  const bfGroup = new THREE.Group();
  const bfBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.22), darkMetalMat));
  bfGroup.add(bfBody);
  const bfRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.3), new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.4, metalness: 0.3 })));
  bfRoof.position.set(0, 0.17, 0);
  bfRoof.rotation.z = 0.18;
  bfGroup.add(bfRoof);
  const bfLens = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x101418, roughness: 0.2, metalness: 0.8 }));
  bfLens.rotation.z = Math.PI / 2;
  bfLens.position.set(-0.125, 0.02, 0);
  bfGroup.add(bfLens);
  const bfTray = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.24), woodPostMat));
  bfTray.position.set(-0.08, -0.15, 0);
  bfGroup.add(bfTray);
  bfGroup.position.set(9.18, 1.88, -4.02);
  exportRoot.add(bfGroup);

  // Curved black shepherd's hook hanging two lantern/tube bird feeders just past the fence (226s, 230s!)
  const hookPole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 2.35, 8), darkMetalMat);
  hookPole.position.set(9.75, 1.18, -5.05);
  exportRoot.add(hookPole);
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(9.75, 2.32, -5.05),
    new THREE.Vector3(9.75, 2.52, -5.25),
    new THREE.Vector3(9.75, 2.42, -5.48),
  ]);
  exportRoot.add(new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 12, 0.014, 6, false), darkMetalMat));
  // Lantern gazebo feeder hanging from hook
  const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 6), darkMetalMat);
  lanternRoof.position.set(9.75, 2.24, -5.48);
  exportRoot.add(lanternRoof);
  const lanternBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.22, 8),
    new THREE.MeshPhysicalMaterial({ color: 0xdce4ea, roughness: 0.2, transparent: true, opacity: 0.65 })
  );
  lanternBody.position.set(9.75, 2.08, -5.48);
  exportRoot.add(lanternBody);
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.04, 8), darkMetalMat);
  lanternBase.position.set(9.75, 1.96, -5.48);
  exportRoot.add(lanternBase);
  // Green/yellow tube feeder beside it
  const tubeFeeder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0x9ab046, roughness: 0.55 })
  );
  tubeFeeder.position.set(9.75, 1.98, -4.72);
  exportRoot.add(tubeFeeder);
  const hookArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), darkMetalMat);
  hookArm2.rotation.x = Math.PI / 2;
  hookArm2.position.set(9.75, 2.22, -4.88);
  exportRoot.add(hookArm2);

  // Small rustic wooden birdhouse mounted on the giant redwood trunk beyond the right fence (220s, 226s!)
  const birdHouse = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.18), new THREE.MeshStandardMaterial({ color: 0xaa9272, roughness: 0.88 })));
  birdHouse.position.set(10.55, 2.35, -6.2);
  exportRoot.add(birdHouse);

  // Reusable Extruded 5-Pointed Rustic Dark-Metal Barn Star Geometry (sheet_1.jpg 200s, detail_sheet_1.jpg 402s!)
  const barnStarShape = new THREE.Shape();
  for (let p = 0; p < 10; p++) {
    const a = (p / 10) * Math.PI * 2 + Math.PI / 2;
    const rad = p % 2 === 0 ? 0.2 : 0.082;
    if (p === 0) barnStarShape.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else barnStarShape.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  barnStarShape.closePath();
  const barnStarGeo = new THREE.ExtrudeGeometry(barnStarShape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
  barnStarGeo.center();
  const rusticStarMat = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.68, metalness: 0.55 });
  // Rustic barn star & 3 weathered framed wooden fence plaques mounted along the right solid cedar perimeter fence (detail_sheet_1.jpg 402s, v3_495s.jpg!)
  const rightFenceStar = new THREE.Mesh(barnStarGeo, rusticStarMat);
  rightFenceStar.rotation.y = -Math.PI / 2;
  rightFenceStar.position.set(9.18, 1.32, -13.95);
  exportRoot.add(rightFenceStar);
  for (const [pz, pw, ph, bg, fg, txt] of [
    [-12.88, 0.34, 0.44, '#5a4e42', '#d2c6b2', 'CAMP'],
    [-11.25, 0.52, 0.36, '#7c826e', '#2f342c', 'GARDEN'],
    [-7.85, 0.48, 0.32, '#4a4e54', '#c8ccd0', 'HOME'],
  ]) {
    const pqC = document.createElement('canvas');
    pqC.width = 128; pqC.height = 96;
    const pctx = pqC.getContext('2d');
    pctx.fillStyle = bg;
    pctx.fillRect(0, 0, 128, 96);
    pctx.strokeStyle = '#383028';
    pctx.lineWidth = 10;
    pctx.strokeRect(5, 5, 118, 86);
    pctx.fillStyle = fg;
    pctx.font = '700 22px Georgia, serif';
    pctx.textAlign = 'center';
    pctx.textBaseline = 'middle';
    pctx.fillText(txt, 64, 48);
    const pqTex = new THREE.CanvasTexture(pqC);
    pqTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = addShadow(new THREE.Mesh(
      new THREE.BoxGeometry(0.036, ph, pw),
      [
        new THREE.MeshStandardMaterial({ map: pqTex, roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ map: pqTex, roughness: 0.82 }),
        woodPostMat, woodPostMat, woodPostMat, woodPostMat,
      ]
    ));
    plaque.position.set(9.19, 1.32, pz);
    exportRoot.add(plaque);
  }

  // Coiled green garden hose tucked outside the left backyard hog-wire gate (detail_sheet_1.jpg 175s!)
  const hoseMat = new THREE.MeshStandardMaterial({ color: 0x3d7b4a, roughness: 0.62 });
  for (let ring = 0; ring < 3; ring++) {
    const hCoil = addShadow(new THREE.Mesh(new THREE.TorusGeometry(0.22 + ring * 0.045, 0.018, 6, 18), hoseMat));
    hCoil.rotation.x = Math.PI / 2;
    hCoil.position.set(-8.12, 0.035 + ring * 0.028, -11.95);
    exportRoot.add(hCoil);
  }

  function createWireFenceRun(x1, z1, x2, z2, height = 1.48) {
    const g = new THREE.Group();
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    for (const ry of [0.12, height - 0.06]) {
      const rail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, len), woodPostMat));
      rail.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2);
      rail.rotation.y = angle;
      g.add(rail);
    }
    const wireCanvas = document.createElement('canvas');
    wireCanvas.width = 128;
    wireCanvas.height = 128;
    const wctx = wireCanvas.getContext('2d');
    wctx.strokeStyle = 'rgba(28,32,36,0.85)';
    wctx.lineWidth = 4;
    for (let k = 0; k <= 128; k += 16) {
      wctx.beginPath(); wctx.moveTo(k, 0); wctx.lineTo(k, 128); wctx.stroke();
      wctx.beginPath(); wctx.moveTo(0, k); wctx.lineTo(128, k); wctx.stroke();
    }
    const wireTex = new THREE.CanvasTexture(wireCanvas);
    wireTex.wrapS = THREE.RepeatWrapping;
    wireTex.wrapT = THREE.RepeatWrapping;
    wireTex.repeat.set(Math.max(1, Math.round(len * 1.4)), 2);
    const meshPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(len, height - 0.16),
      new THREE.MeshStandardMaterial({ map: wireTex, transparent: true, side: THREE.DoubleSide })
    );
    meshPlane.position.set((x1 + x2) / 2, height / 2, (z1 + z2) / 2);
    meshPlane.rotation.y = angle + Math.PI / 2;
    g.add(meshPlane);
    const steps = Math.max(2, Math.round(len / 2.3));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + dx * t;
      const pz = z1 + dz * t;
      const post = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, height + 0.08, 0.11), woodPostMat));
      post.position.set(px, (height + 0.08) / 2, pz);
      g.add(post);
      if (i % 2 === 1 && i < steps) {
        const star = addShadow(new THREE.Mesh(barnStarGeo, rusticStarMat));
        const isZRun = Math.abs(dz) > Math.abs(dx);
        star.position.set(px + (isZRun ? 0.08 : 0), height - 0.24, pz + (isZRun ? 0 : 0.08));
        if (isZRun) star.rotation.y = Math.PI / 2;
        g.add(star);
      }
      // Diagonal timber K-bracing on end bays & gate frame (hr_470s.jpg, hr_495s.jpg!)
      if (i === 0 || i === steps - 1) {
        const nx = x1 + dx * ((i + 1) / steps);
        const nz = z1 + dz * ((i + 1) / steps);
        const p0 = new THREE.Vector3(px, 0.14, pz);
        const p1 = new THREE.Vector3(nx, height - 0.1, nz);
        const bDir = p1.clone().sub(p0);
        const brace = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, bDir.length(), 0.075), woodPostMat));
        brace.position.copy(p0).add(p1).multiplyScalar(0.5);
        brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bDir.normalize());
        g.add(brace);
      }
    }
    return g;
  }

  exportRoot.add(createWireFenceRun(-7.8, -17.6, 9.28, -17.6, 1.92));
  exportRoot.add(createWireFenceRun(-7.8, -9.8, -7.8, -17.6, 1.92));
  addCollider(-7.9, 9.35, -17.9, -17.4, 2.0);
  addCollider(-8.0, -7.6, -17.6, -9.8, 2.0);
  minimapFeatures.push({ type: 'fence', x1: -7.8, z1: -17.6, x2: 9.28, z2: -17.6 });
  minimapFeatures.push({ type: 'fence', x1: -7.8, z1: -9.8, x2: -7.8, z2: -17.6 });

  // Trampoline with Real Inward-Curved Arched Fiberglass Enclosure Poles, Top Ring & 2-Step Access Ladder (vid3 455s-470s!)
  const tramp = new THREE.Group();
  const trampR = 1.85;
  const trampMatMesh = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(trampR, trampR, 0.08, 24), darkMetalMat));
  trampMatMesh.position.y = 0.85;
  tramp.add(trampMatMesh);
  // Crisp white circular jump-target logo centered on top of the black trampoline mat (v3_465s!)
  const trampLogoRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 24), trimMat);
  trampLogoRing.rotation.x = -Math.PI / 2;
  trampLogoRing.position.y = 0.896;
  tramp.add(trampLogoRing);
  const trampLogoDot = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), trimMat);
  trampLogoDot.rotation.x = -Math.PI / 2;
  trampLogoDot.position.y = 0.896;
  tramp.add(trampLogoDot);
  const trampPad = new THREE.Mesh(
    new THREE.TorusGeometry(trampR - 0.06, 0.12, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0x24344c, roughness: 0.68 })
  );
  trampPad.rotation.x = Math.PI / 2;
  trampPad.position.y = 0.88;
  tramp.add(trampPad);
  // W-shaped steel legs under frame
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.86, 6), darkMetalMat);
    leg.position.set(Math.cos(a) * (trampR - 0.06), 0.43, Math.sin(a) * (trampR - 0.06));
    tramp.add(leg);
    // Gracefully inward-arched fiberglass enclosure pole curving from frame rim up to top tension ring (455s, 460s!)
    const ca = Math.cos(a), sa = Math.sin(a);
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * trampR, 0.84, sa * trampR),
      new THREE.Vector3(ca * (trampR + 0.14), 1.62, sa * (trampR + 0.14)),
      new THREE.Vector3(ca * (trampR + 0.04), 2.34, sa * (trampR + 0.04)),
      new THREE.Vector3(ca * (trampR - 0.18), 2.68, sa * (trampR - 0.18)),
    ]);
    tramp.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 12, 0.024, 6, false), darkMetalMat));
  }
  const topNetRing = new THREE.Mesh(new THREE.TorusGeometry(trampR - 0.18, 0.02, 6, 28), darkMetalMat);
  topNetRing.rotation.x = Math.PI / 2;
  topNetRing.position.y = 2.68;
  tramp.add(topNetRing);
  // Radial seam lines around the blue spring pad + bright yellow vertical zipper-entry strip above the 2-step ladder (v3_455s_tramp.jpg!)
  for (let sm = 0; sm < 6; sm++) {
    const a = (sm / 6) * Math.PI * 2;
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.018), darkMetalMat);
    seam.position.set(Math.cos(a) * (trampR - 0.06), 0.995, Math.sin(a) * (trampR - 0.06));
    seam.rotation.y = -a;
    tramp.add(seam);
  }
  const trampZipMat = new THREE.MeshStandardMaterial({ color: 0xe2c836, roughness: 0.55 });
  const trampZip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.56, 0.02), trampZipMat);
  trampZip.position.set(0.18, 1.72, trampR - 0.06);
  tramp.add(trampZip);
  const netMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(trampR - 0.16, trampR, 1.8, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x15181c, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
  );
  netMesh.position.y = 1.78;
  tramp.add(netMesh);
  // Black 2-step steel trampoline access ladder hooked onto the front (+Z) rim (455s!)
  const trampLadder = new THREE.Group();
  for (const lx of [-0.19, 0.19]) {
    const rail = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.02, 6), darkMetalMat));
    rail.position.set(lx, 0.45, 0.2);
    rail.rotation.x = -0.36;
    trampLadder.add(rail);
  }
  for (let r = 0; r < 2; r++) {
    const rung = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.028, 0.075), darkMetalMat));
    rung.position.set(0, 0.28 + r * 0.3, 0.26 - r * 0.11);
    trampLadder.add(rung);
  }
  trampLadder.position.set(0.18, 0, trampR + 0.02);
  tramp.add(trampLadder);
  tramp.position.set(-4.6, 0, -14.2);
  exportRoot.add(tramp);
  addContactShadow(-4.6, 0.025, -14.2, 4.1, 4.1);
  addCollider(-6.5, -2.7, -16.1, -12.3, 3.0);

  // Pair of Mossy Flat-Cut Twin Redwood Stumps, Mossy Forest Boulder & Round Cast-Iron Pit Cover outside rear-left fence (v3_455s_tramp.jpg, 480s!)
  const twinStumpMat = new THREE.MeshStandardMaterial({ color: 0x586041, roughness: 0.96 });
  for (const [sx, sz, sr, sh] of [[-10.8, -14.8, 0.56, 1.08], [-11.6, -15.9, 0.48, 0.86]]) {
    const sy = computeSceneGroundY(sx, sz);
    const st = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(sr * 0.9, sr * 1.15, sh, 10), twinStumpMat));
    st.position.set(sx, sy + sh * 0.42, sz);
    exportRoot.add(st);
  }
  const boulderX = -9.4, boulderZ = -18.8;
  const boulderY = computeSceneGroundY(boulderX, boulderZ);
  const mossyBoulder = addShadow(new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.46, 1),
    new THREE.MeshStandardMaterial({ color: 0x626b54, roughness: 0.95 })
  ));
  mossyBoulder.scale.set(1.25, 0.72, 1.05);
  mossyBoulder.position.set(boulderX, boulderY + 0.22, boulderZ);
  exportRoot.add(mossyBoulder);
  const pitLidX = -9.6, pitLidZ = -13.1;
  const pitLidY = computeSceneGroundY(pitLidX, pitLidZ);
  const pitLid = addShadow(new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.38, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x4b4642, roughness: 0.86, metalness: 0.35 })
  ));
  pitLid.position.set(pitLidX, pitLidY + 0.04, pitLidZ);
  exportRoot.add(pitLid);

  // Blue A-Frame Soccer/Baseball Rebounder with Taut Black Diamond-Mesh Net & Soccer Balls (v3_455s_tramp.jpg, f_18!)
  const blueFrameMat = new THREE.MeshStandardMaterial({ color: 0x3a56b8, roughness: 0.45, metalness: 0.45 });
  const aFrame = new THREE.Group();
  for (const az of [-0.65, 0.65]) {
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 6), blueFrameMat);
      leg.position.set(side * 0.42, 0.88, az);
      leg.rotation.z = side * 0.42;
      aFrame.add(leg);
    }
  }
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8), blueFrameMat);
  topBar.rotation.x = Math.PI / 2;
  topBar.position.y = 1.74;
  aFrame.add(topBar);
  const botBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.4, 8), blueFrameMat);
  botBar.rotation.x = Math.PI / 2;
  botBar.position.set(0.68, 0.14, 0);
  aFrame.add(botBar);
  const rebNetC = document.createElement('canvas');
  rebNetC.width = 128; rebNetC.height = 128;
  const rnc = rebNetC.getContext('2d');
  rnc.strokeStyle = 'rgba(20, 24, 30, 0.88)';
  rnc.lineWidth = 3;
  for (let k = -128; k <= 256; k += 18) {
    rnc.beginPath(); rnc.moveTo(k, 0); rnc.lineTo(k + 128, 128); rnc.stroke();
    rnc.beginPath(); rnc.moveTo(k, 128); rnc.lineTo(k + 128, 0); rnc.stroke();
  }
  const rebNetTex = new THREE.CanvasTexture(rebNetC);
  rebNetTex.wrapS = THREE.RepeatWrapping;
  rebNetTex.wrapT = THREE.RepeatWrapping;
  rebNetTex.repeat.set(3, 3);
  const rebNet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 1.66),
    new THREE.MeshStandardMaterial({ map: rebNetTex, transparent: true, side: THREE.DoubleSide })
  );
  rebNet.rotation.y = Math.PI / 2;
  rebNet.rotation.x = -0.38;
  rebNet.position.set(0.36, 0.92, 0);
  aFrame.add(rebNet);
  // White soccer ball & yellow kickball resting by the rebounder base (v3_455s_tramp.jpg!)
  const sBallW = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), trimMat));
  sBallW.position.set(0.95, 0.115, 0.42);
  aFrame.add(sBallW);
  const sBallY = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe6c83e, roughness: 0.55 })));
  sBallY.position.set(0.74, 0.095, -0.32);
  aFrame.add(sBallY);
  aFrame.position.set(-6.6, 0, -11.4);
  exportRoot.add(aFrame);

  const domeGroup = new THREE.Group();
  const domeIco = new THREE.IcosahedronGeometry(1.55, 1);
  const posAttr = domeIco.attributes.position;
  const edgeSet = new Set();
  const redTubeMat = new THREE.MeshStandardMaterial({ color: 0xc84b3c, roughness: 0.42, metalness: 0.4 });
  const blueTubeMat = new THREE.MeshStandardMaterial({ color: 0x3b6ea5, roughness: 0.42, metalness: 0.4 });
  let strutIdx = 0;

  function addStrut(a, b) {
    if (a.y < -0.15 || b.y < -0.15) return;
    const key = [a, b].map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`).sort().join('|');
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const cyl = addShadow(new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, len, 6),
      strutIdx++ % 2 === 0 ? redTubeMat : blueTubeMat
    ));
    cyl.position.copy(mid);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    domeGroup.add(cyl);
  }
  for (let i = 0; i < posAttr.count; i += 3) {
    const v0 = new THREE.Vector3().fromBufferAttribute(posAttr, i);
    const v1 = new THREE.Vector3().fromBufferAttribute(posAttr, i + 1);
    const v2 = new THREE.Vector3().fromBufferAttribute(posAttr, i + 2);
    addStrut(v0, v1); addStrut(v1, v2); addStrut(v2, v0);
  }
  domeGroup.position.set(4.55, 0.04, -12.0);
  exportRoot.add(domeGroup);
  addCollider(3.0, 6.1, -13.5, -10.5, 1.8);

  // Two-Tone Brick-Red & Stone-Grey Cottage Kids Playhouse with Flower Box, Mullions, Chimney & Yellow-and-White Striped Umbrella (f_18_164s.jpg!)
  const playhouse = new THREE.Group();
  const phStoneMat = new THREE.MeshStandardMaterial({ color: 0xc2c3be, roughness: 0.82 });
  const phBrickMat = new THREE.MeshStandardMaterial({ color: 0x8e3b42, roughness: 0.78 });
  const phRoofMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.76 });
  // Main stone cottage wing (left) + molded lower stone-lattice decorative relief panels + brick-red gable entry wing (right) (v3_495s.jpg!)
  const phStone = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 1.28), phStoneMat));
  phStone.position.set(-0.28, 0.625, 0);
  playhouse.add(phStone);
  const phStoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xaeafa8, roughness: 0.86 });
  for (const px of [-0.62, -0.28, 0.06]) {
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.03), phStoneTrimMat);
    pFrame.position.set(px, 0.24, 0.65);
    playhouse.add(pFrame);
    for (const ang of [0.68, -0.68]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.042), phStoneMat);
      bar.position.set(px, 0.24, 0.656);
      bar.rotation.z = ang;
      playhouse.add(bar);
    }
  }
  const phBrick = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.38, 1.34), phBrickMat));
  phBrick.position.set(0.45, 0.69, 0.04);
  playhouse.add(phBrick);
  const phRoofMain = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 1.48), phRoofMat));
  phRoofMain.position.set(0.08, 1.36, 0.02);
  playhouse.add(phRoofMain);
  const phGableRoof = createGableRoof({
    span: 0.86, length: 1.42, rise: 0.42, eaveOverhang: 0.08, gableOverhang: 0.08,
    thickness: 0.06, roofMat: phRoofMat, trimMat: phBrickMat, addGutters: false, exposedRafters: false,
  });
  phGableRoof.position.set(0.45, 1.36, 0.04);
  playhouse.add(phGableRoof);
  const phChimney = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.22), phBrickMat));
  phChimney.position.set(-0.52, 1.56, -0.18);
  playhouse.add(phChimney);
  // Half Dutch door with brass knob + mullioned window & green window flower box
  const phDoor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.86, 0.06), new THREE.MeshStandardMaterial({ color: 0x5c3c36, roughness: 0.8 }));
  phDoor.position.set(0.45, 0.44, 0.72);
  playhouse.add(phDoor);
  const phWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.06), trimMat);
  phWinFrame.position.set(-0.28, 0.76, 0.65);
  playhouse.add(phWinFrame);
  const phWinGlass = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.08), darkMetalMat);
  phWinGlass.position.set(-0.28, 0.76, 0.66);
  playhouse.add(phWinGlass);
  const phMullV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.095), trimMat);
  phMullV.position.set(-0.28, 0.76, 0.665);
  playhouse.add(phMullV);
  const phMullH = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.095), trimMat);
  phMullH.position.set(-0.28, 0.76, 0.665);
  playhouse.add(phMullH);
  const phFlowerBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.16), new THREE.MeshStandardMaterial({ color: 0x3b6c46, roughness: 0.76 })));
  phFlowerBox.position.set(-0.28, 0.49, 0.72);
  playhouse.add(phFlowerBox);
  for (const [fx, fCol] of [[-0.42, 0xe86a7c], [-0.28, 0xf2d24b], [-0.14, 0x9b6ed8]]) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), new THREE.MeshStandardMaterial({ color: fCol, roughness: 0.68 }));
    fl.position.set(fx, 0.59, 0.72);
    playhouse.add(fl);
  }
  // Cute Yellow-and-White Striped Kids Patio Umbrella beside the playhouse (f_18_164s.jpg!)
  const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.65, 8), trimMat);
  umbPole.position.set(1.28, 0.82, -0.15);
  playhouse.add(umbPole);
  const umbCanvas = document.createElement('canvas');
  umbCanvas.width = 256; umbCanvas.height = 64;
  const uCtx = umbCanvas.getContext('2d');
  for (let s = 0; s < 16; s++) {
    uCtx.fillStyle = s % 2 === 0 ? '#e6c858' : '#f4f2ea';
    uCtx.fillRect(s * 16, 0, 16, 64);
  }
  const umbTex = new THREE.CanvasTexture(umbCanvas);
  umbTex.colorSpace = THREE.SRGBColorSpace;
  const umbCanopy = addShadow(new THREE.Mesh(
    new THREE.ConeGeometry(0.82, 0.28, 12),
    new THREE.MeshStandardMaterial({ map: umbTex, roughness: 0.82, side: THREE.DoubleSide })
  ));
  umbCanopy.position.set(1.28, 1.66, -0.15);
  playhouse.add(umbCanopy);
  // Weathered wooden ramp board/plank resting at the front-left foot of the cottage playhouse (v3_495s.jpg!)
  const phRamp = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.045, 0.34), woodPostMat));
  phRamp.position.set(-0.35, 0.08, 0.86);
  phRamp.rotation.set(0.14, 0.08, -0.05);
  playhouse.add(phRamp);
  playhouse.position.set(5.95, 0, -16.0);
  playhouse.rotation.y = -0.36;
  exportRoot.add(playhouse);
  addContactShadow(5.95, 0.025, -16.0, 2.2, 1.8);
  addCollider(4.9, 7.0, -16.9, -15.1, 1.9);

  // Blue Kids Soccer Goal with white mesh net along the right play lawn fence (detail_sheet_0.jpg 168s, detail_sheet_1.jpg 402s!)
  const goalGroup = new THREE.Group();
  for (const gz of [-0.62, 0.62]) {
    const gPost = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.96, 8), blueFrameMat));
    gPost.position.set(0, 0.48, gz);
    goalGroup.add(gPost);
    const gBack = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.05, 6), blueFrameMat);
    gBack.position.set(0.32, 0.45, gz);
    gBack.rotation.z = 0.56;
    goalGroup.add(gBack);
  }
  const gCross = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.28, 8), blueFrameMat));
  gCross.rotation.x = Math.PI / 2;
  gCross.position.set(0, 0.96, 0);
  goalGroup.add(gCross);
  const goalNetMat = new THREE.MeshStandardMaterial({ color: 0xecf0f5, transparent: true, opacity: 0.36, side: THREE.DoubleSide });
  const gBackNet = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.04), goalNetMat);
  gBackNet.position.set(0.34, 0.46, 0);
  gBackNet.rotation.y = Math.PI / 2;
  gBackNet.rotation.x = 0.52;
  goalGroup.add(gBackNet);
  goalGroup.position.set(7.95, 0.02, -13.1);
  exportRoot.add(goalGroup);
  // Step2 Up & Down lime-green & sunny-yellow wavy kids' ride-on roller coaster ramp track + blue/red coaster car along right fence (v3_495s.jpg!)
  const coasterGroup = new THREE.Group();
  const cYellowMat = new THREE.MeshStandardMaterial({ color: 0xe6c838, roughness: 0.56 });
  const cGreenMat = new THREE.MeshStandardMaterial({ color: 0x6ea644, roughness: 0.58 });
  const cBlueMat = new THREE.MeshStandardMaterial({ color: 0x3b6cb8, roughness: 0.48 });
  const cRedMat = new THREE.MeshStandardMaterial({ color: 0xc23c38, roughness: 0.5 });
  const trackPts = [
    new THREE.Vector3(0, 0.06, -1.12),
    new THREE.Vector3(0, 0.16, -0.55),
    new THREE.Vector3(0, 0.14, 0.08),
    new THREE.Vector3(0, 0.34, 0.62),
    new THREE.Vector3(0, 0.36, 1.05),
  ];
  for (let s = 0; s < trackPts.length - 1; s++) {
    const pA = trackPts[s], pB = trackPts[s + 1];
    const len = pA.distanceTo(pB);
    const seg = addShadow(new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.07, len + 0.04),
      s < 2 ? cGreenMat : (s === 2 ? cYellowMat : cBlueMat)
    ));
    seg.position.copy(pA).add(pB).multiplyScalar(0.5);
    seg.rotation.x = -Math.atan2(pB.y - pA.y, pB.z - pA.z);
    coasterGroup.add(seg);
  }
  const cPlatform = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.56), cBlueMat));
  cPlatform.position.set(0, 0.18, 0.88);
  coasterGroup.add(cPlatform);
  // Miniature blue/red ride-on coaster car perched atop the ramp platform
  const cCarBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.52), cRedMat));
  cCarBody.position.set(0, 0.49, 0.84);
  coasterGroup.add(cCarBody);
  const cCarBack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.12), cBlueMat));
  cCarBack.position.set(0, 0.62, 1.04);
  coasterGroup.add(cCarBack);
  for (const wx of [-0.17, 0.17]) {
    for (const wz of [0.68, 1.0]) {
      const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8), darkMetalMat);
      cw.rotation.z = Math.PI / 2;
      cw.position.set(wx, 0.42, wz);
      coasterGroup.add(cw);
    }
  }
  coasterGroup.position.set(8.48, 0.02, -14.78);
  exportRoot.add(coasterGroup);

  // Red & Sand Kids Sandbox / Water Table beside the right backyard steps (detail_sheet_1.jpg 215s!)
  const sandboxGroup = new THREE.Group();
  const sbBase = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.16, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xb8524a, roughness: 0.65 })
  ));
  sbBase.position.y = 0.44;
  sandboxGroup.add(sbBase);
  const sbLid = addShadow(new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.08, 0.62),
    new THREE.MeshStandardMaterial({ color: 0xc9b497, roughness: 0.78 })
  ));
  sbLid.position.y = 0.55;
  sandboxGroup.add(sbLid);
  for (const sx of [-0.32, 0.32]) {
    for (const sz of [-0.22, 0.22]) {
      const sbLeg = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.42, 8), new THREE.MeshStandardMaterial({ color: 0xc2b299, roughness: 0.78 })));
      sbLeg.position.set(sx, 0.21, sz);
      sandboxGroup.add(sbLeg);
    }
  }
  sandboxGroup.position.set(4.55, 0.02, -5.65);
  exportRoot.add(sandboxGroup);

  // Green & Light-Blue Step2 Kids Slide Climber Fort + Tiny White Kids Table & Blue Chair along right cedar fence (f_16_146s.jpg!)
  const climberGroup = new THREE.Group();
  const climbGreenMat = new THREE.MeshStandardMaterial({ color: 0x6ea868, roughness: 0.62 });
  const climbBlueMat = new THREE.MeshStandardMaterial({ color: 0x8bb6c8, roughness: 0.58 });
  const climbWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.05, 0.78), climbGreenMat));
  climbWall.position.set(0, 0.525, 0);
  climberGroup.add(climbWall);
  const climbTrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.82), climbBlueMat));
  climbTrim.position.set(0, 1.06, 0);
  climberGroup.add(climbTrim);
  const slideChute = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 1.48), trimMat));
  slideChute.position.set(0, 0.46, 0.94);
  slideChute.rotation.x = 0.62;
  climberGroup.add(slideChute);
  for (const sx of [-0.24, 0.24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 1.44), climbBlueMat);
    rail.position.set(sx, 0.52, 0.94);
    rail.rotation.x = 0.62;
    climberGroup.add(rail);
  }
  climberGroup.position.set(8.2, 0.02, -10.8);
  climberGroup.rotation.y = -Math.PI / 2 + 0.1;
  exportRoot.add(climberGroup);
  // 2 curved-frame grey sling zero-gravity patio loungers angled beside the geodesic dome (v3_495s.jpg far right!)
  const loungerFrameMat = new THREE.MeshStandardMaterial({ color: 0x36393e, roughness: 0.45, metalness: 0.62 });
  const loungerSlingMat = new THREE.MeshStandardMaterial({ color: 0x8e9296, roughness: 0.85, side: THREE.DoubleSide });
  for (const [lx, lz, lry] of [[6.65, -8.35, -0.58], [7.55, -7.65, -0.92]]) {
    const zg = new THREE.Group();
    for (const sx of [-0.28, 0.28]) {
      const legCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.04, 0.52),
        new THREE.Vector3(sx, 0.46, 0.36),
        new THREE.Vector3(sx, 0.56, -0.14),
        new THREE.Vector3(sx, 0.04, -0.44),
      ]);
      zg.add(addShadow(new THREE.Mesh(new THREE.TubeGeometry(legCurve, 12, 0.016, 6, false), loungerFrameMat)));
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.54, 0.32),
        new THREE.Vector3(sx, 0.62, -0.18),
        new THREE.Vector3(sx, 0.96, -0.58),
      ]);
      zg.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.014, 5, false), loungerFrameMat));
    }
    const backSling = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.028, 0.68), loungerSlingMat));
    backSling.position.set(0, 0.72, -0.34);
    backSling.rotation.x = 0.68;
    zg.add(backSling);
    const seatSling = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.028, 0.52), loungerSlingMat));
    seatSling.position.set(0, 0.44, 0.14);
    seatSling.rotation.x = -0.18;
    zg.add(seatSling);
    const legRest = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.026, 0.46), loungerSlingMat));
    legRest.position.set(0, 0.28, 0.54);
    legRest.rotation.x = 0.72;
    zg.add(legRest);
    const headPillow = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.16), frameBronzeMat));
    headPillow.position.set(0, 0.92, -0.52);
    headPillow.rotation.x = 0.68;
    zg.add(headPillow);
    zg.position.set(lx, 0.02, lz);
    zg.rotation.y = lry;
    exportRoot.add(zg);
  }

  // Tiny white kids square play table & miniature blue chair right beside the climber (f_16_146s.jpg!)
  const kidsTable = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.58), trimMat));
  kidsTable.position.set(8.4, 0.44, -8.85);
  exportRoot.add(kidsTable);
  for (const kx of [-0.24, 0.24]) {
    for (const kz of [-0.24, 0.24]) {
      const kleg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), trimMat);
      kleg.position.set(8.4 + kx, 0.22, -8.85 + kz);
      exportRoot.add(kleg);
    }
  }
  const kidsChair = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.32), climbBlueMat));
  kidsChair.position.set(8.4, 0.15, -8.25);
  exportRoot.add(kidsChair);
  const kidsChairBack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.05), climbBlueMat));
  kidsChairBack.position.set(8.4, 0.42, -8.1);
  exportRoot.add(kidsChairBack);

  // Yellow-and-black extension cord reel resting outside the left play-lawn wire fence (f_18_164s.jpg!)
  const cordReel = new THREE.Group();
  const reelDrum = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 14), new THREE.MeshStandardMaterial({ color: 0xdfb832, roughness: 0.6 })));
  reelDrum.rotation.z = Math.PI / 2;
  reelDrum.position.y = 0.2;
  cordReel.add(reelDrum);
  for (const rx of [-0.06, 0.06]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 14), darkMetalMat);
    flange.rotation.z = Math.PI / 2;
    flange.position.set(rx, 0.2, 0);
    cordReel.add(flange);
  }
  cordReel.position.set(-8.18, 0.02, -13.2);
  exportRoot.add(cordReel);

  // =========================================================================
  // 10. USGS 3DEP LIDAR-SURVEYED COAST REDWOOD FOREST (125 REAL TREES, 3 DRAW CALLS)
  // =========================================================================
  // Shed-alley real-world props from f_33_299s.jpg & road_sheet_3.jpg: spherical domed black composter atop grey bin + 2 orange buckets, sloped grey wheelbarrow, Victorian carriage lantern!
  const domedBin = new THREE.Group();
  const dbBase = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.66, 14), new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.72 })));
  dbBase.position.y = 0.33;
  domedBin.add(dbBase);
  const dbRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 14), darkMetalMat);
  dbRim.rotation.x = Math.PI / 2;
  dbRim.position.y = 0.66;
  domedBin.add(dbRim);
  const dbTop = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.56 })));
  dbTop.scale.set(1.0, 0.88, 1.0);
  dbTop.position.y = 0.88;
  domedBin.add(dbTop);
  for (const hx of [-0.27, 0.27]) {
    const compHandle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 10), darkMetalMat);
    compHandle.rotation.y = Math.PI / 2;
    compHandle.position.set(hx, 0.84, 0);
    domedBin.add(compHandle);
  }
  // Two nested orange Home Depot 5-gallon buckets resting right beside the domed composter (f_33_299s.jpg!)
  const hdOrangeMat = new THREE.MeshStandardMaterial({ color: 0xd96828, roughness: 0.55 });
  for (const [bx, by, bz] of [[-0.44, 0.17, 0.08], [-0.46, 0.26, 0.08]]) {
    const hdBucket = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.13, 0.34, 12), hdOrangeMat));
    hdBucket.position.set(bx, by, bz);
    domedBin.add(hdBucket);
  }
  domedBin.position.set(-6.15, 0.02, 13.95);
  exportRoot.add(domedBin);

  const wb = new THREE.Group();
  const wbMat = new THREE.MeshStandardMaterial({ color: 0x767c82, roughness: 0.66, metalness: 0.34 });
  const wbTub = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.28, 0.3, 4), wbMat));
  wbTub.rotation.y = Math.PI / 4;
  wbTub.scale.set(0.95, 1.0, 1.38);
  wbTub.position.set(0, 0.46, 0.04);
  wb.add(wbTub);
  const wbRim = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.035, 0.92), wbMat);
  wbRim.position.set(0, 0.61, 0.04);
  wb.add(wbRim);
  const wbWheel = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.085, 14), darkMetalMat));
  wbWheel.rotation.z = Math.PI / 2;
  wbWheel.position.set(0, 0.17, 0.48);
  wb.add(wbWheel);
  const wbHub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.095, 10), silverMetalMat);
  wbHub.rotation.z = Math.PI / 2;
  wbHub.position.set(0, 0.17, 0.48);
  wb.add(wbHub);
  for (const hx of [-0.22, 0.22]) {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.12), woodPostMat);
    handle.position.set(hx, 0.38, -0.34);
    handle.rotation.x = -0.14;
    wb.add(handle);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.04), darkMetalMat);
    leg.position.set(hx, 0.17, -0.25);
    wb.add(leg);
  }
  wb.position.set(-7.35, 0.02, 10.6);
  wb.rotation.y = 0.45;
  exportRoot.add(wb);

  // Ornate Black Victorian 6-Pane Glass Carriage Lantern Post + Potted Alley Plants at its base (sheet_2.jpg 308s, sheet_3.jpg 335s!)
  const alleyLamp = new THREE.Group();
  const alBase = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.18, 8), darkMetalMat));
  alBase.position.y = 0.09;
  alleyLamp.add(alBase);
  const alPole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.046, 1.48, 8), darkMetalMat));
  alPole.position.y = 0.88;
  alleyLamp.add(alPole);
  const alCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.07, 6), darkMetalMat);
  alCollar.position.y = 1.62;
  alleyLamp.add(alCollar);
  const alGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.105, 0.28, 6),
    new THREE.MeshPhysicalMaterial({ color: 0xf6f0dc, emissive: 0xffd288, emissiveIntensity: 0.24, roughness: 0.14, transparent: true, opacity: 0.56 })
  );
  alGlass.position.y = 1.78;
  alleyLamp.add(alGlass);
  for (let s = 0; s < 6; s++) {
    const ang = (s / 6) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 5), darkMetalMat);
    strut.position.set(Math.cos(ang) * 0.125, 1.78, Math.sin(ang) * 0.125);
    strut.rotation.z = Math.cos(ang) * -0.12;
    strut.rotation.x = Math.sin(ang) * 0.12;
    alleyLamp.add(strut);
  }
  const alGlow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), stringBulbMat);
  alGlow.position.y = 1.76;
  alleyLamp.add(alGlow);
  const alCap = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 6), darkMetalMat));
  alCap.position.y = 1.98;
  alleyLamp.add(alCap);
  const alFinial = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), darkMetalMat);
  alFinial.position.y = 2.06;
  alleyLamp.add(alFinial);
  // Two potted leafy garden plants nestled around the lantern base (sheet_2.jpg 308s!)
  const terraMat = new THREE.MeshStandardMaterial({ color: 0x7a4c3b, roughness: 0.86 });
  for (const [px, pz, rad] of [[-0.22, 0.18, 0.13], [0.16, 0.24, 0.11]]) {
    const pot = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.78, 0.22, 10), terraMat));
    pot.position.set(px, 0.11, pz);
    alleyLamp.add(pot);
    const bush = createShrub({ radius: rad * 1.4, height: 0.26, leafMats: shrubLeafMats, seed: 410 + Math.round(px * 100) });
    bush.position.set(px, 0.2, pz);
    alleyLamp.add(bush);
  }
  // Festive frosted evergreen pine branches studded with glossy red winter berries around the carriage lantern (f_37_335s.jpg!)
  const pineSprigMat = new THREE.MeshStandardMaterial({ color: 0x3b5846, roughness: 0.88 });
  const winterBerryMat = new THREE.MeshStandardMaterial({ color: 0x9e1c26, roughness: 0.34, metalness: 0.12 });
  for (let sp = 0; sp < 5; sp++) {
    const ang = -0.9 + sp * 0.45;
    const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 5), pineSprigMat);
    sprig.position.set(-0.18 + Math.cos(ang) * 0.16, 1.38 + (sp % 2) * 0.08, 0.14 + Math.sin(ang) * 0.14);
    sprig.rotation.set(0.65, ang, -0.55);
    alleyLamp.add(sprig);
    for (let b = 0; b < 3; b++) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), winterBerryMat);
      berry.position.set(
        sprig.position.x + (b - 1) * 0.055,
        sprig.position.y + 0.04 + (b % 2) * 0.045,
        sprig.position.z + (b - 1) * 0.04
      );
      alleyLamp.add(berry);
    }
  }
  alleyLamp.position.set(-5.3, 0.02, 4.2);
  exportRoot.add(alleyLamp);

  // Merge all 125 real USGS 3DEP LiDAR Coast Redwoods (+ backyard climbing-hold redwood) into 3 batched meshes
  // so 130–236 ft surveyed redwoods cast true alpha-tested canopy shadows onto the roof at 60 FPS!
  const trunkGeos = [];
  const shadowFrondGeos = [];
  const farFrondGeos = [];
  const pivotObj = new THREE.Object3D();
  const cardObj = new THREE.Object3D();
  pivotObj.add(cardObj);

  // Combine foreground backyard climbing-hold redwood (video-verified right beside play-yard fence) + 125 surveyed LiDAR trees
  const allForestTrees = [
    { x: -8.6, baseY: 0, z: -10.8, h: 31.5, cr: 4.4, tr: 0.64, holds: true, forceKeep: true },
    ...LIDAR_TREES.map(([x, baseY, z, h, cr, tr]) => ({ x, baseY, z, h, cr, tr, holds: false })),
  ];

  allForestTrees.forEach((t, idx) => {
    let tx = t.x;
    let tz = t.z;

    // Keep trunks cleanly off both Northridge Dr and Glenwood Dr paved asphalt roadbeds
    if (!t.forceKeep) {
      const ri = getRoadInfo(tx, tz);
      if (ri.dist < roadHalfW + 0.9) {
        const push = roadHalfW + 1.4 - ri.dist;
        const side = (tx - ri.sample.x) * ri.sample.ux + (tz - ri.sample.z) * ri.sample.uz >= 0 ? 1 : -1;
        tx += ri.sample.ux * push * side;
        tz += ri.sample.uz * push * side;
      }
      const gi = getGlenwoodInfo(tx, tz);
      if (gi.dist < glenwoodHalfW + 1.1) {
        tx = tx >= glenwoodX ? glenwoodX + glenwoodHalfW + 1.6 : glenwoodX - glenwoodHalfW - 1.6;
      }
    }

    const distFromHouse = Math.hypot(tx, tz - 3.0);
    const sceneY = computeSceneGroundY(tx, tz);
    // Anchor trunk solidly below both the LiDAR DEM and rendered hillside mesh while preserving EXACT LiDAR treetop elevation!
    const topY = t.baseY + t.h;
    const footY = t.holds ? 0 : Math.min(t.baseY, sceneY);
    const buriedBaseY = footY - 1.4;
    const trunkH = Math.max(11.0, topY - buriedBaseY);

    let s = ((idx + 1) * 7919 + 104729) % 233280;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };

    const segs = distFromHouse < 48 ? 8 : 6;
    const trunkGeo = new THREE.CylinderGeometry(t.tr * 0.22, t.tr * 1.05, trunkH * 0.96, segs);
    trunkGeo.translate(tx, buriedBaseY + trunkH * 0.48, tz);
    trunkGeos.push(trunkGeo);

    const flareGeo = new THREE.CylinderGeometry(t.tr * 0.96, t.tr * 1.48, 4.4, segs);
    flareGeo.translate(tx, footY + 0.6, tz);
    trunkGeos.push(flareGeo);

    // Thick climbing English-ivy vine sleeves enveloping foreground Coast Redwood trunks along the North ravine & uphill road (vid3 sheet_06 380s, 395s, 405s, v2_44s_rail.jpg!)
    const inIvyZone = ((tx > 9.5 && tx < 23.5 && tz > -16 && tz < 30) || (tx < -10.5 && tx > -22 && tz > 12 && tz < 32));
    if (!t.holds && inIvyZone && idx % 2 === 0 && distFromHouse < 34) {
      const ivyH = 5.5 + (idx % 4) * 1.4;
      const ivySleeve = addShadow(new THREE.Mesh(
        new THREE.CylinderGeometry(t.tr * 1.08, t.tr * 1.24, ivyH, 8),
        ivyMat
      ), true, true);
      ivySleeve.position.set(tx, footY + ivyH * 0.48, tz);
      exportRoot.add(ivySleeve);
      for (let cl = 0; cl < 3; cl++) {
        const cAng = (cl / 3) * Math.PI * 2 + idx * 0.7;
        const cBush = createShrub({ radius: t.tr * 0.68, height: 0.95, leafMats: shrubLeafMats, seed: 700 + idx * 5 + cl });
        cBush.position.set(tx + Math.cos(cAng) * (t.tr * 0.96), footY + 1.4 + cl * (ivyH * 0.28), tz + Math.sin(cAng) * (t.tr * 0.96));
        exportRoot.add(cBush);
      }
    }

    if (t.holds) {
      const holdColors = [0xd9483b, 0x3b7dd9, 0xe3b838, 0x45a858];
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.85 });
      for (let st = 0; st < 6; st++) {
        const sy = 1.05 + st * 0.62;
        const strap = new THREE.Mesh(new THREE.TorusGeometry(t.tr * 1.03, 0.022, 6, 18), strapMat);
        strap.rotation.x = Math.PI / 2;
        strap.position.set(tx, sy, tz);
        exportRoot.add(strap);
      }
      for (let h = 0; h < 12; h++) {
        const ang = (h * 1.15) % (Math.PI * 2);
        const hy = 0.95 + h * 0.34;
        const hold = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.095, 0),
          new THREE.MeshStandardMaterial({ color: holdColors[h % holdColors.length], roughness: 0.7 })
        );
        hold.position.set(tx + Math.cos(ang) * (t.tr * 1.04), hy, tz + Math.sin(ang) * (t.tr * 1.04));
        exportRoot.add(hold);
      }
    }

    // Authentic Coast Redwood canopy proportions: bare reddish lower trunk (~28%), dense feathery boughs up to exact LiDAR topY!
    // Tuned tier/card counts keep feathered shadows crisp while slashing GPU alpha-test overdraw by >60% for smooth mobile 60 FPS!
    const castCanopyShadow = distFromHouse <= 62.0;
    const targetFronds = castCanopyShadow ? shadowFrondGeos : farFrondGeos;
    const tiers = castCanopyShadow ? 6 : 4;
    const cardsPerTier = 2;
    const canopyStartY = Math.max(footY + t.h * 0.28, t.holds ? 8.5 : footY + 7.5);
    const canopySpanY = Math.max(8.0, topY - canopyStartY);
    const crownDiam = Math.max(5.6, t.cr * 2.05);

    for (let i = 0; i < tiers; i++) {
      const frac = i / Math.max(1, tiers - 1);
      const y = canopyStartY + frac * (canopySpanY * 0.94);
      const boughSpan = crownDiam * (1.04 - frac * 0.64) * (0.92 + rand() * 0.16);
      const baseAz = rand() * Math.PI * 2;

      for (let k = 0; k < cardsPerTier; k++) {
        const az = baseAz + k * Math.PI + (rand() - 0.5) * 0.45;
        const droop = 0.24 + rand() * 0.26;

        pivotObj.position.set(tx + (rand() - 0.5) * 0.5, y - k * 0.45, tz + (rand() - 0.5) * 0.5);
        pivotObj.rotation.set(0, az, 0);
        cardObj.position.set(0, 0, 0);
        cardObj.rotation.set(-Math.PI / 2 + droop, 0, rand() * Math.PI * 2);
        pivotObj.updateMatrixWorld(true);

        const fg = new THREE.PlaneGeometry(boughSpan, boughSpan);
        fg.applyMatrix4(cardObj.matrixWorld);
        targetFronds.push(fg);
      }
    }

    // Tapered crossed conifer crown spire reaching exact LiDAR topY
    const spireW = Math.max(2.8, crownDiam * 0.34);
    const spireH = Math.max(4.5, t.h * 0.13);
    const spireCards = castCanopyShadow ? 2 : 1;
    for (let c = 0; c < spireCards; c++) {
      pivotObj.position.set(tx, topY - spireH * 0.42, tz);
      pivotObj.rotation.set(0, c * (Math.PI / 2) + rand() * 0.5, 0);
      cardObj.position.set(0, 0, 0);
      cardObj.rotation.set(0, 0, 0);
      pivotObj.updateMatrixWorld(true);

      const topGeo = new THREE.PlaneGeometry(spireW, spireH);
      topGeo.applyMatrix4(cardObj.matrixWorld);
      targetFronds.push(topGeo);
    }

    if (Math.abs(tx) < 28 && tz > -28 && tz < 38) {
      if (Math.abs(tx) < 16 && tz > -20 && tz < 28) {
        addCollider(tx - t.tr, tx + t.tr, tz - t.tr, tz + t.tr, 10);
      }
      minimapFeatures.push({ type: 'tree', x: tx, z: tz, r: Math.max(1.3, t.cr * 0.38) });
    }
  });

  if (trunkGeos.length > 0) {
    const mergedTrunks = mergeGeometries(trunkGeos, false);
    trunkGeos.forEach((g) => g.dispose());
    const trunksMesh = addShadow(new THREE.Mesh(mergedTrunks, redwoodBarkMat), true, true);
    trunksMesh.name = 'LidarRedwoodTrunks';
    exportRoot.add(trunksMesh);
  }
  if (shadowFrondGeos.length > 0) {
    const mergedInnerFronds = mergeGeometries(shadowFrondGeos, false);
    shadowFrondGeos.forEach((g) => g.dispose());
    const innerCanopy = addShadow(new THREE.Mesh(mergedInnerFronds, redwoodFrondMat), true, true);
    innerCanopy.name = 'LidarRedwoodCanopyNear';
    exportRoot.add(innerCanopy);
  }
  if (farFrondGeos.length > 0) {
    const mergedFarFronds = mergeGeometries(farFrondGeos, false);
    farFrondGeos.forEach((g) => g.dispose());
    const farCanopy = new THREE.Mesh(mergedFarFronds, redwoodFrondMat);
    farCanopy.castShadow = false;
    farCanopy.receiveShadow = false;
    farCanopy.name = 'LidarRedwoodCanopyFar';
    exportRoot.add(farCanopy);
  }

  // Weathered Wooden Utility Poles with Crossarms, Insulators & Sagging Overhead Power Lines along the Mountain Road (road_sheet_0.jpg 6s-18s, 65s!)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c4a3a, roughness: 0.92 });
  const wireMat = new THREE.LineBasicMaterial({ color: 0x16181c });
  const utilityPoles = [
    { x: -16.8, y: 4.5, z: -2.0, rotY: 0.14 },
    { x: -14.2, y: 1.55, z: 24.5, rotY: 0.42 },
    { x: 9.8, y: -0.1, z: 34.2, rotY: -1.18 },
  ];
  const poleWireAnchors = [];
  utilityPoles.forEach((p) => {
    const pg = new THREE.Group();
    const pole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 11.2, 8), poleMat));
    pole.position.y = 5.4;
    pg.add(pole);
    const arm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.14), poleMat));
    arm.position.set(0, 10.45, 0);
    pg.add(arm);
    const anchors = [];
    for (const ox of [-0.95, 0, 0.95]) {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 8), trimMat);
      ins.position.set(ox, 10.58, 0);
      pg.add(ins);
      const wp = new THREE.Vector3(ox, 10.65, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.rotY).add(new THREE.Vector3(p.x, p.y, p.z));
      anchors.push(wp);
    }
    pg.position.set(p.x, p.y, p.z);
    pg.rotation.y = p.rotY;
    exportRoot.add(pg);
    poleWireAnchors.push(anchors);
  });
  for (let s = 0; s < poleWireAnchors.length - 1; s++) {
    for (let w = 0; w < 3; w++) {
      const a = poleWireAnchors[s][w];
      const b = poleWireAnchors[s + 1][w];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y -= 0.78;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      exportRoot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(18)), wireMat));
    }
  }
  // Pair of bright yellow safety-sleeved steel guy wires anchoring the uphill utility pole into the redwood bank (vid3 525s, 550s, vid1 12s!)
  const guyTop = new THREE.Vector3(-16.8, 4.5 + 9.2, -2.0);
  for (const [gx, gz] of [[-12.8, -4.6], [-13.1, 0.8]]) {
    const gy = computeSceneGroundY(gx, gz);
    const guyBot = new THREE.Vector3(gx, gy - 0.1, gz);
    const gDir = guyTop.clone().sub(guyBot);
    const guyWire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, gDir.length(), 5), darkMetalMat);
    guyWire.position.copy(guyBot).add(guyTop).multiplyScalar(0.5);
    guyWire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), gDir.clone().normalize());
    exportRoot.add(guyWire);
    // Bright yellow plastic safety guard sleeve covering the lower 2.4m of each guy wire
    const sleeveEnd = guyBot.clone().addScaledVector(gDir.clone().normalize(), 2.45);
    const sleeve = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.45, 6), safetyYellowMat));
    sleeve.position.copy(guyBot).add(sleeveEnd).multiplyScalar(0.5);
    sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), gDir.clone().normalize());
    exportRoot.add(sleeve);
  }

  const fernSpots = [
    [-9.8, 1.6, -9.2, 1.15], [-9.9, 1.8, -5.0, 1.1], [-9.8, 2.0, 1.2, 1.0],
    [-9.9, 1.4, 14.5, 1.1], [9.5, -0.05, -2.2, 1.2], [9.6, -0.1, -7.8, 1.3],
    [9.4, -0.05, -14.2, 1.1], [-5.2, -0.05, -18.8, 1.25], [1.6, -0.05, -18.8, 1.15],
    [5.8, -0.05, -18.7, 1.2], [-8.2, 0.0, -11.5, 1.05],
    // Lush Santa Cruz forest-floor sword-fern clusters along hillside banks, Victorian neighbor & right ravine
    [-16.8, 2.2, 17.5, 1.4], [-18.2, 1.8, 22.8, 1.35], [-15.2, 0.9, 27.6, 1.3],
    [-19.5, 3.4, 10.5, 1.45], [-21.4, 4.2, 4.5, 1.4], [-13.0, 0.6, 36.2, 1.35],
    [-7.5, 0.9, 37.8, 1.3], [1.2, 0.7, 37.2, 1.4], [8.8, 0.4, 36.5, 1.35],
    [13.4, -0.5, 22.4, 1.45], [14.2, -0.7, 16.5, 1.5], [12.8, -0.4, 10.2, 1.35],
    [13.8, -0.6, 3.8, 1.4], [14.6, -0.8, -3.5, 1.45], [12.4, -0.3, -11.2, 1.3],
    [11.8, -0.2, -16.8, 1.35], [-12.2, 1.9, -14.8, 1.3], [-11.5, 0.4, 24.5, 1.2],
    // Extra Glenwood Dr ivy-bank & ravine trail sword-fern clusters (vid3 sheet_06 380s-415s!)
    [17.4, -2.5, 14.2, 1.45], [18.2, -2.7, 6.4, 1.5], [17.8, -2.6, -1.8, 1.4],
    [18.0, -2.8, -9.6, 1.45], [17.6, -2.9, -18.2, 1.4], [15.4, -1.6, 26.8, 1.35],
  ];
  fernSpots.forEach(([fx, fy, fz, sc], i) => {
    const fern = createSwordFern(fernMat, sc, i + 1);
    fern.position.set(fx, fy, fz);
    exportRoot.add(fern);
  });

  // Mossy fallen redwood nurse logs scattered naturally on the wooded forest floor
  const mossCapMat = new THREE.MeshStandardMaterial({ color: 0x456031, roughness: 0.96 });
  const fallenLogs = [
    { x: -16.4, y: 1.5, z: 24.2, len: 3.4, r: 0.24, ry: 0.55 },
    { x: -20.6, y: 3.7, z: 7.4, len: 4.1, r: 0.28, ry: -0.42 },
    { x: 13.8, y: -0.55, z: 18.6, len: 3.8, r: 0.26, ry: 0.78 },
    { x: 14.4, y: -0.75, z: 8.2, len: 3.2, r: 0.22, ry: -0.35 },
    { x: 13.2, y: -0.55, z: -7.6, len: 3.6, r: 0.25, ry: 0.48 },
    { x: -3.8, y: 0.65, z: 37.6, len: 3.5, r: 0.23, ry: 0.18 },
    { x: -11.8, y: 0.85, z: -17.8, len: 3.0, r: 0.22, ry: -0.64 },
  ];
  fallenLogs.forEach((lg) => {
    const logGroup = new THREE.Group();
    const trunk = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(lg.r * 0.86, lg.r, lg.len, 8), redwoodBarkMat));
    trunk.rotation.z = Math.PI / 2;
    logGroup.add(trunk);
    const moss = new THREE.Mesh(new THREE.CylinderGeometry(lg.r * 0.84, lg.r * 0.94, lg.len * 0.72, 7, 1, false, -0.8, 1.6), mossCapMat);
    moss.rotation.z = Math.PI / 2;
    moss.position.y = 0.04;
    logGroup.add(moss);
    logGroup.position.set(lg.x, lg.y, lg.z);
    logGroup.rotation.y = lg.ry;
    exportRoot.add(logGroup);
  });

  const shrubPositions = [
    [-10.2, -8.5, 0], [-10.2, -2.5, 0], [9.8, -3.5, 0], [9.9, -9.8, 0],
    [-4.5, -18.8, 0], [1.5, -19.0, 0], [5.8, -18.6, 0],
    // Lush forested hillside shrubs across Northridge Dr, beside the Victorian neighbor & right ravine
    [-8.5, 38.5, 1.0], [-4.8, 39.2, 1.2], [2.4, 38.6, 1.0], [6.8, 39.0, 1.1],
    [11.5, 36.2, 0.4], [-16.2, 26.5, 1.2], [-17.5, 18.0, 2.4], [14.5, 14.5, -0.9],
    [15.2, 4.5, -1.0], [16.0, -4.5, -1.2],
  ];
  shrubPositions.forEach(([sx, sz, sy], i) => {
    const sh = createShrub({ radius: 1.05 + (i % 3) * 0.25, height: 1.05 + (i % 2) * 0.35, leafMats: shrubLeafMats, seed: 80 + i });
    sh.position.set(sx, sy, sz);
    exportRoot.add(sh);
  });

  // Sculptural leaning multi-trunk California Bay Laurel & Coast Live Oak deciduous trees arching over Glenwood Dr & North ravine (v3_355s.jpg, v3_345s.jpg, v3_215s.jpg!)
  const oakBarkMat = new THREE.MeshStandardMaterial({ color: 0x4f4c45, roughness: 0.94 });
  const oakLeafMats = [
    new THREE.MeshStandardMaterial({ color: 0x4d6239, roughness: 0.86 }),
    new THREE.MeshStandardMaterial({ color: 0x5c7244, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x3e522e, roughness: 0.88 }),
  ];
  function createLeaningBayOak({ height, leanX, leanZ, trunks = 2, seed = 1 }) {
    const grp = new THREE.Group();
    for (let t = 0; t < trunks; t++) {
      const spread = trunks === 1 ? 0 : (t - (trunks - 1) / 2) * 0.85;
      const h = height * (0.86 + ((seed + t) % 3) * 0.1);
      const lx = leanX + spread * 0.9;
      const lz = leanZ + (t % 2 === 0 ? 0.5 : -0.5) * Math.abs(spread);
      const pts = [
        new THREE.Vector3(spread * 0.12, -0.25, 0),
        new THREE.Vector3(lx * 0.32, h * 0.34, lz * 0.32),
        new THREE.Vector3(lx * 0.72, h * 0.68, lz * 0.72),
        new THREE.Vector3(lx, h, lz),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const rBase = 0.16 + (t === 0 ? 0.05 : 0);
      grp.add(addShadow(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, rBase, 7, false), oakBarkMat)));
      // Two airy arching secondary limbs + clustered olive-green broadleaf canopy tufts
      for (const side of [-1, 1]) {
        const bStart = curve.getPoint(0.58 + (side > 0 ? 0.12 : 0));
        const bEnd = new THREE.Vector3(
          bStart.x + lx * 0.28 + side * 1.45,
          bStart.y + h * 0.24,
          bStart.z + lz * 0.28 + (side > 0 ? 0.9 : -1.05)
        );
        const bMid = bStart.clone().lerp(bEnd, 0.52);
        bMid.y += 0.55;
        const bCurve = new THREE.CatmullRomCurve3([bStart, bMid, bEnd]);
        grp.add(addShadow(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, rBase * 0.54, 6, false), oakBarkMat)));
        for (let c = 0; c < 3; c++) {
          const cf = c === 0 ? bEnd : bEnd.clone().add(new THREE.Vector3((c - 1.5) * 1.15, (c % 2) * 0.55 - 0.15, (c === 1 ? 0.85 : -0.8)));
          const tuft = addShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 + ((seed + t + c) % 3) * 0.24, 1), oakLeafMats[(seed + t + c) % 3]));
          tuft.scale.set(1.25, 0.68, 1.18);
          tuft.position.copy(cf);
          grp.add(tuft);
        }
      }
      // Crown canopy cluster atop main arched leader
      for (let k = 0; k < 3; k++) {
        const topClust = addShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(1.32 + (k % 2) * 0.28, 1), oakLeafMats[(seed + k) % 3]));
        topClust.scale.set(1.3, 0.72, 1.2);
        topClust.position.set(lx + (k - 1) * 1.15, h + (k === 1 ? 0.55 : 0.1), lz + (k - 1) * 0.65);
        grp.add(topClust);
      }
    }
    return grp;
  }
  const bayOakSpecs = [
    { x: 29.8, z: -11.4, height: 10.6, leanX: -4.2, leanZ: 1.4, trunks: 2, seed: 11 }, // Arching over Glenwood Dr beside 3333 (v3_355s.jpg!)
    { x: 16.2, z: -4.4, height: 9.2, leanX: 3.4, leanZ: -1.6, trunks: 2, seed: 23 },   // North ravine leaning bay laurel (v3_345s.jpg!)
    { x: 15.6, z: 9.4, height: 8.8, leanX: 2.8, leanZ: 1.8, trunks: 2, seed: 37 },     // North ivy slope deciduous bay
    { x: 29.2, z: -23.6, height: 11.2, leanX: -3.6, leanZ: -1.2, trunks: 2, seed: 41 },// Far Glenwood Dr live oak canopy
    { x: 15.8, z: 40.4, height: 9.8, leanX: 2.2, leanZ: -1.8, trunks: 3, seed: 53 },   // Glenwood Acres hillside multi-trunk oak (v3_215s.jpg!)
    { x: -13.2, z: 25.4, height: 9.5, leanX: 3.1, leanZ: 1.1, trunks: 2, seed: 67 },   // Uphill Northridge Dr oak overhang
  ];
  for (const spec of bayOakSpecs) {
    const oak = createLeaningBayOak(spec);
    oak.position.set(spec.x, computeSceneGroundY(spec.x, spec.z), spec.z);
    exportRoot.add(oak);
  }

  // =========================================================================
  // 11. WALKABLE ELEVATION (INCLUDING CURVING MOUNTAIN ROAD, FRONT DECK & STEPS!), ZONES & WAYPOINTS
  // =========================================================================
  function getGroundHeight(x, z) {
    // Walkable Raised Front Entry Deck (x = 3.6..6.45, z = 3.9..7.35 -> y = 0.68m!)
    if (x >= fdMinX && x <= fdMaxX && z >= fdMinZ && z <= fdMaxZ) {
      return frontDeckY;
    }
    // Walkable Front Deck Entry Steps (smooth ramp from z = 8.4 down to z = 7.35!)
    if (x >= 4.2 && x <= fdMaxX && z > fdMaxZ && z <= fdMaxZ + 1.1) {
      const t = THREE.MathUtils.clamp(1 - (z - fdMaxZ) / 1.1, 0, 1);
      return t * frontDeckY;
    }
    // Backyard reddish-brown wooden deck
    if (x >= -4.65 && x <= 6.2 && z >= -9.55 && z <= -3.85) {
      return 0.14;
    }
    // Covered lounge porch floor (rescaled to true LiDAR/video 4.7m x 4.5m dimensions!)
    if (x >= -1.1 && x <= 3.6 && z >= 7.2 && z <= 11.7) {
      return 0.06;
    }
    // Continuous walkable Northridge Dr & Glenwood Dr road network (smoothly joins flat driveway at y = 0!)
    const gInfo = getGlenwoodInfo(x, z);
    const rInfo = getRoadInfo(x, z);
    if (gInfo.dist <= glenwoodHalfW + 1.0 && rInfo.dist > roadHalfW) {
      return gInfo.y + 0.035;
    }
    if (rInfo.dist <= roadHalfW + 0.8) {
      // Flat stamped concrete driveway apron stays level up to the road shoulder
      if (x >= -6.6 && x <= 4.0 && z >= 16.5 && z <= 31.2) return 0;
      return rInfo.y;
    }
    // Walkable sloped North ravine / back trail outside the main flat pad
    if (x > 9.8 || z > 33.5 || z < -18.0) {
      return computeSceneGroundY(x, z) + 0.06;
    }
    return 0;
  }

  function getSurfaceType(x, z) {
    if (x >= fdMinX && x <= fdMaxX && z >= fdMinZ && z <= fdMaxZ + 1.1) return 'deck';
    if (x >= -4.65 && x <= 6.2 && z >= -9.55 && z <= -3.85) return 'deck';
    if (z < -9.55 && x >= -7.8 && x <= 9.28) return 'turf';
    if (z < -3.92 && x >= 6.15 && x <= 9.28) return 'turf';
    if (x >= 6.35 && z >= -4.0 && z <= 10.6) return 'gravel';
    return 'paver';
  }

  function getZoneName(x, z) {
    if (x >= 16.0 && x <= 29.0 && z >= 36.0 && z <= 51.0) {
      return 'Glenwood Acres — Northridge Dr & Glenwood Dr';
    }
    if (getGlenwoodInfo(x, z).dist <= glenwoodHalfW + 2.5) {
      return 'Glenwood Dr — Redwood Ravine Road';
    }
    if (getRoadInfo(x, z).dist <= roadHalfW + 0.6 && (x < -7.8 || z > 31.4)) {
      return x < -9.5 ? 'Northridge Dr — Uphill Overlook' : 'Northridge Dr';
    }
    if (x >= 3.5 && x <= 9.6 && z >= 23.5) return 'Front Driveway — Trailer & Holiday Display';
    if (z > 16.5) return 'Front Driveway & Garage';
    if (x >= fdMinX - 0.1 && x <= fdMaxX + 0.1 && z >= fdMinZ && z <= fdMaxZ + 1.2) return 'Front Entry Deck & Front Door';
    if (x >= -1.1 && x <= 5.6 && z >= 7.0 && z <= 11.8) return 'Covered Lounge Porch';
    if (x >= 4.4 && z > 11.8 && z <= 16.5) return 'Right Side Walkway';
    if (x > 5.6 && z > -4.0) return 'Right Side Stepping-Stone Path';
    if (x < -4.6 && z > -4.0) return 'Left Shed Walkway';
    if (z <= -3.8 && z >= -9.6) return 'Backyard Deck & Hot Tub';
    if (z < -9.6) return 'Fenced Play Lawn & Redwood Grove';
    return 'Home Exterior';
  }

  const waypoints = [
    {
      label: 'Front Driveway',
      refImg: 'assets/refs/front.jpg',
      pos: [-1.0, 0, 29.8],
      lookAt: [-0.4, 2.5, 16.5],
    },
    {
      label: 'Front Door & Deck',
      refImg: 'assets/refs/front_door.jpg',
      pos: [5.05, frontDeckY, 7.15],
      lookAt: [4.85, frontDeckY + 1.55, 3.9],
    },
    {
      label: 'Covered Porch',
      refImg: 'assets/refs/porch.jpg',
      pos: [5.6, 0, 9.7],
      lookAt: [0.0, 1.62, 9.45],
    },
    {
      label: 'Backyard Deck',
      refImg: 'assets/refs/backyard.jpg',
      pos: [1.35, 0.14, -10.8],
      lookAt: [0.3, 1.85, -4.4],
    },
    {
      label: 'Play Lawn',
      refImg: 'assets/refs/lawn.jpg',
      pos: [-1.8, 0, -16.5],
      lookAt: [2.2, 1.85, -9.2],
    },
    {
      label: 'Left Shed Alley',
      refImg: 'assets/refs/sheds.jpg',
      pos: [-6.1, 0, 14.6],
      lookAt: [-6.1, 1.9, 1.0],
    },
    {
      label: 'Hillside Overlook',
      refImg: 'assets/refs/aerial.jpg',
      pos: [-12.5, 3.0, 8.8],
      lookAt: [1.5, 1.4, 22.0],
    },
    {
      label: 'Glenwood Acres',
      refImg: 'assets/refs/aerial.jpg',
      pos: [24.8, getGlenwoodY(42.8) + 0.04, 42.8],
      lookAt: [20.2, getGlenwoodY(38.4) + 1.0, 38.2],
    },
    {
      label: 'Glenwood Dr View',
      refImg: 'assets/refs/aerial.jpg',
      pos: [24.2, getGlenwoodY(-6.5) + 0.04, -6.5],
      lookAt: [7.5, 2.2, -1.5],
    },
    {
      label: 'Aerial Drone',
      refImg: 'assets/refs/aerial.jpg',
      mode: 'drone',
      target: [0.0, 3.6, 7.6],
      radius: 31.0,
      theta: -0.45,
      phi: 0.72,
    },
    {
      label: 'Trailer & Santa',
      refImg: 'assets/refs/trailer_santa.jpg',
      pos: [5.4, 0, 17.5],
      lookAt: [6.6, 1.35, 29.5],
    },
  ];

  function setNightFactor(nf) {
    windowGlowMat.emissiveIntensity = 0.25 + nf * 1.75;
    stringBulbMat.emissiveIntensity = 0.35 + nf * 2.6;
    for (const item of eveningPointLights) {
      item.light.intensity = nf * item.maxIntensity;
    }
  }

  function update(dt) {
    for (const fan of animatedFans) {
      fan.rotation.y += dt * 1.6;
    }
  }

  return {
    title: '120 Redwood Grove — 3D Home Walkthrough',
    defaultTimePreset: 'midday',
    exportRoot,
    bounds: { minX: -20.5, maxX: 30.5, minZ: -21.5, maxZ: 50.0 },
    colliders,
    minimapFeatures,
    waypoints,
    getGroundHeight,
    getSurfaceType,
    getZoneName,
    setNightFactor,
    update,
  };
}
