# Decisions (single source of truth)

Everything here is **decided by the owner** unless marked *proposal*. History and reasons are in `discussion-log.md`. Anything not here is in `open-questions.md`.

## Product
| Topic | Decision |
|---|---|
| What it is | A portfolio that is **one world**, not a CV presentation. The portfolio lives *inside* the world. |
| Experience | **One continuous scroll-based experience.** No separate pages that break it. |
| Priority | **Full WOW** (cinematic, epic, like the reference aksarakala.vercel.app). |
| Content rule | Every piece of content is something that **belongs in the world**; nothing is a custom showcase. |
| Identity | World is **neutral fantasy**; no Indonesian or electrical-engineering theme required. |
| Story | **Aimless exploration**, no quest. Ending is a calm place to leave a message (contact). |
| Tone | **Epic and grand.** |

## Structure
| Topic | Decision |
|---|---|
| Lanes | **Two lanes.** Main lane = the WOW journey. Projects lane = the reverse side of the world. |
| Entering projects | **Optional.** Click/tap a fork object in the main lane. Exit returns to the exact spot. |
| Projects | **Modular**: one registry entry per project; adding one needs no engine changes. |
| Length | Main lane about **15 to 20 screens** of scroll. |
| Initial content | From the owner's CV: **8 projects** (initial chambers), 7 roles, 4 awards. See `content-inventory.md`. |

## Content
| Topic | Decision |
|---|---|
| Contact (public) | Email, LinkedIn, GitHub, CV download. **No phone number.** |
| Project order | Grouped by kind (web platforms, data/ML, hardware/automation); newest first within a group. |
| Media | **Screenshots** available. Video, live URLs and repos: not confirmed. |
| Language | **English + Indonesian, with a toggle.** |

## World and art
| Topic | Decision |
|---|---|
| World | **The Hollow Mountain**: a small night mountain that unfolds and contains a vast world; scale flips at each fold. |
| Art style | **Layered flat papercut shadowbox** (v4 style): one-colour sheets, depth from overlap and baked shadows, light through cut holes. One main technique for the whole world. |
| Colour | **Firm flip**: cool moonlit outside, warm inside, changes again at the Second Fold. |
| Inside | **Nature and ruins mixed.** |
| Creatures | **One signature creature per region.** |
| Character | **Small figure, always on screen, follows the scroll**, as a scale reference. |
| Sound | **Optional ambient, off by default**, toggle in the nav. |
| Transitions | A **vocabulary** (unfold, zoom-through, layers part, pull-back, flip); all scroll-driven and reversible. |

## Technical
| Topic | Decision |
|---|---|
| Stack | Next.js 16 + React 19 + TypeScript + Tailwind v4 (in the repo). |
| Stance | **Good + light.** WebGL not assumed; 2D/CSS first. |
| Art authoring | **Procedural by code**, owner art-directs. |
| Devices | Mid-range phone and a 4 to 5 year old laptop must be smooth; adaptive quality on weaker devices. |
| Mobile | **Full vertical (portrait) recomposition.** |
| Hosting | **Vercel, no analytics.** |

## Build decisions (owner, 2026-11-14)
These override any conflicting wording in `concept.md`, `world-hollow-mountain.md`, `content-inventory.md` and `tech-spec.md`.

| Topic | Decision |
|---|---|
| Scope | **Everything**: 10 beats, 5 creatures, traveller, projects lane with 8 projects, deep links, EN + ID, sound. |
| Art vs content | **Art is world-only.** No object, prop or room is drawn for a specific project, role, skill or award. Content is HTML styled to belong to the world (paper cards, small labels). |
| Projects lane | Reverse side of the mountain: one **generic shell scene** with identical warm lit windows, grouped in 3 districts (web, data/ML, hardware). One window per project; its content (title, role, period, summary, links, screenshots) opens on a **paper card** in HTML. No per-project art; `chamber.scene` in the Project type is dropped. "Chamber" in older docs means window + card. |
| Roles, education, skills, awards | Carried by the **small label** of each main-lane beat (HTML text). No dedicated objects in the art. |
| Traveller | **Cloaked wanderer with a staff and one small warm lantern.** Walk cycle of 4 to 6 frames plus a look-up pose. |
| Creatures | Outside = night owl/moth; Inner Sun = colossal heron; Understory = giant stag with a canopy of antlers; Lantern Vault = lantern jellyfish/ray; Second Fold = **giant paper whale**. |
| Interaction | **Atmosphere only**: scroll, subtle pointer/gyro parallax, hover glow on forks. No mini-interactions. |
| Fork object | **One consistent shape**: a paper door/flap in the cavern wall with warm light leaking from its seam and a slow pulse. Real focusable button. |
| Copy | Agents draft **EN and ID** for every string including the big cinematic lines; the toggle switches everything. Owner edits `src/content/` afterwards. |
| Sound | Ambient from **open-licence sources (CC0 preferred)**, downloaded without per-file approval; source, author and licence recorded in `public/audio/CREDITS.md`. Off by default. |
| Routing | `/[lang]` (`en`, `id`) statically generated, `/[lang]/p/[id]` for project deep links, `/` redirects by `Accept-Language`. |
| Spikes | No throwaway spikes. **Beats 0 to 3 are the pilot** on the real engine (covers S1, S2, S3, S5); S4 (lane flip and exact return) is covered by engine tests. The other beats start only after the pilot passes in a browser. |
| Dev dependencies | `sharp`, `clipper2-ts`, `simplex-noise`, `svgpath`, `tsx`, `vitest` (dev-only). No GSAP, Lenis, three or zustand. |

