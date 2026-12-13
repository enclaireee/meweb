# Handoff: Direction C "Section A–A" rollout

Branch `claude/zen-feynman-79s3bq`. Written 2026-12-13 for the next agent. The owner approved Direction C and
asked for the whole rollout ("langsung aja semuanya"), committing and pushing at milestones. Follow `AGENTS.md`
(lanes, ownership, verify rules) as usual.

## Read first
1. `agents/decisions.md` → "Build decisions e": the approved direction and its defaults. It wins over older text.
2. `agents/redesign/concept.md` §5: palette, type T1, the five layout treatments, ambient table, DRAFT copy.
3. `agents/art-bible.md` (v3) and each `agents/art-beats/<slug>.md` → its top section "## Direction C (overrides
   below)". That section is the spec. The v2 text under it is geometry reference only.
4. `agents/open-questions.md` items 8–9: owner questions. Do not build on them.

## Done (all pushed)
| Commit | What |
|---|---|
| `a02fc75` | Concept, mockups, Build decisions e, fonts T1 (Literata + Mona Sans), tokens and `role-*` utilities in `globals.css`, the **b2 pilot** (art and composition: cut, lift, light), the b0 cutting-plane promise (`src/world/Drawing.tsx`) |
| `dcdbf91` | Chrome: `Frame.tsx` (sheet border, zones), `Gauge.tsx` (sheet numbers 01–10 as nav, 06.1–06.4 in the lane), `TitleBlock.tsx`, `Nav.tsx`, `ScrollCue.tsx`, 404 "sheet not found". `art/lib/drawing.ts` (`harmonic`, `ridgeH`, `hatch`, `structure(s)`, geometry utils). DRAFT copy in `src/content` (below). Whale redrawn in graphite (same sprite contract). |
| `5ca1fd8`, `4e428a2` | Art bible v3 and all 15 Direction C briefs |
| `6c6d520` | **b0** re-baked and recomposed (owl-moth, shafts, dust and idle mist drift removed; kickers in the label voice) |
| `635ffb8` | **b1** art re-baked (composition not yet updated) |

New content keys (all DRAFT; the owner edits copy):
- `scenes.b1.notes` and `notesLabel`;
- `note` on every role in `scenes.b3`, `b4` and `b8`;
- `scenes.b5.door`, `scenes.b9.note`;
- `ui.sheet` (field labels, `titles.b0`–`b9`, `schedule`) and `ui.notFound`.

## In progress (committed, unfinished)
The art agents for b3–b6 were stopped mid-work. What they had is committed as is, so main builds and runs:
- **b3** (`art/b3-scale-flip/`): `build.ts` was partly re-baked (palette and structures done in part, plus a
  one-line type fix at line 182). Its sprites and manifest come from that partial bake. QA is not done. Lint
  shows unused-variable warnings there.
- **b4** (`art/b4-inner-sun/`): the same state. The partial re-bake type-checks; QA is not done. The heron
  sprite overlay is still in the composition.
- **b5, b6:** untouched. Start from the brief.

Both partial scenes render without console errors under their old compositions (paper cards, stat numbers,
heron). Finish them with an `art-scene` agent: re-run `npx tsx art/<beat>/build.ts`, then do QA against the
brief. After that the composer pass is still needed.

## Next steps, in order
### 1. Wave 2: art (`art-scene`, one per beat, max 4 parallel)
Still to do: finish b3 and b4 (partial, see above); then b5, b6, b7, b8, b9, shell, p-web, p-data, p-hardware.

Brief each agent with:
- **Owns:** `art/<beat>/**` and `public/art/<beat>/**`.
- **Read:** its brief's Direction C section, the bible v3, the `art/lib/index.ts` header (DRAWING exports), the
  b2 pilot (`art/b2-first-fold/build.ts` and `preview-*-lit.png`) as the look reference, then the beat's current
  `build.ts`. Re-bake from it: swap the palette, apply harmonic edges, replace identical rows with
  `structures()`, make the listed cuts.
- **Keep:** anchor layer ids, gate ids, rest edges and closed shift, exit aperture, canvas sizes. Remove only the
  layers the brief cuts, and report them.
- **Palette and content:** only gr-*/em-* tokens. Keep calm zones dark enough for `#eef1f3` text at ≥ 5.8:1. No
  text, no figures, deterministic, within the byte budget.
- **Do not:** delete files (list orphans instead), touch `src/` or `art/lib/`, or install dependencies.
- **Verify:** `npx tsx art/<beat>/build.ts` and `npm run lint`. Look at the previews. At most 2 fix loops.
- **Report:** ids kept and removed, bytes before and after, orphans.

The art-director listed these follow-ups (in its briefs):
- shell, p-data and p-hardware must remove their `gateFx` calls (`art/ambient/gatefx.ts` is retired);
- b7 reads as an ember cave opening onto graphite outside;
- b9's calm zone is widened to x 0–990.

