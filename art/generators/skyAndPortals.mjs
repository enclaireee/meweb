/**
 * Pure-Code Procedural Generators: Sky Elements, Lanterns, Origami Flock,
 * Forest Portals, Cavern Curtains, Dusk Veranda Eaves & Night Alpine Cliffs.
 */

export const SKY_AND_PORTALS_CLIENT_SOURCE = /* js */ `
function drawCloudCluster(ctx, cx, cy, puffs, opts = {}) {
  const {
    fill = '#fbf5e8',
    fillBottom = '#e4d5ba',
    inkColor = '#28363e',
    shadowBlur = 12,
    seed = 301,
  } = opts;

  const traceCloud = (c) => {
    // Smooth continuous scalloped upper cumulus silhouette + flat-tucked paper base
    const minX = Math.min(...puffs.map(p => cx + p.dx - p.r));
    const maxX = Math.max(...puffs.map(p => cx + p.dx + p.r));
    const baseY = cy + Math.max(...puffs.map(p => p.dy + p.r * 0.36));

    c.moveTo(minX + 14, baseY);
    c.quadraticCurveTo(minX - 6, baseY, minX + 2, baseY - 18);
    // Trace upper arcs around puffs left to right
    const sorted = [...puffs].sort((a, b) => a.dx - b.dx);
    for (let i = 0; i < sorted.length; i++) {
      const p = sorted[i];
      const px = cx + p.dx;
      const py = cy + p.dy;
      const startA = i === 0 ? Math.PI * 0.92 : Math.PI * 1.18;
      const endA = i === sorted.length - 1 ? Math.PI * 0.08 : -Math.PI * 0.16;
      c.arc(px, py, p.r, startA, endA, false);
    }
    c.quadraticCurveTo(maxX + 6, baseY, maxX - 14, baseY);
    // Gently scalloped flat bottom paper cut
    const steps = 6;
    for (let i = steps - 1; i >= 0; i--) {
      const x1 = lerp(minX + 14, maxX - 14, i / steps);
      const x0 = lerp(minX + 14, maxX - 14, (i + 1) / steps);
      c.quadraticCurveTo((x0 + x1) * 0.5, baseY + (i % 2 === 0 ? 5 : -2), x1, baseY);
    }
    c.closePath();
  };

  paintCutPaper(ctx, traceCloud, {
    fill,
    fillBottom,
    bevelLight: '#fffdf7',
    bevelWidth: 2.0,
    shadowColor: 'rgba(18, 38, 52, 0.28)',
    shadowBlur,
    shadowOffsetX: 2,
    shadowOffsetY: 6,
    inkColor,
    inkWidth: 1.45,
    grainAlpha: 0.42,
    extraInside: (c) => {
      // Soft warm shadow crescent along lower belly + delicate pen engraving lines
      const maxR = Math.max(...puffs.map(p => p.r));
      const bellyY = cy + maxR * 0.28;
      const belly = (bc) => {
        bc.rect(0, bellyY, ctx.canvas.width, ctx.canvas.height - bellyY);
      };
      c.save();
      c.fillStyle = rgba('#bfa782', 0.26);
      c.fillRect(0, bellyY, ctx.canvas.width, ctx.canvas.height);
      c.restore();

      hatchClipped(
        c,
        belly,
        { x: cx - 260, y: bellyY, w: 520, h: 120 },
        { color: '#5c4b36', alpha: 0.22, spacing: 5.5, angleDeg: -38, lineWidth: 0.85, seed },
      );

      // Subtle inner puff fold arcs
      for (let i = 1; i < puffs.length - 1; i++) {
        const p = puffs[i];
        c.save();
        c.strokeStyle = rgba(inkColor, 0.28);
        c.lineWidth = 1.1;
        c.beginPath();
        c.arc(cx + p.dx, cy + p.dy, p.r * 0.72, Math.PI * 1.12, Math.PI * 1.72);
        c.stroke();
        c.restore();
      }
    },
  });
}

REGISTRY['sun-cloud-left'] = {
  width: 640,
  height: 464,
  transparent: true,
  prompt: 'Pure-code 300gsm cut-paper marigold kirigami sun with faceted creased rays tucked behind layered scalloped cream cotton paper clouds and fine pen hatching.',
  draw(ctx, W, H) {
    const sunX = W * 0.38;
    const sunY = H * 0.40;
    const rInner = 84;
    const rOuter = 152;
    const rays = 14;
    const ink = '#3c2a17';

    // 1. Folded Marigold Kirigami Rays (each ray split into sunlit/shaded origami facets)
    for (let i = 0; i < rays; i++) {
      const aMid = (i / rays) * Math.PI * 2 - Math.PI * 0.5;
      const spread = (Math.PI / rays) * 0.58;
      const len = i % 2 === 0 ? rOuter : rOuter * 0.86;
      const bx0 = sunX + Math.cos(aMid - spread) * (rInner - 8);
      const by0 = sunY + Math.sin(aMid - spread) * (rInner - 8);
      const bx1 = sunX + Math.cos(aMid + spread) * (rInner - 8);
      const by1 = sunY + Math.sin(aMid + spread) * (rInner - 8);
      const tx = sunX + Math.cos(aMid) * len;
      const ty = sunY + Math.sin(aMid) * len;

      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(bx0, by0);
          c.lineTo(tx, ty);
          c.lineTo(bx1, by1);
          c.closePath();
        },
        {
          fill: '#f7c95c',
          fillBottom: '#df9d3a',
          bevelLight: '#fff3c4',
          bevelWidth: 1.4,
          shadowColor: 'rgba(30, 22, 12, 0.25)',
          shadowBlur: 7,
          shadowOffsetX: 2,
          shadowOffsetY: 4,
          inkColor: ink,
          inkWidth: 1.3,
          extraInside: (c) => {
            // Shaded half of the folded origami ray
            c.fillStyle = rgba('#c47d24', 0.34);
            c.beginPath();
            c.moveTo(sunX + Math.cos(aMid) * (rInner - 8), sunY + Math.sin(aMid) * (rInner - 8));
            c.lineTo(tx, ty);
            c.lineTo(bx1, by1);
            c.closePath();
            c.fill();
            c.strokeStyle = rgba(ink, 0.45);
            c.lineWidth = 0.85;
            c.beginPath();
            c.moveTo(sunX + Math.cos(aMid) * (rInner - 6), sunY + Math.sin(aMid) * (rInner - 6));
            c.lineTo(tx, ty);
            c.stroke();
          },
        },
      );
    }

    // 2. Central 300gsm Sun Disc with embossed inner ring
    paintCutPaper(
      ctx,
      (c) => {
        c.arc(sunX, sunY, rInner, 0, Math.PI * 2);
      },
      {
        fill: '#fad067',
        fillBottom: '#e59d3a',
        bevelLight: '#fff6d4',
        bevelWidth: 2.2,
        shadowColor: 'rgba(30, 22, 12, 0.32)',
        shadowBlur: 12,
        shadowOffsetX: 3,
        shadowOffsetY: 6,
        inkColor: ink,
        inkWidth: 1.5,
        extraInside: (c) => {
          c.strokeStyle = rgba('#9c5f18', 0.38);
          c.lineWidth = 1.1;
          c.beginPath();
          c.arc(sunX, sunY, rInner * 0.78, 0, Math.PI * 2);
          c.stroke();
        },
      },
    );

    // 3. Back secondary cloud layer peeking right
    drawCloudCluster(
      ctx,
      W * 0.56,
      H * 0.58,
      [
        { dx: -115, dy: 26, r: 54 },
        { dx: -40, dy: -22, r: 74 },
        { dx: 48, dy: -10, r: 66 },
        { dx: 120, dy: 24, r: 50 },
      ],
      { fill: '#f3e9d6', fillBottom: '#dcc9a8', shadowBlur: 14, seed: 311 },
    );

    // 4. Foreground sunlit cotton cloud cradling the sun
    drawCloudCluster(
      ctx,
      W * 0.52,
      H * 0.66,
      [
        { dx: -158, dy: 26, r: 56 },
        { dx: -80, dy: -12, r: 72 },
        { dx: 8, dy: -36, r: 86 },
        { dx: 96, dy: -4, r: 68 },
        { dx: 168, dy: 26, r: 48 },
      ],
      { fill: '#fdf7ec', fillBottom: '#e5d6ba', shadowBlur: 16, seed: 319 },
    );
  },
};

REGISTRY['cloud-right-top'] = {
  width: 552,
  height: 272,
  transparent: true,
  prompt: 'Pure-code 300gsm stacked cut-paper cream cumulus cloud with crisp sunlit upper bevel and subtle architectural underside pen hatching.',
  draw(ctx, W, H) {
    drawCloudCluster(
      ctx,
      W * 0.5,
      H * 0.56,
      [
        { dx: -145, dy: 26, r: 46 },
        { dx: -72, dy: -8, r: 62 },
        { dx: 12, dy: -28, r: 76 },
        { dx: 98, dy: 0, r: 56 },
        { dx: 162, dy: 28, r: 40 },
      ],
      { fill: '#fcf6ea', fillBottom: '#e3d3b7', shadowBlur: 13, seed: 331 },
    );
  },
};

REGISTRY['cloud-right-bottom'] = {
  width: 515,
  height: 262,
  transparent: true,
  prompt: 'Pure-code 300gsm compact cut-paper cream cotton cloud with scalloped silhouette, sunlit bevel edge, and delicate underside hatching.',
  draw(ctx, W, H) {
    drawCloudCluster(
      ctx,
      W * 0.5,
      H * 0.58,
      [
        { dx: -122, dy: 24, r: 42 },
        { dx: -44, dy: -16, r: 66 },
        { dx: 42, dy: -4, r: 58 },
        { dx: 118, dy: 24, r: 40 },
      ],
      { fill: '#faf3e5', fillBottom: '#dfd0b4', shadowBlur: 12, seed: 347 },
    );
  },
};

REGISTRY['layer-crescent-moon'] = {
  width: 220,
  height: 220,
  transparent: true,
  prompt: 'Pure-code 300gsm cut-paper golden-ochre crescent moon with crisp sunlit bevel core edge, fine embossed craters, and subtle architectural ink contour.',
  draw(ctx, W, H) {
    const cx = W * 0.48;
    const cy = H * 0.52;
    const R = 76;
    const ox = cx + 38;
    const oy = cy - 22;
    const rCut = 58;

    const d = Math.hypot(ox - cx, oy - cy);
    const a = (R * R - rCut * rCut + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, R * R - a * a));
    const xm = cx + (a * (ox - cx)) / d;
    const ym = cy + (a * (oy - cy)) / d;
    const ix1 = xm + (h * (oy - cy)) / d;
    const iy1 = ym - (h * (ox - cx)) / d;
    const ix2 = xm - (h * (oy - cy)) / d;
    const iy2 = ym + (h * (ox - cx)) / d;

    const aOuter1 = Math.atan2(iy1 - cy, ix1 - cx);
    const aOuter2 = Math.atan2(iy2 - cy, ix2 - cx);
    const aInner1 = Math.atan2(iy1 - oy, ix1 - ox);
    const aInner2 = Math.atan2(iy2 - oy, ix2 - ox);

    const traceMoon = (c) => {
      c.arc(cx, cy, R, aOuter1, aOuter2, false);
      c.arc(ox, oy, rCut, aInner2, aInner1, true);
      c.closePath();
    };

    paintCutPaper(ctx, traceMoon, {
      fill: '#f5c766',
      fillBottom: '#da973c',
      bevelLight: '#fff4cc',
      bevelWidth: 2.0,
      shadowColor: 'rgba(6, 12, 22, 0.48)',
      shadowBlur: 14,
      shadowOffsetX: 3,
      shadowOffsetY: 6,
      inkColor: '#5c3c16',
      inkWidth: 1.5,
      grainAlpha: 0.36,
      extraInside: (c) => {
        const craters = [
          [cx - 34, cy + 16, 10],
          [cx - 10, cy + 44, 7],
          [cx - 42, cy - 16, 6],
        ];
        for (const [mx, my, mr] of craters) {
          c.strokeStyle = rgba('#8f591c', 0.34);
          c.lineWidth = 1.1;
          c.beginPath();
          c.arc(mx, my, mr, 0, Math.PI * 2);
          c.stroke();
          c.strokeStyle = rgba('#fff5d0', 0.48);
          c.beginPath();
          c.arc(mx - 0.8, my - 0.8, mr, Math.PI * 0.9, Math.PI * 1.8);
          c.stroke();
        }
      },
    });
  },
};

REGISTRY['lantern-cutout'] = {
  width: 180,
  height: 260,
  transparent: true,
  prompt: 'Pure-code pleated 300gsm origami washi paper lantern with backlit warm amber core glow, lacquered timber caps, brass hanging ring, and silk tassel.',
  draw(ctx, W, H) {
    const cx = W * 0.5;
    const topCapY = 44;
    const botCapY = 178;
    const bodyCy = (topCapY + botCapY) * 0.5;
    const rx = 56;
    const ry = 68;
    const ink = '#2d1c16';

    ctx.strokeStyle = '#d9a45b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, topCapY - 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, topCapY - 8, 7, 0, Math.PI * 2);
    ctx.stroke();

    const tasselTop = botCapY + 12;
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(cx - 5, tasselTop);
        c.lineTo(cx + 5, tasselTop);
        c.lineTo(cx + 12, tasselTop + 48);
        c.lineTo(cx + 4, tasselTop + 42);
        c.lineTo(cx, tasselTop + 54);
        c.lineTo(cx - 4, tasselTop + 42);
        c.lineTo(cx - 12, tasselTop + 48);
        c.closePath();
      },
      {
        fill: '#d97a44',
        fillBottom: '#9e4726',
        inkColor: ink,
        inkWidth: 1.2,
        shadowBlur: 6,
      },
    );

    paintCutPaper(
      ctx,
      (c) => {
        c.ellipse(cx, bodyCy, rx, ry, 0, 0, Math.PI * 2);
      },
      {
        fill: '#f7c56b',
        fillBottom: '#d7843c',
        bevelLight: '#fff6d8',
        bevelWidth: 2.0,
        shadowColor: 'rgba(18, 10, 20, 0.45)',
        shadowBlur: 14,
        inkColor: ink,
        inkWidth: 1.6,
        grainAlpha: 0.34,
        extraInside: (c) => {
          const glow = c.createRadialGradient(cx, bodyCy - 4, 4, cx, bodyCy, rx * 1.1);
          glow.addColorStop(0, 'rgba(255, 250, 224, 0.92)');
          glow.addColorStop(0.55, 'rgba(247, 197, 107, 0.35)');
          glow.addColorStop(1, 'rgba(148, 66, 28, 0.38)');
          c.fillStyle = glow;
          c.fillRect(0, 0, W, H);

          const ribs = [-0.72, -0.44, -0.18, 0.18, 0.44, 0.72];
          for (const rf of ribs) {
            c.strokeStyle = rgba(ink, 0.42);
            c.lineWidth = 1.15;
            c.beginPath();
            c.ellipse(cx, bodyCy, Math.abs(rf) * rx, ry, 0, rf < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, rf < 0 ? Math.PI * 1.5 : Math.PI * 0.5);
            c.stroke();
          }

          for (let hIdx = 1; hIdx <= 5; hIdx++) {
            const hy = lerp(topCapY + 8, botCapY - 8, hIdx / 6);
            c.strokeStyle = rgba('#7c4018', 0.28);
            c.lineWidth = 0.9;
            c.beginPath();
            c.moveTo(cx - rx, hy);
            c.quadraticCurveTo(cx, hy + 6, cx + rx, hy);
            c.stroke();
          }
        },
      },
    );

    for (const [cyCap, wCap] of [
      [topCapY, 56],
      [botCapY, 48],
    ]) {
      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(cx - wCap * 0.5, cyCap - 7, wCap, 15, 3);
        },
        {
          fill: '#463038',
          fillBottom: '#261820',
          bevelLight: '#c49a6c',
          bevelWidth: 1.2,
          inkColor: '#160d12',
          inkWidth: 1.3,
          shadowBlur: 5,
        },
      );
    }
  },
};

REGISTRY['layer-origami-birds'] = {
  width: 560,
  height: 260,
  transparent: true,
  prompt: 'Pure-code trio of folded 300gsm ivory cotton origami swallows gliding across sunlit air with crisp fold creases and warm ochre beaks.',
  draw(ctx, W, H) {
    drawOrigamiBird(ctx, W * 0.24, H * 0.66, 1.55, -14);
    drawOrigamiBird(ctx, W * 0.56, H * 0.34, 1.38, -9);
    drawOrigamiBird(ctx, W * 0.80, H * 0.56, 1.05, -16);
  },
};

/**
 * Shared generator for left/right curved deep-pine cut-paper forest archway portals.
 * Hugs the outer margins cleanly (leaves generous sky clearing for Hero title & sun)
 * with lush layered overhanging pine boughs, folded conifers, and curved stone sill.
 */
function renderPinePortalHalf(ctx, W, H, side) {
  const isRight = side === 'right';
  ctx.save();
  if (isRight) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }

  // Upper overhanging cut-paper botanical pine bough cluster (hugs top-left corner, never touches title!)
  const topBoughs = [
    [W * 0.42, -8, 175, 0.46, 0.16, '#3b6260', '#86aca6', 38],
    [W * 0.34, 24, 190, 0.72, 0.20, '#2e5152', '#7aa19d', 36],
    [W * 0.28, 72, 165, 1.06, 0.18, '#264648', '#6b9290', 34],
    [W * 0.52, -12, 145, 0.28, 0.14, '#446d6a', '#93b9b2', 32],
    [W * 0.20, 140, 145, 1.24, 0.16, '#1f3b3f', '#5d8382', 30],
  ];
  for (const [fx, fy, flen, fang, fcurv, col, bev, mLen] of topBoughs) {
    drawCutPaperFern(ctx, fx, fy, flen, fang, {
      fill: col,
      inkColor: '#0e1f22',
      bevelLight: bev,
      leafPairs: 8,
      maxLeafLen: mLen,
      curve: fcurv,
      shadowBlur: 12,
    });
  }

  // Slim curved outer woodland trunk & bough framing strip
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-20, -20);
      c.lineTo(W * 0.54, -20);
      c.bezierCurveTo(W * 0.46, H * 0.08, W * 0.32, H * 0.18, W * 0.24, H * 0.36);
      c.bezierCurveTo(W * 0.18, H * 0.54, W * 0.22, H * 0.76, W * 0.56, H * 0.94);
      c.quadraticCurveTo(W * 0.68, H * 0.99, W * 0.74, H + 20);
      c.lineTo(-20, H + 20);
      c.closePath();
    },
    {
      fill: '#234144',
      fillBottom: '#14292d',
      bevelLight: '#699290',
      bevelWidth: 1.8,
      shadowBlur: 18,
      shadowOffsetX: 6,
      shadowOffsetY: 8,
      inkColor: '#0b181c',
      inkWidth: 1.45,
    },
  );

  // Sculpted conifers tucked along the lower outer flank
  drawCutPaperPine(ctx, W * 0.34, H * 0.98, 250, 108, {
    fill: '#335959',
    inkColor: '#0e1f22',
    tiers: 6,
    seed: isRight ? 812 : 712,
  });
  drawCutPaperPine(ctx, W * 0.16, H * 1.0, 320, 134, {
    fill: '#224043',
    inkColor: '#0b181c',
    tiers: 7,
    seed: isRight ? 824 : 724,
  });
  drawCutPaperPine(ctx, W * 0.48, H * 1.02, 175, 86, {
    fill: '#2b4d4f',
    inkColor: '#0c1b1e',
    tiers: 5,
    seed: isRight ? 836 : 736,
  });

  // Lower botanical fern spray reaching gently from the bottom corner
  drawCutPaperFern(ctx, W * 0.12, H * 0.96, 175, -0.74, {
    fill: '#2f5354',
    inkColor: '#0c1b1e',
    bevelLight: '#7ea6a2',
    leafPairs: 8,
    maxLeafLen: 32,
    curve: 0.24,
  });

  ctx.restore();
}

REGISTRY['portal-pine-left'] = {
  width: 720,
  height: 810,
  transparent: true,
  prompt: 'Pure-code left half of a deep-pine cut-paper forest archway with overhanging pine boughs, folded conifers, fern fronds, and curved lower stone sill.',
  draw(ctx, W, H) {
    renderPinePortalHalf(ctx, W, H, 'left');
  },
};

REGISTRY['portal-pine-right'] = {
  width: 720,
  height: 810,
  transparent: true,
  prompt: 'Pure-code right half of a deep-pine cut-paper forest archway with overhanging pine boughs, folded conifers, fern fronds, and curved lower stone sill.',
  draw(ctx, W, H) {
    renderPinePortalHalf(ctx, W, H, 'right');
  },
};

function renderCavernCurtain(ctx, W, H, side) {
  const isRight = side === 'right';
  ctx.save();
  if (isRight) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }

  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-20, -20);
      c.lineTo(W * 0.88, -20);
      c.bezierCurveTo(W * 0.78, H * 0.16, W * 0.56, H * 0.30, W * 0.44, H * 0.48);
      c.bezierCurveTo(W * 0.34, H * 0.64, W * 0.52, H * 0.82, W * 0.84, H + 20);
      c.lineTo(-20, H + 20);
      c.closePath();
    },
    {
      fill: '#2b4b4e',
      fillBottom: '#1c3539',
      bevelLight: '#739b99',
      bevelWidth: 1.8,
      shadowBlur: 18,
      shadowOffsetX: 6,
      shadowOffsetY: 6,
      inkColor: '#0e1e22',
      inkWidth: 1.4,
    },
  );

  drawCutPaperFern(ctx, W * 0.38, H * 0.08, 170, 0.58, {
    fill: '#3a6160',
    inkColor: '#0d1d21',
    bevelLight: '#8ab1ac',
    leafPairs: 9,
    maxLeafLen: 34,
    curve: 0.25,
  });
  drawCutPaperFern(ctx, W * 0.26, H * 0.22, 155, 0.88, {
    fill: '#2d5052',
    inkColor: '#0c1b1e',
    bevelLight: '#779e9b',
    leafPairs: 8,
    maxLeafLen: 30,
    curve: 0.2,
  });
  drawCutPaperFern(ctx, W * 0.22, H * 0.88, 210, -0.75, {
    fill: '#3d6664',
    inkColor: '#0f2024',
    bevelLight: '#91b8b2',
    leafPairs: 10,
    maxLeafLen: 36,
    curve: 0.22,
  });
  drawCutPaperFern(ctx, W * 0.42, H * 0.96, 175, -0.52, {
    fill: '#2e5254',
    inkColor: '#0c1a1e',
    bevelLight: '#79a09c',
    leafPairs: 8,
    maxLeafLen: 32,
    curve: 0.18,
  });

  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-20, -20);
      c.lineTo(W * 0.58, -20);
      c.bezierCurveTo(W * 0.44, H * 0.18, W * 0.28, H * 0.36, W * 0.24, H * 0.56);
      c.bezierCurveTo(W * 0.22, H * 0.72, W * 0.34, H * 0.86, W * 0.56, H + 20);
      c.lineTo(-20, H + 20);
      c.closePath();
    },
    {
      fill: '#1b3337',
      fillBottom: '#112327',
      bevelLight: '#5a8080',
      bevelWidth: 1.6,
      shadowBlur: 16,
      shadowOffsetX: 6,
      shadowOffsetY: 5,
      inkColor: '#081417',
      inkWidth: 1.35,
    },
  );

  ctx.restore();
}

REGISTRY['cavern-curtain-left'] = {
  width: 309,
  height: 810,
  transparent: true,
  prompt: 'Pure-code left woodland cut-paper cavern theater curtain with layered dark pine rock scallops and botanical fern fronds.',
  draw(ctx, W, H) {
    renderCavernCurtain(ctx, W, H, 'left');
  },
};

REGISTRY['cavern-curtain-right'] = {
  width: 316,
  height: 810,
  transparent: true,
  prompt: 'Pure-code right woodland cut-paper cavern theater curtain with layered dark pine rock scallops and botanical fern fronds.',
  draw(ctx, W, H) {
    renderCavernCurtain(ctx, W, H, 'right');
  },
};

REGISTRY['dusk-pavilion-eaves'] = {
  width: 1440,
  height: 390,
  transparent: true,
  prompt: 'Pure-code architectural Nusantara/East-Asian curved timber veranda roof eaves in layered twilight plum and warm brass cardstock with individual scalloped roof tiles and carved bracket rafters.',
  draw(ctx, W, H) {
    const ink = '#140e19';
    // Keep the entire sculpted upturned eaves silhouette cleanly inside the visible top ~110px!
    const eaveBottomY = (x) => {
      const nx = Math.abs((x / W) * 2 - 1);
      const flare = Math.pow(Math.max(0, (nx - 0.50) / 0.50), 1.75);
      return 80 - flare * 32;
    };

    // Layer 1: Underside dark carved rafter brackets + warm brass fascia pegs
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, eaveBottomY(W) + 24);
        for (let x = W; x >= 0; x -= 24) {
          c.lineTo(x, eaveBottomY(x) + 22);
        }
        c.lineTo(-20, eaveBottomY(0) + 24);
        c.closePath();
      },
      {
        fill: '#2a1e30',
        fillBottom: '#18101d',
        bevelLight: '#76586e',
        bevelWidth: 1.4,
        shadowColor: 'rgba(10, 6, 14, 0.56)',
        shadowBlur: 18,
        shadowOffsetX: 0,
        shadowOffsetY: 9,
        inkColor: ink,
        inkWidth: 1.4,
        extraInside: (c) => {
          for (let x = 28; x < W; x += 48) {
            const by = eaveBottomY(x) + 2;
            c.fillStyle = '#3b2941';
            c.fillRect(x - 8, by, 16, 16);
            c.strokeStyle = ink;
            c.lineWidth = 1.1;
            c.strokeRect(x - 8, by, 16, 16);
            c.fillStyle = '#cfa062';
            c.fillRect(x - 4, by + 8, 8, 5);
          }
        },
      },
    );

    // Layer 2: Tiled veranda roof plane with sculpted scalloped drip edge medallions
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, eaveBottomY(W));
        for (let x = W; x >= 0; x -= 16) {
          c.lineTo(x, eaveBottomY(x));
        }
        c.lineTo(-20, eaveBottomY(0));
        c.closePath();
      },
      {
        fill: '#47394f',
        fillBottom: '#2d2233',
        bevelLight: '#99829d',
        bevelWidth: 1.7,
        shadowColor: 'rgba(10, 6, 14, 0.50)',
        shadowBlur: 14,
        shadowOffsetX: 0,
        shadowOffsetY: 7,
        inkColor: ink,
        inkWidth: 1.5,
        extraInside: (c) => {
          for (let x = -15; x <= W + 15; x += 28) {
            const nx = (x / W) * 2 - 1;
            const skew = nx * 16;
            const yBot = eaveBottomY(clamp(x, 0, W));

            const gr = c.createLinearGradient(x - 7, 0, x + 7, 0);
            gr.addColorStop(0, 'rgba(20, 14, 25, 0.52)');
            gr.addColorStop(0.42, 'rgba(154, 134, 164, 0.30)');
            gr.addColorStop(1, 'rgba(20, 14, 25, 0.44)');
            c.fillStyle = gr;
            c.beginPath();
            c.moveTo(x - 5 + skew * 0.15, 0);
            c.lineTo(x + 5 + skew * 0.15, 0);
            c.lineTo(x + 6.5, yBot);
            c.lineTo(x - 6.5, yBot);
            c.closePath();
            c.fill();

            c.strokeStyle = rgba(ink, 0.65);
            c.lineWidth = 1.05;
            c.beginPath();
            c.moveTo(x - 5 + skew * 0.15, 0);
            c.lineTo(x - 6.5, yBot);
            c.moveTo(x + 5 + skew * 0.15, 0);
            c.lineTo(x + 6.5, yBot);
            c.stroke();

            for (let row = 22; row < yBot - 8; row += 22) {
              c.strokeStyle = rgba(ink, 0.45);
              c.lineWidth = 0.95;
              c.beginPath();
              c.arc(x, row, 9, 0.15 * Math.PI, 0.85 * Math.PI);
              c.stroke();
            }

            c.fillStyle = '#5d4a64';
            c.beginPath();
            c.arc(x, yBot - 3, 7.5, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = '#d4a66a';
            c.lineWidth = 1.1;
            c.stroke();
          }
        },
      },
    );

    // Sweeping gilded brass hip-ridge trim lines
    for (const dir of [-1, 1]) {
      const xStart = dir < 0 ? W * 0.24 : W * 0.76;
      const xEnd = dir < 0 ? 16 : W - 16;
      inkPolyline(
        ctx,
        [
          [xStart, 4],
          [lerp(xStart, xEnd, 0.5), 48],
          [xEnd, eaveBottomY(xEnd) - 2],
        ],
        { color: '#d8aa6e', width: 2.6, wobble: 0.25, alpha: 0.85 },
      );
    }
  },
};

/**
 * Shared generator for Night Observatory alpine cliff & slender midnight pine framing wings.
 */
function renderNightArchHalf(ctx, W, H, side) {
  const isRight = side === 'right';
  ctx.save();
  if (isRight) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }

  // Far moonlight-rimmed alpine spire & conifers
  drawCutPaperPine(ctx, W * 0.54, H * 0.66, 260, 104, {
    fill: '#23364b',
    shadowFill: '#122030',
    bevelLight: '#7596b8',
    inkColor: '#09111c',
    tiers: 7,
    seed: isRight ? 911 : 901,
  });
  drawCutPaperPine(ctx, W * 0.30, H * 0.62, 320, 122, {
    fill: '#1b2b3e',
    shadowFill: '#0e1928',
    bevelLight: '#6889ab',
    inkColor: '#070e17',
    tiers: 8,
    seed: isRight ? 919 : 909,
  });
  drawCutPaperPine(ctx, W * 0.74, H * 0.78, 175, 76, {
    fill: '#25394f',
    shadowFill: '#142233',
    bevelLight: '#7da0c2',
    inkColor: '#09111c',
    tiers: 6,
    seed: isRight ? 927 : 917,
  });

  // Layered faceted midnight granite cliff mass at bottom-outer flank
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-20, H * 0.42);
      c.lineTo(W * 0.36, H * 0.46);
      c.lineTo(W * 0.54, H * 0.58);
      c.lineTo(W * 0.74, H * 0.72);
      c.lineTo(W * 0.86, H * 0.88);
      c.lineTo(W * 0.94, H + 20);
      c.lineTo(-20, H + 20);
      c.closePath();
    },
    {
      fill: '#26384d',
      fillBottom: '#121d2b',
      bevelLight: '#83a4c4',
      bevelWidth: 2.0,
      shadowBlur: 18,
      shadowOffsetX: 6,
      shadowOffsetY: 6,
      inkColor: '#08101a',
      inkWidth: 1.45,
      extraInside: (c) => {
        // Sharp angular alpine rock planes & vertical engraving fractures
        const facet = (fc) => {
          fc.moveTo(W * 0.36, H * 0.46);
          fc.lineTo(W * 0.24, H * 0.74);
          fc.lineTo(W * 0.48, H + 20);
          fc.lineTo(W * 0.94, H + 20);
          fc.lineTo(W * 0.74, H * 0.72);
          fc.closePath();
        };
        c.fillStyle = rgba('#0b1420', 0.46);
        c.beginPath();
        facet(c);
        c.fill();
        hatchClipped(
          c,
          facet,
          { x: W * 0.2, y: H * 0.45, w: W * 0.76, h: H * 0.56 },
          { color: '#070d16', alpha: 0.35, spacing: 6, angleDeg: -72, seed: 941 },
        );
        inkPolyline(
          c,
          [
            [W * 0.36, H * 0.46],
            [W * 0.24, H * 0.74],
            [W * 0.48, H],
          ],
          { color: '#83a4c4', width: 1.1, wobble: 0.4, alpha: 0.45 },
        );
      },
    },
  );

  // Foreground deep cliff lip
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-20, H * 0.62);
      c.lineTo(W * 0.28, H * 0.68);
      c.lineTo(W * 0.48, H * 0.84);
      c.lineTo(W * 0.62, H + 20);
      c.lineTo(-20, H + 20);
      c.closePath();
    },
    {
      fill: '#172536',
      fillBottom: '#0b1420',
      bevelLight: '#6888a8',
      bevelWidth: 1.6,
      shadowBlur: 14,
      inkColor: '#060c14',
      inkWidth: 1.4,
    },
  );

  ctx.restore();
}

REGISTRY['night-arch-left'] = {
  width: 400,
  height: 732,
  transparent: true,
  prompt: 'Pure-code left midnight alpine cut-paper cliff and tall folded conifers with moonlight bevel edges.',
  draw(ctx, W, H) {
    renderNightArchHalf(ctx, W, H, 'left');
  },
};

REGISTRY['night-arch-right'] = {
  width: 402,
  height: 732,
  transparent: true,
  prompt: 'Pure-code right midnight alpine cut-paper cliff and tall folded conifers with moonlight bevel edges.',
  draw(ctx, W, H) {
    renderNightArchHalf(ctx, W, H, 'right');
  },
};
`;
