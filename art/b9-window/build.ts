// b9-window (Direction C "Section A-A"): vaulted graphite stone room, one tracery window onto the night range,
// one ember candle-lantern on the sill. Run: npx tsx art/b9-window/build.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT, arch, bakeLayer, bounds, clipAll, column, composite, cut, difference, ellipse, fern, glow, harmonic, interp,
  intersect, lantern, layer, mist, mix, offset, pine, rect, ridgeH, rng, roots, ruinWall, scatter, shaft, sheet, stack,
  structure, topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "b9-window";

/** Direction C palette tokens (art-bible.md v3 sec 2). Same-family mixes only. */
const T: Palette = {
  "gr-950": "#0a0d10", "gr-900": "#11161b", "gr-800": "#1a2128", "gr-700": "#252e37", "gr-600": "#36424d", "gr-500": "#55626e",
  "gr-400": "#7b8794", "gr-300": "#a3adb7", "gr-200": "#c8d0d7", "gr-100": "#e6eaee",
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318", "em-500": "#b0461f",
  "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "sh-gr": "#050709", "sh-em": "#0d0402",
};

/** Room palette (graphite + ember candle/lantern only). */
const P: Palette = {
  "wall-mid": mix(T["gr-700"]!, T["gr-600"]!, 0.4), // C2 (L ~0.035)
  wall: T["gr-800"]!,                                // C2
  "wall-dark": T["gr-900"]!,                         // C2
  gate: T["gr-950"]!,                                // C2
  "window-light": T["em-300"]!,                      // sill lantern body
  lamp: T["em-400"]!,                                // sill glow
  "lamp-core": T["em-200"]!,                         // sill lantern core
  "lamp-hot": T["em-100"]!,                          // sill candle hot center
  "rim-paper": T["gr-200"]!,                         // moonlight shafts
  "rim-sill": T["em-700"]!,                          // flat C2 ember rim strip (never mixed)
  "rim-room": T["gr-400"]!,                          // graphite moonlight rim target
  "rim-gate": T["gr-600"]!,                          // gate rim target
  paper: T["gr-200"]!,                               // paper boat, floor moon patch
  "paper-shade": T["gr-300"]!,                       // paper boat shade
  shadow: T["sh-gr"]!,
};

/** View through the window (graphite + 3x4 px far ember window). */
const N: Palette = {
  "sky-top": T["gr-900"]!,                           // C2
  sky: T["gr-800"]!,                                 // C2
  "sky-haze": T["gr-700"]!,                          // C2
  star: T["gr-200"]!,
  "far-ridge-1": T["gr-500"]!,
  "far-ridge-2": T["gr-600"]!,                       // C
  "mid-ridge": mix(T["gr-700"]!, T["gr-600"]!, 0.5), // C2
  "pine-mid": T["gr-700"]!,                          // C2
  "mountain-shade": T["gr-700"]!,                    // C2
  mountain: T["gr-600"]!,                            // C
  "mountain-lit": T["gr-500"]!,
  "near-dark": T["gr-900"]!,                         // C2
  moon: T["gr-100"]!,
  "moon-shade": T["gr-300"]!,
  mist: T["gr-400"]!,
  "rim-cool": T["gr-400"]!,
  "window-light": T["em-300"]!,                      // 3x4 px far lit window
  shadow: T["sh-gr"]!,
};

const R = (n: number) => rng(99000 + n);
const cm = (a: string, b: string, t: number) => mix(T[a]!, T[b]!, t);
const cn = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);

/* ---------- per-band recipes (art-bible.md sec 3.2) ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;

const disc = (cx: number, cy: number, rad: number, n = 48) => ellipse(cx, cy, rad, rad, n);
const rotRect = (cx: number, cy: number, w: number, h: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
};
const flipY = (s: Shape, y0: number): Shape => s.map((ring) => ring.map(([x, y]) => [x, 2 * y0 - y] as Pt));
const diamond = (x: number, y: number, s: number): Poly => [[x, y - s], [x + s * 0.62, y], [x, y + s], [x - s * 0.62, y]];

/** Polyline to a tapering band polygon. */
function band(pts: Pt[], w0: number, w1: number): Poly {
  const A: Pt[] = [], Z: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!;
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const hw = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    A.push([p[0] - dy * hw, p[1] + dx * hw]); Z.push([p[0] + dy * hw, p[1] - dx * hw]);
  });
  return [...A, ...Z.reverse()];
}
const quad = (a: Pt, c: Pt, b: Pt, n = 28): Pt[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]] as Pt;
});

type PO = {
  holes?: (Poly | Shape)[];
  rm?: number;
  rimTarget?: string;
  /** Flat rim color (used without mixing, e.g. em-700 on sill pieces near lantern). */
  flatRim?: { color: string; width?: number; src?: Pt };
  light?: Pt;
  opacity?: number;
  noRim?: boolean;
  shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number };
  noInner?: boolean;
  view?: boolean;
};

/** One sheet with the band recipe: radial light from `src` (moon), shadow sh-gr, same-family graphite rim or flat em-700 rim. */
function paper(shape: Poly | Shape, fill: string, b: Band, src: Pt, o: PO = {}): Frag {
  const bb = bounds(shape);
  const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
  let lx = o.light ? o.light[0] : src[0] - cx, ly = o.light ? o.light[1] : src[1] - cy;
  const d = Math.hypot(lx, ly) || 1; lx /= d; ly /= d;
  let edge: { light: Pt; width: number; color: string } | undefined;
  if (!o.noRim) {
    if (o.flatRim) {
      let ex = lx, ey = ly;
      if (o.flatRim.src) {
        ex = o.flatRim.src[0] - cx; ey = o.flatRim.src[1] - cy;
        const ed = Math.hypot(ex, ey) || 1; ex /= ed; ey /= ed;
      }
      edge = { light: [ex, ey], width: o.flatRim.width ?? 2.5, color: o.flatRim.color };
    } else {
      const target = o.rimTarget ?? (o.view ? N["rim-cool"]! : P["rim-room"]!);
      edge = { light: [lx, ly], width: b.rw, color: mix(fill, target, o.rm ?? b.rm) };
    }
  }
  return sheet(shape, fill, {
    holes: o.holes, opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: T["sh-gr"]!, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge,
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: T["sh-gr"]! } : undefined,
  });
}

function pile(shape: Poly | Shape, fills: string[], inset: number, b: Band, src: Pt, o: PO = {}): Frag[] {
  const out: Frag[] = [];
  let cur: Shape = union(shape);
  fills.forEach((f, i) => {
    if (!cur.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(cur, f, bb, src, o));
    cur = offset(cur, -inset);
  });
  return out;
}

/* ---------- composition configs ---------- */
type Win = { x0: number; x1: number; apex: number; spring: number; base: number };
type NicheSpec = { cx: number; by: number; w: number; h: number; kind: 0 | 1 | 2 };
type PotSpec = { x: number; kind: 0 | 1 | 2; fh: [number, number] };
type G = {
  s: string; W: number; H: number; seed: number; portrait: boolean;
  win: Win; moon: Pt; moonR: number;
  sill: { x0: number; x1: number; y0: number; y1: number }; lantern: Pt;
  floorY: number; floorVX: number; step: [number, number, number] | null; patch: boolean;
  calm: (x: number, y: number) => boolean;
  darkCorner: (x: number, y: number) => boolean;
  ribX: [number, number, number][]; // [startX, w0, w1] — varied rib widths
  niches: NicheSpec[];
  shelf: [number, number, number];
  rib: [number, number, number, number];
  vine: [number, number, number];
  pilaster: [number, number];
  slits: [number, number, number, number][]; // [x, y, w, h]
  items: { pots: PotSpec[]; stones: number[]; boat: number };
  hang: { pot: Pt; lantern: Pt; x0: number; x1: number; drop: number };
  shafts: [number, number, number, number, number, number, number][];
  shaftClip: Poly;
  boughs: { p0: Pt; p1: Pt; sag: number; w: number }[];
};

