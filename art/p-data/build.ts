// p-data, Direction C "Section A-A": a still graphite cistern, the flip between the two ember districts.
// Exit arch foreshadows p-hardware (ember em-400). Run: npx tsx art/p-data/build.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { squeeze, type Squeeze } from "../ambient/squeeze.ts";
import {
  ROOT, arch, bakeLayer, bounds, bridge, clipAll, column, composite, cut, difference, ellipse, fern, glow, harmonic,
  interp, intersect, layer, mist, mix, offset, pine, rect, ridgeH, rng, roots, ruinWall, scatter, shaft, sheet, stairs,
  stalactites, strata, structures, toShape, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "p-data";

/* ---------- Direction C graphite palette (+ ember foreshadow strictly for the exit arch) ---------- */
const T: Palette = {
  "gr-950": "#0a0d10", "gr-900": "#11161b", "gr-800": "#1a2128", "gr-700": "#252e37", "gr-600": "#36424d",
  "gr-500": "#55626e", "gr-400": "#7b8794", "gr-300": "#a3adb7", "gr-200": "#c8d0d7", "gr-100": "#e6eaee",
  "sh-gr": "#050709",
  "em-400": "#d8683a", "em-700": "#642412",
};
const cm = (a: string, b: string, t: number) => mix(T[a]!, T[b]!, t);
const P: Palette = {
  glow: T["gr-200"]!,
  far: T["gr-400"]!,
  "far-2": cm("gr-400", "gr-500", 0.5),
  mid: T["gr-500"]!,
  "mid-2": T["gr-600"]!, // C (L 0.052): in card area, details <= 40 px only
  near: T["gr-700"]!, // C2 (L 0.026)
  "near-dark": T["gr-800"]!, // C2 (L 0.015)
  "gate-mid": T["gr-900"]!, // C2 (L 0.008)
  gate: T["gr-950"]!, // C2 (L 0.004)
  accent: cm("gr-500", "gr-400", 0.5),
  "accent-2": T["gr-100"]!,
  lamp: T["gr-200"]!,
  "lamp-core": T["gr-100"]!,
  rim: T["gr-400"]!,
  "rim-beam": T["gr-200"]!,
  "rim-gate": T["gr-600"]!,
  foreshadow: T["em-400"]!,
  "foreshadow-dark": T["em-700"]!,
  shadow: T["sh-gr"]!,
};
const mx = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);
const R = (n: number) => rng(77000 + n);

/* ---------- helpers ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;

const BIG = rect(-5000, -5000, 12000, 12000);
const disc = (cx: number, cy: number, rad: number, n = 72) => ellipse(cx, cy, rad, rad, n);
const rotRect = (cx: number, cy: number, w: number, h: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
};

type PaperOpts = {
  holes?: (Poly | Shape)[];
  rm?: number;
  rim?: string;
  light?: Pt;
  opacity?: number;
  noRim?: boolean;
  shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number };
  noInner?: boolean;
};

function paper(shape: Poly | Shape, fill: string, b: Band, sun: Pt, o: PaperOpts = {}): Frag {
  const bb = bounds(shape);
  const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
  let lx = o.light ? o.light[0] : sun[0] - cx, ly = o.light ? o.light[1] : sun[1] - cy;
  const d = Math.hypot(lx, ly) || 1; lx /= d; ly /= d;
  const rimCol = o.rim ?? (Math.abs(cx - sun[0]) < 320 ? P["rim-beam"]! : P.rim!);
  return sheet(shape, fill, {
    holes: o.holes,
    opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow!, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, rimCol, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow! } : undefined,
  });
}

function tiers(outline: Poly | Shape, clip: Shape, fills: string[], inset: number, b: Band, sun: Pt, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  const base = union(outline);
  fills.forEach((f, i) => {
    const s = intersect(i ? offset(base, -inset * i) : base, clip);
    if (!s.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(s, f, bb, sun, o));
  });
  return out;
}

const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

/** Stepped ledge with harmonic top line (replaces uniform cut jitter on long bands). */
function harmonicSteps(r: Rng, prof: (x: number) => number, x0: number, x1: number, base: number, amp = 7, seed = 1) {
  const pts: Poly = [], st: { a: number; b: number; y: number }[] = [];
  let x = x0, prevW = 0;
  while (x < x1) {
    let w = r.range(48, 138);
    for (let t = 0; t < 6 && prevW && Math.abs(w - prevW) / prevW < 0.15; t++) w = r.range(48, 138);
    const b = Math.min(x1, x + w), y = prof((x + b) / 2) + r.range(-amp, amp);
    pts.push([x, y], [b, y]);
    st.push({ a: x, b, y });
    prevW = w;
    x = b;
  }
  const hTop = harmonic(pts, seed, 3.5, 130, 0, 8);
  const poly: Poly = [...hTop, [x1, base], [x0, base]];
  return { poly, top: (xx: number) => (st.find((s) => xx >= s.a && xx <= s.b) ?? st[st.length - 1]!).y, st };
}

const mirror = (s: Shape, base: number): Shape => s.map((ring) => ring.map(([x, y]) => [x, 2 * base - y] as Pt));

/** Column with 3 distinct capital profiles, harmonic shaft edges, or jagged broken stump. */
function cisternColumn(r: Rng, cx: number, baseY: number, w: number, h: number, profile: 0 | 1 | 2, broken: boolean, seed: number): Shape {
  const hw = w / 2;
  const ph = Math.max(6, Math.min(28, h * 0.055));
  const shaftTopW = hw * (broken ? 0.88 : 0.82);
  const topH = broken ? h * r.range(0.24, 0.68) : h - ph * 1.45;
  const yBot = baseY - ph, yTop = baseY - topH;
  const leftEdge = harmonic([[cx - hw, yBot], [cx - shaftTopW, yTop]], seed, Math.min(2.6, w * 0.04), 170, 20, 10);
  const rightEdge = harmonic([[cx + shaftTopW, yTop], [cx + hw, yBot]], seed + 31, Math.min(2.6, w * 0.04), 170, 20, 10);
  const breakPts: Poly = broken
    ? [
        [cx - shaftTopW * 0.52, yTop - r.range(5, Math.max(10, w * 0.35))],
        [cx - shaftTopW * 0.08, yTop + r.range(2, Math.max(8, w * 0.16))],
        [cx + shaftTopW * 0.36, yTop - r.range(8, Math.max(14, w * 0.45))],
      ]
    : [];
  const shaftPoly: Poly = [...leftEdge, ...breakPts, ...rightEdge];
  const parts: Poly[] = [
    cut(rect(cx - hw * 1.32, baseY - ph, w * 1.32, ph), r, 0.6, 20),
    cut(rect(cx - hw * 1.15, baseY - ph * 1.38, w * 1.15, ph * 0.42), r, 0.5, 20),
    shaftPoly,
  ];
  if (!broken) {
    const capY = baseY - h;
    if (profile === 0) {
      // Profile 0: Stepped Doric abacus + chamfered echinus + astragal collar
      parts.push(
        rect(cx - hw * 1.34, capY, w * 1.34, ph * 0.55),
        [[cx - hw * 1.16, capY + ph * 0.55], [cx + hw * 1.16, capY + ph * 0.55], [cx + shaftTopW * 1.04, capY + ph * 1.35], [cx - shaftTopW * 1.04, capY + ph * 1.35]],
        rect(cx - shaftTopW * 1.12, capY + ph * 1.32, shaftTopW * 2.24, Math.max(3, ph * 0.25)),
      );
    } else if (profile === 1) {
      // Profile 1: Flared bell capital + twin cornice moldings
      parts.push(
        rect(cx - hw * 1.44, capY, w * 1.44, ph * 0.36),
        rect(cx - hw * 1.24, capY + ph * 0.36, w * 1.24, ph * 0.34),
        [[cx - hw * 1.28, capY + ph * 0.7], [cx + hw * 1.28, capY + ph * 0.7], [cx + shaftTopW * 1.16, capY + ph * 1.1], [cx + shaftTopW * 0.98, capY + ph * 1.55], [cx - shaftTopW * 0.98, capY + ph * 1.55], [cx - shaftTopW * 1.16, capY + ph * 1.1]],
      );
    } else {
      // Profile 2: Bracketed corbel double-tier with keystone block
      parts.push(
        rect(cx - hw * 1.42, capY, w * 1.42, ph * 0.42),
        rect(cx - hw * 1.18, capY + ph * 0.42, w * 1.18, ph * 0.46),
        rect(cx - hw * 0.42, capY + ph * 0.34, w * 0.84, ph * 0.88),
        rect(cx - shaftTopW * 1.22, capY + ph * 0.88, shaftTopW * 2.44, ph * 0.45),
      );
    }
  }
  return union(...parts);
}

