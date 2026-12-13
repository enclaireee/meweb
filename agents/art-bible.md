# Art bible v3: The Hollow Mountain, Direction C "Section A–A"

Owner: `art-director`. Read-only for everyone else; a needed change is reported, not made.
`agents/decisions.md` wins on any conflict ("Build decisions e" overrides the rest).
Per-scene briefs: `agents/art-beats/<slug>.md` (10 beats, `shell`, `p-web`, `p-data`, `p-hardware`, `frame`). Each brief opens with **"Direction C (overrides below)"**; the v2 body under it is geometry reference only (positions, sizes, ids, depths, gates, exits). Everything not stated in a brief comes from here.
Reference for the look: the finished pilot `art/b2-first-fold/build.ts` and its previews.

## 0. Why v3
Direction C reads the fantasy mountain the way an engineer reads a system: the site cuts it open on a section line and labels what is inside. The material stays layered flat cut paper. Three things change:
1. **Two colour families**, graphite outside and ember inside, so the cut at b2 is also the palette flip.
2. **Craft**: harmonic edges instead of uniform jitter, no rows of identical elements, hatching only where rock is cut.
3. **Restraint**: no effect without a job (at most 2 ambient effects per beat), one creature (the whale), fewer and better layers.
Drawing marks (cut lines, leaders, labels, the sheet border, title blocks) are DOM/SVG overlays, never baked.

