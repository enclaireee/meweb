// p-web, Direction C "Section A-A": ember high-key vertical light well with hanging galleries, calm ember card wall,
// graphite foreshadow exit arch (to p-data), and pilot-dressed ember gates. Run: npx tsx art/p-web/build.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT, STRUCT_KINDS, arch, bakeLayer, bounds, bridge, column, composite, cut, difference, ellipse, fern, glow,
  harmonic, intersect, lantern, layer, mix, offset, pine, rect, ridgeH, rng, roots, ruinWall, scatter, shaft, sheet,
  stairs, strata, structure, structures, topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape, type StructKind,
} from "../lib/index.ts";

const SLUG = "p-web";

// Direction C tokens: ember family + graphite strictly for exit-arch foreshadow (art-bible v3 sec 2).
const T: Palette = {
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318",
  "em-500": "#b0461f", "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "sh-em": "#0d0402",
  "gr-300": "#a3adb7", "gr-600": "#36424d",
};
const tm = (a: string, b: string, t: number) => mix(T[a]!, T[b]!, t);
const P: Palette = {
  glow: T["em-200"]!,
  far: tm("em-300", "em-400", 0.4),
  "far-2": T["em-400"]!,
  mid: T["em-500"]!,
  "mid-2": T["em-600"]!,
  c2hi: T["em-700"]!,
  near: T["em-800"]!,
  "near-dark": T["em-900"]!,
  gate: T["em-950"]!,
  accent: T["em-200"]!,
  "accent-2": T["em-100"]!,
  lamp: T["em-300"]!,
  "lamp-core": T["em-100"]!,
  "rim-well": T["em-200"]!,
  rim: T["em-300"]!,
  "rim-card": T["em-500"]!,
  "rim-gate": T["em-600"]!,
  foreshadow: T["gr-300"]!,
  "foreshadow-col": T["gr-600"]!,
  shadow: T["sh-em"]!,
};
const R = (n: number) => rng(61000 + n);
const cn = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);
const rr = (r: Rng, a: number, b: number) => r.range(a, b);
const disc = (cx: number, cy: number, rad: number, n = 40) => ellipse(cx, cy, rad, rad, n);
const BIG = rect(-5000, -5000, 12000, 12000);

/* ---------- band recipe & paper helpers (bible sec 3.2) ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;

type PaperOpts = {
  holes?: (Poly | Shape)[];
  rm?: number;
  rimTo?: string;
  opacity?: number;
  noRim?: boolean;
  shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number };
  noInner?: boolean;
};

function paper(shape: Poly | Shape, fill: string, b: Band, src: Pt, o: PaperOpts = {}): Frag {
  const bb = bounds(shape);
  let lx = src[0] - (bb.x0 + bb.x1) / 2, ly = src[1] - (bb.y0 + bb.y1) / 2;
  const d = Math.hypot(lx, ly) || 1; lx /= d; ly /= d;
  const rimTarget = o.rimTo ?? P.rim!;
  return sheet(shape, fill, {
    holes: o.holes, opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, rimTarget, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow } : undefined,
  });
}

function tiers(outline: Poly | Shape, clip: Shape, fills: string[], inset: number, b: Band, src: Pt, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  const base = union(outline);
  fills.forEach((f, i) => {
    const s = intersect(i ? offset(base, -inset * i) : base, clip);
    if (!s.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(s, f, bb, src, o));
  });
  return out;
}

const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

/** Pick a value in [lo, hi] that differs from `prev` by at least `minFrac` (D11 helper). */
function varied(r: Rng, lo: number, hi: number, prev: number, minFrac: number): number {
  let v = rr(r, lo, hi);
  for (let t = 0; t < 10 && prev > 0 && Math.abs(v - prev) / prev < minFrac; t++) v = rr(r, lo, hi);
  return v;
}

/** Three distinct lantern silhouette forms (0: hex pagoda, 1: tall slender arch, 2: broad rounded drum). */
function lanternForm(r: Rng, cx: number, cy: number, s: number, form: 0 | 1 | 2): { body: Shape; holes: Poly[] } {
  if (form === 0) return lantern(cx, cy, s);
  if (form === 1) {
    const w = s * 0.58, h = s * 1.15;
    const body = union(
      cut(rect(cx - w / 2, cy - h * 0.46, w, h * 0.88), r, 0.4, 14),
      [[cx - w * 0.72, cy - h * 0.44], [cx + w * 0.72, cy - h * 0.44], [cx, cy - h * 0.84]],
      [[cx - w * 0.55, cy + h * 0.42], [cx + w * 0.55, cy + h * 0.42], [cx, cy + h * 0.68]],
    );
    const pw = w * 0.34, ph = h * 0.56;
    const holes = [
      arch(r, cx - w * 0.21, cy + h * 0.3, pw, ph, 0.2),
      arch(r, cx + w * 0.21, cy + h * 0.3, pw, ph, 0.2),
    ];
    return { body, holes };
  }
  const rx = s * 0.56, ry = s * 0.44;
  const body = union(
    ellipse(cx, cy, rx, ry, 10),
    rect(cx - rx * 0.88, cy - ry - s * 0.12, rx * 1.76, s * 0.14),
    rect(cx - rx * 0.68, cy + ry - s * 0.02, rx * 1.36, s * 0.12),
    ellipse(cx, cy + ry + s * 0.2, s * 0.14, s * 0.14, 8),
  );
  const holes = [-0.46, 0, 0.46].map((f) => rect(cx + f * rx - s * 0.09, cy - ry * 0.62, s * 0.18, ry * 1.24));
  return { body, holes };
}

/* ---------- configs ---------- */
type MidGal = { x0: number; x1: number; slab: number; bh: number; arches: number; slabD: number; rail: 0 | 1 | 2; brk: 0 | 1 | 2 };
type ScreenDef = { cx: number; w: number; h: number; top: number; pitch: number; round?: boolean };
type BridgeDef = { x0: number; x1: number; y: number; th: number; arches: number };
type Cfg = {
  s: "" | "-p"; W: number; H: number; wx: number; pool: number; src: Pt; seed: number;
  bloom: Pt; bloomR: number; poolGlow: Pt; poolGlowR: number;
  panel: Poly; tierY: number[]; tierH: number; Lx: [number, number]; Rx: [number, number];
  exit: Pt; exitSz: Pt;
  bridges: BridgeDef[]; towers: { x: number; y: number; kind: StructKind }[];
  mid: MidGal[];
  screens: ScreenDef[];
  landings: number[]; stairY: [number, number];
  shaftLen: number[]; dust: { x0: number; y0: number; x1: number; y1: number };
  wall: { kind: "d" | "p"; bands: number[]; x0: number; x1: number; stairsAt: [number, number][] };
  floor: { top: number; bottom: number; x0: number; x1: number; balust: [number, number][]; lanternX: number[]; poolDy: number };
  lanternsN: number; lanternsMaxY: number;
};

