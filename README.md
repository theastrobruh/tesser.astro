<div align="center">

<img src="public/assets/logo-animated.svg" alt="tesser.astro Animated Logo" width="680" />

> **Interactive 3D Rubik's Cube Studio (`2×2`, `3×3`, `4×4`) with silky slice-dragging physics, live Lo-Fi radio, procedural nature soundscapes, custom themes, and interactive lessons.**

[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)](https://github.com/theastrobruh/tesser.astro/actions)
[![GitHub Pages](https://img.shields.io/badge/Live%20on-GitHub%20Pages-222?logo=github&logoColor=white)](https://theastrobruh.github.io/tesser.astro/)
[![Three.js](https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![React 19](https://img.shields.io/badge/React%2019-v19.0.1-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-v8.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Version](https://img.shields.io/badge/Version-v1.0.0-00E5FF)](#)
[![License](https://img.shields.io/badge/License-PolyForm%20Noncommercial%201.0.0-orange)](LICENSE)
[![Ko-fi](https://img.shields.io/badge/Support-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/theastrobruh)

<br/>

[**🧊 Open tesser.astro**](https://theastrobruh.github.io/tesser.astro/) · [**💿 Polycarbonate**](https://theastrobruh.github.io/Polycarbonate/) · [**🎨 Astro.Studio**](https://theastrobruh.github.io/Astro.Studio/) · [**🚀 the.astro.os**](https://theastrobruh.github.io/the.astro.os/) · [**🎴 CardGram**](https://theastrobruh.github.io/CardGram/) · [**🖨️ Inkra**](https://theastrobruh.github.io/Inkra/) · [**☕ Support the Project**](https://ko-fi.com/theastrobruh)

</div>

---

## ✨ An Ecosystem: theAstroBruh Universe

**tesser.astro** is part of the creative ecosystem built by **[theAstroBruh](https://github.com/theastrobruh)** (ft. Hydrogen), sharing the same web engineering philosophy: fast, tactile creative tools running directly in the browser with no heavy dependencies or external servers.

```
                          ┌───────────────────────────┐
                          │   theAstroBruh Universe   │
                          └─────────────┬─────────────┘
                                        │
        ┌───────────────────────────────┼───────────────────────────────┐
        ▼                               ▼                               ▼
  the.astro.os                    tesser.astro                   Polycarbonate
  Web Desktop OS                3D Rubik's Studio             3D Optical Studio
```

---

## 🛠️ Key Features

| | Module | Details |
|---|---|---|
| 🧊 | **Tactile 3D Cube Engine** | Switch between **`2×2`**, **`3×3`**, and **`4×4`** cubes with real-time 3D face & layer dragging, overshoot-free detents, momentum flicks, and multi-contrast optical hover reticles. |
| 🌌 | **Atmospheric Worlds & Themes** | Boots into **Starry Night** with the **Soft Night** (`Noche Suave`) palette, 360° twinkling stars, rain, fireflies, cozy dust particles, 8 curated themes, and a full per-face color & finish customizer. |
| 📻 | **Audio Lounge & Soundscapes** | **Lofi Radio · 24/7** alongside Chillhop, ChillSynth, Chillout, Mellow, an offline Web Audio Rhodes & vinyl engine, plus layerable **Rain**, **Night Forest**, **Fireplace Hearth**, and **Ocean Waves**. |
| 💾 | **Snapshots & Progression** | Save and resume multiple cube slots with live 3D thumbnail snapshots, local player profile, XP levels, daily streaks, and unlockable achievements. |
| 🎓 | **Learn the Cube & i18n** | Interactive **Learn the Cube** guided notation & beginner layer-by-layer drills, with instant **English**, **Español**, and **Deutsch** localization. |

---

## 💻 Local Development

```bash
# Install dependencies (with Bun or npm)
bun install

# Start development server (http://localhost:3000)
bun run dev

# Type-check and build for production
bun run lint
bun run build
```

---

## 🚀 GitHub Pages Deployment

This repository includes the [deploy.yml](.github/workflows/deploy.yml) workflow and relative path configuration in [vite.config.ts](vite.config.ts):

1. Push the project to GitHub on the `main` branch.
2. Under **Settings → Pages**, select **Source: GitHub Actions**.
3. Every `push` to `main` will run `bun install --frozen-lockfile`, `bun run lint`, `bun run build`, and publish `dist/` to `https://<username>.github.io/tesser.astro/`.

---

## 📄 License

[PolyForm Noncommercial 1.0.0](LICENSE) © 2026 [theAstroBruh](https://github.com/theastrobruh) ft Hydrogen