const GD: G = {
  s: "", W: 1920, H: 1080, seed: 1, portrait: false,
  win: { x0: 1050, x1: 1470, apex: 180, spring: 330, base: 780 }, moon: [1130, 260], moonR: 50,
  sill: { x0: 1010, x1: 1510, y0: 780, y1: 840 }, lantern: [1180, 760],
  floorY: 900, floorVX: 1260, step: [1006, 1496, 884], patch: true,
  calm: (x, y) => x <= 990 && y >= 160 && y <= 940,
  darkCorner: (x, y) => x >= 1500 && y >= 860,
  ribX: [[-60, 44, 28], [540, 30, 18], [1700, 24, 15], [1990, 40, 26]],
  // 3 niches of 3 distinct sizes, uneven gaps (220 vs 195), 3 distinct object sets, inside widened calm zone x 0-990
  niches: [
    { cx: 415, by: 540, w: 94, h: 150, kind: 0 },
    { cx: 635, by: 585, w: 136, h: 210, kind: 1 },
    { cx: 830, by: 530, w: 76, h: 120, kind: 2 },
  ],
  shelf: [380, 790, 350], rib: [960, 150, 940, 44],
  vine: [520, 168, 225], pilaster: [1512, 50],
  slits: [[1576, 380, 12, 72], [1576, 712, 10, 56]],
  items: {
    pots: [
      { x: 1068, kind: 0, fh: [78, 108] },
      { x: 1278, kind: 1, fh: [46, 64] },
      { x: 1380, kind: 2, fh: [62, 84] },
    ],
    stones: [1228, 1478], boat: 1436,
  },
  hang: { pot: [1545, 150], lantern: [1640, 300], x0: 1445, x1: 1705, drop: 260 },
  // 4 shafts strictly inside x 1050-1500, opacity 0.12-0.20, sloping away from calm zone
  shafts: [
    [1106, 500, 34, 84, 510, 13, 0.16],
    [1182, 480, 42, 100, 530, 15, 0.2],
    [1258, 495, 36, 90, 500, 16, 0.15],
    [1318, 520, 30, 72, 430, 17, 0.12],
  ],
  shaftClip: rect(1050, 380, 450, 700),
  boughs: [{ p0: [1570, 650], p1: [1280, 726], sag: 24, w: 17 }, { p0: [1540, 575], p1: [1360, 618], sag: 14, w: 10 }, { p0: [1010, 770], p1: [1150, 700], sag: -12, w: 9 }],
};

const GP: G = {
  s: "-p", W: 1080, H: 1920, seed: 2, portrait: true,
  win: { x0: 290, x1: 790, apex: 230, spring: 410, base: 950 }, moon: [400, 330], moonR: 60,
  sill: { x0: 240, x1: 840, y0: 950, y1: 1010 }, lantern: [420, 930],
  floorY: 1480, floorVX: 540, step: null, patch: false,
  calm: (_x, y) => y >= 1056,
  darkCorner: (_x, y) => y >= 1056,
  ribX: [[-60, 42, 26], [230, 28, 17], [850, 22, 14], [1140, 38, 24]],
  // 3 niches of 3 distinct sizes, uneven gaps (270 vs 215), inside portrait calm zone y 1056-1920
  niches: [
    { cx: 290, by: 1365, w: 88, h: 142, kind: 0 },
    { cx: 560, by: 1410, w: 136, h: 205, kind: 1 },
    { cx: 775, by: 1345, w: 76, h: 118, kind: 2 },
  ],
  shelf: [215, 1170, 290], rib: [212, 250, 1450, 44],
  vine: [110, 250, 230], pilaster: [842, 46],
  slits: [[872, 520, 12, 72], [872, 792, 10, 56]],
  items: {
    pots: [
      { x: 305, kind: 0, fh: [80, 110] },
      { x: 530, kind: 1, fh: [46, 66] },
      { x: 695, kind: 2, fh: [64, 86] },
    ],
    stones: [600, 800], boat: 760,
  },
  hang: { pot: [892, 130], lantern: [872, 440], x0: 830, x1: 940, drop: 520 },
  // 4 shafts ending cleanly above y 1050 (above portrait calm zone y 1056-1920)
  shafts: [
    [372, 620, 34, 86, 330, 18, 0.16],
    [470, 600, 42, 104, 360, 20, 0.2],
    [576, 615, 36, 92, 340, 22, 0.15],
    [664, 640, 30, 78, 300, 23, 0.12],
  ],
  shaftClip: rect(260, 500, 620, 548),
  boughs: [{ p0: [860, 800], p1: [560, 884], sag: 26, w: 18 }, { p0: [840, 700], p1: [680, 742], sag: 14, w: 10 }, { p0: [270, 930], p1: [400, 850], sag: -12, w: 9 }],
};

/** Pointed-arch window outline (a = how pointed the apex is). */
function winPoly(w: Win): Poly {
  const hw = (w.x1 - w.x0) / 2, h = w.spring - w.apex, a = 0.3, n = 24;
  const rise = (t: number) => h * ((1 - a) * Math.sqrt(1 - (1 - t) ** 2) + a * t);
  const pts: Poly = [[w.x0, w.base]];
  for (let k = 0; k <= n; k++) pts.push([w.x0 + hw * (k / n), w.spring - rise(k / n)]);
  for (let k = n - 1; k >= 0; k--) pts.push([w.x1 - hw * (k / n), w.spring - rise(k / n)]);
  pts.push([w.x1, w.base]);
  return pts;
}
const lancet = (xa: number, xb: number, base: number, shoulder: number, apex: number): Poly => {
  const pts: Poly = [[xa, base]], mid = (xa + xb) / 2, n = 8;
  for (let k = 0; k <= n; k++) { const t = k / n; pts.push([xa + (mid - xa) * t, shoulder - (shoulder - apex) * (1 - (1 - t) ** 2)]); }
  for (let k = n - 1; k >= 0; k--) { const t = k / n; pts.push([xb - (xb - mid) * t, shoulder - (shoulder - apex) * (1 - (1 - t) ** 2)]); }
  pts.push([xb, base]);
  return pts;
};

/* ---------- 0 night-outside (shared; desktop coordinates, portrait re-places it) ---------- */
function nightLayer(): Layer {
  const r = R(100), out: Frag[] = [];
  const X0 = -300, X1 = 2300, Y0 = -400, Y1 = 1600, mn: Pt = [1130, 260];
  out.push(sheet(rect(X0, Y0, X1 - X0, Y1 - Y0), N["sky-top"]!, { shadow: false }));
  out.push(sheet(cut(rect(X0, 190, X1 - X0, Y1 - 190), r, 3, 60), N.sky!, { shadow: false }));
  out.push(sheet(cut(rect(X0, 450, X1 - X0, Y1 - 450), r, 3, 60), N["sky-haze"]!, { shadow: false }));
  out.push(sheet(cut(rect(X0, 590, X1 - X0, Y1 - 590), r, 3, 60), mix(N["sky-haze"]!, N.mist!, 0.12), { shadow: false }));
  out.push(glow(mn[0], mn[1], 220, N.mist!, { opacity: 0.35, core: N.moon! }));
  out.push(sheet(scatter(r, { x0: 1000, y0: 60, x1: 1560, y1: 520 }, 70, (x, y) => diamond(x, y, r.range(2, 2.7)), 22), N.star!, { shadow: false, opacity: 0.9 }));
  out.push(sheet(scatter(r, { x0: 700, y0: 0, x1: 1900, y1: 500 }, 26, (x, y) => diamond(x, y, r.range(1.6, 2.2)), 30), N.star!, { shadow: false, opacity: 0.5 }));
  out.push(...stack(cut(disc(mn[0], mn[1], 50, 56), r, 0.6, 22), [N["moon-shade"]!, T["gr-200"]!, N.moon!], 6, { shadow: false }));
  for (const [dx, dy, rad] of [[-14, -10, 8], [12, -18, 5], [18, 8, 7], [-8, 16, 5], [-24, 6, 4], [4, 2, 4], [8, 26, 3.5]] as [number, number, number][])
    out.push(sheet(disc(mn[0] + dx, mn[1] + dy, rad, 14), N["moon-shade"]!, { shadow: false, opacity: 0.85 }));
  out.push(mist(1260, 590, 900, 150, N.mist!, 0.22), mist(1230, 470, 700, 110, N.mist!, 0.1));
  return layer("night-outside", 0, ...out);
}

/* ---------- 1 range-outside ---------- */
/** Place `total` pines in clusters of 1-5 with gaps; adjacent pines in a cluster differ >= 15% in height (D11). */
function pineClusters(r: Rng, ridgePoly: Poly, total: number, h0: number, h1: number, x0: number, x1: number): Shape {
  const surf = topOf(ridgePoly), shapes: Shape[] = [];
  const counts: number[] = [];
  let rem = total;
  while (rem > 0) { const c = Math.min(rem, r.int(1, 5)); counts.push(c); rem -= c; }
  const span = x1 - x0;
  let x = x0 + r.range(8, 24);
  for (let ci = 0; ci < counts.length; ci++) {
    const c = counts[ci]!, slotW = (span / counts.length);
    const targetX = x0 + ci * slotW + r.range(6, Math.max(10, slotW * 0.45));
    x = Math.max(x, targetX);
    let prevH = 0;
    for (let k = 0; k < c; k++) {
      if (x > x1 - 6) break;
      let h = r.range(h0, h1);
      for (let t = 0; t < 8 && prevH && Math.abs(h - prevH) / prevH < 0.15; t++) h = r.range(h0, h1);
      shapes.push(pine(r, x, surf(x) + 4, h));
      prevH = h;
      x += r.range(7, 13);
    }
    x += r.range(18, 42); // clear gap between clusters
  }
  return union(...shapes);
}

