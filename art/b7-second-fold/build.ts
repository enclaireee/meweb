// b7-second-fold, Direction C "Section A-A": ember cave unfolds onto a graphite outside (the flip back).
// Run: npx tsx art/b7-second-fold/build.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import {
  ROOT, arch, bakeLayer, bounds, clipAll, column, composite, cut, difference, ellipse, fern, glow, harmonic, hatch,
  intersect, layer, mist, mix, offset, pine, pointInShape, rect, ridgeH, rng, roots, ruinWall, scatter, shaft, sheet,
  stairs, structures, topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "b7-second-fold";
const P: Palette = {
  "gr-950": "#0a0d10", "gr-900": "#11161b", "gr-800": "#1a2128", "gr-700": "#252e37", "gr-600": "#36424d",
  "gr-500": "#55626e", "gr-400": "#7b8794", "gr-300": "#a3adb7", "gr-200": "#c8d0d7", "gr-100": "#e6eaee",
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318",
  "em-500": "#b0461f", "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "sh-gr": "#050709", "sh-em": "#0d0402",
};
/** Same-family token mix (never mixes graphite with ember). */
function cm(a: string, b: string, t: number): string {
  if (a.slice(0, 3) !== b.slice(0, 3)) throw new Error(`cross-family mix: ${a} + ${b}`);
  return mix(P[a]!, P[b]!, t);
}
const R = (n: number) => rng(70700 + n);

/* ---------- configs ---------- */
type Cfg = {
  W: number; H: number; sun: Pt; hor: number; s: number; sfx: string; portrait: boolean;
  op: { x0: number; x1: number; y0: number; y1: number; seam: number; edgeTop: number };
  creaseW: number;
};
const D: Cfg = {
  W: 1920, H: 1080, sun: [760, 520], hor: 560, s: 0, sfx: "", portrait: false,
  op: { x0: 300, x1: 1220, y0: 120, y1: 900, seam: 760, edgeTop: 420 },
  creaseW: 24,
};
const V: Cfg = {
  W: 1080, H: 1920, sun: [540, 560], hor: 620, s: 100, sfx: "-p", portrait: true,
  op: { x0: 120, x1: 960, y0: 160, y1: 1000, seam: 540, edgeTop: 470 },
  creaseW: 28,
};

/* ---------- band recipes & family contexts ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.25, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.45, inner: [10, 0.4] },
} satisfies Record<string, Band>;

type FamCtx = { shadow: string; rim: string };
const OUT_CTX: FamCtx = { shadow: P["sh-gr"]!, rim: P["gr-200"]! };
const CAVE_CTX: FamCtx = { shadow: P["sh-em"]!, rim: P["em-500"]! };
const GATE_CTX: FamCtx = { shadow: P["sh-em"]!, rim: P["em-600"]! };

/* calm-safe C2 ember ramp (all L <= 0.020, adjacent diff <= 0.006) */
const RAMP = [P["em-950"]!, cm("em-950", "em-900", 0.5), P["em-900"]!, cm("em-900", "em-800", 0.5), P["em-800"]!];
const SEQ = [2, 1, 3, 2, 4, 3, 1, 2, 3, 2];

const BIG = rect(-5000, -5000, 12000, 12000);
const ellip = (x: number, y: number, rx: number, ry: number, n = 10) => ellipse(x, y, rx, ry, n);
const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

type PaperOpts = {
  holes?: (Poly | Shape)[]; rm?: number; light?: Pt; opacity?: number;
  noRim?: boolean; shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number }; noInner?: boolean;
};
function paper(shape: Poly | Shape, fill: string, b: Band, sun: Pt, ctx: FamCtx, o: PaperOpts = {}): Frag {
  const bb = bounds(shape);
  let lx = o.light ? o.light[0] : sun[0] - (bb.x0 + bb.x1) / 2;
  let ly = o.light ? o.light[1] : sun[1] - (bb.y0 + bb.y1) / 2;
  const d = Math.hypot(lx, ly) || 1;
  lx /= d;
  ly /= d;
  return sheet(shape, fill, {
    holes: o.holes,
    opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: ctx.shadow, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, ctx.rim, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: ctx.shadow } : undefined,
  });
}

function tiers(outline: Poly | Shape, clipShape: Poly | Shape, fills: string[], inset: number, b: Band, sun: Pt, ctx: FamCtx, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  const base = union(outline);
  fills.forEach((f, i) => {
    const s = intersect(i ? offset(base, -inset * i) : base, clipShape);
    if (!s.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(s, f, bb, sun, ctx, o));
  });
  return out;
}

/* ---------- Direction C procedural helpers ---------- */
/** Cloud with varied bump radii (0.6-1.4x) and ~1 in 5 bumps dropped (D11). */
function cloudC(r: Rng, cx: number, cy: number, w: number, h: number): Shape {
  const parts: Poly[] = [cut(ellipse(cx, cy + h * 0.16, w / 2, h * 0.27, 24), r, 1.5, 40)];
  const n = Math.max(4, Math.round(w / (h * 0.85)));
  let prevK = 0;
  for (let i = 0; i < n; i++) {
    if (n >= 5 && i > 0 && i < n - 1 && r() < 0.2) continue;
    let k = r.range(0.6, 1.4);
    for (let t = 0; t < 6 && prevK && Math.abs(k - prevK) / prevK < 0.18; t++) k = r.range(0.6, 1.4);
    prevK = k;
    const u = (i + 0.5) / n;
    const bump = Math.sin(Math.PI * u) ** 0.7;
    const rad = h * 0.4 * (0.48 + 0.52 * bump) * k;
    parts.push(ellipse(cx + (u - 0.5) * w * 0.86, cy - rad * 0.18 + h * 0.1 - bump * h * 0.14, rad * 1.15, rad, 14));
  }
  return difference(union(...parts), rect(cx - w, cy + h * 0.3, w * 2, h));
}

/** Pines in clusters of 1-4 with varied gaps and >= 15% neighbour height difference (D11). */
function pineClusters(
  r: Rng, x0: number, x1: number, yOf: (x: number) => number, totalN: number, hMin: number, hMax: number, yOffMax = 14,
): Shape[] {
  const out: Shape[] = [];
  let x = x0 + r.range(10, 40), prevGap = 0;
  const avgStep = (x1 - x0) / Math.max(1, totalN);
  while (out.length < totalN && x < x1 - 12) {
    const cnt = Math.min(totalN - out.length, r.int(1, 4));
    let prevH = 0;
    for (let j = 0; j < cnt && x < x1 - 10; j++) {
      let h = r.range(hMin, hMax);
      for (let t = 0; t < 8 && prevH && Math.abs(h - prevH) / prevH < 0.16; t++) h = r.range(hMin, hMax);
      prevH = h;
      out.push(pine(r, x, yOf(x) + r.range(2, yOffMax), h));
      x += r.range(h * 0.28, h * 0.55);
    }
    let gap = r.range(Math.max(24, avgStep * 0.9), Math.max(60, avgStep * 2.6));
    for (let t = 0; t < 6 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.14; t++) {
      gap = r.range(Math.max(24, avgStep * 0.9), Math.max(60, avgStep * 2.6));
    }
    prevGap = gap;
    x += gap;
  }
  return out;
}

/** Bridge with varied 10-20 px arches and irregular parapet blocks (D11). */
function variedBridge(r: Rng, x0: number, x1: number, y: number, thickness: number): Shape {
  const span = x1 - x0;
  const holes: Poly[] = [];
  let cur = x0 + r.range(5, 9), prevW = 0, prevPier = 0, maxAh = 14;
  while (cur < x1 - 14) {
    let aw = r.range(10, 20);
    for (let t = 0; t < 6 && prevW && Math.abs(aw - prevW) / prevW < 0.16; t++) aw = r.range(10, 20);
    if (cur + aw > x1 - 6) break;
    const ah = aw * r.range(0.75, 1.05);
    if (ah > maxAh) maxAh = ah;
    holes.push(arch(r, cur + aw / 2, y + thickness + maxAh + 6, aw, ah + 4, 0.5));
    let pier = r.range(4, 11);
    for (let t = 0; t < 6 && prevPier && Math.abs(pier - prevPier) / prevPier < 0.15; t++) pier = r.range(4, 11);
    prevW = aw;
    prevPier = pier;
    cur += aw + pier;
  }
  const bodyH = thickness + maxAh + 6;
  const body = difference(cut(rect(x0, y, span, bodyH), r, 0.7, 28), ...holes);
  const par = rect(x0, y - thickness * 0.45, span, thickness * 0.5);
  const merlons: Poly[] = [];
  for (let mx = x0 + 4; mx < x1 - 14;) {
    const mw = r.range(7, 15);
    if (r() > 0.25) merlons.push(rect(mx, y - thickness * 0.8, mw, thickness * 0.4));
    mx += mw + r.range(8, 22);
  }
  return union(body, par, ...merlons);
}

/** Strata bands of varied vertical heights, each closed down to y1. */
function variedStrata(r: Rng, x0: number, x1: number, y0: number, y1: number, n: number, seedBase: number): Shape[] {
  const weights = Array.from({ length: n }, () => r.range(0.55, 1.65));
  const sum = weights.reduce((a, b) => a + b, 0);
  const out: Shape[] = [];
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const yb = y0 + ((y1 - y0) * acc) / sum;
    acc += weights[i]!;
    const pts: Pt[] = [];
    for (let x = x0; x <= x1;) {
      const nxt = Math.min(x1, x + r.range(55, 170));
      const y = yb + r.range(-14, 14);
      pts.push([x, y], [nxt, y + r.range(-3, 3)]);
      x = nxt + (nxt >= x1 ? 1 : 0);
    }
    const edge = harmonic(pts, seedBase + i * 7, 5, 140, 0, 12);
    out.push(union([...edge, [x1, y1], [x0, y1]]));
  }
  return out;
}

