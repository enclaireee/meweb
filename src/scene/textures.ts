import * as THREE from 'three';

export type SceneTextures = {
  woodAlbedo: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  metalBump: THREE.CanvasTexture;
  seatFabric: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  ballastAlbedo: THREE.CanvasTexture;
  grassAlbedo: THREE.CanvasTexture;
  cloudPuff: THREE.CanvasTexture;
  softGlow: THREE.CanvasTexture;
  dispose: () => void;
};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function makeRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function toTexture(c: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/**
 * Generates crisp procedural PBR surface maps & soft atmospheric cloud/glow alpha textures
 * once on client startup (<25ms, 0 KB network overhead).
 */
export function createSceneTextures(): SceneTextures {
  const rng = makeRng(90421);

  // 1. Warm Cedar Wood Planks (Albedo + Bump)
  const [wc, wctx] = makeCanvas(512, 512);
  const [wbc, wbctx] = makeCanvas(512, 512);
  wctx.fillStyle = '#7c5334';
  wctx.fillRect(0, 0, 512, 512);
  wbctx.fillStyle = '#808080';
  wbctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const pw = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const x = i * pw;
    const toneShift = (rng() - 0.5) * 18;
    wctx.fillStyle = `rgb(${124 + toneShift}, ${83 + toneShift * 0.7}, ${52 + toneShift * 0.5})`;
    wctx.fillRect(x + 1, 0, pw - 2, 512);

    // Fine wood grain fibers
    for (let g = 0; g < 36; g++) {
      const gx = x + 2 + rng() * (pw - 4);
      const alpha = 0.06 + rng() * 0.1;
      wctx.strokeStyle = rng() > 0.5 ? `rgba(42,24,12,${alpha})` : `rgba(176,128,84,${alpha * 0.8})`;
      wctx.lineWidth = 0.8 + rng() * 1.4;
      wctx.beginPath();
      wctx.moveTo(gx, 0);
      wctx.bezierCurveTo(gx + (rng() - 0.5) * 6, 170, gx + (rng() - 0.5) * 6, 340, gx, 512);
      wctx.stroke();

      wbctx.strokeStyle = `rgba(165,165,165,${alpha * 1.4})`;
      wbctx.lineWidth = 1;
      wbctx.beginPath();
      wbctx.moveTo(gx, 0);
      wbctx.lineTo(gx, 512);
      wbctx.stroke();
    }

    // Plank seam groove
    wctx.fillStyle = 'rgba(26,14,7,0.65)';
    wctx.fillRect(x, 0, 2, 512);
    wbctx.fillStyle = '#202020';
    wbctx.fillRect(x, 0, 2, 512);
  }
  const woodAlbedo = toTexture(wc, 2, 4, true);
  const woodBump = toTexture(wbc, 2, 4, false);

  // 2. Painted Train Body Panel Seam & Subtle Rivet Bump Map
  const [mc, mctx] = makeCanvas(512, 256);
  mctx.fillStyle = '#808080';
  mctx.fillRect(0, 0, 512, 256);
  // Subtle horizontal brushed sheen
  for (let y = 0; y < 256; y += 2) {
    const v = 124 + Math.floor((rng() - 0.5) * 10);
    mctx.fillStyle = `rgb(${v},${v},${v})`;
    mctx.fillRect(0, y, 512, 1);
  }
  // Panel seam grooves + tiny rivets
  mctx.fillStyle = '#484848';
  for (const sx of [0, 128, 256, 384]) {
    mctx.fillRect(sx, 0, 2, 256);
    mctx.fillStyle = '#a8a8a8';
    for (let ry = 14; ry < 256; ry += 22) {
      mctx.beginPath();
      mctx.arc(sx + 7, ry, 1.5, 0, Math.PI * 2);
      mctx.fill();
    }
    mctx.fillStyle = '#484848';
  }
  mctx.fillRect(0, 128, 512, 2);
  const metalBump = toTexture(mc, 3, 1, false);

  // 3. Woven Sea-Teal Railway Moquette Seat Fabric
  const [fc, fctx] = makeCanvas(256, 256);
  fctx.fillStyle = '#225963';
  fctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const alt = ((x + y) / 4) % 2 === 0;
      const n = (rng() - 0.5) * 12;
      fctx.fillStyle = alt
        ? `rgb(${38 + n},${96 + n},${106 + n})`
        : `rgb(${29 + n},${78 + n},${87 + n})`;
      fctx.fillRect(x, y, 3, 3);
    }
  }
  const seatFabric = toTexture(fc, 6, 3, true);

  // 4. Cut Stone / Weathered Concrete Masonry (Viaduct & Seawalls)
  const [sc, sctx] = makeCanvas(512, 512);
  const [sbc, sbctx] = makeCanvas(512, 512);
  sctx.fillStyle = '#cfc5b4';
  sctx.fillRect(0, 0, 512, 512);
  sbctx.fillStyle = '#858585';
  sbctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    const cols = 4;
    const cw = 512 / cols;
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset;
      const d = (rng() - 0.5) * 20;
      sctx.fillStyle = `rgb(${204 + d},${194 + d},${177 + d})`;
      sctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      // Weathering speckles
      for (let k = 0; k < 45; k++) {
        const sx = x + 3 + rng() * (cw - 6);
        const sy = y + 3 + rng() * (rh - 6);
        sctx.fillStyle = rng() > 0.5 ? 'rgba(90,82,70,0.08)' : 'rgba(250,245,235,0.09)';
        sctx.fillRect(sx, sy, 2 + rng() * 5, 2 + rng() * 4);
      }
      sbctx.strokeStyle = '#383838';
      sbctx.lineWidth = 3;
      sbctx.strokeRect(x + 1, y + 1, cw - 2, rh - 2);
    }
  }
  const stoneAlbedo = toTexture(sc, 2, 2, true);
  const stoneBump = toTexture(sbc, 2, 2, false);

  // 5. Crushed Gravel Rail Ballast
  const [bc, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#797268';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const v = 90 + Math.floor(rng() * 68);
    bctx.fillStyle = `rgb(${v + 6},${v + 2},${v - 4})`;
    bctx.fillRect(x, y, 2 + rng() * 3, 2 + rng() * 3);
  }
  const ballastAlbedo = toTexture(bc, 2, 48, true);

  // 6. Organic Coastal Meadow Grass & Soil Micro-Detail
  const [gc, gctx] = makeCanvas(512, 512);
  gctx.fillStyle = '#e8ece6'; // Neutral bright base multiplied with terrain vertex colors!
  gctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 7000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const shade = 205 + Math.floor(rng() * 48);
    gctx.fillStyle = `rgba(${shade - 8},${shade},${shade - 10},0.32)`;
    gctx.fillRect(x, y, 2 + rng() * 4, 4 + rng() * 8);
  }
  const grassAlbedo = toTexture(gc, 24, 36, true);

  // 7. Soft Painterly Volumetric Cloud Puff Sprite (replaces faceted spheres!)
  const [cc, cctx] = makeCanvas(256, 256);
  cctx.clearRect(0, 0, 256, 256);
  const puffs: [number, number, number, number][] = [
    [128, 128, 92, 0.82],
    [92, 138, 66, 0.72],
    [164, 136, 68, 0.72],
    [112, 102, 62, 0.76],
    [148, 106, 58, 0.72],
    [128, 152, 72, 0.55],
  ];
  for (const [px, py, pr, pa] of puffs) {
    const grad = cctx.createRadialGradient(px, py - pr * 0.12, pr * 0.08, px, py, pr);
    grad.addColorStop(0, `rgba(255,255,255,${pa})`);
    grad.addColorStop(0.52, `rgba(248,250,255,${pa * 0.65})`);
    grad.addColorStop(0.82, `rgba(225,232,245,${pa * 0.18})`);
    grad.addColorStop(1, 'rgba(220,228,242,0)');
    cctx.fillStyle = grad;
    cctx.beginPath();
    cctx.arc(px, py, pr, 0, Math.PI * 2);
    cctx.fill();
  }
  const cloudPuff = new THREE.CanvasTexture(cc);
  cloudPuff.colorSpace = THREE.SRGBColorSpace;
  cloudPuff.needsUpdate = true;

  // 8. Soft Radial Volumetric Lantern/Headlight Glow Sprite
  const [lc, lctx] = makeCanvas(128, 128);
  const lg = lctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  lg.addColorStop(0, 'rgba(255,244,210,1)');
  lg.addColorStop(0.28, 'rgba(255,204,118,0.65)');
  lg.addColorStop(0.65, 'rgba(255,168,78,0.16)');
  lg.addColorStop(1, 'rgba(255,150,60,0)');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 128, 128);
  const softGlow = new THREE.CanvasTexture(lc);
  softGlow.colorSpace = THREE.SRGBColorSpace;
  softGlow.needsUpdate = true;

  return {
    woodAlbedo,
    woodBump,
    metalBump,
    seatFabric,
    stoneAlbedo,
    stoneBump,
    ballastAlbedo,
    grassAlbedo,
    cloudPuff,
    softGlow,
    dispose: () => {
      woodAlbedo.dispose();
      woodBump.dispose();
      metalBump.dispose();
      seatFabric.dispose();
      stoneAlbedo.dispose();
      stoneBump.dispose();
      ballastAlbedo.dispose();
      grassAlbedo.dispose();
      cloudPuff.dispose();
      softGlow.dispose();
    },
  };
}