/** Generate varied masonry course slits (no uniform row: neighbouring gaps differ >= 15%). */
function variedCourses(r: Rng, x: number, hw: number, y0: number, y1: number): Poly[] {
  const out: Poly[] = [];
  let y = y0, prevStep = 0;
  while (y < y1) {
    let step = r.range(24, 62);
    for (let t = 0; t < 8 && prevStep && Math.abs(step - prevStep) / prevStep < 0.16; t++) step = r.range(24, 62);
    if (r() > 0.18) {
      const sw = hw * r.range(0.68, 1.05);
      out.push(rect(x - sw * 0.5 + r.range(-hw * 0.14, hw * 0.14), y, sw, r.range(3, 4.5)));
    }
    prevStep = step;
    y += step;
  }
  return out;
}

/* ---------- composition configs ---------- */
type Cfg = {
  k: number; W: number; H: number; oc: Pt; wy: number; land: Pt; free: Poly; capY: number; apexH: number;
  wall: { x0: number; x1: number; y0: number; y1: number }; ex: Pt; exW: number; exH: number; rowGap: number;
  far: [number, number, number][]; fx: [number, number]; cols: [number, number, number][]; caps: number[];
  refMax: number; beam: Poly; stones: [Pt, Pt]; ripple: [number, number, number, number];
  shaftLen: number; shaftY: number; sc: number;
};

const D: Cfg = {
  k: 1, W: 1920, H: 1080, oc: [1340, 40], wy: 700, land: [1340, 760], free: rect(768, -600, 1600, 2400), capY: 190, apexH: 120,
  wall: { x0: 800, x1: 1990, y0: 215, y1: 700 }, ex: [1500, 600], exW: 70, exH: 110, rowGap: 118,
  far: [[706, 11, 78], [718, 16, 102], [736, 23, 128], [764, 31, 164]], fx: [800, 1990],
  cols: [[870, 110, 742], [1060, 84, 764], [1235, 72, 786], [1650, 100, 752], [1795, 92, 808], [1905, 120, 836]],
  caps: [-300, 140, 500, 870, 1060, 1235, 1440, 1650, 1795, 1905, 2200],
  refMax: 1000, beam: [[1300, 705], [1385, 705], [1430, 990], [1255, 990]], stones: [[985, 946], [1500, 718]], ripple: [800, 712, 1900, 995],
  shaftLen: 700, shaftY: 70, sc: 1,
};

const Pp: Cfg = {
  k: 2, W: 1080, H: 1920, oc: [700, 40], wy: 600, land: [700, 600], free: rect(-400, -600, 1900, 1458), capY: 280, apexH: 120,
  wall: { x0: -40, x1: 1120, y0: 300, y1: 600 }, ex: [560, 480], exW: 60, exH: 90, rowGap: 100,
  far: [[606, 10, 64], [618, 15, 86], [634, 22, 112], [656, 30, 146]], fx: [-40, 1120],
  cols: [[60, 110, 700], [300, 84, 724], [780, 96, 760], [1020, 120, 800]],
  caps: [-300, 60, 300, 540, 780, 1020, 1300],
  refMax: 858, beam: [[660, 605], [740, 605], [790, 850], [610, 850]], stones: [[300, 846], [560, 612]], ripple: [40, 612, 1040, 846],
  shaftLen: 640, shaftY: 70, sc: 0.62,
};

const lit = (c: Cfg, s: Poly | Shape) => intersect(s, c.free);

/* ---------- geometry shared by columns and reflections ---------- */
type Col = { x: number; w: number; base: number; profile: 0 | 1 | 2; broken: boolean; shape: Shape };

function geometry(c: Cfg) {
  const r = R(c.k * 100 + 2);
  // columns-far: keep 4-row perspective recession; ~1 in 4 broken stump or missing; 3 capital profiles; gaps vary >= 10%.
  const farRows: Col[][] = c.far.map(([base, w, step], ri) => {
    const row: Col[] = [];
    let x = c.fx[0] + r.range(16, step * 0.85);
    let idx = 0, prevGap = 0, prevW = 0, prevProf: number = -1;
    while (x < c.fx[1] - 10) {
      let gap = step * r.range(0.74, 1.38);
      for (let t = 0; t < 8 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.12; t++) gap = step * r.range(0.74, 1.38);
      const skipForExit = Math.abs(x - c.ex[0]) < 56 + w;
      const roll = (idx + ri) % 4;
      const missing = roll === 3 && r() < 0.55;
      const broken = !missing && (roll === 3 || (roll === 1 && r() < 0.25));
      if (!skipForExit && !missing) {
        let ww = w * r.range(0.8, 1.24);
        for (let t = 0; t < 6 && prevW && Math.abs(ww - prevW) / prevW < 0.16; t++) ww = w * r.range(0.8, 1.24);
        let prof = r.int(0, 3) as 0 | 1 | 2;
        if (prof === prevProf) prof = ((prof + 1 + r.int(0, 2)) % 3) as 0 | 1 | 2;
        const b = base + r.range(-3, 3);
        const shape = cisternColumn(r, x, b, ww, b - (c.capY - 18), prof, broken, c.k * 1000 + ri * 100 + idx);
        row.push({ x, w: ww, base: b, profile: prof, broken, shape });
        prevW = ww;
        prevProf = prof;
      }
      prevGap = gap;
      x += gap;
      idx++;
    }
    return row;
  });

  // columns-mid: 6 (desktop) / 4 (portrait) colossal columns with 3 cycling capital profiles.
  const profOrder: (0 | 1 | 2)[] = [0, 1, 2, 1, 0, 2];
  const mid: Col[] = c.cols.map(([x, w, base], i) => {
    const profile = profOrder[i % profOrder.length]!;
    return { x, w, base, profile, broken: false, shape: cisternColumn(r, x, base, w, base - (c.capY - 14), profile, false, c.k * 2000 + i * 37) };
  });
  return { farRows, mid };
}
type Geo = ReturnType<typeof geometry>;

/* ---------- 0 bg ---------- */
function bgL(c: Cfg, id: string): Layer {
  const r = R(c.k * 100), [lx, ly] = c.land;
  const f: Frag[] = [plain(rect(-4, -4, c.W + 8, c.H + 8), P.mid!)];
  ([[1100, "far-2"], [760, "far"], [470, "glow"]] as [number, string][]).forEach(([rad, t]) =>
    f.push(plain(cut(disc(lx, ly, rad * c.sc, 96), r, 3, 60), P[t]!)));

  // Calm zone: strictly C2 fills (gr-900, gr-800, gr-700 mixes — no mid-2 slabs).
  if (c.k === 1) {
    f.push(plain(cut(rect(-20, -20, 788, 1120), r, 3, 60), cm("gr-900", "gr-800", 0.55)));
    f.push(plain(cut(rect(-20, 130, 700, 820), r, 3, 60), P["near-dark"]!));
    f.push(plain(cut(rect(-20, 260, 580, 580), r, 3, 60), cm("gr-800", "gr-700", 0.45)));
  } else {
    f.push(plain(cut(rect(-20, 864, 1120, 1080), r, 3, 60), cm("gr-900", "gr-800", 0.55)));
    f.push(plain(cut(rect(-20, 980, 1000, 900), r, 3, 60), P["near-dark"]!));
    f.push(plain(cut(rect(-20, 1120, 880, 780), r, 3, 60), cm("gr-800", "gr-700", 0.45)));
  }
  return layer(id, 0, clipAll(f, [rect(-4, -4, c.W + 8, c.H + 8)]));
}