const D: Cfg = {
  s: "", W: 1920, H: 1080, wx: 560, pool: 940, src: [560, 0], seed: 0,
  bloom: [560, 520], bloomR: 420, poolGlow: [560, 940], poolGlowR: 200,
  panel: rect(0, 0, 1152, 1080), tierY: [70, 230, 390, 590, 770], tierH: 190, Lx: [-100, 425], Rx: [695, 1140],
  exit: [860, 720], exitSz: [70, 110],
  bridges: [
    { x0: 250, x1: 815, y: 248, th: 7, arches: 22 },
    { x0: 345, x1: 765, y: 372, th: 12, arches: 11 },
    { x0: 220, x1: 870, y: 498, th: 9, arches: 19 },
    { x0: 360, x1: 750, y: 626, th: 14, arches: 9 },
  ],
  towers: [{ x: 302, y: 254, kind: "spire" }, { x: 822, y: 504, kind: "dome" }],
  mid: [
    { x0: 40, x1: 370, slab: 330, bh: 86, arches: 6, slabD: 14, rail: 0, brk: 0 },
    { x0: 700, x1: 1050, slab: 520, bh: 108, arches: 7, slabD: 22, rail: 1, brk: 1 },
    { x0: 90, x1: 440, slab: 800, bh: 94, arches: 9, slabD: 18, rail: 2, brk: 2 },
  ],
  screens: [
    { cx: 162, w: 96, h: 188, top: 108, pitch: 6 },
    { cx: 320, w: 82, h: 146, top: 418, pitch: 8, round: true },
    { cx: 790, w: 114, h: 176, top: 148, pitch: 10 },
    { cx: 948, w: 152, h: 226, top: 326, pitch: 8 },
    { cx: 1022, w: 120, h: 166, top: 618, pitch: 6 },
  ],
  landings: [300, 640], stairY: [60, 870],
  shaftLen: [860, 900, 820, 780],
  dust: { x0: 400, y0: 60, x1: 720, y1: 910 },
  wall: { kind: "d", bands: [-30, 125, 280, 435, 590, 745, 900], x0: 1020, x1: 2060, stairsAt: [[1380, 2], [1730, 4]] },
  floor: { top: 970, bottom: 1180, x0: -100, x1: 1146, balust: [[40, 380], [740, 1090]], lanternX: [380, 910], poolDy: 22 },
  lanternsN: 140, lanternsMaxY: 940,
};

const Q: Cfg = {
  s: "-p", W: 1080, H: 1920, wx: 540, pool: 820, src: [540, 0], seed: 100,
  bloom: [540, 420], bloomR: 380, poolGlow: [540, 770], poolGlowR: 90,
  panel: rect(0, 0, 1080, 864), tierY: [80, 190, 300, 410, 520, 640], tierH: 185, Lx: [-100, 410], Rx: [670, 1180],
  exit: [780, 560], exitSz: [60, 90],
  bridges: [
    { x0: 230, x1: 790, y: 220, th: 7, arches: 21 },
    { x0: 325, x1: 745, y: 328, th: 12, arches: 11 },
    { x0: 210, x1: 820, y: 444, th: 9, arches: 18 },
    { x0: 340, x1: 730, y: 618, th: 14, arches: 9 },
  ],
  towers: [{ x: 282, y: 226, kind: "spire" }, { x: 768, y: 450, kind: "dome" }],
  mid: [
    { x0: 40, x1: 400, slab: 600, bh: 92, arches: 6, slabD: 15, rail: 0, brk: 0 },
    { x0: 680, x1: 1040, slab: 400, bh: 106, arches: 8, slabD: 21, rail: 1, brk: 2 },
  ],
  screens: [
    { cx: 134, w: 94, h: 188, top: 106, pitch: 6 },
    { cx: 298, w: 82, h: 144, top: 334, pitch: 8, round: true },
    { cx: 660, w: 118, h: 180, top: 96, pitch: 10 },
    { cx: 928, w: 148, h: 204, top: 192, pitch: 8 },
    { cx: 968, w: 108, h: 148, top: 576, pitch: 6 },
  ],
  landings: [260, 540], stairY: [60, 760],
  shaftLen: [720, 760, 700, 740],
  dust: { x0: 420, y0: 60, x1: 660, y1: 810 },
  wall: { kind: "p", bands: [880, 1025, 1170, 1315, 1460, 1605, 1750], x0: -80, x1: 1160, stairsAt: [[240, 2], [770, 4]] },
  floor: { top: 818, bottom: 874, x0: -100, x1: 1180, balust: [[40, 360], [720, 1040]], lanternX: [220, 860], poolDy: 14 },
  lanternsN: 140, lanternsMaxY: 812,
};

/* ---------- d0: bg ---------- */
function bgLayer(c: Cfg): Layer {
  const r = R(c.seed + 1), out: Frag[] = [];
  const canvas = [rect(0, 0, c.W, c.H)];
  const panel = intersect(c.panel, canvas);
  out.push(plain(canvas, P["near-dark"]!), plain(panel, P.far!));
  const fills = [cn("far", "glow", 0.35), cn("far", "glow", 0.7), P.glow!, cn("glow", "accent-2", 0.65)];
  const rx = [c.W > 1500 ? 740 : 640, 530, 370, 225];
  rx.forEach((x, i) => out.push(plain(intersect(cut(ellipse(c.wx, 110, x, x * 0.82, 96), r, 3, 40), panel), fills[i]!)));
  return layer(`bg${c.s}`, 0, ...out);
}

