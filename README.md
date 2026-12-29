# Cut-Paper Shadowbox Theater — Portfolio of Muhammad Fatih Zamzami

A pure-2D layered cut-paper editorial portfolio built with Next.js 16 (App Router, React Compiler), React 19, TypeScript 5, and Tailwind CSS v4 — zero Three.js/WebGL overhead, 60fps GPU-composited scroll dynamics, hand-inked panoramic cut-paper horizons, and full bilingual English (`en`) & Bahasa Indonesia (`id`) support.

## Six Dynamic Scroll-Driven World Chapters
1. **Sky & Valley (`HeroPaperStage.tsx`):** Full-bleed `100svh` monumental Bitter poster typography directly on 300gsm textured cerulean sky paper above four hand-inked transparent WebP cut-paper landscape planes (golden sun & clouds, slate mountain peaks, apricot terraced valley with power pylons & Universitas Indonesia Rektorat dome, and pine proscenium wings) driven by scroll and subtle pointer parallax.
2. **Selected Work (`WorkDioramaStage.tsx`):** Asymmetric 12-column exhibition ledger on deep pine paper — full-title hairline-ruled project rows (`01`–`08`) driving a sticky gallery-scale recessed cut-paper shadowbox stage with untruncated summaries, dot-separated stacks, and an unfolding cotton-paper `ProjectDossierSheet` synced to `/[lang]/p/[id]`.
3. **About & Experience Valley (`ExperienceValleyPan.tsx`):** Full-bleed 300gsm archival cotton paper About monograph followed by an unobscured `300vh` sticky 3-plane horizontal cut-paper valley panorama on desktop (`lg+`) with open-sky role titles and a low-profile docked cotton exhibition plinth (plus a crisp hairline editorial timeline on mobile/tablet).
4. **Dusk Lantern Monograph (`LeadershipTerrace.tsx`):** Hand-inked sunset terracotta peaks, deep plum pines, and backlit paper lantern beads melting seamlessly into a hairline-ruled deep dusk plum Leadership & Recognition monograph.
5. **Archival Cotton Specimen Sheet (`SkillsRidgeStrata.tsx`):** Hand-inked sage-limestone mountain strata opening seamlessly onto a bright warm cotton paper sheet presenting Universitas Indonesia Electrical Engineering education and four gently gliding typographic discipline rows.
6. **Starlit Night Outpost (`NightOutpostContact.tsx`):** Hand-inked indigo peaks, midnight pines, and a crisp cut-paper ochre crescent moon opening directly onto a monumental starlit night close with oversized mailto link, one-click email copy, CV download, GitHub, LinkedIn, and return to sky.

## Architecture
- `src/content/`: Single verified bilingual EN/ID source of truth (`profile.ts`, `journey.ts`, `ui.ts`, `projects/*.ts`).
- `src/components/`: Pure-2D cut-paper world components (`PaperWorldPortfolio.tsx`, `PaperRibbon.tsx`, `HeroPaperStage.tsx`, `WorkDioramaStage.tsx`, `ProjectDossierSheet.tsx`, `ExperienceValleyPan.tsx`, `LeadershipTerrace.tsx`, `SkillsRidgeStrata.tsx`, `NightOutpostContact.tsx`, `Icons.tsx`).
- `src/lib/scrollMath.ts`: Pure scroll-progress, reveal-easing, and chapter/landmark math with Vitest coverage.
- `public/art/`: Pre-compressed WebP hand-inked cut-paper horizons, bespoke 800×560 project shadowbox dioramas, and luminous 300gsm cotton paper grain.

## Commands
```bash
npm run dev    # local development server
npm test       # Vitest unit tests
npm run lint   # ESLint
npm run build  # production static build
```
