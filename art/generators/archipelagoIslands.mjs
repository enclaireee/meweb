/**
 * Pure-Code Procedural Generators (v2 — Ghibli Craft Pass):
 * Floating Paper Archipelago Islands 2-6:
 *  - High-clearance Conservatory glass vault & vine-draped pillars
 *  - Golden Windmill Terraces
 *  - Clean Twilight Lantern Bridge canopy & stone arch
 *  - Cutaway Clockwork Scriptorium study wall (upper-center arched skylight!)
 *  - Moonlight-beveled Observatory Spire with telescope & exact lune crescent moon
 */

export const ARCHIPELAGO_ISLANDS_CLIENT_SOURCE = /* js */ `
// ---------------------------------------------------------------------------
// SCENE 2: HANGING CONSERVATORY (Vine-Draped Stone Portal Pillars & High Vault)
// ---------------------------------------------------------------------------

function registerConservatoryPillar(name, side) {
  REGISTRY[name] = {
    width: 460,
    height: 900,
    transparent: true,
    prompt: \`Sunlit cut-paper Hanging Conservatory limestone arch pillar draped in hanging ivy (\${side}).\`,
    draw(ctx, W, H) {
      const isLeft = side === 'left';
      ctx.save();
      if (!isLeft) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }

      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(-20, -20);
          c.lineTo(W * 0.90, -20);
          c.quadraticCurveTo(W * 0.44, H * 0.14, W * 0.36, H * 0.38);
          c.lineTo(W * 0.38, H + 20);
          c.lineTo(-20, H + 20);
          c.closePath();
        },
        {
          fill: '#2b4d4b',
          fillBottom: '#183133',
          bevelLight: '#8fb5ad',
          bevelWidth: 2.0,
          shadowColor: 'rgba(8, 18, 20, 0.48)',
          shadowBlur: 22,
          shadowOffsetX: 6,
          shadowOffsetY: 8,
          inkColor: '#102022',
          inkWidth: 1.5,
          grainAlpha: 0.4,
          extraInside: (c) => {
            c.strokeStyle = 'rgba(220, 236, 230, 0.15)';
            c.lineWidth = 1.1;
            for (let y = 80; y < H; y += 72) {
              c.beginPath();
              c.moveTo(0, y);
              c.lineTo(W * 0.4, y);
              c.stroke();
            }
          },
        },
      );

      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(-10, H * 0.34, W * 0.44, 24, 4);
        },
        {
          fill: '#e6d8be',
          fillBottom: '#bda888',
          inkColor: '#1b292b',
          inkWidth: 1.25,
          shadowBlur: 10,
        },
      );

      drawCutPaperFern(ctx, W * 0.34, H * 0.16, 210, 0.82, {
        fill: '#487867',
        inkColor: '#132624',
        bevelLight: '#a0c8b4',
        leafPairs: 9,
        maxLeafLen: 40,
        curve: 0.28,
      });
      drawCutPaperFern(ctx, W * 0.28, H * 0.44, 175, 0.65, {
        fill: '#3b6658',
        inkColor: '#112221',
        bevelLight: '#8eb8a4',
        leafPairs: 8,
        maxLeafLen: 34,
        curve: 0.22,
      });
      drawCutPaperFern(ctx, W * 0.26, H * 0.78, 195, -0.45, {
        fill: '#52836f',
        inkColor: '#132624',
        bevelLight: '#aad0bc',
        leafPairs: 9,
        maxLeafLen: 36,
        curve: -0.18,
      });

      ctx.restore();
    },
  };
}

registerConservatoryPillar('arch-conservatory-left', 'left');
registerConservatoryPillar('arch-conservatory-right', 'right');

REGISTRY['arch-conservatory-vault'] = {
  width: 1440,
  height: 220,
  transparent: true,
  prompt: 'High-clearance arched conservatory glasshouse beam with hanging botanical ivy strictly at outer corners so center gallery typography stays 100% clear.',
  draw(ctx, W, H) {
    // Sleek vaulted upper greenhouse rib hugging top edge (center arch rises cleanly above text!)
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, H * 0.64);
        c.quadraticCurveTo(W * 0.5, H * 0.04, -20, H * 0.64);
        c.closePath();
      },
      {
        fill: '#224040',
        fillBottom: '#162d2f',
        bevelLight: '#80a8a1',
        bevelWidth: 1.8,
        shadowColor: 'rgba(8, 18, 22, 0.44)',
        shadowBlur: 16,
        shadowOffsetX: 0,
        shadowOffsetY: 8,
        inkColor: '#0e1e20',
        inkWidth: 1.4,
        grainAlpha: 0.36,
      },
    );

    // Subtle hanging ivy ONLY on outer left & right 11% flanks (zero overlap on center title/tabs!)
    const outerVines = [
      { x: W * 0.045, ang: Math.PI * 0.5 + 0.14, len: 132 },
      { x: W * 0.095, ang: Math.PI * 0.5 + 0.08, len: 92 },
      { x: W * 0.905, ang: Math.PI * 0.5 - 0.08, len: 92 },
      { x: W * 0.955, ang: Math.PI * 0.5 - 0.14, len: 132 },
    ];
    for (let i = 0; i < outerVines.length; i++) {
      const v = outerVines[i];
      drawCutPaperFern(ctx, v.x, H * 0.24, v.len, v.ang, {
        fill: '#4d7e6b',
        inkColor: '#132624',
        bevelLight: '#a6ccb6',
        leafPairs: 6,
        maxLeafLen: 22,
        curve: i < 2 ? -0.1 : 0.1,
        shadowBlur: 7,
      });
    }
  },
};

// ---------------------------------------------------------------------------
// SCENE 3: WINDMILL TERRACES (Distant Viaducts & 4-Islet Panoramic Chain)
// ---------------------------------------------------------------------------

REGISTRY['arch-terraces-far'] = {
  width: 1440,
  height: 420,
  transparent: true,
  prompt: 'Golden-afternoon distant floating sky-islets joined by arched cut-paper stone viaducts.',
  draw(ctx, W, H) {
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W * 0.18, H * 0.42);
        c.lineTo(W * 0.82, H * 0.44);
        c.lineTo(W * 0.82, H * 0.52);
        const arches = 5;
        for (let i = arches - 1; i >= 0; i--) {
          const axR = lerp(W * 0.22, W * 0.78, (i + 1) / arches);
          const axL = lerp(W * 0.22, W * 0.78, i / arches);
          const mid = (axL + axR) * 0.5;
          c.lineTo(axR, H * 0.58);
          c.quadraticCurveTo(mid, H * 0.43, axL, H * 0.58);
        }
        c.lineTo(W * 0.18, H * 0.52);
        c.closePath();
      },
      {
        fill: '#e6d6b8',
        fillBottom: '#c4ac86',
        inkColor: 'rgba(54,44,34,0.42)',
        inkWidth: 1.0,
        shadowBlur: 8,
        grainAlpha: 0.3,
      },
    );

    drawFloatingIslandMass(ctx, W * 0.16, H * 0.44, 240, 140, {
      rockFill: '#d2bb94',
      rockBottom: '#a08460',
      rockShadow: '#7b6144',
      grassFill: '#8aa575',
      grassBottom: '#658056',
      inkColor: 'rgba(48,40,30,0.48)',
      seed: 1401,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    drawFloatingIslandMass(ctx, W * 0.84, H * 0.46, 260, 152, {
      rockFill: '#d2bb94',
      rockBottom: '#a08460',
      rockShadow: '#7b6144',
      grassFill: '#86a073',
      grassBottom: '#617a53',
      inkColor: 'rgba(48,40,30,0.48)',
      seed: 1429,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
  },
};

REGISTRY['arch-terraces-mid'] = {
  width: 1800,
  height: 480,
  transparent: true,
  prompt: 'Wide panoramic chain of 4 golden-hour chiseled cut-paper floating meadow terraces connected by rope footbridges.',
  draw(ctx, W, H) {
    const islands = [
      { cx: W * 0.14, y: H * 0.36, w: 390, d: 215, seed: 1501 },
      { cx: W * 0.38, y: H * 0.42, w: 410, d: 210, seed: 1523 },
      { cx: W * 0.63, y: H * 0.35, w: 410, d: 225, seed: 1549 },
      { cx: W * 0.87, y: H * 0.40, w: 390, d: 215, seed: 1571 },
    ];

    for (let i = 0; i < islands.length - 1; i++) {
      const a = islands[i];
      const b = islands[i + 1];
      const x1 = a.cx + a.w * 0.42;
      const y1 = a.y + 4;
      const x2 = b.cx - b.w * 0.42;
      const y2 = b.y + 4;
      const mx = (x1 + x2) * 0.5;
      const my = Math.max(y1, y2) + 26;

      ctx.save();
      ctx.strokeStyle = '#735334';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();

      ctx.strokeStyle = '#9c7851';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 18);
      ctx.quadraticCurveTo(mx, my - 18, x2, y2 - 18);
      ctx.stroke();

      for (let k = 1; k <= 6; k++) {
        const u = k / 7;
        const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
        const by = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, by - 18);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (let i = 0; i < islands.length; i++) {
      const isl = islands[i];
      drawFloatingIslandMass(ctx, isl.cx, isl.y, isl.w, isl.d, {
        rockFill: '#dfc9a4',
        rockBottom: '#ab8f69',
        rockShadow: '#7b6246',
        grassFill: i % 2 === 0 ? '#749b6d' : '#82a574',
        grassBottom: '#4e724d',
        inkColor: '#232824',
        seed: isl.seed,
        vines: true,
        pebbles: true,
        wildflowers: true,
        flatTop: true,
      });

      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(isl.cx - isl.w * 0.28, isl.y - 16, isl.w * 0.56, 16, 3);
        },
        {
          fill: '#ede0c6',
          fillBottom: '#cbb591',
          inkColor: '#2c2720',
          inkWidth: 1.15,
          shadowBlur: 6,
        },
      );

      drawCutPaperPine(ctx, isl.cx - isl.w * 0.34, isl.y - 2, 84, 38, {
        fill: '#467056',
        shadowFill: '#2c4c3c',
        inkColor: '#1b2822',
        tiers: 4,
        seed: isl.seed + 7,
      });
      drawCutPaperPine(ctx, isl.cx + isl.w * 0.35, isl.y - 2, 72, 34, {
        fill: '#557e5e',
        shadowFill: '#375841',
        inkColor: '#1b2822',
        tiers: 4,
        seed: isl.seed + 13,
      });
    }
  },
};

// ---------------------------------------------------------------------------
// SCENE 4: TWILIGHT LANTERN BRIDGE (Arched Dusk Sky-Bridge & High Canopy)
// ---------------------------------------------------------------------------

REGISTRY['arch-bridge-arch'] = {
  width: 1440,
  height: 520,
  transparent: true,
  prompt: 'Graceful cut-paper arched stone-and-timber twilight sky-bridge spanning between floating dusk cliffs.',
  draw(ctx, W, H) {
    drawFloatingIslandMass(ctx, W * 0.08, H * 0.42, 320, 220, {
      rockFill: '#5d435c',
      rockBottom: '#39283c',
      rockShadow: '#261a2a',
      grassFill: '#47364e',
      grassBottom: '#312338',
      inkColor: '#160e1a',
      seed: 1701,
      vines: true,
      pebbles: true,
      wildflowers: false,
    });
    drawFloatingIslandMass(ctx, W * 0.92, H * 0.42, 320, 220, {
      rockFill: '#5d435c',
      rockBottom: '#39283c',
      rockShadow: '#261a2a',
      grassFill: '#47364e',
      grassBottom: '#312338',
      inkColor: '#160e1a',
      seed: 1723,
      vines: true,
      pebbles: true,
      wildflowers: false,
    });

    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W * 0.08, H * 0.44);
        c.quadraticCurveTo(W * 0.5, H * 0.28, W * 0.92, H * 0.44);
        c.lineTo(W * 0.92, H * 0.62);
        c.quadraticCurveTo(W * 0.5, H * 0.40, W * 0.08, H * 0.62);
        c.closePath();
      },
      {
        fill: '#785668',
        fillBottom: '#442e40',
        bevelLight: '#e0a278',
        bevelWidth: 2.0,
        shadowColor: 'rgba(14, 8, 18, 0.52)',
        shadowBlur: 20,
        shadowOffsetX: 0,
        shadowOffsetY: 10,
        inkColor: '#19101d',
        inkWidth: 1.5,
        grainAlpha: 0.36,
        extraInside: (c) => {
          c.strokeStyle = 'rgba(240, 184, 120, 0.25)';
          c.lineWidth = 1.25;
          for (let i = 1; i <= 18; i++) {
            const u = i / 19;
            const bx = lerp(W * 0.1, W * 0.9, u);
            const archY = H * (0.44 - Math.sin(u * Math.PI) * 0.08);
            c.beginPath();
            c.moveTo(bx, archY);
            c.lineTo(bx, archY + 34);
            c.stroke();
          }
        },
      },
    );

    ctx.save();
    ctx.strokeStyle = '#301f30';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(W * 0.08, H * 0.38);
    ctx.quadraticCurveTo(W * 0.5, H * 0.22, W * 0.92, H * 0.38);
    ctx.stroke();

    ctx.strokeStyle = '#e0a070';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W * 0.08, H * 0.378);
    ctx.quadraticCurveTo(W * 0.5, H * 0.218, W * 0.92, H * 0.378);
    ctx.stroke();

    for (let i = 1; i <= 15; i++) {
      const u = i / 16;
      const rx = lerp(W * 0.1, W * 0.9, u);
      const ry = H * (0.38 - Math.sin(u * Math.PI) * 0.08);
      ctx.strokeStyle = '#2a1b2b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx, ry + 34);
      ctx.stroke();
    }
    ctx.restore();

    drawCutPaperPine(ctx, W * 0.06, H * 0.44, 160, 62, {
      fill: '#2e2036',
      shadowFill: '#1d1324',
      inkColor: '#120b18',
      bevelLight: '#a96e68',
      tiers: 5,
      seed: 1751,
    });
    drawCutPaperPine(ctx, W * 0.94, H * 0.44, 160, 62, {
      fill: '#2e2036',
      shadowFill: '#1d1324',
      inkColor: '#120b18',
      bevelLight: '#a96e68',
      tiers: 5,
      seed: 1777,
    });
  },
};

REGISTRY['arch-bridge-canopy'] = {
  width: 1440,
  height: 220,
  transparent: true,
  prompt: 'High-clearance dusk twilight pavilion eaves framing the upper wings of Lantern Bridge.',
  draw(ctx, W, H) {
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, H * 0.56);
        c.quadraticCurveTo(W * 0.85, H * 0.34, W * 0.72, H * 0.12);
        c.quadraticCurveTo(W * 0.5, H * 0.04, W * 0.28, H * 0.12);
        c.quadraticCurveTo(W * 0.15, H * 0.34, -20, H * 0.56);
        c.closePath();
      },
      {
        fill: '#2c1d33',
        fillBottom: '#1c1222',
        bevelLight: '#df9668',
        bevelWidth: 1.8,
        shadowColor: 'rgba(10, 4, 14, 0.52)',
        shadowBlur: 18,
        shadowOffsetX: 0,
        shadowOffsetY: 8,
        inkColor: '#120a16',
        inkWidth: 1.4,
        grainAlpha: 0.34,
      },
    );
  },
};

// ---------------------------------------------------------------------------
// SCENE 5: CLOCKWORK SCRIPTORIUM (Cutaway Study Wall + Upper Arched Oculus)
// ---------------------------------------------------------------------------

REGISTRY['arch-scriptorium-frame'] = {
  width: 1440,
  height: 900,
  transparent: true,
  prompt: 'Warm candlelit timber Clockwork Scriptorium study wall with an elevated circular arched skylight oculus cleanly below the top horizon compass.',
  draw(ctx, W, H) {
    const cx = W * 0.5;
    const cy = H * 0.27;
    const oculusR = 178;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(cx, cy, oculusR, 0, Math.PI * 2, true);
    ctx.clip('evenodd');

    const gr = ctx.createRadialGradient(cx, cy + 120, oculusR * 0.6, cx, H * 0.5, W * 0.72);
    gr.addColorStop(0, '#463228');
    gr.addColorStop(0.55, '#2e221d');
    gr.addColorStop(1, '#1c1413');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = getPaperPattern(ctx);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Subtle vertical craftsman timber wall boards
    ctx.strokeStyle = 'rgba(240, 198, 134, 0.09)';
    ctx.lineWidth = 1.4;
    for (let x = 60; x < W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Horizontal warm timber drafting dado rail across the lower workbench wall
    paintCutPaper(
      ctx,
      (c) => {
        c.rect(-10, H * 0.45, W + 20, 16);
      },
      {
        fill: '#5c4130',
        fillBottom: '#3c281d',
        bevelLight: '#c4965b',
        bevelWidth: 1.3,
        inkColor: '#160f0c',
        shadowBlur: 12,
      },
    );

    // Warm lower timber desk shelf anchoring the bottom edge
    paintCutPaper(
      ctx,
      (c) => {
        c.rect(-10, H - 46, W + 20, 54);
      },
      {
        fill: '#4d3527',
        fillBottom: '#2d1e17',
        bevelLight: '#b88a54',
        bevelWidth: 1.5,
        inkColor: '#140d0b',
        shadowBlur: 14,
        shadowOffsetY: -6,
      },
    );
    ctx.restore();

    // Brass-and-oak oculus ring framing the upper skylight
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, oculusR, 0, Math.PI * 2);
    ctx.strokeStyle = '#c8995c';
    ctx.lineWidth = 11;
    ctx.shadowColor = 'rgba(10, 6, 4, 0.55)';
    ctx.shadowBlur = 16;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, oculusR - 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#f5d9a2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Leaded rose-window spokes clipped inside upper oculus
    ctx.beginPath();
    ctx.arc(cx, cy, oculusR - 6, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(225, 184, 124, 0.34)';
    ctx.lineWidth = 1.8;
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * 38, cy + Math.sin(rad) * 38);
      ctx.lineTo(cx + Math.cos(rad) * oculusR, cy + Math.sin(rad) * oculusR);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, oculusR * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },
};

// ---------------------------------------------------------------------------
// SCENE 6: MOONLIT OBSERVATORY SPIRE (Moonlit Balcony + Exact Lune Moon!)
// ---------------------------------------------------------------------------

REGISTRY['arch-spire-balcony'] = {
  width: 1440,
  height: 440,
  transparent: true,
  prompt: 'Moonlight-beveled starlit indigo floating Observatory Spire balcony with brass telescope silhouette, glowing lantern post, and midnight cypresses.',
  draw(ctx, W, H) {
    drawFloatingIslandMass(ctx, W * 0.5, H * 0.58, W * 0.94, 240, {
      rockFill: '#2a4162',
      rockBottom: '#15253e',
      rockShadow: '#0d1729',
      grassFill: '#233b59',
      grassBottom: '#15263d',
      inkColor: '#070e1a',
      seed: 2001,
      vines: false,
      pebbles: true,
      wildflowers: false,
      flatTop: true,
    });

    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(W * 0.12, H * 0.44, W * 0.76, 56, 4);
      },
      {
        fill: '#344d6e',
        fillBottom: '#1c2f4a',
        bevelLight: '#a9c7e6',
        bevelWidth: 2.2,
        shadowColor: 'rgba(5, 10, 20, 0.5)',
        shadowBlur: 18,
        inkColor: '#09111f',
        inkWidth: 1.4,
        extraInside: (c) => {
          c.fillStyle = 'rgba(10, 20, 36, 0.72)';
          for (let i = 0; i < 12; i++) {
            const ax = lerp(W * 0.16, W * 0.82, i / 11);
            c.beginPath();
            c.roundRect(ax - 12, H * 0.47, 24, 34, [12, 12, 2, 2]);
            c.fill();
          }
        },
      },
    );

    ctx.save();
    ctx.translate(W * 0.21, H * 0.44);
    ctx.strokeStyle = '#9bb6d4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(-16, 4);
    ctx.moveTo(0, -28);
    ctx.lineTo(14, 4);
    ctx.stroke();
    ctx.rotate(-0.42);
    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(-24, -36, 72, 13, 3);
      },
      {
        fill: '#d9a458',
        fillBottom: '#996c30',
        bevelLight: '#fff0c4',
        inkColor: '#121c2c',
        inkWidth: 1.25,
        shadowBlur: 8,
      },
    );
    ctx.restore();

    const lx = W * 0.79;
    const ly = H * 0.44;
    const glow = ctx.createRadialGradient(lx, ly - 32, 4, lx, ly - 32, 62);
    glow.addColorStop(0, 'rgba(250, 206, 118, 0.62)');
    glow.addColorStop(0.5, 'rgba(232, 152, 74, 0.18)');
    glow.addColorStop(1, 'rgba(232, 152, 74, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly - 32, 62, 0, Math.PI * 2);
    ctx.fill();

    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(lx - 11, ly - 46, 22, 30, 3);
      },
      {
        fill: '#fce19c',
        fillBottom: '#e5a44e',
        inkColor: '#1b2434',
        inkWidth: 1.3,
        shadowBlur: 10,
      },
    );
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(lx - 16, ly - 44);
        c.lineTo(lx, ly - 58);
        c.lineTo(lx + 16, ly - 44);
        c.closePath();
      },
      {
        fill: '#2e4463',
        fillBottom: '#1a2b42',
        bevelLight: '#9bb8d9',
        inkColor: '#09111f',
        inkWidth: 1.25,
      },
    );

    drawCutPaperPine(ctx, W * 0.06, H * 0.58, 232, 76, {
      fill: '#1e324d',
      shadowFill: '#101d30',
      inkColor: '#060c17',
      bevelLight: '#8bb0d6',
      tiers: 6,
      seed: 2029,
    });
    drawCutPaperPine(ctx, W * 0.13, H * 0.58, 156, 56, {
      fill: '#273e5e',
      shadowFill: '#162740',
      inkColor: '#060c17',
      bevelLight: '#98bce0',
      tiers: 5,
      seed: 2039,
    });
    drawCutPaperPine(ctx, W * 0.94, H * 0.58, 232, 76, {
      fill: '#1e324d',
      shadowFill: '#101d30',
      inkColor: '#060c17',
      bevelLight: '#8bb0d6',
      tiers: 6,
      seed: 2053,
    });
    drawCutPaperPine(ctx, W * 0.87, H * 0.58, 156, 56, {
      fill: '#273e5e',
      shadowFill: '#162740',
      inkColor: '#060c17',
      bevelLight: '#98bce0',
      tiers: 5,
      seed: 2069,
    });
  },
};

/**
 * Exact mathematical Lune Crescent Moon rendered with strict destination-in
 * alpha masking after paper-tooth multiply — 100% transparent background!
 */
REGISTRY['arch-crescent-moon'] = {
  width: 280,
  height: 280,
  transparent: true,
  prompt: 'Exact geometric lune 300gsm golden-ochre cut-paper crescent moon with clean transparent alpha.',
  draw(ctx, W, H) {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const R = 88;
    const cutDx = 34;
    const cutDy = -22;
    const cutR = 75;

    const makeLune = (expand = 0) => {
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const g = off.getContext('2d');
      g.fillStyle = '#000';
      g.beginPath();
      g.arc(cx, cy, R + expand, 0, Math.PI * 2);
      g.fill();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      g.arc(cx + cutDx, cy + cutDy, Math.max(4, cutR - expand), 0, Math.PI * 2);
      g.fill();
      return off;
    };

    const clipMask = makeLune(0);
    const body = makeLune(0);
    const bg = body.getContext('2d');
    bg.globalCompositeOperation = 'source-in';
    const gr = bg.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    gr.addColorStop(0, '#fff5cc');
    gr.addColorStop(0.45, '#f7ca66');
    gr.addColorStop(1, '#d68e3b');
    bg.fillStyle = gr;
    bg.fillRect(0, 0, W, H);

    // Multiply cotton tooth then re-clip cleanly to lune mask (zero bounding box!)
    bg.globalCompositeOperation = 'multiply';
    bg.globalAlpha = 0.34;
    bg.fillStyle = getPaperPattern(bg);
    bg.fillRect(0, 0, W, H);
    bg.globalAlpha = 1;
    bg.globalCompositeOperation = 'destination-in';
    bg.drawImage(clipMask, 0, 0);

    const rim = makeLune(1.6);
    const rg = rim.getContext('2d');
    rg.globalCompositeOperation = 'source-in';
    rg.fillStyle = '#3b2410';
    rg.fillRect(0, 0, W, H);

    // Soft circular moonlight halo staying strictly inside canvas radius (zero clipped edge!)
    const halo = ctx.createRadialGradient(cx - 8, cy + 6, R * 0.25, cx, cy, 128);
    halo.addColorStop(0, 'rgba(247, 206, 114, 0.26)');
    halo.addColorStop(0.65, 'rgba(247, 206, 114, 0.08)');
    halo.addColorStop(1, 'rgba(247, 206, 114, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 128, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.shadowColor = 'rgba(8, 14, 28, 0.42)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 6;
    ctx.drawImage(rim, 0, 0);
    ctx.restore();
    ctx.drawImage(body, 0, 0);
  },
};
`;