/* ---------- 1 vault-far ---------- */
function vaultFar(c: Cfg, id: string) {
  const r = R(c.k * 100 + 1), w = c.wall, [ex, ey] = c.ex, eb = ey + c.exH / 2;
  const holes: Poly[] = [], rowH: Poly[][] = [[], [], []], out: Frag[] = [];
  const archHole = arch(r, ex, eb, c.exW, c.exH, 1);

  // 3 receding rows of arches (12-30 px): neighbours differ >= 15% in width or >= 10% in gap, ~20% skipped.
  const rowSpecs = [
    { wMin: 22, wMax: 30, base: w.y1 - 14 },
    { wMin: 16, wMax: 25, base: w.y1 - 14 - c.rowGap },
    { wMin: 12, wMax: 19, base: w.y1 - 14 - c.rowGap * 2 },
  ];
  rowSpecs.forEach((sp, t) => {
    let x = w.x0 + sp.wMax + r.range(0, 18), prevW = 0, prevGap = 0;
    while (x < w.x1 - sp.wMax) {
      let aw = r.range(sp.wMin, sp.wMax);
      for (let q = 0; q < 8 && prevW && Math.abs(aw - prevW) / prevW < 0.16; q++) aw = r.range(sp.wMin, sp.wMax);
      let gap = r.range(aw * 0.9, aw * 2.2);
      for (let q = 0; q < 8 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.14; q++) gap = r.range(aw * 0.9, aw * 2.2);
      const ah = aw * r.range(1.6, 2.2);
      const nearExit = Math.abs(x - ex) < aw + c.exW * 0.72 && sp.base > eb - c.exH - 42;
      if (!nearExit && r() > 0.2) {
        const h = arch(r, x, sp.base, aw, ah, 0.4);
        holes.push(h);
        rowH[t]!.push(h);
        prevW = aw;
      }
      prevGap = gap;
      x += aw + gap;
    }
  });

  // 30 niches per pilot faceDetail rules: 85% at 3-8 px, 15% at 9-13 px, gaps 12-46 px, >= 25% skipped.
  let nichesPlaced = 0;
  for (let t = 0; t < rowSpecs.length; t++) {
    const lo = rowSpecs[t + 1] ? rowSpecs[t + 1]!.base + 12 : w.y0 + 28;
    const hi = rowSpecs[t]!.base - rowSpecs[t]!.wMax * 2.0 - 8;
    if (hi - lo < 16) continue;
    for (let x = w.x0 + 18; x < w.x1 - 18 && nichesPlaced < 34; x += r.range(14, 46)) {
      if (r() < 0.32 || Math.abs(x - ex) < 68) continue;
      const nw = r() < 0.15 ? r.range(9, 13) : r.range(3.5, 8);
      const nh = nw * r.range(1.35, 1.95);
      const ny = r.range(lo + nh, hi);
      holes.push(arch(r, x, ny, nw, nh, 0.25));
      nichesPlaced++;
    }
  }

  // Exit aperture foreshadow: ember opening (p-hardware is ember, the one cross-family opening <= 2% canvas).
  out.push(plain(union(archHole, rect(ex - c.exW / 2, eb - c.exH * 0.5, c.exW, c.exH * 0.5)), P.foreshadow!));
  out.push(plain(union(rect(ex - 15, eb - c.exH * 0.68, 4.5, c.exH * 0.68), rect(ex + 11, eb - c.exH * 0.62, 4, c.exH * 0.62)), P["foreshadow-dark"]!));

  // Wall with harmonic top edge (no uniform repeated crenellations).
  const topLine = harmonic([[w.x0, w.y0], [w.x1, w.y0]], c.k * 301 + 7, 5, 160, 0, 10);
  const wall: Shape = union([...topLine, [w.x1, w.y1 + 14], [w.x0, w.y1 + 14]]);
  out.push(...tiers(wall, [BIG], [P["far-2"]!, P.far!, mx("far", "glow", 0.3)], 12, B.far, c.oc, { holes: [...holes, archHole] }));
  out.push(paper(difference(offset(archHole, 9), archHole), P.mid!, B.far, c.oc, { rm: 0.4 }));

  // Crown architecture via structures() (D11: varied kinds, sizes, gaps) + 2 receding bridges.
  const crownTop = interp(topLine);
  const st = structures(r, { x0: w.x0 + 30, x1: w.x1 - 30, baseY: (x) => crownTop(x) + 6, k: 0.42, n: 12, minGap: 24, maxGap: 84 });
  const bodies: Shape[] = st.map((s) => s.body);
  const th: Poly[] = st.flatMap((s) => s.holes);
  const bw = (w.x1 - w.x0) * 0.18;
  [[w.x0 + 80, w.y0 + (w.y1 - w.y0) * 0.3], [w.x1 - bw - 140, w.y0 + (w.y1 - w.y0) * 0.22]].forEach(([bx, by], i) =>
    bodies.push(bridge(r, bx!, bx! + bw * (i ? 0.85 : 1.05), by!, 8, i ? 4 : 5)));
  out.push(paper(union(...bodies), P.mid!, B.far, c.oc, { holes: th }));
  return { layer: layer(id, 1, ...out), rowH, archHole };
}

/* ---------- 2 columns-far ---------- */
function columnsFar(c: Cfg, g: Geo, id: string): Layer {
  const fills = [mx("far-2", "mid", 0.35), mx("far-2", "mid", 0.68), P.mid!, mx("mid", "mid-2", 0.55)];
  const out: Frag[] = [];
  g.farRows.forEach((row, i) => {
    if (!row.length) return;
    out.push(paper(union(...row.map((q) => q.shape)), fills[i]!, B.far, c.oc));
  });
  return layer(id, 2, ...out);
}

/* ---------- 3 mist-far (static, opacity <= 0.2, marks the far water line) ---------- */
const mistFar = () => layer("mist-far", 3,
  mist(1370, 692, 1100, 96, T["gr-200"]!, 0.18),
  mist(1370, 628, 1040, 82, T["gr-300"]!, 0.14),
);

/* ---------- 4 oculus (16 radial slits stay — one crafted ring; static) ---------- */
function oculusL(c: Cfg, id: string): Layer {
  const [x, y] = c.oc;
  const ring = difference(disc(x, y, 90, 96), disc(x, y, 52, 72));
  const slits = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return rotRect(x + Math.cos(a) * 71, y + Math.sin(a) * 71, 4, 22, a + Math.PI / 2);
  });
  return layer(id, 4,
    glow(x, y, 300, P["accent-2"]!, { opacity: 0.48, core: P["lamp-core"]! }),
    plain(disc(x, y, 56, 72), P["accent-2"]!),
    plain(disc(x, y, 30, 48), P["lamp-core"]!),
    ...tiers(ring, [BIG], [P.mid!, P.far!, P.glow!], 8, B.hero, c.oc, { holes: slits, light: [0, 1], rim: P["rim-beam"]! }));
}

/* ---------- 5 columns-mid ---------- */
function columnsMid(c: Cfg, g: Geo, id: string): Layer {
  const r = R(c.k * 100 + 5), out: Frag[] = [];
  const ledges: Shape[] = [], lh: Poly[] = [];
  g.mid.forEach((q, i) => {
    const s = Math.sign(c.oc[0] - q.x) || 1, hw = q.w / 2;
    const holes = variedCourses(r, q.x, hw, c.capY + 42, q.base - 48);
    out.push(paper(q.shape, P.mid!, B.mid, c.oc, { holes }));
    const l1 = intersect(q.shape, cut(rect(s > 0 ? q.x - hw * 0.05 : q.x - q.w * 1.5, -200, q.w * 1.55, 2000), r, 1.2, 40));
    out.push(paper(l1, P["far-2"]!, B.mid, c.oc, { holes, shadow: false }));
    const l2 = intersect(q.shape, cut(rect(s > 0 ? q.x + hw * 0.3 : q.x - q.w * 1.5, -200, hw * 1.25, 2000), r, 1.2, 40));
    out.push(paper(l2, P.far!, B.mid, c.oc, { holes, shadow: false }));

    // Water stains of varied height (base moisture band + organic rising streaks differing >= 20%).
    const stains: Poly[] = [];
    const stainBaseH = r.range(70, 210);
    stains.push(ridgeH(q.x - hw * 1.2, q.x + hw * 1.2, q.base - stainBaseH, q.base + 10, 18, 52, c.k * 500 + i * 23, 6));
    let prevSh = 0;
    for (let j = 0; j < 4; j++) {
      let sh = r.range(90, 320);
      for (let t = 0; t < 6 && prevSh && Math.abs(sh - prevSh) / prevSh < 0.2; t++) sh = r.range(90, 320);
      const sw = r.range(6, 16);
      stains.push(cut(rect(q.x + r.range(-hw * 0.9, hw * 0.65), q.base - sh, sw, sh + 6), r, 1.2, 22));
      prevSh = sh;
    }
    out.push(plain(intersect(q.shape, union(...stains)), P["mid-2"]!, 0.72));

    // Hanging vines in varied clusters & lengths.
    const vnCount = r.int(2, 5);
    const vines: Shape[] = [];
    for (let j = 0; j < vnCount; j++) vines.push(vine(r, q.x + r.range(-hw, hw), c.capY + r.range(2, 18), r.range(70, 260), r.range(7, 14)));
    out.push(plain(union(...vines), P["mid-2"]!));

    // Ruined gallery walls between neighbouring columns, with varied course heights.
    const n = g.mid[i + 1];
    if (n) {
      const a = q.x + hw - 4, b2 = n.x - n.w / 2 + 4, gap = b2 - a;
      if (gap > 60 && gap < 270) {
        const wy = r.range(350, 495), wh = r.range(48, 84);
        const W2 = ruinWall(r, a, wy, gap, wh);
        ledges.push(W2.body);
        lh.push(...W2.holes);
        // Varied horizontal stone course slits inside the ruined wall.
        let cy = wy - wh + 14, prevC = 0;
        while (cy < wy - 10) {
          let cs = r.range(12, 30);
          for (let t = 0; t < 6 && prevC && Math.abs(cs - prevC) / prevC < 0.2; t++) cs = r.range(12, 30);
          lh.push(rect(a + r.range(6, 20), cy, gap * r.range(0.35, 0.72), 3));
          prevC = cs;
          cy += cs;
        }
      }
    }
  });
  if (ledges.length) out.push(paper(union(...ledges), P["far-2"]!, B.mid, c.oc, { holes: lh }));
  return layer(id, 5, ...out);
}