/** Pilot faceDetail window rows: 85% 3-8 px, 15% 9-13 px, gaps 12-46 px, >= 25% skipped. */
function faceWindows(
  r: Rng, x0: number, x1: number, ys: number[], maxCount: number, free: (x: number, y: number) => boolean,
): { wins: Poly[]; frames: Poly[] } {
  const wins: Poly[] = [], frames: Poly[] = [];
  for (const y of ys) {
    let x = x0 + r.range(8, 26), prevGap = 0;
    while (x < x1 - 10 && wins.length < maxCount) {
      if (r() >= 0.3 && free(x, y)) {
        const w = r() < 0.15 ? r.range(9, 13) : r.range(3, 8);
        const h = w * r.range(1.3, 1.9);
        wins.push(arch(r, x, y, w, h, 0.2));
        frames.push(arch(r, x, y + 1.5, w + 3.2, h + 2.8, 0.2));
      }
      let gap = r.range(12, 46);
      for (let t = 0; t < 5 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.12; t++) gap = r.range(12, 46);
      prevGap = gap;
      x += gap;
    }
  }
  return { wins, frames };
}

/* ---------- 0: dawn-sky (graphite outside, full-canvas opaque) ---------- */
function bgLayer(c: Cfg): Layer {
  const r = R(c.s + 1);
  const band = (y: number, amp: number, seed: number) => ridgeH(-30, c.W + 30, y, -30, amp, 540, seed, 16);
  const coreFills = [0.24, 0.54, 0.84].map((t) => cm("gr-300", "gr-100", t));
  const fr: Frag[] = [
    plain(rect(0, 0, c.W, c.H), P["gr-300"]!),
    plain(band(c.hor * 0.86, 26, c.s + 11), P["gr-500"]!),
    plain(band(c.hor * 0.64, 30, c.s + 13), cm("gr-500", "gr-700", 0.45)),
    plain(band(c.hor * 0.42, 26, c.s + 12), P["gr-700"]!),
    plain(band(c.hor * 0.2, 22, c.s + 14), cm("gr-700", "gr-800", 0.45)),
    ...([[740, 290], [510, 205], [300, 130]] as [number, number][]).map(([rx, ry], i) =>
      plain(cut(ellip(c.sun[0], c.hor, rx, ry, 72), r, 3, 40), coreFills[i]!)),
  ];
  return layer("dawn-sky" + c.sfx, 0, clipAll(fr, [rect(0, 0, c.W, c.H)]));
}

/* ---------- 1: clouds-far (graphite outside + static 12-20 speck flock) ---------- */
function cloudsFar(c: Cfg): Layer {
  const r = R(c.s + 2), out: Frag[] = [];
  const banks: [number, number, number, number][] = c.portrait
    ? [[260, 300, 540, 135], [700, 405, 500, 118], [380, 520, 440, 108], [820, 250, 390, 96], [300, 198, 300, 70], [760, 168, 330, 70], [540, 92, 440, 62]]
    : [[230, 330, 540, 136], [640, 248, 500, 118], [925, 388, 410, 106], [420, 152, 370, 78], [860, 132, 350, 70], [640, 52, 420, 60], [345, 42, 290, 52]];
  for (const [cx, cy, w, h] of banks) {
    out.push(...tiers(cloudC(r, cx, cy, w, h), [BIG], [P["gr-500"]!, P["gr-300"]!, P["gr-200"]!], 6, B.far, c.sun, OUT_CTX, { noInner: true }));
  }
  // 12-20 static specks 3-4 px, gr-600, varied gaps (distance cue, not a creature)
  const speckPolys: Poly[] = [];
  const clusters: [number, number, number, number][] = c.portrait
    ? [[290, 390, 8, 120], [740, 515, 7, 110]]
    : [[340, 215, 9, 135], [810, 310, 7, 120]];
  for (const [cx, cy, cnt, spread] of clusters) {
    let x = cx - spread * 0.7, prevGap = 0;
    for (let i = 0; i < cnt; i++) {
      const sz = r.range(3, 4);
      const y = cy + r.range(-34, 34) + Math.abs(i - cnt / 2) * 3;
      const tilt = r.range(-0.25, 0.25);
      speckPolys.push([
        [x - sz, y - sz * 0.15 + tilt * sz], [x - sz * 0.4, y - sz * 0.5], [x, y - sz * 0.05],
        [x + sz * 0.4, y - sz * 0.5], [x + sz, y - sz * 0.15 - tilt * sz], [x, y + sz * 0.22],
      ]);
      let gap = r.range(14, 38);
      for (let t = 0; t < 5 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.15; t++) gap = r.range(14, 38);
      prevGap = gap;
      x += gap;
    }
  }
  out.push(plain(union(...speckPolys), P["gr-600"]!, 0.85));
  return layer("clouds-far" + c.sfx, 1, ...out);
}

/* ---------- 2: peaks-far (ridgeH A0 70-90 L0 500 + monastery structures + 20 clustered pines) ---------- */
function peaksFar(c: Cfg): Layer {
  const r = R(c.s + 3), out: Frag[] = [];
  const x0 = -60, x1 = 1140, base = c.portrait ? 710 : 645;
  const mx = c.portrait ? 285 : 340;
  const ex = c.sun[0];
  // Build harmonic ridges via ridgeH(A0 70-90, L0 500, step 10), then shape a clear monastery peak & exit saddle.
  const rawBack = ridgeH(x0, x1, c.portrait ? 515 : 475, base, 84, 500, c.s + 31, 10);
  const rawFront = ridgeH(x0, x1, c.portrait ? 595 : 545, base + 45, 74, 500, c.s + 32, 10);
  const shapeBack = (poly: Poly): Poly => [
    ...poly.slice(0, -2).map(([x, y]): Pt => {
      const peakLift = -105 * Math.exp(-(((x - mx) / 145) ** 2));
      const secLift = -55 * Math.exp(-(((x - (c.portrait ? 890 : 940)) / 150) ** 2));
      const exitDip = 75 * Math.exp(-(((x - ex) / 135) ** 2));
      return [x, Math.min(base - 20, y + peakLift + secLift + exitDip)];
    }),
    poly[poly.length - 2]!, poly[poly.length - 1]!,
  ];
  const shapeFront = (poly: Poly): Poly => [
    ...poly.slice(0, -2).map(([x, y]): Pt => {
      const exitDip = 55 * Math.exp(-(((x - ex) / 150) ** 2));
      return [x, Math.min(base + 15, y + exitDip)];
    }),
    poly[poly.length - 2]!, poly[poly.length - 1]!,
  ];
  const backPoly = shapeBack(rawBack);
  const frontPoly = shapeFront(rawFront);
  const backTop = topOf(backPoly);
  const frontTop = topOf(frontPoly);

  out.push(...tiers(backPoly, [BIG], [P["gr-500"]!, cm("gr-500", "gr-300", 0.35)], 5, B.far, c.sun, OUT_CTX, { noInner: true }));
  out.push(...tiers(frontPoly, [BIG], [cm("gr-500", "gr-600", 0.5), P["gr-500"]!], 5, B.far, c.sun, OUT_CTX, { noInner: true }));

  // 20 pines in clusters of 1-4 on front range
  const pines = pineClusters(r, 10, x1 - 50, frontTop, 20, 14, 30, 18);
  out.push(plain(union(...pines), P["gr-600"]!));

  // Monastery on the tallest back peak: structures({ n: 4, k: 0.25-0.35, minGap: 10, maxGap: 40 }) + stairs + 3-5 px windows
  let peakX = mx, peakY = 1e9;
  for (let x = mx - 80; x <= mx + 80; x += 6) {
    const y = backTop(x);
    if (y < peakY) { peakY = y; peakX = x; }
  }
  const mon = structures(r, { x0: peakX - 96, x1: peakX + 128, baseY: backTop, k: 0.31, n: 4, minGap: 10, maxGap: 40 });
  const mBodies: Shape[] = mon.map((s) => s.body);
  const mHoles: Poly[] = mon.flatMap((s) => s.holes);
  // Connecting terrace wall + flanking stairs
  const rw = ruinWall(r, peakX - 66, backTop(peakX - 40) + 16, 134, 24);
  mBodies.push(rw.body);
  mHoles.push(...rw.holes);
  mBodies.push(
    [stairs(peakX + 54, backTop(peakX + 68) - 2, 56, 30, 10, -1)],
    [stairs(peakX - 118, backTop(peakX - 90) + 6, 52, 26, 9, 1)],
  );
  // 3-5 px window holes, varied gaps
  let wx = peakX - 58;
  for (let i = 0; i < 6; i++) {
    const ww = r.range(3, 5);
    mHoles.push(rect(wx, backTop(wx) + r.range(18, 28), ww, ww * r.range(1.2, 1.6)));
    wx += r.range(13, 28);
  }
  out.push(paper(union(...mBodies), P["gr-600"]!, B.far, c.sun, OUT_CTX, { holes: mHoles, noInner: true }));
  return layer("peaks-far" + c.sfx, 2, ...out);
}

