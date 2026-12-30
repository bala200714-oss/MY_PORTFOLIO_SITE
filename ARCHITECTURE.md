# Architectural 3D Portfolio — Foundation & Blueprint

> **Owner:** Bala Murali  
> **Theme:** White, warm ivory, soft architectural stone & vibrant orange (`#F15A24`)  
> **Stack:** React 18 · Vite 6 · Three.js · React Three Fiber · Drei · GSAP + ScrollTrigger · Framer Motion · Lenis · Tailwind CSS

---

## 1. Existing Project Inspection & Preserved Assets

The original project in `Bala_Murali_3D_World_Portfolio/` was a standalone vanilla HTML/CSS/JS site loading Three.js via a jsDelivr CDN import map (no `package.json`, no bundler, no React/GSAP/Framer Motion/Lenis/Tailwind).

It remains **untouched** as a reference/backup. All personal assets have been copied verbatim to `public/assets/`:

| Asset | Size | Purpose |
| --- | --- | --- |
| `public/assets/bala-portrait-hq.webp` | 159 KB | Hero 2× high-quality portrait |
| `public/assets/bala-portrait-source.jpg` | 18 KB | Original source photograph backup |
| `public/assets/favicon.svg` | 335 B | Site favicon |

All personal copy (education, internship, projects, contact links) is preserved in `src/config/worldConfig.js`.

---

## 2. Installed Dependencies

- **3D Engine:** `three@^0.170.0`, `@react-three/fiber@^8.17.10`, `@react-three/drei@^9.117.3`
- **Animation & Scroll:** `gsap@^3.12.7` (+ `ScrollTrigger`), `framer-motion@^11.15.0`, `lenis@^1.1.18`
- **UI & Styling:** `react@^18.3.1`, `react-dom@^18.3.1`, `tailwindcss@^3.4.17`
- **Build:** `vite@^6.0.7`, `@vitejs/plugin-react@^4.3.4`

---

## 3. Component Architecture

```text
src/
├── config/
│   └── worldConfig.js          # Single source of truth: palette, chapters, camera waypoints, profile data
├── core/
│   ├── textures/
│   │   └── proceduralTextures.js   # Cached procedural PBR CanvasTextures + disposal registry
│   ├── materials/
│   │   └── materialLibrary.js      # Shared MeshStandard/MeshPhysical PBR material library
│   ├── lighting/
│   │   └── LightingRig.jsx         # Hemisphere + shadow-casting sun + procedural Lightformers + contact shadows
│   ├── scroll/
│   │   └── ScrollManager.jsx       # Lenis smooth scroll synced to GSAP ScrollTrigger + mutable progress ref
│   └── performance/
│       ├── useDeviceTier.js        # Desktop / tablet / mobile & reduced-motion quality budgets
│       └── SceneErrorBoundary.jsx  # WebGL crash boundary & graceful glassmorphic fallback
├── scene/
│   ├── WorldCanvas.jsx             # Persistent full-viewport R3F <Canvas> (ACESFilmic, sRGB, PCF shadows)
│   ├── ArchitecturalStage.jsx      # Verified foundation stage (active now)
│   └── [planned next phases]
│       ├── BookletExperience.jsx   # Interactive 3D hardcover booklet opening transition
│       ├── CloudGate.jsx           # Layered volumetric-style cloud parting transition
│       ├── PavilionHouse.jsx       # Realistic architectural house shell (exterior & interior)
│       ├── InteractiveDoor.jsx     # Raycastable hinged oak/brass doors with hover & open states
│       └── ExitHorizon.jsx         # Cinematic sunlit arch & footer horizon
├── components/ [planned next phases]
│   ├── Preloader.jsx               # Cinematic wordmark & asset readiness loader
│   ├── GlassOverlay.jsx            # Reusable glassmorphic chapter & room drawer UI
│   ├── NavigationHUD.jsx           # Minimal floating nav + chapter progress indicator
│   └── FooterHorizon.jsx           # Editorial ending & contact actions
├── App.jsx
├── main.jsx
└── index.css
```

---