/* ---------- 6 vault-ribs ---------- */
function vaultRibs(c: Cfg, id: string): Layer {
  const r = R(c.k * 100 + 6), pts: Poly = [], ribs: Poly[] = [], out: Frag[] = [];
  const H = c.apexH, xl = c.caps[0]!, xr = c.caps[c.caps.length - 1]!;
  const edgeAt: ((x: number) => number)[] = [];

  for (let i = 0; i < c.caps.length - 1; i++) {
    const a = c.caps[i]!, b = c.caps[i + 1]!, hh = r.range(0.84, 1.12);
    const f = (x: number) => c.capY - H * hh * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (x - a) / (b - a)))), 0.8);
    edgeAt.push(f);
    const n = Math.max(8, Math.round((b - a) / 24));
    const spanPts: Pt[] = [];
    for (let k = 0; k <= n; k++) { const x = a + ((b - a) * k) / n; spanPts.push([x, f(x)]); }
    const hSpan = harmonic(spanPts, c.k * 600 + i * 19, 3.5, 130, 18, 12);
    pts.push(...hSpan.slice(0, -1));
    const up: Poly = [], dn: Poly = [];
    for (const [x, y] of hSpan) { up.push([x, y - 14]); dn.push([x, y + 2]); }
    ribs.push([...up, ...dn.reverse()]);
  }
  const arcEdge = (x: number) => {
    const i = Math.max(0, Math.min(edgeAt.length - 1, c.caps.findIndex((q, j) => x >= q && x < (c.caps[j + 1] ?? 1e9))));
    return edgeAt[i]!(x);
  };
  pts.push([xr, c.capY]);
  let body: Shape = union([[xl, -120] as Pt, ...pts, [xr, -120] as Pt]);
  const oc = disc(c.oc[0], c.oc[1], 108, 48);
  body = difference(body, oc);

  // Hanging roots + stalactites in clusters with gaps (bible sec 9).
  const rt: Shape[] = [], st: Shape[] = [];
  for (let k = 0; k < 7; k++) {
    const x = r.range(xl + 360, xr - 260);
    if (Math.abs(x - c.oc[0]) < 130) continue;
    rt.push(roots(r, x, arcEdge(x) - 3, r.range(12, 22), r.range(65, 155), r.int(2, 5), 1));
  }
  const clusters = c.k === 1 ? 6 : 5;
  for (let ci = 0; ci < clusters; ci++) {
    const cx = r.range(xl + 340, xr - 220);
    if (Math.abs(cx - c.oc[0]) < 150) continue;
    const cw = r.range(36, 92);
    st.push(stalactites(r, cx - cw / 2, cx + cw / 2, arcEdge(cx) - 4, r.range(24, 62), r.int(2, 5)));
  }

  const full = union(body, ...rt, ...st);
  // Desktop left calm zone x <= 768 stays strictly C2 (near gr-700); lit cistern side uses mid/far-2.
  out.push(paper(full, P.near!, B.mid, c.oc, { rm: 0.25, rim: P.rim! }));
  out.push(paper(lit(c, full), P["mid-2"]!, B.mid, c.oc, { shadow: false, rm: 0.35 }));
  out.push(paper(lit(c, offset(body, -10)), P.mid!, { ...B.mid, off: 4 }, c.oc, { shadow: false }));
  out.push(paper(lit(c, union(...ribs)), P["far-2"]!, B.mid, c.oc, { shadow: false }));
  out.push(paper(difference(union(...ribs.map((q) => lit(c, offset(q, -3)))), oc), mx("far-2", "far", 0.5), { ...B.far, off: 2 }, c.oc, { shadow: false }));

  // Coffer slits on the lit ceiling (varied lengths & uneven gaps; subtracted by oculus opening).
  const sl: Poly[] = [];
  for (let k = 0; k < 36; k++) {
    const x = r.range(xl + 340, xr - 200), topY = arcEdge(x) - 34;
    if (topY < -10) continue;
    const y = r.range(-20, topY);
    sl.push(rect(x, y, r.range(12, 46), 3));
  }
  out.push(plain(difference(lit(c, union(...sl)), oc), P["mid-2"]!));
  if (c.k === 1) {
    const slCalm: Poly[] = [];
    for (let k = 0; k < 20; k++) {
      const x = r.range(xl + 80, 740), topY = arcEdge(x) - 34;
      if (topY < 16) continue;
      slCalm.push(rect(x, r.range(12, topY), r.range(12, 36), 3));
    }
    out.push(plain(difference(union(...slCalm), oc), P["near-dark"]!));
  }
  return layer(id, 6, ...out);
}

