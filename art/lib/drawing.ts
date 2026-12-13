// Shared drawing helpers promoted from the b2-first-fold pilot (algorithms unchanged). Documented in index.ts.
import { bridge, column, ruinWall, tower } from "./gen.ts";
import { arch, cut, difference, noise, rect, union, type Frag, type Poly, type Pt, type Rng, type Shape } from "./shapes.ts";

/* ---------- small geometry ---------- */
/** Poly or Shape -> Shape. */
export const toShape = (s: Poly | Shape): Shape => (typeof s[0]?.[0] === "number" ? [s as Poly] : (s as Shape));
/** Bounding box of a Poly or Shape. */
export const bounds = (s: Poly | Shape) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const ring of toShape(s)) for (const [x, y] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1 };
};
const BIG = rect(-5000, -5000, 12000, 12000);
/** Intersection of two shapes (a AND b). */
export const intersect = (a: Poly | Shape, b: Poly | Shape): Shape => difference(a, difference(BIG, b));
/** Even-odd point-in-shape test. */
export const pointInShape = (s: Shape, x: number, y: number) => {
  let c = false;
  for (const ring of s) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!, [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** x-extent [lo, hi] of a shape on scanline y (sampled every 4 px), or null. */
export const spanAt = (s: Shape, y: number): [number, number] | null => {
  const b = bounds(s); let lo = 1e9, hi = -1e9;
  for (let x = b.x0; x <= b.x1; x += 4) if (pointInShape(s, x, y)) { if (x < lo) lo = x; if (x > hi) hi = x; }
  return hi < lo ? null : [lo, hi];
};
/** Scale a Poly/Shape by k about point c. */
export const scaleAbout = (s: Poly | Shape, k: number, c: Pt): Shape =>
  toShape(s).map((ring) => ring.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k] as Pt));
/** Piecewise-linear y(x) through pts (sorted by x), clamped at the ends. */
export const interp = (pts: Pt[]) => (x: number) => {
  if (x <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); }
  return pts[pts.length - 1]![1];
};
/** Surface y(x) of a ridge polygon closed down to base (ridge()/ridgeH(): last two points are the base corners). */
export const topOf = (poly: Poly) => interp(poly.slice(0, -2));

