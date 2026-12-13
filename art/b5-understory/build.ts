// b5-understory, Direction C "Section A-A": ember forest of warm paper, stone arch with tree through it, fork door.
// Run: npx tsx art/b5-understory/build.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { squeeze } from "../ambient/squeeze.ts";
import {
  ROOT, arch, bakeLayer, bounds, clipAll, column, composite, cut, difference, ellipse, fern, glow, harmonic,
  intersect, layer, mist, mix, offset, pine, rect, ridgeH, rng, roots, ruinWall, scatter, shaft, sheet, stairs,
  strata, structure, structures, topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "b5-understory";

/* ---------- Direction C ember palette (art bible v3 + b5-understory mapping) ---------- */
const E = {
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318",
  "em-500": "#b0461f", "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "sh-em": "#0d0402",
} as const;
const em = (a: keyof typeof E, b: keyof typeof E, t: number) => mix(E[a], E[b], t);
const P: Palette = {
  "canopy-light": E["em-200"],
  "leaf-far": E["em-300"],
  "leaf-far-2": em("em-300", "em-400", 0.5),
  "leaf-mid": E["em-400"],
  "leaf-mid-2": em("em-400", "em-500", 0.5),
  moss: E["em-500"],
  "leaf-near": E["em-600"], // inside calm zone use E["em-700"]
  trunk: E["em-700"],
  "trunk-dark": E["em-800"],
  "stone-lit": E["em-400"],
  stone: em("em-500", "em-600", 0.5),
  "stone-dark": em("em-800", "em-700", 0.5),
  gate: E["em-950"],
  dapple: E["em-100"],
  "rim-green": E["em-200"], // canopy rim
  firefly: E["em-200"],
  "door-light": E["em-200"],
  lamp: E["em-400"],
  "void-hint": E["em-950"],
  "lantern-hint": E["em-300"],
  shadow: E["sh-em"],
};
const W = 1920, H = 1080, PW = 1080, PH = 1920;
const SRC: Pt = [700, 0], PSRC: Pt = [540, 0];
const R = (n: number) => rng(55000 + n);

/* ---------- band recipes (bible s3.2) ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;

/* ---------- geometry helpers ---------- */
const BIG = rect(-5000, -5000, 12000, 12000);
const rotRect = (cx: number, cy: number, w: number, h: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
};
const quad = (a: Pt, b: Pt, th: number): Poly => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * th / 2, ny = (dx / l) * th / 2;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
};
const rotS = (s: Shape, c: Pt, a: number): Shape => {
  const co = Math.cos(a), si = Math.sin(a);
  return s.map((ring) => ring.map(([x, y]) => [c[0] + (x - c[0]) * co - (y - c[1]) * si, c[1] + (x - c[0]) * si + (y - c[1]) * co] as Pt));
};
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Pointed leaf centred (cx, cy), length l, width w, rotated a. */
const leaf = (cx: number, cy: number, l: number, w: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-l / 2, 0], [-l * 0.25, -w / 2], [l * 0.15, -w * 0.45], [l / 2, 0], [l * 0.15, w * 0.45], [-l * 0.25, w / 2]] as Pt[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
};
type Box = { x0: number; y0: number; x1: number; y1: number };
const leaves = (r: Rng, box: Box, n: number, l0: number, l1: number, minD = 0): Shape =>
  scatter(r, box, n, (x, y) => { const l = r.range(l0, l1); return leaf(x, y, l, Math.max(3.5, l * 0.42), r.range(0, Math.PI)); }, minD);
const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

/* ---------- paper recipe (radial light from `src`) ---------- */
type PaperOpts = {
  holes?: (Poly | Shape)[]; rm?: number; rim?: string; light?: Pt; opacity?: number;
  noRim?: boolean; shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number }; noInner?: boolean;
};
function paper(shape: Poly | Shape, fill: string, b: Band, src: Pt, o: PaperOpts = {}): Frag {
  const bb = bounds(shape);
  let lx = o.light ? o.light[0] : src[0] - (bb.x0 + bb.x1) / 2, ly = o.light ? o.light[1] : src[1] - (bb.y0 + bb.y1) / 2;
  const d = Math.hypot(lx, ly) || 1; lx /= d; ly /= d;
  const rimCol = o.rim ?? P["rim-green"]!;
  return sheet(shape, fill, {
    holes: o.holes, opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, rimCol, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow } : undefined,
  });
}
/** Stacked sheets, clipped to `clip` (so cut boundaries stay clean), fills[0] outermost. */
function tiers(outline: Poly | Shape, clip: Poly | Shape, fills: string[], inset: number, b: Band, src: Pt, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  fills.forEach((f, i) => {
    const s = intersect(i ? offset(outline, -inset * i) : union(outline), clip);
    if (!s.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(s, f, bb, src, o));
  });
  return out;
}
/** Stacked sheets without extra clipping. */
function pile(shape: Poly | Shape, fills: string[], inset: number, b: Band, src: Pt, o: PaperOpts = {}): Frag[] {
  return tiers(shape, BIG, fills, inset, b, src, o);
}
/** Stepped ring: outer shrinks and opening grows per tier, clipped to `clip`. */
function ringPile(outer: Poly | Shape, open: Poly | Shape, fills: string[], inset: number, b: Band, src: Pt, o: PaperOpts = {}, clip: Poly | Shape = BIG): Frag[] {
  const out: Frag[] = [];
  fills.forEach((f, i) => {
    const sh = intersect(i ? offset(outer, -inset * i) : union(outer), clip);
    if (!sh.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(sh, f, bb, src, { ...o, holes: [i ? offset(open, inset * i) : open, ...(o.holes ?? [])] }));
  });
  return out;
}
/** Pile lit above `splitY`, calm C2 below `splitY` with a natural harmonic canopy-shadow line. */
function splitPile(r: Rng, shape: Poly | Shape, lit: string[], calm: string[], splitY: number | null, inset: number, b: Band, src: Pt, o: PaperOpts = {}): Frag[] {
  if (splitY === null) return pile(shape, lit, inset, b, src, o);
  // Harmonic shadow boundary dipping slightly on the outer sides, staying <= splitY inside the door-line bed
  const edge = harmonic([[-600, splitY - 6], [120, splitY - 12], [540, splitY - 4], [960, splitY - 12], [1700, splitY - 6]], r.int(100, 9999), 16, 220, 0, 16);
  const topClip: Poly = [[-600, -3000], [1700, -3000], ...edge.reverse()];
  return [
    ...pile(shape, calm, inset, b, src, { ...o, rm: 0.25, rim: E["em-600"] }),
    ...tiers(shape, topClip, lit, inset, b, src, o),
  ];
}

/* ---------- forms ---------- */
type FlareCfg = { flL: number; flR: number; start: number; crown?: number; sway?: number; seed?: number };
/** Colossal trunk column with harmonic edges and per-trunk varied root flare. */
function trunkPoly(r: Rng, cx: number, y0: number, y1: number, w: number, f: FlareCfg): Poly {
  const n = Math.max(10, Math.round((y1 - y0) / 50)), L: Pt[] = [], Rr: Pt[] = [];
  const sw = f.sway ?? r.range(-0.028, 0.028);
  for (let i = 0; i <= n; i++) {
    const t = i / n, y = y0 + (y1 - y0) * t, half = (w / 2) * (0.86 + 0.14 * t);
    const ft = Math.max(0, (t - f.start) / (1 - f.start)) ** 2;
    const ct = f.crown ? Math.max(0, (0.14 - t) / 0.14) ** 2 * w * f.crown : 0;
    const c = cx + sw * (y - y1);
    L.push([c - half - w * 0.75 * f.flL * ft - ct, y]);
    Rr.push([c + half + w * 0.75 * f.flR * ft + ct, y]);
  }
  const sd = f.seed ?? r.int(1, 9999);
  const amp = w > 60 ? 3.8 : 1.5, wl = w > 60 ? 180 : 120;
  return [...harmonic(L, sd, amp, wl, 40, 12), ...harmonic(Rr.reverse(), sd + 53, amp, wl, 40, 12)];
}
/** Thick tapering root arm from (x, y) heading angle a. */
function thickRoot(r: Rng, x: number, y: number, a: number, len: number, w: number): Poly {
  const n = 8, L: Pt[] = [], Rr: Pt[] = [];
  let px = x, py = y, ang = a;
  for (let i = 0; i <= n; i++) {
    const hw = (w * (1 - i / n) + 3) / 2, nx = -Math.sin(ang), ny = Math.cos(ang);
    L.push([px + nx * hw, py + ny * hw]); Rr.push([px - nx * hw, py - ny * hw]);
    px += (Math.cos(ang) * len) / n; py += (Math.sin(ang) * len) / n; ang += r.range(-0.25, 0.25) + 0.07;
  }
  return [...L, ...Rr.reverse()];
}
/** Bark slits in 3 distinct length classes (short, medium, long), varied widths & gaps. */
function barkSlits(r: Rng, cx: number, y0: number, y1: number, w: number, n: number): Poly[] {
  const classes: [number, number][] = [[22, 38], [62, 92], [126, 170]];
  const out: Poly[] = [];
  for (let i = 0; i < n; i++) {
    const [lo, hi] = classes[i % 3]!;
    const l = r.range(lo, hi);
    const y = r.range(y0, Math.max(y0 + 10, y1 - l));
    out.push(rect(cx + r.range(-w * 0.36, w * 0.36), y, r.range(3.2, 5.0), l));
  }
  return out;
}
/** Organic hanging foliage clusters along a polyline (angled leaf pairs, varied sizes & gaps, no sawtooth rows). */
function foliageEdge(r: Rng, pts: Pt[], side: 1 | -1, l0: number, l1: number, maxX?: { yMin: number; xCap: number }): Poly[] {
  const out: Poly[] = [];
  let prevL = 0;
  for (let i = 2; i < pts.length - 2; i += r.int(3, 7)) {
    const [x, y] = pts[i]!;
    const capped = maxX && y >= maxX.yMin;
    let l = r.range(l0, capped ? Math.min(l1, l0 * 1.25) : l1);
    for (let t = 0; t < 6 && prevL && Math.abs(l - prevL) / prevL < 0.18; t++) l = r.range(l0, l1);
    prevL = l;
    const count = r.int(2, 3);
    for (let k = 0; k < count; k++) {
      const lx = x + r.range(-10, 10), ly = y + (k - 1) * r.range(10, 22);
      const sl = l * r.range(0.7, 1.05), sw = Math.max(8, sl * r.range(0.46, 0.62));
      // Droop diagonally downward into the opening rather than poking horizontally like teeth
      const baseAng = side === 1 ? r.range(0.55, 1.25) : Math.PI - r.range(0.55, 1.25);
      const ox = capped ? Math.min(lx, maxX.xCap - sl * 0.45) : lx;
      out.push(leaf(ox, ly, sl, sw, baseAng));
    }
  }
  return out;
}

