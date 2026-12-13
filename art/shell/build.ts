// shell: the reverse side of the Hollow Mountain at night (projects lane intro), Direction C "Section A-A".
// Run: npx tsx art/shell/build.ts
// Per-band bake settings (bible s13) -> bakeLayer per layer, manifest written here in the bakeBeat shape.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { squeeze } from "../ambient/squeeze.ts";
import {
  ROOT, arch, bakeLayer, bounds, bridge, column, composite, cut, difference, ellipse, fern, glow, harmonic,
  intersect, lantern, layer, mist, mix, offset, pine, rect, ridgeH, rng, roots, ruinWall, scatter, sheet, spanAt, stairs,
  strata, structure, topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "shell";
// Art bible v3 tokens (graphite family + ember window light only)
const T = {
  "gr-950": "#0a0d10", "gr-900": "#11161b", "gr-800": "#1a2128", "gr-700": "#252e37", "gr-600": "#36424d",
  "gr-500": "#55626e", "gr-400": "#7b8794", "gr-300": "#a3adb7", "gr-200": "#c8d0d7", "gr-100": "#e6eaee",
  "sh-gr": "#050709",
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318",
  "em-500": "#b0461f", "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "sh-em": "#0d0402",
} as const;
type Tok = keyof typeof T;
const tm = (a: Tok, b: Tok, t: number) => mix(T[a], T[b], t);

// Direction C palette mapping (agents/art-beats/shell.md)
const P: Palette = {
  sky: tm("gr-950", "gr-900", 0.5),
  "sky-haze": T["gr-800"],
  star: T["gr-200"],
  moon: T["gr-100"],
  "moon-shade": T["gr-300"],
  "far-1": T["gr-500"],
  "far-2": T["gr-600"],
  "shell-far": tm("gr-700", "gr-600", 0.5),
  shell: T["gr-600"],
  "shell-lit": T["gr-500"],
  "shell-shade": T["gr-700"],
  ledge: tm("gr-600", "gr-500", 0.3),
  near: T["gr-900"],
  "near-dark": T["gr-950"],
  gate: T["gr-950"],
  mist: T["gr-400"],
  "rim-cool": T["gr-400"],
  window: T["em-400"],
  "window-core": T["em-200"],
  "window-light": T["em-300"],
  shadow: T["sh-gr"],
};

const W = 1920, H = 1080, PW = 1080, PH = 1920;
const R = (n: number) => rng(50500 + n);
// Moon upper left L = [-0.62, -0.78] -> shadow falls down-right (+0.62, +0.78)
const LV: Pt = (() => { const d = Math.hypot(-0.62, -0.78); return [-0.62 / d, -0.78 / d]; })();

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
const cn = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);
const diamond = (x: number, y: number, s: number): Poly => [[x, y - s], [x + s * 0.65, y], [x, y + s], [x - s * 0.65, y]];
const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

type PaperOpts = {
  holes?: (Poly | Shape)[];
  rm?: number;
  rimTarget?: string;
  opacity?: number;
  noRim?: boolean;
  shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number };
  noInner?: boolean;
};

/** One sheet with the band recipe; key light L (moon, upper left), shadow away from it, rim toward it. */
function paper(shape: Poly | Shape, fill: string, b: Band, o: PaperOpts = {}): Frag {
  return sheet(shape, fill, {
    holes: o.holes,
    opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow!, blur: b.blur, opacity: b.op, dx: -LV[0] * b.off, dy: -LV[1] * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: LV, width: b.rw, color: mix(fill, o.rimTarget ?? P["rim-cool"]!, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow! } : undefined,
  });
}

/** Stacked sheets clipped to a region (pilot `tiers` pattern): fills[0] outermost, each tier inset. */
function tiers(outline: Poly | Shape, clip: Shape, fills: string[], inset: number, b: Band, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  const base = union(outline);
  fills.forEach((f, i) => {
    const sh = intersect(i ? offset(base, -inset * i) : base, clip);
    if (!sh.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(sh, f, bb, o));
  });
  return out;
}

/** Varied paper cloud (Direction C): bump radii 0.6-1.4x, one bump in five dropped. */
function cloudV(r: Rng, cx: number, cy: number, w: number, h: number): Shape {
  const parts: Poly[] = [cut(ellipse(cx, cy + h * 0.18, w * 0.46, h * 0.24, 24), r, 1.3, 36)];
  const n = Math.max(5, Math.round(w / (h * 0.68)));
  const dropPhase = r.int(0, 5);
  let prevK = 0;
  for (let i = 0; i < n; i++) {
    if ((i + dropPhase) % 5 === 2 && i > 0 && i < n - 1) continue; // drop 1 bump in 5
    const t = (i + 0.5) / n;
    const env = Math.sin(Math.PI * t) ** 0.78;
    let rk = r.range(0.6, 1.4);
    for (let tries = 0; tries < 6 && prevK && Math.abs(rk - prevK) / prevK < 0.15; tries++) rk = r.range(0.6, 1.4);
    prevK = rk;
    const rad = h * 0.4 * (0.42 + 0.58 * env) * rk;
    parts.push(ellipse(cx + (t - 0.5) * w * 0.82, cy - rad * 0.16 + h * 0.12 - env * h * 0.16, rad * 1.18, rad, 14));
  }
  return difference(union(...parts), rect(cx - w, cy + h * 0.3, w * 2, h));
}

/** Pine clusters of 1-5 trees with heights differing >= 15% inside each cluster and varied gaps 20-120 px (D11). */
function pineClusters(
  r: Rng, x0: number, x1: number, baseY: (x: number) => number, hMin: number, hMax: number,
  o: { gapMin?: number; gapMax?: number; skip?: (x: number) => boolean } = {},
): Shape[] {
  const out: Shape[] = [];
  const gMin = o.gapMin ?? 20, gMax = o.gapMax ?? 120;
  let x = x0 + r.range(8, 36), prevGap = 0;
  while (x < x1 - 12) {
    const count = r.int(1, 6); // 1..5 inclusive
    let prevH = 0;
    for (let k = 0; k < count && x < x1 - 8; k++) {
      let h = r.range(hMin, hMax);
      for (let t = 0; t < 10 && prevH && Math.abs(h - prevH) / prevH < 0.16; t++) h = r.range(hMin, hMax);
      if (!o.skip?.(x)) out.push(pine(r, x, baseY(x), h));
      prevH = h;
      x += r.range(h * 0.18, h * 0.32) + 4;
    }
    let gap = r.range(gMin, gMax);
    for (let t = 0; t < 8 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.12; t++) gap = r.range(gMin, gMax);
    prevGap = gap;
    x += gap;
  }
  return out;
}

/* ---------- windows contract (unchanged rects, order, group) ---------- */
type WinForm = "round" | "pointed" | "mullion" | "square";
type Win = {
  x: number; y: number; w: number; h: number;
  group: "web" | "data" | "hardware";
  spare: boolean;
  form: WinForm;
  balcW: 0 | 1 | 2;
  brack: 0 | 1;
};
const GROUPS: Win["group"][] = ["web", "web", "web", "web", "data", "data", "data", "hardware", "hardware", "hardware"];
// 4 forms assigned so no two neighbours in either row share a form (D11)
const WIN_FORMS: WinForm[] = [
  "round", "mullion", "pointed", "square", // row 1: web (0..3)
  "pointed", "square", "round", "mullion", "round", "pointed", // row 2: data (4..6) + hardware (7..9)
];
const BALC_W: (0 | 1 | 2)[] = [1, 0, 2, 1, 2, 0, 1, 0, 2, 1];
const BRACK_F: (0 | 1)[] = [0, 1, 0, 1, 1, 0, 1, 0, 1, 0];

const mkWins = (xy: [number, number][]): Win[] =>
  xy.map(([x, y], i) => ({
    x, y, w: 84, h: 120,
    group: GROUPS[i]!,
    spare: i === 6 || i === 9,
    form: WIN_FORMS[i]!,
    balcW: BALC_W[i]!,
    brack: BRACK_F[i]!,
  }));

