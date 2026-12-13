// b3-scale-flip: a colossal hall seen down its axis, tiny architecture against 900 px columns. Run: npx tsx art/b3-scale-flip/build.ts
// Per-band bake settings (bible s13) need per-layer scale/quality, so layers are baked with bakeLayer and the
// manifest is written here in the exact bakeBeat format.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT, arch, bakeLayer, bridge, column, composite, cut, difference, ellipse, fern, layer, mix, noise, offset,
  pine, rect, rng, roots, ruinWall, scatter, shaft, sheet, stairs, stalactites, tree, union, vine,
  harmonic, densify, ridgeH, structure, structures, STRUCT_KINDS,
  type Frag, type Layer, type Palette, type Poly, type Pt, type Rng, type Shape,
} from "../lib/index.ts";

const SLUG = "b3-scale-flip";
// Direction C: ember family tokens (bible v3 s2)
const EM: Palette = {
  "em-950": "#1a0905", "em-900": "#2b110a", "em-800": "#45190d", "em-700": "#642412", "em-600": "#883318", "em-500": "#b0461f",
  "em-400": "#d8683a", "em-300": "#ee9a66", "em-200": "#f7c7a4", "em-100": "#fce8d8", "sh-em": "#0d0402",
};
const P: Palette = {
  "vault-glow": EM["em-200"]!, "vault-far": EM["em-300"]!, "vault-far-2": mix(EM["em-300"]!, EM["em-400"]!, 0.4),
  "vault-mid": mix(EM["em-400"]!, EM["em-500"]!, 0.5), "vault-mid-2": EM["em-500"]!, "vault-near": EM["em-600"]!,
  "rock-mid": EM["em-700"]!, rock: EM["em-800"]!, "rock-dark": EM["em-900"]!, gate: EM["em-950"]!, sun: EM["em-100"]!,
  vellum: EM["em-200"]!, "rim-warm": EM["em-300"]!, lamp: EM["em-300"]!, "lamp-core": EM["em-100"]!, dust: EM["em-200"]!, shadow: EM["sh-em"]!,
};
const W = 1920, H = 1080, PW = 1080, PH = 1920;
const VP: Pt = [720, 520], PVP: Pt = [540, 640];
const R = (n: number) => rng(30300 + n);

/* ---------- generic helpers ---------- */
type Band = { off: number; blur: number; op: number; rw: number; rm: number; inner?: [number, number] };
const B = {
  far: { off: 4, blur: 6, op: 0.25, rw: 1.5, rm: 0.35 },
  mid: { off: 8, blur: 10, op: 0.35, rw: 2, rm: 0.45, inner: [4, 0.25] },
  hero: { off: 12, blur: 14, op: 0.4, rw: 2.5, rm: 0.5, inner: [6, 0.3] },
  near: { off: 16, blur: 18, op: 0.45, rw: 3, rm: 0.45, inner: [8, 0.35] },
  gate: { off: 22, blur: 26, op: 0.55, rw: 3, rm: 0.5, inner: [10, 0.4] },
} satisfies Record<string, Band>;

const flat = (s: Poly | Shape): Shape => (typeof s[0]?.[0] === "number" ? [s as Poly] : (s as Shape));
const bnd = (s: Poly | Shape) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const ring of flat(s)) for (const [x, y] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1 };
};
/** closed ring with a harmonic micro-edge (open harmonic on the ring plus its first point; the seam is one short segment) */
const hring = (ring: Poly, seed: number, A0: number, L0: number, step = 6): Poly => harmonic([...ring, ring[0]!], seed, A0, L0, 0, step).slice(0, -1);
/** ridge following profile `prof(x)`: harmonic top line (A0, L0) added to the profile, closed to base. top(x) gives the surface. */
function ridgeP(prof: (x: number) => number, x0: number, x1: number, base: number, A0: number, L0: number, seed: number, step = 6) {
  const pts = ridgeH(x0, x1, 0, base, A0, L0, seed, step).slice(0, -2).map(([x, y]) => [x, y + prof(x)] as Pt);
  const top = (xx: number) => { const i = Math.max(0, Math.min(pts.length - 2, Math.floor((xx - x0) / step))); const a = pts[i]!, b = pts[i + 1]!; return a[1] + ((b[1] - a[1]) * (xx - a[0])) / ((b[0] - a[0]) || 1); };
  return { poly: [...pts, [x1, base], [x0, base]] as Poly, top };
}
const BIG = rect(-6000, -6000, 14000, 14000);
const inter = (a: Poly | Shape, b: Poly | Shape): Shape => difference(a, difference(BIG, b));
const interp = (pts: Pt[]) => (x: number) => {
  if (x <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); }
  return pts[pts.length - 1]![1];
};
const rotRect = (cx: number, cy: number, w: number, h: number, a: number): Poly => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
};
const cn = (a: string, b2: string, t: number) => mix(P[a]!, P[b2]!, t);
const ne = (s: Shape) => s.length > 0;

type PaperOpts = { holes?: (Poly | Shape)[]; rm?: number; light?: Pt; opacity?: number; noRim?: boolean; shadow?: false | { dx: number; dy: number; blur: number; opacity: number }; noInner?: boolean; rimTo?: string };
/** rim target: em-200 near the VP, em-300 elsewhere; calm side (rm 0.25) toward em-500; gates toward em-600 */
function rimTarget(o: PaperOpts, bb: { x0: number; y0: number; x1: number; y1: number }, sun: Pt): string {
  if (o.rimTo) return o.rimTo;
  if (o.rm !== undefined && o.rm <= 0.25) return EM["em-500"]!;
  const dx = Math.max(bb.x0 - sun[0], 0, sun[0] - bb.x1), dy = Math.max(bb.y0 - sun[1], 0, sun[1] - bb.y1);
  return Math.hypot(dx, dy) < 160 ? EM["em-200"]! : EM["em-300"]!;
}
/** One sheet with the band recipe: radial light from `sun`, shadow away from it, rim toward it, inner shadow. */
function paper(shape: Poly | Shape, fill: string, b: Band, sun: Pt, o: PaperOpts = {}): Frag {
  const bb = bnd(shape);
  let lx = o.light ? o.light[0] : sun[0] - (bb.x0 + bb.x1) / 2, ly = o.light ? o.light[1] : sun[1] - (bb.y0 + bb.y1) / 2;
  const d = Math.hypot(lx, ly) || 1; lx /= d; ly /= d;
  return sheet(shape, fill, {
    holes: o.holes, opacity: o.opacity,
    shadow: o.shadow === false ? false : { color: P.shadow, blur: b.blur, opacity: b.op, dx: -lx * b.off, dy: -ly * b.off, ...o.shadow },
    edge: o.noRim ? undefined : { light: [lx, ly], width: b.rw, color: mix(fill, rimTarget(o, bb, sun), o.rm ?? b.rm) },
    inner: b.inner && !o.noInner ? { blur: b.inner[0], opacity: b.inner[1], color: P.shadow } : undefined,
  });
}
/** Stacked sheets: same silhouette, each `inset` smaller, fills[0] outermost. */
function pile(shape: Poly | Shape, fills: string[], inset: number, b: Band, sun: Pt, o: PaperOpts = {}): Frag[] {
  const out: Frag[] = [];
  let cur: Shape = union(shape);
  fills.forEach((f, i) => {
    if (!cur.length) return;
    const bb: Band = i ? { ...b, off: b.off * 0.4, blur: b.blur * 0.5, op: b.op * 0.8 } : b;
    out.push(paper(cur, f, bb, sun, o));
    cur = offset(cur, -inset);
  });
  return out;
}
const flatS = (c = 3) => ({ dx: c, dy: c, blur: 4, opacity: 0.25, color: P.shadow! });

function strataBands(r: Rng, x0: number, x1: number, y: number, base: number, bands: number): Shape[] {
  const out: Shape[] = [];
  for (let b = 0; b < bands; b++) {
    const yb = y + ((base - y) * b) / bands * 0.9, pts: Poly = [];
    let x = x0, yy = yb + r.range(-10, 10);
    pts.push([x, yy]);
    while (x < x1) { x = Math.min(x1, x + r.range(50, 190)); pts.push([x, yy], [x, (yy = yb + r.range(-22, 22))]); }
    out.push(union(cut([...pts, [x1, base + 80], [x0, base + 80]], r, 1.2, 40)));
  }
  return out;
}

/* ---------- bg + light tiers ---------- */
function bgLayer(id: string, w: number, h: number, vp: Pt, radii: number[], seed: number): Layer {
  const fills = [cn("vault-far", "vault-glow", 0.3), cn("vault-far", "vault-glow", 0.62), cn("vault-far", "vault-glow", 0.85), P["vault-glow"]!];
  return layer(id, 0, sheet(rect(0, 0, w, h), P["vault-far"]!, { shadow: false }),
    ...radii.map((rad, i) => sheet(hring(ellipse(vp[0], vp[1], rad * 1.25, rad * 0.9, 120), seed * 7 + i, 5, 150, 8), fills[i]!, { shadow: false })));
}

