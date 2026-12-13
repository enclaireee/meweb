# Redesign concept: three directions for The Hollow Mountain

Status: **proposal, waiting for the owner.** Nothing in `src/`, `art/` or `public/` has changed. Every copy line marked
DRAFT is for the owner to edit. Facts come only from `agents/cv.md` and `src/content/`.

## How to read this

| What | Where |
|---|---|
| Side-by-side boards (current vs A, B, C), desktop 1440x900 and phone 390x844 | `boards/b0-outside-*.jpg`, `boards/inside-*.jpg`, `boards/b9-window-*.jpg` |
| Mockup screenshots (2x) | `mockups/a-black-start/shots/`, `mockups/b-harmonics/shots/`, `mockups/c-section/shots/` |
| Mockup sources (throwaway HTML, open directly in a browser) | `mockups/<direction>/b*.html` |
| C type options (Was / T1 / T2 / T3), after the owner's "make the font better" | `boards/c-type-options.jpg`, `boards/c-type-b0-*.jpg`, `boards/c-type-b4-desktop.jpg`, shots in `mockups/c-section/type/`; open any C page with `?type=was`, `t1`, `t2` or `t3` (default `t1`) |
| Current site: all 17 rest points, EN and ID, both sizes | `screens/current/sheet-{en,id}-{1440x900,390x844}.jpg` |
| Current projects lane (kept design) | `screens/current/lane-*.jpg` |

About the mockups:
- Each is one rest point, static. The signature moments are written below, not drawn.
- The art is the **existing bake**, flattened and gradient-mapped into each direction's two colour families. It is a
  palette preview, not final art. The generator's tells (identical towers, uniform jitter) are still visible in it,
  and the re-bake is a separate decision (question 8).
- Because the art is shared, the three b0 statics look closer to each other than the built directions would. They
  differ most in type, layout grammar and the signature.

---

## 1. What is wrong now (from the screenshots)

Looked at all 17 rest points in EN and ID at both sizes (`screens/current/`). There were no console errors and no
overflow.

1. **One formula, nine times.** Every beat has a giant caps Cormorant heading, a tracked "0X / SECTION" kicker and
   a cream paper card with a big stat ("50 students supported", "11 analysts led"). The beats differ only in palette.
2. **Effects without hierarchy.** Each scene runs 5 to 8 ambient loops (stars, motes, fireflies, flicker, dust, sway,
   creatures, light shafts). None of them is the moment you would describe to someone else.
3. **The generator shows.** The art has rows of identical towers and windows, the same edge jitter on every sheet,
   a plain triangle for the mountain, and creatures cut flatter than the scenes behind them (the b4 heron, the b0 owl).
4. **The palette drifts:** navy, amber, green, navy and gold, lavender, purple, brown. The decision was cool outside,
   warm inside, flip at the Second Fold.
5. **Tracked small caps on almost everything:** the name, kickers, labels, nav, tags.
6. **Template microcopy** such as "Three ways in. Take the door.", "Dear visitor, ... Warmly, Fatih" and
   "I read everything."
7. **Root cause: the world says nothing about the owner.** He studies electrical engineering and works across SCADA
   telemetry, automation, full-stack web platforms and forecasting. The world is a neutral fantasy that could belong
   to anyone.

Predicted score of the current site: **5.18 / 10**, which the scoring sheet calls "not submittable, a concept or
craft problem". Details in section 6.

## 2. What every direction keeps

- The engine (`src/engine/**`), both lanes, deep links, reduced-motion parity, the no-JS `<Plain>`, EN and ID,
  keyboard and focus, 44 px targets, the 404, the LCP fix (name lit first) and CLS 0.
- The b0 hero picture: a night mountain with one lit window. Every direction builds its b0 on it.
- The projects-lane card layout (meta rows, title, lead, bullets with a left rule). Only its display face may
  change (question 5).
- No GSAP, Lenis or three. 2D and CSS first. Procedural art by code, world-only, with projects on cards.
  No phone number anywhere.
- Engine rules: transform and opacity only. Every signature below is specified with **split baked sprites**, so it
  needs no new engine capability.

---

## 3. Direction A: Black Start

**Concept (one sentence).** The interior of the mountain is a dead grid, and scrolling is the black start: it brings
the world online section by section, from the one live window.