function rangeLayer(g: G): Layer {
  const r = R(g.seed * 100 + 1), out: Frag[] = [], { x0, x1, base } = g.win, v0 = x0 - 110, v1 = x1 + 110, src = g.moon, V: PO = { view: true };
  const ys = [base - 220, base - 160, base - 80], bot = base + 70;
  // Harmonic ridges per brief: ridgeH(A0 60-80, L0 480, step 10) far; (A0 35, L0 160) mid
  const f1 = ridgeH(v0, v1, ys[0]!, bot, 74, 480, g.seed * 100 + 11, 10);
  const f2 = ridgeH(v0, v1, ys[1]!, bot, 62, 480, g.seed * 100 + 22, 10);
  const m = ridgeH(v0, v1, ys[2]!, bot, 35, 160, g.seed * 100 + 33, 8);
  out.push(...pile(f1, [mix(N["far-ridge-1"]!, N["far-ridge-2"]!, 0.6), N["far-ridge-1"]!], 5, B.far, src, V));
  // Far mountain: outline built with harmonic(A0 6, L0 220) + tiny 3x4 px ember lit window
  const mx = x0 + (x1 - x0) * 0.66, py = ys[0]! - 64;
  const mtnCtl: Pt[] = [
    [mx - 165, bot], [mx - 104, py + 96], [mx - 48, py + 44], [mx - 14, py + 12], [mx, py],
    [mx + 16, py + 22], [mx + 56, py + 62], [mx + 106, py + 108], [mx + 178, bot],
  ];
  const mtn: Poly = [...harmonic(mtnCtl, g.seed * 100 + 44, 6, 220, 40, 5), [mx + 178, bot], [mx - 165, bot]];
  out.push(...pile(mtn, [N["mountain-shade"]!, N.mountain!, N["mountain-lit"]!], 6, B.far, src, V));
  // Far mountain tiny structure + 3x4 px ember lit window (scale cue)
  out.push(
    sheet(rect(mx + 30, py + 46, 12, 22), N["near-dark"]!, { shadow: false }),
    sheet(rect(mx + 34.5, py + 52, 3, 4), N["window-light"]!, { shadow: false }),
  );
  // Two tiny varied far scale-cue structures on far ridges (D5)
  const s1x = x0 + (x1 - x0) * 0.24, s2x = x0 + (x1 - x0) * 0.82;
  const st1 = structure(r, "spire", s1x, topOf(f2)(s1x) + 4, 0.25);
  const st2 = structure(r, "arch", s2x, topOf(m)(s2x) + 4, 0.28);
  out.push(...pile(f2, [mix(N["far-ridge-2"]!, N["mid-ridge"]!, 0.5), N["far-ridge-2"]!], 5, B.far, src, V));
  out.push(paper(st1.body, N["mid-ridge"]!, B.far, src, { view: true, holes: st1.holes, shadow: false, noRim: true }));
  out.push(...pile(m, [N["pine-mid"]!, N["mid-ridge"]!], 5, B.far, src, V));
  out.push(paper(st2.body, N["pine-mid"]!, B.far, src, { view: true, holes: st2.holes, rm: 0.25 }));
  // 40 pines in clusters of 1-5 across the 3 ridges (10 + 14 + 16 = 40)
  out.push(paper(pineClusters(r, f1, 10, 12, 22, v0 + 12, v1 - 12), N["far-ridge-2"]!, B.far, src, { view: true, shadow: false, noRim: true }));
  out.push(paper(pineClusters(r, f2, 14, 14, 26, v0 + 12, v1 - 12), N["mid-ridge"]!, B.far, src, { view: true, shadow: false, noRim: true }));
  out.push(paper(pineClusters(r, m, 16, 18, 36, v0 + 12, v1 - 12), N["pine-mid"]!, B.far, src, { view: true, rm: 0.3 }));
  out.push(mist((v0 + v1) / 2, base - 140, v1 - v0 + 60, 90, N.mist!, 0.25));
  return layer("range-outside" + g.s, 1, ...out);
}

/* ---------- 2 outside-near ---------- */
function bough(r: Rng, p0: Pt, p1: Pt, sag: number, w: number, needle: [number, number], twigs: number, seed: number, step = 6): Shape {
  const n = 22, raw: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    raw.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t + sag * Math.sin(Math.PI * t)]);
  }
  const spine = harmonic(raw, seed, 3, 90, 20, step);
  const parts: (Poly | Shape)[] = [band(spine, w, Math.max(3, w * 0.2))];
  const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  for (let i = 1; i < spine.length; i++) for (const sd of [-1, 1]) {
    if (r() < 0.14) continue;
    const p = spine[i]!, a = ang + sd * r.range(0.55, 1.05), len = r.range(needle[0], needle[1]) * (1 - 0.35 * (i / spine.length));
    const px = -Math.sin(a), py = Math.cos(a);
    parts.push([[p[0] - px * 1.7, p[1] - py * 1.7], [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len], [p[0] + px * 1.7, p[1] + py * 1.7]]);
  }
  for (let k = 0; k < twigs; k++) {
    const sp = spine[r.int(3, spine.length - 5)]!, a = ang + (k % 2 ? 1 : -1) * r.range(0.58, 1.05), len = r.range(54, 118);
    const tip: Pt = [sp[0] + Math.cos(a) * len, sp[1] + Math.sin(a) * len];
    parts.push(...bough(r, sp, tip, 0, 5, needle, 0, seed + 19 + k * 7, 7));
  }
  return union(...parts);
}

function nearLayer(g: G): Layer {
  const r = R(g.seed * 100 + 2), out: Frag[] = [], src = g.moon;
  const shape = union(...g.boughs.map((b, i) => bough(r, b.p0, b.p1, b.sag, b.w, [14, 28], 4, g.seed * 100 + 200 + i * 31, 8)));
  out.push(...pile(shape, [N["near-dark"]!, N["pine-mid"]!, mix(N["pine-mid"]!, N["rim-cool"]!, 0.2)], 2.5, B.far, src, { view: true, rm: 0.35 }));
  const top = union(...g.boughs.map((b, i) => bough(r, [b.p0[0], b.p0[1] - 4], [b.p1[0], b.p1[1] - 4], b.sag, 3, [8, 14], 0, g.seed * 100 + 260 + i * 31, 9)));
  out.push(paper(top, mix(N["pine-mid"]!, N["rim-cool"]!, 0.2), B.far, src, { view: true, shadow: false, opacity: 0.8 }));
  return layer("outside-near" + g.s, 2, ...out);
}

/* ---------- 3 window-reveal ---------- */
function revealLayer(g: G): Layer {
  const src = g.moon, OP = winPoly(g.win), hole = offset(OP, 40), ring = difference(hole, OP);
  const t = [ring, offset(ring, -8), offset(offset(ring, -8), -8)];
  const out = pile(ring, [P["wall-dark"]!, P.wall!, cn("wall", "wall-mid", 0.6)], 8, B.mid, src);
  const cx = (g.win.x0 + g.win.x1) / 2, rj = intersect(t[2]!, rect(cx, g.win.spring - 60, 400, g.win.base - g.win.spring + 60));
  out.push(sheet(rj, mix(P["wall-mid"]!, T["gr-400"]!, 0.35), { shadow: false }));
  const lj = intersect(t[1]!, rect(cx - 400, g.win.spring - 60, 400, g.win.base - g.win.spring + 60));
  out.push(sheet(lj, P["wall-dark"]!, { shadow: false }));
  return layer("window-reveal" + g.s, 3, ...out);
}

/* ---------- 4 wall ---------- */
function niche(r: Rng, g: G, n: NicheSpec): Frag[] {
  const { cx, by, w, h, kind } = n, src = g.moon, out: Frag[] = [];
  out.push(paper(arch(r, cx, by + 10, w + 26, h + 22, 0.8), cn("wall", "wall-mid", 0.5), B.mid, src, { rm: 0.25 }));
  out.push(sheet(arch(r, cx, by + 6, w + 8, h + 8, 0.8), P["wall-dark"]!, { shadow: false }));
  out.push(sheet(arch(r, cx, by, w - 6, h - 4, 0.8), P.gate!, { shadow: false }));
  out.push(sheet(rect(cx - w / 2 - 4, by, w + 8, 7), cn("wall", "wall-mid", 0.4), { shadow: false }));
  if (kind === 0) {
    // Tall narrow amphora + 3-stone cairn
    const ax = cx - w * 0.18;
    const amph: Poly = cut([[ax - 9, by], [ax + 9, by], [ax + 15, by - 22], [ax + 11, by - 44], [ax + 6, by - 58], [ax - 6, by - 58], [ax - 11, by - 44], [ax - 15, by - 22]], r, 0.4, 14);
    out.push(paper(union(amph, rect(ax - 8, by - 63, 16, 6)), P.wall!, B.far, src, { rm: 0.25 }));
    const sx = cx + w * 0.22;
    const cairn = union(cut(ellipse(sx, by - 6, 15, 7, 12), r, 0.5, 10), cut(ellipse(sx - 2, by - 16, 11, 6, 10), r, 0.4, 10), cut(ellipse(sx + 1, by - 24, 7, 4.5, 8), r, 0.4, 8));
    out.push(paper(cairn, P["wall-mid"]!, B.far, src, { rm: 0.25 }));
  } else if (kind === 1) {
    // Broken fluted column stump + hanging fern sprig + wide shallow bowl
    const stx = cx - w * 0.2;
    out.push(paper(column(r, stx, by, 24, 62, true), P.wall!, B.far, src, { rm: 0.25 }));
    out.push(paper(fern(r, stx + 6, by - 54, 48, 0.45), P["wall-dark"]!, B.far, src, { rm: 0.25 }));
    const bx = cx + w * 0.22;
    const bowl: Poly = cut([[bx - 16, by], [bx + 16, by], [bx + 26, by - 18], [bx - 26, by - 18]], r, 0.5, 14);
    out.push(paper(bowl, cn("wall", "wall-mid", 0.55), B.far, src, { rm: 0.25 }));
  } else {
    // Squat lidded urn + leaning carved stone block
    const ux = cx - w * 0.12;
    const urn = union(cut(ellipse(ux, by - 17, 17, 17, 14), r, 0.4, 12), rect(ux - 11, by - 38, 22, 6), cut(ellipse(ux, by - 40, 8, 5, 10), r, 0.3, 8));
    out.push(paper(urn, cn("wall", "wall-mid", 0.5), B.far, src, { rm: 0.25 }));
    const blk = rotRect(cx + w * 0.24, by - 16, 14, 30, -0.18);
    out.push(paper(cut(blk, r, 0.4, 12), P.wall!, B.far, src, { rm: 0.25 }));
  }
  return out;
}