const WIN_D = mkWins([[470, 470], [590, 470], [710, 470], [830, 470], [260, 690], [380, 690], [500, 690], [700, 690], [820, 690], [940, 690]]);
const WIN_P = mkWins([[336, 560], [444, 560], [552, 560], [660, 560], [190, 800], [298, 800], [406, 800], [590, 800], [698, 800], [806, 800]]);

/** Pointed lancet arch polygon filling width w, height h, base at by, centered at cx. */
function pointedArch(r: Rng, cx: number, by: number, w: number, h: number, jit = 0.4): Poly {
  const hw = w / 2, topY = by - h, spY = topY + Math.min(h * 0.44, w * 0.62);
  const pts: Poly = [[cx - hw, by], [cx - hw, spY]];
  const N = 8;
  for (let i = 1; i <= N; i++) {
    const t = i / N;
    const x = cx - hw * Math.pow(1 - t, 1.35);
    const y = spY - (spY - topY) * Math.sin((t * Math.PI) / 2);
    pts.push([x, y]);
  }
  for (let i = N - 1; i >= 0; i--) {
    const t = i / N;
    const x = cx + hw * Math.pow(1 - t, 1.35);
    const y = spY - (spY - topY) * Math.sin((t * Math.PI) / 2);
    pts.push([x, y]);
  }
  pts.push([cx + hw, by]);
  return jit > 0 ? cut(pts, r, jit, 18) : pts;
}

/** Build the window hole polygon for a given WinForm (>= 80% of rect width, full height minus head). */
function winHole(r: Rng, w: Win, pad = 0): Poly {
  const cx = w.x + w.w / 2, by = w.y + w.h;
  if (w.form === "pointed") return pointedArch(r, cx, by, w.w * 0.94 + pad * 2, w.h + pad, 0.4);
  if (w.form === "square") {
    const sw = w.w * 0.9 + pad * 2, sh = w.h - 12 + pad;
    return cut(rect(cx - sw / 2, by - sh, sw, sh), r, 0.4, 24);
  }
  return arch(r, cx, by, w.w + pad * 2, w.h + pad, 0.45);
}

/** Build tracery hole patterns for spare slots 6 (12 cells) and 9 (3 lights + rose). */
function spareTraceryHoles(r: Rng, w: Win, slotIndex: number): Poly[] {
  if (slotIndex === 6) {
    // Pattern A: 12 crafted cells (3 cols x 4 rows, top row arched to follow round head)
    const cells: Poly[] = [];
    const cw = 18, ch = 20, gx = 6, gy = 6;
    const x0 = w.x + (w.w - (3 * cw + 2 * gx)) / 2;
    const y0 = w.y + 18;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const cx = x0 + col * (cw + gx) + cw / 2;
        const cy = y0 + row * (ch + gy);
        if (row === 0) {
          const topOff = col === 1 ? -4 : 3;
          cells.push(arch(r, cx, cy + ch, cw - (col === 1 ? 0 : 2), ch - topOff, 0.2));
        } else {
          cells.push(rect(cx - cw / 2, cy, cw, ch));
        }
      }
    }
    return cells;
  }
  // Pattern B (slot 9): 3 lancet lights + circular rose in pointed head
  const cells: Poly[] = [];
  const cx = w.x + w.w / 2;
  const lw = 16, lgap = 6, lh = 58, lby = w.y + w.h - 6;
  for (const col of [-1, 0, 1]) {
    const lx = cx + col * (lw + lgap);
    cells.push(pointedArch(r, lx, lby, lw, col === 0 ? lh + 6 : lh, 0.2));
  }
  // Rose window in the upper pointed head: central oculus + 6 petals
  const ry = w.y + 34, rr = 12;
  cells.push(ellipse(cx, ry, 4.5, 4.5, 10));
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 - Math.PI / 6;
    cells.push(ellipse(cx + Math.cos(a) * rr, ry + Math.sin(a) * rr, 4.2, 4.2, 10));
  }
  return cells;
}

/* ---------- scene config ---------- */
type Cfg = {
  W: number; H: number; sfx: string; s: number; portrait: boolean;
  apex: Pt; outlinePts: Pt[]; bottom: number; divPts: Pt[];
  ledges: number[]; wins: Win[];
  hazeY: number; tinyWins: number;
  rangeBack: { x0: number; x1: number; y: number; A0: number; L0: number };
  rangeFront: { x0: number; x1: number; y: number; A0: number; L0: number };
  pineSpansBack: [number, number][]; pineSpansFront: [number, number][];
  farTowers: { x: number; kind: "spire" | "dome" | "pitched" | "tower" }[];
  clouds: [number, number, number, number, 0 | 1][];
  peaks: { pts: Pt[]; base: number; kinds: readonly ("pitched" | "dome" | "spire" | "broken")[] }[];
  runs: { x: number; y: number; w: number; flights: number; fh: number }[];
  bridges: { x0: number; x1: number; y: number; thick: number; arches: number }[];
  shoulderStructs: { kind: "tower" | "pitched" | "dome" | "spire"; x: number; y: number; k: number }[];
  crown: { kind: "spire" | "dome"; x: number; y: number; k: number };
  mound: number; path: { x: number; w: number; y0: number; y1: number }; nearY: number;
  lanterns: [number, number, number][];
  mists: [number, number, number, number, number][];
  clusters: { web: [number, number, number]; data: [number, number, number]; hw: [number, number, number] };
  slotGlow: number; hwSpareGlow: number;
  starSplit: (x: number, y: number) => boolean;
};

