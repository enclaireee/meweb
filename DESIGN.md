---
name: Muhammad Fatih Zamzami — The Floating Paper Archipelago
description: A pure-art Ghibli/storybook 2.5D cut-paper world of six suspended sky-islands driven by a multi-axis camera engine and diegetic scene objects.
colors:
  sky-day-top: "#5f9bc0"
  sky-day-mid: "#8abbd1"
  sky-day-bottom: "#dceae8"
  conservatory-deep: "#182e30"
  conservatory-mid: "#2b4d4b"
  golden-top: "#c99c68"
  golden-mid: "#e8c186"
  golden-bottom: "#f7ddb0"
  dusk-top: "#452c4a"
  dusk-mid: "#6d445d"
  dusk-bottom: "#a8635a"
  scriptorium-wall: "#2e221d"
  scriptorium-brass: "#c8995c"
  night-top: "#0f1d33"
  night-mid: "#172a45"
  night-bottom: "#1d3452"
  cotton: "#f6efe0"
  vellum: "#ece0c9"
  kraft: "#e2d2b6"
  linen: "#eae4d5"
  ink: "#12212b"
  ink-body: "#1e3039"
  ochre: "#8c4f1d"
  amber-glow: "#f3ba63"
  wax-crimson: "#a33b2a"
typography:
  display:
    fontFamily: "Bitter, Georgia, serif"
    fontSize: "clamp(2.4rem, 5.2vw, 4.75rem)"
    fontWeight: 700
    lineHeight: 0.94
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Karla, 'Segoe UI', system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.72
---

# Design System: The Floating Paper Archipelago

## Creative North Star
**Pure World, Art First.** Instead of standard web sections framed by decorative paper borders, the portfolio *is* a continuous Ghibli/storybook 2.5D cut-paper world — six suspended sky-islands drifting through a seamless coastal day-to-night sky. World art stays 100% pure storybook craft; portfolio content lives exclusively on physical **diegetic paper objects** placed naturally inside each scene and unfolding 300gsm cotton folios.

## Six Sky-Island Scenes & Multi-Axis Camera Choreography
Desktop (`>= 1024px`) runs inside one locked `100svh` 2.5D shadowbox stage (`1400vh` scroll track) with a non-linear magnetic breathing curve (zero scrollbar hijacking, zero WebGL, `<= 2` active scenes composited simultaneously, 0% idle GPU):

1. **Cloud Quay (`CloudQuayScene.tsx`) — Opening Arrival & Craftsman's Field Journal:** Sunlit cumulus clouds, distant sky-island silhouettes, soaring swallows, moored origami airship, and a physical Field Journal on the timber quay that unfolds in foreground Z-depth to present About before plunging forward through parting clouds.
2. **Hanging Conservatory (`ConservatoryScene.tsx`) — Selected Work:** Vine-draped stone portal pillars & high-clearance glasshouse vault staging 8 depth-staggered suspended exhibition frames along a sweeping 2.5D curved arc, filtered by 4 wax-seal silk ribbons (`All`, `Web`, `Data & ML`, `Hardware`), banking laterally right on exit.
3. **Windmill Terraces (`WindmillTerracesScene.tsx`) — Experience:** Wide golden-afternoon chain of 4 floating meadow islets linked by rope suspension bridges, turning cut-paper windmills, and 4 weathered wooden Waystone Signposts planted physically into the grass.
4. **Twilight Lantern Bridge (`LanternBridgeScene.tsx`) — Leadership & Recognition:** Arched dusk stone-and-timber sky-bridge strung with 4 velocity-swinging pleated washi lanterns (with dangling role slips) plus a gilded Festival Honor Banner for the 4 awards, exiting via forward Z-push through an illuminated rose window.
5. **Clockwork Scriptorium (`ScriptoriumScene.tsx`) — Skills & Education:** Candlelit timber study with turning brass clockwork gears framed inside an elevated circular leaded-glass skylight above an embossed Vellum Education Charter and 4 staggered hand-torn archival paper stock swatches (`Cotton`, `Vellum`, `Kraft`, `Linen`), ascending skyward through the oculus.
6. **Moonlit Observatory Spire (`ObservatorySpireScene.tsx`) — Contact Finale:** Deep indigo starlit coastal night with a rising 300gsm golden lune crescent moon ringed by counter-rotating brass astrolabe halos, a moonlit stone balcony with telescope and signal lantern, an open wax-sealed cotton letter with copy stamp, a brass-eyelet CV luggage tag, and celestial link tokens.

## Navigation & Portrait Mobile Adaptation
- **Top Sky-Compass Header (`SkyCompassHeader.tsx`):** A whisper-minimal horizon compass ruler with gliding degree ticks, clickable island bearings, `EN / ID` toggle, and `CV` slip — zero extra drawers or floating HUD clutter.
- **Portrait Diorama Mobile (`< 1024px`) & Reduced Motion:** Re-composes every sky-island vertically as true portrait diorama scenes with tappable scene objects, sculpted floating rock ledges under waystones, and bottom-sheet unfolding paper folios (`PaperFolioOverlay.tsx`).
