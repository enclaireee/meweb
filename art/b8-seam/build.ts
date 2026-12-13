// b8-seam, Direction C "Section A-A": seven nested folds of one graphite paper sheet converging on a miniature mountain
// with an ember window. Run: npx tsx art/b8-seam/build.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT, STRUCT_KINDS, arch, bakeLayer, bounds, cloud, column, composite, cut, difference, ellipse, fern, glow,
  harmonic, intersect, layer, mix, offset, pine, rect, ridgeH, rng, roots, ruinWall, scatter, shaft, sheet, strata,
  structure, toShape, topOf, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "b8-seam";
const P: Palette = {
  // Graphite family (art bible v3)
  "gr-950": "#0a0d10", "gr-900": "#11161b", "gr-800": "#1a2128", "gr-700": "#252e37", "gr-600": "#36424d",
  "gr-500": "#55626e", "gr-400": "#7b8794", "gr-300": "#a3adb7", "gr-200": "#c8d0d7", "gr-100": "#e6eaee",
  "sh-gr": "#050709",
  // Ember strictly for the mini window light and its glow
  "em-700": "#642412", "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4",
};
const cm = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);
// Direction C palette mapping (agents/art-beats/b8-seam.md)
const C = {
  paper: P["gr-100"]!,
  paperShade: P["gr-200"]!,
  foldFar: P["gr-300"]!,
  foldFar2: P["gr-400"]!,
  foldMid: cm("gr-400", "gr-500", 0.5),
  foldMid2: P["gr-500"]!,
  foldNear: P["gr-600"]!,
  foldDeep: cm("gr-700", "gr-600", 0.5), // C2 (L 0.038)
  foldInk: P["gr-800"]!,                // C2 (L 0.015)
  gate: P["gr-900"]!,                   // C2 (L 0.008)
  gateDeep: P["gr-950"]!,               // C2 (L 0.004)
  windowHalo: P["em-400"]!,
  windowFrame: P["em-300"]!,
  windowCore: P["em-200"]!,
  windowMullion: P["em-700"]!,
  rimPaper: P["gr-100"]!,
  rimCalm: P["gr-400"]!,
  rimGate: P["gr-600"]!,
  shadow: P["sh-gr"]!,
};
const MID7 = mix(C.foldDeep, C.foldInk, 0.5); // C2 (L ~0.025)
const DARK7 = cm("gr-900", "gr-800", 0.5);    // C2 (L ~0.011)

const W = 1920, H = 1080, PW = 1080, PH = 1920;
const R = (n: number) => rng(80800 + n);

/* ---------- geometry helpers ---------- */
const disc = (cx: number, cy: number, rad: number, n = 48) => ellipse(cx, cy, rad, rad, n);
const rotRect = (cx: number, cy: number, w: number, h: number, a: number): Poly => {
  const co = Math.cos(a), si = Math.sin(a);
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[])
    .map(([x, y]) => [cx + x * co - y * si, cy + x * si + y * co] as Pt);
};
const rrect = (cx: number, cy: number, hw: number, hh: number, rad: number, n = 8): Poly => {
  const pts: Poly = [];
  const cs: [number, number, number][] = [
    [cx + hw - rad, cy - hh + rad, -90],
    [cx + hw - rad, cy + hh - rad, 0],
    [cx - hw + rad, cy + hh - rad, 90],
    [cx - hw + rad, cy - hh + rad, 180],
  ];
  for (const [x, y, a0] of cs) {
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + (i * 90) / n) * Math.PI) / 180;
      pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
  }
  return pts;
};
/** Apply harmonic displacement seamlessly to a closed polygon ring. */
function harmonicClosed(poly: Poly, seed: number, A0: number, L0: number, step = 6): Poly {
  const closed: Pt[] = [...poly, poly[0]!];
  const displaced = harmonic(closed, seed, A0, L0, 48, step);
  return displaced.slice(0, -1);
}
/** Walk a closed polyline; returns position + unit tangent at arc length s. */
function walker(poly: Poly) {
  const cum = [0];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    cum.push(cum[i]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = cum[poly.length]!;
  return {
    total,
    at(s: number) {
      const ss = ((s % total) + total) % total;
      let i = 0;
      while (i + 1 < cum.length && cum[i + 1]! < ss) i++;
      const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
      const t = (ss - cum[i]!) / (cum[i + 1]! - cum[i]! || 1);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L };
    },
  };
}
const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

type Cfg = {
  sfx: string; W: number; H: number; cx: number; cy: number; seed: number; portrait: boolean;
  hs: [number, number][]; // hole half sizes fold-1..7
  skip: (x: number, y: number) => boolean; // calm zone mask for ring echoes
};
const hsAt = (c: Cfg, k: number): [number, number] => (k <= 7 ? c.hs[k - 1]! : [c.hs[6]![0] + 52, c.hs[6]![1] + 58]);
const radOf = (hw: number) => hw * 0.2;

/** Torn rounded-rect hole for fold k: harmonic(hole, 8100 + k, A0 3, L0 60) plus 2-3 varied bites. */
function holeOf(c: Cfg, k: number): Shape {
  const r = rng(8100 + k + c.seed), [hw, hh] = hsAt(c, k);
  const base = rrect(c.cx, c.cy, hw, hh, radOf(hw), 10);
  const poly = harmonicClosed(base, 8100 + k + c.seed, 3, 60, 6);
  const biteSizes: [number, number][] = [[5.5, 4.2], [9.5, 6.8], [13.5, 9.2]];
  const nBites = k % 2 === 0 ? 3 : 2;
  const bites: Poly[] = [];
  for (let i = 0; i < nBites; i++) {
    let p = poly[r.int(4, poly.length - 4)]!;
    // Keep fold-7's bites off the calm-zone edge so hole stays >= x 874 (desktop) / <= y 1046 (portrait)
    for (let tries = 0; tries < 24 && k === 7; tries++) {
      const ok = c.portrait ? p[1] < c.cy + hh - 30 : p[0] > c.cx - hw + 30;
      if (ok) break;
      p = poly[r.int(4, poly.length - 4)]!;
    }
    const [rx, ry] = biteSizes[(i + k) % biteSizes.length]!;
    bites.push(cut(ellipse(p[0], p[1], rx * r.range(0.9, 1.15), ry * r.range(0.9, 1.15), 10), r, 0.8, 8));
  }
  return union(poly, ...bites);
}

/* ---------- ring echoes: >= 3 varied motifs per ring, no hatch, D11 strict ---------- */
function splitMountainEcho(r: Rng, x: number, y: number, sz: number, variant: number): Shape {
  // Tiny mountain split on a horizontal line with the lid lifted 2-4 px; NO hatch
  const w = sz * (variant === 2 ? 1.15 : variant === 0 ? 0.92 : 1.02);
  const h = sz * (variant === 1 ? 1.05 : 0.88);
  const by = y + h * 0.48, cutY = by - h * r.range(0.42, 0.54), lift = r.range(2.4, 4.0);
  const pkX = variant === 0 ? -w * 0.12 : variant === 1 ? w * 0.08 : -w * 0.04;
  const poly: Poly = variant === 1
    ? [[x - w * 0.5, by], [x - w * 0.28, by - h * 0.58], [x - w * 0.14, by - h * 0.46], [x + pkX, by - h], [x + w * 0.3, by - h * 0.62], [x + w * 0.5, by]]
    : variant === 2
      ? [[x - w * 0.5, by], [x - w * 0.34, by - h * 0.68], [x + pkX, by - h], [x + w * 0.16, by - h * 0.72], [x + w * 0.32, by - h * 0.78], [x + w * 0.5, by]]
      : [[x - w * 0.5, by], [x - w * 0.22, by - h * 0.55], [x + pkX, by - h], [x + w * 0.25, by - h * 0.5], [x + w * 0.5, by]];
  const lower = intersect(poly, rect(x - w, cutY, w * 2, h));
  const upperRaw = intersect(poly, rect(x - w, by - h - 6, w * 2, cutY - (by - h - 6)));
  const upper = upperRaw.map((ring) => ring.map(([px, py]) => [px, py - lift] as Pt));
  return union(lower, upper);
}

