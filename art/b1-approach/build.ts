// b1-approach, Direction C "Section A-A": the mountain fills the frame, a terraced ruin-carved graphite cliff.
// Run: npx tsx art/b1-approach/build.ts
// Per-band bake settings need per-layer scale/quality, so layers are baked with bakeLayer and the manifest is
// written here in the exact bakeBeat format (same approach as b2/b4).
import { squeeze, type Squeeze } from "../ambient/squeeze.ts";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT, arch, bakeLayer, bounds, clipAll, column, composite, cut, difference, ellipse, fern, glow, harmonic, hills, intersect, layer, lantern,
  mist, mix, offset, pine, pointInShape, rect, ridgeH, rng, roots, ruinWall, scatter, sheet, spanAt, stairs, strata, structure, STRUCT_KINDS,
  topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "b1-approach";
const G = {
  "gr-950": "#0a0d10", "gr-900": "#11161b", "gr-800": "#1a2128", "gr-700": "#252e37", "gr-600": "#36424d", "gr-500": "#55626e",
  "gr-400": "#7b8794", "gr-300": "#a3adb7", "gr-200": "#c8d0d7", "gr-100": "#e6eaee",
  "em-700": "#642412", "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "sh-gr": "#050709",
} as const;
const P: Palette = {
  ...G,
  "sky-top": G["gr-950"], sky: mix(G["gr-950"], G["gr-900"], 0.5), "sky-haze": G["gr-800"], star: G["gr-200"],
  "far-ridge-1": G["gr-600"], "far-ridge-2": G["gr-700"], "mid-ridge": mix(G["gr-800"], G["gr-700"], 0.5), "pine-mid": G["gr-800"],
  "mountain-shade": G["gr-800"], mountain: G["gr-700"], "mountain-lit": G["gr-500"], "near-hill": G["gr-900"], "near-dark": G["gr-950"],
  gate: G["gr-950"], moon: G["gr-100"], "moon-shade": G["gr-300"], mist: G["gr-400"], "rim-cool": G["gr-400"],
  window: G["em-400"], "window-core": G["em-200"], "window-light": G["em-300"], shadow: G["sh-gr"],
};
const W = 1920, H = 1080, PW = 1080, PH = 1920;
const LV: Pt = [0.55, -0.83];
const R = (n: number) => rng(10100 + n);
const lum = (h: string) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const calmFills = new Set<string>(); // every fill used inside a calm zone is registered here and checked at the end (C2: L <= 0.0525)
const cm = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);

/* ---------- generic helpers ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;
const BIG = rect(-5000, -5000, 12000, 12000);
const inter = intersect;
const disc = (cx: number, cy: number, rad: number, n = 72) => ellipse(cx, cy, rad, rad, n);
const mapS = (s: Poly | Shape, tf: (p: Pt) => Pt): Shape => (typeof s[0]?.[0] === "number" ? [s as Poly] : (s as Shape)).map((ring) => ring.map(tf));
const move = (s: Poly | Shape, dx: number, dy: number): Shape => mapS(s, ([x, y]) => [x + dx, y + dy]);

type PaperOpts = { holes?: (Poly | Shape)[]; rm?: number; opacity?: number; noRim?: boolean; shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number }; noInner?: boolean; calm?: boolean };
/** One sheet with the band recipe: key light LV, shadow away from it, rim on the lit side, inner shadow. */
function paper(shape: Poly | Shape, fill: string, b: Band, o: PaperOpts = {}): Frag {
  if (o.calm) calmFills.add(fill);
  return sheet(shape, fill, {
    holes: o.holes, opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow, blur: b.blur, opacity: b.op, dx: -LV[0] * b.off, dy: -LV[1] * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: LV, width: b.rw, color: mix(fill, P["rim-cool"]!, o.rm ?? (o.calm ? 0.25 : b.rm)) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow } : undefined,
  });
}
const soft = (b: Band): Band => ({ ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 });
/** Stacked sheets: same silhouette, each `inset` smaller, fills[0] outermost. */
function pile(shape: Poly | Shape, fills: string[], inset: number, b: Band, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  let cur: Shape = union(shape);
  fills.forEach((f, i) => {
    if (!cur.length) return;
    out.push(paper(cur, f, i ? soft(b) : b, o));
    cur = offset(cur, -inset);
  });
  return out;
}
const flatS = (shape: Poly | Shape, fill: string, calm = false, opacity?: number): Frag => {
  if (calm) calmFills.add(fill);
  return sheet(shape, fill, { shadow: false, opacity });
};
/** Closed ridge polygon (top line then 2 base corners): swap the top line for a harmonic edge. */
const hcut = (poly: Poly, seed: number, A: number, L: number): Poly => [...harmonic(poly.slice(0, -2), seed, A, L, 40, 6), poly[poly.length - 2]!, poly[poly.length - 1]!];
/** Rect with a harmonic top edge (ledges, decks). */
const hrect = (r: Rng, x: number, y: number, w: number, h: number, A = 1.5): Poly => [...harmonic([[x, y], [x + w, y]], r.int(1, 99999), A, 50, 0, 6), [x + w, y + h], [x, y + h]];
/** Clusters of 1-4 pines with gaps between clusters. */
function pineClusters(r: Rng, x0: number, x1: number, topY: (x: number) => number, n: number, hmin: number, hmax: number, drop = 0): Shape[] {
  const out: Shape[] = [];
  for (let c = 0; c < n; c++) {
    let x = r.range(x0, x1); const m = r.int(1, 5), d = drop ? r.range(0, drop) : 0;
    for (let k = 0; k < m; k++) { out.push(pine(r, x, topY(x) + 4 + d, r.range(hmin, hmax))); x += r.range(7, 15); }
  }
  return out;
}
/** Bridge with arches of varied widths (no identical spans). */
function varBridge(r: Rng, x0: number, x1: number, y: number, deck = 8, n = 5): { body: Shape } {
  const ws = Array.from({ length: n }, () => r.range(0.6, 1.5)), tot = ws.reduce((a, b) => a + b, 0), holes: Poly[] = [];
  let x = x0; const ah = 20;
  ws.forEach((w) => { const sp = ((x1 - x0) * w) / tot; holes.push(arch(r, x + sp / 2, y + deck + ah, sp * 0.72, ah * r.range(0.7, 1.15), 0.5)); x += sp; });
  return { body: difference(hrect(r, x0, y, x1 - x0, deck + ah, 0.8), ...holes) };
}
/** Cloud bank with bump radii 0.6-1.4x. */
function cloud2(r: Rng, cx: number, cy: number, w: number, h: number): Shape {
  const parts: Poly[] = [cut(ellipse(cx, cy + h * 0.15, w / 2, h * 0.28, 24), r, 1.5, 40)];
  const n = Math.max(3, Math.round(w / (h * 0.9)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, bump = Math.sin(Math.PI * t) ** 0.7, rad = h * 0.42 * (0.5 + 0.5 * bump) * r.range(0.6, 1.4);
    parts.push(ellipse(cx + (t - 0.5) * w * 0.85, cy - rad * 0.2 + h * 0.1 - bump * h * 0.15, rad * 1.15, rad, 14));
  }
  return difference(union(...parts), rect(cx - w, cy + h * 0.3, w * 2, h));
}
function bough(r: Rng, x: number, y: number, len: number, dir: 1 | -1, drop = 0.25): Shape {
  const N = Math.max(3, Math.round(len / 11)), parts: Poly[] = [], sp: Pt[] = [];
  for (let k = 0; k <= N; k++) { const t = k / N; sp.push([x + dir * len * t, y + len * drop * t * t + r.range(-1, 1)]); }
  parts.push([...sp.map(([a, b]) => [a, b - 1.6] as Pt), ...[...sp].reverse().map(([a, b]) => [a, b + 1.6] as Pt)]);
  for (let k = 1; k <= N; k++) {
    const [sx, sy] = sp[k]!, l2 = r.range(13, 26) * (1 - 0.35 * (k / N));
    parts.push([[sx - 2.6, sy], [sx + 2.6, sy], [sx + dir * r.range(-3, 5), sy + l2]]);
  }
  return union(...parts);
}
/** Thin jittered strip along a polyline (waterfalls, trunks). Optional taper at both ends. */
function strip(r: Rng, pts: Pt[], w: number, step = 30, jit = 1, taper = true): Poly {
  const d: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!, b = pts[i + 1]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let s = 0; s < n; s++) d.push([a[0] + ((b[0] - a[0]) * s) / n + (d.length ? r.range(-jit, jit) : 0), a[1] + ((b[1] - a[1]) * s) / n + (d.length ? r.range(-jit, jit) : 0)]);
  }
  d.push(pts[pts.length - 1]!);
  const L: Pt[] = [], Rr: Pt[] = [];
  d.forEach((p, k) => {
    const a = d[Math.max(0, k - 1)]!, b = d[Math.min(d.length - 1, k + 1)]!;
    const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
    const t = k / (d.length - 1), ww = (w / 2) * (taper ? Math.min(1, 0.45 + Math.min(t, 1 - t) * 6) : 1);
    L.push([p[0] + nx * ww, p[1] + ny * ww]); Rr.push([p[0] - nx * ww, p[1] - ny * ww]);
  });
  return [...L, ...Rr.reverse()];
}

