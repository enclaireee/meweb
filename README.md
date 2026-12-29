# Paper Coastal Line — Portfolio of Muhammad Fatih Zamzami

An interactive 3D handcrafted paper-craft coastal train diorama built with Next.js 16, React 19, Three.js, and Tailwind CSS v4.

Every portfolio section lives **diegetically inside the 3D world** — printed directly onto wooden-framed archival cotton-paper signboards, swaying overhead *Nakazuri* carriage placards, a framed wooden carriage plaque, a sunset seaside viewing pier gallery, backlit *washi* village boards, and an illuminated night terminal dispatch board, with zero detached floating content cards.

## Architecture
- **Paper-Craft 3D Scene (`src/scene/`)**
  - `paperTextures.ts`: Procedural in-memory 300gsm cold-press cotton cardstock, mulberry *washi*, balsa wood, woven linen seats, and warm lantern glow textures.
  - `paperShaders.ts`: Watercolor-on-cotton sky backdrop with pinhole stars and pleated folded-paper ocean shader.
  - `paperPrints.ts`: High-DPI (`1600–1840px`) archival print `CanvasTexture` renderer for all 8 diegetic 3D surfaces with exact normalized UV interactive hitboxes.
  - `buildPaperTrain.ts`: 1:24 handcrafted paper-and-balsa 2-car vintage coastal train with layered celadon/cream cardstock panels, folded arch roof, brass diamond pantograph, accordion gangway bellows, swaying overhead *Nakazuri* posters, framed wooden Carriage Plaque, and windowsill origami crane.
  - `buildPaperWorld.ts`: Laser-cut stacked paper contour terrain (`onBeforeCompile` per-pixel cut-edge & stack-shadow shader), intersecting kirigami cut-paper trees, layered cut-paper cumulus clouds, arched cardstock viaduct, balsa sea-crossing trestle & viewing pier, mountain tunnel, coastal cottages, *Fumikiri* crossing, origami seagulls, coastal lighthouse, and seaside terminal station with *chochin* lanterns.
  - `journeyMath.ts`: Continuous coastal spline, shared deterministic `computeBoardAnchors`, day-to-night lighting arc, and responsive desktop/portrait camera framing.
  - `TrainWorld.tsx`: WebGL runtime with Three.js `Raycaster`, 3D-to-screen projected transparent keyboard-accessible hotspots, and font-ready texture redraws.
- **UI & Unfolding Folio (`src/components/`)**
  - `SummerTrainPortfolio.tsx`: Minimal cotton-paper corner tags, stitched route progress strip with Seat 4A interior POV toggle, transparent projected interactive hotspots, and full `sr-only` semantic outline.
  - `ProjectDrawer.tsx`: Unfolding 300gsm archival cotton-paper project folio synced to `/[lang]/p/[id]`.
- **Bilingual Content (`src/content/`)**: Complete English (`en`) and Bahasa Indonesia (`id`) data covering bio, 4 experience roles, 8 projects, leadership, awards, education, skills, and contact links.

## Commands
```bash
npm run dev    # local development server
npm test       # Vitest unit tests
npm run lint   # ESLint
npm run build  # production static build
```
