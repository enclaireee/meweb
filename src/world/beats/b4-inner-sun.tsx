'use client';
// b4: the paper sun in the vault ("Inner Sun", Direction C). Choreography from ../transitions (gates close over the
// previous beat, part, dolly toward the exit arch, dive). Hero: the two ray rings counter-rotate with scroll.
// Idle (Build decisions e, 1 effect): slow sun turn only (outer/inner ray rings live, opposite directions).
// Text (Annotation): teaching roles hung from a horizontal level/datum line in the calm zone (desktop left,
// portrait bottom), one role per rest point in a shared slot, no boxes or stat cards.
import type { CSSProperties } from 'react';
import type { BeatDef, Comp, LayerDef } from '@/engine';
import { beats, scenes, ui } from '@/content';
import manifest from '../../../public/art/b4-inner-sun/manifest.json';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { D, slots } from '../slots';
import { world } from '../transitions';

const SCREENS = 1.8;

// Two teaching roles in a shared slot: arrive after the gates part (t 0.167), exit before the dive (t 0.667).
const W = 0.19;
const at = slots(scenes.b4.length, 0.17, W, 0.06);
const SPAN = at[at.length - 1]! + W - at[0]!;
const rests = at.map((a) => a + (D + W) / 2);

/** Annotation (Direction C): teaching roles hung from a level/datum hairline in the calm zone, no box. */
function LevelNotes() {
  const t = useT();
  const roles = scenes.b4;
  const total = String(roles.length).padStart(2, '0');
  return (
    <div aria-hidden className="beat-text pointer-events-none flex flex-col text-drafting">
      <div className="flex items-baseline justify-between gap-4">
        <At a={at[0]!} d={D} w={SPAN} k="one">
          <Ln i={0}>
            <span className="role-head block text-drafting">{t(beats['b4-inner-sun'].line)}</span>
          </Ln>
        </At>
        <span className="grid shrink-0">
          {roles.map((_, i) => (
            <At key={i} a={at[i]!} d={D} w={W} k="one" className="col-start-1 row-start-1 justify-self-end">
              <Ln i={0}>
                <span className="role-label tabular-nums text-em-200">
                  <span className="text-datum">{String(i + 1).padStart(2, '0')}</span> {t(ui.sheet.of)} {total}
                </span>
              </Ln>
            </At>
          ))}
        </span>
      </div>

      {/* Horizontal level/datum hairline with engineering level triangle anchored on the left */}
      <At a={at[0]!} d={D} w={SPAN} k="one" className="block pt-2.5 portrait:pt-2">
        <Ln i={1}>
          <span className="flex flex-col">
            <svg width="14" height="10" viewBox="0 0 14 10" className="block text-drafting/80">
              <path d="M1 1h12L7 9.5z" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span className="block h-px w-full bg-drafting/45" />
          </span>
        </Ln>
      </At>

      {/* Active role hung beneath the level line via a datum-yellow vertical drop tick */}
      <div className="grid">
        {roles.map((r, i) => {
          const org = typeof r.org === 'string' ? r.org : t(r.org);
          return (
            <At key={i} a={at[i]!} d={D} w={W} k="one" className="col-start-1 row-start-1">
              <div className="grid grid-cols-[14px_1fr] gap-x-3.5 portrait:gap-x-3">
                <Ln i={0} className="justify-self-center">
                  <span className="block h-7 w-0.5 bg-datum portrait:h-6" />
                </Ln>
                <div className="min-w-0 pt-3 portrait:pt-2.5">
                  <Ln i={1}>
                    <span className="role-label flex flex-wrap items-center gap-x-2.5 gap-y-1 text-em-200">
                      {r.now && (
                        <>
                          <span className="text-datum">{t(ui.roles.now)}</span>
                          <span className="text-drafting/45">·</span>
                        </>
                      )}
                      <span>{t(r.period)}</span>
                    </span>
                  </Ln>
                  <Ln i={2}>
                    <span className="role-title block pt-2 text-balance text-drafting portrait:pt-1.5">
                      {t(r.title)}
                    </span>
                  </Ln>
                  <Ln i={3}>
                    <span className="role-meta block pt-2 text-em-200 portrait:pt-1.5">
                      {org}
                    </span>
                  </Ln>
                  <Ln i={4}>
                    <span className="role-body block max-w-[44ch] pt-2.5 text-pretty text-drafting portrait:pt-2">
                      {t(r.note)}
                    </span>
                  </Ln>
                </div>
              </div>
            </At>
          );
        })}
      </div>
    </div>
  );
}
const text = <LevelNotes />;

// Ray sheets are square and centred on the sun, so the box centre is the pivot.
// Idle (1 effect): outer ring turns one way in 200 s, inner ring (mirrored) turns the other in 140 s.
// Scroll adds its own counter-rotation. All other layers stay static.
const style = (v: Record<string, string>) => v as CSSProperties;
const extra: Record<string, LayerDef> = {
  'sun-rays-outer': {
    origin: '50% 50%',
    live: { className: 'amb-rotate-c', style: style({ '--amb-dur': '200s' }) },
    track: [{ at: -0.1, rotate: 2 }, { at: 1.1, rotate: -22 }],
  },
  'sun-rays-inner': {
    origin: '50% 50%',
    live: { className: 'amb-rotate-c', style: { ...style({ '--amb-dur': '140s' }), scale: '-1 1' } },
    track: [{ at: -0.1, rotate: -3 }, { at: 1.1, rotate: 33 }],
  },
};
const comp = (c: Comp, focus: [number, number]) => world(manifest, c, SCREENS, { focus, close: 300, extra });

export const b4InnerSun: BeatDef = {
  slug: 'b4-inner-sun',
  screens: SCREENS,
  still: rests[0],
  rests,
  manifest,
  // Calm zones: desktop left cliff city (x 0-864, y 160-940, level line in y 280-360);
  // portrait dark lower terraces (y 1056-1920, clear of the 44 px bottom sheet strip).
  desktop: {
    ...comp('desktop', [1660, 800]),
    overlays: [{ node: text, className: 'pointer-events-none left-[5vw] top-[clamp(5.5rem,17vh,12rem)] w-[min(37vw,31rem)]' }],
  },
  portrait: {
    ...comp('portrait', [760, 960]),
    overlays: [{ node: text, className: 'pointer-events-none left-[5vw] right-[5vw] bottom-[max(3.5rem,6svh)] max-w-[34rem]' }],
  },
};