/* ---------- clipping frags ---------- */
let cid = 0;
const pathOf = (s: Shape) => s.map((p) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z").join("");
/** Clip each frag to a shape (SVG clipPath, one per frag). Bounds are intersected. */
export function clipFrags(fr: Frag[], s: Shape): Frag[] {
  const b = bounds(s);
  return fr.map((f) => { const id = `cf${cid++}`; return { svg: `<clipPath id="${id}"><path d="${pathOf(s)}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${f.svg}</g>`, x0: Math.max(f.x0, b.x0), y0: Math.max(f.y0, b.y0), x1: Math.min(f.x1, b.x1), y1: Math.min(f.y1, b.y1) }; });
}
/** Clip a whole stack of frags with ONE clip group (one frag out). */
export function clipAll(fr: Frag[], s: Shape): Frag {
  const b = bounds(s), id = `ca${cid++}`;
  const x0 = Math.max(Math.min(...fr.map((f) => f.x0)), b.x0), y0 = Math.max(Math.min(...fr.map((f) => f.y0)), b.y0);
  const x1 = Math.min(Math.max(...fr.map((f) => f.x1)), b.x1), y1 = Math.min(Math.max(...fr.map((f) => f.y1)), b.y1);
  return { svg: `<clipPath id="${id}"><path d="${pathOf(s)}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${fr.map((f) => f.svg).join("")}</g>`, x0, y0, x1, y1 };
}

/* ---------- harmonic edges: 3 noise octaves, each 0.45x the previous amplitude and ~2.3x the frequency ---------- */
const OCT = 3, AMP_K = 0.45, FREQ_K = 2.3;
/** Subdivide a polyline so no segment is much longer than `step`. */
export const densify = (pts: Pt[], step: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!, b = pts[i + 1]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  out.push(pts[pts.length - 1]!);
  return out;
};
const smooth = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
/** Displace an open polyline along its outward normal (left of travel = outward when travelling left to right over a top). */
export function harmonic(pts: Pt[], seed: number, A0: number, L0: number, taper = 70, step = 5): Pt[] {
  const d = densify(pts, step), ns = [noise(seed), noise(seed + 17), noise(seed + 41)];
  const S: number[] = [0];
  for (let i = 1; i < d.length; i++) S.push(S[i - 1]! + Math.hypot(d[i]![0] - d[i - 1]![0], d[i]![1] - d[i - 1]![1]));
  const tot = S[S.length - 1]!;
  return d.map(([x, y], i) => {
    const a = d[Math.max(0, i - 1)]!, b = d[Math.min(d.length - 1, i + 1)]!;
    let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    let disp = 0;
    for (let k = 0; k < OCT; k++) disp += ns[k]!(S[i]! / (L0 / Math.pow(FREQ_K, k)), k * 3.1) * A0 * Math.pow(AMP_K, k);
    const tp = taper ? smooth(Math.min(S[i]!, tot - S[i]!) / taper) : 1;
    return [x + ty * disp * tp, y - tx * disp * tp] as Pt;
  });
}
/** Harmonic ridge top line y(x), closed down to base (same polygon form as ridge()). */
export function ridgeH(x0: number, x1: number, y: number, base: number, A0: number, L0: number, seed: number, step = 8): Poly {
  const ns = [noise(seed), noise(seed + 17), noise(seed + 41)], pts: Poly = [];
  for (let x = x0; ; x += step) {
    const xx = Math.min(x, x1); let dy = 0;
    for (let k = 0; k < OCT; k++) dy += ns[k]!(xx / (L0 / Math.pow(FREQ_K, k)), k * 3.1) * A0 * Math.pow(AMP_K, k);
    pts.push([xx, y - dy]);
    if (xx >= x1) break;
  }
  return [...pts, [x1, base], [x0, base]];
}

/* ---------- hatching ---------- */
export type HatchOpts = { angle?: number; gap?: number; width?: number; color: string; opacity?: number; seed?: number };
/**
 * Parallel hatch lines clipped to `shape` (cut-rock section). angle: degrees of line direction, 45 = rising to the right
 * (pilot default); gap: perpendicular spacing; seed: if given, jitters line spacing +-20% (else perfectly regular).
 */
export function hatch(shape: Poly | Shape, o: HatchOpts): Frag {
  const { angle = 45, gap = 9, width = 1.6, color, opacity, seed } = o;
  const s = toShape(shape), b = bounds(s);
  let d = "";
  if (angle === 45 && seed === undefined) {
    const step = gap * Math.SQRT2;
    for (let c = Math.floor((b.x0 + b.y0) / step) * step; c <= b.x1 + b.y1; c += step) d += `M${(c - (b.y1 + 4)).toFixed(1)} ${b.y1 + 4}L${(c - (b.y0 - 4)).toFixed(1)} ${b.y0 - 4}`;
  } else {
    const a = (angle * Math.PI) / 180, tx = Math.cos(a), ty = -Math.sin(a), nx = -ty, ny = tx; // line dir t, normal n
    const cs = [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]] as const;
    const nc = cs.map(([x, y]) => x * nx + y * ny), tc = cs.map(([x, y]) => x * tx + y * ty);
    const c0 = Math.min(...nc), c1 = Math.max(...nc), t0 = Math.min(...tc) - 4, t1 = Math.max(...tc) + 4;
    const rj = seed === undefined ? null : noise(seed);
    for (let c = Math.floor(c0 / gap) * gap, i = 0; c <= c1; i++) {
      const cc = c + (rj ? rj(i * 0.7, 3.3) * gap * 0.2 : 0);
      d += `M${(cc * nx + t0 * tx).toFixed(1)} ${(cc * ny + t0 * ty).toFixed(1)}L${(cc * nx + t1 * tx).toFixed(1)} ${(cc * ny + t1 * ty).toFixed(1)}`;
      c += gap;
    }
  }
  const op = opacity === undefined ? "" : ` stroke-opacity="${opacity}"`;
  const lines: Frag = { svg: `<path d="${d}" stroke="${color}" stroke-width="${width}"${op} fill="none"/>`, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 };
  return clipFrags([lines], s)[0]!;
}

