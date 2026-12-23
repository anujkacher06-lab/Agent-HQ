# Agent HQ

Interactive 3D isometric AI-agent command center built with **React**, **Vite**, **TypeScript**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), **Tailwind CSS**, **Zustand**, and **Framer Motion**.

## Highlights

- **3D Isometric Office (Procedural Low-Poly)**
  - Orthographic camera with smooth orbit, pan, zoom, and click-to-fly-in room focus (`R` / `Esc` to reset).
  - Central **The Brain** hub with tiered glowing platform, counter-rotating rings, wireframe orb, gyro rings, custom GLSL vertical light beam shader, and live shared-memory counter (`1,842+ notes`).
  - **8 department rooms** arranged clockwise from the top: Research, Scripts, Social, Creative, Analytics, Shop, Dev, and Inbox — housing **31 animated agents (12 running)** across model tiers (`Opus`, `Sonnet`, `Haiku`).
  - Arching glowing Bezier paths with bidirectional data packets and walking agents.
- **Glassmorphism Dashboard & Controls**
  - Top bar with workspace switcher, `Office` / `Tasks` / `Calendar` / `Brain` tabs, `Cmd+K` agent/room search palette, live status pill, and notifications dropdown.
  - Live toast notifications, bottom-left model-tier filter tags, and bottom-right interactive isometric SVG minimap with zoom controls.
- **Room Detail Panel**
  - Left slide-in drawer with `Overview`, `Tasks`, `Calendar`, and `Settings` tabs, 3 SVG sparkline stat cards, connected MCP tool cards (`Google Drive`, `CapCut`, `Canva`, `Slack`), skill progress bars, and clickable agent list.
- **Agent Chat & Voice Mode**
  - Right slide-in chat panel with message bubbles, file attachment cards, typing indicators, and quick prompts.
  - Voice mode powered by the **Web Speech API** + **Web Audio API** waveform (with graceful fallback animation and sample phrases).
- **Dynamic Sub-Agent Bay & Task Board**
  - Ask or speak **"edit 3 clips"** to spawn 3 temporary `Clip-Bot` desks inside the room's Sub-Agent Bay with individual progress bars that automatically despawn on completion.
  - Task Board with `All`, `Running`, `Waiting`, and `Done` filters, circular SVG progress rings, and `Review` / `Approve` actions.

## Tech Stack

- React 18 · TypeScript 5.6 · Vite 6
- Three.js · `@react-three/fiber` · `@react-three/drei` · `@react-three/postprocessing`
- Zustand 5 · Framer Motion 11 · Tailwind CSS 3 · Lucide React
- Web Speech API & Web Audio API (browser built-in)

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Architecture Note

All mock data, live events, chat responses, and sub-agent progress timers are isolated under `src/services/` so real LLM APIs (e.g., Claude `Opus` / `Sonnet` / `Haiku`), vector memory, WebSockets, and MCP tool servers can replace them without changing UI or 3D scene components.
