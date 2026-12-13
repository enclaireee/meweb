// b6-lantern-vault, Direction C "Section A-A": dark ember cathedral void lit only by paper lanterns,
// an inverted city of varied structures hanging from the ceiling, chained bridge, graphite foreshadow arch.
// Run: npx tsx art/b6-lantern-vault/build.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT, STRUCT_KINDS, arch, bakeLayer, bounds, bridge, column, composite, crystal, cut, difference, ellipse,
  fern, glow, harmonic, interp, intersect, layer, mist, mix, offset, rect, ridgeH, rng, roots, ruinWall,
  sheet, stairs, stalactites, strata, structure, structures, toShape, union, vine,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape, type StructKind,
} from "../lib/index.ts";

const SLUG = "b6-lantern-vault";

// Direction C ember tokens (+ graphite gr-300/gr-600 ONLY for the exit arch foreshadow to b7).
const TOK: Palette = {
  "gr-600": "#36424d", "gr-300": "#a3adb7",
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412",
  "em-600": "#883318", "em-500": "#b0461f", "em-400": "#d8683a", "em-300": "#ee9a66",
  "em-200": "#f7c7a4", "em-100": "#fce8d8",
  "sh-em": "#0d0402",
};
const tm = (a: string, b: string, t: number) => mix(TOK[a]!, TOK[b]!, t);

// Brief palette mapping (build P key -> Direction C token)
const P: Palette = {
  void: TOK["em-950"]!,
  "vault-far": TOK["em-900"]!,
  "vault-far-2": tm("em-900", "em-800", 0.5),
  "vault-mid": TOK["em-800"]!,
  "vault-mid-2": tm("em-800", "em-700", 0.5),
  "vault-near": tm("em-950", "em-900", 0.5),
  chain: TOK["em-700"]!,
  gate: TOK["em-950"]!,
  "rim-lantern": TOK["em-500"]!,
  "rim-gate": TOK["em-600"]!,
  "lantern-deep": TOK["em-500"]!,
  "lantern-body": TOK["em-300"]!,
  "lantern-hot": TOK["em-200"]!,
  lamp: TOK["em-400"]!,
  "lamp-core": TOK["em-100"]!,
  "dust-warm": TOK["em-300"]!,
  "unlit-body": TOK["em-800"]!,
  "unlit-ring": TOK["em-900"]!,
  "foreshadow-open": TOK["gr-300"]!,
  "foreshadow-peak": TOK["gr-600"]!,
  shadow: TOK["sh-em"]!,
};
const cn = (a: string, b: string, t: number) => mix(P[a]!, P[b]!, t);

const W = 1920, H = 1080, PW = 1080, PH = 1920;
const R = (n: number) => rng(60600 + n);

/* ---------- paper / band helpers (art bible v3 s3.2) ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;

const BIG = rect(-5000, -5000, 12000, 12000);
/** Mirror about horizontal line y0 (hangs things from the ceiling); ring order restored for clipper. */
const flipY = (s: Poly | Shape, y0: number): Shape => toShape(s).map((ring) => ring.map(([x, y]) => [x, 2 * y0 - y] as Pt).reverse());
const rotRect = (cx: number, cy: number, w: number, h: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
};

type PaperOpts = {
  holes?: (Poly | Shape)[];
  rm?: number;
  rimColor?: string;
  light?: Pt;
  opacity?: number;
  noRim?: boolean;
  shadow?: false | { dx?: number; dy?: number; blur?: number; opacity?: number };
  noInner?: boolean;
};

function paper(shape: Poly | Shape, fill: string, b: Band, src: Pt, o: PaperOpts = {}): Frag {
  const bb = bounds(shape);
  let lx = o.light ? o.light[0] : src[0] - (bb.x0 + bb.x1) / 2;
  let ly = o.light ? o.light[1] : src[1] - (bb.y0 + bb.y1) / 2;
  const d = Math.hypot(lx, ly) || 1;
  lx /= d;
  ly /= d;
  const rimT = o.rimColor ?? P["rim-lantern"]!;
  return sheet(shape, fill, {
    holes: o.holes,
    opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, rimT, o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow } : undefined,
  });
}

/** Stacked sheets clipped to `clip`, each tier inset by `i * inset`, fills[0] outermost. */
function tiers(outline: Poly | Shape, clip: Poly | Shape, fills: string[], inset: number, b: Band, src: Pt, o: PaperOpts = {}): Frag[] {
  const base = union(outline), out: Frag[] = [];
  fills.forEach((f, i) => {
    const s = intersect(i ? offset(base, -inset * i) : base, clip);
    if (!s.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(s, f, bb, src, o));
  });
  return out;
}

const plain = (shape: Poly | Shape, fill: string, opacity?: number) => sheet(shape, fill, { shadow: false, opacity });

/** Chain as a thin stem with bead links. */
function chain(x: number, y0: number, y1: number, w: number, linkPitch = 4.6): Shape {
  if (y1 <= y0 + 2) return [];
  const out: Shape = [rect(x - w * 0.3, y0, w * 0.6, y1 - y0)], pitch = w * linkPitch;
  for (let y = y0 + pitch; y < y1 - pitch / 2; y += pitch) out.push(rect(x - w * 0.55, y - w * 1.0, w * 1.1, w * 2.0));
  return out;
}

/** Clean slender hanging string (for mid lanterns where brief specifies 1.5 px strings). */
function hangString(x: number, y0: number, y1: number, w = 1.6): Poly[] {
  return y1 <= y0 + 2 ? [] : [rect(x - w / 2, y0, w, y1 - y0)];
}

/** Harmonic stepped underside/terrace profile (D12). dir 1 grows up from floor base; dir -1 hangs from ceiling base. */
function steppedHarmonic(r: Rng, prof: (x: number) => number, x0: number, x1: number, base: number, amp: number, dir: 1 | -1, seed: number) {
  const raw: Pt[] = [], st: { a: number; b: number; y: number }[] = [];
  let x = x0;
  while (x < x1) {
    const b = Math.min(x1, x + r.range(54, 130));
    const y = prof((x + b) / 2) + r.range(-amp, amp);
    raw.push([x, y], [b, y]);
    st.push({ a: x, b, y });
    x = b;
  }
  const edge = harmonic(raw, seed, dir === 1 ? 7 : 5, 170, 0, 8);
  const poly: Poly = dir === 1 ? [...edge, [x1, base], [x0, base]] : [[x0, base], ...edge, [x1, base]];
  return { poly, top: (xx: number) => (st.find((s) => xx >= s.a && xx <= s.b) ?? st[st.length - 1]!).y };
}

/* ---------- multi-form paper lanterns (>= 4 distinct silhouettes: h/w 0.8, 1.2, 1.6, 2.0) ---------- */
type LanternForm = 0 | 1 | 2 | 3; // 0: squat drum (0.8), 1: globe (1.2), 2: tall ovoid (1.6), 3: spindle-hex (2.0)
const FORM_SPECS: Record<LanternForm, { hw: number; slits: number }> = {
  0: { hw: 0.8, slits: 3 },
  1: { hw: 1.2, slits: 4 },
  2: { hw: 1.6, slits: 5 },
  3: { hw: 2.0, slits: 6 },
};

function lanternPoly(cx: number, cy: number, rx: number, ry: number, form: LanternForm, hi: boolean): Poly {
  const n = hi ? 24 : 14;
  if (form === 0) {
    // Squat drum: flattened top/bottom with full curved belly
    const pts: Poly = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 0.78);
      const sy = Math.sign(s) * Math.pow(Math.abs(s), 0.86);
      pts.push([cx + sx * rx, cy + sy * ry]);
    }
    return pts;
  }
  if (form === 2) {
    // Tall slender pagoda-ovoid: wider upper shoulder, gently tapered lower waist
    const pts: Poly = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const taper = 1 - 0.14 * s;
      pts.push([cx + c * rx * taper, cy + s * ry]);
    }
    return pts;
  }
  if (form === 3) {
    // Elongated faceted hex-spindle lantern (h/w = 2.0)
    return [
      [cx, cy - ry],
      [cx + rx * 0.72, cy - ry * 0.62],
      [cx + rx, cy - ry * 0.1],
      [cx + rx * 0.86, cy + ry * 0.56],
      [cx + rx * 0.42, cy + ry * 0.92],
      [cx, cy + ry],
      [cx - rx * 0.42, cy + ry * 0.92],
      [cx - rx * 0.86, cy + ry * 0.56],
      [cx - rx, cy - ry * 0.1],
      [cx - rx * 0.72, cy - ry * 0.62],
    ];
  }
  return ellipse(cx, cy, rx, ry, n);
}

type LanternParts = {
  deep: Poly;
  body: Poly;
  hot: Shape;
  core: Poly;
  ribHoles: Poly[];
  bodyHoles: Poly[];
  cap: Poly[];
  tass: Poly[];
  rx: number;
  ry: number;
  topY: number;
};