**Why it is about the owner.** Power systems, SCADA alarms and telemetry: a grid restarting from one live source is
the core image of his internship and coursework. It is also the closest of the three to the brief's own example
("light is current"). That is a real weakness, because the brief asked for a concept that beats the example, not a
version of it.

**Signature: "Black start" at b2 First Fold.**
- **Trigger:** entering b2 (scroll 2.9 screens). The seam opens on an interior that is graphite-dark and unlit.
- **Phases:**
  1. Dark interior, with only the window's warm point (0 to 0.15 of b2).
  2. A light front runs along the paper rims, nearest sheets first, in about 8 distance bands on desktop and 5 on
     phone (0.15 to 0.5). Each band is a baked "lit rim" sprite that fades in.
  3. Lamps cascade on, and the palette flips from slate to lamp (0.5 to 0.7).
  4. Hold at the rest point with the Education line (about 0.3 and 0.58 of b2, the existing rests).
- **Duration:** about 1 screen of scroll, scrubbed and reversible (about 1.2 s at a normal flick).
- **Mobile:** the same phases with 5 bands and no live DOM layers.
- **Reduced motion:** a dark still, then one 200 ms crossfade to the lit still at the first rest.
- **First 3 s:** the name is lit first, and the window is the only warm pixel on the screen.

**Palette.** Slate (cool) + lamp (warm) + one accent, arc `#bfe3ff`, which means "live / you can act here": focus,
the current breaker, link hover.

| Token | Hex | | Token | Hex |
|---|---|---|---|---|
| slate-900 | `#0b1420` | | lamp-950 | `#1f0e07` |
| slate-700 | `#1e3349` | | lamp-700 | `#613019` |
| slate-200 | `#b9cadb` | | lamp-300 | `#f6c56b` |
| paper (text) | `#f2eadb` | | lamp-200 | `#ffdf9e` |

Token contrast: paper on slate-900 15.5, on lamp-950 15.6, on lamp-700 9.0. Slate-200 on slate-900 11.0. Lamp-300
on lamp-950 11.7. Arc on slate-900 13.8.

**Type.** Archivo only (variable width and weight).

| Role | Spec |
|---|---|
| name | 740, stretch 112%, 44 to 94 px |
| head | 600, 20 to 25 px |
| title | 640, 26 to 41 px |
| lead | 420, 17 to 21 px |
| body | 400, 16 to 17 px |
| meta | 520, 14 to 15 px |
| chrome | 620, 12 px |

Tracked caps appear only in `chrome` (nav, gauge).

**Layout rhythm.**

| Beat | Treatment |
|---|---|
| b0 | in-art |
| b1 | typeset column |
| b2 | quiet line |
| b3 | card |
| b4 | typeset |
| b5 | quiet + door |
| b6 | in-art (skills appear as lanterns energise) |
| b7 | typeset |
| b8 | card |
| b9 | in-art |

That is four treatments, and no two adjacent beats share one.

**Motion budget.** At most 2 ambient loops per beat, outside the signature:

| Beat | Ambient loops |
|---|---|
| b0 | stars, window flicker |
| b1 | cloud drift |
| b3 | rising embers |
| b4 | slow sun turn |
| b5 | fireflies at the door |
| b6 | lantern sway |
| b7 | dawn light shift |
| b8 | none |
| b9 | candle flicker |

**Creatures.** Keep the heron (b4) and the whale (b7), both redrawn at scene detail. Cut the owl, stag and jellyfish.

**Frame and gauge.** The torn frame goes. The gauge becomes "breakers": 10 switches, where passed sections are lit
and the current one is outlined in arc.

**Copy (all DRAFT).**
- **About.**
  - EN: "I study electrical engineering at Universitas Indonesia. Most of my work connects hardware to software:
    telemetry and alarms for SCADA systems, automation, web platforms for ticketing and registration, and demand
    forecasting. I have also led teams, from 11 analysts to a contingent of 30 scouts." DRAFT
  - ID: "Saya kuliah Teknik Elektro di Universitas Indonesia. Sebagian besar pekerjaan saya menghubungkan perangkat
    keras dengan perangkat lunak: telemetri dan alarm untuk sistem SCADA, otomasi, platform web untuk tiket dan
    pendaftaran, serta prakiraan permintaan. Saya juga pernah memimpin tim, dari 11 analis sampai kontingen
    Pramuka 30 orang." DRAFT