## 4. Three.js Scene Architecture

- **Coordinate System:** Y-up architectural scale (`1 unit ≈ 1 meter`), floor plane at `y = 0`.
- **Spatial Progression (Z-axis journey):**
  - `z = +10.5 → +5.0`: Hero Arrival courtyard & floating glass portrait frame
  - `z = +5.0 → -2.0`: Sculptural 3D Booklet study on travertine plinth
  - `z = -2.0 → -12.0`: Cloud Gate volumetric transition zone
  - `z = -12.0 → -24.0`: Pavilion exterior facade & threshold
  - `z = -24.0 → -36.0`: Hall of Interactive Doors (Education · Craft · Future)
  - `z = -36.0 → -48.0`: Exit arch & cinematic warm horizon ending
- **Renderer Defaults:** `ACESFilmicToneMapping`, `SRGBColorSpace`, `shadows="percentage"`, adaptive `dpr`.

---

## 5. GSAP + ScrollTrigger & Lenis System

1. `Lenis` owns wheel & touch smoothing and writes normalized progress (`0 → 1`), velocity, and direction directly to a mutable `scrollState` ref inside `ScrollManager`.
2. `gsap.ticker` drives `lenis.raf(time * 1000)` with `lagSmoothing(0)` so DOM animations and 3D camera frames stay lock-stepped.
3. `Three.js` `useFrame` reads `scrollState.current.progress` directly — **zero React state updates per scroll frame**.
4. `CHAPTERS` in `worldConfig.js` define exact normalized ranges (`0.00–0.14` Hero, `0.14–0.30` Booklet, `0.30–0.42` Clouds, `0.42–0.56` Pavilion, `0.56–0.78` Hall of Doors, `0.78–0.90` Work, `0.90–1.00` Horizon).
5. `Framer Motion` handles discrete UI choreography (HUD mount, glassmorphic drawers, modal transitions).

---

## 6. Lighting, Material & Asset System

- **Lighting (`LightingRig.jsx`):** Ivory/stone `HemisphereLight`, directional key sun with soft shadows, cool rim fill, vibrant orange architectural wash, procedural `<Environment>` with `<Lightformer>` panels (instant load, no external HDRI network dependency), and grounded `<ContactShadows>`.
- **Procedural PBR Textures (`proceduralTextures.js`):** Deterministic seeded CanvasTextures (`travertine`, `plaster`, `oak`) with albedo, roughness, and bump maps, anisotropic filtering (`8×`), and a disposal registry.
- **Materials (`materialLibrary.js`):** Shared cached materials (`travertineFloor`, `plasterWall`, `ivoryMatte`, `naturalOak`, `walnutDark`, `brushedBrass`, `orangeAccent` clearcoat physical, `architecturalGlass` / `frostedGlass` transmission physical).

---

## 7. Responsive Desktop & Mobile Strategy

`useDeviceTier()` classifies the viewport/device into `desktop`, `tablet`, or `mobile` and tracks `prefers-reduced-motion`:

| Setting | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| DPR cap | `[1, 1.85]` | `[1, 1.5]` | `[1, 1.25]` |
| Shadow map | `2048×2048` | `1536×1536` | `1024×1024` |
| Texture size | `512px` | `512px` | `256px` |
| Glass transmission | Enabled | Enabled | Lightweight fallback |
| Particle budget | `1400` | `800` | `450` |

---

## 8. Performance Optimizations

- **Zero per-frame React re-renders:** Camera, lighting accents, and door hinges animate via refs inside `useFrame`.
- **Single shared material & texture library:** Eliminates redundant shader compilations and GPU uploads.
- **Manual Vite code splitting:** `three`, `r3f`, and `motion` split into dedicated cached vendor chunks.
- **Procedural `<Environment>`:** Avoids multi-MB HDRI downloads on first paint.
- **Proper GPU resource disposal:** `disposeMaterialLibrary()` and `disposeAllProceduralTextures()` run on unmount.
- **Error boundary & reduced-motion support:** Graceful WebGL fallback and instant respect for OS motion preferences.