/* ---------- d1: galleries-far ---------- */
function farGal(c: Cfg): Layer {
  const r = R(c.seed + 2), out: Frag[] = [];
  const [ex, ey] = c.exit, [ew, eh] = c.exitSz, eb = ey + eh / 2;
  const exitHole = arch(r, ex, eb, ew, eh, 1);
  // Graphite foreshadow opening (to p-data) with 2 tiny gr-600 column silhouettes
  out.push(plain(exitHole, P.foreshadow!));
  out.push(plain(union(
    column(r, ex - ew * 0.22, eb + 1, 5, eh * 0.56, false),
    column(r, ex + ew * 0.2, eb + 1, 5, eh * 0.42, true),
  ), P["foreshadow-col"]!));

  let kindIdx = 0;
  const pickKind = (): StructKind => STRUCT_KINDS[(kindIdx++) % STRUCT_KINDS.length]!;
  const extraWins: Poly[] = [];
  const targetWins = 50;

  c.tierY.forEach((y0, i) => {
    for (const side of [0, 1]) {
      const x0 = side ? c.Rx[0] + (i % 2) * -12 : c.Lx[0];
      const x1 = side ? c.Rx[1] : c.Lx[1] + (i % 2) * 16;
      const hasExit = side === 1 && y0 - 45 <= eb && ey - eh / 2 <= y0 + c.tierH;
      const okX = (x: number, m: number) => !hasExit || Math.abs(x - ex) > ew / 2 + m;

      // Harmonic parapet top + varied small structures along the top ledge
      const topLine = ridgeH(x0, x1, y0, y0 + c.tierH, 5, 220, c.seed + 200 + i * 7 + side * 3, 12);
      const topFn = topOf(topLine);
      const structBodies: Shape[] = [];
      const structHoles: Poly[] = [];
      let sx = x0 + rr(r, 18, 44);
      while (sx < x1 - 40) {
        if (r() < 0.45 && okX(sx + 16, 26)) {
          const st = structure(r, pickKind(), sx, topFn(sx) + 4, rr(r, 0.25, 0.35));
          structBodies.push(st.body);
          structHoles.push(...st.holes);
          sx += st.w + rr(r, 34, 88);
        } else {
          sx += rr(r, 28, 66);
        }
      }
      const body = union(topLine, ...structBodies);
      const holes: Poly[] = [...structHoles];

      // Two arch rows: widths 10-24 px, neighbours differ >= 15% in width and >= 10% in gap, 1 in 5 blank or structure
      const placeArchRow = (baseY: number, wLo: number, wHi: number, gLo: number, gHi: number) => {
        let x = x0 + rr(r, 16, 30), prevW = 0, prevG = 0, slot = 0;
        while (x < x1 - 22) {
          slot++;
          const w = varied(r, wLo, wHi, prevW, 0.16);
          const gap = varied(r, gLo, gHi, prevG, 0.12);
          if (slot % 5 === 0) {
            if (r() < 0.5 && okX(x + 12, 22)) {
              // recessed silhouette structure niche instead of an arch
              const st = structure(r, pickKind(), x, baseY + 2, rr(r, 0.25, 0.34));
              structBodies.push(st.body);
              structHoles.push(...st.holes);
            }
            x += w + gap * 1.15;
            prevW = w; prevG = gap;
            continue;
          }
          if (okX(x + w / 2, 22)) holes.push(arch(r, x + w / 2, baseY, w, w * rr(r, 1.45, 1.95), 0.5));
          x += w + gap;
          prevW = w; prevG = gap;
        }
      };
      placeArchRow(y0 + 72, 14, 24, 14, 34);
      placeArchRow(y0 + 128, 10, 18, 12, 30);

      // Pilot faceDetail windows: 85% 3-8 px, 15% 9-13 px, gaps 12-46 px, >= 25% skipped
      for (let x = x0 + rr(r, 12, 26); x < x1 - 12; x += rr(r, 12, 46)) {
        if (r() < 0.35 || !okX(x, 22) || extraWins.length >= targetWins) continue;
        const w = r() < 0.15 ? rr(r, 9, 13) : rr(r, 3.2, 8);
        const wy = y0 + rr(r, 148, c.tierH - 18);
        const wa = arch(r, x, wy, w, w * rr(r, 1.3, 1.85), 0.2);
        holes.push(wa);
        extraWins.push(wa);
      }

      if (side === 1) holes.push(exitHole);
      const base = i % 2 ? cn("far-2", "mid", 0.3) : P["far-2"]!;
      const finalBody = difference(union(body, ...structBodies), ...holes);
      out.push(...tiers(finalBody, [BIG], [base, mix(base, P.far!, 0.45)], 5, B.far, c.src));
      const ledgeBar = side === 1 ? difference(cut(rect(x0 - 6, y0 + c.tierH - 12, x1 - x0 + 12, 12), r, 0.8, 36), exitHole)
        : cut(rect(x0 - 6, y0 + c.tierH - 12, x1 - x0 + 12, 12), r, 0.8, 36);
      out.push(paper(ledgeBar, cn("far-2", "mid", 0.5), B.far, c.src));
    }
  });
  out.push(paper(difference(offset(exitHole, 5), exitHole), P.mid!, B.far, c.src, { noRim: true, shadow: false }));
  return layer(`galleries-far${c.s}`, 1, ...out);
}

/* ---------- d2: bridges-far ---------- */
function bridgesFar(c: Cfg): Layer {
  const r = R(c.seed + 3), bodies: Shape[] = [], holes: Poly[] = [];
  for (const br of c.bridges) bodies.push(bridge(r, br.x0, br.x1, br.y, br.th, br.arches));
  for (const tw of c.towers) {
    const st = structure(r, tw.kind, tw.x, tw.y, 0.35);
    bodies.push(st.body);
    holes.push(...st.holes);
  }
  return layer(`bridges-far${c.s}`, 2, paper(union(...bodies), P.mid!, B.far, c.src, { holes, rm: 0.45, rimTo: P["rim-well"] }));
}

/* ---------- d3: lanterns-far ---------- */
function lanternsFar(c: Cfg): Layer {
  const r = R(c.seed + 6), pts: [number, number, number][] = [];
  const nTier = Math.round(c.lanternsN * 0.7);
  for (let i = 0; i < nTier; i++) {
    const side = r() < 0.5 ? 0 : 1, y0 = r.pick(c.tierY);
    const x0 = side ? c.Rx[0] + 10 : 8, x1 = side ? Math.min(c.Rx[1], c.W - 20) : c.Lx[1] - 10;
    pts.push([rr(r, x0, x1), y0 + rr(r, 30, 165), rr(r, 2, 4)]);
  }
  for (let i = pts.length; i < c.lanternsN; i++) pts.push([c.wx + rr(r, -190, 190), rr(r, 40, c.lanternsMaxY - 20), rr(r, 2, 4)]);
  const ok = pts.filter(([x, y]) => y < c.lanternsMaxY && x < 1120);
  return layer(`lanterns-far${c.s}`, 3,
    plain(union(...ok.map(([x, y, q]) => disc(x, y, q * 2.8, 8))), P.lamp!, 0.16),
    plain(union(...ok.map(([x, y, q]) => disc(x, y, q, 8))), P.lamp!),
    plain(union(...ok.map(([x, y, q]) => disc(x, y, q * 0.45, 6))), P["accent-2"]!));
}