/* ---------- bg (clipped to canvas so full-canvas opaque, zero wasted raster) ---------- */
function bgLayer(id: string, w: number, h: number, gap: Pt, rad: number[], seed: number): Layer {
  const r = R(seed), fills = [P["leaf-far"]!, P["canopy-light"]!, P.dapple!];
  const frags: Frag[] = [
    plain(rect(0, 0, w, h), P["leaf-mid"]!),
    ...rad.map((rd, i) => plain(cut(ellipse(gap[0], gap[1], rd * 1.3, rd, 96), r, 3, 40), fills[i]!)),
  ];
  return layer(id, 0, clipAll(frags, [rect(0, 0, w, h)]));
}

/* ---------- far trunks, walkways, rope bridges, spiral stairs, calm backing wall ---------- */
const walkway = (r: Rng, xa: number, xb: number, y: number): Shape => {
  const gaps: Poly[] = [];
  for (let x = xa + 6; x < xb - 6; x += r.range(8, 12)) gaps.push(rect(x, y, 3, 6));
  const posts: Poly[] = [];
  for (let x = xa; x < xb - 3; x += r.range(22, 34)) posts.push(rect(x, y - 16, 3, 17));
  return union(
    difference(rect(xa, y, xb - xa, 6), ...gaps),
    ...posts,
    rect(xa, y - 16, xb - xa, 3),
    quad([xa + 12, y + 6], [xa + 36, y + 28], 3),
    quad([xb - 12, y + 6], [xb - 36, y + 28], 3),
  );
};
const rope = (xa: number, xb: number, y: number, sag: number): Shape => {
  const N = Math.max(12, Math.round((xb - xa) / 9)), p = (t: number): Pt => [xa + (xb - xa) * t, y + sag * 4 * t * (1 - t)], parts: Poly[] = [];
  for (let i = 0; i < N; i++) {
    const a = p(i / N), b = p((i + 1) / N);
    parts.push(quad(a, lerp(a, b, 0.72), 4), quad([a[0], a[1] - 18], [b[0], b[1] - 18], 3));
    if (i % 3 === 0) parts.push(rect(a[0] - 1.5, a[1] - 18, 3, 18));
  }
  return union(...parts);
};
const spiral = (cx: number, y0: number, y1: number, w: number): Shape =>
  union(...Array.from({ length: Math.floor((y1 - y0) / 6) }, (_, k) => rect(cx + Math.sin(k * 0.7) * w * 0.6 - 9, y0 + k * 6, 18, 3.2)));

/** Generate n far trunks with widths 14-30 and gaps 30-140, neighbours differing >=15% in width or >=10% in gap. */
function genFarTrunks(r: Rng, n: number, xStart: number, xEnd: number, topRange: [number, number]): { x: number; w: number; y0: number }[] {
  const ws: number[] = [], gs: number[] = [];
  for (let i = 0; i < n; i++) {
    let w = r.range(14, 30);
    if (i > 0) for (let t = 0; t < 10 && Math.abs(w - ws[i - 1]!) / ws[i - 1]! < 0.16; t++) w = r.range(14, 30);
    ws.push(w);
    if (i > 0) {
      let g = r.range(30, 140);
      if (i > 1) for (let t = 0; t < 10 && Math.abs(g - gs[i - 2]!) / gs[i - 2]! < 0.14; t++) g = r.range(30, 140);
      gs.push(g);
    }
  }
  // Scale gaps to fit [xStart, xEnd] while clamping inside [30, 140] and preserving >=15% width / >=10% gap diffs
  const sumW = ws.reduce((a, b) => a + b, 0), sumG = gs.reduce((a, b) => a + b, 0);
  const targetG = Math.max((n - 1) * 32, xEnd - xStart - sumW);
  const k = targetG / (sumG || 1);
  const out: { x: number; w: number; y0: number }[] = [];
  let x = xStart;
  for (let i = 0; i < n; i++) {
    const w = ws[i]!;
    out.push({ x: x + w / 2, w, y0: r.range(topRange[0], topRange[1]) });
    if (i < n - 1) x += w + Math.max(30, Math.min(140, gs[i]! * k));
  }
  return out;
}

type FarCfg = {
  seed: number; nLit: number; litSpan: [number, number]; topRange: [number, number];
  calm: number[]; y1: number; src: Pt; wallPts: Pt[]; wallTail: Pt[]; wallOut: number;
  heights: [number, number, number]; calmWalks: [number, number, number][];
  groundY: number; gd: number; groundX: [number, number]; calmLeafBox: Box;
};
function trunksFar(id: string, c: FarCfg): Layer {
  const r = R(c.seed), out: Frag[] = [];
  // Calm backing wall (C2 only: em-900, em-800, mix(em-800, em-700, 0.5))
  const wEdge = harmonic(c.wallPts, c.seed + 301, 20, 240, 0, 14);
  const wallPoly: Poly = [...wEdge, ...c.wallTail];
  const wallS = union(wallPoly, ...foliageEdge(r, wEdge, c.wallOut === Math.PI ? -1 : 1, 46, 88));
  out.push(...pile(wallS, [E["em-900"], E["em-800"], em("em-800", "em-700", 0.5)], 16, B.far, c.src, { rm: 0.25, rim: E["em-600"] }));
  // Calm-side tone-on-tone trunks (C2 em-700), walkways (em-800), foliage & receding undergrowth arches (em-900)
  let prevCW = 0;
  const calmT = c.calm.map((x, i) => {
    let w = r.range(20, 42);
    for (let t = 0; t < 8 && prevCW && Math.abs(w - prevCW) / prevCW < 0.16; t++) w = r.range(20, 42);
    prevCW = w;
    return trunkPoly(r, x, -80 + (i % 3) * 55, c.y1 + 60, w, { flL: r.range(0.3, 0.7), flR: r.range(0.3, 0.7), start: 0.88, seed: c.seed + 400 + i });
  });
  out.push(paper(union(...calmT), E["em-700"], B.far, c.src, { rm: 0.25, rim: E["em-600"] }));
  out.push(paper(union(...c.calmWalks.map(([a, b, y]) => walkway(r, a, b, y))), E["em-800"], B.far, c.src, { rm: 0.25, rim: E["em-600"] }));
  out.push(plain(leaves(r, c.calmLeafBox, 72, 34, 80, 36), E["em-900"]));
  // Extra tone-on-tone C2 undergrowth ferns/ruins in portrait lower calm band (y 1060..1320) so no flat strip appears
  if (c.wallOut < 0) {
    const uFerns: Shape[] = [];
    for (let x = 60; x < 1020; x += r.range(48, 110)) uFerns.push(fern(r, x, r.range(1150, 1340), r.range(52, 118), r.range(-0.6, 0.6)));
    out.push(plain(union(...uFerns), E["em-800"]));
    const uWall = ruinWall(r, 180, 1270, 220, 74);
    const uWall2 = ruinWall(r, 640, 1245, 240, 82);
    out.push(paper(union(uWall.body, uWall2.body), em("em-900", "em-800", 0.5), B.far, c.src, { holes: [...uWall.holes, ...uWall2.holes], rm: 0.2, rim: E["em-600"] }));
  }
  // Far harmonic ground
  const gPoly = ridgeH(c.groundX[0], c.groundX[1], c.groundY, c.y1 + c.gd, 20, 220, c.seed + 19, 8);
  const gr = topOf(gPoly);
  out.push(paper(gPoly, mix(P["leaf-far-2"]!, P["leaf-mid"]!, 0.55), B.far, c.src));
  // 18 lit trunks (varied widths 14-30, gaps 30-140, tops lost in canopy at different heights)
  const litSpec = genFarTrunks(r, c.nLit, c.litSpan[0], c.litSpan[1], c.topRange);
  const litA: Shape[] = [], litB: Shape[] = [];
  litSpec.forEach((t, i) => {
    const tp = trunkPoly(r, t.x, t.y0, c.y1 + 20, t.w, { flL: r.range(0.35, 0.75), flR: r.range(0.35, 0.75), start: 0.88, crown: 0.65, seed: c.seed + 100 + i });
    (i % 3 === 1 ? litB : litA).push([tp]);
  });
  out.push(paper(union(...litA), P["leaf-far-2"]!, B.far, c.src));
  out.push(paper(union(...litB), mix(P["leaf-far-2"]!, P["leaf-mid"]!, 0.45), B.far, c.src));
  // Walkways and rope bridges at 3 different heights, spanning actual generated trunks
  const [h0, h1, h2] = c.heights;
  const pickX = (idx: number) => litSpec[Math.min(litSpec.length - 1, Math.max(0, idx))]!.x;
  const walks: Shape[] = [
    walkway(r, pickX(1), pickX(3), h0),
    walkway(r, pickX(5), pickX(7), h1),
    walkway(r, pickX(Math.min(11, litSpec.length - 3)), pickX(Math.min(13, litSpec.length - 1)), h2),
  ];
  const ropes: Shape[] = [
    rope(pickX(3), pickX(6), h1 + 14, 22),
    rope(pickX(7), pickX(Math.min(11, litSpec.length - 2)), h2 - 12, 28),
    rope(pickX(Math.min(12, litSpec.length - 3)), pickX(litSpec.length - 1), h0 + 18, 20),
  ];
  out.push(paper(union(...walks, ...ropes), P["leaf-far"]!, B.far, c.src));
  // Spiral stairs around 2 trunks (scale cues)
  const spA = litSpec[Math.min(4, litSpec.length - 1)]!, spB = litSpec[Math.min(13, litSpec.length - 2)]!;
  out.push(paper(union(spiral(spA.x, h1 + 50, h2 + 230, spA.w + 8), spiral(spB.x, h1 + 80, h2 + 260, spB.w + 8)), P["leaf-far"]!, B.far, c.src, { rm: 0.2 }));
  // Far ground ferns & pines in varied clusters (D4 >= 25 far elements, D11 varied heights)
  const fl: Shape[] = [];
  let prevH = 0;
  for (let i = 0; i < 28; i++) {
    const x = r.range(c.groundX[0] + 20, c.groundX[1] - 20);
    let hh = i % 3 ? r.range(18, 44) : r.range(26, 58);
    for (let t = 0; t < 6 && prevH && Math.abs(hh - prevH) / prevH < 0.16; t++) hh = i % 3 ? r.range(18, 44) : r.range(26, 58);
    prevH = hh;
    fl.push(i % 3 ? fern(r, x, gr(x) + 6, hh, r.range(-0.55, 0.55)) : pine(r, x, gr(x) + 4, hh));
  }
  out.push(plain(union(...fl), P["leaf-far-2"]!));
  return layer(id, 1, ...out);
}

