import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GameControls } from './controls.js';
import { createEnvironment } from './environment.js';
import { Minimap } from './minimap.js';
import { buildHomeScene } from './homeModel.js';
import { SoundEngine } from './audio.js';
import {
  getSiteDateParts,
  makeSiteDate,
  getDaySolarEvents,
  azimuthToCardinal,
  formatTime12h,
  formatShortDate,
} from './solar.js';
import { LIDAR_SOLAR_ANALYSIS, LIDAR_META } from './lidarData.js';

const params = new URLSearchParams(window.location.search);
const isStillMode = params.get('still') === '1';

const canvas = document.getElementById('viewport');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'default' });
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isStillMode ? 1 : 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

window.addEventListener('pagehide', () => {
  try {
    renderer.dispose();
    renderer.forceContextLoss?.();
  } catch {}
});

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

const controls = new GameControls(camera, canvas, {
  eyeHeight: 1.68,
  playerRadius: 0.42,
  bounds: home.bounds,
  colliders: home.colliders,
  getGroundHeight: home.getGroundHeight,
  onModeChange: (mode) => {
    document.getElementById('btn-walk').classList.toggle('active', mode === 'walk');
    document.getElementById('btn-drone').classList.toggle('active', mode === 'drone');
    document.body.classList.toggle('drone-mode', mode === 'drone');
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

// Waypoint buttons + mobile collapsible Places & Settings drawers
const wpContainer = document.getElementById('waypoints');
const toolbarExtra = document.getElementById('toolbar-extra');
const btnMobileMenu = document.getElementById('btn-mobile-menu');
const btnMobilePlaces = document.getElementById('btn-mobile-places');
const mobileWpLabel = document.getElementById('mobile-wp-label');

function setMobileMenuOpen(open) {
  if (!toolbarExtra || !btnMobileMenu) return;
  toolbarExtra.classList.toggle('open', open);
  btnMobileMenu.classList.toggle('active', open);
  btnMobileMenu.setAttribute('aria-expanded', String(open));
}

function setMobilePlacesOpen(open) {
  if (!wpContainer || !btnMobilePlaces) return;
  wpContainer.classList.toggle('open', open);
  btnMobilePlaces.classList.toggle('open', open);
  btnMobilePlaces.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('places-open', open);
}

const btnSunToggle = document.getElementById('btn-sun-toggle');
const sunPopover = document.getElementById('sun-popover');

function setSunPopoverOpen(open) {
  if (!sunPopover || !btnSunToggle) return;
  sunPopover.classList.toggle('open', open);
  btnSunToggle.classList.toggle('open', open);
  btnSunToggle.classList.toggle('active', open);
  btnSunToggle.setAttribute('aria-expanded', String(open));
}

function closeMobileDrawers() {
  setMobileMenuOpen(false);
  setMobilePlacesOpen(false);
  setSunPopoverOpen(false);
}

if (btnMobileMenu) {
  btnMobileMenu.addEventListener('click', () => {
    const next = !toolbarExtra.classList.contains('open');
    setMobilePlacesOpen(false);
    setMobileMenuOpen(next);
  });
}

if (btnMobilePlaces) {
  btnMobilePlaces.addEventListener('click', () => {
    const next = !wpContainer.classList.contains('open');
    setMobileMenuOpen(false);
    setMobilePlacesOpen(next);
  });
}

if (btnSunToggle) {
  btnSunToggle.addEventListener('click', () => {
    const next = !sunPopover.classList.contains('open');
    setSunPopoverOpen(next);
  });
}

const wpButtons = [];
function selectWaypoint(idx) {
  if (!home.waypoints || !home.waypoints[idx]) return;
  const wp = home.waypoints[idx];
  controls.teleportTo(wp);
  updateRefForWaypoint(wp);
  wpButtons.forEach((b, i) => b.classList.toggle('active', i === idx));
  if (mobileWpLabel) mobileWpLabel.textContent = wp.label;
  closeMobileDrawers();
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
if (home.waypoints && home.waypoints[0] && mobileWpLabel) {
  mobileWpLabel.textContent = home.waypoints[0].label;
}

window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key >= '1' && e.key <= '9') {
    selectWaypoint(parseInt(e.key, 10) - 1);
  }
});

// Toolbar actions
document.getElementById('btn-walk').addEventListener('click', () => {
  controls.setMode('walk');
  closeMobileDrawers();
});
document.getElementById('btn-drone').addEventListener('click', () => {
  controls.setMode('drone');
  closeMobileDrawers();
});

// Interactive Date, Time & Astronomical Sun Controller (always defaults to live current date & time)
const sunPillIcon = document.getElementById('sun-pill-icon');
const sunPillText = document.getElementById('sun-pill-text');
const sunTimeReadout = document.getElementById('sun-time-readout');
const sunLiveBadge = document.getElementById('sun-live-badge');
const sunMetaReadout = document.getElementById('sun-meta-readout');
const inputDate = document.getElementById('input-date');
const inputTime = document.getElementById('input-time');
const inputTimeSlider = document.getElementById('input-time-slider');
const markSunrise = document.getElementById('mark-sunrise');
const markNoon = document.getElementById('mark-noon');
const markSunset = document.getElementById('mark-sunset');
const btnTimeNow = document.getElementById('btn-time-now');
const sunChips = Array.from(document.querySelectorAll('.sun-chip'));

let isLiveTime = true;
let simTime = getSiteDateParts(new Date());
let cachedEventsKey = '';
let dayEvents = null;

function formatCompactMark(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')}${h >= 12 ? 'p' : 'a'}`;
}

function ensureDayEvents() {
  const key = `${simTime.year}-${simTime.month}-${simTime.day}`;
  if (key !== cachedEventsKey || !dayEvents) {
    cachedEventsKey = key;
    dayEvents = getDaySolarEvents(simTime.year, simTime.month, simTime.day);
    if (inputTimeSlider) {
      const risePct = ((dayEvents.sunriseMin / 1440) * 100).toFixed(1);
      const setPct = ((dayEvents.sunsetMin / 1440) * 100).toFixed(1);
      inputTimeSlider.style.setProperty('--rise-pct', `${risePct}%`);
      inputTimeSlider.style.setProperty('--set-pct', `${setPct}%`);
    }
    if (markSunrise) markSunrise.textContent = `Rise ${formatCompactMark(dayEvents.sunriseMin)}`;
    if (markNoon) markNoon.textContent = `Noon ${formatCompactMark(dayEvents.noonMin)}`;
    if (markSunset) markSunset.textContent = `Set ${formatCompactMark(dayEvents.sunsetMin)}`;
  }
  return dayEvents;
}

function applySimTime({ forceEnv = true, activeChip = null } = {}) {
  const dt = makeSiteDate(simTime.year, simTime.month, simTime.day, simTime.hour, simTime.minute);
  // Refresh timezone abbreviation (PST vs PDT) for the chosen date!
  const refreshed = getSiteDateParts(dt);
  simTime.tzName = refreshed.tzName;
  ensureDayEvents();

  const solar = env.applyDateTime(dt, { forceEnv });
  const pad2 = (n) => String(n).padStart(2, '0');
  const dateStr = `${simTime.year}-${pad2(simTime.month)}-${pad2(simTime.day)}`;
  const timeStr = `${pad2(simTime.hour)}:${pad2(simTime.minute)}`;
  const time12 = formatTime12h(simTime.hour, simTime.minute);
  const shortDate = formatShortDate(simTime.year, simTime.month, simTime.day);

  if (inputDate && inputDate.value !== dateStr) inputDate.value = dateStr;
  if (inputTime && inputTime.value !== timeStr) inputTime.value = timeStr;
  if (inputTimeSlider) inputTimeSlider.value = String(simTime.hour * 60 + simTime.minute);

  const icon = solar.elevation < -2 ? '☾' : solar.elevation < 13 ? '◐' : '☀';
  if (sunPillIcon) sunPillIcon.textContent = icon;
  if (sunPillText) sunPillText.textContent = `${shortDate} · ${time12}`;
  if (sunTimeReadout) sunTimeReadout.textContent = `${time12} ${simTime.tzName}`;

  if (sunLiveBadge) {
    sunLiveBadge.textContent = isLiveTime ? 'Live' : 'Custom';
    sunLiveBadge.classList.toggle('live', isLiveTime);
  }
  if (btnTimeNow) btnTimeNow.classList.toggle('active', isLiveTime);

  if (sunMetaReadout) {
    const weekday = dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/Los_Angeles' });
    const fullDate = `${weekday}, ${shortDate}, ${simTime.year}`;
    const sunDesc = solar.elevation >= 0
      ? `Sun ${Math.round(solar.elevation)}° · ${Math.round(solar.azimuth)}° ${azimuthToCardinal(solar.azimuth)}`
      : `Night · Sun ${Math.round(solar.elevation)}°`;
    sunMetaReadout.textContent = `${fullDate} · ${sunDesc}`;
  }

  sunChips.forEach((chip) => chip.classList.toggle('active', chip.dataset.solar === activeChip));
}

function setToNow({ forceEnv = true } = {}) {
  isLiveTime = true;
  simTime = getSiteDateParts(new Date());
  applySimTime({ forceEnv });
}

function jumpToSolarEvent(eventName) {
  const ev = ensureDayEvents();
  let mins = ev.noonMin;
  if (eventName === 'sunrise') mins = ev.sunriseMin + 12;
  else if (eventName === 'morning') mins = ev.morningMin;
  else if (eventName === 'noon' || eventName === 'midday') mins = ev.noonMin;
  else if (eventName === 'golden' || eventName === 'sunset') mins = ev.goldenMin;
  else if (eventName === 'dusk') mins = ev.duskMin;
  else if (eventName === 'night') mins = 22 * 60;
  isLiveTime = false;
  simTime.hour = Math.floor(mins / 60) % 24;
  simTime.minute = mins % 60;
  applySimTime({ forceEnv: true, activeChip: eventName === 'midday' ? 'noon' : eventName });
}

if (inputTimeSlider) {
  const setScrubbing = (active) => {
    sunPopover?.classList.toggle('scrubbing', active);
    toolbarExtra?.classList.toggle('scrubbing', active);
  };
  inputTimeSlider.addEventListener('pointerdown', () => setScrubbing(true));
  inputTimeSlider.addEventListener('pointerup', () => {
    setScrubbing(false);
    env.rebuildEnvMap();
    requestRender();
  });
  inputTimeSlider.addEventListener('pointercancel', () => setScrubbing(false));
  inputTimeSlider.addEventListener('input', () => {
    const mins = parseInt(inputTimeSlider.value, 10) || 0;
    isLiveTime = false;
    simTime.hour = Math.floor(mins / 60) % 24;
    simTime.minute = mins % 60;
    applySimTime({ forceEnv: false });
  });
  inputTimeSlider.addEventListener('change', () => {
    setScrubbing(false);
    env.rebuildEnvMap();
    requestRender();
  });
}

if (inputDate) {
  inputDate.addEventListener('change', () => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inputDate.value);
    if (!m) return;
    isLiveTime = false;
    simTime.year = Math.max(1950, Math.min(2099, parseInt(m[1], 10)));
    simTime.month = parseInt(m[2], 10);
    simTime.day = parseInt(m[3], 10);
    applySimTime({ forceEnv: true });
  });
}

