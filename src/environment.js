import * as THREE from 'three';
import { computeSolarPosition } from './solar.js';

// Real-world orientation measured from USGS 3DEP LiDAR 4-plane roof fit (2.5–3.5 cm RMSE):
//   +X = North (+2.16° true bearing — front entry deck & stepping-stone path)
//   +Z = East  (+92.16° true bearing — front garage & driveway)
//   -X = South (+182.16° true bearing — left shed alley & mountain road)
//   -Z = West  (+272.16° true bearing — backyard deck & play lawn)
export const HOUSE_NORTH_BEARING_DEG = 2.16;

// Legacy preset fallbacks (used when ?time=morning|midday|golden|dusk URL param is passed)
export const TIME_PRESETS = {
  morning: { label: 'Morning', sunElevation: 26, sunAzimuth: 112 },
  midday: { label: 'Midday', sunElevation: 52, sunAzimuth: 172 },
  golden: { label: 'Golden Hour', sunElevation: 12, sunAzimuth: 254 },
  dusk: { label: 'Evening', sunElevation: 2, sunAzimuth: 266 },
};

// Continuous elevation-indexed atmospheric keyframes (-16° deep night -> +76° high summer noon)
const ATMOSPHERE_STOPS = [
  {
    elev: -16,
    sunColor: 0x6f8ec9,
    sunIntensity: 0.42, // Soft silver-blue moonlight key so night walkthrough stays navigable
    hemiSky: 0x263a66,
    hemiGround: 0x151c22,
    hemiIntensity: 0.56,
    skyTop: 0x091124,
    skyHorizon: 0x1b2947,
    fogColor: 0x121d33,
    fogDensity: 0.0062,
    nightFactor: 1.0,
    exposure: 1.08,
  },
  {
    elev: -6,
    sunColor: 0x8eaad9,
    sunIntensity: 0.55,
    hemiSky: 0x425f99,
    hemiGround: 0x232d38,
    hemiIntensity: 0.68,
    skyTop: 0x122145,
    skyHorizon: 0x455682,
    fogColor: 0x283859,
    fogDensity: 0.006,
    nightFactor: 0.92,
    exposure: 1.1,
  },
  {
    elev: -1,
    sunColor: 0xff8d52,
    sunIntensity: 0.85,
    hemiSky: 0x726e9e,
    hemiGround: 0x3b3430,
    hemiIntensity: 0.62,
    skyTop: 0x1c2f63,
    skyHorizon: 0xdc7f58,
    fogColor: 0x996d64,
    fogDensity: 0.0064,
    nightFactor: 0.68,
    exposure: 1.07,
  },
  {
    elev: 4,
    sunColor: 0xff9f52,
    sunIntensity: 1.85,
    hemiSky: 0x8f83b0,
    hemiGround: 0x4d4134,
    hemiIntensity: 0.6,
    skyTop: 0x253e78,
    skyHorizon: 0xf49d5d,
    fogColor: 0xd6a27b,
    fogDensity: 0.0063,
    nightFactor: 0.44,
    exposure: 1.05,
  },
  {
    elev: 12,
    sunColor: 0xffc07a,
    sunIntensity: 2.48,
    hemiSky: 0xa6bede,
    hemiGround: 0x524c3e,
    hemiIntensity: 0.68,
    skyTop: 0x3f6ba8,
    skyHorizon: 0xf0c79e,
    fogColor: 0xdcc7b0,
    fogDensity: 0.0056,
    nightFactor: 0.16,
    exposure: 1.05,
  },
  {
    elev: 24,
    sunColor: 0xfff1dc,
    sunIntensity: 2.78,
    hemiSky: 0xb9d8f5,
    hemiGround: 0x4e5c45,
    hemiIntensity: 0.8,
    skyTop: 0x588ac2,
    skyHorizon: 0xdfedf7,
    fogColor: 0xd4e4ef,
    fogDensity: 0.005,
    nightFactor: 0.0,
    exposure: 1.06,
  },
  {
    elev: 48,
    sunColor: 0xfff8ed,
    sunIntensity: 3.05,
    hemiSky: 0xc2def7,
    hemiGround: 0x54634a,
    hemiIntensity: 0.84,
    skyTop: 0x5486c0,
    skyHorizon: 0xd7e7f4,
    fogColor: 0xd0e1ee,
    fogDensity: 0.0046,
    nightFactor: 0.0,
    exposure: 1.07,
  },
  {
    elev: 76,
    sunColor: 0xfffbf4,
    sunIntensity: 3.18,
    hemiSky: 0xc8e3fa,
    hemiGround: 0x58684e,
    hemiIntensity: 0.88,
    skyTop: 0x4b7fbb,
    skyHorizon: 0xd2e5f5,
    fogColor: 0xcce0ee,
    fogDensity: 0.0042,
    nightFactor: 0.0,
    exposure: 1.08,
  },
];