function echoVariant(k: number, variant: number, r: Rng, x: number, y: number, s: number, structBag: { idx: number }): Poly | Shape {
  switch (k) {
    case 7: { // b0: pine clusters of 1-3, small twin mountain, moon disc (outside calm zone)
      if (variant === 0) {
        const parts: Shape[] = [];
        const n = r.int(2, 3);
        let prevH = 0;
        for (let i = 0; i < n; i++) {
          let h = r.range(11, 24);
          if (prevH && Math.abs(h - prevH) / prevH < 0.18) h = prevH > 17 ? prevH * 0.72 : prevH * 1.28;
          prevH = h;
          parts.push(pine(r, x + (i - (n - 1) / 2) * r.range(6.5, 9), y + s * 0.44, h));
        }
        return union(...parts);
      }
      if (variant === 1) {
        return cut([[x - s * 0.65, y + s * 0.4], [x - s * 0.2, y - s * 0.45], [x + s * 0.06, y - s * 0.14], [x + s * 0.28, y - s * 0.38], [x + s * 0.65, y + s * 0.4]], r, 0.6, 10);
      }
      return disc(x, y, s * r.range(0.28, 0.42), 14);
    }
    case 6: { // b1: strata bands of 3 heights, windows per faceDetail
      if (variant === 0) { // thin strata (h ~ 3.2)
        return union(
          rect(x - s * 0.55, y - 6.5, s * 1.1, 3.2),
          rect(x - s * 0.32, y - 1.2, s * 0.78, 3.0),
          rect(x - s * 0.48, y + 4.2, s * 0.92, 3.2),
        );
      }
      if (variant === 1) { // medium stepped strata (h ~ 5.5)
        return union(
          rect(x - s * 0.5, y - 6, s * 0.72, 5.5),
          rect(x - s * 0.2, y + 1.5, s * 0.75, 5.2),
        );
      }
      if (variant === 2) { // tall strata ledge (h ~ 8.5) + thin band
        return union(
          rect(x - s * 0.46, y - 7, s * 0.92, 8.5),
          rect(x - s * 0.36, y + 4, s * 0.62, 3.4),
        );
      }
      // faceDetail windows: varied sizes (85% 3-7 px, 15% 8-11 px), varied gaps, never uniform row
      const ws: Poly[] = [];
      let wx = x - s * 0.48;
      for (let i = 0; i < 3 && wx < x + s * 0.45; i++) {
        const ww = r() < 0.18 ? r.range(8, 10.5) : r.range(3.4, 6.8);
        const hh = ww * r.range(1.35, 1.8);
        ws.push(arch(r, wx + ww / 2, y + hh * 0.45 + r.range(-3, 3), ww, hh, 0.2));
        wx += ww + r.range(4.5, 11);
      }
      return union(...ws);
    }
    case 5: // b2: tiny mountains split on horizontal line (lid lifted 2-4 px), 3 sizes; NO hatch
      return splitMountainEcho(r, x, y, s, variant);
    case 4: { // b3: arches of varied width, 1 in 4 a structure() (k 0.15)
      if (variant === 3) {
        const kind = STRUCT_KINDS[structBag.idx++ % STRUCT_KINDS.length]!;
        const st = structure(r, kind, x - 9, y + 8, 0.15);
        const b = bounds(st.body);
        const dx = x - (b.x0 + b.x1) / 2, dy = y - (b.y0 + b.y1) / 2;
        const shifted = st.body.map((ring) => ring.map(([px, py]) => [px + dx, py + dy] as Pt));
        const hShifted = st.holes.map((ring) => ring.map(([px, py]) => [px + dx, py + dy] as Pt));
        return hShifted.length ? difference(shifted, ...hShifted) : shifted;
      }
      if (variant === 0) return arch(r, x, y + s * 0.46, r.range(8.5, 12), Math.min(27, s * 1.05), 0.35);
      if (variant === 1) return arch(r, x, y + s * 0.38, Math.min(26, s * 1.0), r.range(13, 18), 0.45);
      // paired unequal arches
      const w1 = r.range(11, 15), w2 = w1 * r.range(0.55, 0.72);
      return union(
        arch(r, x - w2 * 0.65, y + s * 0.42, w1, w1 * 1.45, 0.35),
        arch(r, x + w1 * 0.65, y + s * 0.42, w2, w2 * 1.5, 0.35),
      );
    }
    case 3: { // b4: sun-ray cuts in 3 lengths (short 7-9, med 12-15, long 18-24)
      const ray = (ang: number, r0: number, r1: number, hw: number): Poly => {
        const co = Math.cos(ang), si = Math.sin(ang);
        return [
          [x + co * r0 - si * hw, y + si * r0 + co * hw],
          [x + co * r1, y + si * r1],
          [x + co * r0 + si * hw, y + si * r0 - co * hw],
        ];
      };
      const L = [s * 0.34, s * 0.56, s * 0.82]; // 3 distinct lengths
      if (variant === 0) { // asymmetric 7-ray starburst
        const out: Poly[] = [disc(x, y, 3.2, 10)];
        for (let a = 0; a < 7; a++) {
          const ang = (a / 7) * Math.PI * 2 + r.range(-0.12, 0.12);
          out.push(ray(ang, 4.2, 4.2 + L[a % 3]!, a % 3 === 2 ? 2.1 : 1.5));
        }
        return union(...out);
      }
      if (variant === 1) { // half-sun fan (5 rays alternating long/short)
        const base = r.range(0, Math.PI * 2);
        const out: Poly[] = [disc(x, y, 3.4, 10)];
        for (let a = 0; a < 5; a++) {
          const ang = base + (a - 2) * 0.44;
          out.push(ray(ang, 4.5, 4.5 + L[a % 2 === 0 ? 2 : 0]!, 1.8));
        }
        return union(...out);
      }
      // 3-ray flare (long centre + 2 shorter flanks)
      const base = r.range(0, Math.PI * 2);
      return union(
        ray(base, 2, 2 + L[2]!, 2.2),
        ray(base - 0.58, 2, 2 + L[1]!, 1.6),
        ray(base + 0.58, 2, 2 + L[0]!, 1.5),
      );
    }
    case 2: { // b5: trunk and canopy cuts, trunk widths varied
      const by = y + s * 0.48;
      if (variant === 0) { // slim tall trunk (2.8 px) + rounded twin canopy
        const tw = 2.8, h = s * 0.92;
        return union(rect(x - tw / 2, by - h * 0.65, tw, h * 0.65), disc(x - 3, by - h * 0.72, s * 0.26, 12), disc(x + 3.5, by - h * 0.66, s * 0.22, 12));
      }
      if (variant === 1) { // thick trunk (5.6 px) + wide spreading canopy
        const tw = 5.6, h = s * 0.85;
        return union(rect(x - tw / 2, by - h * 0.58, tw, h * 0.58), ellipse(x, by - h * 0.72, s * 0.48, s * 0.26, 14));
      }
      if (variant === 2) { // leaning mid trunk (3.8 px) + layered canopy
        const tw = 3.8, h = s * 0.95;
        return union(
          [[x - tw / 2, by], [x - tw * 0.35 + 2.5, by - h * 0.6], [x + tw * 0.5 + 2.5, by - h * 0.6], [x + tw / 2, by]] as Poly,
          ellipse(x + 2, by - h * 0.76, s * 0.34, s * 0.22, 12),
          ellipse(x - 2, by - h * 0.58, s * 0.28, s * 0.16, 10),
        );
      }
      // twin forked trunks (2.6 + 2.2 px) + crown
      const h = s * 0.88;
      return union(
        rect(x - 3.6, by - h * 0.62, 2.6, h * 0.62),
        rect(x + 1.2, by - h * 0.56, 2.2, h * 0.56),
        ellipse(x, by - h * 0.72, s * 0.38, s * 0.24, 12),
      );
    }
    default: { // fold-1 -> b6: lantern-dot holes, 4 sizes
      const R4 = [2.6, 4.0, 5.4, 7.2];
      if (variant === 0) return union(disc(x - 3, y, R4[3]!, 12), disc(x + 8, y + 3, R4[0]!, 10));
      if (variant === 1) return union(disc(x - 5, y + 2, R4[2]!, 12), disc(x + 6, y - 4, R4[1]!, 10));
      if (variant === 2) return union(disc(x - 7, y + 3, R4[1]!, 10), disc(x + 1, y - 4, R4[2]!, 12), disc(x + 9, y + 2, R4[0]!, 10));
      // diamond-cut hanging lantern + small dot
      return union([[x - 3, y - 7.5], [x + 2, y], [x - 3, y + 7.5], [x - 8, y]] as Poly, disc(x + 8, y - 1, R4[1]!, 10));
    }
  }
}

