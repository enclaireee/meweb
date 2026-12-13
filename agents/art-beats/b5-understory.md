# b5-understory

## Direction C (overrides below)
Family **ember** (a forest of warm paper; no green anywhere). Read `agents/art-bible.md` v3 first. The v2 body below is geometry reference (positions, sizes, ids, depths, gates, exits, the fork door rect); its palette names, motion column, creature and density notes are superseded by this section.
Treatment: **Quiet** (the Projects text in the right calm zone, plus one DOM line by the fork door). Hero kept: the leaf curtains part. Light: radial from the canopy gap (700, 0) desktop / (540, 0) portrait; `L` per sheet = normalise(gap - centroid).

### Palette mapping (build `P` key -> token)
| key | token | flag |
|---|---|---|
| canopy-light | em-200 | |
| leaf-far | em-300 | |
| leaf-far-2 | mix(em-300, em-400, .5) | |
| leaf-mid | em-400 | |
| leaf-mid-2 | mix(em-400, em-500, .5) | |
| moss | em-500 | |
| leaf-near | em-600 (inside the calm zone use em-700) | C |
| trunk | em-700 | C2 |
| trunk-dark | em-800 | C2 |
| stone-lit | em-400 | |
| stone | mix(em-500, em-600, .5) | |
| stone-dark | mix(em-800, em-700, .5) | C2 |
| gate | em-950 | C2 |
| dapple | em-100 | |
| rim-green | em-200 (rename not required; it is the canopy rim) | |
| firefly | em-200 | |
| door-light | em-200 (core strip em-100, bible 11) | |
| lamp | em-400 | |
| void-hint | em-950 | C2 |
| lantern-hint | em-300 (b6 foreshadow) | |
| shadow | sh-em | |
Fork door exactly per bible 11 (flap em-600, reverse em-700, opening em-200, core em-100, glow em-400 r 150 opacity 0.5 core em-200). Gate tiers: em-950, em-900, mix(em-900, em-800, .5), rim toward em-600.

### Structure
- `trunks-far`: 18 trunks with widths 14-30 and gaps 30-140, neighbours differing >= 15% in width or >= 10% in gap; tops lost in the canopy at different heights. Walkways and rope bridges at 3 different heights.
- `canopy-far`: canopy edge `ridgeH(A0 40, L0 180, step 8)` underside; the 40 leaf holes in 6-8 clusters, sizes 8-30 varied.
- `ruins-far`: the tower is one `structure(r, 'tower', 260, ..., 0.9)` with vines; aqueduct arches 4 different widths, one broken span.
- `trunks-mid`: bark slits in 3 lengths; root flares differ per trunk.
- `stone-arch`: unchanged geometry (exit (820, 650), the niche for the door). The `void-hint` opening keeps 5 `lantern-hint` dots, sizes 3-7 px and gaps varied. **Stag replacement:** in this layer, a broken column stump (w 60, h 170, base y 905, centre x 980; em-700 / em-800 tiers, em-500 rim toward the gap) and 3 fern clusters across x 860-1080, y 840-920 of different heights. Portrait: stump centre x 740, base y 1040, h 150; ferns x 640-820.
- `roots-near`: ground `ridgeH(A0 30, L0 120, step 6)`; mossy stones of varied sizes.
- Gates: pilot dressing (bible G4); fern fronds of different lengths, no regular frond rows.
- **Cut layers:** none (15 layers; `fireflies` is re-baked).

### Motion (C)
| layer | v2 | C |
|---|---|---|
| `curtain-mid-l`, `curtain-mid-r` | hero part | **HERO** (unchanged) |
| `fireflies` | highOnly (60 + 120 motes) | **AMB 1: fireflies at the door** (lead the eye to the door). Re-bake: 30-40 fireflies 3-4 px em-200 (opacity 0.5-0.9), no motes, inside x 300-760, y 500-750 only (portrait x 120-700, y 700-930). |
| `fork-glow` | breathe + slow pulse | **AMB 2: door pulse** (the affordance, Build decisions) |
| `shafts` | breathe | static (job: carry the gap light to the arch and door) |
| `mist-far` | drift(30) | static (job: separates far trunks from mid trunks; opacity <= 0.2, <= 0.08 within 100 px of x 1100) |
| `gate-l`, `gate-r` | sway | static |

