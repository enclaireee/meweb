# b3-scale-flip

## Direction C (overrides below)
Family **ember** (first full ember beat; the window light of b2 became the hall). Read `agents/art-bible.md` v3 first. The v2 body below is geometry reference (positions, sizes, ids, depths, gates, exits); its palette names, motion column and density notes are superseded by this section.
Treatment: **Title block** (a DOM ruled box in the right calm zone: role, place, period, one-sentence note). Hero kept: deep axial dolly down the hall. Light: radial from VP (720, 520) / (540, 640); `L` per sheet = normalise(VP - centroid); shadow offsets per bible 3.2 bands.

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
| rim-warm | em-200 (near VP), em-300 elsewhere; calm side rim mix 0.25 toward em-500 | |
| lamp | em-300 | |
| lamp-core | em-100 | |
| dust | em-200 (ember specks, see Motion) | |
| shadow | sh-em | |
Gate tiers: em-950, em-900, mix(em-900, em-800, .5), rim toward em-600.

### Structure
- `arcade-far`: the 3 tiers of 14 identical arches go. Each tier = arches 24-40 px wide with neighbours differing >= 15% in width or >= 10% in gap, 1 in 5 slots filled by a `structure()` (far k 0.25-0.35, kinds varied) or left as blank wall. Exit arch 80x120 at VP unchanged and the brightest value (em-200 behind, em-100 core strip).
- `bridge-far`: the 11 arches stay (one crafted object). Gatehouses: two different kinds (`tower` and `gate`, k 0.3). Lantern dots: 6, gaps varied 60-180 px.
- `arcade-left`: the 5 receding arches keep their size progression; window holes per pilot `faceDetail` (bible D11).
- `wall-right` (calm): replace the 5 identical balconies with 5 tiers built by `structures({ k: 0.5-0.7, minGap: 20, maxGap: 90 })` per tier, C2 fills only (em-900 / em-800 / em-700); 40 windows per `faceDetail`, holes em-950. Stair runs: 3 of different lengths and pitch.
- `floor-terraces`: terrace edges `ridgeH(A0 30, L0 160, step 6)`; 18 trees as clusters of 1-4, heights 20-50 varied >= 15%. The light river (em-200, 0.7) stays left of x 1000.
- `columns`: 3 columns already differ in size; capitals of 3 different profiles. The x 1180 column uses em-800 / em-700 only.
- `ceiling`: ribs vary in width (14-30 px); `stalactites` in 4-6 clusters with gaps, lengths 30-140 varied.
- `rock-near`, `stairs-near`: edges `ridgeH(A0 30, L0 120, step 6)`; balusters on the broken balustrade differ in height (missing ones allowed); em-800 / em-900 only.
- Gates: the ragged threshold-ring halves stay (oversize bleed), dressed per bible G4: harmonic inner lip A0 5, L0 80, root tips and broken stones varied.
- **Cut layers:** `mist-far` (no job: the axial dolly and the light tiers already separate the far arcade from the floor). 15 layers remain.

### Motion (C)
| layer | v2 | C |
|---|---|---|
| all layers | dolly | **HERO** (deep axial dolly, composer) |
| `dust` | highOnly motes | **AMB 1: rising embers** (the scale of the interior). Re-bake as 60-90 ember specks 2-5 px (em-200 / em-300, opacity 0.4-0.8), x 200-1000, varied size and gap; the composer gives the layer a slow rise. `dust-p`: specks only above y 1000. |
| `shafts` | breathe | static (job: carries the oculus light to the floor; id kept as composer anchor) |
| `mist-far` | drift(30) | cut |
| `roots-near` | sway | static |
The composer's separate motes `Particles` on `shafts` would be a second particle effect: drop them (composer follow-up); the rising embers are the one ambient.

### Creature
None (v2 had none).

### Hatch
None.

### Calm zone and title block
- Desktop calm zone x 1056-1920, y 160-940: `wall-right`, the x 1180 column, the right part of `ceiling` and the top of `stairs-near`. C only, >= 85% C2; vault-near (em-600) only as details <= 40 px on em-700; no shafts, embers, lanterns or em-300+ rims inside it.
- Title block bed (DOM ruled box): x 1180-1840, y 560-900. Under it only em-900 / em-800 / em-700 fills with tiny em-950 windows; adjacent fills differ <= 0.05 L.
- Portrait calm zone y 1056-1920 (title block bed x 80-1000, y 1300-1800): lower terraces, `stairs-near-p`, `rock-near-p` in C2; no river below y 1056.

### Keep (composer anchors)
`shafts`, `shafts-p` (particle anchor), `dust`, `dust-p`, `rock-near` (split), `roots-near-p` (split), all other ids at their depths; gates `gate-l`, `gate-r`, `gate-l-p`, `gate-r-p` with the oversize bleed.

---

Palette `hall`. Section text: Experience (part 1). Text: desktop right, portrait bottom.
Key light: radial from the hall's far end (vanishing point) **VP (720, 520)** desktop / (540, 640) portrait.
Hero effect (only one): deep axial dolly down the hall. The gates here are the two halves of the ragged threshold ring just passed; with the steepest z spread of any beat, near columns and ceiling fly past while the far arcade barely moves.
Grand: a hall far too large for the small mountain. Left wall lit arcades, right wall a colossal wall in shadow carved with a stair city, ribbed ceiling with stalactites and roots, terraced floor descending to a river of light.

