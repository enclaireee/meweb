# b1-approach

## Direction C (overrides below)
Family **graphite**; the window and the two ledge lanterns are ember. Read `agents/art-bible.md` v3 first. The v2 body below is geometry reference; its palette names, motion column and the crease hero are superseded.
Treatment: **Notes** (three numbered notes in a column, desktop left / portrait bottom).

### Handover to b2 (contract)
b2's pilot front is the reference for this face. b2 (`art/b2-first-fold/build.ts`, `mkG` / `mapP`) keeps b1's envelope and window but re-draws the outline: desktop `OUT_PTS` (base x 280-1640 at y 1010, summit (968, 108), a right-shoulder notch and a lower secondary peak), window (1040, 600); portrait `mapP` = this beat's portrait mapping `tfP` narrowed 0.78 about the window x, window (615, 968). The composers close the b1 and b2 gates only 430 / 260 px, so the middle of the mountain stays visible while b2 takes over: there the window, the apex and the lit/shade division (x 960-1000) must line up, and the face must use b2's tones.
- **Do not move** the outline control points `DP`, the portrait mapping `tfP`, the seam/division at x 960, or the window (desktop arch 56x80 centred (1040, 600); portrait 60x86 centred (615, 968)). Do not copy b2's `OUT_PTS` here.
- Exit aperture unchanged: (960, 560) / (540, 910). It now sits on the face at the lit/shade division, not in an opening (the seam slit is gone); accepted as a b1 exception to E1 because b2 opens on the same mountain at the same scale.
- Gates unchanged (rest x 180-280 / 1660-1760; portrait 110-190 / 890-970).