function ringHoles(c: Cfg, k: number): Shape {
  const r = R(100 + k + c.seed), [h0w, h0h] = hsAt(c, k), [h1w, h1h] = hsAt(c, k + 1);
  const midPoly = rrect(c.cx, c.cy, (h0w + h1w) * 0.5, (h0h + h1h) * 0.5, (radOf(h0w) + radOf(h1w)) * 0.5, 12);
  const w = walker(midPoly);
  const wk = Math.min(h1w - h0w, h1h - h0h);
  const nVariants = k === 7 || k === 3 ? 3 : 4;
  // 3 explicit size tiers for b2 (fold-5), varied sizes within 6-30 px for all rings
  const sizePool = k === 5 ? [13, 19.5, 26.5] : [14, 18.5, 23, 27.5];
  const maxSz = Math.min(29, wk - 14);
  const out: (Poly | Shape)[] = [];
  const structBag = { idx: k * 3 + (c.portrait ? 2 : 0) };
  let prevVar = -1, prevSz = 0, prevGap = 0, count = 0;

  for (let s = r.range(10, 34); s < w.total - 18;) {
    // Pick variant never equal to previous; for fold-4 ensure 1 in 4 is structure() (variant 3)
    let v = k === 4 && count % 4 === 2 ? 3 : r.int(0, nVariants - 1);
    if (v === prevVar) v = (v + 1 + r.int(0, nVariants - 2)) % nVariants;
    // Pick size differing >= 15% from previous
    let sz = Math.min(maxSz, r.pick(sizePool) * r.range(0.92, 1.08));
    for (let t = 0; t < 8 && prevSz && Math.abs(sz - prevSz) / prevSz < 0.15; t++) {
      sz = Math.min(maxSz, r.pick(sizePool) * r.range(0.9, 1.1));
    }
    const p = w.at(s + sz * 0.5);
    // Occasional breathing gap (skip ~12%) so the ring feels composed, never stamped
    const quiet = r() < 0.12;
    if (!quiet && !(c.skip(p.x, p.y) && k === 7)) {
      out.push(echoVariant(k, v, r, p.x, p.y, sz, structBag));
      prevVar = v;
      prevSz = sz;
      count++;
    }
    // Gap varied >= 12% from previous (satisfies >= 10%)
    let gap = r.range(16, 44);
    for (let t = 0; t < 8 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.12; t++) {
      gap = r.range(16, 44);
    }
    prevGap = gap;
    s += sz + gap;
  }
  return out.length ? union(...out) : [];
}

/* ---------- fold sheets ---------- */
const FOLD_FILL = [C.paperShade, C.foldFar, C.foldFar2, C.foldMid, C.foldMid2, C.foldNear, C.foldDeep];
const FOLD_SPEC: [number, number][] = [[2, 4], [2, 4], [2, 5], [3, 6], [3, 6], [3, 8], [3, 10]]; // tiers, inset
const BAND = {
  mid: { blur: 10, op: 0.35, rw: 2, rm: 0.42, inner: [4, 0.25] as [number, number] },
  hero: { blur: 14, op: 0.4, rw: 2.5, rm: 0.48, inner: [6, 0.3] as [number, number] },
};

function tierFills(k: number): string[] {
  const [n] = FOLD_SPEC[k - 1]!;
  // fold-7 tiers per brief: fold-deep, mix(fold-deep, fold-ink, .5), fold-ink (lightest at hole lip, darkest C2 on outer calm sheet)
  if (k === 7) return [C.foldDeep, MID7, C.foldInk];
  const f = FOLD_FILL[k - 1]!;
  const dark = FOLD_FILL[k]!;
  const light = k > 1 ? FOLD_FILL[k - 2]! : C.paper;
  return n === 3 ? [mix(f, light, 0.35), f, mix(f, dark, 0.3)] : [mix(f, light, 0.28), f];
}

function foldFrags(c: Cfg, k: number, hole: Shape, extra?: (echoU: Shape, holeOff: Shape) => Frag[]): Frag[] {
  const [tiers, inset] = FOLD_SPEC[k - 1]!, fills = tierFills(k), band = k >= 6 ? BAND.hero : BAND.mid;
  const bleedX = c.W * 0.08, bleedY = c.H * 0.08;
  const outer: Shape = k === 7
    ? union(rect(-bleedX, -bleedY, c.W + 2 * bleedX, c.H + 2 * bleedY))
    : union(harmonicClosed(rrect(c.cx, c.cy, hsAt(c, k + 1)[0] + 58, hsAt(c, k + 1)[1] + 58, 70), 310 + k + c.seed, 2.5, 70, 8));
  const echoU = ringHoles(c, k);
  const rimTok = k === 7 ? C.rimCalm : C.rimPaper;
  const rm = k === 7 ? 0.25 : band.rm;
  const frags: Frag[] = [];
  // Keep echo cutouts cleanly away from hole rim so rims never collide with echoes
  const safeEcho = echoU.length ? difference(echoU, offset(hole, inset * (tiers - 1) + 5)) : [];

  for (let i = 0; i < tiers; i++) {
    const holeI = i ? offset(hole, inset * i) : hole;
    const outerI = i ? offset(outer, -inset * i) : outer;
    const body = difference(outerI, holeI);
    frags.push(sheet(body, fills[i]!, {
      holes: safeEcho.length ? [safeEcho] : undefined,
      shadow: { dx: 0, dy: 0, blur: band.blur * (i ? 0.5 : 1), opacity: band.op * (i ? 0.8 : 1), color: C.shadow },
      inner: i === tiers - 1 ? { blur: band.inner[0], opacity: band.inner[1], color: C.shadow } : undefined,
    }));
    // Crisp radial rim on the cut inner lip (i === 0); subtle recessed step on outer tiers (no triple white contour)
    if (i === 0) {
      frags.push(plain(difference(offset(holeI, band.rw), holeI), mix(fills[i]!, rimTok, rm)));
    } else {
      frags.push(plain(difference(offset(holeI, 1.4), holeI), mix(fills[i]!, rimTok, rm * 0.25)));
    }
  }
  if (extra) frags.push(...extra(safeEcho, offset(hole, inset * (tiers - 1) + 12)));
  return frags;
}

/* ---------- fold-7 calm backing: b0 echo (300 px embossed mountain, pine clusters of 1-5, moon disc), all C2 ---------- */
type CalmCfg = {
  x0: number; x1: number;
  moon: [number, number, number];
  clouds: [number, number, number, number][];
  ridgeF: [number, number]; ridgeA: [number, number]; ridgeB: [number, number];
  hillsY: number;
  mtn: { cx: number; base: number; w: number; h: number };
  stars: { x0: number; y0: number; x1: number; y1: number; n: number };
};