function makeLantern(r: Rng, x: number, y: number, rad: number, form: LanternForm, hi = false): LanternParts {
  const spec = FORM_SPECS[form];
  // Scale rx, ry so area stays visually balanced with `rad` while achieving exact h/w ratio.
  const kArea = Math.sqrt(1.2 / spec.hw);
  const rx = rad * 0.82 * kArea;
  const ry = rx * spec.hw;
  const deep = cut(lanternPoly(x, y, rx, ry, form, hi), r, hi ? 1.0 : 0.35, hi ? 18 : 12);
  const body = lanternPoly(x, y, rx * 0.80, ry * 0.84, form, hi);
  const nSlit = spec.slits;
  const slits = Array.from({ length: nSlit }, (_, i) => {
    const t = (i + 0.5) / nSlit - 0.5;
    const hh = ry * 0.58 * Math.sqrt(Math.max(0.12, 1 - (1.9 * t) ** 2));
    return ellipse(x + t * rx * 1.15, y, Math.max(0.6, rx * 0.045), hh, 6);
  });
  const hot = difference(lanternPoly(x, y + ry * 0.02, rx * 0.54, ry * 0.62, form, hi), ...slits);
  const core = lanternPoly(x, y + ry * 0.02, rx * 0.28, ry * 0.36, form, false);

  // Outer rib cutouts and mid-tier pattern (varied by form: lattice on forms 1/3, vertical ribs/bars on 0/2)
  const ribHoles: Poly[] = hi
    ? Array.from({ length: nSlit + 2 }, (_, i) => {
        const t = (i + 0.5) / (nSlit + 2) - 0.5;
        return ellipse(x + t * rx * 1.72, y, Math.max(1, rx * 0.03), ry * 0.86 * Math.sqrt(Math.max(0.12, 1 - (1.95 * t) ** 2)), 6);
      })
    : [];

  const bodyHoles: Poly[] = [];
  if (hi) {
    if (form === 1 || form === 3) {
      // Diamond lattice pattern
      const stepX = rx * 0.28, stepY = ry * 0.26;
      for (let gx = -rx * 0.55; gx <= rx * 0.55; gx += stepX) {
        for (let gy = -ry * 0.62; gy <= ry * 0.62; gy += stepY) {
          if ((gx / (rx * 0.62)) ** 2 + (gy / (ry * 0.7)) ** 2 < 0.78) {
            bodyHoles.push(rotRect(x + gx, y + gy, Math.min(rx, ry) * 0.11, Math.min(rx, ry) * 0.11, Math.PI / 4));
          }
        }
      }
    } else {
      // Horizontal paper-rib bands + vertical slit windows
      for (let i = 0; i < nSlit; i++) {
        const t = (i + 0.5) / nSlit - 0.5;
        const hh = ry * 0.56 * Math.sqrt(Math.max(0.14, 1 - (1.85 * t) ** 2));
        bodyHoles.push(rect(x + t * rx * 1.25 - rx * 0.04, y - hh, rx * 0.08, hh * 2));
      }
    }
  }

  // Form-distinct caps and tassels
  const capW = form === 0 ? rx * 0.72 : form === 3 ? rx * 0.52 : rx * 0.60;
  const capH = Math.max(3, ry * 0.14);
  const cap: Poly[] = [
    rect(x - capW, y - ry - capH * 0.75, capW * 2, capH),
    form === 2 || form === 3
      ? [[x - capW * 0.65, y - ry - capH * 0.75], [x + capW * 0.65, y - ry - capH * 0.75], [x, y - ry - capH * 2.1]]
      : rect(x - capW * 0.45, y - ry - capH * 1.65, capW * 0.9, capH * 0.95),
  ];
  const topY = y - ry - capH * (form === 2 || form === 3 ? 2.0 : 1.6);
  const tLen = ry * (form === 0 ? 0.36 : form === 3 ? 0.52 : 0.42);
  const tw = Math.max(1.4, Math.min(rx, ry) * 0.08);
  const tass: Poly[] = [
    rect(x - capW * 0.7, y + ry - capH * 0.25, capW * 1.4, capH * 0.7),
    rect(x - tw / 2, y + ry + capH * 0.4, tw, tLen),
    ellipse(x, y + ry + capH * 0.4 + tLen, tw * 1.4, tw * 1.5, 6),
  ];
  if (form === 0) {
    tass.push(
      rect(x - rx * 0.35, y + ry + capH * 0.2, tw * 0.85, tLen * 0.65),
      rect(x + rx * 0.35 - tw * 0.85, y + ry + capH * 0.2, tw * 0.85, tLen * 0.65),
    );
  }
  return { deep, body, hot, core, ribHoles, bodyHoles, cap, tass, rx, ry, topY };
}

/** Dark unlit cage/lantern for chains-far, strings-near, gate-r (uses the 4 lantern forms). */
function unlitLantern(r: Rng, x: number, y: number, rad: number, form: LanternForm, hi = false) {
  const p = makeLantern(r, x, y, rad, form, hi);
  const n = FORM_SPECS[form].slits;
  const panes = Array.from({ length: Math.min(4, n) }, (_, i) => {
    const t = (i + 0.5) / Math.min(4, n) - 0.5;
    const hh = p.ry * 0.58 * Math.sqrt(Math.max(0.15, 1 - (1.8 * t) ** 2));
    return rect(x + t * p.rx * 1.1 - p.rx * 0.11, y - hh, p.rx * 0.22, hh * 2);
  });
  return { outer: p.deep, inner: p.body, panes, cap: p.cap, tass: p.tass, topY: p.topY, ry: p.ry };
}

/* ---------- per-composition config ---------- */
type Cfg = {
  port: boolean; sfx: "" | "-p"; W: number; H: number; seed: number; C: Pt; exit: Pt; exW: number; exH: number;
  tiers: [number, number, number, number][]; // far wall strips [y0, y1, archWMin, archWMax]
  haze: [number, number, number, number][]; // shared haze glows [x, y, r, op]
  nFar: number; farBox: [number, number, number, number];
  nMid: number; midBox: [number, number, number, number];
  jellyZone: [number, number, number, number]; // old jellyfish area filled by extra far dots + mid lanterns
  near: [number, number, number, LanternForm][]; // [x, y, rad, form]
  city: { x0: number; x1: number; depth: number; windows: number };
  deckY: number; sag: number;
  gatehouses: [number, StructKind, number, StructKind];
  pillars: { x: number; w: number }[];
  mistWarm: [number, number, number, number, number][];
  cages: [number, number, number, LanternForm][]; // [x, y, rad, form]
  ledge: "floor" | "terraces";
  sigma: [number, number];
};

// Strict calm zone checks: desktop calm x 0-864; portrait calm y 1056-1920 (no lanterns/glows below y 1000).
const litOK = (c: Cfg, x: number, y: number, pad: number) => (c.port ? y + pad <= 1015 : x - pad >= 870);
const farFromExit = (c: Cfg, x: number, y: number, d: number) => Math.hypot(x - c.exit[0], (y - c.exit[1]) * 0.8) > d;
const wt = (c: Cfg, x: number, y: number) => 0.30 + 0.70 * Math.exp(-(((x - c.C[0]) / c.sigma[0]) ** 2 + ((y - c.C[1]) / c.sigma[1]) ** 2) / 2);

function pickPts(r: Rng, c: Cfg, n: number, box: [number, number, number, number], ok: (x: number, y: number) => boolean, minD: number, seedPts: Pt[] = []): Pt[] {
  const out: Pt[] = [...seedPts];
  for (let t = 0; out.length < n && t < n * 500; t++) {
    const x = r.range(box[0], box[2]), y = r.range(box[1], box[3]);
    if (r() > wt(c, x, y) || !ok(x, y) || (minD && out.some(([a, b]) => Math.hypot(a - x, b - y) < minD))) continue;
    out.push([x, y]);
  }
  return out;
}