/* ---------- d5: galleries-mid ---------- */
function galMid(c: Cfg): Layer {
  const r = R(c.seed + 7), out: Frag[] = [];
  let lanForm = 0;
  c.mid.forEach((g) => {
    const w = g.x1 - g.x0, top = g.slab - g.bh, n = g.arches, pitch = w / n, bodyH = g.bh - 22;
    const holes: Poly[] = [];
    for (let i = 0; i < n; i++) holes.push(arch(r, g.x0 + pitch * (i + 0.5), g.slab - 20, pitch * rr(r, 0.5, 0.62), bodyH - 18, 0.8));

    // Suspension rods up past the canvas top
    const rods: Shape[] = [];
    for (const rx of [g.x0 + 12, g.x0 + w * 0.36, g.x0 + w * 0.68, g.x1 - 12]) {
      rods.push([rect(rx - 1.5, -90, 3, top + 82)]);
      for (let y = -60; y < top - 20; y += rr(r, 48, 72)) rods.push([ellipse(rx, y, 5, 8, 8)]);
    }
    out.push(paper(union(...rods), P["mid-2"]!, B.mid, c.src, { rm: 0.3 }));
    out.push(plain(union(...holes), cn("far", "glow", 0.45)));

    // Small lanterns in >= 3 distinct forms
    const ls = holes.filter((_, i) => i % 2 === 0).map((h) => {
      const b = bounds(h), cx = (b.x0 + b.x1) / 2, s = rr(r, 18, 26);
      const f = ((lanForm++) % 3) as 0 | 1 | 2;
      return lanternForm(r, cx, b.y0 + s * 0.9 + 8, s, f);
    });
    out.push(plain(union(...ls.flatMap((l) => l.holes)), P.lamp!));
    out.push(sheet(union(...ls.map((l) => l.body)), P["mid-2"]!, { holes: ls.flatMap((l) => l.holes), shadow: false }));
    for (const l of ls) {
      const b = bounds(l.body);
      out.push(glow((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 24, P.lamp!, { opacity: 0.48, core: P["lamp-core"]! }));
    }

    const body = union(cut(rect(g.x0, top, w, bodyH), r, 1.3, 34), rect(g.x0 - 8, top - 10, w + 16, 12));
    out.push(...tiers(difference(body, ...holes), [BIG], [P["mid-2"]!, P.mid!, cn("mid", "far-2", 0.5)], 6, B.mid, c.src, { rm: 0.4 }));

    // Balustrade pattern varies per gallery (regular inside one gallery)
    const railH = 18, railY = g.slab - 22;
    const slits: Poly[] = [];
    if (g.rail === 0) {
      for (let x = g.x0 + 4; x < g.x1 - 8; x += 9) slits.push(rect(x, railY + 3, 4, 11));
    } else if (g.rail === 1) {
      for (let x = g.x0 + 10; x < g.x1 - 10; x += 15) slits.push(arch(r, x, railY + 15, 8, 12, 0.3));
    } else {
      for (let x = g.x0 + 6; x < g.x1 - 14; x += 20) slits.push(rect(x, railY + 3, 11, 11));
    }
    out.push(paper(difference(rect(g.x0, railY, w, railH), ...slits), P["mid-2"]!, B.mid, c.src));

    // Floor slab with distinct slab depth and bracket silhouette per gallery
    const brk: Poly[] = [];
    const slabBot = g.slab - 4 + g.slabD;
    for (let k = 0; k < 4; k++) {
      const x = g.x0 + w * (0.1 + 0.27 * k);
      if (g.brk === 0) brk.push([[x, slabBot], [x + 26, slabBot], [x + 3, slabBot + 24]]);
      else if (g.brk === 1) brk.push(rect(x, slabBot, 24, 10), rect(x + 4, slabBot + 10, 14, 12), rect(x + 7, slabBot + 22, 7, 10));
      else brk.push([[x, slabBot], [x + 32, slabBot], [x + 24, slabBot + 18], [x + 8, slabBot + 18]]);
    }
    out.push(paper(union(rect(g.x0 - 14, g.slab - 4, w + 28, g.slabD), ...brk), P["mid-2"]!, B.mid, c.src));

    // Ferns in pots (varied heights/gaps) and hanging vines
    const fr: Shape[] = [];
    let fx = g.x0 + rr(r, 18, 46), prevFh = 0;
    for (let k = 0; k < 4 && fx < g.x1 - 24; k++) {
      const fh = varied(r, 22, 40, prevFh, 0.18);
      fr.push([rect(fx - 6, g.slab - 30, 12, 9)], fern(r, fx, g.slab - 28, fh, rr(r, -0.55, 0.55)));
      prevFh = fh;
      fx += rr(r, 52, 108);
    }
    for (let k = 0; k < 5; k++) fr.push(vine(r, g.x0 + rr(r, 10, w - 10), slabBot, rr(r, 26, 78), 8));
    out.push(plain(union(...fr), P.near!));
  });
  return layer(`galleries-mid${c.s}`, 5, ...out);
}

/* ---------- d6: light-well (hero) ---------- */
function wellLayer(c: Cfg): Layer {
  const r = R(c.seed + 4), out: Frag[] = [], hw = 90, bot = c.pool + 12;
  const edgeL = harmonic([[c.wx - hw, -90], [c.wx - hw, bot]], c.seed + 401, 3.5, 240, 0, 10);
  const edgeR = harmonic([[c.wx + hw, bot], [c.wx + hw, -90]], c.seed + 402, 3.5, 240, 0, 10);
  const colPoly: Poly = [...edgeL, ...edgeR];
  const shape = union(colPoly, ellipse(c.wx, 4, 125, 34, 48), ellipse(c.wx, bot - 2, 112, 18, 40));
  // 4 distinct ember high-key tiers from em-300 -> em-100
  const wellFills = [T["em-300"]!, tm("em-300", "em-200", 0.5), T["em-200"]!, T["em-100"]!];
  out.push(...tiers(shape, [BIG], wellFills, 16, B.hero, c.src, { rm: 0.5, rimTo: P["rim-well"] }));

  const hoops: number[] = [], nh = 8;
  for (let i = 1; i <= nh; i++) hoops.push(((bot - 40) * i) / (nh + 0.4) + 30);
  out.push(paper(union(...hoops.map((y) => cut(rect(c.wx - hw - 8, y, hw * 2 + 16, 9), r, 0.8, 30))), T["em-300"]!, B.mid, c.src, { rm: 0.4, rimTo: P["rim-well"] }));

  const folds: Poly[] = [];
  [0, ...hoops].forEach((y, i) => {
    const y1 = (hoops[i] ?? bot - 30) - 8;
    for (const dx of [-52, -17, 17, 52]) if (y1 - y > 40) folds.push(rect(c.wx + dx - 1.5 + rr(r, -3, 3), y + 14, 3, y1 - y - 14));
  });
  out.push(plain(union(...folds), P["lamp-core"]!, 0.85));

  // 8 hanging vellum discs: 8 different radii (20-40, neighbours differ >= 18%) & uneven vertical gaps
  const discR = [21, 36, 25, 40, 22, 33, 27, 38];
  const discF = [0.05, 0.13, 0.27, 0.38, 0.55, 0.66, 0.84, 0.96];
  const discDx = [-34, 28, -18, 38, -40, 14, -26, 32];
  const cords: Poly[] = [], discs: Frag[] = [];
  for (let i = 0; i < 8; i++) {
    const rad = discR[i]!;
    const y = 95 + (bot - 190) * discF[i]!;
    const x = c.wx + discDx[i]!;
    cords.push(rect(x - 1.5, -90, 3, y + 90 - rad));
    const holes: Shape[] = [difference(disc(x, y, rad * 0.7, 36), disc(x, y, rad * 0.7 - 3.6, 36))];
    const nPunch = 8;
    for (let k = 0; k < nPunch; k++) {
      const a = (k / nPunch) * Math.PI * 2;
      holes.push([disc(x + Math.cos(a) * rad * 0.42, y + Math.sin(a) * rad * 0.42, 1.9, 6)]);
    }
    discs.push(
      paper(disc(x, y, rad), T["em-300"]!, B.hero, c.src, { holes, rm: 0.5, rimTo: P["rim-well"] }),
      paper(disc(x, y, rad - 5), T["em-200"]!, B.mid, c.src, { holes, rm: 0.3, rimTo: P["rim-well"], noInner: true }),
      plain(disc(x, y, rad * 0.22, 14), T["em-100"]!),
    );
  }
  out.push(plain(union(...cords), P["far-2"]!), ...discs);
  return layer(`light-well${c.s}`, 6, ...out);
}

/* ---------- d7: well-bloom (hero glow) ---------- */
function bloomLayer(c: Cfg): Layer {
  return layer(`well-bloom${c.s}`, 7,
    glow(c.bloom[0], c.bloom[1], c.bloomR, P.lamp!, { opacity: 0.55, core: P["lamp-core"]! }),
    glow(c.poolGlow[0], c.poolGlow[1], c.poolGlowR, P.lamp!, { opacity: 0.55, core: P["lamp-core"]! }));
}

/* ---------- d8: stairs-mid ---------- */
function stairsLayer(c: Cfg): Layer {
  const r = R(c.seed + 5), amp = 175, step = 9, th = 5, ph = 0.8, [y0, y1] = c.stairY;
  const dth = (2 * Math.PI * step) / 150, xs = (i: number) => c.wx + amp * Math.sin(i * dth + ph);
  const front: Poly[] = [], back: Poly[] = [], posts: Poly[] = [];
  const n = Math.floor((y1 - y0) / step);
  for (let i = 0; i < n; i++) {
    const y = y0 + i * step, xa = xs(i), xb = xs(i + 1), lo = Math.min(xa, xb) - 7, w = Math.abs(xb - xa) + 14 + rr(r, -2, 2);
    if (Math.cos(i * dth + ph + dth / 2) > 0) {
      front.push(rect(lo, y, w, th));
      if (i % 5 === 0) posts.push(rect(lo + w / 2 - 1.5, y - 20, 3, 20));
    } else back.push(rect(lo, y, w, th));
  }
  const out: Frag[] = [];
  out.push(paper(difference(union(...back), rect(c.wx - 88, y0 - 20, 176, y1 - y0 + 60)), P["far-2"]!, B.mid, c.src, { rm: 0.3, rimTo: P["rim-well"] }));
  out.push(...tiers(union(...front), [BIG], [P["mid-2"]!, P.mid!], 1.2, B.mid, c.src, { rm: 0.5, rimTo: P["rim-well"] }));
  out.push(paper(union(...posts), P["mid-2"]!, B.mid, c.src, { rm: 0.4, rimTo: P["rim-well"] }));

  c.landings.forEach((ly, k) => {
    const x = c.wx + (k % 2 ? -1 : 1) * amp, lx0 = x - 34;
    const rail = difference(rect(lx0, ly - 18, 68, 18), ...[0, 1, 2, 3, 4, 5].map((q) => rect(lx0 + 6 + q * 10, ly - 15, 5, 12)));
    out.push(...tiers(union(rect(lx0, ly, 68, 10), rect(lx0 + 6, ly + 10, 4, 30), rect(lx0 + 58, ly + 10, 4, 30)), [BIG], [P["mid-2"]!, P.mid!], 1.5, B.mid, c.src, { rm: 0.5, rimTo: P["rim-well"] }));
    out.push(paper(rail, P["mid-2"]!, B.mid, c.src, { rm: 0.4, rimTo: P["rim-well"] }));
    const l = lanternForm(r, x, ly - 38, 28, (k === 0 ? 1 : 2) as 1 | 2);
    out.push(plain(union(...l.holes), P.lamp!), sheet(l.body, P["mid-2"]!, { holes: l.holes, shadow: false }), glow(x, ly - 38, 34, P.lamp!, { opacity: 0.5, core: P["lamp-core"]! }));
  });
  return layer(`stairs-mid${c.s}`, 8, ...out);
}

/* ---------- d9: screens ---------- */
function screensLayer(c: Cfg): Layer {
  const r = R(c.seed + 8), out: Frag[] = [], cords: Poly[] = [];
  for (const sc of c.screens) {
    const { cx, w, h, top, pitch, round } = sc;
    const x0 = cx - w / 2, holes: Poly[] = [];
    if (round) {
      const rad = pitch * 0.34;
      for (let x = x0 + 12; x + rad <= x0 + w - 10; x += pitch) {
        for (let y = top + 12; y + rad <= top + h - 12; y += pitch) holes.push(disc(x, y, rad, 8));
      }
    } else {
      const hs = Math.max(3, pitch - 3.2);
      for (let x = x0 + 10; x + hs <= x0 + w - 10; x += pitch) {
        for (let y = top + 10; y + hs <= top + h - 12; y += pitch) holes.push(rect(x, y, hs, hs));
      }
    }
    const fringe: Poly[] = [];
    for (let x = x0 + 3; x + 9 < x0 + w; x += 11) fringe.push([[x, top + h - 2], [x + 8, top + h - 2], [x + 4, top + h + rr(r, 8, 15)]]);
    cords.push(rect(cx - 1.5, -90, 3, top + 90));
    out.push(...tiers(difference(union(cut(rect(x0, top, w, h), r, 1.2, 30), ...fringe), ...holes), [BIG], [P.far!, P.accent!], 5, B.far, c.src, { opacity: 0.85, rm: 0.4 }));
  }
  return layer(`screens${c.s}`, 9, plain(union(...cords), P["mid-2"]!), ...out);
}

/* ---------- d10: shafts (static, oculus light down the well) ---------- */
function shaftsLayer(c: Cfg): Layer {
  const angles = [-12, -4, 5, 12], ops = [0.18, 0.24, 0.16, 0.22];
  return layer(`shafts${c.s}`, 10, ...angles.map((a, i) => shaft(c.wx + Math.sin((a * Math.PI) / 180) * 20, -10, 40, 150, c.shaftLen[i]!, a, P.accent!, ops[i]!)));
}

/* ---------- d11: card-wall (calm zone: C only, >= 85% C2, 7 tiers via structures()) ---------- */
function wallLayer(c: Cfg): Layer {
  const r = R(c.seed + 11), out: Frag[] = [], w = c.wall;
  const ctrl: Pt[] = [];
  let sil: Shape;
  if (w.kind === "d") {
    let y = -100, x = 1104 + rr(r, -28, 28);
    while (y < 1190) { ctrl.push([x, y]); y += rr(r, 70, 145); ctrl.push([x, y]); x = 1104 + rr(r, -28, 28); }
    ctrl.push([x, 1190]);
    const edge = harmonic(ctrl, c.seed + 511, 5, 110, 0, 8);
    sil = union([[2090, -100], ...edge, [2090, 1190]]);
  } else {
    let x = -100, y = 864 + rr(r, -16, 16);
    while (x < 1190) { ctrl.push([x, y]); x += rr(r, 70, 145); ctrl.push([x, y]); y = 864 + rr(r, -16, 16); }
    ctrl.push([1190, y]);
    const edge = harmonic(ctrl, c.seed + 512, 5, 110, 0, 8);
    sil = union([[-100, 2010], ...edge, [1190, 2010]]);
  }
  const inner = offset(sil, -14);
  const calmOpt: PaperOpts = { rm: 0.25, rimTo: P["rim-card"] };

  // Outer silhouette stack: 100% C2 dark recessed backing (em-950 -> em-900 -> dark em-900/800) so tier structures read clearly
  out.push(...tiers(sil, [BIG], [P.gate!, P["near-dark"]!, tm("em-900", "em-800", 0.22)], 14, B.near, c.src, calmOpt));

  // 7 tone-on-tone C2 gallery tiers built with structures({ k: 0.5-0.7, minGap: 20, maxGap: 90 })
  const tierFills = [P["near-dark"]!, tm("em-900", "em-800", 0.45), tm("em-900", "em-800", 0.25), tm("em-900", "em-800", 0.55)];
  const structFills = [P.near!, tm("em-800", "em-700", 0.5), P.near!, tm("em-800", "em-700", 0.35)];
  const wins: Poly[] = [], vines: Shape[] = [], accents: Poly[] = [];
  const winCap = w.kind === "d" ? 48 : 64;

  w.bands.forEach((y0, i) => {
    const ledge = ridgeH(w.x0, w.x1, y0 + 112, y0 + 172, 4, 260, c.seed + 600 + i * 11, 10);
    const ledgeTop = topOf(ledge);
    const bandClip = intersect(ledge, inner);
    if (bandClip.length) out.push(paper(bandClip, tierFills[i % tierFills.length]!, B.mid, c.src, { ...calmOpt, noInner: true }));

    // Structures along each tier (k 0.5-0.7, minGap 20, maxGap 90) rising cleanly above the tier ledge
    const row = structures(r, { x0: w.x0 + 24, x1: w.x1 - 24, baseY: (x) => ledgeTop(x) + 3, k: rr(r, 0.5, 0.7), n: 14, minGap: 20, maxGap: 90 });
    const bodies: Shape[] = [], holes: Poly[] = [];
    for (const st of row) {
      bodies.push(st.body);
      holes.push(...st.holes);
      // Occasional small <= 24 px mid-2 architectural keystone/cap detail
      if (r() < 0.35) accents.push(rect(st.x + st.w * 0.35, st.y - Math.min(st.h * 0.45, 22), Math.min(st.w * 0.3, 14), 6));
    }
    if (bodies.length) {
      const merged = intersect(union(...bodies), inner);
      const holeClip = holes.length ? intersect(union(...holes), inner) : [];
      if (merged.length) out.push(paper(merged, structFills[i % structFills.length]!, B.mid, c.src, { ...calmOpt, holes, noInner: true }));
      if (holeClip.length) out.push(plain(holeClip, P.gate!));
    }

    // Thin tier cornice in C2 (em-800 / em-700 mix)
    const corn = intersect(rect(w.x0, y0 + 109, w.x1 - w.x0, 7), inner);
    if (corn.length) out.push(paper(corn, tm("em-800", "em-700", 0.55), B.far, c.src, { ...calmOpt, noInner: true }));

    // Pilot faceDetail windows: 85% 3-8 px, 15% 9-13 px, gaps 12-46 px, >= 25% skipped, holes em-950
    for (let x = w.x0 + rr(r, 24, 54); x < w.x1 - 20; x += rr(r, 14, 46)) {
      if (r() < 0.35 || wins.length >= winCap) continue;
      const ww = r() < 0.15 ? rr(r, 9, 13) : rr(r, 3.2, 8);
      wins.push(arch(r, x, y0 + rr(r, 132, 154), ww, ww * rr(r, 1.35, 1.85), 0.2));
    }

    for (let k = 0; k < 3; k++) vines.push(vine(r, rr(r, w.x0 + 90, w.x1 - 30), y0 + 115, rr(r, 46, 110), 9));
  });

  // Two tone-on-tone stairs runs (C2 em-700)
  for (const [sx, bi] of w.stairsAt) {
    const y = w.bands[bi]! + 112;
    const st = intersect(stairs(sx, y - 54, 88, 54, 9, bi % 2 ? -1 : 1), inner);
    if (st.length) out.push(paper(st, P.c2hi!, B.mid, c.src, calmOpt));
  }

  // Small <= 40 px architectural details in mid-2 (em-600, C)
  if (accents.length) {
    const ac = intersect(union(...accents), inner);
    if (ac.length) out.push(plain(ac, P["mid-2"]!));
  }
  const vv = intersect(union(...vines), inner), ww = intersect(union(...wins), inner);
  if (vv.length) out.push(plain(vv, P.gate!));
  if (ww.length) out.push(plain(ww, P.gate!));
  return layer(`card-wall${c.s}`, 11, ...out);
}

/* ---------- d12: floor-near ---------- */
function floorLayer(c: Cfg): Layer {
  const r = R(c.seed + 12), out: Frag[] = [], f = c.floor, isP = c.s === "-p";
  const ridge = ridgeH(f.x0, f.x1, f.top, f.bottom, isP ? 4 : 5, 160, c.seed + 712, 8);
  const top = topOf(ridge);
  const pc: Pt = [c.wx, f.top + f.poolDy];
  const hole = ellipse(pc[0], pc[1], 118, 15, 48);

  const floorFills = isP ? [P.gate!, P["near-dark"]!, P.near!] : [P["near-dark"]!, P.near!, P.c2hi!];
  const floorRim: PaperOpts = isP ? { rm: 0.25, rimTo: P["rim-card"] } : { rm: 0.45, rimTo: P.rim };
  out.push(...tiers(difference(ridge, hole), [BIG], floorFills, 12, B.near, c.src, floorRim));
  out.push(paper(difference(ellipse(pc[0], pc[1], 152, 27, 56), ellipse(pc[0], pc[1], 112, 12, 48)), isP ? P.c2hi! : P["mid-2"]!, B.near, c.src, floorRim));

  // Apron windows on desktop (pilot faceDetail sizing, em-950)
  if (!isP) {
    const wn: Poly[] = [];
    for (let x = f.x0 + 130; x < f.x1 - 30; x += rr(r, 18, 46)) {
      if (Math.abs(x - c.wx) < 175 || r() < 0.35) continue;
      const w = r() < 0.15 ? rr(r, 9, 13) : rr(r, 3.5, 8);
      wn.push(arch(r, x, f.top + rr(r, 54, 102), w, w * rr(r, 1.4, 1.85), 0.25));
    }
    if (wn.length) out.push(plain(union(...wn), P.gate!));
  }

  // Broken balustrade with varied post heights & gaps (D11)
  const parts: Poly[] = [];
  for (const [a, b] of f.balust) {
    let x = a, prevG = 0, prevH = 0;
    while (x < b) {
      const gap = varied(r, 24, 52, prevG, 0.15);
      const h = varied(r, 18, 36, prevH, 0.18);
      const pw = rr(r, 7, 11);
      if (r() > 0.22) {
        const by = top(x) + 3;
        parts.push(rect(x, by - h, pw, h), rect(x - 2, by - h - 5, pw + 4, 5), rect(x - 3, by - 4, pw + 6, 4));
        if (r() < 0.55) parts.push(rect(x + pw, by - h + 4, Math.min(gap - pw, 26), 5));
      }
      x += gap; prevG = gap; prevH = h;
    }
  }
  out.push(paper(union(...parts), P.near!, B.mid, c.src, { rm: 0.4, rimTo: P.rim }));

  // Ferns in small varied clusters
  const fr: Shape[] = [];
  for (let i = 0; i < 10; i++) {
    const x = rr(r, f.x0 + 120, Math.min(f.x1 - 40, 1080));
    if (Math.abs(x - c.wx) < 160) continue;
    fr.push(fern(r, x, top(x) + 4, rr(r, 24, 56), rr(r, -0.6, 0.6)));
  }
  out.push(plain(union(...fr), P["near-dark"]!));

  // 2 floor lanterns in 2 DIFFERENT forms (1: tall arched post-lantern, 2: broad drum pedestal-lantern)
  f.lanternX.forEach((lx, idx) => {
    const ty = top(lx), form = (idx === 0 ? 1 : 2) as 1 | 2;
    const cy = ty - (idx === 0 ? 36 : 32);
    const l = lanternForm(r, lx, cy, 34, form);
    const gr = isP ? 58 : 70;
    out.push(
      glow(lx, cy, gr, P.lamp!, { opacity: 0.48, core: P["lamp-core"]! }),
      plain(union(...l.holes), P.lamp!),
      sheet(union(l.body, rect(lx - 1.5, cy + 12, 3, ty - cy - 10), rect(lx - 10, ty - 2, 20, 5)), P["near-dark"]!, { holes: l.holes, shadow: false }),
    );
  });
  return layer(`floor-near${c.s}`, 12, ...out);
}

/* ---------- d13: dust (AMB 1: 60-90 motes 2-4 px em-100 / em-200 inside well column) ---------- */
function dustLayer(c: Cfg): Layer {
  const r = R(c.seed + 13);
  const bands: [number, string, number][] = [
    [26, T["em-200"]!, 0.35],
    [26, T["em-200"]!, 0.52],
    [24, T["em-100"]!, 0.68],
  ];
  return layer(`dust${c.s}`, 13, ...bands.map(([n, fill, op]) =>
    plain(scatter(r, c.dust, n, (x, y) => disc(x, y, rr(r, 1.5, 2.0), 6), 18), fill, op)));
}

/* ---------- d14/15: gates (pilot G4 dressing, ember C2 tiers, harmonic inner edges, no gateFx) ---------- */
type Seg = { a: number; b: number; p: number };
function phaseSegs(r: Rng, lo: number, hi: number, holdMin: number, holdMax: number): Seg[] {
  const out: Seg[] = []; let y = lo, p = r() < 0.5 ? 0 : 1;
  while (y < hi) {
    out.push({ a: y, b: Math.min(hi, y + rr(r, holdMin, holdMax)), p }); y = out[out.length - 1]!.b;
    if (y >= hi) break;
    const q = 1 - p;
    for (let k = 1; k <= 3; k++) { const hh = rr(r, 16, 26); out.push({ a: y, b: Math.min(hi, y + hh), p: p + ((q - p) * k) / 4 }); y += hh; }
    p = q;
  }
  out[out.length - 1]!.b = hi;
  return out;
}
function edgePts(r: Rng, segs: Seg[], vOf: (p: number) => number): Pt[] {
  const pts: Pt[] = [];
  for (const s of segs) {
    const n = Math.max(1, Math.round((s.b - s.a) / 28));
    for (let i = 0; i <= n; i++) pts.push([vOf(s.p) + rr(r, -2, 2), s.a + ((s.b - s.a) * i) / n]);
  }
  return pts;
}
function cross(poly: Poly, y: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) out.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
  }
  return out;
}