function calmScene(c: Cfg, sc: CalmCfg, clip: (s: Shape) => Shape): Frag[] {
  const r = R(400 + c.seed), out: Frag[] = [];
  // All fills strictly C2 (L <= 0.038), adjacent fills <= 0.025 L apart; quiet rim toward gr-400 at 0.22 mix
  const rimC = (f: string) => mix(f, C.rimCalm, 0.22);
  const sh = (o = 0.28) => ({ dx: 3, dy: 5, blur: 7, opacity: o, color: C.shadow });
  const put = (s: Poly | Shape, fill: string, shadowOp = 0.28, rim = true) => {
    const cs = clip(toShape(s));
    if (!cs.length) return;
    out.push(sheet(cs, fill, { shadow: sh(shadowOp), edge: rim ? { light: [0, -1], width: 1.5, color: rimC(fill) } : undefined }));
  };
  /** Varied pine clusters of 1-5 trees with clear gaps between clusters and >= 15% height variation within each cluster (D11). */
  const pineClusters = (ridgePoly: Poly, hMin: number, hMax: number, fill: string, x0 = sc.x0, x1 = sc.x1, gapLo = 48, gapHi = 130) => {
    const top = topOf(ridgePoly);
    const parts: Shape[] = [];
    let x = x0 + r.range(18, 65), prevGap = 0;
    while (x < x1 - 24) {
      const n = r.int(1, 5); // 1 to 5 pines per cluster
      let prevH = 0;
      for (let i = 0; i < n && x < x1 - 16; i++) {
        let h = r.range(hMin, hMax);
        for (let t = 0; t < 8 && prevH && Math.abs(h - prevH) / prevH < 0.16; t++) h = r.range(hMin, hMax);
        prevH = h;
        parts.push(pine(r, x, top(x) + 5, h));
        x += r.range(Math.max(8, h * 0.22), Math.max(15, h * 0.42));
      }
      let gap = r.range(gapLo, gapHi);
      for (let t = 0; t < 6 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.12; t++) gap = r.range(gapLo, gapHi);
      prevGap = gap;
      x += gap;
    }
    if (parts.length) put(union(...parts), fill, 0.26, false);
  };

  // Subtle stars (quiet C-safe specks, opacity 0.22 <= 0.5)
  const st = scatter(r, sc.stars, sc.stars.n, (x, y) => {
    const s = r.range(1.6, 2.8);
    return [[x, y - s * 1.3], [x + s * 0.7, y], [x, y + s * 1.3], [x - s * 0.7, y]] as Poly;
  }, 46);
  out.push(plain(clip(st), P["gr-300"]!, 0.22));

  // Quiet paper clouds (tone-on-tone MID7, no bright rim)
  for (const [cx, cy, w, h] of sc.clouds) put(cloud(r, cx, cy, w, h), MID7, 0.18, false);

  // Embossed moon disc (sits outside notes bed; fold-deep / MID7 / fold-ink only, all C2)
  const [mx, my, mr] = sc.moon;
  out.push(plain(clip(difference(disc(mx, my, mr + 28, 64), disc(mx, my, mr + 24, 64))), MID7));
  const moonS = toShape(disc(mx, my, mr, 64));
  [C.foldDeep, MID7].forEach((f, i) => {
    const cs = clip(i ? offset(moonS, -10) : moonS);
    if (cs.length) out.push(sheet(cs, f, { shadow: i ? false : sh(0.26), edge: i ? undefined : { light: [-1, -1], width: 1.4, color: rimC(f) } }));
  });
  const craters = union(...[[-15, -8, 9], [12, 7, 7], [-3, 19, 5], [16, -18, 4.5]].map(([dx, dy, rr]) => disc(mx + dx!, my + dy!, rr!, 12)));
  out.push(plain(clip(craters), C.foldInk));

  // Far harmonic ridges F and A + pine clusters (ridgeH per D12)
  const rF = ridgeH(sc.x0, sc.x1, sc.ridgeF[0], sc.ridgeF[0] + 720, sc.ridgeF[1], 500, 8800 + c.seed, 10);
  put(rF, mix(C.foldInk, MID7, 0.5), 0.18);
  pineClusters(rF, 14, 28, mix(C.foldInk, MID7, 0.5), sc.x0, sc.x1, 42, 110);

  const rA = ridgeH(sc.x0, sc.x1, sc.ridgeA[0], sc.ridgeA[0] + 720, sc.ridgeA[1], 440, 8801 + c.seed, 10);
  put(rA, MID7, 0.22);
  pineClusters(rA, 22, 44, MID7, sc.x0, sc.x1, 50, 125);

  // One embossed 300 px mountain silhouette (asymmetric b0/b2 character, harmonic outline, 3 C2 tiers)
  const { cx: mcx, base: mb, w: mw, h: mh } = sc.mtn;
  const mCtrl: Pt[] = [
    [mcx - mw * 0.5, mb], [mcx - mw * 0.37, mb - mh * 0.27], [mcx - mw * 0.25, mb - mh * 0.42],
    [mcx - mw * 0.14, mb - mh * 0.72], [mcx - mw * 0.04, mb - mh * 0.88], [mcx + mw * 0.01, mb - mh],
    [mcx + mw * 0.09, mb - mh * 0.77], [mcx + mw * 0.18, mb - mh * 0.65], [mcx + mw * 0.27, mb - mh * 0.72],
    [mcx + mw * 0.34, mb - mh * 0.4], [mcx + mw * 0.5, mb],
  ];
  const mPoly: Poly = [...harmonic(mCtrl, 8850 + c.seed, 6, 180, 40, 6), [mcx + mw * 0.5, mb + 24], [mcx - mw * 0.5, mb + 24]];
  const mTiers = [mix(MID7, C.foldDeep, 0.4), mix(MID7, C.foldDeep, 0.75), C.foldDeep];
  mTiers.forEach((f, i) => {
    const cs = clip(i ? offset(mPoly, -i * 13) : toShape(mPoly));
    if (!cs.length) return;
    out.push(sheet(cs, f, {
      shadow: i ? { dx: 2, dy: 4, blur: 5, opacity: 0.22, color: C.shadow } : sh(0.32),
      edge: i === 0 ? { light: [-0.6, -0.8], width: 1.8, color: rimC(f) } : undefined,
      inner: i === 0 ? { blur: 6, opacity: 0.25, color: C.shadow } : undefined,
    }));
  });
  const mIn = offset(mPoly, -16);
  const bands = strata(r, { x0: mcx - mw / 2, x1: mcx + mw / 2, y: mb - mh * 0.54, base: mb + 30, bands: 5 });
  bands.forEach((b, i) => {
    const cs = clip(intersect(b, mIn));
    if (cs.length) out.push(plain(cs, i % 2 ? MID7 : C.foldInk, 0.55));
  });
  // Shade facet + varied tiny embossed windows (faceDetail distribution)
  out.push(plain(clip(intersect([[mcx + mw * 0.01, mb - mh], [mcx + mw * 0.35, mb], [mcx + mw * 0.01, mb]], mIn)), C.foldInk, 0.45));
  const wins: Poly[] = [];
  for (let i = 0; i < 16; i++) {
    const w = r() < 0.15 ? r.range(7.5, 10) : r.range(3.2, 6.2);
    wins.push(arch(r, mcx + r.range(-mw * 0.28, mw * 0.28), mb - r.range(24, mh * 0.52), w, w * r.range(1.4, 1.8), 0.2));
  }
  out.push(plain(clip(intersect(union(...wins), mIn)), DARK7));

  // Near harmonic ridge B + pine clusters
  const rB = ridgeH(sc.x0, sc.x1, sc.ridgeB[0], sc.ridgeB[0] + 520, sc.ridgeB[1], 210, 8802 + c.seed, 8);
  put(rB, C.foldInk, 0.35);
  pineClusters(rB, 42, 78, C.foldInk, sc.x0, sc.x1, 56, 145);

  // Foreground harmonic ground + near pine clusters
  const hl = ridgeH(sc.x0, sc.x1, sc.hillsY, sc.hillsY + 420, 32, 150, 8803 + c.seed, 6);
  put(hl, DARK7, 0.4);
  pineClusters(hl, 58, 108, DARK7, sc.x0, sc.x1, 68, 165);
  return out;
}

