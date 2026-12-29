# Design — The Summer Train

## Direction Contract

- **THESIS:** A 100% full-viewport, scroll-driven continuous 3D summer coastal train journey from bright afternoon to a lantern-lit night station, refusing both generic dark-mode tech templates and static hero-banner-plus-cards websites.
- **OWN-WORLD:** Painterly cel-shaded stylized 3D (Three.js + custom GLSL sky dome & shimmering ocean shaders) shifting smoothly across four natural light states — Sunlit Cerulean Afternoon → Honey-Apricot Golden Hour → Cobalt Blue Hour → Warm Amber Night Station — paired with editorial serif (`Newsreader`) and warm humanist sans (`Plus Jakarta Sans`) typography and zero engineering chrome.
- **STORY:** Visitors immediately experience a living, multi-angle coastal train world (watching the vintage cream-and-forest-green commuter train travel coastal cliffs, sweeping viaduct, gliding *inside* the wooden carriage looking out the sunlit window, skimming across a mirror-like sunset sea crossing, emerging from a tunnel into glowing hillside homes, and resting at a quiet seaside night station), naturally uncovering Fatih's background, experience, 8 projects, leadership, awards, skills, and contact along the route.
- **FIRST VIEWPORT:** Full-bleed sunlit cerulean coastal landscape with the stylized 2-car summer train rounding the seaside bluff below towering clouds; monumental editorial serif name **"Muhammad Fatih Zamzami"** framed cleanly in open sky/water space, minimal top bar (`Work`, `CV`, `EN / ID`, sound), and a whisper-thin bottom route rail inviting scroll or direct jump.
- **FORM:** Continuous 3D spline world (`Experience` mode) with dynamic multi-angle camera choreography (exterior aerial, cliffside chase, interior carriage window seat, low mirror-water tracking, tunnel emergence, night platform rest) and slide-over project sheets.
- **FINISH:** Every viewport tested at 1280px, 768px, and 375px in EN and ID, verified for 60fps performance, contrast across all light phases, zero console errors, keyboard accessibility, and clean lint/build/test passes.

## Palette & Light Arc

| Phase | Scroll Range | Sky Zenith → Horizon | Water / Fog | Surface & Ink |
|---|---|---|---|---|
| **Afternoon** (Departure, Coast) | `0.00 – 0.30` | `#2b74b8` → `#bce0f7` | `#2a8bb8` / `#c8e4f5` | Warm linen veil `rgba(250,247,240,0.82)` + deep sea ink `#142230` |
| **Golden Hour** (Viaduct, Carriage Interior) | `0.30 – 0.54` | `#3d6396` → `#f5b672` | `#d48a54` / `#f4c892` | Warm sunlit ivory / cabin wood shadow + deep espresso `#1e1612` or warm cream `#fdf7ec` |
| **Sunset Sea Crossing** (Projects) | `0.54 – 0.72` | `#2e3b6e` → `#f0804b` | Mirror sunset gold `#e07d4f` | Warm twilight veil `rgba(20,18,30,0.72)` + warm ivory `#faf3e8` + amber accent `#f5b963` |
| **Blue Hour & Night Station** (Leadership, Skills, Contact) | `0.72 – 1.00` | `#091124` → `#1e3154` | `#0e1b33` / `#13223d` | Deep night veil `rgba(11,17,31,0.78)` + warm lantern ivory `#f6efe4` + lantern gold `#f4be66` |

## Typography

- **Display:** `Newsreader` (variable optical-size serif, weights 400–600) — headings, name, project titles. Balanced wrapping, max `5.5rem`.
- **Body & UI:** `Plus Jakarta Sans` (weights 400–600) — body copy (65ch max measure), navigation, metadata (`tabular-nums`).
- **Craft rules:** No eyebrows/kickers above headings, no gradient text, no monospace costume, no emoji icons (authored uniform-stroke inline SVGs only), themed `::selection` and focus rings.

## Performance Architecture

- Single WebGL canvas (`antialias` on desktop, `dpr` capped at `1.75` desktop / `1.25` touch) with `PMREMGenerator` sky environment reflections and a moving `PCFSoftShadowMap` directional shadow frustum centered on the train (`2048px` desktop, `1024px` touch).
- Procedural in-memory PBR textures (`src/scene/textures.ts`: cedar wood grain, brushed train metal with seams/rivets, woven moquette seat fabric, cut stone masonry, crushed gravel ballast, coastal meadow micro-detail, soft volumetric cloud puffs, and radial lantern glow sprites — 0 KB external texture downloads).
- One continuous high-resolution fBm-sculpted heightmap terrain mesh (`145×250` smooth vertex-colored & textured) paired with `InstancedMesh` organic multi-cluster trees, catenary masts/insulators, gabled hillside houses, sleepers, trestle pilings, and billboarded volumetric clouds.
- Zero React state updates per scroll frame: scroll progress lives in a ref/store read inside the `rAF` loop, while React only updates when the active stop index (`0..6`) or selected project changes.
- Pause-on-hidden-tab (`document.hidden`) and full GPU geometry/material/texture disposal on unmount.