- **Role, SCADA & Automation Engineer Intern.**
  - EN: "Automated telemetry collection and alarm notification on three platforms (Wonderware, Reliance, Zabbix) for
    national gas transmission, so faults are easier to see from the control room. Traced the telemetry path with
    operations staff, from metering stations to the control room." DRAFT
  - ID: "Mengotomatiskan pengumpulan telemetri dan notifikasi alarm di tiga platform (Wonderware, Reliance, Zabbix)
    untuk transmisi gas nasional, agar gangguan lebih mudah terlihat dari ruang kendali. Saya juga menelusuri jalur
    telemetri bersama staf operasi, dari stasiun meter sampai ruang kendali." DRAFT
- **Contact.**
  - EN: the email is the headline, then "Write about a project, a role or a course, in English or Bahasa
    Indonesia." DRAFT
  - ID: "Tulis tentang proyek, peran, atau mata kuliah, dalam bahasa Indonesia atau Inggris." DRAFT

**Risks.**
- The concept is in the same family as the brief's example.
- A dark site with one glowing accent sits near the "near-black + neon" slop look. The mitigations are a
  low-chroma arc and layered paper, but the look is still close.

---

## 4. Direction B: Harmonics

**Concept (one sentence).** Every edge in the world is a sum of waves; scrolling takes the mountain apart into its
harmonics and puts it back together.

**Why it is about the owner.**
- He teaches Laplace, Fourier and z-transforms.
- His EEG project works on beta and theta bands.
- His forecasting work separates seasonal components.

Signals are his material.

**Signature: "Decomposition" at b2 First Fold.**
- **Trigger:** entering b2.
- **Phases:**
  1. The mountain's sheets separate in depth, and each sheet is one harmonic. Its ridge is a pure sum of a few
     sines (0 to 0.3).
  2. A magenta trace draws the running sum over them (0.3 to 0.5).
  3. The camera passes between the sheets (0.5 to 0.8).
  4. The sheets recombine into b3's arches (0.8 to 1).
- **Duration:** about 1.2 screens of scroll, scrubbed.
- **Mobile:** 3 sheets instead of 5.
- **Reduced motion:** a static exploded view with the sum drawn, then a crossfade.
- **First 3 s:** at b0, a magenta "fundamental" passes through the lit window.

**Palette.** Indigo (cool) + ochre (warm) + magenta `#ff5ca8`. The magenta has one job: the fundamental line, the
current figure, and focus.
- Chalk text on ind-900 15.9, on och-950 16.3, on och-700 8.7.
- Magenta on ind-900 6.4.

**Type.** STIX Two Text plus Source Sans 3.

| Role | Spec |
|---|---|
| name | STIX italic 500, 42 to 88 px |
| head | STIX 600, 28 to 39 px |
| caption | STIX 400, 17 to 20 px |
| body | Source Sans 16 to 17 px |
| meta | Source Sans 600, 14 px |
| chrome | Source Sans 600, 12 px |

Tracked caps appear only in `chrome`.

**Layout rhythm.**

| Beat | Treatment |
|---|---|
| b0 | figure caption |
| b1 | margin column |
| b2 | quiet |
| b3 | card |
| b4 | caption |
| b5 | quiet |
| b6 | margin |
| b7 | caption |
| b8 | card |
| b9 | margin |

**Motion budget.** At most 2 ambient loops per beat, as in A, with the "Fig." gauge (10 half-wave humps) as the
wayfinding.

**Creatures.** Whale only.

**Copy (all DRAFT).**
- **About.**
  - EN: "Fourth-semester electrical engineering student at Universitas Indonesia. I build systems that turn
    measurements into decisions: SCADA telemetry and alarms, EEG neurofeedback, demand forecasts. I also teach
    transform methods and differential equations to a class of 50, and Python problem solving in a course for every
    engineering major at FTUI." DRAFT
  - ID: "Mahasiswa Teknik Elektro semester 4 di Universitas Indonesia. Saya membangun sistem yang mengubah
    pengukuran menjadi keputusan: telemetri dan alarm SCADA, neurofeedback EEG, prakiraan permintaan. Saya juga
    mengajar metode transformasi dan persamaan diferensial untuk kelas berisi 50 mahasiswa, serta pemecahan masalah
    dengan Python di mata kuliah untuk semua jurusan teknik FTUI." DRAFT
