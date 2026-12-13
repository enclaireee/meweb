'use client';
// b3: the vast ember hall ("Scale Flip", Direction C). Hero: deep axial dolly down the hall to the far arch.
// Text (Title block): one ruled drawing title block per role in a shared slot on the calm right wall (desktop) /
// dark lower floor (portrait). Numbers live only inside role.note. Idle (1 effect): rising embers (`dust` / `dust-p`).
import { useEffect, useState, type CSSProperties } from 'react';
import { enterLane, subscribeFrame, type BeatDef, type Comp, type LayerDef } from '@/engine';
import { beats, scenes, ui } from '@/content';
import manifest from '../../../public/art/b3-scale-flip/manifest.json';
import { projectS } from '../lane-projects';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { D, slots } from '../slots';
import { world } from '../transitions';

const SCREENS = 1.9;
const BEAT_INDEX = 3;

// One role title block at a time: arrives after the gates part (t 0.16), exits before the dive starts (t 0.684).
const W = 0.2;
const at = slots(scenes.b3.length, 0.16, W, 0.06);
const rests = at.map((a) => a + (D + W) / 2);

/** Index of the active role slot (-1 when neither is on screen), so only the shown role's button is interactive. */
function useActiveSlot() {
  const [active, setActive] = useState(-1);
  useEffect(() => subscribeFrame((f) => {
    const i = f.lane === 'main' && f.beat === BEAT_INDEX ? at.findIndex((a) => f.t > a && f.t < a + W + D) : -1;
    setActive(i);
  }), []);
  return active;
}

function RoleTitleBlocks() {
  const t = useT();
  const active = useActiveSlot();
  const roles = scenes.b3;
  const total = String(roles.length).padStart(2, '0');
  return (
    <div className="pointer-events-none grid text-drafting">
      {roles.map((r, i) => {
        const on = active === i;
        const org = typeof r.org === 'string' ? r.org : t(r.org);
        const num = String(i + 1).padStart(2, '0');
        return (
          <At key={i} a={at[i]!} d={D} w={W} k="one" className="col-start-1 row-start-1 self-start portrait:self-end">
            <Ln i={0}>
              <div inert={!on} className="border border-drafting/35 bg-em-950/80">
                <div aria-hidden className="flex items-baseline justify-between gap-4 px-4 py-3 portrait:px-3.5 portrait:py-2.5">
                  <span className="role-head text-drafting">{t(beats['b3-scale-flip'].line)}</span>
                  <span className="role-label shrink-0 tabular-nums text-gr-300">
                    <span className="text-datum">{num}</span> {t(ui.sheet.of)} {total}
                  </span>
                </div>

                <div aria-hidden className="border-t border-drafting/30 px-4 py-3 portrait:px-3.5 portrait:py-2.5">
                  <span className="role-label block text-gr-300">{t(ui.sheet.role)}</span>
                  <span className="role-title mt-1 block text-balance text-drafting">{t(r.title)}</span>
                </div>

                <div aria-hidden className="grid grid-cols-[1.35fr_1fr] border-t border-drafting/30">
                  <div className="min-w-0 px-4 py-2.5 portrait:px-3.5 portrait:py-2">
                    <span className="role-label block text-gr-300">{t(ui.sheet.org)}</span>
                    <span className="role-meta mt-1 block break-words text-em-200">{org}</span>
                  </div>
                  <div className="min-w-0 border-l border-drafting/30 px-4 py-2.5 portrait:px-3.5 portrait:py-2">
                    <span className="role-label block text-gr-300">{t(ui.sheet.period)}</span>
                    <span className="role-meta mt-1 block break-words text-em-300">{t(r.period)}</span>
                  </div>
                </div>

                <div aria-hidden className="border-t border-drafting/30 px-4 py-3 portrait:px-3.5 portrait:py-2.5">
                  <span className="role-label block text-gr-300">{t(ui.sheet.note)}</span>
                  <span className="role-body mt-1 block text-pretty text-drafting">{t(r.note)}</span>
                </div>

                {r.project && (
                  <button
                    type="button"
                    onClick={() => enterLane('projects', { focusId: r.project, s: projectS(r.project!) })}
                    className={`group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 border-t border-drafting/30 px-4 py-2 text-left role-nav text-drafting transition-colors duration-150 hover:bg-em-700/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-datum motion-reduce:transition-none portrait:px-3.5 ${on ? 'pointer-events-auto' : 'pointer-events-none'}`}
                  >
                    <span>{t(ui.roles.project)}</span>
                    <span aria-hidden className="text-em-300 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                  </button>
                )}
              </div>
            </Ln>
          </At>
        );
      })}
    </div>
  );
}
const text = <RoleTitleBlocks />;

// Ambient (1 effect, concept §5): slow vertical ember rise on the baked `dust` / `dust-p` specks.
// Horizontal drift stays 0 so specks stay clear of the calm zone.
const embers: LayerDef = {
  live: {
    className: 'amb-drift-c',
    style: { '--amb-dur': '14s', '--amb-x': '0px', '--amb-y': '-24px' } as CSSProperties,
  },
};
const extra: Record<string, LayerDef> = { dust: embers, 'dust-p': embers };
const comp = (c: Comp, focus: [number, number]) => world(manifest, c, SCREENS, { focus, push: 0.32, close: c === 'desktop' ? 300 : 190, extra });
const desktop = comp('desktop', [720, 520]);
const portrait = comp('portrait', [540, 640]);

export const b3ScaleFlip: BeatDef = {
  slug: 'b3-scale-flip',
  screens: SCREENS,
  still: rests[0],
  rests,
  manifest,
  // Calm zone: right wall on desktop (above bottom-right chrome TitleBlock); lower floor on portrait (above sheet strip).
  desktop: {
    ...desktop,
    overlays: [{ node: text, className: 'pointer-events-none right-[4.5vw] top-[clamp(5.5rem,13vh,9.5rem)] w-[min(39vw,34rem)]' }],
  },
  portrait: {
    ...portrait,
    overlays: [{ node: text, className: 'pointer-events-none left-[5vw] right-[5vw] bottom-[max(3.75rem,6.5svh)] mx-auto max-w-[34rem]' }],
  },
};