function wallLayer(g: G): Layer {
  const r = R(g.seed * 100 + 4), out: Frag[] = [], src = g.moon;
  const BX0 = -160, BY0 = -90, BX1 = g.W + 160, BY1 = g.H + 90;
  const hole = offset(winPoly(g.win), 40);
  out.push(sheet(difference(rect(BX0, BY0, BX1 - BX0, BY1 - BY0), hole), P.gate!, { shadow: false }));
  // Stone courses of noticeably varied heights (38..88 px, consecutive courses differ >= 15%) and varied widths
  const tones = [P.wall!, cn("wall", "wall-mid", 0.55), P["wall-mid"]!, cn("wall", "wall-dark", 0.55)];
  // 3 rim buckets per tone: 0 = calm (0.22), 1 = lit room (0.36), 2 = dark corner right of 1500 below 860 (<= gr-700, rim gr-600 @ 0.2)
  const groups: Poly[][] = Array.from({ length: 12 }, () => []);
  let prevRh = 0;
  for (let y = BY0; y < BY1;) {
    let rh = r.range(38, 88);
    for (let t = 0; t < 8 && prevRh && Math.abs(rh - prevRh) / prevRh < 0.18; t++) rh = r.range(38, 88);
    prevRh = rh;
    let prevBw = 0;
    for (let x = BX0 - r.range(0, 90); x < BX1;) {
      let bw = r.range(72, 184);
      for (let t = 0; t < 6 && prevBw && Math.abs(bw - prevBw) / prevBw < 0.16; t++) bw = r.range(72, 184);
      prevBw = bw;
      const mx = x + bw / 2, my = y + rh / 2, q = r();
      const dark = g.darkCorner(mx, my);
      // Cap fills <= gr-700 in darkCorner (use gr-800 and mix(gr-800, gr-900, .55) only)
      const tone = dark ? (q < 0.55 ? 0 : 3) : (q < 0.3 ? 0 : q < 0.55 ? 1 : q < 0.72 ? 2 : 3);
      const bucket = dark ? 2 : g.calm(mx, my) ? 0 : 1;
      groups[tone * 3 + bucket]!.push(cut(rect(x + 1.8, y + 1.8, bw - 3.6, rh - 3.6), r, 0.9, 40));
      x += bw;
    }
    y += rh;
  }
  groups.forEach((gp, i) => {
    if (!gp.length) return;
    const fill = tones[Math.floor(i / 3)]!, bucket = i % 3;
    const shape = difference(union(...gp), hole);
    if (!shape.length) return;
    const bb = bounds(shape);
    const lx = src[0] - (bb.x0 + bb.x1) / 2, ly = src[1] - (bb.y0 + bb.y1) / 2, d = Math.hypot(lx, ly) || 1;
    const rimTarget = bucket === 2 ? T["gr-600"]! : P["rim-room"]!;
    const rm = bucket === 2 ? 0.18 : bucket === 0 ? 0.22 : 0.36;
    out.push(sheet(shape, fill, { shadow: false, edge: { light: [lx / d, ly / d], width: 1.3, color: mix(fill, rimTarget, rm) } }));
  });
  // Cracks and chips
  const cracks = Array.from({ length: 46 }, () => rotRect(r.range(0, g.W), r.range(0, g.H), 3.2, r.range(26, 74), r.range(-0.5, 0.5) + (r() < 0.5 ? 0 : Math.PI / 2)));
  out.push(sheet(difference(union(...cracks), hole), P["wall-dark"]!, { shadow: false, opacity: 0.8 }));
  // 3 varied niches holding distinct objects
  for (const n of g.niches) out.push(...niche(r, g, n));
  // Ruined shelf on 3 varied corbels (D11)
  const [sx, sy, sw] = g.shelf, rw = ruinWall(r, sx, sy, sw, 46);
  out.push(paper(rw.body, cn("wall", "wall-mid", 0.55), B.mid, src, { holes: rw.holes, rm: 0.25 }));
  const corbelSpecs: [number, number, number][] = [[0.08, 30, 44], [0.46, 42, 60], [0.84, 24, 36]];
  const corbels = corbelSpecs.map(([f, cw, ch]) => {
    const cx = sx + sw * f;
    return [[cx, sy], [cx + cw, sy], [cx, sy + ch]] as Poly;
  });
  out.push(paper(union(...corbels), P["wall-dark"]!, B.far, src, { rm: 0.25 }));
  out.push(paper(union(cut(ellipse(sx + 84, sy - 50, 18, 11, 12), r, 0.6, 12), cut(ellipse(sx + 186, sy - 52, 11, 7, 10), r, 0.5, 10)), P["wall-mid"]!, B.far, src, { rm: 0.25 }));
  // Carved rib (pilaster) with flutes
  const [rx, rt, rb, rwid] = g.rib, rh = rb - rt;
  out.push(...pile(column(r, rx, rb, rwid, rh, false), [P["wall-dark"]!, P.wall!, cn("wall", "wall-mid", 0.6)], 5, B.mid, src, { rm: 0.25 }));
  out.push(sheet(union(...[-12, -4, 4, 12].map((dx) => rect(rx + dx - 1.5, rt + 40, 3, rh - 90))), P.gate!, { shadow: false, opacity: 0.8 }));
  // Hanging vine
  out.push(paper(vine(r, g.vine[0], g.vine[1], g.vine[2], 14), P["wall-dark"]!, B.far, src, { rm: 0.25 }));
  // Right wall pilaster (capped at gr-700 so bottom-right corner below y 860 stays <= gr-700)
  const [px, pw] = g.pilaster;
  out.push(...pile(column(r, px, g.H + 80, pw, g.H + 170, false), [T["gr-900"]!, T["gr-800"]!, T["gr-700"]!], 5, B.mid, src, { rm: 0.25, rimTarget: T["gr-600"]! }));
  // 2 varied barred slits showing graphite night sky
  for (const [sx2, sy2, sw2, sh2] of g.slits) {
    const slit = cut(rect(sx2 - sw2 / 2, sy2 - sh2 / 2, sw2, sh2), r, 0.4, 20);
    const bars = [0.3, 0.62].map((t) => rect(sx2 - sw2 / 2 - 2, sy2 - sh2 / 2 + sh2 * t - 1.5, sw2 + 4, 3));
    out.push(sheet(rect(sx2 - sw2 / 2 - 5, sy2 - sh2 / 2 - 5, sw2 + 10, sh2 + 10), P["wall-dark"]!, { shadow: false }));
    out.push(sheet(slit, mix(N["sky-haze"]!, N.mist!, 0.4), { shadow: false, holes: [...bars, rect(sx2 - 1.5, sy2 - sh2 / 2, 3, sh2)] }));
  }
  return layer("wall" + g.s, 4, ...out);
}

