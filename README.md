# Summer Train — Portfolio

Personal portfolio of **Muhammad Fatih Zamzami** — electrical engineering undergraduate at Universitas Indonesia working across control systems, SCADA & industrial automation, full-stack web software, and time-series forecasting.

Live: [meweb-lovat.vercel.app](https://meweb-lovat.vercel.app)

---

## Overview

A 100% full-viewport, scroll-driven continuous 3D coastal summer train journey built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Three.js**.

- **One unbroken 3D world:** Scroll moves smoothly along a single coastal railway from sunlit cerulean afternoon → golden-hour viaduct → mirror-water sunset sea crossing → dark cedar tunnel → blue-hour hillside village → lantern-lit night terminal station.
- **Dynamic multi-angle camera:** Sweeping coastal aerials, low cliffside chase, gliding *inside* the warm wooden train carriage looking out the panoramic window, low mirror-water sunset tracking, and an interactive **Inside Carriage / Exterior View** toggle usable at any point on the line.
- **Performant WebGL core:** Custom GLSL sky dome and shimmering ocean shaders, heavily instanced foliage/poles/houses/clouds (`InstancedMesh`), capped mobile DPR, zero React re-renders per scroll frame, and clean GPU disposal.
- **Bilingual (EN / ID) & Deep Links:** Statically generated `/[lang]` and `/[lang]/p/[id]` routes with in-place language toggle, slide-over project sheets, CV PDF download, and optional ambient sound.

## Structure

```text
src/
├── app/        # Next.js App Router entrypoints, fonts, global styles & 404
├── content/    # Single bilingual source of truth (profile, journey stops, 8 projects)
├── scene/      # Three.js 3D spline math, GLSL shaders, train, instanced world & tests
└── components/ # World-native UI, route rail, icons & slide-over project sheet
```

## Development

```bash
npm install
npm run dev     # Start local dev server
npm run test    # Run Vitest unit tests
npm run lint    # Run ESLint
npm run build   # Production build
```

---

[GitHub](https://github.com/enclaireee) · [LinkedIn](https://www.linkedin.com/in/fatihzamzami/) · [Email](mailto:muhfatihzamzami@gmail.com)