if (inputTime) {
  inputTime.addEventListener('change', () => {
    const m = /^(\d{2}):(\d{2})/.exec(inputTime.value);
    if (!m) return;
    isLiveTime = false;
    simTime.hour = parseInt(m[1], 10) % 24;
    simTime.minute = parseInt(m[2], 10) % 60;
    applySimTime({ forceEnv: true });
  });
}

if (btnTimeNow) {
  btnTimeNow.addEventListener('click', () => setToNow({ forceEnv: true }));
}

sunChips.forEach((chip) => {
  chip.addEventListener('click', () => jumpToSolarEvent(chip.dataset.solar));
});

// Keep real-time clock ticking smoothly every 30s when in Live mode
if (!isStillMode) {
  setInterval(() => {
    if (isLiveTime && !document.hidden) {
      setToNow({ forceEnv: true });
    }
  }, 30000);
}

// Always default to the current live date & time on page load
setToNow({ forceEnv: true });

// Interactive USGS 3DEP LiDAR Roof Solar Report panel
const solarPanel = document.getElementById('solar-panel');
const btnSolarReport = document.getElementById('btn-solar-report');
const btnSolarClose = document.getElementById('btn-solar-close');
const solarPlanesEl = document.getElementById('solar-planes');
const solarChartLabel = document.getElementById('solar-chart-label');
const solarMonthBarsEl = document.getElementById('solar-month-bars');
const solarPanelSub = document.getElementById('solar-panel-sub');

