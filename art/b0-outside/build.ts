// b0-outside, Direction C "Section A-A": graphite night, one ember window. Harmonic edges, varied structures. Run: npx tsx art/b0-outside/build.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { squeeze, type Squeeze } from "../ambient/squeeze.ts";
import {
  ROOT, arch, bakeLayer, column, composite, cut, difference, ellipse, fern, glow, harmonic, layer, mist, mix, noise, offset,
  pine, rect, ridgeH, rng, roots, ruinWall, sheet, stairs, strata, structure, union,
  type Layer, type Palette, type Poly, type Pt, type Rng, type SheetOpts, type Shape, type Frag,
} from "../lib/index.ts";

const SLUG = "b0-outside";
const G = { 950: "#0a0d10", 900: "#11161b", 800: "#1a2128", 700: "#252e37", 600: "#36424d", 500: "#55626e", 400: "#7b8794", 300: "#a3adb7", 200: "#c8d0d7", 100: "#e6eaee" };
const E = { 400: "#d8683a", 300: "#ee9a66", 200: "#f7c7a4" };
const P: Palette = {
  "sky-top": G[950], sky: mix(G[950], G[900], 0.5), "sky-haze": G[800], star: G[200], "far-ridge-1": G[600], "far-ridge-2": G[700],
  "mid-ridge": mix(G[800], G[700], 0.5), "pine-mid": G[800], "mountain-shade": G[800], mountain: G[700], "mountain-lit": G[500],
  "near-hill": G[900], "near-dark": G[950], gate: G[950], moon: G[100], "moon-shade": G[300], mist: G[400],
  "rim-cool": G[400], window: E[400], "window-core": E[200], "window-light": E[300], shadow: "#050709",
};
const p = (k: string) => P[k]!;
let RIM = G[400]; // rim colour (gates switch it to gr-600)
const LV: Pt = [0.55, -0.83];

/* ---------- band recipes (bible section 3) ---------- */
type Band = "far" | "mid" | "hero" | "near" | "gate";
const BD = {
  far: { off: 4, blur: 6, op: 0.25, rim: 1.5, rm: 0.35, inner: undefined },
  mid: { off: 8, blur: 10, op: 0.35, rim: 2, rm: 0.45, inner: { blur: 4, opacity: 0.25 } },
  hero: { off: 12, blur: 14, op: 0.4, rim: 2.5, rm: 0.5, inner: { blur: 6, opacity: 0.3 } },
  near: { off: 16, blur: 18, op: 0.45, rim: 3, rm: 0.45, inner: { blur: 8, opacity: 0.35 } },
  gate: { off: 22, blur: 26, op: 0.55, rim: 3, rm: 0.5, inner: { blur: 10, opacity: 0.4 } },
} as const;
// Budget: lossless alpha makes wide soft shadows expensive, so blurs are scaled down (hard-ish paper shadows).
const BLUR_K = 0.3;
const so = (b: Band, fill: string, rm?: number | false): SheetOpts => {
  const d = BD[b];
  const m = rm === undefined ? d.rm : rm;
  return {
    shadow: { dx: -LV[0] * d.off, dy: -LV[1] * d.off, blur: d.blur * BLUR_K, opacity: d.op, color: p("shadow") },
    edge: m === false ? undefined : { light: LV, width: d.rim, color: mix(fill, RIM, m) },
    inner: d.inner ? { ...d.inner, color: p("shadow") } : undefined,
  };
};
const S = (shape: Poly | Shape, fill: string, b: Band, rm?: number | false, extra: SheetOpts = {}): Frag => sheet(shape, fill, { ...so(b, fill, rm), ...extra });
const small = (): SheetOpts => ({ shadow: { dx: -1, dy: 2, blur: 2, opacity: 0.35, color: p("shadow") } });

/** Stack with band shadow only on the outer tier (inner tiers get a tight shadow). */
function stackX(shape: Poly | Shape, fills: string[], inset: number, b: Band, rm?: number | false, extra: SheetOpts = {}): Frag[] {
  const out: Frag[] = [];
  let cur: Shape = union(shape);
  fills.forEach((f, i) => {
    if (!cur.length) return;
    const o = so(b, f, rm);
    out.push(sheet(cur, f, { ...o, ...(i ? small() : {}), ...(i && o.inner ? { inner: { ...o.inner, opacity: o.inner.opacity! * 0.6 } } : {}), ...extra }));
    cur = offset(cur, -inset);
  });
  return out;
}

/* ---------- helpers ---------- */
const yAt = (poly: Poly, x: number): number => {
  const pts = poly.slice(0, -2);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    if ((a[0] <= x && x <= b[0]) || (b[0] <= x && x <= a[0])) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
  }
  return pts.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m), pts[0]!)[1];
};
const interp = (pts: Pt[], y: number): number => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    if ((a[1] - y) * (b[1] - y) <= 0) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1);
  }
  return pts[pts.length - 1]![0];
};
const seg = (a: Pt, b: Pt, w: number): Poly => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * (w / 2), ny = (dx / l) * (w / 2);
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
};
const diamond = (x: number, y: number, s: number): Poly => [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]];
const intersect = (a: Shape, b: Shape): Shape => difference(a, difference(rect(-4000, -2000, 9000, 6000), b));
const spike = (ox: number, oy: number, ang: number, len: number, w = 7): Poly => {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy * (w / 2), ny = dx * (w / 2);
  return [[ox + nx, oy + ny], [ox + dx * len, oy + dy * len], [ox - nx, oy - ny]];
};
/** Stepped horizontal paper band closed to the bottom of the canvas. */
const stepBand = (r: Rng, y: number, W: number, H: number, amp: number): Poly => {
  const pts: Poly = [[-20, H + 20], [-20, y + r.range(-amp, amp)]];
  let x = -20, cy = y;
  while (x < W + 20) { x += r.range(90, 240); cy = y + r.range(-amp, amp); pts.push([x - 2, pts[pts.length - 1]![1]], [x, cy]); }
  pts.push([W + 20, cy], [W + 20, H + 20]);
  return pts;
};

