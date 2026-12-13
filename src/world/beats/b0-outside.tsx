'use client';
// b0: the mountain outside, at night. Choreography comes from ../transitions (dolly toward the window,
// dive into it at the end). Hero: the mist drifts apart and the one warm window ignites.
// Text: the name set huge behind the far ridge (the ridge and mist pass over it); a leader from the window to the
// label, and the cutting plane A–A through the window (the promise of the b2 section).
// Opening (intro, 2.3 s): dark stage, the name rises first, the moon rises in, the sheets settle front to back in
// front of the name, then the label and one soft pulse of the window light. Idle: stars twinkle, the mist drifts, the window flickers.
import type { CSSProperties } from 'react';
import type { BeatDef, Comp, LayerDef, Track } from '@/engine';
import { scenes } from '@/content';
import manifest from '../../../public/art/b0-outside/manifest.json';
import owlMoth from '../../../public/art/creatures/owl-moth/manifest.json';
import { Particles } from '../Ambient';
import { Creature } from '../Creature';
import { CutLine, DATUM, Leader } from '../Drawing';
import { useT } from '../lang';
import { onLayer, world } from '../transitions';

const SCREENS = 1.5;
const INTRO_MS = 2300;
const moth = <Creature sheet={owlMoth} ms={700} />;
const s = scenes.b0;

// "Fatih" is the hero word; "Muhammad" and "Zamzami" are small kickers above it and below its right end
// (the -mr cancels the trailing letter-spacing so the last letter lines up with the H).
// Portrait gets bigger kickers (in cqw) because its container renders far narrower on a phone.
const kicker = 'tracking-[0.5em] uppercase opacity-90 [text-shadow:0_1px_6px_rgb(0_0_0/0.7)]';
const nameNode = (k: string, big: string) => (
  <div aria-hidden className="@container flex h-full flex-col justify-end text-[#ece4d2]">
    <div className="flex w-fit flex-col">
      <p className={`pl-[0.4cqw] ${k} ${kicker}`}>{s.first}</p>
      <p className={`font-display ${big} leading-[0.8] tracking-[0.01em] uppercase`}>{s.given}</p>
      <p className={`self-end -mr-[0.5em] ${k} ${kicker}`}>{s.last}</p>
    </div>
  </div>
);
const name = nameNode('text-[2.4cqw] my-[0.6cqw]', 'text-[28cqw]');
const nameP = nameNode('text-[4.6cqw] my-[1.2cqw]', 'text-[31cqw]');
// Annotation (Build decisions e): a leader from the lit window to the label, and the cutting plane A–A through the
// window with its note, the promise that the mountain is cut open on sheet 03 (b2). Design px of each composition.
function Marks({ portrait }: { portrait?: boolean }) {
  const t = useT();
  const lines = t(s.label).split('\n');
  return portrait ? (
    <svg aria-hidden className="dwg size-full" viewBox="100 700 880 620">
      <CutLine x0={250} x1={880} y={836} k={1.6} />
      <Leader from={[560, 836]} knee={[300, 1110]} to={150} k={1.7} size={17.6} lines={lines} below />
      <text x={150} y={1290} fontSize={26} fill={DATUM} strokeWidth={5}>{t(s.promise)}</text>
    </svg>
  ) : (
    <svg aria-hidden className="dwg size-full" viewBox="580 400 1100 280">
      <CutLine x0={880} x1={1576} y={558} />
      <text x={1556} y={536} fontSize={19} fill="#e6eaee" textAnchor="end" strokeWidth={4}>{t(s.promise)}</text>
      <Leader from={[1262, 558]} knee={[1150, 470]} to={610} lines={lines} />
    </svg>
  );
}
const marks = <Marks />;
const marksP = <Marks portrait />;