const PLANE_ORDER = ['east_2story', 'south_garage', 'north_garage', 'west_2story'];
let selectedSolarPlane = 'east_2story';

function setSolarPanelOpen(open) {
  if (!solarPanel) return;
  solarPanel.classList.toggle('hidden', !open);
  if (btnSolarReport) {
    btnSolarReport.classList.toggle('active', open);
    btnSolarReport.setAttribute('aria-expanded', String(open));
  }
  if (open) {
    setSunPopoverOpen(false);
    setMobileMenuOpen(false);
    if (refPanel) {
      refPanel.classList.add('hidden');
      btnRef?.classList.remove('active');
    }
  }
}

function focusNorthUpRoofView() {
  // North-up overhead Drone angle directly matching the satellite photo orientation (+X North = up, +Z East = right)
  controls.teleportTo({
    mode: 'drone',
    target: [0.3, 4.2, 4.2],
    radius: 26,
    theta: -Math.PI / 2,
    phi: 0.34,
  });
  requestRender();
}

function renderSolarChart(planeKey) {
  const info = LIDAR_SOLAR_ANALYSIS[planeKey];
  if (!info || !solarMonthBarsEl) return;
  if (solarChartLabel) solarChartLabel.textContent = `Direct Sun (hr/day) · ${info.label}`;
  solarMonthBarsEl.innerHTML = '';
  const maxHrs = 6.0;
  info.monthly.forEach((m, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'solar-mbar';
    btn.title = `${m.m}: ${m.hrs.toFixed(1)} hr/day direct sun (${m.pct}% solar access) — click to preview roof`;
    const pctH = Math.max(5, Math.min(100, (m.hrs / maxHrs) * 100));
    const dimCls = m.hrs < 0.4 ? ' dim' : '';
    btn.innerHTML = `
      <span class="solar-mbar-val">${m.hrs >= 0.1 ? m.hrs.toFixed(1) : '0'}</span>
      <span class="solar-mbar-col${dimCls}" style="height:${pctH.toFixed(0)}%"></span>
      <span class="solar-mbar-lbl">${m.m.slice(0, 1)}</span>
    `;
    btn.addEventListener('click', () => {
      isLiveTime = false;
      simTime.month = idx + 1;
      simTime.day = 15;
      simTime.hour = 13;
      simTime.minute = 0;
      applySimTime({ forceEnv: true });
      focusNorthUpRoofView();
    });
    solarMonthBarsEl.appendChild(btn);
  });
}