- **Role.**
  - EN: "Fig. 5. Teaching Assistant, Advanced Mathematics 2, Faculty of Engineering UI, since Aug 2026. Weekly
    practice sessions on transforms and differential equations; questions and grading." DRAFT
  - ID: "Gbr. 5. Asisten Dosen, Matematika Teknik 2, Fakultas Teknik UI, sejak Agu 2026. Sesi latihan mingguan
    tentang transformasi dan persamaan diferensial; menjawab pertanyaan dan menilai tugas." DRAFT
- **Contact.**
  - EN: "Fig. 10. Inside the lit window of Fig. 1. Depok, West Java." DRAFT
  - ID: "Gbr. 10. Di dalam jendela yang menyala pada Gbr. 1. Depok, Jawa Barat." DRAFT

**Risks.**
- An italic serif, a hairline and tracked labels together come close to the "editorial" slop look.
- The concept needs explaining. A visitor without signals background will not read "sum of harmonics" in 3 s.
- The magenta on indigo leans synthwave.
- It needs a new `art/lib` edge function before any art.

---

## 5. Direction C: Section A–A (recommended)

**Concept (one sentence).** The Hollow Mountain, drawn by an engineer: the site cuts the mountain open on a section
line and labels what is inside, the way he reads a system.

**Why it is about the owner.**
- Cutting a system open and labelling its parts is how an engineer reads it: a SCADA telemetry path traced from
  station to control room, a schematic, a section drawing.
- The drawing language does a job here rather than decorating. Leaders, notes, schedules and a title block carry the
  facts, which is what replaces the paper cards and stat numbers.
- The world stays a fantasy mountain. What changes is how it is read.

**Signature: "Section A–A" at b2 First Fold.**
- **Promise at b0:** a cutting-plane chain line already runs through the lit window, with end marks, arrows, the
  letters A and A, and a note "Section on sheet 03". It is visible in the first 3 s, before any scroll.
- **Trigger:** entering b2 (sheet 03), at scroll 2.9 screens.
- **Phases** (as fractions of b2; the existing rest points are near 0.3 and 0.58):
  1. **Cut (0 to 0.15).** The chain line draws across the mountain at window height. This is a `cut-line` sprite,
     scaleX from 0 to 1 with a left origin, and the A marks fade in.
  2. **Lift (0.15 to 0.3).** The front of the mountain above the cut (`front-upper` sprite) lifts up and back
     (translateY −30%, rotate −4°, opacity to 0). The part below the cut (`front-lower`) drops 2%. A hatched
     `section-face` band appears along the cut. The rest at 0.3 holds the open section, the label "Section A–A",
     and the Education line.
  3. **Light (0.3 to 0.58).** The interior under the cut (`interior` sprite) is lit ember from the window outward.
     This is the palette flip, and it happens inside the cut first. The rest at 0.58 shows the interior lit.
  4. **Drop (0.58 to 1).** The camera dollies into the cut and hands over to b3's scale flip.
- **Duration:** about 1.1 screens of scroll, scrubbed, fully reversible. About 1.3 s at a normal flick.
- **Mobile:** the same four phases with portrait sprites. The cut is horizontal through the portrait mountain, the
  hatch density is lower, there are no live DOM layers, and the dolly scale is smaller.
- **Reduced motion:** a two-view sheet with no transforms. "Elevation" (the b0 mountain, small, with the cut line)
  and "Section A–A" (cut open, hatched, interior lit) stand side by side on desktop and stacked on phone. The
  section view fades in over 200 ms. This is an equivalent cue, not a stripped one.
- **Engine needs:** none beyond transform and opacity, because the mountain is baked as split sprites. The b2 rest
  points may need to shift; that change belongs to `engine-dev`.

**Palette.** Graphite (cool, outside) + ember (warm, inside) + one accent, datum yellow `#ffd23f`. The accent has
one job: the active mark (the cutting plane, the current sheet, focus).
- **Outside, b0 and b1:** graphite.
- **The cut at b2:** reveals ember.
- **b3 to b6:** ember.
- **Second Fold, b7:** flips back to graphite.
- **b8:** graphite.
- **b9:** graphite, with the ember window.