function scene(c: Cfg) {
  const s = c.sfx, wins = c.wins;
  const mk = (n: number) => R(c.s + n);

  // Harmonic mountain-shell outline (Direction C: harmonic A0 8, L0 260)
  const topLine = harmonic(c.outlinePts, 5100 + c.s, 8, 260, 70, 5);
  const S: Shape = union([...topLine, [topLine[topLine.length - 1]![0], c.bottom], [topLine[0]![0], c.bottom]]);
  const Sin = offset(S, -24);
  const keep = union(...wins.map((w) => rect(w.x - 12, w.y - 14, w.w + 24, w.h + 32)));

  // Harmonic lit / shade division
  const div = harmonic(c.divPts, 5200 + c.s, 6, 180, 0, 8);
  const lit: Shape = c.portrait
    ? union([[-1000, -1000], [c.W + 1000, -1000], ...[...div].reverse()])
    : union([[-1000, div[0]![1]], ...div, [-1000, div[div.length - 1]![1]]]);
  const shade: Shape = difference([BIG], lit);

  const sBounds = bounds(S);
  const spanCache = new Map<number, [number, number] | null>();
  const xSpan = (y: number): [number, number] | null => {
    const ky = Math.round(y / 8) * 8;
    if (!spanCache.has(ky)) spanCache.set(ky, spanAt(S, ky));
    return spanCache.get(ky) ?? null;
  };
  const insideShell = (x: number, y: number, m: number) => {
    if (y <= c.apex[1] + 24 || y >= c.bottom - 12) return false;
    const sp = xSpan(y);
    return !!sp && x > sp[0] + m && x < sp[1] - m;
  };
  const nearWin = (x: number, y: number, pad: number) =>
    wins.some((w) => x > w.x - pad && x < w.x + w.w + pad && y > w.y - pad && y < w.y + w.h + 30 + pad);

  // Window holes (4 varied forms, one rng reused across shell-face, balconies, glow-*)
  const rw = mk(2);
  const holes = wins.map((w) => winHole(rw, w, 0));

  /* 0 sky (full-canvas opaque C2 bands + static stars) */
  const sky = (() => {
    const r = mk(3), out: Frag[] = [];
    out.push(plain(rect(0, 0, c.W, c.H), P.sky!));
    out.push(plain(cut(rect(-20, c.hazeY - 220, c.W + 40, c.H - c.hazeY + 240), r, 3, 60), T["gr-900"]));
    out.push(plain(cut(rect(-20, c.hazeY - 90, c.W + 40, c.H - c.hazeY + 110), r, 3, 60), tm("gr-900", "gr-800", 0.5)));
    out.push(plain(cut(rect(-20, c.hazeY, c.W + 40, c.H - c.hazeY + 40), r, 3, 60), P["sky-haze"]!));
    const starReg = { x0: 0, y0: 0, x1: c.W, y1: c.hazeY };
    const allStars = scatter(r, starReg, 120, (x, y) => diamond(x, y, r.range(1.6, 2.9)), 20);
    const bright = allStars.filter((ring) => c.starSplit(ring[0]![0], ring[0]![1]));
    const calm = allStars.filter((ring) => !c.starSplit(ring[0]![0], ring[0]![1]));
    if (bright.length) out.push(plain(bright, P.star!, 0.85));
    if (calm.length) out.push(plain(calm, P.star!, 0.42)); // <= 0.5 in calm zone
    return layer("sky" + s, 0, ...out);
  })();

  /* 2 range-far: ridgeH(A0 70, L0 500, step 10), 2 different structure() kinds (k 0.25), clustered pines */
  const rangeFar = (() => {
    const r = mk(4), out: Frag[] = [];
    const rb = ridgeH(c.rangeBack.x0, c.rangeBack.x1, c.rangeBack.y, c.H + 220, c.rangeBack.A0, c.rangeBack.L0, 4101 + c.s, 10);
    const rf = ridgeH(c.rangeFront.x0, c.rangeFront.x1, c.rangeFront.y, c.H + 220, c.rangeFront.A0, c.rangeFront.L0, 4102 + c.s, 10);
    // Left/back range in far-1 (gr-500)
    out.push(...tiers(rb, [BIG], [P["far-1"]!, tm("gr-500", "gr-400", 0.2)], 5, B.far, { rimTarget: T["gr-500"], noInner: true }));
    // Right/front range: C2 base (shell-far) + thin far-2 (gr-600) upper tier so gr-600 stays <= 10% of desktop calm zone
    const rfClipTop = c.portrait ? [BIG] : [rect(-400, c.rangeFront.y - 120, c.W + 800, 155)];
    out.push(...tiers(rf, [BIG], [T["gr-800"], P["shell-far"]!], 5, B.far, { rm: 0.25, rimTarget: T["gr-500"], noInner: true }));
    out.push(paper(intersect(rf, rfClipTop), P["far-2"]!, B.far, { rm: 0.25, rimTarget: T["gr-500"], noInner: true }));
    const tb = topOf(rb), tf = topOf(rf);
    const pBack: Shape[] = [], pFront: Shape[] = [];
    for (const [a, b] of c.pineSpansBack) pBack.push(...pineClusters(r, a, b, (x) => tb(x) + 6, 13, 28, { gapMin: 18, gapMax: 68 }));
    for (const [a, b] of c.pineSpansFront) pFront.push(...pineClusters(r, a, b, (x) => tf(x) + 6, 13, 26, { gapMin: 18, gapMax: 72 }));
    if (pBack.length) out.push(plain(union(...pBack), P["shell-far"]!));
    if (pFront.length) out.push(plain(union(...pFront), T["gr-800"]));
    // 2 towers = 2 different structure() kinds (k 0.25)
    const bod: Shape[] = [], hol: Poly[] = [];
    for (const ft of c.farTowers) {
      const st = structure(r, ft.kind, ft.x, tf(ft.x) + 5, 0.25);
      bod.push(st.body);
      hol.push(...st.holes);
    }
    if (bod.length) out.push(paper(union(...bod), P["shell-far"]!, B.far, { holes: hol, rm: 0.25, rimTarget: T["gr-500"], noInner: true }));
    return layer("range-far" + s, 2, ...out);
  })();

  /* 3 clouds: bump radii 0.6-1.4x, 1 in 5 dropped; calm-side cloud in C2 */
  const clouds = (() => {
    const r = mk(5), out: Frag[] = [];
    for (const [cx, cy, w, h, calmSide] of c.clouds) {
      const cl = cloudV(r, cx, cy, w, h);
      if (calmSide === 0) {
        out.push(paper(cl, P["far-1"]!, B.far, { rm: 0.3, rimTarget: T["gr-400"], noInner: true }));
        const inner = offset(cl, -6);
        if (inner.length) out.push(paper(inner, P.mist!, B.far, { opacity: 0.42, shadow: false, noInner: true, noRim: true }));
      } else {
        // Calm-side thin bank in C2 tones (gr-800 / shell-shade)
        out.push(...tiers(cl, [BIG], [T["gr-800"], P["shell-shade"]!], 5, B.far, { rm: 0.25, rimTarget: T["gr-500"], noInner: true }));
      }
    }
    return layer("clouds" + s, 3, ...out);
  })();

  /* 4 shell-back: harmonic depth backing + 2 sloped harmonic secondary peaks behind the shoulders */
  const back = (() => {
    const r = mk(6), out: Frag[] = [];
    c.peaks.forEach((pk, i) => {
      const ridgePts = harmonic(pk.pts, 4200 + c.s + i * 11, 7, 220, 40, 6);
      const poly: Poly = [...ridgePts, [ridgePts[ridgePts.length - 1]![0], pk.base], [ridgePts[0]![0], pk.base]];
      out.push(...tiers(poly, [BIG], [T["gr-800"], tm("gr-800", "gr-700", 0.55), P["shell-shade"]!], 8, B.mid, { rm: 0.22, rimTarget: T["gr-500"] }));
      const tp = topOf(poly);
      const x0 = pk.pts[0]![0], x1 = pk.pts[pk.pts.length - 1]![0];
      const ts: Shape[] = [], hs: Poly[] = [];
      pk.kinds.forEach((kind, ki) => {
        const x = x0 + (x1 - x0) * (ki === 0 ? 0.42 : 0.52);
        const st = structure(r, kind, x, tp(x) + 8, 0.32);
        ts.push(st.body);
        hs.push(...st.holes);
      });
      if (ts.length) out.push(paper(union(...ts), P["shell-shade"]!, B.far, { holes: hs, rm: 0.25 }));
    });
    const moved: Shape = S.map((ring) => ring.map(([x, y]) => [x + 24, y + 18] as Pt));
    out.push(...tiers(moved, [BIG], [T["gr-800"], P["shell-shade"]!, P["shell-far"]!], 10, B.mid, { rm: 0.25 }));
    return layer("shell-back" + s, 4, ...out);
  })();

  /* 5 shell-face (hero): 4 tiers split across lit (moon) and shade (calm C2) */
  const face = (() => {
    const out: Frag[] = [];
    const shadeTiers = [T["gr-900"], T["gr-800"], tm("gr-800", "gr-700", 0.5), P["shell-shade"]!];
    const litTiers = [P["shell-shade"]!, P.shell!, cn("shell", "shell-lit", 0.4), P["shell-lit"]!];
    out.push(...tiers(S, shade, shadeTiers, 14, B.hero, { holes, rm: 0.25 }));
    out.push(...tiers(S, lit, litTiers, 14, B.hero, { holes, rm: 0.5 }));
    return layer("shell-face" + s, 5, ...out);
  })();

  /* 6 strata: 9 varied-height terrace bands, 60+ windows (pilot faceDetail), gallery arches (>= 15% diff), 5 varied stair runs, vines */
  const strataL = (() => {
    const r = mk(7), out: Frag[] = [];
    const litF = [cn("shell", "shell-lit", 0.35), P.shell!];
    const darkF = [tm("gr-800", "gr-700", 0.5), T["gr-800"]]; // 100% C2 on shade/calm side
    const strips = c.ledges.map((y, i) => {
      const next = c.ledges[i + 1] ?? c.bottom;
      const gap = next - y;
      const sh = Math.max(24, Math.min(gap - 16, Math.round(gap * r.range(0.55, 0.8))));
      return { ledgeY: y, top: y + 12, bot: y + 12 + sh };
    });
    const usable = strips.map((q, i) => ({ q, i })).filter(({ q }) => q.bot - q.top >= 32);

    // 14 gallery arches 16-30 px with neighbours differing >= 15% (D11)
    const gal: { x: number; i: number; w: number; h: number; by: number }[] = [];
    const prevWByStrip = new Map<number, number>();
    for (let n = 0, tries = 0; n < 14 && tries < 600; tries++) {
      const { q, i } = usable[tries % usable.length]!;
      const sp = xSpan((q.top + q.bot) / 2);
      if (!sp || sp[1] - sp[0] < 180) continue;
      const x = r.range(sp[0] + 65, sp[1] - 65), by = q.bot - 3;
      if (!insideShell(x, by, 56) || nearWin(x, by, 20) || gal.some((g) => g.i === i && Math.abs(g.x - x) < 52)) continue;
      const prevW = prevWByStrip.get(i) ?? 0;
      let w = r.range(16, 30);
      for (let t = 0; t < 10 && prevW && Math.abs(w - prevW) / prevW < 0.16; t++) w = r.range(16, 30);
      const h = Math.min(w * r.range(1.45, 1.85), q.bot - q.top - 6);
      if (h < 18) continue;
      prevWByStrip.set(i, w);
      gal.push({ x, i, w, h, by });
      n++;
    }
    const galHoles = gal.map((g, gi) => (gi % 3 === 0 ? pointedArch(r, g.x, g.by, g.w, g.h, 0.35) : arch(r, g.x, g.by, g.w, g.h, 0.4)));

    // 9 terrace ledges + wall strips (lit vs shade C2)
    strips.forEach((q, i) => {
      const ledH = r.range(9, 14);
      const led = intersect(cut(rect(-400, q.ledgeY, c.W + 800, ledH), r, 1.1, 38), offset(S, -4));
      const ledLit = intersect(led, lit), ledShade = intersect(led, shade);
      if (ledLit.length) out.push(paper(ledLit, P.ledge!, B.mid, { holes: [keep], rm: 0.45 }));
      if (ledShade.length) out.push(paper(ledShade, P["shell-shade"]!, B.mid, { holes: [keep], rm: 0.25 }));
      const st = intersect(cut(rect(-400, q.top, c.W + 800, q.bot - q.top), r, 1.1, 38), Sin);
      const hs = [keep, ...galHoles.filter((_, k) => gal[k]!.i === i)];
      const sl = intersect(st, lit), sd = intersect(st, shade);
      if (sl.length) out.push(paper(sl, litF[i % 2]!, B.mid, { holes: hs, rm: 0.45 }));
      if (sd.length) out.push(paper(sd, darkF[i % 2]!, B.mid, { holes: hs, rm: 0.25 }));
    });

    // 60+ tiny dark windows per pilot faceDetail: 85% at 3-8 px, 15% at 9-13 px, gaps 12-46 px, >= 25% skipped
    const wl: Poly[] = [], wd: Poly[] = [], wf: Poly[] = [], placed: Pt[] = [];
    for (const { q } of usable) {
      const y = (q.top + q.bot) / 2 + r.range(-6, 6);
      const sp = xSpan(y);
      if (!sp) continue;
      for (let x = sp[0] + 44; x < sp[1] - 44; x += r.range(14, 46)) {
        if (r() < 0.34 || !insideShell(x, y, 42) || nearWin(x, y, 16)) continue;
        if (gal.some((g) => Math.abs(g.x - x) < g.w + 10 && Math.abs(g.by - y) < g.h + 12)) continue;
        if (placed.some(([a, b]) => Math.hypot(a - x, b - y) < 13)) continue;
        const w = r() < 0.15 ? r.range(9, 13) : r.range(3.5, 8);
        const h = w * r.range(1.35, 1.9);
        const a = arch(r, x, y + h * 0.5, w, h, 0.2);
        placed.push([x, y]);
        if (intersect(a, lit).length) wl.push(a);
        else {
          wd.push(a);
          if (w <= 8 && r() < 0.35) wf.push(arch(r, x, y + h * 0.5 + 1.5, w + 3, h + 2.5, 0.2));
        }
      }
    }
    for (let tries = 0; placed.length < c.tinyWins && tries < 2500; tries++) {
      const y = r.range(sBounds.y0 + 50, c.bottom - 50);
      const sp = xSpan(y);
      if (!sp) continue;
      const x = r.range(sp[0] + 44, sp[1] - 44);
      if (!insideShell(x, y, 42) || nearWin(x, y, 16) || placed.some(([a, b]) => Math.hypot(a - x, b - y) < 13)) continue;
      const w = r() < 0.15 ? r.range(9, 13) : r.range(3.5, 8);
      const h = w * r.range(1.35, 1.9);
      const a = arch(r, x, y + h * 0.5, w, h, 0.2);
      placed.push([x, y]);
      if (intersect(a, lit).length) wl.push(a); else wd.push(a);
    }
    if (wf.length) out.push(plain(union(...wf), P.shell!));
    if (wl.length) out.push(plain(union(...wl), T["gr-800"]));
    if (wd.length) out.push(plain(union(...wd), T["gr-950"]));

    // 5 zig-zag stair runs of different lengths and widths (4 px treads)
    const stLit: Poly[] = [], stShade: Poly[] = [];
    for (const run of c.runs) {
      for (let k = 0; k < run.flights; k++) {
        const st = stairs(run.x, run.y - run.fh * (k + 1), run.w, run.fh, Math.max(6, Math.round(run.w / 4)), k % 2 === 0 ? 1 : -1);
        if (intersect(st, lit).length) stLit.push(st); else stShade.push(st);
      }
    }
    if (stLit.length) out.push(paper(union(...stLit), P.ledge!, B.mid, { rm: 0.4 }));
    if (stShade.length) out.push(paper(union(...stShade), P["shell-shade"]!, B.mid, { rm: 0.25 }));

    // Hanging vines (varied lengths)
    const vl: Shape[] = [], vd: Shape[] = [];
    for (let n = 0, tries = 0; n < 15 && tries < 400; tries++) {
      const y = r.pick(c.ledges);
      const sp = xSpan(y + 20);
      if (!sp) continue;
      const x = r.range(sp[0] + 40, sp[1] - 40);
      if (!insideShell(x, y + 18, 42) || nearWin(x, y + 60, 18)) continue;
      const v = vine(r, x, y + 10, r.range(34, 105), 9);
      n++;
      if (intersect(v, lit).length) vl.push(v); else vd.push(v);
    }
    if (vl.length) out.push(plain(union(...vl), T["gr-800"]));
    if (vd.length) out.push(plain(union(...vd), T["gr-950"]));
    return layer("strata" + s, 6, ...out);
  })();

  /* 7 balconies: 4px frames, 3 slab widths, 2 bracket forms, 2 shoulder structure() kinds (k 0.8), 3 bridges of different spans */
  const balconies = (() => {
    const r = mk(8), out: Frag[] = [];
    const frameParts: Shape[] = [], balcParts: Poly[] = [];
    const slabPads = [9, 14, 19]; // 3 widths: w+18, w+28, w+38
    wins.forEach((w, i) => {
      const outer = winHole(r, w, 4);
      frameParts.push(difference(outer, holes[i]!));
      if (w.form === "square") balcParts.push(cut(rect(w.x - 4, w.y, w.w + 8, 12), r, 0.5, 22));
      if (w.form === "mullion") balcParts.push(rect(w.x + w.w / 2 - 2.2, w.y + 4, 4.4, w.h - 4));
      const pad = slabPads[w.balcW]!, sx = w.x - pad, sw = w.w + pad * 2, sy = w.y + w.h;
      balcParts.push(cut(rect(sx, sy, sw, 9), r, 0.6, 28));
      if (w.brack === 0) {
        balcParts.push(
          rect(w.x - 4, sy + 9, 12, 6), rect(w.x - 1, sy + 15, 7, 6),
          rect(w.x + w.w - 8, sy + 9, 12, 6), rect(w.x + w.w - 6, sy + 15, 7, 6),
        );
      } else {
        balcParts.push(rect(sx + 6, sy + 9, sw - 12, 4));
        for (const bx of [w.x + 2, w.x + w.w / 2, w.x + w.w - 2]) {
          balcParts.push([[bx - 5, sy + 12], [bx + 5, sy + 12], [bx + 2, sy + 22], [bx - 2, sy + 22]]);
        }
      }
    });
    out.push(paper(union(...frameParts, ...balcParts), P.ledge!, B.mid, { rm: 0.45 }));

    // 3 bridges of different spans (split across lit / shade C2)
    const bLit: Shape[] = [], bShade: Shape[] = [];
    for (const br of c.bridges) {
      const bSh = bridge(r, br.x0, br.x1, br.y, br.thick, br.arches);
      const bl = intersect(bSh, lit), bs = intersect(bSh, shade);
      if (bl.length) bLit.push(bl);
      if (bs.length) bShade.push(bs);
    }
    if (bLit.length) out.push(paper(union(...bLit), P.ledge!, B.mid, { rm: 0.4 }));
    if (bShade.length) out.push(paper(union(...bShade), P["shell-shade"]!, B.mid, { rm: 0.25 }));

    // 2 shoulder towers = 2 different structure() kinds (k 0.8) + distinct crown structure
    const tb: Shape[] = [], th: Poly[] = [];
    for (const stCfg of c.shoulderStructs) {
      const st = structure(r, stCfg.kind, stCfg.x, stCfg.y, stCfg.k);
      tb.push(st.body);
      th.push(...st.holes);
    }
    const cr = structure(r, c.crown.kind, c.crown.x, c.crown.y, c.crown.k);
    tb.push(cr.body);
    th.push(...cr.holes);
    out.push(paper(union(...tb), P["shell-lit"]!, B.mid, { holes: th, rm: 0.5 }));
    return layer("balconies" + s, 7, ...out);
  })();

  /* 8-10 window light clusters (ember only; never enter desktop calm zone x >= 1056 or portrait y >= 1000) */
  const glowLayer = (id: string, depth: number, group: Win["group"], cl: [number, number, number]) => {
    const rt = mk(20 + depth);
    const out: Frag[] = [glow(cl[0], cl[1], cl[2], P.window!, { opacity: 0.3, core: P["window-core"]! })];
    wins.forEach((w) => {
      if (w.group !== group) return;
      const rad = w.spare && group === "hardware" ? c.hwSpareGlow : c.slotGlow;
      out.push(glow(w.x + w.w / 2, w.y + w.h / 2, rad, P.window!, { opacity: 0.46, core: P["window-core"]! }));
    });
    wins.forEach((w, i) => {
      if (w.group !== group) return;
      out.push(plain(holes[i]!, P["window-light"]!));
      const inner = offset(holes[i]!, -9);
      if (inner.length) out.push(plain(inner, cn("window-light", "window-core", 0.55)));
      if (w.form === "mullion") {
        out.push(plain(intersect(rect(w.x + w.w / 2 - 2.2, w.y, 4.4, w.h), holes[i]!), T["em-700"]));
      }
      if (w.spare) {
        const cells = spareTraceryHoles(rt, w, i);
        out.push(sheet(holes[i]!, T["em-800"], { holes: cells, shadow: false }));
      }
    });
    return layer(id + s, depth, ...out);
  };
  const gWeb = glowLayer("glow-web", 8, "web", c.clusters.web);
  const gData = glowLayer("glow-data", 9, "data", c.clusters.data);
  const gHw = glowLayer("glow-hw", 10, "hardware", c.clusters.hw);

  /* 11 mist: keep band separating forest foot from shell face; moon shafts CUT */
  const mistL = layer("mist" + s, 11, ...c.mists.map(([x, y, w, h, o]) => mist(x, y, w, h, P.mist!, o)));

  /* 12 trees-mid: harmonic mound + pines in clusters of 1-5 at 3 depths (heights >= 15%, gaps 20-120), stair path stays */
  const trees = (() => {
    const r = mk(9), out: Frag[] = [];
    const m = ridgeH(-200, c.W + 200, c.mound, c.H + 220, 30, 160, 4300 + c.s, 6);
    out.push(...tiers(m, [BIG], [T["gr-800"], tm("gr-900", "gr-800", 0.5)], 8, B.mid, { rm: 0.25, rimTarget: T["gr-600"] }));
    const tmTop = topOf(m);
    const skipPath = (x: number) => x > c.path.x - 10 && x < c.path.x + c.path.w + 10;
    const depths: { dy: number; h0: number; h1: number; fill: string; skip: boolean }[] = [
      { dy: 14, h0: 44, h1: 86, fill: P["shell-shade"]!, skip: true },
      { dy: 48, h0: 58, h1: 112, fill: P.near!, skip: true },
      { dy: 88, h0: 78, h1: 142, fill: P["near-dark"]!, skip: false },
    ];
    for (const d of depths) {
      const ps = pineClusters(r, -160, c.W + 160, (x) => tmTop(x) + d.dy + r.range(-8, 8), d.h0, d.h1, {
        gapMin: 20, gapMax: 120, skip: d.skip ? skipPath : undefined,
      });
      if (ps.length) out.push(paper(union(...ps), d.fill, B.mid, { rm: 0.25, rimTarget: T["gr-600"] }));
    }
    // Stair path centered cleanly between data & hardware clusters (C2 in portrait calm zone)
    const fl: Poly[] = [], steps = Math.round((c.path.y0 - c.path.y1) / 36);
    for (let k = 0; k < steps; k++) {
      fl.push(stairs(c.path.x, c.path.y0 - 36 * (k + 1), c.path.w, 36, Math.round(c.path.w / 4), k % 2 === 0 ? 1 : -1));
    }
    out.push(paper(union(...fl), c.portrait ? P["shell-shade"]! : P["shell-far"]!, B.mid, { rm: 0.25 }));
    return layer("trees-mid" + s, 12, ...out);
  })();

  /* 13 near-ground: harmonic ground, rocks, ferns, 2 unlit stone lantern posts (gr-800 tiers, tiny em-300 core); motes CUT */
  const nearG = (() => {
    const r = mk(10), out: Frag[] = [];
    const g = ridgeH(-200, c.W + 200, c.nearY + 20, c.H + 260, 26, 130, 4400 + c.s, 6);
    const tg = topOf(g);
    out.push(...tiers(g, [BIG], [P["near-dark"]!, P.near!, tm("gr-900", "gr-800", 0.35)], 12, B.near, { rm: 0.25, rimTarget: T["gr-600"] }));
    // Varied boulders along near ground
    const rocks: Shape[] = [];
    let rx = -100, prevRw = 0;
    while (rx < c.W + 80) {
      let rw2 = r.range(44, 124);
      for (let t = 0; t < 6 && prevRw && Math.abs(rw2 - prevRw) / prevRw < 0.16; t++) rw2 = r.range(44, 124);
      prevRw = rw2;
      const rh = rw2 * r.range(0.32, 0.54), by = tg(rx + rw2 * 0.5) + 38;
      rocks.push(union(cut([[rx, by], [rx + rw2 * 0.18, by - rh * 0.8], [rx + rw2 * 0.56, by - rh], [rx + rw2 * 0.92, by - rh * 0.35], [rx + rw2 * 1.05, by + 22], [rx - 5, by + 22]], r, 1.8, 22)));
      rx += rw2 + r.range(110, 260);
    }
    if (rocks.length) out.push(paper(union(...rocks), P["near-dark"]!, B.near, { rm: 0.25, rimTarget: T["gr-600"] }));
    // Clustered ferns (>= 8 edge details per D4)
    const fr: Shape[] = [];
    let fx = -80;
    while (fx < c.W + 80) {
      const cnt = r.int(1, 4);
      let prevH = 0;
      for (let k = 0; k < cnt; k++) {
        let fh = r.range(28, 68);
        for (let t = 0; t < 6 && prevH && Math.abs(fh - prevH) / prevH < 0.16; t++) fh = r.range(28, 68);
        prevH = fh;
        fr.push(fern(r, fx, tg(fx) + 5, fh, r.range(-0.65, 0.65)));
        fx += r.range(16, 36);
      }
      fx += r.range(50, 140);
    }
    if (fr.length) out.push(plain(union(...fr), P["near-dark"]!));
    // 2 unlit stone lantern posts: gr-800 tiers + tiny em-300 core (no glow)
    for (const [lx, ly, sz] of c.lanterns) {
      const Tlan = lantern(lx, ly - sz * 1.45, sz);
      const post = union(column(r, lx, ly + 18, sz * 0.38, sz * 1.05, false), rect(lx - sz * 0.34, ly - sz * 0.62, sz * 0.68, 6));
      const plinth = rect(lx - sz * 0.6, ly + 16, sz * 1.2, 14);
      const midHole = Tlan.holes[1]!;
      const mb = bounds(midHole);
      out.push(plain(rect((mb.x0 + mb.x1) / 2 - 2, (mb.y0 + mb.y1) / 2 - 3, 4, 6), P["window-light"]!));
      out.push(...tiers(union(post, Tlan.body), [BIG], [T["gr-800"], tm("gr-800", "gr-700", 0.45)], 3, B.near, { holes: Tlan.holes, rm: 0.25, rimTarget: T["gr-600"] }));
      out.push(paper(plinth, P.near!, B.near, { rm: 0.25, rimTarget: T["gr-600"] }));
    }
    return layer("near-ground" + s, 13, ...out);
  })();

  return { sky, rangeFar, clouds, back, face, strata: strataL, balconies, gWeb, gData, gHw, mistL, trees, nearG };
}