function renderSolarPlanes() {
  if (!solarPlanesEl) return;
  if (solarPanelSub && LIDAR_META) {
    solarPanelSub.textContent = `USGS 3DEP ${LIDAR_META.pointDensityPtsM2} pts/m² · 125 Redwoods · 2025 Verified`;
  }
  solarPlanesEl.innerHTML = '';
  PLANE_ORDER.forEach((key) => {
    const info = LIDAR_SOLAR_ANALYSIS[key];
    if (!info) return;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'solar-plane-row' + (key === selectedSolarPlane ? ' active' : '');
    const card = azimuthToCardinal(info.aspectDeg);
    row.innerHTML = `
      <div class="solar-plane-top">
        <span>${info.label} <small style="opacity:0.7;font-weight:500">${info.tiltDeg}° · ${card}</small></span>
        <span class="solar-plane-yield">${info.annualAccessPct}% · ${info.estKwhPerKwYr} kWh/kW</span>
      </div>
      <div class="solar-bar-track"><div class="solar-bar-fill" style="width:${Math.min(100, info.annualAccessPct)}%"></div></div>
      <div class="solar-plane-meta">
        <span>May–Aug ${info.summerHrs.toFixed(1)}h/d · Nov–Feb ${info.winterHrs.toFixed(1)}h/d</span>
        <span>Unshaded ${info.unshadedKwhPerKwYr}</span>
      </div>
    `;
    row.addEventListener('click', () => {
      selectedSolarPlane = key;
      renderSolarPlanes();
      renderSolarChart(key);
    });
    solarPlanesEl.appendChild(row);
  });
}