| Token | Hex | Role |
|---|---|---|
| gr-950 / gr-900 | `#0a0d10` / `#11161b` | outside ground, scrims |
| gr-700 | `#252e37` | outside mid sheets |
| gr-300 | `#a3adb7` | secondary text outside |
| em-950 | `#1a0905` | inside ground, scrims |
| em-700 | `#642412` | inside mid sheets |
| em-300 | `#ee9a66` | secondary text inside, hatch |
| drafting | `#eef1f3` | primary text |
| datum | `#ffd23f` | accent |

Token contrast (WCAG):

| Pair | Ratio |
|---|---|
| drafting on gr-900 | 16.0 |
| drafting on gr-700 | 12.1 |
| drafting on em-950 | 17.1 |
| drafting on em-700 | 10.3 |
| gr-300 on gr-900 | 8.0 |
| gr-300 on gr-700 | 6.0 |
| em-300 on em-950 | 8.7 |
| datum on gr-900 | 12.6 |
| datum on em-950 | 13.4 |
| gr-950 on datum | 13.5 |

**Type (revised after the owner asked for a better font): T1, Literata + Mona Sans.** Both are OFL variable fonts,
and neither is on impeccable's reflex list. Two voices that match the concept:
- **Literata** (a book serif with optical sizes; its display cut sharpens as it grows) for the world and the person:
  the name, headings, titles.
- **Mona Sans** for the engineer's marks and the facts: body, meta, and drawing labels set in its *wide* width, the
  way title-block lettering is wide.

| Role | Face | 390 → 1440 px | Used for |
|---|---|---|---|
| name | Literata 560, optical size auto, lh 0.95, −0.022em | 44 → 97 | b0 only |
| head | Literata 600, −0.015em | 32 → 50 | at most one per beat |
| title | Literata 600, −0.01em | 24 → 33 | role and project titles |
| body | Mona Sans 400, lh 1.55 | 16 → 17 | the facts |
| meta | Mona Sans 500, tabular | 14 → 15 | dates, organisations |
| label | Mona Sans 560, width 125%, **caps +0.12em** | 12 | the only tracked caps: annotations, field names, zone marks |
| nav | Mona Sans 540, mixed case | 15 | nav |

- **Payload:** two files, latin subsets: Literata 110 KB, Mona Sans 98 KB. In the build, `next/font` can pin the axes
  to the weights and widths actually used; measure before and after.
- **Phone:** the name moves to the dark forest at the bottom, under the leader label, clear of the moon.
- **Alternatives** (on the boards):
  - *T2, Mona Sans only:* one file, colder, more "tech product".
  - *T3, Big Shoulders + Atkinson Hyperlegible Next:* the closest to the first mockup's condensed shape, but better
    drawn.
  - *Was:* Sofia Sans Extra Condensed, the first C mockup; it reads like a generic condensed poster face.

**Layout rhythm.** Five treatments, and no two adjacent beats share one:
- **Annotation (A):** text on a leader or datum line in art space, no box.
- **Notes (N):** a numbered column.
- **Quiet (Q):** one line.
- **Title block (B):** a ruled box.
- **Schedule (S):** a ruled table without a box.

| Beat | Content | Treatment | Ambient, at most 2, each with its job |
|---|---|---|---|
| b0 Outside | name | **A**: leader from the window; the cutting plane as a promise | stars twinkle (it is night and alive); window flicker (draws the eye to the one warm point) |
| b1 Approach | About | **N**: "Notes 1. 2. 3." | cloud drift (depth cue while the camera is still) |
| b2 First Fold | Education | **Q**: one line inside the section | none: the signature runs here |
| b3 Scale flip | Experience, engineering (2 roles) | **B**: one title block per role | rising embers (show the scale of the interior) |
| b4 Inner Sun | Teaching (2 roles) | **A**: notes hung from a level line (mockup) | slow sun turn (the one moving form) |
| b5 Understory | Projects | **Q**: door, one line, count in the sentence | fireflies at the door (lead the eye to the door) |
| b6 Lantern Vault | Skills | **S**: a parts-list schedule by group | lantern sway |
| b7 Second Fold | Awards | **A**: labels on leaders to the fold crease (to a line, not to depicted objects) | whale glide (the only creature) |
| b8 Seam | Leadership (4 roles, 4 rests) | **N**: numbered notes, one per rest | none |
| b9 Window | Contact | **B**: the title block, grown from the small one that sat in every corner (mockup) | candle flicker (warm point, echoes b0) |