/* ---------- moon (shared by both compositions; static in Direction C) ---------- */
function moonLayer(): Layer {
  const r = R(80), cx = 260, cy = 180;
  const base = cut(disc(cx, cy, 90, 96), r, 1.1, 40);
  const out: Frag[] = [glow(cx, cy, 380, P.mist!, { opacity: 0.3, core: P["moon-shade"]! })];
  out.push(...tiers(base, [BIG], [P["moon-shade"]!, T["gr-200"], P.moon!], 9, { ...B.far, off: 3, blur: 4 }, { noInner: true, rm: 0.1 }));
  for (const [dx, dy, rad] of [[-24, -18, 12], [18, 20, 15], [-8, 32, 7], [30, -22, 9], [-34, 14, 10]] as const) {
    out.push(plain(cut(disc(cx + dx, cy + dy, rad, 20), r, 0.5, 12), P["moon-shade"]!, 0.72));
  }
  return layer("moon", 1, ...out);
}

/* ---------- gates (pilot G4 recipe; gateFx removed) ---------- */
type Seg = { a: number; b: number; p: number };
function phaseSegs(r: Rng, lo: number, hi: number, zone: [number, number]): Seg[] {
  const out: Seg[] = []; let y = lo, p = r() < 0.5 ? 0 : 1;
  while (y < hi) {
    const inZone = y > zone[0] - 50 && y < zone[1];
    out.push({ a: y, b: Math.min(hi, y + r.range(75, 140)), p: inZone ? (out.length % 2) * 0.1 : p });
    y = out[out.length - 1]!.b;
    if (y >= hi) break;
    const q = 1 - p, inZ2 = y > zone[0] - 50 && y < zone[1];
    if (!inZ2) {
      for (let k = 1; k <= 3; k++) {
        const hh = r.range(16, 26);
        out.push({ a: y, b: Math.min(hi, y + hh), p: p + ((q - p) * k) / 4 });
        y += hh;
      }
      p = q;
    }
  }
  out[out.length - 1]!.b = hi;
  return out;
}
function edgePts(segs: Seg[], vOf: (p: number) => number, seed: number): Pt[] {
  const raw: Pt[] = [];
  for (const s of segs) {
    const n = Math.max(1, Math.round((s.b - s.a) / 28));
    for (let i = 0; i <= n; i++) raw.push([vOf(s.p), s.a + ((s.b - s.a) * i) / n]);
  }
  return harmonic(raw, seed, 5, 75, 0, 6);
}
function crossY(poly: Poly, c: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) out.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1]));
  }
  return out;
}

