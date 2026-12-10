import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GameControls } from './controls.js';
import { createEnvironment } from './environment.js';
import { Minimap } from './minimap.js';
import { buildHomeScene } from './homeModel.js';
import { SoundEngine } from './audio.js';

const params = new URLSearchParams(window.location.search);
const isStillMode = params.get('still') === '1';

const canvas = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isStillMode ? 1 : 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 340);

const sound = new SoundEngine();
const env = createEnvironment(scene, renderer);
const home = buildHomeScene(scene);

if (home.title) {
  document.getElementById('home-title').textContent = home.title;
  document.getElementById('intro-title').textContent = home.title;
  document.title = home.title;
}

let appInitialized = false;
function requestRender() {
  if (isStillMode && appInitialized) {
    renderOnce(0);
  }
}

env.setNightFactorCallback((nf) => {
  if (home.setNightFactor) home.setNightFactor(nf);
  renderer.shadowMap.needsUpdate = true;
  requestRender();
});
env.applyPreset(home.defaultTimePreset || 'midday');

document.querySelectorAll('.time-btn').forEach((btn) => {
  btn.classList.toggle('active', btn.dataset.time === (home.defaultTimePreset || 'midday'));
});

const controls = new GameControls(camera, canvas, {
  eyeHeight: 1.68,
  playerRadius: 0.42,
  bounds: home.bounds,
  colliders: home.colliders,
  getGroundHeight: home.getGroundHeight,
  onModeChange: (mode) => {
    document.getElementById('btn-walk').classList.toggle('active', mode === 'walk');
    document.getElementById('btn-drone').classList.toggle('active', mode === 'drone');
    if (mode === 'drone') {
      document.getElementById('crosshair').classList.remove('visible');
      canvas.classList.remove('pointer-locked');
    }
    requestRender();
  },
  onPointerLockChange: (locked) => {
    document.getElementById('crosshair').classList.toggle('visible', locked && controls.mode === 'walk');
    canvas.classList.toggle('pointer-locked', locked);
    const lockBtn = document.getElementById('btn-lock');
    if (lockBtn) lockBtn.classList.toggle('active', locked);
  },
  onStep: (x, z, sprinting) => {
    const surf = home.getSurfaceType ? home.getSurfaceType(x, z) : 'paver';
    sound.playFootstep(surf, sprinting);
  },
});

const refPanel = document.getElementById('ref-panel');
const refImg = document.getElementById('ref-img');
const refCaption = document.getElementById('ref-caption');
const btnRef = document.getElementById('btn-ref');

function updateRefForWaypoint(wp) {
  if (!wp || !wp.refImg) return;
  refImg.src = wp.refImg;
  refCaption.textContent = `Video Ref · ${wp.label}`;
}

if (home.waypoints && home.waypoints.length > 0) {
  controls.teleportTo(home.waypoints[0]);
  updateRefForWaypoint(home.waypoints[0]);
}

// Minimap
const minimap = new Minimap(document.getElementById('minimap'), {
  bounds: home.bounds,
  features: home.minimapFeatures,
  onTeleport: (wx, wz) => {
    const res = controls._resolveCollisions(wx, wz, 0);
    controls.teleportTo({
      pos: [res.x, 0, res.z],
      lookAt: [0, 2.2, 0],
    });
    requestRender();
  },
});

// Waypoint buttons
const wpContainer = document.getElementById('waypoints');
const wpButtons = [];
function selectWaypoint(idx) {
  if (!home.waypoints || !home.waypoints[idx]) return;
  const wp = home.waypoints[idx];
  controls.teleportTo(wp);
  updateRefForWaypoint(wp);
  wpButtons.forEach((b, i) => b.classList.toggle('active', i === idx));
  requestRender();
}

(home.waypoints || []).forEach((wp, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'wp-btn' + (idx === 0 ? ' active' : '');
  btn.innerHTML = `<span class="wp-key">${idx + 1}</span><span>${wp.label}</span>`;
  btn.addEventListener('click', () => selectWaypoint(idx));
  wpContainer.appendChild(btn);
  wpButtons.push(btn);
});

window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key >= '1' && e.key <= '9') {
    selectWaypoint(parseInt(e.key, 10) - 1);
  }
});

// Toolbar actions
document.getElementById('btn-walk').addEventListener('click', () => controls.setMode('walk'));
document.getElementById('btn-drone').addEventListener('click', () => controls.setMode('drone'));

document.querySelectorAll('.time-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.time;
    env.applyPreset(t);
    document.querySelectorAll('.time-btn').forEach((b) => b.classList.toggle('active', b === btn));
  });
});

document.getElementById('btn-lock').addEventListener('click', () => {
  if (controls.isPointerLocked) {
    document.exitPointerLock?.();
  } else {
    controls.requestPointerLock();
  }
});