/* ---------- far canopy masses: ridgeH(A0 40, L0 180, step 8) underside + 40 leaf holes in 6-8 clusters ---------- */
function canopyRidge(x0: number, x1: number, depth: number, gapX: number, gapW: number, lift: number, seed: number): Poly {
  // Base harmonic underside from ridgeH(A0 40, L0 180, step 8), lifted smoothly into the canopy gap
  const poly = ridgeH(x0, x1, depth, -140, 40, 180, seed, 8);
  const edge = poly.slice(0, -2).map(([x, y]): Pt => {
    const g = gapW > 0 ? Math.exp(-(((x - gapX) / gapW) ** 2)) : 0;
    return [x, y - lift * g];
  });
  return [...edge, [x1, -140], [x0, -140]];
}
function clusteredLeafHoles(r: Rng, clusters: [number, number, number][], total: number): Shape {
  const parts: Poly[] = [];
  let prevL = 0;
  for (let i = 0; i < total; i++) {
    const [cx, cy, rad] = clusters[i % clusters.length]!;
    const a = r.range(0, Math.PI * 2), d = Math.sqrt(r()) * rad;
    let l = r.range(8, 30);
    for (let t = 0; t < 6 && prevL && Math.abs(l - prevL) / prevL < 0.16; t++) l = r.range(8, 30);
    prevL = l;
    parts.push(leaf(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.72, l, Math.max(3.5, l * 0.45), r.range(0, Math.PI)));
  }
  return union(...parts);
}
function canopyFar(id: string, seed: number, litX: [number, number], depth: number, gapX: number, gapW: number, calmX: [number, number] | null, src: Pt): Layer {
  const r = R(seed), out: Frag[] = [];
  if (calmX) {
    const c1 = canopyRidge(calmX[0], calmX[1], depth * 0.95, 0, 0, 0, seed + 41);
    const c2 = canopyRidge(calmX[0] + 120, calmX[1], depth * 0.72, 0, 0, 0, seed + 42);
    out.push(...pile(union(c1, c2), [E["em-800"], E["em-700"]], 6, B.far, src, { rm: 0.25, rim: E["em-600"] }));
  }
  const back = canopyRidge(litX[0], litX[1], depth, gapX, gapW, depth * 0.74, seed + 11);
  const front = canopyRidge(litX[0], litX[1], depth * 0.78, gapX, gapW * 1.12, depth * 0.62, seed + 12);
  const body = union(back, front);
  // 7 clusters of 40 leaf holes (sizes 8-30 varied), positioned away from the open gap center
  const clusters: [number, number, number][] = [
    [litX[0] + 220, depth * 0.34, 72],
    [litX[0] + 390, depth * 0.42, 68],
    [gapX - gapW * 1.1, depth * 0.38, 60],
    [gapX - gapW * 0.65, depth * 0.18, 42],
    [gapX + gapW * 0.75, depth * 0.22, 46],
    [gapX + gapW * 1.15, depth * 0.42, 64],
    [litX[1] - 160, depth * 0.36, 70],
  ];
  const holes = intersect(clusteredLeafHoles(r, clusters, 40), offset(body, -16));
  out.push(...pile(body, [P["leaf-far-2"]!, P["leaf-far"]!], 6, B.far, src, { holes: [holes] }));
  // Hanging vines with irregular spacing and lengths (clear of the bright gap)
  const dang: Shape[] = [];
  let vx = litX[0] + 60, prevL = 0;
  while (vx < litX[1] - 40) {
    if (Math.abs(vx - gapX) > gapW * 0.68) {
      let len = r.range(48, 136);
      for (let t = 0; t < 6 && prevL && Math.abs(len - prevL) / prevL < 0.16; t++) len = r.range(48, 136);
      prevL = len;
      dang.push(vine(r, vx, depth * r.range(0.32, 0.72), len, 9));
    }
    vx += r.range(48, 118);
  }
  out.push(plain(union(...dang), P["leaf-far-2"]!));
  return layer(id, 2, ...out);
}

/* ---------- far ruins: structure(r,'tower',260,...,0.9) + aqueduct with 4 arch widths & 1 broken span ---------- */
function aqueduct(r: Rng, x0: number, y: number, base: number, bays: { w: number; broken?: boolean }[]): Shape {
  const parts: (Poly | Shape)[] = [];
  let x = x0;
  const pierW = 20, deckTh = 15;
  for (let i = 0; i < bays.length; i++) {
    const b = bays[i]!;
    // Left pier of bay
    parts.push(cut(rect(x, y, pierW, base - y + 6), r, 1.2, 34));
    const spanX = x + pierW, spanW = b.w;
    if (b.broken) {
      // Jagged snapped deck stubs from both piers, leaving a clear open break in the span
      const stubL = spanW * 0.28, stubR = spanW * 0.24;
      parts.push(
        cut([[spanX - 2, y], [spanX + stubL, y - 3], [spanX + stubL - 8, y + deckTh + 10], [spanX - 2, y + deckTh + 24]], r, 1.5, 16),
        cut([[spanX + spanW - stubR, y + 2], [spanX + spanW + 2, y], [spanX + spanW + 2, y + deckTh + 22], [spanX + spanW - stubR + 6, y + deckTh + 8]], r, 1.5, 16),
      );
    } else {
      const ah = Math.min(spanW * 0.72, 68), bodyH = deckTh + ah;
      const hole = arch(r, spanX + spanW / 2, y + bodyH + 2, spanW * 0.84, ah, 1);
      const bayWall = difference(cut(rect(spanX - 2, y, spanW + 4, bodyH), r, 0.9, 32), hole);
      const parapet = cut(rect(spanX - 2, y - 7, spanW + 4, 8), r, 0.7, 28);
      parts.push(bayWall, parapet);
    }
    x = spanX + spanW;
  }
  // End pier
  parts.push(cut(rect(x, y, pierW, base - y + 6), r, 1.2, 34));
  return union(...parts);
}
function ruinsFar(id: string, seed: number, tx: number, towerY: number, base: number, aqX: number, aqY: number, bays: { w: number; broken?: boolean }[], ruinRow: [number, number], src: Pt): Layer {
  const r = R(seed), out: Frag[] = [];
  // Aqueduct (4 different arch widths + 1 broken span)
  const aqShape = aqueduct(r, aqX, aqY, base, bays);
  // Ruined tower via structure(r, 'tower', tx, towerY, 0.9) on a stepped ruined bastion down to base
  const tw = structure(r, "tower", tx, towerY, 0.9);
  const bastion = cut(rect(tx - 6, towerY - 4, tw.w + 12, Math.max(20, base - towerY + 8)), r, 1.4, 34);
  const tBody = union(tw.body, bastion);
  out.push(...pile(union(aqShape, tBody), [P.stone!, P["stone-lit"]!], 4, B.far, src, { holes: tw.holes }));
  // Vines and foliage swallowing the tower and draping the broken aqueduct span
  const v: Shape[] = [];
  for (let i = 0; i < 9; i++) v.push(vine(r, tx + r.range(-12, tw.w + 12), towerY - tw.h + r.range(10, tw.h + 40), r.range(60, 190), 9));
  for (let i = 0; i < 6; i++) v.push([cut(ellipse(tx + tw.w / 2 + r.range(-24, 24), towerY - r.range(0, tw.h), r.range(14, 28), r.range(9, 18), 10), r, 1.2, 16)]);
  let bx = aqX;
  for (const b of bays) {
    if (b.broken) {
      v.push(vine(r, bx + 20 + b.w * 0.2, aqY + 12, r.range(60, 120), 8));
      v.push(vine(r, bx + 20 + b.w * 0.82, aqY + 10, r.range(50, 110), 8));
    }
    bx += 20 + b.w;
  }
  out.push(paper(union(...v), P["leaf-far-2"]!, B.far, src));
  // Far ruined structures along the far ground via structures() (D5 scale cues, D11 varied kinds/sizes/gaps)
  const sts = structures(r, { x0: ruinRow[0], x1: ruinRow[1], baseY: () => base + 4, k: 0.42, n: 5, minGap: 22, maxGap: 78 });
  if (sts.length) out.push(paper(union(...sts.map((s) => s.body)), P["stone-lit"]!, B.far, src, { holes: sts.flatMap((s) => s.holes) }));
  // Varied small shrubs/ferns
  const small: Shape[] = [];
  let prevH = 0;
  for (let i = 0; i < 14; i++) {
    const x = r.range(aqX + 20, ruinRow[1]);
    let hh = i % 2 ? r.range(24, 52) : r.range(18, 40);
    for (let t = 0; t < 6 && prevH && Math.abs(hh - prevH) / prevH < 0.16; t++) hh = i % 2 ? r.range(24, 52) : r.range(18, 40);
    prevH = hh;
    small.push(i % 2 ? pine(r, x, base + 4, hh) : fern(r, x, base + 4, hh, r.range(-0.5, 0.5)));
  }
  out.push(plain(union(...small), P["leaf-far-2"]!));
  return layer(id, 4, ...out);
}