/* ---------- varied zig-zag stairway (no identical flights) ---------- */
type Flight = { dir: 1 | -1; xa: number; xb: number; yb: number; fh: number };
function zig(r: Rng, x0: number, x1: number, yB: number, yT: number, n: number, steps: number) {
  const rises = Array.from({ length: n }, () => r.range(0.8, 1.2)), rs = rises.reduce((a, b) => a + b, 0);
  const fl: Flight[] = [], parts: (Poly | Shape)[] = [];
  let yb = yB;
  for (let i = 0; i < n; i++) {
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1, fh = ((yB - yT) * rises[i]!) / rs, w = (x1 - x0) * r.range(0.64, 1);
    const xa = dir === 1 ? x0 : x1 - w;
    fl.push({ dir, xa, xb: xa + w, yb, fh });
    let body: Poly | Shape = stairs(xa, yb - fh, w, fh, Math.max(6, Math.round((steps * w) / (x1 - x0))), dir);
    if (n >= 3 && i === 1) { // the broken flight: a gap and a landing slab beyond it
      const gx = xa + w * r.range(0.4, 0.5), gw = w * r.range(0.12, 0.18), sy = (x: number) => yb - fh * (dir === 1 ? (x - xa) / w : (xa + w - x) / w);
      const lx = dir === 1 ? gx + gw : gx - 28;
      body = union(difference(body, rect(gx, yb - fh - 6, gw, fh + 12)), rect(lx, sy(lx + 14) - 9, 28, 10));
    }
    parts.push(body);
    yb -= fh;
  }
  const surf = (f: Flight, x: number) => f.yb - f.fh * (f.dir === 1 ? (x - f.xa) / (f.xb - f.xa) : (f.xb - x) / (f.xb - f.xa));
  fl.forEach((f, i) => { // posts in the voids under each upper flight
    if (!i) return;
    const prev = fl[i - 1]!;
    for (const t of [0.15, 0.4, 0.65, 0.88]) {
      const x = f.xa + (f.xb - f.xa) * (t + r.range(-0.03, 0.03));
      if (x < prev.xa || x > prev.xb) continue;
      const h = surf(prev, x) - f.yb;
      if (h > 7) parts.push(rect(x - 4, f.yb - 1, 8, h + 1));
    }
  });
  return { body: union(...parts), fl, surf };
}
/** Balustrade along each flight, 2-4 holes per flight in varied widths. */
function balust(r: Rng, z: ReturnType<typeof zig>, h = 22): { body: Shape; holes: Poly[] } {
  const body: Poly[] = [], holes: Poly[] = [];
  for (const f of z.fl) {
    const w = f.xb - f.xa, s0 = z.surf(f, f.xa), s1 = z.surf(f, f.xb);
    body.push([[f.xa, s0 - h], [f.xb, s1 - h], [f.xb, s1], [f.xa, s0]]);
    const k = r.int(2, 5);
    for (let q = 0; q < k; q++) {
      const t = (q + 0.5) / k + r.range(-0.07, 0.07), hw = r.range(0.02, 0.06), xa = f.xa + w * (t - hw), xb = f.xa + w * (t + hw);
      const sa = z.surf(f, xa), sb = z.surf(f, xb);
      holes.push([[xa, sa - h + 6], [xb, sb - h + 6], [xb, sb - 6], [xa, sa - 6]]);
    }
  }
  return { body: union(...body), holes };
}
function lanternAt(cx: number, cy: number) { // small ember lantern; returns [behind, body]
  const L = lantern(cx, cy, 22);
  return [
    glow(cx, cy, 46, P.window!, { opacity: 0.5, core: P["window-core"]! }),
    sheet(union(...L.holes), P["window-light"]!, { shadow: false }),
    sheet(L.body, P["near-dark"]!, { holes: L.holes, shadow: false }),
  ];
}

/* ---------- geometry (b2 derives its front from this outline: do not move it) ---------- */
const DP: Pt[] = [[300, 1010], [410, 870], [500, 770], [590, 640], [680, 520], [770, 400], [860, 260], [960, 110], [1050, 250], [1150, 380], [1250, 500], [1350, 630], [1450, 760], [1540, 880], [1620, 1010]];
const tfD = (p: Pt): Pt => p;
const tfP = ([x, y]: Pt): Pt => [540 + 0.94 * (x - 960), 260 + 1.444 * (y - 110)];

type Geo = { tf: (p: Pt) => Pt; sfx: string; seed: number; kc: number; lim: number; win: { cx: number; cy: number; w: number; h: number }; O: Shape; sx: number; fy: number; wShapes: ReturnType<typeof windowShapes> };
function windowShapes(win: Geo["win"], seed: number) {
  const r = R(seed + 77), { cx, cy, w, h } = win, by = cy + h / 2;
  return {
    outer: arch(r, cx, by, w, h, 0.4), core: arch(r, cx, by - 6, w * 0.55, h * 0.7, 0.3), halo: arch(r, cx, by + 8, w + 24, h + 20, 0.5),
    mullion: union(rect(cx - 1.2, cy - h * 0.42, 2.4, h * 0.95), rect(cx - w / 2 + 3, cy - 1.2, w - 6, 2.4)),
  };
}
function geo(portrait: boolean): Geo {
  const tf = portrait ? tfP : tfD, seed = portrait ? 1102 : 1101;
  const O = union(harmonic(DP.map(tf), seed, 8, 260)); // b2's call
  const [sx, fy] = tf([960, 330]);
  const win = portrait ? { cx: 615, cy: 968, w: 60, h: 86 } : { cx: 1040, cy: 600, w: 56, h: 80 };
  return { tf, sfx: portrait ? "-p" : "", seed, kc: portrait ? 1.3 : 1, lim: portrait ? 1000 : Infinity, win, O, sx, fy, wShapes: windowShapes(win, seed) };
}