/** Pine clusters: 1..n trees of varied height, gaps between clusters. ground(x) = base y. */
type ClOpts = { x0: number; x1: number; gap: [number, number]; count: [number, number]; h: [number, number]; ground: (x: number) => number; skip?: (x: number) => boolean };
const clusters = (r: Rng, o: ClOpts): Shape => {
  const parts: Shape[] = [];
  let x = o.x0 + r.range(0, o.gap[1]);
  while (x < o.x1) {
    const n = r.int(o.count[0], o.count[1] + 1), top = r.range(o.h[0], o.h[1]);
    let cx = x;
    for (let i = 0; i < n; i++) {
      const h = Math.min(o.h[1], Math.max(o.h[0], top * r.range(0.62, 1.2)));
      if (!o.skip?.(cx)) parts.push(pine(r, cx, o.ground(cx), h));
      cx += h * r.range(0.22, 0.45);
    }
    x = cx + r.range(o.gap[0], o.gap[1]);
  }
  return union(...parts);
};
const crest = (...polys: Poly[]) => (x: number) => Math.min(...polys.map((q) => yAt(q, x))) + 3;
/** Cloud: bumps 0.6-1.4x, one in five dropped, harmonic underside. */
function cloudH(r: Rng, cx: number, cy: number, w: number, h: number, seed: number): Shape {
  const n = Math.max(3, Math.round(w / (h * 0.9))), parts: Poly[] = [ellipse(cx, cy + h * 0.15, w / 2, h * 0.28, 24)];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, bump = Math.sin(Math.PI * t) ** 0.7, rad = h * 0.42 * (0.5 + 0.5 * bump) * r.range(0.6, 1.4);
    if (n >= 4 && i % 5 === 3) continue;
    parts.push(ellipse(cx + (t - 0.5) * w * 0.85, cy - rad * 0.2 + h * 0.1 - bump * h * 0.15, rad * 1.15, rad, 14));
  }
  const under = harmonic([[cx - w, cy + h * 0.3], [cx + w, cy + h * 0.3]], seed, 4, 90, 0, 6);
  return difference(union(...parts), [...under, [cx + w, cy + h * 2], [cx - w, cy + h * 2]]);
}

type Cfg = { W: number; H: number; calm: (x: number, y: number) => boolean; dim: (x: number, y: number) => boolean; noStar: (x: number, y: number) => boolean };

/* ---------- bg ---------- */
function skyLayer(id: string, c: Cfg, ys: number[], fills: string[], nStars: number, seed: number, starBox: { x1: number; y1: number }): Layer {
  const r = rng(seed);
  const fr: Frag[] = [sheet(rect(-20, -20, c.W + 40, c.H + 40), fills[0]!, { shadow: false })];
  ys.forEach((y, i) => fr.push(sheet(stepBand(r, y, c.W, c.H, 10), fills[i + 1]!, { shadow: false })));
  const hi: Poly[] = [], lo: Poly[] = [];
  for (let i = 0; i < nStars; i++) {
    const x = c.W * (1 - r() ** 1.5), y = starBox.y1 * r() ** 1.25, s = r.range(2, 2.6);
    if (c.noStar(x, y)) continue;
    (c.dim(x, y) ? lo : hi).push(diamond(x, y, s));
  }
  fr.push(sheet(union(...hi), p("star"), { shadow: false, opacity: 0.85 }), sheet(union(...lo), p("star"), { shadow: false, opacity: 0.4 }));
  return layer(id, 0, fr);
}

/* ---------- moon ---------- */
function moonLayer(): Layer {
  const r = rng(201), cx = 1520, cy = 220;
  const disc = (rad: number) => cut(ellipse(cx, cy, rad, rad, 44), r, 1, 30);
  const cr = [[-48, -38, 16], [42, -58, 11], [56, 34, 26 / 2 + 4], [-20, 52, 12], [-64, 20, 8]] as const;
  const holes = cr.map(([dx, dy, rr]) => cut(ellipse(cx + dx, cy + dy, rr, rr * 0.9, 14), r, 0.8, 12));
  const ring = difference(ellipse(cx, cy, 220, 220, 64), ellipse(cx, cy, 196, 196, 64));
  const d1 = disc(150);
  return layer("moon", 1,
    glow(cx, cy, 300, p("mist"), { opacity: 0.3, core: p("mist") }),
    sheet(ring, p("mist"), { opacity: 0.3, shadow: false }),
    sheet(d1, p("moon-shade"), { shadow: { dx: -6, dy: 9, blur: 10, opacity: 0.3, color: p("shadow") } }),
    sheet(offset(d1, -10), p("moon"), { shadow: { dx: -2, dy: 3, blur: 3, opacity: 0.25, color: p("moon-shade") }, holes }),
    sheet(offset(d1, -22), p("moon"), { shadow: { dx: -2, dy: 3, blur: 3, opacity: 0.2, color: p("moon-shade") }, holes: holes.map((h) => offset(h, -3)).filter((h) => h.length) as Shape[] }));
}

/* ---------- clouds ---------- */
function cloudsLayer(id: string, banks: { cx: number; cy: number; w: number; h: number; calm?: boolean }[][], seed: number): Layer {
  const r = rng(seed), fr: Frag[] = [];
  for (const bank of banks)
    for (const b of bank) {
      const sh = cloudH(r, b.cx, b.cy, b.w, b.h, seed + fr.length);
      const f = b.calm ? [p("sky-haze"), mix(p("sky"), p("sky-haze"), 0.5)] : [p("sky-haze"), mix(p("sky-haze"), p("far-ridge-1"), 0.5)];
      fr.push(...stackX(sh, f, 7, "far", b.calm ? 0.15 : 0.3));
    }
  return layer(id, 2, fr);
}

/* ---------- ranges ---------- */
function rangeFar(id: string, c: Cfg, o: { y: number; A0: number; towers: [number, string][]; split: boolean; seed: number; gaps: [number, number] }): Layer {
  const r = rng(o.seed), fr: Frag[] = [];
  const rA = ridgeH(-100, c.W + 100, o.y, c.H + 100, o.A0, 500, o.seed + 1, 10);
  const rB = ridgeH(-100, c.W + 100, o.y + 24, c.H + 100, o.A0 * 0.72, 430, o.seed + 2, 10);
  const A = o.split ? difference(rA, [[-200, 0], [1050, 0], [960, 500], [900, 760], [930, 1300], [-200, 1300]]) : rA;
  fr.push(S(A, p("far-ridge-1"), "far", 0.3), S(rB, p("far-ridge-2"), "far", 0.25));
  const dark = mix(p("far-ridge-2"), p("mid-ridge"), 0.55);
  fr.push(S(clusters(r, { x0: 0, x1: c.W, gap: o.gaps, count: [1, 3], h: [8, 16], ground: crest(rA, rB) }), dark, "far", false, { shadow: false }));
  const tw: Shape[] = [], dots: Poly[] = [];
  o.towers.forEach(([x, kind]) => {
    const by = Math.min(yAt(rA, x), yAt(rB, x), yAt(rA, x + 14), yAt(rB, x + 14)) + 2, t = structure(r, kind, x, by, 0.3);
    tw.push(t.body);
    if (kind === "tower") dots.push(rect(x + 12 - 1.5, by - t.h * 0.38, 3, 4), rect(x + 12 - 1.5, by - t.h * 0.7, 3, 4));
  });
  fr.push(S(union(...tw), p("mid-ridge"), "far", 0.3), sheet(union(...dots), p("window-light"), { shadow: false, opacity: 0.9 }));
  return layer(id, 3, fr);
}

