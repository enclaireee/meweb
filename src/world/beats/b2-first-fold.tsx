'use client';
// b2: "Section A–A", the signature of Direction C (Build decisions e). The mountain is cut on a horizontal plane
// through the lit window and opened, scrubbed by the scroll and fully reversible:
//  1. Cut   a datum chain line draws across the mountain at window height (CSS on --t, transform only);
//  2. Lift  the front above the cut lifts up and back and fades, showing the hatched section and the dark hollow;
//  3. Light the interior lights ember from the window outward (the palette flip happens inside the cut first);
//  4. Drop  the shared dive into the window hands over to b3.
// Reduced motion: transforms freeze at STILL (before the lift, everything neutral), so the same reveal happens by
// opacity alone: the front fades, the hatch and the lit interior come up.
// Text (Quiet): the view's title, the heading and one line. The coursework stays in <Plain> and the CV.
import type { BeatDef, Comp, CompositionDef, Keyframe, OverlayDef, Track } from '@/engine';
import { beats, scenes } from '@/content';
import manifest from '../../../public/art/b2-first-fold/manifest.json';
import { CutLine } from '../Drawing';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { merge, onLayer, world } from '../transitions';

const SCREENS = 2;
const s = scenes.b2;

// Phases in local t. The gates are open at 0.15 (transitions.ts OPEN); the dive runs 0.7 to 0.925.
const CUT: [number, number] = [0.12, 0.22];
const LIFT: [number, number] = [0.24, 0.36];
const LIGHT: [number, number] = [0.42, 0.57];
const TXT = { a: 0.3, d: 0.05, w: 0.34 }; // in with the lift, out before the dive
const STILL = 0.2;

// Geometry from art/b2-first-fold/build.ts (design px): the window centre (the cut height and the dive point), the
// cut line's ends, and how far the lid lifts (about 30% of its height).
type Geo = { win: [number, number]; x0: number; x1: number; lift: number; k: number; box: { x: number; y: number; w: number; h: number } };
const GEO: Record<Comp, Geo> = {
  desktop: { win: [1040, 600], x0: 560, x1: 1520, lift: -150, k: 1, box: { x: 480, y: 520, w: 1120, h: 180 } },
  portrait: { win: [615, 968], x0: 265, x1: 905, lift: -215, k: 1.6, box: { x: 100, y: 880, w: 900, h: 240 } },
};

/** Ids of the layers that make up the cut mountain: one dolly and one parallax for all of them, so the cut stays shut. */
const BODY = ['interior', 'interior-lit', 'glow', 'section', 'front-lower', 'front-upper'];

function compose(c: Comp): Pick<CompositionDef, 'group' | 'groupOrigin' | 'layers'> {
  const g = GEO[c];
  const id = (n: string) => manifest.compositions[c].layers.find((l) => l.id === n || l.id === `${n}-p`)?.id ?? n;
  const lid: Track = [
    { at: LIFT[0], y: 0, rotate: 0 },
    { at: LIFT[1], y: g.lift, rotate: -4, ease: 'inOut' },
    { at: LIFT[0] + 0.03, opacity: 1 },
    { at: LIFT[1], opacity: 0, ease: 'in' },
  ];
  const lit: Track = [{ at: LIGHT[0] + 0.03, opacity: 0 }, { at: LIGHT[1], opacity: 1, ease: 'inOut' }];
  const glowOp: Track = [{ at: LIGHT[0], opacity: 0 }, { at: LIGHT[0] + 0.08, opacity: 1, ease: 'out' }];
  // Grows from the window while it fades in. It shrinks back to its start size only while hidden (before LIGHT), so
  // under reduced motion (frozen at STILL) it is full size.
  const glowScale: Keyframe[] = [{ at: STILL, scale: 1 }, { at: LIGHT[0], scale: 0.3 }, { at: LIGHT[1] - 0.03, scale: 1, ease: 'out' }];
  const out = world(manifest, c, SCREENS, {
    focus: g.win,
    close: c === 'desktop' ? 430 : 260,
    extra: {
      [id('front-upper')]: { origin: '0% 100%', track: lid },
      [id('interior-lit')]: { track: lit },
      [id('glow')]: { track: glowOp },
    },
  });
  // Lock the mountain's pieces together: the dolly scale and parallax of the reference piece for all of them.
  const L = out.layers!;
  const ref = L[id('front-lower')]!;
  const dolly = ref.track?.filter((k) => k.scale !== undefined) ?? [];
  for (const n of BODY) {
    const l = L[id(n)];
    if (!l || l === ref) continue;
    const own = l.track?.filter((k) => k.scale === undefined) ?? [];
    l.track = merge(own, n === 'glow' ? glowScale : dolly);
    l.parallax = ref.parallax;
  }
  return out;
}

const desktop = compose('desktop');
const portrait = compose('portrait');

/** The cutting plane, drawn with the scroll. It leaves with the lid. */
const cutT: Track = [{ at: CUT[0] - 0.02, opacity: 0 }, { at: CUT[0], opacity: 1 }, { at: LIFT[0] + 0.04, opacity: 1 }, { at: LIFT[1], opacity: 0 }];
function cut(c: Comp, comp: typeof desktop): OverlayDef {
  const g = GEO[c];
  const b = g.box;
  const node = (
    <svg aria-hidden className="dwg size-full" viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}>
      <CutLine x0={g.x0} x1={g.x1} y={g.win[1]} k={g.k} draw={CUT} />
    </svg>
  );
  return onLayer(comp, manifest.compositions[c].layers.find((l) => l.id.startsWith('front-lower'))!.id, b, node, { track: cutT });
}

/** Quiet: the view's title (the payoff of the b0 note), the heading, one line. */
function Title() {
  const t = useT();
  return (
    <div aria-hidden className="beat-text grid text-drafting">
      <At a={TXT.a} d={TXT.d} w={TXT.w} k="one" className="col-start-1 row-start-1 flex flex-col">
        <Ln i={0}>
          <span className="role-label flex items-center gap-3 text-gr-200">
            <span className="h-0.5 w-6 shrink-0 bg-datum" />
            {t(s.section)}
          </span>
        </Ln>
        <Ln i={1}><span className="role-head block pt-3">{t(beats['b2-first-fold'].line)}</span></Ln>
        <Ln i={2}><span className="role-body block pt-3 text-pretty">{t(s.degree)}, {s.school}</span></Ln>
        <Ln i={3}><span className="role-meta block pt-1 text-gr-300">{t(s.period)}</span></Ln>
      </At>
    </div>
  );
}
const title = <Title />;

export const b2FirstFold: BeatDef = {
  slug: 'b2-first-fold',
  screens: SCREENS,
  still: STILL,
  rests: [0.4, 0.6], // the open section, then the lit interior
  manifest,
  desktop: {
    ...desktop,
    overlays: [cut('desktop', desktop), { node: title, className: 'left-[6vw] top-[15vh] w-[min(30vw,28rem)]' }],
  },
  portrait: {
    ...portrait,
    overlays: [cut('portrait', portrait), { node: title, className: 'left-[7vw] right-[7vw] bottom-[7svh]' }],
  },
};