/* ---------- 3: cloud-sea (4 graphite tiers gr-200/300/500/700, 3+ curl sizes, varied gaps) ---------- */
function seaTier(c: Cfg, i: number): Frag {
  const r = R(c.s + 40 + i);
  const crest = c.portrait ? [670, 712, 755, 798] : [610, 650, 696, 742];
  const base = c.portrait ? 1050 : 980;
  const xEnd = c.portrait ? c.W + 100 : 1260; // desktop stops 220px past cavern-wall edge (x=1040)
  const cy = crest[i]!;
  const fills = [P["gr-200"]!, P["gr-300"]!, P["gr-500"]!, P["gr-700"]!];
  const parts: (Poly | Shape)[] = [rect(-80, cy + 36, xEnd + 80, base - cy - 36)];
  for (let x = -70; x < xEnd + 60;) {
    const cw = r.range(220, 325), ch = r.range(72, 108);
    parts.push(cloudC(r, x, cy + r.range(-4, 4), cw, ch));
    x += r.range(115, 190);
  }
  // Crest curls in 3+ distinct size classes with varied gaps (D11)
  const sizeClasses: [number, number, number, number][] = [
    [9, 12, 4, 5.2], [15, 20, 5.8, 7.4], [24, 33, 8.2, 10.6],
  ];
  const curls: Poly[] = [];
  let cx = -30 + r.range(10, 50), prevCls = -1, prevGap = 0;
  while (cx < xEnd - 40) {
    let cls = r.int(0, 2);
    if (cls === prevCls) cls = (cls + 1 + r.int(0, 1)) % 3;
    prevCls = cls;
    const [rx0, rx1, ry0, ry1] = sizeClasses[cls]!;
    curls.push(ellip(cx, cy + r.range(28, 52), r.range(rx0, rx1), r.range(ry0, ry1), 10));
    let gap = r.range(48, 145);
    for (let t = 0; t < 5 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.14; t++) gap = r.range(48, 145);
    prevGap = gap;
    cx += gap;
  }
  return paper(union(...parts), fills[i]!, i < 2 ? B.far : B.mid, c.sun, OUT_CTX, { holes: curls, noInner: i < 2 });
}

function seaExtra(c: Cfg): Frag[] {
  const r = R(c.s + 48), out: Frag[] = [];
  const base = c.portrait ? 1050 : 980;
  const xEnd = c.portrait ? c.W + 100 : 1260;
  const ys = c.portrait ? [842, 890] : [800, 846];
  const fills = [cm("gr-500", "gr-600", 0.55), P["gr-700"]!];
  ys.forEach((cy, i) => {
    const parts: (Poly | Shape)[] = [rect(-80, cy + 34, xEnd + 80, base - cy - 34)];
    for (let x = -70; x < xEnd + 60;) {
      parts.push(cloudC(r, x, cy, r.range(190, 275), r.range(54, 76)));
      x += r.range(95, 165);
    }
    const curls: Poly[] = [];
    let cx = -20 + r.range(20, 60), prevCls = -1;
    while (cx < xEnd - 40) {
      const cls = (prevCls + 1 + r.int(0, 1)) % 3;
      prevCls = cls;
      const rx = cls === 0 ? r.range(8, 11) : cls === 1 ? r.range(14, 19) : r.range(22, 29);
      curls.push(ellip(cx, cy + r.range(24, 40), rx, rx * r.range(0.32, 0.42), 10));
      cx += r.range(58, 155);
    }
    out.push(paper(union(...parts), fills[i]!, B.mid, c.sun, OUT_CTX, { holes: curls }));
  });
  return out;
}

const cloudSea = (c: Cfg): Layer => layer("cloud-sea" + c.sfx, 3, ...[0, 1, 2, 3].map((i) => seaTier(c, i)));

/* ---------- 4: peaks-mid (ridgeH A0 40 L0 180 + structures + 2 varied bridges + 30 pines) ---------- */
function peaksMid(c: Cfg): Layer {
  const r = R(c.s + 5), out: Frag[] = [];
  // Positioned so exit aperture (760, 520) desktop / (540, 560) portrait sits in a wide open saddle!
  const peaks: { cx: number; ap: number; sl: number }[] = c.portrait
    ? [{ cx: 185, ap: 455, sl: 1.55 }, { cx: 385, ap: 370, sl: 1.6 }, { cx: 815, ap: 395, sl: 1.55 }]
    : [{ cx: 170, ap: 375, sl: 1.55 }, { cx: 510, ap: 295, sl: 1.55 }, { cx: 920, ap: 345, sl: 1.55 }];
  const base = c.portrait ? 825 : 765;

  // Build each peak polygon from ridgeH(A0 40, L0 180) modulated over its mountain cone.
  const polys: Poly[] = [];
  const fns: ((x: number) => number)[] = [];
  peaks.forEach((p, i) => {
    const hw = (base - p.ap) / p.sl;
    const raw = ridgeH(p.cx - hw, p.cx + hw, 0, base, 40, 180, c.s + 51 + i * 11, 8);
    const shaped: Poly = [
      ...raw.slice(0, -2).map(([x, dy]): Pt => {
        const cone = p.ap + Math.abs(x - p.cx) * p.sl;
        // Taper harmonic displacement gently right at the summit and base so peaks stay crisp
        const t = Math.min(1, Math.max(0, 1 - Math.abs(x - p.cx) / hw));
        const y = Math.min(base, cone + dy * (0.45 + 0.55 * t));
        return [x, y];
      }),
      [p.cx + hw, base], [p.cx - hw, base],
    ];
    polys.push(shaped);
    fns.push(topOf(shaped));
  });

  const wins: Poly[] = [], temples: Shape[] = [], tholes: Poly[] = [], pines: Shape[] = [];
  peaks.forEach((p, i) => {
    const poly = polys[i]!, f = fns[i]!, hw = (base - p.ap) / p.sl;
    out.push(...tiers(poly, [BIG], [P["gr-600"]!, P["gr-400"]!, cm("gr-400", "gr-500", 0.5)], 10, B.mid, c.sun, OUT_CTX));
    const inn = offset(poly, -14);
    variedStrata(r, p.cx - hw, p.cx + hw, p.ap + 55, base, 5, c.s + 500 + i * 20).forEach((s, b) => {
      const fill = b % 2 ? cm("gr-500", "gr-400", 0.35) : cm("gr-600", "gr-500", 0.4);
      out.push(sheet(intersect(s, inn), fill, {
        shadow: { dx: 0, dy: 5, blur: 6, opacity: 0.22, color: P["sh-gr"]! },
        edge: { light: [0, -1], width: 1.5, color: mix(fill, P["gr-200"]!, 0.3) },
      }));
    });
    // Varied dark windows (graphite gr-700/gr-800)
    const wy = [0.22, 0.42, 0.62, 0.78].map((u) => p.ap + (base - p.ap) * u);
    const fw = faceWindows(r, p.cx - hw * 0.6, p.cx + hw * 0.6, wy, 14, (x, y) => pointInShape(inn, x, y) && y < base - 45);
    wins.push(...fw.wins);
    // Temple terraces via structures({ k: 0.5-0.7, minGap: 20, maxGap: 90 })
    const st = structures(r, {
      x0: p.cx - hw * 0.56, x1: p.cx + hw * 0.56,
      baseY: (x) => f(x) + 12,
      k: r.range(0.5, 0.68), n: 3, minGap: 20, maxGap: 90,
    });
    for (const s of st) { temples.push(s.body); tholes.push(...s.holes); }
    // 10 pines per peak (30 total) in clusters of 1-4
    pines.push(...pineClusters(r, p.cx - hw * 0.68, p.cx + hw * 0.68, (x) => f(x) + r.range(18, 95), 10, 14, 32, 30));
  });

  out.push(plain(union(...wins), P["gr-800"]!));
  out.push(paper(union(...temples), P["gr-400"]!, B.mid, c.sun, OUT_CTX, { holes: tholes }));
  out.push(sheet(union(...pines), P["gr-700"]!, { shadow: { dx: 3, dy: 3, blur: 4, opacity: 0.25, color: P["sh-gr"]! } }));

  // Two bridges of DIFFERENT spans across the two saddles, with varied 10-20 px arches
  const br: Shape[] = [];
  const bridgeTargets: { minSp: number; maxSp: number; yLo: number; yHi: number }[] = c.portrait
    ? [{ minSp: 54, maxSp: 88, yLo: 530, yHi: 615 }, { minSp: 120, maxSp: 175, yLo: 615, yHi: 660 }]
    : [{ minSp: 72, maxSp: 102, yLo: 485, yHi: 555 }, { minSp: 130, maxSp: 185, yLo: 570, yHi: 610 }];
  ([[0, 1], [1, 2]] as [number, number][]).forEach(([a, b2], idx) => {
    const fa = fns[a]!, fb = fns[b2]!, A = peaks[a]!, Bp = peaks[b2]!;
    const { minSp, maxSp, yLo, yHi } = bridgeTargets[idx]!;
    const sx = (A.cx + Bp.cx) / 2;
    let yy = (yLo + yHi) / 2, xa = sx - minSp / 2, xb = sx + minSp / 2;
    for (let y = yLo; y <= yHi; y += 3) {
      let lx = A.cx; while (lx < sx && fa(lx) < y) lx += 2;
      let rx = Bp.cx; while (rx > sx && fb(rx) < y) rx -= 2;
      if (rx - lx >= minSp && rx - lx <= maxSp) { yy = y; xa = lx; xb = rx; break; }
    }
    br.push(variedBridge(r, xa - 10, xb + 10, yy, 6.5));
  });
  out.push(paper(union(...br), P["gr-700"]!, B.mid, c.sun, OUT_CTX));
  // Front cloud-sea tiers overlap the bases of peaks-mid
  out.push(seaTier(c, 2), seaTier(c, 3), ...seaExtra(c));
  return layer("peaks-mid" + c.sfx, 4, ...out);
}