**Creatures.** Whale only (b7), redrawn at scene detail. The owl, heron, stag and jellyfish are cut: fewer creatures
rather than flat ones.

**Frame and gauge.**
- The torn paper frame is replaced by a drawing-sheet border: one hairline with zone letters on top (A to J, or A to E
  on phone) and sheet numbers 01 to 10 along the bottom.
- The sheet numbers are the gauge and real navigation. Hit areas are at least 44 px tall even though the strip is
  22 px.
- A small title block ("Sheet 03 / 10, First Fold") sits bottom-right and grows into the contact block at b9.
- The 404 becomes "sheet not found" on the same border (DRAFT).

**Copy (all DRAFT).**
- **About, as Notes.**
  - EN:
    1. "Electrical engineering, Universitas Indonesia, fourth semester." DRAFT
    2. "I work where hardware meets software: SCADA telemetry and alarms, automation, web platforms, demand
       forecasting." DRAFT
    3. "I have led a team of 11 analysts and a contingent of 30 scouts, and ran 3 competitions as Director of
       Events." DRAFT
  - ID:
    1. "Teknik Elektro, Universitas Indonesia, semester 4." DRAFT
    2. "Saya bekerja di pertemuan perangkat keras dan perangkat lunak: telemetri dan alarm SCADA, otomasi, platform
       web, prakiraan permintaan." DRAFT
    3. "Saya pernah memimpin tim 11 analis dan kontingen 30 Pramuka, dan menjalankan 3 lomba sebagai Direktur
       Acara." DRAFT
- **Role, as a title block.**
  - EN:
    - Role: SCADA & Automation Engineer Intern
    - Org: PT PGAS Telekomunikasi Nusantara
    - Period: Jun 2026 to Aug 2026
    - Note: "Automated telemetry collection and alarm notification across 3 platforms (Wonderware, Reliance, Zabbix)
      for national gas transmission infrastructure." DRAFT
  - ID:
    - Peran: Magang Insinyur SCADA & Otomasi
    - Periode: Jun 2026 sampai Agu 2026
    - Catatan: "Mengotomatiskan pengumpulan telemetri dan notifikasi alarm di 3 platform (Wonderware, Reliance,
      Zabbix) untuk infrastruktur transmisi gas bumi nasional." DRAFT
- **Contact, as the title block** (mockup b9).
  - EN fields: Email, LinkedIn, GitHub, CV, Drawn by (M. Fatih Zamzami), Place (Depok, West Java). Note: "Write
    about a project, a role or a course, in English or Bahasa Indonesia." DRAFT
  - ID fields: Email, LinkedIn, GitHub, CV, Digambar oleh, Tempat (Depok, Jawa Barat). Catatan: "Tulis tentang
    proyek, peran, atau mata kuliah, dalam bahasa Indonesia atau Inggris." DRAFT
  - "Drawn by" is a conceit. Cut it if it reads as costume (question 11).

**Risks, named honestly.**
- **Drawing conventions are a known trope**, and they are a tool engineers themselves use, which is exactly the rut
  impeccable warns about. I spent one of three candidates on it on purpose. The guardrails:
  - no blueprint blue;
  - no grid paper;
  - no fake dimensions or numbers;
  - every annotation carries a real fact or does not exist;
  - at most 3 annotation marks per beat.
- **Annotation overload.** The sheet border, zone marks, title block and leaders together can get busy. The phone
  border already costs 18 px top and bottom.
- **The tension between a fantasy world and drawing marks** is the point, but it only works if the art is re-baked
  well (question 8). Over the current bake, the generator's repeated towers still show through.

---

## 6. Scoring (awwwards `01-scoring.md` sheet, harsh)

The current site is scored from the screenshots. The directions are scored as **projected**: built to this spec with
the art re-baked. That is an optimistic assumption, so the rows that depend on it (craft, imagery, fps) are held
down. Nothing is measured for the directions except the contrast check below.

