import * as THREE from 'three';

export const TIME_PRESETS = {
  morning: {
    label: 'Morning',
    sunElevation: 28,
    sunAzimuth: 55,
    sunColor: 0xfff0d8,
    sunIntensity: 2.55,
    hemiSky: 0xa4cff7,
    hemiGround: 0x4c5842,
    hemiIntensity: 0.72,
    skyTop: 0x2665b5,
    skyHorizon: 0xdcebf7,
    fogColor: 0xd0e0ec,
    fogDensity: 0.0056,
    nightFactor: 0.0,
    exposure: 1.06,
  },
  midday: {
    label: 'Midday',
    sunElevation: 52,
    sunAzimuth: 145,
    sunColor: 0xfff8eb,
    sunIntensity: 3.05,
    hemiSky: 0xb2d8ff,
    hemiGround: 0x526148,
    hemiIntensity: 0.78,
    skyTop: 0x2161b5,
    skyHorizon: 0xcbe3f7,
    fogColor: 0xc9deef,
    fogDensity: 0.0044,
    nightFactor: 0.0,
    exposure: 1.08,
  },
  golden: {
    label: 'Golden Hour',
    sunElevation: 13,
    sunAzimuth: 242,
    sunColor: 0xffaa5c,
    sunIntensity: 2.45,
    hemiSky: 0x9b88b5,
    hemiGround: 0x544536,
    hemiIntensity: 0.58,
    skyTop: 0x243b74,
    skyHorizon: 0xf4a464,
    fogColor: 0xdfb088,
    fogDensity: 0.0064,
    nightFactor: 0.35,
    exposure: 1.04,
  },
  dusk: {
    label: 'Evening',
    sunElevation: 8,
    sunAzimuth: 255,
    sunColor: 0x9ab4e8,
    sunIntensity: 0.92,
    hemiSky: 0x5273b0,
    hemiGround: 0x2b3642,
    hemiIntensity: 0.78,
    skyTop: 0x132247,
    skyHorizon: 0x4c5e8a,
    fogColor: 0x293a5c,
    fogDensity: 0.0058,
    nightFactor: 0.92,
    exposure: 1.12,
  },
};

export function createEnvironment(scene, renderer) {
  const hemiLight = new THREE.HemisphereLight(0xb2d8ff, 0x526148, 0.78);
  hemiLight.position.set(0, 40, 0);
  scene.add(hemiLight);

  // Main Sun DirectionalLight with tight frustum around the house & yard for crisp shadows
  const sunLight = new THREE.DirectionalLight(0xfff8eb, 3.05);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 96;
  const d = 24;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.028;
  scene.add(sunLight);

  // Forest canopy sky-bounce fill light
  const bounceLight = new THREE.DirectionalLight(0xaecff2, 0.42);
  bounceLight.position.set(-22, 16, -18);
  scene.add(bounceLight);

  // Procedural sky dome with clouds, forest horizon mist, and sun disc
  const skyUniforms = {
    topColor: { value: new THREE.Color(0x2161b5) },
    horizonColor: { value: new THREE.Color(0xcbe3f7) },
    groundColor: { value: new THREE.Color(0x2b3e28) },
    sunDir: { value: new THREE.Vector3(0.4, 0.7, 0.5).normalize() },
    sunColor: { value: new THREE.Color(0xfff8eb) },
    nightFactor: { value: 0.0 },
  };

  const skyGeo = new THREE.SphereGeometry(190, 32, 20);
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
          float cloudMask = smoothstep(0.47, 0.78, c) * smoothstep(0.03, 0.22, dir.y) * (1.0 - nightFactor * 0.72);
          vec3 cloudCol = mix(vec3(0.98, 0.99, 1.0), sunColor, 0.25);
          col = mix(col, cloudCol, cloudMask * 0.42);
        }

        // Subtle stars at night
        if (nightFactor > 0.5 && dir.y > 0.12) {
          float s = hash(floor(dir.xz * 260.0));
          if (s > 0.996) {
            col += vec3(0.85, 0.9, 1.0) * (nightFactor - 0.5) * 1.4;
          }
        }

        // Sun glow & disc
        float sunDot = max(dot(dir, normalize(sunDir)), 0.0);
        col += sunColor * pow(sunDot, 16.0) * 0.28 * (1.0 - nightFactor * 0.85);
        col += sunColor * smoothstep(0.9985, 0.9996, sunDot) * 1.6 * (1.0 - nightFactor * 0.92);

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

  function rebuildEnvMap() {
    if (envRT) envRT.dispose();
    envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
  }

  scene.fog = new THREE.FogExp2(0xc9deef, 0.0044);

  let currentPresetKey = 'midday';
  let onNightFactorChange = null;

  function applyPreset(key) {
    const p = TIME_PRESETS[key] || TIME_PRESETS.midday;
    currentPresetKey = key;

    const elev = THREE.MathUtils.degToRad(p.sunElevation);
    const azim = THREE.MathUtils.degToRad(p.sunAzimuth);
    const sunDir = new THREE.Vector3(
      Math.cos(elev) * Math.sin(azim),
      Math.sin(elev),
      Math.cos(elev) * Math.cos(azim)
    ).normalize();

    sunLight.position.copy(sunDir).multiplyScalar(46);
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    bounceLight.position.set(-sunDir.x * 26, 14, -sunDir.z * 26);
    bounceLight.intensity = 0.42 * (1 - p.nightFactor * 0.65);

    skyUniforms.topColor.value.setHex(p.skyTop);
    skyUniforms.horizonColor.value.setHex(p.skyHorizon);
    skyUniforms.groundColor.value.setHex(p.nightFactor > 0.6 ? 0x101814 : 0x2a3e27);
    skyUniforms.sunDir.value.copy(sunDir);
    skyUniforms.sunColor.value.setHex(p.sunColor);
    skyUniforms.nightFactor.value = p.nightFactor;

    scene.fog.color.setHex(p.fogColor);
    scene.fog.density = p.fogDensity;

    renderer.toneMappingExposure = p.exposure;
    rebuildEnvMap();
    if (onNightFactorChange) onNightFactorChange(p.nightFactor);
  }

  return {
    applyPreset,
    getPreset: () => currentPresetKey,
    setNightFactorCallback: (cb) => { onNightFactorChange = cb; },
  };
}