/** Aqueduct: arches 18-34 wide (neighbours differ >= 15%), piers 50-70, one broken span. */
function aqueduct(r: Rng, x0: number, y: number, n: number, ground: (x: number) => number, brokenAt: number): Shape {
  const ws: number[] = [], PW = 20, deck = 14;
  for (let i = 0; i < n; i++) { let w = r.range(18, 34); for (let t = 0; t < 20 && i && Math.abs(w - ws[i - 1]!) / ws[i - 1]! < 0.16; t++) w = r.range(18, 34); ws.push(w); }
  const parts: (Poly | Shape)[] = [], holes: Poly[] = [];
  let x = x0; const spans: [number, number][] = [];
  const Hb = deck + 40;
  const total = ws.reduce((a, b) => a + b + PW, PW);
  parts.push(rect(x0, y, total, Hb));
  const piers: Poly[] = [];
  for (let i = 0; i <= n; i++) {
    const px = x; piers.push(rect(px, y + Hb - 4, PW, Math.max(r.range(50, 70), ground(px + PW / 2) - (y + Hb) + 8)));
    if (i < n) { const w = ws[i]!, cx = px + PW + w / 2; holes.push(arch(r, cx, y + Hb + 1, w, Math.min(w * 1.15, Hb - 6), 1)); spans.push([px + PW, px + PW + w]); x = px + PW + w; }
  }
  let body: Shape = difference(union(...parts), ...holes);
  const [b0, b1] = spans[brokenAt]!;
  body = difference(body, rect(b0 + 1, y - 8, b1 - b0 - 2, Hb * 0.62 + 8));
  const cap = difference(rect(x0, y - 5, total, 5), rect(b0, y - 8, b1 - b0, 12));
  return union(body, cap, ...piers);
}

function rangeMid(id: string, c: Cfg, o: { y: number; A0: number; bx0: number; by: number; arches: number; seed: number; gaps: [number, number] }): Layer {
  const r = rng(o.seed), fr: Frag[] = [];
  const back = ridgeH(-100, c.W + 100, o.y - 12, c.H + 100, o.A0 * 0.8, 230, o.seed + 1, 6);
  const main = ridgeH(-100, c.W + 100, o.y, c.H + 100, o.A0, 180, o.seed + 2, 6);
  fr.push(S(back, p("far-ridge-2"), "mid", 0.25), S(main, p("mid-ridge"), "mid", 0.25));
  fr.push(S(aqueduct(r, o.bx0, o.by, o.arches, (x) => yAt(main, x), Math.floor(o.arches * 0.6)), p("pine-mid"), "mid", 0.25));
  fr.push(S(clusters(r, { x0: 0, x1: c.W, gap: o.gaps, count: [1, 5], h: [14, 30], ground: crest(main) }), p("pine-mid"), "mid", false, { shadow: { dx: -2, dy: 3, blur: 3, opacity: 0.3, color: p("shadow") }, inner: undefined }));
  return layer(id, 4, fr);
}

function mistFar(): Layer {
  return layer("mist-far", 5,
    mist(1400, 690, 1000, 150, p("mist"), 0.28), mist(1450, 722, 1200, 160, p("mist"), 0.26), mist(1380, 762, 1100, 160, p("mist"), 0.24),
    mist(480, 740, 900, 140, p("mist"), 0.08));
}

function valley(id: string, c: Cfg, o: { y: number; lake: [number, number, number, number]; dashes: boolean; dot?: [number, number]; seed: number }): Layer {
  const r = rng(o.seed), fr: Frag[] = [];
  const hl = ridgeH(-100, c.W + 100, o.y, c.H + 200, 28, 200, o.seed + 1, 8);
  fr.push(S(hl, p("mid-ridge"), "mid", 0.25));
  const [lx0, ly0, lx1, ly1] = o.lake, lm = (ly0 + ly1) / 2;
  const lake = cut([[lx0 + 10, ly0 + 6], [(lx0 + lx1) / 2, ly0], [lx1 - 20, ly0 + 2], [lx1, lm], [lx1 - 30, ly1], [(lx0 + lx1) / 2, ly1 - 2], [lx0 + 30, ly1 - 4], [lx0, lm]], r, 2, 34);
  const slits: Poly[] = [];
  for (let i = 0; i < 20; i++) { const x = r.range(lx0 + 40, lx1 - 60), y = r.range(ly0 + 8, ly1 - 8); slits.push(rect(x, y, r.range(12, 30), 3)); }
  fr.push(S(lake, p("sky-haze"), "mid", 0.25, { holes: slits }));
  if (o.dashes) {
    const ds: Poly[] = [];
    for (let i = 0; i < 6; i++) { const w = r.range(18, 50); ds.push(rect(1470 + (i % 3) * 38 + r.range(-8, 8) - w / 2 + 30, ly0 + 8 + i * 6.5, w, 3.5)); }
    fr.push(sheet(union(...ds), p("moon"), { opacity: 0.4, shadow: false }));
  }
  if (o.dot) fr.push(sheet(rect(o.dot[0] - 2, o.dot[1] - 2, 4, 5), p("window-light"), { shadow: false }));
  fr.push(S(clusters(r, { x0: 0, x1: c.W, gap: [40, 150], count: [1, 3], h: [10, 20], ground: crest(hl), skip: (x) => x > lx0 && x < lx1 }), p("pine-mid"), "mid", false, { inner: undefined, shadow: small().shadow }));
  return layer(id, 6, fr);
}

