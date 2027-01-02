/**
 * Pure-Code Procedural Generators (v2 — Ghibli Craft Pass):
 * Floating Paper Archipelago Sky, True Organic Cut-Paper Clouds,
 * Chiseled Laputa Sky-Islands, Deckle Stocks & Paper Grain (2x HiDPI Skia).
 */

export const ARCHIPELAGO_SKY_CLIENT_SOURCE = /* js */ `
// ---------------------------------------------------------------------------
// 1. TRUE ORGANIC CUT-PAPER CUMULUS CLOUD RENDERER (ZERO INTERIOR CHORDS!)
// ---------------------------------------------------------------------------

/**
 * Renders a true solid cut-paper cumulus cloud silhouette by compositing its
 * overlapping circular puffs onto an offscreen matte canvas first — completely
 * eliminating interior intersecting arc lines — then applying directional cast
 * shadows, warm upper sunlit bevel rim, sky-tinted underside shading, 300gsm
 * paper tooth, and a crisp outer silhouette pen contour.
 */
function drawCloudCluster(ctx, cx, cy, puffs, opts = {}) {
  const {
    fill = '#fcf7ec',
    fillBottom = '#dde6ea',
    inkColor = 'rgba(34, 56, 72, 0.42)',
    shadowBlur = 16,
    grainAlpha = 0.28,
  } = opts;

  const minX = Math.floor(cx + Math.min(...puffs.map((p) => p.dx - p.r)) - 28);
  const maxX = Math.ceil(cx + Math.max(...puffs.map((p) => p.dx + p.r)) + 28);
  const minY = Math.floor(cy + Math.min(...puffs.map((p) => p.dy - p.r)) - 28);
  const baseY = cy + Math.max(...puffs.map((p) => p.dy + p.r * 0.36));
  const maxY = Math.ceil(baseY + 34);
  const w = Math.max(8, maxX - minX);
  const h = Math.max(8, maxY - minY);

  const buildMask = (expand = 0) => {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const g = off.getContext('2d');
    g.fillStyle = '#000';
    for (const p of puffs) {
      g.beginPath();
      g.arc(cx + p.dx - minX, cy + p.dy - minY, p.r + expand, 0, Math.PI * 2);
      g.fill();
    }
    // Flat-bottomed cumulus cloud base band joining left & right outer puffs
    const sorted = [...puffs].sort((a, b) => a.dx - b.dx);
    const L = sorted[0];
    const R = sorted[sorted.length - 1];
    g.beginPath();
    g.rect(
      cx + L.dx - L.r * 0.72 - minX - expand,
      cy + Math.min(L.dy, R.dy) - minY,
      (R.dx + R.r * 0.72) - (L.dx - L.r * 0.72) + expand * 2,
      baseY - (cy + Math.min(L.dy, R.dy)) + expand,
    );
    g.fill();
    // Clip cleanly below flat cloud underside with a gentle organic curve
    g.globalCompositeOperation = 'destination-in';
    g.beginPath();
    g.rect(0, 0, w, baseY - minY + expand);
    g.fill();
    return off;
  };

  // Paint solid cloud body onto an offscreen canvas using source-in clipping
  const body = buildMask(0);
  const bg = body.getContext('2d');
  bg.globalCompositeOperation = 'source-in';
  const gr = bg.createLinearGradient(0, 8, 0, baseY - minY);
  gr.addColorStop(0, '#fffdf7');
  gr.addColorStop(0.58, fill);
  gr.addColorStop(1, fillBottom);
  bg.fillStyle = gr;
  bg.fillRect(0, 0, w, h);

  // Soft sunlit inner upper highlight shifted down-right (cut-paper bevel feel)
  bg.globalCompositeOperation = 'source-atop';
  bg.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (const p of puffs) {
    bg.beginPath();
    bg.arc(cx + p.dx - minX - 2, cy + p.dy - minY - 3, p.r * 0.88, Math.PI * 1.05, Math.PI * 1.85);
    bg.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    bg.lineWidth = 2.6;
    bg.stroke();
  }

  // Soft sky-blue ambient shadow along bottom edge of cloud
  const botGrad = bg.createLinearGradient(0, baseY - minY - 42, 0, baseY - minY);
  botGrad.addColorStop(0, 'rgba(98, 144, 172, 0)');
  botGrad.addColorStop(1, 'rgba(92, 138, 166, 0.24)');
  bg.fillStyle = botGrad;
  bg.fillRect(0, 0, w, h);

  // Multiply 300gsm paper tooth cleanly INSIDE the cloud mask (re-clip with destination-in to eliminate any rectangular alpha box!)
  if (grainAlpha > 0) {
    const clipMask = buildMask(0);
    bg.globalCompositeOperation = 'multiply';
    bg.globalAlpha = grainAlpha;
    bg.fillStyle = getPaperPattern(bg);
    bg.fillRect(0, 0, w, h);
    bg.globalAlpha = 1;
    bg.globalCompositeOperation = 'destination-in';
    bg.drawImage(clipMask, 0, 0);
  }

  // Crisp outer ink outline built from 1.4px dilated silhouette behind cloud body
  const outline = buildMask(1.4);
  const og = outline.getContext('2d');
  og.globalCompositeOperation = 'source-in';
  og.fillStyle = inkColor;
  og.fillRect(0, 0, w, h);

  // Composite cast shadow -> outer silhouette ink -> sculpted paper cloud body
  ctx.save();
  ctx.shadowColor = 'rgba(20, 44, 62, 0.20)';
  ctx.shadowBlur = shadowBlur;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 7;
  ctx.drawImage(outline, minX, minY);
  ctx.restore();

  ctx.drawImage(body, minX, minY);
}

// ---------------------------------------------------------------------------
// 2. CHISELED LAPUTA FLOATING SKY-ISLAND MASS (FACETED, ZERO GRID LINES!)
// ---------------------------------------------------------------------------

function drawFloatingIslandMass(ctx, cx, topY, width, rockDepth, opts = {}) {
  const {
    rockFill = '#dcc8a4',
    rockBottom = '#a68b67',
    rockShadow = '#735c42',
    grassFill = '#6e9a76',
    grassBottom = '#487056',
    inkColor = '#1d2b32',
    seed = 701,
    vines = true,
    pebbles = true,
    wildflowers = true,
    flatTop = false,
  } = opts;

  const rng = createRng(seed);
  const noise = createNoise1D(seed + 113);
  const halfW = width * 0.5;
  const leftX = cx - halfW;
  const rightX = cx + halfW;

  // Sculptural asymmetric faceted cliff underside (organic crags, not symmetric triangle)
  const apexX = cx + (rng() - 0.42) * width * 0.14;
  const rockPts = [
    [leftX, topY + 6],
    [leftX + width * 0.08, topY + rockDepth * 0.34],
    [leftX + width * 0.19, topY + rockDepth * 0.52],
    [leftX + width * 0.28, topY + rockDepth * 0.78],
    [leftX + width * 0.41, topY + rockDepth * 0.72],
    [apexX, topY + rockDepth * 1.0],
    [apexX + width * 0.11, topY + rockDepth * 0.80],
    [leftX + width * 0.72, topY + rockDepth * 0.68],
    [leftX + width * 0.84, topY + rockDepth * 0.42],
    [rightX, topY + 6],
  ];

  // 1. Drifting tiny pebble fragments floating beneath the rock root
  if (pebbles) {
    for (let i = 0; i < 7; i++) {
      const px = cx + (rng() - 0.5) * width * 0.58;
      const py = topY + rockDepth * (0.74 + rng() * 0.46);
      const pr = 3 + rng() * 6.5;
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(px - pr, py);
          c.lineTo(px - pr * 0.35, py - pr * 0.75);
          c.lineTo(px + pr * 0.9, py - pr * 0.2);
          c.lineTo(px + pr * 0.35, py + pr * 0.8);
          c.closePath();
        },
        {
          fill: rockFill,
          fillBottom: rockBottom,
          inkColor,
          inkWidth: 1.0,
          shadowBlur: 5,
          grainAlpha: 0.35,
        },
      );
    }
  }

  // 2. Faceted chiseled rock body (angular facets converging toward cliff apex — no wireframe grid!)
  const traceRock = (c) => {
    c.moveTo(rockPts[0][0], rockPts[0][1]);
    for (let i = 1; i < rockPts.length; i++) {
      c.lineTo(rockPts[i][0], rockPts[i][1]);
    }
    c.closePath();
  };

  paintCutPaper(ctx, traceRock, {
    fill: rockFill,
    fillBottom: rockBottom,
    bevelLight: mixHex(rockFill, '#fffaf0', 0.45),
    bevelWidth: 1.6,
    shadowColor: 'rgba(14, 24, 34, 0.32)',
    shadowBlur: 18,
    shadowOffsetX: 3,
    shadowOffsetY: 10,
    inkColor,
    inkWidth: 1.4,
    grainAlpha: 0.44,
    extraInside: (c) => {
      // Sunlit left shoulder facet
      c.save();
      c.beginPath();
      c.moveTo(leftX, topY);
      c.lineTo(leftX + width * 0.36, topY);
      c.lineTo(leftX + width * 0.28, topY + rockDepth * 0.82);
      c.lineTo(leftX, topY + rockDepth * 0.4);
      c.closePath();
      c.fillStyle = mixHex(rockFill, '#fff8e8', 0.26);
      c.globalAlpha = 0.55;
      c.fill();
      c.restore();

      // Shaded right chiseled cliff facet + delicate diagonal pen cross-hatching
      const shadePoly = (fc) => {
        fc.moveTo(cx + width * 0.04, topY);
        fc.lineTo(apexX, topY + rockDepth * 1.04);
        fc.lineTo(rightX + 12, topY + rockDepth * 0.55);
        fc.lineTo(rightX + 12, topY);
        fc.closePath();
      };
      c.save();
      c.beginPath();
      shadePoly(c);
      c.fillStyle = rockShadow;
      c.globalAlpha = 0.44;
      c.fill();
      c.restore();

      hatchClipped(
        c,
        shadePoly,
        { x: cx - width * 0.08, y: topY, w: halfW + 24, h: rockDepth + 12 },
        { color: inkColor, alpha: 0.19, spacing: 6.5, angleDeg: -54, seed: seed + 5 },
      );

      // Three crisp diagonal chiseled ridge creases converging toward crag points
      const ridgeTargets = [
        [leftX + width * 0.22, leftX + width * 0.28, topY + rockDepth * 0.76],
        [cx + width * 0.04, apexX, topY + rockDepth * 0.98],
        [leftX + width * 0.76, leftX + width * 0.72, topY + rockDepth * 0.66],
      ];
      for (let i = 0; i < ridgeTargets.length; i++) {
        const [xTop, xBot, yBot] = ridgeTargets[i];
        inkPolyline(
          c,
          [
            [xTop, topY + 12],
            [lerp(xTop, xBot, 0.52) + (rng() - 0.5) * 10, lerp(topY + 12, yBot, 0.48)],
            [xBot, yBot],
          ],
          { color: inkColor, width: 1.15, wobble: 0.85, seed: seed + i * 31, alpha: 0.62 },
        );
      }
    },
  });

  // 3. Hanging cut-paper botanical ivy tendrils trailing gracefully down the cliff
  if (vines) {
    const vineXs = [0.14, 0.29, 0.71, 0.85];
    for (let v = 0; v < vineXs.length; v++) {
      const vx = leftX + width * vineXs[v];
      const vLen = rockDepth * (0.42 + rng() * 0.40);
      ctx.save();
      ctx.strokeStyle = mixHex(grassBottom, inkColor, 0.35);
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(vx, topY + 8);
      ctx.bezierCurveTo(
        vx - 7,
        topY + vLen * 0.35,
        vx + 9,
        topY + vLen * 0.7,
        vx + (rng() - 0.5) * 7,
        topY + vLen,
      );
      ctx.stroke();
      for (let lf = 1; lf <= 4; lf++) {
        const ly = topY + 13 + (vLen * lf) / 5;
        const lx = vx + Math.sin(lf * 1.4) * 4.5;
        const side = lf % 2 === 0 ? 1 : -1;
        ctx.fillStyle = lf % 2 === 0 ? grassFill : grassBottom;
        ctx.beginPath();
        ctx.ellipse(lx + side * 5, ly, 5.2, 2.7, side * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = inkColor;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 4. Lush scalloped cut-paper mossy grass meadow cap overhanging the stone rim
  const traceGrass = (c) => {
    const steps = 44;
    c.moveTo(leftX - 8, topY + 12);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const gx = lerp(leftX - 8, rightX + 8, u);
      const arch = flatTop ? -4 : -Math.sin(u * Math.PI) * 18;
      const n = fbm1D(noise, u * 9, 3) * (flatTop ? 3.5 : 8);
      c.lineTo(gx, topY + arch + n);
    }
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const gx = lerp(leftX - 6, rightX + 6, u);
      const drape = 10 + Math.sin(u * Math.PI * 9) * 5.2 + Math.sin(u * Math.PI) * 8;
      c.lineTo(gx, topY + drape);
    }
    c.closePath();
  };

  paintCutPaper(ctx, traceGrass, {
    fill: grassFill,
    fillBottom: grassBottom,
    bevelLight: mixHex(grassFill, '#f5fae8', 0.52),
    bevelWidth: 1.8,
    shadowColor: 'rgba(12, 22, 26, 0.28)',
    shadowBlur: 10,
    shadowOffsetX: 0,
    shadowOffsetY: 5,
    inkColor,
    inkWidth: 1.35,
    grainAlpha: 0.38,
  });

  // 5. Delicate storybook wildflower dots along sunlit meadow top
  if (wildflowers) {
    const colors = ['#fff5d6', '#f4c668', '#e59272'];
    for (let f = 0; f < 10; f++) {
      const fx = leftX + width * (0.12 + rng() * 0.76);
      const fy = topY - (flatTop ? 1 : 6) + (rng() - 0.5) * 6;
      ctx.fillStyle = colors[f % colors.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2 + rng() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------------------------------------------------------------------------
// 3. PAPER GRAIN & HAND-TORN ARCHIVAL DECKLE STOCKS
// ---------------------------------------------------------------------------

REGISTRY['paper-grain'] = {
  width: 256,
  height: 256,
  transparent: false,
  prompt: 'Seamless 256x256 300gsm archival cold-press cotton paper fiber grain tile.',
  draw(ctx, W, H) {
    ctx.drawImage(getPaperGrainCanvas(256, 4201), 0, 0, W, H);
  },
};

function registerDeckleEdge(name, fill, fillBottom, inkColor, seed) {
  REGISTRY[name] = {
    width: 1440,
    height: 52,
    transparent: true,
    prompt: \`Hand-torn 300gsm archival deckle paper edge (\${name}).\`,
    draw(ctx, W, H) {
      const noise = createNoise1D(seed);
      const fine = createNoise1D(seed + 313);
      const trace = (c) => {
        c.moveTo(-10, H + 10);
        c.lineTo(-10, 20);
        const steps = 260;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * W;
          const y = 18 + fbm1D(noise, u * 18, 4) * 11 + fbm1D(fine, u * 88, 2) * 3.2;
          c.lineTo(x, y);
        }
        c.lineTo(W + 10, 20);
        c.lineTo(W + 10, H + 10);
        c.closePath();
      };
      paintCutPaper(ctx, trace, {
        fill,
        fillBottom,
        bevelLight: '#fffdf7',
        bevelWidth: 1.8,
        bevelShiftX: 0,
        bevelShiftY: 1.2,
        shadowColor: 'rgba(18, 26, 30, 0.2)',
        shadowBlur: 6,
        shadowOffsetX: 0,
        shadowOffsetY: -2,
        inkColor,
        inkWidth: 0.75,
        grainAlpha: 0.38,
      });
    },
  };
}

registerDeckleEdge('deckle-cotton', '#f6efe0', '#efe5d0', 'rgba(72,58,42,0.22)', 801);
registerDeckleEdge('deckle-vellum', '#eee2ca', '#e5d6b8', 'rgba(72,58,42,0.22)', 827);
registerDeckleEdge('deckle-kraft', '#e2d0b0', '#d5be97', 'rgba(72,58,42,0.24)', 853);
registerDeckleEdge('deckle-linen', '#eae4d5', '#ddd5c2', 'rgba(60,56,48,0.22)', 881);

// ---------------------------------------------------------------------------
// 4. GHIBLI CUMULUS CLOUD TOWERS & DISTANT ARCHIPELAGO SILHOUETTES
// ---------------------------------------------------------------------------

REGISTRY['arch-clouds-far'] = {
  width: 1440,
  height: 520,
  transparent: true,
  prompt: 'Layered Miyazaki-style seamless cut-paper cumulus cloud bank rising along the archipelago horizon.',
  draw(ctx, W, H) {
    drawCloudCluster(ctx, W * 0.21, H * 0.62, [
      { dx: -240, dy: 44, r: 94 },
      { dx: -128, dy: 6, r: 114 },
      { dx: -8, dy: -46, r: 126 },
      { dx: 122, dy: -10, r: 106 },
      { dx: 236, dy: 40, r: 88 },
    ], { fill: '#f5efe2', fillBottom: '#d7e3e8', inkColor: 'rgba(38,64,82,0.34)', shadowBlur: 10 });

    drawCloudCluster(ctx, W * 0.79, H * 0.56, [
      { dx: -222, dy: 50, r: 90 },
      { dx: -112, dy: 8, r: 116 },
      { dx: 18, dy: -58, r: 134 },
      { dx: 148, dy: -12, r: 108 },
      { dx: 262, dy: 38, r: 92 },
    ], { fill: '#faf5ea', fillBottom: '#dbe6ea', inkColor: 'rgba(38,64,82,0.32)', shadowBlur: 12 });

    drawCloudCluster(ctx, W * 0.50, H * 0.78, [
      { dx: -410, dy: 36, r: 98 },
      { dx: -260, dy: 8, r: 112 },
      { dx: -115, dy: -18, r: 106 },
      { dx: 35, dy: 4, r: 100 },
      { dx: 180, dy: -14, r: 110 },
      { dx: 330, dy: 14, r: 104 },
      { dx: 465, dy: 42, r: 88 },
    ], { fill: '#fffaf0', fillBottom: '#e5ebe9', inkColor: 'rgba(38,64,82,0.28)', shadowBlur: 14 });
  },
};

REGISTRY['arch-clouds-fore-left'] = {
  width: 680,
  height: 520,
  transparent: true,
  prompt: 'Sculptural seamless foreground cut-paper cloud wing anchoring the left edge of Cloud Quay.',
  draw(ctx, W, H) {
    drawCloudCluster(ctx, W * 0.32, H * 0.68, [
      { dx: -220, dy: 12, r: 142 },
      { dx: -76, dy: -42, r: 152 },
      { dx: 84, dy: -2, r: 124 },
      { dx: 215, dy: 58, r: 96 },
    ], { fill: '#fffbf2', fillBottom: '#e7e0d0', inkColor: 'rgba(36,56,70,0.40)', shadowBlur: 18 });
  },
};

REGISTRY['arch-clouds-fore-right'] = {
  width: 680,
  height: 520,
  transparent: true,
  prompt: 'Sculptural seamless foreground cut-paper cloud wing anchoring the right edge of Cloud Quay.',
  draw(ctx, W, H) {
    drawCloudCluster(ctx, W * 0.68, H * 0.68, [
      { dx: -215, dy: 58, r: 96 },
      { dx: -84, dy: -2, r: 124 },
      { dx: 76, dy: -42, r: 152 },
      { dx: 220, dy: 12, r: 142 },
    ], { fill: '#fffbf2', fillBottom: '#e7e0d0', inkColor: 'rgba(36,56,70,0.40)', shadowBlur: 18 });
  },
};

REGISTRY['arch-distant-archipelago'] = {
  width: 1440,
  height: 360,
  transparent: true,
  prompt: 'Distant misty silhouettes of floating Laputa-inspired sky-islands and drifting cloud ribbons.',
  draw(ctx, W, H) {
    drawFloatingIslandMass(ctx, W * 0.16, H * 0.44, 210, 124, {
      rockFill: '#9fb8c4',
      rockBottom: '#7e9cac',
      rockShadow: '#648396',
      grassFill: '#87a89f',
      grassBottom: '#6f928a',
      inkColor: 'rgba(38,60,74,0.42)',
      seed: 911,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    paintCutPaper(
      ctx,
      (c) => {
        c.arc(W * 0.16, H * 0.43, 38, Math.PI, 0, false);
        c.closePath();
      },
      {
        fill: '#d8e6e6',
        fillBottom: '#abc2c9',
        inkColor: 'rgba(38,60,74,0.40)',
        inkWidth: 1.0,
        shadowBlur: 5,
        grainAlpha: 0.25,
      },
    );

    drawFloatingIslandMass(ctx, W * 0.84, H * 0.38, 185, 134, {
      rockFill: '#9cb5c2',
      rockBottom: '#7a98a8',
      rockShadow: '#607f92',
      grassFill: '#84a59c',
      grassBottom: '#6b8e86',
      inkColor: 'rgba(38,60,74,0.40)',
      seed: 937,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W * 0.84 - 16, H * 0.37);
        c.lineTo(W * 0.84 - 9, H * 0.18);
        c.lineTo(W * 0.84, H * 0.12);
        c.lineTo(W * 0.84 + 9, H * 0.18);
        c.lineTo(W * 0.84 + 16, H * 0.37);
        c.closePath();
      },
      {
        fill: '#cedee2',
        fillBottom: '#9eb6c0',
        inkColor: 'rgba(38,60,74,0.38)',
        inkWidth: 1.0,
        shadowBlur: 4,
        grainAlpha: 0.22,
      },
    );

    drawFloatingIslandMass(ctx, W * 0.56, H * 0.56, 118, 70, {
      rockFill: '#a8bfc9',
      rockBottom: '#88a4b2',
      rockShadow: '#6e8c9c',
      grassFill: '#91b0a6',
      grassBottom: '#799990',
      inkColor: 'rgba(38,60,74,0.34)',
      seed: 967,
      vines: false,
      pebbles: false,
      wildflowers: false,
    });
  },
};

// ---------------------------------------------------------------------------
// 5. SCENE 1: CLOUD QUAY FLOATING SKY-ISLAND & TIMBER PIER
// ---------------------------------------------------------------------------

REGISTRY['arch-cloud-quay'] = {
  width: 1344,
  height: 520,
  transparent: true,
  prompt: 'Cut-paper floating Cloud Quay sky-island with chiseled limestone facets, wildflowers, pines, and a sunlit timber sky-pier jutting over the clouds.',
  draw(ctx, W, H) {
    const topY = H * 0.38;

    drawFloatingIslandMass(ctx, W * 0.11, topY + 28, 220, 148, {
      rockFill: '#ccb796',
      rockBottom: '#988162',
      rockShadow: '#6d5a43',
      grassFill: '#648f72',
      grassBottom: '#436953',
      inkColor: '#1d2d34',
      seed: 1103,
      vines: true,
      pebbles: true,
      wildflowers: true,
    });

    drawFloatingIslandMass(ctx, W * 0.48, topY, 820, 265, {
      rockFill: '#ddc9a7',
      rockBottom: '#a78f6d',
      rockShadow: '#786248',
      grassFill: '#729d7a',
      grassBottom: '#4c7459',
      inkColor: '#1c2b33',
      seed: 1129,
      vines: true,
      pebbles: true,
      wildflowers: true,
    });

    // Sunlit timber sky-pier jutting rightwards into the open sky
    const pierStartX = W * 0.66;
    const pierEndX = W * 0.91;
    const pierY = topY - 4;

    ctx.save();
    for (let i = 0; i < 3; i++) {
      const px = lerp(pierStartX + 32, pierEndX - 30, i / 2);
      ctx.strokeStyle = '#6c4f33';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, pierY + 12);
      ctx.lineTo(px - 68, pierY + 84);
      ctx.stroke();
      ctx.strokeStyle = '#1c2429';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
    ctx.restore();

    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(pierStartX, pierY - 6, pierEndX - pierStartX, 18, 3);
      },
      {
        fill: '#cca372',
        fillBottom: '#9a7247',
        bevelLight: '#f5e1c4',
        bevelWidth: 1.5,
        shadowBlur: 12,
        inkColor: '#231b14',
        inkWidth: 1.4,
        extraInside: (c) => {
          c.strokeStyle = 'rgba(35,27,20,0.42)';
          c.lineWidth = 1.1;
          for (let x = pierStartX + 18; x < pierEndX; x += 22) {
            c.beginPath();
            c.moveTo(x, pierY - 6);
            c.lineTo(x, pierY + 12);
            c.stroke();
          }
        },
      },
    );

    const posts = [pierStartX + 16, pierStartX + 95, pierStartX + 180, pierStartX + 265, pierEndX - 16];
    for (let i = 0; i < posts.length; i++) {
      const px = posts[i];
      const ph = i === posts.length - 1 ? 46 : 36;
      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(px - 5, pierY - ph, 10, ph + 6, 2);
        },
        {
          fill: '#bc8f5d',
          fillBottom: '#825d36',
          bevelLight: '#eed7b5',
          inkColor: '#231b14',
          inkWidth: 1.25,
          shadowBlur: 6,
        },
      );
    }

    ctx.save();
    ctx.strokeStyle = '#dfd0ad';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < posts.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(posts[i], pierY - 26);
      ctx.quadraticCurveTo((posts[i] + posts[i + 1]) * 0.5, pierY - 17, posts[i + 1], pierY - 26);
      ctx.stroke();
    }
    ctx.restore();

    drawCutPaperPine(ctx, W * 0.24, topY + 2, 142, 64, {
      fill: '#3d695e',
      shadowFill: '#244741',
      inkColor: '#16262a',
      tiers: 5,
      seed: 1201,
      lean: 5,
    });
    drawCutPaperPine(ctx, W * 0.29, topY + 6, 104, 48, {
      fill: '#4d7c6c',
      shadowFill: '#2e574c',
      inkColor: '#16262a',
      tiers: 4,
      seed: 1217,
      lean: 3,
    });
    drawCutPaperPine(ctx, W * 0.11, topY + 28, 96, 46, {
      fill: '#447064',
      shadowFill: '#284c45',
      inkColor: '#16262a',
      tiers: 4,
      seed: 1231,
      lean: -4,
    });

    // Small weathered Ghibli terracotta-roofed wind-shrine on the quay meadow
    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(W * 0.36, topY - 46, 26, 48, 3);
      },
      {
        fill: '#eadcc3',
        fillBottom: '#c2ae8c',
        inkColor: '#242b30',
        inkWidth: 1.25,
        shadowBlur: 8,
      },
    );
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W * 0.36 - 10, topY - 44);
        c.lineTo(W * 0.36 + 13, topY - 62);
        c.lineTo(W * 0.36 + 36, topY - 44);
        c.closePath();
      },
      {
        fill: '#c46c4e',
        fillBottom: '#934832',
        inkColor: '#242b30',
        inkWidth: 1.25,
        shadowBlur: 6,
      },
    );
  },
};
`;