/* ---------- mid trunks: bark slits in 3 lengths; per-trunk varied root flares ---------- */
type MT = { x: number; w: number; lit: boolean; flL: number; flR: number; fStart: number; nRoots: number };
function trunksMid(id: string, seed: number, list: MT[], y0: number, y1: number, src: Pt, splitY: number | null, vineMax: number): Layer {
  const r = R(seed), out: Frag[] = [];
  const litF = [mix(P["leaf-mid-2"]!, P.trunk!, 0.35), P["leaf-mid-2"]!, mix(P["leaf-mid-2"]!, P["leaf-mid"]!, 0.6)];
  const calmF = [E["em-900"], E["em-800"], E["em-700"]]; // all C2
  list.forEach((t, idx) => {
    const bs: Poly[] = [trunkPoly(r, t.x, y0, y1, t.w, { flL: t.flL, flR: t.flR, start: t.fStart, seed: seed * 10 + idx })];
    // Distinct asymmetric buttress fins per trunk
    bs.push(cut([[t.x - t.w * 0.28, y1 - t.w * (1.0 + t.flL * 0.5)], [t.x - t.w * (0.65 + t.flL * 0.3), y1 - t.w * 0.28], [t.x - t.w * (1.1 + t.flL * 0.45), y1 + 10], [t.x - t.w * 0.15, y1 + 10]], r, 2, 30));
    bs.push(cut([[t.x + t.w * 0.28, y1 - t.w * (1.0 + t.flR * 0.5)], [t.x + t.w * (0.65 + t.flR * 0.3), y1 - t.w * 0.28], [t.x + t.w * (1.1 + t.flR * 0.45), y1 + 10], [t.x + t.w * 0.15, y1 + 10]], r, 2, 30));
    for (let k = 0; k < t.nRoots; k++) {
      const s = k % 2 ? 1 : -1;
      const reach = t.w * r.range(0.95, 1.85) * (s < 0 ? t.flL : t.flR);
      bs.push(thickRoot(r, t.x + s * t.w * r.range(0.28, 0.68), y1 - r.range(10, 26), (s === 1 ? 0.16 : Math.PI - 0.16) + r.range(-0.18, 0.22) * s, reach, r.range(20, 36)));
    }
    const shape = union(...bs);
    out.push(...splitPile(r, shape, t.lit ? litF : calmF, calmF, t.lit ? splitY : null, 10, B.mid, src, { rm: t.lit ? undefined : 0.25, rim: t.lit ? P["rim-green"] : E["em-600"] }));
    // Bark slits in 3 lengths
    out.push(plain(union(...barkSlits(r, t.x, y0 + 110, y1 - 70, t.w, 15)), t.lit ? E["em-800"] : E["em-950"]));
    // Hanging vines (varied lengths) and dark base ferns (C2 em-700 so door-line bed & calm zone stay C2)
    const vs: Shape[] = [], fs: Shape[] = [];
    for (let k = 0; k < 6; k++) {
      const vx = t.x + r.range(-t.w * 0.55, t.w * 0.55), vy = r.range(110, vineMax - 120);
      vs.push(vine(r, vx, vy, Math.min(r.range(90, 250), vineMax - vy), 12));
    }
    let prevFH = 0;
    for (let k = 0; k < 7; k++) {
      let fh = r.range(38, 92);
      for (let q = 0; q < 6 && prevFH && Math.abs(fh - prevFH) / prevFH < 0.18; q++) fh = r.range(38, 92);
      prevFH = fh;
      fs.push(fern(r, t.x + r.range(-t.w * 1.0, t.w * 1.0), y1 + r.range(2, 12), fh, r.range(-0.6, 0.6)));
    }
    out.push(paper(union(...vs), t.lit ? P["leaf-mid"]! : E["em-700"], B.far, src, { rm: t.lit ? 0.35 : 0.25, rim: t.lit ? P["rim-green"] : E["em-600"] }));
    out.push(paper(union(...fs), E["em-700"], B.mid, src, { rm: 0.25, rim: E["em-600"] }));
  });
  return layer(id, 5, ...out);
}

/* ---------- stone arch, wing wall, door niche, plinth (door-line bed C2), tree, stag replacement ---------- */
type FernCluster = { cx: number; baseY: number; hRange: [number, number]; n: number };
type ArchCfg = {
  cx: number; base: number; ow: number; oh: number; op: Pt; opW: number; opH: number; src: Pt;
  wingX: [number, number]; wingTop: number; niche: [number, number, number, number];
  stairs: [number, number, number, number, number]; plat: [number, number, number, number]; tree: [number, number, number];
  bedY: number; seed: number; hintBox: Box;
  stump: { cx: number; baseY: number; w: number; h: number };
  fernClusters: FernCluster[];
};
function stoneArch(id: string, c: ArchCfg): Layer {
  const r = R(c.seed), out: Frag[] = [];
  const outer = arch(r, c.cx, c.base, c.ow, c.oh, 2);
  const opening = arch(r, c.op[0], c.op[1] + c.opH / 2, c.opW, c.opH, 1.2);

  // 1. Opening interior: void-hint (em-950) + 5 lantern-hint (em-300) dots, sizes 3-7 px and gaps varied
  out.push(plain(offset(opening, 8), P["void-hint"]!));
  const hb = c.hintBox;
  const dotSpecs: [number, number, number][] = [
    [0.52, 0.16, 1.8], // 3.6 px
    [0.26, 0.42, 3.2], // 6.4 px
    [0.74, 0.56, 2.2], // 4.4 px
    [0.40, 0.78, 3.0], // 6.0 px
    [0.64, 0.28, 1.6], // 3.2 px
  ];
  const dots = dotSpecs.map(([u, v, rad]) => ellipse(hb.x0 + (hb.x1 - hb.x0) * u, hb.y0 + (hb.y1 - hb.y0) * v, rad, rad, 10));
  out.push(plain(union(...dots), P["lantern-hint"]!));

  // 2. Door niche backing
  const [ncx, nby, nw, nh] = c.niche;
  const niche = arch(r, ncx, nby, nw, nh, 0.8);
  out.push(plain(offset(niche, 4), P["stone-dark"]!));

  // 3. Platform slab & stairs (C2 dark stone — supports the Door-line bed & forest floor)
  const [px0, py0, px1, py1] = c.plat;
  out.push(...pile(cut(rect(px0, py0, px1 - px0, py1 - py0), r, 2, 34), [E["em-800"], P["stone-dark"]!], 8, B.mid, c.src, { rm: 0.25, rim: E["em-600"] }));
  const [sx, sy, sw, sh, sn] = c.stairs;
  out.push(...pile(stairs(sx, sy, sw, sh, sn, 1), [E["em-800"], P["stone-dark"]!], 3, B.mid, c.src, { rm: 0.25, rim: E["em-600"] }));

  // 4. Wing wall & arch frame: lit stone above `bedY`, shadowed C2 plinth course below `bedY` (Door-line bed L <= 0.10!)
  const wl = c.wingX[0], wr = c.wingX[1], wt = c.wingTop, wb = c.base;
  const wing = cut([[wl, wb], [wl, wt + 70], [wl + 26, wt + 52], [wl + 50, wt + 14], [wl + 86, wt + 8], [wl + 122, wt - 8], [wl + 170, wt + 4], [wl + 204, wt - 6], [wr, wt + 30], [wr, wb]], r, 1.8, 30);
  const aboveBed = rect(-1000, -1000, 4000, 1000 + c.bedY);
  const belowBed = rect(-1000, c.bedY - 2, 4000, 1500);
  // Dark shadowed plinth base (C2: em-800, stone-dark, em-700)
  out.push(...ringPile(wing, niche, [E["em-800"], P["stone-dark"]!, E["em-700"]], 10, B.hero, c.src, { rm: 0.22, rim: E["em-600"] }, belowBed));
  out.push(...ringPile(outer, opening, [E["em-800"], P["stone-dark"]!, E["em-700"]], 11, B.hero, c.src, { rm: 0.22, rim: E["em-600"] }, belowBed));
  // Warm lit upper stone above the plinth line
  out.push(...ringPile(wing, niche, [P["stone-dark"]!, P.stone!, P["stone-lit"]!], 10, B.hero, c.src, { rm: 0.5, rim: E["em-200"] }, aboveBed));
  out.push(...ringPile(outer, opening, [P["stone-dark"]!, P.stone!, P["stone-lit"]!], 11, B.hero, c.src, { rm: 0.5, rim: E["em-200"] }, aboveBed));
  // Crisp plinth ledge molding right at `bedY` (broken by arch opening)
  const ledge = difference(intersect(cut(rect(wl - 4, c.bedY - 5, c.cx + c.ow / 2 - wl + 8, 12), r, 0.8, 28), union(wing, outer)), opening);
  if (ledge.length) out.push(paper(ledge, P["stone-dark"]!, B.mid, c.src, { rm: 0.25, rim: E["em-600"], noInner: true }));

  // 5. Masonry coursing & varied voussoir slits
  const outerRy = Math.min(c.oh, (c.ow / 2) * 1.2);
  const arcCy = c.base - (c.oh - outerRy);
  const openRy = Math.min(c.opH, (c.opW / 2) * 1.2);
  const ocy = c.op[1] + c.opH / 2 - (c.opH - openRy);
  const crs: Poly[] = [], vou: Poly[] = [];
  for (let i = 0; i < 64; i++) {
    const side = i % 2 ? 1 : -1;
    const x = c.cx + side * r.range(c.opW / 2 + 14, c.ow / 2 - 12);
    const y = r.range(arcCy + 10, c.base - 12);
    const l = r.range(12, 42);
    crs.push(rect(x - l / 2, y, l, 3));
  }
  for (let k = 0; k < 16; k++) {
    const t = Math.PI + ((k + r.range(0.25, 0.75)) / 16) * Math.PI;
    const rr = (c.opW / 2 + c.ow / 2) / 2;
    vou.push(rotRect(c.cx + Math.cos(t) * rr, ocy + Math.sin(t) * (openRy + 42) * 0.95, r.range(3.2, 4.6), r.range(14, 22), t + Math.PI / 2));
  }
  out.push(plain(intersect(difference(union(...crs, ...vou), opening), offset(outer, -12)), E["em-800"]));
  const wc: Poly[] = [];
  for (let i = 0; i < 34; i++) {
    const l = r.range(14, 46);
    wc.push(rect(r.range(wl + 14, wr - l - 6), r.range(wt + 55, wb - 12), l, 3));
  }
  out.push(plain(intersect(difference(union(...wc), niche), offset(wing, -12)), E["em-800"]));

  // 6. Moss along TRUE outer arch top and wing top ledges (never inside opening or below bedY)
  const moss: Poly[] = [];
  for (let i = 0; i < 12; i++) {
    const t = Math.PI + r.range(0.18, Math.PI - 0.18);
    const mx = c.cx + Math.cos(t) * (c.ow / 2 - 6);
    const my = arcCy + Math.sin(t) * (outerRy - 5);
    moss.push(cut(ellipse(mx, my, r.range(12, 28), r.range(5, 9), 10), r, 1, 14));
  }
  for (let i = 0; i < 7; i++) moss.push(cut(ellipse(r.range(wl + 18, wr - 18), wt + r.range(6, 42), r.range(12, 26), r.range(4, 8), 10), r, 1, 14));
  const cleanMoss = difference(union(...moss), offset(opening, 8), offset(niche, 6));
  if (cleanMoss.length) out.push(plain(cleanMoss, P.moss!));

  // 7. Tree growing through the top of the arch
  const [tbx, tby, tt] = c.tree, tw = 46;
  const tr = trunkPoly(r, tbx, tt, tby + 12, tw, { flL: 0.35, flR: 0.25, start: 0.85, seed: c.seed + 71 });
  const br: Poly[] = [], tips: Pt[] = [[tbx, tt]];
  [[-1, 0.32], [1, 0.48], [-1, 0.68], [1, 0.82]].forEach(([s, u]) => {
    const y = tt + (tby - tt) * u!, tip: Pt = [tbx + s! * r.range(85, 165), y - r.range(55, 110)];
    br.push(quad([tbx, y], tip, r.range(9, 15)));
    tips.push(tip);
  });
  out.push(...pile(union(tr, ...br), [E["em-800"], E["em-700"], em("em-700", "em-600", 0.5)], 6, B.mid, c.src, { rm: 0.35, rim: E["em-400"] }));
  const cl: Poly[] = [];
  for (const [x, y] of tips) for (let k = 0; k < 6; k++) cl.push(cut(ellipse(x + r.range(-62, 62), y + r.range(-42, 32), r.range(34, 72), r.range(22, 44), 14), r, 2, 24));
  out.push(...pile(union(...cl), [P["leaf-mid-2"]!, P["leaf-mid"]!], 8, B.mid, c.src, { holes: [leaves(r, { x0: tbx - 210, y0: tt - 85, x1: tbx + 210, y1: tt + 75 }, 20, 14, 34, 24)] }));

  // 8. Roots draping arch face and wrapping stairs (C2 trunk em-700)
  const rts: Shape[] = [roots(r, tbx, tby + 6, 170, 220, 9, 1), roots(r, sx + sw * 0.5, sy + 20, sw * 0.9, sh * 1.1, 7, 1)];
  const arms: Poly[] = [
    thickRoot(r, tbx - 30, tby + 6, 1.9, 185, 22),
    thickRoot(r, tbx + 30, tby + 6, 1.2, 185, 22),
    thickRoot(r, sx + sw * 0.7, sy - 8, 2.0, sh + 26, 20),
    thickRoot(r, sx + sw * 0.3, sy + 12, 1.0, sh, 18),
  ];
  out.push(paper(union(...rts, ...arms), P.trunk!, B.mid, c.src, { rm: 0.25, rim: E["em-500"] }));

  // 9. Stag replacement: broken column stump (em-700/em-800 tiers, em-500 rim toward gap) + 3 fern clusters of different heights
  const st = c.stump;
  const stumpShape = column(r, st.cx, st.baseY, st.w, st.h / 0.72, true);
  out.push(...pile(stumpShape, [E["em-800"], E["em-700"]], 6, B.mid, c.src, { rm: 0.65, rim: E["em-500"] }));
  // Subtle classical fluting slits on the stump
  const flutes: Poly[] = [-0.26, -0.08, 0.1, 0.26].map((f) => rect(st.cx + st.w * f - 1.5, st.baseY - st.h * 0.78, 3, st.h * 0.62));
  out.push(plain(intersect(union(...flutes), offset(stumpShape, -6)), E["em-900"]));
  // 3 fern clusters across the stag space, distinct heights, C2 em-700 so door-line bed & calm edge stay C2
  const stagFerns: Shape[] = [];
  for (const clu of c.fernClusters) {
    for (let i = 0; i < clu.n; i++) {
      const fx = clu.cx + (i - (clu.n - 1) / 2) * r.range(12, 22) + r.range(-6, 6);
      const fh = r.range(clu.hRange[0], clu.hRange[1]);
      const lean = ((i - (clu.n - 1) / 2) / Math.max(1, clu.n)) * 0.8 + r.range(-0.25, 0.25);
      stagFerns.push(fern(r, fx, clu.baseY + r.range(-4, 6), fh, lean));
    }
  }
  out.push(paper(union(...stagFerns), E["em-700"], B.mid, c.src, { rm: 0.25, rim: E["em-500"] }));

  // Base ferns along platform left side (C2 em-700)
  const fr: Shape[] = [];
  let prevBF = 0;
  for (let i = 0; i < 8; i++) {
    let fh = r.range(26, 62);
    for (let q = 0; q < 6 && prevBF && Math.abs(fh - prevBF) / prevBF < 0.18; q++) fh = r.range(26, 62);
    prevBF = fh;
    fr.push(fern(r, r.range(sx, c.cx - 40), py0 + 6, fh, r.range(-0.6, 0.6)));
  }
  out.push(plain(union(...fr), E["em-700"]));
  return layer(id, 6, ...out);
}