/* ---------- mountain (shared) ---------- */
const crag = (side: -1 | 1, seed: number): Pt[] => {
  const r = rng(seed), out: Pt[] = [];
  const ys = [800]; while (ys[ys.length - 1]! > 345) ys.push(ys[ys.length - 1]! - r.range(24, 40));
  ys[ys.length - 1] = 340;
  ys.forEach((y, i) => {
    const u = (800 - y) / 460, bulge = Math.exp(-(((u - (side < 0 ? 0.42 : 0.55)) / 0.1) ** 2)) * (side < 0 ? 26 : 24);
    const x = 1240 + side * (260 * (1 - u) ** 1.12 + (i % 2 ? 9 : -6) * r.range(0.6, 1.4) * (u < 0.96 ? 1 : 0) + bulge * (u < 0.96 ? 1 : 0) * 1);
    out.push([x, y]);
  });
  return out;
};
const MTN_L: Pt[] = crag(-1, 3301);
const MTN_R: Pt[] = crag(1, 3302).reverse();
const MTN_BASE: Pt[] = [[1480, 806], [1410, 798], [1340, 808], [1270, 800], [1200, 806], [1130, 799], [1060, 806]];
const RIDGE_LINE: Pt[] = [[1240, 340], [1252, 400], [1264, 450], [1276, 500], [1284, 560], [1290, 640], [1296, 720], [1300, 806]];
const mtnSil = (): Poly => harmonic([...MTN_L, ...MTN_R.slice(1), ...MTN_BASE], 3305, 6, 220);

function mountainBack(): Layer {
  const r = rng(302), sil = mtnSil();
  const back = sil.map(([x, y]) => [x - 14, y + 18] as Pt);
  const twin: Poly = cut([[930, 806], [960, 744], [1000, 684], [1040, 612], [1080, 520], [1112, 590], [1150, 644], [1192, 704], [1236, 806]], r, 2, 30);
  return layer("mountain-back", 7,
    S(back, mix(p("mountain-shade"), p("near-dark"), 0.4), "mid", 0.2),
    ...stackX(twin, [p("mountain-shade"), mix(p("mountain-shade"), p("mountain"), 0.5)], 9, "mid", 0.35),
    sheet(arch(r, 1262, 580, 30, 40, 0.5), p("window-light"), { shadow: false }));
}

function mountain(): Layer {
  const r = rng(303), fr: Frag[] = [], sil = mtnSil();
  const rightP: Poly = [...RIDGE_LINE, [1300, 1000], [2400, 1000], [2400, 0], [1240, 0]];
  const leftP: Poly = [...RIDGE_LINE, [1300, 1000], [0, 1000], [0, 0], [1240, 0]];
  const shade = difference(sil, rightP), lit = difference(sil, leftP);
  const win = arch(r, 1262, 570, 14, 20, 0.4);
  const shFills = [p("mountain-shade"), p("mountain"), mix(p("mountain"), p("mountain-lit"), 0.3), mix(p("mountain"), p("mountain-lit"), 0.5)];
  const ltFills = [p("mountain"), mix(p("mountain"), p("mountain-lit"), 0.4), mix(p("mountain"), p("mountain-lit"), 0.7), p("mountain-lit")];
  fr.push(...stackX(shade, shFills, 12, "hero", 0.3, { holes: [win] }));
  fr.push(...stackX(lit, ltFills, 12, "hero", 0.3));
  // strata ledges over each facet (inside the inset tiers)
  const bandsFor = (facet: Shape, inner: Shape, mixes: [string, string], holes: (Poly | Shape)[]) => {
    const rr = rng(311);
    strata(rr, { x0: 940, x1: 1560, y: 400, base: 820, bands: 5 }).forEach((b, i) => {
      const sh = intersect(b, offset(facet, -14));
      if (!sh.length) return;
      fr.push(sheet(sh, mix(mixes[0], mixes[1], 0.2 + i * 0.12), { holes, shadow: { dx: -2, dy: 4, blur: 2, opacity: 0.35, color: p("shadow") }, edge: { light: LV, width: 1.6, color: mix(mix(mixes[0], mixes[1], 0.2 + i * 0.12), p("rim-cool"), 0.25) } }));
    });
  };
  bandsFor(shade, shade, [p("mountain"), p("mountain-lit")], [win]);
  bandsFor(lit, lit, [p("mountain"), p("mountain-lit")], []);
  // zig-zag stair path
  const xl = (y: number) => interp(MTN_L, y), xr = (y: number) => interp(RIDGE_LINE, y), xs = (y: number) => interp(MTN_R, y);
  const path: Pt[] = [];
  for (let k = 0; k <= 14; k++) {
    const y = 794 - k * 15.2;
    path.push(k % 2 === 0 ? [xl(y) + 18, y] : [xr(y) - 16, y]);
  }
  path.push([1262, 580]);
  const treads: Poly[] = [];
  for (let i = 0; i < path.length - 1; i++) treads.push(seg(path[i]!, path[i + 1]!, 3.6));
  fr.push(sheet(union(...treads), mix(p("mountain"), p("mountain-lit"), 0.7), { shadow: small().shadow }));
  // landings: tiny ticks
  const ticks: Poly[] = [];
  path.slice(0, -1).forEach(([x, y], i) => ticks.push(rect(x - (i % 2 ? 4 : -1), y - 3, 5, 6)));
  fr.push(sheet(union(...ticks), mix(p("mountain"), p("mountain-lit"), 0.5), { shadow: false }));
  // ledge pines: clusters of 1-4, varied heights
  const pn: Shape[] = [];
  for (let i = 0; i < 7; i++) {
    const y = r.range(610, 790), shadeSide = i % 2 === 0;
    const cx = shadeSide ? r.range(xl(y) + 10, xr(y) - 18) : r.range(xr(y) + 18, xs(y) - 14);
    if (Math.hypot(cx - 1262, y - 570) < 50) continue;
    const n = r.int(1, 5);
    for (let j = 0; j < n; j++) pn.push(pine(r, cx + j * r.range(5, 9), y + r.range(-3, 3), r.range(9, 26)));
  }
  fr.push(S(union(...pn), p("pine-mid"), "mid", false, { inner: undefined, shadow: small().shadow }));
  const t = structure(r, "tower", 1038, 798, 0.45);
  fr.push(S(t.body, p("pine-mid"), "mid", 0.3, { holes: t.holes, inner: undefined }));
  return layer("mountain", 8, fr);
}

