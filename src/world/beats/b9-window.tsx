'use client';
// b9: inside the lit window from b0 ("Window", Direction C, last beat).
// Hero: the night view slides gently beyond the fixed tracery as you settle in.
// Idle (Build decisions e, 1 effect): ember candle/window-glow flicker only (echoes b0). Snow, motes and shaft breathe dropped.
// Text (Title block): contact block grown from the bottom-right TitleBlock corner (which hides on sheet 10).
import { useState, type CSSProperties } from 'react';
import type { BeatDef, Comp, Keyframe, LayerDef } from '@/engine';
import manifest from '../../../public/art/b9-window/manifest.json';
import { beats, profile, scenes, ui } from '@/content';
import { useT } from '../lang';
import { At, Ln } from '../SceneText';
import { world } from '../transitions';

const SCREENS = 1.6;
const s = scenes.b9;
const A = 0.28; // block rises once gates are open (0.19) and stays to the end

/** Contact Title Block (Direction C): ruled drawing block grown from the small bottom-right TitleBlock corner. */
function ContactTitleBlock() {
  const t = useT();
  const c = profile.contact;
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(c.email).then(() => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, () => {});
  const links = (['linkedin', 'github', 'cv'] as const).filter((k) => c[k]);
  const link =
    'inline-flex min-h-11 items-center role-nav text-drafting underline decoration-drafting/45 decoration-1 underline-offset-4 transition-colors hover:decoration-datum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-datum';

  return (
    <At a={A} d={0.05} k="rise" className="block">
      <Ln i={0}>
        <div className="pointer-events-auto border border-[var(--sb-line)] bg-gr-950/88 text-drafting shadow-[0_18px_40px_rgb(0_0_0/0.5)]">
          {/* Sheet bar matching TitleBlock.tsx: grows seamlessly from the sheet 10 corner */}
          <div aria-hidden className="role-label flex items-center justify-between gap-4 border-b border-[var(--sb-line)] px-4 py-2 text-gr-300 portrait:px-3.5">
            <span>{t(ui.sheet.titles.b9)}</span>
            <span className="tabular-nums">
              {t(ui.sheet.sheet)} <span className="text-datum">10</span> {t(ui.sheet.of)} 10
            </span>
          </div>

          {/* Heading + note */}
          <div aria-hidden className="px-4 pt-3.5 pb-3 portrait:px-3.5 portrait:pt-2.5 portrait:pb-2">
            <h2 className="role-head text-drafting">{t(beats['b9-window'].line)}</h2>
            <p className="role-body mt-1.5 text-pretty text-gr-200">{t(s.note)}</p>
          </div>

          {/* Email + copy */}
          <div className="border-t border-[var(--sb-line)] px-4 py-2 portrait:px-3.5 portrait:py-1.5">
            <span aria-hidden className="role-label block text-gr-300">{t(ui.contact.email)}</span>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5">
              <a href={`mailto:${c.email}`} className={`break-all ${link}`}>
                {c.email}
              </a>
              <button
                type="button"
                onClick={copy}
                className="inline-flex min-h-11 cursor-pointer items-center px-1.5 role-label text-gr-200 transition-colors hover:text-datum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-datum"
              >
                <span aria-live="polite">{t(copied ? ui.contact.copied : ui.contact.copy)}</span>
              </button>
            </div>
          </div>

          {/* External links + CV */}
          {links.length > 0 && (
            <div className="flex flex-wrap gap-x-6 border-t border-[var(--sb-line)] px-4 py-1 portrait:px-3.5">
              {links.map((k) => (
                <a
                  key={k}
                  href={c[k]}
                  target={k === 'cv' ? undefined : '_blank'}
                  rel={k === 'cv' ? undefined : 'noreferrer'}
                  className={link}
                >
                  {t(ui.contact[k])}
                </a>
              ))}
            </div>
          )}

          {/* Drawn by / Place footer */}
          <div aria-hidden className="grid grid-cols-2 border-t border-[var(--sb-line)]">
            <div className="min-w-0 px-4 py-2 portrait:px-3.5 portrait:py-1.5">
              <span className="role-label block text-gr-300">{t(ui.sheet.drawnBy)}</span>
              <span className="role-meta mt-0.5 block text-balance text-drafting">{profile.name}</span>
            </div>
            <div className="min-w-0 border-l border-[var(--sb-line)] px-4 py-2 portrait:px-3.5 portrait:py-1.5">
              <span className="role-label block text-gr-300">{t(ui.sheet.place)}</span>
              <span className="role-meta mt-0.5 block text-balance text-gr-200">{t(s.place)}</span>
            </div>
          </div>
        </div>
      </Ln>
    </At>
  );
}
const text = <ContactTitleBlock />;
// Appears when its rows begin rising, so links are never focusable while unseen, and stays reachable to the end.
const track: Keyframe[] = [{ at: A - 0.002, opacity: 0 }, { at: A, opacity: 1 }];

// Hero: outside night layers slide gently beyond the fixed window tracery.
// Idle (1 effect): warm ember candle/window-glow flicker (echoes b0).
const slide = (x: number): LayerDef => ({ track: [{ at: 0, x: -x }, { at: 1, x }] });
const extra: Record<string, LayerDef> = {
  'window-glow': {
    live: { className: 'amb-flicker-c', style: { '--amb-dur': '2.8s' } as CSSProperties },
  },
  'night-outside': slide(12),
  'range-outside': slide(28),
  'range-outside-p': slide(20),
  'outside-near': slide(48),
  'outside-near-p': slide(34),
};

// Gates close less than the default, so the room stays visible between them.
const comp = (c: Comp, focus: [number, number], close: number) => world(manifest, c, SCREENS, { focus, last: true, close, extra });
const desktop = comp('desktop', [1260, 470], 360);
const portrait = comp('portrait', [540, 590], 140);

export const b9Window: BeatDef = {
  slug: 'b9-window',
  screens: SCREENS,
  still: 1,
  rests: [1], // the contact title block up, the end
  manifest,
  // Desktop: grows from the bottom-right TitleBlock corner (TitleBlock hides on sheet 10).
  // Portrait: sits cleanly inside the dark lower calm zone (y 1056-1920), above the 44 px bottom sheet strip.
  desktop: {
    ...desktop,
    overlays: [
      {
        node: text,
        className: 'right-[calc(var(--sb-x)+12px)] bottom-[calc(var(--sb-b)+12px+env(safe-area-inset-bottom))] w-[min(34rem,45vw)]',
        track,
      },
    ],
  },
  portrait: {
    ...portrait,
    overlays: [
      {
        node: text,
        className: 'left-[5vw] right-[5vw] bottom-[max(3.25rem,5svh)] mx-auto max-w-[34rem]',
        track,
      },
    ],
  },
};