/* ---------- paper bg, mini mountain, glow ---------- */
function paperLayer(id: string, c: Cfg, seed: number): Layer {
  const r = R(seed);
  // Brief: paper tiers: gr-200 outer, mix(gr-200, gr-100, .5), gr-100 at the convergence
  const out: Frag[] = [
    plain(rect(0, 0, c.W, c.H), C.paperShade),
    plain(harmonicClosed(disc(c.cx, c.cy, 220, 56), seed + 10, 3, 90, 8), cm("gr-200", "gr-100", 0.5)),
    plain(harmonicClosed(disc(c.cx, c.cy, 132, 48), seed + 20, 2.5, 70, 6), C.paper),
  ];
  // 60 subtle paper-fibre flecks 1-2 px around the convergence
  const flecks = scatter(r, { x0: c.cx - 175, y0: c.cy - 200, x1: c.cx + 175, y1: c.cy + 200 }, 60,
    (x, y) => rotRect(x, y, r.range(3.0, 5.2), 1.4, r.range(0, Math.PI)), 12);
  out.push(plain(flecks, C.foldFar, 0.45));
  return layer(id, 0, ...out);
}

function miniMountain(id: string, c: Cfg, hole0: Shape, apex: Pt, mw: number, mh: number, win: Pt, seed: number): Layer {
  const r = R(seed), out: Frag[] = [], base = apex[1] + mh;
  // Asymmetric mountain profile echoing b0/b2, harmonic edge (full right shoulder so window sits cleanly inside rock)
  const ctrl: Pt[] = [
    [apex[0] - mw * 0.5, base],
    [apex[0] - mw * 0.36, apex[1] + mh * 0.66],
    [apex[0] - mw * 0.23, apex[1] + mh * 0.42],
    [apex[0] - mw * 0.11, apex[1] + mh * 0.16],
    [apex[0], apex[1]],
    [apex[0] + mw * 0.14, apex[1] + mh * 0.18],
    [apex[0] + mw * 0.27, apex[1] + mh * 0.28],
    [apex[0] + mw * 0.35, apex[1] + mh * 0.34],
    [apex[0] + mw * 0.42, apex[1] + mh * 0.62],
    [apex[0] + mw * 0.5, base],
  ];
  const m: Poly = [...harmonic(ctrl, seed + 50, 2.5, 55, 16, 3), [apex[0] + mw * 0.5, base + 12], [apex[0] - mw * 0.5, base + 12]];
  // Mini window per bible roles: halo em-400, frame em-300, core em-200, mullion em-700
  const winW = 44, winH = 60, winBase = win[1] + 30;
  const winHole = arch(r, win[0], winBase, winW, winH, 0.35);
  const winHalo = arch(r, win[0], winBase + 4, winW + 10, winH + 10, 0.4);
  const winCore = arch(r, win[0], winBase - 4, winW * 0.58, winH * 0.72, 0.3);
  const winMullion = union(
    rect(win[0] - 0.9, win[1] - winH * 0.42, 1.8, winH * 0.92),
    rect(win[0] - winW * 0.44, win[1] - 0.9, winW * 0.88, 1.8),
  );
  // Ember light behind the window cutout
  out.push(plain(winHalo, C.windowHalo, 0.48), plain(winHole, C.windowFrame), plain(winCore, C.windowCore));

  // 3 stacked graphite mountain tiers (fold-near -> fold-mid-2 -> fold-mid) with window cut out
  const fills = [C.foldNear, C.foldMid2, C.foldMid];
  fills.forEach((f, i) => {
    out.push(sheet(i ? offset(m, -i * 4.5) : m, f, {
      holes: [winHole],
      shadow: { dx: 2, dy: 3, blur: i ? 2 : 4, opacity: i ? 0.28 : 0.4, color: C.shadow },
      edge: { light: [-0.4, -0.9], width: 1.3, color: mix(f, C.rimPaper, 0.42) },
      inner: i === 0 ? { blur: 3, opacity: 0.3, color: C.shadow } : undefined,
    }));
  });
  // 6 tone-on-tone graphite strata bands inside mountain
  const mIn = offset(m, -8);
  const bands = strata(r, { x0: apex[0] - mw / 2, x1: apex[0] + mw / 2, y: apex[1] + mh * 0.2, base: base + 10, bands: 6 });
  bands.forEach((b, i) => {
    const s = difference(intersect(b, mIn), offset(winHole, 3));
    if (s.length) out.push(plain(s, mix(C.foldNear, C.foldMid, i / 6), 0.55));
  });
  // Subtle ember mullion inside the open window
  out.push(plain(intersect(winMullion, winHole), C.windowMullion, 0.72));

  // 12 tiny dark graphite windows (2.5-4.5 px, varied sizes & gaps, keeping ember strictly on the mini window)
  const wins: Poly[] = [];
  for (let i = 0, tries = 0; i < 12 && tries < 400; tries++) {
    const x = apex[0] + r.range(-mw * 0.36, mw * 0.36), y = apex[1] + mh * r.range(0.32, 0.88);
    if (Math.hypot(x - win[0], y - win[1]) < 38) continue;
    const ww = r() < 0.2 ? r.range(4.2, 5.2) : r.range(2.6, 3.8);
    wins.push(arch(r, x, y + 2, ww, ww * r.range(1.3, 1.7), 0.2));
    i++;
  }
  if (wins.length) out.push(plain(intersect(union(...wins), mIn), C.foldInk, 0.85));

  // Foreground harmonic ground strip clipped inside fold-1's aperture so fold-1's bottom lantern dots show pale paper!
  const gRaw = ridgeH(apex[0] - 135, apex[0] + 135, base - 2, base + 92, 7, 85, seed + 7, 4);
  const gTop = topOf(gRaw);
  const gClip = intersect(gRaw, offset(hole0, 12));
  out.push(sheet(gClip, C.foldNear, {
    shadow: { dx: 0, dy: -2, blur: 3, opacity: 0.3, color: C.shadow },
    edge: { light: [0, -1], width: 1.2, color: mix(C.foldNear, C.rimPaper, 0.38) },
  }));
  const tp: Shape[] = [];
  const clusters = [apex[0] - 96, apex[0] - 58, apex[0] + 54, apex[0] + 90];
  for (const cx0 of clusters) {
    const n = r.int(1, 3);
    let prevH = 0;
    for (let j = 0; j < n; j++) {
      let hh = r.range(13, 27);
      if (prevH && Math.abs(hh - prevH) / prevH < 0.16) hh = prevH > 20 ? prevH * 0.72 : prevH * 1.28;
      prevH = hh;
      const px = cx0 + j * r.range(7, 11);
      tp.push(pine(r, px, gTop(px) + 3, hh));
    }
  }
  const miniTower = structure(r, "tower", apex[0] + 44, gTop(apex[0] + 44) + 2, 0.16);
  out.push(plain(intersect(union(...tp, miniTower.body), offset(hole0, 12)), C.foldNear));
  return layer(id, 1, ...out);
}

