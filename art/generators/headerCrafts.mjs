/**
 * Pure-Code Procedural Generators: Bespoke 300gsm Cut-Paper Header Crafts.
 *
 * Produces five crisp 2x HiDPI tactile papercraft assets for the top proscenium
 * header (`PaperRibbon.tsx`):
 *   - `header-deckle-mask.webp`: Hand-torn organic cotton paper bottom edge mask.
 *   - `header-origami-crest.webp`: Layered 3-stock folded paper mountain crest beside MFZ.
 *   - `header-tab-light.webp`: Die-cut 300gsm cotton bookmark tab with stitched brass eyelet.
 *   - `header-tab-dark.webp`: Dyed slate-cotton bookmark tab with gilded fold trim.
 *   - `header-paper-glider.webp`: Hand-folded origami paper dart riding the scroll thread.
 */

export const HEADER_CRAFTS_CLIENT_SOURCE = /* js */ `
/* 1. Hand-torn 300gsm deckle-edge alpha mask for header bottom valance (1440x24 RGBA) */
REGISTRY['header-deckle-mask'] = {
  width: 1440,
  height: 24,
  transparent: true,
  prompt: 'Pure-code 2x HiDPI procedural hand-torn 300gsm fibrous cotton paper bottom deckle edge alpha mask for the adaptive proscenium header valance.',
  draw(ctx, W, H) {
    const noise = createNoise1D(9101);
    const rand = createRng(9127);

    // Core opaque torn sheet silhouette
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(W + 2, -2);
    ctx.lineTo(W + 2, 10);

    const steps = 720;
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const x = u * W;
      const edgeY = 12.2 + fbm1D(noise, u * 44, 4, 2.2, 0.52) * 5.8;
      ctx.lineTo(x, clamp(edgeY, 6.0, H - 3.5));
    }
    ctx.closePath();
    ctx.fill();

    // Soft feathered cotton micro-fibers right along the torn edge
    for (let i = 0; i < 420; i++) {
      const u = rand();
      const x = u * W;
      const baseEdge = 12.2 + fbm1D(noise, u * 44, 4, 2.2, 0.52) * 5.8;
      const len = 1.6 + rand() * 3.4;
      const ang = (rand() - 0.5) * 1.1;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.28 + rand() * 0.48).toFixed(2) + ')';
      ctx.lineWidth = 0.55 + rand() * 0.65;
      ctx.beginPath();
      ctx.moveTo(x, baseEdge - 1.2);
      ctx.lineTo(x + Math.sin(ang) * len, Math.min(H - 1, baseEdge + len));
      ctx.stroke();
    }
    ctx.restore();
  },
};

/* 2. Hand-folded layered origami mountain-and-sun crest beside MFZ (112x112 RGBA) */
REGISTRY['header-origami-crest'] = {
  width: 112,
  height: 112,
  transparent: true,
  prompt: 'Pure-code 2x HiDPI 3-layer folded 300gsm origami mountain and sun crest medallion with cotton pulp tooth, sunlit paper-core bevels, architectural hatching, and brass pinhead.',
  draw(ctx, W, H) {
    const cx = W * 0.5;
    const cy = H * 0.52;

    // Layer 1: Warm apricot-ochre folded back diamond paper
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(cx, 10);
        c.lineTo(W - 11, cy);
        c.lineTo(cx, H - 9);
        c.lineTo(11, cy);
        c.closePath();
      },
      {
        fill: '#f0b36a',
        fillBottom: '#c97f3b',
        bevelLight: '#fff3d6',
        bevelWidth: 2.0,
        shadowColor: 'rgba(12, 24, 32, 0.34)',
        shadowBlur: 9,
        shadowOffsetX: 2,
        shadowOffsetY: 5,
        inkColor: '#2c3d46',
        inkWidth: 1.45,
        grainAlpha: 0.44,
        extraInside: (c) => {
          // Subtle diagonal origami fold crease across upper sun facet
          c.save();
          c.fillStyle = rgba('#9d581f', 0.16);
          c.beginPath();
          c.moveTo(cx, 10);
          c.lineTo(W - 11, cy);
          c.lineTo(cx, cy + 4);
          c.closePath();
          c.fill();
          c.restore();
        },
      },
    );

    // Layer 2: Sunlit cream cotton mid-mountain fold
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(16, cy + 2);
        c.lineTo(cx - 8, 30);
        c.lineTo(cx + 12, cy + 6);
        c.lineTo(cx + 24, 38);
        c.lineTo(W - 15, cy + 2);
        c.lineTo(cx, H - 11);
        c.closePath();
      },
      {
        fill: '#fbf5e8',
        fillBottom: '#e5d6bc',
        bevelLight: '#ffffff',
        bevelWidth: 1.9,
        shadowColor: 'rgba(14, 28, 36, 0.32)',
        shadowBlur: 7,
        shadowOffsetX: 1,
        shadowOffsetY: -2,
        inkColor: '#1f313b',
        inkWidth: 1.4,
        grainAlpha: 0.46,
        extraInside: (c) => {
          // Right-hand mountain shadow facet with crisp architectural hatching
          const rightFacet = (rc) => {
            rc.moveTo(cx - 8, 30);
            rc.lineTo(cx + 12, cy + 6);
            rc.lineTo(cx - 2, H - 11);
            rc.lineTo(cx - 8, cy + 8);
            rc.closePath();
          };
          c.save();
          c.beginPath();
          rightFacet(c);
          c.fillStyle = rgba('#cbb89a', 0.46);
          c.fill();
          c.restore();

          hatchClipped(
            c,
            rightFacet,
            { x: cx - 12, y: 28, w: 32, h: 72 },
            { color: '#2b3e48', alpha: 0.28, spacing: 4.2, angleDeg: 40, lineWidth: 0.85, seed: 9201 },
          );
        },
      },
    );

    // Layer 3: Deep pine foreground origami peak fold
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(22, cy + 12);
        c.lineTo(cx + 3, 47);
        c.lineTo(W - 22, cy + 12);
        c.lineTo(cx, H - 11);
        c.closePath();
      },
      {
        fill: '#2b4a4f',
        fillBottom: '#182d31',
        bevelLight: '#a9c7c3',
        bevelWidth: 1.7,
        shadowColor: 'rgba(8, 18, 22, 0.36)',
        shadowBlur: 7,
        shadowOffsetX: 1,
        shadowOffsetY: -2,
        inkColor: '#101f24',
        inkWidth: 1.4,
        grainAlpha: 0.36,
        extraInside: (c) => {
          // Shaded right half of foreground peak for crisp 3D paper fold
          c.save();
          c.beginPath();
          c.moveTo(cx + 3, 47);
          c.lineTo(W - 22, cy + 12);
          c.lineTo(cx, H - 11);
          c.closePath();
          c.fillStyle = rgba('#0d1b20', 0.34);
          c.fill();
          c.strokeStyle = rgba('#f4ecdc', 0.32);
          c.lineWidth = 1.0;
          c.beginPath();
          c.moveTo(cx + 3, 47);
          c.lineTo(cx, H - 11);
          c.stroke();
          c.restore();
        },
      },
    );

    // Tiny punched brass bookbinder pin at upper sun apex
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, 22.5, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff5dc';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#7f4c1c';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 0.8, 21.6, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#f0b36a';
    ctx.fill();
    ctx.restore();
  },
};

/* 3. Light-chapter die-cut 300gsm archival cotton bookmark slip (240x88 RGBA) */
REGISTRY['header-tab-light'] = {
  width: 240,
  height: 88,
  transparent: true,
  prompt: 'Pure-code 2x HiDPI die-cut 300gsm warm archival cotton bookbinder index bookmark tab with beveled dog-ear lower corners, subtle stitched ochre trim, and punched brass eyelet.',
  draw(ctx, W, H) {
    const padX = 12;
    const topY = -4;
    const botY = H - 15;
    const cham = 11;

    const traceTab = (c) => {
      c.moveTo(padX, topY);
      c.lineTo(W - padX, topY);
      c.lineTo(W - padX, botY - cham);
      c.lineTo(W - padX - cham, botY);
      c.lineTo(padX + cham, botY);
      c.lineTo(padX, botY - cham);
      c.closePath();
    };

    paintCutPaper(ctx, traceTab, {
      fill: '#faf4e7',
      fillBottom: '#ede1cb',
      bevelLight: '#ffffff',
      bevelWidth: 2.0,
      shadowColor: 'rgba(18, 33, 43, 0.24)',
      shadowBlur: 11,
      shadowOffsetX: 0,
      shadowOffsetY: 5,
      inkColor: '#8c6e4b',
      inkWidth: 1.25,
      grainAlpha: 0.45,
      extraInside: (c) => {
        // Subtle pressed top shadow where tab emerges from header rail
        const topGrad = c.createLinearGradient(0, 0, 0, 14);
        topGrad.addColorStop(0, 'rgba(34, 48, 56, 0.16)');
        topGrad.addColorStop(1, 'rgba(34, 48, 56, 0)');
        c.fillStyle = topGrad;
        c.fillRect(padX, 0, W - padX * 2, 14);

        // Warm ochre lower fold bar & delicate bookbinder stitch rule
        c.fillStyle = '#c97e3c';
        c.fillRect(padX + cham + 8, botY - 4.5, W - (padX + cham + 8) * 2, 2.2);

        c.save();
        c.strokeStyle = rgba('#8c5220', 0.34);
        c.lineWidth = 0.9;
        c.setLineDash([4, 3.5]);
        c.beginPath();
        c.moveTo(padX + 10, botY - 9.5);
        c.lineTo(W - padX - 10, botY - 9.5);
        c.stroke();
        c.restore();

        // Crisp paper corner dog-ear shadow facets at lower-left & lower-right
        c.fillStyle = rgba('#b49b76', 0.28);
        c.beginPath();
        c.moveTo(W - padX, botY - cham);
        c.lineTo(W - padX - cham, botY);
        c.lineTo(W - padX - cham, botY - cham);
        c.closePath();
        c.fill();
      },
    });
  },
};

/* 4. Dark-chapter die-cut slate-cotton bookmark slip with gold trim (240x88 RGBA) */
REGISTRY['header-tab-dark'] = {
  width: 240,
  height: 88,
  transparent: true,
  prompt: 'Pure-code 2x HiDPI die-cut 300gsm deep dyed slate-cotton bookbinder index bookmark tab with beveled corners, gilded ochre stitch rule, and crisp studio shadow.',
  draw(ctx, W, H) {
    const padX = 12;
    const topY = -4;
    const botY = H - 15;
    const cham = 11;

    const traceTab = (c) => {
      c.moveTo(padX, topY);
      c.lineTo(W - padX, topY);
      c.lineTo(W - padX, botY - cham);
      c.lineTo(W - padX - cham, botY);
      c.lineTo(padX + cham, botY);
      c.lineTo(padX, botY - cham);
      c.closePath();
    };

    paintCutPaper(ctx, traceTab, {
      fill: '#2a303a',
      fillBottom: '#1c222b',
      bevelLight: '#858d99',
      bevelWidth: 1.5,
      shadowColor: 'rgba(4, 8, 14, 0.46)',
      shadowBlur: 12,
      shadowOffsetX: 0,
      shadowOffsetY: 5,
      inkColor: '#697280',
      inkWidth: 1.15,
      grainAlpha: 0.34,
      extraInside: (c) => {
        const topGrad = c.createLinearGradient(0, 0, 0, 14);
        topGrad.addColorStop(0, 'rgba(6, 12, 18, 0.34)');
        topGrad.addColorStop(1, 'rgba(6, 12, 18, 0)');
        c.fillStyle = topGrad;
        c.fillRect(padX, 0, W - padX * 2, 14);

        // Warm gilded lower edge trim & subtle stitched line
        c.fillStyle = '#f0b36a';
        c.fillRect(padX + cham + 8, botY - 4.5, W - (padX + cham + 8) * 2, 2.2);

        c.save();
        c.strokeStyle = rgba('#f0b36a', 0.32);
        c.lineWidth = 0.9;
        c.setLineDash([4, 3.5]);
        c.beginPath();
        c.moveTo(padX + 10, botY - 9.5);
        c.lineTo(W - padX - 10, botY - 9.5);
        c.stroke();
        c.restore();

        c.fillStyle = rgba('#0b161c', 0.36);
        c.beginPath();
        c.moveTo(W - padX, botY - cham);
        c.lineTo(W - padX - cham, botY);
        c.lineTo(W - padX - cham, botY - cham);
        c.closePath();
        c.fill();
      },
    });
  },
};

/* 5. Miniature hand-folded origami paper glider riding the scroll stitch thread (84x56 RGBA) */
REGISTRY['header-paper-glider'] = {
  width: 84,
  height: 56,
  transparent: true,
  prompt: 'Pure-code 2x HiDPI miniature hand-folded 300gsm ivory and ochre origami paper glider pointing right with crisp fold creases, shaded fuselage valley, and drop shadow.',
  draw(ctx, W, H) {
    const nose = [W - 7, H * 0.44];
    const farTail = [13, 8];
    const valleyTail = [24, H * 0.46];
    const keelTail = [22, H - 9];
    const nearTail = [10, H * 0.30];

    // Subtle overall cast shadow beneath paper dart
    ctx.save();
    ctx.shadowColor = 'rgba(12, 24, 34, 0.34)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#f8f2e4';
    ctx.beginPath();
    ctx.moveTo(nose[0], nose[1]);
    ctx.lineTo(farTail[0], farTail[1]);
    ctx.lineTo(nearTail[0], nearTail[1]);
    ctx.lineTo(valleyTail[0], valleyTail[1]);
    ctx.lineTo(keelTail[0], keelTail[1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 1. Far upper wing
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(nose[0], nose[1]);
        c.lineTo(farTail[0], farTail[1]);
        c.lineTo(valleyTail[0], valleyTail[1] - 4);
        c.closePath();
      },
      {
        fill: '#fbf6ea',
        fillBottom: '#e7dac2',
        bevelLight: '#ffffff',
        bevelWidth: 1.4,
        shadowBlur: 0,
        inkColor: '#1e303a',
        inkWidth: 1.35,
        grainAlpha: 0.35,
      },
    );

    // 2. Inner fuselage valley fold (warm apricot-gold highlight!)
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(nose[0], nose[1]);
        c.lineTo(valleyTail[0], valleyTail[1] - 2);
        c.lineTo(keelTail[0], keelTail[1]);
        c.closePath();
      },
      {
        fill: '#f0b36a',
        fillBottom: '#b9712e',
        bevelLight: '#ffe9be',
        bevelWidth: 1.1,
        shadowBlur: 0,
        inkColor: '#1e303a',
        inkWidth: 1.35,
        grainAlpha: 0.3,
      },
    );

    // 3. Lower keel return crease (gives authentic 3D folded dart underside)
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(valleyTail[0], valleyTail[1] - 1);
        c.lineTo(keelTail[0], keelTail[1]);
        c.lineTo(valleyTail[0] + 14, valleyTail[1] + 5);
        c.closePath();
      },
      {
        fill: '#cfb996',
        fillBottom: '#aa906b',
        bevelLight: '#f4e8d2',
        bevelWidth: 0.9,
        shadowBlur: 0,
        inkColor: '#1e303a',
        inkWidth: 1.25,
        grainAlpha: 0.28,
      },
    );

    // 4. Crisp sunlit near wing
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(nose[0], nose[1]);
        c.lineTo(nearTail[0], nearTail[1]);
        c.lineTo(valleyTail[0], valleyTail[1] - 2);
        c.closePath();
      },
      {
        fill: '#fffaf0',
        fillBottom: '#efe2cb',
        bevelLight: '#ffffff',
        bevelWidth: 1.5,
        shadowBlur: 0,
        inkColor: '#1e303a',
        inkWidth: 1.4,
        grainAlpha: 0.35,
      },
    );
  },
};
`;