function gates(c: Cfg) {
  const P_ = c.s === "-p", H = c.H, lo = -60, hi = H + 60;
  const xl = P_ ? (p: number) => 110 + 90 * p : (p: number) => 230 + 110 * p;
  const xr = P_ ? (p: number) => 880 + 90 * p : (p: number) => 230 + 110 * p + 1290;
  const shift = P_ ? 460 : 700, bl = P_ ? -560 : -800, br = P_ ? 1640 : 2720;
  const segs = phaseSegs(R(c.seed + 16), lo, hi, 110, 200);
  const pl = harmonic(edgePts(R(c.seed + 14), segs, xl), c.seed + 901, 5, 75, 0, 10);
  const pr = harmonic(edgePts(R(c.seed + 15), segs, xr), c.seed + 902, 5, 75, 0, 10);
  const polyL: Poly = [[bl, lo], ...pl, [bl, hi]];
  const polyR: Poly = [[br, lo], ...pr, [br, hi]];
  let minOv = 1e9;
  for (let y = lo + 1; y < hi - 1; y += 0.5) {
    minOv = Math.min(minOv, Math.max(...cross(polyL, y)) + shift - (Math.min(...cross(polyR, y)) - shift));
  }

  const fills = [T["em-950"]!, T["em-900"]!, tm("em-900", "em-800", 0.5)];
  const build = (poly: Poly, right: boolean, pts: Pt[], rm: number, rs2: number): Frag[] => {
    const r = R(rs2 + c.seed), nx = right ? -1 : 1, edge: Shape[] = [];
    const vOf = right ? xr : xl;
    segs.forEach((s, i) => {
      const nxt = segs[i + 1]; if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) {
        const t = r();
        edge.push(
          t < 0.3 ? fern(r, cx, u, rr(r, 24, 46), nx * rr(r, 0.3, 0.9))
            : t < 0.55 ? column(r, cx, u, 14, rr(r, 30, 62), true)
              : t < 0.8 ? pine(r, cx, u, rr(r, 36, 64))
                : (() => { const q = ruinWall(r, cx - 24, u + 1, 48, 34); return difference(q.body, ...q.holes); })(),
        );
      } else {
        edge.push(roots(r, cx, u - 2, 20, rr(r, 50, 120), 3, 1), vine(r, cx, u - 2, rr(r, 45, right ? 150 : 105), 8));
      }
    });
    for (let i = 0; i < pts.length; i += 4) {
      const [v, u] = pts[i]!, t = r();
      if (t < 0.48) edge.push(vine(r, v - nx * 3, u, rr(r, 48, right ? 155 : 120), 10));
      else if (t < 0.74) edge.push(roots(r, v - nx * 4, u, 14, rr(r, 40, 100), 3, 1));
      else edge.push(fern(r, v - nx * 4, u, rr(r, 24, 52), nx * rr(r, 0.4, 1)));
    }
    const body = union(poly, ...edge);
    const out = tiers(body, [BIG], fills, 16, B.gate, c.src, { rm, rimTo: P["rim-gate"] });

    // Pilot G4 interior dressing inside offset(poly, -34): strata, ruin walls, trunks, pines, scattered windows
    const xa = right ? Math.min(...pts.map((p) => p[0])) - 10 : bl;
    const xb = right ? br : Math.max(...pts.map((p) => p[0])) + 10;
    const inner = offset(poly, -34);
    const tone = (t: number) => mix(fills[0]!, fills[1]!, t);
    const nb = P_ ? 14 : 11;
    const gOpt: PaperOpts = { rm: 0.2, rimTo: P["rim-gate"], noInner: true };

    strata(r, { x0: xa, x1: xb, y: -40, base: H + 60, bands: nb }).forEach((s, i) => {
      const sp = intersect(s, inner);
      if (sp.length) out.push(paper(sp, tone(0.2 + 0.5 * ((i * 5) % 7) / 7), B.mid, c.src, { ...gOpt, shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 } }));
    });
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i++) {
      const by = -40 + (((H + 100) * i) / nb) * 0.9 + 20;
      for (let x = xa + rr(r, 0, 60); x < xb - 120; x += rr(r, 150, 260)) {
        const q = ruinWall(r, x, by, rr(r, 110, 190), rr(r, 34, 70));
        walls.push(q.body); wh.push(...q.holes);
      }
    }
    const wc = intersect(union(...walls), inner);
    if (wc.length) out.push(paper(wc, tm("em-950", "em-900", 0.55), B.mid, c.src, { ...gOpt, holes: wh }));

    const trunks: Poly[] = [];
    for (let x = xa + 30; x < xb - 30; x += rr(r, 90, 160)) {
      const w0 = rr(r, 22, 40), top = rr(r, -60, 200), tw = w0 * 0.55;
      trunks.push(cut([[x - w0, H + 60], [x - tw, top], [x + tw, top], [x + w0, H + 60]], r, 1.5, 50));
    }
    const tc = intersect(union(...trunks), inner);
    if (tc.length) out.push(paper(tc, tm("em-950", "em-900", 0.3), B.mid, c.src, gOpt));

    const pines = scatter(r, { x0: xa, y0: 120, x1: xb, y1: H + 40 }, P_ ? 52 : 40, (x, y) => pine(r, x, y, rr(r, 150, 270)), 70);
    const pc = intersect(pines, inner);
    if (pc.length) out.push(paper(pc, tm("em-900", "em-950", 0.3), B.mid, c.src, gOpt));

    const wn: Poly[] = [];
    for (let i = 0; i < 90; i++) wn.push(arch(r, rr(r, xa + 20, xb - 20), rr(r, 60, H), rr(r, 4, 11), rr(r, 7, 16), 0.3));
    const wnc = intersect(union(...wn), inner);
    if (wnc.length) out.push(plain(wnc, tm("em-950", "em-900", 0.12)));

    return out;
  };

  const gl = layer(`gate-l${c.s}`, 14, ...build(polyL, false, pl, 0.5, 17));
  const gr = layer(`gate-r${c.s}`, 15, ...build(polyR, true, pr, 0.25, 18));
  const ext = (a: Pt[]) => [Math.min(...a.map((p) => p[0])), Math.max(...a.map((p) => p[0]))].map(Math.round);
  const avgL = pl.reduce((s, p) => s + p[0], 0) / pl.length;
  const avgR = pr.reduce((s, p) => s + p[0], 0) / pr.length;
  return { gl, gr, minOv, restL: ext(pl), restR: ext(pr), covL: avgL / c.W, covR: (c.W - avgR) / c.W };
}

