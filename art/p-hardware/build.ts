// p-hardware, Direction C "Section A-A": ember low-key horizontal vaults, crystal clusters, chained spans.
// Run: npx tsx art/p-hardware/build.ts
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { squeeze } from "../ambient/squeeze.ts";
import {
  ROOT, arch, bakeLayer, bounds, clipAll, column, composite, crystal, cut, difference, ellipse, fern, glow,
  harmonic, intersect, interp, layer, mix, offset, rect, ridgeH, rng, roots, ruinWall, scatter, sheet,
  stairs, strata, structure, structures, topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "p-hardware";
const TOK: Palette = {
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318",
  "em-500": "#b0461f", "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "gr-600": "#36424d", "gr-200": "#c8d0d7",
  "sh-em": "#0d0402",
};
const tm = (a: string, b: string, t: number) => mix(TOK[a]!, TOK[b]!, t);
const P: Palette = {
  glow: TOK["em-400"]!,
  far: TOK["em-600"]!,
  "far-2": TOK["em-700"]!,
  mid: tm("em-700", "em-800", 0.5),
  "mid-2": TOK["em-800"]!,
  near: TOK["em-900"]!,
  "near-dark": tm("em-900", "em-950", 0.5),
  gate: TOK["em-950"]!,
  accent: TOK["em-100"]!,
  "accent-2": TOK["em-300"]!,
  lamp: TOK["em-400"]!,
  "lamp-core": TOK["em-100"]!,
  "rim-near": TOK["em-300"]!,
  "rim-far": TOK["em-500"]!,
  "rim-gate": TOK["em-600"]!,
  foreshadow: TOK["gr-600"]!,
  "star-night": TOK["gr-200"]!,
  shadow: TOK["sh-em"]!,
};
const W = 1920, H = 1080, PW = 1080, PH = 1920;
const LD: Pt = [620, 600], LP: Pt = [540, 560];
const R = (n: number) => rng(77000 + n);

/* ---------- helpers (band recipe, bible s3) ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;

const BIG = rect(-5000, -5000, 12000, 12000);
type Cfg = { w: number; h: number; L: Pt; sfx: string; portrait: boolean; card: { x0: number; y0: number }; crystals: Pt[] };
type PaperOpts = {
  holes?: (Poly | Shape)[];
  rm?: number;
  rim?: string;
  opacity?: number;
  noRim?: boolean;
  shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number };
  noInner?: boolean;
};

const rotRect = (cx: number, cy: number, w: number, h: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(
    ([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt,
  );
};
const rotPts = (pts: Pt[], bx: number, by: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [bx + x * c - y * s, by + x * s + y * c] as Pt);
};

/** One paper sheet: radial light from crystal centroid, rim em-300 within 300 px of a crystal else em-500. */
function paper(shape: Poly | Shape, fill: string, b: Band, c: Cfg, o: PaperOpts = {}): Frag {
  const bb = bounds(shape);
  const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
  let lx = c.L[0] - cx, ly = c.L[1] - cy;
  const d = Math.hypot(lx, ly) || 1;
  lx /= d;
  ly /= d;
  const nearCry = c.crystals.some(([kx, ky]) => Math.hypot(cx - kx, cy - ky) <= 300);
  const rimCol = o.rim ?? (nearCry ? P["rim-near"]! : P["rim-far"]!);
  return sheet(shape, fill, {
    holes: o.holes,
    opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow!, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, rimCol, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow! } : undefined,
  });
}

/** Stacked clipped sheets (bible D6), fills[0] outermost, inner tiers softened. */
function tiers(outline: Poly | Shape, clip: Shape, fills: string[], inset: number, b: Band, c: Cfg, o: PaperOpts = {}): Frag[] {
  const base = union(outline);
  const out: Frag[] = [];
  fills.forEach((f, i) => {
    const s = intersect(i ? offset(base, -inset * i) : base, clip);
    if (!s.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(s, f, bb, c, o));
  });
  return out;
}

const plain = (s: Poly | Shape, fill: string, opacity?: number) => sheet(s, fill, { shadow: false, opacity });

/** Link chain along a polyline. */
function chain(pts: Pt[], link = 5): Shape {
  const out: Poly[] = [];
  let carry = 0, k = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!, d = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    let s = carry;
    for (; s < d; s += link * 1.25) {
      out.push(rotRect(ax + Math.cos(a) * s, ay + Math.sin(a) * s, link, k % 2 ? link * 0.5 : link * 0.85, a));
      k++;
    }
    carry = s - d;
  }
  return union(...out);
}
const sag = (x0: number, y0: number, x1: number, y1: number, s: number, n = 24): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + s * 4 * t * (1 - t)] as Pt;
  });

function cage(cx: number, top: number, w: number, h: number): { body: Shape; holes: Poly[] } {
  const body = union(
    rect(cx - w / 2, top, w, h),
    [[cx - w * 0.35, top - h * 0.12], [cx + w * 0.35, top - h * 0.12], [cx + w / 2, top], [cx - w / 2, top]],
    ellipse(cx, top - h * 0.2, w * 0.12, h * 0.1, 8),
  );
  const n = w >= 12 ? 3 : 2, sw = w * (n === 3 ? 0.14 : 0.18), gap = (w - n * sw) / (n + 1);
  return {
    body,
    holes: Array.from({ length: n }, (_, i) => rect(cx - w / 2 + gap + i * (sw + gap), top + h * 0.14, sw, h * 0.72)),
  };
}

/** Pick a value in [lo, hi] that differs from prev by at least minRatio (D11 varied repeats). */
function varyFrom(r: Rng, lo: number, hi: number, prev: number, minRatio: number): number {
  let v = r.range(lo, hi);
  for (let t = 0; t < 10 && prev > 0 && Math.abs(v - prev) / prev < minRatio; t++) v = r.range(lo, hi);
  return v;
}

/* ---------- 0: bg (opaque full canvas, low-key ember + C2 calm card side) ---------- */
function bgLayer(c: Cfg, radii: number[], seed: number): Layer {
  const r = R(seed);
  // Low-key ember backdrop: deep em-800/em-700 outer dark vaults, warming in 3 steps around the crystal centroid
  const baseDark = tm("em-800", "em-700", 0.45);
  const fills = [P["far-2"]!, tm("em-700", "em-600", 0.55), P.far!, tm("em-600", "em-400", 0.38)];
  const out: Frag[] = [plain(rect(0, 0, c.w, c.h), baseDark)];
  // Subtle horizontal geological bands in the vault backdrop (horizontal emphasis)
  const bands = c.portrait ? [160, 420, 680] : [210, 480, 760];
  bands.forEach((by, i) => {
    const band = ridgeH(-40, c.w + 40, by, c.h + 40, 16, 520, seed * 31 + i * 7, 12);
    out.push(plain(band, i % 2 ? P["far-2"]! : tm("em-800", "em-700", 0.65)));
  });
  radii.forEach((rad, i) => {
    out.push(plain(cut(ellipse(c.L[0], c.L[1], rad * 1.12, rad * 0.86, 84), r, 3, 40), fills[i]!));
  });
  // Calm card side: strictly C2 (near-dark + horizontal/vertical tone-on-tone vault ribs in em-950/em-900)
  const calm = c.portrait
    ? cut([[-20, c.card.y0 - 12], [c.w + 20, c.card.y0 - 12], [c.w + 20, c.h + 20], [-20, c.h + 20]], r, 3, 40)
    : cut([[c.card.x0 - 12, -20], [c.w + 20, -20], [c.w + 20, c.h + 20], [c.card.x0 - 12, c.h + 20]], r, 3, 40);
  out.push(plain(calm, P["near-dark"]!));
  const ribs: Poly[] = [];
  let pos = c.portrait ? c.card.y0 + 24 : c.card.x0 + 24;
  const end = c.portrait ? c.h : c.w;
  let prevStep = 0;
  while (pos < end - 20) {
    const thick = r.range(6, 13);
    ribs.push(c.portrait ? rect(0, pos, c.w, thick) : rect(pos, 0, thick, c.h));
    const step = varyFrom(r, 42, 96, prevStep, 0.15);
    prevStep = step;
    pos += step;
  }
  out.push(plain(union(...ribs), P.near!));
  return layer(`bg${c.sfx}`, 0, clipAll(out, [rect(-4, -4, c.w + 8, c.h + 8)]));
}