const btnSound = document.getElementById('btn-sound');
btnSound.addEventListener('click', () => {
  const on = sound.toggle();
  btnSound.textContent = on ? 'Sound: On' : 'Sound: Off';
  btnSound.classList.toggle('active', on);
});

btnRef.addEventListener('click', () => {
  const hidden = refPanel.classList.toggle('hidden');
  btnRef.classList.toggle('active', !hidden);
});
document.getElementById('btn-ref-close').addEventListener('click', () => {
  refPanel.classList.add('hidden');
  btnRef.classList.remove('active');
});

document.getElementById('btn-reset').addEventListener('click', () => selectWaypoint(0));

// Export 3D GLB
document.getElementById('btn-export-glb').addEventListener('click', () => {
  const btn = document.getElementById('btn-export-glb');
  const prev = btn.textContent;
  btn.textContent = 'Exporting...';
  const exporter = new GLTFExporter();
  exporter.parse(
    home.exportRoot || scene,
    (result) => {
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'home-3d-model.glb';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      btn.textContent = prev;
    },
    (err) => {
      console.error('GLB export failed:', err);
      btn.textContent = prev;
    },
    { binary: true }
  );
});

// Welcome overlay dismiss
const introOverlay = document.getElementById('intro-overlay');
function dismissIntro(lockPointer = false) {
  if (!introOverlay.classList.contains('hidden')) {
    introOverlay.classList.add('hidden');
  }
  if (lockPointer && controls.mode === 'walk') {
    controls.requestPointerLock();
  }
  requestRender();
}

document.getElementById('btn-start').addEventListener('click', () => dismissIntro(false));
introOverlay.addEventListener('click', (e) => {
  if (e.target === introOverlay) dismissIntro(false);
});
window.addEventListener('keydown', () => dismissIntro(false), { once: true });

canvas.addEventListener('dblclick', () => {
  if (controls.mode === 'walk') controls.requestPointerLock();
});

// Mobile D-pad touch bindings
document.querySelectorAll('.pad-btn').forEach((btn) => {
  const dir = btn.dataset.move;
  const setDir = (active) => {
    const v = active ? 1 : 0;
    if (dir === 'fwd') controls.touchMove.y = v;
    if (dir === 'back') controls.touchMove.y = -v;
    if (dir === 'right') controls.touchMove.x = v;
    if (dir === 'left') controls.touchMove.x = -v;
  };
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); setDir(true); });
  const end = () => setDir(false);
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
  btn.addEventListener('pointerleave', end);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  requestRender();
});

// HUD & render loop
const clock = new THREE.Clock();
const zoneEl = document.getElementById('zone-name');
const coordsEl = document.getElementById('coords');
let hudTimer = 0;

function updateHUD() {
  const px = controls.mode === 'walk' ? controls.position.x : controls.orbitTarget.x;
  const pz = controls.mode === 'walk' ? controls.position.z : controls.orbitTarget.z;
  const yaw = controls.mode === 'walk' ? controls.yaw : controls.orbitTheta;
  minimap.draw(px, pz, yaw, controls.mode);
  coordsEl.textContent = `X ${px.toFixed(1)}m · Z ${pz.toFixed(1)}m`;
  if (home.getZoneName) {
    zoneEl.textContent = controls.mode === 'drone' ? 'Aerial Drone View' : home.getZoneName(px, pz);
  }
}

function renderOnce(dt) {
  controls.update(dt);
  if (home.update) home.update(dt, clock.elapsedTime);
  sound.update(dt);
  renderer.render(scene, camera);
  updateHUD();
}

appInitialized = true;

// Re-render once async textures (e.g. Roses plaque) finish loading
THREE.DefaultLoadingManager.onLoad = () => {
  renderer.shadowMap.needsUpdate = true;
  requestRender();
};

const wpParam = params.get('wp');
const timeParam = params.get('time');
if (params.get('intro') === '0') introOverlay.classList.add('hidden');
if (timeParam) {
  env.applyPreset(timeParam);
  document.querySelectorAll('.time-btn').forEach((b) => b.classList.toggle('active', b.dataset.time === timeParam));
}
if (wpParam !== null) {
  selectWaypoint(parseInt(wpParam, 10) || 0);
}
const camParam = params.get('cam');
if (camParam) {
  const nums = camParam.split(',').map(Number);
  if (nums.length === 6 && nums.every(Number.isFinite)) {
    controls.teleportTo({ pos: [nums[0], nums[1], nums[2]], lookAt: [nums[3], nums[4], nums[5]] });
  }
}

if (isStillMode) {
  // On-demand rendering for crisp screenshot capture without blocking software WebGL
  renderOnce(0.016);
  setTimeout(() => renderOnce(0.016), 300);
} else {
  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    controls.update(dt);
    if (home.update) home.update(dt, clock.elapsedTime);
    sound.update(dt);
    renderer.render(scene, camera);

    hudTimer += dt;
    if (hudTimer >= 0.05) {
      hudTimer = 0;
      updateHUD();
    }
  }
  animate();
}
