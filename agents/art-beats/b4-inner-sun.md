# b4-inner-sun

## Direction C (overrides below)
Family **ember**. Read `agents/art-bible.md` v3 first. The v2 body below is geometry reference (positions, sizes, ids, depths, gates, exits); its palette names, motion column, creature and density notes are superseded by this section.
Treatment: **Annotation** (a DOM datum line with leaders in art space, left calm zone). Hero kept: the two ray rings counter-rotate with scroll. Light: radial from the sun (1300, 380) / (540, 520); `L` per sheet = normalise(sun - centroid).

### Palette mapping (build `P` key -> token)
| key | token | flag |
|---|---|---|
| vault-glow | em-200 | |
| vault-far | em-300 | |
| vault-far-2 | mix(em-300, em-400, .4) | |
| vault-mid | mix(em-400, em-500, .5) | |
| vault-mid-2 | em-500 | |
| vault-near | em-600 (inside the calm zone use em-700) | C |
| rock-mid | em-700 | C2 |
| rock | em-800 | C2 |
| rock-dark | em-900 | C2 |
| gate | em-950 | C2 |
| sun | em-100 | |
| vellum | em-200 | |
| rim-warm | em-200 on sun-facing edges; calm side rim mix 0.25 toward em-500 | |
| lamp | em-300 | |
| lamp-core | em-100 | |
| dust | (cut) | |
| foreshadow | em-300 opening with em-800 pine silhouettes (b5 is ember: the opening reads as the warm understory) | |
| shadow | sh-em | |
Gate tiers: em-950, em-900, mix(em-900, em-800, .5), rim toward em-600 (calm-side `gate-l` rim mix 0.25).