/* ---------- structures ---------- */
export type Structure = { body: Shape; holes: Shape; w: number; h: number };
export const STRUCT_KINDS = ["pitched", "arch", "dome", "bridge", "broken", "gate", "spire", "tower"] as const;
export type StructKind = (typeof STRUCT_KINDS)[number];
/** One silhouette building of `kind` standing on y with left edge x, scale k. Pass `holes` to sheet(). */
export function structure(r: Rng, kind: string, x: number, y: number, k: number): Structure {
  const J = (p: Poly, j = 0.8) => cut(p, r, j, 24);
  switch (kind) {
    case "pitched": { const h = r.range(55, 90) * k, w = h * r.range(0.35, 0.5) + 8; return { body: union(J(rect(x, y - h, w, h)), [[x - 4, y - h], [x + w + 4, y - h], [x + w * 0.5, y - h - w * 0.85]]), holes: [arch(r, x + w / 2, y - h * 0.25, w * 0.3, w * 0.5, 0.3)], w, h: h + w * 0.85 }; }
    case "arch": { const w = r.range(70, 110) * k, h = r.range(48, 64) * k; return { body: difference(J(rect(x, y - h, w, h)), arch(r, x + w / 2, y, w * 0.5, h * 0.72, 0.6)), holes: [], w, h }; }
    case "dome": { const w = r.range(44, 60) * k, h = r.range(46, 62) * k, dh = h * 0.55, cx = x + w / 2; const cap: Poly = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); cap.push([cx - Math.cos(a) * w / 2, y - h * 0.45 - Math.sin(a) * dh]); } return { body: union(J(rect(x, y - h * 0.45, w, h * 0.45)), cap, rect(cx - 1.5, y - h * 0.45 - dh - 9, 3, 10)), holes: [arch(r, cx, y, w * 0.28, h * 0.3, 0.3)], w, h: h + 8 }; }
    case "bridge": { const w = r.range(90, 130) * k; return { body: bridge(r, x, x + w, y - 24 * k, 5, 2), holes: [], w, h: 36 * k }; }
    case "broken": { const w = r.range(100, 150) * k, h = r.range(30, 42) * k, q = ruinWall(r, x, y, w, h); return { body: q.body, holes: q.holes, w, h }; }
    case "gate": { const gap = r.range(34, 46) * k, h = r.range(48, 62) * k; return { body: union(column(r, x, y, 8, h, false), column(r, x + gap, y, 8, h * 0.9, false), rect(x - 6, y - h - 6, gap + 20, 7)), holes: [], w: gap + 12, h: h + 8 }; }
    case "spire": { const h = r.range(95, 125) * k, w = r.range(11, 15) * k; return { body: union(J(rect(x, y - h * 0.55, w, h * 0.55)), [[x - 2, y - h * 0.55], [x + w + 2, y - h * 0.55], [x + w / 2, y - h]]), holes: [], w, h }; }
    default: { const h = r.range(70, 90) * k, q = tower(r, x + 12, y + 2, 24 * k, h, { windows: 2 }); return { body: q.body, holes: q.holes, w: 26 * k, h }; }
  }
}

export type PlacedStructure = Structure & { kind: StructKind; x: number; y: number };
export type StructuresOpts = { x0: number; x1: number; baseY: (x: number) => number; k: number; n: number; minGap: number; maxGap: number };
/**
 * Place up to n structures left to right between x0 and x1 (fewer if they do not fit). No two neighbours share a kind
 * (kinds cycle through a shuffled bag), each size scale differs >= 15% from the previous, gaps are random in [minGap,maxGap]
 * and never repeat within 10%. Stands on baseY(x) (the lower of its two ends). Merge with union(); collect holes.
 */
export function structures(r: Rng, o: StructuresOpts): PlacedStructure[] {
  const out: PlacedStructure[] = [];
  let x = o.x0, bag: StructKind[] = [], prev: StructKind | null = null, prevK = 0, prevGap = 0;
  for (let i = 0; i < o.n; i++) {
    if (!bag.length) {
      bag = [...STRUCT_KINDS];
      for (let j = bag.length - 1; j > 0; j--) { const q = r.int(0, j + 1); [bag[j], bag[q]] = [bag[q]!, bag[j]!]; }
      if (bag[bag.length - 1] === prev && bag.length > 1) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1]!, bag[0]!];
    }
    const kind = bag.pop()!;
    let ks = r.range(0.75, 1.3);
    for (let t = 0; t < 8 && prevK && Math.abs(ks - prevK) / prevK < 0.15; t++) ks = r.range(0.75, 1.3);
    const y0 = Math.max(o.baseY(x), o.baseY(x + 60 * o.k)) + 2;
    const s = structure(r, kind, x, y0, o.k * ks);
    if (x + s.w > o.x1) break;
    const y = Math.max(o.baseY(x), o.baseY(x + s.w)) + 2;
    const placed = y === y0 ? s : structure(r, kind, x, y, o.k * ks); // re-stand on the real ground if it differs
    out.push({ ...placed, kind, x, y });
    let gap = r.range(o.minGap, o.maxGap);
    for (let t = 0; t < 8 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.1; t++) gap = r.range(o.minGap, o.maxGap);
    x += placed.w + gap; prev = kind; prevK = ks; prevGap = gap;
  }
  return out;
}