/** Hero hook: bright warm core (~44 design px = ~29 px at 1280) inside a soft halo (~5x core radius), light through a cut arch hole. */
function windowGlow(): Layer {
  const cx = 1262, cy = 558, R = 116;
  const halo = glow(cx, cy, R, p("window"), { opacity: 0.85, core: p("window-light") });
  const mid = glow(cx, cy, 62, p("window-light"), { opacity: 1, core: p("window-core") });
  const d = `M${cx - 17} ${cy + 20}L${cx - 17} ${cy - 8}Q${cx - 17} ${cy - 22} ${cx} ${cy - 22}Q${cx + 17} ${cy - 22} ${cx + 17} ${cy - 8}L${cx + 17} ${cy + 20}Z`;
  const core: Frag = {
    svg: `<filter id="wgb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>` +
      `<path d="${d}" fill="${p("window")}" opacity=".9" filter="url(#wgb)"/>` +
      `<path d="${d}" fill="${p("window-core")}" transform="translate(${cx} ${cy}) scale(.72) translate(${-cx} ${-cy})"/>`,
    x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R,
  };
  return layer("window-glow", 9, halo, mid, core);
}

/* ---------- forest ---------- */
function forestMid(id: string, c: Cfg, o: { y: number; lo: number; hi: number; seed: number; rows?: number; gap?: number; bands?: number; ruin?: { x: number; y: number; w: number; h: number }; stairs?: [number, number, number, number] }): Layer {
  const r = rng(o.seed), fr: Frag[] = [], R = o.rows ?? 3, gap = o.gap ?? 14;
  const hl = ridgeH(-100, c.W + 100, o.y, c.H + 200, 30, 140, o.seed + 1, 8);
  fr.push(S(hl, p("near-hill"), "mid", 0.25));
  if (o.bands) strata(r, { x0: -100, x1: c.W + 100, y: o.y + 60, base: c.H + 200, bands: o.bands }).forEach((b, i) =>
    fr.push(S(intersect(b, union(hl)), mix(p("near-hill"), p("pine-mid"), 0.18 + 0.1 * (i % 2)), "mid", 0.25, { inner: undefined })));
  if (o.ruin) {
    const { x, y, w, h } = o.ruin, rw = ruinWall(r, x, y, w, h);
    const holes = [24, 46, 34].map((hw, i) => arch(r, x + w * (0.18 + 0.33 * i), y, hw, h * (0.5 + 0.06 * i), 0.6));
    fr.push(S(rw.body, p("mid-ridge"), "mid", 0.25, { holes }));
  }
  if (o.stairs) fr.push(S(stairs(...o.stairs, 8, -1), p("mid-ridge"), "mid", 0.25));
  const tints = [mix(p("pine-mid"), p("mid-ridge"), 0.5), p("pine-mid"), mix(p("pine-mid"), p("near-hill"), 0.45)];
  for (let row = 0; row < R; row++) {
    const k = 0.8 + (row * 0.3) / R;
    const sh = clusters(r, {
      x0: -20, x1: c.W + 20, gap: [20, 120], count: [1, 3], h: [o.lo * k, o.hi * k], ground: (x) => yAt(hl, x) + row * gap + 10,
      skip: (x) => !!o.ruin && row === R - 1 && x > o.ruin.x - 20 && x < o.ruin.x + o.ruin.w + 20,
    });
    fr.push(S(sh, tints[row % 3]!, "mid", 0.25));
  }
  return layer(id, 10, fr);
}

function nearHill(id: string, c: Cfg, o: { yA: number; yB: number; tufts: number; pines: [number, number, number][]; bands?: number; lower?: number; seed: number }): Layer {
  const r = rng(o.seed), fr: Frag[] = [];
  const gA = ridgeH(-100, c.W + 100, o.yA, c.H + 200, 30, 120, o.seed + 1, 8);
  const gB = ridgeH(-100, c.W + 100, o.yB, c.H + 200, 24, 100, o.seed + 2, 8);
  fr.push(S(gA, p("near-hill"), "near", 0.25));
  const back: Shape[] = [];
  for (let i = 0; i < 28; i++) { const x = r.range(0, c.W); back.push(fern(r, x, yAt(gA, x) + 6, r.range(22, 44), r.range(-0.5, 0.5))); }
  fr.push(S(union(...back), mix(p("near-hill"), p("near-dark"), 0.55), "near", false, { inner: undefined, shadow: small().shadow }));
  if (o.bands) {
    const bs = strata(r, { x0: -100, x1: c.W + 100, y: o.yB + 30, base: c.H + 200, bands: o.bands });
    bs.forEach((b, i) => fr.push(S(intersect(b, union(gB)), mix(p("near-hill"), p("near-dark"), (i + 1) / (o.bands! + 1)), "near", 0.25, { inner: undefined })));
  }
  fr.push(S(gB, p("near-dark"), "near", 0.25));
  const tufts: Shape[] = [];
  for (let i = 0; i < o.tufts; i++) { const x = r.range(-20, c.W + 20); tufts.push(fern(r, x, yAt(gB, x) + 8, r.range(26, 62), r.range(-0.5, 0.5))); }
  fr.push(S(union(...tufts), p("near-dark"), "near", false, { inner: undefined, shadow: small().shadow }));
  if (o.lower) {
    const lw: Shape[] = [];
    for (let i = 0; i < o.lower; i++) lw.push(fern(r, r.range(0, c.W), r.range(o.yB + 90, c.H - 20), r.range(50, 110), r.range(-0.6, 0.6)));
    fr.push(S(union(...lw), p("gate"), "near", 0.25, { inner: undefined, shadow: small().shadow }));
  }
  for (const [x, h, deg] of o.pines) {
    const by = yAt(gB, x) + 30, t = Math.tan((deg * Math.PI) / 180);
    fr.push(S(union(pine(r, x, by, h).map((ring) => ring.map(([px, py]) => [px + t * (by - py), py] as Pt))), p("near-dark"), "near", 0.45));
  }
  return layer(id, 12, fr);
}

/* ---------- gates ---------- */
type GateCfg = {
  id: string; W: number; H: number; side: "l" | "r"; E: number; bleed: number; shift: number; seed: number; reach: number;
  pines: { cx: number; h: number }[]; rock: boolean; boulder: boolean; lean: number; rimMix: number; light: number;
};
const gateSil = new Map<string, { sil: Shape; c: GateCfg }>();