/* ---------- 1: vault-far (3 horizontal tiers, varied arches 14-36 px, 40 niches + 1-in-4 ember dots, graphite exit arch) ---------- */
function vaultFar(
  c: Cfg,
  o: {
    x0: number;
    x1: number;
    tiers: { y0: number; y1: number; wLo: number; wHi: number; gLo: number; gHi: number }[];
    exit: [number, number, number, number];
    seed: number;
  },
): Layer {
  const r = R(o.seed), out: Frag[] = [];
  const [ex, ey, ew, eh] = o.exit;
  const exitArch = arch(r, ex, ey + eh / 2, ew, eh, 0.4);

  // Night foreshadow opening (the one cross-family opening: gr-600 + 6 gr-200 star dots)
  out.push(plain(exitArch, P.foreshadow!));
  const starPts: Pt[] = [
    [ex - ew * 0.24, ey - eh * 0.24], [ex + ew * 0.18, ey - eh * 0.28], [ex - ew * 0.05, ey - eh * 0.12],
    [ex + ew * 0.28, ey - eh * 0.04], [ex - ew * 0.26, ey + eh * 0.06], [ex + ew * 0.08, ey + eh * 0.08],
  ];
  const stars = starPts.map(([sx, sy], idx) => {
    const sr = [1.3, 2.1, 1.5, 1.8, 1.2, 2.3][idx]!;
    return [[sx, sy - sr], [sx + sr * 0.7, sy], [sx, sy + sr], [sx - sr * 0.7, sy]] as Poly;
  });
  out.push(plain(union(...stars), P["star-night"]!));

  // Low-key dark vault tiers so warm bg shows through the arch cutouts (bible rule 1.5)
  const tierFills: [string, string][] = [
    [P["mid-2"]!, P.mid!],
    [P.mid!, tm("em-700", "em-800", 0.2)],
    [P["mid-2"]!, P["far-2"]!],
  ];

  const tierBounds: { y0: number; y1: number }[] = [];
  o.tiers.forEach((t, ti) => {
    tierBounds.push({ y0: t.y0, y1: t.y1 });
    const holes: Poly[] = [];
    let x = o.x0 + r.range(18, 42);
    let prevW = 0, prevG = 0;
    while (x < o.x1 - 24) {
      const aw = varyFrom(r, t.wLo, t.wHi, prevW, 0.18);
      const ah = Math.min((t.y1 - t.y0) * 0.68, aw * r.range(1.65, 2.35));
      const gap = varyFrom(r, t.gLo, t.gHi, prevG, 0.14);
      const cx = x + aw / 2;
      const hitsExit = Math.abs(cx - ex) < ew * 0.65 + aw * 0.65 && ey + eh / 2 > t.y0 - 16 && ey - eh / 2 < t.y1 + 16;
      if (!hitsExit && r() > 0.14) {
        holes.push(arch(r, cx, t.y1 - r.range(8, 14), aw, ah, 0.5));
      }
      prevW = aw;
      prevG = gap;
      x += aw + gap;
    }
    if (ey > t.y0 - 20 && ey < t.y1 + 20) holes.push(exitArch);

    // Harmonic top edge for each horizontal vault course (tier 0 starts above canvas so no floating top rim)
    const topY = ti === 0 ? t.y0 - 28 : t.y0 + 8;
    const topLine = ridgeH(o.x0, o.x1, topY, t.y1, ti === 0 ? 4 : 9, 490, o.seed * 19 + ti * 13, 10);
    const band = difference(union(topLine), ...holes);
    const [f0, f1] = tierFills[ti % tierFills.length]!;
    out.push(...tiers(band, [BIG], [f0, f1], 5, B.far, c));

    // Horizontal stone cornice course under the top of tiers 1 & 2 (reinforces horizontal emphasis)
    if (ti > 0) {
      const cornice = ridgeH(o.x0, o.x1, t.y0 + 16, t.y0 + 27, 3, 380, o.seed * 23 + ti * 11, 12);
      out.push(paper(difference(union(cornice), ...holes), tm("em-800", "em-900", 0.35), B.far, c, { rm: 0.3 }));
    }
  });

  // Exit arch collar
  out.push(paper(difference(offset(exitArch, 8), exitArch), P.mid!, B.far, c, { rm: 0.45 }));

  // 40 niches per pilot faceDetail (85% 3.5-8 px, 15% 9-13 px, varied gaps 12-46 px, >= 25% skipped)
  // Ember dots in ~1 niche in 4, sizes varied
  const niches: Poly[] = [], dots: Poly[] = [], dotCores: Poly[] = [];
  let count = 0;
  let prevNw = 0;
  for (let row = 0; row < 10 && count < 44; row++) {
    const tb = tierBounds[row % tierBounds.length]!;
    const frac = 0.22 + ((Math.floor(row / tierBounds.length) + 0.5) / 4) * 0.52;
    const baseY = tb.y0 + (tb.y1 - tb.y0) * frac;
    let nx = o.x0 + r.range(18, 52);
    while (nx < o.x1 - 22 && count < 44) {
      const step = r.range(16, 48);
      if (r() < 0.34) { nx += step; continue; }
      const y = baseY + r.range(-14, 14);
      if (Math.abs(nx - ex) < ew * 0.72 && Math.abs(y - ey) < eh * 0.72) { nx += step; continue; }
      const nw = r() < 0.15 ? varyFrom(r, 9, 13, prevNw, 0.16) : varyFrom(r, 3.5, 8, prevNw, 0.16);
      const nh = nw * r.range(1.35, 1.9);
      prevNw = nw;
      niches.push(arch(r, nx, y + nh * 0.5, nw, nh, 0.2));
      if (count % 4 === 1) {
        const dr = r.range(1.4, 2.9);
        dots.push(ellipse(nx, y + nh * 0.12, dr, dr, 8));
        if (dr > 2.2) dotCores.push(ellipse(nx, y + nh * 0.12, dr * 0.48, dr * 0.48, 6));
      }
      count++;
      nx += nw + step;
    }
  }
  out.push(plain(union(...niches), P["near-dark"]!));
  if (dots.length) out.push(plain(union(...dots), P.lamp!));
  if (dotCores.length) out.push(plain(union(...dotCores), P["lamp-core"]!));

  return layer(`vault-far${c.sfx}`, 1, ...out);
}

/* ---------- 2: bridges-far (3 bridges of different spans & sag, 6 cages of 3 sizes, 2 towers of 2 kinds k 0.3) ---------- */
function sagBridge(r: Rng, x0: number, x1: number, y: number, sagPx: number, thick: number): { body: Shape; deckY: (x: number) => number } {
  const span = x1 - x0;
  const deckY = (x: number) => {
    const t = Math.max(0, Math.min(1, (x - x0) / span));
    return y + sagPx * 4 * t * (1 - t);
  };
  const top: Pt[] = [], bot: Pt[] = [];
  for (let x = x0; x <= x1; x += 14) {
    const xx = Math.min(x, x1);
    top.push([xx, deckY(xx)]);
    bot.push([xx, deckY(xx) + thick + 16]);
  }
  const solid = union([...top, ...bot.reverse()]);
  const holes: Poly[] = [];
  let ax = x0 + r.range(12, 22), prevW = 0, prevG = 0;
  while (ax < x1 - 24) {
    const aw = varyFrom(r, 8, 14, prevW, 0.16);
    const ag = varyFrom(r, 7, 15, prevG, 0.12);
    const cx = ax + aw / 2;
    holes.push(arch(r, cx, deckY(cx) + thick + 18, aw, 15, 0.4));
    prevW = aw;
    prevG = ag;
    ax += aw + ag;
  }
  return { body: difference(solid, ...holes), deckY };
}

function bridgesFar(
  c: Cfg,
  spans: [number, number, number, number][],
  towersAt: { x: number; by: number; kind: "pitched" | "spire" | "dome" | "tower" }[],
  seed: number,
): Layer {
  const r = R(seed), bodies: Shape[] = [], holes: Poly[] = [], out: Frag[] = [];
  // 6 cages across 3 distinct sizes (small 6x9, medium 8x12, large 10x15)
  const cageSizes: [number, number][] = [[6, 9], [10, 15], [8, 12], [6, 9], [10, 15], [8, 12]];
  const deckFns: ((x: number) => number)[] = [];

  spans.forEach(([x0, x1, y, sagPx], bi) => {
    const br = sagBridge(r, x0, x1, y, sagPx, 7 + (bi % 2));
    deckFns.push(br.deckY);
    bodies.push(br.body);
    // Uneven suspender chains up to ceiling
    const fracs = bi === 0 ? [0.18, 0.56, 0.86] : bi === 1 ? [0.14, 0.44, 0.78] : [0.24, 0.62, 0.88];
    for (const f of fracs) {
      const cx = x0 + (x1 - x0) * f;
      bodies.push(chain(sag(cx, -12, cx + r.range(-8, 8), br.deckY(cx) + 2, 0, 10), 3.4));
    }
    // 2 cages of different sizes hung from each bridge
    for (let k = 0; k < 2; k++) {
      const [cw, ch] = cageSizes[bi * 2 + k]!;
      const f = k === 0 ? r.range(0.22, 0.42) : r.range(0.62, 0.82);
      const cx = x0 + (x1 - x0) * f;
      const dy = br.deckY(cx);
      const cl = r.range(12, 28) + k * 8;
      const cg = cage(cx, dy + 22 + cl, cw, ch);
      bodies.push(cg.body, [rect(cx - 0.9, dy + 16, 1.8, cl + 4)]);
      holes.push(...cg.holes);
    }
  });

  // 2 towers of 2 different kinds at k = 0.3
  for (const t of towersAt) {
    const st = structure(r, t.kind, t.x, t.by, 0.3);
    bodies.push(st.body);
    holes.push(...st.holes);
  }

  // Connecting stairs of 2 different pitches between far bridges
  spans.slice(1).forEach(([x0, , y], i) => {
    const prevY = spans[i]![2];
    const sw = i === 0 ? 42 : 58;
    const stepsN = i === 0 ? 11 : 8;
    bodies.push([stairs(x0 - 16, Math.min(y, prevY) - 4, sw, Math.abs(y - prevY) + 22, stepsN, y < prevY ? 1 : -1)]);
  });

  out.push(paper(union(...bodies), P.mid!, B.far, c, { holes, rm: 0.4 }));
  return layer(`bridges-far${c.sfx}`, 2, ...out);
}

/* ---------- 4: stalactites (5-7 clusters with gaps, varied lengths 40-300, harmonic hanging rock island; no glowing lanterns) ---------- */
function stalactiteClusters(
  r: Rng,
  clusters: { x0: number; x1: number; minL: number; maxL: number; n: number }[],
  y: number,
  seed: number,
): { shape: Shape; tips: Pt[] } {
  const ceilPoly = ridgeH(
    clusters[0]!.x0 - 40,
    clusters[clusters.length - 1]!.x1 + 40,
    y + 14,
    y - 70,
    10,
    240,
    seed,
    8,
  );
  const parts: Shape[] = [union(ceilPoly)];
  const tips: Pt[] = [];
  for (const cl of clusters) {
    let prevL = 0;
    for (let i = 0; i < cl.n; i++) {
      const frac = cl.n === 1 ? 0.5 : (i + r.range(0.15, 0.85)) / cl.n;
      const x = cl.x0 + frac * (cl.x1 - cl.x0);
      // Taper lengths toward cluster edges while preserving >= 15% neighbour variation
      const env = 0.65 + 0.35 * Math.sin(Math.PI * Math.max(0.08, Math.min(0.92, frac)));
      const L = varyFrom(r, cl.minL, cl.maxL * env, prevL, 0.2);
      prevL = L;
      const hw = Math.max(7, Math.min(34, L * r.range(0.09, 0.18)));
      const tx = x + r.range(-hw * 0.35, hw * 0.35);
      const spikePts: Pt[] = [
        [x - hw, y - 8],
        [x - hw * 0.52, y + L * 0.48],
        [tx, y + L],
        [x + hw * 0.48, y + L * 0.44],
        [x + hw, y - 8],
      ];
      parts.push([harmonic(spikePts, seed + Math.round(x * 3 + i * 17), Math.min(4, hw * 0.22), 75, 18, 6)]);
      tips.push([tx, y + L]);
    }
  }
  return { shape: union(...parts), tips };
}

