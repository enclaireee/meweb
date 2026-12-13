# b9-window

## Direction C (overrides below)
Family **graphite** for the room and the view; the one candle-lantern on the sill and its light are ember (echo of the b0 window). Read `agents/art-bible.md` v3 first. The v2 body below is geometry reference (window opening, ids, depths, gates, exits); its palette names, motion column and density notes are superseded by this section.
Treatment: **Title block** (the contact block, a DOM ruled box in the left calm zone; the sheet border's title block grows into it, bible 12). Hero: the night slides beyond the window (view parallax only; the v2 breathe is gone). Light: moon through the window, `L` = normalise((1130, 260) - centroid) in the room; the warm sill lantern shows only as a flat em-700 rim strip; shadow sh-gr.

### Palette mapping (build `P` keys -> token)
Room:
| key | token | flag |
|---|---|---|
| wall-mid | mix(gr-700, gr-600, .4) | C2 (0.035) |
| wall | gr-800 | C2 |
| wall-dark | gr-900 | C2 |
| gate | gr-950 | C2 |
| window-light | em-300 (sill lantern body) | |
| lamp | em-400 (sill glow, opacity 0.45) | |
| lamp-core | em-200 | |
| rim-paper | gr-200 (shafts 0.12-0.2) | |
| rim-warm | none as a mix: a flat em-700 rim strip 2-3 px on sill pieces within 220 px of (1180, 760) | C2 |
| paper | gr-200 (paper boat, floor moon patch <= 0.1) | |
| paper-shade | gr-300 | |
| shadow | sh-gr | |
View (the `night` keys):
| key | token | flag |
|---|---|---|
| sky-top | gr-900 | C2 |
| sky | gr-800 | C2 |
| sky-haze | gr-700 | C2 |
| star | gr-200 | |
| far-ridge-1 | gr-500 | |
| far-ridge-2 | gr-600 | C |
| mid-ridge | mix(gr-700, gr-600, .5) | C2 |
| pine-mid | gr-700 | C2 |
| mountain-shade | gr-700 | C2 |
| mountain | gr-600 | C |
| mountain-lit | gr-500 | |
| near-dark | gr-900 | C2 |
| moon | gr-100 | |
| moon-shade | gr-300 | |
| mist | gr-400 | |
| rim-cool | gr-400 | |
| window-light | em-300 (the 3x4 px far lit window) | |
| shadow | sh-gr | |
`window-frame` moon rim: toward gr-400 (replaces mix(wall-mid, rim-warm, .3)). Gate tiers: gr-950, gr-900, mix(gr-900, gr-800, .5), rim toward gr-600.

### Structure
- `range-outside`: ridges `ridgeH(A0 60-80, L0 480, step 10)` (far) and `(A0 35, L0 160)` (mid); 40 pines in clusters of 1-5; the far mountain outline `harmonic(A0 6, L0 220)`.
- `wall`, `vault-ribs`: stone courses of varied heights; the 3 niches of 3 different sizes holding different objects; ribs of varied width.
- `window-frame`: tracery stays (one crafted object; the 12 lights and 3 quatrefoils may be regular).
- `sill`: the lantern (r 18) is the candle: body em-300, core em-200, hot em-100, glow em-400 r 180 opacity 0.45 core em-200. The 3 potted ferns differ in pot and height; the paper boat stays (gr-200 / gr-300).
- `plants-near`: the hanging lantern at (1640, 300) is **unlit graphite** (gr-700 / gr-800 tiers, no glow): one warm point only.
- Gates (drapes): pilot dressing (bible G4) as cloth: pleats of varied width, torn hem; **no lattice holes**.
- **Cut layers:** `motes` (no ambient here), `mist` (no job once the shafts are static). 14 layers remain.

### Motion (C)
| layer | v2 | C |
|---|---|---|
| `night-outside`, `range-outside`, `outside-near` | hero parallax | **HERO** (the night slides against the fixed `window-frame`) |
| `window-glow` | hero breathe | **AMB 1: candle flicker** (the warm point, echoes b0's window) |
| `shafts` | hero breathe | static (job: moonlight into the room, light direction away from the calm zone) |
| `range-outside` mist band | drift(20) | static |
| `outside-near` | sway | static (parallax only) |
| `plants-near` | sway | static |
| `motes` | highOnly | cut |
| `mist` | drift(20) | cut |
| `gate-r` | sway | static |
Composer follow-up: switch `window-glow` from breathe to flicker; drop the `shafts-p` breathe.

### Creature
None.

### Hatch
None.

### Calm zone and title block
- Desktop calm zone **widened to x 0-990**, y 160-940 (the contact block is the largest box; the window's left reveal starts at x 1010): left wall, niches, shelf, `gate-l`. All C2 (wall-mid, wall, wall-dark, gate); no moon patch, shafts or glow there.
- Shafts and the floor moon patch stay inside x 1050-1500; nothing lighter than gr-700 right of x 1500 below y 860 (gate-r drape and floor), so the border's corner title block reads wherever the lead places it.
- Portrait calm zone y 1056-1920 (title block bed x 60-1020, y 1100-1860): lower wall and floor in C2; `sill-p` (y 950-1010) and its glow end above y 1056.

### Keep (composer anchors)
`window-glow` (shared `place`), `shafts-p`, `night-outside`, `range-outside`, `range-outside-p`, `outside-near`, `outside-near-p`, `window-frame`, `window-frame-p` (split), `wall`, `wall-p` (onLayer), gates `gate-l`, `gate-r`, `gate-l-p`, `gate-r-p`. Exit unchanged: (1260, 470) / (540, 590).

---

Palette `paper` for the room, `night` for the view through the window. Section text: Contact. Text: desktop left, portrait bottom.
Key light: moonlight through the window, moon upper left of the opening, so `L` inside the room = normalise((1130, 260) - centroid); light falls down and to the right, away from the calm zone. Warm fill from the sill lantern (1180, 760). Room rims use `rim-warm`, view rims `rim-cool`.
Hero effect (only one): the window breathes and the night moves. `window-glow` and `shafts` breathe together (0.7-1, 6 s), and the three view layers (`night-outside` z 0.02, `range-outside` z 0.08, `outside-near` z 0.2) slide against the fixed `window-frame` (z 0.35) with pointer and scroll, so the night reads as deep beyond the glass.
Grand: a tall vaulted stone room at the top of the mountain (the window seen in b0), its tracery window opening onto the whole night range. The room is dense and dark; the window is the one bright thing.

## Desktop 1920x1080
- Window opening: x 1050-1470, y 180-780 (pointed arch top from y 180 to 330), wall reveal 40 px deep each side.
- Calm zone: x 0-864, y 160-940: the left wall (wall, wall-dark, wall-mid; C only) with stone courses, 3 niches holding dark pots and stones, a ruined shelf, a carved rib.
- Exit aperture: **(1260, 470)** (window centre). b9 is the last beat; the point is still declared for the contract.
- Gates: `gate-l` rest inner x 180-300 (calm side), `gate-r` rest inner x 1680-1780, standard: heavy paper drapes.

| d | id | z | content | fills | fx | motion |
|---|---|---|---|---|---|---|
| 0 | `night-outside` | 0.02 | night palette sky (3 bands), 70 stars, moon (1130, 260) r 50 `stack` 3 with craters, moon `glow` r 220; only the window area matters but fill the canvas | sky-top, sky, sky-haze, star, moon, moon-shade; mist | S3/8, G | hero: parallax |
| 1 | `range-outside` | 0.08 | 3 ranges y 520-780 across the window (far-ridge-1, far-ridge-2, mid-ridge), 40 tiny `pine`s, a far mountain with one lit window 3x4 px (window-light) and a `mist` band at y 640 | far-ridge-1, far-ridge-2, mid-ridge, pine-mid; window-light; mist 0.25 | S2/5, R | hero: parallax; mist drift(20) |
| 2 | `outside-near` | 0.2 | near pine boughs and a branch crossing the lower right of the window, needles on the edge | near-dark, pine-mid, mix(pine-mid, rim-cool, .2) | S2/6, R | hero: parallax; sway(0.6, 100% 50%) |
| 3 | `window-reveal` | 0.3 | deep reveal: the window's side and top jambs 40 px, `stack` 3, moonlit inner edge on the right jamb | wall-dark, wall, wall-mid | S3/8, R, I | |
| 4 | `wall` | 0.3 | full canvas wall with the window hole: stone courses (`ruinWall`), left wall carved with 3 niches (dark pots, stones), a ruined shelf (`ruinWall` fragment), a hanging `vine`; right wall x 1500-1920 with a pilaster and 2 tiny barred slits | wall, wall-dark, wall-mid, gate | S3/10, R(0.25 left of 864), I, H | |
| 5 | `vault-ribs` | 0.35 | ceiling y 0-180: 4 ribs converging over the window, keystone, hanging `roots` tips | wall-dark, wall, wall-mid | S3/10, R, I | |
| 6 | `window-frame` | 0.35 | stone tracery: 2 mullions, a transom at y 520, pointed arch tracery with 3 quatrefoil holes and 12 small lights; `stack` 3; moon-rim on the inner edges | wall, wall-mid, mix(wall-mid, rim-warm, .3) | S3/10, R, I, H | |
| 7 | `sill` | 0.45 | deep sill y 780-840, x 1010-1510: a paper `lantern` r 18 at (1180, 760), 3 potted ferns (`fern`), 2 stones, a folded paper boat (callback to the sheet, 30 px) | wall-mid, wall, wall-dark; lantern colours window-light/lamp | S3/10, R, I | |
| 8 | `window-glow` | 0.45 | `glow` at the sill lantern (1180, 760) r 180 + soft moon spill on the sill | lamp 0.5, core lamp-core | G | hero: breathe(0.7-1) |
| 9 | `floor` | 0.6 | stone floor y 900-1080, flagstones receding, worn step below the window, moonlight patch (paper 0.1) right of x 900 only | wall-dark, wall, gate | S3/12, R, I | |
| 10 | `shafts` | 0.5 | 4 `shaft`s from the window down-right onto the floor, angles 25-40 deg, ending before the calm zone | rim-paper 0.15-0.25 | | hero: breathe(0.7-1) |
| 11 | `mist` | 0.5 | faint haze in the shafts x 1000-1800 | paper 0.15 | | drift(20) |
| 12 | `motes` | 0.6 | `scatter` 120 motes inside the shafts | rim-paper 0.3-0.8 | | highOnly |
| 13 | `plants-near` | 0.75 | near right: hanging pot with trailing `vine`s and `fern` fronds from the top edge, a hanging paper `lantern` r 26 (unlit tier colours, faint lantern glow r 80) at (1640, 300) | wall-dark, gate, wall; window-light, lamp 0.35 | S3/14, R, I | sway(0.6, 50% 0%) |
| 14 | `gate-l` | 1 | heavy drape, folded pleats, torn hem (calm) | gate, wall-dark, wall | S3/18, R(0.25), I | |
| 15 | `gate-r` | 1 | drape with tie-back and a fold showing its lighter reverse | gate, wall-dark, wall-mid | S3/18, R, I | sway(0.3, 50% 0%) |

## Portrait 1080x1920
- Window opening x 290-790, y 230-950 (arch top y 230-410).
- Calm zone: y 1056-1920: lower wall, `sill-p` sits at y 950-1010 (above the zone), floor and wall below in C tokens only, no moon patch below 1056.
- Redraw `-p`: `range-outside-p`, `outside-near-p`, `window-reveal-p`, `wall-p`, `vault-ribs-p`, `window-frame-p`, `sill-p` (lantern at (420, 930)), `floor-p`, `shafts-p` (end above y 1050), `mist-p`, `motes-p`, `plants-near-p` (x 820-1080, y 0-700).
- Shared with `place`: `night-outside` (s 1.2, moon to (400, 330)), `window-glow` (to (420, 930)).
- Exit aperture: **(540, 590)**.
- Gates: `gate-l-p` / `gate-r-p` drapes, standard.

## Scale cues
A 3x4 px lit window on the far mountain seen through a 600 px window; 40 tiny pines; quatrefoil holes 30-40 px; 30 px paper boat on the sill.

## Budget
<= 450 KB both compositions. View layers far settings; wall near settings (0.75, q 60).