### 2. Wave 3: composition (`beat-composer`, one per beat, after that beat's art)
Rules for every beat:
- Use the `role-*` utilities from `globals.css`. The label role is the only tracked caps.
- Datum yellow (`text-datum`) only marks the active thing.
- No stat cards. Creatures: whale only.
- At most 2 idle effects per beat, as in the concept §5 table.
- At most 3 annotation marks per beat.
- Drop overlay and extra entries for layers the art cut.
- Text stays in each brief's calm zone.

Keep text clear of the chrome:
- top: `var(--sb-t)` plus the nav, about 80 px;
- bottom: the sheet-number buttons reach 44 px up from the screen bottom;
- desktop bottom-right: the title block, about 260x110 px.

Drawing marks: reuse `CutLine` and `Leader` from `src/world/Drawing.tsx`, and pin them to layers with `onLayer`
(`src/world/transitions.ts`), as b0 and b2 do.

| Beat | Treatment | To do |
|---|---|---|
| b0 | Annotation | Done. Still to check in a browser after the re-bake (the portrait `mist-far` place moved to y 180). |
| b1 | Notes (numbered column, `scenes.b1.notes`) | Add the new `moon-glow` layer; moon-set is the hero; drop stars and creases entries; cloud drift ambient. The exit point is not inside an opening, so dive to the window instead. |
| b2 | Quiet | Done (pilot). Re-check the b1 → b2 → b3 hand-offs after the re-bakes. |
| b3 | Title block per role (`ui.sheet` fields plus `scenes.b3[].note`) | Remove stat cards; drop motes; rising embers ambient. |
| b4 | Annotation (notes hung from a level line) | Remove the heron; drop motes and the mist idle drift; slow sun turn. |
| b5 | Quiet (`scenes.b5.door`, one line by the door) | Remove the stag and the "Take the door" hint; fireflies plus a door pulse. |
| b6 | Schedule (`ui.sheet.schedule`, `scenes.b6`, `b6Languages`) | Remove the jellyfish; lantern sway. |
| b7 | Annotation (leaders to the fold crease, `scenes.b7`) | Whale only (new sprite, same manifest); drop cloud drift. |
| b8 | Notes (one per rest, `scenes.b8[].note`) | No ambient. |
| b9 | Title block (contact: `ui.sheet` and `ui.contact` labels, `profile`, `scenes.b9.note`) | Drop the "Dear visitor" greeting and signoff; `window-glow` flicker; drop the `shafts-p` breathe. Put the block bottom-right: the small `TitleBlock` hides on sheet 10 so this one "grows" from that corner. |
| lane | Keep the project-card design | DOM stars on shell. |

### 3. Cleanup (ask the owner before deleting anything)
Orphaned files:
- b2: 17 old sprites (`flap-*`, `interior-far/arches/near`, `seam-*`) and `preview-*-noflaps.png`;
- b0: `shafts`, `dust` (and their `-p` twins);
- b1: `creases`, `creases-p`;
- `public/art/frame/**` (no longer used by `src/`);
- `public/art/creatures/{owl-moth,heron,stag,jellyfish}` once their imports are gone.

Unused content keys (`scenes.b2.courses`, `b5.hint`, `b9.greeting`/`signoff`, …): check `Plain.tsx` and
`beats.ts` first, then remove them in `src/content` (content-writer).

### 4. Wave 4: gates and verify
- Run `art-qa`, `a11y-i18n-checker` and `perf-profiler`, with at most 2 fix loops.
- Run `npm run lint` and `npm run build` yourself.
- Check in a browser at 375, 768 and 1280, in EN and ID, and with reduced motion: no overflow, no console errors,
  text contrast ≥ 5.8:1 over the art.
- Do not regress the LCP (name lit first), CLS 0, no-JS `<Plain>`, deep links, 44 px targets or the 404.

## Browser check scripts (`agents/handoff/scripts/`)
Start a production server first:
```bash
npm run build && npx next start -p 3000
```
Kill any older `next-server` first: a stale one keeps port 3000 and serves 500s.

Then run (Playwright is preinstalled globally):
```bash
NODE_PATH=$(npm root -g) node agents/handoff/scripts/rests.mjs /tmp/shots 1280x800,768x1024,375x812 en,id
```
It shoots each beat near its first rest, the projects lane and the 404, and prints overflow and console errors.

`pilot.mjs` shoots the b2 phases between rests. It holds a synthetic touch, because otherwise the engine settles
onto the nearest rest. Pass `1` as the 5th argument for reduced motion.

## Open questions for the owner
1. The DRAFT copy (all lines marked in `src/content`), including the ID place names "Kampuh" (Seam) and "Lapisan
   Bawah" (Understory). Is "Drawn by" in the contact block wanted, or is it costume?
2. May the orphaned sprites and the four cut creatures be deleted?
3. b7: is "ember cave opening to graphite outside" the right reading of "flips back to graphite"?
4. b1: the gate rest edges in code (207–310 / 1517–1620) differ from the brief (180–280 / 1660–1760). The code
   values were kept.
5. Minor art notes:
   - the whale's pleats are faint at 300 px wide;
   - the b0 aqueduct is barely visible between the mountain and `gate-r`;
   - the b1 stairs read heavy.
6. Owner questions 2–4 and 6–13 from the concept (`agents/open-questions.md` item 9) still stand on their defaults.