/* ---------- mountain face (b2 TSH / TLIT tones) ---------- */
type Tones = { tiers: string[]; bA: string; bB: string; struct: string; dark: string; veg: string; ledge: string; rm: number; calm: boolean };
const TSH: Tones = {
  tiers: [G["gr-900"], G["gr-800"], mix(G["gr-800"], G["gr-700"], 0.5), G["gr-700"]],
  bA: mix(G["gr-800"], G["gr-700"], 0.15), bB: mix(G["gr-800"], G["gr-700"], 0.7), struct: mix(G["gr-900"], G["gr-800"], 0.5),
  dark: G["gr-950"], veg: G["gr-950"], ledge: mix(G["gr-800"], G["gr-900"], 0.4), rm: 0.25, calm: true,
};
const TLIT: Tones = {
  tiers: [G["gr-700"], G["gr-600"], mix(G["gr-600"], G["gr-500"], 0.5), G["gr-500"]],
  bA: mix(G["gr-700"], G["gr-600"], 0.2), bB: mix(G["gr-600"], G["gr-500"], 0.3), struct: mix(G["gr-800"], G["gr-700"], 0.5),
  dark: G["gr-900"], veg: G["gr-800"], ledge: mix(G["gr-700"], G["gr-800"], 0.5), rm: 0.5, calm: false,
};
const KINDS_SH = ["dome", "bridge", "pitched", "broken", "spire"], KINDS_LIT = ["tower", "gate", "arch", "dome"];
type Box = { x0: number; y0: number; x1: number; y1: number };
type DOpts = { bands: number; wins: number; kinds: string[]; zig: boolean; ledges: number[]; avoid: Box[] };
function faceDetail(g: Geo, r: Rng, inner: Shape, T: Tones, o: DOpts): Frag[] {
  const bb = bounds(inner), out: Frag[] = [], k = g.kc, cal = T.calm;
  const hgt = bb.y1 - bb.y0;
  const free = (x: number, y: number, pad = 0) => pointInShape(inner, x, y) && !o.avoid.some((a) => x > a.x0 - pad && x < a.x1 + pad && y > a.y0 - pad && y < a.y1 + pad);
  const bands = strata(r, { x0: bb.x0 - 30, x1: bb.x1 + 30, y: bb.y0 + hgt * 0.06, base: bb.y1 + 50, bands: o.bands });
  bands.forEach((s, i) => out.push(paper(inter(s, inner), mix(T.bA, T.bB, o.bands > 1 ? i / (o.bands - 1) : 0), B.mid, { rm: T.rm, noInner: true, calm: cal, shadow: { dx: 0, dy: 6, blur: 8, opacity: 0.3 } })));
  // dark windows, varied sizes (3 to 13 px wide, 85% of them 3-8)
  const win: Poly[] = [];
  for (let i = 0, tries = 0; i < o.wins && tries < 3000; tries++) {
    const x = r.range(bb.x0, bb.x1), y = r.range(bb.y0 + 20, bb.y1 - 12);
    if (!free(x, y, 8)) continue;
    const w = r() < 0.15 ? r.range(9, 13) : r.range(3, 8);
    win.push(arch(r, x, y, w, w * r.range(1.3, 1.9), 0.2)); i++;
  }
  const veg: Shape[] = [], hang: Shape[] = [], struct: Shape[] = [], strHoles: (Poly | Shape)[] = [], ledgeS: Poly[] = [], stair: Poly[] = [];
  const ledgeInfo: { y: number; a: number; b: number }[] = [];
  let bag: string[] = [], prevKind = "", prevK = 0;
  const nextKind = () => {
    if (!bag.length) { bag = [...o.kinds]; for (let j = bag.length - 1; j > 0; j--) { const q = r.int(0, j + 1); [bag[j], bag[q]] = [bag[q]!, bag[j]!]; } if (bag[bag.length - 1] === prevKind && bag.length > 1) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1]!, bag[0]!]; }
    return bag.pop()!;
  };
  o.ledges.forEach((fy, li) => {
    const y = bb.y0 + hgt * fy, sp = spanAt(inner, y);
    if (!sp) return;
    const a = sp[0] + 10, b = sp[1] - 10;
    if (b - a < 80) return;
    ledgeInfo.push({ y, a, b });
    ledgeS.push(hrect(r, a, y, b - a, r.range(12, 18), 1.6));
    let x = a + r.range(6, 30);
    while (x < b - 30) {
      const t = r();
      if (t < 0.4) {
        const kind = nextKind();
        let ks = r.range(0.8, 1.3); for (let q = 0; q < 8 && prevK && Math.abs(ks - prevK) / prevK < 0.15; q++) ks = r.range(0.8, 1.3);
        const S0 = structure(r, kind, x, y + 2, k * ks);
        if (free(x, y - S0.h, 4) && free(x + S0.w, y - S0.h, 4) && free(x + S0.w, y - 4, 4) && !o.avoid.some((av) => x < av.x1 && x + S0.w > av.x0 && y > av.y0 && y - S0.h < av.y1)) {
          struct.push(S0.body); strHoles.push(S0.holes); prevKind = kind; prevK = ks; x += S0.w + r.range(30, 70);
        } else x += r.range(14, 30);
      } else if (t < 0.8) { for (let q = 0, m = r.int(1, 5); q < m; q++) { const hh = r.range(22, 54); if (free(x, y - hh, 4)) veg.push(pine(r, x, y + 1, hh)); x += r.range(8, 18); } x += r.range(10, 30); }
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
        const w = r() < 0.1 ? r.range(8, 12) : r.range(3, 7.5), h = w * r.range(1.3, 2);
        rowW.push(arch(r, x, y, w, h, 0.2)); rowF.push(arch(r, x, y + 1.5, w + 3.5, h + 3, 0.2));
      }
    }
  });
  if (o.zig && ledgeInfo.length >= 2) { // one zig-zag stair on the shade side
    const l0 = ledgeInfo[2] ?? ledgeInfo[0]!, l1 = ledgeInfo[Math.min(ledgeInfo.length - 1, 4)]!;
    const flights = 2, fh = (l1.y - l0.y) / flights, cx = (l0.a + l0.b) / 2 + r.range(-40, 40);
    for (let i = 0; i < flights; i++) {
      const w = 76 * r.vary(0.2) * k, dir = i % 2 ? -1 : 1, x0 = cx - w / 2 + r.range(-10, 10), y = l0.y + 14 + i * fh;
      if (free(x0, y, 4) && free(x0 + w, y + fh, 4)) stair.push(stairs(x0, y, w, fh * 0.8, Math.round(w / r.range(4, 6)), dir as 1 | -1));
    }
  }
  if (ledgeS.length) out.push(paper(union(...ledgeS), T.ledge, B.mid, { rm: T.rm, calm: cal }));
  if (rowF.length) out.push(flatS(union(...rowF), mix(T.bB, T.dark, 0.3), cal));
  if (rowW.length) out.push(flatS(union(...rowW), T.dark, cal));
  if (win.length) out.push(flatS(union(...win), T.dark, cal));
  if (stair.length) out.push(paper(union(...stair), T.dark, B.mid, { rm: T.rm, noInner: true, calm: cal }));
  if (struct.length) out.push(paper(union(...struct), T.struct, B.mid, { holes: strHoles, rm: T.rm, calm: cal }));
  if (veg.length || hang.length) out.push(flatS(union(...veg, ...hang), T.veg, cal));
  return out;
}