const GATE_FILLS = [T["gr-950"], T["gr-900"], tm("gr-900", "gr-800", 0.5)];
function gates(o: {
  W: number; sfx: string; seed: number; xl: (p: number) => number; gap: number;
  lo: number; hi: number; outL: number; outR: number; shift: number; zone: [number, number];
}) {
  const rs = R(o.seed + 2);
  const segs = phaseSegs(rs, o.lo, o.hi, o.zone), xr = (p: number) => o.xl(p) + o.gap;
  const pl = edgePts(segs, o.xl, 6100 + o.seed), pr = edgePts(segs, xr, 6200 + o.seed);
  const polyL: Poly = [[o.outL, o.lo], ...pl, [o.outL, o.hi]];
  const polyR: Poly = [[o.outR, o.lo], ...pr, [o.outR, o.hi]];

  let minOv = 1e9;
  for (let y = o.lo; y < o.hi; y += 0.5) {
    const l = Math.max(...crossY(polyL, y + 0.25)), r2 = Math.min(...crossY(polyR, y + 0.25));
    minOv = Math.min(minOv, l + o.shift - (r2 - o.shift));
  }

  const build = (poly: Poly, right: boolean, pts: Pt[], rm: number, rs2: number): Frag[] => {
    const r = R(rs2), nx = right ? -1 : 1, edge: Shape[] = [];
    const vOf = right ? xr : o.xl;
    const free = (u: number) => !(u > o.zone[0] && u < o.zone[1]);
    segs.forEach((s, i) => {
      const nxt = segs[i + 1]; if (!nxt || !free(s.b)) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) {
        const t = r();
        if (t < 0.3) edge.push(fern(r, cx, u, r.range(24, 46), nx * r.range(0.3, 0.9)));
        else if (t < 0.55) edge.push(column(r, cx, u, 13, r.range(26, 52), true));
        else if (t < 0.8) edge.push(pine(r, cx, u, r.range(36, 62)));
        else { const q = ruinWall(r, cx - 22, u + 1, 46, 32); edge.push(difference(q.body, ...q.holes)); }
      } else {
        edge.push(roots(r, cx, u - 2, 18, r.range(45, 110), 3, 1), vine(r, cx, u - 2, r.range(38, 92), 8));
      }
    });
    for (let i = 0; i < pts.length; i += 6) {
      const [v, u] = pts[i]!, t = r();
      if (!free(u)) continue;
      if (t < 0.45) edge.push(vine(r, v - nx * 3, u, r.range(46, 120), 10));
      else if (t < 0.72) edge.push(roots(r, v - nx * 4, u, 14, r.range(38, 94), 3, 1));
      else edge.push(fern(r, v - nx * 4, u, r.range(24, 48), nx * r.range(0.4, 0.95)));
    }
    const body = union(poly, ...edge);
    const out = tiers(body, [BIG], GATE_FILLS, 16, B.gate, { rm, rimTarget: T["gr-600"] });

    // Pilot G4 interior relief inside offset(poly, -34): strata, ruin walls, trunks, pines, tiny varied windows
    const P_ = o.W < 1500, H_ = o.hi - 60;
    const xa = right ? Math.min(...pts.map((p) => p[0])) - 10 : o.outL;
    const xb = right ? o.outR : Math.max(...pts.map((p) => p[0])) + 10;
    const inner = offset(poly, -34);
    const tone = (t: number) => mix(GATE_FILLS[0]!, GATE_FILLS[1]!, t);
    const nb = P_ ? 13 : 10;
    strata(r, { x0: xa, x1: xb, y: -40, base: H_ + 60, bands: nb }).forEach((st, i) => {
      const sh = intersect(st, inner);
      if (sh.length) out.push(paper(sh, tone(0.2 + 0.5 * (((i * 5) % 7) / 7)), B.mid, { rm: 0.2, rimTarget: T["gr-600"], noInner: true, shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 } }));
    });
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i++) {
      const by = -40 + (((H_ + 100) * i) / nb) * 0.9 + 20;
      for (let x = xa + r.range(0, 60); x < xb - 120; x += r.range(150, 260)) {
        const q = ruinWall(r, x, by, r.range(110, 190), r.range(34, 68));
        walls.push(q.body); wh.push(...q.holes);
      }
    }
    if (walls.length) {
      const ws = intersect(union(...walls), inner);
      if (ws.length) out.push(paper(ws, tm("gr-950", "gr-900", 0.55), B.mid, { holes: wh, rm: 0.2, rimTarget: T["gr-600"], noInner: true }));
    }
    const trunks: Poly[] = [];
    for (let x = xa + 30; x < xb - 30; x += r.range(95, 165)) {
      const w0 = r.range(20, 38), top = r.range(-60, 200), tw = w0 * 0.55;
      trunks.push(cut([[x - w0, H_ + 60], [x - tw, top], [x + tw, top], [x + w0, H_ + 60]], r, 1.5, 50));
    }
    if (trunks.length) {
      const ts = intersect(union(...trunks), inner);
      if (ts.length) out.push(paper(ts, tm("gr-950", "gr-900", 0.3), B.mid, { rm: 0.2, rimTarget: T["gr-600"], noInner: true }));
    }
    const pines = scatter(r, { x0: xa, y0: 120, x1: xb, y1: H_ + 40 }, P_ ? 44 : 36, (x, y) => pine(r, x, y, r.range(140, 260)), 72);
    const ps = intersect(pines, inner);
    if (ps.length) out.push(paper(ps, tm("gr-900", "gr-950", 0.3), B.mid, { rm: 0.2, rimTarget: T["gr-600"], noInner: true }));
    const wn: Poly[] = [];
    for (let i = 0; i < 80; i++) {
      const x = r.range(xa + 20, xb - 20), y = r.range(60, H_);
      wn.push(arch(r, x, y, r.range(4, 11), r.range(7, 16), 0.3));
    }
    const wns = intersect(union(...wn), inner);
    if (wns.length) out.push(plain(wns, tm("gr-950", "gr-900", 0.14)));
    return out;
  };

  const gl = layer("gate-l" + o.sfx, 14, ...build(polyL, false, pl, o.W < 1500 ? 0.35 : 0.5, o.seed + 3));
  const gr = layer("gate-r" + o.sfx, 15, ...build(polyR, true, pr, 0.25, o.seed + 4));
  const ext = (a: Pt[]) => [Math.min(...a.map((p) => p[0])), Math.max(...a.map((p) => p[0]))].map(Math.round);
  return { gl, gr, minOv, restL: ext(pl), restR: ext(pr) };
}

