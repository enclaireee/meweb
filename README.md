# The Floating Paper Archipelago — Portfolio of Muhammad Fatih Zamzami

A pure-art Ghibli/storybook 2.5D cut-paper world built with Next.js 16 (App Router, React Compiler), React 19, TypeScript 5, and Tailwind CSS v4 — zero Three.js/WebGL overhead, 60fps camera-damped continuous multi-axis `100svh` shadowbox stage on desktop, true portrait diorama scenes on mobile and `prefers-reduced-motion: reduce`, and full bilingual English (`en`) & Bahasa Indonesia (`id`) support.

## Six Sky-Island Scenes & Multi-Axis Camera Journey
1. **Cloud Quay (`src/world/scenes/CloudQuayScene.tsx`):** Sunlit cumulus sky-harbor, moored origami paper airship, soaring swallow flock, and an unfolding Craftsman's Field Journal (About) before a forward Z-plunge cloud dive into the Conservatory.
2. **Hanging Conservatory (`src/world/scenes/ConservatoryScene.tsx`):** Vine-draped stone portal pillars, high-clearance glasshouse vault, 4 wax-seal silk filter ribbons, and 8 suspended shadowbox diorama frames along a sweeping 2.5D curved arc synced to `/[lang]/p/[id]`.
3. **Windmill Terraces (`src/world/scenes/WindmillTerracesScene.tsx`):** Golden-afternoon floating meadow sky-islets joined by rope walkways, turning cut-paper windmills, and 4 planted timber Waystone Signposts (Experience).
4. **Twilight Lantern Bridge (`src/world/scenes/LanternBridgeScene.tsx`):** Arched dusk stone-and-timber sky-bridge strung with 4 velocity-swinging glowing pleated washi lanterns (Leadership) and a gilded Festival Honor Banner (Recognition).
5. **Clockwork Scriptorium (`src/world/scenes/ScriptoriumScene.tsx`):** Candlelit floating-tower study with turning brass clockwork gears framed inside a circular leaded-glass skylight above an embossed Vellum Education Charter and 4 hand-torn archival paper stock swatches (`Cotton`, `Vellum`, `Kraft`, `Linen`).
6. **Moonlit Observatory Spire (`src/world/scenes/ObservatorySpireScene.tsx`):** Starlit indigo midnight summit with a rising 300gsm golden crescent moon, counter-rotating brass astrolabe rings, telescope & signal lantern balcony, open wax-sealed contact letter, and brass-eyelet CV luggage tag.

## Architecture
- `art/`: 100% pure-code procedural 300gsm cut-paper art studio (zero external npm deps): `art/lib/paperEngine.mjs`, `art/generators/{archipelagoSky,archipelagoIslands,projectDioramas}.mjs`, and `art/renderAll.mjs` (2x HiDPI headless Chrome Skia + Pillow Lanczos WebP pipeline).
- `src/content/`: Single verified bilingual EN/ID source of truth (`profile.ts`, `journey.ts`, `ui.ts`, `projects/*.ts`).
- `src/engine/`: Pure 2.5D camera math (`math.ts`), monotonic magnetic breathing-zone timeline evaluator (`cameraTimeline.ts`), unit tests (`cameraTimeline.test.ts`), and 60fps zero-rerender CSS-variable choreographer (`useWorldCamera.ts`).
- `src/world/`: Root orchestrator (`ArchipelagoPortfolio.tsx`), continuous day-to-night `SkyAtmosphere.tsx`, whisper-minimal top `SkyCompassHeader.tsx`, unified unfolding `PaperFolioOverlay.tsx`, modular interactive SVG props (`objects/`), and all 6 desktop + portrait scenes (`scenes/`).

## Commands
```bash
node art/renderAll.mjs  # regenerate all 2x HiDPI cut-paper WebP assets from code
npm run dev             # local development server
npm test                # Vitest engine invariant tests
npm run lint            # ESLint
npm run build           # production static build (all 21 EN/ID + project routes)
```