/* ---------- 5-7: atmosphere (graphite outside, static) ---------- */
const mistLayer = (): Layer => layer(
  "mist", 5,
  mist(490, 560, 1020, 145, P["gr-200"]!, 0.22),
  mist(490, 760, 1020, 145, P["gr-200"]!, 0.22),
);

function seamLight(c: Cfg): Layer {
  const r = R(c.s + 6), [sx, sy] = c.sun, o = c.op;
  // Start slightly below flap apex so the crack never pokes above the summit;
  // Portrait: seam crack ends at y 880 so the leader corridor (y 900-1056) stays dark!
  const yStart = o.y0 + 10;
  const yEnd = c.portrait ? 880 : o.y1 + 6;
  const h = yEnd - yStart;
  const crack = cut(rect(o.seam - 7, yStart, 14, h), r, 1.2, 40);
  const halo = cut(rect(o.seam - 20, yStart, 40, h), r, 1.5, 40);
  const core = cut(rect(o.seam - 4, yStart, 8, h), r, 0.6, 40);
  // Shafts strictly 0.12-0.25, ending before x 1040 (desktop) and above y 880 (portrait)
  const angs = [-30, -14, 0, 10, 20];
  const ops = [0.14, 0.21, 0.24, 0.18, 0.13];
  const lens = [250, 280, 265, 275, 240];
  return layer(
    "seam-light" + c.sfx, 6,
    plain(halo, P["gr-200"]!, 0.22),
    plain(crack, P["gr-200"]!, 0.9),
    plain(core, P["gr-100"]!, 0.9),
    ...angs.map((a, i) => shaft(sx, sy, 32, 80, lens[i]!, a, P["gr-200"]!, ops[i]!)),
  );
}

const glowLayer = (): Layer => layer("seam-glow", 7, glow(760, 520, 460, P["gr-200"]!, { opacity: 0.55, core: P["gr-100"]! }));

/* ---------- 8-9: hero flaps (ember cave + harmonic outline + crease hatch band) ---------- */
function flap(c: Cfg, left: boolean): Layer {
  const r = R(c.s + (left ? 8 : 9)), o = c.op, seam = o.seam;
  const xa = left ? o.x0 - 4 : seam + 1.5;
  const xb = left ? seam - 1.5 : o.x1 + 4;
  const yb = o.y1 + 10;
  const apex = o.y0 + 6;
  const slope = (o.edgeTop - apex) / (seam - o.x0);
  const topYBase = (x: number) => apex + Math.abs(x - seam) * slope;

  // Harmonic top outline (A0 6, L0 220), straight seam edge
  const nCtrl = 7;
  const ctrl: Pt[] = [];
  for (let i = 0; i <= nCtrl; i++) {
    const t = i / nCtrl;
    const x = xa + (xb - xa) * t;
    const sag = Math.sin(Math.PI * t) * (left ? -10 : -8);
    ctrl.push([x, topYBase(x) + sag]);
  }
  const topPts = harmonic(ctrl, c.s + (left ? 81 : 91), 6, 220, 45, 6);
  const topFn = topOf([...topPts, [xb, yb], [xa, yb]]);

  // Portrait: flaps touch at x = seam below y 880 so the leader corridor stays dark
  let poly: Poly;
  if (c.portrait) {
    poly = left
      ? [...topPts, [seam - 1.5, 880], [seam, 880], [seam, yb], [xa, yb]]
      : [...topPts, [xb, yb], [seam, yb], [seam, 880], [seam + 1.5, 880]];
  } else {
    poly = [...topPts, [xb, yb], [xa, yb]];
  }

  // Exact clip shape keeps hinge origin 0% / 100% locked to opening edges while leaving the 3px seam crack clear of shadow!
  const clipX0 = left ? o.x0 : seam;
  const clipX1 = left ? seam : o.x1;
  const clipRect = rect(clipX0, 60, clipX1 - clipX0, o.y1 + 12 - 60);
  const seamClip: Shape = c.portrait
    ? [left
      ? [[o.x0, 60], [seam - 1.5, 60], [seam - 1.5, 880], [seam, 880], [seam, o.y1 + 12], [o.x0, o.y1 + 12]]
      : [[seam + 1.5, 60], [o.x1, 60], [o.x1, o.y1 + 12], [seam, o.y1 + 12], [seam, 880], [seam + 1.5, 880]]]
    : [rect(left ? o.x0 : seam + 1.5, 60, (left ? seam - 1.5 - o.x0 : o.x1 - (seam + 1.5)), o.y1 + 12 - 60)];

  const out: Frag[] = [];
  // Flap tiers override (bible/brief): em-900, em-800, mix(em-800, em-700, .5), em-700 (all C2!)
  const fills = [P["em-900"]!, P["em-800"]!, cm("em-800", "em-700", 0.5), P["em-700"]!];
  const flapRm = left ? 0.35 : 0.25;
  out.push(...tiers(poly, clipRect, fills, 14, B.hero, c.sun, CAVE_CTX, { rm: flapRm }));

  // Strata folds inside the flap (all C2 ember)
  const inn = offset(poly, -24);
  const strataFills = [P["em-900"]!, cm("em-900", "em-800", 0.5), P["em-800"]!, cm("em-800", "em-700", 0.5), P["em-700"]!];
  variedStrata(r, xa, xb, o.y0 + 75, yb + 30, 7, c.s + (left ? 820 : 920)).forEach((s, b) => {
    const f = strataFills[b % strataFills.length]!;
    out.push(sheet(intersect(s, inn), f, {
      shadow: { dx: 0, dy: 6, blur: 8, opacity: 0.28, color: P["sh-em"]! },
      edge: { light: [left ? 0.4 : -0.4, -1], width: 1.8, color: mix(f, P["em-500"]!, 0.25) },
    }));
  });

  // Safe horizontal span for face details (clear of the crease hatch band!)
  const bandX0 = left ? seam - c.creaseW : seam;
  const bandX1 = left ? seam : seam + c.creaseW;
  const detX0 = left ? o.x0 + 26 : bandX1 + 22;
  const detX1 = left ? bandX0 - 22 : o.x1 - 26;

  // 14 carved niches in 3 distinct sizes (D11), clear of crease band
  const nicheSizes: [number, number][] = [[11, 22], [17, 34], [24, 46]];
  const frames: Poly[] = [], niches: Poly[] = [];
  const placedN: [number, number, number][] = [];
  for (let k = 0, tries = 0; k < 14 && tries < 600; tries++) {
    const x = r.range(detX0 + 12, detX1 - 12);
    const y = r.range(topFn(x) + 85, o.y1 - 80);
    // Keep desktop leader corridor (x 790-1060, y 780-880) quiet
    if (!c.portrait && !left && x > 785 && y > 760) continue;
    if (placedN.some(([px, py]) => Math.hypot(px - x, py - y) < 58)) continue;
    let cls = k % 3;
    const nearest = placedN.reduce((best, p) => (Math.hypot(p[0] - x, p[1] - y) < best.d ? { d: Math.hypot(p[0] - x, p[1] - y), c: p[2] } : best), { d: 1e9, c: -1 });
    if (nearest.c === cls) cls = (cls + 1) % 3;
    const [nw, nh] = nicheSizes[cls]!;
    const w = nw * r.range(0.92, 1.08), h = nh * r.range(0.92, 1.08);
    frames.push(arch(r, x, y + 4, w + 8, h + 7, 0.3));
    niches.push(arch(r, x, y, w, h, 0.3));
    placedN.push([x, y, cls]);
    k++;
  }
  out.push(paper(union(...frames), P["em-700"]!, B.mid, c.sun, CAVE_CTX, { rm: 0.25, shadow: { dx: 1, dy: 2, blur: 3, opacity: 0.3 }, noInner: true }));
  out.push(plain(union(...niches), P["em-950"]!));

  // 20 windows per pilot faceDetail (85% 3-8 px, 15% 9-13 px, gaps 12-46 px, >= 25% skipped)
  const winYs = Array.from({ length: 8 }, (_, i) => o.y0 + 110 + i * ((o.y1 - o.y0 - 150) / 7));
  const fw = faceWindows(r, detX0, detX1, winYs, 20, (x, y) => {
    if (!pointInShape(inn, x, y) || y < topFn(x) + 42) return false;
    if (!c.portrait && !left && x > 785 && y > 770) return false;
    return !placedN.some(([px, py]) => Math.hypot(px - x, py - y) < 34);
  });
  if (fw.frames.length) out.push(plain(union(...fw.frames), P["em-900"]!));
  if (fw.wins.length) out.push(plain(union(...fw.wins), P["em-950"]!));

  // Zig-zag stairs run kept (placed clear of crease band and desktop leader corridor)
  const sw = r.range(82, 98);
  const sx = left ? detX0 + 18 : Math.min(detX1 - sw - 20, 860);
  const stBaseY = !c.portrait && !left ? 740 : o.y1 - 24;
  const flights: Poly[] = [];
  for (let k = 0; k < 4; k++) {
    const fwK = sw * r.range(0.9, 1.1);
    flights.push(stairs(sx + (k % 2 ? 6 : -6), stBaseY - (k + 1) * 44, fwK, 44, r.int(8, 12), k % 2 ? -1 : 1));
  }
  out.push(paper(union(...flights), P["em-700"]!, B.mid, c.sun, CAVE_CTX, { rm: 0.3, noInner: true }));

  // Hanging vines of varied length and varied spacing
  const vines: Shape[] = [];
  let vx = detX0 + r.range(8, 28), prevVL = 0;
  for (let i = 0; i < 8 && vx < detX1 - 10; i++) {
    let vl = r.range(48, 155);
    for (let t = 0; t < 5 && prevVL && Math.abs(vl - prevVL) / prevVL < 0.16; t++) vl = r.range(48, 155);
    prevVL = vl;
    vines.push(vine(r, vx, topFn(vx) + 6, vl, r.range(7, 13)));
    vx += r.range(30, 72);
  }
  if (vines.length) out.push(plain(union(...vines), P["em-950"]!));

  // Crease hatch band (bible sec 3.3 + Direction C brief):
  // Desktop: inner-flap-l x 736-760, inner-flap-r x 760-784, y 120-900
  // Portrait: inner-flap-l-p x 512-540, inner-flap-r-p x 540-568, y 160-1000
  // Fill em-800, hatch em-500 angle 45 (gap 9/12, width 1.6/2), ONE em-300 edge 2/2.4 px on flap-side long edge only!
  const stripRect = rect(bandX0, o.y0, c.creaseW, o.y1 - o.y0);
  const bandShape = intersect(poly, stripRect);
  out.push(plain(bandShape, P["em-800"]!));
  out.push(hatch(bandShape, {
    color: P["em-500"]!,
    angle: 45,
    gap: c.portrait ? 12 : 9,
    width: c.portrait ? 2 : 1.6,
  }));
  const edgeX = left ? bandX0 : bandX1;
  const edgeW = c.portrait ? 2.4 : 2;
  const edgeY0 = Math.max(o.y0, topFn(edgeX));
  const edgeY1 = o.y1;
  const creaseEdge: Frag = {
    svg: `<path d="M${edgeX.toFixed(1)} ${edgeY0.toFixed(1)}L${edgeX.toFixed(1)} ${edgeY1.toFixed(1)}" fill="none" stroke="${P["em-300"]}" stroke-width="${edgeW}" stroke-linecap="round"/>`,
    x0: edgeX - edgeW, y0: edgeY0 - edgeW, x1: edgeX + edgeW, y1: edgeY1 + edgeW,
  };
  out.push(creaseEdge);

  const id = (left ? "inner-flap-l" : "inner-flap-r") + c.sfx;
  return layer(id, left ? 8 : 9, clipAll(out, seamClip));
}

