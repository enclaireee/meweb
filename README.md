# The Hollow Mountain — Portfolio

Personal portfolio of **Muhammad Fatih Zamzami** — electrical engineering undergraduate at Universitas Indonesia working across control systems, industrial automation, and full-stack development.

Live: [meweb-lovat.vercel.app](https://meweb-lovat.vercel.app)

---

## Overview

Instead of a conventional scrolling resume, the site is structured as a walk through a layered paper mountain — ten technical drawing sheets (`b0`–`b9`) covering background, education, engineering & teaching experience, projects, awards, leadership, and contact.

- **Zero-React scroll loop** — One fixed full-viewport stage driven by native scroll over a spacer element. A single `requestAnimationFrame` loop reads `scrollY` and writes `transform` / `opacity` directly to DOM nodes; scroll progress is never React state.
- **Reversible pure timeline** — Keyframes, easing curves, and beat poses are pure functions of local scroll progress `t`, supporting both desktop (`1920×1080`) and portrait (`1080×1920`) compositions.
- **Bilingual (EN / ID)** — Complete English and Indonesian copy across every scene, title block, and project sheet.
- **Ambient sound & wayfinding** — Optional ambient audio toggle, section gauge for jumping across beats, and a separate `projects` lane for deep dives.
- **Tested engine core** — Unit tests covering geometry, timeline evaluation, intro sequence, state store, and layout slots.

## Architecture

```text
src/
├── app/        # Next.js App Router entrypoints
├── content/    # Bilingual copy, profile, scenes, beats & project entries
├── engine/     # Fixed-stage rAF renderer, timeline, geometry, store & tests
└── world/      # Drawing-sheet UI, navigation, gauge, ambient layer & beats
```

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Testing:** Vitest

## Development

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run ESLint
npx vitest run   # Run engine & layout unit tests
npm run build    # Production build
```

---

[GitHub](https://github.com/enclaireee) · [LinkedIn](https://www.linkedin.com/in/fatihzamzami/) · [Email](mailto:muhfatihzamzami@gmail.com)