function stalactitesLayer(
  c: Cfg,
  o: {
    clustersBack: { x0: number; x1: number; minL: number; maxL: number; n: number }[];
    clustersFront: { x0: number; x1: number; minL: number; maxL: number; n: number }[];
    island: { cx: number; top: number; w: number };
    seed: number;
  },
) {
  const r = R(o.seed), out: Frag[] = [];
  const back = stalactiteClusters(r, o.clustersBack, 12, o.seed * 17 + 1);
  const front = stalactiteClusters(r, o.clustersFront, 0, o.seed * 17 + 2);

  out.push(...tiers(back.shape, [BIG], [P.mid!, P["far-2"]!], 6, B.mid, c));
  out.push(...tiers(front.shape, [BIG], [P["mid-2"]!, P.mid!], 6, B.mid, c));

  // Unlit hanging iron chains from select stalactite tips (reinforces chained vaults, zero extra light)
  const tipChains: Shape[] = [];
  const pickedTips = front.tips.filter((_, i) => i % 4 === 1).slice(0, 5);
  for (const [tx, ty] of pickedTips) {
    tipChains.push(chain([[tx, ty - 4], [tx + r.range(-5, 5), ty + r.range(28, 76)]], 3.8));
  }
  if (tipChains.length) out.push(paper(union(...tipChains), P["near-dark"]!, B.far, c, { rm: 0.3 }));

  // Hanging rock island (harmonic horizontal-stepped underside, strata, varied ruins) holding c2
  const { cx, top, w } = o.island;
  const topEdge = harmonic([[cx - w / 2, top], [cx - w * 0.16, top - 3], [cx + w * 0.2, top + 2], [cx + w / 2, top]], o.seed + 51, 3, 120, 20, 6);
  const underEdge = harmonic(
    [
      [cx + w / 2, top], [cx + w * 0.45, top + 28], [cx + w * 0.34, top + 58], [cx + w * 0.18, top + 98],
      [cx + w * 0.04, top + 132], [cx - w * 0.08, top + 138], [cx - w * 0.24, top + 92], [cx - w * 0.38, top + 52],
      [cx - w * 0.46, top + 24], [cx - w / 2, top],
    ],
    o.seed + 53,
    6,
    130,
    24,
    6,
  );
  const isl = union([...topEdge, ...underEdge.slice(1)]);

  // 3 uneven heavy chains suspending the island
  const chs = [
    chain(sag(cx - w * 0.38, -10, cx - w * 0.32, top + 6, 6, 36), 5.2),
    chain(sag(cx + w * 0.04, -10, cx - w * 0.02, top + 6, 4, 36), 4.6),
    chain(sag(cx + w * 0.4, -10, cx + w * 0.34, top + 6, 8, 36), 5.4),
  ];
  out.push(paper(union(...chs), P["near-dark"]!, B.far, c, { rm: 0.3 }));
  out.push(...tiers(isl, [BIG], [P["mid-2"]!, P.mid!, P["far-2"]!], 9, B.mid, c));

  // Horizontal rock strata across the hanging island
  const islInner = offset(isl, -16);
  let sy = top + 26, prevSh = 0;
  while (sy < top + 132) {
    const sh = varyFrom(r, 8, 22, prevSh, 0.2);
    prevSh = sh;
    const band = intersect(cut(rect(cx - w * 0.55, sy, w * 1.1, sh), r, 1.4, 28), islInner);
    if (band.length) out.push(paper(band, r.pick([P["mid-2"]!, P.mid!, P["far-2"]!]), B.far, c, { rm: 0.35, noInner: true }));
    sy += sh + r.range(14, 28);
  }

  // 2 varied structure kinds flanking c2 on the hanging island
  const stL = structure(r, "dome", cx - w * 0.42, top + 4, 0.38);
  const stR = structure(r, "broken", cx + w * 0.18, top + 4, 0.42);
  out.push(paper(union(stL.body, stR.body), P["mid-2"]!, B.mid, c, { holes: [...stL.holes, ...stR.holes], rm: 0.4 }));

  // Varied dark niches on the island face
  const wn: Poly[] = [];
  for (let k = 0; k < 12; k++) {
    const nx = r.range(cx - w * 0.3, cx + w * 0.3), ny = top + r.range(24, 118);
    if (Math.abs(nx - cx) < w * 0.36 - (ny - top) * 0.16) {
      const nw = r.range(3.5, 8.5);
      wn.push(arch(r, nx, ny, nw, nw * r.range(1.4, 1.9), 0.2));
    }
  }
  out.push(plain(union(...wn), P["near-dark"]!));

  return { layer: layer(`stalactites${c.sfx}`, 4, ...out), tips: [...back.tips, ...front.tips] };
}

/* ---------- 5: pillars-mid (varied widths, harmonic edges, varied-height strata, carved steps of 2 pitches) ---------- */
function pillarsMid(
  c: Cfg,
  ps: { x: number; w: number; y0: number; y1: number }[],
  mounds: { x0: number; x1: number; base: number; y1: number }[],
  seed: number,
): Layer {
  const out: Frag[] = [];
  const fillsP = [P["mid-2"]!, P.mid!, P["far-2"]!];

  ps.forEach((p, i) => {
    const r = R(seed + i);
    const leftEdge = harmonic([[p.x - p.w / 2, p.y0], [p.x - p.w / 2 - 4, (p.y0 + p.y1) / 2], [p.x - p.w / 2 - 9, p.y1]], seed * 11 + i * 2 + 1, 6, 170, 30, 8);
    const rightEdge = harmonic([[p.x + p.w / 2 + 9, p.y1], [p.x + p.w / 2 + 4, (p.y0 + p.y1) / 2], [p.x + p.w / 2, p.y0]], seed * 11 + i * 2 + 2, 6, 170, 30, 8);
    const body = union([...leftEdge, ...rightEdge]);
    out.push(paper(body, fillsP[0]!, B.mid, c, { rm: 0.32 }));
    const t1 = offset(body, -10);
    if (t1.length) out.push(paper(t1, fillsP[1]!, { ...B.mid, off: B.mid.off * 0.4, blur: B.mid.blur * 0.5, op: B.mid.op * 0.8 }, c, { rm: 0.18, noInner: true }));

    // Horizontal strata of varied height and spacing
    const inner = offset(body, -16);
    let y = p.y0 + r.range(36, 56), prevH = 0, prevGap = 0;
    while (y < p.y1 - 36) {
      const sh = varyFrom(r, 7, 26, prevH, 0.22);
      const sg = varyFrom(r, 34, 92, prevGap, 0.16);
      prevH = sh;
      prevGap = sg;
      const f = r.pick([P["mid-2"]!, P.mid!, P["far-2"]!]);
      const seg = intersect(cut(rect(p.x - p.w, y, p.w * 2, sh), r, 1.4, 28), inner);
      if (seg.length) out.push(paper(seg, f, B.far, c, { rm: 0.35, noInner: true }));
      y += sh + sg;
    }

    // Carved steps of 2 distinct pitches: flight 0 steep (narrow/tall), flight 1 shallow (wide/gentle)
    const dir = i % 2 ? -1 : 1;
    const steepW = Math.min(p.w * 0.48, 44), steepY = p.y0 + 135 + r.range(0, 55);
    const shallowW = Math.min(p.w * 0.72, 74), shallowY = p.y0 + 440 + r.range(0, 75);
    out.push(
      paper(stairs(p.x - steepW / 2, steepY, steepW, 126, 16, dir as 1 | -1), P.near!, B.mid, c, { rm: 0.3 }),
      paper(stairs(p.x - shallowW / 2, shallowY, shallowW, 74, 10, (-dir) as 1 | -1), P.near!, B.mid, c, { rm: 0.3 }),
    );

    // Varied dark niches
    const nn: Poly[] = [];
    let prevNw = 0;
    for (let k = 0; k < 12; k++) {
      const nw = r() < 0.2 ? varyFrom(r, 9, 12, prevNw, 0.16) : varyFrom(r, 4, 8, prevNw, 0.16);
      prevNw = nw;
      nn.push(arch(r, p.x + r.range(-p.w * 0.34, p.w * 0.34), p.y0 + r.range(56, p.y1 - p.y0 - 44), nw, nw * r.range(1.4, 1.9), 0.2));
    }
    out.push(plain(union(...nn), P["near-dark"]!));

    // Wrapped chains with uneven spacing
    const wr: Shape[] = [];
    let cy = p.y0 + 95;
    for (let k = 0; k < 3 && cy < p.y1 - 120; k++) {
      wr.push(chain(sag(p.x - p.w / 2 - 7, cy, p.x + p.w / 2 + 7, cy + r.range(42, 64), 14, 14), 5.2));
      wr.push(chain(sag(p.x + p.w / 2 + 7, cy + 56, p.x - p.w / 2 - 7, cy + r.range(96, 124), 14, 14), 5.2));
      cy += r.range(190, 275);
    }
    out.push(paper(union(...wr), P["near-dark"]!, B.far, c, { rm: 0.3 }));
  });

  // Crystal-bearing rock mounds (harmonic crest, horizontal strata, 2 distinct structure kinds)
  const moundKinds = ["broken", "arch"] as const;
  mounds.forEach((m, i) => {
    const r = R(seed + 20 + i), cx = (m.x0 + m.x1) / 2;
    const crestCtrl: Pt[] = Array.from({ length: 9 }, (_, k) => {
      const t = k / 8, x = m.x0 + (m.x1 - m.x0) * t, hgt = Math.sin(Math.PI * t) ** 0.52;
      return [x, m.base + 72 * (1 - hgt)] as Pt;
    });
    const crest = harmonic(crestCtrl, seed * 17 + 40 + i, 7, 130, 35, 6);
    const mo = union([[m.x0, m.y1], ...crest, [m.x1, m.y1]]);
    out.push(paper(mo, fillsP[0]!, B.mid, c, { rm: 0.38 }));
    const mt1 = offset(mo, -11);
    if (mt1.length) out.push(paper(mt1, fillsP[1]!, { ...B.mid, off: B.mid.off * 0.4, blur: B.mid.blur * 0.5, op: B.mid.op * 0.8 }, c, { rm: 0.22, noInner: true }));

    const inner = offset(mo, -18);
    let y = m.base + 42, prevH = 0;
    while (y < m.y1 - 24) {
      const sh = varyFrom(r, 8, 22, prevH, 0.22);
      prevH = sh;
      const seg = intersect(cut(rect(m.x0, y, m.x1 - m.x0, sh), r, 1.4, 28), inner);
      if (seg.length) out.push(paper(seg, r.pick([P["mid-2"]!, P.mid!, P["far-2"]!]), B.far, c, { rm: 0.35, noInner: true }));
      y += sh + r.range(28, 56);
    }
    const wn: Poly[] = [];
    for (let k = 0; k < 12; k++) {
      const nw = r.range(4, 9);
      wn.push(arch(r, r.range(m.x0 + 30, m.x1 - 30), m.base + r.range(64, m.y1 - m.base - 28), nw, nw * r.range(1.4, 1.85), 0.2));
    }
    out.push(plain(union(...wn), P["near-dark"]!));
    const st = structure(r, moundKinds[i % moundKinds.length]!, cx - 32, m.base + 44, 0.48);
    out.push(paper(st.body, P["mid-2"]!, B.mid, c, { holes: st.holes, rm: 0.4 }));
  });

  return layer(`pillars-mid${c.sfx}`, 5, ...out);
}

