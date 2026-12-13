'use client';
// Title block (Build decisions e): the small ruled box in the sheet's bottom-right corner, "Sheet 03 / 10" over
// the scene's drawing title. It steps aside on sheet 10, where the contact title block grows from the same corner.
// Landscape only: on a phone the sheet strip already shows where you are.
import { useLane } from '@/engine';
import { ui } from '@/content';
import { SHEETS, useSheet } from './Gauge';
import { useT } from './lang';

export function TitleBlock() {
  const t = useT();
  const lane = useLane();
  const list = SHEETS[lane];
  const cur = useSheet(lane);
  const m = list[Math.min(cur, list.length - 1)]!; // the lane can switch before the next frame
  const last = list.at(-1)!.n;
  const hide = lane === 'main' && cur === list.length - 1;
  return (
    <div data-chrome aria-hidden className="title-block pointer-events-none fixed z-40 text-drafting">
      <div className={`title-block-box transition-opacity duration-300 motion-reduce:transition-none ${hide ? 'opacity-0' : ''}`}>
        <p className="role-label flex justify-between gap-4 border-b border-current/30 px-3 py-1.5 text-gr-300">
          <span>{t(ui.sheet.sheet)}</span>
          <span className="tabular-nums">
            <span className="text-datum">{m.n}</span> {t(ui.sheet.of)} {last}
          </span>
        </p>
        <p className="px-3 pt-1 pb-1.5 font-display text-[1.0625rem] leading-tight font-semibold">{t(m.title)}</p>
      </div>
    </div>
  );
}
