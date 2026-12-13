// b2-first-fold, Direction C "Section A-A": the mountain is baked as split sprites (lid above the cut, front below,
// hatched cut rock, unlit + lit ember interior, window glow). Run: npx tsx art/b2-first-fold/build.ts
// Per-layer scale/quality (bible s13), so layers are baked with bakeLayer and the manifest is written here in the bakeBeat format.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT, arch, bakeLayer, bridge, column, composite, cut, difference, fern, glow, layer, mist, mix, noise, offset,
  pine, rect, rng, roots, ruinWall, scatter, sheet, stairs, strata, tower, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "b2-first-fold";
const P: Palette = {
  "gr-950": "#0a0d10", "gr-900": "#11161b", "gr-800": "#1a2128", "gr-700": "#252e37", "gr-600": "#36424d", "gr-500": "#55626e",
  "gr-400": "#7b8794", "gr-300": "#a3adb7", "gr-200": "#c8d0d7", "gr-100": "#e6eaee",
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318", "em-500": "#b0461f",
  "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "sh-gr": "#050709", "sh-em": "#0d0402",
};
const cm = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);
const R = (n: number) => rng(42000 + n);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ---------- generic helpers (from the previous build) ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;
const flat = (s: Poly | Shape): Shape => (typeof s[0]?.[0] === "number" ? [s as Poly] : (s as Shape));
const bnd = (s: Poly | Shape) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const ring of flat(s)) for (const [x, y] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1 };
};
const BIG = rect(-5000, -5000, 12000, 12000);
const inter = (a: Poly | Shape, b: Poly | Shape): Shape => difference(a, difference(BIG, b));
const inside = (s: Shape, x: number, y: number) => {
  let c = false;
  for (const ring of s) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!, [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** x-extent of a shape on scanline y. */
const span = (s: Shape, y: number): [number, number] | null => {
  const b = bnd(s); let lo = 1e9, hi = -1e9;
  for (let x = b.x0; x <= b.x1; x += 4) if (inside(s, x, y)) { if (x < lo) lo = x; if (x > hi) hi = x; }
  return hi < lo ? null : [lo, hi];
};
const scaleAbout = (s: Poly | Shape, k: number, c: Pt): Shape => flat(s).map((ring) => ring.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k] as Pt));
const interp = (pts: Pt[]) => (x: number) => {
  if (x <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); }
  return pts[pts.length - 1]![1];
};
/** surface y(x) of a ridge polygon (closed down to base: last two points are the base corners). */
const topOf = (poly: Poly) => interp(poly.slice(0, -2));

