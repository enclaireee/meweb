# b2-first-fold

## Direction C (overrides below): as built, the pilot
`art/b2-first-fold/build.ts` is finished and is the reference for the Direction C look (previews `art/b2-first-fold/preview-{desktop,portrait}-{elevation,open,lit}.png`, board `agents/redesign/pilot/b2-pilot-board.jpg`). Do not re-bake it except for a bible fix. The v2 flap design (`flap-l`, `flap-r`, `flap-top`, `seam-light`, `seam-glow`, `interior-far`, ...) is retired and its body is removed from this brief (see git history).
Treatment: **Quiet** (label "Section A–A", the heading, one Education line, its period). Signature: **Section A–A** (Build decisions e).

### Family and palette
Graphite outside (sky, ranges, the mountain front, ground, mist, gates); ember inside (the hollow under the cut). `P` holds exactly the bible tokens: gr-950..gr-100, em-950..em-100, sh-gr, sh-em. Shadows: sh-gr on the outside, sh-em in the interior.
- Shade face (`TSH`, all C2): tiers gr-900, gr-800, mix(gr-800, gr-700, .5), gr-700; strata mix(gr-800, gr-700, .15 -> .7); structures mix(gr-900, gr-800, .5); windows and vegetation gr-950; rim mix 0.25.
- Lit face (`TLIT`): tiers gr-700, gr-600, mix(gr-600, gr-500, .5), gr-500; windows gr-900; vegetation gr-800; rim mix 0.5 toward gr-400.
- Window: glow em-400 core em-300; halo em-400 at 0.38, frame em-300, core em-200, mullions em-700.
- Interior unlit: radial fills em-950 -> em-900 -> em-800. Interior lit: radial em-700 -> em-600 -> em-500 -> em-400 -> em-300 -> em-200, brightest at the window.
- Section: gr-800 fill, gr-500 hatch, gr-300 edge. Gates: gr-950, gr-900, mix(gr-900, gr-800, .5), rim gr-600.

### Geometry
- Desktop outline `OUT_PTS` (asymmetric: steep stepped left flank, summit (968, 108), right-shoulder notch (1214, 374), lower secondary peak (1292, 298), base x 280-1640 at y 1010) through `harmonic(..., 4101, 8, 260)`. Lit/shade division `DIV_PTS` (x 960-1000) through `harmonic(..., 4201, 6, 180, 0, 8)`.
- Portrait: `mapP(x, y) = [615 + 0.78 (540 + 0.94 (x - 960) - 615), 260 + 1.444 (y - 110)]` (b1's portrait mapping narrowed 0.78 about the window x); seeds 4107 / 4207.
- Window = the cut height and the dive point: desktop centre **(1040, 600)**, 56x80; portrait **(615, 968)**, 60x86. Cut y_c = 600 / 968; section band 22 / 24 px above it; rock shell 46 / 50 px.

### Layers (desktop; portrait = same id + `-p`, except `sky`, shared with `place` s 1.8)
| d | id | content | job |
|---|---|---|---|
| 0 | `sky` | 5 bands gr-950 -> gr-800; 2 static star groups gr-200 at 0.35 / 0.5 in the top corners | ground of the night |
| 1 | `range-far` | 4 `ridgeH` ranges (A0 70-100, L0 520) in gr-700 / gr-600 tiers, pines gr-800, a windowed tower and a column stump | depth, scale |
| 2 | `interior` | the hollow above the cut, unlit: 4 recession tiers, varied arcades, towers, columns, terraces with stairs, ruins, pines, ferns, a bridge, hanging roots and vines | revealed by the lift |
| 3 | `interior-lit` | same geometry and rect, lit ember from the window | the Light phase |
| 4 | `glow` | window glow r 420 (portrait 380) em-400 core em-200 + core r 0.3x, clipped to the outline above the cut | the Light phase |
| 5 | `section` | hatched cut rock: shell ring + band at the cut | the section face |
| 6 | `front-lower` | the front below the cut (TSH / TLIT tiers + `faceDetail`), window | stays |
| 7 | `front-upper` | the lid above the cut; overlaps 2 / 3 px below y_c | lifts away |
| 8 | `ground` | two `ridgeH` hills, pines, stair foot, ruin wall | foot of the mountain |
| 9 | `mist` | gr-400 at 0.07-0.2, only below y 820 (portrait 1450) | separates the foot |
| 14 | `gate-l` | pilot gate dressing | aperture |
| 15 | `gate-r` | pilot gate dressing | aperture |
12 layers. `front-upper` and `front-lower` bake at effective scale 1 so the cut lands on a pixel edge; `interior` and `interior-lit` share one rect.

### Hero, motion, creatures
- **HERO (signature):** Cut (DOM chain line at y_c, scaleX 0 -> 1), Lift (`front-upper` translates up and rotates -4 deg about its bottom-left, fades), Light (`interior-lit` and `glow` fade in, the glow grows from the window), Drop (dive into the window). Reduced motion: frozen before the lift; the same reveal by opacity only.
- **AMB:** none.
- Creatures: none.

### Hatch (the reference)
`section`: shell ring + the band above the cut, fill gr-800, hatch gr-500 at 45 deg, gap 9 px / width 1.6 (portrait 12 / 2), edge gr-300 2 px (portrait 2.4) round joins. This is the only beat whose hatched area exceeds the 8% cap.

### Gates, exit, calm zone (as built)
- Gates: rest inner edge `gate-l` x 180-280, `gate-r` x 1485-1585 desktop; `gate-l-p` x 110-200, `gate-r-p` x 880-970 portrait. Bleed -800 / 2720 (portrait -560 / 1640). The build checks >= 80 px overlap at the full shift (700 / 460); the composer closes 430 / 260.
- Exit / dive point: **(1040, 600)** / **(615, 968)**, the window.
- Calm zone: desktop x 0-820, y 160-960 (sky and the TSH shade face, all C2); the Quiet block sits top-left (about x 115-690, y 160-450, over gr-950 sky). Portrait y 1056-1920.

### Accepted deviations from bible v3 (pilot)
Interior sheets use radial gradient fills; gates use +/-4 px edge jitter instead of a harmonic micro-edge; `gate-r` rests left of the standard 1580-1720.

### Keep (composer anchors)
`interior`, `interior-lit`, `glow`, `section`, `front-lower`, `front-upper` (and `-p`): the composer locks their dolly and parallax together.