### Creature
Stag cut. The space it held (between the arch and the calm zone) gets the column stump and fern clusters above; nothing else hosted it.

### Hatch
None.

### Calm zone and door line
- Desktop calm zone x 1100-1920, y 160-940: `trunks-mid` right three trunks, `curtain-mid-r`, `roots-near` right half, `gate-r`. C only, >= 85% C2 (trunk, trunk-dark, stone-dark, gate; leaf-near as em-700); no shafts, fireflies, glow or lantern dots.
- **Door-line bed** (one DOM line next to the door): desktop x 380-900, y 760-830; portrait x 120-700, y 945-1010. Fills there L <= 0.10 (stone-dark, trunk, trunk-dark, ferns em-700); no fireflies or glow inside the bed (the fork glow r 150 around (494, 670) ends above y 760 at <= 0.10 effective).
- Portrait calm zone y 1056-1920: undergrowth, `roots-near-p`, trunk bases in C2.

### Keep (composer anchors)
`curtain-mid-l`, `curtain-mid-r` (and `-p`, part tracks), `fireflies`, `fireflies-p`, `fork-door`, `fork-glow`, `roots-near`, `roots-near-p` (split), `mist-far` (shared `place`). Door rects unchanged: desktop x 446, y 590, w 96, h 160; portrait x 250, y 790, w 90, h 150.

---

Palette `understory`. Section text: Projects (list of all projects). The fork door to the projects lane lives here. Text: desktop right, portrait bottom.
Key light: canopy gap top-left, `L = normalise((700, 0) - centroid)` (radial from (700, 0)).
Hero effect (only one): a second pair of leaf curtains (`curtain-mid-l`, `curtain-mid-r`) parts after the gates, revealing the stone arch, the stag and the glowing door.
Grand: a forest of colossal trunks with walkways and rope bridges high up, a ruined tower swallowed by vines, a stone arch with a tree through it. Not lollipop trees: trunks are columns with root flares, canopies are layered masses with leaf-shaped holes.

## Desktop 1920x1080
- Calm zone: x 1100-1920, y 160-940 (dense dark undergrowth and near trunks: leaf-near, trunk, trunk-dark, stone-dark).
- Stone arch: x 640-1000, base y 900, apex y 380; opening centre (820, 650), opening 180x300. Inside the opening: `void-hint` sheet with 5 `lantern-hint` dots (foreshadow of b6).
- Fork door: rect **x 446, y 590, w 96, h 160** on the arch plinth's left (composer puts the `<button>` here).
- Exit aperture: **(820, 650)** (arch opening).
- Gates: `gate-l` rest inner x 150-260, `gate-r` rest inner x 1720-1800 (calm side), standard.

