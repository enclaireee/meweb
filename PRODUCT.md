# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Visitors discovering Muhammad Fatih Zamzami's personal portfolio — peers, creative technologists, collaborators, and recruiters — exploring on desktop or mobile in English or Bahasa Indonesia.

## Product Purpose

A personal portfolio built for genuine creative craft and wonder: a handcrafted, tactile 3D paper-diorama coastal train world (*Tatebanko* / *Lumino City* paper-craft miniature cinema) where **every piece of portfolio content lives diegetically inside the physical world** — zero detached floating cards hovering over a 3D background.

## Positioning

Unlike conventional 3D portfolios that slap floating glass cards on top of a background canvas, every chapter of Muhammad Fatih Zamzami's story is physically constructed out of archival cotton cardstock, balsa wood, backlit washi paper, and brass pins directly inside the moving coastal train diorama — from monumental cut-paper letters on the coastal bluff to hanging *Nakazuri* placards inside the train carriage, seaside paper folios along the sunset crossing, glowing shoji village boards, a backlit station timetable, and an illuminated night terminal ticket window.

## Operating Context

Deployed statically on Vercel (`/[lang]` and `/[lang]/p/[id]`), with `/` redirecting by `Accept-Language`. Must run smoothly across laptops and mobile phones with adaptive GPU budgeting, `prefers-reduced-motion` support, full keyboard accessibility, and zero analytics/tracking scripts.

## Capabilities and Constraints

- Stack: Next.js 16 (App Router, React Compiler), React 19, TypeScript 5, Tailwind CSS v4, Three.js (WebGL).
- Bilingual English (`en`) and Indonesian (`id`) with live in-place switching that updates both URLs and all in-world printed paper textures without losing scroll position.
- Project deep links (`/[lang]/p/[id]`) open the portfolio directly at the Sea Crossing with the corresponding cotton-paper project folio unfolded.
- Static CV download (`public/cv.pdf`); no phone number published anywhere.
- Optional ambient sound toggle (off by default, starts only on explicit user click, switches smoothly between exterior breeze and warm carriage ambience).
- Zero detached dark-glass UI cards over the world; minimal non-intrusive route thread and quiet top controls only.

## Brand Commitments

- **World vs. Content separation:** Zero engineering visual tropes in the 3D world (no blueprints, circuits, drafting borders, datum lines, or sci-fi HUDs). Engineering lives strictly in the factual portfolio content printed on the world's paper craft.
- **Diegetic integration:** Every portfolio section is physically mounted in the 3D paper diorama (bluff letters, cliffside timber board, interior carriage *Nakazuri* hanging placards & wall plaque, seaside project folio rack, backlit village shoji boards, station timetable board, illuminated night terminal dispatch window).
- **Dynamic camera choreography:** Multi-angle scroll-driven cinema — establishing diorama overlook, coastal chase, gliding *inside* the warm wooden-and-paper carriage over the arched viaduct, low mirror-sea sunset tracking, dark tunnel emergence into the glowing paper lantern village, twilight ridge overlook, and resting at the seaside lantern station, plus a free Inside/Outside carriage toggle.

## Evidence on Hand

- Verified bilingual profile, education, 4 experience roles, 4 leadership roles, 4 awards, skills, and 8 projects in `src/content/`.
- Static CV PDF at `public/cv.pdf`.
- CC0 ambient audio loops at `public/audio/outside.mp3` and `public/audio/inside.mp3` (with `public/audio/CREDITS.md`).
- Known absences (not fabricated): external `links` and `media` on projects are currently empty and omitted cleanly until supplied.

## Product Principles

1. **Everything belongs to the paper diorama:** One unified tactile craft language — 300gsm textured cotton cardstock, balsa wood, translucent backlit washi paper, folded creases, and soft miniature studio shadows.
2. **Diegetic over overlay:** Information lives *on* objects in the world, not in floating SaaS cards pasted over the canvas.
3. **Legibility without compromise:** High-DPI printed textures (`2048px`), camera framing tuned for both desktop and portrait mobile, and native keyboard/screen-reader accessibility.
4. **Effortless maintenance:** Adding a project or editing text touches only `src/content/`.

## Accessibility & Inclusion

- Complete semantic HTML landmarks and screen-reader content alongside the interactive 3D world.
- Exact 3D-projected keyboard-focusable controls (`Tab`, `Enter`, `Escape`) for every interactive in-world object (hanging carriage placards, project folios, station email/copy/CV/links).
- Minimum 44px touch targets, high ink-on-paper contrast (≥ 7:1 on archival paper surfaces), and `prefers-reduced-motion` support.
