# b0-outside

## Direction C (overrides below)
Family **graphite**; the window and its light are ember. Read `agents/art-bible.md` v3 first. The v2 body below is geometry reference (positions, sizes, ids, depths, gates, exits); its palette names, motion column, creature and density notes are superseded by this section.
Treatment: **Annotation** (the name in the sky; a DOM leader from the window to the label; the DOM cutting plane A–A through the window, the promise of b2). Hero kept: the mist parts and the single window ignites.

### Fixed points (contract)
- The window stays **exactly** where it is: hole `arch(r, 1262, 570, 14, 20, 0.4)`, glow centre **(1262, 558)** desktop. `mountain`, `mountain-back` and `window-glow` stay shared with portrait through `place` `MP = { s: 0.9, x: 540 - 1240 * 0.9, y: 640 - 340 * 0.9 }`, which puts the portrait window at **(560, 836)**. The DOM cut line and leader are pinned to these points; do not move, rescale or re-place these three layers.
- Exit aperture unchanged: (1262, 560) / (556, 830). Gates unchanged.

### Palette mapping (build `P` key -> token)
| key | token | flag |
|---|---|---|
| sky-top | gr-950 | C2 |
| sky | mix(gr-950, gr-900, .5) | C2 |
| sky-haze | gr-800 | C2 |
| star | gr-200 (static; <= 0.5 opacity in the calm zone) | |
| far-ridge-1 | gr-600 | C |
| far-ridge-2 | gr-700 | C2 |
| mid-ridge | mix(gr-800, gr-700, .5) | C2 |
| pine-mid | gr-800 | C2 |
| mountain-shade | gr-800 | C2 |
| mountain | gr-700 | C2 |
| mountain-lit | gr-500 | |
| near-hill | gr-900 | C2 |
| near-dark | gr-950 | C2 |
| gate | gr-950 | C2 |
| moon | gr-100 | |
| moon-shade | gr-300 | |
| mist | gr-400 | |
| rim-cool | gr-400 | |
| window | em-400 | |
| window-core | em-200 | |
| window-light | em-300 | |
| shadow | sh-gr | |
The existing `mix(mountain, mountain-lit, t)` facet stacks then land on the pilot's tones (shade about gr-800 -> gr-700, lit gr-700 -> gr-500). Gate tiers: gr-950, gr-900, mix(gr-900, gr-800, .5), rim toward gr-600.

### Structure
- `mountain`: outline through `harmonic(points, seed, 6, 220)` over the existing control points (apex (1240, 340), base x 980-1520); keep the two facets, the stacks and the zig-zag stair to the window. **Cut the 3 crease slits** (the old fold promise; the C promise is the DOM cut line). The 12 ledge pines become clusters of 1-4 with varied heights; the foot tower becomes one `structure()` (kind `tower`, k 0.45).
- `range-far`: `ridgeH(..., A0 80, L0 500, step 10)`. The 3 peak towers -> 3 different kinds (`tower`, `spire`, `broken`, k 0.3); em-300 window dots on one of them only. Crest pines in clusters with gaps.
- `range-mid`: `ridgeH(..., A0 45, L0 180)`. Aqueduct: 9 arches 18-34 px wide (no two neighbours within 15%), one broken span, piers 50-70 px. Crest pines: clusters of 1-5, heights 14-30 varied.
- `clouds-far`: bump radii 0.6-1.4x, one bump in five dropped; underside `harmonic` A0 4, L0 90. Keep the bank across the lower moon edge.
- `forest-mid`: hill `ridgeH(A0 30, L0 140)`. The 50 pines are no longer rows: clusters at 3 depths, heights 40-130, gaps 20-120 px. Ruin wall holes 3 different widths.
- `near-hill`: `ridgeH(A0 30, L0 120)`; the 3 big pines get different heights (260 / 300 / 340) and leans (-3, +1, +4 deg).
- `moon`: glow r 520 -> **r 300**, opacity 0.3 (keeps the cut-line corridor dark).
- Gates: pilot dressing (bible G4), harmonic micro-edge.
- **Cut layers:** `shafts` (no job once the moon is static; they crossed the cut-line corridor) and `dust`. 14 layers remain. The composer's leftover `shafts` / `dust` entries are harmless and should be dropped.

