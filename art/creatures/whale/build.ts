// Whale sprite sheet at scene detail: layered cut paper (stacked tiers, rim, baked shadow, cut holes) via art/lib.
// Design frame 1200x560, baked at 0.5 -> 600x280, 2 frames (tail up / down). Deterministic.
import sharp from "sharp";
import { writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bakeSpriteSheet, sheet, harmonic, hatch, offset, intersect, difference, ellipse, mix, rng, cut, clipFrags, toShape } from "../../lib/index.ts";
import type { Frag, Pt, Poly, Shape } from "../../lib/index.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../../../public/art/creatures/whale");
const DW = 1200, DH = 560, S = 0.5, W = DW * S, H = DH * S, N = 2;
const G = { 950: "#0a0d10", 900: "#11161b", 800: "#1a2128", 700: "#252e37", 600: "#36424d", 500: "#55626e", 400: "#7b8794", 300: "#a3adb7", 200: "#c8d0d7", 100: "#e6eaee" } as const;
const SHADOW = "#050709";
const RIM = mix(G[200], "#ee9a66", 0.25); // last of the inner light on the upper edge
const shadow = { dx: 5, dy: 9, blur: 7, opacity: 0.5, color: SHADOW };
const tshadow = { dx: 2, dy: 4, blur: 3.5, opacity: 0.42, color: SHADOW };

// ---- helpers
const bez = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 14): Pt[] => {
  const o: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
  }
  return o;
};
const path = (...segs: Pt[][]): Pt[] => segs.flatMap((s, i) => (i ? s.slice(1) : s));
const move = (s: Poly | Shape, dx: number, dy: number): Shape => toShape(s).map((r) => r.map(([x, y]) => [x + dx, y + dy] as Pt));
const rot = (s: Poly, a: number, [cx, cy]: Pt): Poly => {
  const c = Math.cos(a), si = Math.sin(a);
  return s.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * si, cy + (x - cx) * si + (y - cy) * c] as Pt);
};
/** Tiers, each inset and nudged toward the light (up), one step lighter; rim on the top tier edges. */
function tiers(shape: Poly | Shape, fills: string[], inset: number, o: { rim?: string; rimW?: number; holes?: (Poly | Shape)[]; sh?: typeof shadow | false } = {}): Frag[] {
  const fr: Frag[] = [];
  let cur: Shape = toShape(shape);
  fills.forEach((fill, i) => {
    if (!cur.length) return;
    fr.push(sheet(cur, fill, {
      holes: o.holes,
      shadow: i === 0 ? (o.sh === undefined ? shadow : o.sh) : tshadow,
      edge: { light: [0, -1], width: o.rimW ?? 2.5, color: i === 0 && o.rim ? o.rim : mix(fill, G[200], 0.35) },
    }));
    cur = move(offset(cur, -inset), 0, -inset * 0.35);
  });
  return fr;
}