function gate(c: GateCfg): Layer {
  const r = rng(c.seed), n1 = noise(c.seed + 3), n2 = noise(c.seed + 5);
  const edge = (y: number) => c.E + 20 * n1(y / 300, 1) + 8 * n2(y / 90, 2);
  RIM = G[600];
  const lo = -60, hi = c.H + 60, Hs = c.H / 1080, wide = c.W > 1500 ? 1 : 0.7;
  const M = (s: Poly | Shape): Shape => {
    const sh = union(s);
    return c.side === "r" ? union(sh.map((ring) => ring.map(([x, y]) => [c.W - x, y] as Pt))) : sh;
  };
  const ep: Poly = [];
  for (let y = lo; y <= hi; y += 30) ep.push([edge(y), y]);
  const pts: Poly = [[c.bleed, lo], ...harmonic(ep, c.seed + 9, 6, 110, 0, 6), [c.bleed, hi]];
  const parts: (Poly | Shape)[] = [pts];
  if (c.rock) for (let i = 0; i < 3; i++) { const y0 = c.H - 250 * Hs + i * 90 * Hs; parts.push(cut([[c.E - 90, y0], [c.E + 70 + i * 26, y0 + 4], [c.E + 86 + i * 26, y0 + 96 * Hs], [c.E - 90, y0 + 96 * Hs]], r, 4, 36)); }
  if (c.boulder) parts.push(cut(ellipse(c.E - 20, c.H - 30, 170 * wide, 120 * Hs, 22), r, 5, 40));
  const bough = (x0: number, y0: number, x1: number, y1: number, wd: number): Shape => {
    const q: Poly[] = [[[x0, y0 - wd / 2], [x1, y1 - wd * 0.12], [x1 + 10, y1 + 2], [x0, y0 + wd / 2]]];
    for (let t = 0.25; t <= 1.001; t += 0.11) {
      const bx = x0 + (x1 - x0) * t, by = y0 + (y1 - y0) * t, k = r.int(3, 5);
      for (let j = 0; j < k; j++) q.push(spike(bx, by, r.range(0.55, 2.3), r.range(26, 62) * wide, 8));
    }
    return union(...q.map((x) => cut(x, r, 1.5, 30)));
  };
  const boughs = [bough(c.E - 260 * wide, -30, c.reach, 36 * Hs, 54), bough(c.E - 200 * wide, 330 * Hs, c.E + 120 * wide, 372 * Hs, 38), bough(c.E - 200 * wide, 690 * Hs, c.E + 90 * wide, 724 * Hs, 34)];
  parts.push(...boughs);
  const det: Poly[] = [];
  for (let y = 110 * Hs, i = 0; y < c.H - 60; y += r.range(52, 100) * Hs, i++) {
    const ox = edge(y) - 10, kind = i % 5;
    if (kind === 3) { det.push(rect(ox - 10, y, 44, 6), ...column(r, ox + 12, y, 12, r.range(26, 44), true)); }
    else if (kind === 4) det.push(...roots(r, ox + 6, y, 24, r.range(34, 60), 3, 1));
    else if (kind === 0) for (let j = 0; j < 5; j++) det.push(spike(ox, y, r.range(-0.4, 1.0), r.range(26, 56), 7));
    else if (kind === 1) { det.push(cut(ellipse(ox + 16, y + 14, 7, 15, 10), r, 1, 10), spike(ox, y, 0.2, 18, 4)); for (let j = 0; j < 3; j++) det.push(spike(ox + 8, y + 24, r.range(0.5, 1.2), r.range(20, 34), 6)); }
    else for (let j = 0; j < 3; j++) det.push(spike(ox, y, r.range(0.7, 1.5), r.range(38, 66), 8));
  }
  const slab = union(...parts, ...det);
  gateSil.set(c.id, { sil: slab, c });
  const fills = [G[950], G[900], mix(G[900], G[800], 0.5)];
  const fr: Frag[] = [...stackX(M(slab), fills, 16, "gate", c.rimMix)];
  const inner = offset(slab, -30);
  const bands = strata(r, { x0: c.bleed, x1: c.E + 60, y: 40 * Hs, base: c.H + 80, bands: 4 });
  bands.forEach((b, i) => fr.push(sheet(M(intersect(b, inner)), mix(G[900], G[700], 0.15 + i * 0.12), {
    shadow: { dx: -3, dy: 5, blur: 5, opacity: 0.4, color: p("shadow") }, edge: { light: LV, width: 2, color: mix(G[900], G[600], c.rimMix * 0.8) } })));
  const cracks: Poly[] = [];
  for (let i = 0; i < 12; i++) {
    let x = r.range(c.bleed * 0.1, c.E - 70), y = r.range(60, c.H - 200);
    for (let j = 0; j < 4; j++) { const nx = x + r.range(-18, 18), ny = y + r.range(30, 60) * Hs; cracks.push(seg([x, y], [nx, ny], 3.4)); x = nx; y = ny; }
  }
  fr.push(sheet(M(intersect(union(...cracks), inner)), p("gate"), { shadow: false }));
  const base = c.H + 70;
  const lean = (s: Shape): Shape => union(s.map((ring) => ring.map(([x, y]) => [x + c.lean * (base - y), y] as Pt)));
  const fg: Shape[] = c.pines.map((q) => lean(pine(r, q.cx, base, q.h)));
  const tx = c.E - 120 * wide;
  fg.push(lean(union(cut([[tx - 36, hi], [tx - 24, c.H * 0.5], [tx - 14, lo], [tx + 18, lo], [tx + 26, c.H * 0.5], [tx + 44, hi]], r, 3, 40))), ...boughs);
  fr.push(S(M(union(...fg)), p("gate"), "gate", c.rimMix, { inner: undefined }));
  RIM = G[400];
  return layer(c.id, c.side === "l" ? 14 : 15, fr);
}