/** Features on the lit right half: crevasse + varied bridge, mist waterfall (built in desktop space, mapped through tf). */
function rightFeatures(g: Geo, rr: Rng, inner: Shape): Frag[] {
  const out: Frag[] = [], tf = g.tf, M = (s: Poly | Shape) => mapS(s, tf);
  const crev = cut([[1184, 694], [1318, 694], [1306, 780], [1320, 862], [1190, 862], [1202, 780]], rr, 2, 24);
  out.push(paper(inter(M(crev), inner), TLIT.dark, B.mid, { noRim: true }));
  out.push(paper(inter(M(varBridge(rr, 1170, 1330, 720, 9, 5).body), inner), TLIT.struct, B.mid, { rm: TLIT.rm }));
  const strands: Poly[] = [], slits: Poly[] = [];
  [1100, 1126, 1152].forEach((x, i) => {
    const pts: Pt[] = ([[x, 482], [x + 6, 640], [x - 4, 800], [x + 3, 1000]] as Pt[]).map(([a, b]) => tf([a + (i - 1) * 2, b]));
    strands.push(strip(rr, pts, 10 + i * 2, 30, 1.2));
    for (let k = 0; k < 6; k++) { const t = 0.12 + k * 0.15, p = tf([x + 3 * Math.sin(k + i), 482 + t * 518]); slits.push(rect(p[0] - 1.6, p[1], 3.2, 14)); }
  });
  out.push(flatS(inter(difference(union(...strands), ...slits), inner), P.mist!, false, 0.4));
  return out;
}

/** One side of the mountain over the full height: tiers + detail, built inside `region` (clip it to the layer afterwards). */
function sideFrags(g: Geo, T: Tones, region: Shape, n: number, o: { hole: boolean; shade: boolean }): Frag[] {
  const rr = R(g.seed * 7 + n), out: Frag[] = [], k = g.kc;
  const hole = o.hole ? [g.wShapes.outer] : [];
  T.tiers.forEach((f, i) => {
    const s = inter(i ? offset(g.O, -14 * i) : g.O, region);
    if (s.length) out.push(paper(s, f, i ? soft(B.hero) : B.hero, { rm: T.rm, holes: hole, calm: T.calm, shadow: { blur: 7, opacity: 0.3 } }));
  });
  const inner = inter(offset(g.O, -26), region);
  const w = g.win, M = g.tf;
  const avoid: Box[] = o.hole
    ? [
        { x0: w.cx - w.w / 2 - 18, x1: w.cx + w.w / 2 + 18, y0: w.cy - w.h / 2 - 20, y1: w.cy + w.h / 2 + 24 },
        ...[[1160, 684, 1340, 872], [1086, 478, 1176, 1004]].map(([a, b, c, d]) => { const p = M([a!, b!]), q = M([c!, d!]); return { x0: Math.min(p[0], q[0]), y0: Math.min(p[1], q[1]), x1: Math.max(p[0], q[0]), y1: Math.max(p[1], q[1]) }; }),
      ]
    : [];
  out.push(...faceDetail(g, rr, inner, T, {
    bands: o.shade ? 10 : 11, wins: Math.round(34 * k), kinds: o.shade ? KINDS_SH : KINDS_LIT, zig: o.shade,
    ledges: [0.08, 0.19, 0.3, 0.41, 0.52, 0.63, 0.74, 0.85], avoid,
  }));
  if (!o.shade) out.push(...rightFeatures(g, R(g.seed * 7 + n + 40), inner));
  return out;
}

/* ---------- mountain layers ---------- */
function mountain(g: Geo): Layer[] {
  const { sx, fy } = g, sfx = g.sfx, SEAM = 26;
  const regL = [rect(-1500, -1500, sx + 1500, 5000)], regR = [rect(sx, -1500, 4000, 5000)];
  const shF = sideFrags(g, TSH, regL, 1, { hole: false, shade: true });
  const litF = sideFrags(g, TLIT, regR, 2, { hole: true, shade: false });
  const { halo, outer } = g.wShapes;
  const haloF = flatS(difference(halo, outer), P.window!, false, 0.38);
  const lowL = rect(-1500, fy, sx + 1500, 3000), lowR = difference(rect(sx - SEAM, fy, 4000, 3000), outer); // the window is an opening in every sheet
  const topL = rect(-1500, -1500, sx + 1500, fy + 1500 + 2), topR = rect(sx - SEAM, -1500, 4000, fy + 1500 + 2);
  const lays: Layer[] = [];
  lays.push(layer("face-l" + sfx, 7, clipAll(shF, [lowL])));
  if (g.lim < 1e8) {
    const edge = harmonic([[-600, g.lim], [1700, g.lim]], 777, 6, 120, 0, 8);
    const above = union([[-600, -1500], ...edge, [1700, -1500]]), below = difference(BIG, above);
    const calmR = sideFrags(g, TSH, regR, 3, { hole: true, shade: false });
    lays.push(layer("face-r" + sfx, 8, clipAll(litF, inter(lowR, above)), clipAll(calmR, inter(lowR, below)), haloF));
  } else lays.push(layer("face-r" + sfx, 8, clipAll(litF, lowR), haloF));
  lays.push(layer("face-top" + sfx, 9, clipAll(shF, [topL]), clipAll(litF, [topR])));
  return lays;
}
function faceBack(g: Geo): Layer {
  const back = move(g.O, -18, 22);
  const out = pile(back, [mix(P["mountain-shade"]!, P["near-dark"]!, 0.5), P["mountain-shade"]!], 10, B.hero, { calm: true, rm: 0.25 });
  const W2 = g.wShapes;
  out.push(flatS(W2.outer, P["window-light"]!), flatS(W2.core, P["window-core"]!), flatS(W2.mullion, G["em-700"], false, 0.8));
  return layer("face-back" + g.sfx, 6, ...out);
}