| Row | Current | A | B | C |
|---|---|---|---|---|
| **Design ×0.40** | | | | |
| Type system | 4 | 7 | 6 | 7.5 |
| Colour | 4 | 7 | 6 | 7 |
| Layout | 5 | 6.5 | 6.5 | 7 |
| Detail (states) | 6 | 6 | 6 | 6 |
| Consistency | 6 | 6 | 6 | 6.5 |
| Craft | 4 | 5.5 | 5.5 | 5.5 |
| *Design avg* | *4.83* | *6.33* | *6.00* | *6.58* |
| **Usability ×0.30** | | | | |
| Navigation obvious < 3 s | 6 | 7 | 6 | 7.5 |
| LCP / CLS / INP | 6 | 6 | 6 | 6 |
| 60 fps at 4x throttle | 3 | 4 | 3.5 | 4 |
| Mobile, 44 px targets | 7 | 7 | 7 | 6.5 |
| Keyboard | 7 | 7 | 7 | 7 |
| Reduced motion | 7 | 7 | 7 | 7.5 |
| Body copy readable | 6 | 7 | 7 | 7 |
| *Usability avg* | *6.00* | *6.43* | *6.21* | *6.50* |
| **Creativity ×0.20** | | | | |
| One-sentence concept, expressed | 5 | 6.5 | 6.5 | 7 |
| One signature moment | 4 | 7 | 6 | 7 |
| Interaction original | 5 | 5 | 6.5 | 6 |
| Risk serves the user | 5 | 6 | 5.5 | 6 |
| *Creativity avg* | *4.75* | *6.13* | *6.13* | *6.50* |
| **Content ×0.10** | | | | |
| Real copy with a voice | 5 | 6.5 | 6.5 | 6 |
| Original imagery, art-directed | 6 | 6 | 6 | 6 |
| Microcopy | 4 | 6 | 6 | 6.5 |
| *Content avg* | *5.00* | *6.17* | *6.17* | *6.17* |
| **Predicted total** | **5.18** | **6.30** | **6.11** | **6.50** |

Reading the table:
- No direction reaches SOTD territory (7.0+) on paper.
- The ceiling is held down by the same two rows everywhere:
  - **fps under throttle:** the open question measured 25 to 28 fps headless, and JS is 198 KB gz against a 120 KB
    budget;
  - **craft:** the re-bake has not been done.
- The concept and type work moves every direction from "not submittable" into Honorable Mention range.
- The perf work is what would move one past 7.

**Contrast of text over art, measured.** Every visible text run in each mockup was checked with the text hidden,
taking the 95th-percentile luminance of the art behind its box. Ratios are min / median.

| Mockup | Desktop | Phone |
|---|---|---|
| A b0 / b4 / b9 | 6.6 / 9.4, 6.0 / 10.3, 8.3 / 13.1 | 7.2 / 10.6, 7.0 / 12.5, 9.0 / 15.3 |
| B b0 / b5 / b9 | 6.2 / 12.4, 6.1 / 8.1, 6.5 / 13.1 | 6.3 / 12.7, 4.6 / 7.1, 6.8 / 14.2 |
| C b0 / b4 / b9 | 5.4 / 5.6, 4.5 / 7.6, 5.4 / 8.3 | 5.3 / 9.2, 5.5* / 9.1, 7.7 / 11.2 |

\* The tool reports 2.2 for the current-sheet cell. That is dark text on the yellow cell, which it misreads because
of the cell border; the computed ratio is 13.5.

The first pass failed in several places, and they were fixed before these numbers:
- the nav over bright art (as low as 1.0);
- C's sheet marks (3.5);
- the dimmed inactive "ID" (2.4);
- A's and B's phone names over the moon. The phone names now sit in the dark forest at the bottom, which is also
  the thumb zone.

Rule for the build: the nav gets a backing wherever the art behind it is bright, and every rest point is re-measured.

---

## 7. Recommendation: C, Section A–A

I expected to recommend A. The mockups and the harsh scoring changed that.

1. **C fixes the slop at its root.** Its grammar (leaders, notes, schedules, a title block) carries the facts. That
   is what replaces the nine paper cards and the stat numbers; it is not a reskin of them. In A and B, the copy
   still needs a container invented for it.