/** Pick varied radii and lantern forms so nearest neighbours differ in form AND size >= 15% (D11). */
function assignLanternStyles(r: Rng, pts: Pt[], rMin: number, rMax: number): { rad: number; form: LanternForm }[] {
  const out: { rad: number; form: LanternForm }[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i]!;
    // Find up to 2 nearest already-assigned lanterns
    const nearIdx = out
      .map((_, j) => ({ j, d: Math.hypot(pts[j]![0] - x, pts[j]![1] - y) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    const forbiddenForms = new Set(nearIdx.map((n) => out[n.j]!.form));
    const candidates = ([0, 1, 2, 3] as LanternForm[]).filter((f) => !forbiddenForms.has(f));
    const form = r.pick(candidates.length ? candidates : ([0, 1, 2, 3] as LanternForm[]));
    const nearestR = nearIdx[0] ? out[nearIdx[0].j]!.rad : 0;
    let rad = r.range(rMin, rMax);
    for (let t = 0; t < 16 && nearestR && Math.abs(rad - nearestR) / nearestR < 0.17; t++) {
      rad = r.range(rMin, rMax);
    }
    out.push({ rad, form });
  }
  return out;
}

/* ---------- scene builder ---------- */
function build(c: Cfg): Layer[] {
  const { W: w, H: h, sfx, C } = c;
  const L = (id: string, d: number, ...f: (Frag | Frag[])[]) => layer(id + sfx, d, ...f);
  const rs = (n: number) => R(c.seed + n);
  const canvasBox = rect(0, 0, w, h);
  const litClip = c.port ? rect(0, 0, w, 1020) : rect(866, 0, w - 866, h);
  const calmZoneBox = c.port ? rect(-200, 1056, w + 400, h - 1056 + 200) : rect(-200, -200, 864 + 200, h + 400);
  const ex = c.exit[0], ey = c.exit[1], eBase = ey + c.exH / 2;

  /* d0 void: opaque full-canvas em-950 + 3 faint warm tiers around lantern cloud, clipped cleanly out of calm zone */
  const voidR = rs(1);
  const vEllipses: [number, number, number, number][] = c.port
    ? [[540, 670, 500, 340], [540, 685, 350, 240], [540, 700, 210, 150]]
    : [[1330, 560, 455, 390], [1315, 560, 330, 275], [1300, 560, 210, 180]];
  const voidTiers = vEllipses.map(([cx, cy, rx, ry], i) => {
    const sh = intersect(intersect(cut(ellipse(cx, cy, rx, ry, 56), voidR, 3, 60), litClip), canvasBox);
    return plain(sh, mix(P.void!, P.lamp!, [0.06, 0.10, 0.14][i]!));
  });
  const voidL = L("void", 0, plain(canvasBox, P.void!), ...voidTiers);

  /* d1 vault-far: varied receding arcades (D11), blank bays + micro structures (k 0.25-0.35), converging ribs, graphite exit arch */
  const rf = rs(2), farF: Frag[] = [];
  const farClip = rect(-40, -40, w + 80, h + 80);
  const farStructs: Shape[] = [], farStructHoles: Poly[] = [];
  let kindIdx = 0;

  c.tiers.forEach(([y0, y1, wMin, wMax], k) => {
    const th = y1 - y0, baseArchY = y1 - th * 0.12;
    const holes: Poly[] = [];
    const slits: Poly[] = [];
    let x = 14 + (k % 2) * 18;
    let prevW = 0, prevGap = 0, slot = 0;

    while (x < w - 26) {
      let gap = rf.range(16, 48);
      for (let t = 0; t < 12 && prevGap && Math.abs(gap - prevGap) / prevGap < 0.14; t++) gap = rf.range(16, 48);
      let aw = rf.range(wMin, wMax);
      for (let t = 0; t < 14 && prevW && Math.abs(aw - prevW) / prevW < 0.18; t++) aw = rf.range(wMin, wMax);

      const cx = x + aw / 2;
      const nearExit = Math.abs(cx - ex) < c.exW * 0.95 && y1 > ey - c.exH * 0.68 && y0 < ey + c.exH * 0.68;

      if (!nearExit && cx + aw / 2 < w - 12) {
        if (slot % 5 === (k * 2 + 2) % 5) {
          // 1 slot in 5: blank wall bay or tiny structure (k 0.25-0.35)
          if (rf() < 0.58) {
            const kd = STRUCT_KINDS[(kindIdx++) % STRUCT_KINDS.length]!;
            const st = structure(rf, kd, x, baseArchY + 2, rf.range(0.25, 0.35));
            farStructs.push(st.body);
            farStructHoles.push(...st.holes);
          } else {
            // Quiet blank bay with 1-2 narrow lancet slits
            const sw = rf.range(4, 7);
            slits.push(arch(rf, cx, baseArchY - th * 0.12, sw, sw * 2.4, 0.2));
          }
        } else {
          const ah = Math.min(th * 0.68, Math.max(aw * 1.45, th * rf.range(0.42, 0.64)));
          holes.push(arch(rf, cx, baseArchY, aw, ah, 0.75));
        }
      }
      prevW = aw;
      prevGap = gap;
      x += aw + gap;
      slot++;
    }

    // Harmonic top edge for organic paper stone course (far band)
    const stripPoly = ridgeH(-40, w + 40, y0, y1, 7, 500, 120 + c.seed + k * 13, 12);
    const strip = difference(stripPoly, ...holes, ...slits);
    farF.push(...tiers(strip, farClip, [cn("void", "vault-far", 0.55), P["vault-far"]!], 4 + k, B.far, C, { rm: 0.25, noInner: true }));
  });

  if (farStructs.length) {
    farF.push(paper(intersect(union(...farStructs), farClip), P["vault-far-2"]!, B.far, C, { holes: farStructHoles, rm: 0.25, noInner: true }));
  }

  // Slanted gothic vault ribs converging upward toward [C[0], -h*0.7], clipped to canvas+bleed and clear of exit arch
  const ribs: Poly[] = [];
  const ribPitch = c.port ? 145 : 220;
  for (let i = -7; i <= 7; i++) {
    const xb = C[0] + i * ribPitch;
    const xt = C[0] + i * (ribPitch * 0.32);
    if (Math.max(xb, xt) < -50 || Math.min(xb, xt) > w + 50) continue;
    // Skip near-vertical ribs inside the desktop schedule bed (x 80..820)
    if (!c.port && Math.abs(xb - xt) < 120 && xb < 860) continue;
    ribs.push(harmonic([[xb - 6, h + 40], [xt - 1.6, -40]], 160 + c.seed + i * 7, 3, 280, 0, 18)
      .concat(harmonic([[xt + 1.6, -40], [xb + 6, h + 40]], 190 + c.seed + i * 7, 3, 280, 0, 18)));
  }
  const exitClear = arch(rf, ex, eBase + 10, c.exW + 44, c.exH + 44, 0.8);
  if (ribs.length) {
    farF.push(paper(difference(intersect(union(...ribs), farClip), exitClear), P["vault-far-2"]!, B.far, C, { opacity: 0.42, rm: 0.22, noInner: true }));
  }

  // Exit arch: graphite foreshadow (gr-300 opening, gr-600 peak silhouettes — the ONE cross-family opening, <= 2% canvas)
  const exHole = arch(rf, ex, eBase, c.exW, c.exH, 0.9);
  const peaks: Poly[] = [
    [[ex - c.exW * 0.44, eBase + 2], [ex - c.exW * 0.16, eBase - c.exH * 0.34], [ex + c.exW * 0.08, eBase + 2]],
    [[ex - c.exW * 0.04, eBase + 2], [ex + c.exW * 0.20, eBase - c.exH * 0.24], [ex + c.exW * 0.46, eBase + 2]],
  ];
  const fw = c.exW + 38;
  // Varied crenellations on the exit facade (D11)
  const crens: Poly[] = [
    rect(ex - fw / 2 - 4, eBase - c.exH - 42, 16, 14),
    rect(ex - fw / 2 + 24, eBase - c.exH - 38, 26, 10),
    rect(ex + 6, eBase - c.exH - 46, 19, 18),
    rect(ex + fw / 2 - 14, eBase - c.exH - 40, 18, 12),
  ];
  const facade = union(
    cut(rect(ex - fw / 2, eBase - c.exH - 22, fw, c.exH + 26), rf, 1.0, 26),
    rect(ex - fw / 2 - 6, eBase - c.exH - 30, fw + 12, 10),
    ...crens,
  );
  farF.push(
    plain(exHole, P["foreshadow-open"]!),
    plain(intersect(union(...peaks), exHole), P["foreshadow-peak"]!),
    ...tiers(difference(facade, exHole), farClip, [P["vault-far-2"]!, P["vault-mid"]!], 4, B.far, C, { rm: 0.35, noInner: true }),
  );
  const vaultFar = L("vault-far", 1, ...farF);

  /* d2 lanterns-far: 220+ dots (plus fill in former jellyfish area) + shared haze glows (strictly outside calm zone) */
  const rd = rs(3);
  const jellyFar = pickPts(rd, c, c.port ? 24 : 30, c.jellyZone, (x, y) => litOK(c, x, y, 8) && farFromExit(c, x, y, 72), 10);
  const farPts = pickPts(rd, c, c.nFar, c.farBox, (x, y) => litOK(c, x, y, 8) && farFromExit(c, x, y, 72), 9, jellyFar);
  const farRad = farPts.map(() => rd.range(2, 4));
  const lanternsFar = L(
    "lanterns-far", 2,
    ...c.haze.map(([x, y, rr, op]) => glow(x, y, rr, P.lamp!, { opacity: op })),
    plain(union(...farPts.map(([x, y], i) => ellipse(x, y, farRad[i]! * 1.25, farRad[i]! * 1.45, 8))), P["lantern-deep"]!),
    plain(union(...farPts.map(([x, y], i) => ellipse(x, y, farRad[i]! * 0.62, farRad[i]! * 0.72, 6))), P["lantern-hot"]!),
  );

  /* d3 chains-far: varied hanging chains + varied cages; NO vertical lines inside desktop calm zone / schedule bed (x 80-864, y 220-900) */
  const rc = rs(4), cfLit: Shape[] = [], cfCalm: Shape[] = [], cageBod: Shape[] = [], cageHoles: Poly[] = [];
  let cx = 24, prevChGap = 0, prevChLen = 0, cageForm: LanternForm = 0;
  while (cx < w - 20) {
    const inDeskBedX = !c.port && cx >= 70 && cx <= 868;
    const maxLen = inDeskBedX ? 180 : c.port ? 460 : 410;
    const minLen = inDeskBedX ? 55 : 95;
    let len = rc.range(minLen, maxLen);
    for (let t = 0; t < 10 && prevChLen && Math.abs(len - prevChLen) / prevChLen < 0.16; t++) len = rc.range(minLen, maxLen);
    const wd = rc.range(1.5, 2.2);
    const ch = chain(cx, -10, len, wd, 7.5);
    (inDeskBedX ? cfCalm : cfLit).push(ch);
    if (rc() < (inDeskBedX ? 0.35 : 0.48)) {
      const cs = rc.range(6, 10.5);
      const cy = Math.min(inDeskBedX ? 198 : h, len + cs * 0.85);
      const u = unlitLantern(rc, cx, cy, cs, cageForm, false);
      cageBod.push(union(u.outer, ...u.cap, ...u.tass));
      cageHoles.push(...u.panes);
      cageForm = ((cageForm + 1) % 4) as LanternForm;
    }
    let gap = rc.range(26, 78);
    for (let t = 0; t < 10 && prevChGap && Math.abs(gap - prevChGap) / prevChGap < 0.14; t++) gap = rc.range(26, 78);
    prevChGap = gap;
    prevChLen = len;
    cx += gap;
  }
  const chainsFar = L(
    "chains-far", 3,
    ...(cfCalm.length ? [plain(union(...cfCalm), P["vault-mid"]!, 0.72)] : []),
    ...(cfLit.length ? [plain(union(...cfLit), P.chain!, 0.85)] : []),
    ...(cageBod.length ? [sheet(union(...cageBod), P.chain!, { holes: cageHoles, shadow: false })] : []),
  );

  /* d4 hanging-city: inverted structures({ k: 0.5-0.8, minGap: 20, maxGap: 90 }) flipped about ceiling line + faceDetail windows */
  const rh = rs(5), cy0 = c.city, cmid = (cy0.x0 + cy0.x1) / 2, half = (cy0.x1 - cy0.x0) / 2;
  const depA = (x: number) => 62 + cy0.depth * Math.max(0, 1 - ((x - cmid) / half) ** 2) ** 0.72;
  const depB = (x: number) => 34 + cy0.depth * 0.64 * Math.max(0, 1 - ((x - cmid) / (half * 0.64)) ** 2) ** 0.72;
  const mA = steppedHarmonic(rh, depA, cy0.x0, cy0.x1, -90, 7, -1, 410 + c.seed);
  const mB = steppedHarmonic(rh, depB, cmid - half * 0.64, cmid + half * 0.64, -90, 5, -1, 420 + c.seed);
  const bottom = (x: number) => (Math.abs(x - cmid) < half * 0.6 ? Math.max(mA.top(x), mB.top(x)) : mA.top(x));

  // Windows on city mass per pilot faceDetail (85% 3-8 px, 15% 9-13 px, gaps 12-46 px, >= 25% skipped)
  const massWins: Poly[] = [];
  for (let row = 0; row < 5; row++) {
    const wy = 24 + row * 38;
    for (let x = cy0.x0 + rh.range(16, 36); x < cy0.x1 - 18; x += rh.range(14, 46)) {
      if (rh() < 0.30 || wy > mA.top(x) - 18) continue;
      const ww = rh() < 0.15 ? rh.range(9, 13) : rh.range(3.5, 8);
      massWins.push(arch(rh, x, wy + ww * 1.6, ww, ww * rh.range(1.3, 1.9), 0.25));
    }
  }

  // Front & recessed inverted rows using shared structures() helper, drawn upright and flipped about the ceiling underside
  const stFront = structures(rh, {
    x0: cy0.x0 + 18, x1: cy0.x1 - 18,
    baseY: (x) => bottom(x) - 10,
    k: c.port ? 0.64 : 0.68, n: 18, minGap: 20, maxGap: 88,
  });
  const stBack = structures(rh, {
    x0: cy0.x0 + 46, x1: cy0.x1 - 46,
    baseY: (x) => mA.top(x) - 12,
    k: 0.48, n: 14, minGap: 24, maxGap: 90,
  });
  const flipRow = (list: typeof stFront) => {
    const bodies: Shape[] = [], holes: Poly[] = [];
    for (const s of list) {
      const yAnchor = Math.min(bottom(s.x), bottom(s.x + s.w)) - 6;
      const dy = yAnchor - s.y;
      const shiftedBody: Shape = s.body.map((ring) => ring.map(([px, py]) => [px, py + dy] as Pt));
      const shiftedHoles: Shape = s.holes.map((ring) => ring.map(([px, py]) => [px, py + dy] as Pt));
      bodies.push(flipY(shiftedBody, yAnchor));
      for (const hp of shiftedHoles) holes.push(flipY(hp, yAnchor)[0]!);
    }
    return { bodies, holes };
  };
  const frontInv = flipRow(stFront);
  const backInv = flipRow(stBack);

  // Inverted stairs & connecting bridges (varied sizes)
  const stairsS: Poly[] = [], brS: Shape[] = [];
  for (let i = 0; i < (c.port ? 3 : 5); i++) {
    const sx = cy0.x0 + 50 + ((i + rh.range(0.15, 0.75)) / (c.port ? 3 : 5)) * (cy0.x1 - cy0.x0 - 140);
    const yb = bottom(sx + 35) - 4;
    const sw = rh.range(54, 96), sh = rh.range(36, 62);
    stairsS.push(flipY(stairs(sx, yb, sw, sh, Math.round(sw / rh.range(6, 9)), rh() < 0.5 ? 1 : -1), yb)[0]!);
  }
  for (const t of [0.22, 0.51, 0.77]) {
    const bx = cy0.x0 + (cy0.x1 - cy0.x0) * t, yb = bottom(bx) + rh.range(26, 44), bw = rh.range(100, 175);
    brS.push(flipY(bridge(rh, bx - bw / 2, bx + bw / 2, yb, 7, rh.int(3, 5)), yb));
  }

  // Lit windows: em-200 ONLY right of x 900 (desktop) or across city (portrait, all y < 480 << 1000)
  const allCityHoles = [...massWins, ...frontInv.holes, ...backInv.holes];
  const litHoles = allCityHoles.filter((q) => {
    const bb = bounds(q), mx = (bb.x0 + bb.x1) / 2, my = (bb.y0 + bb.y1) / 2;
    return c.port ? my < 950 : mx > 905;
  });
  const darkHoles = allCityHoles.filter((q) => {
    const bb = bounds(q), mx = (bb.x0 + bb.x1) / 2;
    return !c.port && mx <= 905;
  });

  // All city fills stay deep C2 (vault-far-2, vault-mid, vault-mid-2) so calm-side underside stays dark and readable!
  const city: Frag[] = [];
  if (darkHoles.length) city.push(plain(union(...darkHoles), P.void!));
  if (litHoles.length) city.push(plain(union(...litHoles), P["lantern-hot"]!));
  if (backInv.bodies.length) {
    city.push(paper(union(...backInv.bodies), P["vault-far-2"]!, B.mid, C, { holes: backInv.holes, rm: 0.22, noInner: true }));
  }
  city.push(...tiers(mA.poly, [BIG], [P["vault-far-2"]!, P["vault-mid"]!, P["vault-mid-2"]!], 10, B.mid, C, { holes: massWins, rm: 0.24 }));
  city.push(...tiers(mB.poly, [BIG], [P["vault-mid"]!, P["vault-mid-2"]!], 8, B.mid, C, { rm: 0.24 }));
  if (frontInv.bodies.length) {
    city.push(...tiers(union(...frontInv.bodies), [BIG], [P["vault-mid"]!, P["vault-mid-2"]!], 3, B.mid, C, { holes: frontInv.holes, rm: 0.26 }));
  }
  city.push(paper(union(...stairsS, ...brS), P["vault-mid"]!, B.mid, C, { rm: 0.26 }));
  const hangingCity = L("hanging-city", 4, ...city);

  /* d5 stalactites: 5-7 clusters with gaps, varied lengths 40-260; 6 crystals of distinct sizes right of x 900 */
  const rst = rs(6);
  const clusters: [number, number, number][] = c.port
    ? [[-60, 140, 240], [210, 380, 150], [470, 620, 210], [720, 860, 130], [930, 1140, 255]]
    : [[-60, 190, 250], [310, 480, 135], [640, 820, 175], [960, 1140, 235], [1310, 1490, 145], [1660, 1980, 260]];
  const stBackParts: Shape[] = [], stFrontParts: Shape[] = [];
  clusters.forEach(([x0, x1, maxL]) => {
    const nB = Math.max(3, Math.round((x1 - x0) / 38));
    const nF = Math.max(2, Math.round((x1 - x0) / 52));
    stBackParts.push(stalactites(rst, x0, x1, 24, maxL, nB, 1));
    stFrontParts.push(stalactites(rst, x0 + 12, x1 - 12, 16, Math.max(45, maxL * 0.68), nF, 1));
  });
  const ceilLip = flipY(ridgeH(-80, w + 80, 24, -60, 12, 220, 510 + c.seed, 10), 24);
  const stalBack = union(ceilLip, ...stBackParts);
  const stalFront = union(...stFrontParts);

  // 6 crystals of different sizes (r 6-10 -> heights 18..34, embedded along stalactite clusters, strictly outside calm zone)
  const crySpecs: [number, number, number][] = c.port
    ? [[105, 86, 20], [275, 62, 28], [520, 78, 22], [585, 68, 32], [790, 56, 25], [980, 92, 34]]
    : [[1010, 82, 20], [1095, 98, 29], [1365, 62, 22], [1445, 74, 33], [1695, 86, 25], [1780, 96, 35]];
  const cryShapes: Shape[] = crySpecs.map(([x, y, sz]) => flipY(crystal(rst, x, y, sz), y));
  const stal = L(
    "stalactites", 5,
    ...tiers(stalBack, [BIG], [P["vault-mid"]!, P["vault-mid-2"]!], 6, B.mid, C, { rm: 0.25 }),
    ...tiers(stalFront, [BIG], [P["vault-mid-2"]!, P["vault-mid"]!], 5, B.mid, C, { rm: 0.25 }),
    sheet(union(...cryShapes), P["lantern-deep"]!, { edge: { light: [0, 1], width: 1.5, color: P["lantern-body"]! }, shadow: { dx: 0, dy: 4, blur: 4, opacity: 0.35, color: P.shadow } }),
  );

  /* d6 lanterns-mid: 4+ forms, neighbours differ in form and size >= 15%, extra 4-6 filling jellyfish space */
  const rm = rs(7);
  const jellyMid = pickPts(rm, c, 6, c.jellyZone, (x, y) => litOK(c, x, y, 68) && farFromExit(c, x, y, 118), 44);
  const midPts = pickPts(rm, c, c.nMid, c.midBox, (x, y) => litOK(c, x, y, 68) && farFromExit(c, x, y, 118), 38, jellyMid);
  const midStyles = assignLanternStyles(rm, midPts, 10, 24);
  const midParts = midPts.map(([x, y], i) => makeLantern(rm, x, y, midStyles[i]!.rad, midStyles[i]!.form, false));
  const sh3 = { dx: 0, dy: 3, blur: 3, opacity: 0.35 };
  const litMid = (selFn: (p: LanternParts) => Poly | Shape, side: number, fill: string, extra: PaperOpts = {}) => {
    const sel = midParts.filter((_, i) => (midPts[i]![0] < C[0]) === (side < 0)).map(selFn);
    if (!sel.length) return [];
    return [sheet(union(...sel.flatMap(toShape)), fill, {
      shadow: extra.shadow === false ? false : { ...sh3, color: P.shadow },
      edge: { light: [side < 0 ? 1 : -1, -0.4], width: 1.2, color: mix(fill, P["rim-lantern"]!, 0.35) },
    })];
  };
  const lanternsMid = L(
    "lanterns-mid", 6,
    plain(union(...midPts.flatMap(([x], i) => hangString(x, -10, midParts[i]!.topY, 1.6))), P.chain!),
    ...midPts.map(([x, y], i) => glow(x, y, midStyles[i]!.rad * 2.8, P.lamp!, { opacity: 0.32 })),
    ...[-1, 1].flatMap((s) => litMid((p) => p.deep, s, P["lantern-deep"]!)),
    ...[-1, 1].flatMap((s) => litMid((p) => p.body, s, P["lantern-body"]!, { shadow: false })),
    plain(union(...midParts.flatMap((p) => toShape(p.hot))), P["lantern-hot"]!),
    plain(union(...midParts.flatMap((p) => [...p.cap, ...p.tass])), P.chain!),
  );

  /* d7 bridge: catenary bridge, 2 different gatehouse kinds (k 0.6), NO vertical ties in desktop schedule bed */
  const rb = rs(8), dk = c.deckY, bx0 = -120, bx1 = w + 120, bm = (bx0 + bx1) / 2, bh = (bx1 - bx0) / 2;
  const deckY = (x: number) => dk - c.sag / 2 + c.sag * (1 - ((x - bm) / bh) ** 2);
  const topRaw: Pt[] = [], botRaw: Pt[] = [];
  for (let x = bx0; x <= bx1; x += 36) { topRaw.push([x, deckY(x)]); botRaw.push([x, deckY(x) + 44]); }
  const topHarm = harmonic(topRaw, 710 + c.seed, 2.2, 180, 0, 14);
  const botHarm = harmonic(botRaw, 720 + c.seed, 2.5, 180, 0, 14);
  const deck: Poly = [...topHarm, ...botHarm.reverse()];
  const underArch: Poly[] = [], slits: Poly[] = [];
  for (let x = bx0 + 30; x < bx1 - 30; x += 74) underArch.push(arch(rb, x, deckY(x) + 45, 40, 24, 0.6));
  for (let x = bx0 + 8; x < bx1 - 8; x += 15) slits.push(rect(x, deckY(x) + 4, rb.range(4, 6), 11));
  const plank: Poly = [...topHarm, ...topHarm.map(([x, y]) => [x, y + 14] as Pt).reverse()];
  const rails: Poly[] = [], posts: Poly[] = [];
  for (const off of [46, 64]) rails.push([...topHarm.map(([x, y]) => [x, y - off] as Pt), ...topHarm.map(([x, y]) => [x, y - off + 3.2] as Pt).reverse()]);
  for (let x = bx0 + 20; x < bx1; x += 52) posts.push(rect(x, deckY(x) - 64, 3.4, 66));

  // Vertical suspension ties: strictly outside desktop schedule bed (x 80-820)
  const tieXs = c.port ? [90, 370, 710, 990] : [40, 890, 1230, 1590, 1890];
  const ties: Shape[] = tieXs.map((tx) => chain(tx, -10, deckY(tx) - 60, 2.6));

  // Gatehouses: 2 different kinds from STRUCT_KINDS at k = 0.6
  const [gx0, gk0, gx1, gk1] = c.gatehouses;
  const gh0 = structure(rb, gk0, gx0, deckY(gx0) + 6, 0.6);
  const gh1 = structure(rb, gk1, gx1, deckY(gx1) + 6, 0.6);

  // 2 lantern posts on the lit side using 2 different lantern forms
  const lpSpecs: [number, LanternForm][] = c.port ? [[370, 1], [760, 3]] : [[1020, 1], [1640, 3]];
  const lpFrags: Frag[] = [];
  for (const [px, form] of lpSpecs) {
    const py = deckY(px), lcy = py - 108;
    const lp = makeLantern(rb, px, lcy, 15, form, false);
    lpFrags.push(
      glow(px, lcy, 58, P.lamp!, { opacity: 0.30 }),
      paper(union(rect(px - 3, py - 94, 6, 98), ...lp.cap), P["vault-mid-2"]!, B.mid, C, { rm: 0.35, noInner: true }),
      plain(lp.deep, P["lantern-deep"]!),
      plain(lp.body, P["lantern-body"]!),
      plain(lp.hot, P["lantern-hot"]!),
    );
  }

  const bridgeF: Frag[] = [
    plain(union(...ties), P.chain!),
    ...tiers(difference(deck, ...underArch), [BIG], [P["vault-mid"]!, P["vault-mid-2"]!], 4, B.mid, C, { rm: 0.25 }),
    paper(difference(plank, ...slits), P["vault-mid-2"]!, B.mid, C, { rm: 0.25, noInner: true }),
    paper(union(...rails, ...posts), P.chain!, B.mid, C, { rm: 0.25, noInner: true }),
    paper(gh0.body, P["vault-mid"]!, B.mid, C, { holes: gh0.holes, rm: 0.25 }),
    paper(gh1.body, P["vault-mid-2"]!, B.mid, C, { holes: gh1.holes, rm: 0.40 }),
    ...lpFrags,
  ];
  const bridgeL = L("bridge", 7, ...bridgeF);

  /* d8 pillars-mid: harmonic shafts, niches of 3 distinct sizes per pillar, varied ruinWall courses */
  const rp = rs(9), pilF: Frag[] = [];
  c.pillars.forEach((pl, pi) => {
    const calmPillar = !c.port && pl.x < 600;
    const rmv = calmPillar ? 0.25 : 0.38;
    const leftE = harmonic([[pl.x - pl.w / 2, -90], [pl.x - pl.w / 2, h + 90]], 810 + c.seed + pi * 17, 4, 160, 0, 12);
    const rightE = harmonic([[pl.x + pl.w / 2, h + 90], [pl.x + pl.w / 2, -90]], 840 + c.seed + pi * 17, 4, 160, 0, 12);
    const shaft: Poly = [...leftE, ...rightE];
    pilF.push(...tiers(shaft, [BIG], [P["vault-near"]!, P["vault-mid"]!, P["vault-mid-2"]!], 11, B.mid, C, { rm: rmv }));

    // 3 niche size tiers cycled without consecutive repeats (D11)
    const nicheSizes: [number, number][] = [
      [pl.w * 0.16, pl.w * 0.34], // small lancet
      [pl.w * 0.26, pl.w * 0.56], // medium arch
      [pl.w * 0.37, pl.w * 0.80], // grand niche
    ];
    const ledges: Poly[] = [], niches: Poly[] = [], vines: Shape[] = [], buttress: Shape[] = [], bh: Poly[] = [];
    let y = 60 + pi * 36, prevStep = 0, prevNiche = -1, prevBH = 0;

    while (y < h + 20) {
      let step = rp.range(92, 168);
      for (let t = 0; t < 10 && prevStep && Math.abs(step - prevStep) / prevStep < 0.16; t++) step = rp.range(92, 168);
      const lThick = rp.range(8, 17), lOver = rp.range(6, 15);
      ledges.push(cut(rect(pl.x - pl.w / 2 - lOver, y, pl.w + lOver * 2, lThick), rp, 1.0, 24));

      // Pick a niche size distinct from previous
      const nChoices = [0, 1, 2].filter((idx) => idx !== prevNiche);
      const nIdx = rp.pick(nChoices);
      const [nw, nh] = nicheSizes[nIdx]!;
      niches.push(arch(rp, pl.x + rp.range(-5, 5), y + Math.min(step - 12, nh + 26), nw, nh, 0.7));
      prevNiche = nIdx;

      // Keep vertical vines out of the desktop schedule bed (x 80-820, y 220-900) and portrait schedule bed (y 1100-1860)
      const inBed = calmPillar ? y > 180 && y < 910 : c.port && y > 1000;
      if (!inBed && rp() < 0.65) {
        vines.push(vine(rp, pl.x + rp.range(-pl.w * 0.36, pl.w * 0.36), y + lThick, rp.range(45, 165), 10));
      }

      // Varied ruinWall courses of different heights and widths
      if (rp() < 0.48) {
        let bH = rp.range(28, 76);
        for (let t = 0; t < 10 && prevBH && Math.abs(bH - prevBH) / prevBH < 0.18; t++) bH = rp.range(28, 76);
        const ww = rp.range(54, calmPillar ? 96 : 132);
        const side = pl.x < c.C[0] ? 1 : -1;
        const rw = ruinWall(rp, side > 0 ? pl.x + pl.w / 2 - 6 : pl.x - pl.w / 2 - ww + 6, y + step * 0.8, ww, bH);
        buttress.push(rw.body);
        bh.push(...rw.holes);
        prevBH = bH;
      }
      prevStep = step;
      y += step;
    }

    pilF.push(paper(union(...ledges), P["vault-mid-2"]!, B.mid, C, { rm: rmv, noInner: true }));
    pilF.push(sheet(union(...niches), cn("vault-near", "vault-far", 0.4), { shadow: false, inner: { blur: 4, opacity: 0.5, color: P.shadow } }));
    if (buttress.length) pilF.push(paper(union(...buttress), P["vault-mid"]!, B.mid, C, { holes: bh, rm: rmv }));
    if (vines.length) pilF.push(plain(union(...vines), P["vault-near"]!));
  });
  // Clip calm side of portrait pillars so bottom rim stays <= 0.25 if needed (already C2 fills + 0.38 on em-800 -> C2)
  const pillarsMid = L("pillars-mid", 8, ...pilF);

  /* d9 mist: warm band ONLY (separates bridge from far cloud); cool calm-side band cut */
  const mistL = L("mist", 9, ...c.mistWarm.map(([x, y, mw, mh, o]) => mist(x, y, mw, mh, P["dust-warm"]!, o)));

  /* d10 lanterns-near: 4 distinct forms, varied sizes >= 15% between neighbours, glow clear of calm zone */
  const rn = rs(10), nF: Frag[] = [], nearChains: Shape[] = [], nearTop: Frag[] = [];
  for (const [x, y, rad, form] of c.near) {
    const lp = makeLantern(rn, x, y, rad, form, true);
    nearChains.push(chain(x, -10, lp.topY, 3));
    const glowR = c.port ? Math.min(rad * 3.4, Math.max(80, 1020 - y)) : Math.min(rad * 3.5, Math.max(90, x - 870));
    nF.push(glow(x, y, glowR, P.lamp!, { opacity: 0.48, core: P["lamp-core"]! }));
    nF.push(paper(lp.deep, P["lantern-deep"]!, B.hero, C, { holes: lp.ribHoles, rm: 0.4 }));
    nF.push(paper(lp.body, P["lantern-body"]!, B.hero, C, { holes: lp.bodyHoles, rm: 0.35, noInner: false }));
    nF.push(paper(lp.hot, P["lantern-hot"]!, B.hero, C, { noRim: true }));
    nF.push(plain(lp.core, P["lamp-core"]!));
    nearTop.push(paper(union(...lp.cap, ...lp.tass), P["vault-near"]!, B.near, C, { rm: 0.3 }));
  }
  const lanternsNear = L("lanterns-near", 10, plain(union(...nearChains), P.chain!), ...nF, ...nearTop);

  /* d11 strings-near (composer split anchor): varied near chains + 3 varied cages; NO strings in calm zone / schedule bed */
  const rsn = rs(11), sn: Shape[] = [], snDark: Shape[] = [];
  let sx = 36, prevSGap = 0, prevSLen = 0;
  while (sx < w - 30) {
    const inDeskBedX = !c.port && sx >= 70 && sx <= 868;
    const maxLen = inDeskBedX ? 192 : c.port ? 760 : 620;
    const minLen = inDeskBedX ? 70 : 160;
    let len = rsn.range(minLen, maxLen);
    for (let t = 0; t < 10 && prevSLen && Math.abs(len - prevSLen) / prevSLen < 0.16; t++) len = rsn.range(minLen, maxLen);
    const ch = chain(sx, -20, len, rsn.range(2.6, 4.1), 5.5);
    (rsn() < 0.5 ? sn : snDark).push(ch);
    let gap = rsn.range(48, 125);
    for (let t = 0; t < 10 && prevSGap && Math.abs(gap - prevSGap) / prevSGap < 0.14; t++) gap = rsn.range(48, 125);
    prevSGap = gap;
    prevSLen = len;
    sx += gap;
  }
  const cgList = c.cages.map(([x, y, rad, form]) => ({ x, y, u: unlitLantern(rsn, x, y, rad, form, true) }));
  const stringsNear = L(
    "strings-near", 11,
    paper(union(...sn), P.chain!, B.near, C, { rm: 0.25, noInner: true }),
    paper(union(...snDark), P["vault-near"]!, B.near, C, { rm: 0.25, noInner: true }),
    paper(union(...cgList.flatMap((g) => chain(g.x, -20, g.u.topY, 3.2))), P["vault-near"]!, B.near, C, { rm: 0.25, noInner: true }),
    paper(union(...cgList.flatMap((g) => [g.u.outer, ...g.u.cap, ...g.u.tass])), P["vault-near"]!, B.near, C, { holes: cgList.flatMap((g) => g.u.panes), rm: 0.28 }),
  );

  /* d12 ledge-near: harmonic stepped rock ledges, broken balustrade, varied ruinWall/structures, 2 floor lanterns (desktop right) */
  const rl = rs(12), led: Frag[] = [];
  const terr = c.ledge === "floor"
    ? [{ y: 975, base: 1180, a: 8 }]
    : [{ y: 1495, base: 2100, a: 7 }, { y: 1640, base: 2100, a: 7 }, { y: 1775, base: 2100, a: 8 }];
  terr.forEach((tc, ti) => {
    const t = steppedHarmonic(rl, interp([[-80, tc.y], [w * 0.3, tc.y - 14], [w * 0.6, tc.y + 6], [w + 80, tc.y - 8]]), -80, w + 80, tc.base, tc.a, 1, 910 + c.seed + ti * 19);
    const fills = ti % 2
      ? [P.gate!, P["vault-near"]!, cn("vault-near", "vault-far", 0.5)]
      : [P["vault-near"]!, cn("vault-near", "vault-far", 0.5), P["vault-far"]!];
    led.push(...tiers(t.poly, [BIG], fills, 12, B.near, C, { rm: 0.25 }));

    // Dark recessed alcoves & varied stonework courses (C2 tone-on-tone)
    const bw: Poly[] = [], stones: Poly[] = [], brick: Shape[] = [], bHoles: Poly[] = [];
    for (let i = 0; i < 34; i++) {
      const x = rl.range(0, w), y = t.top(x) + rl.range(26, 78), ww = rl.range(4, 10);
      bw.push(arch(rl, x, y, ww, ww * rl.range(1.4, 2.0), 0.25));
    }
    led.push(plain(union(...bw), P.gate!));
    for (let i = 0; i < 64; i++) {
      const x = rl.range(0, w), y = t.top(x) + rl.range(18, 96);
      stones.push(cut(rect(x, y, rl.range(12, 34), rl.range(5, 12)), rl, 1, 10));
    }
    led.push(plain(union(...stones), cn("vault-near", "vault-far-2", 0.5)));

    let rwx = rl.range(10, 70), prevRWH = 0;
    while (rwx < w - 90) {
      let rwh = rl.range(28, 62);
      for (let k = 0; k < 8 && prevRWH && Math.abs(rwh - prevRWH) / prevRWH < 0.16; k++) rwh = rl.range(28, 62);
      const rww = rl.range(85, 175);
      const rw = ruinWall(rl, rwx, t.top(rwx + rww / 2) + 3, rww, rwh);
      brick.push(rw.body);
      bHoles.push(...rw.holes);
      prevRWH = rwh;
      rwx += rww + rl.range(60, 170);
    }
    if (brick.length) led.push(paper(union(...brick), cn("vault-near", "vault-far", 0.7), B.mid, C, { holes: bHoles, rm: 0.25 }));

    if (ti === 0) {
      // Broken balustrade along the upper ledge
      const bal: Poly[] = [];
      for (let x = 20; x < w; x += rl.range(28, 44)) {
        if (rl() < 0.26) continue;
        const by = t.top(x) + 2, hh = rl.range(18, 36);
        bal.push(rect(x, by - hh, 8.5, hh), rect(x - 2, by - hh - 5, 12.5, 5), rect(x - 3, by - 5, 14.5, 5));
        if (rl() < 0.55) bal.push(rect(x + 8.5, by - hh + 4, rl.range(20, 32), 4.5));
      }
      led.push(paper(union(...bal), cn("vault-near", "vault-mid", 0.5), B.mid, C, { rm: 0.25 }));

      const veg: Shape[] = [];
      for (let i = 0; i < 16; i++) {
        const x = rl.range(0, w);
        veg.push(fern(rl, x, t.top(x) + 3, rl.range(24, 56), rl.range(-0.6, 0.6)));
        if (!c.port) veg.push(roots(rl, x + 28, t.top(x) + 8, 22, rl.range(36, 84), 3, 1));
      }
      led.push(plain(union(...veg), P.gate!));

      // Desktop only: 2 floor lanterns right of x 1100, 2 DIFFERENT forms & sizes >= 15% apart (both visible inside open vault!)
      if (c.ledge === "floor") {
        const floorSpecs: [number, number, LanternForm][] = [[1195, 28, 0], [1460, 35, 2]];
        for (const [fx, frad, fform] of floorSpecs) {
          const fy = t.top(fx) - frad * 1.15;
          const lp = makeLantern(rl, fx, fy, frad, fform, true);
          led.push(
            glow(fx, fy, 130, P.lamp!, { opacity: 0.34 }),
            paper(lp.deep, P["lantern-deep"]!, B.near, C, { holes: lp.ribHoles, rm: 0.3 }),
            plain(lp.body, P["lantern-body"]!),
            plain(lp.hot, P["lantern-hot"]!),
            plain(lp.core, P["lamp-core"]!),
            plain(union(...lp.cap, rect(fx - lp.rx * 0.85, fy + lp.ry - 2, lp.rx * 1.7, 9)), P["vault-near"]!),
          );
        }
      }
    } else {
      // Portrait lower calm terraces: varied structures() instead of identical towers (D11), strictly C2
      const stL = structures(rl, { x0: 10, x1: w - 10, baseY: (x) => t.top(x) + 3, k: 0.72, n: 7, minGap: 45, maxGap: 140 });
      if (stL.length) {
        led.push(paper(union(...stL.flatMap((s) => s.body)), P["vault-far"]!, B.mid, C, { holes: stL.flatMap((s) => s.holes), rm: 0.25 }));
      }
    }
  });
  const ledgeL = L("ledge-near", 12, ...led);

  // Guard calm zone clip unused warning cleanly
  void calmZoneBox;

  // Depth 13 (`embers`) is CUT per Direction C brief -> 13 scene layers + 2 gates = 15 layers.
  return [voidL, vaultFar, lanternsFar, chainsFar, hangingCity, stal, lanternsMid, bridgeL, pillarsMid, mistL, lanternsNear, stringsNear, ledgeL];
}

/* ---------- gates (Direction C pilot G4 dressing: harmonic micro-edge, strata, varied ruinWalls, pillars, dark windows) ---------- */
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
function edgePts(r: Rng, segs: Seg[], vOf: (p: number) => number): Pt[] {
  const pts: Pt[] = [];
  for (const s of segs) {
    const n = Math.max(1, Math.round((s.b - s.a) / 28));
    for (let i = 0; i <= n; i++) pts.push([vOf(s.p) + r.range(-3, 3), s.a + ((s.b - s.a) * i) / n]);
  }
  return pts;
}
function cross(poly: Poly, axis: 0 | 1, c0: number): number[] {
  const o = axis === 1 ? 0 : 1, out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!, a1 = a[axis], b1 = b[axis];
    if ((a1 <= c0 && b1 > c0) || (b1 <= c0 && a1 > c0)) out.push(a[o] + ((b[o] - a[o]) * (c0 - a1)) / (b1 - a1));
  }
  return out;
}

const GATE_TIERS = [P.gate!, P["vault-far"]!, P["vault-far-2"]!]; // em-950, em-900, mix(em-900, em-800, 0.5)

function dressGateInterior(r: Rng, inner: Shape, xa: number, xb: number, ya: number, yb: number, nb: number, src: Pt): Frag[] {
  const out: Frag[] = [];
  const gOpts: PaperOpts = { rimColor: P["rim-gate"]!, rm: 0.22, noInner: true };
  // Strata bands (C2 tone-on-tone: em-950..em-800 so rock depth reads clearly while staying dark for text)
  strata(r, { x0: xa, x1: xb, y: ya, base: yb, bands: nb }).forEach((s, i) => {
    const fill = mix(P["vault-far"]!, P["vault-mid"]!, 0.15 + 0.65 * (((i * 5) % 7) / 7));
    out.push(paper(intersect(s, inner), fill, B.mid, src, { ...gOpts, shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.35 } }));
  });
  // Varied ruinWalls across strata
  const walls: Shape[] = [], wh: Poly[] = [];
  for (let i = 1; i < nb; i++) {
    const by = ya + ((yb - ya) * i) / nb * 0.92 + 18;
    for (let x = xa + r.range(0, 60); x < xb - 110; x += r.range(150, 270)) {
      const q = ruinWall(r, x, by, r.range(100, 185), r.range(32, 68));
      walls.push(q.body);
      wh.push(...q.holes);
    }
  }
  if (walls.length) out.push(paper(intersect(union(...walls), inner), P["vault-far-2"]!, B.mid, src, { ...gOpts, holes: wh }));

  // Vertical dark architectural shafts / fluted columns (varied widths & heights)
  const shafts: Poly[] = [];
  for (let x = xa + 40; x < xb - 40; x += r.range(115, 195)) {
    const w0 = r.range(24, 46), top = r.range(ya, ya + (yb - ya) * 0.28), tw = w0 * 0.72;
    shafts.push(cut([[x - w0, yb], [x - tw, top], [x + tw, top], [x + w0, yb]], r, 1.4, 52));
  }
  if (shafts.length) out.push(paper(intersect(union(...shafts), inner), cn("gate", "vault-far", 0.5), B.mid, src, gOpts));

  // Scattered arched dark windows 4-11 px wide
  const wn: Poly[] = [];
  for (let i = 0; i < 84; i++) {
    const x = r.range(xa + 20, xb - 20), y = r.range(ya + 40, yb - 40);
    const ww = r.range(4, 11);
    wn.push(arch(r, x, y, ww, ww * r.range(1.4, 1.9), 0.3));
  }
  out.push(plain(intersect(union(...wn), inner), P.gate!));
  return out;
}