### Palette mapping (build `P` key -> token)
| key | token | flag |
|---|---|---|
| sky-top | gr-950 | C2 |
| sky | mix(gr-950, gr-900, .5) | C2 |
| sky-haze | gr-800 | C2 |
| star | gr-200 (static, <= 0.5 in the calm zone) | |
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
**Face override (copy b2's constants):** `FL` (face-l tiers) = b2 `TSH.tiers` [gr-900, gr-800, mix(gr-800, gr-700, .5), gr-700]; `FR` (face-r tiers) = b2 `TLIT.tiers` [gr-700, gr-600, mix(gr-600, gr-500, .5), gr-500]; `FRC` (portrait calm stand-ins below y 1000) = `TSH.tiers`. Face detail tones (strata bA/bB, structures, dark windows, vegetation, ledges, rim mix) = b2 `TSH` on the left, `TLIT` on the right. Window halo/frame/core/mullion as b2 (em-400 / em-300 / em-200 / em-700). The two ledge lanterns: body near-dark (gr-950), holes em-300, glow em-400 r 46.

### Structure
- Outline: replace `cut(DP.map(tf), rng(seed), 2.5, 36)` with `harmonic(DP.map(tf), seed, 8, 260)` (b2's call; seeds 1101 / 1102), closed as now.
- Face detail: replace the terraces / uniform 4x6 windows / pine clusters with b2's `faceDetail` recipe: strata bands; ledges carrying `structures()` (shade side kinds from dome, bridge, pitched, broken, spire; lit side from tower, gate, arch, dome; k 1.0, portrait 1.3); windows 3-13 px (85% at 3-8 px), gaps 12-46, >= 25% skipped; pine clusters 1-4 with gaps; vines; one zig-zag stair on the shade side. Keep the avoid box around the window and the waterfall/crevasse bridge on the right half.
- **Cut `creases` / `creases-p`** (the old fold promise; the C promise is b0's DOM cutting plane). 15 layers remain.
- `stairs-near`: keep the great stairway to the window ledge, but no identical flights: widths +/-25%, rises +/-20%, one flight broken with a gap and a landing, 2-4 balustrade holes per flight in varied widths.
- `shoulder-l`: bridge arches varied, pines in clusters. `shoulder-r`: the 2 towers become 2 different kinds (`tower` + `spire` or `dome`) at different heights.
- `range-far`: `ridgeH(A0 80, L0 500)`; the 2 towers different kinds.
- `clouds`: bump radii 0.6-1.4x.
- `mist`: keep only the base band (job: separates the foot from the stairs); cut its 2 shafts and the 70 motes.
- Gates: pilot dressing (bible G4), harmonic micro-edge.

### Motion (C)
| layer | v2 | C |
|---|---|---|
| `moon-edge` | breathe | **HERO: the moon sets** (y 0 -> +320 over the beat, behind the right shoulder); glow static |
| `clouds` | drift(30) | **AMB: cloud drift** (depth while the camera is still) |
| `creases` | hero | cut |
| `window-glow` | breathe | static |
| `mist` | drift; motes highOnly | static band; motes and shafts cut |
| `gate-r` | sway | static |
| (DOM stars) | twinkle | none in b1 (the composer drops them) |

### Creature
None.

### Hatch
None.

### Calm zone and text
Notes column: desktop calm zone x 0-864, y 160-940 (left flank, shade face in TSH tones, shoulder-l, range-far left): all C2. Portrait y 1056-1920: TSH tones only below y 1000 (as v2's `lim`), `stairs-near-p` and ground in C2.

### Keep (composer anchors)
`face-back` / `face-back-p` (split and heading anchor), `sky`, `clouds` / `clouds-p`, `moon-edge`, `window-glow`. The composer drops its `creases` entry and adds the moon-set track.

---

Palette `night`. Section text: About. Text: desktop left (over the shade facet), portrait bottom.
Key light: moon upper right, `L = [0.55, -0.83]`.
Hero effect (only one): crease lines surface on the mountain face (`creases` opacity 0 -> 1) as the camera pushes in.
The mountain now fills the frame and must be a dense, terraced, ruin-carved cliff (no figures), not a blank triangle.

## Shared outline (b1 and b2 must tile exactly)
Desktop outline, before jitter: (300,1010) (410,870) (500,770) (590,640) (680,520) (770,400) (860,260) (960,110) (1050,250) (1150,380) (1250,500) (1350,630) (1450,760) (1540,880) (1620,1010).
Jitter once: `cut(outline, rng(1101), 2.5, 36)`. b2 uses the same points, seed and call.
Seam: x 960. Top fold line: y 330, from (815,330) to (1111,330). Pieces: `face-top` = outline above y 330; `face-l` = below y 330 and x <= 960; `face-r` = below y 330 and x >= 960.
Portrait outline = desktop points mapped `x' = 540 + 0.94 (x - 960)`, `y' = 260 + 1.444 (y - 110)` before jitter, seed `rng(1102)`. Seam x 540, fold line y 578.
Window: arched hole 56x80 centred (1040, 600) desktop; portrait 60x86 centred (615, 968).

## Desktop 1920x1080
- Calm zone: x 0-864, y 160-940. Covers the left flank and the shade facet: calm tokens only, tone-on-tone detail.
- Exit aperture: **(960, 560)** (seam centre; b2 opens here).
- Gates: `gate-l` rest inner edge x 180-280; `gate-r` rest inner edge x 1660-1760; standard bleed and shift.

| d | id | z | content | fills | fx | motion |
|---|---|---|---|---|---|---|
| 0 | `sky` | 0 | 3 bands + 90 stars (top corners) | sky-top, sky, sky-haze; star | | |
| 1 | `moon-edge` | 0.05 | big moon cut by the top-right corner, centre (1800, 110) r 230, `stack` 3, 4 craters; `glow` r 560 | moon, moon-shade, mist | S3/12, G | breathe(0.85-1) |
| 2 | `range-far` | 0.1 | low ranges either side of the mountain y 760-860; 30 tiny pines, 2 `tower`s 20 px | far-ridge-1 (right), far-ridge-2 (left) | S2/5, R | |
| 3 | `clouds` | 0.15 | 2 `cloud` banks behind the flanks y 420-560, one each side | sky-haze (left), mix(sky-haze, far-ridge-1, .5) (right) | S2/6, R | drift(30) |
| 4 | `shoulder-l` | 0.25 | secondary peaks left of the outline x 0-420, y 560-1080; 40 pines; small `bridge` (5 arches) linking to the face at y 820 | mid-ridge, pine-mid | S3/8, R(0.25) | |
| 5 | `shoulder-r` | 0.25 | right shoulder x 1500-1920, y 520-1080; 2 `tower`s 70-110 px with window holes, a `stairs` run, 30 pines | mountain, mountain-lit | S3/8, R | |
| 6 | `face-back` | 0.3 | full outline offset (-18, +22) as depth backing; window-light sheet behind the window hole | mountain-shade, window-light | R | |
| 7 | `face-l` | 0.35 | **hero, left half.** `stack` 4 tiers inset 14. Calm tone-on-tone detail: 7 `strata` bands, 3 carved terraces, 18 dark windows 4x6 px, ruined zig-zag `stairs` (treads 5 px), 4 `pine` clusters, 6 hanging `vine`s | mid-ridge, mountain-shade, mix(mountain-shade, mountain, .3), mix(mountain-shade, mountain, .6) | S4/14, R(0.25), I | |
| 8 | `face-r` | 0.35 | **hero, right half.** `stack` 4 inset 14. 8 `strata` bands, 3 terraces, 26 windows 4x6 (3 of them window-light), mist waterfall (3 strands, mist 0.4), `bridge` over a crevasse x 1180-1320 y 720, 2 ruined `tower`s 60-120 px on ledges, window hole | mountain, mix(mountain, mountain-lit, .35), mix(.7), mountain-lit | S4/14, R, I, H | |
| 9 | `face-top` | 0.35 | apex piece above y 330, `stack` 3, moon-lit cap tier on the right slope | mountain, mountain-lit, moon-shade 0.6 | S3/12, R, I | |
| 10 | `creases` | 0.4 | slits 3-4 px: seam x 960 (apex -> base), fold line y 330, 4 diagonals from (960, 330) to the base; each slit has a 1.5 px lighter lip on its moon side | shadow 0.8; lip mix(mountain, rim-cool, .4) | | hero: opacity 0 -> 1 |
| 11 | `window-glow` | 0.4 | `glow` (1040, 600) r 220 | window, window-core, 0.55 | G | breathe(0.8-1) |
| 12 | `stairs-near` | 0.6 | great ruined stairway rising from bottom centre (x 800-1120, y 1080) toward the window ledge (y 680); balustrade with 3 holes per flight; 2 small `lantern`s r 6 on posts | near-dark, near-hill; window-light | S3/12, R, I | |
| 13 | `mist` | 0.55 | mist band across the base y 860-960 (0.25 right of x 864, 0.08 left); 2 `shaft`s from the top right; `scatter` 80 motes on the right half | mist | | drift(40); motes highOnly |
| 14 | `gate-l` | 1 | dark rock outcrop with pine boughs hanging into frame | gate, near-dark, mix(near-dark, rim-cool, .12) | S3/16, R(0.25), I | |
| 15 | `gate-r` | 1 | rock + two pines, needles on the inner edge | gate, near-dark, mix(near-dark, rim-cool, .2) | S3/16, R, I | sway(0.4, 100% 100%) |

## Portrait 1080x1920
- Calm zone: y 1056-1920: the lower face below y 1056 uses calm tokens only (no mountain-lit tiers below y 1000), plus `stairs-near-p` and ground.
- Mountain on the portrait outline (apex (540, 260), base y 1560, base x -80..1160). Redraw `-p`: `face-back-p`, `face-l-p`, `face-r-p`, `face-top-p`, `creases-p`, `stairs-near-p` (zig-zags up the middle to the window, y 1920 -> 1060), `shoulder-l-p` / `shoulder-r-p` (narrow strips at the base corners), `range-far-p`, `clouds-p` (y 300-460), `mist-p`.
- Shared with `place`: `sky` (s 1.8), `moon-edge` (x -840), `window-glow` (to (615, 968), s 1.1).
- Exit aperture: **(540, 910)**.
- Gates: `gate-l-p` (rest inner x 110-190) and `gate-r-p` (rest x 890-970), standard.

## Scale cues
Windows 4x6 px across a 900 px face; stair treads 5 px; towers 60-120 px on ledges; bridge arches 12-20 px.

## Budget
b1 both compositions <= 175 KB (b0 + b1 + owl-moth under 400 KB). Face halves quality 60, scale 1; shoulders and range 0.75.