/* ---------- 5 vault-ribs ---------- */
function ribsLayer(g: G): Layer {
  const r = R(g.seed * 100 + 5), out: Frag[] = [], src = g.moon, cx = (g.win.x0 + g.win.x1) / 2, a = g.win.apex;
  const X0 = -160, X1 = g.W + 160, K: Pt = [cx, a * 0.32];
  // Ceiling edge via harmonic (full-canvas width > 120 px)
  const archLine: Pt[] = [];
  for (let x = X1; x >= X0; x -= 16) archLine.push([x, a + 6 - 22 * Math.abs(Math.sin(((x - cx) / 150) * Math.PI))]);
  const pts: Poly = [[X0, -100], [X1, -100], ...harmonic(archLine, g.seed * 100 + 55, 5, 180, 0, 12)];
  out.push(...pile(pts, [P["wall-dark"]!, P.wall!, cn("wall", "wall-mid", 0.5)], 10, B.hero, src, { rm: 0.25 }));
  out.push(sheet(union(...Array.from({ length: 70 }, () => rect(r.range(X0 + 20, X1 - 20), r.range(10, a - 40), 3.5, r.range(22, 44)))), P.gate!, { shadow: false, opacity: 0.8 }));
  // 4 ribs of varied width converging on keystone
  const bodies: Shape[] = [];
  for (const [sx, w0, w1] of g.ribX) {
    const c: Pt = [sx + (K[0] - sx) * 0.08, K[1] - 4], line = quad([sx, a + 4], c, K, 34);
    bodies.push(union(band(line, w0, w1)));
  }
  out.push(...pile(union(...bodies), [P["wall-dark"]!, P.wall!, cn("wall", "wall-mid", 0.6)], 6, B.hero, src, { rm: 0.25 }));
  // Keystone boss
  out.push(...stack(disc(K[0], K[1], 28, 28), [P["wall-dark"]!, P.wall!, P["wall-mid"]!], 7, { shadow: { dx: 3, dy: 6, blur: 6, opacity: 0.4, color: T["sh-gr"]! } }));
  out.push(paper(union(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => disc(K[0] + Math.cos((i / 8) * Math.PI * 2) * 40, K[1] + Math.sin((i / 8) * Math.PI * 2) * 40, 5, 8))), cn("wall", "wall-mid", 0.4), B.far, src, { rm: 0.25 }));
  // Hanging roots in varied gaps and lengths
  const rts: Shape[] = [];
  let rx = X0 + 90;
  while (rx < X1 - 90) {
    rts.push(roots(r, rx, a - 6, r.range(18, 36), r.range(38, 104), r.int(3, 5), 1));
    rx += r.range(140, 340);
  }
  out.push(paper(union(...rts), P["wall-dark"]!, B.far, src, { rm: 0.25 }));
  return layer("vault-ribs" + g.s, 5, ...out);
}

/* ---------- 6 window-frame ---------- */
function frameLayer(g: G): Layer {
  const { x0, x1, apex, spring, base } = g.win, src = g.moon, OP = winPoly(g.win), cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, h = spring - apex;
  const bar = 24, Tm = apex + 0.567 * (base - apex), colW = (x1 - x0 - 4 * bar) / 3;
  const lights: (Poly | Shape)[] = [];
  for (let i = 0; i < 3; i++) {
    const a = x0 + bar + i * (colW + bar), b = a + colW;
    lights.push(rect(a, Tm + bar / 2, colW, base - bar - Tm - bar / 2));
    lights.push(lancet(a, b, Tm - bar / 2, spring + 8 + colW * 0.55, spring + 8));
  }
  const k = hw / 210, kh = h / 150, S = 36 * k, keep = offset(OP, -bar - 8);
  const add = (s: Poly | Shape) => { const q = intersect(s, keep); if (q.length && q.some((ring) => { const bb = bounds([ring]); return bb.x1 - bb.x0 >= 3.5 && bb.y1 - bb.y0 >= 3.5; })) lights.push(q); };
  add(disc(g.moon[0], g.moon[1], g.moonR + 8, 40));
  const qs: Pt[] = [[cx - 5 * k, apex + 66 * kh], [cx + 85 * k, apex + 88 * kh], [cx + 155 * k, apex + 125 * kh]];
  for (const [qx, qy] of qs) {
    add(union(disc(qx - S * 0.24, qy, S * 0.3, 12), disc(qx + S * 0.24, qy, S * 0.3, 12), disc(qx, qy - S * 0.24, S * 0.3, 12), disc(qx, qy + S * 0.24, S * 0.3, 12), rect(qx - S * 0.2, qy - S * 0.2, S * 0.4, S * 0.4)));
    for (const [dx, dy] of [[-S, 0], [S, 0], [0, -S * 0.85], [0, S * 0.85]] as Pt[]) add(disc(qx + dx, qy + dy, 5, 10));
  }
  // Moonlit inner tier toward gr-400 (replaces mix(wall-mid, rim-warm, .3))
  const L = union(...lights), ins = 5, fills = [P.wall!, P["wall-mid"]!, mix(P["wall-mid"]!, T["gr-400"]!, 0.3)];
  const out: Frag[] = fills.map((f, i) => {
    const t = difference(offset(OP, -i * ins), offset(L, i * ins));
    return paper(t, f, i ? { ...B.hero, off: 5, blur: 7, op: 0.3 } : B.hero, src, { rm: 0.5 });
  });
  out.push(paper(union(...[x0 + bar + colW + bar / 2, x0 + bar + 2 * colW + bar * 1.5].map((mx) => rect(mx - 17, base - 46, 34, 22))), P["wall-mid"]!, B.far, src, { rm: 0.4 }));
  return layer("window-frame" + g.s, 6, ...out);
}

/* ---------- 7 sill ---------- */
function sillLayer(g: G): Layer {
  const r = R(g.seed * 100 + 7), out: Frag[] = [], src = g.moon, { x0, x1, y0, y1 } = g.sill, [lx, ly] = g.lantern;
  const nearLantern = (x: number, y: number) => Math.hypot(x - lx, y - ly) <= 220;
  const warmRim: PO["flatRim"] = { color: P["rim-sill"]!, width: 2.5, src: [lx, ly] };
  // 4 varied corbels (keep portrait bottom + shadow cleanly above portrait calm zone y 1056)
  const corbelSpec: [number, number, number][] = [[0.09, 26, 17], [0.37, 32, 19], [0.67, 23, 15], [0.92, 28, 18]];
  const corbels = corbelSpec.map(([t, hw, ch]) => {
    const x = x0 + (x1 - x0) * t;
    return cut([[x - hw, y1], [x + hw, y1], [x + hw * 0.72, y1 + ch], [x - hw * 0.76, y1 + ch + 1.5]], r, 0.7, 14);
  });
  out.push(paper(union(...corbels), P["wall-dark"]!, B.far, src, { rm: 0.35 }));
  // Sill slab (3 tiers) + flat em-700 rim strip (2.5 px) on top within 220 px of lantern (no cross-family mix)
  out.push(...pile(cut(rect(x0, y0, x1 - x0, y1 - y0), r, 1.4, 40), [P["wall-dark"]!, P.wall!, P["wall-mid"]!], 6, B.hero, src));
  const rx0 = Math.max(x0 + 4, lx - 220), rx1 = Math.min(x1 - 4, lx + 220);
  out.push(sheet(rect(rx0, y0, rx1 - rx0, 3), P["rim-sill"]!, { shadow: false }));
  // Subtle static moon spill across the right half of the sill
  out.push(mist(lx + 155, y0 - 2, 260, 38, N.mist!, 0.16));
  // Varied stone joint ticks along sill face
  const ticks: Poly[] = [];
  for (let tx = x0 + 22; tx < x1 - 20; tx += r.range(26, 62)) ticks.push(rect(tx, y0 + r.range(16, 24), 3, r.range(20, 32)));
  out.push(sheet(union(...ticks), P["wall-dark"]!, { shadow: false, opacity: 0.8 }));
  const by = y0 - 1;
  // 3 potted ferns — distinct pot silhouettes, widths, heights, and fern heights (D11)
  for (const ps of g.items.pots) {
    const { x: px, kind, fh } = ps, warm = nearLantern(px, by - 24);
    let potBody: Shape, rimY = by - 28;
    if (kind === 0) {
      // Tall narrow tapered cylinder pot
      potBody = union(cut([[px - 14, by], [px + 14, by], [px + 17, by - 36], [px - 17, by - 36]], r, 0.5, 14), rect(px - 19, by - 42, 38, 7));
      rimY = by - 38;
    } else if (kind === 1) {
      // Wide low rounded bowl planter
      potBody = union(cut([[px - 22, by], [px + 22, by], [px + 28, by - 16], [px + 24, by - 22], [px - 24, by - 22], [px - 28, by - 16]], r, 0.5, 14), rect(px - 26, by - 25, 52, 5));
      rimY = by - 22;
    } else {
      // Medium collared pot
      potBody = union(cut([[px - 16, by], [px + 16, by], [px + 19, by - 28], [px - 19, by - 28]], r, 0.5, 14), rect(px - 21, by - 34, 42, 8));
      rimY = by - 30;
    }
    const rimOpt: PO = warm ? { flatRim: warmRim } : { rm: 0.45 };
    out.push(paper(potBody, P["wall-mid"]!, B.mid, src, rimOpt));
    const fronds = union(
      fern(r, px - 6, rimY, r.range(fh[0], fh[1]), -0.42),
      fern(r, px + 6, rimY, r.range(fh[0] * 0.82, fh[1] * 0.88), 0.48),
      fern(r, px, rimY, r.range(fh[0] * 0.62, fh[1] * 0.72), 0.06),
    );
    out.push(paper(fronds, P["wall-dark"]!, B.mid, src, warm ? { flatRim: { color: P["rim-sill"]!, width: 2, src: [lx, ly] } } : { rm: 0.5 }));
  }
  // 2 varied stone pairs
  g.items.stones.forEach((sx, si) => {
    const warm = nearLantern(sx, by - 8);
    const st = si === 0
      ? union(cut(ellipse(sx, by - 9, 20, 11, 14), r, 0.8, 14), cut(ellipse(sx + 19, by - 5, 11, 6, 10), r, 0.6, 12))
      : union(cut(ellipse(sx, by - 7, 15, 8, 12), r, 0.7, 12), cut(ellipse(sx - 14, by - 4, 8, 5, 10), r, 0.5, 10));
    out.push(paper(st, P.wall!, B.mid, src, warm ? { flatRim: warmRim } : { rm: 0.45 }));
  });
  // Folded paper boat (30 px, gr-200 / gr-300)
  const bx = g.items.boat;
  out.push(sheet([[bx - 15, by - 10], [bx + 15, by - 10], [bx + 9, by], [bx - 9, by]], P["paper-shade"]!, { shadow: { dx: 2, dy: 3, blur: 3, opacity: 0.4, color: T["sh-gr"]! } }));
  out.push(
    sheet([[bx - 2, by - 10], [bx - 2, by - 25], [bx + 11, by - 10]], P.paper!, { shadow: false }),
    sheet([[bx - 4, by - 10], [bx - 4, by - 19], [bx - 13, by - 10]], mix(P.paper!, P["paper-shade"]!, 0.5), { shadow: false }),
  );
  // Sill candle-lantern (r 18): ember body em-300, core em-200, hot em-100
  const s = 46, ln = lantern(lx, ly - 0.02 * s, s);
  out.push(sheet(union(...ln.holes), P["lamp-core"]!, { shadow: false }));
  out.push(sheet(ellipse(lx, ly - 1, 5.5, 8.5, 14), P["lamp-hot"]!, { shadow: false }));
  out.push(sheet(ln.body, P["window-light"]!, {
    holes: ln.holes,
    shadow: { color: T["sh-em"]!, blur: 6, opacity: 0.35, dx: 2, dy: 4 },
    edge: { light: [0, -1], width: 1.5, color: P["lamp-core"]! },
  }));
  out.push(sheet(rect(lx - 2, ly - s * 0.62, 4, s * 0.12), T["em-700"]!, { shadow: false }));
  return layer("sill" + g.s, 7, ...out);
}

