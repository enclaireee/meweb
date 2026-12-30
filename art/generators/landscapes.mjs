/**
 * Pure-Code Procedural Generators: All 10 Multiplane Panoramic Cut-Paper Landscape Strata.
 *
 * Every landscape band (`1344px` wide, rendered at 2x HiDPI `2688px` in Skia) stacks
 * 2 to 4 overlapping 300gsm paper ridges with crisp sunlit bevel lips, shaded facets,
 * architectural slope hatching, stepped contour terraces, exact PGAS steel lattice
 * transmission pylons, and the Universitas Indonesia Rektorat pagoda elevation.
 */

export const LANDSCAPES_CLIENT_SOURCE = /* js */ `
// ---------------------------------------------------------------------------
// 1. HERO & VALLEY DAYLIGHT STRATA
// ---------------------------------------------------------------------------
REGISTRY['layer-far-peaks'] = {
  width: 1344,
  height: 430,
  transparent: true,
  prompt: 'Pure-code distant hazy cerulean-slate 2-tier cut-paper alpine peaks with crisp backlit paper ridges and subtle atmospheric shading.',
  draw(ctx, W, H) {
    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.62 },
        { x: 0.14, y: 0.30, spine: 0.04 },
        { x: 0.25, y: 0.48 },
        { x: 0.36, y: 0.24, spine: 0.05 },
        { x: 0.49, y: 0.44 },
        { x: 0.63, y: 0.16, spine: 0.05 },
        { x: 0.76, y: 0.42 },
        { x: 0.89, y: 0.26, spine: 0.04 },
        { x: 1.0, y: 0.56 },
      ],
      fill: '#9ab4c2',
      fillBottom: '#7e9cad',
      shadowFacetColor: '#678496',
      inkColor: '#486678',
      bevelLight: '#dce9ef',
      hatchAlpha: 0.12,
      hatchSpacing: 8,
      shadowBlur: 10,
      seed: 1101,
      detailAmp: 6,
      inkWidth: 1.1,
    });

    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.72 },
        { x: 0.10, y: 0.46, spine: 0.03 },
        { x: 0.22, y: 0.62 },
        { x: 0.42, y: 0.38, spine: 0.04 },
        { x: 0.56, y: 0.58 },
        { x: 0.72, y: 0.34, spine: 0.05 },
        { x: 0.85, y: 0.56 },
        { x: 0.96, y: 0.42, spine: 0.03 },
        { x: 1.0, y: 0.66 },
      ],
      fill: '#89a5b5',
      fillBottom: '#6f8ea0',
      shadowFacetColor: '#567487',
      inkColor: '#3a5769',
      bevelLight: '#cfe0e8',
      hatchAlpha: 0.14,
      hatchSpacing: 7,
      shadowBlur: 12,
      seed: 1123,
      detailAmp: 6,
      inkWidth: 1.15,
    });
  },
};

REGISTRY['layer-mountains'] = {
  width: 1344,
  height: 481,
  transparent: true,
  prompt: 'Pure-code 2-tier hand-inked dusty-slate 300gsm cut-paper mountain range with dramatic faceted shadow slopes, crisp sunlit bevel ridges, and architectural engraving cross-hatching.',
  draw(ctx, W, H) {
    // Upper dramatic alpine range
    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.48 },
        { x: 0.16, y: 0.14, spine: 0.055 },
        { x: 0.30, y: 0.44 },
        { x: 0.41, y: 0.28, spine: 0.04 },
        { x: 0.53, y: 0.12, spine: 0.06 },
        { x: 0.68, y: 0.42 },
        { x: 0.84, y: 0.16, spine: 0.055 },
        { x: 0.95, y: 0.36, spine: 0.03 },
        { x: 1.0, y: 0.46 },
      ],
      fill: '#86a2b2',
      fillBottom: '#688698',
      shadowFacetColor: '#4c697b',
      inkColor: '#253946',
      bevelLight: '#d8e6ed',
      hatchAlpha: 0.24,
      hatchSpacing: 6.2,
      shadowBlur: 15,
      seed: 1201,
      detailAmp: 8,
      inkWidth: 1.55,
    });

    // Lower overlapping foothill ridge casting depth shadows
    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.68 },
        { x: 0.11, y: 0.50, spine: 0.04 },
        { x: 0.26, y: 0.66 },
        { x: 0.38, y: 0.46, spine: 0.045 },
        { x: 0.50, y: 0.68 },
        { x: 0.66, y: 0.42, spine: 0.05 },
        { x: 0.80, y: 0.64 },
        { x: 0.92, y: 0.48, spine: 0.04 },
        { x: 1.0, y: 0.66 },
      ],
      fill: '#7593a4',
      fillBottom: '#597789',
      shadowFacetColor: '#3f5c6e',
      inkColor: '#1f323e',
      bevelLight: '#c8dce6',
      hatchAlpha: 0.26,
      hatchSpacing: 5.8,
      shadowBlur: 16,
      seed: 1237,
      detailAmp: 7,
      inkWidth: 1.45,
    });
  },
};

REGISTRY['layer-valley-landmarks'] = {
  width: 1344,
  height: 530,
  transparent: true,
  prompt: 'Pure-code sunlit apricot terraced cut-paper valley featuring stacked concentric contour hills, 3 architectural PGAS lattice steel transmission pylons with sagging cables on the left, and the Universitas Indonesia Rektorat pagoda elevation on the right.',
  draw(ctx, W, H) {
    // 1. Background rolling warm apricot valley hills rising proudly above Valley cotton plinth
    const hillNoise = createNoise1D(1303);
    const traceBackHill = (c) => {
      c.moveTo(-20, H + 20);
      c.lineTo(-20, H * 0.52);
      for (let i = 0; i <= 140; i++) {
        const u = i / 140;
        const x = u * W;
        const y =
          H * 0.51 +
          Math.sin(u * Math.PI * 2.4 - 0.5) * 28 +
          Math.cos(u * Math.PI * 4.2) * 12 +
          fbm1D(hillNoise, u * 10, 3) * 7;
        c.lineTo(x, y);
      }
      c.lineTo(W + 20, H * 0.50);
      c.lineTo(W + 20, H + 20);
      c.closePath();
    };
    paintCutPaper(ctx, traceBackHill, {
      fill: '#dfa361',
      fillBottom: '#c27f3e',
      bevelLight: '#fae1b8',
      bevelWidth: 2.2,
      shadowBlur: 16,
      shadowOffsetY: -4,
      inkColor: '#6f421a',
      inkWidth: 1.25,
    });

    // 2. Architectural PGAS High-Voltage Steel Lattice Pylons + Catenary Cables (Left Valley)
    const p1 = drawTransmissionPylon(ctx, W * 0.08, H * 0.66, 254, 1.0, '#192a32');
    const p2 = drawTransmissionPylon(ctx, W * 0.21, H * 0.68, 198, 0.78, '#21353e');
    const p3 = drawTransmissionPylon(ctx, W * 0.30, H * 0.66, 144, 0.56, '#2d434d');

    ctx.save();
    ctx.strokeStyle = rgba('#192a32', 0.74);
    ctx.lineCap = 'round';
    const drawCatenary = (a, b, sag, lw) => {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.quadraticCurveTo((a[0] + b[0]) * 0.5, Math.max(a[1], b[1]) + sag, b[0], b[1]);
      ctx.stroke();
    };
    for (let i = 0; i < 3; i++) {
      drawCatenary([-30, p1.anchors[i].left[1] - 18], p1.anchors[i].left, 24, 1.2);
      drawCatenary([-30, p1.anchors[i].right[1] - 12], p1.anchors[i].right, 26, 1.15);
      drawCatenary(p1.anchors[i].left, p2.anchors[i].left, 28, 1.1);
      drawCatenary(p1.anchors[i].right, p2.anchors[i].right, 26, 1.1);
      drawCatenary(p2.anchors[i].left, p3.anchors[i].left, 18, 0.85);
      drawCatenary(p2.anchors[i].right, p3.anchors[i].right, 18, 0.85);
    }
    drawCatenary([-30, p1.top[1] - 10], p1.top, 16, 0.9);
    drawCatenary(p1.top, p2.top, 18, 0.85);
    drawCatenary(p2.top, p3.top, 12, 0.7);
    ctx.restore();

    // 3. Universitas Indonesia Rektorat Building & Courtyard Cypresses (Right Valley)
    drawRektoratBuilding(ctx, W * 0.84, H * 0.62, 0.96);

    drawCutPaperPine(ctx, W * 0.70, H * 0.64, 86, 20, {
      fill: '#7d9276',
      inkColor: '#2d3b2c',
      tiers: 4,
      seed: 1351,
      shadowBlur: 5,
    });
    drawCutPaperPine(ctx, W * 0.722, H * 0.65, 70, 17, {
      fill: '#6c8468',
      inkColor: '#283628',
      tiers: 4,
      seed: 1359,
      shadowBlur: 5,
    });

    // 4. Stepped Concentric Cut-Paper Contour Terraces (visible proudly in BOTH Hero & Valley!)
    const drawTerraceMound = (cx, baseY, rxMax, ryMax, rings, palette) => {
      for (let i = rings - 1; i >= 0; i--) {
        const f = (i + 1) / rings;
        const rx = rxMax * (0.28 + 0.72 * f);
        const ry = ryMax * (0.28 + 0.72 * f);
        const yOff = (rings - 1 - i) * 14;
        const col = palette[i % palette.length];
        paintCutPaper(
          ctx,
          (c) => {
            c.ellipse(cx, baseY + yOff, rx, ry, 0, Math.PI, Math.PI * 2, false);
            c.lineTo(cx + rx, H + 25);
            c.lineTo(cx - rx, H + 25);
            c.closePath();
          },
          {
            fill: col,
            fillBottom: mixHex(col, '#7d471a', 0.24),
            bevelLight: '#fce5be',
            bevelWidth: 2.0,
            shadowColor: 'rgba(56, 30, 10, 0.34)',
            shadowBlur: 11,
            shadowOffsetX: 2,
            shadowOffsetY: -3,
            inkColor: '#7a491c',
            inkWidth: 1.15,
          },
        );
      }
    };

    const terracePalette = ['#e8b272', '#e0a25e', '#d6934d', '#cb8541', '#bf7835'];
    drawTerraceMound(W * 0.26, H * 0.66, 265, 102, 5, terracePalette);
    drawTerraceMound(W * 0.75, H * 0.68, 245, 96, 5, terracePalette);

    // Warm sunlit mid-valley apricot saddle joining left & right terraces
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W * 0.22, H + 20);
        c.quadraticCurveTo(W * 0.50, H * 0.54, W * 0.78, H + 20);
        c.closePath();
      },
      {
        fill: '#d99652',
        fillBottom: '#bc7837',
        bevelLight: '#f8dcb1',
        bevelWidth: 2.0,
        shadowBlur: 12,
        shadowOffsetY: -3,
        inkColor: '#734419',
        inkWidth: 1.1,
      },
    );
  },
};

REGISTRY['layer-forest-ridge'] = {
  width: 1344,
  height: 518,
  transparent: true,
  prompt: 'Pure-code foreground sage-teal and deep-pine cut-paper forest hills populated with folded origami pine trees and botanical fern silhouettes.',
  draw(ctx, W, H) {
    // Back sage-teal ridge crest
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 20);
        c.lineTo(-20, H * 0.58);
        c.bezierCurveTo(W * 0.16, H * 0.44, W * 0.34, H * 0.78, W * 0.52, H * 0.84);
        c.bezierCurveTo(W * 0.68, H * 0.88, W * 0.84, H * 0.44, W + 20, H * 0.54);
        c.lineTo(W + 20, H + 20);
        c.closePath();
      },
      {
        fill: '#517a74',
        fillBottom: '#355956',
        bevelLight: '#9bc0b8',
        bevelWidth: 2.0,
        shadowBlur: 14,
        shadowOffsetY: -4,
        inkColor: '#172d2f',
        inkWidth: 1.35,
      },
    );

    // Sculpted folded origami pine clusters framing left & right foreground valley flanks
    const pines = [
      // Left cluster
      [0.03, 0.94, 210, 96, '#3b6460', 6],
      [0.095, 0.90, 265, 118, '#46726c', 7],
      [0.16, 0.96, 195, 88, '#365d5a', 6],
      [0.21, 0.98, 175, 82, '#4d7a73', 5],
      [0.265, 0.99, 152, 72, '#3d6864', 5],
      [0.31, 1.01, 128, 60, '#4f7d76', 5],
      // Right cluster cradling UI Rektorat
      [0.71, 1.01, 148, 68, '#4a7670', 5],
      [0.77, 0.98, 192, 86, '#39615e', 6],
      [0.835, 0.94, 240, 108, '#426d68', 7],
      [0.905, 0.92, 275, 122, '#325856', 7],
      [0.97, 0.95, 220, 98, '#284a4a', 6],
    ];
    for (let i = 0; i < pines.length; i++) {
      const [ux, uy, ph, pw, col, tiers] = pines[i];
      drawCutPaperPine(ctx, W * ux, H * uy, ph, pw, {
        fill: col,
        inkColor: '#122428',
        tiers,
        seed: 1400 + i * 23,
      });
    }

    // Foreground deep pine cut-paper hills locking left & right bottom corners
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 20);
        c.lineTo(-20, H * 0.68);
        c.bezierCurveTo(W * 0.14, H * 0.64, W * 0.28, H * 0.88, W * 0.44, H + 20);
        c.closePath();
      },
      {
        fill: '#264648',
        fillBottom: '#162d31',
        bevelLight: '#68938f',
        bevelWidth: 1.8,
        shadowBlur: 14,
        inkColor: '#0c1b1e',
        inkWidth: 1.4,
      },
    );
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W + 20, H + 20);
        c.lineTo(W + 20, H * 0.64);
        c.bezierCurveTo(W * 0.88, H * 0.62, W * 0.74, H * 0.88, W * 0.58, H + 20);
        c.closePath();
      },
      {
        fill: '#244346',
        fillBottom: '#152b2f',
        bevelLight: '#658e8b',
        bevelWidth: 1.8,
        shadowBlur: 14,
        inkColor: '#0c1b1e',
        inkWidth: 1.4,
      },
    );
  },
};

// ---------------------------------------------------------------------------
// 2. DUSK TERRACOTTA & PLUM STRATA (ACT 4)
// ---------------------------------------------------------------------------
REGISTRY['layer-dusk-mountains'] = {
  width: 1344,
  height: 360,
  transparent: true,
  prompt: 'Pure-code twilight terracotta and burnt-apricot 2-tier cut-paper mountain range with sunlit golden-amber bevel crests and dark plum pen hatching.',
  draw(ctx, W, H) {
    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.44 },
        { x: 0.11, y: 0.18, spine: 0.045 },
        { x: 0.24, y: 0.46 },
        { x: 0.37, y: 0.22, spine: 0.05 },
        { x: 0.48, y: 0.36 },
        { x: 0.62, y: 0.14, spine: 0.055 },
        { x: 0.74, y: 0.40 },
        { x: 0.86, y: 0.16, spine: 0.05 },
        { x: 1.0, y: 0.42 },
      ],
      fill: '#d68255',
      fillBottom: '#a65138',
      shadowFacetColor: '#6f2e2b',
      inkColor: '#2d1822',
      bevelLight: '#f8be86',
      hatchAlpha: 0.24,
      hatchSpacing: 6,
      shadowBlur: 14,
      seed: 1501,
      detailAmp: 7,
      inkWidth: 1.45,
    });

    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.66 },
        { x: 0.17, y: 0.42, spine: 0.04 },
        { x: 0.32, y: 0.62 },
        { x: 0.48, y: 0.36, spine: 0.05 },
        { x: 0.66, y: 0.60 },
        { x: 0.81, y: 0.38, spine: 0.045 },
        { x: 0.94, y: 0.56 },
        { x: 1.0, y: 0.64 },
      ],
      fill: '#c26c48',
      fillBottom: '#8c3f34',
      shadowFacetColor: '#56242a',
      inkColor: '#24141f',
      bevelLight: '#f2a874',
      hatchAlpha: 0.22,
      hatchSpacing: 6,
      shadowBlur: 14,
      seed: 1537,
      detailAmp: 6,
      inkWidth: 1.35,
    });
  },
};

REGISTRY['layer-dusk-pines'] = {
  width: 1344,
  height: 320,
  transparent: true,
  prompt: 'Pure-code deep twilight plum cut-paper conifer treeline framing left and right flanks over a gentle dusk ridge.',
  draw(ctx, W, H) {
    const trees = [
      [0.02, 0.96, 200, 90],
      [0.08, 0.94, 240, 108],
      [0.145, 0.98, 178, 80],
      [0.205, 1.0, 145, 68],
      [0.26, 1.02, 118, 56],
      [0.74, 1.02, 122, 58],
      [0.80, 0.99, 155, 72],
      [0.86, 0.96, 198, 88],
      [0.925, 0.94, 245, 110],
      [0.98, 0.96, 205, 92],
    ];
    for (let i = 0; i < trees.length; i++) {
      const [ux, uy, ph, pw] = trees[i];
      drawCutPaperPine(ctx, W * ux, H * uy, ph, pw, {
        fill: '#332238',
        shadowFill: '#1d1222',
        bevelLight: '#91606e',
        inkColor: '#130b17',
        tiers: 6,
        seed: 1600 + i * 19,
      });
    }

    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 20);
        c.lineTo(-20, H * 0.72);
        c.bezierCurveTo(W * 0.25, H * 0.66, W * 0.45, H * 0.90, W * 0.50, H * 0.90);
        c.bezierCurveTo(W * 0.55, H * 0.90, W * 0.75, H * 0.66, W + 20, H * 0.72);
        c.lineTo(W + 20, H + 20);
        c.closePath();
      },
      {
        fill: '#2a1d30',
        fillBottom: '#211626',
        bevelLight: '#7a5468',
        bevelWidth: 1.5,
        shadowBlur: 12,
        inkColor: '#120a16',
        inkWidth: 1.25,
      },
    );
  },
};

// ---------------------------------------------------------------------------
// 3. SAGE-LIMESTONE & COTTON RIDGE STRATA (ACT 4 -> ACT 5)
// ---------------------------------------------------------------------------
REGISTRY['layer-ridge-peaks'] = {
  width: 1344,
  height: 320,
  transparent: true,
  prompt: 'Pure-code sage-limestone 2-tier faceted cut-paper mountain ridge with pale parchment bevel ridges and fine charcoal ink shading.',
  draw(ctx, W, H) {
    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.42 },
        { x: 0.14, y: 0.16, spine: 0.045 },
        { x: 0.29, y: 0.44 },
        { x: 0.46, y: 0.18, spine: 0.05 },
        { x: 0.61, y: 0.40 },
        { x: 0.77, y: 0.14, spine: 0.05 },
        { x: 0.91, y: 0.36 },
        { x: 1.0, y: 0.46 },
      ],
      fill: '#9ab0a7',
      fillBottom: '#789389',
      shadowFacetColor: '#56726a',
      inkColor: '#253937',
      bevelLight: '#e3ece6',
      hatchAlpha: 0.20,
      hatchSpacing: 6.5,
      shadowBlur: 12,
      seed: 1701,
      detailAmp: 6,
      inkWidth: 1.35,
    });
  },
};

REGISTRY['layer-ridge-pines'] = {
  width: 1344,
  height: 270,
  transparent: true,
  prompt: 'Pure-code archival warm-cotton paper conifers and soft cream foreground slope bridging into the Skills swatch studio.',
  draw(ctx, W, H) {
    const trees = [
      [0.03, 0.96, 175, 82],
      [0.095, 0.92, 210, 96],
      [0.16, 0.95, 165, 76],
      [0.23, 0.98, 130, 62],
      [0.77, 0.98, 134, 64],
      [0.835, 0.95, 170, 78],
      [0.90, 0.92, 212, 98],
      [0.965, 0.95, 178, 84],
    ];
    for (let i = 0; i < trees.length; i++) {
      const [ux, uy, ph, pw] = trees[i];
      drawCutPaperPine(ctx, W * ux, H * uy, ph, pw, {
        fill: '#ebe2cf',
        shadowFill: '#cfc2aa',
        bevelLight: '#fffdf7',
        inkColor: '#5d6b64',
        tiers: 6,
        seed: 1750 + i * 17,
      });
    }

    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 20);
        c.lineTo(-20, H * 0.68);
        c.bezierCurveTo(W * 0.30, H * 0.56, W * 0.70, H * 0.56, W + 20, H * 0.68);
        c.lineTo(W + 20, H + 20);
        c.closePath();
      },
      {
        fill: '#f3ebd9',
        fillBottom: '#eee4cf',
        bevelLight: '#fffdf7',
        bevelWidth: 1.8,
        shadowBlur: 10,
        inkColor: '#8d968c',
        inkWidth: 1.0,
      },
    );
  },
};

// ---------------------------------------------------------------------------
// 4. NIGHT INDIGO OBSERVATORY STRATA (ACT 6)
// ---------------------------------------------------------------------------
REGISTRY['layer-night-mountains'] = {
  width: 1344,
  height: 360,
  transparent: true,
  prompt: 'Pure-code moonlit slate-indigo 2-tier faceted cut-paper alpine peaks with crisp silver-blue bevel edges and dark midnight ink cross-hatching.',
  draw(ctx, W, H) {
    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.44 },
        { x: 0.13, y: 0.14, spine: 0.05 },
        { x: 0.27, y: 0.42 },
        { x: 0.39, y: 0.22, spine: 0.045 },
        { x: 0.52, y: 0.10, spine: 0.055 },
        { x: 0.67, y: 0.40 },
        { x: 0.82, y: 0.16, spine: 0.05 },
        { x: 0.94, y: 0.34 },
        { x: 1.0, y: 0.46 },
      ],
      fill: '#47617d',
      fillBottom: '#2a3f57',
      shadowFacetColor: '#162538',
      inkColor: '#0b1420',
      bevelLight: '#9cb9d6',
      hatchAlpha: 0.26,
      hatchSpacing: 6,
      shadowBlur: 14,
      seed: 1801,
      detailAmp: 7,
      inkWidth: 1.45,
    });

    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.68 },
        { x: 0.18, y: 0.44, spine: 0.04 },
        { x: 0.35, y: 0.64 },
        { x: 0.54, y: 0.40, spine: 0.045 },
        { x: 0.72, y: 0.62 },
        { x: 0.88, y: 0.42, spine: 0.04 },
        { x: 1.0, y: 0.64 },
      ],
      fill: '#344c66',
      fillBottom: '#1c2d42',
      shadowFacetColor: '#0f1b2b',
      inkColor: '#08101a',
      bevelLight: '#82a0bf',
      hatchAlpha: 0.24,
      hatchSpacing: 6,
      shadowBlur: 14,
      seed: 1843,
      detailAmp: 6,
      inkWidth: 1.35,
    });
  },
};

REGISTRY['layer-night-pines'] = {
  width: 1344,
  height: 310,
  transparent: true,
  prompt: 'Pure-code midnight navy cut-paper conifer treeline silhouettes with subtle moonlight edge rim.',
  draw(ctx, W, H) {
    const trees = [
      [0.03, 0.96, 180, 82],
      [0.09, 0.93, 215, 96],
      [0.155, 0.97, 165, 76],
      [0.22, 1.0, 130, 62],
      [0.285, 1.02, 108, 52],
      [0.715, 1.02, 112, 54],
      [0.78, 0.99, 138, 66],
      [0.845, 0.96, 175, 80],
      [0.91, 0.93, 220, 98],
      [0.975, 0.96, 182, 84],
    ];
    for (let i = 0; i < trees.length; i++) {
      const [ux, uy, ph, pw] = trees[i];
      drawCutPaperPine(ctx, W * ux, H * uy, ph, pw, {
        fill: '#18283b',
        shadowFill: '#0b1420',
        bevelLight: '#5c7c9e',
        inkColor: '#060c14',
        tiers: 6,
        seed: 1900 + i * 21,
      });
    }

    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 20);
        c.lineTo(-20, H * 0.72);
        c.bezierCurveTo(W * 0.28, H * 0.68, W * 0.46, H * 0.90, W * 0.50, H * 0.90);
        c.bezierCurveTo(W * 0.54, H * 0.90, W * 0.72, H * 0.68, W + 20, H * 0.72);
        c.lineTo(W + 20, H + 20);
        c.closePath();
      },
      {
        fill: '#122030',
        fillBottom: '#0b1521',
        bevelLight: '#4e6c8c',
        bevelWidth: 1.4,
        shadowBlur: 12,
        inkColor: '#050b12',
        inkWidth: 1.2,
      },
    );
  },
};
`;
