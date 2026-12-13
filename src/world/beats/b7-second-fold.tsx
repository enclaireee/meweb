'use client';
// b7: the inner mountain unfolds onto graphite outside ("Second Fold", Direction C).
// Hero: the ember cave flaps hinge open onto the graphite horizon as the seam light flashes and gives way.
// Idle (Build decisions e, 1 effect): whale glide only (the sole remaining creature, redrawn in graphite).
// Text (Annotation): awards hung on hairline leaders tied to the fold crease in the right/bottom calm zone.
import type { CSSProperties } from 'react';
import type { BeatDef, Comp, Keyframe, LayerDef } from '@/engine';
import { beats, scenes } from '@/content';
import manifest from '../../../public/art/b7-second-fold/manifest.json';
import whale from '../../../public/art/creatures/whale/manifest.json';
import { Creature } from '../Creature';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { world } from '../transitions';

const SCREENS = 2.2;
const IN = 0.28;
const OUT = 0.68; // awards leave before the dive starts (0.727)
const REST = 0.6;

/** Annotation (Direction C): awards set in the calm zone with clean leaders back toward the fold crease, no box. */
function AwardsAnnotation() {
  const t = useT();
  return (
    <div aria-hidden className="beat-text pointer-events-none flex flex-col text-drafting">
      {/* Fold-crease datum leader + section heading */}
      <At a={IN} d={0.05} w={OUT - IN} k="one" className="block">
        <Ln i={0}>
          <span className="flex items-center gap-3">
            <span className="size-2 shrink-0 rounded-full bg-datum" />
            <span className="h-px w-10 shrink-0 bg-drafting/55 portrait:w-7" />
            <span className="role-head text-drafting">{t(beats['b7-second-fold'].line)}</span>
          </span>
        </Ln>
      </At>

      {/* Four awards tied to a vertical crease-reference stem with short horizontal leader ticks */}
      <ol className="mt-4 ml-[3.5px] flex flex-col gap-3.5 border-l border-drafting/35 pl-5 portrait:mt-2.5 portrait:gap-2 portrait:pl-4">
        {scenes.b7.map((a, i) => {
          const at = 0.34 + 0.05 * i;
          const num = String(i + 1).padStart(2, '0');
          return (
            <li key={i} className="relative">
              <At a={at} d={0.05} w={OUT - at} k="one" className="block">
                <Ln i={0}>
                  <span className="flex items-baseline gap-2.5">
                    <span className="role-label shrink-0 tabular-nums text-em-200">{num}</span>
                    <span className="font-display text-[clamp(1.0625rem,0.95rem+0.45vw,1.375rem)] leading-tight font-semibold text-drafting">
                      {t(a.title)}
                    </span>
                  </span>
                </Ln>
                <Ln i={1}>
                  <span className="role-meta mt-0.5 block pl-7 text-pretty text-em-200 portrait:text-[0.875rem]">
                    {t(a.detail)}
                  </span>
                </Ln>
              </At>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
const text = <AwardsAnnotation />;
const shown: Keyframe[] = [{ at: IN - 0.015, opacity: 0 }, { at: IN, opacity: 1 }, { at: OUT + 0.055, opacity: 1 }, { at: OUT + 0.065, opacity: 0 }];

// Creature box of width w whose anchor point sits at (ax, ay); height follows the sprite frame.
const box = (ax: number, ay: number, w: number) => {
  const [cx, cy] = whale.anchor as [number, number];
  const k = w / whale.frame.w;
  return { x: ax - cx * k, y: ay - cy * k, w, h: whale.frame.h * k };
};
// AMB 1 (the only ambient effect on b7): the graphite paper whale glides on a wrapper.
const fish = (
  <div className="amb-glide size-full" style={{ '--amb-x': '26px', '--amb-y': '8px', '--amb-r': '0.7deg', '--amb-dur': '8s' } as CSSProperties}>
    <Creature sheet={whale} ms={1800} />
  </div>
);

const open = (deg: number): LayerDef['track'] => [{ at: 0.14, rotateY: 0 }, { at: 0.5, rotateY: deg, ease: 'inOut' }];
// The crack shows first, then gives way to the graphite outside as the ember flaps open.
const crack: LayerDef['track'] = [{ at: 0.06, opacity: 0 }, { at: 0.14, opacity: 1 }, { at: 0.4, opacity: 0, ease: 'in' }];
const extra: Record<string, LayerDef> = {
  'seam-glow': { track: [{ at: 0.08, opacity: 0 }, { at: 0.4, opacity: 1, ease: 'out' }] },
};
for (const suf of ['', '-p']) {
  extra[`inner-flap-l${suf}`] = { origin: '0% 50%', track: open(-75) };
  extra[`inner-flap-r${suf}`] = { origin: '100% 50%', track: open(75) };
  extra[`seam-light${suf}`] = { track: crack };
}

// Gates close less than the default, so the cavern stays visible between them.
const comp = (c: Comp, focus: [number, number], close: number) => world(manifest, c, SCREENS, { focus, close, extra });
// Revealed once the flaps pass about 40 degrees, then glides.
const glide: LayerDef['track'] = [{ at: 0.3, x: -60, opacity: 0 }, { at: 0.42, x: -20, opacity: 1 }, { at: 0.78, x: 70, opacity: 1 }, { at: 0.86, x: 90, opacity: 0 }];
const desktop = comp('desktop', [760, 520], 380);
const portrait = comp('portrait', [540, 560], 150);

export const b7SecondFold: BeatDef = {
  slug: 'b7-second-fold',
  screens: SCREENS,
  still: REST,
  rests: [REST],
  manifest,
  // Calm zone: right ember cavern wall on desktop (clear of top nav and bottom-right TitleBlock); lower wall on portrait.
  desktop: {
    ...desktop,
    overlays: [
      { node: fish, rect: box(480, 280, 1000), parallax: 0.2, track: glide },
      { node: text, className: 'pointer-events-none left-[55vw] top-[clamp(5.5rem,13vh,9rem)] w-[min(39vw,35rem)]', track: shown },
    ],
  },
  portrait: {
    ...portrait,
    overlays: [
      { node: fish, rect: box(540, 330, 760), parallax: 0.2, track: glide },
      { node: text, className: 'pointer-events-none left-[5vw] right-[5vw] bottom-[max(3.5rem,5.5svh)] mx-auto max-w-[34rem]', track: shown },
    ],
  },
};