/* ---------- far end wall: tiers of tiny arches (varied) around the exit arch ---------- */
type FarCfg = { vp: Pt; x0: number; x1: number; y0: number; y1: number; tiers: number[]; n: number; seed: number; stairsN: number; bridgesN: number; towersN: number };
function arcadeFar(id: string, c: FarCfg): Layer {
  const r = R(c.seed), out: Frag[] = [], [vx, vy] = c.vp;
  const exit = arch(r, vx, vy + 60, 80, 120, 1);
  out.push(sheet(exit, P.vellum!, { shadow: false }), sheet(offset(exit, -7), P.sun!, { shadow: false }));
  const holes: (Poly | Shape)[] = [exit], sBody: Shape[] = [], sHoles: (Poly | Shape)[] = [];
  const hitExit = (x: number, w: number, by: number, h: number) => x + w / 2 > vx - 62 && x - w / 2 < vx + 62 && by > vy - 72 && by - h < vy + 72;
  c.tiers.forEach((by, k) => {
    let x = c.x0 + r.range(0, 14), pw = 0, pg = 0, slot = 0;
    while (x < c.x1 - 44) {
      let w = r.range(24, 40); for (let t = 0; t < 10 && pw && Math.abs(w - pw) / pw < 0.15; t++) w = r.range(24, 40);
      let gap = r.range(8, 34); for (let t = 0; t < 10 && pg && Math.abs(gap - pg) / pg < 0.1; t++) gap = r.range(8, 34);
      const fifth = slot % 5 === 4;
      if (fifth && (slot / 5 + k) % 2 < 1) {
        const kind = STRUCT_KINDS[(k * 3 + Math.floor(slot / 5) * 5 + r.int(0, 3)) % STRUCT_KINDS.length]!, s = structure(r, kind, x, by + 2, r.range(0.25, 0.35));
        if (!hitExit(x + s.w / 2, s.w, by, s.h)) { sBody.push(s.body); sHoles.push(...s.holes); }
        x += s.w + gap;
      } else if (fifth) x += w + gap; // blank wall
      else {
        const h = w * r.range(1.6, 2.0), cx = x + w / 2;
        if (!hitExit(cx, w, by, h)) holes.push(arch(r, cx, by, w, h, 0.5));
        x += w + gap;
      }
      pw = w; pg = gap; slot++;
    }
    for (let i = 0; i < Math.round(c.n * 1.3); i++) { // tiny windows between rows, sizes 3-8 px
      const wx = c.x0 + r.range(10, c.x1 - c.x0 - 10), y = by + r.range(24, 40), ww = r() < 0.15 ? r.range(7, 9) : r.range(3.5, 6.5);
      if (hitExit(wx, ww, y, ww * 1.8)) continue;
      holes.push(arch(r, wx, y, ww, ww * 1.8, 0.3));
    }
  });
  const merl: Poly[] = [];
  for (let mx = c.x0; mx < c.x1 - 20;) { const mw = r.range(9, 24); merl.push(rect(mx, c.y0 - r.range(6, 12), mw, 12)); mx += mw + r.range(8, 26); }
  const mass = union(hring(rect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0), c.seed + 3, 3, 90), ...merl);
  out.push(...pile(mass, [P["vault-far-2"]!, cn("vault-far-2", "vault-far", 0.5)], 5, B.far, c.vp, { holes }));
  // ledges, bridges, stairs, structures on top of the mass
  const bod: Shape[] = [];
  c.tiers.forEach((by) => bod.push([rect(c.x0 - 4, by + 4, c.x1 - c.x0 + 8, 5)]));
  for (let i = 0; i < c.bridgesN; i++) {
    const k = i % (c.tiers.length - 1), y = (c.tiers[k]! + c.tiers[k + 1]!) / 2 + 8, x = r.range(c.x0 + 20, c.x1 - 130);
    if (x + 100 > vx - 66 && x < vx + 66 && y > vy - 76) continue;
    bod.push(bridge(r, x, x + r.range(70, 110), y, 5, 3));
  }
  for (let i = 0; i < c.stairsN; i++) {
    const by = c.tiers[i % c.tiers.length]!, x = r.range(c.x0 + 10, c.x1 - 60), sw = r.range(30, 56);
    if (x + sw > vx - 62 && x < vx + 62 && by > vy - 72) continue;
    bod.push([stairs(x, by - 24, sw, r.range(16, 26), r.int(5, 10), i % 2 ? 1 : -1)]);
  }
  const top = structures(r, { x0: c.x0 + 10, x1: c.x1 - 10, baseY: () => c.y0 + 8, k: 0.3, n: c.towersN, minGap: 30, maxGap: 110 });
  for (const s of top) { bod.push(s.body); sHoles.push(...s.holes); }
  out.push(paper(union(...bod, ...sBody), P["vault-far"]!, B.far, c.vp, { holes: sHoles }));
  return layer(id, 1, ...out);
}

/* ---------- far bridge with two different gatehouses ---------- */
function bridgeFar(id: string, x0: number, x1: number, y: number, arches: number, seed: number, vp: Pt): Layer {
  const r = R(seed), out: Frag[] = [];
  const sh = bridge(r, x0, x1, y, 10, arches);
  const T1 = structure(r, "tower", x0 + 20, y + 4, 0.3), T2 = structure(r, "gate", x1 - 70, y + 4, 0.3);
  out.push(paper(union(sh, T1.body, T2.body), P["vault-far-2"]!, B.far, vp, { holes: [...T1.holes, ...T2.holes] }));
  const lamps: Poly[] = [], span = x1 - x0 - 140;
  let lx = x0 + 70, pg = 0;
  for (let i = 0; i < 6; i++) {
    lamps.push(ellipse(Math.min(x1 - 50, lx), y - 8, 1.8, 1.8, 6));
    const rem = 5 - i, hi = rem > 0 ? Math.min(180, Math.max(70, (x0 + 70 + span - lx) / rem * 1.25)) : 120;
    let gap = r.range(60, hi);
    for (let t = 0; t < 8 && pg && Math.abs(gap - pg) / pg < 0.1; t++) gap = r.range(60, hi);
    pg = gap; lx += gap;
  }
  out.push(sheet(union(...lamps), P.lamp!, { shadow: false }));
  return layer(id, 2, ...out);
}

/* ---------- colossal arcaded wall (left side of the hall) ---------- */
type Arc = { cx: number; base: number; w: number; h: number };
type WallCfg = { slab: Poly; topAt: (x: number) => number; arcs: Arc[]; seed: number; sun: Pt; xr: [number, number]; yr: [number, number]; ledges: number[]; winN: number; vineN: number; towerXs: number[]; bricksN: number };
function arcadeWall(id: string, c: WallCfg): Layer {
  const r = R(c.seed), out: Frag[] = [];
  const arcP = c.arcs.map((a) => arch(r, a.cx, a.base, a.w, a.h, 1.2));
  const wins: Poly[] = [];
  for (let i = 0, t = 0; i < c.winN && t < 3000; t++) {
    const x = r.range(c.xr[0] + 20, c.xr[1] - 20), y = r.range(c.topAt(x) + 36, c.yr[1]);
    if (c.arcs.some((a) => Math.abs(x - a.cx) < a.w / 2 + 46 && y > a.base - a.h - 46)) continue;
    const w = r() < 0.15 ? r.range(10, 13) : r.range(5.5, 9); wins.push(arch(r, x, y, w, w * r.range(1.4, 1.9), 0.3)); i++;
  }
  const slab = hring(c.slab, c.seed + 5, 5, 90);
  out.push(...pile(slab, [P["vault-mid-2"]!, P["vault-mid"]!, cn("vault-mid", "vault-far-2", 0.35)], 10, B.hero, c.sun, { holes: wins }));
  const inner = offset(slab, -12);
  const bricks = scatter(r, { x0: c.xr[0], y0: c.topAt(c.xr[0]) + 20, x1: c.xr[1], y1: c.yr[1] }, c.bricksN, (x, y) => cut(rect(x, y, r.range(10, 26), r.range(5, 9)), r, 0.6, 20));
  const bi = inter(bricks, inner);
  if (ne(bi)) out.push(sheet(bi, cn("vault-mid", "vault-mid-2", 0.55), { shadow: false }));
  const lg = inter(union(...c.ledges.map((y) => cut(rect(c.xr[0] - 40, y, c.xr[1] - c.xr[0] + 80, 14), r, 1.5, 34))), inner);
  if (ne(lg)) out.push(paper(lg, cn("vault-mid", "vault-far-2", 0.7), B.mid, c.sun));
  // arches far to near: 3 frame tiers, 3 interior tiers, stairs
  for (let i = c.arcs.length - 1; i >= 0; i--) {
    const a = c.arcs[i]!, ap = arcP[i]!;
    ([[34, P["vault-mid"]!], [22, P["vault-far-2"]!], [10, P["vault-far"]!]] as [number, string][]).forEach(([off, f]) => out.push(paper(offset(ap, off), f, B.mid, c.sun, { rm: 0.5 })));
    out.push(...pile(ap, [cn("vault-far", "vault-glow", 0.25), cn("vault-far", "vault-glow", 0.55), cn("vault-far", "vault-glow", 0.85)], 14, B.far, c.sun));
    const sw = a.w * 0.56, st = stairs(a.cx - sw / 2, a.base - a.h * 0.34, sw, a.h * 0.26, 9, i % 2 ? 1 : -1);
    out.push(paper(st, cn("vault-mid", "vault-far-2", 0.4), B.far, c.sun));
    const wn: Poly[] = [];
    for (let wx = a.cx - a.w * 0.28; wx <= a.cx + a.w * 0.28; wx += r.range(16, 36)) {
      if (r() < 0.3) continue;
      const ww = r() < 0.15 ? r.range(8.5, 11) : r.range(4, 7.5), wy = a.base - a.h * r.range(0.56, 0.72);
      wn.push(arch(r, wx, wy, ww, ww * r.range(1.4, 1.9), 0.2));
    }
    if (wn.length) out.push(sheet(union(...wn), P["vault-mid-2"]!, { shadow: false }));
  }
  const vines: Shape[] = [], ferns: Shape[] = [];
  for (let i = 0; i < c.vineN; i++) { const x = r.range(c.xr[0], c.xr[1]); vines.push(vine(r, x, c.topAt(x) + r.range(26, 44), r.range(60, 190), 10)); }
  for (let i = 0; i < c.vineN; i++) { const x = r.range(c.xr[0], c.xr[1]); ferns.push(fern(r, x, c.topAt(x) + 6, r.range(20, 40), r.range(-0.5, 0.5))); }
  out.push(sheet(union(...vines, ...ferns), P["vault-near"]!, { shadow: flatS(3) }));
  const tb: Shape[] = [], th: (Poly | Shape)[] = [];
  for (const s of structures(r, { x0: c.xr[0] + 20, x1: c.xr[1] - 20, baseY: (x) => c.topAt(x) + 8, k: 0.6, n: c.towerXs.length + 2, minGap: 30, maxGap: 90 })) { tb.push(s.body); th.push(...s.holes); }
  out.push(paper(union(...tb), P["vault-mid-2"]!, B.mid, c.sun, { holes: th }));
  return layer(id, 4, ...out);
}

