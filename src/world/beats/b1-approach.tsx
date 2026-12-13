'use client';
// b1: the graphite mountain up close (Direction C, "Section A–A"). Choreography from ../transitions (dolly toward
// the lit window and dive into it into b2, since b1 has no opening on its face).
// Hero scroll motion: the moon (with its glow locked to it) sets behind the right shoulder (y 0 -> +320).
// Text (Notes): a numbered column in the calm zone (desktop left, portrait bottom) using the T1 type roles.
// Idle (Build decisions e, 1 effect): cloud drift only (depth cue while the camera is still).
import type { CSSProperties } from 'react';
import type { BeatDef, Comp, LayerDef, Track } from '@/engine';
import { beats, scenes } from '@/content';
import manifest from '../../../public/art/b1-approach/manifest.json';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { merge, world } from '../transitions';

const SCREENS = 1.4;
const s = scenes.b1;

// Notes column slot (local t): enters after the gates part (0.214), leaves before the dive finishes.
// Rest and reduced-motion still share the mid-slot point, where all three notes are fully settled and visible.
const TXT = { a: 0.2, d: 0.05, w: 0.42 };
const REST = TXT.a + (TXT.d + TXT.w) / 2;

// Focus = lit window centre from manifest.json (window-glow rect centre):
// desktop (852 + 376.4/2, 412 + 376.4/2) -> [1040, 600]; portrait (408.2 + 414/2, 761.2 + 414/2) -> [615, 968].
// Matches b2's window centre so the dive hands straight into Section A–A.
const FOCUS: Record<Comp, [number, number]> = {
  desktop: [1040, 600],
  portrait: [615, 968],
};

// Hero motion: the moon sets behind the right shoulder over the visible span of the beat.
const moonSet: Track = [
  { at: 0.15, y: 0 },
  { at: 0.85, y: 320, ease: 'inOut' },
];

function compose(c: Comp) {
  const cloudsId = c === 'portrait' ? 'clouds-p' : 'clouds';
  const extra: Record<string, LayerDef> = {
    'moon-edge': { track: moonSet },
    'moon-glow': { track: moonSet },
    [cloudsId]: {
      track: [{ at: 0, x: 0 }, { at: 1, x: -80 }],
      live: { className: 'amb-drift-c', style: { '--amb-dur': '30s', '--amb-x': '28px' } as CSSProperties },
    },
  };
  const out = world(manifest, c, SCREENS, { focus: FOCUS[c], close: c === 'desktop' ? 430 : 260, extra });
  // Lock moon-glow to moon-edge's dolly scale and parallax so the halo stays concentric as the moon sets.
  const L = out.layers!;
  const edge = L['moon-edge'];
  const glow = L['moon-glow'];
  if (edge && glow) {
    const own = glow.track?.filter((k) => k.scale === undefined) ?? [];
    const dolly = edge.track?.filter((k) => k.scale !== undefined) ?? [];
    glow.track = merge(own, dolly);
    glow.parallax = edge.parallax;
  }
  return out;
}

const desktop = compose('desktop');
const portrait = compose('portrait');

/** Notes (Direction C): drawing-sheet notes column with label, heading and three numbered notes. */
function Notes() {
  const t = useT();
  return (
    <div aria-hidden className="beat-text grid text-drafting">
      <At a={TXT.a} d={TXT.d} w={TXT.w} k="one" className="col-start-1 row-start-1 flex flex-col">
        <Ln i={0}>
          <span className="role-label flex items-center gap-3 text-gr-200">
            <span className="h-0.5 w-6 shrink-0 bg-datum" />
            {t(s.notesLabel)}
          </span>
        </Ln>
        <Ln i={1}>
          <span className="role-head block pt-2.5 portrait:pt-1.5">{t(beats['b1-approach'].line)}</span>
        </Ln>
        <span className="mt-4 flex flex-col gap-3 portrait:mt-2.5 portrait:gap-2">
          {s.notes.map((note, i) => (
            <Ln key={i} i={2 + i}>
              <span
                className={`grid grid-cols-[1.5rem_1fr] items-baseline gap-x-2.5 border-t pt-3 portrait:pt-2 ${
                  i === 0 ? 'border-drafting/30' : 'border-drafting/20'
                }`}
              >
                <span className="role-meta text-gr-300">{i + 1}.</span>
                <span className="role-body text-pretty text-drafting">{t(note)}</span>
              </span>
            </Ln>
          ))}
        </span>
      </At>
    </div>
  );
}
const notes = <Notes />;

export const b1Approach: BeatDef = {
  slug: 'b1-approach',
  screens: SCREENS,
  still: REST,
  rests: [REST],
  manifest,
  desktop: {
    ...desktop,
    overlays: [{ node: notes, className: 'left-[6vw] top-[max(5.5rem,15vh)] w-[min(36vw,30rem)]' }],
  },
  portrait: {
    ...portrait,
    overlays: [{ node: notes, className: 'left-[6vw] right-[6vw] bottom-[max(3.5rem,6svh)] max-w-[34rem]' }],
  },
};