const _colA = new THREE.Color();
const _colB = new THREE.Color();

function lerpHex(hexA, hexB, t, outColor) {
  _colA.setHex(hexA);
  _colB.setHex(hexB);
  return outColor.copy(_colA).lerp(_colB, t);
}

function sampleAtmosphere(elevDeg) {
  const stops = ATMOSPHERE_STOPS;
  if (elevDeg <= stops[0].elev) {
    const s = stops[0];
    return {
      sunColor: new THREE.Color(s.sunColor),
      sunIntensity: s.sunIntensity,
      hemiSky: new THREE.Color(s.hemiSky),
      hemiGround: new THREE.Color(s.hemiGround),
      hemiIntensity: s.hemiIntensity,
      skyTop: new THREE.Color(s.skyTop),
      skyHorizon: new THREE.Color(s.skyHorizon),
      fogColor: new THREE.Color(s.fogColor),
      fogDensity: s.fogDensity,
      nightFactor: s.nightFactor,
      exposure: s.exposure,
    };
  }
  const last = stops[stops.length - 1];
  if (elevDeg >= last.elev) {
    return {
      sunColor: new THREE.Color(last.sunColor),
      sunIntensity: last.sunIntensity,
      hemiSky: new THREE.Color(last.hemiSky),
      hemiGround: new THREE.Color(last.hemiGround),
      hemiIntensity: last.hemiIntensity,
      skyTop: new THREE.Color(last.skyTop),
      skyHorizon: new THREE.Color(last.skyHorizon),
      fogColor: new THREE.Color(last.fogColor),
      fogDensity: last.fogDensity,
      nightFactor: last.nightFactor,
      exposure: last.exposure,
    };
  }
  let a = stops[0];
  let b = stops[1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (elevDeg >= stops[i].elev && elevDeg <= stops[i + 1].elev) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }
  const t = (elevDeg - a.elev) / Math.max(1e-5, b.elev - a.elev);
  const lerp = THREE.MathUtils.lerp;
  return {
    sunColor: lerpHex(a.sunColor, b.sunColor, t, new THREE.Color()),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity, t),
    hemiSky: lerpHex(a.hemiSky, b.hemiSky, t, new THREE.Color()),
    hemiGround: lerpHex(a.hemiGround, b.hemiGround, t, new THREE.Color()),
    hemiIntensity: lerp(a.hemiIntensity, b.hemiIntensity, t),
    skyTop: lerpHex(a.skyTop, b.skyTop, t, new THREE.Color()),
    skyHorizon: lerpHex(a.skyHorizon, b.skyHorizon, t, new THREE.Color()),
    fogColor: lerpHex(a.fogColor, b.fogColor, t, new THREE.Color()),
    fogDensity: lerp(a.fogDensity, b.fogDensity, t),
    nightFactor: lerp(a.nightFactor, b.nightFactor, t),
    exposure: lerp(a.exposure, b.exposure, t),
  };
}