/* ---------- 7 water (hero base) ---------- */
function waterL(c: Cfg, g: Geo, id: string): Layer {
  const r = R(c.k * 100 + 7), out: Frag[] = [];
  const x0 = -170, x1 = c.W + 170, wy = c.wy;
  const feet: Poly[] = [...g.farRows.flat(), ...g.mid].map((q) => rect(q.x - q.w * 0.72, wy - 12, q.w * 1.44, q.base + 4 - wy + 12));

  const tier = (yBottom: number, fill: string, clip: boolean, seed: number, o: PaperOpts = {}) => {
    const botLine = harmonic([[x0, yBottom], [x1, yBottom]], seed, 3, 220, 0, 12);
    const pl: Poly = [[x0, wy - 4], [x1, wy - 4], ...botLine.reverse()];
    const s = clip ? lit(c, pl) : union(pl);
    out.push(paper(difference(s, ...feet), fill, B.mid, c.oc, { rm: clip ? 0.45 : 0.25, rim: clip ? undefined : P.rim!, ...o }));
  };
  const yBot = c.k === 1 ? 1180 : 864;
  const sp = yBot - wy;
  // Base calm-safe C2 tiers under everything; luminous 4-step water stack strictly on the lit cistern side.
  tier(yBot, P["near-dark"]!, false, c.k * 700 + 1);
  tier(wy + sp * 0.85, P.near!, false, c.k * 700 + 2);
  tier(wy + sp * 0.72, P["mid-2"]!, true, c.k * 700 + 3);
  tier(wy + sp * 0.42, P.accent!, true, c.k * 700 + 4);
  tier(wy + sp * 0.17, mx("accent", "accent-2", 0.3), true, c.k * 700 + 5);

  // 30 ripple slits in 3+ distinct length classes with uneven gaps (lit water only).
  const [rx0, ry0, rx1, ry1] = c.ripple;
  const lenBands: [number, number][] = [[18, 34], [48, 82], [100, 152]];
  const lightRip: Poly[] = [];
  let ry = ry0 + 4, prevBand = -1;
  for (let i = 0; i < 30; i++) {
    let bi = i % 3;
    if (bi === prevBand) bi = (bi + 1) % 3;
    const [lo, hi] = lenBands[bi]!;
    const rw = r.range(lo, hi);
    const rx = r.range(rx0, rx1 - rw);
    ry = ry0 + ((ry1 - ry0) * (i + r.range(0.1, 0.9))) / 30;
    lightRip.push(rect(rx, ry, rw, 3));
    prevBand = bi;
  }
  out.push(plain(lit(c, union(...lightRip)), P["accent-2"]!, 0.48));
  const darkRip = scatter(r, { x0: rx0, y0: ry0 + 16, x1: rx1, y1: ry1 }, 20, (x, y, i) => {
    const [lo, hi] = lenBands[i % 3]!;
    return rect(x, y, r.range(lo, hi), 3);
  }, 18);
  out.push(plain(lit(c, darkRip), P.near!, 0.55));

  // 12 stepping stones: all different sizes (20-60 px), varied shapes, uneven spacing toward the exit arch.
  const [[ax, ay], [bx, by]] = c.stones;
  const n = 12;
  const rawSteps = Array.from({ length: n - 1 }, (_, i) => r.range(0.62, 1.48) * (1 - i * 0.03));
  const sumS = rawSteps.reduce((a, b) => a + b, 0);
  const ts: number[] = [0];
  rawSteps.forEach((ds) => ts.push(ts[ts.length - 1]! + ds / sumS));
  ts[n - 1] = 1;

  const stonePoly = (x: number, y: number, sw: number, sh: number, kind: number): Poly => {
    if (kind === 0) return cut(ellipse(x, y, sw * 0.5, sh * 0.5, 12), r, 1.1, 14);
    if (kind === 1) return cut([[x - sw * 0.48, y - sh * 0.3], [x + sw * 0.4, y - sh * 0.46], [x + sw * 0.52, y + sh * 0.16], [x + sw * 0.12, y + sh * 0.5], [x - sw * 0.46, y + sh * 0.34]], r, 0.9, 14);
    return cut([[x - sw * 0.44, y - sh * 0.42], [x + sw * 0.48, y - sh * 0.36], [x + sw * 0.42, y + sh * 0.44], [x - sw * 0.5, y + sh * 0.38]], r, 1.0, 14);
  };

  let prevSw = 0;
  for (let i = 0; i < n; i++) {
    const t = ts[i]!, tt = Math.pow(t, 0.9);
    const x = ax + (bx - ax) * tt + Math.sin(t * 5.2 + 0.3) * 42 * (1 - t) * (c.k === 1 ? 1 : 0.72);
    const y = ay + (by - ay) * tt;
    const baseW = 58 - 36 * t; // ~58 px near -> ~22 px far
    let sw = Math.max(20, Math.min(60, baseW * r.range(0.8, 1.24)));
    if (prevSw && Math.abs(sw - prevSw) / prevSw < 0.15) sw = Math.max(20, Math.min(60, prevSw * (sw > prevSw ? 1.18 : 0.82)));
    const sh = sw * r.range(0.24, 0.36);
    const kind = (i + r.int(0, 2)) % 3;
    out.push(paper(stonePoly(x, y + 3, sw * 1.08, sh * 1.12, kind), P["gate-mid"]!, B.far, c.oc, { rm: 0.25 }));
    out.push(paper(stonePoly(x, y, sw, sh, kind), P.mid!, { ...B.far, off: 2 }, c.oc, { shadow: false }));
    out.push(paper(stonePoly(x, y - 1, sw * 0.66, sh * 0.58, kind), P.glow!, { ...B.far, off: 1 }, c.oc, { shadow: false }));
    prevSw = sw;
  }
  return layer(id, 7, ...out);
}

/* ---------- 8 / 9 reflections (HERO shimmer: identical pitch sequence, set B offset half a strip) ---------- */
function reflection(c: Cfg, g: Geo, hv: { rowH: Poly[][]; archHole: Poly }, set: "a" | "b", id: string): Layer {
  const rp = R(c.k * 100 + 20), out: Frag[] = [];
  const clip = intersect(rect(-200, c.wy, c.W + 400, c.refMax - c.wy), c.free);
  const mids = union(...g.mid.map((q) => mirror(q.shape, q.base)));
  const fars = union(...g.farRows.flat().map((q) => mirror(q.shape, q.base)));
  const wall = union(...hv.rowH.flat().map((h) => mirror([h], c.wy)), mirror([hv.archHole], c.wy));
  const lightSh = union(c.beam);
  const specs: [Shape, string, number][] = [
    [intersect(mids, clip), P.mid!, 0.6],
    [intersect(fars, clip), P.mid!, 0.45],
    [intersect(union(wall, lightSh), clip), P["accent-2"]!, 0.5],
  ];
  const strips: [number, number][] = [];
  const pitch0 = Array.from({ length: 72 }, () => rp.range(8, 14));
  let y = c.wy + (set === "b" ? pitch0[0]! / 2 : 0);
  for (const p of pitch0) { if (y > c.refMax) break; strips.push([y, p * 0.6]); y += p; }
  const dx = set === "a" ? 1 : -1;
  for (const [shape, fill, op] of specs) {
    const parts: Shape[] = strips.map(([sy, sh], i) => {
      const part = intersect(shape, rect(-300, sy, c.W + 600, sh));
      return part.map((ring) => ring.map(([x, yy]) => [x + dx * Math.sin(i * 0.9 + (set === "a" ? 0 : 2)) * 3, yy] as Pt));
    }).filter((p) => p.length);
    if (parts.length) out.push(plain(union(...parts), fill, op));
  }
  return layer(id, set === "a" ? 8 : 9, ...out);
}

/* ---------- 10 shafts (static: oculus beam landing on the water, clipped clear of card area) ---------- */
function shaftsL(c: Cfg, id: string): Layer {
  const fr = ([-8, 0, 8] as const).map((a, i) => {
    const dx = a * 5, op = i === 1 ? 0.22 : i === 0 ? 0.16 : 0.14;
    return shaft(c.oc[0] + dx, c.shaftY, 44, 170, c.shaftLen, a, P["accent-2"]!, op);
  });
  return layer(id, 10, clipAll(fr, [c.free]));
}

/* ---------- 11 card-wall (calm zone: C2 >= 85%, mid-2 details <= 40 px only; structures() + faceDetail niches) ---------- */
type Calm = {
  x0: number; x1: number; ledges: number[]; cols: [number, number][]; colTop: number; colBase: number;
  stair: [number, number, number, number]; waterY: number; waterBot: number;
};
const CALM_D: Calm = {
  x0: -170, x1: 774, ledges: [255, 368, 480, 592, 700], cols: [[100, 148], [412, 128], [720, 138]],
  colTop: -100, colBase: 800, stair: [484, 640, 190, 160], waterY: 800, waterBot: 1180,
};
const CALM_P: Calm = {
  x0: -170, x1: 1250, ledges: [905, 1015, 1125, 1235, 1345], cols: [[130, 148], [540, 128], [950, 148]],
  colTop: 868, colBase: 1500, stair: [640, 1340, 210, 160], waterY: 1500, waterBot: 1980,
};