/* ---------- fork door + glow (bible s11: rects unchanged) ---------- */
function forkDoor(): Layer {
  const r = R(70), cx = 494, by = 750, w = 96, h = 160, x0 = cx - w / 2, fw = w * 0.5;
  const op = arch(r, cx, by, w, h, 0.6);
  const shear = (p: Poly): Poly => p.map(([x, y]) => [x, by - (by - y) * (1 - 0.13 * ((x - x0) / fw))] as Pt);
  const flap = shear(arch(r, x0 + fw / 2, by, fw, h * 0.98, 0.5));
  const rev = shear(arch(r, x0 + fw + 4, by - 2, 9, h * 0.9, 0.3));
  // Bright em-100 core strip along the open seam of the em-200 opening
  const coreStrip = intersect(offset(op, -6), rect(x0 + fw + 5, by - h, 18, h));
  return layer("fork-door", 7,
    plain(op, E["em-200"]),
    plain(coreStrip, E["em-100"]),
    paper(rev, E["em-700"], B.mid, SRC, { noInner: true, rim: E["em-300"], rm: 0.4 }),
    paper(flap, E["em-600"], B.mid, SRC, { rm: 0.5, rim: E["em-300"] }));
}
const forkGlow = () => layer("fork-glow", 8, glow(494, 670, 150, E["em-400"], { opacity: 0.5, core: E["em-200"] }));

/* ---------- curtains (hero: part to reveal arch & door) ---------- */
type CurCfg = {
  seed: number; id: string; side: 1 | -1; edgeX: number; amp: number; xb: number; y0: number; y1: number;
  nHoles: number; lobe: [number, number]; nVines: number; lit: string[]; calm: string[]; splitY: number | null;
  hole: Box; hl: [number, number]; rm?: number; rim?: string; src: Pt; over: [string, string, string];
  maxX?: { yMin: number; xCap: number };
};
function curtain(c: CurCfg): Layer {
  const r = R(c.seed);
  const basePts: Pt[] = [[c.edgeX, c.y0], [c.edgeX, (c.y0 + c.y1) / 2], [c.edgeX, c.y1]];
  const rawEdge = harmonic(basePts, c.seed + 91, c.amp, 240, 0, 14);
  const edge = c.maxX ? rawEdge.map(([x, y]): Pt => [y >= c.maxX!.yMin ? Math.min(x, c.maxX!.xCap - 14) : x, y]) : rawEdge;
  const lb = foliageEdge(r, edge, c.side, c.lobe[0], c.lobe[1], c.maxX);
  const vs: Shape[] = [];
  for (let i = 0; i < c.nVines; i++) {
    const pt = edge[r.int(3, edge.length - 12)]!;
    vs.push(vine(r, pt[0] - c.side * 4, pt[1], r.range(95, 240), 10));
  }
  const shape = union([[c.xb, c.y0], ...edge, [c.xb, c.y1]], ...lb, ...vs);
  const holes = leaves(r, c.hole, c.nHoles, c.hl[0], c.hl[1], 56);
  const frags = splitPile(r, shape, c.lit, c.calm, c.splitY, 14, B.hero, c.src, { holes: [holes], rm: c.rm, rim: c.rim });
  // Tone-on-tone interior leaf detail so large curtain masses never read flat (D3)
  const bb = bounds(shape);
  const inner0 = difference(offset(shape, -28), holes);
  const inner = c.splitY === null ? inner0 : intersect(inner0, rect(-3000, -3000, 8000, 3000 + c.splitY - 24));
  const box = { x0: Math.max(bb.x0, -200), y0: c.y0, x1: Math.min(bb.x1, 2100), y1: c.y1 };
  const n = Math.round(((box.x1 - box.x0) * (box.y1 - box.y0)) / 9500);
  frags.push(plain(intersect(leaves(r, box, n, 46, 118, 36), inner), c.over[0]));
  frags.push(plain(intersect(leaves(r, box, Math.round(n * 0.7), 22, 62, 24), inner), c.over[1]));
  const vein: Poly[] = [];
  for (let i = 0; i < Math.round(n * 0.9); i++) vein.push(rotRect(r.range(box.x0, box.x1), r.range(box.y0, box.y1), 3.5, r.range(28, 86), r.range(0.9, 2.2)));
  frags.push(plain(intersect(union(...vein), inner), c.over[2], 0.8));
  if (c.splitY !== null) {
    const lowClip = intersect(inner0, rect(-3000, c.splitY + 24, 8000, 3000));
    const lowBox = { ...box, y0: c.splitY, y1: c.y1 };
    frags.push(plain(intersect(leaves(r, lowBox, 44, 46, 108, 34), lowClip), E["em-800"]));
    frags.push(plain(intersect(leaves(r, lowBox, 32, 24, 58, 22), lowClip), E["em-950"]));
  }
  return layer(c.id, 9, ...frags);
}