/* ---------- 10: inner-base (ember C2, seals bottom of flaps so leader corridors stay dark) ---------- */
function innerBase(c: Cfg): Layer {
  const r = R(c.s + 10), out: Frag[] = [];
  // Top lip overlaps flap bottom (y 900 desktop / y 1000 portrait) so no sky gap leaks into leader corridors
  const prof: Pt[] = c.portrait
    ? [[-60, 1020], [120, 992], [320, 982], [540, 988], [760, 982], [960, 994], [1140, 1018]]
    : [[-60, 960], [260, 945], [340, 898], [520, 888], [740, 896], [960, 896], [1120, 902], [1300, 916]];
  const x0 = -60, x1 = c.portrait ? 1140 : 1300, base = c.portrait ? 1990 : 1150;
  const topPts = harmonic(prof, c.s + 61, 12, 130, 0, 8);
  const poly: Poly = [...topPts, [x1, base], [x0, base]];
  const top = topOf(poly);

  out.push(...tiers(poly, [BIG], [RAMP[0]!, RAMP[2]!, RAMP[3]!], 12, B.near, c.sun, CAVE_CTX, { rm: 0.25 }));
  const inn = offset(poly, -26);
  const nb = c.portrait ? 8 : 3;
  const bands = variedStrata(r, x0, x1, top(540) + 32, base, nb, c.s + 640);
  bands.forEach((s, b) => {
    const k = SEQ[b % SEQ.length]!;
    out.push(sheet(intersect(s, inn), RAMP[k]!, {
      shadow: { dx: 0, dy: 6, blur: 8, opacity: 0.28, color: P["sh-em"]! },
      edge: { light: [0, -1], width: 1.5, color: mix(RAMP[k]!, P["em-500"]!, 0.22) },
    }));
  });

  // Varied faceDetail windows & ruin walls in ember C2
  const winYs = Array.from({ length: c.portrait ? 11 : 4 }, (_, i) => top(540) + 52 + i * (c.portrait ? 78 : 42));
  const fw = faceWindows(r, x0 + 30, x1 - 30, winYs, c.portrait ? 110 : 40, (x, y) => pointInShape(inn, x, y));
  if (fw.wins.length) out.push(plain(union(...fw.wins), RAMP[0]!));

  const rwBodies: Shape[] = [], rwHoles: Poly[] = [];
  const rwRows = c.portrait ? [1070, 1185, 1320, 1490, 1680] : [945, 1020];
  for (const ry of rwRows) {
    let rx = x0 + r.range(40, 130);
    while (rx < x1 - 200) {
      const rw = ruinWall(r, rx, ry + r.range(-10, 12), r.range(95, 185), r.range(30, 54));
      rwBodies.push(rw.body);
      rwHoles.push(...rw.holes);
      rx += r.range(260, 460);
    }
  }
  if (rwBodies.length) out.push(paper(intersect(union(...rwBodies), inn), RAMP[1]!, B.mid, c.sun, CAVE_CTX, { holes: rwHoles, rm: 0.25, noInner: true }));

  // Broken descending stair, varied boulders, cracks, ferns & roots (all C2)
  const stx = c.portrait ? 415 : 425;
  const stl: Poly[] = [
    stairs(stx, top(stx + 40) - 4, 185, 42, 13, -1),
    stairs(stx + 95, top(stx + 120) + 20, 155, 34, 11, 1),
  ];
  out.push(paper(union(...stl), RAMP[4]!, B.mid, c.sun, CAVE_CTX, { rm: 0.25, noInner: true }));

  const boul = scatter(r, { x0: 40, y0: 0, x1: x1 - 120, y1: 1 }, 10, (x) =>
    cut(ellip(x, top(x) + 8, r.range(22, 48), r.range(12, 24), 10), r, 2, 14), 95);
  out.push(paper(boul, RAMP[3]!, B.near, c.sun, CAVE_CTX, { rm: 0.25, noInner: true }));

  const cr = Array.from({ length: c.portrait ? 34 : 12 }, () => {
    const x = r.range(x0 + 30, x1 - 30), y = top(x) + r.range(45, c.portrait ? 780 : 165);
    const l = r.range(24, 68), a = r.range(1.1, 2.0), cc = Math.cos(a), ss = Math.sin(a);
    return ([[-1.7, -l / 2], [1.7, -l / 2], [1.7, l / 2], [-1.7, l / 2]] as Pt[]).map(([px, py]): Pt => [x + px * cc - py * ss, y + px * ss + py * cc]);
  });
  out.push(plain(union(...cr), RAMP[0]!));

  // Ferns & roots along the lip in small varied clusters
  const veg: Shape[] = [];
  let fx = x0 + 35, prevFh = 0;
  const fn = c.portrait ? 22 : 18;
  for (let i = 0; i < fn && fx < x1 - 40; i++) {
    let fh = r.range(24, 54);
    for (let t = 0; t < 5 && prevFh && Math.abs(fh - prevFh) / prevFh < 0.16; t++) fh = r.range(24, 54);
    prevFh = fh;
    veg.push(fern(r, fx, top(fx) + 3, fh, r.range(-0.65, 0.65)));
    fx += r.range(28, 92);
  }
  for (let i = 0; i < (c.portrait ? 11 : 9); i++) {
    const rx = r.range(x0 + 40, x1 - 40);
    veg.push(roots(r, rx, top(rx) + 8, r.range(22, 34), r.range(42, 105), r.int(3, 5), 1));
  }
  out.push(plain(union(...veg), RAMP[0]!));
  return layer("inner-base" + c.sfx, 10, ...out);
}