function gatesDesktop() {
  const rl = R(40), rr = R(41), rs2 = R(42);
  const segs = phaseSegs(rs2, -60, H + 60, 110, 195);
  const lo = 220, amp = 100, off = 1286, bleedL = -800, bleedR = 2720, shift = 700;
  const xl = (p: number) => lo + amp * p, xr = (p: number) => xl(p) + off;
  const pl = harmonic(edgePts(rl, segs, xl), 6401, 4.5, 75, 24, 8);
  const pr = harmonic(edgePts(rr, segs, xr), 6402, 4.5, 75, 24, 8);
  const polyL: Poly = [[bleedL, -60], ...pl, [bleedL, H + 60]];
  const polyR: Poly = [[bleedR, -60], ...pr, [bleedR, H + 60]];
  let minOv = 1e9;
  for (let y = -60; y < H + 60; y += 0.5) {
    minOv = Math.min(minOv, Math.max(...cross(polyL, 1, y + 0.25)) + shift - (Math.min(...cross(polyR, 1, y + 0.25)) - shift));
  }

  const mkGate = (right: boolean, poly: Poly, pts: Pt[], r: Rng): Layer => {
    const nx = right ? -1 : 1, edge: Shape[] = [], vOf = right ? xr : xl;
    const src: Pt = [1300, 560];
    // Varied riser & edge details (ferns, broken columns, ruin walls, roots, vines — >= 8 varied details)
    segs.forEach((s, i) => {
      const nxt = segs[i + 1];
      if (!nxt) return;
      const va = vOf(s.p), vb = vOf(nxt.p), u = s.b, cx = (va + vb) / 2, up = right ? vb < va : vb > va;
      if (up) {
        const t = r();
        edge.push(
          t < 0.34 ? fern(r, cx, u, r.range(24, 46), nx * r.range(0.3, 0.9))
            : t < 0.68 ? column(r, cx, u, 14, r.range(28, 56), true)
              : (() => { const q = ruinWall(r, cx - 24, u + 1, 48, 34); return difference(q.body, ...q.holes); })(),
        );
      } else {
        edge.push(roots(r, cx, u - 2, 20, r.range(46, 110), 3, 1), vine(r, cx, u - 2, r.range(36, 92), 8));
      }
    });
    for (let i = 0; i < pts.length; i += 6) {
      const [vx, uy] = pts[i]!, t = r();
      // On gate-l, avoid long hanging vertical vines inside the schedule bed x 80-820, y 220-900
      if (!right && uy > 200 && uy < 900) {
        edge.push(fern(r, vx - nx * 4, uy, r.range(22, 42), nx * r.range(0.4, 0.85)));
      } else if (t < 0.45) edge.push(vine(r, vx - nx * 3, uy, r.range(46, 115), 10));
      else if (t < 0.72) edge.push(roots(r, vx - nx * 4, uy, 14, r.range(38, 90), 3, 1));
      else edge.push(fern(r, vx - nx * 4, uy, r.range(24, 48), nx * r.range(0.4, 1)));
    }

    const body = union(poly, ...edge);
    const frags: Frag[] = tiers(body, [BIG], GATE_TIERS, 16, B.gate, src, { rimColor: P["rim-gate"]!, rm: right ? 0.5 : 0.25 });
    const xa = right ? Math.min(...pts.map((p) => p[0])) - 10 : bleedL;
    const xb = right ? bleedR : Math.max(...pts.map((p) => p[0])) + 10;
    const inner = offset(poly, -34);
    frags.push(...dressGateInterior(r, inner, xa, xb, -50, H + 60, 11, src));

    // Hanging chains on gate-l kept strictly left of x = 70 (outside schedule bed); gate-r chains free + 2 unlit lanterns (2 forms!)
    const chs: Shape[] = [];
    if (!right) {
      for (let i = 0; i < 8; i++) {
        const cx = -740 + i * 102 + r.range(-18, 18);
        if (cx > 64) continue;
        chs.push(chain(cx, -60, r.range(240, 740), r.range(2.2, 3.8)));
      }
      if (chs.length) frags.push(paper(intersect(union(...chs), poly), P["vault-far-2"]!, B.near, src, { rimColor: P["rim-gate"]!, rm: 0.2, noInner: true }));
    } else {
      for (let i = 0; i < 10; i++) {
        const cx = 1690 + i * 105 + r.range(-22, 22);
        chs.push(chain(cx, -60, r.range(240, 760), r.range(2.2, 3.8)));
      }
      frags.push(paper(union(...chs), P["vault-mid"]!, B.near, src, { rimColor: P["rim-gate"]!, rm: 0.25, noInner: true }));

      // gate-r keeps its 2 dark (unlit) lanterns: 2 DIFFERENT forms & sizes, em-800 body, em-900 ring
      const unlitSpecs: [number, number, number, LanternForm][] = [[1625, 385, 34, 1], [1745, 670, 42, 3]];
      for (const [lx, ly, lrad, lform] of unlitSpecs) {
        const ul = unlitLantern(r, lx, ly, lrad, lform, true);
        frags.push(
          paper(union(...chain(lx, -60, ul.topY, 3, 5.5), ...ul.cap, ...ul.tass), P["vault-near"]!, B.near, src, { rimColor: P["rim-gate"]!, rm: 0.4, noInner: true }),
          paper(ul.outer, P["unlit-ring"]!, B.gate, src, { rimColor: P["rim-gate"]!, rm: 0.5, noInner: true }),
          paper(ul.inner, P["unlit-body"]!, B.near, src, { holes: ul.panes, rimColor: P["rim-gate"]!, rm: 0.45 }),
        );
      }
    }
    return layer(right ? "gate-r" : "gate-l", right ? 15 : 14, ...frags);
  };

  return {
    gl: mkGate(false, polyL, pl, R(46)),
    gr: mkGate(true, polyR, pr, R(47)),
    minOv,
    restL: [Math.min(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[0]))],
    restR: [Math.min(...pr.map((p) => p[0])), Math.max(...pr.map((p) => p[0]))],
  };
}