## Desktop 1920x1080
- Calm zone: x 1056-1920, y 160-940 (right wall in shadow: calm tokens, tone-on-tone).
- Exit aperture: **(720, 520)** (VP, the brightest far opening, an arch 80x120 in `arcade-far`).
- Gates (threshold halves): `gate-l` rest inner edge x 160-300, `gate-r` rest inner edge x 1640-1760; together they read as a ragged ring with the open centre; bleed and shift standard, plus 30% oversize top and bottom (bleed y -320..1400) so they can scale past the camera.

| d | id | z | content | fills | fx | motion |
|---|---|---|---|---|---|---|
| 0 | `vault-glow` | 0 | bg vault-far with `stack` 4 light tiers (ellipses) around VP | vault-far, vault-glow, vellum, sun | S4/60 | |
| 1 | `arcade-far` | 0.05 | far end wall: 3 tiers of 14 tiny arches (24-40 px holes), exit arch 80x120 at VP, tiny bridges between tiers, `stairs` runs | vault-far, vault-far-2 | S2/5, R radial, H | |
| 2 | `bridge-far` | 0.1 | long thin `bridge` crossing x 200-1300 at deck y 600, 11 arches; gatehouse `tower`s 40-70 px at both ends with window holes; 6 lantern dots 3 px | vault-far-2, lamp | R, H | |
| 3 | `mist-far` | 0.15 | `mist` bands y 650 and 760, x 0-1000 | vellum 0.25 | | drift(30) |
| 4 | `arcade-left` | 0.3 | left wall x 0-700: 5 colossal arches 140-260 px receding toward VP, each arch frame `stack` 3; `vine`s hanging; small `stairs` in the arch openings; 20 window holes 6-10 px | vault-mid, vault-far-2, vault-far | S3/10, R radial, I, H | |
| 5 | `wall-right` | 0.3 | right wall x 1000-1920 in shadow: 5 tiered balconies, 40 tiny dark windows 4-8 px, 3 stair runs, `ruinWall` courses, hanging `roots`; edge facing VP gets rim (outside calm zone only) | rock-mid, rock, vault-near, rock-dark | S3/10, R(0.25), I | |
| 6 | `floor-terraces` | 0.35 | stepped terraces descending to VP (`strata`), 18 small `tree`s 20-50 px, small `stairs`, a light river ribbon (vellum) down the middle toward the viewer; calm side terraces in rock tones | vault-mid, vault-mid-2, vault-near; vellum 0.7 | S3/8, R radial | |
| 7 | `columns` | 0.45 | 3 colossal `column`s: x 140 (h 900, w 90), x 420 (h 760, w 72), x 1180 (h 820, w 80, calm side tones); capitals, `roots` wrapped around shafts | vault-near, vault-mid-2, vault-mid (left); rock, rock-mid (right) | S3/12, R radial, I | |
| 8 | `shafts` | 0.4 | 4 `shaft`s from ceiling oculi (x 380, 560, 760, 900) down to the floor, angle +/-10 deg; none right of x 1000 | vellum 0.2-0.3 | | breathe(0.7-1) |
| 9 | `ceiling` | 0.55 | ribbed ceiling band y 0-220 with ribs converging toward VP, `stalactites` fringe (30-140 px), hanging `roots` | rock-mid, vault-near, rock | S3/12, R radial, I | |
| 10 | `stairs-near` | 0.65 | broad ruined stair descending from near right (x 1100-1700, y 820-1080) toward the floor; broken balustrade | rock, rock-dark | S3/14, R(0.25), I | |
| 11 | `rock-near` | 0.7 | near ground lip y 960-1080 with ferns (`fern`), roots, broken stones | rock, rock-dark | S3/14, R radial, I | |
| 12 | `dust` | 0.6 | `scatter` 160 warm motes x 200-1000 around the shafts | dust 0.3-0.8 | | highOnly |
| 13 | `roots-near` | 0.8 | near hanging `roots` and `vine`s from the top edge y 0-260 (x 300-1500, sparse over the calm side) | gate, rock-dark | R radial, I | sway(0.6, 50% 0%) |
| 14 | `gate-l` | 1 | left half of the threshold ring: ragged rock lip with root tips and broken stones on the inner edge | gate, rock-dark, rock | S3/18, R radial, I | |
| 15 | `gate-r` | 1 | right half of the ring (calm side) | gate, rock-dark, rock | S3/18, R(0.25), I | |

## Portrait 1080x1920
- Calm zone: y 1056-1920: lower terraces, `stairs-near-p`, `rock-near-p` in calm tokens only; no vellum river below y 1056.
- VP (540, 640). Arcades on both side walls stacked in 3 tiers vertically (y 200-1000); ceiling band y 0-260.
- Redraw `-p`: `vault-glow-p`, `arcade-far-p` (tiers around VP), `bridge-far-p` (x 80-1000, deck y 760), `arcade-left-p` (x 0-380), `wall-right-p` (x 700-1080, now lit side tones above y 1000 allowed: vault-mid/vault-near), `floor-terraces-p`, `columns-p` (x 90 and x 990, h 1400), `shafts-p`, `ceiling-p`, `stairs-near-p`, `rock-near-p`, `roots-near-p`, `dust-p`.
- Shared with `place`: `mist-far` (x -200, y 200).
- Exit aperture: **(540, 640)**.
- Gates: `gate-l-p` (rest inner x 100-200) / `gate-r-p` (rest x 880-980), standard shift, oversize bleed y -500..2400.

## Scale cues
Tiny far arches 24-40 px and gatehouse towers 40-70 px framed by 900 px columns; 4-8 px windows on the right wall; 20-50 px trees on the floor terraces.

## Budget
<= 450 KB both compositions. Oversized gates at scale 0.75 quality 50.