/* ---------- 8 window-glow (shared; softly faded below sill so portrait glow ends above y 1056) ---------- */
function glowLayer(): Layer {
  const [lx, ly] = GD.lantern;
  const g = glow(lx, ly, 180, P.lamp!, { opacity: 0.45, core: P["lamp-core"]! });
  // Smooth vertical mask below sill front (y 836 -> 884 in desktop, which maps to y 1006 -> 1054 < 1056 in portrait)
  const maskY0 = ly + 76, maskY1 = ly + 124;
  const masked: Frag = {
    svg: `<defs><linearGradient id="gmFade" x1="0" y1="${maskY0}" x2="0" y2="${maskY1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff" stop-opacity="1"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>` +
      `<mask id="gmSill" maskUnits="userSpaceOnUse" x="${lx - 200}" y="${ly - 200}" width="400" height="400"><rect x="${lx - 200}" y="${ly - 200}" width="400" height="${maskY0 - (ly - 200)}" fill="#ffffff"/><rect x="${lx - 200}" y="${maskY0}" width="400" height="${maskY1 - maskY0}" fill="url(#gmFade)"/></mask></defs>` +
      `<g mask="url(#gmSill)">${g.svg}</g>`,
    x0: g.x0, y0: g.y0, x1: g.x1, y1: maskY1,
  };
  return layer("window-glow", 8, masked);
}

/* ---------- 9 floor ---------- */
function floorLayer(g: G): Layer {
  const r = R(g.seed * 100 + 9), out: Frag[] = [], src = g.moon, y0 = g.floorY, y1 = g.H + 100, vpx = g.floorVX, vpy = y0 - 420, n = 8;
  const ys = Array.from({ length: n + 1 }, (_, k) => y0 + (y1 - y0) * Math.pow(k / n, 1.35));
  const sc = (y: number) => (y - vpy) / (y1 - vpy), refW = 200;
  out.push(sheet(cut(rect(-160, y0, g.W + 320, y1 - y0 + 60), r, 1.5, 50), P.gate!, { shadow: false }));
  const tones = [P["wall-dark"]!, P.wall!, cn("wall-dark", "gate", 0.5)];
  // Split flagstones into lit middle vs dark calm/corner so nothing lighter than gr-700 appears right of x 1500
  const groups: Poly[][] = Array.from({ length: 6 }, () => []);
  for (let k = 0; k < n; k++) {
    for (let u = -3200 - (k % 2 ? refW / 2 : 0) - r.range(0, 40); u < 3200;) {
      const w = refW * r.range(0.8, 1.2), ya = ys[k]!, yb = ys[k + 1]!;
      const c: Pt[] = [[vpx + u * sc(ya), ya], [vpx + (u + w) * sc(ya), ya], [vpx + (u + w) * sc(yb), yb], [vpx + u * sc(yb), yb]];
      u += w;
      if (c[1]![0] < -200 || c[0]![0] > g.W + 200) continue;
      const mx = (c[0]![0] + c[1]![0] + c[2]![0] + c[3]![0]) / 4, my = (ya + yb) / 2, q = r();
      const tone = q < 0.4 ? 0 : q < 0.75 ? 1 : 2;
      const quiet = g.calm(mx, my) || g.darkCorner(mx, my);
      groups[tone * 2 + (quiet ? 0 : 1)]!.push(cut(c.map(([x, y]) => [mx + (x - mx) * 0.95, my + (y - my) * (yb - ya > 20 ? 0.93 : 0.8)] as Pt), r, 0.7, 50));
    }
  }
  groups.forEach((gp, i) => {
    if (!gp.length) return;
    const fill = tones[i >> 1]!, quiet = i % 2 === 0;
    out.push(paper(union(...gp), fill, { ...B.far, rm: 0.2, off: 2, blur: 3 }, src, { rm: 0.2, rimTarget: quiet ? T["gr-600"]! : P["rim-room"]!, noInner: true }));
  });
  out.push(paper(rect(-160, y0 - 18, g.W + 320, 18), P["wall-dark"]!, B.mid, src, { rm: 0.2, rimTarget: T["gr-600"]!, light: [0, -1] }));
  const cr = Array.from({ length: 26 }, () => rotRect(r.range(0, g.W), r.range(y0 + 20, y1 - 30), 3.2, r.range(18, 54), r.range(-0.6, 0.6)));
  out.push(sheet(union(...cr), P.gate!, { shadow: false, opacity: 0.7 }));
  if (g.step) {
    const [sx0, sx1, sy] = g.step;
    out.push(...pile(cut(rect(sx0, sy - 6, sx1 - sx0, 38), r, 1.5, 40), [P["wall-dark"]!, cn("wall", "wall-mid", 0.4)], 6, B.mid, src, { light: [0.3, -1] }));
    out.push(sheet(union(...Array.from({ length: 9 }, (_, i) => rect(sx0 + 40 + i * ((sx1 - sx0 - 80) / 8) + r.range(-10, 10), sy + 6, 3, 14))), P.gate!, { shadow: false, opacity: 0.8 }));
  }
  if (g.patch) {
    // Moonlight patch strictly inside x 1050-1500, effective opacity <= 0.1
    const q: Poly = [[1064, 926], [1394, 926], [1494, 1076], [1154, 1084]];
    const mullions = [0.34, 0.67].map((t) => [
      [1064 + 330 * t - 6, 926], [1064 + 330 * t + 8, 926],
      [1154 + 340 * t + 10, 1084], [1154 + 340 * t - 10, 1084],
    ] as Poly);
    const transom: Poly = [[1050, 996], [1500, 996], [1500, 1012], [1050, 1012]];
    out.push(sheet(difference(q, ...mullions, transom), P.paper!, { shadow: false, opacity: 0.06 }));
    out.push(sheet(difference(offset(q, -22), ...mullions, transom), P.paper!, { shadow: false, opacity: 0.04 }));
  }
  return layer("floor" + g.s, 9, ...out);
}

/* ---------- 10 shafts (static; clipped strictly inside allowed corridor) ---------- */
const shaftsLayer = (g: G) => layer(
  "shafts" + g.s, 10,
  clipAll(g.shafts.map(([x, y, w0, w1, len, ang, op]) => shaft(x, y, w0, w1, len, ang, P["rim-paper"]!, op)), [g.shaftClip]),
);