function gatesPortrait() {
  const rl = R(50), rr = R(51), rs2 = R(52);
  const segs = phaseSegs(rs2, -60, PW + 60, 100, 175);
  const yt = (p: number) => 185 + 75 * p, yb = (p: number) => yt(p) + 1445;
  const pt = harmonic(edgePts(rl, segs, yt).map(([v, u]) => [u, v] as Pt), 6501, 4.5, 75, 24, 8);
  const pb = harmonic(edgePts(rr, segs, yb).map(([v, u]) => [u, v] as Pt), 6502, 4.5, 75, 24, 8);
  const polyT: Poly = [[-60, -860], ...pt, [PW + 60, -860]];
  const polyB: Poly = [[-60, 2780], ...pb, [PW + 60, 2780]];
  let minOv = 1e9;
  for (let x = -60; x < PW + 60; x += 0.5) {
    minOv = Math.min(minOv, Math.max(...cross(polyT, 0, x + 0.25)) + 780 - (Math.min(...cross(polyB, 0, x + 0.25)) - 780));
  }

  const mk = (bottom: boolean, poly: Poly, r: Rng): Layer => {
    const out: Shape[] = [], src: Pt = [540, 700];
    segs.forEach((s, i) => {
      const yE = (bottom ? yb : yt)(s.p), len = s.b - s.a;
      if (len > 60 && i % 2 === 0) {
        out.push(stalactites(r, s.a + 8, s.b - 8, yE, bottom ? 54 : 96, Math.max(2, Math.round(len / 44)), bottom ? -1 : 1));
      }
      for (let k = 0; k < Math.max(1, Math.floor(len / 68)); k++) {
        const x = r.range(s.a + 8, s.b - 8), t = r();
        if (bottom) {
          out.push(
            t < 0.36 ? fern(r, x, yE + 2, r.range(26, 54), r.range(-0.6, 0.6))
              : t < 0.72 ? column(r, x, yE + 2, 15, r.range(30, 58), true)
                : (() => { const q = ruinWall(r, x - 28, yE + 22, r.range(60, 100), r.range(28, 46)); return difference(q.body, ...q.holes); })(),
          );
        } else {
          out.push(t < 0.5 ? vine(r, x, yE - 2, r.range(52, 130), 11) : roots(r, x, yE - 2, 16, r.range(54, 125), 3, 1));
        }
      }
    });

    const frags: Frag[] = tiers(union(poly, ...out), [BIG], GATE_TIERS, 16, B.gate, src, { rimColor: P["rim-gate"]!, rm: bottom ? 0.25 : 0.5 });
    const inner = offset(poly, -34);
    if (bottom) {
      // Calm bottom gate: strata + varied ruinWalls + dark shafts/windows; NO vertical chain lines in schedule bed!
      frags.push(...dressGateInterior(r, inner, -40, PW + 40, 1740, 2760, 12, src));
    } else {
      frags.push(...dressGateInterior(r, inner, -40, PW + 40, -840, 160, 12, src));
      // Hanging chains from ceiling lip (staying well above y = 1000)
      const chs: Shape[] = [];
      let cx = 34;
      while (cx < PW - 24) {
        chs.push(chain(cx, -240, yt(0.5) + r.range(120, 320), r.range(2.4, 3.8)));
        cx += r.range(64, 125);
      }
      frags.push(paper(union(...chs), P["vault-mid"]!, B.near, src, { rimColor: P["rim-gate"]!, rm: 0.25, noInner: true }));
    }
    return layer(bottom ? "gate-b-p" : "gate-t-p", bottom ? 15 : 14, ...frags);
  };

  return {
    gt: mk(false, polyT, R(55)),
    gb: mk(true, polyB, R(56)),
    minOv,
    restT: [Math.min(...pt.map((p) => p[1])), Math.max(...pt.map((p) => p[1]))],
    restB: [Math.min(...pb.map((p) => p[1])), Math.max(...pb.map((p) => p[1]))],
  };
}