/* ---------- cliff city: right wall in shadow (desktop calm) / lit above litY (portrait) ---------- */
type Wall = { side: 1 | -1; edge: (y: number) => number; cw: number; y0: number; y1: number; ledges: number[]; litY: number; sun: Pt; seed: number; k: number; stairsN: number };
function cliffCity(w: Wall): Frag[] {
  const r = R(w.seed), n2 = noise(w.seed), L = w.side === 1, out: Frag[] = [];
  const ex = (y: number) => w.edge(y) + n2(y / 110, 1) * 22;
  const outerX = L ? -90 : w.cw + 90;
  const raw: Poly = [];
  for (let y = w.y0; y <= w.y1; y += 28) raw.push([ex(y), y]);
  const pts = harmonic(raw, w.seed + 7, 10, 130, 30, 6);
  const sil: Poly = [[outerX, w.y0], ...pts, [outerX, w.y1]];
  const span = (y: number): [number, number] => (L ? [-40, ex(y) - 38] : [ex(y) + 38, w.cw + 40]);
  const calm = [P["rock-dark"]!, P.rock!, cn("rock", "rock-mid", 0.5)], lit = [P["vault-mid"]!, P["vault-mid-2"]!, P["vault-near"]!];
  if (w.litY <= w.y0) out.push(...pile(sil, calm, 16, B.hero, w.sun, { rm: 0.25 }));
  else {
    out.push(...pile(sil, calm, 16, B.hero, w.sun, { rm: 0.25 }));
    out.push(...pile(inter(sil, cut(rect(-300, -300, w.cw + 600, w.litY + 300), r, 5, 36)), lit, 16, B.hero, w.sun));
  }
  const inner = offset(sil, -36);
  const bandFills = [cn("rock", "rock-mid", 0.9), cn("rock", "rock-mid", 0.65), cn("rock", "rock-mid", 0.4), P.rock!];
  const b0 = w.y0 + 90;
  const sx0 = L ? -90 : w.cw - 700, sx1 = L ? 700 : w.cw + 90;
  strataBands(r, sx0, sx1, b0, w.y1, bandFills.length).forEach((s, i) => { const q = inter(s, inner); if (ne(q)) out.push(sheet(q, bandFills[i]!, { shadow: { dx: 0, dy: 6, blur: 8, opacity: 0.25, color: P.shadow }, edge: { light: [0, -1], width: 1.5, color: mix(bandFills[i]!, EM["em-500"]!, 0.2) } })); });
  const wins: Poly[] = [], winFrames: Poly[] = [], ledgeS: Poly[] = [], bld: Shape[] = [], bldH: (Poly | Shape)[] = [], cols: Shape[] = [], ferns: Shape[] = [], vines: Shape[] = [], stairS: Poly[] = [], rts: Shape[] = [];
  w.ledges.forEach((y, i) => {
    const [a, b] = span(y), next = w.ledges[i + 1] ?? w.y1 + 60;
    const sx = L ? a : a + r.range(0, 60), ex1 = L ? b - r.range(0, 60) : b;
    if (ex1 - sx < 120) return;
    const th = r.range(15, 22);
    ledgeS.push(cut(rect(sx, y, ex1 - sx, th), r, 1.6, 34));
    for (const rowY of [y + 46, y + 72]) {
      if (rowY > next - 16) continue;
      for (let x = sx + 8; x < ex1 - 8; x += r.range(16, 58)) {
        if (r() < 0.4) continue;
        const ww = (r() < 0.12 ? r.range(8, 11) : r.range(4, 7.5)) * (w.k > 0.9 ? 1 : 1.1), hh = ww * r.range(1.5, 2);
        wins.push(arch(r, x, rowY, ww, hh, 0.3)); winFrames.push(arch(r, x, rowY + 1.5, ww + 3.5, hh + 3, 0.3));
      }
    }
    for (let k = 0; k < 3; k++) {
      const x = r.range(sx + 20, ex1 - 20), prev = i ? w.ledges[i - 1]! : null;
      if (prev !== null) cols.push(column(r, x, y, 16 * w.k * r.range(0.8, 1.3), Math.min(y - prev - 14, 100 * w.k * r.range(0.5, 1)), r() < 0.4));
    }
    const kt = w.k * (0.5 + 0.1 * ((i * 2) % 3));
    for (const s of structures(r, { x0: sx + r.range(0, 30), x1: ex1, baseY: () => y + 2, k: kt, n: 12, minGap: 20, maxGap: 90 })) { bld.push(s.body); bldH.push(...s.holes); }
    for (let k = 0; k < 3; k++) ferns.push(fern(r, r.range(sx + 10, ex1 - 10), y + 1, r.range(16, 32), r.range(-0.5, 0.5)));
    for (let k = 0; k < 4; k++) vines.push(vine(r, r.range(sx + 10, ex1 - 10), y + th - 2, r.range(36, 112), 9));
    for (let k = 0; k < 2; k++) rts.push(roots(r, r.range(sx + 20, ex1 - 20), y + th - 2, 22, r.range(50, 100), 3, 1));
    if (i >= 1 && i <= w.stairsN) { const pr = [[104, 70, 15], [64, 52, 8], [84, 40, 11], [120, 64, 17]][(i - 1) % 4]!, sw = pr[0]! * r.range(0.9, 1.1), sxx = r.range(sx + 20, Math.max(sx + 21, ex1 - sw - 20)), sh = pr[1]!; stairS.push(stairs(sxx, y - sh, sw, sh, pr[2]!, r() < 0.5 ? 1 : -1)); }
  });
  out.push(sheet(union(...winFrames), cn("rock", "rock-mid", 0.5), { shadow: false }));
  out.push(sheet(union(...wins), P.gate!, { shadow: false }));
  out.push(paper(union(...ledgeS), cn("rock-mid", "rock", 0.4), B.mid, w.sun, { rm: 0.25 }));
  if (cols.length) out.push(paper(union(...cols), P["rock-mid"]!, B.mid, w.sun, { rm: 0.25 }));
  if (stairS.length) out.push(paper(union(...stairS), P["rock-dark"]!, B.mid, w.sun, { rm: 0.25 }));
  out.push(paper(union(...bld), P["rock-dark"]!, B.mid, w.sun, { holes: bldH, rm: 0.25 }));
  out.push(sheet(union(...vines, ...ferns, ...rts), P["rock-dark"]!, { shadow: false }));
  return out;
}

