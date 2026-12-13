# b7-second-fold

## Direction C (overrides below)
The flip back: an **ember cave** (flaps, base, ruin arch, cavern wall, gates) opens onto a **graphite outside** (sky, clouds, peaks, mist, seam light). Read `agents/art-bible.md` v3 first. The v2 body below is geometry reference (positions, sizes, ids, depths, gates, exits, flap hinges); its palette names, motion column, creature and density notes are superseded by this section.
Treatment: **Annotation** (Awards text in the right calm zone; DOM leaders to the fold crease). Hero kept: the inner mountain unfolds, now ember -> graphite instead of cool-warm -> pink. Light: radial from the seam (760, 520) / (540, 560); shadows sh-em on cave layers, sh-gr on outside layers.

### Palette mapping (build `P` key -> token)
Outside (graphite):
| key | token | flag |
|---|---|---|
| haze | gr-700 (top band) | C2 |
| dawn-sky | gr-500 | |
| dawn-sky-hi | gr-300 | |
| dawn-core | gr-100 | |
| dawn-light | gr-200 (seam crack, shafts 0.12-0.25, mist, glow 0.55) | |
| cloud | gr-200 | |
| far-peak | gr-500 | |
| far-peak-2 | mix(gr-500, gr-600, .5) | |
| inner-mountain | gr-600 (peaks-mid body) | C |
| inner-lit | gr-400 (peaks-mid lit faces) | |
| rim-dawn | gr-200 (outside layers only) | |
Cave (ember):
| key | token | flag |
|---|---|---|
| flap-back | em-800 | C2 |
| near | em-900 | C2 |
| near-dark | em-950 | C2 |
| gate | em-950 | C2 |
| warm-arch | em-500 | |
| warm-arch-near | em-700 | C2 |
| (cave rim target) | em-500; calm side mix 0.25 | |
| shadow | sh-em (cave) / sh-gr (outside) | |
**Flap tiers override** (the v2 tiers mixed flap-back with inner-mountain, now cross-family): `inner-flap-l` / `-r` tiers = em-900, em-800, mix(em-800, em-700, .5), em-700. Gate tiers: em-950, em-900, mix(em-900, em-800, .5), rim toward em-600.

### Structure
- `peaks-far`: ranges `ridgeH(A0 70-90, L0 500, step 10)`; the monastery = `structures({ n: 4, k: 0.25-0.35, minGap: 10, maxGap: 40 })` on the tallest peak with stairs and 3-5 px windows; 20 pines in clusters of 1-4.
- `clouds-far`: bump radii 0.6-1.4x, one bump in five dropped; the flock stays as 12-20 static specks 2-4 px, gr-600, varied gaps (distance cue, not a creature).
- `cloud-sea`: 4 tiers gr-200 / gr-300 / gr-500 / gr-700; crest curls of 3+ sizes, gaps varied.
- `peaks-mid`: silhouettes `ridgeH(A0 40, L0 180)`; temple terraces via `structures({ k: 0.5-0.7, minGap: 20, maxGap: 90 })`; the 2 bridges of different spans with arches 10-20 px varied; 30 pines in clusters.
- `inner-flap-l` / `-r` (hero): outline edges `harmonic(A0 6, L0 220)` except the straight seam edge; 14 niches in 3 sizes; 20 windows per pilot `faceDetail`; vines of varied length; zig-zag stair kept. The seam side carries the **crease hatch band** (below), whose em-300 edge is the flap's rim toward the light (satisfies D7).
- `inner-base`, `ruin-arch`, `cavern-wall`: ember per mapping; `cavern-wall` galleries with windows per `faceDetail`, 8 strata bands of varied height; `ruin-arch` keeps its b4 echo.
- `dust`: keep the id (composer split and heading anchor) with **<= 40** em-200 specks 2-3 px (opacity 0.3-0.6), static, inside the same box x 300-1040, y 120-900 but none inside the leader corridor.
- Portrait: the seam crack in `seam-light-p` ends at y 880 (the flaps touch below it) so the leader corridor stays dark.
- Gates: pilot dressing (bible G4) in ember; `gate-l` roots static.
- **Cut layers:** none (16 layers; every id is anchored or has a job).

### Motion (C)
| layer | v2 | C |
|---|---|---|
| `inner-flap-l`, `inner-flap-r` | hero rotateY | **HERO** (unchanged; the `seam-light` crack scroll track belongs to it) |
| whale (creature overlay) | glide | **AMB 1: whale glide** (the only creature) |
| `clouds-far`, `cloud-sea` | drift | static (composer follow-up: drop their `amb-drift`) |
| `mist` | drift(40) | static (job: separates the cloud sea from the mid peaks; <= 0.25) |
| `seam-light`, `seam-glow` | breathe | static |
| `dust` | highOnly | static, <= 40 specks |
| `gate-l` roots | sway | static |