renderSolarPlanes();
renderSolarChart(selectedSolarPlane);

if (btnSolarReport) {
  btnSolarReport.addEventListener('click', () => {
    setSolarPanelOpen(solarPanel.classList.contains('hidden'));
  });
}
if (btnSolarClose) {
  btnSolarClose.addEventListener('click', () => setSolarPanelOpen(false));
}

document.querySelectorAll('.solar-preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.solarView;
    isLiveTime = false;
    if (preset === 'jul-sat') {
      simTime.year = 2025;
      simTime.month = 7;
      simTime.day = 1;
      simTime.hour = 14;
      simTime.minute = 15;
    } else if (preset === 'jun-noon') {
      simTime.month = 6;
      simTime.day = 21;
      simTime.hour = 12;
      simTime.minute = 30;
    } else if (preset === 'dec-noon') {
      simTime.month = 12;
      simTime.day = 21;
      simTime.hour = 12;
      simTime.minute = 15;
    }
    applySimTime({ forceEnv: true });
    focusNorthUpRoofView();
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
  if (!hidden) {
    setMobileMenuOpen(false);
    setSolarPanelOpen(false);
  }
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

canvas.addEventListener('pointerdown', () => closeMobileDrawers());
canvas.addEventListener('dblclick', () => {
  if (controls.mode === 'walk') controls.requestPointerLock();
});

// Fullscreen toggle (Native Fullscreen API + graceful iOS Safari Cinema Fullscreen fallback)
const btnFullscreen = document.getElementById('btn-fullscreen');
let cinemaFullscreen = false;

function getNativeFullscreenEl() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function resizeViewport() {
  const w = window.visualViewport ? Math.round(window.visualViewport.width) : window.innerWidth;
  const h = window.visualViewport ? Math.round(window.visualViewport.height) : window.innerHeight;
  if (w > 0 && h > 0) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  }
}

function syncFullscreenUI() {
  const isFs = Boolean(getNativeFullscreenEl()) || cinemaFullscreen;
  document.body.classList.toggle('is-fullscreen', isFs);
  if (btnFullscreen) {
    btnFullscreen.classList.toggle('active', isFs);
    btnFullscreen.setAttribute('aria-pressed', String(isFs));
    btnFullscreen.title = isFs ? 'Exit full screen' : 'Full screen';
    btnFullscreen.setAttribute('aria-label', isFs ? 'Exit full screen' : 'Enter full screen');
  }
  resizeViewport();
}

async function toggleFullscreen() {
  closeMobileDrawers();
  const nativeEl = getNativeFullscreenEl();
  if (nativeEl) {
    cinemaFullscreen = false;
    try {
      const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFn) await exitFn.call(document);
    } catch {
      // ignore
    }
    syncFullscreenUI();
    return;
  }

  if (cinemaFullscreen) {
    cinemaFullscreen = false;
    syncFullscreenUI();
    return;
  }

  // Enter native OS fullscreen when supported (Android Chrome, Firefox, Desktop); fall back to Cinema Fullscreen on iOS Safari
  const rootEl = document.documentElement;
  const reqFn = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
  if (reqFn) {
    try {
      const p = reqFn.call(rootEl, { navigationUI: 'hide' });
      if (p && typeof p.then === 'function') await p;
      if (getNativeFullscreenEl()) {
        cinemaFullscreen = false;
        syncFullscreenUI();
        return;
      }
    } catch {
      // Fall back to immersive cinema fullscreen when browser restricts native API (e.g. iOS Safari)
    }
  }

  cinemaFullscreen = true;
  try { window.scrollTo(0, 1); } catch { /* ignore */ }
  syncFullscreenUI();
}

if (btnFullscreen) {
  btnFullscreen.addEventListener('click', toggleFullscreen);
}
document.addEventListener('fullscreenchange', () => {
  if (!getNativeFullscreenEl()) cinemaFullscreen = false;
  syncFullscreenUI();
});
document.addEventListener('webkitfullscreenchange', () => {
  if (!getNativeFullscreenEl()) cinemaFullscreen = false;
  syncFullscreenUI();
});