| d | id | z | content | fills | fx | motion |
|---|---|---|---|---|---|---|
| 0 | `canopy-light` | 0 | bg with `stack` 3 light tiers around the gap (700, 120) | leaf-far, canopy-light, dapple | S3/90 | |
| 1 | `trunks-far` | 0.05 | 18 distant straight trunks w 14-30 (x 0-1100 lit, x > 1100 darker), 3 walkways and 2 rope `bridge`s between them at y 300-450, tiny spiral `stairs` round 2 trunks | leaf-far, leaf-far-2 (calm side: trunk) | R radial | |
| 2 | `canopy-far` | 0.1 | far canopy masses across the top band y 0-260, 40 leaf-shaped holes | leaf-far-2, leaf-far | S2/6, R radial, H | |
| 3 | `mist-far` | 0.15 | `mist` bands y 600-700 x 0-1100 | dapple 0.25 | | drift(30) |
| 4 | `ruins-far` | 0.2 | ruined `tower` (h 320, w 70) at x 260 swallowed by `vine`s, window holes; ruined aqueduct `bridge` x 0-500 at y 560 | leaf-far-2, stone-lit | S2/6, R radial, H | |
| 5 | `trunks-mid` | 0.3 | 5 huge trunks w 90-160 (x 120, 380, 1040, 1250, 1500) with `roots` flaring at the base, `vine`s, `fern`s at the feet, bark slits; right three in calm tones | leaf-mid-2, trunk (calm side: trunk, trunk-dark) | S3/10, R radial, I | |
| 6 | `stone-arch` | 0.35 | arch with a tree growing through its top, `stairs` wrapped by `roots` up to the plinth, carved niche for the door; arch frame `stack` 3; opening shows the void-hint sheet + lantern dots (drawn first in this layer) | stone-dark, stone, stone-lit; moss; void-hint, lantern-hint | S3/12, R radial, I, H | |
| 7 | `fork-door` | 0.35 | the door (bible section 11): arched flap 96x160 open ~30 deg, opening sheet door-light, reverse stone-dark, rim-green | leaf-near, stone-dark, door-light | R, I | |
| 8 | `fork-glow` | 0.35 | `glow` at the door centre (494, 670) r 150 | lamp 0.5, core door-light | G | breathe(0.6-1), slow pulse |
| 9 | `curtain-mid-l` | 0.45 | hanging foliage mass + `vine`s, rest inner edge x 380 (clear of the door), bleed to x -500 | leaf-mid-2, leaf-mid, leaf-far-2 | S3/12, R radial, I | hero: part, closed dx +520 |
| 10 | `curtain-mid-r` | 0.45 | right curtain (calm side), rest inner edge x 1120, bleed to x 2400 | trunk-dark, trunk, leaf-near | S3/12, R(0.25), I | hero: part, closed dx -420 |
| 11 | `shafts` | 0.5 | 6 `shaft`s from the gap, angle -20..20 deg, ending before x 1100 | dapple 0.18-0.3 | | breathe(0.7-1) |
| 12 | `roots-near` | 0.7 | near ground y 900-1080 with big `roots`, `fern`s, mossy stones | trunk, trunk-dark, leaf-near | S3/14, R radial, I | |
| 13 | `fireflies` | 0.6 | `scatter` 60 fireflies 3-4 px + 120 motes, x 0-1100 | firefly 0.5-0.9, dapple 0.3-0.6 | | highOnly |
| 14 | `gate-l` | 1 | near fern fronds + vine curtain | gate, trunk-dark, leaf-near | S3/16, R radial, I | sway(0.6, 0% 0%) |
| 15 | `gate-r` | 1 | near frond curtain (calm) | gate, trunk-dark, leaf-near | S3/16, R(0.25), I | sway(0.6, 100% 0%) |

## Portrait 1080x1920
- Calm zone: y 1056-1920: dark undergrowth, `roots-near-p`, trunk bases (calm tokens).
- Canopy gap (540, 100). Stone arch x 400-760, base y 1040, apex y 560; opening centre **(580, 800)**.
- Fork door rect: **x 250, y 790, w 90, h 150**.
- Redraw `-p`: `canopy-light-p`, `trunks-far-p`, `canopy-far-p`, `ruins-far-p` (tower x 860), `trunks-mid-p` (trunks scale 1.4, x 80, 960), `stone-arch-p`, `curtain-mid-l-p` / `curtain-mid-r-p` (side frames, closed dx +/-300), `shafts-p`, `roots-near-p`, `fireflies-p`.
- Shared with `place`: `mist-far` (y +300, s 0.7), `fork-door` (to the portrait rect, s 0.94), `fork-glow`.
- Exit aperture: **(580, 800)**.
- Gates: `gate-l-p` / `gate-r-p` (fern curtains), standard.

## Creature
stag between the arch and the calm zone, antler canopy against the light: desktop display 640x555, hooves centre (880, 905) (antlers may overlap the arch top, never the door rect); portrait 520x450, hooves (700, 1040).

## Scale cues
Walkways and rope bridges with 4-6 px planks high on 1000 px trunks; spiral stairs 3-5 px treads; tower windows 6 px; the 96 px door beside a 520 px arch.

## Budget
<= 450 KB both compositions.