/* ---------- sky, moon ---------- */
function skyLayer(): Layer {
  const r = R(1), out: Frag[] = [];
  out.push(flatS(rect(0, 0, W, H), P["sky-top"]!, true));
  out.push(flatS(cut(rect(-20, 200, W + 40, H - 160), r, 3, 60), P.sky!, true));
  out.push(flatS(cut(rect(-20, 480, W + 40, H - 440), r, 3, 60), G["gr-900"], true));
  out.push(flatS(cut(rect(-20, 800, W + 40, H - 760), r, 3, 60), mix(G["gr-900"], G["gr-800"], 0.6), true));
  out.push(flatS(cut(rect(-20, 900, W + 40, H - 860), r, 3, 60), P["sky-haze"]!, true));
  const star = (x: number, y: number, s: number): Poly => [[x, y - s], [x + s * 0.6, y], [x, y + s], [x - s * 0.6, y]];
  for (const rg of [{ x0: 0, y0: 0, x1: 560, y1: 330 }, { x0: 1360, y0: 0, x1: 1920, y1: 360 }]) {
    out.push(flatS(scatter(r, rg, 40, (x, y) => star(x, y, r.range(1.6, 3)), 18), P.star!, false, 0.5));
    out.push(flatS(scatter(r, rg, 36, (x, y) => star(x, y, r.range(1.6, 3)), 18), P.star!, false, 0.35));
  }
  return layer("sky", 0, ...out);
}
const MOON: Pt = [1800, 110];
function moonGlow(): Layer { return layer("moon-glow", 1, glow(MOON[0], MOON[1], 560, P.mist!, { opacity: 0.3, core: mix(P.mist!, P.moon!, 0.5) })); }
function moonLayer(): Layer {
  const r = R(2), [cx, cy] = MOON, out: Frag[] = [];
  const ring = disc(cx, cy, 230, 96), hring = harmonic([...ring, ring[0]!], 2201, 2.4, 90, 0, 6).slice(0, -1);
  out.push(...pile(hring, [P.mist!, P["moon-shade"]!, P.moon!], 12, { off: 10, blur: 12, op: 0.35, rw: 2, rm: 0.4 }, { noInner: true, rm: 0.3 }));
  [[1700, 170, 44], [1860, 60, 30], [1770, 262, 26], [1640, 60, 20]].forEach(([x, y, rad]) =>
    out.push(...pile(cut(disc(x!, y!, rad!, 28), r, 0.8, 20), [P["moon-shade"]!, mix(P["moon-shade"]!, P.moon!, 0.5)], 5, { off: 3, blur: 4, op: 0.2, rw: 1, rm: 0.2 }, { noRim: true, noInner: true })));
  return layer("moon-edge", 1, ...out); // not cropped: the moon sets (translateY) so the whole disc is baked
}

/* ---------- ranges, clouds, shoulders ---------- */
function rangeLayer(portrait: boolean): Layer {
  const r = R(portrait ? 31 : 3), out: Frag[] = [];
  type Rg = { x0: number; x1: number; y: number; amp: number; base: number; fill: string; seed: number; calm: boolean; kind: string };
  const defs: Rg[] = portrait
    ? [
        { x0: -80, x1: 1160, y: 1450, amp: 80, base: 1700, fill: P["far-ridge-2"]!, seed: 41, calm: true, kind: "tower" },
        { x0: -80, x1: 1160, y: 1520, amp: 60, base: 1700, fill: cm("far-ridge-2", "mid-ridge", 0.5), seed: 42, calm: true, kind: "spire" },
      ]
    : [
        { x0: 820, x1: 2000, y: 800, amp: 80, base: 1100, fill: P["far-ridge-1"]!, seed: 11, calm: false, kind: "tower" },
        { x0: -80, x1: 1000, y: 820, amp: 80, base: 1100, fill: P["far-ridge-2"]!, seed: 12, calm: true, kind: "spire" },
        { x0: 1000, x1: 2000, y: 880, amp: 55, base: 1100, fill: cm("far-ridge-1", "far-ridge-2", 0.5), seed: 13, calm: false, kind: "dome" },
        { x0: -80, x1: 760, y: 890, amp: 55, base: 1100, fill: cm("far-ridge-2", "mid-ridge", 0.5), seed: 14, calm: true, kind: "broken" },
      ];
  defs.forEach((d, di) => {
    const poly = ridgeH(d.x0, d.x1, d.y, d.base, d.amp, 500, d.seed + (portrait ? 100 : 0));
    const dark = mix(d.fill, P["near-dark"]!, 0.35), top = topOf(poly);
    out.push(...pile(poly, [dark, d.fill], 5, B.far, { calm: d.calm, rm: d.calm ? 0.25 : 0.35 }));
    out.push(flatS(union(...pineClusters(r, d.x0 + 20, d.x1 - 20, top, 8, 14, 26)), mix(d.fill, P["near-dark"]!, 0.5), d.calm));
    const x = r.range(d.x0 + 100, d.x1 - 100), S = structure(r, d.kind, x, top(x) + 6, 0.3);
    out.push(paper(union(S.body), mix(d.fill, P["near-dark"]!, 0.25), B.far, { holes: [S.holes], calm: d.calm, noInner: true }));
    const wn: Poly[] = [];
    for (let i = 0; i < 14; i++) { const wx = r.range(d.x0 + 20, d.x1 - 20); wn.push(rect(wx, top(wx) + r.range(14, 50), r.range(2.6, 4.2), r.range(3, 5.4))); }
    out.push(flatS(union(...wn), mix(d.fill, P["near-dark"]!, 0.6), d.calm));
    void di;
  });
  return layer(portrait ? "range-far-p" : "range-far", 2, ...out);
}
function cloudsLayer(portrait: boolean): Layer {
  const r = R(portrait ? 51 : 5), out: Frag[] = [];
  const banks = portrait
    ? [{ cx: 190, cy: 400, w: 480, h: 120, f: P["sky-haze"]! }, { cx: 910, cy: 360, w: 460, h: 110, f: cm("sky-haze", "far-ridge-1", 0.5) }]
    : [{ cx: 340, cy: 500, w: 640, h: 140, f: P["sky-haze"]! }, { cx: 1650, cy: 490, w: 640, h: 140, f: cm("sky-haze", "far-ridge-1", 0.5) }];
  banks.forEach((b) => {
    const shape = union(cloud2(r, b.cx, b.cy, b.w, b.h), cloud2(r, b.cx + b.w * 0.22, b.cy + 18, b.w * 0.5, b.h * 0.55), cloud2(r, b.cx - b.w * 0.28, b.cy + 10, b.w * 0.38, b.h * 0.5));
    const calm = lum(b.f) <= 0.0525 && (portrait || b.cx < 864);
    out.push(...pile(shape, [mix(b.f, P.sky!, 0.35), b.f], 6, B.far, { calm, rm: lum(b.f) <= 0.03 ? 0.25 : 0.35 }));
    const sl: Poly[] = [];
    for (let i = 0; i < 7; i++) sl.push(hrect(r, b.cx - b.w * 0.4 + i * (b.w * 0.12) + r.range(-10, 10), b.cy + b.h * 0.12 + r.range(-6, 6), r.range(26, 60), 3.4, 0.5));
    out.push(flatS(union(...sl), mix(b.f, P.sky!, 0.5), calm));
  });
  return layer(portrait ? "clouds-p" : "clouds", 3, ...out);
}