/* ---------- 6: bridge-mid (catenary stays, 3 counterweights of different forms + 40 px cage, static) ---------- */
function counterweight(kind: 0 | 1 | 2, cx: number, top: number): { body: Shape; holes: Poly[] } {
  if (kind === 0) {
    // Tapered keystone block with iron ring & twin vertical notches
    const body = union(
      [[cx - 12, top], [cx + 12, top], [cx + 18, top + 46], [cx - 18, top + 46]],
      ellipse(cx, top - 5, 5, 5, 8),
    );
    return { body, holes: [rect(cx - 8, top + 10, 4.5, 24), rect(cx + 3.5, top + 10, 4.5, 24)] };
  }
  if (kind === 1) {
    // 3-drum stacked stone barrel weight
    const body = union(
      rect(cx - 16, top, 32, 12),
      rect(cx - 12, top + 11, 24, 5),
      rect(cx - 20, top + 15, 40, 14),
      rect(cx - 12, top + 28, 24, 5),
      rect(cx - 15, top + 32, 30, 12),
      ellipse(cx, top - 5, 5, 4.5, 8),
    );
    return { body, holes: [rect(cx - 10, top + 19, 20, 5)] };
  }
  // Faceted hexagonal plumb-bob drop weight
  const body = union(
    [[cx - 11, top], [cx + 11, top], [cx + 19, top + 18], [cx + 12, top + 38], [cx, top + 54], [cx - 12, top + 38], [cx - 19, top + 18]],
    ellipse(cx, top - 5, 5, 5, 8),
  );
  return { body, holes: [rect(cx - 3, top + 12, 6, 22)] };
}

function bridgeMid(
  c: Cfg,
  o: {
    x0: number;
    x1: number;
    ey: number;
    my: number;
    towers: number[];
    weights: { x: number; kind: 0 | 1 | 2 | "cage"; len: number }[];
    seed: number;
  },
) {
  const r = R(o.seed), out: Frag[] = [];
  const deckY = (x: number) => {
    const t = (x - o.x0) / (o.x1 - o.x0);
    return o.ey + (o.my - o.ey) * 4 * t * (1 - t);
  };
  const top: Pt[] = [], bot: Pt[] = [];
  for (let x = o.x0; x <= o.x1 + 1; x += 20) {
    top.push([x, deckY(x) + r.range(-0.8, 0.8)]);
    bot.push([x, deckY(x) + 16]);
  }
  const deck = union([...top, ...bot.reverse()]);
  const posts: Poly[] = [];
  for (let x = o.x0 + 6; x < o.x1; x += 26) posts.push(rect(x, deckY(x) - 12, 4.5, 12));
  const rail = union([...top.map(([x, y]) => [x, y - 12] as Pt), ...top.map(([x, y]) => [x, y - 9] as Pt).reverse()]);

  // Two distinct bridgehead towers (pitched spire vs arched bastion), unlit dark windows (light only at crystals)
  const tx0 = o.towers[0]!, tx1 = o.towers[o.towers.length - 1]!;
  const st0 = structure(r, "pitched", tx0 - 30, deckY(tx0) + 14, 1.5);
  const st1 = structure(r, "tower", tx1 - 24, deckY(tx1) + 14, 1.85);
  const tw0Top = deckY(tx0) + 14 - st0.h * 0.72;
  const tw1Top = deckY(tx1) + 14 - st1.h * 0.82;

  out.push(...tiers(deck, [BIG], [P["mid-2"]!, P.mid!, P["far-2"]!], 3.4, B.mid, c));
  // Regular plank slits (4-6 px) allowed inside one crafted object
  const slits: Poly[] = [];
  for (let x = o.x0 + 4; x < o.x1; x += 11 + r.range(-0.6, 0.6)) slits.push(rect(x, deckY(x) + 4.5, r.range(4, 6), 7));
  out.push(plain(union(...slits), P["near-dark"]!));
  out.push(paper(union(rail, ...posts), P["mid-2"]!, B.mid, c, { rm: 0.4 }));

  // Catenary suspension chains + vertical hangers
  const cab = sag(tx0, tw0Top, tx1, tw1Top, 118, 60);
  const cabAt = interp(cab);
  const hang: Shape[] = [chain(cab, 6), chain(cab.map(([x, y]) => [x, y + 7] as Pt), 4)];
  for (let x = tx0 + 42; x < tx1 - 24; x += 44) hang.push([rect(x, cabAt(x), 2.6, deckY(x) - 12 - cabAt(x))]);

  // 3 counterweights of 3 different forms + the 40 px hanging cage (clear of the exit aperture)
  const wh: Shape[] = [], wholes: Poly[] = [];
  for (const w of o.weights) {
    const y0 = deckY(w.x) + 16;
    const item = w.kind === "cage" ? cage(w.x, y0 + w.len + 8, 30, 40) : counterweight(w.kind, w.x, y0 + w.len + 4);
    wh.push(item.body, chain([[w.x, y0], [w.x, y0 + w.len + 6]], 5.4));
    wholes.push(...item.holes);
  }

  out.push(
    paper(union(...hang), P["near-dark"]!, B.far, c, { rm: 0.3 }),
    paper(union(...wh), P["mid-2"]!, B.mid, c, { holes: wholes, rm: 0.45 }),
  );
  // Bridgehead towers: stacked dark ember masonry with dark cut window openings
  out.push(
    ...tiers(st0.body, [BIG], [P["mid-2"]!, P.mid!], 5, B.mid, c, { holes: st0.holes }),
    ...tiers(st1.body, [BIG], [P["mid-2"]!, P.mid!], 5, B.mid, c, { holes: st1.holes }),
  );
  out.push(plain(union(...st0.holes, ...st1.holes), P["near-dark"]!));

  return { layer: layer(`bridge-mid${c.sfx}`, 6, ...out), deckY };
}

/* ---------- 7-10: crystals (hero: clusters of 5 / 7 / 9 prisms, em-300/em-200/em-100, 20 varied shards) + pulses ---------- */
type Cl = { x: number; by: number; h: number; n: 5 | 7 | 9; lean: number };
function cluster(r: Rng, cl: Cl, c: Cfg): Frag[] {
  const n = cl.n, out: Frag[] = [];
  // Asymmetric, distinct height profile per prism count (no mirrored fans)
  const profiles: Record<5 | 7 | 9, number[]> = {
    5: [0.52, 0.84, 1.0, 0.68, 0.44],
    7: [0.42, 0.72, 0.56, 1.0, 0.82, 0.58, 0.38],
    9: [0.36, 0.62, 0.48, 0.88, 1.0, 0.74, 0.92, 0.56, 0.34],
  };
  const prof = profiles[n];
  const items = prof.map((hf, i) => {
    const t = (i + 0.5) / n - 0.5;
    const Ln = cl.h * hf * r.range(0.92, 1.06);
    const w = Math.max(16, Math.min(46, Ln * r.range(0.16, 0.24)));
    return {
      t,
      Ln,
      w,
      ang: t * 1.08 + cl.lean + r.range(-0.08, 0.08),
      tip: r.range(-0.22, 0.22) * w,
      bx: cl.x + t * cl.h * 0.62 + r.range(-4, 4),
    };
  }).sort((a, b) => Math.abs(b.t) - Math.abs(a.t));

  const cryStack = [TOK["em-300"]!, TOK["em-200"]!, TOK["em-100"]!];
  for (const p of items) {
    const { Ln, w, tip, ang } = p, by = cl.by + 4;
    const shoulderL = Ln * r.range(0.72, 0.82), shoulderR = Ln * r.range(0.72, 0.82);
    const full = rotPts([[-w / 2, 0], [-w / 2, -shoulderL], [tip, -Ln], [w / 2, -shoulderR], [w / 2, 0]], p.bx, by, ang);
    const litRight = p.bx < c.L[0];
    const face = rotPts(
      litRight ? [[0, 0], [tip, -Ln], [w / 2, -shoulderR], [w / 2, 0]] : [[-w / 2, 0], [-w / 2, -shoulderL], [tip, -Ln], [0, 0]],
      p.bx,
      by,
      ang,
    );
    const slit = w >= 21
      ? [rotPts([[-1.6, -Ln * 0.28], [1.6, -Ln * 0.28], [1.6 + tip * 0.1, -Ln * 0.62], [-1.6 + tip * 0.1, -Ln * 0.62]], p.bx, by, ang)]
      : [];
    out.push(...tiers(difference(full, ...slit), [BIG], cryStack, 5.5, B.hero, c, { rim: TOK["em-100"]! }));
    out.push(plain(face, litRight ? TOK["em-100"]! : TOK["em-300"]!, litRight ? 0.36 : 0.32));
  }
  return out;
}