### Creature
**Whale**, graphite, built by art-creature per bible 10 (redrawn at scene detail). Placement unchanged: desktop display 1000x397, centre (480, 280); portrait 760x302, centre (540, 330). Revealed after the flaps pass 40 deg; never over the exit, the calm zone or a leader corridor.

### Hatch (crease bands)
The seam cuts the inner mountain: each flap's seam-side strip is a section face. Desktop `inner-flap-l` x 736-760, `inner-flap-r` x 760-784, y 120-900; portrait `-p` x 512-540 and 540-568, y 160-1000. Fill em-800, `hatch` em-500 angle 45 (portrait gap 12, width 2; desktop gap 9, width 1.6), one em-300 edge 2 px (portrait 2.4) on the flap-side long edge only (x 736 / 784; portrait 512 / 568). About 1.8% of the canvas. The bands rotate with their flaps.

### Calm zone and annotation
- Desktop calm zone x 1056-1920, y 160-940: `cavern-wall`, `gate-r`. All C2 (em-950 / em-900 / em-800, windows em-950); rims mix 0.25; no light inside it.
- **Leader corridor** (flaps closed, the annotation state): desktop x 790-1060, y 780-880, leaders end on the crease edge at x 784 (y 800-860); portrait x 300-780, y 900-1056. Fills L <= 0.19: flap tiers and `inner-base` only; no dust, shafts or glow show there at rest (seam light sits behind the flaps). Once the flaps pass 40 deg the composer fades the leaders.
- Portrait calm zone y 1056-1920: `inner-base-p`, `cavern-wall-p` lower band, `ruin-arch-p` below 1056 in em-700 only.

### Keep (composer anchors)
`inner-flap-l`, `inner-flap-r` (and `-p`, rotateY hinges `0% 50%` / `100% 50%`), `seam-light`, `seam-light-p`, `seam-glow`, `dust`, `dust-p` (split + heading anchor), `clouds-far`, `cloud-sea`, gates `gate-l`, `gate-r`, `gate-l-p`, `gate-r-p`.

---

Palette `dawnfold`. Section text: Awards. Text: desktop right, portrait bottom.
Key light: dawn from the seam / horizon, radial from **(760, 520)** desktop / (540, 560) portrait. Rims use `rim-dawn`; the cavern wall (calm) gets rim mix 0.25.
Hero effect (only one): the inner mountain unfolds to dawn. `inner-flap-l` rotateY 0 -> -75 deg (hinge `0% 50%`), `inner-flap-r` rotateY 0 -> +75 deg (hinge `100% 50%`), revealing the dawn sky, a cloud sea and the whale. This is the colour flip: cool-warm interior gives way to pink dawn.
Grand: from a dark cavern we see a second, inner mountain fold open like doors onto an endless dawn: ranges of peaks above a cloud sea, a monastery-like ruin on a far peak, the paper whale gliding.

## Geometry
Opening (the inner mountain face seen from inside the cave): x 300-1220, y 120-900, seam x 760. Closed, the two flaps tile it exactly and a 3 px dawn-light crack shows along the seam. Right of x 1040 the `cavern-wall` (nearer) overlaps the opening, so the right flap's far edge is hidden at rest and while it swings.

## Desktop 1920x1080
- Calm zone: x 1056-1920, y 160-940: the `cavern-wall` (near, near-dark, flap-back; C only), carved tone-on-tone.
- Exit aperture: **(760, 520)** (seam; after the unfold, the dawn horizon glow core).
- Gates: `gate-l` rest inner x 180-300, `gate-r` rest inner x 1680-1780 (calm side), standard.

