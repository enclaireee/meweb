// Drawing marks for Direction C, "Section A–A" (Build decisions e). They are annotations on the world, never baked
// into the art: a cutting-plane chain line with its end marks, arrows and letters, and a leader to a label.
// Coordinates are design px of the composition; put them inside an <svg className="dwg"> whose viewBox matches the
// overlay's rect (see b0 and b2). Datum yellow is the accent with one job: the active mark.
import type { CSSProperties } from 'react';

export const DATUM = '#ffd23f';

type CutProps = {
  /** Line ends and height (design px). The end marks sit just outside x0 and x1. */
  x0: number; x1: number; y: number;
  /** Stroke scale: 1 on desktop, about 1.6 on portrait (the canvas renders smaller on a phone). */
  k?: number;
  letter?: string;
  /** Draw the line from the left with the beat's scroll (CSS on --t, transform only): from t = c0 to t = c1. */
  draw?: [number, number];
};

/** Cutting-plane line: long-short chain, heavy end marks, arrows showing the direction of view, a letter at each end. */
export function CutLine({ x0, x1, y, k = 1, letter = 'A', draw }: CutProps) {
  const w = 38 * k; // end mark length
  const a = 11 * k; // arrow half-width
  const ends = [x0 - w * 0.55, x1 + w * 0.55];
  const style = draw ? ({ '--c0': draw[0], '--c1': draw[1] } as CSSProperties) : undefined;
  const end = (cx: number, i: number) => (
    <g key={i} className={draw && i === 1 ? 'cut-end' : undefined} stroke="none">
      <rect x={cx - w / 2} y={y - 3.5 * k} width={w} height={7 * k} />
      <path d={`M${cx - a} ${y + 14 * k}h${2 * a}l${-a} ${20 * k}z`} />
      <text x={cx} y={y + 72 * k} fontSize={26 * k} textAnchor="middle" className="dwg-letter">{letter}</text>
    </g>
  );
  return (
    <g fill={DATUM} style={style}>
      <line
        x1={x0} y1={y} x2={x1} y2={y} stroke={DATUM} strokeWidth={2.4 * k}
        strokeDasharray={`${46 * k} ${10 * k} ${7 * k} ${10 * k}`} className={draw ? 'cut-draw' : undefined}
      />
      {ends.map(end)}
    </g>
  );
}

/** Leader from a point on the art (a dot) through a knee to a horizontal run, with up to two text lines: one above
 *  and one below the run, or both below it (`below`, when the diagonal would cross the first line). */
export function Leader({ from, knee, to, k = 1, lines, size = 21, below = false }: {
  from: [number, number]; knee: [number, number]; to: number; k?: number; lines: string[]; size?: number; below?: boolean;
}) {
  const [kx, ky] = knee;
  const fs = size * k;
  const y = below ? [ky + 1.75 * fs, ky + 3.8 * fs] : [ky - 14 * k, ky + 1.35 * fs];
  return (
    <g>
      <circle cx={from[0]} cy={from[1]} r={7 * k} fill="#e6eaee" />
      <polyline points={`${from[0]},${from[1]} ${kx},${ky} ${to},${ky}`} fill="none" stroke="#e6eaee" strokeWidth={1.6 * k} />
      {lines.map((s, i) => (
        <text key={i} x={to} y={y[i]} fontSize={fs} fill={i === 0 ? '#e6eaee' : '#a3adb7'} strokeWidth={4 * k}>
          {s}
        </text>
      ))}
    </g>
  );
}