/* ---------- atmosphere: mist-far (static), shafts (static), fireflies (AMB 1: at the door) ---------- */
const mistFar = () => layer("mist-far", 3,
  // Opacity <= 0.2, <= 0.08 within 100 px of x 1100; clear of calm zone (x >= 1100) and door-line bed (y >= 760)
  mist(280, 625, 580, 105, E["em-200"], 0.17),
  mist(640, 645, 560, 110, E["em-200"], 0.18),
  mist(490, 585, 480, 86, E["em-200"], 0.14),
  mist(920, 640, 290, 80, E["em-200"], 0.07),
);
const shafts = (id: string, src: Pt, specs: [number, number, number][]) =>
  layer(id, 11, ...specs.map(([ang, len, op], i) => shaft(src[0] + (i - (specs.length - 1) / 2) * 20, src[1] + 16, 24, 122, len, ang, E["em-200"], op)));

/** AMB 1: 30-40 fireflies 3-4 px em-200 (opacity 0.5-0.9), no motes, strictly inside box. */
function fireflies(id: string, seed: number, box: Box, n: number, attract: Pt): Layer {
  const r = R(seed);
  const pts: Pt[] = [];
  for (let tries = 0; pts.length < n && tries < n * 40; tries++) {
    // Blend uniform inside box with gentle pull toward the door so they lead the eye there
    const pull = r() < 0.45 ? r.range(0.15, 0.55) : 0;
    const rx = r.range(box.x0 + 4, box.x1 - 4), ry = r.range(box.y0 + 4, box.y1 - 4);
    const x = Math.max(box.x0 + 4, Math.min(box.x1 - 4, rx + (attract[0] - rx) * pull));
    const y = Math.max(box.y0 + 4, Math.min(box.y1 - 4, ry + (attract[1] - ry) * pull));
    if (pts.some(([a, b]) => Math.hypot(a - x, b - y) < 22)) continue;
    pts.push([x, y]);
  }
  const dia = ([x, y]: Pt): Poly => {
    const s = r.range(1.5, 2.0); // 3-4 px diameter
    return [[x, y - s], [x + s * 0.78, y], [x, y + s], [x - s * 0.78, y]];
  };
  const b0 = pts.slice(0, Math.round(n * 0.34)).map(dia);
  const b1 = pts.slice(Math.round(n * 0.34), Math.round(n * 0.67)).map(dia);
  const b2 = pts.slice(Math.round(n * 0.67)).map(dia);
  return layer(id, 13,
    plain(union(...b0), P.firefly!, 0.55),
    plain(union(...b1), P.firefly!, 0.72),
    plain(union(...b2), P.firefly!, 0.88));
}

/* ---------- near ground: ridgeH(A0 30, L0 120, step 6) + varied mossy stones (C2 calm-safe) ---------- */
type NearCfg = {
  seed: number; id: string; yMean: number; x0: number; x1: number; base: number; src: Pt;
  nBig: number; nFern: number; nStone: number; mossMax: number; nLeaf: number; leafY: [number, number];
};
function rootsNear(c: NearCfg): Layer {
  const r = R(c.seed), out: Frag[] = [];
  const ground = ridgeH(c.x0, c.x1, c.yMean, c.base, 30, 120, c.seed + 55, 6);
  const pr = topOf(ground);
  // C2 ground tiers (em-900, em-800, em-700) so desktop calm half & portrait calm zone are 100% C2
  out.push(...pile(ground, [E["em-900"], E["em-800"], E["em-700"]], 14, B.near, c.src, { rm: 0.25, rim: E["em-600"] }));
  const inner = offset(ground, -16), box: Box = { x0: c.x0 + 20, y0: c.leafY[0], x1: c.x1 - 20, y1: c.leafY[1] };
  out.push(plain(intersect(leaves(r, box, c.nLeaf, 28, 78, 24), inner), E["em-900"]));
  out.push(plain(intersect(leaves(r, box, Math.round(c.nLeaf * 0.6), 20, 50, 20), inner), em("em-800", "em-700", 0.5)));
  const cr: Poly[] = [];
  for (let i = 0; i < c.nLeaf / 2; i++) cr.push(rotRect(r.range(box.x0, box.x1), r.range(box.y0, box.y1), 3.5, r.range(24, 70), r.range(1.2, 1.9)));
  out.push(plain(intersect(union(...cr), inner), E["em-950"], 0.8));
  // Big root arms and strands (C2 em-700)
  const arms: Poly[] = [], str: Shape[] = [];
  for (let i = 0; i < c.nBig; i++) {
    const x = r.range(c.x0 + 40, c.x1 - 40), s = r() < 0.5 ? 1 : -1;
    arms.push(thickRoot(r, x, pr(x) - 12, (s === 1 ? 0.2 : Math.PI - 0.2) + r.range(-0.1, 0.2) * s, r.range(180, 330), r.range(28, 46)));
  }
  for (let i = 0; i < c.nBig * 2; i++) {
    const x = r.range(c.x0 + 20, c.x1 - 20);
    str.push(roots(r, x, pr(x) + 4, 50, r.range(48, 106), 4, -1));
  }
  out.push(paper(union(...arms, ...str), E["em-700"], B.near, c.src, { rm: 0.25, rim: E["em-600"] }));
  // Near ferns in varied clusters (D4 >= 8 edge details, D11 varied heights & gaps), C2 em-700
  const fs: Shape[] = [];
  let fx = c.x0 + 30, prevH = 0;
  for (let i = 0; i < c.nFern && fx < c.x1 - 20; i++) {
    let fh = r.range(36, 108);
    for (let t = 0; t < 6 && prevH && Math.abs(fh - prevH) / prevH < 0.18; t++) fh = r.range(36, 108);
    prevH = fh;
    fs.push(fern(r, fx, pr(fx) + 8, fh, r.range(-0.6, 0.6)));
    fx += r.range(36, 118);
  }
  out.push(paper(union(...fs), E["em-700"], B.near, c.src, { rm: 0.25, rim: E["em-600"] }));
  // Mossy stones of clearly varied sizes (small/medium/large, neighbours differ >= 15%, varied gaps)
  const st: Poly[] = [], ms: Poly[] = [];
  let sx = c.x0 + 50, prevRx = 0;
  for (let i = 0; i < c.nStone && sx < c.x1 - 50; i++) {
    let rx = r.range(16, 54);
    for (let t = 0; t < 8 && prevRx && Math.abs(rx - prevRx) / prevRx < 0.22; t++) rx = r.range(16, 54);
    prevRx = rx;
    const ry = rx * r.range(0.45, 0.58), sy = pr(sx) + r.range(10, 62);
    st.push(cut(ellipse(sx, sy, rx, ry, 10), r, 2, 16));
    if (sx < c.mossMax && rx <= 42) {
      ms.push(cut(ellipse(sx - rx * 0.16, sy - ry * 0.52, rx * 0.52, ry * 0.34, 10), r, 1.2, 12));
      ms.push(cut(ellipse(sx + rx * 0.22, sy - ry * 0.44, rx * 0.36, ry * 0.26, 8), r, 1, 10));
    }
    sx += rx * 2 + r.range(38, 150);
  }
  if (st.length) out.push(paper(union(...st), P["stone-dark"]!, B.near, c.src, { rm: 0.25, rim: E["em-600"] }));
  if (ms.length) out.push(plain(union(...ms), em("em-500", "em-600", 0.35)));
  const peb = scatter(r, { x0: c.x0 + 10, y0: box.y0, x1: c.x1 - 10, y1: box.y1 }, 84, (x, y) => cut(rect(x, y, r.range(6, 16), r.range(4, 9)), r, 1, 8));
  out.push(plain(intersect(peb, inner), P["stone-dark"]!, 0.8));
  return layer(c.id, 12, ...out);
}