### Structure
- `ribs-far`: coffer holes stay a regular row inside each rib (one crafted object), but each rib gets its own coffer size (10x16, 12x20, 8x13).
- `city-far`: the 14 towers become `structures({ x0: 1000, x1: 1920, baseY: per terrace, k: 0.3-0.4, n: 14, minGap: 10, maxGap: 60 })` over 3 terrace lines; pines/trees in clusters of 1-5. Exit arch 70x100 at (1660, 800) unchanged.
- `cliff-city` (calm): silhouette `harmonic(A0 8, L0 260)`; 120 windows per pilot `faceDetail` (holes em-950, never a grid); the 9 terraces carry `structures({ k: 0.5-0.7, minGap: 20, maxGap: 90 })` in em-900 / em-800 / em-700 only; 6 stair runs of different lengths; 4 bridges of different spans. Sun-facing edge (x > 864) rim toward em-300.
- `terraces`: edges `ridgeH(A0 35, L0 160, step 6)`; 4 column stumps of 4 heights (>= 15% apart); ruin fragments via `structure(r, 'broken', ...)`.
- `sun-core`: the 24 punched holes stay (crafted disc). 3 cords stay.
- `light-pool`: stays without the heron (it marks where the sun's light lands and grounds the shafts). The 8 ripple slits get varied lengths.
- `shafts`: 5 shafts kept static; job: tie the sun to the pool. Clipped before x 880.
- `rock-near`: edge `ridgeH(A0 30, L0 120, step 6)`; carries the one hatch band (below).
- Gates: pilot dressing (bible G4); `gate-l` keeps its hanging roots, static.
- **Cut layers:** `dust` (no ambient job here; the sun turn is the motion). 15 layers remain.

### Motion (C)
| layer | v2 | C |
|---|---|---|
| `sun-rays-outer`, `sun-rays-inner` | hero rotate | **HERO** (scroll counter-rotation) + **AMB 1: slow sun turn** (the one moving form; idle rotate 200 s / 140 s, opposite senses) |
| `sun-halo`, `sun-core` glow | breathe | static |
| `mist-far` | drift(30) | static (job: separates the far city from the terraces; <= 0.2) |
| `light-pool` | breathe | static |
| `shafts` | breathe | static |
| `dust` | highOnly | cut |
| `gate-l` roots | sway | static |
Composer follow-ups: drop the motes `Particles` and the idle drift on `mist-far(-p)`.

### Creature
Heron cut. The light pool and the waterfall strands stay (their job is the light landing, not the heron); nothing else hosted it.

### Hatch (one band)
`rock-near` desktop only: its front face y 1010-1080, x 0-1920 is the foreground section, the floor the viewer stands on cut by the picture plane. Fill em-800, `hatch` em-500, angle 45, gap 9, width 1.6; one em-300 edge, 2 px, along the top of the band only. About 6.5% of the canvas (cap 8%). Below the calm zone (y > 940), so no conflict. Portrait: none (`gate-b-p` covers that strip).

### Calm zone and annotation
- Desktop calm zone x 0-864, y 160-940: `cliff-city`, `gate-l`, the left of `rock-near` above y 940. C only, >= 85% C2; no shafts, pool, glow or em-300+ rims inside it.
- **Annotation bed and leader corridor:** the datum line, levels and leaders stay inside x 40-860, y 280-360 (and the text below them to y 700); all C2 there. No leader reaches the sun: the halo and rays are far above L 0.19.
- Portrait calm zone y 1056-1920: lower terraces, cliff bases, `rock-near-p` in C2; datum and leaders inside x 80-1000, y 1100-1180.

### Keep (composer anchors)
`sun-rays-outer`, `sun-rays-inner` (and `-p` placements, rotate origin = sun centre), `mist-far`, `mist-far-p`, `rock-near` (split), `rock-near-p` (split), `dust` ids may be absent (extras ignored); gates `gate-l`, `gate-r`, `gate-t-p`, `gate-b-p`.

---

Palette `hall`. Section text: Experience (part 2). Text: desktop left, portrait bottom.
Key light: radial from the sun **(1300, 380)** desktop / (540, 520) portrait.
Hero effect (only one): the paper sun's two ray rings counter-rotate with scroll (`sun-rays-outer` rotate -20 deg, `sun-rays-inner` +30 deg over the beat); the core stays still.
Grand: the widest shot. A paper sun hangs in a vast vault; a colossal cliff city in shadow on the left (tone-on-tone, hundreds of tiny windows), a terraced ruined city under the sun on the right, the heron standing in the light pool. No blank walls: the cliff is the densest calm surface in the project.

## Desktop 1920x1080
- Calm zone: x 0-864, y 160-940 (the cliff city in shadow).
- Sun: core r 150, inner rays to r 240, outer rays to r 330.
- Exit aperture: **(1660, 800)**: an arch 70x100 on the far terraces whose opening shows `foreshadow` (understory light) with 3 tiny pine silhouettes.
- Gates: `gate-l` rest inner x 160-280 (calm side), `gate-r` rest inner x 1700-1800, standard.

| d | id | z | content | fills | fx | motion |
|---|---|---|---|---|---|---|
| 0 | `vault-glow` | 0 | bg vault-far with `stack` 4 light tiers (circles) around the sun | vault-far, vault-glow, vellum, sun | S4/80 | |
| 1 | `sun-halo` | 0.03 | 3 concentric vellum rings r 560 / 460 / 380 | vellum 0.35 / 0.45 / 0.55 | | breathe(0.85-1) |
| 2 | `ribs-far` | 0.05 | 3 huge concentric vault ribs spanning the vault behind the sun, each with a row of coffer holes (10x16 px) | vault-far-2, vault-far | S2/6, R radial, H | |
| 3 | `city-far` | 0.1 | terraced city x 1000-1920, y 600-800: 14 `tower`s 30-90 px with window holes, 3 `bridge`s, `stairs`, 40 tiny `pine`s/`tree`s; contains the exit arch (foreshadow inside) | vault-far-2, vault-mid; foreshadow | S2/5, R radial, H | |
| 4 | `mist-far` | 0.15 | `mist` band y 760 across x 900-1920; second band y 640 | vellum 0.3 | | drift(30) |
| 5 | `sun-rays-outer` | 0.2 | ring sheet r 180-330 with 16 long cut rays, each ray with a slit hole; `stack` 2 | sun, vellum | S2/8, R radial | hero: rotate, origin = sun centre |
| 6 | `sun-rays-inner` | 0.2 | ring r 150-240 with 12 short rays | vellum, sun | S2/6 | hero: rotate opposite |
| 7 | `sun-core` | 0.2 | disc r 150 `stack` 4 with a ring of 24 punched holes (8 px) on tier 2; 3 hanging cords from y -40 (rock-dark, 4 px); `glow` r 360 | vellum, mix(vellum, sun, .5), sun, lamp-core; lamp 0.55 | S4/14, G | breathe(0.9-1) on glow |
| 8 | `cliff-city` | 0.3 | colossal cliff x -60..900, full height. `stack` 3 on the silhouette. Calm tone-on-tone: 120 tiny windows 4-8 px (rock-dark), 9 terraces, 6 `stairs` runs, hanging gardens (`vine`, `fern`), 4 `bridge`s reaching out toward the centre (x 700-1000); the sun-facing edge (x > 864) gets full rim-warm | rock-mid, rock, vault-near; rock-dark | S3/14, R radial (0.25 inside calm), I, H | |
| 9 | `terraces` | 0.35 | mid terraces x 900-1920, y 760-940: `strata` slabs, 20 `tree`s and `pine`s 30-80 px, `ruinWall` fragments, 4 `column` stumps | vault-mid, vault-mid-2, vault-near | S3/10, R radial, I | |
| 10 | `light-pool` | 0.4 | vellum ellipse pool (1300, 900) 460x34 with 8 ripple slits; 2 waterfall strands from the terraces | vellum 0.45-0.6 | | breathe(0.8-1) |
| 11 | `shafts` | 0.45 | 5 `shaft`s radiating from the sun down/outward; clipped before x 880 | vellum 0.2-0.3 | | breathe(0.7-1) |
| 12 | `rock-near` | 0.7 | near ledge y 960-1080 with ferns, roots, broken balustrade; left of x 864 calm | rock, rock-dark | S3/14, R radial, I | |
| 13 | `dust` | 0.6 | `scatter` 200 motes around the sun and shafts (x 900-1900) | dust 0.3-0.8 | | highOnly |
| 14 | `gate-l` | 1 | near cliff edge with hanging roots (calm) | gate, rock-dark, rock | S3/18, R(0.25), I | sway(0.4, 50% 0%) on roots |
| 15 | `gate-r` | 1 | near broken column + hanging vines | gate, rock-dark, vault-near | S3/18, R radial, I | |

## Portrait 1080x1920
- Calm zone: y 1056-1920: lower terraces and ledge in shadow (rock tones), cliff bases.
- Sun (540, 520), placed from the desktop sun layers with `place` s 0.9 (`sun-halo`, `sun-rays-outer`, `sun-rays-inner`, `sun-core`).
- Cliff city as two towering walls: left x -60..260, right x 820..1140, up to y 1000 (lit tones allowed above y 1000 on the sun-facing edges).
- Redraw `-p`: `vault-glow-p`, `ribs-far-p`, `city-far-p` (y 820-1000), `mist-far-p`, `cliff-city-p`, `terraces-p` (y 980-1300, calm tokens below 1056), `light-pool-p` (540, 1000), `shafts-p` (end above y 1050), `rock-near-p`, `dust-p`.
- Exit aperture: **(760, 960)** (arch in `city-far-p`, foreshadow inside).
- Gates: **top/bottom**: `gate-t-p` (stalactites and hanging roots, rest bottom edge y 150-250) and `gate-b-p` (dark ledge, rest top edge y 1660-1740), standard shift.

## Creature
heron stands in the light pool, right of the sun, silhouetted against the outer rays: desktop display 528x733 (frame scaled 0.733), feet at (1560, 930); portrait 450x625, feet at (720, 1010). Rim faces the sun (sprite's left side; mirror if needed).

## Scale cues
Cliff windows 4-8 px on a 1080 px cliff; far towers 30-90 px; coffer holes 10x16 px on ribs spanning 1500 px; heron 730 px beside 30 px trees.

## Budget
<= 450 KB both compositions. Sun layers shared by both compositions.