type ShCfg = { id: string; z: number; x0: number; x1: number; y: number; amp: number; base: number; seed: number; fills: string[]; calm: boolean; kinds: string[]; bridgeAt?: [number, number, number]; stairsAt?: [number, number]; pines: number };
function shoulder(c: ShCfg): Layer {
  const r = R(c.seed), out: Frag[] = [];
  const poly = ridgeH(c.x0, c.x1, c.y, c.base, c.amp * 0.5, 420, c.seed);
  const top = topOf(poly);
  const body: Shape = c.bridgeAt ? union(poly, rect(c.bridgeAt[0] - 40, c.bridgeAt[2] - 4, 90, 400)) : union(poly);
  out.push(...pile(body, c.fills, 8, B.mid, { calm: c.calm, rm: c.calm ? 0.25 : 0.45 }));
  const inner = offset(body, -22);
  const bandF = c.fills.map((f) => mix(f, P["near-dark"]!, 0.18));
  strata(r, { x0: c.x0, x1: c.x1, y: c.y + 20, base: c.base, bands: 3 }).forEach((b, i) =>
    out.push(paper(inter(b, inner), bandF[(i + 1) % bandF.length]!, B.mid, { shadow: false, noInner: true, calm: c.calm, rm: c.calm ? 0.25 : 0.4 })));
  out.push(flatS(union(...pineClusters(r, c.x0 + 20, c.x1 - 20, top, Math.round(c.pines / 2.5), 22, 56, 110)), mix(c.fills[0]!, P["near-dark"]!, 0.45), c.calm));
  const wn: Poly[] = [];
  for (let i = 0; i < 26; i++) { const x = r.range(c.x0 + 20, c.x1 - 20), w = r() < 0.15 ? r.range(8, 11) : r.range(3, 7); wn.push(arch(r, x, top(x) + r.range(30, 160), w, w * 1.5, 0.3)); }
  out.push(flatS(inter(union(...wn), inner), mix(c.fills[0]!, P["near-dark"]!, 0.65), c.calm));
  const bod: Shape[] = [], hol: (Poly | Shape)[] = [];
  c.kinds.forEach((kind, i) => {
    const x = c.x0 + (c.x1 - c.x0) * (0.28 + 0.44 * (i / Math.max(1, c.kinds.length - 1))) + r.range(-30, 30);
    const S = structure(r, kind, x, top(x) + 8, 1.15 - 0.4 * (i % 2)); bod.push(S.body); hol.push(S.holes);
  });
  if (c.bridgeAt) {
    const [bx0, bx1, by] = c.bridgeAt, S = structure(r, "pitched", bx0 + 4, by + 4, 0.7);
    bod.push(varBridge(r, bx0, bx1, by, 8, 5).body, S.body); hol.push(S.holes);
  }
  if (c.stairsAt) { const [sx, sy] = c.stairsAt; bod.push(zig(r, sx, sx + 120, sy + 70, sy, 2, 12).body); }
  out.push(paper(union(...bod), mix(c.fills[0]!, P["near-dark"]!, 0.35), B.mid, { holes: hol, calm: c.calm, rm: c.calm ? 0.25 : 0.45 }));
  return layer(c.id, c.z, ...out);
}

/* ---------- near: stairs + ground, mist ---------- */
function groundFrags(r: Rng, x0: number, x1: number, y: number, amp: number, base: number, seed: number, avoid: [number, number], nPine: number, bands: number): Frag[] {
  const out: Frag[] = [];
  const poly = hcut(hills(r, { x0, x1, y, base, amp, seed, step: 70 }), seed + 500, 6, 200);
  const top = topOf(poly);
  out.push(...pile(poly, [P["near-dark"]!, mix(P["near-dark"]!, P["near-hill"]!, 0.5), P["near-hill"]!], 10, B.near, { calm: true, rm: 0.25 }));
  const inner = offset(poly, -26);
  strata(r, { x0, x1, y: y + 24, base, bands }).forEach((b, i) =>
    out.push(paper(inter(b, inner), mix(P["near-hill"]!, P["near-dark"]!, 0.2 + 0.16 * (i % 3)), B.mid, { shadow: false, noInner: true, calm: true })));
  const pn: Shape[] = [], fr: Shape[] = [];
  for (let i = 0, t = 0; i < nPine && t < nPine * 20; t++) {
    const x = r.range(x0 + 10, x1 - 10); if (x > avoid[0] && x < avoid[1]) continue;
    pn.push(pine(r, x, top(x) + 4, r.range(46, 110))); i++;
  }
  for (let i = 0; i < 12; i++) { const x = r.range(x0 + 10, x1 - 10); if (x > avoid[0] && x < avoid[1]) continue; fr.push(roots(r, x, top(x) + 4, 24, r.range(30, 70), 3, 1)); }
  out.push(flatS(union(...pn, ...fr), P["near-dark"]!, true));
  const wn: Poly[] = [];
  for (let i = 0; i < 20; i++) { const x = r.range(x0 + 10, x1 - 10); wn.push(rect(x, top(x) + r.range(14, base - y - 10), r.range(5, 12), r.range(3, 6))); }
  out.push(flatS(inter(union(...wn), inner), P["near-dark"]!, true));
  return out;
}
function stairsNear(portrait: boolean): Layer {
  const r = R(portrait ? 61 : 6), out: Frag[] = [];
  const fills = [P["near-dark"]!, cm("near-dark", "near-hill", 0.5), P["near-hill"]!];
  if (!portrait) {
    out.push(...groundFrags(r, -60, 1980, 1050, 38, 1130, 23, [770, 1160], 26, 2));
    const z = zig(r, 800, 1130, 1080, 680, 3, 20), ledge = hrect(r, 940, 664, 230, 16, 1);
    out.push(...pile(union(z.body, ledge), fills, 7, B.near, { rm: 0.45 }));
    const bal = balust(r, z, 22);
    out.push(paper(bal.body, cm("near-dark", "near-hill", 0.7), B.mid, { holes: bal.holes, rm: 0.45 }));
    out.push(flatS(union(rect(1002, 636, 5, 34), rect(1132, 646, 5, 24)), P["near-dark"]!));
    out.push(...lanternAt(1004.5, 626), ...lanternAt(1134.5, 636));
    const fn: Shape[] = [];
    for (let i = 0; i < 10; i++) fn.push(vine(r, r.range(805, 1115), r.range(700, 760) + i * 28, r.range(26, 60), 7));
    out.push(flatS(union(...fn), P["near-dark"]!));
  } else {
    out.push(...groundFrags(r, -60, 1140, 1600, 44, 1990, 63, [250, 700], 30, 5));
    const z = zig(r, 260, 640, 1920, 1060, 5, 30), ledge = hrect(r, 520, 1046, 200, 16, 1);
    out.push(...pile(union(z.body, ledge), fills, 7, B.near, { rm: 0.25, calm: true }));
    const bal = balust(r, z, 24);
    out.push(paper(bal.body, cm("near-dark", "near-hill", 0.7), B.mid, { holes: bal.holes, calm: true }));
    out.push(flatS(union(rect(532, 1016, 5, 34), rect(702, 1030, 5, 20)), P["near-dark"]!, true));
    out.push(...lanternAt(534.5, 1006), ...lanternAt(704.5, 1020)); // above y 1056 only
    out.push(flatS(union(...Array.from({ length: 14 }, (_, i) => vine(r, r.range(270, 630), 1200 + i * 48, r.range(26, 60), 7))), P["near-dark"]!, true));
  }
  return layer(portrait ? "stairs-near-p" : "stairs-near", 12, ...out);
}
function mistLayer(portrait: boolean): Layer { // the base band only: it separates the foot from the stairs
  const out: Frag[] = portrait ? [mist(540, 1590, 1160, 110, P.mist!, 0.07)] : [mist(430, 910, 880, 110, P.mist!, 0.08), mist(1400, 910, 1100, 110, P.mist!, 0.25)];
  return layer(portrait ? "mist-p" : "mist", 13, ...out);
}