/* ---------- assemble (15 layers; mist-far cut) ---------- */
const gateInfo: Record<string, ReturnType<typeof gates>> = {};
const mk = (c: Cfg): Layer[] => {
  const g = gates(c);
  gateInfo[c.s || "d"] = g;
  return [
    bgLayer(c), farGal(c), bridgesFar(c), lanternsFar(c),
    galMid(c), wellLayer(c), bloomLayer(c), stairsLayer(c), screensLayer(c), shaftsLayer(c),
    wallLayer(c), floorLayer(c), dustLayer(c), g.gl, g.gr,
  ];
};
const dL = mk(D), qL = mk(Q);
const all = [...dL, ...qL];

// Per-layer bake settings [scale, quality]; bakeLayer applies effScale = max(scale, min(1, scale * 1.45)) and quality >= 40.
const BAKE: Record<string, [number, number]> = {
  bg: [0.3, 40], "galleries-far": [0.3, 40], "bridges-far": [0.36, 40], "lanterns-far": [0.3, 40],
  "galleries-mid": [0.34, 40], "light-well": [0.48, 45], "well-bloom": [0.22, 40], "stairs-mid": [0.36, 40],
  screens: [0.34, 40], shafts: [0.22, 40], "card-wall": [0.36, 40], "floor-near": [0.36, 40], dust: [0.34, 40],
  "gate-l": [0.26, 40], "gate-r": [0.26, 40],
};
const bakeOf = (id: string) => BAKE[id.replace(/-p$/, "")] ?? [0.5, 45];
const effScale = (s: number) => Math.max(s, Math.min(1, s * 1.45));
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [scale, quality] = bakeOf(l.id);
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, ids: string[]) => ({
  width, height,
  layers: ids.map((id) => {
    const b = baked.get(id)!;
    return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x), y: r1(b.y), w: r1(b.w), h: r1(b.h), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});
const dIds = dL.map((l) => l.id), pIds = qL.map((l) => l.id);
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(D.W, D.H, dIds), portrait: compose(Q.W, Q.H, pIds) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop", T["em-950"]!);
await composite(SLUG, "portrait", T["em-950"]!);

// ---------- checks ----------
const mpEff = (ids: string[]) => ids.reduce((n, id) => {
  const b = baked.get(id)!, s = effScale(bakeOf(id)[0]);
  return n + (b.w * b.h * s * s) / 1e6;
}, 0);
console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, "(KB", Math.round(total / 1024) + ") budget ~450 KB");
console.log("decoded MP (effective) desktop", mpEff(dIds).toFixed(2), "portrait", mpEff(pIds).toFixed(2), "cap 12.0");
const gd = gateInfo.d!, gp = gateInfo["-p"]!;
console.log("desktop gate-l rest x", gd.restL, "gate-r rest x", gd.restR, "minOv", gd.minOv.toFixed(1), "cov", (gd.covL * 100).toFixed(1) + "%/" + (gd.covR * 100).toFixed(1) + "%");
console.log("portrait gate-l-p rest x", gp.restL, "gate-r-p rest x", gp.restR, "minOv", gp.minOv.toFixed(1), "cov", (gp.covL * 100).toFixed(1) + "%/" + (gp.covR * 100).toFixed(1) + "%");
if (gd.minOv < 80 || gp.minOv < 80) throw new Error("gate closed overlap < 80");
for (const k of ["desktop", "portrait"] as const) {
  for (const l of manifest.compositions[k].layers) {
    console.log(k.padEnd(8), l.id.padEnd(18), `d${l.depth}`.padEnd(4), `${l.x},${l.y} ${l.w}x${l.h}`.padEnd(34), String(baked.get(l.id)!.bytes).padStart(7));
  }
}