### Motion (C)
| layer | v2 | C |
|---|---|---|
| (DOM stars over `sky`) | twinkle | **AMB 1: stars twinkle** (the night is alive); baked stars static |
| `window-glow` | hero + breathe | **HERO** (ignite) + **AMB 2: window flicker** (the one warm point) |
| `mist-far` | drift(40) | **HERO** only (scroll: the bands part); no idle drift |
| `moon` glow | breathe | static |
| `clouds-far` | drift(30) | static |
| `shafts` | breathe | cut |
| `near-hill` pines | sway | static |
| `dust` | highOnly | cut |
| `gate-r` | sway | static |

### Creature
Owl-moth cut (the composer removes its overlay). Nothing in the scene hosted it.

### Hatch
None.

### Calm zone, text and corridors
- Calm zone x 0-864, y 160-940: all C2 with this mapping (sky, far-ridge-2, range-mid, forest-mid, near-hill, gate-l). far-ridge-1 (gr-600) stays right of x 900.
- Name: composer rect x 500-1360, y 40-370 behind `range-far`: sky C2, stars <= 0.5, no cloud lit tiers lighter than gr-700 there.
- Annotation bed x 580-1180, y 400-520 (label and leader knee): C2 only (sky, cloud bodies gr-800).
- **Leader corridor** from (1262, 558) to the knee (1150, 470) and along y 470 to x 610: L <= 0.19.
- **Cut-line corridor** x 880-1576, y 540-576 and the note above it (x 1250-1560, y 510-540): L <= 0.19 except the window itself (the lit facet gr-500 is fine; no gr-400 or lighter tiers, no moon halo, mist <= 0.10).
- Portrait: cut-line corridor x 250-880, y 818-854; leader corridor from (560, 836) to (300, 1110) and left to x 150; label and note in the calm zone y 1056-1920 (C2).

### Keep (composer anchors)
`sky`, `sky-p`, `moon`, `clouds-far`, `range-far` (split), `range-mid`, `mist-far`, `valley`, `mountain-back`, `mountain`, `window-glow`, `forest-mid`, `near-hill`, `gate-l`, `gate-r` and their `-p` twins.

---

Palette `night`. Section text: name (portfolio intro). Text: desktop left, portrait bottom.
Key light: moon upper right, `L = [0.55, -0.83]`; shadows fall down-left.
Hero effect (only one): the mist bands drift apart and the single warm window ignites (`window-glow` 0 -> 1).
The world is vast and quiet; the mountain is small in it (about 460 px tall), but it has the most refined stack in the frame.

## Desktop 1920x1080
- Calm zone: x 0-864, y 160-940 (dark sky upper-left, shade-side ranges, pine rows).
- Hero: mountain apex (1240, 340), base y 800, base x 980-1520. Window: arched hole 14x20 centred (1262, 560).
- Moon centre (1520, 220), r 150.
- Horizon of the far range y 600-660; valley lake y 800-850, x 1060-1720.
- Exit aperture: **(1262, 560)** (the window).
- Gates: standard `gate-l` (rest inner edge x 220-340, upper bough reaching x 520 at y 0-90) and `gate-r` (rest inner edge x 1640-1760, bough to x 1450 at y 0-80).

