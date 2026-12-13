'use client';
// b6: the lantern vault ("Lantern Vault", Direction C). Choreography from ../transitions.
// Hero: lanterns ignite in a depth wave, far to near.
// Idle (Build decisions e, 1 effect): lantern sway only (mid and near lantern layers). Jellyfish and embers removed.
// Text (Schedule): a ruled parts-list table without an outer box, set in the calm schedule bed (desktop left,
// portrait bottom).
import type { CSSProperties } from 'react';
import type { BeatDef, Comp, Keyframe, LayerDef } from '@/engine';
import { beats, scenes, ui } from '@/content';
import manifest from '../../../public/art/b6-lantern-vault/manifest.json';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { world } from '../transitions';

const SCREENS = 1.9;
const IN = 0.2;
const OUT = 0.66; // rows leave before the dive starts (0.684)
const REST = 0.46;

/** Schedule (Direction C): ruled parts-list table without an outer box. */
function SkillsSchedule() {
  const t = useT();
  const s = ui.sheet.schedule;
  return (
    <div aria-hidden className="beat-text pointer-events-none flex flex-col text-drafting">
      <At a={IN} d={0.05} w={OUT - IN} k="one" className="block">
        <Ln i={0}>
          <span className="role-label flex items-center gap-3 text-em-200">
            <span className="h-0.5 w-6 shrink-0 bg-datum" />
            {t(s.title)}
          </span>
        </Ln>
        <Ln i={1}>
          <span className="role-head block pt-2.5 text-drafting portrait:pt-1.5">
            {t(beats['b6-lantern-vault'].line)}
          </span>
        </Ln>
      </At>

      {/* Column headers */}
      <At a={IN + 0.02} d={0.05} w={OUT - (IN + 0.02)} k="one" className="block pt-5 portrait:pt-3">
        <Ln i={0}>
          <div className="grid grid-cols-[minmax(0,9.5rem)_1fr] gap-x-5 border-b border-drafting/45 pb-2 max-sm:grid-cols-1 max-sm:gap-y-0.5 portrait:pb-1.5">
            <span className="role-label text-em-300">{t(s.group)}</span>
            <span className="role-label text-em-300 max-sm:hidden">{t(s.parts)}</span>
          </div>
        </Ln>
      </At>

      {/* Parts-list rows */}
      <dl className="flex flex-col">
        {scenes.b6.map((g, i) => {
          const a = IN + 0.04 + i * 0.045;
          const items = typeof g.items === 'string' ? g.items : t(g.items);
          return (
            <At key={i} a={a} d={0.05} w={OUT - a} k="one" className="block">
              <Ln i={0}>
                <div className="grid grid-cols-[minmax(0,9.5rem)_1fr] items-baseline gap-x-5 gap-y-1 border-b border-drafting/25 py-3 max-sm:grid-cols-1 portrait:py-2">
                  <dt className="role-meta text-em-200">{t(g.label)}</dt>
                  <dd className="role-body text-pretty text-drafting">{items}</dd>
                </div>
              </Ln>
            </At>
          );
        })}
      </dl>

      {/* Languages footer row */}
      <At a={IN + 0.175} d={0.05} w={OUT - (IN + 0.175)} k="one" className="block">
        <Ln i={0}>
          <p className="role-meta pt-3 text-em-200 portrait:pt-2">{t(scenes.b6Languages)}</p>
        </Ln>
      </At>
    </div>
  );
}
const schedule = <SkillsSchedule />;

// Hero: lanterns ignite in a depth wave, far to near.
// Idle (1 effect): mid and near lanterns sway gently from their top suspension points.
const ignite = (at: number): LayerDef['track'] => [{ at, opacity: 0 }, { at: at + 0.12, opacity: 1, ease: 'out' }];
const sway = (dur: string, delay: string, r: string): LayerDef['live'] => ({
  className: 'amb-sway-c',
  style: { '--amb-dur': dur, '--amb-delay': delay, '--amb-r': r, '--amb-origin': '50% 0%' } as CSSProperties,
});
const extra: Record<string, LayerDef> = {};
for (const suf of ['', '-p']) {
  extra[`lanterns-far${suf}`] = { track: ignite(0.12) };
  extra[`lanterns-mid${suf}`] = { track: ignite(0.17), origin: '50% 0%', live: sway('7.5s', '-2s', '0.7deg') };
  extra[`lanterns-near${suf}`] = { track: ignite(0.22), origin: '50% 0%', live: sway('6s', '-4s', '1deg') };
}

// Gates close less than the default, so the vault stays visible between them.
const comp = (c: Comp, focus: [number, number], close: number) => world(manifest, c, SCREENS, { focus, close, extra });
const desktop = comp('desktop', [1460, 520], 380);
const portrait = comp('portrait', [620, 600], 260);
const shown: Keyframe[] = [{ at: IN - 0.02, opacity: 0 }, { at: IN - 0.01, opacity: 1 }, { at: OUT + 0.055, opacity: 1 }, { at: OUT + 0.065, opacity: 0 }];

export const b6LanternVault: BeatDef = {
  slug: 'b6-lantern-vault',
  screens: SCREENS,
  still: REST,
  rests: [REST],
  manifest,
  // Calm schedule bed: desktop left (x 80-820, y 220-900); portrait bottom (x 60-1020, y 1100-1860).
  desktop: {
    ...desktop,
    overlays: [
      { node: schedule, className: 'pointer-events-none left-[4.5vw] top-[clamp(5.5rem,14vh,10rem)] w-[min(41vw,38rem)]', track: shown },
    ],
  },
  portrait: {
    ...portrait,
    overlays: [
      { node: schedule, className: 'pointer-events-none left-[5vw] right-[5vw] bottom-[max(3.5rem,5.5svh)] mx-auto max-w-[34rem]', track: shown },
    ],
  },
};
