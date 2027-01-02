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
  const topHighlight = opts.topHighlight || mixHex(fill, '#fffdf7', 0.55);
  const gr = bg.createLinearGradient(0, 8, 0, baseY - minY);
  gr.addColorStop(0, topHighlight);
  gr.addColorStop(0.55, fill);
  gr.addColorStop(1, fillBottom);
  bg.fillStyle = gr;
  bg.fillRect(0, 0, w, h);

  // True seamless outer-silhouette top bevel rim (mask minus mask shifted down-right — ZERO interior circle arcs!)
  const rimStrip = buildMask(0);
  const rg = rimStrip.getContext('2d');
  rg.globalCompositeOperation = 'destination-out';
  rg.drawImage(buildMask(0), 1.5, 4.5);
  rg.globalCompositeOperation = 'source-in';
  rg.fillStyle = opts.rimColor || rgba(mixHex(fill, '#ffffff', 0.72), 0.72);
  rg.fillRect(0, 0, w, h);
  bg.globalCompositeOperation = 'source-atop';
  bg.drawImage(rimStrip, 0, 0);

  // Soft ambient underside shading along bottom edge of cloud
  const botGrad = bg.createLinearGradient(0, baseY - minY - 46, 0, baseY - minY);
  botGrad.addColorStop(0, rgba(fillBottom, 0));
  botGrad.addColorStop(1, rgba(mixHex(fillBottom, '#0e1b28', 0.35), 0.28));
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
  prompt: 'Multi-tier sculptural foreground cut-paper cloud wing with shadowbox foliage tips anchoring the left edge of Cloud Quay.',
  draw(ctx, W, H) {
    // Back sunlit tier casting depth
    drawCloudCluster(ctx, W * 0.42, H * 0.56, [
      { dx: -210, dy: 24, r: 120 },
      { dx: -52, dy: -36, r: 132 },
      { dx: 112, dy: 28, r: 108 },
    ], { fill: '#f6f0e2', fillBottom: '#d9e3e6', inkColor: 'rgba(36,58,72,0.34)', shadowBlur: 14 });

    // Front bright 300gsm cloud wing
    drawCloudCluster(ctx, W * 0.30, H * 0.72, [
      { dx: -230, dy: 10, r: 146 },
      { dx: -78, dy: -46, r: 156 },
      { dx: 82, dy: -6, r: 128 },
      { dx: 214, dy: 54, r: 98 },
    ], { fill: '#fffcf4', fillBottom: '#e5dfd0', inkColor: 'rgba(34,54,68,0.42)', shadowBlur: 20 });

    // Subtle foreground cut-paper fern sprig emerging from extreme bottom-left corner
    drawCutPaperFern(ctx, 18, H - 10, 155, -0.78, {
      fill: '#467464',
      inkColor: '#17282c',
      bevelLight: '#a6ceb9',
      leafPairs: 7,
      maxLeafLen: 26,
      curve: 0.22,
      shadowBlur: 10,
    });
  },
};

REGISTRY['arch-clouds-fore-right'] = {
  width: 680,
  height: 520,
  transparent: true,
  prompt: 'Multi-tier sculptural foreground cut-paper cloud wing with shadowbox foliage tips anchoring the right edge of Cloud Quay.',
  draw(ctx, W, H) {
    drawCloudCluster(ctx, W * 0.58, H * 0.56, [
      { dx: -112, dy: 28, r: 108 },
      { dx: 52, dy: -36, r: 132 },
      { dx: 210, dy: 24, r: 120 },
    ], { fill: '#f6f0e2', fillBottom: '#d9e3e6', inkColor: 'rgba(36,58,72,0.34)', shadowBlur: 14 });

    drawCloudCluster(ctx, W * 0.70, H * 0.72, [
      { dx: -214, dy: 54, r: 98 },
      { dx: -82, dy: -6, r: 128 },
      { dx: 78, dy: -46, r: 156 },
      { dx: 230, dy: 10, r: 146 },
    ], { fill: '#fffcf4', fillBottom: '#e5dfd0', inkColor: 'rgba(34,54,68,0.42)', shadowBlur: 20 });

    drawCutPaperFern(ctx, W - 18, H - 10, 155, -Math.PI + 0.78, {
      fill: '#467464',
      inkColor: '#17282c',
      bevelLight: '#a6ceb9',
      leafPairs: 7,
      maxLeafLen: 26,
      curve: -0.22,
      shadowBlur: 10,
    });
  },
};