type Shard = { x: number; y: number; h: number; flip?: boolean };
function crystalLayers(c: Cfg, cls: Cl[], shards: Shard[], seed: number, glowR: number[]) {
  const r = R(seed), body: Frag[] = [];
  cls.forEach((cl) => body.push(...cluster(r, cl, c)));
  const sh = shards.map((s) => {
    const q = crystal(r, s.x, s.y, s.h);
    return s.flip ? q.map((ring) => ring.map(([x, y]) => [x, 2 * s.y - y] as Pt)) : q;
  });
  const shAll = union(...sh);
  body.push(
    paper(shAll, TOK["em-300"]!, { off: 5, blur: 6, op: 0.35, rw: 1.5, rm: 0.5 }, c, { rim: TOK["em-100"]! }),
    plain(offset(shAll, -2.2), TOK["em-200"]!),
    plain(offset(shAll, -4.5), TOK["em-100"]!),
  );

  // Clip pulses strictly outside the calm card area so no glow bleeds across the card boundary
  const pulseClip: Shape = c.portrait
    ? [rect(-200, -200, c.w + 400, c.card.y0 + 196)]
    : [rect(-200, -200, c.card.x0 + 196, c.h + 400)];
  const near = (s: Shard) => cls.reduce(
    (bi, cl, i) => (Math.hypot(cl.x - s.x, cl.by - cl.h / 2 - s.y) < Math.hypot(cls[bi]!.x - s.x, cls[bi]!.by - cls[bi]!.h / 2 - s.y) ? i : bi),
    0,
  );
  const pulses = cls.map((cl, i) => {
    const fr: Frag[] = [
      glow(cl.x, cl.by - cl.h * 0.45, glowR[i]!, P.lamp!, { opacity: 0.5, core: P.accent! }),
      ...shards
        .filter((s) => near(s) === i)
        .map((s) => glow(s.x, s.y - (s.flip ? -1 : 1) * s.h * 0.4, (s.flip ? 16 : 22) + s.h * 0.45, P.lamp!, { opacity: s.flip ? 0.38 : 0.46, core: P.accent! })),
    ];
    return layer(`pulse-${i + 1}${c.sfx}`, 8 + i, clipAll(fr, pulseClip));
  });
  return { crystals: layer(`crystals${c.sfx}`, 7, ...body), pulses };
}

/* ---------- 11: card-wall (calm C2 only: 6 tiers with structures(k 0.5-0.7, minGap 20, maxGap 90), 40 niches, chained cage) ---------- */
function cardWall(
  c: Cfg,
  o: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    edge: "left" | "top";
    rows: number;
    seed: number;
    cage: [number, number];
    stairsAt: [number, number, number, number][];
    stubs: number;
    chainFrom: number;
  },
): Layer {
  const r = R(o.seed), out: Frag[] = [];
  // Harmonic boundary separating vault from calm card wall
  const edgeCtrl: Pt[] = o.edge === "left"
    ? [[o.x0, o.y0], [o.x0 + 10, (o.y0 + o.y1) * 0.33], [o.x0 - 8, (o.y0 + o.y1) * 0.67], [o.x0 + 6, o.y1]]
    : [[o.x0, o.y0], [(o.x0 + o.x1) * 0.33, o.y0 + 8], [(o.x0 + o.x1) * 0.67, o.y0 - 6], [o.x1, o.y0 + 4]];
  const edgePtsH = harmonic(edgeCtrl, o.seed * 13 + 7, o.edge === "left" ? 18 : 14, 175, 0, 8);
  const wallPoly: Poly = o.edge === "left"
    ? [...edgePtsH, [o.x1, o.y1], [o.x1, o.y0]]
    : [...edgePtsH, [o.x1, o.y1], [o.x0, o.y1]];
  const wall = union(wallPoly);

  // Opaque C2 base wall
  out.push(paper(wall, P["near-dark"]!, B.near, c, { rm: 0.25 }));

  const rowH = (o.y1 - o.y0) / o.rows;
  // Pair shelf and structure fills so every C2 tier has crisp tone-on-tone figure/ground contrast (D3)
  const tierFills = [P.near!, P["near-dark"]!, P["mid-2"]!];
  const structFills = [P["mid-2"]!, tm("em-900", "em-800", 0.72), P["near-dark"]!];
  const rowTops: number[] = [];

  for (let i = 0; i < o.rows; i++) {
    const yT = o.y0 + i * rowH + (o.edge === "top" ? 26 : 0);
    const yBase = yT + rowH - 8;
    rowTops.push(yT);

    // Horizontal vault tier shelf (harmonic top edge, strictly C2)
    const shelfPoly = ridgeH(o.x0 - 30, o.x1 + 30, yT + 14, yBase + 14, 8, 220, o.seed * 29 + i * 11, 10);
    const shelf = intersect(shelfPoly, wall);
    if (shelf.length) out.push(paper(shelf, tierFills[i % 3]!, B.mid, c, { rm: 0.25, noInner: true }));

    // Horizontal recessed cornice strip
    const ledgeBar = intersect(cut(rect(o.x0 - 20, yBase - 14, o.x1 - o.x0 + 40, 14), r, 1.2, 34), wall);
    if (ledgeBar.length) out.push(paper(ledgeBar, tm("em-900", "em-950", 0.45), B.far, c, { rm: 0.25, noInner: true }));

    // Varied silhouette buildings along each tier via structures({ k: 0.5-0.7, minGap: 20, maxGap: 90 })
    const kTier = 0.52 + (i % 3) * 0.08;
    const placed = structures(r, {
      x0: o.x0 + 28 + (i % 2) * 24,
      x1: o.x1 - 36,
      baseY: () => yBase - 10,
      k: kTier,
      n: 12,
      minGap: 20,
      maxGap: 90,
    });
    if (placed.length) {
      const sBodies = intersect(union(...placed.map((s) => s.body)), wall);
      const sHoles = placed.flatMap((s) => s.holes);
      if (sBodies.length) {
        out.push(paper(sBodies, structFills[i % 3]!, B.mid, c, { holes: sHoles, rm: 0.25, noInner: true }));
        if (sHoles.length) out.push(plain(intersect(union(...sHoles), wall), P.gate!));
      }
    }
  }

  // 40 dark niches per pilot faceDetail (85% 3.5-8 px, 15% 9-13 px, uneven gaps, >= 25% skipped; ZERO lit niches)
  const niches: Poly[] = [];
  let nCount = 0, prevW = 0;
  for (let i = 0; i < o.rows && nCount < 42; i++) {
    const yT = rowTops[i]!;
    for (const dy of [36, 78, 120]) {
      if (dy > rowH - 26 || nCount >= 42) continue;
      let nx = o.x0 + r.range(36, 72);
      while (nx < o.x1 - 40 && nCount < 42) {
        const step = r.range(18, 54);
        if (r() < 0.38) { nx += step; continue; }
        const nw = r() < 0.15 ? varyFrom(r, 9, 13, prevW, 0.16) : varyFrom(r, 3.5, 8, prevW, 0.16);
        prevW = nw;
        niches.push(arch(r, nx, yT + dy, nw, nw * r.range(1.35, 1.9), 0.2));
        nCount++;
        nx += nw + step;
      }
    }
  }
  if (niches.length) out.push(plain(intersect(union(...niches), wall), P.gate!));

  // 2 stairs runs (different pitches/widths, strictly C2)
  o.stairsAt.forEach(([sx, sy, sw, sh], idx) => {
    out.push(paper(intersect(stairs(sx, sy, sw, sh, idx === 0 ? 17 : 12, idx % 2 ? -1 : 1), wall), P["mid-2"]!, B.mid, c, { rm: 0.25 }));
  });

  // Varied hanging chains + the chained cage stays
  const hang: Shape[] = [];
  for (let k = 0; k < 12; k++) {
    const ri = r.int(0, o.rows - 1);
    const cx = r.range(o.x0 + 48, o.x1 - 56), cy = rowTops[ri]! + 12;
    hang.push(chain([[cx, cy], [cx + r.range(-5, 5), cy + r.range(64, 185)]], 5.6));
  }
  const cgS = cage(o.cage[0], o.cage[1], 56, 76);
  hang.push(chain([[o.cage[0], o.chainFrom], [o.cage[0], o.cage[1] - 10]], 5.8));
  out.push(
    paper(intersect(union(...hang), wall), P.gate!, B.far, c, { rm: 0.25 }),
    paper(cgS.body, P["mid-2"]!, B.mid, c, { holes: cgS.holes, rm: 0.25 }),
    plain(union(...cgS.holes), P.gate!),
  );

  // Portrait lower calm band crystal stubs: strictly unlit em-800 / em-700 (both C2!), no glow
  if (o.stubs) {
    const st = scatter(r, { x0: o.x0 + 40, y0: o.y0 + 90, x1: o.x1 - 40, y1: o.y1 - 180 }, o.stubs, (x, y) => crystal(r, x, y, r.range(30, 68)), 95);
    const stIn = intersect(st, wall);
    if (stIn.length) {
      out.push(
        paper(stIn, TOK["em-800"]!, B.mid, c, { rm: 0.25 }),
        plain(offset(stIn, -3), TOK["em-700"]!),
      );
    }
  }

  return layer(`card-wall${c.sfx}`, 11, ...out);
}

