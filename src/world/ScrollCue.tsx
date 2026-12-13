'use client';
// Scroll cue (Build decisions c, item 1; drawn as a note in Build decisions e): "Scroll" / "Gulir" in the label
// role over a short hairline, bobbing at the bottom of sheet 01. Waits for the intro (data-chrome), fades out over
// the first 5% of the main lane.
import { useEffect, useRef } from 'react';
import { subscribeFrame } from '@/engine';
import { ui } from '@/content';
import { useT } from './lang';

const FADE = 0.05; // lane progress by which it is gone

export function ScrollCue() {
  const t = useT();
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let last = -1;
    return subscribeFrame((f) => {
      const o = f.lane === 'main' ? Math.round(Math.max(0, 1 - f.progress / FADE) * 100) / 100 : 0;
      if (o === last || !el.current) return;
      last = o;
      el.current.style.opacity = String(o);
      el.current.style.visibility = o > 0 ? '' : 'hidden';
    });
  }, []);
  return (
    <div data-chrome aria-hidden className="pointer-events-none fixed inset-x-0 bottom-[calc(7vh+env(safe-area-inset-bottom))] z-40 flex justify-center portrait:bottom-[calc(54px+env(safe-area-inset-bottom))]">
      <div ref={el} className="cue-bob flex flex-col items-center gap-1.5">
        <span className="role-label text-drafting [text-shadow:0_0_4px_rgb(10_13_16/0.9)]">{t(ui.scroll)}</span>
        <span className="h-6 w-px bg-drafting/70" />
      </div>
    </div>
  );
}