## 1. Style rules
1. One sheet = one flat fill. Gradients only in `glow`, `shaft`, `mist`, and in the b2 `interior` / `interior-lit` sheets (radial fill from the window: the Light phase; pilot exception, nowhere else).
2. Depth = overlap + baked shadow + rim light + inner shadow. Every sheet sits on something that receives its shadow.
3. **Stacked-sheet depth** on every hero form: the silhouette repeated 3 to 5 times, each inset and one step toward the light (`stack`, or the pilot's `tiers` clipped variant).
4. **Cut, not drawn**: no outlines, no strokes, no text, letters, numbers, arrows, dimension marks, grid paper or logos. The only strokes allowed are hatch lines and the one section edge on a hatched section face (section 3.3). Paper grain is a CSS overlay.
5. Holes show what is behind; behind a hole is something lighter or the next beat's foreshadow.
6. World-only: nature and ruins mixed. Nothing drawn for a project, role, skill or award. No screens, circuits, gears, tools, blueprint blue.
7. **No human figure.** The whale (b7) is the only creature; its only facial feature is one eye hole.
8. Light is rare and always has a source shape (moon, window, sun, lantern, door, seam, crystal, oculus). **Window light is ember in every family.**
9. Deterministic: fixed seeds; re-baking gives identical bytes.
10. **Harmonic edges** (section 3.2): every ridge line and every outline nearer than the far band uses `harmonic` / `ridgeH`. `cut` jitter only on small parts (under 120 px: windows, ledges, structure bodies, debris).
11. **Varied repeats** (D11): no rows of identical elements. Buildings go through `structures()`. Regularity is allowed only inside one crafted object (sun disc, lantern, window tracery, one railing), never across a row of separate objects. The lattice gate dressing in `art/ambient/gatefx.ts` is retired: do not call it.
12. Minimum feature 3 design px.
13. No pure black or white: darkest gr-950 / em-950 (shadows sh-gr / sh-em), lightest gr-100 / em-100.
14. No real religious or national symbols; towers, shrines and arches stay generic.

## 2. Palettes
Two families plus their shadows. **Datum yellow `#ffd23f` is DOM-only** (the active mark: cutting plane, current sheet, focus); it never appears in art. HTML text: drafting `#eef1f3` primary, gr-300 / em-300 secondary.

**Luminance rule.** L = WCAG relative luminance (sRGB linearised: c/12.92 if c <= 0.04045, else ((c + 0.055) / 1.055)^2.4; L = 0.2126 R + 0.7152 G + 0.0722 B). Contrast = (L1 + 0.05) / (L2 + 0.05).
- **C** (calm-safe) = L <= 0.10. Drafting (L 0.876) needs L <= 0.109 for 5.8:1; C gives >= 6.2:1.
- **C2** = L <= 0.05. Also gives secondary text >= 4.5:1 (gr-300 L 0.411 needs <= 0.052; em-300 L 0.422 needs <= 0.055).
- **Leader corridor** = L <= 0.19: datum (L 0.677) and drafting marks keep >= 3:1.
- `mix(a, b, t)` of two tokens of the **same** family only. A mix is C (C2) only if both inputs are.

| token | hex | L | flag | drafting on it | 2nd text on it |
|---|---|---|---|---|---|
| gr-950 | #0a0d10 | 0.004 | C2 | 17.2 | 8.6 |
| gr-900 | #11161b | 0.008 | C2 | 16.0 | 8.0 |
| gr-800 | #1a2128 | 0.015 | C2 | 14.3 | 7.1 |
| gr-700 | #252e37 | 0.026 | C2 | 12.1 | 6.0 |
| gr-600 | #36424d | 0.052 | C | 9.1 | 4.5 |
| gr-500 | #55626e | 0.118 | | 5.5 | |
| gr-400 | #7b8794 | 0.237 | | | |
| gr-300 | #a3adb7 | 0.411 | | | |
| gr-200 | #c8d0d7 | 0.623 | | | |
| gr-100 | #e6eaee | 0.818 | | | |
| sh-gr | #050709 | | shadow only | | |
| em-950 | #1a0905 | 0.004 | C2 | 17.1 | 8.7 |
| em-900 | #2b110a | 0.009 | C2 | 15.6 | 8.0 |
| em-800 | #45190d | 0.020 | C2 | 13.2 | 6.8 |
| em-700 | #642412 | 0.040 | C2 | 10.3 | 5.2 |
| em-600 | #883318 | 0.077 | C | 7.3 | 3.7 (fails) |
| em-500 | #b0461f | 0.137 | | | |
| em-400 | #d8683a | 0.248 | | | |
| em-300 | #ee9a66 | 0.422 | | | |
| em-200 | #f7c7a4 | 0.633 | | | |
| em-100 | #fce8d8 | 0.834 | | | |
| sh-em | #0d0402 | | shadow only | | |

("2nd text" = gr-300 on graphite, em-300 on ember.) Useful C2 mixes: mix(gr-950, gr-900, .5) 0.006, mix(gr-800, gr-700, .5) 0.020, mix(gr-700, gr-600, .5) 0.038, mix(em-950, em-900, .5) 0.007, mix(em-900, em-800, .5) 0.014, mix(em-800, em-700, .5) 0.029.

### Roles
| role | graphite | ember |
|---|---|---|
| ground, gates, scrims | gr-950, gr-900 | em-950, em-900 |
| shade, calm detail | gr-800, gr-700 | em-800, em-700 |
| mid sheets | gr-700 to gr-600 | em-700 to em-500 |
| lit tiers | gr-500, gr-400 | em-400, em-300 |
| light (moon, sun, cores) | gr-300 to gr-100 | em-300 to em-100 |
| rim target | gr-400 (far gr-500, gates gr-600) | em-300 near a source, em-500 elsewhere (gates em-600) |
| mist, shaft | gr-400 (gr-200 at b7) | em-200 |
| section face | fill gr-800, hatch gr-500, edge gr-300 | fill em-800, hatch em-500, edge em-300 |
| window light | halo em-400, frame em-300, core em-200, mullion em-700 | same |
| shadow | sh-gr | sh-em |

### Family per beat
| slug | family |
|---|---|
| b0-outside, b1-approach | graphite; the window and any window light ember |
| b2-first-fold | graphite front, ember interior under the cut (built) |
| b3, b4, b5, b6 | ember |
| b7-second-fold | ember cave, graphite outside: the flip back happens in this beat |
| b8-seam | graphite; the mini window ember |
| b9-window | graphite room and view; the ember candle/lantern on the sill |
| shell | graphite; the lit windows ember |
| p-web | ember, high-key |
| p-data | graphite |
| p-hardware | ember, low-key |

- **Projects lane, why:** the shell is the mountain's outside at night, so graphite like b0/b1. The districts alternate ember / graphite / ember, so every district gate is a family flip, the same device as the main lane. p-web and p-hardware share ember and are told apart by structure and value key, never by hue: p-web is high-key and vertical (a light well, mid-to-light values everywhere); p-hardware is low-key and horizontal (dark vaults, chained spans, light only at the crystals). p-data is a still cistern in graphite.
- **One beat, one family.** Exceptions: window light (always ember); an exit opening may show the next beat's family as foreshadow (one opening, <= 2% of the canvas); b2 and b7, where the flip is the story.
- No teal, amber, blue, green, purple or paper-cream family anywhere. Each brief maps its build's existing `P` keys onto these tokens, so a re-bake is a palette swap plus the brief's structural fixes.

## 3. Light, shadow, rim, glow, edges, hatch
### 3.1 Light vector
Each brief states `L = [x, y]` (unit vector **toward** the light; y up is negative). Shadow offset `dx = -L.x * off`, `dy = -L.y * off`. Radial light: `L` per sheet = normalise(source - sheet centroid).

### 3.2 Per-band recipe
| band | depths | edge: helper, A0 / L0 (px) | shadow off / blur / opacity | rim width / mix | inner shadow blur / opacity | stack inset |
|---|---|---|---|---|---|---|
| bg | 0 | flat bands (`cut` 3 / 60 allowed) | none | none | none | 6-10 |
| far | 1-4 | `ridgeH` 70-100 / 480-560, step 10 | 4 / 6 / 0.25 | 1.5 / 0.35 | none | 4-6 |
| mid | 5-9 | `ridgeH` or `harmonic` 30-50 / 140-220 | 8 / 10 / 0.35 | 2 / 0.45 | 4 / 0.25 | 8-10 |
| hero | (named in brief) | `harmonic` 6-10 / 220-300 over the brief's control points | 12 / 14 / 0.40 | 2.5 / 0.5 | 6 / 0.30 | 10-16 |
| near | 10-13 | `ridgeH` 25-40 / 100-160, step 6 | 16 / 18 / 0.45 | 3 / 0.45 | 8 / 0.35 | 12-18 |
| gate | 14-15 | `harmonic` 4-6 / 60-90 over the step profile | 22 / 26 / 0.55 | 3 / 0.5 (calm side 0.25) | 10 / 0.40 | 14-20 |

- Big slow waves far, small fast ones near. Pilot values: mountain outline `harmonic(pts, seed, 8, 260)`; lit/shade division `harmonic(pts, seed, 6, 180, 0, 8)`; far ranges `ridgeH(..., 70-100, 520, seed, 10)`; ground `ridgeH(..., 40, 160, ..., 6)` and `(30, 110)`. `taper` 70 pins the ends; use 0 for lines that run off-canvas.
- Shadow colour = family shadow (`sh-gr` / `sh-em`). Inner shadow the same.
- **Rim** = `mix(fill, rim target, rimMix)` on the side facing `L`, rim target per section 2 roles. Never a cross-family mix: where a warm source lights a graphite sheet (b9 sill), use a flat em-700 rim strip instead.
- **Stack**: `fills[0]` outermost/darkest, each next fill one step toward the light. Band shadow on the outer tier, softened on inner tiers (pilot `tiers`: off x0.4, blur x0.5, opacity x0.8).
- **Glow**: radius 3-6x the source, opacity 0.35-0.6, core = the next lighter token. Max 3 glows with r > 200 per composition (b6, shell and districts excepted).
- **Shaft, mist**: only with a job named in the brief (light direction toward the hero, depth separation, foreshadow). Shaft 0.12-0.25, mist 0.07-0.25, <= 0.08 where they touch a calm zone, <= 0.10 inside a leader corridor.
- **Dust, motes, embers, fireflies**: only as a beat's named ambient (section 7); otherwise cut.

### 3.3 Hatch (section convention)
Hatching marks rock cut by a section plane, and nothing else. Everywhere would be a trope.
| param | desktop | portrait |
|---|---|---|
| call | `hatch(shape, { color, angle: 45, gap: 9, width: 1.6 })` (returns clipped) | `gap: 12, width: 2` |
| under it | `sheet(shape, family-800, { shadow: false })` | same |
| line colour | family-500 (gr-500 / em-500) | same |
| section edge | one stroke family-300, 2 px, round joins, as in b2 `section()` | 2.4 px |
| where | b2 `section` (built); b4 one band on `rock-near`; b7 the crease bands on `inner-flap-l` / `-r` | b2, b7 |
| cap | <= 8% of the canvas per composition (b2 excepted) | same |
The section colours follow the family of the rock that is cut. No hatch on walls, cliffs, terraces, gates, ground, or the b8 echoes.

## 4. Density rules (measurable, art-qa checks these)
- **D1 Layers:** 9 to 16 per composition; every layer has a job the brief names. Cut atmosphere and dust layers without one (most beats land at 14 to 16). A layer id a composer uses as a `split` or `onLayer` anchor, or as a `Particles` anchor, is never removed: if its content goes, the id stays with the replacement content the brief gives, at the same depth. A layer that only has a composer `extra` entry may be cut when its brief says so (the engine ignores extras for ids missing from the manifest); the brief lists it as a composer follow-up.
- **D2 Planes:** bg 1; far >= 2; mid >= 3 (one is the hero); near >= 1; gates 2. Atmosphere optional.
- **D3 No empty region:** slide a 20%-area window (desktop 864x480, portrait 480x864) in 96 px steps over the flattened preview. Every window shows >= 3 distinct fills and visible cut edges. Calm zones pass with tone-on-tone detail.
- **D4 Detail per plane:** far >= 25 small elements (<= 60 px; stars do not count); mid >= 15 (<= 200 px); near >= 8 edge details per near sheet. All counted elements obey D11.
- **D5 Scale cues:** >= 4 pieces of tiny architecture (windows 3-14 px, treads 3-8 px, arches 6-30 px, towers 20-120 px) within 300 px of a colossal form (>= 600 px).
- **D6 Stacks:** every hero form and every gate uses 3 to 5 tiers.
- **D7 Rims:** every mid, hero, near and gate sheet has a rim on its lit side.
- **D8 Atmosphere:** no minimum. Each mist / shaft / glow / dust layer has a named job; dust only as the named ambient.
- **D9 Silhouette:** each layer reads when blurred 8 px; the hero is the highest-contrast form.
- **D10 No figures:** zero human shapes.
- **D11 Varied repeats:** in any run of >= 3 similar elements (towers, arches, niches, windows, columns, pines, lanterns, leaves, stamps, balusters across objects) neighbours differ in >= 2 of: kind; size (>= 15%); gap (>= 10%). `structures(r, { x0, x1, baseY, k, n, minGap, maxGap })` guarantees it for buildings (neighbours never share a kind). Windows as the pilot `faceDetail`: 85% at 3-8 px, 15% at 9-13 px, gaps 12-46 px, >= 25% of slots skipped. Pines: clusters of 1-5 with gaps, heights in a cluster differ >= 15%. Retire every generator loop that places the same piece with the same size range and step (the "repeated towers" rows).
- **D12 Harmonic edges:** ridges and outlines per section 3.2.

`structures()` settings per band: `k` far 0.25-0.4, mid 0.5-0.8, hero detail 0.8-1.0, near 1.0-1.3; `minGap / maxGap` far 10 / 60, mid 20 / 90, near 40 / 160. Kinds (`STRUCT_KINDS`): pitched, arch, dome, bridge, broken, gate, spire, tower.

## 5. Layer template and ids
Depth 0 = farthest, 15 = nearest. Briefs give exact ids per scene; depths stay as in the v2 briefs (a cut layer leaves a gap; never renumber).

| depth | slot | band | typical content |
|---|---|---|---|
| 0 | bg | bg | full-canvas opaque sheet + light tiers (+ static stars) |
| 1-4 | far | far | light source, far ranges/arches, far mist |
| 5-9 | mid | mid / hero | hero (stacked), hero glow, mid architecture, vegetation |
| 10-13 | near | near | near ground, the beat's ambient layer |
| 14 | `gate-l` / `gate-t-p` | gate | aperture sheet |
| 15 | `gate-r` / `gate-b-p` | gate | aperture sheet |

- Ids kebab-case, stable. Portrait redraws take `-p`; shared layers are re-placed with `place`.
- Background opaque over the whole canvas in both compositions; other layers trimmed to their alpha box.
- Bleed: layers with `z >= 0.3` extend 8% past the canvas on the sides they can move toward; gates follow section 6.

## 6. Gates and exit aperture (contract with the composer)
### Gates
- **G1 Ids:** desktop `gate-l` (depth 14), `gate-r` (15). Portrait `gate-l-p` / `gate-r-p` or `gate-t-p` / `gate-b-p` as the brief says.
- **G2 Drawn at rest** (open), extending outward far enough that at the closed position the outer edge still covers the screen edge.
- **G3 Closed position:** inner edges overlap >= 80 px across the middle. Standard values (briefs may override):

| gate | rest inner edge | bleed to | closed shift |
|---|---|---|---|
| `gate-l` | x 200-340 (organic) | x -800 | dx +700 |
| `gate-r` | x 1580-1720 | x 2720 | dx -700 |
| `gate-l-p` | x 110-200 | x -560 | dx +460 |
| `gate-r-p` | x 880-970 | x 1640 | dx -460 |
| `gate-t-p` | y 160-260 | y -860 | dy +780 |
| `gate-b-p` | y 1640-1740 | y 2780 | dy -780 |

  Top/bottom of `gate-l`/`gate-r` (and left/right of `-t-p`/`-b-p`) bleed 60 px past the canvas. Art always bakes for the full shift; a composer may close less (b0 520/300, b1 and b2 430/260 keep the mountain visible in the gap).
- **G4 Look:** the b2 pilot gates are the reference. Tiers `[family-950, family-900, mix(family-900, family-800, .5)]`, inset 16; inner edge = step/phase profile + harmonic micro-edge (section 3.2) carrying >= 8 varied details (ferns, column stumps, pines, ruin fragments, roots, vines; no straight run over 120 px); inside `offset(poly, -34)`: strata bands, ruin walls, trunks, pines and scattered windows 4-11 px, all varied (D11). No lattice of identical holes. Rim on the inner edge toward gr-600 / em-600; inner shadow; gate band shadow.
- **G5 Coverage at rest:** each gate <= 18% of the canvas; together <= 30%.
- **G6** A gate on the calm side uses C2 tokens and rim mix 0.25.
- **G7 Motion:** slide in on entry, part to rest, scale past the camera on exit (composer). No idle sway.

### Exit aperture
- **E1** One point per composition inside a visible opening on a far/mid layer. The opening shows the brightest local value or the next beat's family as foreshadow (section 2).
- **E2** Opening >= 40 px across at rest, inside the safe area (desktop x 240-1680, y 90-990; portrait x 90-990, y 210-1710), never in a calm zone or leader corridor, never under a gate at rest.
- **E3** The composer uses it as `groupOrigin` for the dive; the next beat starts with its gates closed.

## 7. Motion hints (art declares, composer implements)
- **z** (0..1) dolly/parallax depth: 0 = bg, 1 = gates.
- **HERO**: exactly one scroll-driven transform per beat (section 14). It stays unless the brief says otherwise.
- **AMB**: at most **2** idle effects per beat, each with a job (section 14). Kinds: twinkle, flicker, drift, rise, turn, sway, pulse, glide. Only the layers a brief marks `AMB` move idly; DOM particles (stars, fireflies) count toward the 2.
- Every other v2 `breathe`, `drift`, `sway`, `rise` and `highOnly` dust is now **static** (baked as is, no idle motion) or **cut**, as each brief's motion table says.
- All idle motion stops under reduced motion; touch / `low` quality runs the CSS-overlay subset only (decisions c).

## 8. Text calm zone and drawing overlays
- **Zones:** desktop about 45% width on the text side (left x 0-864 or right x 1056-1920; y 160-940 unless the brief narrows or widens it). Portrait bottom 45% (y 1056-1920). Districts 40% width desktop, bottom 55% portrait.
- **Inside a zone:** C tokens only, and C2 for at least 85% of its area (C tokens above 0.05, e.g. gr-600 / em-600, only on details <= 40 px). Adjacent fills differ by <= 0.05 luminance. No light sources (glow, shaft, lantern, lit window, dust, fireflies). Stars <= 0.5 opacity. Rims mix 0.25.
- **Calm is not empty:** the zone passes D3 with tone-on-tone detail (receding arcades, strata, tiny dark windows, pines, roots), >= 3 fills.
- **Treatments** (DOM, Build decisions e): Annotation (A, text on a leader or datum line pinned in art space, no box), Notes (N, a numbered column), Quiet (Q, one line), Title block (B, a ruled box), Schedule (S, a ruled table). Map: b0 A, b1 N, b2 Q, b3 B, b4 A, b5 Q, b6 S, b7 A, b8 N, b9 B. Rules and boxes are DOM hairlines; the art under them stays C.
- **Leader corridors:** where a brief names one (A beats, the b0 cut line), fills are L <= 0.19 (gr-500 / em-500 or darker; mist <= 0.10).
- Art never illustrates the text and never contains drawing marks.

## 9. Toolkit map (`art/lib`, signatures in `art/lib/index.ts`; C helpers in `art/lib/drawing.ts`)
| helper | use for |
|---|---|
| `sheet` (+ `holes`, `shadow`, `edge`, `inner`) | every paper piece |
| `stack` | hero forms, gates, light tiers, moon/sun discs |
| `harmonic(pts, seed, A0, L0, taper = 70, step = 5)` | outlines, division lines, gate micro-edges (section 3.2) |
| `ridgeH(x0, x1, y, base, A0, L0, seed, step = 8)` | every ridge, hill and ground line (replaces `ridge`, `hills`) |
| `hatch(shape, { color, angle = 45, gap = 9, width = 1.6, opacity?, seed? })` | section faces only (section 3.3) |
| `structure(r, kind, x, y, k)`, `STRUCT_KINDS`, `structures(r, { x0, x1, baseY, k, n, minGap, maxGap })` | every building, ruin and row of buildings |
| `bounds`, `intersect`, `pointInShape`, `spanAt`, `toShape`, `scaleAbout`, `interp`, `topOf`, `clipFrags`, `clipAll` | geometry and clipping (pilot helpers) |
| `glow`, `shaft`, `mist` | light sources and atmosphere with a job |
| `scatter` | placement; dust only as a named ambient |
| `strata` | rock bands on cliffs, faces, gates |
| `pine`, `fern`, `vine`, `roots`, `tree` | vegetation; `tree` only inside (b3, b4) |
| `column`, `arch`, `ruinWall`, `bridge`, `tower`, `stairs` | single pieces; rows go through `structures()` |
| `stalactites` | ceilings, in clusters with gaps |
| `lantern` | b1 ledge, b6, districts, b9; >= 3 forms per beat where many |
| `crystal` | p-hardware, b6 ceiling accents |
| `cloud` | b0, b1, shell, b7; bump radii varied 0.6-1.4x |
| `flock` | b7 only (tiny static specks, a distance cue) |
| `cut`, `union`, `difference`, `offset` | shape building; `cut` jitter only on parts under 120 px |

## 10. Creatures
**Whale only** (b7). Owl-moth (b0), heron (b4), stag (b5) and jellyfish (b6) are cut: not baked, not placed. Their folders stay untouched (no deletes). Nothing in a scene is kept only to host them; each brief says what stays and why.

| creature | beat | family | frame w x h (bake scale) | poses | build |
|---|---|---|---|---|---|
| whale | b7 | graphite | 1560x620 (0.8 -> 1248x496 raster) | tail-up, level, tail-down | Length 1500, redrawn at scene detail: 14-20 origami facet sheets (gr-200 lit, gr-300 shade, gr-400 belly, gr-500 fin undersides), `stack` 3 on the body, outline `harmonic` A0 3, L0 90; fold lines as 3 px slit holes; a starry pattern of diamond holes on the back (sizes 3-8 px, varied); pectoral fin a separate folded facet; a ridge of 3-5 tiny `structure()`s (k 0.25-0.35, varied kinds) and pines along the back as a scale cue; rim toward gr-100 on the upper edges; inner shadow and soft shadow sh-gr (offset 10, blur 14, opacity 0.35). One eye hole 12 px. Anchor body centre. <= 90 KB. |

Sprite strip format unchanged (`public/art/creatures/<name>/sheet.webp` + `manifest.json` `{ src, frame:{w,h}, frames, anchor, bytes }`), strip <= 4096 px wide and <= 4.2 MP, quality 70.

## 11. Fork door (projects-lane entry)
Baked once, in `b5-understory`, as `fork-door` and `fork-glow`. Arched paper flap 96x160 (portrait 90x150), folded open about 30 deg: flap em-600, reverse em-700, opening em-200 with an em-100 core strip along the seam, rim toward em-300, glow em-400 r 150 opacity 0.5 core em-200. Rects unchanged; the composer places a real `<button>` over it. Its slow pulse is the decided affordance (Build decisions) and counts as one of b5's two ambient effects.

## 12. Frame
The torn paper frame is **retired**. A DOM drawing-sheet border built by the lead (hairline, zone letters on top, sheet numbers 01-10 along the bottom as gauge and navigation, a title block bottom-right that grows into the b9 contact block) replaces it. No art: `art/frame/**` is not re-baked. The border covers the outer ~22 px (phone ~18 px): keep anything essential, exits included, inside the E2 safe area.

## 13. Budget and caps
- **Bytes:** about 450 KB per beat for both compositions. `b0 + b1` under 400 KB. Whale <= 90 KB.
- **Bake settings (default per band):**

| band | scale | quality |
|---|---|---|
| bg (flat + tiers) | 0.5 (0.75 if it carries stars) | 50 |
| far | 0.75 | 55 |
| mid / hero | 1.0 | 65 |
| atmosphere (glow, shaft, mist, dust) | 0.5 | 45 |
| near | 0.75 | 60 |
| gates | 0.75 | 55 |

- **Caps:** no sprite over 4096 px on a side or 4.2 MP; decoded raster (sum of `w*h*scale^2`) per composition <= 12 MP. Reuse sprites between compositions with `place` wherever the shape fits.

## 14. Beat index
| slug | family | section text | treatment | calm side | hero (one, scroll) | ambient (<= 2, job) | exit leads to |
|---|---|---|---|---|---|---|---|
| b0-outside | graphite + ember window | name | A | left | mist parts, the window ignites | stars twinkle (the night is alive); window flicker (the one warm point) | the window (b1) |
| b1-approach | graphite + ember window | About | N | left | the moon sets behind the right shoulder | cloud drift (depth while the camera is still) | the face at window height (b2) |
| b2-first-fold | graphite + ember cut | Education | Q | left | Section A–A: cut, lift, light, drop (built) | none (the signature runs here) | the window, lit core (b3) |
| b3-scale-flip | ember | Experience, engineering | B | right | deep axial dolly down the hall | rising embers (the scale of the interior) | far bright end (b4) |
| b4-inner-sun | ember | Experience, teaching | A | left | sun ray rings counter-rotate | slow sun turn (the one moving form) | ember arch (b5) |
| b5-understory | ember | Projects + fork door | Q | right | the leaf curtains part | fireflies at the door (lead the eye); door pulse (affordance) | dark arch with lantern dots (b6) |
| b6-lantern-vault | ember | Skills | S | left | lanterns ignite in a depth wave | lantern sway | graphite arch (b7) |
| b7-second-fold | ember cave -> graphite | Awards | A | right | the inner mountain unfolds onto graphite | whale glide (the only creature) | the horizon core (b8) |
| b8-seam | graphite | Leadership | N | left | pull-back through nested folds | none | mini window (b9) |
| b9-window | graphite + ember candle | Contact | B | left | the night slides beyond the window | candle flicker (warm point, echoes b0) | (end) |
| shell | graphite + ember windows | projects intro | | right | windows light cluster by cluster | stars twinkle | web cluster (p-web) |
| p-web | ember high-key | web cards | | right card | light-well bloom | motes in the well (the light's volume) | graphite arch (p-data) |
| p-data | graphite | data/ML cards | | left card | reflection shimmer | none beyond the shimmer | ember arch (p-hardware) |
| p-hardware | ember low-key | hardware cards | | right card | crystal pulse sequence | none beyond the pulse | graphite arch (lane end) |

## 15. QA checklist
1. D1-D12 pass in both compositions (section 4).
2. Every fill is a token of the beat's family or a same-family `mix`; the only cross-family fills are window light, the foreshadow opening, and the b2 / b7 flips.
3. Calm zone: C only, >= 85% C2, tone-on-tone, no light sources; leader corridors L <= 0.19.
4. No datum yellow, no strokes other than hatch + section edge, no text or drawing marks, no human figures.
5. Hatch only where section 3.3 allows, within the cap.
6. Gates: ids, rest edges, bleed and closed shift as in the brief; closed state leaves no gap at the full shift.
7. Exit aperture inside an open opening in both compositions; anchored layer ids present.
8. Motion: at most 2 `AMB` per beat; every other idle motion removed.
9. Background opaque full canvas; portrait recomposed, not cropped.
10. Bytes and raster caps (section 13). Re-running the bake changes no bytes.