function cardWall(c: Cfg, k: Calm, id: string): Layer {
  const r = R(c.k * 100 + 11), out: Frag[] = [], L = c.oc;
  // All large background slabs strictly C2 (gr-900..gr-700).
  const back = [P.near!, cm("gr-800", "gr-700", 0.5), P["near-dark"]!, cm("gr-900", "gr-800", 0.5), P["gate-mid"]!];
  const T_ = k.ledges.map((y, i) => harmonicSteps(r, () => y, k.x0, k.x1, k.waterY, 6, c.k * 1100 + i * 29));

  // Calm water under the card area: C2 fills + tiny <= 36 px ripple slits in mid-2.
  out.push(paper(cut(rect(k.x0, k.waterY, k.x1 - k.x0, k.waterBot - k.waterY), r, 2, 40), P.near!, B.mid, L, { rm: 0.25, rim: P.rim! }));
  out.push(plain(cut(rect(k.x0, k.waterY + (k.waterBot - k.waterY) * 0.38, k.x1 - k.x0, (k.waterBot - k.waterY) * 0.62), r, 2, 40), P["near-dark"]!));
  const rip = scatter(r, { x0: k.x0 + 24, y0: k.waterY + 14, x1: k.x1 - 24, y1: k.waterBot - 30 }, 24, (x, y) => rect(x, y, r.range(14, 36), 3), 18);
  out.push(plain(rip, P["mid-2"]!, 0.72));

  // Terraced calm ledges with varied structures() (D11), faceDetail-style dark niches, ferns.
  T_.forEach((t, i) => {
    out.push(paper(t.poly, back[i % back.length]!, B.mid, L, { rm: 0.25, rim: P.rim! }));
    const wn: Poly[] = [];
    for (let x = k.x0 + 22; x < k.x1 - 22; x += r.range(18, 52)) {
      if (r() < 0.35) continue;
      const w = r() < 0.15 ? r.range(9, 13) : r.range(3.5, 8);
      wn.push(arch(r, x, t.top(x) + r.range(24, 58), w, w * r.range(1.35, 1.9), 0.25));
    }
    if (wn.length) out.push(plain(union(...wn), i % 2 ? P.gate! : P["gate-mid"]!));

    const sts = structures(r, { x0: k.x0 + 24, x1: k.x1 - 24, baseY: (x) => t.top(x) + 2, k: 0.58, n: 6, minGap: 36, maxGap: 112 });
    if (sts.length) {
      out.push(paper(union(...sts.map((s) => s.body)), i % 2 ? P.gate! : P["gate-mid"]!, B.mid, L, {
        holes: sts.flatMap((s) => s.holes), rm: 0.25, rim: P.rim!,
      }));
    }
    const veg: Shape[] = [];
    for (let n = 0; n < 4; n++) {
      const x = r.range(k.x0 + 20, k.x1 - 20);
      veg.push(fern(r, x, t.top(x) + 2, r.range(16, 36), r.range(-0.6, 0.6)));
    }
    out.push(plain(union(...veg), P["gate-mid"]!));
  });

  // Three near columns in shadow: strictly C2 body fills, varied stone courses, varied faceDetail niches.
  k.cols.forEach(([x, w], i) => {
    const prof = (i % 3) as 0 | 1 | 2;
    const sh = cisternColumn(r, x, k.colBase, w, k.colBase - k.colTop, prof, c.k === 2, c.k * 1200 + i * 41);
    const courses = variedCourses(r, x, w * 0.42, k.colTop + 60, k.colBase - 50);
    out.push(paper(sh, P["near-dark"]!, B.near, L, { rm: 0.25, rim: P.rim! }));
    out.push(paper(intersect(sh, cut(rect(x + w * 0.02, k.colTop - 50, w, 4000), r, 1.2, 40)), P.near!, { ...B.mid, off: 4 }, L, { shadow: false, rm: 0.25, rim: P.rim! }));
    // Narrow lit detail strip (<= 26 px) in mid-2 allowed on details <= 40 px.
    out.push(plain(intersect(sh, cut(rect(x + w * 0.34, k.colTop - 50, 22, 4000), r, 1.2, 40)), P["mid-2"]!, 0.65));
    out.push(plain(intersect(sh, union(...courses)), P.gate!, 0.72));
    // Niches on column: varied sizes & uneven vertical spacing.
    const ns: Poly[] = [];
    let ny = k.colTop + 120 + i * 28, prevNy = 0;
    while (ny < k.colBase - 90) {
      let step = r.range(95, 210);
      for (let t = 0; t < 6 && prevNy && Math.abs(step - prevNy) / prevNy < 0.16; t++) step = r.range(95, 210);
      if (r() > 0.25) {
        const nw = r() < 0.25 ? r.range(10, 14) : r.range(5, 9);
        ns.push(arch(r, x - w * 0.1 + r.range(-10, 10), ny, nw, nw * r.range(1.6, 2.2), 0.3));
      }
      prevNy = step;
      ny += step;
    }
    if (ns.length) out.push(plain(union(...ns), P.gate!));
  });

  // Floating stair climbing out of the water: keeps regular treads (one crafted object), C2 fills.
  const [sx, sy, sw, sh2] = k.stair;
  out.push(paper(stairs(sx, sy, sw, sh2, Math.round(sh2 / 6), 1), P.near!, B.mid, L, { rm: 0.25, rim: P.rim! }));
  out.push(paper(stairs(sx + 8, sy + 10, sw - 8, sh2 - 10, Math.round((sh2 - 10) / 6), 1), P["near-dark"]!, { ...B.mid, off: 3 }, L, { rm: 0.25, rim: P.rim!, shadow: false }));

  // 30 dark arches per faceDetail rules (85% 3-8 px, 15% 9-13 px, gaps 12-46 px, >= 25% skipped), C2 fills.
  const tiny: Poly[] = [];
  for (let row = 0; row < 4 && tiny.length < 32; row++) {
    const ry = k.ledges[0]! + 40 + ((k.waterY - k.ledges[0]! - 80) * row) / 3.5;
    for (let x = k.x0 + 26; x < k.x1 - 26 && tiny.length < 32; x += r.range(14, 46)) {
      if (r() < 0.34) continue;
      const w = r() < 0.15 ? r.range(9, 13) : r.range(3.5, 8);
      tiny.push(arch(r, x, ry + r.range(-18, 18), w, w * r.range(1.4, 1.95), 0.25));
    }
  }
  out.push(plain(union(...tiny), P.gate!, 0.85));
  return layer(id, 11, ...out);
}

/* ---------- 12 steps-near (calm C2 base + varied broken balustrade) ---------- */
function stepsNear(c: Cfg, id: string): Layer {
  const r = R(c.k * 100 + 12), out: Frag[] = [], L = c.oc;
  const prof: Pt[] = c.k === 1
    ? [[-170, 968], [700, 962], [1000, 980], [1400, 1004], [1920, 1030], [2100, 1030]]
    : [[-170, 1640], [300, 1630], [700, 1656], [1100, 1636], [1250, 1640]];
  const base = c.k === 1 ? 1180 : 2000, x0 = -170, x1 = c.W + 170, pr = interp(prof);
  const bandsN = c.k === 1 ? 2 : 3, fernN = c.k === 1 ? 14 : 16;
  const t = harmonicSteps(r, pr, x0, x1, base, 7, c.k * 1200 + 3);

  // Stacked C2 tiers (gr-900, gr-800, gr-700).
  out.push(...tiers(t.poly, [BIG], [P["gate-mid"]!, P["near-dark"]!, P.near!], 12, B.near, L, { rm: 0.25, rim: P.rim! }));
  const inner = offset(t.poly, -30);
  const tones = [P["near-dark"]!, P.near!, cm("gr-900", "gr-800", 0.5), cm("gr-800", "gr-700", 0.5)];
  // Step lip highlights (height 5 px, <= 40 px segments in C2/mid-2).
  out.push(sheet(union(...t.st.map((s) => rect(s.a, s.y, Math.min(38, s.b - s.a), 5))), P["mid-2"]!, {
    shadow: { dx: 0, dy: 3, blur: 4, opacity: 0.3, color: P.shadow! },
  }));

  for (let b = 0; b < bandsN; b++) {
    const bt = harmonicSteps(r, (x) => pr(x) + 38 + b * ((base - pr(x)) / (bandsN + 0.6)), x0, x1, base + 40, 8, c.k * 1200 + 20 + b * 7);
    out.push(sheet(intersect(bt.poly, inner), tones[b % 4]!, {
      shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.3, color: P.shadow! },
      edge: { light: [0, -1], width: 1.5, color: mix(tones[b % 4]!, P.rim!, 0.2) },
    }));
    // Varied dark niches per faceDetail rules.
    const wn: Poly[] = [];
    for (let x = x0 + 34; x < x1 - 34; x += r.range(24, 72)) {
      if (r() < 0.35) continue;
      const w = r() < 0.15 ? r.range(9, 13) : r.range(4, 8);
      wn.push(arch(r, x, bt.top(x) + r.range(20, 48), w, w * r.range(1.4, 1.9), 0.25));
    }
    if (wn.length) out.push(plain(union(...wn), P.gate!));
    const sts = structures(r, { x0: x0 + 40, x1: x1 - 80, baseY: (x) => bt.top(x) + 2, k: 0.62, n: 4, minGap: 140, maxGap: 340 });
    if (sts.length) {
      out.push(paper(union(...sts.map((s) => s.body)), P["near-dark"]!, B.mid, L, {
        holes: sts.flatMap((s) => s.holes), rm: 0.25, rim: P.rim!,
      }));
    }
  }

  // Small stone pebbles (<= 20 px, allowed mid-2 detail) + dark cracks.
  const peb = scatter(r, { x0: x0 + 10, y0: pr(x0 + 400) + 30, x1: x1 - 10, y1: base - 30 }, 96, (x, y) => cut(rect(x, y, r.range(6, 20), r.range(4, 10)), r, 1, 8));
  out.push(plain(peb, P["mid-2"]!, 0.7));
  const cracks = Array.from({ length: 30 }, () => {
    const x = r.range(x0 + 20, x1 - 20), y = pr(x) + r.range(30, 90);
    return rotRect(x, y, 3.5, r.range(22, 66), r.range(1.1, 2.0));
  });
  out.push(plain(union(...cracks), P.gate!));

  // Ferns & hanging roots in uneven clusters.
  const fr: Shape[] = [], rt: Shape[] = [];
  for (let i = 0; i < fernN; i++) {
    const x = r.range(x0 + 20, x1 - 20);
    fr.push(fern(r, x, t.top(x) + 3, r.range(24, 62), r.range(-0.65, 0.65)));
  }
  for (let i = 0; i < 8; i++) {
    const x = r.range(x0 + 40, x1 - 40);
    rt.push(roots(r, x, t.top(x) + 8, r.range(22, 36), r.range(40, 105), r.int(3, 5), 1));
  }
  out.push(plain(union(...fr, ...rt), P.gate!));

  // Broken balustrade: varied gaps (>= 15% diff + wide missing sections) and varied post heights/styles.
  const parts: Poly[] = [];
  let bx = c.k === 1 ? 770 : 60;
  const bxEnd = c.k === 1 ? 1740 : 740;
  let prevGap = 0, prevH = 0;
  while (bx < bxEnd) {
    let gap = r() < 0.22 ? r.range(68, 128) : r.range(24, 58);
    for (let q = 0; q < 8 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.16; q++) gap = r.range(24, 62);
    let h = r.range(14, 38);
    for (let q = 0; q < 6 && prevH && Math.abs(h - prevH) / prevH < 0.16; q++) h = r.range(14, 38);
    const by = t.top(bx) + 2, pw = r.range(7, 12);
    parts.push(rect(bx, by - h, pw, h), rect(bx - 3, by - 5, pw + 6, 5));
    if (h > 24) parts.push(rect(bx - 2, by - h - 5, pw + 4, 5));
    if (gap < 64 && h > 22 && r() < 0.55) parts.push(rect(bx + pw, by - h + 5, Math.min(gap - 2, r.range(16, 46)), 5));
    prevGap = gap;
    prevH = h;
    bx += gap;
  }
  out.push(paper(union(...parts), P["near-dark"]!, B.mid, L, { rm: 0.25, rim: P.rim! }));
  return layer(id, 12, ...out);
}

