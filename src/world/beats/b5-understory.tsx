'use client';
// b5: the understory (Direction C, "Section A–A"). Choreography from ../transitions.
// Hero scroll motion: leaf curtains (`curtain-mid-l/r`) part to reveal the stone arch and the glowing fork door.
// Treatment (Quiet): Projects heading, one sentence carrying the count (`scenes.b5.door`), and the CTA in the calm
// zone (desktop right, portrait bottom), plus the real focusable button over `fork-door`. Stag and hint removed.
// Ambient (at most 2, concept §5): (1) fireflies twinkling strictly around the door; (2) slow door-glow pulse.
import type { CSSProperties } from 'react';
import { enterLane, type BeatDef, type Comp, type Keyframe, type LayerDef, type Rect, type Track } from '@/engine';
import { beats, scenes, ui } from '@/content';
import manifest from '../../../public/art/b5-understory/manifest.json';
import { Particles } from '../Ambient';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { onLayer, world } from '../transitions';

const SCREENS = 1.9;

// Quiet block enters as the leaf curtains finish parting (t 0.30) and leaves before the dive deepens (t 0.684).
// Single rest and reduced-motion still sit mid-clearing, with the door, fireflies and copy fully revealed.
const TXT = { a: 0.22, d: 0.05, w: 0.43 };
const REST = 0.46;

/** Overlay visibility window: engine hides opacity-0 overlays (`visibility: hidden`), keeping buttons unfocusable off-beat. */
const shown = (a: number, b: number): Keyframe[] => [
  { at: a - 0.012, opacity: 0 },
  { at: a, opacity: 1 },
  { at: b + 0.055, opacity: 1 },
  { at: b + 0.065, opacity: 0 },
];
const textT = shown(TXT.a, TXT.a + TXT.w);
// Door button arrives as the left curtain clears the doorway and stays reachable until the dive completes.
const arrive: Track = [{ at: 0.18, opacity: 0 }, { at: 0.28, opacity: 1, ease: 'out' }, { at: 0.86, opacity: 1 }, { at: 0.93, opacity: 0 }];
const fliesT: Track = [{ at: 0.18, opacity: 0 }, { at: 0.3, opacity: 1, ease: 'out' }, { at: 0.72, opacity: 1 }, { at: 0.82, opacity: 0 }];

/** Quiet (Direction C): heading, one line with the project count, and a crisp hairline CTA to enter the projects lane. */
function QuietBlock() {
  const t = useT();
  return (
    <div className="beat-text grid text-drafting">
      <At a={TXT.a} d={TXT.d} w={TXT.w} k="one" className="col-start-1 row-start-1 flex flex-col items-start">
        <Ln i={0}>
          <span aria-hidden className="role-head block text-drafting">
            {t(beats['b5-understory'].line)}
          </span>
        </Ln>
        <Ln i={1}>
          <span aria-hidden className="role-body block pt-3 text-pretty text-drafting">
            {t(scenes.b5.door)}
          </span>
        </Ln>
        <Ln i={2} className="mt-4">
          <span className="inline-block py-1.5">
            <button
              type="button"
              onClick={() => enterLane('projects')}
              className="group pointer-events-auto inline-flex min-h-11 cursor-pointer items-center gap-3 border border-drafting/35 bg-em-950/75 px-4 py-2 role-nav text-drafting transition-colors duration-150 hover:border-drafting/75 hover:bg-em-700/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-datum motion-reduce:transition-none"
            >
              <span>{t(scenes.b5.cta)}</span>
              <span aria-hidden className="text-em-200 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">
                →
              </span>
            </button>
          </span>
        </Ln>
      </At>
    </div>
  );
}
const text = <QuietBlock />;

/** Real focusable `<button>` pinned over the baked `fork-door` doorway. */
function Door() {
  const t = useT();
  return (
    <button
      type="button"
      aria-label={t(ui.nav.enterProjects)}
      onClick={() => enterLane('projects')}
      className="absolute inset-0 min-h-11 min-w-11 cursor-pointer rounded-t-full transition-shadow duration-200 hover:shadow-[0_0_40px_12px_rgb(247_199_164/0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-datum motion-reduce:transition-none"
    />
  );
}
const door = <Door />;

// AMB 1: fireflies twinkling strictly inside the baked `fireflies` / `fireflies-p` region around the door.
const doorFlies = <Particles sprite="mote" kind="twinkle" n={9} seed={7} size={[1.8, 3.0]} dur={[2.6, 4.8]} lite />;

// Hero: the inner leaf curtains part open after the gates.
const part = (dx: number): LayerDef['track'] => [{ at: 0.1, x: dx }, { at: 0.3, x: 0, ease: 'inOut' }];
const extra: Record<string, LayerDef> = {
  'curtain-mid-l': { track: part(520) },
  'curtain-mid-r': { track: part(-420) },
  'curtain-mid-l-p': { track: part(300) },
  'curtain-mid-r-p': { track: part(-260) },
  // AMB 2: slow warm pulse on the door glow (the decided affordance).
  'fork-glow': {
    live: {
      className: 'amb-glow-c',
      style: { '--amb-dur': '3.6s', '--amb-lo': '0.58' } as CSSProperties,
    },
  },
};

// Gates close less than the default so the forest stays visible between them (they never meet).
const comp = (c: Comp, focus: [number, number], close: number) => world(manifest, c, SCREENS, { focus, close, extra });
const desktop = comp('desktop', [820, 650], 440);
const portrait = comp('portrait', [580, 800], 90);

const DOOR_RECT: Record<Comp, Rect> = {
  desktop: { x: 446, y: 590, w: 96, h: 160 },
  portrait: { x: 250, y: 790, w: 90, h: 150 },
};
const FLIES_RECT: Record<Comp, Rect> = {
  desktop: { x: 328, y: 508, w: 394, h: 238 },
  portrait: { x: 206, y: 726, w: 443, h: 201 },
};

export const b5Understory: BeatDef = {
  slug: 'b5-understory',
  screens: SCREENS,
  still: REST,
  rests: [REST],
  manifest,
  // Calm zone: right forest wall on desktop (clear of top nav and bottom-right TitleBlock); lower undergrowth on portrait.
  desktop: {
    ...desktop,
    overlays: [
      onLayer(desktop, 'fireflies', FLIES_RECT.desktop, doorFlies, { track: fliesT, className: 'pointer-events-none' }),
      onLayer(desktop, 'fork-door', DOOR_RECT.desktop, door, { track: arrive }),
      { node: text, className: 'pointer-events-none right-[5.5vw] top-[clamp(6rem,24vh,15rem)] w-[min(34vw,26rem)]', track: textT },
    ],
  },
  portrait: {
    ...portrait,
    overlays: [
      onLayer(portrait, 'fireflies-p', FLIES_RECT.portrait, doorFlies, { track: fliesT, className: 'pointer-events-none' }),
      onLayer(portrait, 'fork-door', DOOR_RECT.portrait, door, { track: arrive }),
      { node: text, className: 'pointer-events-none left-[6vw] right-[6vw] bottom-[max(4rem,8svh)] max-w-[34rem]', track: textT },
    ],
  },
};