/* ---------- 13 plants-near (hanging lantern is UNLIT graphite, zero glow) ---------- */
function plantsLayer(g: G): Layer {
  const r = R(g.seed * 100 + 13), out: Frag[] = [], src = g.moon, [px, py] = g.hang.pot, [lx, ly] = g.hang.lantern, N0 = B.near;
  // Chains
  const ch = [-34, 0, 34].map((dx) => cut([[px + dx * 0.15 - 1.8, -80], [px + dx * 0.15 + 1.8, -80], [px + dx + 1.8, py - 14], [px + dx - 1.8, py - 14]], r, 0.4, 40));
  ch.push(cut([[lx - 1.8, -80], [lx + 1.8, -80], [lx + 1.8, ly - 46], [lx - 1.8, ly - 46]], r, 0.4, 40));
  out.push(sheet(union(...ch), P.gate!, { shadow: false }));
  // Hanging pot
  const pot: Poly = cut([[px - 48, py - 14], [px + 48, py - 14], [px + 36, py + 34], [px + 16, py + 54], [px - 16, py + 54], [px - 36, py + 34]], r, 1, 20);
  out.push(...pile(pot, [P["wall-dark"]!, P.gate!, P.wall!], 6, N0, src, { holes: [0, 1, 2, 3, 4].map((i) => rect(px - 32 + i * 15 + 4, py + 6, 6, 8)) }));
  // Hanging fronds (varied lengths, spacing, lean)
  const frSpecs: [number, number, number][] = [[-42, 118, -0.68], [-22, 82, -0.35], [-6, 102, -0.1], [12, 72, 0.2], [28, 112, 0.5], [42, 86, 0.72]];
  out.push(paper(union(...frSpecs.map(([dx, len, lean]) => flipY(fern(r, px + dx, py - 10, len, lean), py - 10))), P["wall-dark"]!, N0, src, { rm: 0.35 }));
  const d = g.hang.drop;
  const vs: Shape[] = [];
  let vx = px - 46;
  for (let i = 0; i < 7; i++) {
    vs.push(vine(r, vx, py + 24, r.range(d * 0.35, d), r.range(9, 15)));
    vx += r.range(11, 20);
  }
  out.push(paper(union(...vs.slice(0, 4)), P.wall!, N0, src, { rm: 0.35 }));
  out.push(paper(union(...vs.slice(4)), P["wall-dark"]!, N0, src, { rm: 0.35 }));
  const iv: Shape[] = [];
  let ix = g.hang.x0;
  for (let i = 0; i < 6 && ix <= g.hang.x1; i++) {
    iv.push(vine(r, ix, -70, r.range(d * 0.28, d * 0.82), r.range(8, 14)));
    ix += r.range(24, 66);
  }
  out.push(paper(union(...iv), P.gate!, N0, src, { rm: 0.35 }));
  // Unlit hanging lantern r 26: gr-800 / gr-700 tiers, open transparent panes, NO glow
  const ln = lantern(lx, ly, 60);
  out.push(...pile(ln.body, [T["gr-800"]!, cm("gr-800", "gr-700", 0.5), T["gr-700"]!], 2.5, N0, src, { holes: ln.holes, rm: 0.4 }));
  return layer("plants-near" + g.s, 13, ...out);
}

/* ---------- 14-15 gates (pilot dressing G4 as cloth drapes: varied pleats, torn hem, NO lattice holes) ---------- */
type GC = { W: number; H: number; outerL: number; outerR: number; shift: number; gap: number; prof: Pt[]; seed: number; idL: string; idR: string };
function gates(c: GC, src: Pt) {
  const prof = interp(c.prof), rd = R(c.seed + 2);
  // Harmonic inner drapery edge (bible sec 3.2: gate harmonic A0 4-6, L0 60-90)
  const makeEdge = (dx: number, seed: number): Pt[] => {
    const base: Pt[] = [];
    for (let y = -60; y <= c.H + 60; y += 30) base.push([prof(y) + dx, y]);
    return harmonic(base, seed, 5, 76, 0, 12);
  };
  const eL = makeEdge(0, c.seed + 101), eR = makeEdge(c.gap, c.seed + 202);
  const polyL: Poly = [[c.outerL, -60], ...eL, [c.outerL, c.H + 60]];
  const polyR: Poly = [[c.outerR, -60], ...eR, [c.outerR, c.H + 60]];
  const xAt = (e: Pt[], y: number) => {
    for (let i = 1; i < e.length; i++) if (y <= e[i]![1]) {
      const a = e[i - 1]!, b = e[i]!;
      return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1);
    }
    return e[e.length - 1]![0];
  };
  let minOv = 1e9;
  for (let y = 0; y <= c.H; y += 0.5) minOv = Math.min(minOv, xAt(eL, y) + c.shift - (xAt(eR, y) - c.shift));

  const gateFills = [T["gr-950"]!, T["gr-900"]!, cm("gr-900", "gr-800", 0.5)];
  const pleatTonesL = [T["gr-950"]!, T["gr-900"]!, cm("gr-900", "gr-800", 0.45), T["gr-800"]!];
  const pleatTonesR = [T["gr-950"]!, T["gr-900"]!, cm("gr-900", "gr-800", 0.55), T["gr-800"]!, cm("gr-800", "gr-700", 0.4)];

  const body = (poly: Poly, e: Pt[], right: boolean, rg: Rng, tones: string[], rm: number, id: string, depth: number): Layer => {
    const dir = right ? -1 : 1, out: Frag[] = [];
    // Soft draped cloth details along the inner edge (G4: >= 8 varied hanging frayed ribbons, draped folds, and scalloped cloth tabs)
    const fringe: (Poly | Shape)[] = [];
    let prevLen = 0;
    for (let i = 2; i < e.length - 3; i += rg.int(3, 6)) {
      const [x, y] = e[i]!;
      let len = rg.range(18, 52);
      if (prevLen && Math.abs(len - prevLen) / prevLen < 0.18) len = rg.range(18, 52);
      prevLen = len;
      if (rg() < 0.55) {
        // Draped downward-hanging frayed cloth tab
        const w = rg.range(6, 13);
        fringe.push([[x - dir * 8, y - 4], [x + dir * w, y + len * 0.35], [x + dir * (w * 0.35), y + len], [x - dir * 8, y + len * 0.75]]);
      } else {
        // Trailing cloth ribbon / thread falling downward
        fringe.push(vine(rg, x - dir * 2, y, rg.range(36, 92), 6));
      }
    }
    const drapeBody = union(poly, ...fringe);
    out.push(...pile(drapeBody, gateFills, 16, B.gate, src, { rm, rimTarget: P["rim-gate"]! }));

    // Interior cloth dressing inside offset(poly, -34): varied-width vertical pleats + creases + torn hem (NO lattice holes)
    const innerS = offset(poly, -34);
    const outer = right ? c.outerR : c.outerL, edgeMean = e.reduce((s, p) => s + p[0], 0) / e.length;
    const lo = Math.min(outer, edgeMean) - 40, hi = Math.max(outer, edgeMean) + 40;
    const pb: Band = { off: 8, blur: 10, op: 0.38, rw: 2, rm };

    let xc = lo, pi = 0, prevW = 0;
    while (xc < hi) {
      let w = rg.range(34, 106);
      for (let t = 0; t < 6 && prevW && Math.abs(w - prevW) / prevW < 0.18; t++) w = rg.range(34, 106);
      prevW = w;
      // Harmonic vertical pleat edges
      const leftEdge = harmonic([[xc, -80], [xc, c.H + 100]], c.seed + 400 + pi * 7, 4, 140, 0, 18);
      const rightEdge = harmonic([[xc + w, c.H + 100], [xc + w, -80]], c.seed + 600 + pi * 7, 4, 140, 0, 18);
      const pleatPoly: Poly = [...leftEdge, ...rightEdge];
      const clipped = intersect(innerS, pleatPoly);
      if (clipped.length) {
        out.push(paper(clipped, tones[pi % tones.length]!, pb, src, { rm, rimTarget: P["rim-gate"]!, noInner: true }));
      }
      xc += w; pi++;
    }

    // Secondary narrow shadow/highlight fold creases (varied width and spacing, all C2 <= gr-700)
    const foldA: Poly[] = [], foldB: Poly[] = [];
    for (let x = lo + rg.range(10, 40), k = 0; x < hi; k++) {
      const fw = rg.range(8, 22);
      const strip: Poly = [
        ...harmonic([[x, -80], [x, c.H + 100]], c.seed + 800 + k * 5, 3, 120, 0, 22),
        ...harmonic([[x + fw, c.H + 100], [x + fw, -80]], c.seed + 900 + k * 5, 3, 120, 0, 22),
      ];
      (k % 2 === 0 ? foldA : foldB).push(strip);
      x += fw + rg.range(24, 72);
    }
    if (foldA.length) out.push(sheet(intersect(innerS, union(...foldA)), cm("gr-950", "gr-900", 0.5), { shadow: false, opacity: 0.78 }));
    if (foldB.length) out.push(sheet(intersect(innerS, union(...foldB)), cm("gr-900", "gr-800", 0.4), { shadow: false, opacity: 0.7 }));

    // Torn hem band along the bottom (harmonic torn top edge + jagged frayed notches)
    const hemBase: Pt[] = [];
    for (let x = lo; x <= hi; x += 22) hemBase.push([x, c.H - 64 + rg.range(-18, 16)]);
    const hemTop = harmonic(hemBase, c.seed + (right ? 777 : 771), 6, 95, 0, 10);
    const hem: Poly = [...hemTop, [hi, c.H + 120], [lo, c.H + 120]];
    const hemTrim = intersect(innerS, hem);
    if (hemTrim.length) out.push(paper(hemTrim, T["gr-950"]!, pb, src, { rm, rimTarget: P["rim-gate"]!, noInner: true }));
    // Second offset torn hem strip above it for layered frayed cloth depth
    const hem2Base: Pt[] = [];
    for (let x = lo; x <= hi; x += 28) hem2Base.push([x, c.H - 102 + rg.range(-16, 14)]);
    const hem2: Poly = [...harmonic(hem2Base, c.seed + (right ? 797 : 791), 5, 110, 0, 12), [hi, c.H - 54], [lo, c.H - 54]];
    const hem2Trim = intersect(innerS, hem2);
    if (hem2Trim.length) out.push(paper(hem2Trim, cm("gr-900", "gr-800", 0.3), pb, src, { rm, rimTarget: P["rim-gate"]!, noInner: true }));

    // Subtle growth creeping down from the top edge
    const vs = Array.from({ length: 5 }, () => vine(rg, edgeMean + dir * rg.range(-420, -30), -70, rg.range(130, 320), 12));
    const rts = Array.from({ length: 3 }, () => roots(rg, edgeMean + dir * rg.range(-380, -40), -70, 24, rg.range(110, 210), 3, 1));
    out.push(paper(intersect(offset(poly, -4), union(...vs, ...rts)), T["gr-950"]!, pb, src, { rm, rimTarget: P["rim-gate"]!, noInner: true }));
    return layer(id, depth, ...out);
  };

  // gate-l is calm-side (C2, rm 0.25); gate-r is non-calm (rm 0.4 toward gr-600, <= gr-700 below y 860)
  const L = body(polyL, eL, false, R(c.seed + 10), pleatTonesL, 0.25, c.idL, 14);
  const Rl = body(polyR, eR, true, R(c.seed + 11), pleatTonesR, 0.4, c.idR, 15);

  // gate-r: tie-back sash with tassel (at y = 0.52 * H, above y 860) and curved folded reverse (y 65..295, above y 860)
  const xe = (y: number) => xAt(eR, y), ty = c.H * 0.52;
  const sash = band(quad([xe(ty) - 96, ty - 14], [xe(ty) - 48, ty + 28], [xe(ty) + 6, ty - 6], 30), 28, 22);
  const revCurve = quad([xe(65) - 92, 65], [xe(175) - 34, 195], [xe(295) + 8, 295], 16);
  const rev: Poly = cut([[xe(65) + 34, 65], ...revCurve, [xe(295) + 34, 295]], rd, 1, 32);
  const extra: Frag[] = [
    ...pile(union(rev), [T["gr-800"]!, T["gr-700"]!], 10, B.gate, src, { rm: 0.4, rimTarget: P["rim-gate"]!, noInner: true }),
    ...pile(sash, [T["gr-800"]!, T["gr-700"]!], 5, B.near, src, { rm: 0.4, rimTarget: P["rim-gate"]! }),
    ...stack(disc(xe(ty) - 6, ty - 6, 22, 24), [T["gr-900"]!, T["gr-800"]!, T["gr-700"]!], 6, { shadow: { dx: 3, dy: 6, blur: 6, opacity: 0.45, color: T["sh-gr"]! } }),
    paper(union(roots(rd, xe(ty) - 6, ty + 14, 18, 86, 5, 1), cut(disc(xe(ty) - 6, ty + 96, 8, 10), rd, 0.5, 10)), T["gr-700"]!, B.near, src, { rm: 0.4, rimTarget: P["rim-gate"]! }),
  ];
  Rl.frags.push(...extra);
  return { L, R: Rl, minOv, covL: eL.reduce((s, p) => s + p[0], 0) / eL.length, covR: c.W - eR.reduce((s, p) => s + p[0], 0) / eR.length };
}

