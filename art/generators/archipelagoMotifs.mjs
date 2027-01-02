/**
 * Shared Handcrafted 300gsm Cut-Paper Architectural & Botanical Motif Library
 * (Browser/Skia Canvas 2D — 2x HiDPI supersampled).
 *
 * Populates every floating sky-island scene with rich storybook Kirie / Studio
 * Ghibli paper-cut craft: hillside cottages, cascading waterfalls, stone
 * ruins, sky-lighthouses, botanical monstera & terrariums, twilight pagodas,
 * craftsman bookshelves, celestial observatory domes, and festival bunting.
 */

export const ARCHIPELAGO_MOTIFS_CLIENT_SOURCE = /* js */ `
// ---------------------------------------------------------------------------
// 1. GHIBLI HILLSIDE COTTAGE (Timber Frame, Pitched Terracotta Roof, Chimney)
// ---------------------------------------------------------------------------
function drawPaperCottage(ctx, cx, baseY, scale = 1, opts = {}) {
  const {
    wallFill = '#f3e5cb',
    wallBottom = '#cfb996',
    roofFill = '#c56549',
    roofBottom = '#8e402c',
    timberColor = '#5e402b',
    windowGlow = '#f7cf78',
    lit = false,
    inkColor = '#1e282e',
    chimneySmoke = true,
  } = opts;

  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Delicate cut-paper chimney puff wisps rising into the breeze
  if (chimneySmoke) {
    const puffs = [
      { x: 18, y: -62, r: 5.5 },
      { x: 24, y: -71, r: 7.5 },
      { x: 33, y: -79, r: 9.2 },
    ];
    for (const p of puffs) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 251, 242, 0.72)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(inkColor, 0.2);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Stone chimney behind roof
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(11, -56, 10, 24, 1.5);
    },
    {
      fill: '#b8a58e',
      fillBottom: '#8a7660',
      inkColor,
      inkWidth: 1.0,
      shadowBlur: 5,
      grainAlpha: 0.3,
    },
  );

  // Main stucco & timber wall body
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(-24, -36, 48, 36, [2, 2, 1, 1]);
    },
    {
      fill: wallFill,
      fillBottom: wallBottom,
      bevelLight: '#fffaf0',
      inkColor,
      inkWidth: 1.2,
      shadowBlur: 9,
      shadowOffsetY: 5,
      grainAlpha: 0.35,
      extraInside: (c) => {
        // Half-timber cross-beams
        c.strokeStyle = timberColor;
        c.lineWidth = 2.1;
        c.beginPath();
        c.moveTo(-24, -18);
        c.lineTo(24, -18);
        c.moveTo(-8, -36);
        c.lineTo(-8, 0);
        c.moveTo(8, -36);
        c.lineTo(8, 0);
        c.stroke();

        // Warm arched doorway
        c.fillStyle = '#5c3c27';
        c.beginPath();
        c.roundRect(-6, -16, 12, 16, [6, 6, 0, 0]);
        c.fill();

        // Mullioned side windows (glowing at dusk/night, deep slate in daytime)
        const winCol = lit ? windowGlow : '#36505e';
        const wins = [-18, 11];
        for (const wx of wins) {
          if (lit) {
            c.save();
            c.shadowColor = windowGlow;
            c.shadowBlur = 10;
            c.fillStyle = winCol;
            c.fillRect(wx, -29, 7, 8);
            c.restore();
          } else {
            c.fillStyle = winCol;
            c.fillRect(wx, -29, 7, 8);
          }
          c.strokeStyle = timberColor;
          c.lineWidth = 0.9;
          c.strokeRect(wx, -29, 7, 8);
        }
      },
    },
  );

  // Steep Ghibli pitched terracotta tile roof with generous overhang
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-32, -32);
      c.lineTo(0, -56);
      c.lineTo(32, -32);
      c.lineTo(26, -28);
      c.lineTo(0, -47);
      c.lineTo(-26, -28);
      c.closePath();
    },
    {
      fill: roofFill,
      fillBottom: roofBottom,
      bevelLight: mixHex(roofFill, '#fff5dc', 0.45),
      inkColor,
      inkWidth: 1.25,
      shadowBlur: 8,
      shadowOffsetY: 4,
      grainAlpha: 0.32,
      extraInside: (c) => {
        c.strokeStyle = rgba(inkColor, 0.28);
        c.lineWidth = 0.9;
        for (let t = -22; t <= 22; t += 7) {
          c.beginPath();
          c.moveTo(t * 0.45, -49 + Math.abs(t) * 0.35);
          c.lineTo(t, -31);
          c.stroke();
        }
      },
    },
  );

  // Fill gable pediment cleanly under roof eaves
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-25, -33);
      c.lineTo(0, -51);
      c.lineTo(25, -33);
      c.closePath();
    },
    {
      fill: wallFill,
      fillBottom: wallBottom,
      inkColor,
      inkWidth: 1.0,
      shadowBlur: 0,
      grainAlpha: 0.3,
      extraInside: (c) => {
        c.fillStyle = lit ? windowGlow : '#334d5b';
        c.beginPath();
        c.arc(0, -39, 3.6, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = timberColor;
        c.lineWidth = 0.9;
        c.stroke();
      },
    },
  );

  // Re-stroke top terracotta eaves fascia crisply over gable
  ctx.strokeStyle = roofFill;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -31);
  ctx.lineTo(0, -54);
  ctx.lineTo(30, -31);
  ctx.stroke();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2. CASCADING CUT-PAPER WATERFALL & CLOUD-MIST PLUME
// ---------------------------------------------------------------------------
function drawPaperWaterfall(ctx, cx, topY, height, width = 22, opts = {}) {
  const {
    waterLight = '#eef7fa',
    waterMid = '#b8dce8',
    waterDeep = '#7fb0c4',
    inkColor = 'rgba(34, 62, 78, 0.45)',
    mistAlpha = 0.82,
  } = opts;

  ctx.save();
  // Main ribbon fall with organic tapered mist bottom
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(cx - width * 0.5, topY);
      c.lineTo(cx + width * 0.5, topY);
      c.bezierCurveTo(
        cx + width * 0.62,
        topY + height * 0.4,
        cx + width * 0.38,
        topY + height * 0.78,
        cx + width * 0.22,
        topY + height,
      );
      c.lineTo(cx - width * 0.22, topY + height);
      c.bezierCurveTo(
        cx - width * 0.38,
        topY + height * 0.78,
        cx - width * 0.62,
        topY + height * 0.4,
        cx - width * 0.5,
        topY,
      );
      c.closePath();
    },
    {
      fill: waterLight,
      fillBottom: waterMid,
      bevelLight: '#ffffff',
      inkColor,
      inkWidth: 1.0,
      shadowBlur: 7,
      grainAlpha: 0.2,
      extraInside: (c) => {
        // Vertical carved water-foam streaks
        c.strokeStyle = waterDeep;
        c.lineWidth = 1.2;
        c.globalAlpha = 0.5;
        for (let i = -1; i <= 1; i++) {
          const sx = cx + i * width * 0.22;
          c.beginPath();
          c.moveTo(sx, topY + 6);
          c.lineTo(sx + i * 1.5, topY + height * 0.85);
          c.stroke();
        }
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.5;
        c.globalAlpha = 0.78;
        c.beginPath();
        c.moveTo(cx - width * 0.14, topY + 4);
        c.lineTo(cx - width * 0.08, topY + height * 0.72);
        c.stroke();
      },
    },
  );

  // Foaming cut-paper mist puffs at waterfall tail
  const mistPuffs = [
    { dx: -width * 0.42, dy: height - 4, r: width * 0.42 },
    { dx: 0, dy: height + 2, r: width * 0.52 },
    { dx: width * 0.44, dy: height - 2, r: width * 0.38 },
  ];
  ctx.globalAlpha = mistAlpha;
  for (const mp of mistPuffs) {
    ctx.fillStyle = '#fcfaf4';
    ctx.beginPath();
    ctx.arc(cx + mp.dx, topY + mp.dy, mp.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 3. SKY-LIGHTHOUSE / BELL TOWER SPIRE
// ---------------------------------------------------------------------------
function drawPaperLighthouse(ctx, cx, baseY, height = 110, opts = {}) {
  const {
    stoneFill = '#efe5d0',
    stoneBottom = '#c7b597',
    capFill = '#c26346',
    capBottom = '#873d28',
    beaconGlow = '#ffd573',
    inkColor = '#1e2c34',
    lit = true,
  } = opts;

  const baseW = height * 0.3;
  const topW = height * 0.17;
  const lanternY = baseY - height * 0.78;

  ctx.save();
  if (lit) {
    const glow = ctx.createRadialGradient(cx, lanternY - height * 0.06, 2, cx, lanternY - height * 0.06, height * 0.42);
    glow.addColorStop(0, rgba(beaconGlow, 0.55));
    glow.addColorStop(0.55, rgba(beaconGlow, 0.14));
    glow.addColorStop(1, rgba(beaconGlow, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, lanternY - height * 0.06, height * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tapered masonry shaft
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(cx - baseW * 0.5, baseY);
      c.lineTo(cx - topW * 0.5, lanternY);
      c.lineTo(cx + topW * 0.5, lanternY);
      c.lineTo(cx + baseW * 0.5, baseY);
      c.closePath();
    },
    {
      fill: stoneFill,
      fillBottom: stoneBottom,
      bevelLight: '#fffdf7',
      inkColor,
      inkWidth: 1.15,
      shadowBlur: 9,
      grainAlpha: 0.32,
      extraInside: (c) => {
        // Horizontal stone banding & arched slit windows
        c.strokeStyle = rgba(inkColor, 0.25);
        c.lineWidth = 0.9;
        for (let k = 1; k <= 3; k++) {
          const y = lerp(baseY, lanternY, k / 4);
          c.beginPath();
          c.moveTo(cx - baseW * 0.5, y);
          c.lineTo(cx + baseW * 0.5, y);
          c.stroke();
        }
        c.fillStyle = lit ? beaconGlow : '#2b404c';
        c.beginPath();
        c.roundRect(cx - 2.4, baseY - height * 0.5, 4.8, 9, [2.4, 2.4, 0, 0]);
        c.roundRect(cx - 2.4, baseY - height * 0.26, 4.8, 9, [2.4, 2.4, 0, 0]);
        c.fill();
      },
    },
  );

  // Gallery balcony rim
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(cx - topW * 0.85, lanternY - 5, topW * 1.7, 7, 2);
    },
    {
      fill: '#7d6248',
      fillBottom: '#523d2b',
      inkColor,
      inkWidth: 1.0,
      shadowBlur: 5,
    },
  );

  // Glowing lantern room
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(cx - topW * 0.55, lanternY - height * 0.14, topW * 1.1, height * 0.14, 2);
    },
    {
      fill: lit ? '#fff2b8' : '#a9c4cf',
      fillBottom: lit ? beaconGlow : '#7696a6',
      inkColor,
      inkWidth: 1.0,
      shadowBlur: 6,
    },
  );

  // Conical terracotta / copper cupola roof
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(cx - topW * 0.82, lanternY - height * 0.14);
      c.lineTo(cx, baseY - height);
      c.lineTo(cx + topW * 0.82, lanternY - height * 0.14);
      c.closePath();
    },
    {
      fill: capFill,
      fillBottom: capBottom,
      bevelLight: mixHex(capFill, '#fff5de', 0.45),
      inkColor,
      inkWidth: 1.1,
      shadowBlur: 5,
    },
  );
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 4. WEATHERED LAPUTA STONE RUIN ARCHWAY
// ---------------------------------------------------------------------------
function drawPaperStoneArch(ctx, cx, baseY, w = 86, h = 68, opts = {}) {
  const {
    stoneFill = '#e5d6bc',
    stoneBottom = '#b8a282',
    inkColor = '#212c30',
    mossFill = '#6b946f',
  } = opts;

  const pierW = w * 0.24;
  const innerR = (w - pierW * 2) * 0.5;
  const archCy = baseY - h + innerR + pierW * 0.8;

  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(cx - w * 0.5, baseY);
      c.lineTo(cx - w * 0.5, baseY - h * 0.72);
      c.quadraticCurveTo(cx - w * 0.46, baseY - h, cx, baseY - h);
      c.quadraticCurveTo(cx + w * 0.46, baseY - h, cx + w * 0.5, baseY - h * 0.72);
      c.lineTo(cx + w * 0.5, baseY);
      c.lineTo(cx + innerR, baseY);
      c.lineTo(cx + innerR, archCy);
      c.arc(cx, archCy, innerR, 0, Math.PI, true);
      c.lineTo(cx - innerR, baseY);
      c.closePath();
    },
    {
      fill: stoneFill,
      fillBottom: stoneBottom,
      bevelLight: '#fffaf0',
      inkColor,
      inkWidth: 1.2,
      shadowBlur: 10,
      grainAlpha: 0.36,
      extraInside: (c) => {
        // Carved radial voussoir masonry joints
        c.strokeStyle = rgba(inkColor, 0.28);
        c.lineWidth = 0.9;
        for (let i = 1; i <= 5; i++) {
          const ang = Math.PI + (Math.PI * i) / 6;
          c.beginPath();
          c.moveTo(cx + Math.cos(ang) * innerR, archCy + Math.sin(ang) * innerR);
          c.lineTo(cx + Math.cos(ang) * (innerR + pierW * 0.9), archCy + Math.sin(ang) * (innerR + pierW * 0.9));
          c.stroke();
        }
        // Subtle moss cap draped on upper shoulder
        c.fillStyle = mossFill;
        c.beginPath();
        c.ellipse(cx - w * 0.22, baseY - h + 6, w * 0.16, 5, -0.22, 0, Math.PI * 2);
        c.fill();
      },
    },
  );
}

// ---------------------------------------------------------------------------
// 5. FLUTTERING FESTIVAL PAPER BUNTING PENNANTS
// ---------------------------------------------------------------------------
function drawPaperBunting(ctx, x1, y1, x2, y2, sag = 24, count = 8, opts = {}) {
  const {
    colors = ['#c46246', '#e8b658', '#568572', '#f3e5c8'],
    cordColor = 'rgba(64, 48, 34, 0.65)',
    pennantSize = 11,
    inkColor = 'rgba(28, 34, 38, 0.45)',
  } = opts;

  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5 + sag;

  ctx.save();
  ctx.strokeStyle = cordColor;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();

  for (let i = 1; i <= count; i++) {
    const u = i / (count + 1);
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
    const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
    const tx = 2 * (1 - u) * (mx - x1) + 2 * u * (x2 - mx);
    const ty = 2 * (1 - u) * (my - y1) + 2 * u * (y2 - my);
    const ang = Math.atan2(ty, tx);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = colors[(i - 1) % colors.length];
    ctx.beginPath();
    ctx.moveTo(-pennantSize * 0.48, 0);
    ctx.lineTo(pennantSize * 0.48, 0);
    ctx.lineTo(0, pennantSize * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 6. BOTANICAL CUT-PAPER MONSTERA LEAF & HANGING GLASS TERRARIUM ORB
// ---------------------------------------------------------------------------
function drawPaperMonsteraLeaf(ctx, x, y, len = 115, angle = 0, opts = {}) {
  const {
    fill = '#3d7463',
    fillBottom = '#244b42',
    bevelLight = '#9ecbb7',
    inkColor = '#102220',
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(0, 0);
      c.bezierCurveTo(len * 0.18, -len * 0.46, len * 0.78, -len * 0.44, len, 0);
      c.bezierCurveTo(len * 0.78, len * 0.44, len * 0.18, len * 0.46, 0, 0);
      c.closePath();
    },
    {
      fill,
      fillBottom,
      bevelLight,
      bevelWidth: 1.5,
      inkColor,
      inkWidth: 1.25,
      shadowBlur: 12,
      shadowOffsetY: 6,
      grainAlpha: 0.34,
      extraInside: (c) => {
        // Central pale vein + diagonal lateral ribs
        c.strokeStyle = rgba(bevelLight, 0.55);
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(4, 0);
        c.lineTo(len * 0.9, 0);
        c.stroke();

        c.lineWidth = 1.1;
        for (let i = 1; i <= 4; i++) {
          const rx = len * (0.18 + i * 0.16);
          const span = Math.sin((i / 5) * Math.PI) * len * 0.34;
          c.beginPath();
          c.moveTo(rx, 0);
          c.quadraticCurveTo(rx + 8, -span * 0.6, rx + 14, -span);
          c.moveTo(rx, 0);
          c.quadraticCurveTo(rx + 8, span * 0.6, rx + 14, span);
          c.stroke();
        }
        // Dark cutout fenestration notches along edges
        c.fillStyle = rgba(inkColor, 0.52);
        for (let i = 1; i <= 3; i++) {
          const nx = len * (0.24 + i * 0.18);
          const edgeY = Math.sin(((nx / len) * Math.PI)) * len * 0.34;
          c.beginPath();
          c.ellipse(nx, -edgeY * 0.72, 6, 2.2, -0.5, 0, Math.PI * 2);
          c.ellipse(nx, edgeY * 0.72, 6, 2.2, 0.5, 0, Math.PI * 2);
          c.fill();
        }
      },
    },
  );
  ctx.restore();
}

function drawPaperHangingOrb(ctx, x, topY, ropeLen = 84, r = 24, opts = {}) {
  const {
    glowColor = '#f4cf84',
    glassTint = '#d8ece4',
    brassColor = '#c59958',
    inkColor = '#122224',
    withPlant = true,
  } = opts;

  const cy = topY + ropeLen + r;
  ctx.save();
  // Suspension brass chain/cord
  ctx.strokeStyle = rgba(brassColor, 0.8);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(x, topY + ropeLen);
  ctx.stroke();

  // Warm atmospheric halo behind glass orb
  const halo = ctx.createRadialGradient(x, cy, r * 0.15, x, cy, r * 2.4);
  halo.addColorStop(0, rgba(glowColor, 0.42));
  halo.addColorStop(0.5, rgba(glowColor, 0.12));
  halo.addColorStop(1, rgba(glowColor, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, cy, r * 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Glass terrarium orb
  paintCutPaper(
    ctx,
    (c) => {
      c.arc(x, cy, r, 0, Math.PI * 2);
    },
    {
      fill: glassTint,
      fillBottom: mixHex(glassTint, '#3f6c64', 0.45),
      bevelLight: '#ffffff',
      inkColor: brassColor,
      inkWidth: 1.8,
      shadowBlur: 10,
      grainAlpha: 0.18,
      extraInside: (c) => {
        if (withPlant) {
          // Soil mound + tiny fern sprout inside terrarium
          c.fillStyle = '#5c4230';
          c.beginPath();
          c.arc(x, cy + r * 0.9, r * 0.82, Math.PI * 1.1, Math.PI * 1.9);
          c.fill();
          c.fillStyle = '#4a856b';
          c.beginPath();
          c.ellipse(x - 5, cy + 2, 7, 3.2, -0.7, 0, Math.PI * 2);
          c.ellipse(x + 5, cy + 1, 7, 3.2, 0.65, 0, Math.PI * 2);
          c.ellipse(x, cy - 3, 4, 8, 0, 0, Math.PI * 2);
          c.fill();
        }
        // Brass meridian rib & curved glass specular highlight
        c.strokeStyle = rgba('#ffffff', 0.65);
        c.lineWidth = 2.0;
        c.beginPath();
        c.arc(x, cy, r * 0.72, Math.PI * 1.12, Math.PI * 1.48);
        c.stroke();
      },
    },
  );

  // Brass top cap ring
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(x - 7, topY + ropeLen - 3, 14, 7, 2);
    },
    {
      fill: brassColor,
      fillBottom: '#8a6432',
      inkColor,
      inkWidth: 1.0,
      shadowBlur: 4,
    },
  );
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 7. TWILIGHT PAGODA SPIRE & DRIFTING SKY-LANTERN
// ---------------------------------------------------------------------------
function drawPaperPagoda(ctx, cx, baseY, scale = 1, opts = {}) {
  const {
    bodyFill = '#3b253e',
    bodyBottom = '#241629',
    roofFill = '#2a182f',
    eaveLight = '#df9467',
    windowGlow = '#ffcf7d',
    inkColor = '#120a16',
  } = opts;

  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  const tiers = [
    { y: 0, w: 62, h: 32, roofW: 84 },
    { y: -32, w: 48, h: 28, roofW: 68 },
    { y: -60, w: 34, h: 24, roofW: 52 },
  ];

  for (const t of tiers) {
    // Wall tier with warm shoji windows
    paintCutPaper(
      ctx,
      (c) => {
        c.rect(-t.w * 0.5, t.y - t.h, t.w, t.h);
      },
      {
        fill: bodyFill,
        fillBottom: bodyBottom,
        inkColor,
        inkWidth: 1.1,
        shadowBlur: 8,
        grainAlpha: 0.25,
        extraInside: (c) => {
          c.save();
          c.shadowColor = windowGlow;
          c.shadowBlur = 8;
          c.fillStyle = windowGlow;
          const wins = 3;
          for (let i = 0; i < wins; i++) {
            const wx = lerp(-t.w * 0.3, t.w * 0.3, i / (wins - 1));
            c.fillRect(wx - 3.5, t.y - t.h * 0.72, 7, t.h * 0.45);
          }
          c.restore();
        },
      },
    );

    // Curved upturned Ghibli pagoda eaves
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-t.roofW * 0.5, t.y - t.h + 3);
        c.quadraticCurveTo(-t.roofW * 0.22, t.y - t.h - 4, 0, t.y - t.h - 15);
        c.quadraticCurveTo(t.roofW * 0.22, t.y - t.h - 4, t.roofW * 0.5, t.y - t.h + 3);
        c.quadraticCurveTo(0, t.y - t.h + 6, -t.roofW * 0.5, t.y - t.h + 3);
        c.closePath();
      },
      {
        fill: roofFill,
        fillBottom: bodyBottom,
        bevelLight: eaveLight,
        bevelWidth: 1.5,
        inkColor,
        inkWidth: 1.1,
        shadowBlur: 7,
      },
    );
  }

  // Finial spire
  ctx.strokeStyle = eaveLight;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(0, -116);
  ctx.stroke();

  ctx.restore();
}

function drawPaperSkyLantern(ctx, cx, cy, scale = 1, glowAlpha = 0.42) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const halo = ctx.createRadialGradient(0, 2, 2, 0, 2, 26);
  halo.addColorStop(0, \`rgba(255, 206, 118, \${glowAlpha})\`);
  halo.addColorStop(0.55, \`rgba(240, 148, 78, \${glowAlpha * 0.35})\`);
  halo.addColorStop(1, 'rgba(240, 148, 78, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 2, 26, 0, Math.PI * 2);
  ctx.fill();

  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-7, -10);
      c.quadraticCurveTo(0, -13, 7, -10);
      c.quadraticCurveTo(10, 0, 5.5, 10);
      c.lineTo(-5.5, 10);
      c.quadraticCurveTo(-10, 0, -7, -10);
      c.closePath();
    },
    {
      fill: '#fff2be',
      fillBottom: '#e59a4a',
      inkColor: 'rgba(64, 30, 22, 0.55)',
      inkWidth: 0.9,
      shadowBlur: 4,
      grainAlpha: 0.18,
    },
  );
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 8. CRAFTSMAN TIMBER BOOKSHELF BAY (Books, Scrolls, Candle Sconce)
// ---------------------------------------------------------------------------
function drawPaperBookshelfBay(ctx, x, y, w, h, seed = 401) {
  const rng = createRng(seed);
  const shelfCount = 4;
  const bookPalette = ['#8f4134', '#4d6f62', '#b88644', '#56647a', '#a65d42', '#7d6146', '#694a59'];

  // Recessed dark timber alcove cavity
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(x, y, w, h, [w * 0.5, w * 0.5, 4, 4]);
    },
    {
      fill: '#1e1412',
      fillBottom: '#130c0b',
      bevelLight: '#9e7348',
      bevelWidth: 1.6,
      inkColor: '#0c0706',
      inkWidth: 1.5,
      shadowBlur: 12,
      grainAlpha: 0.25,
      extraInside: (c) => {
        for (let s = 1; s <= shelfCount; s++) {
          const sy = y + (h * (s + 0.15)) / (shelfCount + 0.45);
          // Populate shelf with cut-paper book spines & scroll rolls
          let bx = x + 12;
          while (bx < x + w - 22) {
            const bw = 9 + rng() * 10;
            const bh = 28 + rng() * 24;
            const tilt = rng() < 0.16 ? (rng() - 0.5) * 0.18 : 0;
            const col = bookPalette[Math.floor(rng() * bookPalette.length)];
            c.save();
            c.translate(bx + bw * 0.5, sy);
            c.rotate(tilt);
            c.fillStyle = col;
            c.fillRect(-bw * 0.5, -bh, bw, bh);
            c.strokeStyle = 'rgba(18, 10, 8, 0.55)';
            c.lineWidth = 0.9;
            c.strokeRect(-bw * 0.5, -bh, bw, bh);
            // Tiny gold foil spine band
            c.fillStyle = 'rgba(244, 206, 132, 0.52)';
            c.fillRect(-bw * 0.5 + 1.5, -bh + 5, bw - 3, 2);
            c.fillRect(-bw * 0.5 + 1.5, -10, bw - 3, 1.5);
            c.restore();
            bx += bw + 1.5 + (rng() < 0.15 ? 8 : 0);
          }

          // Warm oak shelf board casting drop shadow
          c.save();
          c.shadowColor = 'rgba(6, 3, 2, 0.6)';
          c.shadowBlur = 7;
          c.shadowOffsetY = 4;
          c.fillStyle = '#5c3f2e';
          c.fillRect(x - 4, sy, w + 8, 8);
          c.fillStyle = 'rgba(222, 174, 114, 0.35)';
          c.fillRect(x - 4, sy, w + 8, 1.5);
          c.restore();
        }
      },
    },
  );
}

function drawPaperCandleSconce(ctx, cx, cy) {
  ctx.save();
  // Warm radial candlelight glow halo
  const halo = ctx.createRadialGradient(cx, cy - 22, 4, cx, cy - 22, 92);
  halo.addColorStop(0, 'rgba(255, 214, 126, 0.55)');
  halo.addColorStop(0.45, 'rgba(232, 152, 74, 0.18)');
  halo.addColorStop(1, 'rgba(232, 152, 74, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy - 22, 92, 0, Math.PI * 2);
  ctx.fill();

  // Brass wall bracket & drip cup
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(cx - 12, cy, 24, 6, 3);
      c.roundRect(cx - 4, cy + 5, 8, 18, 2);
    },
    {
      fill: '#c89a5a',
      fillBottom: '#825d2c',
      bevelLight: '#f6dfa4',
      inkColor: '#160d09',
      inkWidth: 1.1,
      shadowBlur: 6,
    },
  );

  // Beeswax cream candle
  paintCutPaper(
    ctx,
    (c) => {
      c.roundRect(cx - 5, cy - 20, 10, 21, 2);
    },
    {
      fill: '#fbf3de',
      fillBottom: '#d9c6a2',
      inkColor: '#2a1d14',
      inkWidth: 0.9,
      shadowBlur: 4,
    },
  );

  // Teardrop candle flame
  ctx.fillStyle = '#ffe998';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 34);
  ctx.quadraticCurveTo(cx + 5.5, cy - 25, cx, cy - 21);
  ctx.quadraticCurveTo(cx - 5.5, cy - 25, cx, cy - 34);
  ctx.fill();
  ctx.fillStyle = '#fffef2';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 25, 1.8, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 9. CELESTIAL OBSERVATORY DOME & BRASS ARMILLARY SPHERE
// ---------------------------------------------------------------------------
function drawPaperObservatoryDome(ctx, cx, baseY, r = 48, opts = {}) {
  const {
    wallFill = '#223654',
    wallBottom = '#132138',
    domeFill = '#2c4466',
    domeBottom = '#182a45',
    bevelLight = '#9abae0',
    windowGlow = '#fad07a',
    inkColor = '#070e1a',
  } = opts;

  ctx.save();
  // Drum tower base
  paintCutPaper(
    ctx,
    (c) => {
      c.rect(cx - r * 0.88, baseY - r * 0.85, r * 1.76, r * 0.85);
    },
    {
      fill: wallFill,
      fillBottom: wallBottom,
      bevelLight,
      inkColor,
      inkWidth: 1.2,
      shadowBlur: 10,
      extraInside: (c) => {
        // Warm arched observatory tower windows
        c.save();
        c.shadowColor = windowGlow;
        c.shadowBlur = 7;
        c.fillStyle = windowGlow;
        for (let i = -1; i <= 1; i++) {
          c.beginPath();
          c.roundRect(cx + i * r * 0.45 - 3.5, baseY - r * 0.56, 7, 13, [3.5, 3.5, 0, 0]);
          c.fill();
        }
        c.restore();
      },
    },
  );

  // Hemispherical observatory dome with viewing slit
  paintCutPaper(
    ctx,
    (c) => {
      c.arc(cx, baseY - r * 0.82, r * 0.94, Math.PI, 0, false);
      c.closePath();
    },
    {
      fill: domeFill,
      fillBottom: domeBottom,
      bevelLight,
      bevelWidth: 1.8,
      inkColor,
      inkWidth: 1.25,
      shadowBlur: 10,
      extraInside: (c) => {
        // Telescope slit rib
        c.strokeStyle = rgba(bevelLight, 0.45);
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(cx - r * 0.14, baseY - r * 0.82);
        c.quadraticCurveTo(cx - r * 0.08, baseY - r * 1.74, cx + r * 0.04, baseY - r * 1.76);
        c.stroke();
        c.fillStyle = '#0c1626';
        c.beginPath();
        c.roundRect(cx - r * 0.08, baseY - r * 1.66, r * 0.16, r * 0.84, 4);
        c.fill();
      },
    },
  );
  ctx.restore();
}

function drawPaperArmillarySphere(ctx, cx, baseY, r = 24) {
  ctx.save();
  // Pedestal base
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(cx - 14, baseY);
      c.lineTo(cx - 8, baseY - 16);
      c.lineTo(cx + 8, baseY - 16);
      c.lineTo(cx + 14, baseY);
      c.closePath();
    },
    {
      fill: '#3c5678',
      fillBottom: '#1f334f',
      bevelLight: '#a9c7e6',
      inkColor: '#09111f',
      inkWidth: 1.1,
      shadowBlur: 6,
    },
  );

  const cy = baseY - 16 - r;
  ctx.strokeStyle = '#d8a65a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#f2cf88';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.36, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.42, r, -0.35, 0, Math.PI * 2);
  ctx.stroke();

  // Central golden celestial core
  ctx.fillStyle = '#f7d17a';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
`;
