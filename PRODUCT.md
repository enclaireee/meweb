# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Visitors discovering Muhammad Fatih Zamzami's personal portfolio — recruiters, engineering leads, peers, creative technologists, and collaborators — exploring on desktop or mobile in English or Bahasa Indonesia.

## Product Purpose

A personal portfolio that proves Muhammad Fatih Zamzami's engineering rigor and creative craft immediately — showcasing his work across industrial SCADA/automation, full-stack software, time-series forecasting/ML, and organizational leadership in a fast, sharp, effortless-to-read experience.

## Positioning

Instead of a generic dark-mode developer template or a heavy WebGL gimmick, the portfolio expresses genuine tactile craft in snappy 2D: a world of layered paper sketches and physical cut-paper elements where real engineering work, live inspection, and clear navigation lead from the first viewport.

## Operating Context

Deployed statically on Vercel (`/[lang]` and `/[lang]/p/[id]`), with `/` redirecting by `Accept-Language`. Must load fast and stay sharp and effortless to read across laptops and mobile phones, with `prefers-reduced-motion` support, full keyboard accessibility, and zero analytics/tracking scripts.

## Capabilities and Constraints

- Stack: Next.js 16 (App Router, React Compiler), React 19, TypeScript 5, Tailwind CSS v4.
- Clean 2D web architecture — drop heavy 3D/WebGL (Three.js) and background audio loops.
- Bilingual English (`en`) and Bahasa Indonesia (`id`) with live in-place switching preserving URLs and state.
- Project deep links (`/[lang]/p/[id]`) open directly into the corresponding project's detailed breakdown.
- Static CV download (`public/cv.pdf`); no phone number published anywhere.
- Effortless maintenance: adding a project or editing text touches only `src/content/`.

## Brand Commitments

- **Tactile layered paper-sketch world:** Visual elements are crafted as layered paper and sketched craft — sharp, OG, and cool — without heavy 3D/WebGL overhead or forced linear scroll-hijacking.
- **Direct access to the work:** Visitors can scan and jump straight to projects, experience, leadership, skills, or contact freely.
- **Fact-grounded copy:** All portfolio claims come strictly from verified data in `src/content/`; unverified metrics, external links, and project screenshots are never fabricated.

## Evidence on Hand

- Verified bilingual profile, education, 4 experience roles, 4 leadership roles, 4 awards, skills, and 8 projects (`web`, `data`, `hardware`) in `src/content/`.
- Static CV PDF at `public/cv.pdf`.
- Known absences (not fabricated): external `links` and `media` on projects are currently empty and omitted cleanly until supplied.

## Product Principles

1. **Snappy and effortless to read:** Fast 2D rendering, crisp typography, high contrast, and free navigation at every viewport.
2. **Layered paper-sketch craft:** One committed tactile paper-and-ink language across every surface and interaction, never bolted-on chrome.
3. **Work leads first:** Real projects, systems, and roles are inspectable right away without theatrical barriers.
4. **Single content source of truth:** All bilingual portfolio facts live in `src/content/`.

## Accessibility & Inclusion

- Semantic HTML landmarks, logical heading hierarchy, and full keyboard navigation (`Tab`, `Enter`, `Escape`).
- Minimum 44px touch targets, strong ink-on-paper contrast (≥ 4.5:1 body, ≥ 3:1 large text), and full `prefers-reduced-motion` support.