/* ---------- assemble ---------- */
const sharedNight = nightLayer(), sharedGlow = glowLayer();
const gd = gates({
  W: GD.W, H: GD.H, outerL: -800, outerR: 2720, shift: 700, gap: 1300, seed: 9100, idL: "gate-l", idR: "gate-r",
  // Bulges out to x ~ 380 at y 140..440 so gate-r (x ~ 1680) cleanly clears the unlit hanging lantern at (1640, 300)
  prof: [[-60, 238], [60, 240], [120, 368], [200, 382], [380, 378], [460, 360], [560, 250], [650, 254], [700, 274], [760, 278], [830, 244], [1140, 236]],
}, GD.moon);
const gp = gates({
  W: GP.W, H: GP.H, outerL: -560, outerR: 1640, shift: 460, gap: 820, seed: 9200, idL: "gate-l-p", idR: "gate-r-p",
  prof: [[-60, 146], [300, 174], [700, 126], [1100, 168], [1500, 138], [2000, 156]],
}, GP.moon);

const comp = (g: G, gl: ReturnType<typeof gates>): Layer[] => [
  rangeLayer(g), nearLayer(g), revealLayer(g), wallLayer(g), ribsLayer(g), frameLayer(g), sillLayer(g), floorLayer(g),
  shaftsLayer(g), plantsLayer(g), gl.L, gl.R,
];
const all: Layer[] = [sharedNight, sharedGlow, ...comp(GD, gd), ...comp(GP, gp)];

// Per-layer bake settings [scale, quality] (bakeLayer applies DENSITY=1.45 capped at 1)
const BAKE: Record<string, [number, number]> = {
  "night-outside": [0.48, 48],
  "window-glow": [0.35, 45],
  "range-outside": [0.52, 52],
  "outside-near": [0.44, 50],
  "window-reveal": [0.5, 52],
  wall: [0.46, 50],
  "vault-ribs": [0.42, 48],
  "window-frame": [0.66, 62],
  sill: [0.66, 62],
  floor: [0.44, 48],
  shafts: [0.34, 42],
  "plants-near": [0.42, 48],
  "gate-l": [0.38, 45],
  "gate-r": [0.38, 45],
};
const bakeOf = (id: string) => BAKE[id.endsWith("-p") ? id.slice(0, -2) : id] ?? [0.6, 55];
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [scale, quality] = bakeOf(l.id);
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
// 14 layers remain (mist and motes cut per Direction C brief)
const ids = (s: string) => [
  "night-outside", "range-outside", "outside-near", "window-reveal", "wall", "vault-ribs",
  "window-frame", "sill", "window-glow", "floor", "shafts", "plants-near", "gate-l", "gate-r",
].map((i) => (s && !["night-outside", "window-glow"].includes(i) ? i + s : i));
const dIds = ids(""), pIds = ids("-p");
const place = {
  "night-outside": { s: 1.2, x: GP.moon[0] - GD.moon[0] * 1.2, y: GP.moon[1] - GD.moon[1] * 1.2 },
  "window-glow": { x: GP.lantern[0] - GD.lantern[0], y: GP.lantern[1] - GD.lantern[1] },
};
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(GD.W, GD.H, dIds), portrait: compose(GP.W, GP.H, pIds, place) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop", T["gr-950"]!);
await composite(SLUG, "portrait", T["gr-950"]!);

/* ---------- checks ---------- */
const effScale = (id: string) => { const s = bakeOf(id)[0]; return Math.max(s, Math.min(1, s * 1.45)); };
const mp = (list: string[]) => list.reduce((n, id) => { const b = baked.get(id)!, s = effScale(id); return n + (b.w * b.h * s * s) / 1e6; }, 0);
console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, "(KB", Math.round(total / 1024) + ")", "budget 450 KB = 460800");
console.log("decoded MP (effective) desktop", mp(dIds).toFixed(2), "portrait", mp(pIds).toFixed(2), "(cap 12.0)");
console.log("desktop gates: closed min overlap", gd.minOv.toFixed(1), "rest coverage L", (gd.covL / GD.W * 100).toFixed(1) + "%", "R", (gd.covR / GD.W * 100).toFixed(1) + "%", "total", ((gd.covL + gd.covR) / GD.W * 100).toFixed(1) + "%");
console.log("portrait gates: closed min overlap", gp.minOv.toFixed(1), "rest coverage L", (gp.covL / GP.W * 100).toFixed(1) + "%", "R", (gp.covR / GP.W * 100).toFixed(1) + "%", "total", ((gp.covL + gp.covR) / GP.W * 100).toFixed(1) + "%");
if (gd.minOv < 80 || gp.minOv < 80) throw new Error("gate closed overlap < 80");
const wg = baked.get("window-glow")!;
console.log("window-glow desktop rect", [r1(wg.x), r1(wg.y), r1(wg.x + wg.w), r1(wg.y + wg.h)], "| portrait bottom y =", r1(wg.y + wg.h + place["window-glow"].y));
const shD = baked.get("shafts")!, shP = baked.get("shafts-p")!;
console.log("shafts desktop x", [r1(shD.x), r1(shD.x + shD.w)], "| shafts-p bottom y =", r1(shP.y + shP.h));
for (const [id, b] of baked) {
  const s = effScale(id), pw = Math.round(b.w * s), ph = Math.round(b.h * s);
  console.log(" ", id.padEnd(18), String(b.bytes).padStart(7), `${pw}x${ph}`.padStart(10), JSON.stringify([r1(b.x), r1(b.y), r1(b.w), r1(b.h)]));
}