/* ---------- 14 / 15 gates (pilot G4 dressing; NO gateFx) ---------- */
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
const pin = (segs: Seg[], a: number, b: number, p: number): Seg[] => segs.map((s) => (s.b > a && s.a < b ? { ...s, p } : s));
function edgePts(segs: Seg[], vOf: (p: number) => number, seed: number): Pt[] {
  const raw: Pt[] = [];
  for (const s of segs) {
    const n = Math.max(1, Math.round((s.b - s.a) / 28));
    for (let i = 0; i <= n; i++) raw.push([vOf(s.p), s.a + ((s.b - s.a) * i) / n]);
  }
  // Harmonic micro-edge (bible sec 3.2 gate recipe: A0 4-6, L0 60-90), displaced horizontally so diagonal phase steps stay clean.
  const yPts: Pt[] = raw.map(([, y]) => [0, y]);
  const disp = harmonic(yPts, seed, 4.5, 75, 0, 8);
  const xAt = interp(raw.map(([x, y]) => [y, x] as Pt));
  return disp.map(([dx, y]) => [xAt(y) + dx, y] as Pt);
}
const crossX = (poly: Poly, y: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) out.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
  }
  return out;
};

const GF = [T["gr-950"]!, T["gr-900"]!, cm("gr-900", "gr-800", 0.5)];

function gates(
  c: Cfg, ids: [string, string], xl: (p: number) => number, gap: number, shift: number,
  outer: [number, number], seed: number, pinA?: [number, number], chain?: number,
) {
  const rs = R(seed + 2), P_ = c.k === 2;
  let segs = phaseSegs(rs, -60, c.H + 60, 110, 200);
  if (pinA) segs = pin(segs, pinA[0], pinA[1], 1);
  const xr = (p: number) => xl(p) + gap;
  const pl = edgePts(segs, xl, seed * 10 + 1);
  const pr = edgePts(segs, xr, seed * 10 + 2);
  const polyL: Poly = [[outer[0], -60], ...pl, [outer[0], c.H + 60]];
  const polyR: Poly = [[outer[1], -60], ...pr, [outer[1], c.H + 60]];

  let minOv = 1e9, covL = 0, covR = 0, samples = 0;
  for (let y = -60; y < c.H + 60; y += 0.5) {
    const lx = Math.max(...crossX(polyL, y + 0.25)), rx = Math.min(...crossX(polyR, y + 0.25));
    minOv = Math.min(minOv, lx + shift - (rx - shift));
    if (y >= 0 && y < c.H) { covL += Math.max(0, lx); covR += Math.max(0, c.W - rx); samples++; }
  }

  const build = (poly: Poly, right: boolean, pts: Pt[], rm: number, rs2: number, colAt: number): Frag[] => {
    const r = R(rs2), nx = right ? -1 : 1, edge: Shape[] = [], vOf = right ? xr : xl;
    segs.forEach((s, i) => {
      const nxt = segs[i + 1]; if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) {
        const t = r();
        edge.push(
          t < 0.28 ? fern(r, cx, u, r.range(24, 46), nx * r.range(0.3, 0.9))
            : t < 0.54 ? column(r, cx, u, r.range(12, 18), r.range(28, 56), true)
              : t < 0.78 ? pine(r, cx, u, r.range(36, 62))
                : (() => { const q = ruinWall(r, cx - 24, u + 1, r.range(42, 60), r.range(28, 40)); return difference(q.body, ...q.holes); })(),
        );
      } else {
        edge.push(roots(r, cx, u - 2, r.range(16, 24), r.range(50, 120), 3, 1), vine(r, cx, u - 2, r.range(40, 100), 8));
      }
    });
    for (let i = 0; i < pts.length; i += 6) {
      const [v, u] = pts[i]!, t = r();
      if (t < 0.45) edge.push(vine(r, v - nx * 3, u, r.range(50, 130), 10));
      else if (t < 0.72) edge.push(roots(r, v - nx * 4, u, 14, r.range(40, 100), 3, 1));
      else edge.push(fern(r, v - nx * 4, u, r.range(26, 52), nx * r.range(0.4, 1)));
    }
    // Lower dark column fragment at the inner edge.
    edge.push(column(r, colAt, c.H + 40, 82, c.H * 0.38, true));
    // Desktop gate-r: static hanging chain + dark cage (one crafted object, static per Direction C).
    if (right && chain !== undefined) {
      const cx = chain, links: Poly[] = [];
      for (let y = -70; y < 270; y += 17) links.push(...toShape(difference(ellipse(cx, y, 6, 10, 10), ellipse(cx, y, 2.6, 6, 8))));
      const cage = difference(cut(rect(cx - 34, 270, 68, 96), r, 1, 30), ...[-22, -8, 8, 22].map((o) => rect(cx + o - 2, 282, 4, 70)));
      edge.push(union(links), cage, union([[cx - 6, 262], [cx + 6, 262], [cx, 286]] as Poly));
    }

    const body = union(poly, ...edge);
    const out = tiers(body, [BIG], GF, 16, B.gate, c.oc, { rm, rim: P["rim-gate"]! });

    // Pilot G4 interior dressing inside offset(poly, -34): strata, ruin walls, trunks/piers, pines, scattered tiny windows.
    const xa = right ? Math.min(...pts.map((p) => p[0])) - 10 : outer[0];
    const xb = right ? outer[1] : Math.max(...pts.map((p) => p[0])) + 10;
    const inner = offset(poly, -34);
    const nb = P_ ? 14 : 11;
    strata(r, { x0: xa, x1: xb, y: -40, base: c.H + 60, bands: nb }).forEach((s, i) =>
      out.push(paper(intersect(s, inner), mix(T["gr-950"]!, T["gr-800"]!, 0.2 + 0.55 * (((i * 5) % 7) / 7)), B.mid, c.oc, {
        rm: 0.25, rim: P["rim-gate"]!, noInner: true, shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 },
      })));
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i++) {
      const by = -40 + (((c.H + 100) * i) / nb) * 0.9 + 20;
      for (let x = xa + r.range(0, 60); x < xb - 120; x += r.range(150, 260)) {
        const q = ruinWall(r, x, by, r.range(110, 190), r.range(34, 70));
        walls.push(q.body);
        wh.push(...q.holes);
      }
    }
    if (walls.length) {
      out.push(paper(intersect(union(...walls), inner), cm("gr-900", "gr-800", 0.35), B.mid, c.oc, {
        holes: wh, rm: 0.25, rim: P["rim-gate"]!, noInner: true,
      }));
    }
    const trunks: Poly[] = [];
    for (let x = xa + 30; x < xb - 30; x += r.range(95, 175)) {
      const w0 = r.range(22, 42), top = r.range(-60, 200), tw = w0 * 0.58;
      trunks.push(cut([[x - w0, c.H + 60], [x - tw, top], [x + tw, top], [x + w0, c.H + 60]], r, 1.5, 50));
    }
    if (trunks.length) {
      out.push(paper(intersect(union(...trunks), inner), cm("gr-950", "gr-900", 0.55), B.mid, c.oc, {
        rm: 0.25, rim: P["rim-gate"]!, noInner: true,
      }));
    }
    const pines = scatter(r, { x0: xa, y0: 120, x1: xb, y1: c.H + 40 }, P_ ? 48 : 38, (x, y) => pine(r, x, y, r.range(140, 260)), 72);
    out.push(paper(intersect(pines, inner), T["gr-900"]!, B.mid, c.oc, {
      rm: 0.25, rim: P["rim-gate"]!, noInner: true,
    }));
    const wn: Poly[] = [];
    for (let i = 0; i < 84; i++) {
      const x = r.range(xa + 20, xb - 20), y = r.range(60, c.H);
      const ww = r() < 0.2 ? r.range(8.5, 11) : r.range(4, 8);
      wn.push(arch(r, x, y, ww, ww * r.range(1.4, 1.9), 0.3));
    }
    out.push(plain(intersect(union(...wn), inner), T["gr-950"]!));
    return out;
  };

  const lowL = Math.max(...pl.filter((p) => p[1] > c.H * 0.7).map((p) => p[0])) + 6;
  const lowR = Math.min(...pr.filter((p) => p[1] > c.H * 0.7).map((p) => p[0])) - 6;
  const gl = layer(ids[0], 14, ...build(polyL, false, pl, 0.25, seed + 3, lowL));
  const gr = layer(ids[1], 15, ...build(polyR, true, pr, c.k === 1 ? 0.5 : 0.25, seed + 4, lowR));
  return {
    gl, gr, minOv,
    covL: (covL / (samples * c.W)) * 100,
    covR: (covR / (samples * c.W)) * 100,
    restL: [Math.min(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[0]))],
    restR: [Math.min(...pr.map((p) => p[0])), Math.max(...pr.map((p) => p[0]))],
  };
}