/* ---------- creases (composer anchor: 9 fold relief strips, no dark lines, same alpha box as v2) ---------- */
function creasesLayer(id: string, c: Cfg, holes: Shape[]): Layer {
  const r = R(600 + c.seed);
  // 9 radial angles with varied gaps (no two adjacent gaps within 10%), spanning all 4 quadrants so alpha box matches v2
  const degs = c.portrait
    ? [12, 54, 86, 134, 168, 214, 252, 296, 338]
    : [8, 46, 94, 132, 178, 212, 260, 298, 336];
  const litHalfs: Poly[] = [], darkHalfs: Poly[] = [];
  const innerClip = offset(holes[0]!, 4);
  for (let i = 0; i < degs.length; i++) {
    const a = ((degs[i]! + r.range(-5, 5)) * Math.PI) / 180;
    const len = 660, ax = Math.cos(a), ay = Math.sin(a);
    // Pick consistent light-facing normal side (positive dot with upper-left [-0.55, -0.83])
    const sgn = -ay * -0.55 + ax * -0.83 >= 0 ? 1 : -1;
    const nx = -ay * sgn, ny = ax * sgn;
    const hw = r.range(3.0, 5.0); // total relief strip width 6-10 px
    const p0: Pt = [c.cx + ax * 40, c.cy + ay * 40];
    const p1: Pt = [c.cx + ax * len, c.cy + ay * len];
    litHalfs.push([p0, p1, [p1[0] + nx * hw, p1[1] + ny * hw], [p0[0] + nx * hw, p0[1] + ny * hw]]);
    darkHalfs.push([p0, [p0[0] - nx * hw, p0[1] - ny * hw], [p1[0] - nx * hw, p1[1] - ny * hw], p1]);
  }
  const litU = union(...litHalfs), darkU = union(...darkHalfs);
  // Clip each strip segment to its fold ring (fold-1..6) and colour with that ring's fill +- 1 step (no dark lines)
  const frags: Frag[] = [];
  for (let k = 1; k <= 6; k++) {
    const ringInner = k === 1 ? innerClip : holes[k - 1]!;
    const ring = difference(holes[k]!, ringInner);
    const baseFill = FOLD_FILL[k - 1]!;
    const lighterStep = k > 1 ? FOLD_FILL[k - 2]! : C.paper;
    const darkerStep = FOLD_FILL[k]!;
    const litFill = mix(baseFill, lighterStep, 0.55);
    const shadeFill = mix(baseFill, darkerStep, 0.55);
    const lPart = intersect(litU, ring);
    const dPart = intersect(darkU, ring);
    if (dPart.length) frags.push(plain(dPart, shadeFill, 0.75));
    if (lPart.length) frags.push(plain(lPart, litFill, 0.75));
  }
  return layer(id, 10, ...frags);
}

/* ---------- shafts (static, leads eye to mini window, opacity 0.12-0.2, clear of calm zone) ---------- */
function shaftsLayer(id: string, c: Cfg, angles: number[], len: number, ops: number[]): Layer {
  return layer(id, 11, ...angles.map((a, i) => shaft(c.cx, c.cy, 24, 116, len, a, C.rimPaper, ops[i]!)));
}