/* ---------- 11: ruin-arch (ember callback to b4; portrait below y 1056 in em-700/C2 only) ---------- */
function ruinArch(c: Cfg): Layer {
  const r = R(c.s + 11), out: Frag[] = [];
  const cx = c.portrait ? 170 : 262, w = c.portrait ? 180 : 210, h = 520, base = c.portrait ? 1200 : 982;
  const outer = arch(r, cx, base, w, h, 1.5), hole = arch(r, cx, base + 2, w - 84, h - 64, 1.2);
  // Varied slits along the arch jambs (D11)
  const slits: Poly[] = [];
  for (const side of [-1, 1]) {
    let sy = base - 34;
    while (sy > base - h + 95) {
      const sw = r.range(12, 24);
      const sx = side < 0 ? cx - w / 2 + r.range(5, 14) : cx + w / 2 - r.range(5, 14) - sw;
      slits.push(rect(sx, sy, sw, 3.2));
      sy -= r.range(30, 56);
    }
  }
  const frame = difference(outer, hole);
  const fills = [P["em-900"]!, P["em-700"]!, P["em-500"]!];
  const archTiers: Shape[] = [];
  let cur: Shape = frame;
  for (let i = 0; i < 3; i++) { archTiers.push(cur); cur = offset(cur, -8); }
  archTiers.forEach((t, i) => {
    let s: Shape = t;
    // Portrait calm zone below y 1056: em-500 tier stays above y 1056 so below 1056 is em-700 / em-900 only
    if (c.portrait && i === 2) s = intersect(t, rect(-100, -100, 1500, 1056 + 100));
    if (s.length) {
      out.push(paper(s, fills[i]!, i ? { ...B.near, off: 8, blur: 9 } : B.near, c.sun, CAVE_CTX, {
        holes: i === 2 ? slits : undefined,
        rm: c.portrait && i < 2 ? 0.25 : 0.45,
      }));
    }
  });
  const lw = ruinWall(r, cx - w / 2 - 70, base + 2, 90, 88), rw = ruinWall(r, cx + w / 2 - 10, base + 2, 118, 68);
  out.push(paper(union(lw.body, rw.body), P["em-700"]!, B.near, c.sun, CAVE_CTX, { holes: [...lw.holes, ...rw.holes], rm: 0.25 }));
  const apexY = base - h;
  out.push(plain(union(
    roots(r, cx, apexY + 70, w - 110, 120, 7, 1),
    roots(r, cx - w / 2 + 20, apexY + 150, 30, 150, 3, 1),
    vine(r, cx + w / 2 - 30, apexY + 90, 160, 10),
  ), P["em-900"]!));
  const fr: Shape[] = [];
  let fx = cx - w / 2 - 44, prevH = 0;
  for (let i = 0; i < 6; i++) {
    let fh = r.range(26, 56);
    if (prevH && Math.abs(fh - prevH) / prevH < 0.16) fh = r.range(26, 56);
    prevH = fh;
    fr.push(fern(r, fx, base + 4, fh, r.range(-0.6, 0.6)));
    fx += r.range(36, 70);
  }
  out.push(plain(union(...fr), P["em-950"]!));
  return layer("ruin-arch" + c.sfx, 11, ...out);
}

/* ---------- 12: cavern-wall (ember C2 calm zone, 8 varied strata, galleries w/ faceDetail windows) ---------- */
function wallDetail(
  r: Rng, sil: Shape, bx: { x0: number; x1: number; y0: number; y1: number },
  o: { bands: number; gal: number[]; winMax: number; stairsN: number; rootsN: number; seed: number },
): Frag[] {
  const out: Frag[] = [], inn = offset(sil, -32);
  // Varied-height strata bands (all C2 ember, rim mix 0.25)
  variedStrata(r, bx.x0, bx.x1, bx.y0, bx.y1, o.bands, o.seed).forEach((s, i) => {
    const f = RAMP[SEQ[i % SEQ.length]!]!;
    out.push(sheet(intersect(s, inn), f, {
      shadow: { dx: 0, dy: 6, blur: 8, opacity: 0.25, color: P["sh-em"]! },
      edge: { light: [-1, 0], width: 1.5, color: mix(f, P["em-500"]!, 0.25) },
    }));
  });

  // Carved galleries: varied column widths/heights/broken states & gaps (D11), plus faceDetail windows
  const recess: Shape[] = [], cols: Shape[] = [], galWins: Poly[] = [], galFrames: Poly[] = [];
  o.gal.forEach((gy) => {
    const gx0 = bx.x0 + 68, gx1 = bx.x1 - 68;
    const gh = r.range(68, 92);
    const rec = intersect(cut(rect(gx0, gy, gx1 - gx0, gh), r, 1.5, 34), inn);
    recess.push(rec);
    // Varied columns (differing width, broken state, and gap)
    let x = gx0 + r.range(14, 34), prevGap = 0, prevW = 0;
    while (x < gx1 - 24) {
      if (r() > 0.22) {
        let cw = r.range(9, 17);
        for (let t = 0; t < 5 && prevW && Math.abs(cw - prevW) / prevW < 0.16; t++) cw = r.range(9, 17);
        prevW = cw;
        const broken = r() < 0.32;
        cols.push(column(r, x, gy + gh, cw, gh * r.range(0.86, 0.98), broken));
      }
      let gap = r.range(36, 86);
      for (let t = 0; t < 5 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.14; t++) gap = r.range(36, 86);
      prevGap = gap;
      x += gap;
    }
    const gfw = faceWindows(r, gx0 + 14, gx1 - 14, [gy + gh * 0.45, gy + gh * 0.82], 24, (wx, wy) => pointInShape(inn, wx, wy));
    galWins.push(...gfw.wins);
    galFrames.push(...gfw.frames);
  });
  if (recess.length) {
    out.push(sheet(union(...recess), RAMP[1]!, {
      shadow: { dx: 0, dy: 4, blur: 6, opacity: 0.3, color: P["sh-em"]! },
      inner: { blur: 6, opacity: 0.4, color: P["sh-em"]! },
    }));
  }
  if (galFrames.length) out.push(plain(union(...galFrames), RAMP[2]!));
  if (galWins.length) out.push(plain(union(...galWins), P["em-950"]!));
  if (cols.length) out.push(plain(intersect(union(...cols), inn), RAMP[3]!));

  // Stair flights (C2)
  const sc: Poly[] = [];
  for (let i = 0; i < o.stairsN; i++) {
    const x = r.range(bx.x0 + 80, bx.x1 - 220), y = r.range(bx.y0 + 160, bx.y1 - 160);
    sc.push(stairs(x, y, r.range(110, 145), r.range(64, 82), r.int(12, 16), i % 2 ? -1 : 1));
  }
  if (sc.length) {
    out.push(sheet(intersect(union(...sc), inn), RAMP[4]!, {
      shadow: { dx: 0, dy: 5, blur: 6, opacity: 0.25, color: P["sh-em"]! },
      edge: { light: [-1, -1], width: 1.5, color: mix(RAMP[4]!, P["em-500"]!, 0.25) },
    }));
  }

  // Scattered faceDetail windows across wall face (all em-950)
  const wyRows = Array.from({ length: 8 }, (_, i) => bx.y0 + 45 + i * ((bx.y1 - bx.y0 - 90) / 7));
  const wfw = faceWindows(r, bx.x0 + 36, bx.x1 - 36, wyRows, o.winMax, (wx, wy) => pointInShape(inn, wx, wy));
  if (wfw.wins.length) out.push(plain(union(...wfw.wins), P["em-950"]!));

  // Hanging roots of varied lengths
  const rt: Shape[] = [];
  for (let i = 0; i < o.rootsN; i++) {
    rt.push(roots(r, r.range(bx.x0 + 30, bx.x1 - 30), r.range(bx.y0, bx.y1 - 200), r.range(18, 30), r.range(65, 175), r.int(3, 5), 1));
  }
  if (rt.length) out.push(plain(intersect(union(...rt), inn), P["em-950"]!));
  return out;
}

function cavernWall(c: Cfg): Layer {
  const r = R(c.s + 12), out: Frag[] = [];
  if (!c.portrait) {
    // Harmonic jagged inner edge facing the opening (near band A0 22, L0 135)
    const ctrl: Pt[] = [[1042, -60], [1036, 180], [1048, 420], [1034, 680], [1046, 920], [1040, 1140]];
    const edge = harmonic(ctrl, 712, 22, 135, 0, 8);
    const sil = union([[2100, -60], ...edge, [2100, 1140]] as Poly);
    out.push(...tiers(sil, [BIG], [RAMP[0]!, RAMP[2]!, RAMP[3]!], 16, B.near, c.sun, CAVE_CTX, { rm: 0.25 }));
    out.push(...wallDetail(r, sil, { x0: 1000, x1: 2100, y0: 80, y1: 1100 }, { bands: 8, gal: [200, 470, 740], winMax: 32, stairsN: 2, rootsN: 10, seed: 720 }));
    return layer("cavern-wall", 12, ...out);
  }
  const edgeL = harmonic([[124, -60], [118, 420], [130, 880], [122, 1350], [126, 2000]], 812, 18, 135, 0, 8);
  const edgeR = harmonic([[956, -60], [962, 420], [950, 880], [958, 1350], [954, 2000]], 813, 18, 135, 0, 8);
  const lowerEdge = harmonic([[-60, 1300], [260, 1288], [540, 1312], [820, 1290], [1140, 1304]], 814, 22, 140, 0, 8);
  const sil = union(
    [[-200, -60], ...edgeL, [-200, 2000]] as Poly,
    [[1300, -60], ...edgeR, [1300, 2000]] as Poly,
    [...lowerEdge, [1140, 2000], [-60, 2000]] as Poly,
  );
  out.push(...tiers(sil, [BIG], [RAMP[0]!, RAMP[2]!, RAMP[3]!], 16, B.near, c.sun, CAVE_CTX, { rm: 0.25 }));
  out.push(...wallDetail(r, sil, { x0: -60, x1: 1140, y0: 1340, y1: 1960 }, { bands: 6, gal: [1400, 1630, 1850], winMax: 36, stairsN: 3, rootsN: 12, seed: 820 }));
  out.push(...wallDetail(r, intersect(sil, rect(-300, -100, 440, 1450)), { x0: -60, x1: 130, y0: 200, y1: 1300 }, { bands: 6, gal: [], winMax: 14, stairsN: 0, rootsN: 6, seed: 840 }));
  out.push(...wallDetail(r, intersect(sil, rect(940, -100, 400, 1450)), { x0: 950, x1: 1140, y0: 200, y1: 1300 }, { bands: 6, gal: [], winMax: 14, stairsN: 0, rootsN: 6, seed: 860 }));
  return layer("cavern-wall-p", 12, ...out);
}