/* ---------- gates (pilot dressing, bible G4) ---------- */
type Seg = { a: number; b: number; p: number };
function phaseSegs(r: Rng, lo: number, hi: number, holdMin: number, holdMax: number): Seg[] {
  const out: Seg[] = []; let y = lo, p = r() < 0.5 ? 0 : 1;
  while (y < hi) {
    out.push({ a: y, b: Math.min(hi, y + r.range(holdMin, holdMax)), p }); y = out[out.length - 1]!.b;
    if (y >= hi) break;
    const q = r.range(0, 1) < 0.5 ? 1 - p : r.range(0, 1);
    for (let k = 1; k <= 3; k++) { const hh = r.range(16, 26); out.push({ a: y, b: Math.min(hi, y + hh), p: p + ((q - p) * k) / 4 }); y += hh; }
    p = q;
  }
  out[out.length - 1]!.b = hi;
  return out;
}
function edgePts(segs: Seg[], vOf: (p: number) => number): Pt[] {
  const pts: Pt[] = [];
  for (const s of segs) { const n = Math.max(1, Math.round((s.b - s.a) / 28)); for (let i = 0; i <= n; i++) pts.push([vOf(s.p), s.a + ((s.b - s.a) * i) / n]); }
  return pts;
}
const crossY = (poly: Poly, c: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) { const a = poly[i]!, b = poly[(i + 1) % poly.length]!; if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) out.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1])); }
  return out;
};
type GateCfg = { h: number; l0: number; amp: number; gap: number; bl: number; br: number; shift: number; idL: string; idR: string; seed: number; nb: number };
function gates(c: GateCfg) {
  const rs = R(c.seed + 2);
  const segs = phaseSegs(rs, -60, c.h + 60, 100, 190);
  const xL = (p: number) => c.l0 + c.amp * p, xR = (p: number) => xL(p) + c.gap;
  const pl = harmonic(edgePts(segs, xL), c.seed + 300, 4, 90, 0, 6), pr = harmonic(edgePts(segs, xR), c.seed + 300, 4, 90, 0, 6);
  const polyL: Poly = [[c.bl, -60], ...pl, [c.bl, c.h + 60]], polyR: Poly = [[c.br, -60], ...pr, [c.br, c.h + 60]];
  let minOv = 1e9;
  for (let y = -60; y < c.h + 60; y += 0.5) minOv = Math.min(minOv, Math.max(...crossY(polyL, y + 0.25)) + c.shift - (Math.min(...crossY(polyR, y + 0.25)) - c.shift));
  const GF = [P.gate!, P["near-hill"]!, mix(P["near-hill"]!, P["mountain-shade"]!, 0.5)];
  const build = (right: boolean, poly: Poly, pts: Pt[], r: Rng, id: string, depth: number) => {
    const nx = right ? -1 : 1, edge: Shape[] = [];
    const vOf = right ? xR : xL;
    segs.forEach((s, i) => { // a different detail at every phase step
      const nxt = segs[i + 1]; if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) { const t = r(); edge.push(t < 0.3 ? fern(r, cx, u, r.range(24, 44), nx * r.range(0.3, 0.9)) : t < 0.55 ? column(r, cx, u, 14, r.range(28, 54), true) : t < 0.8 ? pine(r, cx, u, r.range(36, 60)) : (() => { const q = ruinWall(r, cx - 24, u + 1, 48, 34); return difference(q.body, ...q.holes); })()); }
      else edge.push(roots(r, cx, u - 2, 20, r.range(50, 120), 3, 1), vine(r, cx, u - 2, r.range(40, 100), 8));
    });
    for (let i = 0; i < pts.length; i += 2) {
      const [v, u] = pts[i]!, t = r();
      if (t < 0.4) edge.push(bough(r, v - nx * 6, u, r.range(50, 120), nx as 1 | -1, r.range(0.15, 0.4)));
      else if (t < 0.65) edge.push(vine(r, v - nx * 4, u, r.range(50, 130), 10));
      else if (t < 0.85) edge.push(roots(r, v - nx * 4, u, 14, r.range(40, 100), 3, 1));
      else edge.push(fern(r, v - nx * 4, u, r.range(26, 52), nx * r.range(0.4, 1)));
    }
    if (right) for (const k of [0.3, 0.68]) { const u = c.h * k, s = segs.find((q) => q.a <= u && q.b >= u)!; edge.push(pine(r, xR(s.p) + 8, u, r.range(260, 360))); }
    else for (const k of [0.2, 0.55, 0.85]) { const u = c.h * k, s = segs.find((q) => q.a <= u && q.b >= u)!; edge.push(bough(r, xL(s.p) - 10, u, 170, 1, 0.3)); }
    const out: Frag[] = pile(union(poly, ...edge), GF, 16, B.gate, { rm: right ? 0.5 : 0.25, calm: !right });
    const inner = offset(poly, -34);
    const x0 = right ? c.br - 1100 : c.bl, x1 = right ? c.br : c.bl + 1100 + c.l0 + c.amp - 200;
    const tone = (t: number) => mix(P.gate!, P["near-hill"]!, t);
    strata(r, { x0: right ? x0 : c.bl, x1: right ? x1 : c.l0 + c.amp + 40, y: -40, base: c.h + 140, bands: c.nb }).forEach((b, i) =>
      out.push(paper(inter(b, inner), tone(0.2 + 0.5 * (((i * 5) % 7) / 7)), B.mid, { shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 }, noInner: true, rm: 0.2, calm: !right })));
    const tk: Poly[] = [];
    for (let i = 0; i < 6; i++) { const x = right ? r.range(c.br - 900, c.br - 120) : r.range(c.bl + 120, c.bl + 1000), w = r.range(26, 44); tk.push(strip(r, [[x, -60], [x + r.range(-14, 14), c.h * 0.5], [x + r.range(-14, 14), c.h + 60]], w, 60, 2, false)); }
    out.push(paper(inter(union(...tk), inner), tone(0.3), B.mid, { shadow: false, noInner: true, rm: 0.2, calm: !right }));
    const rw = Array.from({ length: Math.round(c.h / 180) }, () => { const w = r.range(120, 240), x = right ? r.range(c.br - 700, c.br - w - 40) : r.range(c.bl + 100, c.bl + 800); return ruinWall(r, x, r.range(60, c.h), w, r.range(60, 120)); });
    out.push(paper(inter(union(...rw.map((q) => q.body)), inner), tone(0.55), B.mid, { holes: rw.flatMap((q) => q.holes), calm: !right, rm: 0.2, noInner: true }));
    const wn: Poly[] = [];
    for (let i = 0; i < 70; i++) { const x = right ? r.range(c.br - 1000, c.br - 40) : r.range(c.bl + 40, c.bl + 1000), y = r.range(60, c.h); wn.push(arch(r, x, y, r.range(4, 11), r.range(7, 16), 0.3)); }
    out.push(flatS(inter(union(...wn), inner), mix(P.gate!, P["near-hill"]!, 0.12), !right));
    return layer(id, depth, ...out);
  };
  return {
    gl: build(false, polyL, pl, R(c.seed + 4), c.idL, 14), gr: build(true, polyR, pr, R(c.seed + 5), c.idR, 15), minOv,
    restL: [Math.min(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[0]))], restR: [Math.min(...pr.map((p) => p[0])), Math.max(...pr.map((p) => p[0]))],
  };
}