/** Scanline intervals (even-odd) of a Shape at y. */
function intervals(s: Shape, y: number): [number, number][] {
  const xs: number[] = [];
  for (const ring of s) for (let i = 0; i < ring.length; i++) {
    const a = ring[i]!, b = ring[(i + 1) % ring.length]!;
    if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
  }
  xs.sort((a, b) => a - b);
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i]!, xs[i + 1]!]);
  return out;
}
/** G2/G3: closed (shifted) gates must overlap >= 80 px at every y of the canvas and cover both screen edges. */
function verifyGates(l: string, rr: string): { min: number; restL: [number, number]; restR: [number, number] } {
  const A = gateSil.get(l)!, B = gateSil.get(rr)!, { W, H } = A.c;
  let min = 1e9, aMin = 1e9, aMax = -1e9, bMin = 1e9, bMax = -1e9;
  for (let y = 0; y <= H; y += 2) {
    const ia = intervals(A.sil, y)[0], ib = intervals(B.sil, y)[0]; // left-space; first interval = body from the bleed edge
    if (!ia || !ib) throw new Error(`gate missing at y=${y}`);
    if (ia[0] + A.c.shift > 0 || ib[0] + B.c.shift > 0) throw new Error(`gate outer edge does not cover the screen edge at y=${y}`);
    const lEnd = ia[1] + A.c.shift, rStart = W - ib[1] - B.c.shift;
    min = Math.min(min, lEnd - rStart);
    aMin = Math.min(aMin, ia[1]); aMax = Math.max(aMax, ia[1]); bMin = Math.min(bMin, W - ib[1]); bMax = Math.max(bMax, W - ib[1]);
  }
  if (min < 80) throw new Error(`gate overlap ${min.toFixed(1)} < 80 (${l}/${rr})`);
  return { min, restL: [aMin, aMax], restR: [bMin, bMax] };
}

/* ---------- compositions ---------- */
const D: Cfg = { W: 1920, H: 1080, calm: (x, y) => x < 864 && y > 160 && y < 940, dim: (x, y) => (x < 864 && y > 160 && y < 940) || (x > 500 && x < 1360 && y < 370), noStar: (x, y) => x > 580 && x < 1580 && y > 400 && y < 580 };
const PT: Cfg = { W: 1080, H: 1920, calm: (_x, y) => y > 1056, dim: (_x, y) => y > 1056, noStar: (x, y) => x > 150 && x < 880 && y > 800 && y < 1120 };
const skyFills = [p("sky-top"), mix(p("sky-top"), p("sky"), 0.35), p("sky"), mix(p("sky"), p("sky-haze"), 0.4), p("sky-haze")];

const layers: Layer[] = [
  skyLayer("sky", D, [150, 300, 470, 640], skyFills, 180, 101, { x1: 1920, y1: 560 }),
  moonLayer(),
  cloudsLayer("clouds-far", [
    [{ cx: 420, cy: 330, w: 520, h: 100, calm: true }, { cx: 780, cy: 392, w: 240, h: 60, calm: true }],
    [{ cx: 1010, cy: 352, w: 500, h: 95, calm: true }, { cx: 1230, cy: 412, w: 200, h: 55, calm: true }],
    [{ cx: 1520, cy: 388, w: 640, h: 95 }, { cx: 1850, cy: 330, w: 260, h: 70 }],
  ], 102),
  rangeFar("range-far", D, { y: 630, A0: 80, towers: [[1180, "spire"], [1360, "broken"], [1720, "tower"]], gaps: [30, 130], split: true, seed: 103 }),
  rangeMid("range-mid", D, { y: 700, A0: 45, bx0: 1475, by: 690, arches: 9, gaps: [20, 90], seed: 104 }),
  mistFar(),
  valley("valley", D, { y: 795, lake: [1060, 800, 1720, 850], dashes: true, dot: [1262, 826], seed: 106 }),
  mountainBack(),
  mountain(),
  windowGlow(),
  forestMid("forest-mid", D, { y: 865, lo: 40, hi: 120, seed: 110, bands: 2, ruin: { x: 1500, y: 880, w: 200, h: 70 }, stairs: [1000, 824, 60, 30] }),
  nearHill("near-hill", D, { yA: 950, yB: 1010, bands: 2, tufts: 70, pines: [[1590, 260, -3], [1700, 300, 1], [1800, 340, 4]], seed: 112 }),
  gate({ id: "gate-l", W: 1920, H: 1080, side: "l", E: 450, bleed: -800, shift: 700, seed: 121, reach: 570, rock: true, boulder: false, lean: 0, rimMix: 0.55, light: 0.24,
    pines: [{ cx: 250, h: 900 }, { cx: 340, h: 620 }, { cx: 430, h: 380 }] }),
  gate({ id: "gate-r", W: 1920, H: 1080, side: "r", E: 240, bleed: -800, shift: 700, seed: 122, reach: 470, rock: false, boulder: true, lean: 0.09, rimMix: 0.6, light: 0.26,
    pines: [{ cx: 80, h: 880 }, { cx: 160, h: 560 }, { cx: 225, h: 360 }] }),
  // portrait redraws
  skyLayer("sky-p", PT, [330, 700, 1050, 1400], skyFills, 130, 201, { x1: 1080, y1: 1000 }),
  cloudsLayer("clouds-far-p", [
    [{ cx: 700, cy: 455, w: 460, h: 100 }, { cx: 380, cy: 430, w: 260, h: 60 }],
    [{ cx: 250, cy: 540, w: 420, h: 90 }, { cx: 830, cy: 565, w: 260, h: 60 }],
  ], 202),
  rangeFar("range-far-p", PT, { y: 920, A0: 70, towers: [[220, "spire"], [860, "tower"]], gaps: [30, 130], split: false, seed: 203 }),
  rangeMid("range-mid-p", PT, { y: 980, A0: 40, bx0: 770, by: 975, arches: 7, gaps: [20, 90], seed: 204 }),
  valley("valley-p", PT, { y: 1035, lake: [300, 1050, 900, 1100], dashes: false, seed: 206 }),
  forestMid("forest-mid-p", PT, { y: 1130, lo: 70, hi: 140, seed: 210, rows: 5, gap: 70, bands: 3, ruin: { x: 640, y: 1160, w: 220, h: 80 } }),
  nearHill("near-hill-p", PT, { yA: 1500, yB: 1620, tufts: 55, pines: [[300, 260, -3], [560, 200, 1], [880, 290, 4]], bands: 4, lower: 40, seed: 212 }),
  gate({ id: "gate-l-p", W: 1080, H: 1920, side: "l", E: 190, bleed: -560, shift: 460, seed: 221, reach: 300, rock: true, boulder: false, lean: 0, rimMix: 0.55, light: 0.24,
    pines: [{ cx: -90, h: 1300 }, { cx: 10, h: 800 }, { cx: 90, h: 480 }] }),
  gate({ id: "gate-r-p", W: 1080, H: 1920, side: "r", E: 130, bleed: -560, shift: 460, seed: 222, reach: 250, rock: false, boulder: true, lean: 0.07, rimMix: 0.6, light: 0.26,
    pines: [{ cx: -60, h: 1250 }, { cx: 30, h: 760 }, { cx: 100, h: 440 }] }),
];