2. **Its signature is about him and is describable in one line:** "the site cuts the mountain open and labels what
   is inside." It is promised in the first 3 s at b0 (the chain line through the lit window, "Section on sheet 03")
   and paid off at b2.
3. **Its reduced-motion version is a real equivalent** (elevation and section side by side), not a crossfade.
4. **Its wayfinding is the clearest:** sheet numbers on a border read as a page index.
5. **A sits too close to the brief's own example** ("light is current"). B needs explaining and leans toward two
   known slop looks (editorial italic serif, synthwave magenta).

**What C takes from the others:**
- From A: light as the reveal. The interior under the cut lights from the window outward, which motivates the
  cool → warm flip. A's "one warm pixel at b0" discipline also carries over.
- From B: the harmonic edge function for `art/lib`. Edges get a deliberate frequency hierarchy (big slow waves on
  far sheets, small fast ones near) instead of one uniform jitter. This is the main fix for "the generator shows".

**After approval (not started).**
1. Add "Build decisions e" to `agents/decisions.md`, covering identity, palette families, type, frame and gauge,
   creatures, copy, the ambient budget, and dropped Cormorant.
2. Pilot one beat end to end on the real engine. I suggest b2 First Fold, because it holds the signature, the
   palette flip and the split-sprite question, with the b0 chain line as its promise.
3. The owner checks it in a browser. Then roll out through the AGENTS.md waves, in this order:
   - `art-director` and `art-lib` (palette families, harmonic edges, hatch);
   - `art-scene` per beat;
   - `beat-composer`;
   - the gates.

---

## 8. Declined candidates

- **Kelir / wayang shadow play.** Strong cultural image, but a weak tie to his discipline, and close to art-bible
  rule 13 ("do not recreate real religious or national symbols").
- **Contour / topographic map.** It is decoration, not his material, and the "folded map" framing was already
  dropped.
- **Forecast fan chart as the world.** It would depict a project (DemandX), and art stays world-only.
- **KRL commuter line, Depok at night.** Personal, but it says where he lives, not what he does.
- **Pawai obor (torch procession).** A religious association. Declined under the same rule.

---

## 9. Decisions for the owner

1. **Direction:** C (recommended), A, B, or a mix you name?
2. **Identity:** amend Build decisions a, "neutral fantasy; no Indonesian or EE theme required", to "a fantasy
   mountain, drawn and read by an engineer"? The art-bible bans on circuits, screens and text in the art stay.
3. **Creatures:** whale only, or keep the heron too, redrawn at scene detail?
4. **Frame:** replace the torn paper frame (Build decisions b and c) with the drawing-sheet border? Does the 404 use
   the same border?
5. **Type:** T1 (Literata + Mona Sans, recommended), T2 or T3, replacing Cormorant Garamond and Source Sans 3? Does
   the projects-lane card follow (recommended, for consistency)?
6. **Trimming:** Education becomes one quiet line at b2, with the coursework only in `<Plain>` and the CV. Are
   there other sections you want reduced to one line?
7. **Numbers:** remove the stat cards and keep numbers only inside sentences ("a class of 50", "11 analysts").
   Is there any number you want kept as a headline?
8. **Art re-bake:** re-bake every beat into the two families and fix the generator's tells (harmonic edges, varied
   towers and windows, a mountain that is not a plain triangle)? This touches `art/lib` (shared) and every
   `art/<beat>`, and it is the biggest cost in the plan.
9. **Gauge:** do the sheet numbers on the border replace the dotted lantern gauge from Build decisions c?
10. **Pilot:** b2 First Fold (the signature and the flip), or b0 alone (cheaper, but it proves less)?
11. **Voice:** keep the drawing conceit in the copy ("Notes", "Drawn by", "Sheet 03 / 10"), or keep the copy fully
    plain and leave the conceit to layout?
12. **Accent:** datum yellow as the one accent, or no accent at all (ember only)?
13. **Perf:** the signature adds about 5 sprites at b2, while the ambient budget cuts most loops. Should the open
    perf question (25 to 28 fps headless; JS 198 KB gz against 120 KB) be fixed inside this rollout or before it?
14. **Copy:** every DRAFT line is yours to rewrite. Is there any line you want gone before the pilot?