/* ---------- compositions ---------- */
const DESK: Cfg = {
  W, H, sfx: "", s: 100, portrait: false,
  apex: [820, 70], bottom: 1160,
  // Stepped craggy mountain-shell silhouette: apex (820,70), base -60..1500 at y 1080
  outlinePts: [
    [-120, 1160], [-60, 1080], [22, 995], [80, 944], [102, 858], [148, 822], [170, 706], [220, 650], [254, 558],
    [324, 502], [358, 434], [434, 396], [472, 316], [560, 266], [608, 198], [696, 152], [758, 108], [820, 70],
    [876, 106], [944, 134], [1004, 198], [1080, 232], [1132, 314], [1202, 366], [1252, 464], [1312, 526],
    [1352, 646], [1406, 756], [1448, 892], [1484, 1018], [1500, 1080], [1535, 1160],
  ],
  // Harmonic lit/shade division staying strictly left of calm zone x 1056 while enclosing slot 9 (x <= 1024)
  divPts: [[845, 20], [930, 190], [1008, 410], [1034, 630], [1036, 830], [925, 985], [760, 1180]],
  // 9 terrace bands of varied height
  ledges: [120, 186, 270, 348, 432, 616, 672, 838, 944],
  wins: WIN_D,
  hazeY: 660, tinyWins: 64,
  rangeBack: { x0: -160, x1: 1020, y: 780, A0: 70, L0: 500 },
  rangeFront: { x0: -160, x1: 2100, y: 880, A0: 70, L0: 500 },
  pineSpansBack: [[-100, 180]],
  pineSpansFront: [[-100, 150], [1430, 2040]],
  farTowers: [{ x: 1560, kind: "spire" }, { x: 1790, kind: "dome" }],
  clouds: [[300, 340, 560, 108, 0], [160, 445, 410, 88, 0], [640, 255, 430, 86, 0], [1460, 255, 620, 62, 1]],
  // Sloped secondary shoulder peaks (no vertical edge drop-offs)
  peaks: [
    { pts: [[80, 740], [190, 520], [285, 360], [360, 305], [450, 380], [560, 520]], base: 940, kinds: ["pitched", "dome"] },
    { pts: [[1020, 500], [1140, 360], [1265, 295], [1370, 375], [1490, 560], [1620, 820]], base: 1060, kinds: ["spire", "dome"] },
  ],
  // 5 zig-zag stair runs of different lengths & widths (cleanly positioned on one side of lit/shade)
  runs: [
    { x: 560, y: 416, w: 46, flights: 2, fh: 32 },
    { x: 912, y: 422, w: 60, flights: 3, fh: 26 },
    { x: 1175, y: 718, w: 50, flights: 4, fh: 24 },
    { x: 326, y: 604, w: 66, flights: 2, fh: 28 },
    { x: 1110, y: 896, w: 38, flights: 3, fh: 30 },
  ],
  // 3 bridges of clearly different spans (190, 290, 410 px)
  bridges: [
    { x0: 560, x1: 750, y: 374, thick: 12, arches: 9 },
    { x0: 390, x1: 680, y: 632, thick: 13, arches: 13 },
    { x0: 250, x1: 660, y: 866, thick: 14, arches: 18 },
  ],
  // 2 shoulder towers = 2 different structure() kinds (k 0.8) perched squarely on left shoulder ledges + distinct crown
  shoulderStructs: [
    { kind: "tower", x: 508, y: 350, k: 0.8 },
    { kind: "pitched", x: 384, y: 434, k: 0.8 },
  ],
  crown: { kind: "spire", x: 814, y: 78, k: 0.68 },
  // Stair path centered in the 116 px gap between slot 6 (ends 584) and slot 7 (starts 700)
  mound: 942, path: { x: 602, w: 80, y0: 1010, y1: 650 }, nearY: 992,
  lanterns: [[330, 1012, 34], [900, 1020, 40]],
  mists: [[450, 938, 960, 106, 0.2], [1480, 956, 860, 84, 0.05]], // <= 0.06 in calm zone; moon shafts cut
  clusters: { web: [692, 530, 320], data: [422, 750, 255], hw: [850, 750, 198] }, // hw ends at x 1048 < 1056
  slotGlow: 136, hwSpareGlow: 72, // slot 9 center x 982 + 72 = 1054 < 1056
  starSplit: (x) => x < 1056,
};