/* ---------- floor: stepped terraces descending to the exit, trees, stairs, ruins, a river of light ---------- */
type FloorCfg = {
  f: (x: number) => number; offs: number[]; litFills: string[]; calmFills: string[]; litN: number; split: number | null; x0: number; x1: number; base: number;
  seed: number; sun: Pt; trees: number[]; th: [number, number]; winN: number; clearX?: [number, number];
  river?: { afterK: number; x0: number; y0: number; y1: number; hw0: number; grow: number; meander: number };
};
function floorFrags(c: FloorCfg): { frags: Frag[]; r: Rng } {
  const r = R(c.seed), out: Frag[] = [];
  const split = c.split === null ? null : cut(rect(c.split, -200, 3000, 3400), r, 6, 50);
  const blocked0 = (x: number, w = 0) => c.clearX !== undefined && x + w > c.clearX[0] && x < c.clearX[1];
  c.offs.forEach((o, k) => {
    const b = ridgeP((x) => c.f(x) + o, c.x0, c.x1, c.base, 30, 160, c.seed * 13 + k * 7);
    const litK = k < c.litN;
    if (split) {
      const left = difference(b.poly, split), right = inter(b.poly, split);
      if (ne(left)) out.push(paper(left, litK ? c.litFills[k]! : c.calmFills[k]!, B.mid, c.sun, { rm: litK ? 0.45 : 0.25 }));
      if (ne(right)) out.push(paper(right, c.calmFills[k]!, B.mid, c.sun, { rm: 0.25 }));
    } else out.push(paper(b.poly, litK ? c.litFills[k]! : c.calmFills[k]!, B.mid, c.sun, { rm: litK ? 0.45 : 0.25 }));
    const isLit = (x: number) => litK && (c.split === null || x < c.split);
    const LsP: Poly[] = [], CsP: Poly[] = [], LwH: Poly[] = [], CwH: Poly[] = [], Lw: Shape[] = [], Cw: Shape[] = [], Lt: Shape[] = [], Ct: Shape[] = [], Lc: Shape[] = [], Cc: Shape[] = [];
    for (let i = 0; i < c.winN; i++) { const x = r.range(c.x0 + 10, c.x1 - 10), w = r.range(4, 7), y = b.top(x) + r.range(14, 34); (isLit(x) ? LsP : CsP).push(arch(r, x, y, w, w * 1.7, 0.3)); }
    out.push(sheet(union(...(LsP.length ? LsP : [rect(0, 0, 0.1, 0.1)])), P["rock-dark"]!, { shadow: false }));
    if (CsP.length) out.push(sheet(union(...CsP), P["rock-dark"]!, { shadow: false }));
    for (let left = c.trees[k] ?? 0; left > 0;) { // clusters of 1-4, heights varied >= 15%
      const n = Math.min(left, r.int(1, 5)); left -= n;
      let x = r.range(c.x0 + 60, c.x1 - 80), pv = 0;
      for (let j = 0; j < n; j++) {
        let h = r.range(c.th[0] + k * 3, c.th[1]); for (let t = 0; t < 10 && pv && Math.abs(h - pv) / pv < 0.15; t++) h = r.range(c.th[0] + k * 3, c.th[1]);
        pv = h;
        if (k > 0 || !blocked0(x, 12)) (isLit(x) ? Lt : Ct).push((j + k) % 2 ? pine(r, x, b.top(x) + 3, h) : tree(r, x, b.top(x) + 3, h));
        x += r.range(9, 16);
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = r.range(c.x0 + 60, c.x1 - 100), sw = r.range(54, 70);
      if (k > 0 || !blocked0(x, sw)) (isLit(x) ? Lc : Cc).push([stairs(x, b.top(x) - 26, sw, 26, 8, i ? 1 : -1)]);
      const x2 = r.range(c.x0 + 60, c.x1 - 100), rw = r.range(90, 150);
      if (k > 0 || !blocked0(x2, rw)) {
        const q = ruinWall(r, x2, b.top(x2) + 2, rw, r.range(34, 56));
        if (isLit(x2)) { Lw.push(q.body); LwH.push(...q.holes); } else { Cw.push(q.body); CwH.push(...q.holes); }
      }
      const x3 = r.range(c.x0 + 60, c.x1 - 60);
      if (k > 0 || !blocked0(x3, 20)) (isLit(x3) ? Lc : Cc).push(column(r, x3, b.top(x3) + 2, r.range(14, 18), r.range(40, 70), true));
    }
    const lf = k < 2 ? P["vault-near"]! : P["rock-mid"]!;
    if (Lt.length) out.push(sheet(union(...Lt), lf, { shadow: flatS() }));
    if (Ct.length) out.push(sheet(union(...Ct), P["rock-dark"]!, { shadow: flatS() }));
    if (Lw.length) out.push(paper(union(...Lw), P["vault-mid-2"]!, B.mid, c.sun, { holes: LwH }));
    if (Cw.length) out.push(paper(union(...Cw), P.rock!, B.mid, c.sun, { holes: CwH, rm: 0.25 }));
    if (Lc.length) out.push(paper(union(...Lc), P["vault-near"]!, B.mid, c.sun, { rm: 0.4 }));
    if (Cc.length) out.push(paper(union(...Cc), P.rock!, B.mid, c.sun, { rm: 0.25 }));
    if (c.river && k === c.river.afterK) out.push(...riverFrags(r, c.river.x0, c.river.y0, c.river.y1, c.river.hw0, c.river.grow, c.river.meander));
  });
  return { frags: out, r };
}
/** River of light: a meandering vellum ribbon with dark banks and ripple slits. */
function riverFrags(r: Rng, x0: number, y0: number, y1: number, hw0: number, grow: number, meander: number): Frag[] {
  const cx = (y: number) => x0 + Math.sin((y - y0) / 95) * meander * Math.min(1, (y - y0) / 200);
  const hw = (y: number) => hw0 + (y - y0) * grow;
  const ribbon = (k: number): Poly => {
    const Lp: Pt[] = [], Rp: Pt[] = [];
    for (let y = y0; y <= y1; y += 24) { Lp.push([cx(y) - hw(y) * k + r.range(-2, 2), y]); Rp.push([cx(y) + hw(y) * k + r.range(-2, 2), y]); }
    return [...Lp, ...Rp.reverse()];
  };
  const main = ribbon(1), inner = ribbon(0.5);
  const slits = Array.from({ length: 18 }, () => { const y = r.range(y0 + 30, y1 - 12); return ellipse(cx(y) + r.range(-hw(y) * 0.6, hw(y) * 0.6), y, r.range(14, 40) * (0.5 + (y - y0) / 450), 2.2, 10); });
  return [
    sheet(offset(main, 8), cn("vault-mid-2", "vault-near", 0.5), { shadow: false }),
    sheet(difference(main, ...slits), P.vellum!, { shadow: false, opacity: 0.7 }),
    sheet(inner, P.sun!, { shadow: false, opacity: 0.5 }),
  ];
}

/* ---------- colossal columns ---------- */
type Col = { x: number; base: number; w: number; h: number; calm?: boolean; litY?: number; seed: number };
function columnsLayer(id: string, cols: Col[], sun: Pt): Layer {
  const out: Frag[] = [];
  const calmF = [P.rock!, P["rock-mid"]!, cn("rock-mid", "rock", 0.5)], litF = [P["vault-near"]!, P["vault-mid-2"]!, P["vault-mid"]!];
  const flutes = (x: number, w: number, y0: number, y1: number, fill: string) => sheet(union(...[-0.28, -0.1, 0.1, 0.28].map((t) => rect(x + t * w - 1.5, y0, 3, y1 - y0))), fill, { shadow: false });
  for (const c of cols) {
    const r = R(c.seed), sh = column(r, c.x, c.base, c.w, c.h, false), inset = Math.max(8, c.w * 0.14);
    const top = c.base - c.h;
    if (c.calm) { out.push(...pile(sh, calmF, inset, B.hero, sun, { rm: 0.25 })); out.push(flutes(c.x, c.w, top + c.h * 0.12, c.base - c.h * 0.1, P["rock-mid"]!)); }
    else if (c.litY) {
      out.push(...pile(sh, calmF, inset, B.hero, sun, { rm: 0.25 }));
      out.push(flutes(c.x, c.w, c.litY + 20, c.base - c.h * 0.08, P["rock-mid"]!));
      out.push(...pile(inter(sh, rect(-100, -400, 1400, c.litY + 400)), litF, inset, B.hero, sun));
      out.push(flutes(c.x, c.w, top + c.h * 0.12, c.litY - 24, cn("vault-mid", "vault-mid-2", 0.6)));
    } else { out.push(...pile(sh, litF, inset, B.hero, sun)); out.push(flutes(c.x, c.w, top + c.h * 0.12, c.base - c.h * 0.1, cn("vault-mid", "vault-mid-2", 0.6))); }
    const cw = c.w, kind = cols.indexOf(c) % 3, cx = c.x, ct = top;
    const cap: Shape = kind === 0
      ? union([[cx - cw * 0.95, ct - 4], [cx + cw * 0.95, ct - 4], [cx + cw * 0.6, ct + cw * 0.5], [cx - cw * 0.6, ct + cw * 0.5]], rect(cx - cw * 1.05, ct - 16, cw * 2.1, 13))
      : kind === 1 ? union(rect(cx - cw * 0.9, ct - 6, cw * 1.8, 8), rect(cx - cw * 0.75, ct + 2, cw * 1.5, 8), rect(cx - cw * 0.6, ct + 10, cw * 1.2, 8), rect(cx - cw * 1.0, ct - 16, cw * 2, 10))
      : union(ellipse(cx - cw * 0.72, ct + 10, cw * 0.28, cw * 0.28, 16), ellipse(cx + cw * 0.72, ct + 10, cw * 0.28, cw * 0.28, 16), rect(cx - cw * 0.85, ct - 12, cw * 1.7, 12), [[cx - cw * 0.5, ct], [cx + cw * 0.5, ct], [cx + cw * 0.4, ct + 26], [cx - cw * 0.4, ct + 26]]);
    out.push(paper(cap, c.calm || (c.litY && top > c.litY) ? calmF[1]! : litF[1]!, B.mid, sun, { rm: c.calm ? 0.25 : undefined }));
    const rt: Shape[] = [];
    for (let k = 0; k < 5; k++) rt.push(roots(r, c.x + r.range(-c.w * 0.3, c.w * 0.3), top + c.h * (0.2 + 0.17 * k) * r.vary(0.1), c.w * 0.9, r.range(90, 170), 3, 1));
    rt.push(vine(r, c.x - c.w * 0.4, top + c.h * 0.3, 190, 10), vine(r, c.x + c.w * 0.35, top + c.h * 0.5, 140, 10));
    out.push(sheet(union(...rt), P["rock-dark"]!, { shadow: false }));
    const sx = c.w * 1.55;
    out.push(paper(union(rect(c.x - sx, c.base - 10, sx * 2, 12), rect(c.x - sx * 0.8, c.base - 22, sx * 1.6, 12)), c.calm || c.litY ? P["rock-mid"]! : P["vault-near"]!, B.mid, sun, { rm: c.calm || c.litY ? 0.25 : 0.35 }));
  }
  return layer(id, 7, ...out);
}

/* ---------- atmosphere ---------- */
function shaftsLayer(id: string, xs: number[], y: number, len: number, angles: number[], ops: number[]) {
  return layer(id, 8, ...xs.map((x, i) => shaft(x, y, 36, 150, len * (0.9 + 0.1 * (i % 2)), angles[i]!, P.vellum!, ops[i % ops.length]!)));
}
function dustLayer(id: string, region: { x0: number; y0: number; x1: number; y1: number }, seed: number, n = 75) {
  const r = R(seed);
  // rising ember specks: 2-5 px, em-200 / em-300, opacity 0.4-0.8
  const groups: [string, number, number][] = [[P.dust!, 0.8, 0.3], [P.dust!, 0.55, 0.25], [P.lamp!, 0.7, 0.25], [P.lamp!, 0.4, 0.2]];
  return layer(id, 12, ...groups.map(([col, op, share]) =>
    sheet(scatter(r, region, Math.round(n * share), (x, y) => { const d = r.range(1.5, 2.5); return ellipse(x, y, d, d * r.range(0.9, 1.3), 6); }, 18), col, { shadow: false, opacity: op })));
}

/* ---------- ribbed ceiling ---------- */
function ceilingLayer(id: string, c: { w: number; band: number; vp: Pt; seed: number; oculi: number[]; litX: number; rootsN: number }): Layer {
  const r = R(c.seed), n2 = noise(c.seed), out: Frag[] = [], [vx, vy] = c.vp;
  const botRaw: Poly = [];
  for (let x = -220; x <= c.w + 220; x += 50) botRaw.push([x, c.band - 22 + n2(x / 130, 3) * 10]);
  const bot = harmonic(botRaw, c.seed + 3, 9, 170, 0, 6);
  const poly: Poly = [[-220, -240], [c.w + 220, -240], ...bot.reverse()];
  const nC = c.w > 1500 ? 6 : 4, slot = (c.w + 440) / nC, stal: Shape[] = []; // 4-6 clusters with gaps
  for (let i = 0; i < nC; i++) { const a0 = -220 + slot * i + r.range(10, slot * 0.25); stal.push(stalactites(r, a0, a0 + r.range(slot * 0.3, slot * 0.55), c.band - 14, r.range(70, 140), r.int(3, 7))); }
  const shape = union(poly, ...stal);
  const oc = c.oculi.map((x) => cut(ellipse(x, c.band * 0.42, 26, 16, 20), r, 1, 20));
  out.push(sheet(union(...oc.map((o) => offset(o, 3))), P.vellum!, { shadow: false }));
  out.push(...pile(shape, [P.rock!, P["rock-mid"]!, cn("rock", "rock-mid", 0.5)], 14, B.near, c.vp, { holes: oc, rm: 0.25 }));
  const inner = offset(shape, -12);
  const ribsL: Poly[] = [], ribsR: Poly[] = [];
  for (let i = -9; i <= 9; i++) {
    const xi = vx + (i + r.range(-0.1, 0.1)) * 135, yb = c.band - 10, t = (-120 - vy) / (yb - vy), xt = vx + (xi - vx) * t, wb = r.range(14, 30), wt = wb * t;
    const q: Poly = [[xi - wb / 2, yb], [xt - wt / 2, -120], [xt + wt / 2, -120], [xi + wb / 2, yb]];
    (xi < c.litX ? ribsL : ribsR).push(cut(q, r, 1.2, 40));
  }
  const rl = inter(union(...ribsL), inner), rr = inter(union(...ribsR), inner);
  if (ne(rl)) out.push(paper(rl, cn("vault-near", "vault-mid-2", 0.4), B.mid, c.vp, { holes: [] }));
  if (ne(rr)) out.push(paper(rr, cn("rock", "rock-mid", 0.6), B.mid, c.vp, { rm: 0.25 }));
  const beams = [0.28, 0.6].map((t) => cut(rect(-200, c.band * t, c.w + 400, 14), r, 1.2, 40));
  const bm = inter(union(...beams), inner);
  if (ne(bm)) out.push(paper(bm, cn("rock", "rock-mid", 0.4), B.mid, c.vp, { rm: 0.25 }));
  const cof: Poly[] = [];
  for (let i = 0; i < 60; i++) { const x = r.range(-100, c.w + 100), y = r.range(8, c.band - 50); cof.push(rect(x, y, r.range(8, 16), r.range(4, 7))); }
  const cf = inter(union(...cof), inner);
  if (ne(cf)) out.push(sheet(cf, P["rock-dark"]!, { shadow: false }));
  const rt: Shape[] = [];
  for (let i = 0; i < c.rootsN; i++) { const x = r.range(-100, c.w + 100); rt.push(roots(r, x, c.band - 14, 50, r.range(60, 190), 4, 1)); }
  out.push(sheet(union(...rt), P["rock-dark"]!, { shadow: false }));
  return layer(id, 9, ...out);
}

/* ---------- near stair, balustrade ---------- */
function stairsNear(id: string, c: { x: number; y: number; w: number; h: number; steps: number; landing: number; seed: number; sun: Pt }): Layer {
  const r = R(c.seed), out: Frag[] = [];
  const body = union(hring(union(stairs(c.x, c.y, c.w, c.h, c.steps, 1), rect(c.x + c.w - 4, c.y, c.landing + 4, c.h))[0]!, c.seed, 5, 120, 6));
  out.push(...pile(body, [P["rock-dark"]!, P.rock!, cn("rock", "rock-mid", 0.5)], 12, B.near, c.sun, { rm: 0.25 }));
  const sw = c.w / c.steps, tr: Poly[] = [], posts: Poly[] = [], cr: Poly[] = [];
  for (let k = 0; k < c.steps; k++) {
    const ty = c.y + c.h - ((k + 1) / c.steps) * c.h;
    tr.push(rect(c.x + k * sw, ty, sw, 5));
    if (k % 2 === 0 && r() > 0.3) { const h = r.range(14, 48), pw = r.range(7, 11), px = c.x + k * sw + sw * r.range(0.2, 0.4); posts.push(rect(px, ty - h, pw, h), rect(px - 2, ty - h - 6, pw + 4, 6)); if (r() < 0.5) posts.push(rect(px + pw, ty - h + 5, sw * r.range(1, 2) - 9, 5)); }
  }
  for (let k = 0; k < 4; k++) { if (r() < 0.25) continue; const h = r.range(14, 36), px = c.x + c.w + 20 + k * 58 * r.range(0.9, 1.2); posts.push(rect(px, c.y - h, r.range(7, 11), h), rect(px - 2, c.y - h - 6, 13, 6)); }
  for (let i = 0; i < 30; i++) { const x = r.range(c.x + 30, c.x + c.w + c.landing - 30), y = r.range(c.y + 40, c.y + c.h - 30); cr.push(rotRect(x, y, 3.5, r.range(24, 60), r.range(1.1, 2.0))); }
  out.push(sheet(union(...tr), cn("rock", "rock-mid", 0.75), { shadow: false }));
  out.push(sheet(union(...cr), P["rock-dark"]!, { shadow: false }));
  out.push(paper(union(...posts), P.rock!, B.mid, c.sun, { rm: 0.25 }));
  const fr = Array.from({ length: 6 }, () => fern(r, r.range(c.x, c.x + c.w), c.y + c.h - 4, r.range(24, 44), r.range(-0.5, 0.5)));
  out.push(sheet(union(...fr), P["rock-dark"]!, { shadow: false }));
  return layer(id, 10, ...out);
}

/* ---------- near ground lip ---------- */
function rockNear(id: string, seed: number, x0: number, x1: number, prof: Pt[], base: number, sun: Pt, fernN: number): Layer {
  const r = R(seed), out: Frag[] = [], pr = interp(prof);
  const t = ridgeP(pr, x0, x1, base, 30, 120, seed * 3);
  out.push(...pile(t.poly, [P["rock-dark"]!, P.rock!, cn("rock-dark", "rock", 0.5)], 12, B.near, sun, { rm: 0.25 }));
  const peb = scatter(r, { x0: x0 + 10, y0: pr(x0 + 400) + 30, x1: x1 - 10, y1: pr(x0 + 400) + 110 }, 44, (x, y) => cut(rect(x, y, r.range(6, 20), r.range(4, 10)), r, 1, 8));
  out.push(sheet(peb, P.rock!, { shadow: false }));
  const cracks = Array.from({ length: 20 }, () => { const x = r.range(x0 + 20, x1 - 20), y = pr(x) + r.range(30, 90), l = r.range(24, 70), a = r.range(1.1, 2.0); return rotRect(x, y, 3.5, l, a); });
  out.push(sheet(union(...cracks), P["rock-dark"]!, { shadow: false }));
  const stones: Shape[] = [];
  for (let i = 0; i < 16; i++) { const x = r.range(x0 + 30, x1 - 30); stones.push([cut([[x, t.top(x) + 2], [x + r.range(14, 30), t.top(x) + 2], [x + r.range(10, 24), t.top(x) - r.range(12, 26)], [x + 3, t.top(x) - r.range(6, 18)]], r, 0.8, 12)]); }
  out.push(paper(union(...stones), P.rock!, B.mid, sun, { rm: 0.25 }));
  const fr: Shape[] = [], rt: Shape[] = [];
  for (let i = 0; i < fernN; i++) { const x = r.range(x0 + 10, x1 - 10); fr.push(fern(r, x, t.top(x) + 3, r.range(26, 58), r.range(-0.6, 0.6))); }
  for (let i = 0; i < Math.round(fernN / 2); i++) { const x = r.range(x0 + 30, x1 - 30); rt.push(roots(r, x, t.top(x) + 8, 30, r.range(40, 100), 4, 1)); }
  out.push(sheet(union(...fr, ...rt), P["rock-dark"]!, { shadow: false }));
  return layer(id, 11, ...out);
}

/* ---------- near hanging roots ---------- */
function rootsNear(id: string, c: { xs: number[]; topY: number; seed: number; sun: Pt; lenMax: number; sparseFrom: number }): Layer {
  const r = R(c.seed), a: Shape[] = [], g: Shape[] = [];
  for (const x of c.xs) {
    if (x > c.sparseFrom && r() < 0.5) continue;
    const len = r.range(c.lenMax * 0.5, c.lenMax);
    (r() < 0.3 ? g : a).push(roots(r, x, c.topY - 24, r.range(40, 110), len, r.int(3, 5), 1));
    (r() < 0.3 ? g : a).push(vine(r, x + r.range(-40, 40), c.topY - 24, r.range(110, c.lenMax * 0.95), 16));
  }
  return layer(id, 13, paper(union(...a), P["rock-dark"]!, B.near, c.sun, { rm: 0.25 }), paper(union(...g), P.gate!, B.near, c.sun, { rm: 0.25 }));
}

/* ---------- gates ---------- */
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
function edgePts(r: Rng, segs: Seg[], vOf: (p: number) => number): Pt[] {
  const pts: Pt[] = [];
  for (const s of segs) { const n = Math.max(1, Math.round((s.b - s.a) / 28)); for (let i = 0; i <= n; i++) pts.push([vOf(s.p) + r.range(-4, 4), s.a + ((s.b - s.a) * i) / n]); }
  return pts;
}
function crossY(poly: Poly, c: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) out.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1]));
  }
  return out;
}
/** Tone-on-tone body: strata, bricks, niches, columns, ruins, roots, so a closed gate is never a flat slab. */
function gateBody(r: Rng, inner: Shape, bx: [number, number], by: [number, number], sun: Pt, dens: number): Frag[] {
  const out: Frag[] = [], G = P.gate!, D = P["rock-dark"]!, K = P.rock!;
  const nb = Math.round((by[1] - by[0]) / 170);
  strataBands(r, bx[0], bx[1], by[0], by[1], nb).forEach((s, i) => {
    const f = mix(G, D, 0.2 + 0.55 * ((i * 0.61) % 1)), q = inter(s, inner);
    if (ne(q)) out.push(sheet(q, f, { shadow: { dx: 0, dy: 8, blur: 10, opacity: 0.3, color: P.shadow }, edge: { light: [0, -1], width: 1.5, color: mix(f, P["vault-near"]!, 0.18) } }));
  });
  const area = (bx[1] - bx[0]) * (by[1] - by[0]) / 1e6;
  const br = inter(scatter(r, { x0: bx[0], y0: by[0], x1: bx[1], y1: by[1] }, Math.round(120 * area * dens), (x, y) => cut(rect(x, y, r.range(14, 34), r.range(6, 11)), r, 0.6, 20)), inner);
  if (ne(br)) out.push(sheet(br, mix(G, D, 0.8), { shadow: false }));
  const nich: Poly[] = [];
  for (let y = by[0] + 120; y < by[1] - 100; y += 170) for (let x = bx[0] + 40; x < bx[1] - 40; x += r.range(70, 120)) if (r() < 0.7) { const w = r.range(30, 46); nich.push(arch(r, x, y, w, w * 1.9, 0.6)); }
  const ni = inter(union(...nich), inner);
  if (ne(ni)) out.push(sheet(ni, G, { shadow: false }));
  const cols: Shape[] = [], rwB: Shape[] = [], rwH: Poly[] = [];
  for (let i = 0; i < Math.round(8 * area * dens); i++) { const x = r.range(bx[0] + 30, bx[1] - 30), y = r.range(by[0] + 200, by[1] - 40); cols.push(column(r, x, y, r.range(34, 58), r.range(140, 300), true)); }
  for (let i = 0; i < Math.round(7 * area * dens); i++) { const x = r.range(bx[0] + 30, bx[1] - 200), y = r.range(by[0] + 100, by[1] - 40), q = ruinWall(r, x, y, r.range(130, 220), r.range(50, 80)); rwB.push(q.body); rwH.push(...q.holes); }
  const co = inter(union(...cols), inner);
  if (ne(co)) out.push(paper(co, mix(D, K, 0.35), B.mid, sun, { rm: 0.25, rimTo: P["vault-near"]! }));
  const rw = inter(union(...rwB), inner);
  if (ne(rw)) out.push(paper(rw, mix(D, K, 0.15), B.mid, sun, { holes: rwH, rm: 0.25, rimTo: P["vault-near"]! }));
  const rt: Shape[] = [];
  for (let i = 0; i < Math.round(14 * area * dens); i++) { const x = r.range(bx[0] + 30, bx[1] - 30), y = r.range(by[0], by[1] - 200); rt.push(roots(r, x, y, 40, r.range(80, 200), 4, 1), vine(r, x + 20, y, r.range(90, 200), 12)); }
  const ro = inter(union(...rt), inner);
  if (ne(ro)) out.push(sheet(ro, D, { shadow: false }));
  return out;
}
function makeGate(id: string, depth: number, side: 1 | -1, xOf: (p: number) => number, outer: number, lo: number, hi: number, segs: Seg[], seed: number, sun: Pt, rm: number, bx: [number, number], dens: number, lipSeed = seed + 3) {
  const r = R(seed), d = R(seed + 1), nx = side;
  const pts = edgePts(r, segs, xOf), dn = densify(pts, 6), hl = harmonic(dn, lipSeed, 5, 80, 20, 1000), lip: Pt[] = hl.map(([x, y], i) => [dn[i]![0] + side * Math.hypot(x - dn[i]![0], y - dn[i]![1]), dn[i]![1]] as Pt); // inward-only so the closed overlap never shrinks // harmonic inner lip (rest edges are read from the raw pts)
  const poly: Poly = [[outer, lo], ...lip, [outer, hi]];
  const out: Shape[] = [];
  segs.forEach((s, i) => {
    const nxt = segs[i + 1]; if (!nxt) return;
    const va = xOf(s.p), vb = xOf(nxt.p), u = s.b, cx = (va + vb) / 2;
    const up = side === -1 ? vb < va : vb > va;
    if (up) { const t = d(); out.push(t < 0.3 ? fern(d, cx, u, d.range(24, 44), nx * d.range(0.3, 0.9)) : t < 0.55 ? column(d, cx, u, 14, d.range(28, 54), true) : t < 0.8 ? pine(d, cx, u, d.range(36, 60)) : (() => { const q = ruinWall(d, cx - 24, u + 1, 48, 34); return difference(q.body, ...q.holes); })()); }
    else out.push(roots(d, cx, u - 2, 20, d.range(50, 120), 3, 1), vine(d, cx, u - 2, d.range(40, 100), 8));
  });
  for (let i = 0; i < pts.length; i += 2) {
    const [v, u] = pts[i]!, t = d();
    if (t < 0.5) out.push(vine(d, v - nx * 3, u, d.range(50, 130), 10));
    else if (t < 0.75) out.push(roots(d, v - nx * 4, u, 14, d.range(40, 100), 3, 1));
    else out.push(fern(d, v - nx * 4, u, d.range(26, 52), nx * d.range(0.4, 1)));
  }
  const body = union(poly, ...out);
  const fr = pile(body, [P.gate!, P["rock-dark"]!, cn("rock-dark", "rock", 0.5)], 16, B.gate, sun, { rm, rimTo: P["vault-near"]! });
  const inner = offset(poly, -34);
  const detail = gateBody(R(seed + 2), inner, bx, [lo, hi], sun, dens);
  return { lay: layer(id, depth, ...fr, ...detail), poly, pts };
}
function gatePair(c: { ids: [string, string]; xl: (p: number) => number; gap: number; lo: number; hi: number; outerL: number; outerR: number; sun: Pt; seed: number; hold: [number, number]; shift: number; bxL: [number, number]; bxR: [number, number]; dens: number }) {
  const segs = phaseSegs(R(c.seed), c.lo, c.hi, c.hold[0], c.hold[1]);
  const xr = (p: number) => c.xl(p) + c.gap;
  let gl!: ReturnType<typeof makeGate>, gr!: ReturnType<typeof makeGate>, minOv = 0;
  for (let t = 0; t < 60 && minOv < 80; t++) { // pick the first lip seeds that keep the closed overlap >= 80
    const gl0 = makeGate(c.ids[0], 14, 1, c.xl, c.outerL, c.lo, c.hi, segs, c.seed + 10, c.sun, 0.5, c.bxL, c.dens, c.seed + 3 + t * 11);
    const gr0 = makeGate(c.ids[1], 15, -1, xr, c.outerR, c.lo, c.hi, segs, c.seed + 20, c.sun, 0.25, c.bxR, c.dens, c.seed + 5 + t * 13);
    let ov = 1e9;
    for (let y = c.lo + 2; y < c.hi - 2; y += 0.5) {
      const l = Math.max(...crossY(gl0.poly, y + 0.25)), r2 = Math.min(...crossY(gr0.poly, y + 0.25));
      ov = Math.min(ov, l + c.shift - (r2 - c.shift));
    }
    if (ov > minOv || !gl) { minOv = ov; gl = gl0; gr = gr0; }
  }
  const ext = (pts: Pt[]) => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))].map(Math.round);
  return { gl: gl.lay, gr: gr.lay, minOv, restL: ext(gl.pts), restR: ext(gr.pts) };
}