/* ---------- assemble ---------- */
const desk = build({
  port: false, sfx: "", W, H, seed: 100, C: [1300, 560], exit: [1460, 520], exW: 90, exH: 140,
  tiers: [[60, 295, 20, 34], [315, 515, 24, 40], [535, 735, 28, 46], [755, 960, 32, 50]],
  haze: [[1300, 560, 425, 0.25], [1690, 420, 320, 0.16], [1560, 790, 280, 0.14]],
  nFar: 245, farBox: [900, 115, 1910, 905],
  nMid: 65, midBox: [935, 90, 1890, 620],
  jellyZone: [1060, 190, 1380, 600],
  near: [
    [1040, 705, 44, 0], [1390, 275, 58, 2], [1235, 135, 42, 1], [1185, 865, 38, 3], [1480, 755, 56, 0],
    [1510, 240, 44, 3], [1545, 430, 52, 1], [1365, 855, 46, 2], [1320, 625, 48, 3], [1130, 425, 38, 2],
  ],
  city: { x0: 300, x1: 1500, depth: 220, windows: 64 },
  deckY: 640, sag: 70,
  gatehouses: [380, "dome", 1395, "pitched"],
  pillars: [{ x: 120, w: 120 }, { x: 980, w: 90 }, { x: 1780, w: 110 }],
  mistWarm: [[1420, 755, 980, 120, 0.20], [1350, 440, 860, 160, 0.11]],
  cages: [[520, 160, 26, 1], [1255, 515, 34, 3], [1835, 285, 44, 0]],
  ledge: "floor", sigma: [420, 260],
});

