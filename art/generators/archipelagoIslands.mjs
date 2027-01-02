/**
 * Pure-Code Procedural Generators (v3 — Rich Layered Kirie Shadowbox Pass):
 * Floating Paper Archipelago Islands 2–6:
 *  - Scene 2 (Hanging Conservatory): Glasshouse backdrop, multi-layer monstera/terrarium
 *    pillars, ornate ironwork vault, and bottom planter shadowbox ledge
 *  - Scene 3 (Windmill Terraces): Golden cloud-sea horizon, grand Laputa aqueduct,
 *    storybook 4-islet village chain, and foreground pasture meadow corners
 *  - Scene 4 (Twilight Lantern Bridge): Dusk pagoda horizon with rising sky-lanterns,
 *    ornate multi-arch fairy-lit bridge, tiled pavilion eaves, and foreground willow boughs
 *  - Scene 5 (Clockwork Scriptorium): Night sky oculus backdrop, cutaway timber study
 *    with recessed bookshelves, candle sconces, and drafting workbench corners
 *  - Scene 6 (Observatory Spire): Moonlit cloud-sea & distant domes, stone dome corner
 *    proscenium, tiered cloister balcony with telescope + armillary sphere, and lune moon
 */

export const ARCHIPELAGO_ISLANDS_CLIENT_SOURCE = /* js */ `
// ---------------------------------------------------------------------------
// SCENE 2: HANGING CONSERVATORY (4-Layer Botanical Glasshouse Shadowbox)
// ---------------------------------------------------------------------------

REGISTRY['arch-conservatory-backdrop'] = {
  width: 1440,
  height: 900,
  transparent: true,
  prompt: 'Recessed emerald botanical conservatory glasshouse interior with arched iron mullions, misty sunlit panes, distant sky-islets, and subtle palm silhouettes.',
  draw(ctx, W, H) {
    // 1. Soft atmospheric conservatory glass panes behind arched ribs
    const bays = 5;
    const bayW = W / bays;

    for (let i = 0; i < bays; i++) {
      const bx = i * bayW;
      const cx = bx + bayW * 0.5;
      const archTop = H * 0.13;
      const archR = bayW * 0.42;

      // Subtle glowing sunlit glass pane gradient inside each arched mullion bay
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - archR, H * 0.92);
      ctx.lineTo(cx - archR, archTop + archR);
      ctx.arc(cx, archTop + archR, archR, Math.PI, 0, false);
      ctx.lineTo(cx + archR, H * 0.92);
      ctx.closePath();
      const paneGr = ctx.createLinearGradient(cx, archTop, cx, H * 0.92);
      paneGr.addColorStop(0, 'rgba(134, 186, 174, 0.16)');
      paneGr.addColorStop(0.45, 'rgba(84, 138, 130, 0.08)');
      paneGr.addColorStop(1, 'rgba(20, 44, 45, 0.04)');
      ctx.fillStyle = paneGr;
      ctx.fill();

      // Delicate leaded greenhouse window muntins
      ctx.strokeStyle = 'rgba(154, 198, 186, 0.14)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      for (let y = archTop + archR + 70; y < H * 0.88; y += 92) {
        ctx.moveTo(cx - archR, y);
        ctx.lineTo(cx + archR, y);
      }
      ctx.moveTo(cx, archTop);
      ctx.lineTo(cx, H * 0.92);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Soft diagonal conservatory sunbeams slanting down-right across the glasshouse
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const sx = W * (0.14 + s * 0.28);
      const beamGr = ctx.createLinearGradient(sx, 0, sx + 220, H * 0.85);
      beamGr.addColorStop(0, 'rgba(232, 246, 224, 0.09)');
      beamGr.addColorStop(0.65, 'rgba(210, 236, 214, 0.03)');
      beamGr.addColorStop(1, 'rgba(210, 236, 214, 0)');
      ctx.fillStyle = beamGr;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 135, 0);
      ctx.lineTo(sx + 380, H);
      ctx.lineTo(sx + 190, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Misty distant palm & botanical conservatory silhouettes behind glass (low contrast!)
    const backFronds = [
      { x: W * 0.06, y: H * 0.86, len: 290, ang: -1.15 },
      { x: W * 0.13, y: H * 0.88, len: 240, ang: -0.92 },
      { x: W * 0.87, y: H * 0.88, len: 240, ang: -Math.PI + 0.92 },
      { x: W * 0.94, y: H * 0.86, len: 290, ang: -Math.PI + 1.15 },
    ];
    for (const f of backFronds) {
      drawCutPaperFern(ctx, f.x, f.y, f.len, f.ang, {
        fill: 'rgba(34, 70, 68, 0.55)',
        inkColor: 'rgba(14, 34, 34, 0.35)',
        bevelLight: 'rgba(130, 178, 166, 0.22)',
        leafPairs: 10,
        maxLeafLen: 44,
        curve: f.x < W * 0.5 ? 0.18 : -0.18,
        shadowBlur: 0,
      });
    }
  },
};

function registerConservatoryPillar(name, side) {
  REGISTRY[name] = {
    width: 460,
    height: 900,
    transparent: true,
    prompt: \`Multi-layer shadowbox Hanging Conservatory stone-and-iron pillar draped in monstera leaves, ferns, and a suspended botanical terrarium (\${side}).\`,
    draw(ctx, W, H) {
      const isLeft = side === 'left';
      ctx.save();
      if (!isLeft) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }

      // Layer 1 (Back stone shadowbox step): recessed emerald masonry arch jamb
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(-20, -20);
          c.lineTo(W * 0.96, -20);
          c.quadraticCurveTo(W * 0.50, H * 0.16, W * 0.42, H * 0.42);
          c.lineTo(W * 0.44, H + 20);
          c.lineTo(-20, H + 20);
          c.closePath();
        },
        {
          fill: '#213f40',
          fillBottom: '#13282a',
          bevelLight: '#78a29b',
          bevelWidth: 1.6,
          shadowColor: 'rgba(6, 14, 16, 0.52)',
          shadowBlur: 20,
          shadowOffsetX: 7,
          shadowOffsetY: 8,
          inkColor: '#0c1a1c',
          inkWidth: 1.4,
          grainAlpha: 0.36,
        },
      );

      // Layer 2 (Front carved limestone & wrought-iron greenhouse pier)
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(-20, -20);
          c.lineTo(W * 0.84, -20);
          c.quadraticCurveTo(W * 0.38, H * 0.14, W * 0.31, H * 0.36);
          c.lineTo(W * 0.33, H + 20);
          c.lineTo(-20, H + 20);
          c.closePath();
        },
        {
          fill: '#2f5653',
          fillBottom: '#1a3536',
          bevelLight: '#9cc4ba',
          bevelWidth: 2.0,
          shadowColor: 'rgba(8, 18, 20, 0.48)',
          shadowBlur: 22,
          shadowOffsetX: 6,
          shadowOffsetY: 8,
          inkColor: '#102022',
          inkWidth: 1.5,
          grainAlpha: 0.4,
          extraInside: (c) => {
            c.strokeStyle = 'rgba(220, 238, 230, 0.18)';
            c.lineWidth = 1.1;
            for (let y = 76; y < H; y += 64) {
              c.beginPath();
              c.moveTo(0, y);
              c.lineTo(W * 0.36, y);
              c.stroke();
            }
            // Recessed arched stone niche holding a tiny cream ceramic planter
            c.fillStyle = 'rgba(12, 26, 28, 0.56)';
            c.beginPath();
            c.roundRect(W * 0.06, H * 0.52, W * 0.18, 92, [42, 42, 4, 4]);
            c.fill();
            c.strokeStyle = 'rgba(156, 196, 186, 0.32)';
            c.lineWidth = 1.2;
            c.stroke();
            // Terracotta pot inside niche
            c.fillStyle = '#b9694c';
            c.beginPath();
            c.moveTo(W * 0.11, H * 0.52 + 88);
            c.lineTo(W * 0.095, H * 0.52 + 64);
            c.lineTo(W * 0.205, H * 0.52 + 64);
            c.lineTo(W * 0.19, H * 0.52 + 88);
            c.closePath();
            c.fill();
          },
        },
      );

      // Carved limestone capital ledge
      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(-10, H * 0.33, W * 0.42, 24, 4);
        },
        {
          fill: '#e8dbc2',
          fillBottom: '#bda888',
          bevelLight: '#fffaf0',
          inkColor: '#1b292b',
          inkWidth: 1.25,
          shadowBlur: 10,
        },
      );

      // Suspended glass botanical terrarium orb hanging gently from arch shoulder
      drawPaperHangingOrb(ctx, W * 0.42, H * 0.17, 68, 22, {
        glowColor: '#f5d48a',
        glassTint: '#dff0e8',
        brassColor: '#cfa260',
        withPlant: true,
      });

      // Rich layered cut-paper Monstera leaves & botanical fern fronds framing edge
      drawPaperMonsteraLeaf(ctx, W * 0.22, H * 0.13, 128, 0.38, {
        fill: '#46826e',
        fillBottom: '#2a564b',
        bevelLight: '#a9d4c0',
      });
      drawCutPaperFern(ctx, W * 0.32, H * 0.15, 225, 0.88, {
        fill: '#4e8470',
        inkColor: '#132624',
        bevelLight: '#a8d1bc',
        leafPairs: 10,
        maxLeafLen: 40,
        curve: 0.26,
      });
      drawPaperMonsteraLeaf(ctx, W * 0.20, H * 0.44, 118, 0.12, {
        fill: '#3c7260',
        fillBottom: '#234a40',
        bevelLight: '#9bc8b4',
      });
      drawCutPaperFern(ctx, W * 0.26, H * 0.49, 185, 0.68, {
        fill: '#3b6658',
        inkColor: '#112221',
        bevelLight: '#8eb8a4',
        leafPairs: 8,
        maxLeafLen: 34,
        curve: 0.22,
      });
      drawPaperMonsteraLeaf(ctx, W * 0.16, H * 0.82, 136, -0.32, {
        fill: '#4f8873',
        fillBottom: '#2e5c4f',
        bevelLight: '#b2d9c6',
      });
      drawCutPaperFern(ctx, W * 0.25, H * 0.78, 200, -0.45, {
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
  prompt: 'High-clearance ornate botanical conservatory ironwork roof beam with scalloped glass transoms and lush outer-flank hanging ivy.',
  draw(ctx, W, H) {
    // Back layered conservatory ironwork transom fretwork (high center clearance above heading!)
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, H * 0.54);
        c.quadraticCurveTo(W * 0.5, H * 0.06, -20, H * 0.54);
        c.closePath();
      },
      {
        fill: '#1b3536',
        fillBottom: '#112426',
        bevelLight: '#6e9992',
        bevelWidth: 1.4,
        shadowColor: 'rgba(6, 14, 18, 0.42)',
        shadowBlur: 14,
        shadowOffsetY: 6,
        inkColor: '#0c191b',
        inkWidth: 1.2,
        grainAlpha: 0.3,
        extraInside: (c) => {
          c.strokeStyle = 'rgba(156, 198, 188, 0.22)';
          c.lineWidth = 1.2;
          for (let x = 80; x < W; x += 80) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, H * 0.52);
            c.stroke();
          }
        },
      },
    );

    // Front sleek vaulted greenhouse arch rib (keeps center 100% clear above Selected Work!)
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, H * 0.46);
        c.quadraticCurveTo(W * 0.5, H * 0.02, -20, H * 0.46);
        c.closePath();
      },
      {
        fill: '#264848',
        fillBottom: '#183234',
        bevelLight: '#8fb8b0',
        bevelWidth: 1.9,
        shadowColor: 'rgba(8, 18, 22, 0.46)',
        shadowBlur: 16,
        shadowOffsetX: 0,
        shadowOffsetY: 7,
        inkColor: '#0e1e20',
        inkWidth: 1.4,
        grainAlpha: 0.38,
      },
    );

    // Outer-corner hanging ivy strictly within outer 10% flanks (zero overlap on title/filters!)
    const outerVines = [
      { x: W * 0.036, ang: Math.PI * 0.5 + 0.16, len: 138 },
      { x: W * 0.078, ang: Math.PI * 0.5 + 0.08, len: 88 },
      { x: W * 0.922, ang: Math.PI * 0.5 - 0.08, len: 88 },
      { x: W * 0.964, ang: Math.PI * 0.5 - 0.16, len: 138 },
    ];
    for (let i = 0; i < outerVines.length; i++) {
      const v = outerVines[i];
      drawCutPaperFern(ctx, v.x, H * 0.18, v.len, v.ang, {
        fill: '#4f826e',
        inkColor: '#132624',
        bevelLight: '#aad0bc',
        leafPairs: 6,
        maxLeafLen: 22,
        curve: i < 2 ? -0.1 : 0.1,
        shadowBlur: 7,
      });
    }
  },
};

REGISTRY['arch-conservatory-floor'] = {
  width: 1440,
  height: 240,
  transparent: true,
  prompt: 'Bottom botanical conservatory stone planter ledges with overflowing cut-paper ferns and warm glowing garden lanterns in outer corners.',
  draw(ctx, W, H) {
    // Low recessed mosaic sill spanning bottom (stays strictly below pagination controls!)
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 10);
        c.lineTo(-20, H - 36);
        c.quadraticCurveTo(W * 0.5, H - 14, W + 20, H - 36);
        c.lineTo(W + 20, H + 10);
        c.closePath();
      },
      {
        fill: '#1b3636',
        fillBottom: '#102224',
        bevelLight: '#7da8a0',
        bevelWidth: 1.5,
        shadowColor: 'rgba(6, 14, 16, 0.45)',
        shadowBlur: 12,
        shadowOffsetY: -4,
        inkColor: '#0c191b',
        inkWidth: 1.2,
      },
    );

    // Left & right corner terracotta planter boxes + glowing garden lanterns + lush corner foliage
    const corners = [
      { x: W * 0.065, dir: 1 },
      { x: W * 0.935, dir: -1 },
    ];
    for (const cnr of corners) {
      drawPaperMonsteraLeaf(ctx, cnr.x - cnr.dir * 20, H - 48, 118, cnr.dir > 0 ? -0.68 : -Math.PI + 0.68, {
        fill: '#49826d',
        fillBottom: '#295448',
        bevelLight: '#a9d4bf',
      });
      drawCutPaperFern(ctx, cnr.x + cnr.dir * 18, H - 46, 142, cnr.dir > 0 ? -0.95 : -Math.PI + 0.95, {
        fill: '#3c6e5c',
        inkColor: '#102220',
        bevelLight: '#97c4b0',
        leafPairs: 7,
        maxLeafLen: 26,
        curve: cnr.dir * 0.16,
      });

      // Terracotta botanical planter
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(cnr.x - 42, H - 14);
          c.lineTo(cnr.x - 50, H - 62);
          c.lineTo(cnr.x + 50, H - 62);
          c.lineTo(cnr.x + 42, H - 14);
          c.closePath();
        },
        {
          fill: '#bc6b4d',
          fillBottom: '#85432c',
          bevelLight: '#ebb294',
          inkColor: '#1a2224',
          inkWidth: 1.25,
          shadowBlur: 10,
        },
      );
      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(cnr.x - 55, H - 72, 110, 14, 3);
        },
        {
          fill: '#cd7b5c',
          fillBottom: '#995037',
          bevelLight: '#f3c1a4',
          inkColor: '#1a2224',
          inkWidth: 1.2,
          shadowBlur: 6,
        },
      );

      // Warm glowing conservatory floor lantern beside planter
      const lx = cnr.x + cnr.dir * 78;
      const ly = H - 30;
      const glow = ctx.createRadialGradient(lx, ly - 24, 3, lx, ly - 24, 54);
      glow.addColorStop(0, 'rgba(255, 214, 128, 0.56)');
      glow.addColorStop(0.55, 'rgba(232, 162, 78, 0.15)');
      glow.addColorStop(1, 'rgba(232, 162, 78, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly - 24, 54, 0, Math.PI * 2);
      ctx.fill();

      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(lx - 10, ly - 38, 20, 26, 3);
        },
        {
          fill: '#fde3a2',
          fillBottom: '#e09d4c',
          inkColor: '#1b2426',
          inkWidth: 1.15,
          shadowBlur: 7,
        },
      );
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(lx - 14, ly - 37);
          c.lineTo(lx, ly - 49);
          c.lineTo(lx + 14, ly - 37);
          c.closePath();
        },
        {
          fill: '#2b4d4c',
          fillBottom: '#183031',
          bevelLight: '#8db5ac',
          inkColor: '#102022',
          inkWidth: 1.1,
        },
      );
    }
  },
};

// ---------------------------------------------------------------------------
// SCENE 3: WINDMILL TERRACES (4-Layer Golden Laputa Archipelago)
// ---------------------------------------------------------------------------

REGISTRY['arch-terraces-horizon'] = {
  width: 1440,
  height: 520,
  transparent: true,
  prompt: 'Sunlit golden-afternoon layered cut-paper cloud sea and distant floating citadel cliffs with cascading waterfalls.',
  draw(ctx, W, H) {
    // 1. Soft atmospheric afternoon sun-ray shafts fading in gently from alpha 0 at top (zero horizontal cutoff!)
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const x0 = W * (0.08 + i * 0.22);
      const ray = ctx.createLinearGradient(x0, 0, x0 + 180, H * 0.88);
      ray.addColorStop(0, 'rgba(255, 246, 214, 0)');
      ray.addColorStop(0.28, 'rgba(255, 244, 208, 0.14)');
      ray.addColorStop(0.70, 'rgba(255, 236, 192, 0.05)');
      ray.addColorStop(1, 'rgba(255, 236, 192, 0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + 96, 0);
      ctx.lineTo(x0 + 300, H);
      ctx.lineTo(x0 + 140, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 2. Distant misty golden floating cliffs with thin waterfalls
    drawPaperWaterfall(ctx, W * 0.09, H * 0.36, 185, 14, {
      waterLight: '#fff8e6',
      waterMid: '#e6d6b5',
      waterDeep: '#c7b28e',
      mistAlpha: 0.65,
    });
    drawFloatingIslandMass(ctx, W * 0.08, H * 0.36, 210, 122, {
      rockFill: '#d4be96',
      rockBottom: '#ae946d',
      rockShadow: '#8c7252',
      grassFill: '#9cb07f',
      grassBottom: '#7c9164',
      inkColor: 'rgba(64, 52, 36, 0.36)',
      seed: 1301,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    drawPaperLighthouse(ctx, W * 0.075, H * 0.36, 78, {
      stoneFill: '#f2e5cb',
      stoneBottom: '#cbb591',
      capFill: '#cc7c58',
      capBottom: '#9c563a',
      inkColor: 'rgba(64, 52, 36, 0.38)',
      lit: false,
    });

    drawPaperWaterfall(ctx, W * 0.91, H * 0.33, 195, 16, {
      waterLight: '#fff8e6',
      waterMid: '#e6d6b5',
      waterDeep: '#c7b28e',
      mistAlpha: 0.65,
    });
    drawFloatingIslandMass(ctx, W * 0.92, H * 0.33, 225, 132, {
      rockFill: '#d4be96',
      rockBottom: '#ae946d',
      rockShadow: '#8c7252',
      grassFill: '#9cb07f',
      grassBottom: '#7c9164',
      inkColor: 'rgba(64, 52, 36, 0.36)',
      seed: 1327,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    drawPaperCottage(ctx, W * 0.92, H * 0.33, 0.72, {
      wallFill: '#f5e9d2',
      wallBottom: '#d4be9c',
      roofFill: '#c97856',
      roofBottom: '#985239',
      inkColor: 'rgba(64, 52, 36, 0.42)',
      chimneySmoke: true,
    });

    // 3. Stepped golden-cream cut-paper cloud sea along bottom horizon
    drawCloudCluster(ctx, W * 0.24, H * 0.78, [
      { dx: -260, dy: 30, r: 95 },
      { dx: -120, dy: -8, r: 112 },
      { dx: 30, dy: -32, r: 120 },
      { dx: 180, dy: 4, r: 105 },
      { dx: 320, dy: 38, r: 90 },
    ], { fill: '#f8edd8', fillBottom: '#decba9', inkColor: 'rgba(84,66,44,0.26)', shadowBlur: 10 });

    drawCloudCluster(ctx, W * 0.76, H * 0.76, [
      { dx: -280, dy: 36, r: 92 },
      { dx: -135, dy: -4, r: 108 },
      { dx: 15, dy: -38, r: 124 },
      { dx: 165, dy: -2, r: 108 },
      { dx: 305, dy: 34, r: 92 },
    ], { fill: '#faf1df', fillBottom: '#e1cfaf', inkColor: 'rgba(84,66,44,0.26)', shadowBlur: 12 });
  },
};

REGISTRY['arch-terraces-far'] = {
  width: 1440,
  height: 440,
  transparent: true,
  prompt: 'Golden-afternoon grand arched stone viaduct linking floating village cliff terraces with cottages, bell tower, cypresses, and waterfalls.',
  draw(ctx, W, H) {
    // Cascading waterfalls falling from both viaduct cliffs
    drawPaperWaterfall(ctx, W * 0.21, H * 0.46, 170, 16, {
      waterLight: '#f6f5ea',
      waterMid: '#cadce0',
      waterDeep: '#8db2bc',
    });
    drawPaperWaterfall(ctx, W * 0.79, H * 0.48, 165, 16, {
      waterLight: '#f6f5ea',
      waterMid: '#cadce0',
      waterDeep: '#8db2bc',
    });

    // Multi-arch stone viaduct bridge with carved masonry parapet
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W * 0.16, H * 0.42);
        c.lineTo(W * 0.84, H * 0.44);
        c.lineTo(W * 0.84, H * 0.56);
        const arches = 6;
        for (let i = arches - 1; i >= 0; i--) {
          const axR = lerp(W * 0.20, W * 0.80, (i + 1) / arches);
          const axL = lerp(W * 0.20, W * 0.80, i / arches);
          const mid = (axL + axR) * 0.5;
          c.lineTo(axR, H * 0.60);
          c.quadraticCurveTo(mid, H * 0.44, axL, H * 0.60);
        }
        c.lineTo(W * 0.16, H * 0.54);
        c.closePath();
      },
      {
        fill: '#eadbc0',
        fillBottom: '#c4ab84',
        bevelLight: '#fffaf0',
        inkColor: 'rgba(54,44,34,0.46)',
        inkWidth: 1.1,
        shadowBlur: 10,
        grainAlpha: 0.32,
        extraInside: (c) => {
          c.strokeStyle = 'rgba(72,56,38,0.22)';
          c.lineWidth = 1.0;
          c.beginPath();
          c.moveTo(W * 0.16, H * 0.46);
          c.lineTo(W * 0.84, H * 0.48);
          c.stroke();
        },
      },
    );

    // Left viaduct cliff village islet
    drawFloatingIslandMass(ctx, W * 0.16, H * 0.45, 265, 152, {
      rockFill: '#d6be96',
      rockBottom: '#a18560',
      rockShadow: '#7a6044',
      grassFill: '#86a374',
      grassBottom: '#617e54',
      inkColor: 'rgba(46,38,28,0.52)',
      seed: 1401,
      vines: true,
      pebbles: true,
      wildflowers: true,
    });
    drawPaperCottage(ctx, W * 0.145, H * 0.445, 0.78, {
      wallFill: '#f5ead4',
      wallBottom: '#d0bc98',
      roofFill: '#c76c4d',
      roofBottom: '#93442e',
      inkColor: 'rgba(44,36,26,0.55)',
    });
    drawCutPaperPine(ctx, W * 0.095, H * 0.45, 86, 34, {
      fill: '#587f5f',
      shadowFill: '#3b5c45',
      inkColor: 'rgba(36,42,32,0.5)',
      tiers: 5,
      seed: 1409,
    });
    drawCutPaperPine(ctx, W * 0.195, H * 0.45, 68, 28, {
      fill: '#658d67',
      shadowFill: '#44684b',
      inkColor: 'rgba(36,42,32,0.5)',
      tiers: 4,
      seed: 1417,
    });

    // Right viaduct cliff bell-tower islet
    drawFloatingIslandMass(ctx, W * 0.84, H * 0.47, 275, 158, {
      rockFill: '#d6be96',
      rockBottom: '#a18560',
      rockShadow: '#7a6044',
      grassFill: '#84a072',
      grassBottom: '#5e7b52',
      inkColor: 'rgba(46,38,28,0.52)',
      seed: 1429,
      vines: true,
      pebbles: true,
      wildflowers: true,
    });
    drawPaperLighthouse(ctx, W * 0.855, H * 0.465, 96, {
      stoneFill: '#f2e5cb',
      stoneBottom: '#c9b38f',
      capFill: '#c4684a',
      capBottom: '#8f412b',
      inkColor: 'rgba(44,36,26,0.55)',
      lit: false,
    });
    drawPaperStoneArch(ctx, W * 0.795, H * 0.468, 56, 44, {
      stoneFill: '#ede0c6',
      stoneBottom: '#c0aa86',
      inkColor: 'rgba(44,36,26,0.5)',
    });
    drawCutPaperPine(ctx, W * 0.90, H * 0.47, 88, 34, {
      fill: '#567c5d',
      shadowFill: '#3a5a43',
      inkColor: 'rgba(36,42,32,0.5)',
      tiers: 5,
      seed: 1447,
    });
  },
};

REGISTRY['arch-terraces-mid'] = {
  width: 1800,
  height: 520,
  transparent: true,
  prompt: 'Wide panoramic chain of 4 golden-hour chiseled cut-paper floating meadow terraces with cottages, stone ruins, waterfalls, bunting, and rope footbridges.',
  draw(ctx, W, H) {
    const islands = [
      { cx: W * 0.14, y: H * 0.39, w: 396, d: 220, seed: 1501 },
      { cx: W * 0.38, y: H * 0.44, w: 414, d: 215, seed: 1523 },
      { cx: W * 0.63, y: H * 0.38, w: 414, d: 225, seed: 1549 },
      { cx: W * 0.87, y: H * 0.42, w: 396, d: 220, seed: 1571 },
    ];

    // Cascading waterfalls off islets 1 and 3
    drawPaperWaterfall(ctx, islands[0].cx + 122, islands[0].y + 12, 185, 20, {
      waterLight: '#f4fbfc',
      waterMid: '#c0e1ea',
      waterDeep: '#84b4c4',
    });
    drawPaperWaterfall(ctx, islands[2].cx - 128, islands[2].y + 12, 190, 20, {
      waterLight: '#f4fbfc',
      waterMid: '#c0e1ea',
      waterDeep: '#84b4c4',
    });

    // Sagging rope footbridges + festive paper bunting linking the 4 meadow terraces
    for (let i = 0; i < islands.length - 1; i++) {
      const a = islands[i];
      const b = islands[i + 1];
      const x1 = a.cx + a.w * 0.42;
      const y1 = a.y + 4;
      const x2 = b.cx - b.w * 0.42;
      const y2 = b.y + 4;
      const mx = (x1 + x2) * 0.5;
      const my = Math.max(y1, y2) + 28;

      ctx.save();
      ctx.strokeStyle = '#735334';
      ctx.lineWidth = 3.4;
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

      drawPaperBunting(ctx, x1, y1 - 24, x2, y2 - 24, 16, 5, {
        colors: ['#c46246', '#e8b658', '#568572', '#f3e5c8'],
        pennantSize: 8,
      });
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

      // Stepped limestone garden wall on each meadow terrace
      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(isl.cx - isl.w * 0.30, isl.y - 16, isl.w * 0.60, 16, 3);
        },
        {
          fill: '#efe2c8',
          fillBottom: '#cbb591',
          bevelLight: '#fffaf0',
          inkColor: '#2c2720',
          inkWidth: 1.15,
          shadowBlur: 6,
          extraInside: (c) => {
            c.strokeStyle = 'rgba(44,39,32,0.24)';
            c.lineWidth = 0.9;
            for (let x = isl.cx - isl.w * 0.25; x < isl.cx + isl.w * 0.28; x += 28) {
              c.beginPath();
              c.moveTo(x, isl.y - 16);
              c.lineTo(x, isl.y);
              c.stroke();
            }
          },
        },
      );

      // Unique storybook landmark tucked at the outer edge of each terrace (leaving center free for Waystone!)
      if (i === 0) {
        drawPaperCottage(ctx, isl.cx - isl.w * 0.24, isl.y - 14, 0.78, {
          wallFill: '#f6ebd5',
          wallBottom: '#d4be9a',
          roofFill: '#c7684b',
          roofBottom: '#8f412c',
        });
      } else if (i === 1) {
        drawPaperStoneArch(ctx, isl.cx - isl.w * 0.26, isl.y - 14, 58, 46, {
          stoneFill: '#eee0c4',
          stoneBottom: '#c2ab86',
        });
      } else if (i === 2) {
        drawPaperCottage(ctx, isl.cx + isl.w * 0.24, isl.y - 14, 0.76, {
          wallFill: '#f4e7ce',
          wallBottom: '#d0ba96',
          roofFill: '#b87a48',
          roofBottom: '#845029',
        });
      } else {
        drawPaperLighthouse(ctx, isl.cx - isl.w * 0.25, isl.y - 14, 78, {
          stoneFill: '#f2e4c9',
          stoneBottom: '#cab38e',
          capFill: '#c46548',
          capBottom: '#8e402a',
          lit: false,
        });
      }

      // Layered cypress & pine groves
      drawCutPaperPine(ctx, isl.cx - isl.w * 0.36, isl.y - 2, 92, 40, {
        fill: '#467056',
        shadowFill: '#2c4c3c',
        inkColor: '#1b2822',
        tiers: 5,
        seed: isl.seed + 7,
      });
      drawCutPaperPine(ctx, isl.cx + isl.w * 0.36, isl.y - 2, 78, 34, {
        fill: '#557e5e',
        shadowFill: '#375841',
        inkColor: '#1b2822',
        tiers: 4,
        seed: isl.seed + 13,
      });
    }
  },
};

REGISTRY['arch-terraces-fore'] = {
  width: 1440,
  height: 300,
  transparent: true,
  prompt: 'Foreground shadowbox golden meadow corner ridges with wooden fence posts, pine boughs, and sunlit wildflowers for Windmill Terraces.',
  draw(ctx, W, H) {
    // Bottom-left meadow hill wing
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 10);
        c.lineTo(-20, H * 0.44);
        c.quadraticCurveTo(W * 0.14, H * 0.48, W * 0.28, H + 10);
        c.closePath();
      },
      {
        fill: '#668f62',
        fillBottom: '#3e6243',
        bevelLight: '#c8dda6',
        bevelWidth: 1.8,
        inkColor: '#1b2820',
        inkWidth: 1.4,
        shadowBlur: 18,
      },
    );
    drawCutPaperPine(ctx, W * 0.045, H * 0.62, 165, 64, {
      fill: '#395e49',
      shadowFill: '#223f32',
      inkColor: '#14201b',
      tiers: 5,
      seed: 1601,
      lean: 5,
    });
    drawCutPaperFern(ctx, W * 0.12, H * 0.88, 128, -0.78, {
      fill: '#4d7c58',
      inkColor: '#18261d',
      bevelLight: '#b3d4a2',
      leafPairs: 6,
      maxLeafLen: 22,
      curve: 0.2,
    });

    // Bottom-right meadow hill wing + wooden pasture fence posts
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W + 20, H + 10);
        c.lineTo(W + 20, H * 0.42);
        c.quadraticCurveTo(W * 0.86, H * 0.48, W * 0.72, H + 10);
        c.closePath();
      },
      {
        fill: '#668f62',
        fillBottom: '#3e6243',
        bevelLight: '#c8dda6',
        bevelWidth: 1.8,
        inkColor: '#1b2820',
        inkWidth: 1.4,
        shadowBlur: 18,
      },
    );
    drawCutPaperPine(ctx, W * 0.955, H * 0.60, 170, 66, {
      fill: '#395e49',
      shadowFill: '#223f32',
      inkColor: '#14201b',
      tiers: 5,
      seed: 1619,
      lean: -5,
    });
    drawCutPaperFern(ctx, W * 0.88, H * 0.88, 128, -Math.PI + 0.78, {
      fill: '#4d7c58',
      inkColor: '#18261d',
      bevelLight: '#b3d4a2',
      leafPairs: 6,
      maxLeafLen: 22,
      curve: -0.2,
    });
  },
};

// ---------------------------------------------------------------------------
// SCENE 4: TWILIGHT LANTERN BRIDGE (4-Layer Spirited Dusk Sky-Bridge)
// ---------------------------------------------------------------------------

REGISTRY['arch-bridge-horizon'] = {
  width: 1440,
  height: 580,
  transparent: true,
  prompt: 'Layered plum-and-amber dusk cut-paper mountain-island silhouettes with distant warm-lit Ghibli pagodas and rising kongming paper sky-lanterns.',
  draw(ctx, W, H) {
    // 1. Far misty dusk cloud-island range casting soft peach rim-light
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, H + 10);
        c.lineTo(-20, H * 0.66);
        c.quadraticCurveTo(W * 0.14, H * 0.44, W * 0.30, H * 0.64);
        c.quadraticCurveTo(W * 0.50, H * 0.78, W * 0.70, H * 0.60);
        c.quadraticCurveTo(W * 0.86, H * 0.40, W + 20, H * 0.64);
        c.lineTo(W + 20, H + 10);
        c.closePath();
      },
      {
        fill: '#5b3c55',
        fillBottom: '#3c253d',
        bevelLight: '#eeaa7a',
        bevelWidth: 1.6,
        inkColor: 'rgba(26, 14, 30, 0.45)',
        inkWidth: 1.0,
        shadowBlur: 12,
        grainAlpha: 0.28,
      },
    );

    // 2. Distant cliff-perched Ghibli Pagodas on left & right dusk peaks
    drawPaperPagoda(ctx, W * 0.145, H * 0.54, 0.82, {
      bodyFill: '#472c46',
      bodyBottom: '#2c1a30',
      roofFill: '#351f38',
      eaveLight: '#efa876',
      windowGlow: '#ffd480',
    });
    drawPaperPagoda(ctx, W * 0.855, H * 0.51, 0.90, {
      bodyFill: '#472c46',
      bodyBottom: '#2c1a30',
      roofFill: '#351f38',
      eaveLight: '#efa876',
      windowGlow: '#ffd480',
    });

    // 3. Soft dusk cloud ribbons drifting past the distant peaks
    drawCloudCluster(ctx, W * 0.22, H * 0.86, [
      { dx: -200, dy: 24, r: 80 },
      { dx: -60, dy: -8, r: 96 },
      { dx: 85, dy: 14, r: 84 },
    ], {
      fill: '#754d63',
      fillBottom: '#4b2f46',
      topHighlight: '#b37a7e',
      rimColor: 'rgba(238, 174, 134, 0.55)',
      inkColor: 'rgba(32,18,34,0.34)',
      shadowBlur: 10,
    });

    drawCloudCluster(ctx, W * 0.78, H * 0.85, [
      { dx: -160, dy: 18, r: 82 },
      { dx: 0, dy: -12, r: 98 },
      { dx: 165, dy: 22, r: 84 },
    ], {
      fill: '#754d63',
      fillBottom: '#4b2f46',
      topHighlight: '#b37a7e',
      rimColor: 'rgba(238, 174, 134, 0.55)',
      inkColor: 'rgba(32,18,34,0.34)',
      shadowBlur: 10,
    });

    // 4. Gently rising glowing paper sky-lanterns (kongming lanterns) across twilight sky
    const lanterns = [
      { x: W * 0.08, y: H * 0.28, s: 0.72 },
      { x: W * 0.22, y: H * 0.19, s: 0.58 },
      { x: W * 0.31, y: H * 0.36, s: 0.48 },
      { x: W * 0.45, y: H * 0.24, s: 0.52 },
      { x: W * 0.62, y: H * 0.18, s: 0.56 },
      { x: W * 0.72, y: H * 0.34, s: 0.50 },
      { x: W * 0.82, y: H * 0.22, s: 0.66 },
      { x: W * 0.93, y: H * 0.30, s: 0.76 },
    ];
    for (const l of lanterns) {
      drawPaperSkyLantern(ctx, l.x, l.y, l.s, 0.46);
    }
  },
};

REGISTRY['arch-bridge-arch'] = {
  width: 1440,
  height: 540,
  transparent: true,
  prompt: 'Ornate Spirited-Away-inspired cut-paper twilight stone-and-timber sky-bridge with recessed arches, glowing stone toro lanterns, cliffside bathhouse pavilions, and fairy-light garlands.',
  draw(ctx, W, H) {
    // Flanking dusk cliffs
    drawFloatingIslandMass(ctx, W * 0.08, H * 0.44, 340, 235, {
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
    drawFloatingIslandMass(ctx, W * 0.92, H * 0.44, 340, 235, {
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

    // Warm-lit bridgehead cottages / tea-house pavilions on extreme left & right cliffs
    drawPaperCottage(ctx, W * 0.095, H * 0.435, 0.86, {
      wallFill: '#614154',
      wallBottom: '#3d2738',
      roofFill: '#3b2135',
      roofBottom: '#221222',
      timberColor: '#251524',
      lit: true,
      windowGlow: '#ffd47f',
      inkColor: '#140b18',
      chimneySmoke: false,
    });
    drawPaperCottage(ctx, W * 0.905, H * 0.435, 0.86, {
      wallFill: '#614154',
      wallBottom: '#3d2738',
      roofFill: '#3b2135',
      roofBottom: '#221222',
      timberColor: '#251524',
      lit: true,
      windowGlow: '#ffd47f',
      inkColor: '#140b18',
      chimneySmoke: false,
    });

    // Grand multi-layer arched stone bridge span
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W * 0.08, H * 0.46);
        c.quadraticCurveTo(W * 0.5, H * 0.28, W * 0.92, H * 0.46);
        c.lineTo(W * 0.92, H * 0.65);
        c.quadraticCurveTo(W * 0.5, H * 0.42, W * 0.08, H * 0.65);
        c.closePath();
      },
      {
        fill: '#7c5769',
        fillBottom: '#432d3f',
        bevelLight: '#e8a87a',
        bevelWidth: 2.2,
        shadowColor: 'rgba(14, 8, 18, 0.55)',
        shadowBlur: 22,
        shadowOffsetX: 0,
        shadowOffsetY: 10,
        inkColor: '#19101d',
        inkWidth: 1.5,
        grainAlpha: 0.36,
        extraInside: (c) => {
          // Carved stone voussoirs + recessed arch shadow relief
          c.strokeStyle = 'rgba(244, 188, 126, 0.28)';
          c.lineWidth = 1.25;
          for (let i = 1; i <= 20; i++) {
            const u = i / 21;
            const bx = lerp(W * 0.1, W * 0.9, u);
            const archY = H * (0.46 - Math.sin(u * Math.PI) * 0.09);
            c.beginPath();
            c.moveTo(bx, archY);
            c.lineTo(bx, archY + 38);
            c.stroke();
          }
        },
      },
    );

    // Festooned garland of glowing fairy-lights hanging beneath the bridge arch
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 176, 112, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(W * 0.15, H * 0.58);
    ctx.quadraticCurveTo(W * 0.5, H * 0.56, W * 0.85, H * 0.58);
    ctx.stroke();
    for (let i = 1; i <= 11; i++) {
      const u = i / 12;
      const fx = lerp(W * 0.15, W * 0.85, u);
      const fy = H * (0.58 - Math.sin(u * Math.PI) * 0.01);
      const g = ctx.createRadialGradient(fx, fy + 4, 1, fx, fy + 4, 14);
      g.addColorStop(0, 'rgba(255, 224, 138, 0.9)');
      g.addColorStop(0.5, 'rgba(242, 162, 84, 0.26)');
      g.addColorStop(1, 'rgba(242, 162, 84, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy + 4, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(fx, fy + 4, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Lacquered crimson-plum bridge railing + carved finials
    ctx.save();
    ctx.strokeStyle = '#331d2c';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(W * 0.08, H * 0.39);
    ctx.quadraticCurveTo(W * 0.5, H * 0.21, W * 0.92, H * 0.39);
    ctx.stroke();

    ctx.strokeStyle = '#ebaa74';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(W * 0.08, H * 0.388);
    ctx.quadraticCurveTo(W * 0.5, H * 0.208, W * 0.92, H * 0.388);
    ctx.stroke();

    for (let i = 1; i <= 15; i++) {
      const u = i / 16;
      const rx = lerp(W * 0.1, W * 0.9, u);
      const ry = H * (0.39 - Math.sin(u * Math.PI) * 0.09);
      ctx.strokeStyle = '#2a1b2b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx, ry + 36);
      ctx.stroke();
      // Gold finial knob every 3rd post
      if (i % 3 === 0) {
        ctx.fillStyle = '#e7b16a';
        ctx.beginPath();
        ctx.arc(rx, ry - 3, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Glowing carved stone toro lanterns standing guard at both bridgeheads
    for (const bx of [W * 0.165, W * 0.835]) {
      const by = H * 0.42;
      const glow = ctx.createRadialGradient(bx, by - 36, 4, bx, by - 36, 56);
      glow.addColorStop(0, 'rgba(255, 212, 124, 0.62)');
      glow.addColorStop(0.5, 'rgba(232, 148, 72, 0.18)');
      glow.addColorStop(1, 'rgba(232, 148, 72, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by - 36, 56, 0, Math.PI * 2);
      ctx.fill();

      paintCutPaper(ctx, (c) => c.roundRect(bx - 6, by - 26, 12, 28, 2), {
        fill: '#5c4157',
        fillBottom: '#352236',
        inkColor: '#160d18',
        inkWidth: 1.1,
      });
      paintCutPaper(ctx, (c) => c.roundRect(bx - 9, by - 46, 18, 20, 2), {
        fill: '#ffe7a6',
        fillBottom: '#e59f4c',
        inkColor: '#251520',
        inkWidth: 1.1,
      });
      paintCutPaper(
        ctx,
        (c) => {
          c.moveTo(bx - 16, by - 44);
          c.quadraticCurveTo(bx, by - 58, bx + 16, by - 44);
          c.closePath();
        },
        {
          fill: '#472f46',
          fillBottom: '#29192b',
          bevelLight: '#e5a270',
          inkColor: '#160d18',
          inkWidth: 1.1,
        },
      );
    }

    // Layered twilight cedar & pine groves on both outer cliffs
    drawCutPaperPine(ctx, W * 0.045, H * 0.46, 178, 66, {
      fill: '#2e2036',
      shadowFill: '#1d1324',
      inkColor: '#120b18',
      bevelLight: '#b3756c',
      tiers: 6,
      seed: 1751,
    });
    drawCutPaperPine(ctx, W * 0.955, H * 0.46, 178, 66, {
      fill: '#2e2036',
      shadowFill: '#1d1324',
      inkColor: '#120b18',
      bevelLight: '#b3756c',
      tiers: 6,
      seed: 1777,
    });
  },
};

REGISTRY['arch-bridge-canopy'] = {
  width: 1440,
  height: 240,
  transparent: true,
  prompt: 'Layered curved tiled twilight pavilion eaves with timber rafters and corner tassel lanterns framing Lantern Bridge.',
  draw(ctx, W, H) {
    // Back timber under-eave bracket layer
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, H * 0.64);
        c.quadraticCurveTo(W * 0.85, H * 0.42, W * 0.72, H * 0.16);
        c.quadraticCurveTo(W * 0.5, H * 0.06, W * 0.28, H * 0.16);
        c.quadraticCurveTo(W * 0.15, H * 0.42, -20, H * 0.64);
        c.closePath();
      },
      {
        fill: '#221528',
        fillBottom: '#150c1a',
        bevelLight: '#b87658',
        bevelWidth: 1.4,
        shadowColor: 'rgba(10, 4, 14, 0.52)',
        shadowBlur: 18,
        shadowOffsetY: 8,
        inkColor: '#100814',
        inkWidth: 1.3,
      },
    );

    // Front scalloped tiled pavilion eave roof
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -10);
        c.lineTo(W + 20, -10);
        c.lineTo(W + 20, H * 0.52);
        c.quadraticCurveTo(W * 0.86, H * 0.30, W * 0.73, H * 0.10);
        c.quadraticCurveTo(W * 0.5, H * 0.03, W * 0.27, H * 0.10);
        c.quadraticCurveTo(W * 0.14, H * 0.30, -20, H * 0.52);
        c.closePath();
      },
      {
        fill: '#33203b',
        fillBottom: '#1e1226',
        bevelLight: '#e89d6d',
        bevelWidth: 1.9,
        shadowColor: 'rgba(10, 4, 14, 0.52)',
        shadowBlur: 16,
        shadowOffsetY: 8,
        inkColor: '#120a16',
        inkWidth: 1.4,
        grainAlpha: 0.34,
        extraInside: (c) => {
          // Subtle tile rib ridges along curved eaves
          c.strokeStyle = 'rgba(232, 157, 109, 0.18)';
          c.lineWidth = 1.1;
          for (let x = 24; x < W; x += 48) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, H * 0.5);
            c.stroke();
          }
        },
      },
    );

    // Corner hanging warm mini-lanterns strictly at extreme 4% edges
    drawPaperSkyLantern(ctx, W * 0.035, H * 0.68, 0.85, 0.5);
    drawPaperSkyLantern(ctx, W * 0.965, H * 0.68, 0.85, 0.5);
  },
};

REGISTRY['arch-bridge-fore'] = {
  width: 1440,
  height: 280,
  transparent: true,
  prompt: 'Foreground dark twilight willow fronds and glowing golden firefly motes framing the outer bottom corners of Lantern Bridge.',
  draw(ctx, W, H) {
    drawCutPaperFern(ctx, 14, H - 8, 195, -0.76, {
      fill: '#23162b',
      inkColor: '#100816',
      bevelLight: '#9c6662',
      leafPairs: 8,
      maxLeafLen: 30,
      curve: 0.24,
      shadowBlur: 12,
    });
    drawCutPaperFern(ctx, W - 14, H - 8, 195, -Math.PI + 0.76, {
      fill: '#23162b',
      inkColor: '#100816',
      bevelLight: '#9c6662',
      leafPairs: 8,
      maxLeafLen: 30,
      curve: -0.24,
      shadowBlur: 12,
    });
    // Tiny warm twilight firefly motes in outer flanks
    const motes = [
      [W * 0.06, H * 0.45],
      [W * 0.11, H * 0.68],
      [W * 0.15, H * 0.54],
      [W * 0.85, H * 0.56],
      [W * 0.90, H * 0.72],
      [W * 0.94, H * 0.42],
    ];
    for (const [mx, my] of motes) {
      const g = ctx.createRadialGradient(mx, my, 1, mx, my, 14);
      g.addColorStop(0, 'rgba(255, 224, 136, 0.85)');
      g.addColorStop(0.5, 'rgba(244, 168, 88, 0.22)');
      g.addColorStop(1, 'rgba(244, 168, 88, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

// ---------------------------------------------------------------------------
// SCENE 5: CLOCKWORK SCRIPTORIUM (Cutaway Study + Starlit Oculus + Bookshelves)
// ---------------------------------------------------------------------------

REGISTRY['arch-scriptorium-sky'] = {
  width: 640,
  height: 640,
  transparent: true,
  prompt: 'Deep indigo starlit night sky with drifting silver-lit paper clouds and distant clock-tower spire seen through the Clockwork Scriptorium oculus.',
  draw(ctx, W, H) {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const R = W * 0.48;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const gr = ctx.createRadialGradient(cx, cy - 60, 20, cx, cy, R);
    gr.addColorStop(0, '#273c63');
    gr.addColorStop(0.58, '#162442');
    gr.addColorStop(1, '#0d162c');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);

    // Crisp constellations & starfield inside oculus
    const rng = createRng(5501);
    for (let i = 0; i < 42; i++) {
      const sx = rng() * W;
      const sy = rng() * H * 0.78;
      const sr = 1 + rng() * 1.8;
      ctx.fillStyle = i % 5 === 0 ? '#ffe39c' : 'rgba(245, 240, 224, 0.75)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moonlit paper cloud wisps drifting behind the brass gears
    drawCloudCluster(ctx, cx - 90, cy + 125, [
      { dx: -110, dy: 20, r: 58 },
      { dx: -10, dy: -8, r: 72 },
      { dx: 95, dy: 16, r: 56 },
    ], {
      fill: '#2e476e',
      fillBottom: '#192b49',
      topHighlight: '#4f72a2',
      rimColor: 'rgba(182, 214, 244, 0.52)',
      inkColor: 'rgba(150, 186, 224, 0.34)',
      shadowBlur: 8,
    });

    drawCloudCluster(ctx, cx + 115, cy + 145, [
      { dx: -90, dy: 16, r: 54 },
      { dx: 10, dy: -6, r: 66 },
      { dx: 105, dy: 18, r: 52 },
    ], {
      fill: '#284064',
      fillBottom: '#152542',
      topHighlight: '#476a99',
      rimColor: 'rgba(182, 214, 244, 0.48)',
      inkColor: 'rgba(150, 186, 224, 0.30)',
      shadowBlur: 8,
    });

    // Distant silhouette spire peeking through lower skylight horizon
    drawPaperLighthouse(ctx, cx + 118, cy + 215, 118, {
      stoneFill: '#223656',
      stoneBottom: '#121f36',
      capFill: '#2f4970',
      capBottom: '#1a2c48',
      inkColor: '#09111f',
      lit: true,
    });
    ctx.restore();
  },
};

REGISTRY['arch-scriptorium-frame'] = {
  width: 1440,
  height: 900,
  transparent: true,
  prompt: 'Warm candlelit craftsman Clockwork Scriptorium study wall with recessed arched oak bookshelves, brass candle sconces, elevated skylight oculus, and workbench drafting tools.',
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
    gr.addColorStop(0, '#4c362a');
    gr.addColorStop(0.55, '#30221d');
    gr.addColorStop(1, '#1c1412');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = getPaperPattern(ctx);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Vertical craftsman wainscoting timber boards
    ctx.strokeStyle = 'rgba(240, 198, 134, 0.09)';
    ctx.lineWidth = 1.4;
    for (let x = 48; x < W; x += 84) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Carved upper timber ceiling beam & corner corbels
    paintCutPaper(
      ctx,
      (c) => {
        c.rect(-10, -10, W + 20, 56);
      },
      {
        fill: '#3f2b20',
        fillBottom: '#261913',
        bevelLight: '#a67b4c',
        bevelWidth: 1.4,
        inkColor: '#120b09',
        shadowBlur: 14,
        shadowOffsetY: 6,
      },
    );

    // Recessed arched craftsman bookshelves flanking outer left & right walls (clear of central swatches!)
    drawPaperBookshelfBay(ctx, 22, 118, 142, 680, 5101);
    drawPaperBookshelfBay(ctx, W - 164, 118, 142, 680, 5147);

    // Subtle brass architectural cornice brackets flanking the upper skylight
    drawPaperCandleSconce(ctx, cx - 236, cy + 28);
    drawPaperCandleSconce(ctx, cx + 236, cy + 28);

    // Horizontal warm timber drafting dado rail across the study wall
    paintCutPaper(
      ctx,
      (c) => {
        c.rect(-10, H * 0.45, W + 20, 16);
      },
      {
        fill: '#604432',
        fillBottom: '#3e291e',
        bevelLight: '#cca064',
        bevelWidth: 1.4,
        inkColor: '#160f0c',
        shadowBlur: 12,
      },
    );

    // Warm lower timber drafting workbench ledge
    paintCutPaper(
      ctx,
      (c) => {
        c.rect(-10, H - 46, W + 20, 54);
      },
      {
        fill: '#513829',
        fillBottom: '#2e1f17',
        bevelLight: '#c2935a',
        bevelWidth: 1.6,
        inkColor: '#140d0b',
        shadowBlur: 14,
        shadowOffsetY: -6,
      },
    );

    // Craftsman desk props tucked strictly in bottom-left & bottom-right outer corners
    // Left corner: stacked rolled parchment scrolls
    for (let i = 0; i < 3; i++) {
      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(26 + i * 14, H - 62 - i * 8, 92, 14, 7);
        },
        {
          fill: i % 2 === 0 ? '#eadbc0' : '#d8c3a0',
          fillBottom: '#b39974',
          inkColor: '#1e140e',
          inkWidth: 1.0,
          shadowBlur: 6,
        },
      );
    }
    // Right corner: brass inkwell & cream quill feather
    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(W - 96, H - 68, 28, 24, 4);
      },
      {
        fill: '#c89a5a',
        fillBottom: '#825d2d',
        bevelLight: '#f6dfa4',
        inkColor: '#160d09',
        inkWidth: 1.1,
        shadowBlur: 6,
      },
    );
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W - 82, H - 64);
        c.quadraticCurveTo(W - 60, H - 110, W - 44, H - 128);
        c.quadraticCurveTo(W - 72, H - 114, W - 82, H - 64);
        c.closePath();
      },
      {
        fill: '#f7efde',
        fillBottom: '#d6c6a8',
        inkColor: '#241810',
        inkWidth: 1.0,
        shadowBlur: 5,
      },
    );

    ctx.restore();

    // Brass-and-oak oculus ring framing the upper skylight
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, oculusR, 0, Math.PI * 2);
    ctx.strokeStyle = '#cf9e5e';
    ctx.lineWidth = 12;
    ctx.shadowColor = 'rgba(10, 6, 4, 0.58)';
    ctx.shadowBlur = 18;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, oculusR - 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#f8dfa8';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Ornamental brass rivet dots around the oculus bezel
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      ctx.fillStyle = '#f8dfa8';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(rad) * oculusR, cy + Math.sin(rad) * oculusR, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Leaded rose-window spokes clipped inside upper oculus
    ctx.beginPath();
    ctx.arc(cx, cy, oculusR - 6, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(232, 190, 128, 0.36)';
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
// SCENE 6: MOONLIT OBSERVATORY SPIRE (4-Layer Celestial Midnight Theater)
// ---------------------------------------------------------------------------

REGISTRY['arch-spire-horizon'] = {
  width: 1440,
  height: 520,
  transparent: true,
  prompt: 'Layered midnight-indigo cut-paper cloud banks catching silver moonlight along their rims with distant floating domed observatory spires.',
  draw(ctx, W, H) {
    // Distant floating celestial observatory domes on left & right horizon
    drawFloatingIslandMass(ctx, W * 0.14, H * 0.48, 215, 122, {
      rockFill: '#203352',
      rockBottom: '#111e35',
      rockShadow: '#0a1324',
      grassFill: '#1c2f4d',
      grassBottom: '#111f36',
      inkColor: '#060c17',
      seed: 1901,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    drawPaperObservatoryDome(ctx, W * 0.14, H * 0.475, 34, {
      wallFill: '#283f62',
      wallBottom: '#162742',
      domeFill: '#334e75',
      domeBottom: '#1b2f4f',
      bevelLight: '#a9c9eb',
      windowGlow: '#fad47e',
    });

    drawFloatingIslandMass(ctx, W * 0.87, H * 0.45, 225, 128, {
      rockFill: '#203352',
      rockBottom: '#111e35',
      rockShadow: '#0a1324',
      grassFill: '#1c2f4d',
      grassBottom: '#111f36',
      inkColor: '#060c17',
      seed: 1933,
      vines: false,
      pebbles: true,
      wildflowers: false,
    });
    drawPaperLighthouse(ctx, W * 0.87, H * 0.445, 96, {
      stoneFill: '#294063',
      stoneBottom: '#162742',
      capFill: '#3c5882',
      capBottom: '#1d3252',
      beaconGlow: '#ffd87c',
      inkColor: '#070e1a',
      lit: true,
    });

    // Multi-tier moonlit silver-rimmed indigo paper cloud sea
    drawCloudCluster(ctx, W * 0.24, H * 0.80, [
      { dx: -260, dy: 28, r: 98 },
      { dx: -110, dy: -10, r: 114 },
      { dx: 45, dy: -24, r: 118 },
      { dx: 195, dy: 12, r: 102 },
    ], {
      fill: '#223656',
      fillBottom: '#111e36',
      topHighlight: '#42608c',
      rimColor: 'rgba(178, 212, 245, 0.56)',
      inkColor: 'rgba(148, 184, 222, 0.34)',
      shadowBlur: 14,
    });

    drawCloudCluster(ctx, W * 0.76, H * 0.78, [
      { dx: -220, dy: 24, r: 96 },
      { dx: -65, dy: -16, r: 116 },
      { dx: 95, dy: -28, r: 122 },
      { dx: 245, dy: 18, r: 104 },
    ], {
      fill: '#243a5c',
      fillBottom: '#122038',
      topHighlight: '#456594',
      rimColor: 'rgba(178, 212, 245, 0.56)',
      inkColor: 'rgba(148, 184, 222, 0.34)',
      shadowBlur: 14,
    });
  },
};

REGISTRY['arch-spire-frame'] = {
  width: 1440,
  height: 360,
  transparent: true,
  prompt: 'Ornate upper-corner moonlit cut-paper stone observatory dome arches framing the starlit sky of Observatory Spire.',
  draw(ctx, W, H) {
    // Left upper observatory dome proscenium corner
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(-20, -20);
        c.lineTo(W * 0.25, -20);
        c.quadraticCurveTo(W * 0.09, H * 0.20, W * 0.04, H * 0.92);
        c.lineTo(-20, H * 0.92);
        c.closePath();
      },
      {
        fill: '#1b2d4a',
        fillBottom: '#0f1b30',
        bevelLight: '#9bc0e6',
        bevelWidth: 1.8,
        inkColor: '#060c17',
        inkWidth: 1.4,
        shadowBlur: 18,
      },
    );
    // Right upper observatory dome proscenium corner
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(W + 20, -20);
        c.lineTo(W * 0.75, -20);
        c.quadraticCurveTo(W * 0.91, H * 0.20, W * 0.96, H * 0.92);
        c.lineTo(W + 20, H * 0.92);
        c.closePath();
      },
      {
        fill: '#1b2d4a',
        fillBottom: '#0f1b30',
        bevelLight: '#9bc0e6',
        bevelWidth: 1.8,
        inkColor: '#060c17',
        inkWidth: 1.4,
        shadowBlur: 18,
      },
    );

    // Subtle brass celestial degree arc ticks etched near upper corners
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 188, 114, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 215, 0.12, 1.38);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W, 0, 215, Math.PI - 1.38, Math.PI - 0.12);
    ctx.stroke();
    ctx.restore();
  },
};

REGISTRY['arch-spire-balcony'] = {
  width: 1440,
  height: 480,
  transparent: true,
  prompt: 'Sumptuous moonlit Observatory Spire terrace with classical stone cloister balustrade, brass telescope, brass armillary sphere, warm stone lantern pavilion, side turret dome, and midnight cypresses.',
  draw(ctx, W, H) {
    // Silver moonlit waterfall cascading off the right cliff flank
    drawPaperWaterfall(ctx, W * 0.76, H * 0.62, 160, 18, {
      waterLight: '#bcd6ee',
      waterMid: '#688eb8',
      waterDeep: '#3b5c85',
      mistAlpha: 0.45,
    });

    // Main floating midnight observatory cliff mass
    drawFloatingIslandMass(ctx, W * 0.5, H * 0.59, W * 0.95, 250, {
      rockFill: '#2c4466',
      rockBottom: '#15253e',
      rockShadow: '#0d1729',
      grassFill: '#233b59',
      grassBottom: '#15263d',
      inkColor: '#070e1a',
      seed: 2001,
      vines: true,
      pebbles: true,
      wildflowers: false,
      flatTop: true,
    });

    // Side observatory turret dome tucked neatly on far-left terrace shoulder
    drawPaperObservatoryDome(ctx, W * 0.125, H * 0.46, 36, {
      wallFill: '#2a4164',
      wallBottom: '#162640',
      domeFill: '#355078',
      domeBottom: '#1d3252',
      bevelLight: '#a9c7e6',
      windowGlow: '#fad47c',
    });

    // Classical stone cloister parapet balustrade
    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(W * 0.11, H * 0.45, W * 0.78, 60, 4);
      },
      {
        fill: '#375173',
        fillBottom: '#1d304c',
        bevelLight: '#b3d0ee',
        bevelWidth: 2.3,
        shadowColor: 'rgba(5, 10, 20, 0.52)',
        shadowBlur: 18,
        inkColor: '#09111f',
        inkWidth: 1.4,
        extraInside: (c) => {
          c.fillStyle = 'rgba(10, 20, 36, 0.74)';
          for (let i = 0; i < 13; i++) {
            const ax = lerp(W * 0.15, W * 0.85, i / 12);
            c.beginPath();
            c.roundRect(ax - 12, H * 0.485, 24, 36, [12, 12, 2, 2]);
            c.fill();
          }
        },
      },
    );

    // Carved stone corner plinths on the parapet
    for (const px of [W * 0.12, W * 0.34, W * 0.66, W * 0.88]) {
      paintCutPaper(
        ctx,
        (c) => {
          c.roundRect(px - 14, H * 0.425, 28, 74, 3);
        },
        {
          fill: '#3f5a7d',
          fillBottom: '#213552',
          bevelLight: '#bad6f2',
          inkColor: '#09111f',
          inkWidth: 1.25,
          shadowBlur: 8,
        },
      );
    }

    // Brass refracting telescope mounted on left stone plinth
    ctx.save();
    ctx.translate(W * 0.22, H * 0.45);
    ctx.strokeStyle = '#9bb6d4';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(-18, 4);
    ctx.moveTo(0, -32);
    ctx.lineTo(16, 4);
    ctx.stroke();
    ctx.rotate(-0.42);
    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(-26, -40, 82, 14, 3);
      },
      {
        fill: '#dfa95b',
        fillBottom: '#996c30',
        bevelLight: '#fff0c4',
        inkColor: '#121c2c',
        inkWidth: 1.25,
        shadowBlur: 8,
      },
    );
    ctx.restore();

    // Classical brass armillary sphere on pedestal on right-center parapet
    drawPaperArmillarySphere(ctx, W * 0.66, H * 0.425, 24);

    // Warm glowing stone signal lantern on right parapet
    const lx = W * 0.79;
    const ly = H * 0.45;
    const glow = ctx.createRadialGradient(lx, ly - 34, 4, lx, ly - 34, 68);
    glow.addColorStop(0, 'rgba(250, 206, 118, 0.68)');
    glow.addColorStop(0.5, 'rgba(232, 152, 74, 0.20)');
    glow.addColorStop(1, 'rgba(232, 152, 74, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly - 34, 68, 0, Math.PI * 2);
    ctx.fill();

    paintCutPaper(
      ctx,
      (c) => {
        c.roundRect(lx - 11, ly - 48, 22, 32, 3);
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
        c.moveTo(lx - 17, ly - 46);
        c.lineTo(lx, ly - 62);
        c.lineTo(lx + 17, ly - 46);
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

    // Layered midnight cypress & cedar forest flanking both sides
    drawCutPaperPine(ctx, W * 0.045, H * 0.59, 250, 82, {
      fill: '#1e324d',
      shadowFill: '#101d30',
      inkColor: '#060c17',
      bevelLight: '#8bb0d6',
      tiers: 6,
      seed: 2029,
    });
    drawCutPaperPine(ctx, W * 0.10, H * 0.59, 165, 58, {
      fill: '#273e5e',
      shadowFill: '#162740',
      inkColor: '#060c17',
      bevelLight: '#98bce0',
      tiers: 5,
      seed: 2039,
    });
    drawCutPaperPine(ctx, W * 0.955, H * 0.59, 250, 82, {
      fill: '#1e324d',
      shadowFill: '#101d30',
      inkColor: '#060c17',
      bevelLight: '#8bb0d6',
      tiers: 6,
      seed: 2053,
    });
    drawCutPaperPine(ctx, W * 0.895, H * 0.59, 168, 60, {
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

    const halo = ctx.createRadialGradient(cx - 8, cy + 6, R * 0.25, cx, cy, 128);
    halo.addColorStop(0, 'rgba(247, 206, 114, 0.28)');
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