/* ================= desktop assembly ================= */
const fD = (x: number) => 650 + (x < 720 ? (720 - x) * 0.5 : (x - 720) * 0.45);
const floorD = (() => {
  const { frags } = floorFrags({
    f: fD, offs: [0, 38, 84, 142, 212], litFills: [P["vault-mid"]!, P["vault-mid-2"]!, P["vault-near"]!, cn("vault-near", "rock-mid", 0.5), P["rock-mid"]!],
    calmFills: [P["rock-mid"]!, cn("rock-mid", "rock", 0.35), cn("rock-mid", "rock", 0.7), P.rock!, cn("rock", "rock-dark", 0.5)], litN: 5, split: 1000,
    x0: -60, x1: 2000, base: 1180, seed: 60, sun: VP, trees: [3, 4, 4, 4, 3], th: [20, 50], winN: 30, clearX: [640, 800],
    river: { afterK: 4, x0: 722, y0: 650, y1: 1090, hw0: 8, grow: 0.42, meander: 22 },
  });
  return layer("floor-terraces", 6, ...frags);
})();
const wallDEdge = interp([[-60, 1000], [200, 1015], [420, 1000], [640, 1018], [860, 1004], [1140, 1012]]);
const wallRight = layer("wall-right", 5, ...cliffCity({ side: -1, edge: wallDEdge, cw: W, y0: -60, y1: 1140, ledges: [190, 330, 470, 610, 750], litY: -1000, sun: VP, seed: 50, k: 1, stairsN: 3 }));

