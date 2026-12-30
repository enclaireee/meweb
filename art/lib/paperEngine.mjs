/**
 * Pure-Code 300gsm Cut-Paper & Architectural Kirigami Engine (Browser/Skia Canvas 2D).
 *
 * Designed to run at 2x HiDPI supersampling inside headless Chrome's Skia engine,
 * producing razor-sharp, tactile, hand-inked cut-paper layers with zero AI artifacts:
 *  - Deterministic seeded PRNG (`mulberry32`) for 100% reproducible art builds
 *  - Procedural 300gsm cotton/kraft paper pulp & stray-fiber texture tile generator
 *  - True physical cardstock cut-edge lighting: directional studio cast shadow,
 *    crisp 1.4px upper sunlit bevel core highlight, and dark rim cut crease
 *  - Organic hand-inked nib stroke renderer & clipped engraving cross-hatching
 *  - Reusable architectural & botanical papercraft primitives (faceted mountain
 *    strata, layered pine silhouettes, scalloped fern fronds, lattice steel
 *    transmission pylons, Universitas Indonesia Rektorat pagoda elevation,
 *    stepped contour terraces, and recessed shadowbox matboard frames)
 */

export const PAPER_ENGINE_CLIENT_SOURCE = /* js */ `
// ============================================================================
// 1. DETERMINISTIC PRNG & MATH UTILITIES
// ============================================================================
function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r, g, b) {
  const f = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}

function mixHex(c1, c2, t) {
  const a = hexToRgb(c1);
  const b = hexToRgb(c2);
  return rgbToHex(lerp(a.r, b.r, t), lerp(a.g, b.g, t), lerp(a.b, b.b, t));
}

function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return \`rgba(\${r},\${g},\${b},\${alpha})\`;
}

// 1D smooth value noise + fBm for organic ridges, clouds, and hand-torn edges
function createNoise1D(seed) {
  const rng = createRng(seed);
  const table = new Float32Array(512);
  for (let i = 0; i < 512; i++) table[i] = rng() * 2 - 1;
  return function noise(x) {
    const xi = Math.floor(x);
    const xf = x - xi;
    const u = xf * xf * (3 - 2 * xf);
    const a = table[((xi % 512) + 512) % 512];
    const b = table[(((xi + 1) % 512) + 512) % 512];
    return a + (b - a) * u;
  };
}

function fbm1D(noise, x, octaves = 4, lacunarity = 2.05, gain = 0.5) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise(x * freq) * amp;
    norm += amp;
    freq *= lacunarity;
    amp *= gain;
  }
  return sum / Math.max(1e-6, norm);
}

// ============================================================================
// 2. PROCEDURAL 300GSM PAPER PULP & COTTON FIBER PATTERN CACHE
// ============================================================================
let _paperGrainPattern = null;
let _fineFiberCanvas = null;

function getPaperGrainCanvas(size = 256, seed = 4201) {
  if (_fineFiberCanvas) return _fineFiberCanvas;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const d = img.data;
  const rng = createRng(seed);

  // Fine cold-press cotton tooth centered around bright neutral luminance (~244)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const fine = (rng() - 0.5) * 18;
      const weave = Math.sin(x * 0.42) * Math.cos(y * 0.38) * 3.2;
      const lum = clamp(244 + fine + weave, 224, 255);
      d[idx] = lum;
      d[idx + 1] = clamp(lum - 2, 220, 255);
      d[idx + 2] = clamp(lum - 6, 214, 255);
      d[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  // Microscopic curved cotton & linen fibers pressed into the 300gsm sheet
  g.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 3 + rng() * 9;
    const ang = rng() * Math.PI * 2;
    const bend = (rng() - 0.5) * 3;
    const dark = rng() < 0.58;
    g.strokeStyle = dark
      ? \`rgba(96, 82, 64, \${0.035 + rng() * 0.055})\`
      : \`rgba(255, 252, 244, \${0.08 + rng() * 0.12})\`;
    g.lineWidth = 0.5 + rng() * 0.7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend,
      y + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len,
    );
    g.stroke();
  }

  // Subtle natural organic pulp flecks
  for (let i = 0; i < 95; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.4 + rng() * 0.9;
    g.fillStyle = \`rgba(84, 68, 50, \${0.04 + rng() * 0.05})\`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  _fineFiberCanvas = c;
  return c;
}

function getPaperPattern(ctx) {
  if (!_paperGrainPattern) {
    _paperGrainPattern = ctx.createPattern(getPaperGrainCanvas(), 'repeat');
  }
  return _paperGrainPattern;
}

// ============================================================================
// 3. CORE CUT-PAPER LAYER & HAND-INKED NIB PRIMITIVES
// ============================================================================

/**
 * Draws a physical 300gsm cut-paper shape with:
 *  1. Directional studio drop shadow onto sheets behind it
 *  2. Directional matte paper gradient fill (upper-left warm key light)
 *  3. Clipped 300gsm cotton pulp & fiber tooth overlay (multiply)
 *  4. Crisp 1.4px sunlit cut-edge paper-core bevel lip (shifted down-right inside clip)
 *  5. Optional delicate architectural pen-ink outline
 */
function paintCutPaper(ctx, drawPath, opts = {}) {
  const {
    fill = '#e6dac5',
    fillBottom = null,
    gradStart = null,
    gradEnd = null,
    shadowColor = 'rgba(14, 24, 30, 0.34)',
    shadowBlur = 14,
    shadowOffsetX = 3,
    shadowOffsetY = 7,
    bevelLight = null,
    bevelWidth = 1.6,
    bevelShiftX = 0.7,
    bevelShiftY = 1.35,
    inkColor = null,
    inkWidth = 1.25,
    grainAlpha = 0.42,
    extraInside = null,
  } = opts;

  const bottomCol = fillBottom || mixHex(fill, '#121c22', 0.12);
  const topBevel = bevelLight || mixHex(fill, '#fffaf0', 0.46);

  // Pass 1: Cast shadow + base paper sheet fill
  ctx.save();
  if (shadowBlur > 0) {
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetX = shadowOffsetX;
    ctx.shadowOffsetY = shadowOffsetY;
  }
  ctx.beginPath();
  drawPath(ctx);
  if (gradStart && gradEnd) {
    const gr = ctx.createLinearGradient(gradStart[0], gradStart[1], gradEnd[0], gradEnd[1]);
    gr.addColorStop(0, fill);
    gr.addColorStop(1, bottomCol);
    ctx.fillStyle = gr;
  } else {
    const h = ctx.canvas.height;
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, fill);
    gr.addColorStop(1, bottomCol);
    ctx.fillStyle = gr;
  }
  ctx.fill();
  ctx.restore();

  // Pass 2: Clipped interior — 300gsm paper tooth + custom facets/hatching + sunlit cut-edge bevel
  ctx.save();
  ctx.beginPath();
  drawPath(ctx);
  ctx.clip();

  if (extraInside) {
    extraInside(ctx);
  }

  // Multiply cotton fiber grain across paper face
  if (grainAlpha > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = grainAlpha;
    ctx.fillStyle = getPaperPattern(ctx);
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }

  // Crisp sunlit 0.4mm cardstock cut-edge highlight along upper silhouette
  if (bevelWidth > 0) {
    ctx.save();
    ctx.translate(bevelShiftX, bevelShiftY);
    ctx.beginPath();
    drawPath(ctx);
    ctx.strokeStyle = rgba(topBevel, 0.72);
    ctx.lineWidth = bevelWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Pass 3: Fine hand-inked architectural outline (crisp pen nib edge)
  if (inkColor && inkWidth > 0) {
    ctx.save();
    ctx.beginPath();
    drawPath(ctx);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = inkWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws an organic hand-inked polyline with subtle micro-nib wobble so lines feel
 * drawn with a fine Sakura Pigma Micron pen on 300gsm cotton rather than rigid CAD.
 */
function inkPolyline(ctx, pts, opts = {}) {
  if (!pts || pts.length < 2) return;
  const {
    color = '#1b2b34',
    width = 1.25,
    wobble = 0.65,
    seed = 17,
    alpha = 0.9,
  } = opts;
  const rng = createRng(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) * 0.5 + (rng() - 0.5) * wobble * 1.4;
    const my = (y0 + y1) * 0.5 + (rng() - 0.5) * wobble * 1.4;
    ctx.quadraticCurveTo(mx, my, x1 + (rng() - 0.5) * wobble * 0.4, y1 + (rng() - 0.5) * wobble * 0.4);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Architectural pen hatching clipped to an arbitrary polygon/path.
 */
function hatchClipped(ctx, clipPathFn, bounds, opts = {}) {
  const {
    color = '#1c2d36',
    alpha = 0.24,
    spacing = 5.5,
    angleDeg = -52,
    lineWidth = 0.85,
    seed = 91,
    cross = false,
  } = opts;
  const rng = createRng(seed);
  const { x, y, w, h } = bounds;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const diag = Math.hypot(w, h) * 0.65;

  const drawPass = (deg, passAlpha) => {
    const rad = (deg * Math.PI) / 180;
    ctx.save();
    ctx.beginPath();
    clipPathFn(ctx);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    ctx.strokeStyle = color;
    ctx.globalAlpha = passAlpha;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    for (let pos = -diag; pos <= diag; pos += spacing) {
      const jitter = (rng() - 0.5) * 0.8;
      ctx.beginPath();
      ctx.moveTo(pos + jitter, -diag);
      ctx.quadraticCurveTo(
        pos + (rng() - 0.5) * 1.4,
        0,
        pos + (rng() - 0.5) * 0.9,
        diag,
      );
      ctx.stroke();
    }
    ctx.restore();
  };

  drawPass(angleDeg, alpha);
  if (cross) {
    drawPass(angleDeg + 78, alpha * 0.52);
  }
}

// ============================================================================
// 4. FACETED CUT-PAPER MOUNTAIN RIDGE BUILDER
// ============================================================================

/**
 * Generates an expressive, multi-peaked Alpine/Volcanic mountain ridge profile
 * with crisp summit peaks, saddles, and secondary shoulder facets.
 */
function buildMountainRidge(W, H, peaks, baseBottomY, seed = 101, detailAmp = 12) {
  const noise = createNoise1D(seed);
  const subNoise = createNoise1D(seed + 409);
  const pts = [];
  const sorted = [...peaks].sort((a, b) => a.x - b.x);
  const steps = Math.max(180, Math.round(W / 4.5));

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = u * W;
    let y = sorted[0].y;
    for (let k = 0; k < sorted.length - 1; k++) {
      const a = sorted[k];
      const b = sorted[k + 1];
      if (u >= a.x && u <= b.x) {
        const localT = (u - a.x) / Math.max(1e-5, b.x - a.x);
        // Sculpted glacial slope: steep near summit, gentler concave apron in saddle
        const shaped = localT < 0.5
          ? 0.5 * Math.pow(localT * 2, 1.24)
          : 1 - 0.5 * Math.pow((1 - localT) * 2, 1.24);
        // Subtle organic shoulder crag halfway down long ridges
        const shoulder = Math.sin(localT * Math.PI) * fbm1D(subNoise, u * 11, 3) * 0.065;
        y = lerp(a.y, b.y, shaped) + shoulder;
        break;
      }
    }
    if (u >= sorted[sorted.length - 1].x) y = sorted[sorted.length - 1].y;
    const n = fbm1D(noise, u * 24, 5) * detailAmp;
    pts.push([x, y * H + n]);
  }
  return { pts, sorted, bottomY: baseBottomY };
}

/**
 * Paints a full faceted cut-paper mountain sheet:
 * - Lit paper face + directional shadow facets descending from every summit ridge
 * - Clipped engraving cross-hatching on shadow slopes
 * - Crisp hand-inked ridge spine lines & silhouette contour
 */
function drawFacetedMountainLayer(ctx, W, H, ridgeSpec) {
  const {
    peaks,
    fill,
    fillBottom,
    shadowFacetColor,
    inkColor,
    bevelLight,
    hatchAlpha = 0.22,
    hatchSpacing = 6,
    shadowBlur = 14,
    shadowY = -4,
    seed = 202,
    detailAmp = 7,
    inkWidth = 1.4,
    ridgeLines = true,
  } = ridgeSpec;

  const { pts, sorted } = buildMountainRidge(W, H, peaks, H + 20, seed, detailAmp);
  const rng = createRng(seed + 77);

  const traceSilhouette = (c) => {
    c.moveTo(-20, H + 25);
    c.lineTo(-20, pts[0][1]);
    for (let i = 0; i < pts.length; i++) {
      c.lineTo(pts[i][0], pts[i][1]);
    }
    c.lineTo(W + 20, pts[pts.length - 1][1]);
    c.lineTo(W + 20, H + 25);
    c.closePath();
  };

  paintCutPaper(ctx, traceSilhouette, {
    fill,
    fillBottom,
    bevelLight,
    bevelWidth: 2.1,
    bevelShiftX: 0.6,
    bevelShiftY: 1.5,
    shadowColor: 'rgba(11, 20, 28, 0.32)',
    shadowBlur,
    shadowOffsetX: 0,
    shadowOffsetY: shadowY,
    inkColor,
    inkWidth,
    grainAlpha: 0.44,
    extraInside: (c) => {
      if (!ridgeLines) return;
      // For each summit (local minimum Y), draw a crisp shaded eastern/right paper facet + engraving hatching
      for (let k = 1; k < sorted.length - 1; k++) {
        const prev = sorted[k - 1];
        const curr = sorted[k];
        const next = sorted[k + 1];
        if (curr.y < prev.y && curr.y < next.y) {
          const sx = curr.x * W;
          const sy = curr.y * H;
          const valleyRx = next.x * W;
          const valleyRy = next.y * H;

          // Creased descending ridge spine from summit down-left-ish or down-right-ish
          const spineShift = (curr.spine ?? 0.04) * W;
          const midX = sx + spineShift * 0.45 + (rng() - 0.5) * 14;
          const midY = lerp(sy, H, 0.42);
          const footX = sx + spineShift + (rng() - 0.5) * 26;
          const footY = H + 20;

          const facetPath = (fc) => {
            fc.moveTo(sx, sy - 2);
            fc.lineTo(midX, midY);
            fc.lineTo(footX, footY);
            fc.lineTo(valleyRx + 40, H + 20);
            fc.lineTo(valleyRx, valleyRy);
            fc.closePath();
          };

          c.save();
          c.beginPath();
          facetPath(c);
          c.fillStyle = shadowFacetColor;
          c.globalAlpha = 0.42;
          c.fill();
          c.restore();

          // Architectural parallel slope hatching inside shadow facet
          if (hatchAlpha > 0) {
            hatchClipped(
              c,
              facetPath,
              {
                x: Math.min(sx, footX, valleyRx) - 10,
                y: sy - 5,
                w: Math.max(sx, footX, valleyRx) - Math.min(sx, footX, valleyRx) + 60,
                h: H - sy + 30,
              },
              {
                color: inkColor,
                alpha: hatchAlpha,
                spacing: hatchSpacing,
                angleDeg: -56 + (rng() - 0.5) * 8,
                lineWidth: 0.9,
                seed: seed + k * 31,
              },
            );
          }

          // Crisp ink crease down the summit spine
          inkPolyline(
            c,
            [
              [sx, sy],
              [lerp(sx, midX, 0.52) + (rng() - 0.5) * 5, lerp(sy, midY, 0.48)],
              [midX, midY],
              [footX, Math.min(H, footY)],
            ],
            { color: inkColor, width: inkWidth * 0.88, wobble: 0.8, seed: seed + k * 19, alpha: 0.72 },
          );

          // Secondary shoulder ridge crease on lit slope for sculptural depth
          const leftShoulderX = lerp(sx, prev.x * W, 0.48);
          const leftShoulderY = lerp(sy, prev.y * H, 0.52);
          inkPolyline(
            c,
            [
              [leftShoulderX, leftShoulderY],
              [leftShoulderX - 18, leftShoulderY + 46],
              [leftShoulderX - 38, Math.min(H, leftShoulderY + 110)],
            ],
            { color: inkColor, width: inkWidth * 0.62, wobble: 0.6, seed: seed + k * 43, alpha: 0.45 },
          );
        }
      }
    },
  });
}

// ============================================================================
// 5. BOTANICAL CUT-PAPER TREES, BOUGHS & FERNS
// ============================================================================

/**
 * Draws a sculptural layered cut-paper evergreen pine tree with tiered notched
 * boughs, central folded spine highlight/shadow split, and fine ink needles.
 */
function drawCutPaperPine(ctx, cx, baseY, height, width, opts = {}) {
  const {
    fill = '#3c6360',
    shadowFill = null,
    inkColor = '#142429',
    bevelLight = null,
    tiers = 5,
    seed = 505,
    shadowBlur = 10,
    inkWidth = 1.15,
    lean = 0,
  } = opts;
  const rng = createRng(seed);
  const darkSide = shadowFill || mixHex(fill, '#0c181c', 0.24);
  const litEdge = bevelLight || mixHex(fill, '#eef6f0', 0.42);
  const topY = baseY - height;

  const traceTree = (c) => {
    const leftPts = [];
    const rightPts = [];
    for (let t = 0; t < tiers; t++) {
      const f0 = t / tiers;
      const f1 = (t + 1) / tiers;
      const yTip = lerp(topY, baseY - height * 0.08, f1);
      const yIn = lerp(topY, baseY - height * 0.08, lerp(f0, f1, 0.72));
      const halfW = width * 0.5 * (0.28 + 0.76 * Math.pow(f1, 0.92)) * (0.94 + rng() * 0.12);
      const inW = halfW * (0.46 + rng() * 0.08);
      const xOff = lean * (1 - f1);
      rightPts.push([cx + xOff + halfW, yTip]);
      if (t < tiers - 1) rightPts.push([cx + xOff + inW, yIn + height * 0.03]);
      leftPts.push([cx + xOff - halfW, yTip]);
      if (t < tiers - 1) leftPts.push([cx + xOff - inW, yIn + height * 0.03]);
    }

    c.moveTo(cx + lean, topY);
    for (let i = 0; i < rightPts.length; i++) {
      const [px, py] = rightPts[i];
      if (i % 2 === 0) {
        const prev = i === 0 ? [cx + lean, topY] : rightPts[i - 1];
        c.quadraticCurveTo(lerp(prev[0], px, 0.45), lerp(prev[1], py, 0.65), px, py);
      } else {
        c.lineTo(px, py);
      }
    }
    // Scalloped base edge
    c.lineTo(cx + width * 0.14, baseY);
    c.lineTo(cx - width * 0.14, baseY);
    for (let i = leftPts.length - 1; i >= 0; i--) {
      const [px, py] = leftPts[i];
      if (i % 2 === 0) {
        const next = i === 0 ? [cx + lean, topY] : leftPts[i - 1];
        c.lineTo(px, py);
        c.quadraticCurveTo(lerp(px, next[0], 0.55), lerp(py, next[1], 0.35), next[0], next[1]);
      } else {
        c.lineTo(px, py);
      }
    }
    c.closePath();
  };

  paintCutPaper(ctx, traceTree, {
    fill,
    fillBottom: mixHex(fill, '#0d1a1f', 0.22),
    bevelLight: litEdge,
    bevelWidth: 1.5,
    bevelShiftX: 0.7,
    bevelShiftY: 1.1,
    shadowColor: 'rgba(8, 16, 20, 0.36)',
    shadowBlur,
    shadowOffsetX: 2,
    shadowOffsetY: 5,
    inkColor,
    inkWidth,
    grainAlpha: 0.38,
    extraInside: (c) => {
      // Folded origami right-half shadow facet for unmistakable 3D paper-fold pop
      c.save();
      c.beginPath();
      c.moveTo(cx + lean, topY);
      c.lineTo(cx + width * 0.8, baseY + 10);
      c.lineTo(cx, baseY + 10);
      c.closePath();
      c.fillStyle = darkSide;
      c.globalAlpha = 0.44;
      c.fill();
      c.restore();

      // Subtle central vertical crease + delicate needle strokes
      inkPolyline(
        c,
        [
          [cx + lean, topY + 3],
          [cx + lean * 0.4, lerp(topY, baseY, 0.55)],
          [cx, baseY - 2],
        ],
        { color: inkColor, width: 0.9, wobble: 0.4, seed: seed + 9, alpha: 0.55 },
      );

      for (let t = 1; t < tiers; t++) {
        const y = lerp(topY, baseY, t / tiers);
        const span = width * 0.3 * (t / tiers);
        inkPolyline(
          c,
          [
            [cx - span, y + 4],
            [cx, y - 3],
            [cx + span, y + 4],
          ],
          { color: inkColor, width: 0.75, wobble: 0.5, seed: seed + t * 17, alpha: 0.35 },
        );
      }
    },
  });
}

/**
 * Draws a curved botanical cut-paper fern frond (for cavern curtains & pine portals).
 */
function drawCutPaperFern(ctx, baseX, baseY, length, angleRad, opts = {}) {
  const {
    fill = '#2a4a4d',
    inkColor = '#0f2024',
    bevelLight = '#7ca2a0',
    leafPairs = 9,
    maxLeafLen = 42,
    curve = 0.25,
    shadowBlur = 10,
  } = opts;

  const traceFrond = (c) => {
    const spine = [];
    const leftEdge = [];
    const rightEdge = [];
    for (let i = 0; i <= leafPairs; i++) {
      const t = i / leafPairs;
      const a = angleRad + curve * t * t;
      const x = baseX + Math.cos(a) * length * t;
      const y = baseY + Math.sin(a) * length * t;
      spine.push({ x, y, a, t });
    }
    const nx = (a) => -Math.sin(a);
    const ny = (a) => Math.cos(a);

    c.moveTo(baseX, baseY);
    for (let i = 1; i < leafPairs; i++) {
      const p = spine[i];
      const prev = spine[i - 1];
      const env = Math.sin(p.t * Math.PI) * (1 - p.t * 0.18);
      const lLen = maxLeafLen * env;
      const tipX = p.x + Math.cos(p.a + 0.95) * lLen;
      const tipY = p.y + Math.sin(p.a + 0.95) * lLen;
      const stemX = lerp(prev.x, p.x, 0.78) + nx(p.a) * 3;
      const stemY = lerp(prev.y, p.y, 0.78) + ny(p.a) * 3;
      leftEdge.push({ stemX, stemY, tipX, tipY, px: p.x + nx(p.a) * 2.5, py: p.y + ny(p.a) * 2.5 });

      const rTipX = p.x + Math.cos(p.a - 0.95) * lLen;
      const rTipY = p.y + Math.sin(p.a - 0.95) * lLen;
      const rStemX = lerp(prev.x, p.x, 0.78) - nx(p.a) * 3;
      const rStemY = lerp(prev.y, p.y, 0.78) - ny(p.a) * 3;
      rightEdge.push({ stemX: rStemX, stemY: rStemY, tipX: rTipX, tipY: rTipY, px: p.x - nx(p.a) * 2.5, py: p.y - ny(p.a) * 2.5 });
    }

    for (const lf of leftEdge) {
      c.lineTo(lf.stemX, lf.stemY);
      c.quadraticCurveTo(lerp(lf.stemX, lf.tipX, 0.55), lerp(lf.stemY, lf.tipY, 0.35), lf.tipX, lf.tipY);
      c.quadraticCurveTo(lerp(lf.tipX, lf.px, 0.5), lerp(lf.tipY, lf.py, 0.65), lf.px, lf.py);
    }
    const tip = spine[spine.length - 1];
    c.lineTo(tip.x, tip.y);
    for (let i = rightEdge.length - 1; i >= 0; i--) {
      const rf = rightEdge[i];
      c.lineTo(rf.px, rf.py);
      c.quadraticCurveTo(lerp(rf.px, rf.tipX, 0.5), lerp(rf.py, rf.tipY, 0.35), rf.tipX, rf.tipY);
      c.quadraticCurveTo(lerp(rf.tipX, rf.stemX, 0.5), lerp(rf.tipY, rf.stemY, 0.65), rf.stemX, rf.stemY);
    }
    c.closePath();
  };

  paintCutPaper(ctx, traceFrond, {
    fill,
    fillBottom: mixHex(fill, '#0a1417', 0.25),
    bevelLight,
    bevelWidth: 1.3,
    shadowColor: 'rgba(6, 14, 18, 0.44)',
    shadowBlur,
    shadowOffsetX: 2,
    shadowOffsetY: 5,
    inkColor,
    inkWidth: 1.0,
    grainAlpha: 0.35,
  });
}

// ============================================================================
// 6. ARCHITECTURAL LANDMARKS (PGAS PYLONS & UI REKTORAT DOME)
// ============================================================================

/**
 * Draws an architectural high-voltage lattice transmission pylon in crisp dark
 * iron-ink paper silhouette with cross-bracing, 3 cantilevered cross-arms,
 * hanging ceramic insulator strings, and returns exact anchor coordinates for cables.
 */
function drawTransmissionPylon(ctx, cx, baseY, height, scale = 1, color = '#1b2b33') {
  const wBase = 58 * scale;
  const wWaist = 24 * scale;
  const wTop = 10 * scale;
  const topY = baseY - height;
  const waistY = baseY - height * 0.32;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle paper cast shadow behind steel lattice
  ctx.shadowColor = 'rgba(12, 22, 28, 0.28)';
  ctx.shadowBlur = 5 * scale;
  ctx.shadowOffsetX = 2 * scale;
  ctx.shadowOffsetY = 3 * scale;

  const legL = (y) => {
    if (y >= waistY) {
      const t = (y - waistY) / Math.max(1, baseY - waistY);
      return cx - lerp(wWaist, wBase, t) * 0.5;
    }
    const t = (y - topY) / Math.max(1, waistY - topY);
    return cx - lerp(wTop, wWaist, t) * 0.5;
  };
  const legR = (y) => cx + (cx - legL(y));

  // Main outer steel chords
  ctx.lineWidth = 2.6 * scale;
  ctx.beginPath();
  ctx.moveTo(legL(baseY), baseY);
  ctx.lineTo(legL(waistY), waistY);
  ctx.lineTo(legL(topY), topY);
  ctx.lineTo(cx, topY - 14 * scale);
  ctx.lineTo(legR(topY), topY);
  ctx.lineTo(legR(waistY), waistY);
  ctx.lineTo(legR(baseY), baseY);
  ctx.stroke();

  // Horizontal & X-bracing lattice bays
  ctx.lineWidth = 1.45 * scale;
  const bays = 7;
  for (let i = 0; i < bays; i++) {
    const y0 = lerp(topY, baseY, i / bays);
    const y1 = lerp(topY, baseY, (i + 1) / bays);
    ctx.beginPath();
    ctx.moveTo(legL(y0), y0);
    ctx.lineTo(legR(y0), y0);
    ctx.moveTo(legL(y0), y0);
    ctx.lineTo(legR(y1), y1);
    ctx.moveTo(legR(y0), y0);
    ctx.lineTo(legL(y1), y1);
    ctx.stroke();
  }

  // Three cantilevered cross-arms with truss gussets & hanging insulators
  const armLevels = [
    { frac: 0.16, span: 56 * scale },
    { frac: 0.36, span: 72 * scale },
    { frac: 0.55, span: 62 * scale },
  ];
  const anchors = [];

  for (const arm of armLevels) {
    const ay = topY + height * arm.frac;
    const ayUp = ay - 14 * scale;
    const xL = cx - arm.span;
    const xR = cx + arm.span;

    ctx.lineWidth = 2.1 * scale;
    ctx.beginPath();
    ctx.moveTo(xL, ay);
    ctx.lineTo(xR, ay);
    ctx.stroke();

    ctx.lineWidth = 1.4 * scale;
    ctx.beginPath();
    ctx.moveTo(xL, ay);
    ctx.lineTo(legL(ayUp), ayUp);
    ctx.moveTo(xR, ay);
    ctx.lineTo(legR(ayUp), ayUp);
    ctx.moveTo(lerp(xL, legL(ay), 0.5), ay);
    ctx.lineTo(legL(ayUp), ayUp);
    ctx.moveTo(lerp(xR, legR(ay), 0.5), ay);
    ctx.lineTo(legR(ayUp), ayUp);
    ctx.stroke();

    // Ceramic insulator bells at tips
    for (const tx of [xL, xR]) {
      ctx.lineWidth = 1.9 * scale;
      ctx.beginPath();
      ctx.moveTo(tx, ay);
      ctx.lineTo(tx, ay + 11 * scale);
      ctx.stroke();
    }
    anchors.push({ left: [xL, ay + 11 * scale], right: [xR, ay + 11 * scale] });
  }
  ctx.restore();
  return { top: [cx, topY - 14 * scale], anchors };
}

/**
 * Draws the iconic Universitas Indonesia Rektorat Building in crisp layered
 * cream/sandstone architectural cut-paper elevation (tiered Nusantara pagoda roof,
 * octagonal drum cupola, louvered concrete sun-breakers, and flanking colonnade wings).
 */
function drawRektoratBuilding(ctx, cx, baseY, scale = 1) {
  const S = scale;
  const wallLight = '#f4ebd8';
  const wallMid = '#e6d6bc';
  const wallShade = '#cbb492';
  const roofLight = '#d7be98';
  const roofShade = '#b4946c';
  const ink = '#242c30';

  // Flanking lower colonial/modernist colonnade wings (behind central tower)
  const wingW = 112 * S;
  const wingH = 62 * S;
  for (const dir of [-1, 1]) {
    const wx = dir < 0 ? cx - 64 * S - wingW : cx + 64 * S;
    const wy = baseY - wingH;

    // Wing body
    paintCutPaper(
      ctx,
      (c) => {
        c.rect(wx, wy, wingW, wingH + 14 * S);
      },
      {
        fill: dir < 0 ? wallLight : wallMid,
        fillBottom: wallShade,
        inkColor: ink,
        inkWidth: 1.2 * S,
        shadowBlur: 10 * S,
        bevelWidth: 1.3 * S,
        extraInside: (c) => {
          // Horizontal concrete brise-soleil balconies & window bays
          c.strokeStyle = ink;
          c.lineWidth = 0.9 * S;
          for (let fl = 0; fl < 3; fl++) {
            const fy = wy + 12 * S + fl * 17 * S;
            c.fillStyle = rgba('#3a4449', 0.58);
            for (let b = 0; b < 6; b++) {
              const bx = wx + 10 * S + b * 16 * S;
              c.fillRect(bx, fy, 10 * S, 9 * S);
              c.strokeRect(bx, fy, 10 * S, 9 * S);
            }
          }
        },
      },
    );

    // Pitched Nusantara eaves roof over wing
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(wx - 8 * S, wy + 2 * S);
        c.lineTo(wx + 12 * S, wy - 20 * S);
        c.lineTo(wx + wingW - 12 * S, wy - 20 * S);
        c.lineTo(wx + wingW + 8 * S, wy + 2 * S);
        c.closePath();
      },
      {
        fill: roofLight,
        fillBottom: roofShade,
        inkColor: ink,
        inkWidth: 1.2 * S,
        shadowBlur: 6 * S,
        bevelWidth: 1.4 * S,
        extraInside: (c) => {
          c.strokeStyle = rgba(ink, 0.35);
          c.lineWidth = 0.8 * S;
          for (let rx = wx + 4 * S; rx < wx + wingW; rx += 9 * S) {
            c.beginPath();
            c.moveTo(rx, wy - 20 * S);
            c.lineTo(rx + (dir * 3) * S, wy + 2 * S);
            c.stroke();
          }
        },
      },
    );
  }

  // Central iconic 7-story Rektorat tower block
  const towerW = 138 * S;
  const towerH = 128 * S;
  const tx = cx - towerW * 0.5;
  const ty = baseY - towerH;

  paintCutPaper(
    ctx,
    (c) => {
      c.rect(tx, ty, towerW, towerH + 16 * S);
    },
    {
      fill: wallLight,
      fillBottom: wallMid,
      inkColor: ink,
      inkWidth: 1.4 * S,
      shadowBlur: 14 * S,
      bevelWidth: 1.6 * S,
      extraInside: (c) => {
        // Right-side architectural light falloff
        c.fillStyle = rgba(wallShade, 0.45);
        c.fillRect(cx + 12 * S, ty, towerW * 0.5, towerH + 16 * S);

        // Iconic tiered overhanging horizontal floor slabs + deep shaded window strips
        for (let fl = 0; fl < 5; fl++) {
          const fy = ty + 14 * S + fl * 22 * S;
          // Recessed window arcade
          c.fillStyle = rgba('#2e3940', 0.68);
          for (let b = 0; b < 7; b++) {
            const bx = tx + 11 * S + b * 17 * S;
            c.fillRect(bx, fy, 11 * S, 11 * S);
            c.strokeStyle = ink;
            c.lineWidth = 0.85 * S;
            c.strokeRect(bx, fy, 11 * S, 11 * S);
          }
          // Crisp cream floor slab overhang
          c.fillStyle = '#f8f2e4';
          c.fillRect(tx - 3 * S, fy + 12 * S, towerW + 6 * S, 4.5 * S);
          c.strokeStyle = ink;
          c.lineWidth = 0.9 * S;
          c.strokeRect(tx - 3 * S, fy + 12 * S, towerW + 6 * S, 4.5 * S);
        }
      },
    },
  );

  // Iconic tiered double Nusantara pyramid pagoda roof + ribbed cupola spire
  const tiers = [
    { y: ty + 4 * S, wBot: towerW + 26 * S, wTop: towerW * 0.68, h: 28 * S },
    { y: ty - 24 * S, wBot: towerW * 0.78, wTop: towerW * 0.34, h: 28 * S },
    { y: ty - 52 * S, wBot: towerW * 0.44, wTop: 6 * S, h: 36 * S },
  ];

  for (let i = 0; i < tiers.length; i++) {
    const tr = tiers[i];
    paintCutPaper(
      ctx,
      (c) => {
        c.moveTo(cx - tr.wBot * 0.5, tr.y);
        c.quadraticCurveTo(
          cx - lerp(tr.wBot, tr.wTop, 0.55) * 0.5,
          tr.y - tr.h * 0.42,
          cx - tr.wTop * 0.5,
          tr.y - tr.h,
        );
        c.lineTo(cx + tr.wTop * 0.5, tr.y - tr.h);
        c.quadraticCurveTo(
          cx + lerp(tr.wBot, tr.wTop, 0.55) * 0.5,
          tr.y - tr.h * 0.42,
          cx + tr.wBot * 0.5,
          tr.y,
        );
        c.closePath();
      },
      {
        fill: roofLight,
        fillBottom: roofShade,
        inkColor: ink,
        inkWidth: 1.35 * S,
        shadowBlur: 8 * S,
        bevelWidth: 1.5 * S,
        extraInside: (c) => {
          // Right-half shaded roof facet
          c.fillStyle = rgba('#7b5f3d', 0.38);
          c.beginPath();
          c.moveTo(cx, tr.y - tr.h);
          c.lineTo(cx + tr.wBot * 0.55, tr.y + 4);
          c.lineTo(cx, tr.y + 4);
          c.closePath();
          c.fill();

          // Architectural ribbed tile lines converging toward apex
          c.strokeStyle = rgba(ink, 0.42);
          c.lineWidth = 0.85 * S;
          const ribs = 9 - i * 2;
          for (let r = 1; r < ribs; r++) {
            const u = r / ribs - 0.5;
            c.beginPath();
            c.moveTo(cx + u * tr.wTop, tr.y - tr.h);
            c.lineTo(cx + u * tr.wBot, tr.y);
            c.stroke();
          }
        },
      },
    );
  }

  // Finial mast
  inkPolyline(
    ctx,
    [
      [cx, ty - 88 * S],
      [cx, ty - 104 * S],
    ],
    { color: ink, width: 1.8 * S, wobble: 0.2 },
  );
}

// ============================================================================
// 7. RECESSED SHADOWBOX DIORAMA BASE HELPER (FOR ALL 8 PROJECT PLATES)
// ============================================================================

/**
 * Draws the warm archival cream/parchment studio backdrop + inner recessed
 * shadowbox ambient light frame common to all 8 project plates (800x560 @2x).
 */
function paintShadowboxBackdrop(ctx, W, H, opts = {}) {
  const {
    topColor = '#f4ead6',
    bottomColor = '#e2cfa9',
    vignetteAlpha = 0.22,
  } = opts;

  const gr = ctx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, topColor);
  gr.addColorStop(1, bottomColor);
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, W, H);

  // Warm upper-left architectural gallery lamp wash
  const lamp = ctx.createRadialGradient(W * 0.26, H * 0.14, 10, W * 0.35, H * 0.32, W * 0.85);
  lamp.addColorStop(0, 'rgba(255, 252, 244, 0.52)');
  lamp.addColorStop(1, 'rgba(255, 252, 244, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 0, W, H);

  // 300gsm paper tooth across backdrop
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = getPaperPattern(ctx);
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Subtle recessed box inner shadow around perimeter
  if (vignetteAlpha > 0) {
    const topSh = ctx.createLinearGradient(0, 0, 0, H * 0.18);
    topSh.addColorStop(0, \`rgba(48, 34, 18, \${vignetteAlpha})\`);
    topSh.addColorStop(1, 'rgba(48, 34, 18, 0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(0, 0, W, H * 0.18);
  }
}

/**
 * Draws a crisp folded-paper origami swallow with sunlit upper wing & shaded lower wing.
 */
function drawOrigamiBird(ctx, cx, cy, scale = 1, angleDeg = -8) {
  const S = scale;
  const ink = '#243038';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);

  // Far wing (shaded parchment)
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-4 * S, -2 * S);
      c.lineTo(14 * S, -24 * S);
      c.lineTo(22 * S, -6 * S);
      c.closePath();
    },
    {
      fill: '#dfd1b6',
      fillBottom: '#c9b694',
      inkColor: ink,
      inkWidth: 1.2 * S,
      shadowBlur: 7 * S,
      bevelWidth: 1.0 * S,
    },
  );

  // Body + tail fold (warm cream)
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-28 * S, 6 * S);
      c.lineTo(8 * S, -5 * S);
      c.lineTo(30 * S, -9 * S);
      c.lineTo(10 * S, 5 * S);
      c.lineTo(-14 * S, 11 * S);
      c.closePath();
    },
    {
      fill: '#f7f0e0',
      fillBottom: '#e5d6ba',
      inkColor: ink,
      inkWidth: 1.25 * S,
      shadowBlur: 8 * S,
      bevelWidth: 1.2 * S,
    },
  );

  // Near folded wing (bright sunlit cotton + crease)
  paintCutPaper(
    ctx,
    (c) => {
      c.moveTo(-8 * S, 1 * S);
      c.lineTo(-2 * S, -22 * S);
      c.lineTo(15 * S, -2 * S);
      c.closePath();
    },
    {
      fill: '#fff9ed',
      fillBottom: '#ede1cb',
      inkColor: ink,
      inkWidth: 1.25 * S,
      shadowBlur: 6 * S,
      bevelWidth: 1.2 * S,
    },
  );

  // Golden beak tip accent
  ctx.fillStyle = '#d89b49';
  ctx.beginPath();
  ctx.moveTo(22 * S, -7.5 * S);
  ctx.lineTo(32 * S, -9.5 * S);
  ctx.lineTo(23 * S, -4 * S);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.9 * S;
  ctx.stroke();

  ctx.restore();
}
`;