## Build decisions b (owner, 2026-11-14, later the same day)
These override everything above where they conflict.

| Topic | Decision |
|---|---|
| Character | **No traveller.** No small figure anywhere. The giant creatures stay, redrawn larger and more detailed. The world must read as grand. |
| Art density | Still procedural by code, but **dense**: 14 to 16 layers per beat, no empty region over about 20% of the canvas, three depth planes each with small detail, scale cues (tiny architecture against huge forms), stacked-sheet depth. Paper grain is a CSS overlay, not baked. |
| Paper frame | **Layered paper frame on the screen edges**, always on screen: 3 to 4 nested torn-edge sheets with shadows, tinted per beat. |
| Transitions | Camera travels **through** the layers (per-layer dolly) and through a per-beat "gate" aperture whose sheets part; no plain cross-fades (except reduced motion). |
| Copy | **Portfolio first.** Each beat's big text is a plain section heading (name, About, Education, Experience, Projects, Skills, Awards, Leadership, Contact) and the facts are the main text. No cinematic/poetic lines. |
| Projects lane | Still a separate lane behind the door, but a **multi-scene scroll**: shell exterior intro, then one district beat per group (web, data/ML, hardware); project cards arrive inline on scroll, no dialog. Main lane has a Projects beat listing all projects, and the nav has a Projects button. Art stays world-only. |

## Build decisions c (owner, 2026-11-16)
Design pass "award level". These override everything above where they conflict.