const topL = (x: number) => 190 + (x + 100) * 0.3;
const slabL = (() => {
  const r = R(40), n2 = noise(41), pts: Poly = [[-130, 140]];
  for (let x = -100; x <= 640; x += 40) pts.push([x, topL(x) - (r() < 0.45 ? r.range(6, 16) : 0) + r.range(-3, 3)]);
  for (let y = topL(640) + 20; y <= 1140; y += 36) pts.push([660 + n2(y / 120, 2) * 16 + r.range(-3, 3), y]);
  pts.push([-130, 1140]);
  return pts;
})();
const arcadeLeft = arcadeWall("arcade-left", {
  slab: slabL, topAt: topL, seed: 42, sun: VP, xr: [-40, 620], yr: [200, 560], winN: 20, vineN: 12, bricksN: 300,
  ledges: [250, 330, 400],
  arcs: [{ cx: 120, base: 940, w: 250, h: 500 }, { cx: 278, base: 861, w: 200, h: 400 }, { cx: 400, base: 800, w: 165, h: 330 }, { cx: 497, base: 751, w: 140, h: 280 }, { cx: 572, base: 714, w: 120, h: 240 }],
  towerXs: [20, 150, 280, 410, 520],
});
const wallDCols = columnsLayer("columns", [
  { x: 140, base: 1000, w: 90, h: 900, seed: 70 }, { x: 420, base: 900, w: 72, h: 760, seed: 71 }, { x: 1180, base: 930, w: 80, h: 820, calm: true, seed: 72 },
], VP);
const ceilD = ceilingLayer("ceiling", { w: W, band: 220, vp: VP, seed: 80, oculi: [380, 560, 760, 900], litX: 1000, rootsN: 16 });
const stairsD = stairsNear("stairs-near", { x: 1100, y: 830, w: 600, h: 250, steps: 14, landing: 280, seed: 90, sun: VP });
const rockD = rockNear("rock-near", 92, -60, 2000, [[-60, 985], [300, 972], [700, 990], [1100, 968], [1500, 995], [1980, 970]], 1160, VP, 24);
const rootsD = rootsNear("roots-near", { xs: Array.from({ length: 14 }, (_, i) => 280 + i * 92 + ((i * 37) % 29)), topY: 0, seed: 94, sun: VP, lenMax: 240, sparseFrom: 1000 });
const gD = gatePair({ ids: ["gate-l", "gate-r"], xl: (p) => 180 + 130 * p, gap: 1305, lo: -320, hi: 1400, outerL: -800, outerR: 2720, sun: VP, seed: 100, hold: [110, 200], shift: 700, bxL: [-800, 330], bxR: [1500, 2720], dens: 1 });