// ---- opening sequence: intro progress u = elapsed / INTRO_MS ----
const settle = (a: number, y: number, x = 0, d = 0.2): Track => [
  { at: a, x, y, scale: 1.02, opacity: 0 },
  { at: a + d, x: 0, y: 0, scale: 1, opacity: 1, ease: 'out' },
];
const fade = (a: number, b: number, y = 0): Track => [{ at: a, y, opacity: 0 }, { at: b, y: 0, opacity: 1, ease: 'out' }];
// Front to back, one after another. '-p' ids are the portrait twins.
const SHEETS = ['gate-l', 'gate-r', 'near-hill', 'forest-mid', 'shafts', 'valley', 'mountain', 'mist-far', 'mountain-back', 'range-mid', 'range-far', 'clouds-far'];
const NO_P = new Set(['gate-l', 'gate-r', 'mist-far', 'mountain', 'mountain-back', 'moon', 'window-glow']);
const introFor = (c: Comp): Record<string, LayerDef> => {
  const id = (n: string) => (c === 'portrait' && !NO_P.has(n) ? `${n}-p` : n);
  const out: Record<string, LayerDef> = {};
  SHEETS.forEach((n, i) => {
    const gate = n.startsWith('gate');
    out[id(n)] = { intro: settle(0.18 + i * 0.04, gate ? 0 : 36, gate ? (n === 'gate-l' ? -160 : 160) : 0) };
  });
  out[id('sky')] = { intro: fade(0, 0.22) };
  out[id('moon')] = { intro: [{ at: 0.04, y: 70, opacity: 0 }, { at: 0.4, y: 0, opacity: 1, ease: 'out' }] };
  return out;
};
// The window light is lit from the first frame, then pulses once as the label arrives (scroll and intro).
const glowT: Track = [
  { at: 0, opacity: 0.88, scale: 1 },
  { at: 0.06, opacity: 1, scale: 1.15, ease: 'out' },
  { at: 0.16, opacity: 0.94, scale: 1, ease: 'inOut' },
];
const glowIntro: Track = [
  { at: 0.5, opacity: 0 }, { at: 0.74, opacity: 0.6, ease: 'out' },
  { at: 0.88, opacity: 1, scale: 1.15, ease: 'out' }, { at: 1, opacity: 1, scale: 1, ease: 'inOut' },
];
const comp = (c: Comp, focus: [number, number]) => {
  const i = introFor(c);
  const live: Record<string, Partial<LayerDef>> = {
    'window-glow': { live: { className: 'amb-flicker-c', style: { '--amb-dur': '3.1s' } as CSSProperties }, track: glowT, intro: glowIntro },
    'mist-far': { live: { className: 'amb-drift-c', style: { '--amb-dur': '26s', '--amb-x': '90px' } as CSSProperties }, track: [{ at: 0, x: 0, opacity: 1 }, { at: 0.6, x: -220, opacity: 0.35, ease: 'inOut' }] },
  };
  for (const [k, v] of Object.entries(live)) i[k] = { ...i[k], ...v };
  return world(manifest, c, SCREENS, { focus, first: true, close: c === 'desktop' ? 520 : 300, extra: { ...i, dust: { highOnly: true }, 'dust-p': { highOnly: true } } });
};
const desktop = comp('desktop', [1262, 560]);
const portrait = comp('portrait', [556, 830]);
// Name is there on arrival and sinks away before the dive; the label is lit from the start and leaves with it.
const nameT: Track = [{ at: 0, opacity: 1 }, { at: 0.3, opacity: 1, y: 0 }, { at: 0.44, opacity: 1, y: 60, ease: 'in' }, { at: 0.445, opacity: 0, y: 60 }];
const labelT: Track = [{ at: 0, opacity: 1, y: 0 }, { at: 0.32, opacity: 1, y: 0 }, { at: 0.42, opacity: 1, y: -30, ease: 'in' }, { at: 0.4202, opacity: 0, y: -30 }];
// The name is the first thing lit (it is the page's largest paint): it rises out of the dark from frame one, and the
// sheets then settle in front of it.
const nameIntro: Track = [{ at: 0, y: 40, opacity: 0 }, { at: 0.28, y: 0, opacity: 1, ease: 'out' }];
const labelIntro: Track = [{ at: 0.82, y: 14, opacity: 0 }, { at: 1, y: 0, opacity: 1, ease: 'out' }];
const mothIntro: Track = [{ at: 0.5, opacity: 0 }, { at: 0.85, opacity: 1 }];
const starsIntro: Track = [{ at: 0.3, opacity: 0 }, { at: 0.55, opacity: 1 }];
const stars = (c: typeof desktop, sky: string, rect: { x: number; y: number; w: number; h: number }) => ({
  ...onLayer(c, sky, rect, <Particles sprite="star-glint" n={9} kind="twinkle" seed={5} size={[0.7, 1.5]} lite />, { behind: true }),
  intro: starsIntro,
});
const starsFar = (c: typeof desktop, sky: string, rect: { x: number; y: number; w: number; h: number }) => ({
  ...onLayer(c, sky, rect, <Particles sprite="star-glint" n={8} kind="twinkle" seed={11} size={[0.5, 1]} dur={[3.5, 6]} />, { behind: true }),
  highOnly: true,
  intro: starsIntro,
});

export const b0Outside: BeatDef = {
  slug: 'b0-outside',
  screens: SCREENS,
  rests: [0], // the name, as it opens
  still: 0, // reduced motion: the hero as it opens (at 0.5 the sinking name would meet the label)
  manifest,
  intro: { ms: INTRO_MS },
  desktop: {
    ...desktop,
    split: 'range-far',
    overlays: [
      stars(desktop, 'sky', { x: 380, y: 10, w: 1240, h: 520 }),
      starsFar(desktop, 'sky', { x: 380, y: 10, w: 1240, h: 520 }),
      { ...onLayer(desktop, 'range-far', { x: 500, y: 40, w: 860, h: 330 }, name, { behind: true, track: nameT }), intro: nameIntro },
      { ...onLayer(desktop, 'window-glow', { x: 580, y: 400, w: 1100, h: 280 }, marks, { track: labelT }), intro: labelIntro },
      { node: moth, rect: { x: 1250, y: 180, w: 300, h: 200 }, parallax: 0.2, track: [{ at: 0, x: 0, y: 0 }, { at: 0.9, x: 510, y: 120 }], intro: mothIntro },
    ],
  },
  portrait: {
    ...portrait,
    split: 'range-far-p',
    overlays: [
      stars(portrait, 'sky-p', { x: 80, y: 40, w: 920, h: 700 }),
      starsFar(portrait, 'sky-p', { x: 80, y: 40, w: 920, h: 700 }),
      { ...onLayer(portrait, 'range-far-p', { x: 210, y: 330, w: 680, h: 300 }, nameP, { behind: true, track: nameT }), intro: nameIntro },
      { ...onLayer(portrait, 'window-glow', { x: 100, y: 700, w: 880, h: 620 }, marksP, { track: labelT }), intro: labelIntro },
      { node: moth, rect: { x: 600, y: 250, w: 260, h: 173 }, parallax: 0.2, track: [{ at: 0, x: 0, y: 0 }, { at: 0.9, x: 380, y: 110 }], intro: mothIntro },
    ],
  },
};