/* ---------- 13: dust (static, <= 40 em-200 specks 2-3 px, none in leader corridors) ---------- */
function dustLayer(c: Cfg): Layer {
  const r = R(c.s + 7), o = c.op;
  const reg = c.portrait
    ? { x0: o.x0 + 24, y0: o.y0 + 30, x1: o.x1 - 24, y1: 868 } // strictly above portrait leader corridor y 900-1056
    : { x0: o.x0 + 20, y0: o.y0 + 30, x1: 1030, y1: o.y1 - 30 };
  const inCorridor = (x: number, y: number) => (!c.portrait && x >= 775 && y >= 765) || (c.portrait && y >= 875);
  const mkGroup = (n: number, op: number): Frag => {
    const pts: Pt[] = [], shapes: Poly[] = [];
    for (let tries = 0; pts.length < n && tries < 800; tries++) {
      const x = r.range(reg.x0, reg.x1), y = r.range(reg.y0, reg.y1);
      if (inCorridor(x, y)) continue;
      if (pts.some(([a, b]) => Math.hypot(a - x, b - y) < 42)) continue;
      const rad = r.range(1.3, 1.6); // 2.6-3.2 px diameter
      shapes.push(ellip(x, y, rad, rad, 6));
      pts.push([x, y]);
    }
    return plain(union(...shapes), P["em-200"]!, op);
  };
  // Total = 18 + 16 = 34 specks (<= 40)
  return layer("dust" + c.sfx, 13, mkGroup(18, 0.36), mkGroup(16, 0.56));
}

/* ---------- 14-15: gates (ember pilot G4 dressing, harmonic micro-edge, gate-l roots static) ---------- */
type Seg = { a: number; b: number; p: number };
function phaseSegs(r: Rng, lo: number, hi: number, holdMin: number, holdMax: number): Seg[] {
  const out: Seg[] = [];
  let y = lo, p = r() < 0.5 ? 0 : 1;
  while (y < hi) {
    out.push({ a: y, b: Math.min(hi, y + r.range(holdMin, holdMax)), p });
    y = out[out.length - 1]!.b;
    if (y >= hi) break;
    const q = 1 - p;
    for (let k = 1; k <= 3; k++) {
      const hh = r.range(16, 26);
      out.push({ a: y, b: Math.min(hi, y + hh), p: p + ((q - p) * k) / 4 });
      y += hh;
    }
    p = q;
  }
  out[out.length - 1]!.b = hi;
  return out;
}
const pin = (segs: Seg[], a: number, b: number, p: number): Seg[] => segs.map((s) => (s.b > a && s.a < b ? { ...s, p } : s));

function crossY(poly: Poly, c: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) out.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1]));
  }
  return out;
}

function gates(c: Cfg) {
  const port = c.portrait, lo = -60, hi = c.H + 60;
  const segs = pin(phaseSegs(R(c.s + 20), lo, hi, port ? 130 : 110, port ? 220 : 200), port ? 640 : 380, port ? 1260 : 940, 0);
  const span = port ? 826 : 1306;
  const xl = (p: number) => (port ? 105 + 58 * p : 258 + 86 * p);
  const xr = (p: number) => xl(p) + span;

  // Step/phase profile + harmonic micro-edge (bible 3.2: A0 4-6, L0 60-90); shared seed keeps closed overlap >= 80
  const buildEdge = (right: boolean): Pt[] => {
    const basePts: Pt[] = [];
    for (const s of segs) {
      const n = Math.max(1, Math.round((s.b - s.a) / 36));
      for (let i = 0; i <= n; i++) basePts.push([(right ? xr : xl)(s.p), s.a + ((s.b - s.a) * i) / n]);
    }
    return harmonic(basePts, c.s + 210, 5, 75, 20, 12);
  };
  const outL = port ? -560 : -800, outR = port ? 1640 : 2720;
  const pl = buildEdge(false), pr = buildEdge(true);
  const polyL: Poly = [[outL, lo], ...pl, [outL, hi]];
  const polyR: Poly = [[outR, lo], ...pr, [outR, hi]];

  const shift = port ? 460 : 700;
  let minOv = 1e9;
  for (let y = lo; y < hi; y += 0.5) {
    minOv = Math.min(minOv, Math.max(...crossY(polyL, y + 0.25)) + shift - (Math.min(...crossY(polyR, y + 0.25)) - shift));
  }

  const gateFills = [P["em-950"]!, P["em-900"]!, cm("em-900", "em-800", 0.5)];
  const mk = (right: boolean): Layer => {
    const r = R(c.s + (right ? 24 : 23));
    const poly = right ? polyR : polyL;
    const pts = right ? pr : pl;
    const nx = right ? -1 : 1;
    const xs = pts.map((p) => p[0]);
    const eMin = Math.min(...xs), eMax = Math.max(...xs);
    const xa = right ? eMin - 10 : outL, xb = right ? outR : eMax + 10;
    const rm = right ? 0.25 : 0.45; // gate-r is on the calm side (G6)

    // Varied edge details (G4: ferns, column stumps, pines, ruin fragments, roots, vines; static)
    const edgeDet: Shape[] = [];
    const vOf = right ? xr : xl;
    segs.forEach((s, i) => {
      const nxt = segs[i + 1];
      if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2;
      const up = right ? vb < va : vb > va;
      if (up) {
        const t = r();
        if (t < 0.28) edgeDet.push(fern(r, cx, u, r.range(24, 46), nx * r.range(0.3, 0.9)));
        else if (t < 0.54) edgeDet.push(column(r, cx, u, r.range(12, 16), r.range(28, 56), true));
        else if (t < 0.78) edgeDet.push(pine(r, cx, u, r.range(34, 62)));
        else { const q = ruinWall(r, cx - 24, u + 1, 48, 34); edgeDet.push(difference(q.body, ...q.holes)); }
      } else {
        edgeDet.push(roots(r, cx, u - 2, 20, r.range(50, 125), 3, 1), vine(r, cx, u - 2, r.range(42, 105), 8));
      }
    });
    for (let i = 0; i < pts.length; i += 6) {
      const [vx, vu] = pts[i]!, t = r();
      if (t < 0.45) edgeDet.push(vine(r, vx - nx * 3, vu, r.range(48, 125), 10));
      else if (t < 0.74) edgeDet.push(roots(r, vx - nx * 4, vu, 15, r.range(42, 100), 3, 1));
      else edgeDet.push(fern(r, vx - nx * 4, vu, r.range(26, 52), nx * r.range(0.4, 0.95)));
    }

    const body = union(poly, ...edgeDet);
    const out = tiers(body, [BIG], gateFills, 16, B.gate, c.sun, GATE_CTX, { rm });
    const inner = offset(poly, -34);
    const tone = (t: number) => mix(gateFills[0]!, gateFills[1]!, t);
    const nb = port ? 14 : 11;

    // Pilot G4 interior dressing in ember C2
    variedStrata(r, xa, xb, lo + 20, hi, nb, c.s + (right ? 950 : 900)).forEach((s, i) => {
      out.push(paper(intersect(s, inner), tone(0.2 + 0.55 * (((i * 5) % 7) / 7)), B.mid, c.sun, GATE_CTX, {
        rm: 0.2, noInner: true, shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 },
      }));
    });
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i++) {
      const by = lo + 20 + ((hi - lo) * i) / nb * 0.9;
      for (let x = xa + r.range(10, 60); x < xb - 130; x += r.range(160, 280)) {
        const q = ruinWall(r, x, by, r.range(105, 190), r.range(34, 68));
        walls.push(q.body);
        wh.push(...q.holes);
      }
    }
    if (walls.length) {
      out.push(paper(intersect(union(...walls), inner), cm("em-950", "em-900", 0.55), B.mid, c.sun, GATE_CTX, { holes: wh, rm: 0.2, noInner: true }));
    }
    const trunks: Poly[] = [];
    for (let x = xa + 35; x < xb - 35; x += r.range(95, 175)) {
      const w0 = r.range(20, 38), topY = r.range(-60, 220), tw = w0 * 0.55;
      trunks.push(cut([[x - w0, hi], [x - tw, topY], [x + tw, topY], [x + w0, hi]], r, 1.5, 50));
    }
    if (trunks.length) {
      out.push(paper(intersect(union(...trunks), inner), cm("em-950", "em-900", 0.3), B.mid, c.sun, GATE_CTX, { rm: 0.2, noInner: true }));
    }
    const pines = scatter(r, { x0: xa, y0: 120, x1: xb, y1: hi - 20 }, port ? 46 : 36, (x, y) => pine(r, x, y, r.range(140, 260)), 75);
    out.push(paper(intersect(pines, inner), cm("em-900", "em-950", 0.3), B.mid, c.sun, GATE_CTX, { rm: 0.2, noInner: true }));

    const wn: Poly[] = [];
    for (let i = 0; i < 85; i++) {
      const wx = r.range(xa + 24, xb - 24), wy = r.range(60, hi - 30);
      const ww = r() < 0.18 ? r.range(8, 11) : r.range(4, 7.5);
      wn.push(arch(r, wx, wy, ww, ww * r.range(1.4, 1.9), 0.3));
    }
    out.push(plain(intersect(union(...wn), inner), cm("em-950", "em-900", 0.12)));

    return layer((right ? "gate-r" : "gate-l") + c.sfx, right ? 15 : 14, ...out);
  };

  const avg = (a: number[]) => a.reduce((n, v) => n + v, 0) / a.length;
  return {
    gl: mk(false), gr: mk(true), minOv,
    covL: avg(pl.map((p) => p[0])), covR: c.W - avg(pr.map((p) => p[0])),
    restL: [Math.min(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[0]))],
    restR: [Math.min(...pr.map((p) => p[0])), Math.max(...pr.map((p) => p[0]))],
  };
}

