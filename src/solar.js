/**
 * Real-world astronomical solar position & sunrise/noon/sunset calculator
 * for 120 Redwood Grove (Santa Cruz County, CA: 37.096858°N, 121.992753°W, America/Los_Angeles).
 *
 * Uses the USNO / NOAA low-precision solar ephemeris (~0.01° accuracy from 1950 to 2050).
 */

export const SITE_LAT = 37.096858;
export const SITE_LON = -121.992753; // West is negative
export const SITE_TIMEZONE = 'America/Los_Angeles';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function mod360(deg) {
  return ((deg % 360) + 360) % 360;
}

/**
 * Compute true solar elevation (degrees above horizon) and true compass azimuth
 * (degrees clockwise from True North: 0°=N, 90°=E, 180°=S, 270°=W) for a JS Date.
 */
export function computeSolarPosition(date, lat = SITE_LAT, lon = SITE_LON) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0; // Days since J2000.0

  const L = mod360(280.460 + 0.9856474 * n);
  const g = mod360(357.528 + 0.9856003 * n);
  const gRad = g * DEG2RAD;

  const lambda = mod360(L + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad));
  const lamRad = lambda * DEG2RAD;
  const epsRad = (23.439 - 0.0000004 * n) * DEG2RAD;

  const sinDec = Math.sin(epsRad) * Math.sin(lamRad);
  const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));
  const raRad = Math.atan2(Math.cos(epsRad) * Math.sin(lamRad), Math.cos(lamRad));

  // Greenwich Mean Sidereal Time & Local Hour Angle
  const gmstDeg = mod360(280.46061837 + 360.98564736629 * n);
  const lstRad = (gmstDeg + lon) * DEG2RAD;
  const haRad = lstRad - raRad;

  const latRad = lat * DEG2RAD;
  const sinAlt = Math.sin(latRad) * Math.sin(decRad) + Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const cosAlt = Math.max(1e-6, Math.cos(altRad));

  const cosAz = (Math.sin(decRad) - Math.sin(altRad) * Math.sin(latRad)) / (cosAlt * Math.cos(latRad));
  const sinAz = (-Math.cos(decRad) * Math.sin(haRad)) / cosAlt;
  const azimuth = mod360(Math.atan2(sinAz, Math.max(-1, Math.min(1, cosAz))) * RAD2DEG);

  // Subtle atmospheric refraction near horizon for accurate sunrise/sunset visuals
  let elevation = altRad * RAD2DEG;
  if (elevation > -1.5 && elevation < 15) {
    const h = Math.max(-0.5, elevation);
    elevation += (1.02 / Math.tan((h + 10.3 / (h + 5.11)) * DEG2RAD)) / 60;
  }

  return { elevation, azimuth };
}

/**
 * Extract local wall-clock parts (year, month 1..12, day 1..31, hour 0..23, minute 0..59)
 * in the home's Pacific timezone (or browser local timezone if Intl fails).
 */
export function getSiteDateParts(date = new Date(), timeZone = SITE_TIMEZONE) {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'short',
    });
    const parts = {};
    for (const p of fmt.formatToParts(date)) {
      parts[p.type] = p.value;
    }
    const hour = parseInt(parts.hour, 10) % 24;
    const minute = parseInt(parts.minute, 10);
    return {
      year: parseInt(parts.year, 10),
      month: parseInt(parts.month, 10),
      day: parseInt(parts.day, 10),
      hour,
      minute,
      tzName: parts.timeZoneName || 'PT',
    };
  } catch {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      tzName: 'Local',
    };
  }
}

/**
 * Construct an exact UTC JS Date corresponding to a Pacific wall-clock date & time
 * (handles PST -08:00 and PDT -07:00 transitions automatically).
 */
export function makeSiteDate(year, month, day, hour, minute, timeZone = SITE_TIMEZONE) {
  // Initial guess in UTC, then iteratively align wall-clock offset (converges in 2 steps even across DST)
  let guess = new Date(Date.UTC(year, month - 1, day, hour + 8, minute, 0, 0));
  for (let i = 0; i < 3; i++) {
    const p = getSiteDateParts(guess, timeZone);
    const targetUtc = Date.UTC(year, month - 1, day, hour, minute);
    const gotUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    const diffMs = targetUtc - gotUtc;
    if (Math.abs(diffMs) < 1000) break;
    guess = new Date(guess.getTime() + diffMs);
  }
  return guess;
}

/**
 * Compute exact local minutes-from-midnight for Sunrise, Solar Noon, Golden Hour, and Sunset
 * on the given (year, month, day) at the house's coordinates.
 */
export function getDaySolarEvents(year, month, day) {
  let maxElev = -90;
  let noonMin = 720;
  let sunriseMin = null;
  let sunsetMin = null;
  let prevElev = null;

  // Scan every 6 minutes across the day, then linearly interpolate crossings
  for (let m = 0; m <= 1440; m += 6) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    const d = makeSiteDate(year, month, day, h, min);
    const { elevation } = computeSolarPosition(d);
    if (elevation > maxElev) {
      maxElev = elevation;
      noonMin = m;
    }
    if (prevElev !== null) {
      if (prevElev <= 0 && elevation > 0 && sunriseMin === null) {
        const frac = -prevElev / (elevation - prevElev);
        sunriseMin = Math.round(m - 6 + frac * 6);
      }
      if (prevElev >= 0 && elevation < 0 && sunsetMin === null) {
        const frac = prevElev / (prevElev - elevation);
        sunsetMin = Math.round(m - 6 + frac * 6);
      }
    }
    prevElev = elevation;
  }

  const rise = sunriseMin ?? 420;
  const set = sunsetMin ?? 1080;
  return {
    sunriseMin: rise,
    morningMin: Math.min(noonMin - 60, rise + 105),
    noonMin,
    goldenMin: Math.max(noonMin + 60, set - 42),
    sunsetMin: set,
    duskMin: Math.min(1410, set + 25),
    maxElevation: maxElev,
  };
}

export function azimuthToCardinal(az) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(mod360(az) / 22.5) % 16];
}

export function formatTime12h(hour, minute) {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export function formatShortDate(year, month, day) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[(month - 1) % 12]} ${day}`;
}