const port = build({
  port: true, sfx: "-p", W: PW, H: PH, seed: 200, C: [540, 700], exit: [620, 600], exW: 80, exH: 120,
  tiers: [[200, 400, 20, 32], [420, 640, 22, 36], [660, 900, 26, 42], [920, 1160, 28, 44], [1180, 1420, 32, 48], [1440, 1680, 34, 50]],
  haze: [[540, 675, 330, 0.25], [250, 430, 270, 0.15], [840, 510, 270, 0.15]],
  nFar: 200, farBox: [20, 120, 1060, 985],
  nMid: 49, midBox: [45, 195, 1035, 930],
  jellyZone: [210, 260, 510, 790],
  near: [
    [295, 420, 56, 2], [805, 330, 48, 0], [205, 780, 50, 3],
    [855, 815, 42, 1], [435, 175, 40, 0], [655, 845, 46, 3],
  ],
  city: { x0: 40, x1: 1040, depth: 245, windows: 56 },
  deckY: 860, sag: 56,
  gatehouses: [235, "arch", 815, "pitched"],
  pillars: [{ x: 70, w: 110 }, { x: 1010, w: 100 }],
  mistWarm: [[540, 880, 980, 130, 0.20], [540, 540, 860, 180, 0.11]],
  cages: [[245, 395, 32, 2], [830, 555, 42, 0], [540, 250, 26, 3]],
  ledge: "terraces", sigma: [380, 300],
});