/* ================= portrait assembly ================= */
const fP = (x: number) => 700 + Math.abs(x - 540) * 0.3;
const floorP = (() => {
  const { frags } = floorFrags({
    f: fP, offs: [0, 70, 150, 235, 305, 420, 535, 655, 790],
    litFills: [P["vault-mid"]!, P["vault-mid-2"]!, P["vault-near"]!, "", "", "", "", "", ""],
    calmFills: ["", "", "", cn("rock-mid", "rock", 0.2), cn("rock-mid", "rock", 0.5), cn("rock-mid", "rock", 0.8), P.rock!, cn("rock", "rock-dark", 0.5), P["rock-dark"]!],
    litN: 3, split: null, x0: -60, x1: 1140, base: 2100, seed: 160, sun: PVP, trees: [2, 3, 3, 3, 2, 2, 1, 1, 1], th: [22, 50], winN: 26, clearX: [440, 640],
    river: { afterK: 3, x0: 541, y0: 700, y1: 1044, hw0: 6, grow: 0.22, meander: 10 },
  });
  return layer("floor-terraces-p", 6, ...frags);
})();
const wallPEdge = interp([[-60, 706], [300, 722], [600, 700], [900, 724], [1200, 708], [1500, 716]]);
const wallRightP = layer("wall-right-p", 5, ...cliffCity({ side: -1, edge: wallPEdge, cw: PW, y0: -60, y1: 1300, ledges: [250, 370, 490, 610, 730, 850, 970, 1090], litY: 1000, sun: PVP, seed: 150, k: 0.85, stairsN: 4 }));
const topLP = (x: number) => 205 + Math.sin(x / 70) * 4;
const slabLP = (() => {
  const r = R(140), n2 = noise(141), pts: Poly = [[-130, 160]];
  for (let x = -100; x <= 380; x += 40) pts.push([x, topLP(x) - (r() < 0.45 ? r.range(6, 14) : 0) + r.range(-3, 3)]);
  for (let y = 240; y <= 1080; y += 36) pts.push([392 + n2(y / 120, 2) * 14 + r.range(-3, 3), y]);
  pts.push([-130, 1080]);
  return pts;
})();
const arcadeLeftP = arcadeWall("arcade-left-p", {
  slab: slabLP, topAt: topLP, seed: 142, sun: PVP, xr: [-40, 360], yr: [240, 900], winN: 14, vineN: 8, bricksN: 260,
  ledges: [230, 450, 670],
  arcs: [
    { cx: 88, base: 405, w: 156, h: 186 }, { cx: 266, base: 412, w: 124, h: 162 },
    { cx: 78, base: 625, w: 132, h: 174 }, { cx: 256, base: 620, w: 162, h: 204 },
    { cx: 92, base: 850, w: 168, h: 210 }, { cx: 274, base: 842, w: 136, h: 176 },
  ],
  towerXs: [30, 160, 290],
});
const colsP = columnsLayer("columns-p", [
  { x: 90, base: 1560, w: 90, h: 1400, litY: 1040, seed: 170 }, { x: 990, base: 1560, w: 80, h: 1400, litY: 1040, seed: 171 },
], PVP);
const ceilP = ceilingLayer("ceiling-p", { w: PW, band: 260, vp: PVP, seed: 180, oculi: [250, 420, 640, 820], litX: 1200, rootsN: 14 });
const stairsP = stairsNear("stairs-near-p", { x: 140, y: 1600, w: 520, h: 320, steps: 15, landing: 240, seed: 190, sun: PVP });
const rockP = rockNear("rock-near-p", 192, -60, 1140, [[-60, 1815], [300, 1802], [560, 1824], [860, 1806], [1140, 1820]], 2000, PVP, 26);
const rootsP = rootsNear("roots-near-p", { xs: Array.from({ length: 10 }, (_, i) => 50 + i * 106 + ((i * 29) % 23)), topY: 0, seed: 194, sun: PVP, lenMax: 360, sparseFrom: 5000 });
const gP = gatePair({ ids: ["gate-l-p", "gate-r-p"], xl: (p) => 100 + 90 * p, gap: 780, lo: -500, hi: 2400, outerL: -560, outerR: 1640, sun: PVP, seed: 200, hold: [120, 210], shift: 460, bxL: [-560, 230], bxR: [850, 1640], dens: 1 });

