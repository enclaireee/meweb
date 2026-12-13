'use client';
// b8: the seam ("Seam", Direction C). Choreography from ../transitions.
// Hero: the camera pulls back through seven nested graphite paper folds (outer folds move most).
// Ambient (Build decisions e): none. Cut `paper-dust` / `mist` dropped.
// Text (Notes): four numbered leadership notes, one per rest point in a shared slot on the dark left/bottom page.
import { useEffect, useState } from 'react';
import { enterLane, subscribeFrame, type BeatDef, type Comp, type Keyframe } from '@/engine';
import { beats, scenes, ui } from '@/content';
import manifest from '../../../public/art/b8-seam/manifest.json';
import { projectS } from '../lane-projects';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { D, slots } from '../slots';
import { world } from '../transitions';

const SCREENS = 2.3;
const BEAT_INDEX = 8;

// Four slots between the gates parting (0.13) and the dive (0.74): the last is out by 0.79.
const W = 0.11;
const at = slots(scenes.b8.length, 0.13, W, 0.055);
const SPAN = at[at.length - 1]! + W - at[0]!;
const rests = at.map((a) => a + (D + W) / 2);

/** Index of the active leadership note (-1 when none is shown), so only the active project button is focusable. */
function useActiveSlot() {
  const [active, setActive] = useState(-1);
  useEffect(() => subscribeFrame((f) => {
    const i = f.lane === 'main' && f.beat === BEAT_INDEX ? at.findIndex((a) => f.t > a && f.t < a + W + D) : -1;
    setActive(i);
  }), []);
  return active;
}

/** Notes (Direction C): numbered leadership notes, one per rest, no box or stat cards. */
function LeadershipNotes() {
  const t = useT();
  const active = useActiveSlot();
  const roles = scenes.b8;
  const total = String(roles.length).padStart(2, '0');
  return (
    <div className="beat-text pointer-events-none flex flex-col text-drafting">
      <div aria-hidden className="flex items-baseline justify-between gap-4 border-b border-drafting/35 pb-3 portrait:pb-2">
        <At a={at[0]!} d={D} w={SPAN} k="one">
          <Ln i={0}>
            <span className="role-head block text-drafting">{t(beats['b8-seam'].line)}</span>
          </Ln>
        </At>
        <span className="grid shrink-0">
          {roles.map((_, i) => (
            <At key={i} a={at[i]!} d={D} w={W} k="one" className="col-start-1 row-start-1 justify-self-end">
              <Ln i={0}>
                <span className="role-label tabular-nums text-gr-300">
                  <span className="text-datum">{String(i + 1).padStart(2, '0')}</span> {t(ui.sheet.of)} {total}
                </span>
              </Ln>
            </At>
          ))}
        </span>
      </div>

      <div className="grid pt-4 portrait:pt-3">
        {roles.map((r, i) => {
          const on = active === i;
          const org = typeof r.org === 'string' ? r.org : t(r.org);
          const num = `${i + 1}.`;
          return (
            <At key={i} a={at[i]!} d={D} w={W} k="one" className="col-start-1 row-start-1">
              <div inert={!on} className="grid grid-cols-[auto_1fr] gap-x-4 portrait:gap-x-3">
                <Ln i={0}>
                  <span aria-hidden className="role-meta block pt-0.5 font-semibold text-datum">
                    {num}
                  </span>
                </Ln>
                <div className="min-w-0">
                  <Ln i={0}>
                    <span aria-hidden className="role-label flex flex-wrap items-center gap-x-2.5 gap-y-1 text-gr-300">
                      {r.now && (
                        <>
                          <span className="text-datum">{t(ui.roles.now)}</span>
                          <span className="text-drafting/45">·</span>
                        </>
                      )}
                      <span>{t(r.period)}</span>
                      {r.badge && (
                        <>
                          <span className="text-drafting/45">·</span>
                          <span className="text-gr-200">{t(r.badge)}</span>
                        </>
                      )}
                    </span>
                  </Ln>
                  <Ln i={1}>
                    <span aria-hidden className="role-title block pt-2 text-balance text-drafting portrait:pt-1.5">
                      {t(r.title)}
                    </span>
                  </Ln>
                  <Ln i={2}>
                    <span aria-hidden className="role-meta block pt-1.5 text-gr-200 portrait:pt-1">
                      {org}
                    </span>
                  </Ln>
                  <Ln i={3}>
                    <span aria-hidden className="role-body block max-w-[44ch] pt-2.5 text-pretty text-drafting portrait:pt-2">
                      {t(r.note)}
                    </span>
                  </Ln>
                  {r.project && (
                    <Ln i={4} className="mt-3 portrait:mt-2">
                      <span className="inline-block py-1">
                        <button
                          type="button"
                          onClick={() => enterLane('projects', { focusId: r.project, s: projectS(r.project!) })}
                          className={`group inline-flex min-h-11 cursor-pointer items-center gap-3 border border-drafting/35 bg-gr-950/75 px-4 py-2 role-nav text-drafting transition-colors duration-150 hover:border-drafting/75 hover:bg-gr-800/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-datum motion-reduce:transition-none ${on ? 'pointer-events-auto' : 'pointer-events-none'}`}
                        >
                          <span>{t(ui.roles.project)}</span>
                          <span aria-hidden className="text-gr-300 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                        </button>
                      </span>
                    </Ln>
                  )}
                </div>
              </div>
            </At>
          );
        })}
      </div>
    </div>
  );
}
const text = <LeadershipNotes />;
const shown: Keyframe[] = [{ at: 0.12, opacity: 0 }, { at: 0.13, opacity: 1 }, { at: 0.81, opacity: 1 }, { at: 0.82, opacity: 0 }];

// Gates close less than the default, so the folds stay visible between them. No ambient effects on b8.
const comp = (c: Comp, focus: [number, number], close: number) => world(manifest, c, SCREENS, { focus, push: -0.9, close });
const desktop = comp('desktop', [1270, 500], 400);
const portrait = comp('portrait', [548, 660], 150);

export const b8Seam: BeatDef = {
  slug: 'b8-seam',
  screens: SCREENS,
  still: rests[0],
  rests,
  manifest,
  // focus = the lit ember window of the miniature mountain; notes on the dark left/bottom graphite page.
  desktop: {
    ...desktop,
    overlays: [
      { node: text, className: 'pointer-events-none left-[5vw] top-[clamp(5.5rem,16vh,11rem)] w-[min(39vw,34rem)]', track: shown },
    ],
  },
  portrait: {
    ...portrait,
    overlays: [
      { node: text, className: 'pointer-events-none left-[5vw] right-[5vw] bottom-[max(3.5rem,6svh)] mx-auto max-w-[34rem]', track: shown },
    ],
  },
};