/* ---------- assemble ---------- */
const geoD = geometry(D), geoP = geometry(Pp);
const vfD = vaultFar(D, "vault-far"), vfP = vaultFar(Pp, "vault-far-p");
// Desktop: rest edges gate-l ~195-330, gate-r ~1500-1635 (pinned p=1 at y 480-760 so the exit arch stays clear).
const gD = gates(D, ["gate-l", "gate-r"], (p) => 195 + 135 * p, 1305, 700, [-800, 2720], 14, [480, 760], 1515);
const gP = gates(Pp, ["gate-l-p", "gate-r-p"], (p) => 110 + 90 * p, 790, 460, [-560, 1640], 24);

// 15 layers per composition (dust & dust-p cut; depths unchanged, gap at 13).
const dLayers: Layer[] = [
  bgL(D, "bg"), vfD.layer, columnsFar(D, geoD, "columns-far"), mistFar(), oculusL(D, "oculus"), columnsMid(D, geoD, "columns-mid"),
  vaultRibs(D, "vault-ribs"), waterL(D, geoD, "water"), reflection(D, geoD, vfD, "a", "reflection-a"), reflection(D, geoD, vfD, "b", "reflection-b"),
  shaftsL(D, "shafts"), cardWall(D, CALM_D, "card-wall"), stepsNear(D, "steps-near"), gD.gl, gD.gr,
];
const pLayers: Layer[] = [
  bgL(Pp, "bg-p"), vfP.layer, columnsFar(Pp, geoP, "columns-far-p"), oculusL(Pp, "oculus-p"), columnsMid(Pp, geoP, "columns-mid-p"),
  vaultRibs(Pp, "vault-ribs-p"), waterL(Pp, geoP, "water-p"), reflection(Pp, geoP, vfP, "a", "reflection-a-p"), reflection(Pp, geoP, vfP, "b", "reflection-b-p"),
  shaftsL(Pp, "shafts-p"), cardWall(Pp, CALM_P, "card-wall-p"), stepsNear(Pp, "steps-near-p"), gP.gl, gP.gr,
];

// [scale, quality]; bakeLayer applies effective scale = max(scale, min(1, scale * 1.45)).
const BAKE: Record<string, [number, number]> = {
  bg: [0.35, 48], "vault-far": [0.52, 54], "columns-far": [0.48, 52], "mist-far": [0.35, 44],
  oculus: [0.5, 52], "columns-mid": [0.58, 56], "vault-ribs": [0.48, 52], water: [0.52, 54],
  "reflection-a": [0.35, 45], "reflection-b": [0.35, 45], shafts: [0.35, 44],
  "card-wall": [0.5, 52], "steps-near": [0.5, 52], "gate-l": [0.4, 45], "gate-r": [0.4, 45],
};
const SQ: Record<string, Squeeze> = {
  bg: [1, 48, 100], "vault-far": [1, 48, 72], "columns-far": [1, 48, 70], "mist-far": [1, 44, 68],
  oculus: [1, 50, 74], "columns-mid": [1, 52, 74], "vault-ribs": [1, 48, 72], water: [1, 50, 74],
  "reflection-a": [1, 44, 64], "reflection-b": [1, 44, 64], shafts: [1, 42, 65],
  "card-wall": [1, 48, 72], "steps-near": [1, 48, 72], "gate-l": [0.9, 43, 68], "gate-r": [0.9, 43, 68],
};

const all = [...dLayers, ...pLayers];
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [scale, quality] = BAKE[l.id.replace(/-p$/, "")] ?? [0.5, 50];
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
}

await squeeze(SLUG, baked, SQ, [1, 46, 70]);

const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, include: string[], place: Record<string, { x?: number; y?: number; s?: number }> = {}) => ({
  width, height,
  layers: include.map((id) => {
    const b = baked.get(id)!, p = place[id] ?? {}, s = p.s ?? 1;
    return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x * s + (p.x ?? 0)), y: r1(b.y * s + (p.y ?? 0)), w: r1(b.w * s), h: r1(b.h * s), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});

const dIds = dLayers.map((l) => l.id);
const pIds = [...pLayers.slice(0, 3).map((l) => l.id), "mist-far", ...pLayers.slice(3).map((l) => l.id)];
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = {
  slug: SLUG,
  compositions: {
    desktop: compose(D.W, D.H, dIds),
    // Place shared mist-far right on the portrait far water line (~y 530-640, above y 864 calm zone).
    portrait: compose(Pp.W, Pp.H, pIds, { "mist-far": { x: -460, y: 105, s: 0.72 } }),
  },
  bytes: total,
};
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop", T["gr-950"]!);
await composite(SLUG, "portrait", T["gr-950"]!);

const realMp = async (ids: string[]) => {
  let px = 0;
  for (const id of ids) {
    const m = await sharp(join(ROOT, "public/art", SLUG, `${id}.webp`)).metadata();
    px += (m.width ?? 0) * (m.height ?? 0);
    if ((m.width ?? 0) > 4096 || (m.height ?? 0) > 4096 || (m.width ?? 0) * (m.height ?? 0) > 4.2e6) {
      throw new Error(`layer ${id} exceeds sprite cap: ${m.width}x${m.height}`);
    }
  }
  return px / 1e6;
};

console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, `(KB ${(total / 1024).toFixed(1)}, budget <= 450 KB)`);
console.log("decoded MP desktop", (await realMp(dIds)).toFixed(2), "portrait", (await realMp(pIds)).toFixed(2), "(cap <= 12 MP)");
console.log("gate-l rest x", gD.restL.map(Math.round), `cov ${gD.covL.toFixed(1)}% | gate-r rest x`, gD.restR.map(Math.round), `cov ${gD.covR.toFixed(1)}% | sum ${(gD.covL + gD.covR).toFixed(1)}% | closed min overlap`, gD.minOv.toFixed(1));
console.log("gate-l-p rest x", gP.restL.map(Math.round), `cov ${gP.covL.toFixed(1)}% | gate-r-p rest x`, gP.restR.map(Math.round), `cov ${gP.covR.toFixed(1)}% | sum ${(gP.covL + gP.covR).toFixed(1)}% | closed min overlap`, gP.minOv.toFixed(1));
if (gD.minOv < 80 || gP.minOv < 80) throw new Error("gate closed overlap < 80");
for (const [id, b] of baked) console.log(" ", id.padEnd(16), String(b.bytes).padStart(7));