/* ---------- assemble & bake ---------- */
const gD = gates(D), gP = gates(V);
const all: Layer[] = [
  bgLayer(D), cloudsFar(D), peaksFar(D), cloudSea(D), peaksMid(D), mistLayer(), seamLight(D), glowLayer(),
  flap(D, true), flap(D, false), innerBase(D), ruinArch(D), cavernWall(D), dustLayer(D), gD.gl, gD.gr,
  bgLayer(V), cloudsFar(V), peaksFar(V), cloudSea(V), peaksMid(V), seamLight(V),
  flap(V, true), flap(V, false), innerBase(V), ruinArch(V), cavernWall(V), dustLayer(V), gP.gl, gP.gr,
];

// [scale, quality]; bakeLayer boosts effective scale by 1.45x (capped at 1.0) and MIN_Q = 40.
const BAKE: Record<string, [number, number]> = {
  "dawn-sky": [0.35, 42], "dawn-sky-p": [0.35, 42],
  "clouds-far": [0.48, 42], "clouds-far-p": [0.48, 42],
  "peaks-far": [0.55, 46], "peaks-far-p": [0.55, 46],
  "cloud-sea": [0.48, 42], "cloud-sea-p": [0.48, 42],
  "peaks-mid": [0.6, 46], "peaks-mid-p": [0.6, 46],
  mist: [0.3, 40],
  "seam-light": [0.35, 40], "seam-light-p": [0.35, 40],
  "seam-glow": [0.3, 40],
  "inner-flap-l": [0.69, 56], "inner-flap-r": [0.69, 56],
  "inner-flap-l-p": [0.69, 54], "inner-flap-r-p": [0.69, 54],
  "inner-base": [0.46, 42], "inner-base-p": [0.42, 40],
  "ruin-arch": [0.52, 44], "ruin-arch-p": [0.52, 44],
  "cavern-wall": [0.44, 42], "cavern-wall-p": [0.38, 40],
  dust: [0.45, 42], "dust-p": [0.45, 42],
  "gate-l": [0.38, 40], "gate-r": [0.38, 40],
  "gate-l-p": [0.34, 40], "gate-r-p": [0.34, 40],
};

const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
const effScale = new Map<string, number>();
for (const l of all) {
  const [scale, quality] = BAKE[l.id] ?? [0.6, 50];
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
  effScale.set(l.id, Math.max(scale, Math.min(1, scale * 1.45)));
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (c: Cfg, include: string[], place: Record<string, { x?: number; y?: number; s?: number }> = {}) => ({
  width: c.W,
  height: c.H,
  layers: include.map((id) => {
    const b = baked.get(id)!, p = place[id] ?? {}, s = p.s ?? 1;
    return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x * s + (p.x ?? 0)), y: r1(b.y * s + (p.y ?? 0)), w: r1(b.w * s), h: r1(b.h * s), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});

const dFull = [
  "dawn-sky", "clouds-far", "peaks-far", "cloud-sea", "peaks-mid", "mist", "seam-light", "seam-glow",
  "inner-flap-l", "inner-flap-r", "inner-base", "ruin-arch", "cavern-wall", "dust", "gate-l", "gate-r",
];
const pFull = [
  "dawn-sky-p", "clouds-far-p", "peaks-far-p", "cloud-sea-p", "peaks-mid-p", "mist", "seam-light-p", "seam-glow",
  "inner-flap-l-p", "inner-flap-r-p", "inner-base-p", "ruin-arch-p", "cavern-wall-p", "dust-p", "gate-l-p", "gate-r-p",
];

const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const place = { mist: { s: 0.6, x: 228, y: 304 }, "seam-glow": { x: -220, y: 40 } };
const manifest = { slug: SLUG, compositions: { desktop: compose(D, dFull), portrait: compose(V, pFull, place) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

await composite(SLUG, "desktop", P["em-950"]!);
await composite(SLUG, "portrait", P["em-950"]!);

// Open-state previews (flaps + closed-state seam-light removed) & closed-gate checks
for (const [k, c] of [["desktop", D], ["portrait", V]] as const) {
  const comp = manifest.compositions[k];
  const ops = [];
  for (const l of comp.layers) {
    if (l.id.startsWith("inner-flap") || l.id.startsWith("seam-light")) continue;
    const x = Math.round(l.x), y = Math.round(l.y), w = Math.round(l.w), h = Math.round(l.h);
    const sx = Math.max(0, -x), sy = Math.max(0, -y);
    const cw = Math.min(w, c.W - x) - sx, ch = Math.min(h, c.H - y) - sy;
    if (cw <= 0 || ch <= 0) continue;
    ops.push({ input: await sharp(join(ROOT, "public", l.src)).resize(w, h).extract({ left: sx, top: sy, width: cw, height: ch }).png().toBuffer(), left: x + sx, top: y + sy });
  }
  await sharp({ create: { width: c.W, height: c.H, channels: 4, background: P["em-950"]! } }).composite(ops).png().toFile(join(ROOT, "art", SLUG, `preview-${k}-open.png`));

  const sft = k === "desktop" ? 700 : 460;
  const gops = [];
  for (const l of comp.layers.filter((q) => q.id.startsWith("gate-"))) {
    const dx = l.id.startsWith("gate-l") ? sft : -sft;
    const x = Math.round(l.x + dx), y = Math.round(l.y), w = Math.round(l.w), h = Math.round(l.h);
    const sx = Math.max(0, -x), sy = Math.max(0, -y);
    const cw = Math.min(w, c.W - x) - sx, ch = Math.min(h, c.H - y) - sy;
    gops.push({ input: await sharp(join(ROOT, "public", l.src)).resize(w, h).extract({ left: sx, top: sy, width: cw, height: ch }).png().toBuffer(), left: x + sx, top: y + sy });
  }
  await sharp({ create: { width: c.W, height: c.H, channels: 4, background: "#ff00ff" } }).composite(gops).png().toFile(join(ROOT, "art", SLUG, `preview-${k}-gates-closed.png`));
}

/* ---------- checks ---------- */
const mpOf = (ids: string[]) => ids.reduce((s, id) => {
  const b = baked.get(id)!, sc = effScale.get(id)!;
  return s + (b.w * sc) * (b.h * sc);
}, 0) / 1e6;
const dMP = mpOf(dFull), pMP = mpOf(pFull);
let maxSide = 0, maxSpriteMP = 0;
for (const [id, b] of baked) {
  const sc = effScale.get(id)!;
  const rw = b.w * sc, rh = b.h * sc;
  maxSide = Math.max(maxSide, rw, rh);
  maxSpriteMP = Math.max(maxSpriteMP, (rw * rh) / 1e6);
}

console.log("layers desktop", dFull.length, "portrait", pFull.length);
console.log("bytes total", total, "(KB", (total / 1024).toFixed(1) + ") budget ~450 KB");
console.log("decoded raster MP desktop", dMP.toFixed(2), "portrait", pMP.toFixed(2), "cap 12.0 | max side", Math.round(maxSide), "max sprite MP", maxSpriteMP.toFixed(2));
console.log("gate closed min overlap desktop", gD.minOv.toFixed(1), "portrait", gP.minOv.toFixed(1));
console.log(
  "gate rest coverage desktop L %", ((gD.covL / D.W) * 100).toFixed(1),
  "R %", ((gD.covR / D.W) * 100).toFixed(1),
  "| portrait L %", ((gP.covL / V.W) * 100).toFixed(1),
  "R %", ((gP.covR / V.W) * 100).toFixed(1),
);
if (gD.minOv < 80 || gP.minOv < 80) throw new Error("gate closed overlap < 80");
if (dMP > 12 || pMP > 12) throw new Error(`decoded raster cap exceeded: desktop ${dMP.toFixed(2)}, portrait ${pMP.toFixed(2)}`);
if (maxSide > 4096 || maxSpriteMP > 4.2) throw new Error(`sprite cap exceeded: side ${maxSide}, MP ${maxSpriteMP}`);

for (const id of ["inner-flap-l", "inner-flap-r", "gate-l", "gate-r", "inner-flap-l-p", "inner-flap-r-p", "gate-l-p", "gate-r-p"]) {
  console.log(id, JSON.stringify([...manifest.compositions.desktop.layers, ...manifest.compositions.portrait.layers].find((l) => l.id === id)));
}
for (const [id, b] of baked) {
  const sc = effScale.get(id)!;
  console.log(" ", id.padEnd(18), String(b.bytes).padStart(7), `${Math.round(b.w * sc)}x${Math.round(b.h * sc)}`);
}