/* ---------- harmonic edges: 3 noise octaves, each 0.45x the previous amplitude and ~2.3x the frequency ---------- */
const OCT = 3, AMP_K = 0.45, FREQ_K = 2.3;
const densify = (pts: Pt[], step: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!, b = pts[i + 1]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  out.push(pts[pts.length - 1]!);
  return out;
};
const smooth = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
/** Displace an open polyline along its outward normal (left of travel = outward when travelling left to right over a top). */
function harmonic(pts: Pt[], seed: number, A0: number, L0: number, taper = 70, step = 5): Pt[] {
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
/** Harmonic ridge top line, y(x), closed down to base (same polygon form as ridge()). */
function ridgeH(x0: number, x1: number, y: number, base: number, A0: number, L0: number, seed: number, step = 8): Poly {
  const ns = [noise(seed), noise(seed + 17), noise(seed + 41)], pts: Poly = [];
  for (let x = x0; ; x += step) {
    const xx = Math.min(x, x1); let dy = 0;
    for (let k = 0; k < OCT; k++) dy += ns[k]!(xx / (L0 / Math.pow(FREQ_K, k)), k * 3.1) * A0 * Math.pow(AMP_K, k);
    pts.push([xx, y - dy]);
    if (xx >= x1) break;
  }
  return [...pts, [x1, base], [x0, base]];
}

/** Light context: constant direction toward the moon, or radial from a source. */
type Ctx = { dir?: Pt; src?: Pt; rim: string };
const OUT: Ctx = { dir: [0.55, -0.83], rim: "gr-400" };
type PaperOpts = { holes?: (Poly | Shape)[]; rm?: number; opacity?: number; noRim?: boolean; shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number }; noInner?: boolean };
function paper(shape: Poly | Shape, fill: string, b: Band, c: Ctx, o: PaperOpts = {}): Frag {
  const bb = bnd(shape);
  let lx = c.dir ? c.dir[0] : c.src![0] - (bb.x0 + bb.x1) / 2, ly = c.dir ? c.dir[1] : c.src![1] - (bb.y0 + bb.y1) / 2;
  const d = Math.hypot(lx, ly) || 1; lx /= d; ly /= d;
  return sheet(shape, fill, {
    holes: o.holes, opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P["sh-gr"], blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, P[c.rim]!, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P["sh-gr"] } : undefined,
  });
}
/** Stacked sheets, each tier = outline inset by i*inset, clipped (so cut edges stay flush), fills[0] outermost. */
function tiers(outline: Shape, clip: Shape, fills: string[], inset: number, b: Band, c: Ctx, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  fills.forEach((f, i) => {
    const s = inter(i ? offset(outline, -inset * i) : outline, clip);
    if (!s.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(s, f, bb, c, o));
  });
  return out;
}
let cid = 0;
const pathOf = (s: Shape) => s.map((p) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z").join("");
/** Clip painted frags to a shape (SVG clipPath). */
function clipFrags(fr: Frag[], s: Shape): Frag[] {
  const b = bnd(s);
  return fr.map((f) => { const id = `cf${cid++}`; return { svg: `<clipPath id="${id}"><path d="${pathOf(s)}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${f.svg}</g>`, x0: Math.max(f.x0, b.x0), y0: Math.max(f.y0, b.y0), x1: Math.min(f.x1, b.x1), y1: Math.min(f.y1, b.y1) }; });
}
/** Clip a whole stack of frags with ONE clip group (one frag out). */
function clipAll(fr: Frag[], s: Shape): Frag {
  const b = bnd(s), id = `ca${cid++}`;
  const x0 = Math.max(Math.min(...fr.map((f) => f.x0)), b.x0), y0 = Math.max(Math.min(...fr.map((f) => f.y0)), b.y0);
  const x1 = Math.min(Math.max(...fr.map((f) => f.x1)), b.x1), y1 = Math.min(Math.max(...fr.map((f) => f.y1)), b.y1);
  return { svg: `<clipPath id="${id}"><path d="${pathOf(s)}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${fr.map((f) => f.svg).join("")}</g>`, x0, y0, x1, y1 };
}
const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

/* ---------- geometry ---------- */
// Asymmetric mountain: steep stepped left flank, summit near x 968, notch on the right shoulder, a lower secondary peak at x 1276, second notch.
const OUT_PTS: Pt[] = [
  [280, 1010], [338, 935], [372, 890], [420, 868], [462, 806], [498, 782], [516, 722], [566, 694], [588, 622], [640, 580], [676, 520], [722, 482],
  [748, 436], [800, 414], [822, 350], [866, 296], [898, 214], [934, 150], [968, 108], [1002, 128], [1020, 180], [1052, 214], [1072, 250],
  [1118, 276], [1150, 300], [1192, 322], [1214, 374], [1252, 344], [1292, 298], [1326, 336], [1346, 392], [1372, 430], [1392, 424], [1414, 520],
  [1448, 568], [1478, 640], [1520, 716], [1546, 790], [1596, 880], [1640, 1010],
];
// Lit (moon side) / shade division line, runs just left of the window.
const DIV_PTS: Pt[] = [[968, 20], [980, 250], [1000, 430], [985, 570], [962, 700], [975, 860], [990, 1090]];
const mapP = (x: number, y: number): Pt => [615 + 0.78 * (540 + 0.94 * (x - 960) - 615), 260 + 1.444 * (y - 110)]; // b1 mapping, narrowed 0.78 about the window x
type G = {
  W: number; H: number; s: string; portrait: boolean; k: number; seed: number;
  m: (x: number, y: number) => Pt; win: { c: Pt; w: number; h: number }; yc: number; band: number; shell: number;
  outline: Shape; hollow: Shape; shadeRegion: Shape; litRegion: Shape;
};
const mkG = (portrait: boolean): G => {
  const m = portrait ? mapP : (x: number, y: number): Pt => [x, y];
  const poly = harmonic(OUT_PTS.map(([x, y]) => m(x, y)), portrait ? 4107 : 4101, 8, 260);
  const outline = union(poly);
  const shell = portrait ? 50 : 46;
  const div = harmonic(DIV_PTS.map(([x, y]) => m(x, y)), portrait ? 4207 : 4201, 6, 180, 0, 8);
  const d0 = div[0]![1], d1 = div[div.length - 1]![1];
  return {
    W: portrait ? 1080 : 1920, H: portrait ? 1920 : 1080, s: portrait ? "-p" : "", portrait, k: portrait ? 1.3 : 1, seed: portrait ? 100 : 0, m,
    win: portrait ? { c: [615, 968], w: 60, h: 86 } : { c: [1040, 600], w: 56, h: 80 },
    yc: portrait ? 968 : 600, band: portrait ? 24 : 22, shell,
    outline, hollow: offset(outline, -shell),
    shadeRegion: union([[-4000, d0], ...div, [-4000, d1]]), litRegion: union([[4000, d0], ...div, [4000, d1]]),
  };
};

/* ---------- sky ---------- */
function skyLayer(): Layer {
  const r = R(1), W = 1920, H = 1080, out: Frag[] = [];
  out.push(sheet(rect(0, 0, W, H), P["gr-950"]!, { shadow: false }));
  out.push(sheet(cut(rect(-20, 200, W + 40, H - 160), r, 3, 60), cm("gr-950", "gr-900", 0.5), { shadow: false }));
  out.push(sheet(cut(rect(-20, 480, W + 40, H - 440), r, 3, 60), P["gr-900"]!, { shadow: false }));
  out.push(sheet(cut(rect(-20, 800, W + 40, H - 760), r, 3, 60), cm("gr-900", "gr-800", 0.6), { shadow: false }));
  out.push(sheet(cut(rect(-20, 900, W + 40, H - 860), r, 3, 60), P["gr-800"]!, { shadow: false }));
  const star = (x: number, y: number, s: number): Poly => [[x, y - s], [x + s * 0.6, y], [x, y + s], [x - s * 0.6, y]];
  const reg = [{ x0: 0, y0: 0, x1: 560, y1: 330 }, { x0: 1360, y0: 0, x1: 1920, y1: 360 }];
  [[0.5, 40], [0.35, 36]].forEach(([op, n]) => {
    for (const rg of reg) out.push(plain(scatter(r, rg, n!, (x, y) => star(x, y, r.range(1.6, 3)), 18), P["gr-200"]!, op));
  });
  return layer("sky", 0, ...out);
}

/* ---------- range-far ---------- */
function rangeFar(g: G): Layer {
  const r = R(2 + g.seed), out: Frag[] = [];
  const [y0, y1] = [g.m(0, 770)[1], g.m(0, 860)[1]];
  const mk = (x0: number, x1: number, y: number, A: number, seed: number) => ridgeH(x0, x1, y, y + 400, A, 520, seed, 10);
  const left = mk(-100, g.W * 0.62, y0, 90, 21 + g.seed), right = mk(g.W * 0.38, g.W + 100, y0 - 10, 100, 22 + g.seed);
  const left2 = mk(-100, g.W * 0.7, y1, 70, 23 + g.seed), right2 = mk(g.W * 0.3, g.W + 100, y1, 80, 24 + g.seed);
  const stk = (poly: Poly, fills: string[]) => tiers(union(poly), [BIG], fills, 5, B.far, { dir: [0.55, -0.83], rim: "gr-500" }, { noInner: true, rm: 0.4 });
  out.push(...stk(right, [cm("gr-700", "gr-600", 0.3), cm("gr-700", "gr-600", 0.7)]), ...stk(left, [P["gr-700"]!, cm("gr-700", "gr-600", 0.4)]));
  out.push(...stk(right2, [cm("gr-700", "gr-600", 0.6), P["gr-600"]!]), ...stk(left2, [cm("gr-800", "gr-700", 0.6), P["gr-700"]!]));
  const tl = topOf(left2), tr = topOf(right2), pl = topOf(left), pr = topOf(right);
  const pinesL: Shape[] = [], pinesR: Shape[] = [], pinesFar: Shape[] = [];
  for (let i = 0; i < 24; i++) { const x = r.range(-60, g.W * 0.64); pinesL.push(pine(r, x, tl(x) + 6, r.range(16, 30))); }
  for (let i = 0; i < 20; i++) { const x = r.range(g.W * 0.4, g.W + 60); pinesR.push(pine(r, x, tr(x) + 6, r.range(16, 30))); }
  for (let i = 0; i < 20; i++) { const x = r.range(-60, g.W + 60); pinesFar.push(pine(r, x, (x < g.W * 0.5 ? pl(x) : pr(x)) + 5, r.range(11, 20))); }
  out.push(plain(union(...pinesFar), P["gr-800"]!), plain(union(...pinesL), P["gr-800"]!), plain(union(...pinesR), cm("gr-800", "gr-700", 0.4)));
  // two tiny towers, different shapes: a windowed tower and a broken column stump
  const t1 = tower(r, g.W * 0.9, tr(g.W * 0.9) + 4, 9, 24, { windows: 1 });
  const stump = column(r, g.W * 0.12, tl(g.W * 0.12) + 4, 9, 26, true);
  out.push(paper(union(t1.body, stump), P["gr-800"]!, B.far, { dir: [0.55, -0.83], rim: "gr-500" }, { holes: t1.holes, rm: 0.25 }));
  return layer("range-far" + g.s, 1, ...out);
}

/* ---------- face detail (graphite) ---------- */
type Tones = { tiers: string[]; bA: string; bB: string; struct: string; dark: string; veg: string; ledge: string; rm: number };
const TSH: Tones = { // shade side: calm-safe (all fills luminance <= 0.10)
  tiers: [P["gr-900"]!, P["gr-800"]!, cm("gr-800", "gr-700", 0.5), P["gr-700"]!],
  bA: cm("gr-800", "gr-700", 0.15), bB: cm("gr-800", "gr-700", 0.7), struct: cm("gr-900", "gr-800", 0.5),
  dark: P["gr-950"]!, veg: P["gr-950"]!, ledge: cm("gr-800", "gr-900", 0.4), rm: 0.25,
};
const TLIT: Tones = { // moon side
  tiers: [P["gr-700"]!, P["gr-600"]!, cm("gr-600", "gr-500", 0.5), P["gr-500"]!],
  bA: cm("gr-700", "gr-600", 0.2), bB: cm("gr-600", "gr-500", 0.3), struct: cm("gr-800", "gr-700", 0.5),
  dark: P["gr-900"]!, veg: P["gr-800"]!, ledge: cm("gr-700", "gr-800", 0.5), rm: 0.5,
};
type Struct = { body: Shape; holes: Poly[]; w: number; h: number };
function mkStruct(r: Rng, kind: string, x: number, y: number, k: number): Struct {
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
type DOpts = { bands: number; wins: number; kinds: string[]; zig: boolean; ledges: number[]; avoid?: { x: number; y: number; rx: number; ry: number } };
function faceDetail(g: G, r: Rng, inner: Shape, T: Tones, o: DOpts): Frag[] {
  const bb = bnd(inner), out: Frag[] = [], k = g.k;
  const hgt = bb.y1 - bb.y0, kinds = [...o.kinds];
  const free = (x: number, y: number, pad = 0) => inside(inner, x, y) && !(o.avoid && Math.abs(x - o.avoid.x) < o.avoid.rx + pad && Math.abs(y - o.avoid.y) < o.avoid.ry + pad);
  const bands = strata(r, { x0: bb.x0 - 30, x1: bb.x1 + 30, y: bb.y0 + hgt * 0.06, base: bb.y1 + 50, bands: o.bands });
  bands.forEach((s, i) => out.push(paper(inter(s, inner), mix(T.bA, T.bB, o.bands > 1 ? i / (o.bands - 1) : 0), B.mid, OUT, { rm: T.rm, noInner: true, shadow: { dx: 0, dy: 6, blur: 8, opacity: 0.3 } })));
  // dark windows, varied sizes (3 to 12 px wide)
  const win: Poly[] = [];
  for (let i = 0, tries = 0; i < o.wins && tries < 3000; tries++) {
    const x = r.range(bb.x0, bb.x1), y = r.range(bb.y0 + 20, bb.y1 - 12);
    if (!free(x, y, 8)) continue;
    const w = r() < 0.15 ? r.range(9, 13) : r.range(3, 8);
    win.push(arch(r, x, y, w, w * r.range(1.3, 1.9), 0.2)); i++;
  }
  const veg: Shape[] = [], hang: Shape[] = [], struct: Shape[] = [], strHoles: Poly[] = [], ledgeS: Poly[] = [], stair: Poly[] = [];
  const ledgeInfo: { y: number; a: number; b: number }[] = [];
  o.ledges.forEach((fy, li) => {
    const y = bb.y0 + hgt * fy, sp = span(inner, y);
    if (!sp) return;
    const a = sp[0] + 10, b = sp[1] - 10;
    if (b - a < 80) return;
    ledgeInfo.push({ y, a, b });
    ledgeS.push(cut(rect(a, y, b - a, r.range(12, 18)), r, 1.5, 34));
    let x = a + r.range(6, 30);
    while (x < b - 30) {
      const t = r();
      const clear = (hh: number, ww: number) => free(x, y - hh, 4) && free(x + ww, y - hh, 4) && free(x + ww, y - 4, 4);
      if (kinds.length && t < 0.45) { const S0 = mkStruct(r, kinds[0]!, x, y + 2, k); if (clear(S0.h, S0.w)) { kinds.shift(); struct.push(S0.body); strHoles.push(...S0.holes); x += S0.w + r.range(30, 70); } else x += r.range(14, 30); }
      else if (t < 0.8) { for (let q = 0; q < r.int(2, 4); q++) { const hh = r.range(22, 54); if (free(x, y - hh, 4)) veg.push(pine(r, x, y + 1, hh)); x += r.range(8, 18); } x += r.range(10, 30); }
      else { if (free(x, y - 26, 2)) veg.push(fern(r, x, y + 1, r.range(16, 34), r.range(-0.6, 0.6))); x += r.range(16, 40); }
    }
    for (let q = 0; q < 2 + (li % 2); q++) { const vx = r.range(a + 10, b - 10), vl = r.range(30, 90); if (free(vx, y + vl, 4)) hang.push(vine(r, vx, y + 12, vl, 9)); }
  });
  const rowW: Poly[] = [], rowF: Poly[] = [];
  ledgeInfo.forEach((lg, i) => {
    const nextY = ledgeInfo[i + 1]?.y ?? bb.y1;
    for (const dy of [34, 60, 86]) {
      const y = lg.y + dy; if (y > nextY - 22) continue;
      for (let x = lg.a + 8; x < lg.b - 8; x += r.range(12, 46)) {
        if (r() < 0.3 || !free(x, y, 6)) continue;
        const w = r.range(3, 7.5), h = w * r.range(1.3, 2);
        rowW.push(arch(r, x, y, w, h, 0.2)); rowF.push(arch(r, x, y + 1.5, w + 3.5, h + 3, 0.2));
      }
    }
  });
  if (o.zig && ledgeInfo.length >= 2) {
    const l0 = ledgeInfo[0]!, l1 = ledgeInfo[ledgeInfo.length - 1]!;
    const flights = 2, fh = (l1.y - l0.y) / flights;
    const cx = (l0.a + l0.b) / 2 + r.range(-40, 40);
    for (let i = 0; i < flights; i++) {
      const w = 76 * r.vary(0.2), dir = i % 2 ? -1 : 1, x0 = cx - w / 2 + r.range(-10, 10), y = l0.y + 14 + i * fh;
      if (free(x0, y, 4) && free(x0 + w, y + fh, 4)) stair.push(stairs(x0, y, w, fh * 0.8, Math.round(w / r.range(4, 6)), dir as 1 | -1));
    }
  }
  if (ledgeS.length) out.push(paper(union(...ledgeS), T.ledge, B.mid, OUT, { rm: T.rm, holes: [] }));
  if (rowF.length) out.push(plain(union(...rowF), mix(T.bB, T.dark, 0.3)));
  if (rowW.length) out.push(plain(union(...rowW), T.dark));
  if (win.length) out.push(plain(union(...win), T.dark));
  if (stair.length) out.push(paper(union(...stair), T.dark, B.mid, OUT, { rm: T.rm, noInner: true }));
  if (struct.length) out.push(paper(union(...struct), T.struct, B.mid, OUT, { holes: strHoles, rm: T.rm }));
  if (veg.length || hang.length) out.push(plain(union(...veg, ...hang), T.veg));
  return out;
}

/* ---------- the mountain front: lid (above y_cut) and lower face ---------- */
function windowShapes(g: G) {
  const r = R(77 + g.seed), { c, w, h } = g.win, by = c[1] + h / 2;
  const outer = arch(r, c[0], by, w, h, 0.4);
  const core = arch(r, c[0], by - 6, w * 0.55, h * 0.7, 0.3);
  const halo = arch(r, c[0], by + 8, w + 24, h + 20, 0.5);
  const mullion = union(rect(c[0] - 1.2, c[1] - h * 0.42, 2.4, h * 0.95), rect(c[0] - w / 2 + 3, c[1] - 1.2, w - 6, 2.4));
  return { outer, core, halo, mullion };
}
function front(g: G, upper: boolean): Layer {
  const r = R((upper ? 13 : 14) + g.seed), yc = g.yc, ov = g.portrait ? 3 : 2;
  // build region extends past the cut so no rim, shadow or inner shadow forms along it; then clip (lid overlaps 2/3 px below y_cut)
  const half: Shape = upper ? [rect(-1000, -1000, 6000, yc + 60 + 1000)] : [rect(-1000, yc - 60, 6000, 3000)];
  const clipR: Shape = upper ? [rect(-1000, -1000, 6000, yc + ov + 1000)] : [rect(-1000, yc, 6000, 3000)];
  const W = windowShapes(g);
  const FSH = { blur: 7, opacity: 0.3 };
  const out: Frag[] = [];
  out.push(...tiers(g.outline, inter(half, g.shadeRegion), TSH.tiers, 14, B.hero, OUT, { rm: TSH.rm, shadow: FSH }));
  out.push(...tiers(g.outline, inter(half, g.litRegion), TLIT.tiers, 14, B.hero, OUT, { rm: TLIT.rm, shadow: FSH }));
  const band = rect(-1000, yc - 12, 6000, 24);
  const base = difference(inter(offset(g.outline, -26), half), band);
  const innerSh = inter(base, g.shadeRegion);
  const innerLi = difference(inter(base, g.litRegion), offset(W.halo, 6));
  const avoid = { x: g.win.c[0], y: g.win.c[1], rx: g.win.w / 2 + 18, ry: g.win.h / 2 + 20 };
  const k = g.k;
  out.push(...faceDetail(g, r, innerSh, TSH, upper
    ? { bands: 4, wins: Math.round(16 * k), kinds: ["dome", "bridge"], zig: false, ledges: [0.2, 0.46, 0.72] }
    : { bands: 7, wins: Math.round(20 * k), kinds: ["pitched", "broken", "spire"], zig: true, ledges: [0.1, 0.27, 0.44, 0.61, 0.78] }));
  out.push(...faceDetail(g, R((upper ? 15 : 16) + g.seed), innerLi, TLIT, upper
    ? { bands: 5, wins: Math.round(14 * k), kinds: ["tower", "gate"], zig: false, ledges: [0.18, 0.42, 0.7], avoid }
    : { bands: 7, wins: Math.round(22 * k), kinds: ["arch", "dome", "gate", "bridge"], zig: false, ledges: [0.1, 0.27, 0.44, 0.61, 0.78], avoid }));
  // the one warm point on the outside: halo (em-400), frame (em-300), core (em-200), mullions (em-700)
  out.push(glow(g.win.c[0], g.win.c[1], 70, P["em-400"]!, { opacity: 0.55, core: P["em-300"]! }));
  out.push(plain(W.halo, P["em-400"]!, 0.38), plain(W.outer, P["em-300"]!), plain(W.core, P["em-200"]!), plain(W.mullion, P["em-700"]!, 0.8));
  return layer((upper ? "front-upper" : "front-lower") + g.s, upper ? 7 : 6, clipAll(out, clipR));
}

/* ---------- section: hatched cut rock ---------- */
function section(g: G): Layer {
  const yc = g.yc, hollowCut = inter(g.hollow, [rect(-1000, -1000, 6000, yc + 1000)]);
  const ring = inter(difference(g.outline, g.hollow), [rect(-1000, -1000, 6000, yc + 1000)]);
  const bandS = inter(g.outline, [rect(-1000, yc - g.band, 6000, g.band)]);
  const shape = union(ring, bandS);
  const sp = g.portrait ? 12 : 9, lw = g.portrait ? 2 : 1.6;
  const b = bnd(shape), step = sp * Math.SQRT2;
  let d = "";
  for (let c = Math.floor((b.x0 + b.y0) / step) * step; c <= b.x1 + b.y1; c += step) d += `M${(c - (b.y1 + 4)).toFixed(1)} ${b.y1 + 4}L${(c - (b.y0 - 4)).toFixed(1)} ${b.y0 - 4}`;
  const lines: Frag = { svg: `<path d="${d}" stroke="${P["gr-500"]}" stroke-width="${lw}" fill="none"/>`, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 };
  const edgeW = g.portrait ? 2.4 : 2;
  const edge: Frag = { svg: `<path d="${pathOf(shape)}" fill="none" stroke="${P["gr-300"]}" stroke-width="${edgeW}" stroke-linejoin="round" fill-rule="evenodd"/>`, x0: b.x0 - 3, y0: b.y0 - 3, x1: b.x1 + 3, y1: b.y1 + 3 };
  void hollowCut;
  return layer("section" + g.s, 5, sheet(shape, P["gr-800"]!, { shadow: false }), ...clipFrags([lines], shape), edge);
}

/* ---------- interior: one function, palette switch (unlit = dark ember tone on tone; lit = ember, bright at the window) ---------- */
function arcadeV(r: Rng, x0: number, x1: number, baseY: number, wallH: number): Shape {
  const pts: Poly = [[x0, baseY]];
  for (let x = x0; x < x1;) {
    const w = r.range(12, 34), top = baseY - wallH * (r() < 0.22 ? r.range(0.55, 0.78) : r.range(0.86, 1));
    pts.push([x, top], [Math.min(x1, x + w), top]); x += w;
  }
  pts.push([x1, baseY]);
  const holes: Poly[] = [];
  for (let x = x0 + r.range(6, 14); x < x1 - 20;) {
    const w = r.range(14, 40), h = Math.min(wallH * 0.74, w * r.range(1.3, 1.9));
    if (r() > 0.14) holes.push(arch(r, x + w / 2, baseY, w, h, 0.5));
    x += w + r.range(5, 18);
  }
  const tiny: Poly[] = [];
  for (let x = x0 + 8; x < x1 - 10; x += r.range(14, 30)) { const w = r.range(4, 9); if (r() < 0.7) tiny.push(arch(r, x, baseY - wallH * 0.82, w, w * 1.6, 0.2)); }
  return difference(union(cut(pts, r, 0.8, 30)), ...holes, ...tiny);
}
function interior(g: G, lit: boolean): Layer {
  const r = R(30 + g.seed), [wx, wy] = g.win.c, sc = g.portrait ? 1.15 : 1;
  const X = (x: number) => g.m(x, 0)[0], Y = (y: number) => g.m(0, y)[1];
  const clip = rect(-1000, -1000, 6000, g.yc + 30 + 1000);
  const hollow = inter(g.hollow, clip), hb = bnd(hollow);
  const floorY = g.yc - g.band, RG = g.portrait ? 560 : 500;
  const lv = (t: number, u: number) => lit ? clamp01(Math.pow(1 - clamp01(u), 1.5) * (0.3 + 0.7 * t) * 1.1) : clamp01(0.04 + 0.96 * t * (0.45 + 0.55 * (1 - clamp01(u))));
  const LITR = ["em-700", "em-600", "em-500", "em-400", "em-300", "em-200"];
  const col = (l: number) => {
    if (lit) { const p = clamp01(l) * 5, i = Math.min(4, Math.floor(p)); return mix(P[LITR[i]!]!, P[LITR[i + 1]!]!, p - i); }
    return l < 0.5 ? mix(P["em-950"]!, P["em-900"]!, l * 2) : mix(P["em-900"]!, P["em-800"]!, (l - 0.5) * 2);
  };
  const TS = [0.06, 0.3, 0.6, 0.92];
  const defs: Frag = {
    svg: "<defs>" + TS.map((t, i) => `<radialGradient id="ig${i}" gradientUnits="userSpaceOnUse" cx="${wx}" cy="${wy}" r="${RG}">${[0, 0.1, 0.2, 0.35, 0.5, 0.7, 1].map((u) => `<stop offset="${u}" stop-color="${col(lv(t, u))}"/>`).join("")}</radialGradient>`).join("") + "</defs>",
    x0: hb.x0, y0: hb.y0, x1: hb.x1, y1: hb.y1,
  };
  const url = (i: number) => `url(#ig${i})`;
  const S = (shape: Poly | Shape, ti: number, o: { holes?: (Poly | Shape)[]; noInner?: boolean; rw?: number } = {}): Frag => {
    const bb = bnd(shape), cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
    let lx = wx - cx, ly = wy - cy; const d = Math.hypot(lx, ly) || 1; lx /= d; ly /= d;
    const rimL = clamp01(lv(TS[ti]!, Math.hypot((cx - wx) * 0.9, cy - wy) / RG) + 0.28);
    return sheet(shape, url(ti), {
      holes: o.holes,
      shadow: { color: P["sh-em"]!, blur: 8, opacity: 0.38, dx: -lx * 7, dy: -ly * 7 },
      edge: { light: [lx, ly], width: o.rw ?? 2, color: lit ? col(rimL) : mix(col(rimL), P["em-700"]!, 0.55) },
      inner: o.noInner ? undefined : { blur: 4, opacity: 0.25, color: P["sh-em"]! },
    });
  };
  const F = (shape: Poly | Shape, ti: number): Frag => sheet(shape, url(ti), { shadow: false });
  const fr: Frag[] = [];
  // recession tiers: scaled copies of the hollow about a point under the summit
  const Cc = g.m(985, 430), ks = [1, 0.8, 0.62, 0.46];
  const TSH_ = ks.map((k) => (k === 1 ? hollow : inter(scaleAbout(g.hollow, k, Cc), clip)));
  const rows = (sh: Shape, n: number, wlo: number, whi: number, f0: number, f1: number): Poly[] => {
    const b = bnd(sh), hs: Poly[] = [];
    for (let rr = 0; rr < n; rr++) {
      const y = b.y0 + (floorY - b.y0) * (f0 + (f1 - f0) * (n > 1 ? rr / (n - 1) : 0.5));
      for (let x = b.x0 + r.range(20, 40); x < b.x1 - 14; x += r.range(14, 46)) {
        const w = r.range(wlo, whi);
        if (inside(sh, x, y - w * 1.7) && inside(sh, x + w / 2, y) && inside(sh, x - w / 2, y) && r() > 0.12) hs.push(arch(r, x, y, w, w * r.range(1.4, 1.9), 0.2));
        if (r() < 0.25) x += r.range(20, 60);
      }
    }
    return hs;
  };
  fr.push(plain(hollow, lit ? P["em-800"]! : P["em-950"]!));
  fr.push(S(TSH_[0]!, 0, { noInner: true }));
  fr.push(S(TSH_[1]!, 1, { holes: rows(TSH_[1]!, 3, 4, 10, 0.12, 0.55) }));
  fr.push(S(TSH_[2]!, 2, { holes: rows(TSH_[2]!, 2, 6, 14, 0.2, 0.5) }));
  // far apse: niches of different sizes, a window row and slits
  const ab = bnd(TSH_[3]!), niches: Poly[] = [];
  [[0.2, 30, 56], [0.38, 17, 34], [0.6, 40, 78], [0.82, 22, 44]].forEach(([f, w, h]) => niches.push(arch(r, ab.x0 + (ab.x1 - ab.x0) * f! + r.range(-8, 8), floorY - 44 * sc, w! * sc, h! * sc, 0.5)));
  niches.push(...rows(TSH_[3]!, 2, 4, 8, 0.18, 0.3), rect(ab.x0 + (ab.x1 - ab.x0) * 0.5 - 1.5, ab.y0 + (ab.y1 - ab.y0) * 0.1, 3, 22 * sc), rect(ab.x0 + (ab.x1 - ab.x0) * 0.3, ab.y0 + (ab.y1 - ab.y0) * 0.16, 3, 15 * sc));
  fr.push(S(TSH_[3]!, 3, { holes: niches }));
  // mid arcade (varied arches), set against the apse
  const arcL = X(780), arcR = X(1210);
  fr.push(S(arcadeV(r, arcL, arcR, floorY - 10, 96 * sc), 1));
  fr.push(S(arcadeV(r, X(930), X(1130), floorY - 120 * sc, 58 * sc), 2));
  // towers and broken columns, each different
  const t1 = tower(r, X(1010), floorY - 94 * sc, 15 * sc, 62 * sc, { windows: 2 }), t2 = tower(r, X(880), floorY - 100 * sc, 10 * sc, 34 * sc, { windows: 1 });
  const t3 = tower(r, X(1150), floorY - 62 * sc, 20 * sc, 78 * sc, { windows: 3 });
  fr.push(S(union(t1.body, t2.body, t3.body), 1, { holes: [...t1.holes, ...t2.holes, ...t3.holes], noInner: true }));
  const cols = [[X(940), 38], [X(962), 24], [X(1086), 46]].map(([x, h]) => column(r, x!, floorY - 8, 8 * sc, h! * sc, true));
  fr.push(F(union(...cols), 0));
  // terraces on both walls, each a different width, with stairs, ruins, pines and ferns
  const plat: { y: number; a: number; b: number; side: number }[] = [];
  const platS: Poly[] = [], strS: Shape[] = [], strH: Poly[] = [], vegS: Shape[] = [], stS: Poly[] = [];
  for (const side of [-1, 1]) {
    let y = floorY - 4;
    for (let j = 0; j < 6; j++) {
      y -= r.range(50, 76) * sc;
      const sp = span(hollow, y); if (!sp || sp[1] - sp[0] < 150) break;
      const w = Math.min(r.range(60, 170) * (j ? 0.85 : 1), (sp[1] - sp[0]) * 0.4), th = r.range(10, 18);
      const a = side < 0 ? sp[0] - 10 : sp[1] - w, b = side < 0 ? sp[0] + w : sp[1] + 10;
      plat.push({ y, a, b, side });
      platS.push(cut(rect(a, y, b - a, th), r, 1.2, 30));
      let x = side < 0 ? a + 14 : a + 4;
      while (x < b - 30) {
        const t = r(), h0 = r.range(26, 82) * sc;
        if (t < 0.22) { const tw = h0 * r.range(0.3, 0.42) + 7; const T = tower(r, x + tw / 2, y + 2, tw, h0, { windows: r.int(1, 3) }); strS.push(T.body); strH.push(...T.holes); x += tw + r.range(8, 34); }
        else if (t < 0.42) { const ww = r.range(36, 100); const q = ruinWall(r, x, y + 2, ww, r.range(20, 44) * sc); strS.push(q.body); strH.push(...q.holes); x += ww + r.range(8, 30); }
        else if (t < 0.7) { for (let q = 0; q < r.int(1, 3); q++) { vegS.push(pine(r, x, y + 1, r.range(18, 46) * sc)); x += r.range(7, 15); } x += r.range(8, 22); }
        else { vegS.push(fern(r, x, y + 1, r.range(14, 30) * sc, r.range(-0.6, 0.6))); x += r.range(14, 34); }
      }
      if (j > 0) { const prev = plat.filter((p) => p.side === side).slice(-2)[0]!; const gap = prev.y - y; stS.push(stairs(side < 0 ? a + 4 : b - 56 * r.vary(0.2), y, 52 * r.vary(0.2), gap + th, r.int(8, 13), side < 0 ? 1 : -1)); }
      else stS.push(stairs(side < 0 ? a + 10 : b - 60, y, 50, floorY - y + 6, r.int(9, 13), side < 0 ? 1 : -1));
    }
  }
  fr.push(S(union(...platS), 0), S(union(...stS), 0, { noInner: true }), S(union(...strS), 0, { holes: strH, noInner: true }), F(union(...vegS), 0));
  // bridge across the hollow
  const by = Y(400), bsp = span(hollow, by + 10);
  if (bsp) fr.push(S(bridge(r, bsp[0] - 6, bsp[1] + 6, by, 7 * sc, 7), 0));
  // roots and vines hanging from the hollow edge (nearest, darkest)
  const hang: Shape[] = [], ring = hollow[0]!;
  for (let i = 0; i < ring.length; i += 2) {
    const [x, y] = ring[i]!;
    if (y > g.yc - 150 || y < hb.y0 + 6 || r() < 0.4) continue;
    hang.push(r() < 0.45 ? roots(r, x, y - 4, 22, r.range(40, 140) * sc, 3, 1) : vine(r, x, y - 4, r.range(50, 150) * sc, 10));
  }
  fr.push(F(union(...hang), 0));
  const ferns: Shape[] = [];
  for (let i = 0; i < 16; i++) { const x = r.range(hb.x0 + 30, hb.x1 - 30); if (inside(hollow, x, floorY - 4)) ferns.push(fern(r, x, floorY + 2, r.range(18, 44) * sc, r.range(-0.7, 0.7))); }
  fr.push(F(union(...ferns), 0));
  return layer(lit ? "interior-lit" + g.s : "interior" + g.s, lit ? 3 : 2, defs, clipAll(fr, hollow));
}

/* ---------- glow ---------- */
function glowLayer(g: G): Layer {
  const R_ = g.portrait ? 380 : 420, [wx, wy] = g.win.c;
  const fr = glow(wx, wy, R_, P["em-400"]!, { opacity: 0.8, core: P["em-200"]! });
  const core = glow(wx, wy, R_ * 0.3, P["em-300"]!, { opacity: 0.7, core: P["em-200"]! });
  return layer("glow" + g.s, 4, clipAll([fr, core], inter(g.outline, [rect(-1000, -1000, 6000, g.yc + 30 + 1000)])));
}

/* ---------- ground ---------- */
function ground(g: G): Layer {
  const r = R(70 + g.seed), out: Frag[] = [], H0 = g.m(0, 975)[1];
  const hill = ridgeH(-100, g.W + 100, H0, H0 + 400, 40, 160, 71 + g.seed, 6);
  const hill2 = ridgeH(-100, g.W + 100, H0 + 42, H0 + 400, 30, 110, 72 + g.seed, 6);
  const t1 = topOf(hill), t2 = topOf(hill2);
  out.push(...tiers(union(hill), [BIG], [P["gr-900"]!, cm("gr-900", "gr-800", 0.5)], 6, B.near, OUT, { rm: 0.25 }));
  const pBack: Shape[] = [], pFront: Shape[] = [];
  for (let i = 0; i < 26; i++) { const x = r.range(-40, g.W + 40); pBack.push(pine(r, x, t1(x) + 8, r.range(56, 120))); }
  out.push(paper(union(...pBack), cm("gr-900", "gr-800", 0.3), B.mid, OUT, { rm: 0.25 }));
  out.push(paper(hill2, P["gr-950"]!, B.near, OUT, { rm: 0.25 }));
  for (let i = 0; i < 18; i++) { const x = r.range(-40, g.W + 40); pFront.push(pine(r, x, t2(x) + 10, r.range(70, 150))); }
  const sx = g.m(1180, 0)[0], rx = g.m(1420, 0)[0];
  const stairP = stairs(sx, t2(sx + 80) - 52, 130, 56, 22, 1);
  const rw = ruinWall(r, rx, t2(rx + 70) + 4, 140, 50);
  out.push(paper(union(...pFront), P["gr-950"]!, B.near, OUT, { rm: 0.25 }));
  out.push(paper(union(stairP, rw.body), cm("gr-950", "gr-900", 0.5), B.mid, OUT, { rm: 0.25, holes: rw.holes }));
  return layer("ground" + g.s, 8, ...out);
}

/* ---------- mist: only below desktop y 820 / portrait y 1450 ---------- */
function mistLayer(g: G): Layer {
  const out: Frag[] = [];
  if (!g.portrait) out.push(mist(430, 920, 1100, 120, P["gr-400"]!, 0.07), mist(1330, 910, 1400, 140, P["gr-400"]!, 0.2), mist(1000, 880, 900, 90, P["gr-400"]!, 0.12));
  else out.push(mist(540, 1540, 1300, 170, P["gr-400"]!, 0.07), mist(540, 1500, 900, 100, P["gr-400"]!, 0.12));
  return layer("mist" + g.s, 9, ...out);
}

/* ---------- gates ---------- */
type Seg = { a: number; b: number; p: number };
function phaseSegs(r: Rng, lo: number, hi: number, holdMin: number, holdMax: number): Seg[] {
  const out: Seg[] = []; let y = lo, p = r() < 0.5 ? 0 : 1;
  while (y < hi) {
    out.push({ a: y, b: Math.min(hi, y + r.range(holdMin, holdMax)), p }); y = out[out.length - 1]!.b;
    if (y >= hi) break;
    const q = 1 - p;
    for (let k = 1; k <= 3; k++) { const hh = r.range(16, 26); out.push({ a: y, b: Math.min(hi, y + hh), p: p + ((q - p) * k) / 4 }); y += hh; }
    p = q;
  }
  out[out.length - 1]!.b = hi;
  return out;
}
function edgePts(r: Rng, segs: Seg[], vOf: (p: number) => number): Pt[] {
  const pts: Pt[] = [];
  for (const s of segs) { const n = Math.max(1, Math.round((s.b - s.a) / 28)); for (let i = 0; i <= n; i++) pts.push([vOf(s.p) + r.range(-4, 4), s.a + ((s.b - s.a) * i) / n]); }
  return pts;
}
const crossY = (poly: Poly, c: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) out.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1]));
  }
  return out;
};
const GATE_CTX: Ctx = { dir: [0.55, -0.83], rim: "gr-600" };
function gates(g: G) {
  const P_ = g.portrait, H = g.H, rl = R(90 + g.seed), rr = R(91 + g.seed), rs = R(92 + g.seed);
  const segs = phaseSegs(rs, -60, H + 60, 110, 200);
  const lo = P_ ? 110 : 180, amp = P_ ? 90 : 100, off = P_ ? 770 : 1305, bleedL = P_ ? -560 : -800, bleedR = P_ ? 1640 : 2720, shift = P_ ? 460 : 700;
  const xl = (p: number) => lo + amp * p, xr = (p: number) => xl(p) + off;
  const pl = edgePts(rl, segs, xl), pr = edgePts(rr, segs, xr);
  const polyL: Poly = [[bleedL, -60], ...pl.map(([v, u]) => [v, u] as Pt), [bleedL, H + 60]];
  const polyR: Poly = [[bleedR, -60], ...pr.map(([v, u]) => [v, u] as Pt), [bleedR, H + 60]];
  let minOv = 1e9;
  for (let y = -60; y < H + 60; y += 0.5) minOv = Math.min(minOv, Math.max(...crossY(polyL, y + 0.25)) + shift - (Math.min(...crossY(polyR, y + 0.25)) - shift));
  const build = (poly: Poly, right: boolean, pts: Pt[], fills: string[], rm: number, rs2: number): Frag[] => {
    const r = R(rs2 + g.seed), nx = right ? -1 : 1, edge: Shape[] = [];
    const vOf = right ? xr : xl;
    segs.forEach((s, i) => {
      const nxt = segs[i + 1]; if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) { const t = r(); edge.push(t < 0.3 ? fern(r, cx, u, r.range(24, 44), nx * r.range(0.3, 0.9)) : t < 0.55 ? column(r, cx, u, 14, r.range(28, 54), true) : t < 0.8 ? pine(r, cx, u, r.range(36, 60)) : (() => { const q = ruinWall(r, cx - 24, u + 1, 48, 34); return difference(q.body, ...q.holes); })()); }
      else edge.push(roots(r, cx, u - 2, 20, r.range(50, 120), 3, 1), vine(r, cx, u - 2, r.range(40, 100), 8));
    });
    for (let i = 0; i < pts.length; i += 2) {
      const [v, u] = pts[i]!, t = r();
      if (t < 0.5) edge.push(vine(r, v - nx * 3, u, r.range(50, 130), 10)); else if (t < 0.75) edge.push(roots(r, v - nx * 4, u, 14, r.range(40, 100), 3, 1)); else edge.push(fern(r, v - nx * 4, u, r.range(26, 52), nx * r.range(0.4, 1)));
    }
    const body = union(poly, ...edge);
    const out = tiers(body, [BIG], fills, 16, B.gate, GATE_CTX, { rm });
    const xa = right ? Math.min(...pts.map((p) => p[0])) - 10 : bleedL, xb = right ? bleedR : Math.max(...pts.map((p) => p[0])) + 10;
    const inner = offset(poly, -34);
    const tone = (t: number) => mix(fills[0]!, fills[1]!, t);
    const nb = P_ ? 14 : 11;
    strata(r, { x0: xa, x1: xb, y: -40, base: H + 60, bands: nb }).forEach((s, i) => out.push(paper(inter(s, inner), tone(0.2 + 0.5 * ((i * 5) % 7) / 7), B.mid, GATE_CTX, { rm: 0.2, noInner: true, shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 } })));
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i++) {
      const by = -40 + ((H + 100) * i) / nb * 0.9 + 20;
      for (let x = xa + r.range(0, 60); x < xb - 120; x += r.range(150, 260)) { const q = ruinWall(r, x, by, r.range(110, 190), r.range(34, 70)); walls.push(q.body); wh.push(...q.holes); }
    }
    out.push(paper(inter(union(...walls), inner), cm("gr-950", "gr-900", 0.55), B.mid, GATE_CTX, { holes: wh, rm: 0.2, noInner: true }));
    const trunks: Poly[] = [];
    for (let x = xa + 30; x < xb - 30; x += r.range(90, 160)) { const w0 = r.range(22, 40), top = r.range(-60, 200), tw = w0 * 0.55; trunks.push(cut([[x - w0, H + 60], [x - tw, top], [x + tw, top], [x + w0, H + 60]], r, 1.5, 50)); }
    out.push(paper(inter(union(...trunks), inner), cm("gr-950", "gr-900", 0.3), B.mid, GATE_CTX, { rm: 0.2, noInner: true }));
    const pines = scatter(r, { x0: xa, y0: 120, x1: xb, y1: H + 40 }, P_ ? 52 : 40, (x, y) => pine(r, x, y, r.range(150, 270)), 70);
    out.push(paper(inter(pines, inner), cm("gr-900", "gr-950", 0.3), B.mid, GATE_CTX, { rm: 0.2, noInner: true }));
    const wn: Poly[] = [];
    for (let i = 0; i < 90; i++) { const x = r.range(xa + 20, xb - 20), y = r.range(60, H); wn.push(arch(r, x, y, r.range(4, 11), r.range(7, 16), 0.3)); }
    out.push(plain(inter(union(...wn), inner), cm("gr-950", "gr-900", 0.12)));
    return out;
  };
  const gf = [P["gr-950"]!, P["gr-900"]!, cm("gr-900", "gr-800", 0.5)];
  const l = layer("gate-l" + g.s, 14, ...build(polyL, false, pl, gf, 0.25, 93));
  const rr2 = layer("gate-r" + g.s, 15, ...build(polyR, true, pr, gf, 0.5, 95));
  return { l, r: rr2, minOv, restL: [Math.min(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[0]))], restR: [Math.min(...pr.map((p) => p[0])), Math.max(...pr.map((p) => p[0]))] };
}