const PORT: Cfg = {
  W: PW, H: PH, sfx: "-p", s: 200, portrait: true,
  apex: [540, 200], bottom: 1530,
  // Portrait craggy shell silhouette: apex (540, 200), base -260..1340 at y 1500
  outlinePts: [
    [-270, 1530], [-260, 1500], [-200, 1160], [-130, 950], [-44, 780], [36, 660], [108, 540], [202, 464],
    [258, 378], [340, 326], [420, 254], [540, 200],
    [654, 248], [748, 328], [848, 406], [924, 520], [1032, 650], [1120, 780], [1210, 950], [1280, 1160], [1340, 1500], [1350, 1530],
  ],
  // Harmonic horizontal lit/shade division strictly above y 1000 (calm zone y 1056-1920)
  divPts: [[-360, 960], [60, 968], [540, 974], [980, 966], [1440, 958]],
  // 9 terrace bands of varied height
  ledges: [244, 336, 440, 524, 712, 772, 954, 1086, 1272],
  wins: WIN_P,
  hazeY: 980, tinyWins: 72,
  rangeBack: { x0: -160, x1: 720, y: 455, A0: 70, L0: 500 },
  rangeFront: { x0: 380, x1: 1240, y: 475, A0: 70, L0: 500 },
  pineSpansBack: [[-100, 290]],
  pineSpansFront: [[790, 1180]],
  farTowers: [{ x: 860, kind: "spire" }, { x: 1005, kind: "dome" }],
  clouds: [[170, 220, 420, 90, 0], [900, 170, 400, 78, 1], [540, 130, 360, 62, 0], [880, 290, 380, 70, 1]],
  peaks: [
    { pts: [[-100, 760], [40, 510], [150, 405], [270, 470], [410, 620]], base: 920, kinds: ["pitched", "dome"] },
    { pts: [[680, 600], [810, 455], [930, 395], [1050, 510], [1180, 760]], base: 920, kinds: ["spire", "dome"] },
  ],
  runs: [
    { x: 356, y: 462, w: 46, flights: 2, fh: 30 },
    { x: 696, y: 488, w: 62, flights: 3, fh: 26 },
    { x: 140, y: 1168, w: 50, flights: 4, fh: 26 },
    { x: 816, y: 1152, w: 68, flights: 2, fh: 32 },
    { x: 438, y: 1368, w: 38, flights: 3, fh: 28 },
  ],
  bridges: [
    { x0: 320, x1: 500, y: 482, thick: 12, arches: 8 },
    { x0: 280, x1: 590, y: 734, thick: 13, arches: 14 },
    { x0: 210, x1: 650, y: 1020, thick: 14, arches: 19 },
  ],
  shoulderStructs: [
    { kind: "tower", x: 262, y: 442, k: 0.8 },
    { kind: "pitched", x: 162, y: 526, k: 0.8 },
  ],
  crown: { kind: "spire", x: 534, y: 208, k: 0.68 },
  // Stair path centered cleanly in the 100 px gap between slot 6 (ends 490) and slot 7 (starts 590)
  mound: 1555, path: { x: 500, w: 80, y0: 1485, y1: 990 }, nearY: 1730,
  lanterns: [[240, 1750, 34], [820, 1756, 40]],
  mists: [[540, 1485, 1120, 108, 0.055]],
  clusters: { web: [540, 620, 290], data: [340, 842, 154], hw: [740, 842, 154] },
  slotGlow: 126, hwSpareGlow: 122,
  starSplit: (_x, y) => y < 1056,
};

