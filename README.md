# 120 Redwood Grove — Interactive 3D Home Walkthrough

An interactive WebGL / Three.js 3D exterior walkthrough reconstructed from an exterior home walkthrough video, playable right in the browser like a video game.

**Live Demo:** https://kevinrose42.github.io/home-walkthrough-3d/

## Features
- **First-Person Walk & Aerial Drone Modes** (`Tab` to toggle)
  - `W A S D` / Arrow keys to walk, `Shift` to sprint, `Space` to jump, drag to look (or click **FPS Look** for Pointer Lock mouse look)
  - Smooth walkable elevation across the raised front entry deck & steps, backyard deck, and continuous curving uphill mountain road
  - Interactive click-to-teleport top-down lot minimap + mobile touch D-pad
- **9 Quick Viewpoints (`1`–`9`)** with toggleable **Video Ref** side-by-side comparison frames:
  1. Front Driveway
  2. Front Door & Deck
  3. Covered Porch
  4. Backyard Deck
  5. Play Lawn
  6. Left Shed Alley
  7. Hillside Overlook
  8. Aerial Drone
  9. Trailer & Santa
- **Time-of-Day Lighting Presets**: Morning, Midday, Golden Hour, and Evening (with glowing string lights, interior window warmth, and entry lanterns)
- **Procedural Spatial Audio**: Toggleable redwood breeze, birdsong, and surface-aware footsteps (paver, wood deck, gravel, turf)
- **3D Model Export**: Built-in **Export 3D (.glb)** button to download the scene as a standard `.glb` file

## Local Development

```bash
npm install
npx rollup -c
python3 -m http.server 4173
```