/* ---------- 12: ledge-near (harmonic ridgeH crest, unlit em-800/em-700 stubs, varied structures, uneven chain posts) ---------- */
function ledgeNear(
  c: Cfg,
  o: { x0: number; x1: number; y: number; base: number; seed: number; stubs: number; chainPosts: [number, number] },
): Layer {
  const r = R(o.seed), out: Frag[] = [];
  const poly = ridgeH(o.x0, o.x1, o.y, o.base, 26, 130, o.seed * 23 + 3, 6);
  const top = topOf(poly);

  out.push(...tiers(poly, [BIG], [P["near-dark"]!, P.near!, tm("em-900", "em-800", 0.5)], 12, B.near, c, { rm: 0.35 }));

  // Horizontal inner strata bands
  const inner = offset(poly, -20);
  for (let b = 0; b < 2; b++) {
    const bt = ridgeH(o.x0, o.x1, o.y + 32 + b * 44, o.base + 40, 14, 150, o.seed * 31 + b * 9, 8);
    const seg = intersect(bt, inner);
    if (seg.length) out.push(paper(seg, b === 0 ? P["mid-2"]! : P.near!, B.far, c, { rm: 0.3, noInner: true }));
  }

  // Varied dark niches & broken stones
  const wn: Poly[] = [];
  for (let i = 0; i < 36; i++) {
    const x = r.range(o.x0 + 24, o.x1 - 24), nw = r() < 0.18 ? r.range(9, 12) : r.range(4, 8);
    wn.push(arch(r, x, top(x) + r.range(34, 88), nw, nw * r.range(1.4, 1.85), 0.3));
  }
  out.push(plain(intersect(union(...wn), poly), P["near-dark"]!));
  out.push(plain(
    intersect(scatter(r, { x0: o.x0 + 16, y0: o.y + 18, x1: o.x1 - 16, y1: o.base - 14 }, 46, (x, y) => cut(rect(x, y, r.range(6, 22), r.range(4, 10)), r, 1, 8)), poly),
    P["mid-2"]!,
  ));

  // Edge details: hanging roots & varied ferns
  const fr: Shape[] = [];
  for (let i = 0; i < 12; i++) {
    const x = r.range(o.x0 + 24, o.x1 - 44);
    fr.push(roots(r, x, top(x) + 6, r.range(18, 28), r.range(42, 94), 4, 1));
  }
  for (let i = 0; i < 14; i++) {
    const x = r.range(o.x0 + 24, o.x1 - 24);
    fr.push(fern(r, x, top(x) + 3, r.range(22, 52), r.range(-0.65, 0.65)));
  }
  out.push(plain(union(...fr), P["near-dark"]!));

  // Unlit crystal stubs on ledge-near: strictly em-800 / em-700, varied sizes & uneven spacing
  const st: Shape[] = [];
  let sx = o.x0 + r.range(44, 92), prevSh = 0;
  for (let i = 0; i < o.stubs && sx < o.x1 - 70; i++) {
    const sh = varyFrom(r, 32, 82, prevSh, 0.18);
    prevSh = sh;
    st.push(crystal(r, sx, top(sx) + 6, sh));
    sx += r.range(88, 210);
  }
  if (st.length) {
    const stU = union(...st);
    out.push(paper(stU, TOK["em-800"]!, B.mid, c, { rm: 0.3 }), plain(offset(stU, -3), TOK["em-700"]!));
  }

  // 3 varied ruin structures (different kinds via structure())
  const ruinKinds = ["broken", "gate", "arch"] as const;
  const rxStarts = [o.x0 + 110, (o.x0 + o.x1) * 0.44, o.x1 - 260];
  const rBodies: Shape[] = [], rHoles: Poly[] = [];
  ruinKinds.forEach((kind, i) => {
    const rx = rxStarts[i]! + r.range(-24, 24);
    const s = structure(r, kind, rx, top(rx + 40) + 4, 0.62 + i * 0.1);
    rBodies.push(s.body);
    rHoles.push(...s.holes);
  });
  out.push(paper(union(...rBodies), P["near-dark"]!, B.mid, c, { holes: rHoles, rm: 0.3 }));

  // Chained iron posts with uneven spans (D11)
  const posts: Poly[] = [], ch: Shape[] = [];
  let px = o.chainPosts[0], prevSpan = 0;
  while (px < o.chainPosts[1]) {
    const span = varyFrom(r, 110, 205, prevSpan, 0.16);
    prevSpan = span;
    const nxt = Math.min(o.chainPosts[1], px + span);
    const ty = top(px), ty2 = top(nxt);
    const ph = r.range(34, 44);
    posts.push(rect(px, ty - ph, 8, ph + 6), rect(px - 3, ty - ph - 4, 14, 6));
    if (nxt - px >= 70) ch.push(chain(sag(px + 4, ty - ph + 4, nxt + 4, ty2 - 34, r.range(16, 26), 8), 5));
    px = nxt;
  }
  posts.push(rect(o.chainPosts[1], top(o.chainPosts[1]) - 38, 8, 44), rect(o.chainPosts[1] - 3, top(o.chainPosts[1]) - 42, 14, 6));
  out.push(paper(union(...posts, ...ch), P["near-dark"]!, B.far, c, { rm: 0.3 }));

  return layer(`ledge-near${c.sfx}`, 12, ...out);
}

/* ---------- 14-15: gates (pilot G4 dressing, NO gateFx, em-950/em-900/mix(900,800,.5), rim -> em-600) ---------- */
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
function edgePts(r: Rng, segs: Seg[], vOf: (p: number) => number, seed: number): Pt[] {
  const y0 = segs[0]!.a, y1 = segs[segs.length - 1]!.b;
  // Pure horizontal 3-octave harmonic displacement along y so left/right step transitions stay y-locked (G3 closed overlap)
  const dispPts = harmonic([[0, y0], [0, y1]], seed, 4.5, 75, 0, 10);
  const dxAt = interp(dispPts.map(([dx, y]) => [y, dx] as Pt));
  const out: Pt[] = [];
  for (const s of segs) {
    const n = Math.max(1, Math.round((s.b - s.a) / 20));
    for (let i = 0; i <= n; i++) {
      const y = s.a + ((s.b - s.a) * i) / n;
      out.push([vOf(s.p) + dxAt(y) + r.range(-1.2, 1.2), y]);
    }
  }
  return out;
}

const crossY = (poly: Poly, c: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) out.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1]));
  }
  return out;
};