/* ---------- gates: pilot G4 dressing as loose sheets + folded corners of different sizes ---------- */
function cross(poly: Poly, axis: 0 | 1, cc: number): number[] {
  const o = axis === 1 ? 0 : 1, out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!, a1 = a[axis], b1 = b[axis];
    if ((a1 <= cc && b1 > cc) || (b1 <= cc && a1 > cc)) out.push(a[o] + ((b[o] - a[o]) * (cc - a1)) / (b1 - a1));
  }
  return out;
}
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
      const hh = r.range(18, 28);
      out.push({ a: y, b: Math.min(hi, y + hh), p: p + ((q - p) * k) / 4 });
      y += hh;
    }
    p = q;
  }
  out[out.length - 1]!.b = hi;
  return out;
}
type GateCfg = {
  sfx: string; y0: number; y1: number; a: number; amp: number; D: number; shift: number;
  bleedL: number; bleedR: number; seed: number; calmR: boolean;
  corners: [number, number][]; // [y, size] of folded corners (different sizes)
};
function gateLayers(g: GateCfg, ids: [string, string]) {
  const rs = R(g.seed), segs = phaseSegs(rs, g.y0, g.y1, 100, 185);
  const rawPts: Pt[] = [];
  for (const s of segs) {
    const n = Math.max(1, Math.round((s.b - s.a) / 28));
    for (let i = 0; i <= n; i++) rawPts.push([g.a + g.amp * s.p, s.a + ((s.b - s.a) * i) / n]);
  }
  // Harmonic micro-edge (bible 3.2 gate band: A0 4-6, L0 60-90), clamped to [a, a + amp]
  const prof = harmonic(rawPts, g.seed + 500, 5, 76, 30, 8)
    .map(([x, y]) => [Math.min(g.a + g.amp, Math.max(g.a, x)), y] as Pt);
  const profR = prof.map(([x, y]) => [x + g.D, y] as Pt);
  const polyL: Poly = [[g.bleedL, g.y0], ...prof, [g.bleedL, g.y1]];
  const polyR: Poly = [[g.bleedR, g.y0], ...profR, [g.bleedR, g.y1]];
  const edgeX = (poly: Poly, yy: number, left: boolean) => {
    const xs = cross(poly, 1, yy);
    return left ? Math.max(...xs) : Math.min(...xs);
  };

  const build = (left: boolean, polyBase: Poly, pts: Pt[], seed: number): Layer => {
    const r = R(seed), sgn = left ? 1 : -1, lx = left ? 1 : -1;
    const isCalm = left || g.calmR;
    // Brief: Gate tiers: gr-950, gr-900, mix(gr-900, gr-800, .5), rim toward gr-600
    const fillsG = [C.gateDeep, C.gate, cm("gr-900", "gr-800", 0.5)];
    const rm = isCalm ? 0.25 : 0.5;
    const gatePaper = (s: Poly | Shape, fill: string, off = 14, blur = 18, op = 0.45, rw = 2.5, inner = true) => sheet(s, fill, {
      shadow: { dx: -lx * off, dy: 4, blur, opacity: op, color: C.shadow },
      edge: { light: [lx, -0.3], width: rw, color: mix(fill, C.rimGate, rm) },
      inner: inner ? { blur: 9, opacity: 0.36, color: C.shadow } : undefined,
    });

    // Edge dressing (bible G4): >= 8 varied details along steps (tabs, ferns, pines, ruin fragments, roots, vines)
    const edge: Shape[] = [];
    segs.forEach((s, i) => {
      const nxt = segs[i + 1];
      if (!nxt) return;
      const va = g.a + g.amp * s.p + (left ? 0 : g.D);
      const vb = g.a + g.amp * nxt.p + (left ? 0 : g.D);
      const u = s.b, cx = (va + vb) / 2, up = left ? vb > va : vb < va;
      if (up) {
        const t = r();
        if (t < 0.28) edge.push(fern(r, cx, u, r.range(22, 42), sgn * r.range(0.3, 0.85)));
        else if (t < 0.52) edge.push(column(r, cx, u, 13, r.range(26, 48), true));
        else if (t < 0.78) edge.push(pine(r, cx, u, r.range(34, 58)));
        else { const q = ruinWall(r, cx - 22, u + 1, 44, 30); edge.push(difference(q.body, ...q.holes)); }
      } else {
        edge.push(roots(r, cx, u - 2, 18, r.range(42, 104), 3, 1), vine(r, cx, u - 2, r.range(36, 88), 8));
      }
    });
    // Additional varied loose-sheet paper tabs along the inner edge (never uniform)
    for (let i = 0; i < pts.length; i += 6) {
      const [v, u] = pts[i]!, t = r();
      if (t < 0.35) {
        const len = r.range(12, 28), h = r.range(22, 46);
        edge.push(union([[v - sgn * 3, u - h * 0.5], [v + sgn * len, u + r.range(-h * 0.2, h * 0.2)], [v - sgn * 3, u + h * 0.5]] as Poly));
      } else if (t < 0.65) {
        edge.push(vine(r, v - sgn * 2, u, r.range(40, 100), 9));
      } else {
        edge.push(fern(r, v - sgn * 3, u, r.range(24, 44), sgn * r.range(0.35, 0.9)));
      }
    }
    const body = union(polyBase, ...edge);
    const frags: Frag[] = [];
    // 3 stacked tiers, 16 px inset (bible G4)
    fillsG.forEach((f, i) => {
      const s = i ? offset(body, -16 * i) : body;
      frags.push(gatePaper(s, f, i ? 9 : 22, i ? 13 : 26, i ? 0.44 : 0.55, 3, true));
    });

    // Interior G4 dressing inside offset(poly, -34): loose-sheet strata, ruin walls, trunks, pines, scattered windows (all C2)
    const inner = offset(polyBase, -34);
    const xa = left ? g.bleedL : Math.min(...pts.map((p) => p[0])) - 10;
    const xb = left ? Math.max(...pts.map((p) => p[0])) + 10 : g.bleedR;
    const nb = g.sfx ? 12 : 9;
    const sheetBands = strata(r, { x0: xa, x1: xb, y: -40, base: g.y1 + 20, bands: nb });
    sheetBands.forEach((s, i) => {
      const clipped = intersect(s, inner);
      if (!clipped.length) return;
      const f = mix(C.gateDeep, C.gate, 0.2 + 0.6 * (((i * 5) % 7) / 7));
      frags.push(sheet(clipped, f, {
        shadow: { dx: -lx * 4, dy: 7, blur: 9, opacity: 0.35, color: C.shadow },
        edge: { light: [lx, -0.35], width: 2, color: mix(f, C.rimGate, rm * 0.6) },
      }));
    });
    // Overlapping loose paper sheets sliding in from outer edge at varied depths
    const ySpan = g.y1 - g.y0;
    for (let i = 0; i < 6; i++) {
      const yc = g.y0 + ((i + r.range(0.18, 0.82)) * ySpan) / 6;
      const hh = (ySpan / 6) * r.range(0.28, 0.44), reach = r.range(52, 260);
      const x0 = left ? g.bleedL : g.bleedR, ex = edgeX(polyBase, yc, left) - sgn * reach;
      const stPoly = cut(left ? [[x0, yc - hh], [ex, yc - hh], [ex, yc + hh], [x0, yc + hh]] : [[ex, yc - hh], [x0, yc - hh], [x0, yc + hh], [ex, yc + hh]], r, 2.5, 40);
      const clipped = intersect(stPoly, inner);
      if (!clipped.length) continue;
      const f = i % 2 === 0 ? C.gate : cm("gr-900", "gr-800", 0.35);
      frags.push(sheet(clipped, f, {
        shadow: { dx: -lx * 4, dy: 6, blur: 8, opacity: 0.38, color: C.shadow },
        edge: { light: [lx, -0.3], width: 1.8, color: mix(f, C.rimGate, rm * 0.65) },
      }));
    }
    // Ruin wall fragments, trunks, pines, and scattered tiny windows (4-11 px), all C2
    const walls: Shape[] = [], wh: Poly[] = [];
    for (let i = 1; i < nb; i += 2) {
      const by = -20 + ((g.y1 + 60) * i) / nb * 0.92;
      for (let x = xa + r.range(10, 80); x < xb - 110; x += r.range(160, 270)) {
        const q = ruinWall(r, x, by, r.range(95, 175), r.range(32, 64));
        walls.push(q.body);
        wh.push(...q.holes);
      }
    }
    if (walls.length) {
      frags.push(sheet(intersect(union(...walls), inner), cm("gr-950", "gr-900", 0.55), {
        holes: wh, shadow: { dx: -lx * 4, dy: 5, blur: 8, opacity: 0.35, color: C.shadow },
        edge: { light: [lx, -0.3], width: 1.6, color: mix(C.gate, C.rimGate, rm * 0.5) },
      }));
    }
    const trunks: Poly[] = [];
    for (let x = xa + 40; x < xb - 40; x += r.range(100, 175)) {
      const w0 = r.range(20, 36), top = r.range(-40, 240), tw = w0 * 0.55;
      trunks.push(cut([[x - w0, g.y1 + 20], [x - tw, top], [x + tw, top], [x + w0, g.y1 + 20]], r, 1.5, 50));
    }
    if (trunks.length) frags.push(plain(intersect(union(...trunks), inner), cm("gr-950", "gr-900", 0.3)));
    const pines = scatter(r, { x0: xa, y0: 100, x1: xb, y1: g.y1 }, g.sfx ? 36 : 28, (x, y) => pine(r, x, y, r.range(130, 240)), 78);
    frags.push(plain(intersect(pines, inner), cm("gr-900", "gr-950", 0.35)));
    const wn: Poly[] = [];
    for (let i = 0; i < 65; i++) {
      const ww = r() < 0.2 ? r.range(8, 11) : r.range(4, 7.5);
      wn.push(arch(r, r.range(xa + 20, xb - 20), r.range(60, g.y1 - 40), ww, ww * r.range(1.4, 1.8), 0.25));
    }
    frags.push(plain(intersect(union(...wn), inner), cm("gr-950", "gr-900", 0.14)));

    // Folded paper corners (dog-ears) of DIFFERENT sizes folded back over the loose sheet (no dark drawn line)
    const revFill = isCalm ? cm("gr-900", "gr-800", 0.7) : C.foldInk;
    g.corners.forEach(([yy, baseSz], idx) => {
      const ex = edgeX(polyBase, yy, left);
      const sz = baseSz * (left ? 1 : 0.78 + 0.36 * (idx % 2));
      const skew = idx % 2 === 0 ? 0.14 : -0.16;
      // Dog-ear triangle folded inward onto the gate sheet, catching light on its bent fold edge
      const ear: Poly = [
        [ex - sgn * 4, yy - sz * 0.42],
        [ex - sgn * sz * 0.72, yy + sz * skew],
        [ex - sgn * 4, yy + sz * 0.52],
      ];
      frags.push(sheet(ear, revFill, {
        shadow: { dx: -lx * 6, dy: 7, blur: 10, opacity: 0.5, color: C.shadow },
        edge: { light: [lx, -0.45], width: 2.0, color: mix(revFill, C.rimGate, rm) },
        inner: { blur: 4, opacity: 0.25, color: C.shadow },
      }));
    });
    return layer(left ? ids[0] : ids[1], left ? 14 : 15, ...frags);
  };

  const gl = build(true, polyL, prof, g.seed + 1);
  const gr = build(false, polyR, profR, g.seed + 2);
  let minOv = 1e9;
  for (let yy = g.y0 + 1; yy < g.y1; yy += 1.5) {
    const l = Math.max(...cross(polyL, 1, yy)), rr = Math.min(...cross(polyR, 1, yy));
    minOv = Math.min(minOv, l + g.shift - (rr - g.shift));
  }
  let sl = 0, sr = 0, n = 0, rl: [number, number] = [1e9, -1e9], rrg: [number, number] = [1e9, -1e9];
  const cw = g.sfx ? PW : W, ch = g.sfx ? PH : H;
  for (let yy = 0; yy < ch; yy += 6) {
    const l = Math.max(...cross(polyL, 1, yy + 0.3)), rr = Math.min(...cross(polyR, 1, yy + 0.3));
    sl += l; sr += cw - rr; n++;
    rl = [Math.min(rl[0], l), Math.max(rl[1], l)];
    rrg = [Math.min(rrg[0], rr), Math.max(rrg[1], rr)];
  }
  return { gl, gr, minOv, cover: (sl + sr) / n / cw, coverL: sl / n / cw, coverR: sr / n / cw, restL: rl, restR: rrg };
}

/* ---------- compositions ---------- */
const D: Cfg = {
  sfx: "", W, H, cx: 1260, cy: 520, seed: 0, portrait: false,
  hs: [[105, 135], [150, 190], [195, 245], [240, 300], [285, 355], [330, 410], [380, 470]],
  skip: (x) => x < 900,
};
const PC: Cfg = {
  sfx: "-p", W: PW, H: PH, cx: 540, cy: 680, seed: 1000, portrait: true,
  hs: [[120, 104], [170, 146], [220, 188], [270, 230], [320, 272], [370, 315], [420, 360]],
  skip: (_x, y) => y > 1050,
};

