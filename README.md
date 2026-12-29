# Cut-Paper Shadowbox Theater — Portfolio of Muhammad Fatih Zamzami

A pure-2D multiplane layered cut-paper editorial portfolio built with Next.js 16 (App Router, React Compiler), React 19, TypeScript 5, and Tailwind CSS v4 — zero Three.js/WebGL overhead, 60fps GPU-composited multiplane camera depth, spring scroll-velocity physics, hand-torn deckled archival paper stocks, and complete bilingual English (`en`) & Bahasa Indonesia (`id`) support.

## Six Dynamic Scroll-Driven Multiplane Paper Chapters
1. **Sky Proscenium Descent (`HeroPaperStage.tsx`):** `185vh` sticky 7-plane cut-paper theater on desktop where sky cutouts, distant mist peaks, hand-inked mountains, velocity-banking folded origami swallows, zooming power pylons & Universitas Indonesia Rektorat dome, and curved scissor-cut pine theater wings physically part wide open above a hand-torn pine edge.
2. **Selected Work (`WorkDioramaStage.tsx`):** Scroll-tracking 12-column asymmetric exhibition ledger flanked by deep-pine parallax wings, driving a sticky gallery-scale recessed shadowbox stage with inner pointer-depth parallax, tactile Prev/Next plate controls, and an unfolding cotton-paper `ProjectDossierSheet` synced to `/[lang]/p/[id]`.
3. **About & 6-Plane Canyon Traverse (`ExperienceValleyPan.tsx`):** Hand-torn 300gsm archival cotton About spread followed by a `330vh` sticky 6-layer horizontal multiplane valley dolly (sun & clouds → mist peaks → slate peaks → counter-soaring origami swallows → power pylons & UI Rektorat dome → foreground pines) anchored above a deckled cotton exhibition plinth.
4. **Dusk Lantern Theater (`LeadershipTerrace.tsx`):** 5-plane live parallax sunset horizon (sinking coral sun disc, terracotta peaks, five pleated washi paper lanterns swinging as damped pendulums with scroll velocity, and deep plum pines) flowing into a dual-speed hairline-ruled Leadership & Recognition monograph.
5. **Accordion Cotton Specimen Folio (`SkillsRidgeStrata.tsx`):** 3-plane separated sage-limestone ridge opening into a `205vh` sticky layered deck of four hand-torn archival paper stocks (`cotton`, `vellum`, `kraft`, `cotton`) fanning upward as you scroll.
6. **Starlit Night Outpost (`NightOutpostContact.tsx`):** 5-plane night theater where hand-cut bronze stars drift and a 300gsm golden-ochre crescent moon physically rises from behind hand-inked indigo peaks and midnight pines above a monumental direct-on-sky close.

## Architecture
- `src/content/`: Single verified bilingual EN/ID source of truth (`profile.ts`, `journey.ts`, `ui.ts`, `projects/*.ts`).
- `src/components/`: Pure-2D multiplane cut-paper components (`PaperWorldPortfolio.tsx`, `PaperRibbon.tsx`, `HeroPaperStage.tsx`, `WorkDioramaStage.tsx`, `ProjectDossierSheet.tsx`, `ExperienceValleyPan.tsx`, `LeadershipTerrace.tsx`, `SkillsRidgeStrata.tsx`, `NightOutpostContact.tsx`, `Icons.tsx`).
- `src/lib/scrollMath.ts`: Pure scroll progress, sub-range windowing, signed viewport travel, and frame-rate-independent damped spring scroll velocity math with Vitest coverage.
- `public/art/`: 34 pre-compressed WebP hand-inked multiplane landscape layers, origami swallows, pleated washi lanterns, cut-paper moon, hand-torn deckled strips, bespoke project shadowbox dioramas, and luminous 300gsm cotton grain.

## Commands
```bash
npm run dev    # local development server
npm test       # Vitest unit tests
npm run lint   # ESLint
npm run build  # production static build
```