const vd = verifyGates("gate-l", "gate-r"), vp = verifyGates("gate-l-p", "gate-r-p");
console.log(`gate overlap min (closed): desktop ${vd.min.toFixed(1)} px, portrait ${vp.min.toFixed(1)} px`);

/* ---------- bake (per-band scale/quality, bible 13) ---------- */
const SET: Record<string, [number, number]> = {
  sky: [0.75, 50], moon: [0.3, 40], "clouds-far": [0.5, 50], "range-far": [0.5, 50], "range-mid": [0.5, 50], "mist-far": [0.25, 40],
  valley: [0.5, 50], "mountain-back": [0.6, 55], mountain: [0.85, 60], "window-glow": [0.6, 60], "forest-mid": [0.5, 50],
  "near-hill": [0.45, 50], "gate-l": [0.35, 45], "gate-r": [0.35, 45],
};
const outDir = join(ROOT, "public/art", SLUG);
mkdirSync(outDir, { recursive: true });
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of layers) {
  const [scale, quality] = SET[l.id.replace(/-p$/, "")]!;
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`empty layer ${l.id}`);
  baked.set(l.id, b);
}
// byte squeeze (beat 0 + 1 under 400 KB): [pixel factor, quality, alphaQuality]
const SQ: Record<string, Squeeze> = {
  sky: [0.8, 45, 70], moon: [0.8, 38, 60], "clouds-far": [0.8, 38, 60], "range-far": [0.85, 38, 65], "range-mid": [0.85, 38, 65], "mist-far": [1, 65, 85],
  valley: [0.85, 38, 65], "mountain-back": [0.9, 40, 70], mountain: [1, 42, 75], "window-glow": [1, 50, 70], "forest-mid": [0.85, 38, 65],
  "near-hill": [0.85, 38, 65], "gate-l": [0.85, 40, 70], "gate-r": [0.85, 40, 70],
};
await squeeze(SLUG, baked, SQ);
const dIds = ["sky", "moon", "clouds-far", "range-far", "range-mid", "mist-far", "valley", "mountain-back", "mountain", "window-glow", "forest-mid", "near-hill", "gate-l", "gate-r"];
const pIds = ["sky-p", "moon", "clouds-far-p", "range-far-p", "range-mid-p", "mist-far", "valley-p", "mountain-back", "mountain", "window-glow", "forest-mid-p", "near-hill-p", "gate-l-p", "gate-r-p"];
const r1 = (n: number) => Math.round(n * 10) / 10;
const MP = { s: 0.9, x: 540 - 1240 * 0.9, y: 640 - 340 * 0.9 };
const place: Record<string, { x?: number; y?: number; s?: number }> = {
  moon: { s: 0.87, x: 760 - 1520 * 0.87, y: 300 - 220 * 0.87 },
  "mist-far": { s: 0.7, x: -440, y: 180 },
  mountain: MP, "mountain-back": MP, "window-glow": MP,
};
const comp = (ids: string[], W: number, H: number, pl: typeof place) => ({
  width: W, height: H,
  layers: ids.map((id) => baked.get(id)!).sort((a, b) => a.depth - b.depth).map((b) => {
    const q = pl[b.id] ?? {}, s = q.s ?? 1;
    return { id: b.id, src: `/art/${SLUG}/${b.id}.webp`, x: r1(b.x * s + (q.x ?? 0)), y: r1(b.y * s + (q.y ?? 0)), w: r1(b.w * s), h: r1(b.h * s), depth: b.depth };
  }),
});
const bytes = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: comp(dIds, 1920, 1080, {}), portrait: comp(pIds, 1080, 1920, place) }, bytes };
writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop");
await composite(SLUG, "portrait");

/* ---------- report ---------- */
console.log("total bytes", bytes, `(${(bytes / 1024).toFixed(1)} KB)`);
for (const l of layers) console.log(` ${l.id.padEnd(16)} d${String(l.depth).padStart(2)} ${String(baked.get(l.id)!.bytes).padStart(7)} B  rect ${[baked.get(l.id)!.x, baked.get(l.id)!.y, baked.get(l.id)!.w, baked.get(l.id)!.h].map(r1).join(",")}`);
for (const [k, W, H] of [["desktop", 1920, 1080], ["portrait", 1080, 1920]] as const) {
  const { data, info } = await sharp(join(ROOT, "art", SLUG, `preview-${k}.png`)).resize(W / 4, H / 4).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height, win = k === "desktop" ? [216, 120] : [120, 216];
  let worst = 99, fails = 0;
  for (let y0 = 0; y0 + win[1]! <= h; y0 += 24) for (let x0 = 0; x0 + win[0]! <= w; x0 += 24) {
    const cnt = new Map<number, number>();
    for (let y = y0; y < y0 + win[1]!; y++) for (let x = x0; x < x0 + win[0]!; x++) { const i = (y * w + x) * 3, key = (data[i]! >> 3) << 10 | (data[i + 1]! >> 3) << 5 | (data[i + 2]! >> 3); cnt.set(key, (cnt.get(key) ?? 0) + 1); }
    const n = [...cnt.values()].filter((v) => v > win[0]! * win[1]! * 0.012).length;
    worst = Math.min(worst, n); if (n < 3) fails++;
  }
  let bright = 0, tot = 0;
  const lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((k === "desktop" ? D : PT).calm(x * 4, y * 4)) { tot++; const i = (y * w + x) * 3; if (0.2126 * lin(data[i]!) + 0.7152 * lin(data[i + 1]!) + 0.0722 * lin(data[i + 2]!) > 0.11) bright++; }
  console.log(`${k}: D3 windows min distinct fills ${worst}, failing ${fails}; calm-zone px brighter than 0.11 lum: ${(100 * bright / tot).toFixed(2)}%`);
}
console.log("gate rest inner-edge x range (design px): gate-l", vd.restL.map(r1), "gate-r", vd.restR.map(r1), "| portrait l", vp.restL.map(r1), "r", vp.restR.map(r1));