REGISTRY['arch-distant-archipelago'] = {
  width: 1440,
  height: 440,
  transparent: true,
  prompt: 'Populated distant misty Laputa archipelago with domed observatory island, cascading sky-waterfall, stone ruin arch, and sky-lighthouse.',
  draw(ctx, W, H) {
    // 1. Far-left domed observatory citadel island + thin cascading waterfall
    drawPaperWaterfall(ctx, W * 0.145, H * 0.44, 155, 16, {
      waterLight: '#edf6f9',
      waterMid: '#b5d6e3',
      waterDeep: '#7aa9be',
      mistAlpha: 0.72,
    });
    drawFloatingIslandMass(ctx, W * 0.12, H * 0.44, 240, 138, {
      rockFill: '#9bb6c4',
      rockBottom: '#7898aa',
      rockShadow: '#5e7e92',
      grassFill: '#80a49b',
      grassBottom: '#658a82',
      inkColor: 'rgba(34,56,70,0.44)',
      seed: 911,
      vines: true,
      pebbles: true,
      wildflowers: false,
    });
    drawPaperObservatoryDome(ctx, W * 0.11, H * 0.44, 34, {
      wallFill: '#d2e2e6',
      wallBottom: '#9eb8c2',
      domeFill: '#e4eeef',
      domeBottom: '#adc4cc',
      bevelLight: '#ffffff',
      windowGlow: '#f6d88b',
      inkColor: 'rgba(34,56,70,0.45)',
    });
    drawCutPaperPine(ctx, W * 0.165, H * 0.44, 62, 26, {
      fill: '#6c928c',
      shadowFill: '#547874',
      inkColor: 'rgba(34,56,70,0.42)',
      tiers: 4,
      seed: 919,
    });

    // 2. Mid-left weathered stone arch islet
    drawFloatingIslandMass(ctx, W * 0.34, H * 0.56, 152, 86, {
      rockFill: '#a8c0cc',
      rockBottom: '#88a5b5',
      rockShadow: '#6d8c9e',
      grassFill: '#8eb0a6',
      grassBottom: '#74968d',
      inkColor: 'rgba(38,60,74,0.36)',
      seed: 929,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    drawPaperStoneArch(ctx, W * 0.34, H * 0.56, 56, 44, {
      stoneFill: '#dce7e8',
      stoneBottom: '#b0c4cb',
      inkColor: 'rgba(38,60,74,0.4)',
      mossFill: '#7ca195',
    });

    // 3. Center distant stepping-stone crag + tiny pine
    drawFloatingIslandMass(ctx, W * 0.55, H * 0.62, 118, 68, {
      rockFill: '#acc3ce',
      rockBottom: '#8ca8b6',
      rockShadow: '#7390a0',
      grassFill: '#93b3a9',
      grassBottom: '#799990',
      inkColor: 'rgba(38,60,74,0.34)',
      seed: 967,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });

    // 4. Far-right tall sky-lighthouse island + waterfall
    drawPaperWaterfall(ctx, W * 0.87, H * 0.38, 175, 18, {
      waterLight: '#edf6f9',
      waterMid: '#b5d6e3',
      waterDeep: '#7aa9be',
      mistAlpha: 0.72,
    });
    drawFloatingIslandMass(ctx, W * 0.85, H * 0.38, 225, 148, {
      rockFill: '#96b2c0',
      rockBottom: '#7494a6',
      rockShadow: '#5b7b8f',
      grassFill: '#7ea299',
      grassBottom: '#638880',
      inkColor: 'rgba(34,56,70,0.44)',
      seed: 937,
      vines: true,
      pebbles: true,
      wildflowers: false,
    });
    drawPaperLighthouse(ctx, W * 0.84, H * 0.38, 112, {
      stoneFill: '#e6ecec',
      stoneBottom: '#b8cbd1',
      capFill: '#c7836e',
      capBottom: '#985c4b',
      inkColor: 'rgba(34,56,70,0.45)',
      lit: true,
    });
    drawCutPaperPine(ctx, W * 0.895, H * 0.39, 68, 28, {
      fill: '#678d88',
      shadowFill: '#4e7370',
      inkColor: 'rgba(34,56,70,0.42)',
      tiers: 4,
      seed: 947,
    });

    // 5. Tiny distant drifting paper sky-skiff sailing across the upper horizon
    ctx.save();
    ctx.translate(W * 0.69, H * 0.25);
    paintCutPaper(
      ctx,
      (c) => {
        c.ellipse(0, -14, 24, 10, 0, 0, Math.PI * 2);
      },
      {
        fill: '#f5efe0',
        fillBottom: '#cfd9dc',
        inkColor: 'rgba(38,58,72,0.45)',
        inkWidth: 1.0,
        shadowBlur: 4,
        grainAlpha: 0.2,
      },
    );
    ctx.strokeStyle = 'rgba(38,58,72,0.42)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.lineTo(-5, 5);
    ctx.moveTo(8, -5);
    ctx.lineTo(5, 5);
    ctx.stroke();
    ctx.fillStyle = '#a47d58';
    ctx.fillRect(-7, 5, 14, 5);
    ctx.restore();
  },
};

REGISTRY['arch-quay-mid-islets'] = {
  width: 1440,
  height: 460,
  transparent: true,
  prompt: 'Mid-ground sunlit floating garden terraces flanking Cloud Quay with a Ghibli hillside cottage, stone ruin arch, and cascading waterfall.',
  draw(ctx, W, H) {
    // Left mid-ground cottage terrace
    drawPaperWaterfall(ctx, W * 0.165, H * 0.50, 148, 16, {
      waterLight: '#f2fafc',
      waterMid: '#bce0ec',
      waterDeep: '#83b5c9',
    });
    drawFloatingIslandMass(ctx, W * 0.11, H * 0.50, 290, 165, {
      rockFill: '#d2be9e',
      rockBottom: '#9f8768',
      rockShadow: '#735e46',
      grassFill: '#6d9878',
      grassBottom: '#4b735a',
      inkColor: '#1d2d34',
      seed: 1031,
      vines: true,
      pebbles: true,
      wildflowers: true,
    });
    drawPaperCottage(ctx, W * 0.105, H * 0.495, 0.88, {
      wallFill: '#f5ead3',
      wallBottom: '#d4c19f',
      roofFill: '#c7684b',
      roofBottom: '#91422d',
      chimneySmoke: true,
    });
    drawCutPaperPine(ctx, W * 0.048, H * 0.50, 108, 46, {
      fill: '#416f62',
      shadowFill: '#284d45',
      inkColor: '#16262a',
      tiers: 5,
      seed: 1049,
    });
    drawCutPaperPine(ctx, W * 0.165, H * 0.50, 82, 36, {
      fill: '#51806f',
      shadowFill: '#335a4e',
      inkColor: '#16262a',
      tiers: 4,
      seed: 1051,
    });

    // Right mid-ground stone ruin & beacon terrace
    drawPaperWaterfall(ctx, W * 0.845, H * 0.54, 152, 18, {
      waterLight: '#f2fafc',
      waterMid: '#bce0ec',
      waterDeep: '#83b5c9',
    });
    drawFloatingIslandMass(ctx, W * 0.89, H * 0.54, 295, 168, {
      rockFill: '#d2be9e',
      rockBottom: '#9f8768',
      rockShadow: '#735e46',
      grassFill: '#719b7b',
      grassBottom: '#4d755b',
      inkColor: '#1d2d34',
      seed: 1063,
      vines: true,
      pebbles: true,
      wildflowers: true,
    });
    drawPaperStoneArch(ctx, W * 0.875, H * 0.535, 76, 58, {
      stoneFill: '#ede0c6',
      stoneBottom: '#c0aa88',
      inkColor: '#1e2c32',
    });
    drawCutPaperPine(ctx, W * 0.945, H * 0.54, 114, 48, {
      fill: '#416f62',
      shadowFill: '#284d45',
      inkColor: '#16262a',
      tiers: 5,
      seed: 1087,
    });
  },
};

// ---------------------------------------------------------------------------
// 5. SCENE 1: CLOUD QUAY FLOATING SKY-ISLAND & STORYBOOK TIMBER HARBOR
// ---------------------------------------------------------------------------

REGISTRY['arch-cloud-quay'] = {
  width: 1344,
  height: 540,
  transparent: true,
  prompt: 'Richly populated cut-paper Cloud Quay sky-harbor with terraced stone retaining walls, Ghibli harbormaster cottage, rope bridge, festival bunting, and beacon pier.',
  draw(ctx, W, H) {
    const topY = H * 0.40;

    // Cascading spring waterfall tumbling off the left shoulder of the main quay
    drawPaperWaterfall(ctx, W * 0.305, topY + 12, 195, 22, {
      waterLight: '#f4fbfd',
      waterMid: '#c2e4ef',
      waterDeep: '#84b8cc',
    });

    // Satellite left lookout rock connected by a sagging rope footbridge
    drawFloatingIslandMass(ctx, W * 0.11, topY + 26, 232, 155, {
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

    // Rope footbridge linking lookout rock to main quay meadow
    ctx.save();
    ctx.strokeStyle = '#6c4d30';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(W * 0.175, topY + 24);
    ctx.quadraticCurveTo(W * 0.21, topY + 38, W * 0.245, topY + 12);
    ctx.stroke();
    ctx.strokeStyle = '#cbb894';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(W * 0.175, topY + 10);
    ctx.quadraticCurveTo(W * 0.21, topY + 24, W * 0.245, topY - 2);
    ctx.stroke();
    ctx.restore();

    // Main sculpted Cloud Quay sky-island mass
    drawFloatingIslandMass(ctx, W * 0.48, topY, 845, 275, {
      rockFill: '#dfc9a7',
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

    // Stepped cut-paper limestone terrace retaining wall on the quay meadow
    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(W * 0.30, topY - 14, W * 0.35, 16, 3);
      },
      {
        fill: '#eee1c7',
        fillBottom: '#cab592',
        bevelLight: '#fffaf0',
        inkColor: '#242b30',
        inkWidth: 1.15,
        shadowBlur: 7,
        extraInside: (c) => {
          c.strokeStyle = 'rgba(36,43,48,0.26)';
          c.lineWidth = 0.9;
          for (let x = W * 0.32; x < W * 0.64; x += 26) {
            c.beginPath();
            c.moveTo(x, topY - 14);
            c.lineTo(x, topY + 2);
            c.stroke();
          }
        },
      },
    );

    // Sunlit timber sky-pier jutting rightwards into the open sky
    const pierStartX = W * 0.65;
    const pierEndX = W * 0.92;
    const pierY = topY - 4;

    ctx.save();
    for (let i = 0; i < 4; i++) {
      const px = lerp(pierStartX + 26, pierEndX - 24, i / 3);
      ctx.strokeStyle = '#6c4f33';
      ctx.lineWidth = 6.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, pierY + 12);
      ctx.lineTo(px - 68, pierY + 86);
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
          for (let x = pierStartX + 18; x < pierEndX; x += 20) {
            c.beginPath();
            c.moveTo(x, pierY - 6);
            c.lineTo(x, pierY + 12);
            c.stroke();
          }
        },
      },
    );

    const posts = [pierStartX + 16, pierStartX + 95, pierStartX + 182, pierStartX + 270, pierEndX - 18];
    for (let i = 0; i < posts.length; i++) {
      const px = posts[i];
      const ph = i === posts.length - 1 ? 66 : 38;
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

    // Glowing harbor beacon lantern hanging from the outermost mooring post
    const endPostX = posts[posts.length - 1];
    ctx.save();
    ctx.strokeStyle = '#382a1e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(endPostX, pierY - 62);
    ctx.lineTo(endPostX + 24, pierY - 62);
    ctx.lineTo(endPostX + 24, pierY - 52);
    ctx.stroke();
    ctx.restore();
    drawPaperHangingOrb(ctx, endPostX + 24, pierY - 54, 6, 10, {
      glowColor: '#ffd478',
      glassTint: '#fff2c4',
      brassColor: '#9c6e38',
      withPlant: false,
    });

    // Rope rails + colorful fluttering festival bunting along pier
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

    drawPaperBunting(ctx, posts[0], pierY - 34, posts[2], pierY - 34, 15, 7, {
      colors: ['#c46246', '#e8b658', '#4f8270', '#f5e9ce'],
      pennantSize: 9,
    });
    drawPaperBunting(ctx, posts[2], pierY - 34, posts[4], pierY - 56, 16, 7, {
      colors: ['#e8b658', '#4f8270', '#c46246', '#f5e9ce'],
      pennantSize: 9,
    });

    // Cozy Ghibli harbormaster cottage on the left-center quay meadow (clear of center Field Journal book!)
    drawPaperCottage(ctx, W * 0.355, topY - 12, 1.08, {
      wallFill: '#f5e9d2',
      wallBottom: '#d0bc98',
      roofFill: '#c46548',
      roofBottom: '#8c3f2a',
      chimneySmoke: true,
    });

    // Stone ruin archway on the left satellite islet
    drawPaperStoneArch(ctx, W * 0.135, topY + 26, 62, 48, {
      stoneFill: '#e8dac0',
      stoneBottom: '#b8a280',
    });

    // Layered pine & cypress grove framing the left quay shoulder
    drawCutPaperPine(ctx, W * 0.23, topY + 2, 152, 68, {
      fill: '#3a665b',
      shadowFill: '#22443e',
      inkColor: '#16262a',
      tiers: 5,
      seed: 1201,
      lean: 5,
    });
    drawCutPaperPine(ctx, W * 0.285, topY + 4, 114, 50, {
      fill: '#4d7c6c',
      shadowFill: '#2e574c',
      inkColor: '#16262a',
      tiers: 4,
      seed: 1217,
      lean: 3,
    });
    drawCutPaperPine(ctx, W * 0.085, topY + 26, 108, 48, {
      fill: '#447064',
      shadowFill: '#284c45',
      inkColor: '#16262a',
      tiers: 4,
      seed: 1231,
      lean: -4,
    });
    drawCutPaperPine(ctx, W * 0.615, topY - 8, 86, 38, {
      fill: '#4a7a69',
      shadowFill: '#2d5449',
      inkColor: '#16262a',
      tiers: 4,
      seed: 1249,
      lean: 4,
    });
  },
};
`;