/* ---------- assemble ---------- */
void STRUCT_KINDS;
const gD = geo(false), gP = geo(true);
const mtn = (g: Geo): Layer[] => [faceBack(g), ...mountain(g)];
const glowL = layer("window-glow", 11, glow(1040, 600, 190, P.window!, { opacity: 0.42, core: P["window-core"]! }));
const sky = skyLayer(), moon = moonLayer(), mglow = moonGlow();
const shoulders = (portrait: boolean): Layer[] =>
  portrait
    ? [
        shoulder({ id: "shoulder-l-p", z: 4, x0: -80, x1: 330, y: 1290, amp: 240, base: 1700, seed: 81, fills: [P["pine-mid"]!, cm("pine-mid", "mid-ridge", 0.5), P["mid-ridge"]!], calm: true, kinds: ["spire"], pines: 22 }),
        shoulder({ id: "shoulder-r-p", z: 5, x0: 760, x1: 1160, y: 1290, amp: 240, base: 1700, seed: 82, fills: [P["mountain-shade"]!, cm("mountain-shade", "mountain", 0.5), P.mountain!], calm: true, kinds: ["dome", "tower"], stairsAt: [880, 1500], pines: 22 }),
      ]
    : [
        shoulder({ id: "shoulder-l", z: 4, x0: -80, x1: 480, y: 740, amp: 260, base: 1120, seed: 83, fills: [P["pine-mid"]!, cm("pine-mid", "mid-ridge", 0.5), P["mid-ridge"]!], calm: true, kinds: [], bridgeAt: [350, 470, 820], pines: 40 }),
        shoulder({ id: "shoulder-r", z: 5, x0: 1400, x1: 2000, y: 700, amp: 280, base: 1120, seed: 84, fills: [P.mountain!, cm("mountain", "mountain-lit", 0.5), P["mountain-lit"]!], calm: false, kinds: ["tower", "spire"], stairsAt: [1720, 860], pines: 30 }),
      ];
const gateD = gates({ h: H, l0: 210, amp: 100, gap: 1310, bl: -800, br: 2720, shift: 700, idL: "gate-l", idR: "gate-r", seed: 91, nb: 9 });
const gateP = gates({ h: PH, l0: 110, amp: 80, gap: 780, bl: -560, br: 1640, shift: 460, idL: "gate-l-p", idR: "gate-r-p", seed: 95, nb: 14 });
const [shLD, shRD] = shoulders(false), [shLP, shRP] = shoulders(true);
const all: Layer[] = [
  sky, mglow, moon, rangeLayer(false), cloudsLayer(false), shLD!, shRD!, ...mtn(gD), glowL, stairsNear(false), mistLayer(false), gateD.gl, gateD.gr,
  rangeLayer(true), cloudsLayer(true), shLP!, shRP!, ...mtn(gP), stairsNear(true), mistLayer(true), gateP.gl, gateP.gr,
];
const BAKE: Record<string, [number, number]> = (() => {
  const t: Record<string, [number, number]> = {
    sky: [0.4, 40], "moon-glow": [0.25, 35], "moon-edge": [0.45, 40], "range-far": [0.55, 40], clouds: [0.5, 40], "shoulder-l": [0.55, 40], "shoulder-r": [0.55, 40],
    "face-back": [0.45, 40], "face-l": [0.7, 45], "face-r": [0.7, 45], "face-top": [0.7, 45], "window-glow": [0.35, 40],
    "stairs-near": [0.5, 40], mist: [0.35, 35], "gate-l": [0.3, 35], "gate-r": [0.3, 35],
  };
  for (const k of Object.keys(t)) if (k !== "sky" && k !== "moon-edge" && k !== "moon-glow" && k !== "window-glow") t[k + "-p"] = [t[k]![0] * 0.88, t[k]![1]];
  return t;
})();
const SCALE = Number(process.env.B1_SCALE ?? 1), QUAL = Number(process.env.B1_Q ?? 1);
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [scale, quality] = BAKE[l.id] ?? [1, 60];
  const sc = /^face-/.test(l.id) ? scale * SCALE : scale;
  const b = await bakeLayer(SLUG, l, { scale: sc, quality: Math.round(quality * QUAL) });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
}
// byte squeeze (beat 0 + 1 under 400 KB): [pixel factor, quality, alphaQuality]
const SQ: Record<string, Squeeze> = {
  sky: [0.8, 45, 70], "moon-glow": [0.8, 45, 60], "moon-edge": [0.85, 38, 60], "range-far": [0.85, 38, 65], clouds: [0.8, 38, 55], "shoulder-l": [0.85, 38, 65], "shoulder-r": [0.85, 38, 65],
  "face-back": [0.8, 40, 65], "face-l": [0.8, 40, 65], "face-r": [0.8, 40, 65], "face-top": [0.8, 40, 65], "window-glow": [0.8, 55, 70],
  "stairs-near": [0.8, 38, 65], mist: [0.8, 45, 60], "gate-l": [0.85, 40, 70], "gate-r": [0.85, 40, 70],
};
await squeeze(SLUG, baked, SQ);
const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, include: string[], place: Record<string, { x?: number; y?: number; s?: number }> = {}) => ({
  width, height,
  layers: include.map((id) => {
    const b = baked.get(id)!, p = place[id] ?? {}, s = p.s ?? 1;
    return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x * s + (p.x ?? 0)), y: r1(b.y * s + (p.y ?? 0)), w: r1(b.w * s), h: r1(b.h * s), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});
const dIds = ["sky", "moon-glow", "moon-edge", "range-far", "clouds", "shoulder-l", "shoulder-r", "face-back", "face-l", "face-r", "face-top", "window-glow", "stairs-near", "mist", "gate-l", "gate-r"];
const pIds = ["sky", "moon-glow", "moon-edge", "range-far-p", "clouds-p", "shoulder-l-p", "shoulder-r-p", "face-back-p", "face-l-p", "face-r-p", "face-top-p", "window-glow", "stairs-near-p", "mist-p", "gate-l-p", "gate-r-p"];
const place = { sky: { x: -1188, y: 0, s: 1.8 }, "moon-glow": { x: -840 }, "moon-edge": { x: -840 }, "window-glow": { x: 615 - 1040 * 1.1, y: 968 - 600 * 1.1, s: 1.1 } };
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(W, H, dIds), portrait: compose(PW, PH, pIds, place) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop"); await composite(SLUG, "portrait");

/* ---------- checks ---------- */
const mp = (ids: string[], sc: (id: string) => number) => ids.reduce((n, id) => { const b = baked.get(id)!; return n + (b.w * b.h * sc(id) ** 2) / 1e6; }, 0);
console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, "(KB", (total / 1024).toFixed(1) + ")", "budget 175 KB");
console.log("decoded MP desktop", mp(dIds, (id) => BAKE[id]![0]).toFixed(1), "portrait", mp(pIds, (id) => BAKE[id]![0]).toFixed(1));
console.log("gate-l rest edge x", gateD.restL.map(Math.round), "gate-r", gateD.restR.map(Math.round), "closed overlap", gateD.minOv.toFixed(1));
console.log("gate-l-p rest edge x", gateP.restL.map(Math.round), "gate-r-p", gateP.restR.map(Math.round), "closed overlap", gateP.minOv.toFixed(1));
const bad = [...calmFills].filter((f) => lum(f) > 0.0525);
console.log("calm fills over luminance 0.0525:", bad.length ? bad.map((f) => `${f}:${lum(f).toFixed(3)}`).join(" ") : "none");
for (const [id, b] of baked) console.log(" ", id.padEnd(16), String(b.bytes).padStart(7), `${Math.round(b.w)}x${Math.round(b.h)}`);
if (gateD.minOv < 80 || gateP.minOv < 80) console.warn("WARNING: gate closed overlap < 80");