function foldLayers(c: Cfg): { layers: Layer[]; holes: Shape[] } {
  const holes = [1, 2, 3, 4, 5, 6, 7].map((k) => holeOf(c, k));
  const layers: Layer[] = [];
  for (let k = 1; k <= 7; k++) {
    const extra = k === 7 ? (echoU: Shape, holeOff: Shape) => {
      const bx = c.W * 0.08, by = c.H * 0.08;
      const outside = [
        rect(-5000, -5000, 5000 - bx, 10000),
        rect(c.W + bx, -5000, 5000, 10000),
        rect(-5000, -5000, 10000, 5000 - by),
        rect(-5000, c.H + by, 10000, 5000),
      ];
      const clip = (s: Shape) => (echoU.length ? difference(s, holeOff, echoU, ...outside) : difference(s, holeOff, ...outside));
      const sc: CalmCfg = c.portrait
        ? {
          x0: -86, x1: 1166,
          // Moon disc in the quiet top band above fold-7-p hole, clear of gates and outside the portrait notes bed (y 1100-1860)
          moon: [330, 125, 48],
          clouds: [[180, 1135, 250, 54], [580, 1175, 210, 48], [910, 1130, 260, 56], [290, 1320, 190, 44], [830, 1300, 210, 48]],
          ridgeF: [1345, 78], ridgeA: [1475, 92], ridgeB: [1680, 56], hillsY: 1850,
          mtn: { cx: 650, base: 1805, w: 560, h: 300 },
          stars: { x0: 40, y0: 40, x1: 1040, y1: 1290, n: 28 },
        }
        : {
          x0: -154, x1: 2074,
          // Moon disc in brief's approved outer calm pocket (x 600-780, y 160-260, fold-deep)
          moon: [675, 212, 54],
          clouds: [[320, 135, 265, 56], [790, 105, 195, 44], [430, 325, 230, 50], [1760, 140, 240, 52], [1720, 1025, 245, 54]],
          ridgeF: [425, 72], ridgeA: [645, 105], ridgeB: [880, 62], hillsY: 1012,
          mtn: { cx: 455, base: 920, w: 630, h: 300 },
          stars: { x0: -120, y0: -50, x1: 860, y1: 360, n: 32 },
        };
      const out = calmScene(c, sc, clip);
      if (c.portrait) {
        // Top strip above fold-7-p hole: quiet harmonic ridge + pine clusters so it is never a flat slab
        const r = R(900);
        const tp = ridgeH(-86, 1166, 230, 440, 44, 380, 7771, 10);
        const tpTop = topOf(tp);
        out.push(sheet(clip(toShape(tp)), MID7, {
          shadow: { dx: 3, dy: 5, blur: 6, opacity: 0.24, color: C.shadow },
          edge: { light: [0, -1], width: 1.5, color: mix(MID7, C.rimCalm, 0.22) },
        }));
        const ps: Shape[] = [];
        let x = -40;
        while (x < 1120) {
          const n = r.int(1, 5);
          let prevH = 0;
          for (let i = 0; i < n && x < 1120; i++) {
            let h = r.range(26, 54);
            if (prevH && Math.abs(h - prevH) / prevH < 0.16) h = prevH > 40 ? prevH * 0.72 : prevH * 1.28;
            prevH = h;
            ps.push(pine(r, x, tpTop(x) + 5, h));
            x += r.range(12, 22);
          }
          x += r.range(52, 120);
        }
        if (ps.length) out.push(plain(clip(union(...ps)), C.foldInk));
      }
      return out;
    } : undefined;
    layers.push(layer(`fold-${k}${c.sfx}`, 2 + k, ...foldFrags(c, k, holes[k - 1]!, extra)));
  }
  return { layers, holes };
}

const fD = foldLayers(D), fP = foldLayers(PC);
const gateD = gateLayers({
  sfx: "", y0: -60, y1: 1140, a: 250, amp: 80, D: 1314, shift: 700, bleedL: -800, bleedR: 2720,
  seed: 14, calmR: false, corners: [[280, 62], [790, 112]],
}, ["gate-l", "gate-r"]);
const gateP = gateLayers({
  sfx: "-p", y0: -60, y1: 1980, a: 110, amp: 80, D: 835, shift: 460, bleedL: -560, bleedR: 1640,
  seed: 24, calmR: true, corners: [[340, 58], [1380, 108]],
}, ["gate-l-p", "gate-r-p"]);

const mmD = miniMountain("mini-mountain", D, fD.holes[0]!, [1260, 420], 170, 190, [1270, 500], 71);
const mmP = miniMountain("mini-mountain-p", PC, fP.holes[0]!, [540, 600], 150, 170, [548, 660], 72);
const miniGlow = layer("mini-glow", 2, glow(1270, 500, 160, C.windowHalo, { opacity: 0.5, core: C.windowCore }));

// 14 layers per composition (mist and paper-dust cut per Direction C)
const all: Layer[] = [
  paperLayer("paper", D, 61), mmD, miniGlow, ...fD.layers, creasesLayer("creases", D, fD.holes),
  shaftsLayer("shafts", D, [172, 140, 112, 82, 52], 560, [0.16, 0.18, 0.13, 0.2, 0.15]),
  gateD.gl, gateD.gr,
  paperLayer("paper-p", PC, 62), mmP, ...fP.layers, creasesLayer("creases-p", PC, fP.holes),
  shaftsLayer("shafts-p", PC, [178, 142, -142, 98, -98], 470, [0.16, 0.18, 0.13, 0.2, 0.15]),
  gateP.gl, gateP.gr,
];

const BAKE: Record<string, [number, number]> = {
  paper: [0.5, 50], "paper-p": [0.5, 50],
  "mini-mountain": [1, 65], "mini-mountain-p": [1, 65],
  "mini-glow": [0.5, 45],
  "fold-1": [0.48, 42], "fold-2": [0.48, 42], "fold-3": [0.46, 40],
  "fold-4": [0.45, 40], "fold-5": [0.44, 38], "fold-6": [0.44, 38], "fold-7": [0.44, 38],
  creases: [0.4, 38], shafts: [0.32, 35],
  "gate-l": [0.38, 38], "gate-r": [0.38, 38],
};
for (const k of ["paper", "mini-mountain", "fold-1", "fold-2", "fold-3", "fold-4", "fold-5", "fold-6", "fold-7", "creases", "shafts", "gate-l", "gate-r"]) {
  BAKE[k + "-p"] = BAKE[k + "-p"] ?? BAKE[k]!;
}

const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [scale, quality] = BAKE[l.id] ?? [1, 60];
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
const dIds = ["paper", "mini-mountain", "mini-glow", ...[1, 2, 3, 4, 5, 6, 7].map((k) => `fold-${k}`), "creases", "shafts", "gate-l", "gate-r"];
const pIds = ["paper-p", "mini-mountain-p", "mini-glow", ...[1, 2, 3, 4, 5, 6, 7].map((k) => `fold-${k}-p`), "creases-p", "shafts-p", "gate-l-p", "gate-r-p"];
const place = { "mini-glow": { x: 548 - 1270, y: 660 - 500 } };
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(W, H, dIds), portrait: compose(PW, PH, pIds, place) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop");
await composite(SLUG, "portrait");

// ---------- checks ----------
const mp = (ids: string[]) => ids.reduce((n, id) => { const b = baked.get(id)!; return n + (b.w * b.h * BAKE[id]![0] ** 2) / 1e6; }, 0);
console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, "(KB", Math.round(total / 1024) + ") budget 450 KB");
console.log("decoded MP desktop", mp(dIds).toFixed(1), "portrait", mp(pIds).toFixed(1));
console.log("desktop gates: rest edge L", gateD.restL.map(Math.round), "R", gateD.restR.map(Math.round), "closed min overlap", gateD.minOv.toFixed(1), "cover L/R/total %", (gateD.coverL * 100).toFixed(1), (gateD.coverR * 100).toFixed(1), (gateD.cover * 100).toFixed(1));
console.log("portrait gates: rest edge L", gateP.restL.map(Math.round), "R", gateP.restR.map(Math.round), "closed min overlap", gateP.minOv.toFixed(1), "cover L/R/total %", (gateP.coverL * 100).toFixed(1), (gateP.coverR * 100).toFixed(1), (gateP.cover * 100).toFixed(1));
if (gateD.minOv < 80 || gateP.minOv < 80) throw new Error("gate closed overlap < 80");
for (const [id, b] of baked) console.log(" ", id.padEnd(18), String(b.bytes).padStart(7), `${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)}`);