| d | id | z | content | fills | fx | motion |
|---|---|---|---|---|---|---|
| 0 | `dawn-sky` | 0 | 4 bands top to horizon y 560: haze, dawn-sky, dawn-sky-hi, `stack` 3 light tiers around (760, 560) | haze, dawn-sky, dawn-sky-hi, dawn-core | S3/80 | |
| 1 | `clouds-far` | 0.05 | 3 `cloud` banks y 180-420, x 0-1100, lit undersides; `flock` of 30 specks | cloud, dawn-sky-hi, haze | S2/6, R radial | drift(30) |
| 2 | `peaks-far` | 0.1 | 2 ranges of far peaks y 380-620 across x 0-1100 (far-peak back, far-peak-2 front), 20 tiny `pine`s, a cliff monastery ruin on the tallest peak (4 `tower`s 20-50 px, `stairs`, window holes 3-5 px) | far-peak, far-peak-2 | S2/5, R radial, H | |
| 3 | `cloud-sea` | 0.15 | cloud sea y 600-760 in 4 rolling tiers, cut-out curls on each crest | cloud, dawn-sky-hi, dawn-sky, haze | S4/10, R radial | drift(20) |
| 4 | `peaks-mid` | 0.25 | 3 mid peaks rising from the cloud sea x 60-1100 (`strata` bands, ruined temple terraces, 2 `bridge`s between peaks with 10-20 px arches, 30 `pine`s) | inner-mountain, inner-lit, far-peak-2 | S3/10, R radial, I, H | |
| 5 | `mist` | 0.3 | dawn `mist` bands y 560 and y 760 over x 0-1040 | dawn-light 0.25 | | drift(40) |
| 6 | `seam-light` | 0.32 | seam crack sheet x 740-780 y 120-900 + 5 `shaft`s fanning from (760, 520) toward the viewer, angles -30..+20 deg, ending before x 1040 | dawn-light 0.9; shafts dawn-light 0.2-0.3 | | breathe(0.8-1) |
| 7 | `seam-glow` | 0.32 | `glow` (760, 520) r 460 | dawn-light 0.55, core dawn-core | G | breathe(0.85-1) |
| 8 | `inner-flap-l` | 0.4 | **hero.** left flap x 300-760: inside face of the mountain, `stack` 4 inset 14, `strata` folds, 14 carved niches, a zig-zag `stairs` run, 8 hanging `vine`s, 20 tiny dark windows 4-6 px; rim-dawn on the seam edge | near, flap-back, mix(flap-back, inner-mountain, .35), mix(flap-back, inner-mountain, .6) | S4/14, R radial, I, H | hero: rotateY 0 -> -75 deg |
| 9 | `inner-flap-r` | 0.4 | **hero.** right flap x 760-1220, mirror detail (different seed); dawn rim on the seam edge only | near, flap-back, mix(flap-back, inner-mountain, .35), mix(flap-back, inner-mountain, .6) | S4/14, R radial, I, H | hero: rotateY 0 -> +75 deg |
| 10 | `inner-base` | 0.55 | rock lip below the opening y 880-1080, x 0-1100: broken stair descending toward the opening, ferns (`fern`), boulders | near, near-dark, flap-back | S3/12, R radial, I | |
| 11 | `ruin-arch` | 0.6 | callback arch (echo of the b4 hall) standing on the lip at x 60-300, h 520: arch frame `stack` 3, `ruinWall` courses, roots | warm-arch, warm-arch-near, near | S3/12, R radial, I | |
| 12 | `cavern-wall` | 0.65 | near cavern wall x 1040-1920, full height, jagged inner edge facing the opening; calm tone-on-tone: 8 `strata` bands, 3 carved galleries with 30 tiny dark windows, 2 `stairs` runs, hanging `roots` | near-dark, near, flap-back | S3/14, R(0.25), I | |
| 13 | `dust` | 0.6 | `scatter` 140 dawn motes x 300-1040 | dawn-light 0.3-0.8 | | highOnly |
| 14 | `gate-l` | 1 | dark cavern lip with hanging roots | gate, near-dark, near | S3/18, R radial, I | sway(0.4, 50% 0%) on roots |
| 15 | `gate-r` | 1 | cavern column fragment (calm) | gate, near-dark, near | S3/18, R(0.25), I | |

## Portrait 1080x1920
- Calm zone: y 1056-1920: `inner-base-p` and `cavern-wall-p` (now the lower band) in C tokens only.
- Opening x 120-960, y 160-1000, seam x 540. Flaps redrawn for it.
- Redraw `-p`: `dawn-sky-p` (horizon y 620), `clouds-far-p`, `peaks-far-p`, `cloud-sea-p` (y 660-820), `peaks-mid-p`, `seam-light-p`, `inner-flap-l-p`, `inner-flap-r-p`, `inner-base-p` (y 1000-1920), `ruin-arch-p` (x 40-240, base y 1200, calm tones below 1056 = warm-arch-near only), `cavern-wall-p` (left and right side strips x 0-120 / 960-1080 plus the lower band), `dust-p`.
- Shared with `place`: `mist` (s 0.6, y +80), `seam-glow` (to (540, 560)).
- Exit aperture: **(540, 560)**.
- Gates: `gate-l-p` / `gate-r-p`, standard.

## Creature
whale glides above the cloud sea, revealed by the unfold (composer fades it in after the flaps pass 40 deg). Desktop display 1000x397, centre (480, 280) (x -20..980, clear of the calm zone and the exit). Portrait 760x302, centre (540, 330). Rim faces the dawn (below/right).

## Scale cues
Monastery towers 20-50 px with 3-5 px windows on a 240 px peak; bridge arches 10-20 px between peaks; 4-6 px windows on 900 px flaps; a 1000 px whale over all of it.

## Budget
<= 450 KB both compositions. Sky and clouds at bg/far settings; flaps mid band.