function frame(up: boolean, seed: number): Frag[] {
  const r = rng(seed);
  const d = up ? -75 : 75;
  const ty = 255 + d; // peduncle y
  // ---- body outline: top edge snout->tail, bottom edge tail->snout
  const top = path(
    bez([1150, 305], [1150, 205], [1000, 150], [800, 150]),
    bez([800, 150], [600, 150], [400, 185], [250, 230 + d * 0.6]),
    bez([250, 230 + d * 0.6], [200, 236 + d * 0.9], [172, ty - 12], [160, ty - 10], 8),
  );
  const bot = path(
    bez([160, ty + 22], [200, ty + 24], [250, 290 + d * 0.5], [330, 315 + d * 0.3], 8),
    bez([330, 315 + d * 0.3], [500, 380], [650, 415], [850, 415]),
    bez([850, 415], [1050, 415], [1150, 375], [1150, 305]),
  );
  const topH = harmonic(top, seed, 5, 150, 60, 6);
  const botH = harmonic(bot, seed + 9, 4, 130, 60, 6);
  const body: Poly = [...topH, ...botH];

  const frags: Frag[] = [];
  const fa = (up ? -22 : 22) * Math.PI / 180;
  // ---- far pectoral fin (peeks behind, darker)
  // ---- dorsal fin: own sheet behind the body, hooked tip
  const dorsal: Poly = path(bez([405, 196], [440, 150], [480, 118], [506, 96], 8), bez([506, 96], [514, 130], [516, 160], [534, 190], 8));
  frags.push(...tiers(harmonic([...dorsal, [405, 196]], seed + 3, 2.5, 60, 0, 5), [G[700], G[600], G[500]], 9, { rim: RIM, rimW: 2 }));
  // ---- flukes: two lobes as a separate sheet, rotated about the peduncle
  const px: Pt = [165, ty + 6];
  const y0 = ty + 6;
  const flukeRaw: Poly = path(
    bez([196, y0 - 10], [170, y0 - 30], [130, y0 - 70], [50, y0 - 130], 10),
    bez([50, y0 - 130], [60, y0 - 70], [96, y0 - 36], [108, y0], 10),
    bez([108, y0], [96, y0 + 36], [60, y0 + 70], [50, y0 + 130], 10),
    bez([50, y0 + 130], [130, y0 + 70], [170, y0 + 30], [196, y0 + 10], 10),
  );
  const flukePoly = rot(harmonic([...flukeRaw, [190, y0 - 8]], seed + 5, 2.5, 50, 0, 5), fa, px);
  frags.push(...tiers(flukePoly, [G[700], G[600], G[500]], 6, { rim: RIM, rimW: 2 }));
  frags.push(...clipFrags([hatch(offset(flukePoly, -10), { color: G[800], angle: up ? 70 : 110, gap: 11, width: 1.4, opacity: 0.5, seed: seed + 2 })], offset(flukePoly, -10)));

  // ---- body tiers
  const eye = ellipse(1052, 292, 11, 8, 14);
  const barn: Poly[] = [[1090, 335, 6], [1020, 340, 5], [1110, 300, 4], [985, 330, 5], [1065, 352, 4]].map(([x, y, rr]) => ellipse(x!, y!, rr!, rr! * 0.85, 10));
  const bodyTiers = tiers(body, [G[700], G[600], G[500]], 13, { rim: RIM, rimW: 3.5, holes: [eye, ...barn] });
  frags.push(...bodyTiers);
  const upper = offset(body, -30);
  frags.push(...clipFrags([hatch(upper, { color: G[700], angle: 12, gap: 13, width: 1.5, opacity: 0.55, seed: seed + 4 })], intersect(upper, toShape([[100, 100], [1200, 100], [1200, 268], [100, 268]]))));
  // dorsal-side scars: a few thin lighter strips on the back
  for (let i = 0; i < 4; i++) {
    const x = 520 + i * 95 + r.range(-12, 12), y = 188 + r.range(0, 10);
    const s = harmonic([[x, y], [x + 55, y + 8]], seed + 20 + i, 2, 20, 0, 4);
    frags.push(sheet(offset(s.concat([...s].reverse().map(([a, b]) => [a, b + 2.4] as Pt)), 0.4), G[400], { shadow: false, opacity: 0.55 }));
  }

  // ---- belly: lighter sheet over the lower body, tiers, pleats as holes, its own shadow
  const bellyTop = harmonic(path(bez([1148, 318], [1000, 296], [760, 322], [560, 330]), bez([560, 330], [440, 335], [380, 322], [310, 322 + d * 0.3 + 4])), seed + 7, 5, 120, 40, 6);
  const bellyReg = toShape([...bellyTop, [310, 470], [1170, 470]]);
  const belly = intersect(offset(body, -9), bellyReg);
  const pleatCurves = [0, 1, 2, 3, 4, 5].map((i) => path(bez([1118 - i * 5, 338 + i * 14], [960, 348 + i * 14], [760, 352 + i * 12], [540 - i * 24, 358 + i * 11 + (i > 3 ? 0 : 0)], 16)));
  const pleats: Poly[] = pleatCurves.map((c, i) => {
    const h = harmonic(c, seed + 40 + i, 2, 90, 40, 6), t = 4 - i * 0.35;
    return [...h, ...[...h].reverse().map(([x, y]) => [x, y + t] as Pt)];
  });
  frags.push(...tiers(belly, [G[400], G[300]], 12, { rim: G[200], rimW: 2, holes: pleats, sh: { ...tshadow, dy: 3 } }));
  // ---- throat: the mouth line, a thin cut strip
  const mouth = harmonic(path(bez([1146, 300], [1100, 316], [1010, 322], [940, 316])), seed + 11, 1.5, 60, 0, 5);
  frags.push(sheet([...mouth, ...[...mouth].reverse().map(([x, y]) => [x, y + 3.2] as Pt)], G[800], { shadow: false, opacity: 0.85 }));
  // eye: a ring of lighter paper around the hole, with a dark pupil behind
  frags.push(sheet(difference(ellipse(1052, 292, 19, 15, 16), ellipse(1052, 292, 11, 8, 14)), G[400], { shadow: false, edge: { light: [0, -1], width: 1.5, color: G[200] } }));
  frags.push(sheet(ellipse(1052, 292, 11, 8, 14), G[950], { shadow: false }));
  // barnacle rings
  for (const b of barn) frags.push(sheet(offset(b, 3.5), G[400], { shadow: false, holes: [b], opacity: 0.8 }));

  // ---- near pectoral fin: separate tiered sheet over the body
  const pect: Poly = up
    ? path(bez([905, 345], [880, 385], [855, 450], [832, 505], 10), bez([832, 505], [900, 470], [960, 415], [978, 352], 10))
    : path(bez([905, 345], [830, 372], [740, 402], [650, 432], 10), bez([650, 432], [750, 450], [880, 432], [978, 362], 10));
  const pectH = harmonic(pect, seed + 13, 2.5, 70, 0, 5);
  frags.push(...tiers(pectH, [G[600], G[500], G[400]], 8, { rim: RIM, rimW: 2, sh: shadow }));
  const pin = offset(pectH, -16);
  frags.push(...clipFrags([hatch(pin, { color: G[700], angle: up ? 65 : 12, gap: 10, width: 1.3, opacity: 0.5, seed: seed + 6 })], pin));
  void cut;
  return frags;
}

const meta = await bakeSpriteSheet("creatures/whale", "sheet", [frame(true, 7301), frame(false, 7302)], { frameW: DW, frameH: DH, scale: S, quality: 74, anchor: [W / 2, H / 2] });
const bytes = statSync(join(out, "sheet.webp")).size;
writeFileSync(join(out, "manifest.json"), JSON.stringify({
  src: "/art/creatures/whale/sheet.webp", frame: { w: W, h: H }, frames: ["up", "down"], anchor: [W / 2, H / 2], scale: S, bytes,
}, null, 2) + "\n");

const sheetBuf = await sharp(join(out, "sheet.webp")).png().toBuffer();
const row = (bg: string) => sharp({ create: { width: W * N, height: H, channels: 4, background: bg } }).composite([{ input: sheetBuf }]).png().toBuffer();
await sharp({ create: { width: W * N, height: H * 2, channels: 4, background: "#000" } })
  .composite([{ input: await row(G[900]), top: 0, left: 0 }, { input: await row("#d8683a"), top: H, left: 0 }])
  .png().toFile(join(here, "preview.png"));
console.log("sheet bytes", bytes, meta.frames.length);