const farD = arcadeFar("arcade-far", { vp: VP, x0: 380, x1: 1020, y0: 250, y1: 700, tiers: [330, 410, 490], n: 14, seed: 20, stairsN: 7, bridgesN: 6, towersN: 8 });
const farP = arcadeFar("arcade-far-p", { vp: PVP, x0: 200, x1: 880, y0: 300, y1: 780, tiers: [370, 450, 530], n: 14, seed: 120, stairsN: 6, bridgesN: 5, towersN: 8 });

const all: Layer[] = [
  bgLayer("vault-glow", W, H, VP, [1250, 900, 640, 470], 1), farD, bridgeFar("bridge-far", 200, 1300, 600, 11, 30, VP), arcadeLeft, wallRight,
  floorD, wallDCols, shaftsLayer("shafts", [380, 560, 760, 900], 170, 720, [8, -6, 4, -10], [0.22, 0.28, 0.2, 0.26]), ceilD, stairsD, rockD,
  dustLayer("dust", { x0: 200, y0: 200, x1: 1000, y1: 950 }, 95), rootsD, gD.gl, gD.gr,
  bgLayer("vault-glow-p", PW, PH, PVP, [1000, 740, 540, 400], 101), farP, bridgeFar("bridge-far-p", 80, 1000, 760, 9, 130, PVP), arcadeLeftP, wallRightP,
  floorP, colsP, shaftsLayer("shafts-p", [250, 420, 640, 820], 250, 660, [8, -4, 4, -8], [0.22, 0.28, 0.2, 0.26]), ceilP, stairsP, rockP,
  dustLayer("dust-p", { x0: 150, y0: 250, x1: 950, y1: 960 }, 195), rootsP, gP.gl, gP.gr,
];
// per-band bake table (bible s13): [scale, quality]
const BAKE: Record<string, [number, number]> = {
  "vault-glow": [0.4, 40], "vault-glow-p": [0.4, 40],
  "arcade-far": [0.6, 45], "arcade-far-p": [0.6, 45], "bridge-far": [0.6, 45], "bridge-far-p": [0.6, 45],
  "arcade-left": [0.65, 42], "arcade-left-p": [0.6, 42], "wall-right": [0.65, 42], "wall-right-p": [0.6, 40],
  "floor-terraces": [0.65, 42], "floor-terraces-p": [0.55, 40], columns: [0.6, 42], "columns-p": [0.5, 40],
  shafts: [0.4, 35], "shafts-p": [0.4, 35], ceiling: [0.6, 42], "ceiling-p": [0.55, 40],
  "stairs-near": [0.55, 42], "stairs-near-p": [0.5, 40], "rock-near": [0.5, 42], "rock-near-p": [0.5, 40],
  dust: [0.5, 40], "dust-p": [0.5, 40], "roots-near": [0.5, 42], "roots-near-p": [0.5, 40],
  "gate-l": [0.4, 40], "gate-r": [0.4, 40], "gate-l-p": [0.4, 40], "gate-r-p": [0.4, 40],
};
const baked = new Map<string, NonNullable<Awaited<ReturnType<typeof bakeLayer>>>>();
for (const l of all) {
  const [s0, quality] = BAKE[l.id] ?? [1, 60];
  const TRIM: Record<string, number> = { "arcade-far-p": 0.85, ceiling: 0.86, "roots-near": 0.86, "roots-near-p": 0.86, "floor-terraces": 0.9, "arcade-left": 0.9, columns: 0.9, "gate-l-p": 0.85, "gate-r-p": 0.85, "arcade-far": 0.9, "ceiling-p": 0.88 };
  const scale = s0 * (TRIM[l.id] ?? 0.95) * (l.id.startsWith("roots") ? 0.47 : l.id.startsWith("ceiling") ? 0.57 : 0.68); BAKE[l.id] = [scale, quality];
  const b = await bakeLayer(SLUG, l, { scale, quality: Math.max(30, quality - 4) });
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
const dIds = ["vault-glow", "arcade-far", "bridge-far", "arcade-left", "wall-right", "floor-terraces", "columns", "shafts", "ceiling", "stairs-near", "rock-near", "dust", "roots-near", "gate-l", "gate-r"];
const pIds = ["vault-glow-p", "arcade-far-p", "bridge-far-p", "arcade-left-p", "wall-right-p", "floor-terraces-p", "columns-p", "shafts-p", "ceiling-p", "stairs-near-p", "rock-near-p", "dust-p", "roots-near-p", "gate-l-p", "gate-r-p"];
const total = [...baked.values()].reduce((n, b) => n + b.bytes, 0);
const manifest = { slug: SLUG, compositions: { desktop: compose(W, H, dIds), portrait: compose(PW, PH, pIds), }, bytes: total };
writeFileSync(join(ROOT, "public/art", SLUG, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
await composite(SLUG, "desktop"); await composite(SLUG, "portrait");

// ---------- checks ----------
const mp = (ids: string[]) => ids.reduce((n, id) => { const b = baked.get(id)!; return n + (b.w * b.h * BAKE[id]![0] ** 2) / 1e6; }, 0);
console.log("layers desktop", dIds.length, "portrait", pIds.length);
console.log("bytes total", total, "(KB", Math.round(total / 1024) + ")", "budget 450 KB");
console.log("decoded MP desktop", mp(dIds).toFixed(1), "portrait", mp(pIds).toFixed(1));
console.log("gate-l rest edge x", gD.restL, "gate-r rest edge x", gD.restR, "closed min overlap", gD.minOv.toFixed(1));
console.log("gate-l-p rest edge x", gP.restL, "gate-r-p rest edge x", gP.restR, "closed min overlap", gP.minOv.toFixed(1));
if (gD.minOv < 80 || gP.minOv < 80) throw new Error("gate closed overlap < 80");
for (const id of ["gate-l", "gate-r", "gate-l-p", "gate-r-p"]) console.log(id, JSON.stringify([...manifest.compositions.desktop.layers, ...manifest.compositions.portrait.layers].find((l) => l.id === id)));
for (const [id, b] of baked) console.log(" ", id.padEnd(18), String(b.bytes).padStart(7));