| Topic | Decision |
|---|---|
| Length | Main lane **at most 20 screens** (hard cap), projects lane **at most 10**. Replaces "15 to 20" as a soft range. |
| Idle motion | **Idle motion is atmosphere.** Ambient loops that run without scrolling (stars, lanterns, leaves, creatures, window flicker) are allowed. Still no mini-games or click interactions in the scene. Off under `prefers-reduced-motion`. Desktop (`high` quality): full set, including art layers lifted out of the canvas as DOM "live" layers. Touch / `low` quality: a CSS-overlay-only subset (twinkle, snow, fireflies, flicker; no live layers, at most about 30 particles per beat). |
| Frame | Stays on screen but thinner: visible thickness **at most 24 px** per side at 1280 px, **at most 14 px** on phone; torn layered look kept. |
| On-screen copy | The main lane shows a **trimmed role**: kicker, period, title, organisation, **one** headline stat (the role's first stat), **one** line (its first point), and the project link if there is one. Full facts stay in `src/content/` and are still rendered in full by `<Plain>` (screen readers, no-JS), on the project cards and in the CV. |
| Opening | A short **opening sequence** (at most 2.5 s, never blocks scrolling, skipped under reduced motion, when loaded off the top, and on deep links) and an in-world **scroll cue** ("Scroll" / "Gulir") at the bottom of beat 0. |
| Wayfinding | A **section gauge** (dotted line into the mountain, one tick per section, lantern at the current position) that is real navigation; districts in the projects lane. |
| Typography | Body font **Source Sans 3**; display **Cormorant Garamond 600** over art. Five type tokens in `globals.css` `@theme`; minimum 16 px body and 12 px labels over art. |

## Build decisions d (owner, 2026-12-12)
Awwwards-rubric audit fixes. These override everything above where they conflict.

| Topic | Decision |
|---|---|
| Opening | The **name is lit first** (it is the largest paint): it rises from frame one, then the world settles in front of it. Keeps LCP near the first intro frame. |
| Section headings | Headings set behind a sheet must still **read whole**: no letter fully hidden. Where a portrait label cannot sit clear of the art (About, Contact), it is pinned **in front**. |
| Projects beat | The firefly 8 and the big **Projects** heading carry the count; no second small "projects" word. |
| Skills (desktop) | Floating words stay, one size step larger than the paper-card sizes (lead tier at least 20 px). |
| Tap targets | Every control in the stage is **at least 44 px tall** (gauge ticks, contact links), whatever its visual size. |
| 404 | `app/global-not-found.tsx`: the b0 night mountain as a still, with a bilingual paper note and links to `/en` and `/id`. |

## Build decisions e (owner, 2026-12-13)
Redesign: **Direction C, "Section A–A"**, with type **T1**. Full proposal, boards and scoring: `agents/redesign/concept.md` §5 to §7.
These override everything above where they conflict. Rows marked *default* follow the concept's recommendation where the owner has
not answered yet (`concept.md` §9); the owner may override them.

| Topic | Decision |
|---|---|
| Direction | **Section A–A**: the Hollow Mountain drawn by an engineer. The site cuts the mountain open on a section line and labels what is inside. The world stays a fantasy mountain; what changes is how it is read. |
| Identity | Replaces "neutral fantasy": **a fantasy mountain, drawn and read by an engineer.** The art-bible bans on circuits, screens and text in the art stay. Drawing marks (cut lines, leaders, labels) are HTML/SVG overlays, never baked. |
| Palette | Two families plus one accent. **Graphite** outside: gr-950 `#0a0d10`, gr-900 `#11161b`, gr-800 `#1a2128`, gr-700 `#252e37`, gr-600 `#36424d`, gr-500 `#55626e`, gr-400 `#7b8794`, gr-300 `#a3adb7`, gr-200 `#c8d0d7`, gr-100 `#e6eaee`. **Ember** inside: em-950 `#1a0905`, em-900 `#2b110a`, em-800 `#45190d`, em-700 `#642412`, em-600 `#883318`, em-500 `#b0461f`, em-400 `#d8683a`, em-300 `#ee9a66`, em-200 `#f7c7a4`, em-100 `#fce8d8`. Text `drafting #eef1f3`. **Datum yellow `#ffd23f`** has one job: the active mark (cutting plane, current sheet, focus). Graphite at b0 and b1; the cut at b2 reveals ember; b3 to b6 ember; flip back to graphite at b7; b8 graphite; b9 graphite with the ember window. Replaces the `night` / `fold` / `hall` blues and golds in `art-bible.md` as beats are re-baked. |
| Type | **T1**: **Literata** (variable, optical size) for name, head and title; **Mona Sans** (variable, width axis) for body, meta, label and nav. Replaces Cormorant Garamond and Source Sans 3. Roles: name 44→97 px, head 32→50, title 24→33, body 16→17, meta 14→15 (tabular), label 12 px set wide (125%) in caps +0.12em, nav 15. **Tracked caps only in the label role.** No display italics. |
| Signature | **Section A–A at b2 First Fold.** Cut (a datum chain line draws across the mountain at window height), Lift (the front above the cut lifts away; the cut rock shows as a hatched section), Light (the interior lights ember from the window outward: the palette flip), Drop (dolly into the cut, hand over to b3). Scrubbed and reversible. **b0 carries the promise**: the chain line through the lit window with the note "Section on sheet 03". |
| Reduced motion (b2) | Transforms freeze before the lift, so the same reveal happens by opacity alone: the cut line appears whole, the front fades, the hatched section and the lit interior fade in. (The concept's side-by-side two-view sheet is not built; see `open-questions.md`.) |
| Layout | Five treatments, no two adjacent beats alike: Annotation, Notes, Quiet, Title block, Schedule. Map: b0 A, b1 N, b2 Q, b3 B, b4 A, b5 Q, b6 S, b7 A, b8 N, b9 B. **At most 2 ambient effects per beat**, each with a job (`concept.md` §5). |
| Numbers | *default* No stat cards: numbers only inside sentences. |
| Trimming | *default* Education is one quiet line at b2; the coursework stays in `<Plain>` and the CV. |
| Creatures | *default* **Whale only** (b7), redrawn at scene detail. Owl-moth, heron, stag and jellyfish are cut. |
| Frame and gauge | *default* A **drawing-sheet border** (zone letters on top, sheet numbers 01 to 10 along the bottom as the gauge and real navigation, hit areas at least 44 px) replaces the torn paper frame and the lantern gauge. A small title block bottom-right grows into the b9 contact block. The 404 becomes "sheet not found" on the same border. |
| Art | *default* Re-bake every beat into the two families; edges get a **harmonic** frequency hierarchy (big slow waves far, small fast ones near) instead of uniform jitter; vary towers and windows. Hatching marks cut rock (section convention). |
| Copy | Every new line is **DRAFT** for the owner to edit. Voice keeps the drawing conceit (*default*: "Section A–A", "Sheet 03 / 10", "Notes"). |
| Pilot | **b2 First Fold** end to end on the real engine, with the b0 promise and the T1 type site-wide. The owner checks it in a browser before the rollout waves. Frame, gauge and the other beats keep their current art until then. |
| Kept | Engine, lanes, deep links, reduced-motion parity, no-JS `<Plain>`, EN/ID, keyboard and focus, 44 px targets, the 404, the LCP fix (name lit first), CLS 0, the b0 hero (night mountain, one lit window), the project-card design. No GSAP, Lenis or three. No phone number. |

## Superseded (do not use)
- Traveller / small always-on-screen figure; cinematic story lines as the main copy; projects lane as one static shell scene with dialog cards. Replaced by Build decisions b.
- Projects as diegetic chambers with their own objects/panels; experience, skills and awards as places or objects in the scene (the "first mapping ideas" in `content-inventory.md`). Replaced by cards and labels, see Build decisions.
- Paper River v4 world and its fixed shadowbox frame, step-based glides, hung tags and cards (kept only as an art-style reference).
- "Folded map" framing, "ink draws the world", "geography = folds", "each region a different paper craft". Dropped during discussion.
