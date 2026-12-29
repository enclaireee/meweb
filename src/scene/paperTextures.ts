import * as THREE from 'three';

export type PaperTextures = {
  /** 300gsm cold-press archival cotton cardstock grain (neutral bright albedo multiplied by tint). */
  paperAlbedo: THREE.CanvasTexture;
  /** Fine microscopic paper fiber bump map. */
  paperBump: THREE.CanvasTexture;
  /** Translucent mulberry washi paper with visible delicate kozo fibers (for backlit lanterns/shoji). */
  washiAlbedo: THREE.CanvasTexture;
  /** Warm handcrafted balsa / cedar scale-model wood planks. */
  balsaAlbedo: THREE.CanvasTexture;
  balsaBump: THREE.CanvasTexture;
  /** Woven cotton-linen fabric for miniature train seats. */
  seatLinen: THREE.CanvasTexture;
  /** Soft radial lantern glow sprite. */
  softGlow: THREE.CanvasTexture;
  dispose: () => void;
};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function makeRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function wrapTex(
  c: HTMLCanvasElement,
  rx = 1,
  ry = 1,
  srgb = true,
  anisotropy = 4,
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

/**
 * Synthesizes crisp, authentic physical paper-craft & miniature scale-model PBR textures
 * completely in-memory (<30ms startup, 0 KB network cost).
 */
export function createPaperTextures(): PaperTextures {
  const rng = makeRng(44193);

  // 1. 300gsm Cold-Press Archival Cotton Cardstock (Albedo + Bump)
  const [pc, pctx] = makeCanvas(512, 512);
  const [pbc, pbctx] = makeCanvas(512, 512);
  pctx.fillStyle = '#f6f2e8';
  pctx.fillRect(0, 0, 512, 512);
  pbctx.fillStyle = '#808080';
  pbctx.fillRect(0, 0, 512, 512);

  // Soft cloudy cotton pulp mottling
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 8 + rng() * 26;
    const dark = rng() > 0.5;
    pctx.fillStyle = dark ? 'rgba(195,182,158,0.06)' : 'rgba(255,253,248,0.09)';
    pctx.beginPath();
    pctx.arc(x, y, r, 0, Math.PI * 2);
    pctx.fill();

    pbctx.fillStyle = dark ? 'rgba(104,104,104,0.08)' : 'rgba(154,154,154,0.08)';
    pbctx.beginPath();
    pbctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    pbctx.fill();
  }

  // Fine cold-press tooth stipple + tiny archival cotton fibers
  for (let i = 0; i < 8500; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const v = 112 + Math.floor(rng() * 34);
    pbctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    pbctx.fillRect(x, y, 2, 2);

    if (i % 6 === 0) {
      const shade = 212 + Math.floor(rng() * 38);
      pctx.fillStyle = `rgba(${shade},${shade - 6},${shade - 16},0.22)`;
      pctx.fillRect(x, y, 1.5, 1.5);
    }
  }
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const len = 4 + rng() * 14;
    const ang = rng() * Math.PI * 2;
    pctx.strokeStyle = rng() > 0.35 ? 'rgba(162,146,120,0.13)' : 'rgba(255,252,244,0.22)';
    pctx.lineWidth = 0.75;
    pctx.beginPath();
    pctx.moveTo(x, y);
    pctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    pctx.stroke();
  }

  const paperAlbedo = wrapTex(pc, 2, 2, true);
  const paperBump = wrapTex(pbc, 3, 3, false);

  // 2. Handmade Translucent Washi Paper with Long Mulberry (Kozo) Fibers
  const [wc, wctx] = makeCanvas(512, 512);
  wctx.fillStyle = '#fbf4e2';
  wctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 360; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 10 + rng() * 30;
    wctx.fillStyle = rng() > 0.5 ? 'rgba(232,208,162,0.08)' : 'rgba(255,250,238,0.12)';
    wctx.beginPath();
    wctx.arc(x, y, r, 0, Math.PI * 2);
    wctx.fill();
  }
  for (let i = 0; i < 380; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const len = 14 + rng() * 34;
    const ang = rng() * Math.PI * 2;
    wctx.strokeStyle = rng() > 0.4 ? 'rgba(182,150,104,0.2)' : 'rgba(255,248,230,0.34)';
    wctx.lineWidth = 0.7 + rng() * 1.1;
    wctx.beginPath();
    wctx.moveTo(x, y);
    wctx.quadraticCurveTo(
      x + Math.cos(ang + 0.35) * len * 0.5,
      y + Math.sin(ang + 0.35) * len * 0.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len,
    );
    wctx.stroke();
  }
  const washiAlbedo = wrapTex(wc, 1, 1, true);

  // 3. Warm Architectural Scale-Model Balsa & Cedar Wood
  const [bc, bctx] = makeCanvas(512, 512);
  const [bbc, bbctx] = makeCanvas(512, 512);
  bctx.fillStyle = '#9c7149';
  bctx.fillRect(0, 0, 512, 512);
  bbctx.fillStyle = '#808080';
  bbctx.fillRect(0, 0, 512, 512);

  const strips = 8;
  const sw = 512 / strips;
  for (let i = 0; i < strips; i++) {
    const x = i * sw;
    const d = (rng() - 0.5) * 18;
    bctx.fillStyle = `rgb(${156 + d},${113 + d * 0.75},${73 + d * 0.5})`;
    bctx.fillRect(x + 1, 0, sw - 2, 512);
    for (let g = 0; g < 40; g++) {
      const gx = x + 2 + rng() * (sw - 4);
      const a = 0.06 + rng() * 0.09;
      bctx.strokeStyle = rng() > 0.45 ? `rgba(68,42,22,${a})` : `rgba(218,178,132,${a * 0.8})`;
      bctx.lineWidth = 0.8 + rng() * 1.3;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      bctx.bezierCurveTo(gx + (rng() - 0.5) * 5, 170, gx + (rng() - 0.5) * 5, 340, gx, 512);
      bctx.stroke();

      bbctx.strokeStyle = `rgba(158,158,158,${a * 1.4})`;
      bbctx.lineWidth = 1;
      bbctx.beginPath();
      bbctx.moveTo(gx, 0);
      bbctx.lineTo(gx, 512);
      bbctx.stroke();
    }
    bctx.fillStyle = 'rgba(42,24,12,0.52)';
    bctx.fillRect(x, 0, 1.5, 512);
    bbctx.fillStyle = '#282828';
    bbctx.fillRect(x, 0, 1.5, 512);
  }
  const balsaAlbedo = wrapTex(bc, 2, 4, true);
  const balsaBump = wrapTex(bbc, 2, 4, false);

  // 4. Tactile Woven Cotton-Linen Seat Upholstery (Warm Indigo-Teal)
  const [sc, sctx] = makeCanvas(256, 256);
  sctx.fillStyle = '#2a5a64';
  sctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    for (let x = 0; x < 256; x += 3) {
      const alt = ((x + y) / 3) % 2 === 0;
      const n = (rng() - 0.5) * 14;
      sctx.fillStyle = alt
        ? `rgb(${48 + n},${102 + n},${112 + n})`
        : `rgb(${36 + n},${82 + n},${92 + n})`;
      sctx.fillRect(x, y, 2.5, 2.5);
    }
  }
  const seatLinen = wrapTex(sc, 5, 3, true);

  // 5. Warm Radial Volumetric Lantern Glow
  const [gc, gctx] = makeCanvas(128, 128);
  const lg = gctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  lg.addColorStop(0, 'rgba(255,244,212,1)');
  lg.addColorStop(0.28, 'rgba(255,204,122,0.68)');
  lg.addColorStop(0.65, 'rgba(255,168,78,0.16)');
  lg.addColorStop(1, 'rgba(255,150,60,0)');
  gctx.fillStyle = lg;
  gctx.fillRect(0, 0, 128, 128);
  const softGlow = new THREE.CanvasTexture(gc);
  softGlow.colorSpace = THREE.SRGBColorSpace;
  softGlow.needsUpdate = true;

  return {
    paperAlbedo,
    paperBump,
    washiAlbedo,
    balsaAlbedo,
    balsaBump,
    seatLinen,
    softGlow,
    dispose: () => {
      paperAlbedo.dispose();
      paperBump.dispose();
      washiAlbedo.dispose();
      balsaAlbedo.dispose();
      balsaBump.dispose();
      seatLinen.dispose();
      softGlow.dispose();
    },
  };
}