// Simultaneous Dual Virtual Analog Thumbsticks (Left = WASD Move, Right = Mouse Look)
function bindVirtualStick(stickEl, knobEl, onChange) {
  if (!stickEl || !knobEl) return () => {};
  const ringEl = stickEl.querySelector('.joystick-ring') || stickEl;
  let activePointerId = null;
  let center = { x: 0, y: 0 };
  let maxR = 30;

  const updateStick = (clientX, clientY) => {
    let dx = clientX - center.x;
    let dy = clientY - center.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    knobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    const nx = dx / maxR;
    const ny = -dy / maxR;
    const dead = 0.08;
    const mag = Math.hypot(nx, ny);
    if (mag < dead) {
      onChange(0, 0);
    } else {
      const scaled = (mag - dead) / (1 - dead);
      onChange((nx / mag) * scaled, (ny / mag) * scaled);
    }
  };

  const resetStick = () => {
    if (activePointerId === null) return;
    activePointerId = null;
    stickEl.classList.remove('engaging');
    knobEl.classList.remove('active');
    knobEl.style.transform = 'translate3d(0, 0, 0)';
    onChange(0, 0);
  };

  stickEl.addEventListener('pointerdown', (e) => {
    if (activePointerId !== null) return;
    e.preventDefault();
    e.stopPropagation();
    closeMobileDrawers();
    const rect = ringEl.getBoundingClientRect();
    center = { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
    maxR = Math.max(24, rect.width * 0.32);
    activePointerId = e.pointerId;
    try { stickEl.setPointerCapture?.(e.pointerId); } catch { /* synthetic events may not support capture */ }
    stickEl.classList.add('engaging');
    knobEl.classList.add('active');
    updateStick(e.clientX, e.clientY);
  });

  const handleMove = (e) => {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    updateStick(e.clientX, e.clientY);
  };

  const handleEnd = (e) => {
    if (e.pointerId === activePointerId) resetStick();
  };

  window.addEventListener('pointermove', handleMove, { passive: false });
  window.addEventListener('pointerup', handleEnd);
  window.addEventListener('pointercancel', handleEnd);
  stickEl.addEventListener('lostpointercapture', handleEnd);

  return resetStick;
}

const resetMoveStick = bindVirtualStick(
  document.getElementById('joystick-move'),
  document.getElementById('joystick-move-knob'),
  (x, y) => {
    controls.touchMove.x = x;
    controls.touchMove.y = y;
  }
);

const resetLookStick = bindVirtualStick(
  document.getElementById('joystick-look'),
  document.getElementById('joystick-look-knob'),
  (x, y) => {
    controls.touchLook.x = x;
    controls.touchLook.y = y;
  }
);

window.addEventListener('blur', () => {
  resetMoveStick();
  resetLookStick();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    resetMoveStick();
    resetLookStick();
  }
});

window.addEventListener('resize', resizeViewport);
window.addEventListener('orientationchange', () => setTimeout(resizeViewport, 120));
window.visualViewport?.addEventListener('resize', resizeViewport);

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
const dateParam = params.get('date');
const timeParam = params.get('time');
if (params.get('intro') === '0') introOverlay.classList.add('hidden');
if (dateParam) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateParam);
  if (m) {
    isLiveTime = false;
    simTime.year = parseInt(m[1], 10);
    simTime.month = parseInt(m[2], 10);
    simTime.day = parseInt(m[3], 10);
    applySimTime({ forceEnv: true });
  }
}
if (timeParam) {
  const tm = /^(\d{1,2}):(\d{2})$/.exec(timeParam);
  if (tm) {
    isLiveTime = false;
    simTime.hour = parseInt(tm[1], 10) % 24;
    simTime.minute = parseInt(tm[2], 10) % 60;
    applySimTime({ forceEnv: true });
  } else {
    jumpToSolarEvent(timeParam);
  }
}
if (wpParam !== null) {
  selectWaypoint(parseInt(wpParam, 10) || 0);
}
if (params.get('roof') === '1') {
  focusNorthUpRoofView();
}
if (params.get('solar') === '1') {
  setSolarPanelOpen(true);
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
    if (document.hidden) return;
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
