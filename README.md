# Cut-Paper Shadowbox Theater — Portfolio of Muhammad Fatih Zamzami

A continuous pure-2D multiplane cut-paper world built with Next.js 16 (App Router, React Compiler), React 19, TypeScript 5, and Tailwind CSS v4 — zero Three.js/WebGL overhead, 60fps silky camera-damped continuous `100svh` theater on desktop, automatic vertical cut-paper adaptation on mobile and `prefers-reduced-motion: reduce`, and full bilingual English (`en`) & Bahasa Indonesia (`id`) support.

## Continuous 100svh Cut-Paper World & Causal Transitions
1. **Sunlit Overlook & Pine Portal Gate (`HeroPaperStage.tsx`):** 8-plane cut-paper valley framed by curved deep-pine forest archway halves (`portal-pine-left/right.webp`) that scale past and part wide on scroll — physically unveiling the Hollow Exhibition Chamber directly through the opening.
2. **Hollow Exhibition Chamber (`WorkDioramaStage.tsx`):** Full-world Kamishibai sliding shadowbox gallery nested inside cut-paper woodland theater curtains (`cavern-curtain-left/right.webp`), with recessed inner pointer-depth parallax, hairline category filters, direct plate rail, and unfolding `ProjectDossierSheet` synced to `/[lang]/p/[id]`.
3. **Deckled Cotton About → 6-Plane Sunlit Canyon Dolly (`ExperienceValleyPan.tsx`):** Hand-torn 300gsm archival cotton About folio rises over retreating cavern curtains, then glides downward into the docked valley plinth to expose the 6-plane horizontal multiplane dolly (`PGAS Pylons → Math 2 → Python → UI Rektorat Dome`) before morphing the sky live from sunlit cerulean into dusk plum.
4. **Dusk Lantern Pavilion (`LeadershipTerrace.tsx`):** Carved plum-and-gold veranda eaves (`dusk-pavilion-eaves.webp`) and five pleated washi lanterns swing down from above over terracotta dusk peaks & plum pines, staging 5 horizontal Kamishibai twilight playbills (4 Leadership roles + 1 Archival Recognition Folio).
5. **Papermaker's Swatch Studio & Shoji Split (`SkillsRidgeStrata.tsx`):** Uncropped sage-limestone ridge & cotton pines sweep upward over dusk into a botanical-framed archival studio (`atelier-wing-left/right.webp`) fanning 4 hand-torn stocks (`Cotton`, `Vellum`, `Kraft`, `Cotton`), then parting left & right down a hand-torn vertical center seam (`shoji-screen-left/right.webp`) to reveal the night sky behind the paper.
6. **Starlit Night Observatory (`NightOutpostContact.tsx`):** Unveiled directly behind the parting Shoji cotton screens — midnight alpine pine cliffs (`night-arch-left/right.webp`), 3-depth bronze paper stars, uncropped indigo peaks, and a rising 300gsm golden-ochre crescent moon framing the final contact letter.

## Architecture
- `src/content/`: Single verified bilingual EN/ID source of truth (`profile.ts`, `journey.ts`, `ui.ts`, `projects/*.ts`).
- `src/lib/worldTimeline.ts` & `src/lib/scrollMath.ts`: Deterministic 6-act continuous timeline evaluator, causal overlap invariants, camera-damped interpolation, and spring scroll velocity math with 17 Vitest unit tests.
- `src/components/`: Pure-2D multiplane stage & flow components with zero corner floating HUD pills (`PaperWorldPortfolio.tsx`, `PaperRibbon.tsx`, `HeroPaperStage.tsx`, `WorkDioramaStage.tsx`, `ProjectDossierSheet.tsx`, `ExperienceValleyPan.tsx`, `LeadershipTerrace.tsx`, `SkillsRidgeStrata.tsx`, `NightOutpostContact.tsx`, `Icons.tsx`).
- `public/art/`: 46 pre-compressed WebP cut-paper multiplane layers, portal archways, woodland curtains, carved dusk eaves, botanical atelier borders, interlocking hand-torn Shoji cotton doors, midnight pines, origami swallows, pleated lanterns, project dioramas, and luminous cotton grain — all carrying embedded provenance metadata.

## Commands
```bash
npm run dev    # local development server
npm test       # Vitest unit tests
npm run lint   # ESLint
npm run build  # production static build
```