function gates(
  c: Cfg,
  o: { u0: number; u1: number; lo: number; span: number; off: number; shift: number; bleed: [number, number]; seed: number; rmL: number; rmR: number },
) {
  const segs = phaseSegs(R(o.seed), o.u0, o.u1, 100, 190);
  const xl = (p: number) => o.lo + o.span * p;
  const xr = (p: number) => xl(p) + o.off;
  const pl = edgePts(R(o.seed + 1), segs, xl, o.seed * 37 + 1);
  const pr = edgePts(R(o.seed + 2), segs, xr, o.seed * 37 + 2);
  const polyL: Poly = [[o.bleed[0], o.u0], ...pl, [o.bleed[0], o.u1]];
  const polyR: Poly = [[o.bleed[1], o.u0], ...pr, [o.bleed[1], o.u1]];

  let minOv = 1e9;
  for (let y = o.u0 + 1; y < o.u1 - 1; y += 0.5) {
    minOv = Math.min(minOv, Math.max(...crossY(polyL, y + 0.25)) + o.shift - (Math.min(...crossY(polyR, y + 0.25)) - o.shift));
  }

  const gateFills = [TOK["em-950"]!, TOK["em-900"]!, tm("em-900", "em-800", 0.5)];
  const buildGate = (poly: Poly, right: boolean, pts: Pt[], rm: number, rs2: number): Frag[] => {
    const r = R(rs2), nx = right ? -1 : 1, edge: Shape[] = [];
    const vOf = right ? xr : xl;

    // Step-shelf varied details (G4: >= 8 varied details, no straight run over 120 px)
    segs.forEach((s, i) => {
      const nxt = segs[i + 1];
      if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) {
        const t = r();
        if (t < 0.28) edge.push(fern(r, cx, u, r.range(24, 46), nx * r.range(0.3, 0.85)));
        else if (t < 0.55) edge.push(column(r, cx, u, 13, r.range(28, 56), true));
        else if (t < 0.78) {
          const q = ruinWall(r, cx - 22, u + 1, 44, r.range(26, 40));
          edge.push(difference(q.body, ...q.holes));
        } else {
          edge.push(crystal(r, cx, u + 2, r.range(26, 46)));
        }
      } else {
        edge.push(roots(r, cx, u - 2, 20, r.range(48, 118), 3, 1));
        if (r() < 0.65) edge.push(chain([[cx, u - 2], [cx + r.range(-5, 5), u + r.range(52, 132)]], 5.4));
        else edge.push(vine(r, cx, u - 2, r.range(46, 110), 8));
      }
    });

    // Edge-hugging varied cavern details along vertical runs
    for (let i = 0; i < pts.length; i += 4) {
      const [v, u] = pts[i]!, t = r();
      if (!right && t < 0.34) {
        // Horizontal rock stalactite spur
        const spL = r.range(24, 62), hw = r.range(7, 15);
        edge.push([[[v - 6, u - hw], [v + spL, u + r.range(-5, 6)], [v - 6, u + hw]]]);
      } else if (t < 0.62) {
        edge.push(chain([[v + nx * 3, u], [v + nx * 3 + r.range(-4, 4), u + r.range(48, 128)]], 5.2));
      } else if (t < 0.82) {
        edge.push(roots(r, v - nx * 4, u, 14, r.range(40, 96), 3, 1));
      } else {
        edge.push(fern(r, v - nx * 4, u, r.range(24, 46), nx * r.range(0.35, 0.9)));
      }
    }

    const body = union(poly, ...edge);
    const out = tiers(body, [BIG], gateFills, 16, B.gate, c, { rm, rim: P["rim-gate"]! });

    // Pilot G4 interior dressing inside offset(poly, -34): strictly C2, NO lattice
    const xa = right ? Math.min(...pts.map((p) => p[0])) - 10 : o.bleed[0];
    const xb = right ? o.bleed[1] : Math.max(...pts.map((p) => p[0])) + 10;
    const inner = offset(poly, -34);
    const tone = (t: number) => mix(TOK["em-950"]!, TOK["em-900"]!, t);
    const nb = c.portrait ? 14 : 11;

    strata(r, { x0: xa, x1: xb, y: -40, base: o.u1, bands: nb }).forEach((s, i) => {
      const seg = intersect(s, inner);
      if (seg.length) {
        out.push(paper(seg, tone(0.18 + 0.52 * (((i * 5) % 7) / 7)), B.mid, c, {
          rm: 0.2,
          rim: P["rim-gate"]!,
          noInner: true,
          shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 },
        }));
      }
    });

    // Varied recessed vault ruins inside the gate mass
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i++) {
      const by = -40 + ((o.u1 + 40) * i) / nb * 0.92 + 20;
      const st = structures(r, { x0: xa + r.range(10, 60), x1: xb - 40, baseY: () => by, k: 0.65, n: 6, minGap: 60, maxGap: 180 });
      for (const q of st) {
        walls.push(q.body);
        wh.push(...q.holes);
      }
    }
    if (walls.length) {
      const wIn = intersect(union(...walls), inner);
      if (wIn.length) out.push(paper(wIn, tm("em-950", "em-900", 0.55), B.mid, c, { holes: wh, rm: 0.2, rim: P["rim-gate"]!, noInner: true }));
    }

    // Rock ribs & hanging chains inside the recessed mass
    const ribs: Shape[] = [];
    let rx = xa + 40, prevStep = 0;
    while (rx < xb - 40) {
      const rw = r.range(18, 36), topY = r.range(-60, 220), tw = rw * 0.58;
      ribs.push([cut([[rx - rw, o.u1], [rx - tw, topY], [rx + tw, topY], [rx + rw, o.u1]], r, 1.5, 50)]);
      const step = varyFrom(r, 95, 175, prevStep, 0.16);
      prevStep = step;
      rx += step;
    }
    if (ribs.length) {
      const rIn = intersect(union(...ribs), inner);
      if (rIn.length) out.push(paper(rIn, tm("em-950", "em-900", 0.32), B.mid, c, { rm: 0.2, rim: P["rim-gate"]!, noInner: true }));
    }

    // Scattered varied dark niches (4-11 px, D11)
    const wn: Poly[] = [];
    for (let i = 0; i < 82; i++) {
      const x = r.range(xa + 24, xb - 24), y = r.range(50, o.u1 - 40), nw = r.range(4, 11);
      wn.push(arch(r, x, y, nw, nw * r.range(1.4, 1.8), 0.3));
    }
    const wnIn = intersect(union(...wn), inner);
    if (wnIn.length) out.push(plain(wnIn, tm("em-950", "em-900", 0.12)));

    return out;
  };

  const gl = layer(`gate-l${c.sfx}`, 14, ...buildGate(polyL, false, pl, o.rmL, o.seed + 3));
  const gr = layer(`gate-r${c.sfx}`, 15, ...buildGate(polyR, true, pr, o.rmR, o.seed + 5));
  return {
    gl,
    gr,
    minOv,
    restL: [Math.min(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[0]))],
    restR: [Math.min(...pr.map((p) => p[0])), Math.max(...pr.map((p) => p[0]))],
  };
}

/* ============================ desktop ============================ */
const dClusters: Cl[] = [
  { x: 300, by: 760, h: 260, n: 9, lean: 0.08 },
  { x: 640, by: 420, h: 180, n: 5, lean: -0.02 },
  { x: 900, by: 820, h: 220, n: 7, lean: -0.09 },
];
const D: Cfg = {
  w: W,
  h: H,
  L: LD,
  sfx: "",
  portrait: false,
  card: { x0: 1152, y0: 0 },
  crystals: dClusters.map((cl) => [cl.x, cl.by - cl.h * 0.45] as Pt),
};

const dBg = bgLayer(D, [720, 520, 340, 175], 1);
const dVault = vaultFar(D, {
  x0: -60,
  x1: 1180,
  seed: 2,
  exit: [760, 640, 70, 110],
  tiers: [
    { y0: 0, y1: 340, wLo: 22, wHi: 36, gLo: 28, gHi: 58 },
    { y0: 330, y1: 590, wLo: 18, wHi: 30, gLo: 22, gHi: 46 },
    { y0: 580, y1: 980, wLo: 14, wHi: 24, gLo: 18, gHi: 38 },
  ],
});
const dBridgesFar = bridgesFar(
  D,
  [[-40, 335, 422, 18], [305, 810, 326, 40], [770, 1130, 246, 25]],
  [{ x: 348, by: 428, kind: "pitched" }, { x: 752, by: 332, kind: "spire" }],
  3,
);
const dSt = stalactitesLayer(D, {
  seed: 4,
  island: { cx: 640, top: 424, w: 270 },
  // 6 distinct ceiling clusters with gaps, varied lengths 40-300
  clustersBack: [
    { x0: -60, x1: 110, minL: 80, maxL: 280, n: 4 },
    { x0: 210, x1: 380, minL: 60, maxL: 240, n: 4 },
    { x0: 470, x1: 630, minL: 55, maxL: 210, n: 3 },
    { x0: 740, x1: 910, minL: 70, maxL: 295, n: 4 },
    { x0: 990, x1: 1150, minL: 65, maxL: 250, n: 4 },
  ],
  clustersFront: [
    { x0: -50, x1: 145, minL: 50, maxL: 195, n: 4 },
    { x0: 235, x1: 365, minL: 42, maxL: 165, n: 3 },
    { x0: 455, x1: 585, minL: 45, maxL: 145, n: 3 },
    { x0: 695, x1: 830, minL: 55, maxL: 210, n: 4 },
    { x0: 925, x1: 1020, minL: 42, maxL: 150, n: 3 },
    { x0: 1065, x1: 1165, minL: 55, maxL: 190, n: 3 },
  ],
});
const dPillars = pillarsMid(
  D,
  [{ x: 120, w: 110, y0: -40, y1: 1000 }, { x: 470, w: 90, y0: 160, y1: 1000 }, { x: 1060, w: 130, y0: 40, y1: 1000 }],
  [{ x0: 170, x1: 440, base: 760, y1: 1000 }, { x0: 750, x1: 1030, base: 820, y1: 1000 }],
  5,
);
const dBr = bridgeMid(D, {
  x0: -100,
  x1: 1150,
  ey: 558,
  my: 594,
  towers: [30, 1090],
  // 3 counterweights of different forms + 40 px cage, all clear of exit arch (x 725..795)
  weights: [
    { x: 145, kind: 0, len: 52 },
    { x: 412, kind: 1, len: 38 },
    { x: 575, kind: "cage", len: 24 },
    { x: 970, kind: 2, len: 46 },
  ],
  seed: 6,
});
// 20 shards across 4 size classes (tiny 15-18, small 22-27, medium 32-39, tall 44-52), uneven spacing
const dTipShards: Shard[] = dSt.tips
  .filter(([x, y]) => x > 80 && x < 1050 && y > 95 && y < 290)
  .filter((_, i) => i % 2 === 0)
  .slice(0, 7)
  .map(([x, y], i) => ({ x, y: y - 5, h: [16, 28, 22, 36, 18, 32, 24][i]!, flip: true }));
const dShards: Shard[] = [
  { x: 186, y: 768, h: 46 }, { x: 418, y: 766, h: 24 }, { x: 786, y: 826, h: 35 }, { x: 1012, y: 828, h: 50 },
  { x: 548, y: 428, h: 17 }, { x: 734, y: 426, h: 34 }, { x: 604, y: 432, h: 25 },
  { x: 162, y: dBr.deckY(162) - 10, h: 38 }, { x: 334, y: dBr.deckY(334) - 10, h: 16 },
  { x: 522, y: dBr.deckY(522) - 10, h: 27 }, { x: 842, y: dBr.deckY(842) - 10, h: 18 },
  { x: 966, y: dBr.deckY(966) - 10, h: 44 }, { x: 1072, y: 554, h: 29 },
  ...dTipShards,
];
const dCry = crystalLayers(D, dClusters, dShards, 7, [300, 240, 280]);
const dCard = cardWall(D, {
  x0: 1105,
  y0: -40,
  x1: 2010,
  y1: 1120,
  edge: "left",
  rows: 6,
  seed: 11,
  cage: [1420, 520],
  chainFrom: 150,
  stairsAt: [[1290, 305, 195, 96], [1695, 697, 150, 112]],
  stubs: 0,
});
const dLedge = ledgeNear(D, { x0: -60, x1: 1170, y: 970, base: 1140, seed: 12, stubs: 7, chainPosts: [90, 1010] });
const gD = gates(D, { u0: -60, u1: 1140, lo: 150, span: 120, off: 1285, shift: 700, bleed: [-800, 2720], seed: 14, rmL: 0.5, rmR: 0.25 });

/* ============================ portrait ============================ */
const pClusters: Cl[] = [
  { x: 240, by: 700, h: 200, n: 9, lean: 0.09 },
  { x: 560, by: 340, h: 160, n: 5, lean: -0.02 },
  { x: 840, by: 640, h: 200, n: 7, lean: -0.09 },
];
const Pc: Cfg = {
  w: PW,
  h: PH,
  L: LP,
  sfx: "-p",
  portrait: true,
  card: { x0: 0, y0: 864 },
  crystals: pClusters.map((cl) => [cl.x, cl.by - cl.h * 0.45] as Pt),
};

