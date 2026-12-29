# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Visitors discovering Muhammad Fatih Zamzami's personal portfolio — peers, collaborators, recruiters, and anyone curious about his work — exploring on desktop or mobile in English or Bahasa Indonesia.

## Product Purpose

A personal portfolio designed first for genuine creative coolness and memorable exploration: an unbroken, dynamic, scroll-driven 3D Summer Train world that the visitor travels through, while real electrical engineering, full-stack software, ML forecasting, and leadership work lives cleanly and legibly inside the journey.

## Positioning

A continuous, real-time 3D day-to-night coastal train journey where the world itself carries pure atmosphere and cinema (zero engineering visual clichés), contrasting against concrete, high-craft technical work inside the stops and project sheets.

## Operating Context

Deployed statically on Vercel (`/[lang]` and `/[lang]/p/[id]`), with `/` redirecting by `Accept-Language`. Must run smoothly across laptops and mobile phones with adaptive GPU budgeting and `prefers-reduced-motion` support. No analytics or tracking scripts.

## Capabilities and Constraints

- Stack: Next.js 16 (App Router, React Compiler), React 19, TypeScript 5, Tailwind CSS v4, Three.js (WebGL).
- Bilingual English (`en`) and Indonesian (`id`) with in-place language switching that updates the URL without losing scroll position.
- Project deep links (`/[lang]/p/[id]`) open the portfolio directly on the corresponding project sheet at the Sea Crossing stop.
- Static CV download (`public/cv.pdf`); no phone number published anywhere.
- Optional ambient sound toggle (off by default, starts only on explicit user click).
- Performance discipline: single shared Three.js renderer, instanced foliage/poles/buildings, zero React re-renders per scroll frame, capped device pixel ratio on touch devices, and clean WebGL disposal on unmount.

## Brand Commitments

- **World vs. Content separation:** The 3D world must contain zero engineering tropes (no blueprints, circuits, drafting lines, datum markers, or sci-fi HUDs). Engineering lives strictly in the portfolio content.
- **Dynamic camera experience:** The camera must move cinematically across multiple vantage points — sweeping coastal wide shots, cliffside chase, viaduct overview, gliding *inside* the warm sunlit wooden carriage looking out the window, skimming low over the mirror-like sunset sea crossing, emerging from a tunnel into blue-hour lantern hills, and settling at a quiet night terminal station.
- **No scroll hijacking:** Native scrolling drives the journey smoothly; visitors can also jump directly to any stop on the route rail without fighting auto-snap.

## Evidence on Hand

- Verified bilingual profile, education, 4 experience roles, 4 leadership roles, 4 awards, skills, and 8 projects in `src/content/`.
- Static CV PDF at `public/cv.pdf`.
- CC0 ambient audio loops at `public/audio/outside.mp3` and `public/audio/inside.mp3` (with `public/audio/CREDITS.md`).
- Known absences (not to be fabricated): project screenshots (`media`) and external live/repo links (`links`) are currently empty on the 8 projects and should remain cleanly omitted until supplied.

## Product Principles

1. **One unbroken world:** Every stop belongs to the same continuous coastal railway and single day-to-night light arc.
2. **Real-time craft over static cutouts:** Geometry, lighting, water, sky, and camera motion are live WebGL rather than heavy pre-baked sprite piles.
3. **Calm, readable content:** Typography adapts naturally with the time of day so every fact, role, and project sheet remains effortless to read.
4. **Effortless maintenance:** Adding a project or updating CV copy edits only `src/content/` with zero scene or coordinate hacks.

## Accessibility & Inclusion

- Semantic HTML content available to screen readers and reduced-motion visitors alongside the 3D canvas.
- Full keyboard navigation, visible focus rings, 44px minimum touch targets, and `prefers-reduced-motion` static station framing.
- WCAG AA contrast (≥ 4.5:1 body, ≥ 3:1 display) across afternoon, golden hour, twilight, and night palettes.