/* ---------- gates: pilot dressing (bible G4) in ember C2, varied fern fronds, no regular frond rows ---------- */
type Seg = { a: number; b: number; p: number };
function phaseSegs(r: Rng, lo: number, hi: number, holdMin: number, holdMax: number): Seg[] {
  const out: Seg[] = []; let y = lo, p = r() < 0.5 ? 0 : 1;
  while (y < hi) {
    out.push({ a: y, b: Math.min(hi, y + r.range(holdMin, holdMax)), p }); y = out[out.length - 1]!.b;
    if (y >= hi) break;
    const q = 1 - p;
    for (let k = 1; k <= 3; k++) { const hh = r.range(16, 28); out.push({ a: y, b: Math.min(hi, y + hh), p: p + ((q - p) * k) / 4 }); y += hh; }
    p = q;
  }
  out[out.length - 1]!.b = hi;
  return out;
}
function edgePts(r: Rng, segs: Seg[], vOf: (p: number) => number, seed: number): Pt[] {
  const raw: Pt[] = [];
  for (const s of segs) {
    const n = Math.max(1, Math.round((s.b - s.a) / 28));
    for (let i = 0; i <= n; i++) raw.push([vOf(s.p), s.a + ((s.b - s.a) * i) / n]);
  }
  // Harmonic micro-edge (bible s3.2 gate band: A0 4-6, L0 60-90)
  return harmonic(raw, seed, 5, 75, 0, 8);
}
const crossY = (poly: Poly, c: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) out.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1]));
  }
  return out;
};
type GatesCfg = {
  seed: number; suffix: string; H: number; lo: number; amp: number; off: number;
  bleedL: number; bleedR: number; shift: number; rmL: number; rmR: number; src: Pt; portrait: boolean;
};
function buildGates(g: GatesCfg) {
  const rl = R(g.seed), rr = R(g.seed + 1), rs = R(g.seed + 2);
  const segs = phaseSegs(rs, -60, g.H + 60, 105, 195);
  const xl = (p: number) => g.lo + g.amp * p, xr = (p: number) => xl(p) + g.off;
  const pl = edgePts(rl, segs, xl, g.seed + 20), pr = edgePts(rr, segs, xr, g.seed + 21);
  const polyL: Poly = [[g.bleedL, -60], ...pl, [g.bleedL, g.H + 60]];
  const polyR: Poly = [[g.bleedR, -60], ...pr, [g.bleedR, g.H + 60]];
  let minOv = 1e9;
  for (let y = -60; y < g.H + 60; y += 0.5) {
    minOv = Math.min(minOv, Math.max(...crossY(polyL, y + 0.25)) + g.shift - (Math.min(...crossY(polyR, y + 0.25)) - g.shift));
  }
  const fills = [E["em-950"], E["em-900"], em("em-900", "em-800", 0.5)];
  const buildSide = (poly: Poly, right: boolean, pts: Pt[], rm: number, sd: number): Frag[] => {
    const r = R(sd), nx = right ? -1 : 1, vOf = right ? xr : xl, edge: Shape[] = [];
    const ang = right ? -Math.PI / 2 : Math.PI / 2;
    // Step ledges: varied ferns, broken columns, pines, ruin fragments, roots & vines (bible G4)
    let prevL = 0;
    segs.forEach((s, i) => {
      const nxt = segs[i + 1]; if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) {
        const t = r();
        if (t < 0.35) {
          let fh = r.range(42, 118);
          for (let q = 0; q < 6 && prevL && Math.abs(fh - prevL) / prevL < 0.2; q++) fh = r.range(42, 118);
          prevL = fh;
          edge.push(rotS(fern(r, cx, u, fh, nx * r.range(0.25, 0.75)), [cx, u], ang + r.range(-0.45, 0.45)));
        } else if (t < 0.58) {
          edge.push(column(r, cx, u, 15, r.range(30, 58), true));
        } else if (t < 0.8) {
          edge.push(pine(r, cx, u, r.range(38, 66)));
        } else {
          const q = ruinWall(r, cx - 24, u + 1, 48, 34);
          edge.push(difference(q.body, ...q.holes));
        }
      } else {
        edge.push(roots(r, cx, u - 2, 20, r.range(48, 125), 3, 1), vine(r, cx, u - 2, r.range(44, 115), 9));
      }
    });
    // Irregular varied fern fronds & vines along the inner profile (no regular frond rows, no straight run > 120 px)
    let lastU = -100;
    for (let i = 4; i < pts.length - 4; i += r.int(5, 13)) {
      const [v, u] = pts[i]!;
      if (u - lastU < 52) continue;
      lastU = u;
      const t = r();
      if (t < 0.42) {
        let fh = r.range(36, 126);
        for (let q = 0; q < 6 && prevL && Math.abs(fh - prevL) / prevL < 0.22; q++) fh = r.range(36, 126);
        prevL = fh;
        edge.push(rotS(fern(r, v - nx * 4, u, fh, r.range(-0.5, 0.5)), [v - nx * 4, u], ang + r.range(-0.55, 0.55)));
      } else if (t < 0.72) {
        edge.push(vine(r, v - nx * 3, u, r.range(54, 148), 10));
      } else {
        edge.push(roots(r, v - nx * 4, u, 16, r.range(42, 108), 3, 1));
      }
    }
    const body = union(poly, ...edge);
    const out = pile(body, fills, 16, B.gate, g.src, { rm, rim: E["em-600"] });
    // Interior pilot dressing inside offset(poly, -34): strata, ruin walls, trunks, pines, scattered windows 4-11 px
    const xa = right ? Math.min(...pts.map((p) => p[0])) - 10 : g.bleedL;
    const xb = right ? g.bleedR : Math.max(...pts.map((p) => p[0])) + 10;
    const inner = offset(poly, -34);
    const tone = (t: number) => mix(fills[0]!, fills[1]!, t);
    const nb = g.portrait ? 13 : 10;
    strata(r, { x0: xa, x1: xb, y: -40, base: g.H + 60, bands: nb }).forEach((s, i) =>
      out.push(paper(intersect(s, inner), tone(0.2 + 0.5 * ((i * 5) % 7) / 7), B.mid, g.src, { rm: 0.2, rim: E["em-600"], noInner: true, shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 } })));
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i++) {
      const by = -40 + ((g.H + 100) * i) / nb * 0.9 + 20;
      for (let x = xa + r.range(0, 60); x < xb - 120; x += r.range(150, 260)) {
        const q = ruinWall(r, x, by, r.range(110, 190), r.range(34, 70));
        walls.push(q.body); wh.push(...q.holes);
      }
    }
    if (walls.length) out.push(paper(intersect(union(...walls), inner), em("em-950", "em-900", 0.55), B.mid, g.src, { holes: wh, rm: 0.2, rim: E["em-600"], noInner: true }));
    const trunks: Poly[] = [];
    for (let x = xa + 30; x < xb - 30; x += r.range(95, 175)) {
      const w0 = r.range(20, 42), top = r.range(-60, 220), tw = w0 * 0.55;
      trunks.push(cut([[x - w0, g.H + 60], [x - tw, top], [x + tw, top], [x + w0, g.H + 60]], r, 1.5, 50));
    }
    if (trunks.length) out.push(paper(intersect(union(...trunks), inner), em("em-950", "em-900", 0.3), B.mid, g.src, { rm: 0.2, rim: E["em-600"], noInner: true }));
    const pines = scatter(r, { x0: xa, y0: 120, x1: xb, y1: g.H + 40 }, g.portrait ? 46 : 36, (x, y) => pine(r, x, y, r.range(140, 260)), 72);
    out.push(paper(intersect(pines, inner), em("em-900", "em-950", 0.3), B.mid, g.src, { rm: 0.2, rim: E["em-600"], noInner: true }));
    const wn: Poly[] = [];
    for (let i = 0; i < 80; i++) wn.push(arch(r, r.range(xa + 20, xb - 20), r.range(60, g.H), r.range(4, 11), r.range(7, 16), 0.3));
    out.push(plain(intersect(union(...wn), inner), em("em-950", "em-900", 0.12)));
    return out;
  };
  return {
    l: layer("gate-l" + g.suffix, 14, ...buildSide(polyL, false, pl, g.rmL, g.seed + 30)),
    r: layer("gate-r" + g.suffix, 15, ...buildSide(polyR, true, pr, g.rmR, g.seed + 31)),
    minOv,
    restL: [Math.min(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[0]))] as [number, number],
    restR: [Math.min(...pr.map((p) => p[0])), Math.max(...pr.map((p) => p[0]))] as [number, number],
  };
}

/* ---------- assemble: desktop ---------- */
const farD = trunksFar("trunks-far", {
  seed: 1, nLit: 18, litSpan: [-20, 1080], topRange: [-70, 210],
  calm: [1130, 1235, 1340, 1460, 1570, 1685, 1800, 1900], y1: 820, src: SRC,
  wallPts: [[1045, -100], [1040, 220], [1052, 560], [1044, 900], [1048, 1180]],
  wallTail: [[2100, 1180], [2100, -100]], wallOut: Math.PI,
  heights: [275, 365, 455],
  calmWalks: [[1138, 1228, 330], [1250, 1332, 420], [1355, 1452, 360], [1472, 1564, 470], [1582, 1678, 380], [1696, 1794, 300]],
  groundY: 804, gd: 260, groundX: [-60, 1100], calmLeafBox: { x0: 1080, y0: 120, x1: 2040, y1: 1040 },
});
const canD = canopyFar("canopy-far", 2, [-140, 1100], 300, 700, 210, [1030, 2100], SRC);
const ruinsD = ruinsFar("ruins-far", 3, 260, 477, 790, -30, 475, [
  { w: 78 }, { w: 52 }, { w: 108 }, { w: 96, broken: true }, { w: 68 },
], [430, 1020], SRC);
const midD = trunksMid("trunks-mid", 4, [
  { x: 120, w: 150, lit: true, flL: 1.15, flR: 0.75, fStart: 0.82, nRoots: 4 },
  { x: 380, w: 120, lit: true, flL: 0.7, flR: 0.95, fStart: 0.88, nRoots: 3 },
  { x: 1040, w: 130, lit: false, flL: 0.9, flR: 1.25, fStart: 0.84, nRoots: 5 },
  { x: 1250, w: 160, lit: false, flL: 1.3, flR: 0.85, fStart: 0.80, nRoots: 4 },
  { x: 1500, w: 110, lit: false, flL: 0.65, flR: 1.1, fStart: 0.89, nRoots: 3 },
], -80, 900, SRC, 752, 740);
const archD = stoneArch("stone-arch", {
  cx: 820, base: 900, ow: 360, oh: 520, op: [820, 650], opW: 180, opH: 300, src: SRC,
  wingX: [396, 650], wingTop: 556, niche: [494, 752, 128, 200],
  stairs: [180, 750, 230, 150, 28], plat: [160, 884, 1060, 964], tree: [820, 392, 120],
  bedY: 752, seed: 6, hintBox: { x0: 750, y0: 530, x1: 890, y1: 735 },
  stump: { cx: 980, baseY: 905, w: 60, h: 170 },
  fernClusters: [
    { cx: 886, baseY: 896, hRange: [46, 74], n: 4 },
    { cx: 958, baseY: 908, hRange: [28, 46], n: 3 },
    { cx: 1046, baseY: 902, hRange: [72, 108], n: 5 },
  ],
});
const curLD = curtain({
  id: "curtain-mid-l", seed: 9, side: 1, edgeX: 344, amp: 14, xb: -500, y0: -60, y1: 1140,
  nHoles: 30, lobe: [48, 92], nVines: 9, lit: [P["leaf-mid-2"]!, P["leaf-mid"]!, P["leaf-far-2"]!], calm: [], splitY: null,
  hole: { x0: -150, y0: 20, x1: 290, y1: 1060 }, hl: [52, 130], src: SRC, over: [P["leaf-mid"]!, P["leaf-far-2"]!, E["em-500"]],
  maxX: { yMin: 735, xCap: 374 },
});
const curRD = curtain({
  id: "curtain-mid-r", seed: 10, side: -1, edgeX: 1114, amp: 10, xb: 2400, y0: -60, y1: 1140,
  nHoles: 26, lobe: [46, 88], nVines: 8, lit: [E["em-900"], E["em-800"], E["em-700"]], calm: [], splitY: null,
  hole: { x0: 1160, y0: 20, x1: 1980, y1: 1060 }, hl: [48, 124], rm: 0.25, rim: E["em-600"], src: SRC, over: [E["em-800"], E["em-900"], E["em-950"]],
});
const nearD = rootsNear({
  seed: 12, id: "roots-near", yMean: 950, x0: -60, x1: 1980, base: 1140, src: SRC,
  nBig: 9, nFern: 26, nStone: 14, mossMax: 1030, nLeaf: 140, leafY: [975, 1090],
});
const fireD = fireflies("fireflies", 13, { x0: 300, y0: 500, x1: 760, y1: 750 }, 36, [494, 665]);
const GATE_SHIFT = 880;
const gD = buildGates({
  seed: 14, suffix: "", H, lo: 165, amp: 68, off: 1560, bleedL: -1000, bleedR: 2920,
  shift: GATE_SHIFT, rmL: 0.5, rmR: 0.25, src: SRC, portrait: false,
});