const pBg = bgLayer(Pc, [660, 480, 310, 160], 21);
const pVault = vaultFar(Pc, {
  x0: -40,
  x1: 1120,
  seed: 22,
  exit: [560, 600, 60, 90],
  tiers: [
    { y0: 0, y1: 270, wLo: 20, wHi: 34, gLo: 24, gHi: 52 },
    { y0: 260, y1: 520, wLo: 16, wHi: 28, gLo: 20, gHi: 42 },
    { y0: 510, y1: 900, wLo: 14, wHi: 22, gLo: 16, gHi: 34 },
  ],
});
const pBridgesFar = bridgesFar(
  Pc,
  [[-40, 340, 342, 18], [310, 795, 250, 36], [755, 1110, 174, 22]],
  [{ x: 356, by: 348, kind: "dome" }, { x: 742, by: 258, kind: "spire" }],
  23,
);
const pSt = stalactitesLayer(Pc, {
  seed: 24,
  island: { cx: 560, top: 344, w: 240 },
  clustersBack: [
    { x0: -40, x1: 120, minL: 65, maxL: 240, n: 4 },
    { x0: 205, x1: 370, minL: 50, maxL: 210, n: 4 },
    { x0: 475, x1: 635, minL: 45, maxL: 185, n: 3 },
    { x0: 730, x1: 890, minL: 60, maxL: 255, n: 4 },
    { x0: 965, x1: 1120, minL: 55, maxL: 220, n: 3 },
  ],
  clustersFront: [
    { x0: -40, x1: 135, minL: 45, maxL: 170, n: 4 },
    { x0: 230, x1: 355, minL: 40, maxL: 140, n: 3 },
    { x0: 465, x1: 590, minL: 40, maxL: 130, n: 3 },
    { x0: 695, x1: 835, minL: 48, maxL: 180, n: 4 },
    { x0: 935, x1: 1110, minL: 42, maxL: 165, n: 4 },
  ],
});
const pPillars = pillarsMid(
  Pc,
  [{ x: 60, w: 100, y0: -40, y1: 900 }, { x: 1020, w: 90, y0: 60, y1: 900 }],
  [{ x0: 110, x1: 370, base: 700, y1: 900 }, { x0: 710, x1: 970, base: 640, y1: 900 }],
  25,
);
const pBr = bridgeMid(Pc, {
  x0: -80,
  x1: 1160,
  ey: 495,
  my: 545,
  towers: [30, 1050],
  // All 4 hanging items completely clear of the portrait exit arch at x 530..590
  weights: [
    { x: 148, kind: 0, len: 42 },
    { x: 382, kind: "cage", len: 22 },
    { x: 718, kind: 1, len: 36 },
    { x: 934, kind: 2, len: 44 },
  ],
  seed: 26,
});
const pTipShards: Shard[] = pSt.tips
  .filter(([x, y]) => x > 65 && x < 1015 && y > 78 && y < 235)
  .filter((_, i) => i % 2 === 0)
  .slice(0, 7)
  .map(([x, y], i) => ({ x, y: y - 5, h: [15, 26, 19, 34, 17, 29, 22][i]!, flip: true }));
const pShards: Shard[] = [
  { x: 142, y: 706, h: 38 }, { x: 336, y: 704, h: 22 }, { x: 754, y: 646, h: 32 }, { x: 936, y: 648, h: 46 },
  { x: 472, y: 348, h: 16 }, { x: 646, y: 346, h: 28 }, { x: 518, y: 350, h: 21 },
  { x: 186, y: pBr.deckY(186) - 10, h: 34 }, { x: 352, y: pBr.deckY(352) - 10, h: 16 },
  { x: 468, y: pBr.deckY(468) - 10, h: 25 }, { x: 682, y: pBr.deckY(682) - 10, h: 18 },
  { x: 866, y: pBr.deckY(866) - 10, h: 42 }, { x: 978, y: pBr.deckY(978) - 10, h: 24 },
  ...pTipShards,
];
const pCry = crystalLayers(Pc, pClusters, pShards, 27, [260, 220, 260]);
const pCard = cardWall(Pc, {
  x0: -60,
  y0: 866,
  x1: 1140,
  y1: 2040,
  edge: "top",
  rows: 6,
  seed: 28,
  cage: [820, 1130],
  chainFrom: 900,
  stairsAt: [[190, 1195, 200, 96], [635, 1580, 156, 116]],
  stubs: 8,
});
const pLedge = ledgeNear(Pc, { x0: -60, x1: 1140, y: 796, base: 890, seed: 29, stubs: 5, chainPosts: [60, 900] });
const gP = gates(Pc, { u0: -60, u1: 1980, lo: 110, span: 90, off: 760, shift: 460, bleed: [-560, 1640], seed: 31, rmL: 0.4, rmR: 0.25 });

/* ============================ bake (14 layers per composition; mist-far & embers cut) ============================ */
const dAll: Layer[] = [
  dBg, dVault, dBridgesFar, dSt.layer, dPillars, dBr.layer, dCry.crystals, ...dCry.pulses, dCard, dLedge, gD.gl, gD.gr,
];
const pAll: Layer[] = [
  pBg, pVault, pBridgesFar, pSt.layer, pPillars, pBr.layer, pCry.crystals, ...pCry.pulses, pCard, pLedge, gP.gl, gP.gr,
];

// Scale/quality tuned for bible s13: crisp mid/hero, atmosphere glows at (0.5 effective, q 45), <= 450 KB total & <= 12 MP/comp.
// Note bakeLayer multiplies scale by DENSITY = 1.45 (capped at 1).
const BAKE: Record<string, [number, number]> = {
  bg: [0.35, 45], "vault-far": [0.5, 48], "bridges-far": [0.5, 48],
  stalactites: [0.52, 50], "pillars-mid": [0.5, 48], "bridge-mid": [0.55, 52],
  crystals: [0.69, 60], "card-wall": [0.46, 46], "ledge-near": [0.5, 48],
  "gate-l": [0.42, 44], "gate-r": [0.42, 44],
};
for (let i = 1; i <= 3; i++) BAKE[`pulse-${i}`] = [0.345, 45];

const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of [...dAll, ...pAll]) {
  const [scale, quality] = BAKE[l.id.replace(/-p$/, "")] ?? [0.5, 48];
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
}

// Gentle WebP re-encode pass with lossy alpha where it trims bytes cleanly while keeping sharpness
await squeeze(
  SLUG,
  baked,
  {
    bg: [1, 46, 100],
    "vault-far": [0.9, 44, 72],
    "bridges-far": [0.9, 44, 72],
    stalactites: [0.88, 44, 72],
    "pillars-mid": [0.88, 44, 72],
    "bridge-mid": [0.92, 48, 76],
    crystals: [1, 56, 82],
    "pulse-1": [1, 45, 70],
    "pulse-2": [1, 45, 70],
    "pulse-3": [1, 45, 70],
    "card-wall": [0.88, 42, 72],
    "ledge-near": [0.9, 44, 74],
    "gate-l": [0.85, 40, 70],
    "gate-r": [0.85, 40, 70],
  },
  null,
);

const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, include: string[]) => ({
  width,
  height,
  layers: include
    .map((id) => {
      const b = baked.get(id)!;
      return { id, src: `/art/${SLUG}/${id}.webp`, x: r1(b.x), y: r1(b.y), w: r1(b.w), h: r1(b.h), depth: b.depth };
    })
    .sort((a, b) => a.depth - b.depth),
});

const dIds = dAll.map((l) => l.id);
const pIds = pAll.map((l) => l.id);
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(W, H, dIds), portrait: compose(PW, PH, pIds) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop", TOK["em-950"]!);
await composite(SLUG, "portrait", TOK["em-950"]!);

// Audit pixel dimensions, decoded raster MP, and caps (bible s13)
let dMP = 0, pMP = 0, maxSide = 0, maxSpriteMP = 0;
const dims = new Map<string, [number, number]>();
for (const [id] of baked) {
  const meta = await sharp(readFileSync(join(ROOT, "public/art", SLUG, `${id}.webp`))).metadata();
  const pw = meta.width ?? 0, ph = meta.height ?? 0;
  dims.set(id, [pw, ph]);
  const mp = (pw * ph) / 1e6;
  maxSide = Math.max(maxSide, pw, ph);
  maxSpriteMP = Math.max(maxSpriteMP, mp);
  if (dIds.includes(id)) dMP += mp;
  if (pIds.includes(id)) pMP += mp;
}

console.log("layers desktop", dIds.length, dIds.join(" "));
console.log("layers portrait", pIds.length, pIds.join(" "));
console.log("bytes total", total, `(KB ${Math.round(total / 1024)}, budget <= 450 KB)`);
console.log("raster MP desktop", dMP.toFixed(2), "portrait", pMP.toFixed(2), "(cap <= 12.00 MP) | max side", maxSide, "max sprite MP", maxSpriteMP.toFixed(2));
console.log("gate-l rest edge x", gD.restL.map(Math.round), "gate-r rest edge x", gD.restR.map(Math.round), "closed min overlap", gD.minOv.toFixed(1));
console.log("gate-l-p rest edge x", gP.restL.map(Math.round), "gate-r-p rest edge x", gP.restR.map(Math.round), "closed min overlap", gP.minOv.toFixed(1));
if (gD.minOv < 80 || gP.minOv < 80) throw new Error("gate closed overlap < 80");
if (maxSide > 4096 || maxSpriteMP > 4.2 || dMP > 12 || pMP > 12) throw new Error("raster cap exceeded");
for (const [id, b] of baked) {
  const [pw, ph] = dims.get(id)!;
  console.log(" ", id.padEnd(16), String(b.bytes).padStart(7), `${pw}x${ph}px`.padEnd(12), `${Math.round(b.w)}x${Math.round(b.h)} @${Math.round(b.x)},${Math.round(b.y)}`);
}
