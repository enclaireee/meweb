'use client';
// Sheet numbers (Build decisions e): the drawing-sheet border's bottom strip numbers the sheets 01 to 10, one per
// scene, and is the gauge and real navigation (each number jumps to its scene's first rest point). The current
// sheet carries the one accent. In the projects lane the strip numbers the lane's own sheets 06.1 to 06.4 (the
// lane opens from sheet 06, the Understory). React state changes only when the sheet changes; nothing per frame.
import { useEffect, useState } from 'react';
import { beatRanges, scrollToS, subscribeFrame, useLane, type Lane } from '@/engine';
import { ui, type L } from '@/content';
import { mainBeats } from './beats';
import { districts } from './lane-projects';
import { useT } from './lang';

export type SheetMark = { n: string; title: L; section: L; s: number };

const g = ui.gauge;
// The section each main sheet holds, for the accessible name (b3 and b4 are both experience).
const SECTION: L[] = [g.top, g.about, g.education, g.experience, g.experience, g.projects, g.skills, g.awards, g.leadership, g.contact];
const pad = (i: number) => String(i + 1).padStart(2, '0');

function marks(lane: Lane): SheetMark[] {
  if (lane === 'projects') {
    return districts().map((d, i) => {
      const title = d.id === 'shell' ? g.shell : ui.projects.groups[d.id];
      return { n: `06.${i + 1}`, title, section: title, s: d.s };
    });
  }
  const r = beatRanges(mainBeats);
  const titles = ui.sheet.titles;
  return mainBeats.map((b, i) => ({
    n: pad(i),
    title: titles[`b${i}` as keyof typeof titles],
    section: SECTION[i]!,
    // Land on the scene's first rest point, where its text is fully in (where scrolling settles).
    s: r[i]!.start + b.screens * (b.rests?.[0] ?? 0.3),
  }));
}

// Module-level: stable identity (the beat arrays are module constants).
export const SHEETS = { main: marks('main'), projects: marks('projects') };

/** Index of the current sheet in SHEETS[lane]; updates only when it changes. */
export function useSheet(lane: Lane) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const list = SHEETS[lane];
    return subscribeFrame((f) => {
      if (f.lane !== lane) return;
      let i = 0;
      if (lane === 'main') i = Math.min(f.beat, list.length - 1);
      else for (let j = 0; j < list.length; j++) if (f.s >= list[j]!.s - 0.6) i = j;
      setCur(i); // bails out when unchanged
    });
  }, [lane]);
  return cur;
}

export function Gauge() {
  const t = useT();
  const lane = useLane();
  const list = SHEETS[lane];
  const cur = useSheet(lane);

  return (
    <nav data-chrome aria-label={t(lane === 'main' ? g.label : g.lane)} className="sheet-nums pointer-events-none fixed z-50 text-drafting">
      <ol className="grid h-full" style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
        {list.map((m, i) => {
          const on = i === cur;
          return (
            <li key={m.n} className="relative">
              <button
                type="button"
                aria-current={on ? 'location' : undefined}
                onClick={() => scrollToS(m.s, { smooth: true })}
                className="sheet-num group pointer-events-auto absolute inset-x-0 bottom-0 flex cursor-pointer justify-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-datum"
              >
                <span className={`sheet-num-n tabular-nums ${on ? 'text-datum' : 'opacity-70 group-hover:opacity-100'}`}>{m.n}</span>
                <span className="sr-only"> {t(m.section)}</span>
                <span aria-hidden className="sheet-num-tip role-label">
                  {m.title === m.section ? t(m.title) : `${t(m.title)} · ${t(m.section)}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