/* ---------- assemble: portrait ---------- */
const farP = trunksFar("trunks-far-p", {
  seed: 21, nLit: 18, litSpan: [-40, 1120], topRange: [-70, 320],
  calm: [90, 250, 420, 590, 760, 930], y1: 1000, src: PSRC,
  wallPts: [[-100, 1036], [240, 1030], [560, 1040], [880, 1032], [1180, 1036]],
  wallTail: [[1180, 2000], [-100, 2000]], wallOut: -Math.PI / 2,
  heights: [450, 575, 695],
  calmWalks: [[100, 240, 1180], [270, 410, 1260], [440, 580, 1230], [610, 750, 1310], [780, 920, 1200]],
  groundY: 984, gd: 60, groundX: [-60, 1140], calmLeafBox: { x0: 20, y0: 1060, x1: 1060, y1: 1900 },
});
const canP = canopyFar("canopy-far-p", 22, [-140, 1220], 430, 540, 195, null, PSRC);
const ruinsP = ruinsFar("ruins-far-p", 23, 860, 740, 990, -30, 470, [
  { w: 54 }, { w: 88 }, { w: 66 }, { w: 96, broken: true }, { w: 74 },
], [260, 760], PSRC);
const midP = trunksMid("trunks-mid-p", 24, [
  { x: 80, w: 190, lit: true, flL: 1.0, flR: 1.25, fStart: 0.84, nRoots: 4 },
  { x: 960, w: 210, lit: true, flL: 1.15, flR: 0.85, fStart: 0.86, nRoots: 5 },
], -80, 1180, PSRC, 940, 930);
const archP = stoneArch("stone-arch-p", {
  cx: 580, base: 1040, ow: 360, oh: 480, op: [580, 800], opW: 180, opH: 300, src: PSRC,
  wingX: [186, 420], wingTop: 640, niche: [295, 942, 122, 188],
  stairs: [-20, 940, 210, 100, 20], plat: [-40, 1020, 840, 1100], tree: [580, 572, 300],
  bedY: 942, seed: 26, hintBox: { x0: 510, y0: 680, x1: 650, y1: 910 },
  stump: { cx: 740, baseY: 1040, w: 56, h: 150 },
  fernClusters: [
    { cx: 656, baseY: 1034, hRange: [44, 68], n: 4 },
    { cx: 722, baseY: 1042, hRange: [28, 44], n: 3 },
    { cx: 794, baseY: 1038, hRange: [66, 98], n: 5 },
  ],
});
const curLP = curtain({
  id: "curtain-mid-l-p", seed: 29, side: 1, edgeX: 218, amp: 8, xb: -500, y0: -60, y1: 1980,
  nHoles: 16, lobe: [34, 70], nVines: 10, lit: [P["leaf-mid-2"]!, P["leaf-mid"]!, P["leaf-far-2"]!], calm: [E["em-900"], E["em-800"], E["em-700"]], splitY: 940,
  hole: { x0: -100, y0: 20, x1: 185, y1: 900 }, hl: [38, 92], src: PSRC, over: [P["leaf-mid"]!, P["leaf-far-2"]!, E["em-500"]],
});
const curRP = curtain({
  id: "curtain-mid-r-p", seed: 30, side: -1, edgeX: 792, amp: 8, xb: 1580, y0: -60, y1: 1980,
  nHoles: 16, lobe: [34, 70], nVines: 10, lit: [P["leaf-mid-2"]!, P["leaf-mid"]!, P["leaf-far-2"]!], calm: [E["em-900"], E["em-800"], E["em-700"]], splitY: 940,
  hole: { x0: 895, y0: 20, x1: 1200, y1: 900 }, hl: [38, 92], src: PSRC, over: [P["leaf-mid"]!, P["leaf-far-2"]!, E["em-500"]],
});
const nearP = rootsNear({
  seed: 32, id: "roots-near-p", yMean: 1295, x0: -60, x1: 1140, base: 1980, src: PSRC,
  nBig: 8, nFern: 22, nStone: 12, mossMax: -1, nLeaf: 170, leafY: [1330, 1900],
});
const fireP = fireflies("fireflies-p", 33, { x0: 120, y0: 700, x1: 700, y1: 930 }, 34, [295, 860]);
const gP = buildGates({
  seed: 34, suffix: "-p", H: PH, lo: 120, amp: 66, off: 770, bleedL: -560, bleedR: 1640,
  shift: 460, rmL: 0.25, rmR: 0.25, src: PSRC, portrait: true,
});

const all: Layer[] = [
  bgLayer("canopy-light", W, H, [700, 120], [1250, 760, 400], 1), farD, canD, mistFar(), ruinsD, midD, archD, forkDoor(), forkGlow(), curLD, curRD,
  shafts("shafts", SRC, [[-22, 680, 0.19], [-14, 710, 0.23], [-5, 720, 0.16], [4, 710, 0.22], [12, 690, 0.17], [19, 640, 0.20]]),
  nearD, fireD, gD.l, gD.r,
  bgLayer("canopy-light-p", PW, PH, [540, 120], [1250, 780, 420], 21), farP, canP, ruinsP, midP, archP, curLP, curRP,
  shafts("shafts-p", PSRC, [[-20, 840, 0.19], [-12, 880, 0.23], [-4, 890, 0.16], [5, 870, 0.22], [13, 840, 0.17], [20, 790, 0.20]]),
  nearP, fireP, gP.l, gP.r,
];

/* ---------- bake & budget ---------- */
const BAKE: Record<string, [number, number]> = {
  "canopy-light": [0.35, 42], "canopy-light-p": [0.35, 42],
  "trunks-far": [0.38, 40], "trunks-far-p": [0.38, 40],
  "canopy-far": [0.40, 40], "canopy-far-p": [0.38, 40],
  "mist-far": [0.28, 40],
  "ruins-far": [0.44, 42], "ruins-far-p": [0.44, 42],
  "trunks-mid": [0.42, 42], "trunks-mid-p": [0.40, 40],
  "stone-arch": [0.56, 50], "stone-arch-p": [0.56, 50],
  "fork-door": [1.0, 62], "fork-glow": [0.32, 40],
  "curtain-mid-l": [0.38, 40], "curtain-mid-r": [0.38, 40], "curtain-mid-l-p": [0.36, 40], "curtain-mid-r-p": [0.36, 40],
  shafts: [0.26, 40], "shafts-p": [0.26, 40],
  "roots-near": [0.40, 40], "roots-near-p": [0.36, 40],
  fireflies: [0.55, 50], "fireflies-p": [0.55, 50],
  "gate-l": [0.36, 40], "gate-r": [0.36, 40], "gate-l-p": [0.36, 40], "gate-r-p": [0.36, 40],
};
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
const scales = new Map<string, number>();
for (const l of all) {
  const [scale, quality] = BAKE[l.id] ?? [0.5, 44];
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
  scales.set(l.id, Math.max(scale, Math.min(1, scale * 1.45)));
}
await squeeze(SLUG, baked, {
  "trunks-far": [0.85, 36, 68], "trunks-mid": [0.86, 38, 68],
  "ruins-far": [0.9, 38, 70],
  "curtain-mid-l": [0.86, 36, 68], "curtain-mid-r": [0.86, 36, 68],
  "roots-near": [0.88, 38, 70],
  "mist-far": [0.9, 34, 58], shafts: [0.9, 34, 58],
  "gate-l": [0.82, 36, 70], "gate-r": [0.82, 36, 70],
}, [1, 42, 74]);

const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, include: string[], place: Record<string, { x?: number; y?: number; s?: number }> = {}) => ({
  width, height,
  layers: include.map((id) => {
    const b = baked.get(id)!, p = place[id] ?? {}, s = p.s ?? 1;
    return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x * s + (p.x ?? 0)), y: r1(b.y * s + (p.y ?? 0)), w: r1(b.w * s), h: r1(b.h * s), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});
const dIds = all.slice(0, 16).map((l) => l.id);
const pIds = ["canopy-light-p", "trunks-far-p", "canopy-far-p", "mist-far", "ruins-far-p", "trunks-mid-p", "stone-arch-p", "fork-door", "fork-glow", "curtain-mid-l-p", "curtain-mid-r-p", "shafts-p", "roots-near-p", "fireflies-p", "gate-l-p", "gate-r-p"];
const doorP = { s: 0.94, x: 250 - 446 * 0.94, y: 790 - 590 * 0.94 };
const place = { "mist-far": { s: 0.7, x: 160, y: 300 }, "fork-door": doorP, "fork-glow": doorP };
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(W, H, dIds), portrait: compose(PW, PH, pIds, place) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop", E["em-950"]);
await composite(SLUG, "portrait", E["em-950"]);

/* ---------- checks ---------- */
const mpOf = (ids: string[]) => ids.reduce((s, id) => {
  const b = baked.get(id)!, sc = scales.get(id)!;
  return s + (b.w * sc) * (b.h * sc) / 1e6;
}, 0);
console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, "(KB", Math.round(total / 1024) + ", budget ~450)");
console.log("raster MP desktop", mpOf(dIds).toFixed(2), "portrait", mpOf(pIds).toFixed(2), "(cap 12.0)");
console.log("gate-l rest x", gD.restL.map(Math.round), "gate-r rest x", gD.restR.map(Math.round), "closed overlap", gD.minOv.toFixed(1));
console.log("gate-l-p rest x", gP.restL.map(Math.round), "gate-r-p rest x", gP.restR.map(Math.round), "closed overlap", gP.minOv.toFixed(1));
for (const [id, b] of baked) {
  const sc = scales.get(id)!;
  console.log(" ", id.padEnd(18), String(b.bytes).padStart(7), `${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)} (${Math.round(b.w * sc)}x${Math.round(b.h * sc)}px)`);
}
if (gD.minOv < 80 || gP.minOv < 80) throw new Error("gate closed overlap < 80");