export function createEnvironment(scene, renderer) {
  const hemiLight = new THREE.HemisphereLight(0xb2d8ff, 0x526148, 0.78);
  hemiLight.position.set(0, 40, 0);
  scene.add(hemiLight);

  // Main Sun (or soft night Moon) DirectionalLight sized to capture shadows from 40–66 m LiDAR Coast Redwoods
  const isCoarseMobile = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const shadowSize = isCoarseMobile ? 1024 : 1536;
  const sunLight = new THREE.DirectionalLight(0xfff8eb, 3.05);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = shadowSize;
  sunLight.shadow.mapSize.height = shadowSize;
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 230;
  const d = 46;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.032;
  sunLight.target.position.set(0, 4, 2);
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Forest canopy sky-bounce fill light
  const bounceLight = new THREE.DirectionalLight(0xaecff2, 0.42);
  bounceLight.position.set(22, 16, 18);
  scene.add(bounceLight);

  // Procedural sky dome with clouds, forest horizon mist, stars, and sun disc
  const skyUniforms = {
    topColor: { value: new THREE.Color(0x5688c2) },
    horizonColor: { value: new THREE.Color(0xd7e7f4) },
    groundColor: { value: new THREE.Color(0x2b3e28) },
    sunDir: { value: new THREE.Vector3(-0.6, 0.78, 0.15).normalize() },
    sunColor: { value: new THREE.Color(0xfff8eb) },
    sunVisible: { value: 1.0 },
    nightFactor: { value: 0.0 },
  };

  const skyGeo = new THREE.SphereGeometry(240, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 groundColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform float sunVisible;
      uniform float nightFactor;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(horizonColor, topColor, pow(h, 0.52));

        // Lower hemisphere forest reflection tint for PMREM cubemap
        if (dir.y < 0.0) {
          col = mix(horizonColor * 0.72, groundColor, clamp(-dir.y * 3.5, 0.0, 1.0));
        }

        // Soft wispy clouds
        if (dir.y > 0.03) {
          vec2 uv = dir.xz / (dir.y + 0.28) * 1.35;
          float c = fbm(uv + vec2(1.7, 3.1));
          float cloudMask = smoothstep(0.47, 0.78, c) * smoothstep(0.03, 0.22, dir.y) * (1.0 - nightFactor * 0.76);
          vec3 cloudCol = mix(vec3(0.98, 0.99, 1.0), sunColor, 0.28);
          col = mix(col, cloudCol, cloudMask * 0.42);
        }

        // Subtle stars at night
        if (nightFactor > 0.45 && dir.y > 0.08) {
          float s = hash(floor(dir.xz / (dir.y + 0.15) * 180.0));
          if (s > 0.9955) {
            col += vec3(0.86, 0.91, 1.0) * smoothstep(0.45, 0.95, nightFactor) * 1.15;
          }
        }

        // Sun glow & disc (fades cleanly below the horizon during twilight/night)
        float sunDot = max(dot(dir, normalize(sunDir)), 0.0);
        col += sunColor * pow(sunDot, 12.0) * 0.3 * sunVisible;
        col += sunColor * smoothstep(0.9985, 0.9996, sunDot) * 1.65 * smoothstep(0.15, 0.65, sunVisible);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // PMREM Reflection Probe so car paint, glass windows, and metal reflect the live sky & forest!
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  const envSkyMesh = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), skyMat);
  envScene.add(envSkyMesh);
  let envRT = null;
  let lastEnvRebuildMs = 0;

  function rebuildEnvMap(force = false) {
    const now = performance.now();
    if (!force && envRT && now - lastEnvRebuildMs < 140) return;
    lastEnvRebuildMs = now;
    if (envRT) envRT.dispose();
    envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
  }

  scene.fog = new THREE.FogExp2(0xd0e1ee, 0.0046);

  let currentPresetKey = 'live';
  let currentSolar = { elevation: 30, azimuth: 175, nightFactor: 0 };
  let onNightFactorChange = null;

  function applySolarAngles(elevDeg, azimDeg, { forceEnv = true } = {}) {
    const atm = sampleAtmosphere(elevDeg);

    // Convert true compass azimuth (0°=N, 90°=E, 180°=S, 270°=W) into 3D world axes (+X=North, +Z=East)
    const relAzim = THREE.MathUtils.degToRad(azimDeg - HOUSE_NORTH_BEARING_DEG);
    const elevRad = THREE.MathUtils.degToRad(elevDeg);
    const skySunDir = new THREE.Vector3(
      Math.cos(elevRad) * Math.cos(relAzim),
      Math.sin(elevRad),
      Math.cos(elevRad) * Math.sin(relAzim)
    ).normalize();

    // When the sun drops below the horizon at night, switch the directional shadow key smoothly
    // to a gentle high moonlit direction so shadows don't flip upward from underneath the ground.
    let lightDir = skySunDir;
    if (elevDeg < 2) {
      const clampedElev = Math.max(2, elevDeg);
      const lowRad = THREE.MathUtils.degToRad(clampedElev);
      const lowSunDir = new THREE.Vector3(
        Math.cos(lowRad) * Math.cos(relAzim),
        Math.sin(lowRad),
        Math.cos(lowRad) * Math.sin(relAzim)
      ).normalize();
      const moonDir = new THREE.Vector3(-0.48, 0.72, 0.5).normalize();
      const moonBlend = 1 - THREE.MathUtils.smoothstep(elevDeg, -8, 2);
      lightDir = lowSunDir.lerp(moonDir, moonBlend).normalize();
    }

    sunLight.position.copy(sunLight.target.position).addScaledVector(lightDir, 115);
    sunLight.color.copy(atm.sunColor);
    sunLight.intensity = atm.sunIntensity;

    hemiLight.color.copy(atm.hemiSky);
    hemiLight.groundColor.copy(atm.hemiGround);
    hemiLight.intensity = atm.hemiIntensity;

    bounceLight.position.set(-lightDir.x * 26, 14, -lightDir.z * 26);
    bounceLight.intensity = 0.42 * (1 - atm.nightFactor * 0.65);

    skyUniforms.topColor.value.copy(atm.skyTop);
    skyUniforms.horizonColor.value.copy(atm.skyHorizon);
    skyUniforms.groundColor.value.setHex(atm.nightFactor > 0.6 ? 0x101814 : 0x2a3e27);
    skyUniforms.sunDir.value.copy(skySunDir);
    skyUniforms.sunColor.value.copy(atm.sunColor);
    skyUniforms.sunVisible.value = THREE.MathUtils.smoothstep(elevDeg, -6, 3);
    skyUniforms.nightFactor.value = atm.nightFactor;

    scene.fog.color.copy(atm.fogColor);
    scene.fog.density = atm.fogDensity * 0.82;

    renderer.toneMappingExposure = atm.exposure;
    rebuildEnvMap(forceEnv);

    currentSolar = { elevation: elevDeg, azimuth: azimDeg, nightFactor: atm.nightFactor };
    if (onNightFactorChange) onNightFactorChange(atm.nightFactor);
    return currentSolar;
  }

  function applyDateTime(date, opts = {}) {
    currentPresetKey = 'custom';
    const pos = computeSolarPosition(date);
    return applySolarAngles(pos.elevation, pos.azimuth, opts);
  }

  function applyPreset(key) {
    const p = TIME_PRESETS[key] || TIME_PRESETS.midday;
    currentPresetKey = key;
    return applySolarAngles(p.sunElevation, p.sunAzimuth, { forceEnv: true });
  }

  return {
    applyDateTime,
    applySolarAngles,
    applyPreset,
    rebuildEnvMap: () => rebuildEnvMap(true),
    getPreset: () => currentPresetKey,
    getSolar: () => currentSolar,
    setNightFactorCallback: (cb) => { onNightFactorChange = cb; },
  };
}