| d | id | z | content | fills | fx | motion |
|---|---|---|---|---|---|---|
| 0 | `sky` | 0 | 3 stepped horizontal bands (y 0-300, 300-640, 640-1080), 180 star diamonds 3-5 px via `scatter`, denser top-right; in calm zone opacity <= 0.5 | sky-top, sky, sky-haze; star | | |
| 1 | `moon` | 0.05 | `stack` disc 4 tiers r 150 (outer halo ring r 220 at opacity 0.3 in mist, then moon-shade, moon, moon), 5 crater holes 10-30 px showing moon-shade; `glow` r 520 mist 0.35 | moon, moon-shade, mist | S4/10, G | breathe(0.85-1) on glow |
| 2 | `clouds-far` | 0.1 | 3 `cloud` banks y 260-420 across the sky, one crossing the lower moon edge; 2-tier stacks; calm-side clouds in sky-haze | mix(sky-haze, far-ridge-1, .5), sky-haze | S2/6, R | drift(30) |
| 3 | `range-far` | 0.12 | `ridge` peaky, mean y 630, amp 170, full width; 3 `tower`s 18-30 px on peaks at x 1180, 1360, 1720 with 3x4 window-light dots; 40 tiny `pine`s 8-16 px on crests | far-ridge-1 (x > 900), far-ridge-2 (x < 900) | S2/5, R | |
| 4 | `range-mid` | 0.2 | `ridge` y 700, amp 200; 80 `pine`s 14-30 px along crest; aqueduct `bridge` x 1050-1650 at deck y 690, 9 arches as holes, piers 60 px | far-ridge-2, mid-ridge, pine-mid | S2/6, R | |
| 5 | `mist-far` | 0.25 | 3 `mist` bands y 690, 720, 760, widths 900-1400 | mist 0.22 (hero side), 0.08 (x < 864) | | drift(40) |
| 6 | `valley` | 0.3 | rolling `hills` y 790; lake sheet x 1060-1720, y 800-850 with 6 broken moon-reflection dashes and one warm dot under the window; 20 ripple slits | mid-ridge, sky-haze (lake), moon 0.4 (dashes), window-light (dot) | R | |
| 7 | `mountain-back` | 0.35 | mountain silhouette offset (-14, +18) as depth backing; small twin peak behind left flank (apex (1080, 520)); window-light sheet 30x40 behind the window hole | mountain-shade, window-light | R | |
| 8 | `mountain` | 0.4 | **hero.** Peaky silhouette, two facets split at a ridge line from apex to (1300, 800): shade facet left, lit facet right. Each facet `stack` 4 tiers inset 12. Window hole; zig-zag stair path (3-4 px treads, 14 switchbacks) from foot to window as a lighter sheet; 3 crease slits 3 px; 12 tiny pines on ledges; tiny `tower` 40 px at the foot x 1050 | shade: mountain-shade, mountain, mix(mountain, mountain-lit, .3); lit: mountain, mix(.4), mix(.7), mountain-lit | S4/12, R, I, H | |
| 9 | `window-glow` | 0.4 | `glow` (1262, 560) r 90 | window, core window-core, 0.6 | G | hero: opacity 0 -> 1; breathe(0.8-1) |
| 10 | `forest-mid` | 0.5 | rolling hill y 860 with 50 `pine`s 40-90 px (rows of 3 depths in 2 tints); `ruinWall` x 1500-1700 with 3 arched holes; small stone `stairs` to the lake | near-hill, pine-mid, mid-ridge | R, H | |
| 11 | `shafts` | 0.55 | 3 `shaft`s from the moon down-left, angle 25-35 deg, ending before x 900 | mist 0.12-0.18 | | breathe(0.7-1) |
| 12 | `near-hill` | 0.7 | near ground y 940-1080; 70 `fern`/grass tufts on the edge; 3 large `pine`s 260-340 px at x 1580-1820 with rim on the right | near-dark, near-hill | S3/14, R, I | sway(0.5, 50% 100%) on the pines |
| 13 | `dust` | 0.6 | `scatter` 120 motes 1.5-3 px, hero region only | mist 0.3-0.7 | | highOnly |
| 14 | `gate-l` | 1 | rock outcrop + pine trunk + overhanging boughs; inner edge carries needles, cones, root tips | gate, near-dark, mix(near-dark, rim-cool, .15) | S3/16, R(0.25), I | |
| 15 | `gate-r` | 1 | leaning great pine + boulder; boughs over the top-right | gate, near-dark, mix(near-dark, rim-cool, .2) | S3/16, R, I | sway(0.4, 100% 100%) |

## Portrait 1080x1920
- Calm zone: y 1056-1920 (dark near forest and ground: near-hill, near-dark, pine-mid rows, tone-on-tone).
- Moon (760, 300) r 130. Mountain apex (540, 640), base y 1000, base x 270-810 (shared `mountain`, `mountain-back`, `window-glow` with `place` s 1.1). Window ends near **(556, 830)**.
- Exit aperture: **(556, 830)**.
- Redraw `-p`: `sky-p`, `clouds-far-p` (2 banks y 380-560), `range-far-p` (y 920, towers at x 220, 860), `range-mid-p` (y 980, bridge x 600-1040), `valley-p` (lake x 300-900, y 1010-1050), `forest-mid-p` (pine rows y 1060-1300, in calm tokens), `shafts-p` (end above y 1000), `near-hill-p` (y 1500-1920 ground, ferns), `dust-p` (y 200-1000).
- Shared with `place`: `moon`, `mist-far` (s 0.7, y +300).
- Gates: `gate-l-p` (pines + rock, rest inner edge x 120-200) and `gate-r-p` (rest x 880-960); standard bleed/shift.

## Creature
owl-moth crosses in front of the moon: desktop display 300x200, path (1250, 180) -> (1760, 300); portrait 260x173, path (600, 250) -> (980, 360).

## Scale cues
Window 14x20 on a 460 px mountain; stair treads 3-4 px; aqueduct arches 20-30 px; towers 18-40 px.

## Budget
b0 both compositions <= 190 KB (b0 + b1 + owl-moth under 400 KB). Keep sky at scale 0.75 (stars), shafts/mist/dust 0.5.