const sD = scene(DESK), sP = scene(PORT);
const moon = moonLayer();
const gD = gates({ W, sfx: "", seed: 140, xl: (p) => 175 + 90 * p, gap: 1285, lo: -60, hi: 1140, outL: -800, outR: 2720, shift: 700, zone: [610, 910] });
const gP = gates({ W: PW, sfx: "-p", seed: 240, xl: (p) => 125 + 75 * p, gap: 800, lo: -60, hi: 1980, outL: -560, outR: 1640, shift: 460, zone: [740, 990] });

const ORDER = (sc: ReturnType<typeof scene>, g: ReturnType<typeof gates>): Layer[] => [
  sc.sky, sc.rangeFar, sc.clouds, sc.back, sc.face, sc.strata, sc.balconies, sc.gWeb, sc.gData, sc.gHw, sc.mistL, sc.trees, sc.nearG, g.gl, g.gr,
];
const all: Layer[] = [moon, ...ORDER(sD, gD), ...ORDER(sP, gP)];

// Per-band bake settings (bible s13); effective bakeLayer scale = min(1, scale * 1.45)
const BAKE: Record<string, [number, number]> = {
  sky: [0.42, 44], moon: [0.46, 56], "range-far": [0.42, 44], clouds: [0.42, 44], "shell-back": [0.4, 44],
  "shell-face": [0.54, 52], strata: [0.5, 45], balconies: [0.54, 48],
  "glow-web": [0.38, 44], "glow-data": [0.38, 44], "glow-hw": [0.38, 44], mist: [0.3, 40],
  "trees-mid": [0.43, 44], "near-ground": [0.4, 44], "gate-l": [0.4, 42], "gate-r": [0.4, 42],
};
const bk = (id: string) => BAKE[id.replace(/-p$/, "")] ?? [0.45, 44];
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [scale, quality] = bk(l.id);
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
}

// Lossy-alpha squeeze pass (keeps design rects identical while staying cleanly under 450 KB; moon kept smooth)
await squeeze(SLUG, baked, {
  moon: [1, 62, 88],
  "shell-face": [1, 48, 76],
  strata: [0.92, 42, 72],
  balconies: [0.96, 44, 74],
  "trees-mid": [0.92, 42, 70],
  "near-ground": [0.92, 42, 70],
  "gate-l": [0.88, 40, 68],
  "gate-r": [0.88, 40, 68],
}, [1, 42, 72]);

const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, include: string[], place: Record<string, { x?: number; y?: number; s?: number }> = {}) => ({
  width, height,
  layers: include.map((id) => {
    const b = baked.get(id)!, p = place[id] ?? {}, sc = p.s ?? 1;
    return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x * sc + (p.x ?? 0)), y: r1(b.y * sc + (p.y ?? 0)), w: r1(b.w * sc), h: r1(b.h * sc), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});

const dIds = ["sky", "moon", ...ORDER(sD, gD).slice(1).map((l) => l.id)];
const pIds = ["sky-p", "moon", ...ORDER(sP, gP).slice(1).map((l) => l.id)];
const moonPlace = { x: 180 - 260 * 0.8, y: 140 - 180 * 0.8, s: 0.8 };
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(W, H, dIds), portrait: compose(PW, PH, pIds, { moon: moonPlace }) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
const wj = (ws: Win[]) => ws.map(({ x, y, w, h, group }) => ({ x, y, w, h, group }));
writeFileSync(join(ROOT, "public/art", SLUG, "windows.json"), JSON.stringify({ desktop: wj(WIN_D), portrait: wj(WIN_P) }) + "\n");
await composite(SLUG, "desktop", T["gr-950"]);
await composite(SLUG, "portrait", T["gr-950"]);

/* ---------- checks ---------- */
const pxInfo = new Map<string, { w: number; h: number }>();
for (const id of baked.keys()) {
  const m = await sharp(join(ROOT, "public/art", SLUG, `${id}.webp`)).metadata();
  pxInfo.set(id, { w: m.width!, h: m.height! });
  if (m.width! > 4096 || m.height! > 4096 || m.width! * m.height! > 4.2e6) {
    throw new Error(`sprite ${id} exceeds cap: ${m.width}x${m.height}`);
  }
}
const mp = (ids: string[]) => ids.reduce((n, id) => { const p = pxInfo.get(id)!; return n + (p.w * p.h) / 1e6; }, 0);
console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("desktop order", dIds.join(" "));
console.log("portrait order", pIds.join(" "));
console.log("bytes total", total, "(KB", Math.round(total / 1024) + ") budget ~450 KB");
console.log("decoded MP desktop", mp(dIds).toFixed(2), "portrait", mp(pIds).toFixed(2), "cap 12.0");
console.log("gate-l rest edge x", gD.restL, "gate-r rest edge x", gD.restR, "closed min overlap", gD.minOv.toFixed(1));
console.log("gate-l-p rest edge x", gP.restL, "gate-r-p rest edge x", gP.restR, "closed min overlap", gP.minOv.toFixed(1));
if (gD.minOv < 80 || gP.minOv < 80) throw new Error("gate closed overlap < 80");
for (const [id, b] of baked) {
  const p = pxInfo.get(id)!;
  console.log(" ", id.padEnd(16), String(b.bytes).padStart(7), `${Math.round(b.w)}x${Math.round(b.h)} (${p.w}x${p.h}px)`);
}
