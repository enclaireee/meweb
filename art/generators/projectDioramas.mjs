/**
 * Pure-Code Procedural Generators: All 8 Bespoke 5-Layer Architectural
 * Cut-Paper Shadowbox Diorama Plates (800x560 rendered at 2x HiDPI 1600x1120).
 *
 * Crafted in one unified archival exhibition palette (warm cotton #f7f0e2,
 * vellum #eadbc0, kraft #d3bc94, deep sepia #a7895f, ochre accent #c87e34,
 * and fine charcoal architectural ink #26221c) with multi-plane cast shadows,
 * upper bevel highlights, and zero AI-garbled text.
 */

export const PROJECT_DIORAMAS_CLIENT_SOURCE = /* js */ `
const INK = '#2b241d';
const INK_SOFT = '#594b3a';
const COTTON = '#f8f2e4';
const VELLUM = '#ecdec4';
const KRAFT = '#d6bf97';
const KRAFT_DARK = '#b89a6c';
const OCHRE = '#c87e34';

function drawPaperCard(ctx, x, y, w, h, opts = {}) {
  const {
    fill = COTTON,
    fillBottom = VELLUM,
    radius = 4,
    shadowBlur = 12,
    inkWidth = 1.25,
    extraInside = null,
  } = opts;
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(x, y, w, h, radius);
    },
    {
      fill,
      fillBottom,
      bevelLight: '#fffdf8',
      bevelWidth: 1.5,
      shadowColor: 'rgba(38, 28, 16, 0.34)',
      shadowBlur,
      shadowOffsetX: 3,
      shadowOffsetY: 6,
      inkColor: INK,
      inkWidth,
      grainAlpha: 0.38,
      extraInside,
    },
  );
}

// ---------------------------------------------------------------------------
// 1. NEST UI 2026: Competition Registration & Judging Platform
// ---------------------------------------------------------------------------
REGISTRY['proj-nest-ui-2026'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer recessed cut-paper architectural diorama of NEST UI 2026 featuring the Universitas Indonesia Rektorat pagoda, stepped competition stage podiums, and layered multi-step registration workflow cards.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#f3e8d2', bottomColor: '#dcc7a1' });

    // Layer 1: Distant soft campus hills & clouds
    drawCloudCluster(ctx, W * 0.62, H * 0.16, [
      { dx: -46, dy: 8, r: 22 },
      { dx: 0, dy: -8, r: 30 },
      { dx: 44, dy: 8, r: 20 },
    ], { fill: '#f7eedc', fillBottom: '#e5d5b6', inkColor: INK_SOFT, shadowBlur: 6 });

    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.62 },
        { x: 0.22, y: 0.48, spine: 0.04 },
        { x: 0.44, y: 0.60 },
        { x: 0.66, y: 0.50, spine: 0.04 },
        { x: 1.0, y: 0.58 },
      ],
      fill: '#e3d2b3',
      fillBottom: '#cdb68d',
      shadowFacetColor: '#b3986d',
      inkColor: INK_SOFT,
      bevelLight: '#f8efdc',
      hatchAlpha: 0.14,
      shadowBlur: 10,
      seed: 2101,
      inkWidth: 1.0,
    });

    // Layer 2: Universitas Indonesia Rektorat architectural landmark on the right
    drawRektoratBuilding(ctx, W * 0.74, H * 0.68, 0.96);

    // Courtyard cut-paper trees flanking Rektorat
    drawCutPaperPine(ctx, W * 0.53, H * 0.70, 96, 44, {
      fill: '#cdb48a',
      shadowFill: '#a88c60',
      inkColor: INK,
      tiers: 5,
      seed: 2111,
    });
    drawCutPaperPine(ctx, W * 0.93, H * 0.72, 112, 48, {
      fill: '#c3a77b',
      shadowFill: '#9e8156',
      inkColor: INK,
      tiers: 5,
      seed: 2119,
    });

    // Layer 3: Layered Floating Multi-Step Registration & Bracket Cards (Left/Center)
    // Back workflow node board
    drawPaperCard(ctx, 118, 92, 260, 210, {
      fill: VELLUM,
      fillBottom: KRAFT,
      shadowBlur: 14,
      extraInside: (c) => {
        // Window bar
        c.fillStyle = rgba(KRAFT_DARK, 0.42);
        c.fillRect(118, 92, 260, 24);
        c.strokeStyle = INK;
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(118, 116);
        c.lineTo(378, 116);
        c.stroke();
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(134 + i * 13, 104, 3.2, 0, Math.PI * 2);
          c.stroke();
        }
        // Bracket connector tree inside board
        c.strokeStyle = INK;
        c.lineWidth = 1.3;
        const nodes = [
          [165, 152], [165, 206], [165, 260],
          [258, 179], [258, 244],
          [340, 212],
        ];
        const edges = [[0, 3], [1, 3], [2, 4], [3, 5], [4, 5]];
        for (const [a, b] of edges) {
          const [x0, y0] = nodes[a];
          const [x1, y1] = nodes[b];
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo((x0 + x1) * 0.5, y0);
          c.lineTo((x0 + x1) * 0.5, y1);
          c.lineTo(x1, y1);
          c.stroke();
        }
        for (let i = 0; i < nodes.length; i++) {
          const [nx, ny] = nodes[i];
          c.fillStyle = i === 5 ? OCHRE : COTTON;
          c.beginPath();
          c.arc(nx, ny, i === 5 ? 9 : 6.5, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }
      },
    });

    // Front floating registration card (overlapping upper-left)
    drawPaperCard(ctx, 54, 54, 198, 134, {
      fill: COTTON,
      fillBottom: VELLUM,
      shadowBlur: 16,
      extraInside: (c) => {
        c.fillStyle = rgba(OCHRE, 0.24);
        c.fillRect(54, 54, 198, 22);
        c.strokeStyle = INK;
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(54, 76);
        c.lineTo(252, 76);
        c.stroke();
        // 3 step indicator pills
        for (let s = 0; s < 3; s++) {
          c.fillStyle = s === 0 ? OCHRE : KRAFT;
          c.fillRect(72 + s * 56, 92, 44, 8);
          c.strokeRect(72 + s * 56, 92, 44, 8);
        }
        // Form fields
        for (let r = 0; r < 3; r++) {
          c.fillStyle = '#fffaf0';
          c.fillRect(72, 112 + r * 20, r === 2 ? 96 : 160, 12);
          c.strokeRect(72, 112 + r * 20, r === 2 ? 96 : 160, 12);
        }
        // Submit button accent
        c.fillStyle = OCHRE;
        c.fillRect(178, 152, 54, 12);
        c.strokeRect(178, 152, 54, 12);
      },
    });

    // Secondary judging rubric card (lower-left)
    drawPaperCard(ctx, 64, 214, 196, 114, {
      fill: COTTON,
      fillBottom: VELLUM,
      shadowBlur: 15,
      extraInside: (c) => {
        c.strokeStyle = INK;
        c.lineWidth = 1.1;
        const bars = [0.84, 0.68, 0.92, 0.56];
        for (let i = 0; i < bars.length; i++) {
          const by = 236 + i * 20;
          c.fillStyle = '#e7d8bc';
          c.fillRect(82, by, 156, 10);
          c.fillStyle = i === 2 ? OCHRE : '#9c7d56';
          c.fillRect(82, by, 156 * bars[i], 10);
          c.strokeRect(82, by, 156, 10);
        }
      },
    });

    // Layer 4: Stepped Architectural Competition Podium & Truss Gantry Foreground
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-10, H + 10);
        c.lineTo(-10, H * 0.72);
        c.lineTo(W * 0.30, H * 0.72);
        c.lineTo(W * 0.34, H * 0.66);
        c.lineTo(W * 0.66, H * 0.66);
        c.lineTo(W * 0.70, H * 0.74);
        c.lineTo(W + 10, H * 0.74);
        c.lineTo(W + 10, H + 10);
        c.closePath();
      },
      {
        fill: VELLUM,
        fillBottom: KRAFT,
        bevelLight: '#fffdf7',
        shadowBlur: 16,
        shadowOffsetY: -5,
        inkColor: INK,
        inkWidth: 1.4,
      },
    );

    // Foreground 3-tier competition award plinth (center-bottom)
    const steps = [
      [250, 420, 100, 145, KRAFT],
      [350, 386, 114, 180, COTTON],
      [464, 434, 96, 130, VELLUM],
    ];
    for (const [sx, sy, sw, sh, col] of steps) {
      drawPaperCard(ctx, sx, sy, sw, sh, {
        fill: col,
        fillBottom: mixHex(col, '#7d623e', 0.22),
        radius: 2,
        shadowBlur: 12,
        extraInside: (c) => {
          // Architectural drafting horizontal steps
          c.strokeStyle = rgba(INK, 0.28);
          c.lineWidth = 1;
          for (let y = sy + 20; y < H; y += 18) {
            c.beginPath();
            c.moveTo(sx + 10, y);
            c.lineTo(sx + sw - 10, y);
            c.stroke();
          }
        },
      });
    }

    // Crisp side framing truss pillars (left & right edges of shadowbox)
    for (const tx of [22, W - 56]) {
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillStyle = VELLUM;
      ctx.fillRect(tx, 290, 34, 270);
      ctx.strokeRect(tx, 290, 34, 270);
      for (let ty = 290; ty < 560; ty += 34) {
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + 34, ty + 34);
        ctx.moveTo(tx + 34, ty);
        ctx.lineTo(tx, ty + 34);
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + 34, ty);
        ctx.stroke();
      }
      ctx.restore();
    }
  },
};

// ---------------------------------------------------------------------------
// 2. DemandX: Hierarchical Supply-Chain Time-Series Forecasting
// ---------------------------------------------------------------------------
REGISTRY['proj-demandx'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer cut-paper architectural diorama of DemandX featuring a topographic Indonesian archipelago relief map beneath layered time-series forecast ribbons, rolling-origin validation folds, and a vellum prediction fan.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#f4ead7', bottomColor: '#dac49e' });

    // Layer 1: Subtle archival cartographic coordinate grid
    ctx.save();
    ctx.strokeStyle = rgba(INK_SOFT, 0.16);
    ctx.lineWidth = 1;
    for (let x = 60; x < W; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, 36);
      ctx.lineTo(x, H - 36);
      ctx.stroke();
    }
    for (let y = 60; y < H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(W - 36, y);
      ctx.stroke();
    }
    ctx.restore();

    // Layer 2: Organic Multi-Vertex Indonesian Archipelago Cut-Paper Relief
    const islands = [
      // Sumatra (NW -> SE elongated island)
      [
        [44, 146], [62, 134], [92, 152], [118, 174], [148, 200], [174, 224],
        [196, 256], [198, 282], [178, 294], [156, 274], [130, 246], [96, 214], [64, 180],
      ],
      // Java (west-to-east volcanic spine)
      [
        [196, 308], [238, 302], [292, 306], [344, 314], [398, 322], [428, 336],
        [414, 350], [362, 344], [306, 338], [250, 332], [202, 324],
      ],
      // Bali & Nusa Tenggara chain
      [[438, 338], [462, 334], [472, 346], [446, 350]],
      [[480, 340], [516, 336], [526, 348], [486, 352]],
      // Kalimantan (iconic leafy silhouette)
      [
        [314, 142], [358, 118], [396, 128], [430, 156], [442, 192], [426, 228],
        [412, 256], [372, 266], [336, 254], [302, 244], [286, 216], [296, 176],
      ],
      // Sulawesi (distinctive K-shaped orchid silhouette)
      [
        [482, 162], [518, 150], [552, 158], [546, 176], [514, 178], [528, 206],
        [558, 204], [566, 220], [534, 232], [546, 268], [526, 276], [512, 244],
        [496, 272], [478, 264], [492, 226], [484, 194],
      ],
      // Papua western bird's head & mainland
      [
        [616, 214], [656, 202], [708, 218], [752, 244], [748, 286],
        [704, 280], [658, 268], [622, 248],
      ],
    ];
    for (const poly of islands) {
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(poly[0][0], poly[0][1]);
          for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]);
          c.closePath();
        },
        {
          fill: '#e6d6b8',
          fillBottom: '#cdb48b',
          bevelLight: '#faf3e4',
          shadowBlur: 10,
          inkColor: INK_SOFT,
          inkWidth: 1.1,
        },
      );
    }

    // Supply-chain hub arcs linking Jakarta -> Surabaya -> Balikpapan -> Makassar
    const hubs = [
      [234, 326],
      [352, 338],
      [402, 216],
      [512, 252],
      [132, 218],
    ];
    ctx.save();
    ctx.strokeStyle = rgba(OCHRE, 0.72);
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    for (let i = 1; i < hubs.length; i++) {
      const a = hubs[0];
      const b = hubs[i];
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.quadraticCurveTo((a[0] + b[0]) * 0.5, Math.min(a[1], b[1]) - 42, b[0], b[1]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const [hx, hy] of hubs) {
      ctx.fillStyle = OCHRE;
      ctx.beginPath();
      ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();

    // Layer 3: Recessed Forecast Confidence Fan (Right side, after rolling-origin cutoff x=510)
    const splitX = 508;
    const histPts = [
      [56, 408], [108, 376], [156, 392], [206, 344], [254, 360],
      [304, 312], [354, 330], [404, 274], [456, 290], [splitX, 246],
    ];
    const fcMid = [
      [splitX, 246], [568, 224], [628, 198], [688, 210], [748, 158],
    ];
    const fcUpper = [
      [splitX, 246], [568, 192], [628, 148], [688, 144], [748, 86],
    ];
    const fcLower = [
      [splitX, 246], [568, 258], [628, 252], [688, 278], [748, 238],
    ];

    // Layered prediction-interval cut-paper cone
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(fcUpper[0][0], fcUpper[0][1]);
        for (const p of fcUpper) c.lineTo(p[0], p[1]);
        for (let i = fcLower.length - 1; i >= 0; i--) c.lineTo(fcLower[i][0], fcLower[i][1]);
        c.closePath();
      },
      {
        fill: '#f1c78e',
        fillBottom: '#d99850',
        bevelLight: '#fff0d4',
        shadowBlur: 12,
        inkColor: '#8c5220',
        inkWidth: 1.25,
        extraInside: (c) => {
          hatchClipped(
            c,
            (hc) => {
              hc.moveTo(fcUpper[0][0], fcUpper[0][1]);
              for (const p of fcUpper) hc.lineTo(p[0], p[1]);
              for (let i = fcLower.length - 1; i >= 0; i--) hc.lineTo(fcLower[i][0], fcLower[i][1]);
              hc.closePath();
            },
            { x: splitX, y: 80, w: 260, h: 210 },
            { color: '#8c5220', alpha: 0.24, spacing: 7, angleDeg: -45, seed: 2211 },
          );
        },
      },
    );

    // Layer 4: Sculpted Historical Demand Cut-Paper Ribbon Strata
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(56, H + 10);
        for (const [x, y] of histPts) c.lineTo(x, y);
        c.lineTo(splitX, H + 10);
        c.closePath();
      },
      {
        fill: COTTON,
        fillBottom: KRAFT,
        bevelLight: '#fffdf7',
        shadowBlur: 16,
        shadowOffsetY: -4,
        inkColor: INK,
        inkWidth: 1.6,
        extraInside: (c) => {
          // Vertical rolling-origin backtest fold strips
          for (const fx of [206, 304, 404]) {
            c.strokeStyle = rgba(INK_SOFT, 0.35);
            c.lineWidth = 1.1;
            c.setLineDash([4, 4]);
            c.beginPath();
            c.moveTo(fx, 240);
            c.lineTo(fx, H);
            c.stroke();
          }
          c.setLineDash([]);
        },
      },
    );

    // Secondary foreground seasonal decomposition wave
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-10, H + 10);
        c.lineTo(-10, 474);
        for (let x = 0; x <= W + 20; x += 18) {
          const y = 468 + Math.sin(x * 0.032) * 24 - x * 0.06;
          c.lineTo(x, y);
        }
        c.lineTo(W + 10, H + 10);
        c.closePath();
      },
      {
        fill: KRAFT,
        fillBottom: KRAFT_DARK,
        bevelLight: '#f6ead2',
        shadowBlur: 14,
        shadowOffsetY: -4,
        inkColor: INK,
        inkWidth: 1.4,
      },
    );

    // Crisp Rolling-Origin Vertical Cut Line & Forecast Trajectory Spine
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(splitX, 64);
    ctx.lineTo(splitX, 495);
    ctx.stroke();
    ctx.setLineDash([]);

    // Forecast median ochre line + paper data nodes
    ctx.strokeStyle = '#8c4b14';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(fcMid[0][0], fcMid[0][1]);
    for (let i = 1; i < fcMid.length; i++) ctx.lineTo(fcMid[i][0], fcMid[i][1]);
    ctx.stroke();
    for (const [fx, fy] of [...histPts.filter((_, i) => i % 2 === 1), ...fcMid]) {
      ctx.fillStyle = fx >= splitX ? OCHRE : COTTON;
      ctx.beginPath();
      ctx.arc(fx, fy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  },
};

// ---------------------------------------------------------------------------
// 3. OT Observability Lab: Industrial SCADA/ICS Control Room Shadowbox
// ---------------------------------------------------------------------------
REGISTRY['proj-ot-observability-lab'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer cut-paper industrial SCADA control room shadowbox with P&ID gas pipeline valves, 3 analog dial pressure gauges, server telemetry rack, and angled operator desk.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#ede0c6', bottomColor: '#cfb68b' });

    // Layer 1: Overhead industrial pipe rack gantry
    drawPaperCard(ctx, 20, 26, W - 40, 26, {
      fill: KRAFT,
      fillBottom: KRAFT_DARK,
      radius: 2,
      shadowBlur: 10,
      extraInside: (c) => {
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(20, 39);
        c.lineTo(W - 20, 39);
        c.stroke();
        for (let bx = 110; bx < W - 80; bx += 145) {
          c.fillStyle = VELLUM;
          c.fillRect(bx, 18, 16, 40);
          c.strokeRect(bx, 18, 16, 40);
        }
      },
    });

    // Layer 2: Left PLC/Server Rack Panel
    drawPaperCard(ctx, 42, 82, 168, 286, {
      fill: VELLUM,
      fillBottom: KRAFT,
      extraInside: (c) => {
        for (let r = 0; r < 5; r++) {
          const ry = 98 + r * 52;
          c.fillStyle = COTTON;
          c.fillRect(56, ry, 140, 40);
          c.strokeStyle = INK;
          c.lineWidth = 1.15;
          c.strokeRect(56, ry, 140, 40);
          // Ventilation slots
          for (let v = 0; v < 5; v++) {
            c.beginPath();
            c.moveTo(66 + v * 6, ry + 10);
            c.lineTo(66 + v * 6, ry + 30);
            c.stroke();
          }
          // Mini waveform box
          c.strokeRect(104, ry + 8, 52, 24);
          c.beginPath();
          c.moveTo(108, ry + 24);
          c.lineTo(120, ry + 15);
          c.lineTo(132, ry + 22);
          c.lineTo(144, ry + 12);
          c.lineTo(152, ry + 18);
          c.stroke();
          // Status indicator dots (amber alarm on rack 2)
          c.fillStyle = r === 2 ? OCHRE : KRAFT;
          c.beginPath();
          c.arc(176, ry + 15, 4, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.fillStyle = COTTON;
          c.beginPath();
          c.arc(176, ry + 27, 4, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }
      },
    });

    // Layer 2B: Center Large P&ID Pipeline & Telemetry Display Board
    drawPaperCard(ctx, 226, 82, 348, 266, {
      fill: COTTON,
      fillBottom: VELLUM,
      shadowBlur: 15,
      extraInside: (c) => {
        // Recessed screen inset
        c.strokeStyle = INK;
        c.lineWidth = 1.3;
        c.strokeRect(242, 98, 316, 234);

        // P&ID Pipeline schematic with ISA butterfly valve & pressure regulator
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(264, 152);
        c.lineTo(314, 152);
        c.lineTo(314, 128);
        c.lineTo(382, 128);
        c.moveTo(418, 128);
        c.lineTo(486, 128);
        c.lineTo(486, 156);
        c.lineTo(536, 156);
        c.stroke();

        // Bypass dashed loop + ISA bowtie control valve
        c.setLineDash([5, 4]);
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(314, 152);
        c.lineTo(314, 186);
        c.lineTo(486, 186);
        c.lineTo(486, 156);
        c.stroke();
        c.setLineDash([]);

        // Bowtie valve symbol
        c.fillStyle = KRAFT;
        c.beginPath();
        c.moveTo(388, 176);
        c.lineTo(414, 196);
        c.lineTo(414, 176);
        c.lineTo(388, 196);
        c.closePath();
        c.fill();
        c.stroke();

        // Center inline pressure gauge
        c.fillStyle = COTTON;
        c.beginPath();
        c.arc(400, 128, 18, 0, Math.PI * 2);
        c.fill();
        c.lineWidth = 1.5;
        c.stroke();
        c.beginPath();
        c.moveTo(400, 128);
        c.lineTo(411, 118);
        c.stroke();

        // Live pressure/flow telemetry polyline chart below P&ID
        const pts = [
          [260, 282], [292, 266], [320, 276], [354, 240], [386, 260],
          [424, 218], [456, 246], [492, 226], [538, 250],
        ];
        c.strokeStyle = INK;
        c.lineWidth = 1.9;
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.stroke();
        // Threshold alarm line
        c.strokeStyle = OCHRE;
        c.lineWidth = 1.2;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.moveTo(256, 232);
        c.lineTo(542, 232);
        c.stroke();
        c.setLineDash([]);

        // Lower status bar blocks
        const blocks = [
          [260, 300, 62, KRAFT],
          [332, 300, 74, OCHRE],
          [416, 300, 58, KRAFT_DARK],
        ];
        for (const [bx, by, bw, col] of blocks) {
          c.fillStyle = col;
          c.fillRect(bx, by, bw, 16);
          c.strokeStyle = INK;
          c.lineWidth = 1.1;
          c.strokeRect(bx, by, bw, 16);
        }
      },
    });

    // Layer 2C: Right 3-Dial Analog Telemetry Gauge Panel
    drawPaperCard(ctx, 590, 82, 168, 286, {
      fill: VELLUM,
      fillBottom: KRAFT,
      extraInside: (c) => {
        const angles = [-2.2, -0.7, -1.5];
        for (let g = 0; g < 3; g++) {
          const gy = 136 + g * 88;
          const gx = 674;
          c.fillStyle = COTTON;
          c.beginPath();
          c.arc(gx, gy, 34, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = INK;
          c.lineWidth = 1.5;
          c.stroke();
          // Tick marks
          for (let t = 0; t <= 8; t++) {
            const a = lerp(-Math.PI * 1.15, Math.PI * 0.15, t / 8);
            c.beginPath();
            c.moveTo(gx + Math.cos(a) * 24, gy + Math.sin(a) * 24);
            c.lineTo(gx + Math.cos(a) * 30, gy + Math.sin(a) * 30);
            c.stroke();
          }
          // Needle
          c.strokeStyle = g === 1 ? OCHRE : INK;
          c.lineWidth = 2.0;
          c.beginPath();
          c.moveTo(gx, gy);
          c.lineTo(gx + Math.cos(angles[g]) * 24, gy + Math.sin(angles[g]) * 24);
          c.stroke();
          c.fillStyle = INK;
          c.beginPath();
          c.arc(gx, gy, 4, 0, Math.PI * 2);
          c.fill();
        }
      },
    });

    // Layer 3: Angled Side Auxiliary Monitors
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(32, 346);
        c.lineTo(246, 304);
        c.lineTo(232, 434);
        c.lineTo(44, 452);
        c.closePath();
      },
      {
        fill: COTTON,
        fillBottom: VELLUM,
        inkColor: INK,
        inkWidth: 1.4,
        shadowBlur: 14,
        extraInside: (c) => {
          c.strokeStyle = INK;
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(58, 412);
          c.bezierCurveTo(106, 336, 152, 412, 212, 356);
          c.stroke();
        },
      },
    );
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(554, 304);
        c.lineTo(768, 346);
        c.lineTo(756, 452);
        c.lineTo(568, 434);
        c.closePath();
      },
      {
        fill: COTTON,
        fillBottom: VELLUM,
        inkColor: INK,
        inkWidth: 1.4,
        shadowBlur: 14,
        extraInside: (c) => {
          const hs = [42, 74, 56, 86, 48];
          for (let i = 0; i < hs.length; i++) {
            const bx = 592 + i * 30;
            c.fillStyle = i === 3 ? OCHRE : KRAFT;
            c.fillRect(bx, 424 - hs[i], 18, hs[i]);
            c.strokeStyle = INK;
            c.lineWidth = 1.1;
            c.strokeRect(bx, 424 - hs[i], 18, hs[i]);
          }
        },
      },
    );

    // Layer 4: Foreground Sloped Cut-Paper Control Desk with Tactile Keyswitches & Faders
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(64, 412);
        c.lineTo(W - 64, 412);
        c.lineTo(W + 10, H + 10);
        c.lineTo(-10, H + 10);
        c.closePath();
      },
      {
        fill: VELLUM,
        fillBottom: KRAFT,
        bevelLight: '#fffdf7',
        shadowBlur: 18,
        shadowOffsetY: -6,
        inkColor: INK,
        inkWidth: 1.5,
        extraInside: (c) => {
          // Left illuminated button keypad matrix
          c.strokeStyle = INK;
          c.lineWidth = 1.15;
          for (let r = 0; r < 3; r++) {
            for (let col = 0; col < 5; col++) {
              const bx = 136 - r * 8 + col * 36;
              const by = 442 + r * 24;
              c.fillStyle = (r === 1 && col === 3) ? OCHRE : COTTON;
              c.fillRect(bx, by, 26, 15);
              c.strokeRect(bx, by, 26, 15);
            }
          }
          // Center master dial
          c.fillStyle = COTTON;
          c.beginPath();
          c.arc(W * 0.5, 476, 30, 0, Math.PI * 2);
          c.fill();
          c.lineWidth = 1.5;
          c.stroke();
          c.beginPath();
          c.moveTo(W * 0.5, 476);
          c.lineTo(W * 0.5 + 16, 460);
          c.stroke();
          // Right physical fader tracks
          for (let f = 0; f < 4; f++) {
            const fx = 504 + f * 44;
            c.beginPath();
            c.moveTo(fx, 442);
            c.lineTo(fx + 10, 508);
            c.stroke();
            const pos = [0.3, 0.65, 0.42, 0.78][f];
            const kx = lerp(fx, fx + 10, pos);
            const ky = lerp(442, 508, pos);
            c.fillStyle = f === 1 ? OCHRE : COTTON;
            c.fillRect(kx - 10, ky - 5, 20, 10);
            c.strokeRect(kx - 10, ky - 5, 20, 10);
          }
        },
      },
    );
  },
};

// ---------------------------------------------------------------------------
// 4. Teater Musikal AKM: Race-Condition-Safe Ticketing Stage
// ---------------------------------------------------------------------------
REGISTRY['proj-teater-musikal-akm'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer cut-paper theater proscenium shadowbox with pleated stage curtains, warm spotlight cones, curved amphitheater seating chart tiers, and a perforated admission ticket stub.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#efe2c8', bottomColor: '#ceb389' });

    // Layer 1: Warm crossing stage spotlight cones
    ctx.save();
    for (const [sx, tx] of [[180, 520], [620, 280]]) {
      const g = ctx.createLinearGradient(sx, 40, tx, 380);
      g.addColorStop(0, 'rgba(255, 248, 224, 0.56)');
      g.addColorStop(1, 'rgba(255, 248, 224, 0.02)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sx - 18, 40);
      ctx.lineTo(sx + 18, 40);
      ctx.lineTo(tx + 120, 380);
      ctx.lineTo(tx - 120, 380);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Layer 2: Back Stage Architectural Scenery Arch & Musical Clef Silhouette
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(220, 330);
        c.lineTo(220, 190);
        c.arc(W * 0.5, 190, 180, Math.PI, 0, false);
        c.lineTo(580, 330);
        c.closePath();
      },
      {
        fill: COTTON,
        fillBottom: VELLUM,
        inkColor: INK,
        inkWidth: 1.35,
        shadowBlur: 12,
        extraInside: (c) => {
          // Concentric proscenium stage arches
          c.strokeStyle = rgba(INK_SOFT, 0.35);
          c.lineWidth = 1.1;
          for (const rad of [146, 112, 78]) {
            c.beginPath();
            c.arc(W * 0.5, 190, rad, Math.PI, 0, false);
            c.stroke();
          }
          // Subtle musical staff arcs sweeping across the stage
          for (let s = 0; s < 5; s++) {
            const sy = 196 + s * 9;
            c.beginPath();
            c.moveTo(240, sy + 14);
            c.bezierCurveTo(340, sy - 16, 460, sy + 18, 560, sy - 10);
            c.stroke();
          }
        },
      },
    );

    // Layer 3: Multi-Tiered Pleated Cut-Paper Proscenium Curtains (Left, Right & Valance)
    for (const side of [-1, 1]) {
      const baseX = side < 0 ? 0 : W;
      for (let fold = 0; fold < 3; fold++) {
        const w = (195 - fold * 46) * (side < 0 ? 1 : -1);
        const sway = (fold * 16 + 24) * (side < 0 ? 1 : -1);
        paintCutPaper(
          ctx,
          (c) => {
            c.moveTo(baseX, 0);
            c.lineTo(baseX + w, 0);
            c.quadraticCurveTo(baseX + w - sway * 0.9, H * 0.44, baseX + w * 0.42, H * 0.72);
            c.lineTo(baseX + w * 0.58, H + 10);
            c.lineTo(baseX, H + 10);
            c.closePath();
          },
          {
            fill: [KRAFT, '#c8aa7c', '#b39061'][fold],
            fillBottom: ['#a8885a', '#957449', '#7f5e38'][fold],
            bevelLight: '#f6e7cc',
            shadowBlur: 14,
            inkColor: INK,
            inkWidth: 1.3,
          },
        );
      }
    }

    // Top scalloped proscenium valance
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-10, -10);
        c.lineTo(W + 10, -10);
        c.lineTo(W + 10, 74);
        for (let i = 4; i >= 0; i--) {
          const x1 = (i / 5) * W;
          const x0 = ((i + 1) / 5) * W;
          c.quadraticCurveTo((x0 + x1) * 0.5, 114, x1, 74);
        }
        c.closePath();
      },
      {
        fill: '#be9d6e',
        fillBottom: '#9a784c',
        bevelLight: '#f4e3c4',
        shadowBlur: 16,
        inkColor: INK,
        inkWidth: 1.4,
      },
    );

    // Layer 4: Curved Amphitheater Seating Chart Tiers (Atomicity & Live Seat Reservation!)
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(42, H + 10);
        c.quadraticCurveTo(W * 0.5, 252, W - 42, H + 10);
        c.closePath();
      },
      {
        fill: COTTON,
        fillBottom: VELLUM,
        bevelLight: '#fffdf8',
        shadowBlur: 18,
        shadowOffsetY: -6,
        inkColor: INK,
        inkWidth: 1.5,
        extraInside: (c) => {
          // Warm glowing stage footlight bulbs along front curve
          for (let f = 0; f < 9; f++) {
            const a = lerp(-Math.PI * 0.72, -Math.PI * 0.28, f / 8);
            const fx = W * 0.5 + Math.cos(a) * 316;
            const fy = 710 + Math.sin(a) * 316;
            c.fillStyle = '#f5c766';
            c.beginPath();
            c.arc(fx, fy, 4.2, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = INK;
            c.lineWidth = 0.9;
            c.stroke();
          }

          // 5 curved tiers of crisp ochre (reserved) vs cream (available) auditorium seats
          const rng = createRng(2401);
          const rows = 5;
          for (let r = 0; r < rows; r++) {
            const rad = 165 + r * 28;
            const seats = 11 + r * 2;
            for (let s = 0; s < seats; s++) {
              const a = lerp(-Math.PI * 0.78, -Math.PI * 0.22, s / (seats - 1));
              const sx = W * 0.5 + Math.cos(a) * rad;
              const sy = 696 + Math.sin(a) * rad;
              const reserved = rng() < 0.58;
              c.fillStyle = reserved ? OCHRE : VELLUM;
              c.beginPath();
              c.arc(sx, sy, 5.8, 0, Math.PI * 2);
              c.fill();
              c.strokeStyle = INK;
              c.lineWidth = 1.1;
              c.stroke();
            }
          }
        },
      },
    );

    // Layer 5: Floating Angled Perforated Admission Ticket Stub (Bottom-Right Foreground)
    ctx.save();
    ctx.translate(584, 444);
    ctx.rotate(-0.11);
    paintCutPaper(
      ctx,
      (c) => {
        const tw = 176;
        const th = 78;
        c.moveTo(-tw / 2, -th / 2);
        c.lineTo(tw / 2, -th / 2);
        c.lineTo(tw / 2, -10);
        c.arc(tw / 2, 0, 10, -Math.PI / 2, Math.PI / 2, true);
        c.lineTo(tw / 2, th / 2);
        c.lineTo(-tw / 2, th / 2);
        c.lineTo(-tw / 2, 10);
        c.arc(-tw / 2, 0, 10, Math.PI / 2, -Math.PI / 2, true);
        c.closePath();
      },
      {
        fill: '#fff9ed',
        fillBottom: '#ead9bb',
        shadowBlur: 16,
        inkColor: INK,
        inkWidth: 1.4,
        extraInside: (c) => {
          c.strokeStyle = INK;
          c.lineWidth = 1.1;
          c.strokeRect(-74, -29, 148, 58);
          c.setLineDash([4, 4]);
          c.beginPath();
          c.moveTo(32, -29);
          c.lineTo(32, 29);
          c.stroke();
          c.setLineDash([]);
          c.fillStyle = OCHRE;
          c.fillRect(-62, -14, 78, 10);
          c.fillStyle = KRAFT_DARK;
          c.fillRect(-62, 4, 54, 6);
          c.fillRect(-62, 14, 42, 6);
          // Barcode bars on stub
          for (let b = 0; b < 6; b++) {
            c.fillStyle = INK;
            c.fillRect(42 + b * 4.5, -16, b % 2 === 0 ? 2.5 : 1.5, 32);
          }
        },
      },
    );
    ctx.restore();
  },
};

// ---------------------------------------------------------------------------
// 5. IME FTUI Website: Editorial Organization & Research Portal
// ---------------------------------------------------------------------------
REGISTRY['proj-ime-ftui-website'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer cut-paper architectural diorama of the IME FTUI organization portal with engineering facade lines, copper PCB signal traces, modular editorial folio pages, and research analytics blocks.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#f5ecd9', bottomColor: '#dec9a4' });

    // Layer 1: Subtle Electrical Engineering PCB copper-ink traces across background
    ctx.save();
    ctx.strokeStyle = rgba('#8c6b42', 0.34);
    ctx.lineWidth = 1.6;
    const traces = [
      [[40, 112], [148, 112], [184, 148], [320, 148]],
      [[40, 144], [122, 144], [158, 180], [260, 180]],
      [[760, 96], [648, 96], [612, 132], [520, 132]],
      [[760, 444], [662, 444], [622, 404], [520, 404]],
      [[40, 468], [164, 468], [204, 428], [310, 428]],
    ];
    for (const tr of traces) {
      ctx.beginPath();
      ctx.moveTo(tr[0][0], tr[0][1]);
      for (let i = 1; i < tr.length; i++) ctx.lineTo(tr[i][0], tr[i][1]);
      ctx.stroke();
      const end = tr[tr.length - 1];
      ctx.fillStyle = COTTON;
      ctx.beginPath();
      ctx.arc(end[0], end[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Layer 2: Primary Desktop Editorial Portal Window (Center-Left)
    drawPaperCard(ctx, 88, 66, 460, 320, {
      fill: COTTON,
      fillBottom: VELLUM,
      shadowBlur: 18,
      extraInside: (c) => {
        // Editorial masthead header bar
        c.fillStyle = VELLUM;
        c.fillRect(88, 66, 460, 38);
        c.strokeStyle = INK;
        c.lineWidth = 1.15;
        c.beginPath();
        c.moveTo(88, 104);
        c.lineTo(548, 104);
        c.stroke();
        // Brand square + nav links
        c.fillStyle = OCHRE;
        c.fillRect(108, 78, 36, 14);
        c.strokeRect(108, 78, 36, 14);
        for (let i = 0; i < 4; i++) {
          c.fillStyle = KRAFT_DARK;
          c.fillRect(320 + i * 52, 82, 36, 6);
        }
        // Asymmetric editorial hero split
        c.fillStyle = INK;
        c.fillRect(112, 128, 174, 14);
        c.fillRect(112, 150, 142, 14);
        c.fillStyle = KRAFT_DARK;
        for (let l = 0; l < 3; l++) c.fillRect(112, 178 + l * 13, 186 - l * 22, 6);
        // Feature graphic frame on right of hero
        c.fillStyle = VELLUM;
        c.fillRect(328, 126, 196, 104);
        c.strokeRect(328, 126, 196, 104);
        // Mini geometric campus crest inside frame
        c.fillStyle = KRAFT;
        c.beginPath();
        c.moveTo(352, 214);
        c.lineTo(426, 152);
        c.lineTo(500, 214);
        c.closePath();
        c.fill();
        c.stroke();
        // Bottom 3-column division cards
        for (let col = 0; col < 3; col++) {
          const cx = 112 + col * 142;
          c.fillStyle = '#faf3e5';
          c.fillRect(cx, 252, 128, 110);
          c.strokeRect(cx, 252, 128, 110);
          c.fillStyle = col === 1 ? OCHRE : KRAFT;
          c.fillRect(cx + 12, 266, 44, 10);
          c.fillStyle = KRAFT_DARK;
          c.fillRect(cx + 12, 288, 100, 6);
          c.fillRect(cx + 12, 302, 86, 6);
          c.fillRect(cx + 12, 316, 94, 6);
        }
      },
    });

    // Layer 3: Overlapping Mobile Responsive Companion Folio (Right)
    drawPaperCard(ctx, 512, 174, 206, 316, {
      fill: '#fffaf0',
      fillBottom: VELLUM,
      radius: 10,
      shadowBlur: 20,
      extraInside: (c) => {
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        c.strokeRect(526, 196, 178, 272);
        c.fillStyle = OCHRE;
        c.fillRect(542, 214, 72, 10);
        c.fillStyle = INK;
        c.fillRect(542, 234, 140, 12);
        c.fillRect(542, 254, 116, 12);
        // Stacked research report bars
        for (let b = 0; b < 4; b++) {
          const by = 286 + b * 40;
          c.fillStyle = VELLUM;
          c.fillRect(542, by, 146, 30);
          c.strokeRect(542, by, 146, 30);
          c.fillStyle = b === 0 ? OCHRE : KRAFT_DARK;
          c.fillRect(552, by + 11, 88 - b * 12, 8);
        }
      },
    });

    // Layer 4: Foreground Overlapping Quarterly Publication Folio (Bottom-Left)
    drawPaperCard(ctx, 134, 344, 326, 162, {
      fill: VELLUM,
      fillBottom: KRAFT,
      shadowBlur: 18,
      extraInside: (c) => {
        // Publication spine crease
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(297, 344);
        c.lineTo(297, 506);
        c.stroke();
        // Left page donut gauge
        c.beginPath();
        c.arc(216, 424, 40, 0, Math.PI * 2);
        c.strokeStyle = KRAFT_DARK;
        c.lineWidth = 12;
        c.stroke();
        c.beginPath();
        c.arc(216, 424, 40, -Math.PI * 0.5, Math.PI * 0.85);
        c.strokeStyle = OCHRE;
        c.lineWidth = 12;
        c.stroke();
        // Right page bar series
        const vals = [36, 58, 76, 64, 88];
        for (let i = 0; i < vals.length; i++) {
          c.fillStyle = i === 4 ? OCHRE : '#8b6d46';
          c.fillRect(322 + i * 24, 474 - vals[i], 16, vals[i]);
          c.strokeStyle = INK;
          c.lineWidth = 1;
          c.strokeRect(322 + i * 24, 474 - vals[i], 16, vals[i]);
        }
      },
    });
  },
};

// ---------------------------------------------------------------------------
// 6. ADHD EEG Neurofeedback Game
// ---------------------------------------------------------------------------
REGISTRY['proj-adhd-eeg-game'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer cut-paper neurofeedback diorama showing layered alpha and beta EEG waveform strata, a tactile headset sensor arc emitting concentric signal rings, and an origami paper glider flying through floating ring gates.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#f4ead7', bottomColor: '#dac5a0' });

    // Layer 1: Concentric EEG neuro-focus signal rings radiating from left sensor arc
    ctx.save();
    for (let r = 1; r <= 5; r++) {
      ctx.strokeStyle = rgba(OCHRE, 0.32 - r * 0.04);
      ctx.lineWidth = 1.4;
      ctx.setLineDash(r % 2 === 0 ? [6, 6] : []);
      ctx.beginPath();
      ctx.arc(140, 224, r * 54, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Layer 2: Floating Concentric Cut-Paper Hoop Gates in perspective (Right Flight Path)
    const hoops = [
      { cx: 676, cy: 174, rx: 30, ry: 70, col: KRAFT },
      { cx: 548, cy: 202, rx: 38, ry: 88, col: VELLUM },
      { cx: 406, cy: 232, rx: 45, ry: 106, col: COTTON },
    ];
    for (const hp of hoops) {
      paintCutPaper(
        ctx,
        (c) => {
          c.ellipse(hp.cx, hp.cy, hp.rx, hp.ry, 0.12, 0, Math.PI * 2);
          // Separate subpath cleanly so zero connecting bridge line appears across hoop wall!
          const irx = hp.rx * 0.66;
          const iry = hp.ry * 0.68;
          c.moveTo(hp.cx + Math.cos(0.12) * irx, hp.cy + Math.sin(0.12) * irx);
          c.ellipse(hp.cx, hp.cy, irx, iry, 0.12, 0, Math.PI * 2, true);
        },
        {
          fill: hp.col,
          fillBottom: mixHex(hp.col, '#8b6e44', 0.22),
          bevelLight: '#fffdf7',
          shadowBlur: 14,
          inkColor: INK,
          inkWidth: 1.35,
        },
      );
    }

    // Layer 3: Sculpted Cut-Paper Neurofeedback Profile & EEG Sensor Band (Left)
    drawPaperCard(ctx, 48, 52, 184, 72, {
      fill: COTTON,
      fillBottom: VELLUM,
      shadowBlur: 10,
      extraInside: (c) => {
        // Real-time alpha/beta/theta power spectrum bars
        const bars = [24, 42, 34, 48, 28, 38, 18];
        for (let i = 0; i < bars.length; i++) {
          c.fillStyle = (i === 1 || i === 3) ? OCHRE : KRAFT_DARK;
          c.fillRect(66 + i * 22, 110 - bars[i], 14, bars[i]);
          c.strokeStyle = INK;
          c.lineWidth = 1;
          c.strokeRect(66 + i * 22, 110 - bars[i], 14, bars[i]);
        }
      },
    });

    paintCutPaper(
      ctx,
      (c) => {
        c.arc(132, 244, 88, -Math.PI * 0.65, Math.PI * 0.55);
        c.arc(132, 244, 58, Math.PI * 0.55, -Math.PI * 0.65, true);
        c.closePath();
      },
      {
        fill: COTTON,
        fillBottom: KRAFT,
        shadowBlur: 15,
        inkColor: INK,
        inkWidth: 1.45,
        extraInside: (c) => {
          for (const ang of [-1.4, -0.55, 0.25, 1.05]) {
            const ex = 132 + Math.cos(ang) * 73;
            const ey = 244 + Math.sin(ang) * 73;
            c.fillStyle = OCHRE;
            c.beginPath();
            c.arc(ex, ey, 7.2, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = INK;
            c.lineWidth = 1.2;
            c.stroke();
          }
        },
      },
    );

    // Layer 4: Soaring Folded Origami Glider threading the gates
    drawOrigamiBird(ctx, 452, 222, 2.25, -11);

    // Layer 5: Stacked Multi-Band Alpha / Beta / Theta Cut-Paper EEG Wave Strata (Bottom)
    const bands = [
      { baseY: 368, freq: 0.022, amp: 24, phase: 0.2, fill: COTTON, bot: VELLUM },
      { baseY: 422, freq: 0.044, amp: 18, phase: 1.6, fill: VELLUM, bot: KRAFT },
      { baseY: 478, freq: 0.072, amp: 14, phase: 3.1, fill: KRAFT, bot: KRAFT_DARK },
    ];
    for (const bd of bands) {
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(-10, H + 10);
          c.lineTo(-10, bd.baseY);
          for (let x = 0; x <= W + 20; x += 8) {
            const env = 0.65 + 0.35 * Math.sin(x * 0.008);
            const y = bd.baseY + Math.sin(x * bd.freq + bd.phase) * bd.amp * env + Math.cos(x * bd.freq * 2.1) * (bd.amp * 0.25);
            c.lineTo(x, y);
          }
          c.lineTo(W + 10, H + 10);
          c.closePath();
        },
        {
          fill: bd.fill,
          fillBottom: bd.bot,
          bevelLight: '#fffdf7',
          shadowBlur: 14,
          shadowOffsetY: -5,
          inkColor: INK,
          inkWidth: 1.45,
        },
      );
    }
  },
};

// ---------------------------------------------------------------------------
// 7. KOMAT UNPAR 2025: Mathematical Modeling & Optimization Surface
// ---------------------------------------------------------------------------
REGISTRY['proj-komat-unpar-2025'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer cut-paper mathematical optimization diorama featuring 8 stacked topographic contour strata forming an objective surface peak, calibrated axes, gradient vectors, and a folded origami octahedron.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#f5ecd9', bottomColor: '#dcc69f' });

    // Layer 1: Isometric architectural drafting grid
    ctx.save();
    ctx.strokeStyle = rgba(INK_SOFT, 0.2);
    ctx.lineWidth = 0.95;
    for (let i = -8; i <= 12; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 74, 40);
      ctx.lineTo(i * 74 + 320, H - 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i * 74 + 320, 40);
      ctx.lineTo(i * 74, H - 40);
      ctx.stroke();
    }
    ctx.restore();

    // Layer 2: 8 Stacked Sculpted Topographic Contour Strata (Global Maximum Optimization Peak!)
    const strataCount = 8;
    const peakX = W * 0.48;
    const peakY = H * 0.56;
    const palette = ['#c3a578', '#cfb489', '#dbc49c', '#e5d1af', '#eedec2', '#f4e7cf', '#f8efe0', '#fffaf0'];
    for (let s = 0; s < strataCount; s++) {
      const f = 1 - s / strataCount;
      const rx = 310 * Math.pow(f, 0.78) + 26;
      const ry = 165 * Math.pow(f, 0.82) + 16;
      const cy = peakY - s * 22;
      const cx = peakX + Math.sin(s * 0.55) * 18;
      paintCutPaper(
        ctx,
        (c) => {
          const pts = 72;
          for (let i = 0; i <= pts; i++) {
            const a = (i / pts) * Math.PI * 2;
            const lobe = 1 + 0.14 * Math.cos(a * 2 - 0.6) + 0.08 * Math.sin(a * 3 + s * 0.4);
            const px = cx + Math.cos(a) * rx * lobe;
            const py = cy + Math.sin(a) * ry * lobe;
            if (i === 0) c.moveTo(px, py);
            else c.lineTo(px, py);
          }
          c.closePath();
        },
        {
          fill: palette[s],
          fillBottom: mixHex(palette[s], '#7c5d36', 0.16),
          bevelLight: '#fffdf8',
          bevelWidth: 1.8,
          shadowColor: 'rgba(42, 30, 16, 0.30)',
          shadowBlur: 12,
          shadowOffsetX: 3,
          shadowOffsetY: 7,
          inkColor: INK,
          inkWidth: 1.35,
        },
      );
    }

    // Layer 3: Gradient Ascent Path & Tangent Arrows climbing to Global Optimum
    const climb = [
      [164, 412], [234, 376], [292, 336], [344, 294], [388, 250], [peakX + 4, peakY - 7 * 22],
    ];
    ctx.save();
    ctx.strokeStyle = OCHRE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(climb[0][0], climb[0][1]);
    for (let i = 1; i < climb.length; i++) ctx.lineTo(climb[i][0], climb[i][1]);
    ctx.stroke();
    for (const [px, py] of climb) {
      ctx.fillStyle = px === climb[climb.length - 1][0] ? OCHRE : COTTON;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.restore();

    // Layer 4: Floating Folded Origami Octahedron (Upper-Right Geometric Accent)
    const ox = 646;
    const oy = 148;
    const faces = [
      { pts: [[ox, oy - 74], [ox - 58, oy + 6], [ox + 4, oy + 24]], col: COTTON },
      { pts: [[ox, oy - 74], [ox + 4, oy + 24], [ox + 60, oy - 6]], col: VELLUM },
      { pts: [[ox, oy + 76], [ox - 58, oy + 6], [ox + 4, oy + 24]], col: KRAFT },
      { pts: [[ox, oy + 76], [ox + 4, oy + 24], [ox + 60, oy - 6]], col: KRAFT_DARK },
    ];
    for (const fc of faces) {
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(fc.pts[0][0], fc.pts[0][1]);
          c.lineTo(fc.pts[1][0], fc.pts[1][1]);
          c.lineTo(fc.pts[2][0], fc.pts[2][1]);
          c.closePath();
        },
        {
          fill: fc.col,
          fillBottom: mixHex(fc.col, '#6e5230', 0.14),
          shadowBlur: 10,
          inkColor: INK,
          inkWidth: 1.35,
        },
      );
    }

    // Layer 5: Calibrated Architectural Drafting Axes Frame
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(68, 72);
    ctx.lineTo(68, 492);
    ctx.lineTo(732, 492);
    ctx.stroke();
    for (let t = 0; t < 8; t++) {
      const ty = 104 + t * 52;
      ctx.beginPath();
      ctx.moveTo(60, ty);
      ctx.lineTo(68, ty);
      ctx.stroke();
      const tx = 124 + t * 80;
      ctx.beginPath();
      ctx.moveTo(tx, 492);
      ctx.lineTo(tx, 500);
      ctx.stroke();
    }
    ctx.restore();
  },
};

// ---------------------------------------------------------------------------
// 8. Solar Street Lighting Monitor: Embedded Hardware & Telemetry Diorama
// ---------------------------------------------------------------------------
REGISTRY['proj-solar-lighting-monitor'] = {
  width: 800,
  height: 560,
  transparent: false,
  prompt: 'Pure-code 5-layer cut-paper hardware telemetry diorama of a solar street lighting system with an angled crystalline photovoltaic panel, glowing streetlight cone, rolling dusk hills, and battery charge voltage strata.',
  draw(ctx, W, H) {
    paintShadowboxBackdrop(ctx, W, H, { topColor: '#f3e7cf', bottomColor: '#d7be94' });

    // Layer 1: Folded Kirigami Paper Sun & Lux Calibration Arcs (Upper-Left)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const len = i % 2 === 0 ? 74 : 64;
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(148 + Math.cos(a - 0.14) * 42, 128 + Math.sin(a - 0.14) * 42);
          c.lineTo(148 + Math.cos(a) * len, 128 + Math.sin(a) * len);
          c.lineTo(148 + Math.cos(a + 0.14) * 42, 128 + Math.sin(a + 0.14) * 42);
          c.closePath();
        },
        {
          fill: '#f6cb64',
          fillBottom: '#db9a3c',
          shadowBlur: 5,
          inkColor: '#5c3c16',
          inkWidth: 1.0,
        },
      );
    }
    paintCutPaper(
      ctx,
      (c) => {
        c.arc(148, 128, 44, 0, Math.PI * 2);
      },
      {
        fill: '#f6ca66',
        fillBottom: '#da983c',
        bevelLight: '#fff3c8',
        shadowBlur: 12,
        inkColor: '#5c3c16',
        inkWidth: 1.4,
      },
    );
    ctx.save();
    ctx.strokeStyle = rgba(OCHRE, 0.45);
    ctx.lineWidth = 1.4;
    for (let r = 1; r <= 3; r++) {
      ctx.setLineDash(r === 2 ? [5, 5] : []);
      ctx.beginPath();
      ctx.arc(148, 128, 62 + r * 24, -Math.PI * 0.2, Math.PI * 0.62);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Layer 2: Warm downward streetlight illumination cone (Center)
    ctx.save();
    const cone = ctx.createLinearGradient(444, 210, 444, 490);
    cone.addColorStop(0, 'rgba(247, 198, 104, 0.56)');
    cone.addColorStop(1, 'rgba(247, 198, 104, 0.03)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(418, 208);
    ctx.lineTo(476, 208);
    ctx.lineTo(596, 492);
    ctx.lineTo(298, 492);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Layer 3: Rolling twilight cut-paper horizon hills
    drawFacetedMountainLayer(ctx, W, H, {
      peaks: [
        { x: 0.0, y: 0.72 },
        { x: 0.20, y: 0.58, spine: 0.04 },
        { x: 0.44, y: 0.74 },
        { x: 0.72, y: 0.56, spine: 0.05 },
        { x: 1.0, y: 0.70 },
      ],
      fill: '#dfc9a4',
      fillBottom: '#c2a476',
      shadowFacetColor: '#a6875a',
      inkColor: INK_SOFT,
      bevelLight: '#f8efdc',
      hatchAlpha: 0.16,
      shadowBlur: 12,
      seed: 2801,
      inkWidth: 1.1,
    });

    // Layer 4: Architectural Cut-Paper Solar Streetlamp Pole + Tilted Photovoltaic Panel Array
    // Vertical tapered mast + luminaire arm
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(318, 520);
        c.lineTo(324, 152);
        c.lineTo(340, 152);
        c.lineTo(346, 520);
        c.closePath();
      },
      {
        fill: COTTON,
        fillBottom: KRAFT,
        shadowBlur: 12,
        inkColor: INK,
        inkWidth: 1.4,
      },
    );
    // Curved luminaire cantilever arm & LED lamp head
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(334, 212);
        c.quadraticCurveTo(378, 178, 434, 192);
        c.lineTo(476, 196);
        c.lineTo(472, 212);
        c.lineTo(418, 210);
        c.quadraticCurveTo(376, 196, 336, 228);
        c.closePath();
      },
      {
        fill: VELLUM,
        fillBottom: KRAFT,
        shadowBlur: 10,
        inkColor: INK,
        inkWidth: 1.35,
      },
    );

    // Tilted Crystalline Photovoltaic Solar Panel Grid on top of mast
    ctx.save();
    ctx.translate(332, 134);
    ctx.rotate(-0.34);
    drawPaperCard(ctx, -92, -32, 184, 64, {
      fill: '#4c6876',
      fillBottom: '#2d4552',
      radius: 3,
      shadowBlur: 16,
      extraInside: (c) => {
        c.strokeStyle = '#d9e6ec';
        c.lineWidth = 1.1;
        for (let col = 1; col < 6; col++) {
          const x = -92 + (col / 6) * 184;
          c.beginPath();
          c.moveTo(x, -32);
          c.lineTo(x, 32);
          c.stroke();
        }
        for (let row = 1; row < 3; row++) {
          const y = -32 + (row / 3) * 64;
          c.beginPath();
          c.moveTo(-92, y);
          c.lineTo(92, y);
          c.stroke();
        }
      },
    });
    ctx.restore();

    // Wireless RF telemetry arcs radiating from controller node
    ctx.save();
    ctx.strokeStyle = OCHRE;
    ctx.lineWidth = 1.8;
    for (let w = 1; w <= 3; w++) {
      ctx.beginPath();
      ctx.arc(366, 266, w * 18, -0.8, 0.8);
      ctx.stroke();
    }
    ctx.restore();

    // Layer 5: Floating Battery Charge & Voltage Telemetry Card (Right)
    drawPaperCard(ctx, 548, 132, 198, 256, {
      fill: COTTON,
      fillBottom: VELLUM,
      shadowBlur: 18,
      extraInside: (c) => {
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        // Battery pack silhouette with 5 segmented charge bars
        c.strokeRect(584, 166, 126, 98);
        c.fillStyle = KRAFT_DARK;
        c.fillRect(628, 154, 38, 12);
        c.strokeRect(628, 154, 38, 12);
        for (let b = 0; b < 4; b++) {
          c.fillStyle = b === 0 ? VELLUM : OCHRE;
          c.fillRect(596, 178 + b * 20, 102, 13);
          c.strokeRect(596, 178 + b * 20, 102, 13);
        }
        // Voltage/lux curve chart below battery
        c.strokeRect(574, 286, 146, 78);
        c.strokeStyle = INK;
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(584, 350);
        c.bezierCurveTo(618, 294, 672, 294, 710, 348);
        c.stroke();
        // Peak dot
        c.fillStyle = OCHRE;
        c.beginPath();
        c.arc(646, 306, 4.8, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      },
    });

    // Foreground ground sill
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-10, H + 10);
        c.lineTo(-10, 488);
        c.quadraticCurveTo(W * 0.5, 466, W + 10, 488);
        c.lineTo(W + 10, H + 10);
        c.closePath();
      },
      {
        fill: KRAFT,
        fillBottom: KRAFT_DARK,
        bevelLight: '#f8ecd6',
        shadowBlur: 14,
        shadowOffsetY: -4,
        inkColor: INK,
        inkWidth: 1.4,
      },
    );
  },
};
`;