/* ---------- assemble ---------- */
const D = mkG(false), V = mkG(true);
const gD = gates(D), gV = gates(V);
const all: Layer[] = [
  skyLayer(),
  rangeFar(D), interior(D, false), interior(D, true), glowLayer(D), section(D), front(D, false), front(D, true), ground(D), mistLayer(D), gD.l, gD.r,
  rangeFar(V), interior(V, false), interior(V, true), glowLayer(V), section(V), front(V, false), front(V, true), ground(V), mistLayer(V), gV.l, gV.r,
];
// [scale, quality]; effective bake scale = max(scale, min(1, scale * 1.45)). The two fronts bake at exactly 1 so y_cut lands on a pixel edge.
const BAKE: Record<string, [number, number]> = {
  sky: [0.5, 50], "range-far": [0.5, 50], interior: [0.6, 62], "interior-lit": [0.6, 62], glow: [0.3, 45], section: [0.69, 62],
  "front-lower": [0.69, 60], "front-upper": [0.69, 60], ground: [0.5, 45], mist: [0.3, 45], "gate-l": [0.4, 40], "gate-r": [0.4, 40],
};
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [scale, quality] = BAKE[l.id.replace(/-p$/, "")] ?? [1, 60];
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
}
const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, include: string[], place: Record<string, { x?: number; y?: number; s?: number }> = {}) => ({
  width, height,
  layers: include.map((id) => {
    const b = baked.get(id)!, p = place[id] ?? {}, s = p.s ?? 1;
    return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x * s + (p.x ?? 0)), y: r1(b.y * s + (p.y ?? 0)), w: r1(b.w * s), h: r1(b.h * s), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});
const base = ["range-far", "interior", "interior-lit", "glow", "section", "front-lower", "front-upper", "ground", "mist", "gate-l", "gate-r"];
const dIds = ["sky", ...base];
const pIds = ["sky", ...base.map((s) => s + "-p")];
const place = { sky: { x: -(1920 * 1.8 - 1080) / 2, y: -(1080 * 1.8 - 1920) / 2, s: 1.8 } };
const total = [...new Set([...dIds, ...pIds])].reduce((n, id) => n + baked.get(id)!.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(1920, 1080, dIds), portrait: compose(1080, 1920, pIds, place) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop"); await composite(SLUG, "portrait");

console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, "(KB", Math.round(total / 1024) + ") budget 450000");
console.log("gate-l rest x", gD.restL.map(Math.round), "gate-r rest x", gD.restR.map(Math.round), "closed min overlap", gD.minOv.toFixed(1));
console.log("gate-l-p rest x", gV.restL.map(Math.round), "gate-r-p rest x", gV.restR.map(Math.round), "closed min overlap", gV.minOv.toFixed(1));
if (gD.minOv < 80 || gV.minOv < 80) throw new Error("gate closed overlap < 80");
for (const id of [...new Set([...dIds, ...pIds])]) { const b = baked.get(id)!; console.log(" ", id.padEnd(20), String(b.bytes).padStart(7), `${b.x.toFixed(1)},${b.y.toFixed(1)} ${b.w.toFixed(1)}x${b.h.toFixed(1)}`); }
{
  const fu = baked.get("front-upper")!, fl = baked.get("front-lower")!, fup = baked.get("front-upper-p")!, flp = baked.get("front-lower-p")!;
  console.log("seam desktop: upper bottom", fu.y + fu.h, "lower top", fl.y, "| portrait:", fup.y + fup.h, flp.y);
  const a = baked.get("interior")!, b = baked.get("interior-lit")!, ap = baked.get("interior-p")!, bp = baked.get("interior-lit-p")!;
  console.log("interior rects equal", [a.x, a.y, a.w, a.h].join() === [b.x, b.y, b.w, b.h].join(), [ap.x, ap.y, ap.w, ap.h].join() === [bp.x, bp.y, bp.w, bp.h].join());
}

// previews: elevation (no lit interior/glow), open (lid removed, unlit), lit (lid removed, lit + glow)
const sharp = (await import("sharp")).default;
const views: Record<string, (id: string) => boolean> = {
  elevation: (id) => !/^(interior-lit|glow)/.test(id),
  open: (id) => !/^(front-upper|interior-lit|glow)/.test(id),
  lit: (id) => !/^front-upper/.test(id),
};
for (const which of ["desktop", "portrait"] as const) {
  const c = manifest.compositions[which];
  for (const [name, keep] of Object.entries(views)) {
    const ops = [];
    for (const l of c.layers.filter((l) => keep(l.id))) {
      const w = Math.round(l.w), h = Math.round(l.h), x = Math.round(l.x), y = Math.round(l.y), sx = Math.max(0, -x), sy = Math.max(0, -y);
      const cw = Math.min(w, c.width - x) - sx, ch = Math.min(h, c.height - y) - sy;
      if (cw <= 0 || ch <= 0) continue;
      ops.push({ input: await sharp(join(ROOT, "public", l.src)).resize(w, h).extract({ left: sx, top: sy, width: cw, height: ch }).png().toBuffer(), left: x + sx, top: y + sy });
    }
    await sharp({ create: { width: c.width, height: c.height, channels: 4, background: "#0a0d10" } }).composite(ops).png().toFile(join(ROOT, "art", SLUG, `preview-${which}-${name}.png`));
  }
}