const gD = gatesDesktop(), gP = gatesPortrait();
if (gD.minOv < 80 || gP.minOv < 80) throw new Error(`gate closed overlap < 80 (desktop ${gD.minOv.toFixed(1)}, portrait ${gP.minOv.toFixed(1)})`);
const dAll = [...desk, gD.gl, gD.gr], pAll = [...port, gP.gt, gP.gb];

// Per-layer bake: [scale, quality]. Note bakeLayer applies effective scale = min(1, scale * 1.45) and quality >= 40.
// Tuned to keep total bytes <= 450 KB and decoded raster <= 12 MP while keeping hero lantern layers crisp.
const BAKE: Record<string, [number, number]> = {
  void: [0.22, 40], "vault-far": [0.16, 40], "lanterns-far": [0.18, 40], "chains-far": [0.20, 40],
  "hanging-city": [0.26, 40], stalactites: [0.20, 40], "lanterns-mid": [0.28, 40], bridge: [0.19, 40],
  "pillars-mid": [0.18, 40], mist: [0.15, 40], "lanterns-near": [0.32, 42], "strings-near": [0.19, 40],
  "ledge-near": [0.18, 40], "gate-l": [0.19, 40], "gate-r": [0.19, 40], "gate-t-p": [0.19, 40], "gate-b-p": [0.19, 40],
};

const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
const effScales = new Map<string, number>();
for (const l of [...dAll, ...pAll]) {
  const [scale, quality] = BAKE[l.id] ?? BAKE[l.id.replace(/-p$/, "")] ?? [0.4, 42];
  effScales.set(l.id, Math.max(scale, Math.min(1, scale * 1.45)));
  const b = await bakeLayer(SLUG, l, { scale, quality });
  if (!b) throw new Error(`layer ${l.id} empty`);
  baked.set(l.id, b);
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const compose = (width: number, height: number, ls: Layer[]) => ({
  width, height,
  layers: ls.map((l) => {
    const b = baked.get(l.id)!;
    return { id: l.id, src: `/art/${SLUG}/${l.id}.webp`, x: r1(b.x), y: r1(b.y), w: r1(b.w), h: r1(b.h), depth: b.depth };
  }).sort((a, b) => a.depth - b.depth),
});

const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(W, H, dAll), portrait: compose(PW, PH, pAll) }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop", P.void);
await composite(SLUG, "portrait", P.void);

const mpOf = (ls: Layer[]) => ls.reduce((sum, l) => {
  const b = baked.get(l.id)!, s = effScales.get(l.id)!;
  return sum + (b.w * s * b.h * s) / 1e6;
}, 0);

console.log("layers desktop", dAll.length, "portrait", pAll.length);
console.log("bytes total", total, `(KB ${(total / 1024).toFixed(1)}) budget 450 KB`);
console.log("decoded raster MP desktop", mpOf(dAll).toFixed(2), "portrait", mpOf(pAll).toFixed(2), "cap 12.00 MP");
console.log("gate-l rest edge x", gD.restL.map(Math.round), "gate-r", gD.restR.map(Math.round), "closed min overlap", gD.minOv.toFixed(1));
console.log("gate-t-p rest edge y", gP.restT.map(Math.round), "gate-b-p", gP.restB.map(Math.round), "closed min overlap", gP.minOv.toFixed(1));
for (const [id, b] of baked) {
  const s = effScales.get(id)!;
  const rw = Math.round(b.w * s), rh2 = Math.round(b.h * s);
  console.log(" ", id.padEnd(18), String(b.bytes).padStart(7), `${rw}x${rh2} (${((rw * rh2) / 1e6).toFixed(2)} MP)`);
}
