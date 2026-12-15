# tesser.astro — Cozy 3D Rubik Studio

An atmospheric, tactile **3D Rubik's Cube Studio** crafted with React, TypeScript, Three.js, and Web Audio — combining silky slice-dragging physics, live Lo-Fi radio, procedural ambient nature soundscapes, customizable themes, saved cube snapshots, and beginner-friendly interactive lessons.

Built by **theAstroBruh ft Hydrogen**.

---

## Features

- **Tactile 3D Cube Engine (`2×2`, `3×3`, `4×4`)**:
  - Real-time 3D face & layer dragging with elastic overshoot-free detents and momentum flicks.
  - Multi-contrast optical hover reticle with keycap micro-lift feedback across every sticker color.
  - Responsive viewport framing across mobile, tablet, and desktop.
- **Atmospheric Worlds & Customization**:
  - Boots into **Starry Night** with the **Soft Night** (`Noche Suave`) palette and curated 360° twinkling stars, rain, fireflies, and cozy dust particles.
  - 8 curated cube themes plus a full per-face color & finish customizer and custom background importer.
- **Audio Lounge (Live Streams + Procedural Fallbacks)**:
  - **Lofi Radio · 24/7** as default station alongside Chillhop, ChillSynth, Chillout, Mellow, and an offline Web Audio Rhodes & vinyl engine.
  - Layerable nature soundscapes: Rain, Night Forest, Fireplace Hearth, and Ocean Waves.
- **Progression & Accessibility**:
  - Save & resume multiple cube slots with live 3D thumbnail snapshots.
  - Lightweight local player profile, XP levels, daily streaks, and unlockable achievements.
  - Interactive **Learn the Cube** guided notation & beginner layer-by-layer drills.
  - Instant **English**, **Español**, and **Deutsch** localization.

---

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Three.js** (`OrbitControls`, `RoomEnvironment`, custom GLSL shaders)
- **Tailwind CSS v4** & **Motion**
- **Web Audio API** procedural synthesis & dual-deck radio stream fallback

---

## Getting Started

```bash
# Install dependencies
npm install

# Run local development server (port 3000)
npm run dev

# Type-check & create production build
npm run lint
npm run build
```

---

## Deploying to GitHub Pages

This repository includes `.github/workflows/deploy.yml` configured with a relative Vite asset base (`./`).

1. Push the repository to GitHub on branch `main`.
2. In your repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow automatically builds `dist/` and publishes **tesser.astro** live.

---

## License

[MIT](./LICENSE) © 2026 theAstroBruh
