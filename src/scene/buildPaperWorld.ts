import * as THREE from 'three';
import type { StopId } from '../content';
import type { BoardAnchor } from './journeyMath';
import type { DiegeticPrints } from './paperPrints';
import type { PaperTextures } from './paperTextures';

export type PaperWorldRig = {
  root: THREE.Group;
  boardMeshes: Map<string, THREE.Mesh>;
  backlitBoardMats: THREE.MeshStandardMaterial[];
  cloudMat: THREE.MeshStandardMaterial;
  houseWindowMat: THREE.MeshBasicMaterial;
  lanternGlowMat: THREE.MeshBasicMaterial;
  lanternSpriteMat: THREE.SpriteMaterial;
  stationLights: THREE.PointLight[];
  fireflies: THREE.Points;
  fireflyMat: THREE.PointsMaterial;
  updateWorld: (
    time: number,
    cloudLight: THREE.Color,
    lampIntensity: number,
  ) => void;
};

function makeRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x: number, z: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * noise2(x * freq, z * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** Smoothly terraces continuous height into museum-style stacked cardstock contour strata. */
function terracePaperStrata(h: number, step = 1.75): { height: number; frac: number; edge: number } {
  const scaled = h / step;
  const band = Math.floor(scaled);
  const f = scaled - band;
  // Flat terrace for 74% of each band, crisp beveled cardstock step riser for the last 26%
  const riser = smoothstep(0.72, 0.98, f);
  const height = (band + riser) * step;
  return { height, frac: f, edge: riser };
}

/**
 * Builds the iconic Stacked Laser-Cut Topographic Paper Contour Terrain:
 * Crisp cardstock terrace strata with cream cut-paper rim highlights and baked step-base contact shadows.
 */
function buildPaperContourTerrain(
  curve: THREE.CatmullRomCurve3,
  tex: PaperTextures,
): { mesh: THREE.Mesh; sampleHeight: (x: number, z: number) => number } {
  const SAMPLES = 180;
  const up = new THREE.Vector3(0, 1, 0);
  const trackSamples: { x: number; y: number; z: number; rx: number; rz: number; u: number }[] = [];
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();

  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    trackSamples.push({ x: p.x, y: p.y, z: p.z, rx: right.x, rz: right.z, u });
  }

  function evalRawHeight(wx: number, wz: number): { h: number; shelfBlend: number } {
    let bestD2 = Infinity;
    let best = trackSamples[0]!;
    for (let i = 0; i < trackSamples.length; i++) {
      const s = trackSamples[i]!;
      const dx = wx - s.x;
      const dz = wz - s.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = s;
      }
    }
    const dx = wx - best.x;
    const dz = wz - best.z;
    const dist = Math.sqrt(bestD2);
    const side = dx * best.rx + dz * best.rz;
    const u = best.u;

    const nLarge = fbm2(wx * 0.011 + 3.2, wz * 0.011 - 1.7);
    const nMed = fbm2(wx * 0.028 - 5.4, wz * 0.028 + 4.1);
    const hills = nLarge * 24 + nMed * 5.2 - 4.0;

    const valleyDip = smoothstep(0.21, 0.26, u) * (1 - smoothstep(0.36, 0.41, u));
    const seaCrossing = smoothstep(0.39, 0.425, u) * (1 - smoothstep(0.53, 0.555, u));
    const tunnelMound = smoothstep(0.545, 0.562, u) * (1 - smoothstep(0.592, 0.612, u));
    const terminalFlat = smoothstep(0.885, 0.93, u);

    let h: number;
    if (side < 0) {
      const inlandSlope = smoothstep(-2, -60, side);
      h = best.y - 0.5 + inlandSlope * (11.5 + hills);
    } else {
      const dropSpan = u < 0.24 ? 10.5 : 16.5;
      const drop = smoothstep(1.9, dropSpan, side);
      h = THREE.MathUtils.lerp(best.y - 0.45, -5.8 + (nMed - 0.5) * 2.2, drop);
    }

    const onLandShelf = 1 - Math.max(valleyDip, seaCrossing, tunnelMound);
    const shelfMask = (1 - smoothstep(2.6, 8.2, Math.abs(side))) * onLandShelf;
    h = THREE.MathUtils.lerp(h, best.y - 0.34, shelfMask);

    if (valleyDip > 0.001) {
      const valleyFloor = -1.6 + Math.pow(Math.min(1, Math.abs(side) / 50), 1.65) * (17 + hills * 0.65);
      h = THREE.MathUtils.lerp(h, valleyFloor, valleyDip);
    }

    if (seaCrossing > 0.001) {
      h = THREE.MathUtils.lerp(h, -6.4, seaCrossing);
    }

    if (tunnelMound > 0.001 && dist < 32) {
      const dome = Math.cos(Math.min(1, dist / 32) * Math.PI * 0.5);
      const coverH = best.y + 6.5 + dome * (9.5 + nMed * 3.5);
      h = THREE.MathUtils.lerp(h, coverH, tunnelMound * dome);
    }

    if (terminalFlat > 0.001 && side > -12 && side < 12) {
      const platMask = (1 - smoothstep(7, 14, Math.abs(side))) * terminalFlat;
      h = THREE.MathUtils.lerp(h, best.y - 0.42, platMask * 0.78);
    }

    // Layered paper offshore islands across the coastal horizon
    const islands: [number, number, number, number][] = [
      [115, -90, 40, 15],
      [138, -235, 52, 18],
      [-120, -310, 46, 16],
      [122, -425, 42, 14],
      [108, -565, 36, 12],
    ];
    for (const [ix, iz, ir, ih] of islands) {
      const id = Math.hypot(wx - ix, wz - iz);
      if (id < ir) {
        const k = Math.cos((id / ir) * Math.PI * 0.5);
        const islH = -2.4 + k * k * (ih + nMed * 4.0);
        if (islH > h) h = islH;
      }
    }

    return { h, shelfBlend: shelfMask };
  }

  function evalTerraced(wx: number, wz: number): number {
    const { h, shelfBlend } = evalRawHeight(wx, wz);
    if (h < -1.5) return h;
    const terraced = terracePaperStrata(h, 1.8).height;
    // Keep the railbed shelf flat under tracks while hills terrace into stacked paper strata!
    return THREE.MathUtils.lerp(terraced, h, shelfBlend * 0.92);
  }

  const geo = new THREE.PlaneGeometry(360, 740, 180, 290);
  geo.rotateX(-Math.PI / 2);
  geo.translate(-15, 0, -300);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const { h, shelfBlend } = evalRawHeight(x, z);
    if (h < -1.5) {
      pos.setY(i, h);
    } else {
      const t = terracePaperStrata(h, 1.65);
      pos.setY(i, THREE.MathUtils.lerp(t.height, h, shelfBlend * 0.92));
    }
  }
  geo.computeVertexNormals();

  // Crisp per-pixel Laser-Cut Stacked Paper Cardstock Strata shader injected into MeshStandardMaterial!
  // Eliminates blurry low-poly vertex triangles completely and gives authentic razor-sharp Tatebanko paper layers.
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.022,
    roughness: 0.94,
    metalness: 0.0,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying float vPaperWorldY;
         varying float vPaperSlope;
         varying vec2 vPaperWorldXZ;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vec4 pWorldPos = modelMatrix * vec4(transformed, 1.0);
         vPaperWorldY = pWorldPos.y;
         vPaperWorldXZ = pWorldPos.xz;
         vPaperSlope = 1.0 - clamp(abs(normal.y), 0.0, 1.0);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying float vPaperWorldY;
         varying float vPaperSlope;
         varying vec2 vPaperWorldXZ;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           float stepH = 1.65;
           float yClamped = max(vPaperWorldY, -1.5);
           float band = floor(yClamped / stepH);
           float frac = fract(yClamped / stepH);
           float aa = clamp(fwidth(vPaperWorldY) / stepH * 1.15, 0.014, 0.14);

           // Discrete archival cardstock color per stacked elevation sheet (warm sand -> celadon sage -> meadow -> cedar)
           vec3 cSand = vec3(0.84, 0.74, 0.54);
           vec3 cSage = vec3(0.50, 0.65, 0.43);
           vec3 cMeadow = vec3(0.32, 0.52, 0.32);
           vec3 cPine = vec3(0.18, 0.36, 0.25);
           vec3 cCedar = vec3(0.11, 0.24, 0.18);

           vec3 sheetCol = cSand;
           if (band < 1.0) {
             sheetCol = cSand;
           } else if (band < 4.0) {
             sheetCol = mix(cSage, cMeadow, (band - 1.0) / 3.0);
           } else if (band < 9.0) {
             sheetCol = mix(cMeadow, cPine, (band - 4.0) / 5.0);
           } else {
             sheetCol = mix(cPine, cCedar, clamp((band - 9.0) / 6.0, 0.0, 1.0));
           }
           // Subtle per-layer alternate sheet tone shift so consecutive stacked sheets read distinctly
           float altSheet = mod(band, 2.0) * 0.045 - 0.022;
           sheetCol *= (1.0 + altSheet);

           // Crisp laser-cut pale cream cardstock edge along sloped contour risers (zero stipple on flat shelves!)
           float aboveWater = smoothstep(0.15, 0.45, vPaperWorldY);
           float slopeMask = smoothstep(0.015, 0.08, vPaperSlope);
           float lipEdge = smoothstep(0.88 - aa, 0.94, frac) * (1.0 - smoothstep(0.96, 1.0, frac));
           vec3 paperCore = vec3(0.95, 0.91, 0.82);
           sheetCol = mix(sheetCol, paperCore, lipEdge * 0.72 * aboveWater * slopeMask);

           // Crisp stacked-cardstock contact shadow right where the upper layer rests on the lower sheet
           float creaseShadow = 1.0 - smoothstep(0.0, 0.14 + aa, frac);
           sheetCol *= (1.0 - creaseShadow * 0.19 * aboveWater * slopeMask);

           // Fine matte cotton paper fiber tint modulation
           float fiber = fract(sin(dot(floor(vPaperWorldXZ * 4.5), vec2(127.1, 311.7))) * 43758.5453);
           sheetCol *= (0.97 + fiber * 0.06);

           diffuseColor.rgb *= sheetCol;
         }`,
      );
  };

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return { mesh, sampleHeight: evalTerraced };
}

/** Extruded scalloped botanical Kirigami tree-crown cutout silhouette (zero sphere blobs!). */
function makeKirigamiCrownGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(-1.35, 0.12, -1.42, 1.02);
  s.quadraticCurveTo(-1.48, 1.75, -0.88, 2.02);
  s.quadraticCurveTo(-1.18, 2.75, -0.52, 3.15);
  s.quadraticCurveTo(0, 3.68, 0.52, 3.15);
  s.quadraticCurveTo(1.18, 2.75, 0.88, 2.02);
  s.quadraticCurveTo(1.48, 1.75, 1.42, 1.02);
  s.quadraticCurveTo(1.35, 0.12, 0, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.11,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.055);
  geo.computeVertexNormals();
  return geo;
}

/** Delicate wide blossoming Kirigami Sakura cherry-tree canopy cutout. */
function makeSakuraCrownGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.15);
  s.quadraticCurveTo(-1.75, 0.18, -1.95, 1.05);
  s.quadraticCurveTo(-2.1, 1.85, -1.2, 2.15);
  s.quadraticCurveTo(-1.35, 2.95, -0.45, 3.05);
  s.quadraticCurveTo(0.05, 3.45, 0.55, 3.02);
  s.quadraticCurveTo(1.42, 2.92, 1.25, 2.12);
  s.quadraticCurveTo(2.12, 1.8, 1.92, 1.0);
  s.quadraticCurveTo(1.72, 0.16, 0, 0.15);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.05);
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted 3-tier Japanese alpine pine / cedar Kirigami cutout silhouette. */
function makeCypressGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(-1.35, 0.15);
  s.lineTo(-0.55, 1.35);
  s.lineTo(-1.08, 1.42);
  s.lineTo(-0.42, 2.62);
  s.lineTo(-0.78, 2.68);
  s.lineTo(0, 4.15);
  s.lineTo(0.78, 2.68);
  s.lineTo(0.42, 2.62);
  s.lineTo(1.08, 1.42);
  s.lineTo(0.55, 1.35);
  s.lineTo(1.35, 0.15);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  geo.translate(0, 0, -0.05);
  geo.computeVertexNormals();
  return geo;
}

/** Layered museum cut-paper cumulus cloud silhouette (extruded cotton cardstock). */
function makePaperCloudGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-2.6, 0);
  s.lineTo(2.6, 0);
  s.quadraticCurveTo(3.15, 0.1, 3.0, 0.72);
  s.quadraticCurveTo(2.85, 1.32, 2.1, 1.38);
  s.quadraticCurveTo(1.85, 2.22, 0.92, 2.28);
  s.quadraticCurveTo(0.28, 3.05, -0.58, 2.55);
  s.quadraticCurveTo(-1.55, 2.68, -1.92, 1.75);
  s.quadraticCurveTo(-2.95, 1.62, -3.0, 0.76);
  s.quadraticCurveTo(-3.05, 0.12, -2.6, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.36,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.06,
    bevelThickness: 0.06,
    curveSegments: 12,
  });
  geo.translate(0, 0, -0.18);
  geo.computeVertexNormals();
  return geo;
}

/** Layered arched cardstock masonry viaduct span. */
function makePaperArchGeometry(spanLen: number, archH: number, width: number): THREE.ExtrudeGeometry {
  const half = spanLen / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half, archH);
  shape.lineTo(half, archH);
  shape.lineTo(half, 0);
  const r = half * 0.72;
  shape.lineTo(r, 0);
  shape.absarc(0, 0, r, 0, Math.PI, false);
  shape.lineTo(-half, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.06,
    bevelThickness: 0.06,
    curveSegments: 16,
  });
  geo.translate(0, -archH, -width / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the entire handcrafted 3D Paper-Craft Coastal Railway World + all 6 standing physical
 * timber-and-paper diegetic portfolio boards integrated right into the miniature landscape.
 */
export function buildPaperWorld(
  curve: THREE.CatmullRomCurve3,
  anchors: Map<StopId, BoardAnchor>,
  tex: PaperTextures,
  prints: DiegeticPrints,
): PaperWorldRig {
  const root = new THREE.Group();
  const rng = makeRng(202612);
  const up = new THREE.Vector3(0, 1, 0);
  const dummy = new THREE.Object3D();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();

  // Shared handcrafted paper & balsa materials
  const balsaMat = new THREE.MeshStandardMaterial({
    map: tex.balsaAlbedo,
    bumpMap: tex.balsaBump,
    bumpScale: 0.022,
    roughness: 0.76,
    metalness: 0.02,
  });
  const darkTimberMat = new THREE.MeshStandardMaterial({
    color: 0x5c3e28,
    map: tex.balsaAlbedo,
    bumpMap: tex.balsaBump,
    bumpScale: 0.02,
    roughness: 0.78,
  });
  const creamStoneCard = new THREE.MeshStandardMaterial({
    color: 0xe9e0cc,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.025,
    roughness: 0.92,
  });
  const kraftCard = new THREE.MeshStandardMaterial({
    color: 0xb69570,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.02,
    roughness: 0.92,
  });
  const slateCard = new THREE.MeshStandardMaterial({
    color: 0x324052,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.018,
    roughness: 0.88,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a854,
    roughness: 0.3,
    metalness: 0.82,
  });

  // ---- 1. Stacked Laser-Cut Paper Contour Terrain ----
  const terrain = buildPaperContourTerrain(curve, tex);
  root.add(terrain.mesh);

  // ---- 2. Brass-Tinted Miniature Rails + Kraft Ballast Ribbon + Balsa Sleepers ----
  const RAIL_SAMPLES = 240;
  const railGauge = 0.78;
  const leftRailPts: THREE.Vector3[] = [];
  const rightRailPts: THREE.Vector3[] = [];
  for (let i = 0; i <= RAIL_SAMPLES; i++) {
    const u = i / RAIL_SAMPLES;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    leftRailPts.push(p.clone().addScaledVector(right, -railGauge));
    rightRailPts.push(p.clone().addScaledVector(right, railGauge));
  }
  const railMat = new THREE.MeshStandardMaterial({ color: 0xb4bcc4, roughness: 0.28, metalness: 0.82 });
  root.add(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftRailPts), 240, 0.065, 6, false), railMat),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightRailPts), 240, 0.065, 6, false), railMat),
  );

  // Upright folded kraft-paper ballast strip under land track segments
  const profile: [number, number][] = [
    [-2.4, -0.58],
    [-1.45, -0.07],
    [1.45, -0.07],
    [2.4, -0.58],
  ];
  for (const [u0, u1] of [
    [0.0, 0.22],
    [0.55, 0.99],
  ] as [number, number][]) {
    const steps = 64;
    const verts: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let k = 0; k <= steps; k++) {
      const frac = k / steps;
      const u = THREE.MathUtils.lerp(u0, u1, frac);
      const p = curve.getPointAt(u);
      curve.getTangentAt(u, tan).normalize();
      right.crossVectors(tan, up).normalize();
      for (let j = 0; j < profile.length; j++) {
        const [lat, dy] = profile[j]!;
        verts.push(p.x + right.x * lat, p.y + dy, p.z + right.z * lat);
        uvs.push(j / 3, frac * 18);
      }
      if (k < steps) {
        const r0 = k * 4;
        const r1 = (k + 1) * 4;
        for (let j = 0; j < 3; j++) {
          indices.push(r0 + j, r1 + j, r0 + j + 1);
          indices.push(r0 + j + 1, r1 + j, r1 + j + 1);
        }
      }
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    bGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    bGeo.setIndex(indices);
    bGeo.computeVertexNormals();
    const bMesh = new THREE.Mesh(bGeo, kraftCard);
    bMesh.receiveShadow = true;
    root.add(bMesh);
  }

  const SLEEPER_COUNT = 380;
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(2.38, 0.14, 0.26), darkTimberMat, SLEEPER_COUNT);
  sleepers.receiveShadow = true;
  for (let i = 0; i < SLEEPER_COUNT; i++) {
    const u = i / (SLEEPER_COUNT - 1);
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    dummy.position.set(p.x, p.y - 0.08, p.z);
    dummy.lookAt(p.x + tan.x, p.y - 0.08 + tan.y, p.z + tan.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  root.add(sleepers);

  // ---- 3. Fine Balsa & Brass Catenary Masts + Overhead Wires ----
  const boardCentersAll = [...anchors.values()].map((a) => a.center);
  const poleUs: number[] = [];
  for (let u = 0.02; u <= 0.945; u += 0.038) {
    if (u > 0.54 && u < 0.61) continue;
    const pCheck = curve.getPointAt(u);
    let blocksBoard = false;
    for (const bc of boardCentersAll) {
      if (Math.hypot(pCheck.x - bc.x, pCheck.z - bc.z) < 22) {
        blocksBoard = true;
        break;
      }
    }
    if (blocksBoard) continue;
    poleUs.push(u);
  }
  const poleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.13, 6.8, 8), darkTimberMat, poleUs.length);
  const armInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.7, 0.08, 0.08), darkTimberMat, poleUs.length);
  const insInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 8), creamStoneCard, poleUs.length);
  poleInst.castShadow = true;

  const wireAnchors: THREE.Vector3[] = [];
  poleUs.forEach((u, idx) => {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const polePos = p.clone().addScaledVector(right, -2.55);
    const baseY = p.y - 0.5;
    dummy.position.set(polePos.x, baseY + 3.2, polePos.z);
    dummy.lookAt(polePos.x + tan.x, baseY + 3.2, polePos.z + tan.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(idx, dummy.matrix);

    const armPos = polePos.clone().addScaledVector(right, 1.25);
    dummy.position.set(armPos.x, baseY + 5.75, armPos.z);
    dummy.updateMatrix();
    armInst.setMatrixAt(idx, dummy.matrix);

    const insPos = polePos.clone().addScaledVector(right, 2.45);
    dummy.position.set(insPos.x, baseY + 5.58, insPos.z);
    dummy.updateMatrix();
    insInst.setMatrixAt(idx, dummy.matrix);

    wireAnchors.push(new THREE.Vector3(insPos.x, baseY + 5.45, insPos.z));
  });
  poleInst.instanceMatrix.needsUpdate = true;
  armInst.instanceMatrix.needsUpdate = true;
  insInst.instanceMatrix.needsUpdate = true;
  root.add(poleInst, armInst, insInst);

  const wireVerts: number[] = [];
  for (let i = 0; i < wireAnchors.length - 1; i++) {
    const a = wireAnchors[i]!;
    const b = wireAnchors[i + 1]!;
    if (a.distanceTo(b) > 45) continue;
    for (let s = 0; s < 6; s++) {
      const k0 = s / 6;
      const k1 = (s + 1) / 6;
      const sag0 = Math.sin(k0 * Math.PI) * 0.55;
      const sag1 = Math.sin(k1 * Math.PI) * 0.55;
      wireVerts.push(
        THREE.MathUtils.lerp(a.x, b.x, k0),
        THREE.MathUtils.lerp(a.y, b.y, k0) - sag0,
        THREE.MathUtils.lerp(a.z, b.z, k0),
        THREE.MathUtils.lerp(a.x, b.x, k1),
        THREE.MathUtils.lerp(a.y, b.y, k1) - sag1,
        THREE.MathUtils.lerp(a.z, b.z, k1),
      );
    }
  }
  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireVerts, 3));
  root.add(
    new THREE.LineSegments(
      wireGeo,
      new THREE.LineBasicMaterial({ color: 0x3b3530, transparent: true, opacity: 0.42 }),
    ),
  );

  // ---- 4. Layered Arched Cardstock Viaduct (u 0.22..0.385) ----
  const archGeo = makePaperArchGeometry(11.8, 5.2, 3.6);
  for (let u = 0.22; u <= 0.385; u += 0.024) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    const span = new THREE.Group();
    span.position.set(p.x, p.y - 0.12, p.z);
    span.lookAt(p.x + tan.x, p.y - 0.12 + tan.y, p.z + tan.z);

    const arch = new THREE.Mesh(archGeo, creamStoneCard);
    arch.castShadow = true;
    arch.receiveShadow = true;
    span.add(arch);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.18, 0.34, 12.1), creamStoneCard);
    cornice.position.set(0, -0.18, 0);
    span.add(cornice);

    for (const sx of [-1.96, 1.96]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 12.1), darkTimberMat);
      rail.position.set(sx, 0.78, 0);
      span.add(rail);
      for (const pz of [-4.5, 0, 4.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.07), darkTimberMat);
        post.position.set(sx, 0.4, pz);
        span.add(post);
      }
    }

    if (p.y > 4.2) {
      const pierH = p.y - 2.0;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(3.35, pierH, 2.25), creamStoneCard);
      pier.position.set(0, -5.0 - pierH / 2, 5.8);
      pier.castShadow = true;
      pier.receiveShadow = true;
      span.add(pier);
    }
    root.add(span);
  }

  // ---- 5. Balsa-Wood Sea Crossing Trestle + Seaside Pier (u 0.405..0.545) ----
  const pilingUs: number[] = [];
  for (let u = 0.405; u <= 0.545; u += 0.012) pilingUs.push(u);
  const pilingInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.21, 3.2, 8), darkTimberMat, pilingUs.length * 2);
  const capInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.0, 0.22, 0.34), balsaMat, pilingUs.length);
  pilingUs.forEach((u, idx) => {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1.15 : 1.15;
      dummy.position.set(p.x + right.x * side, p.y - 1.65, p.z + right.z * side);
      dummy.rotation.set(0, 0, side * 0.07);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilingInst.setMatrixAt(idx * 2 + s, dummy.matrix);
    }
    dummy.position.set(p.x, p.y - 0.22, p.z);
    dummy.lookAt(p.x + tan.x, p.y - 0.22 + tan.y, p.z + tan.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    capInst.setMatrixAt(idx, dummy.matrix);
  });
  pilingInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  root.add(pilingInst, capInst);

  // Handcrafted balsa-wood Seaside Viewing Pier deck supporting the Sea Crossing Projects Board
  const seaAnchor = anchors.get('sea-crossing');
  if (seaAnchor) {
    const pier = new THREE.Group();
    pier.position.set(seaAnchor.center.x, 0.48, seaAnchor.center.z);
    pier.lookAt(
      seaAnchor.center.x + seaAnchor.normal.x,
      0.48,
      seaAnchor.center.z + seaAnchor.normal.z,
    );
    const deck = new THREE.Mesh(new THREE.BoxGeometry(seaAnchor.width + 2.8, 0.32, 4.4), balsaMat);
    deck.receiveShadow = true;
    pier.add(deck);
    for (const px of [-3.8, -1.3, 1.3, 3.8]) {
      for (const pz of [-1.8, 1.8]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.0, 8), darkTimberMat);
        leg.position.set(px, -1.5, pz);
        pier.add(leg);
      }
      // Wooden harbor mooring bollards along pier edge
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.55, 8), darkTimberMat);
      bollard.position.set(px, 0.35, 1.85);
      pier.add(bollard);
    }
    root.add(pier);
  }

  // ---- 6. Layered Paper-Strata Mountain Tunnel (u 0.552..0.598) ----
  const tunnelInnerMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e26,
    roughness: 0.96,
    side: THREE.DoubleSide,
  });
  for (let u = 0.552; u <= 0.598; u += 0.0068) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    const isPortal = u < 0.558 || u > 0.592;
    const arch = new THREE.Mesh(
      new THREE.CylinderGeometry(4.3, 4.7, 5.4, 16, 1, true, -Math.PI * 0.52, Math.PI * 1.04),
      isPortal ? creamStoneCard : tunnelInnerMat,
    );
    arch.rotation.x = Math.PI / 2;
    arch.rotation.z = Math.PI / 2;
    const wrap = new THREE.Group();
    wrap.position.set(p.x, p.y + 0.5, p.z);
    wrap.lookAt(p.x + tan.x, p.y + 0.5 + tan.y, p.z + tan.z);
    wrap.add(arch);
    if (isPortal) {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.42, 8, 18, Math.PI), creamStoneCard);
      wrap.add(collar);
    }
    root.add(wrap);
  }

  // ---- 7. Three Distinct Kirigami Botanical Tree Species (Coastal Oak, Sakura Blossom & Alpine Cypress!) ----
  const oakSpots: { x: number; y: number; z: number; s: number; rot: number }[] = [];
  const sakuraSpots: { x: number; y: number; z: number; s: number; rot: number }[] = [];
  const cypressSpots: { x: number; y: number; z: number; s: number; rot: number }[] = [];
  const boardCenters = [...anchors.values()].map((a) => a.center);
  const sampleTrackSpot = (u: number, along: number, lateral: number) => {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    return { x: p.x + tan.x * along + right.x * lateral, z: p.z + tan.z * along + right.z * lateral };
  };
  const landmarkClearZones = [
    { ...sampleTrackSpot(0.045, 2.6, -11.8), r: 8.5 },   // Stop 0 Stationmaster Cottage
    { ...sampleTrackSpot(0.1925, 0.8, -11.5), r: 10.8 }, // Stop 1 Hero Coastal Lighthouse vista
    { ...sampleTrackSpot(0.7825, 2.8, -12.5), r: 8.8 },  // Stop 5 Mountain Clocktower
  ];

  for (let u = 0.01; u <= 0.95; u += 0.0082) {
    if (u > 0.39 && u < 0.55) continue;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    for (let k = 0; k < 2; k++) {
      const dist = 8.4 + rng() * 34;
      const side = u > 0.62 && u < 0.87 && rng() > 0.82 ? 1 : -1;
      const tx = p.x + right.x * side * dist + (rng() - 0.5) * 8;
      const tz = p.z + right.z * side * dist + (rng() - 0.5) * 8;
      const ty = terrain.sampleHeight(tx, tz);
      if (ty < 1.2) continue;
      let tooCloseToBoard = false;
      for (const bc of boardCenters) {
        if (Math.hypot(tx - bc.x, tz - bc.z) < 9.5) {
          tooCloseToBoard = true;
          break;
        }
      }
      if (!tooCloseToBoard) {
        for (const lz of landmarkClearZones) {
          if (Math.hypot(tx - lz.x, tz - lz.z) < lz.r) {
            tooCloseToBoard = true;
            break;
          }
        }
      }
      if (tooCloseToBoard) continue;
      const spot = { x: tx, y: ty, z: tz, s: 0.92 + rng() * 0.92, rot: rng() * Math.PI * 2 };
      const rSpecies = rng();
      if ((u < 0.24 || (u > 0.61 && u < 0.72)) && rSpecies < 0.34) {
        sakuraSpots.push(spot);
      } else if (u > 0.62 && rSpecies < 0.68) {
        cypressSpots.push(spot);
      } else if (rSpecies < 0.28) {
        cypressSpots.push(spot);
      } else {
        oakSpots.push(spot);
      }
    }
  }

  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.016,
    roughness: 0.92,
    metalness: 0.0,
  });

  function addKirigamiSpecies(
    spots: { x: number; y: number; z: number; s: number; rot: number }[],
    geo: THREE.BufferGeometry,
    palette: THREE.Color[],
    crownOffsetY: number,
  ) {
    if (spots.length === 0) return;
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.2, 2.2, 6), darkTimberMat, spots.length);
    const crowns = new THREE.InstancedMesh(geo, crownMat, spots.length * 2);
    trunks.castShadow = true;
    crowns.castShadow = true;
    crowns.receiveShadow = true;
    spots.forEach((tr, idx) => {
      dummy.position.set(tr.x, tr.y + 0.9 * tr.s, tr.z);
      dummy.rotation.set(0, tr.rot, 0);
      dummy.scale.setScalar(tr.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);

      const col = palette[idx % palette.length]!;
      for (let pIdx = 0; pIdx < 2; pIdx++) {
        dummy.position.set(tr.x, tr.y + crownOffsetY * tr.s, tr.z);
        dummy.rotation.set(0, tr.rot + pIdx * (Math.PI / 2), 0);
        dummy.scale.setScalar(tr.s);
        dummy.updateMatrix();
        const ci = idx * 2 + pIdx;
        crowns.setMatrixAt(ci, dummy.matrix);
        crowns.setColorAt(ci, col);
      }
    });
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    root.add(trunks, crowns);
  }

  addKirigamiSpecies(
    oakSpots,
    makeKirigamiCrownGeometry(),
    [new THREE.Color(0x4a7852), new THREE.Color(0x648f5c), new THREE.Color(0x3a634b), new THREE.Color(0x7c9f68)],
    1.45,
  );
  addKirigamiSpecies(
    sakuraSpots,
    makeSakuraCrownGeometry(),
    [new THREE.Color(0xf4c4ca), new THREE.Color(0xf9d8de), new THREE.Color(0xebb0ba), new THREE.Color(0xfbeee9)],
    1.5,
  );
  addKirigamiSpecies(
    cypressSpots,
    makeCypressGeometry(),
    [new THREE.Color(0x2e5844), new THREE.Color(0x3c694e), new THREE.Color(0x264b3b), new THREE.Color(0x4d7958)],
    1.25,
  );

  // ---- 8. Intricate Japanese Paper-Craft Village Townhouses + Fumikiri Crossing Gate ----
  const cottageWallMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecdc,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.015,
    roughness: 0.92,
  });
  const terracottaCard = new THREE.MeshStandardMaterial({
    color: 0xb94c34,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.018,
    roughness: 0.88,
  });
  const whiteTimberMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e6,
    map: tex.paperAlbedo,
    roughness: 0.88,
  });
  const houseWindowMat = new THREE.MeshBasicMaterial({ color: 0xffd284 });

  // Gracefully curved Japanese paper townhouse gable roof
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.55, 0.05);
  gableShape.quadraticCurveTo(-1.1, 0.45, 0, 1.72);
  gableShape.quadraticCurveTo(1.1, 0.45, 2.55, 0.05);
  gableShape.lineTo(2.1, -0.18);
  gableShape.quadraticCurveTo(0.95, 0.28, 0, 1.24);
  gableShape.quadraticCurveTo(-0.95, 0.28, -2.1, -0.18);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 4.3,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  gableGeo.translate(0, 0, -2.15);
  gableGeo.computeVertexNormals();

  const houseSpecs: { x: number; y: number; z: number; rot: number; s: number }[] = [];
  for (let i = 0; i < 28; i++) {
    const u = 0.612 + (i / 28) * 0.22;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const dist = 10.2 + rng() * 19;
    const x = p.x - right.x * dist + (rng() - 0.5) * 5;
    const z = p.z - right.z * dist + (rng() - 0.5) * 5;
    let nearBoard = false;
    for (const bc of boardCenters) {
      if (Math.hypot(x - bc.x, z - bc.z) < 8.8) {
        nearBoard = true;
        break;
      }
    }
    if (nearBoard) continue;
    const y = Math.max(p.y - 0.2, terrain.sampleHeight(x, z));
    houseSpecs.push({ x, y, z, rot: Math.atan2(right.x, right.z) + (rng() - 0.5) * 0.4, s: 0.88 + rng() * 0.44 });
  }

  const houseBaseInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.82, 3.6, 3.62), creamStoneCard, houseSpecs.length);
  const houseWallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.6, 2.9, 3.4), cottageWallMat, houseSpecs.length);
  const houseRoofInst = new THREE.InstancedMesh(gableGeo, slateCard, houseSpecs.length);
  const houseWinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.68, 1.05, 1.65), houseWindowMat, houseSpecs.length);
  const houseTrimInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.72, 0.16, 3.52), darkTimberMat, houseSpecs.length);
  houseBaseInst.receiveShadow = true;
  houseWallInst.castShadow = true;
  houseWallInst.receiveShadow = true;
  houseRoofInst.castShadow = true;
  houseSpecs.forEach((h, idx) => {
    dummy.rotation.set(0, h.rot, 0);
    dummy.scale.setScalar(h.s);
    dummy.position.set(h.x, h.y - 1.65 * h.s, h.z);
    dummy.updateMatrix();
    houseBaseInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(h.x, h.y + 1.4 * h.s, h.z);
    dummy.updateMatrix();
    houseWallInst.setMatrixAt(idx, dummy.matrix);
    houseWinInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(h.x, h.y + 1.45 * h.s, h.z);
    dummy.updateMatrix();
    houseTrimInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(h.x, h.y + 2.82 * h.s, h.z);
    dummy.updateMatrix();
    houseRoofInst.setMatrixAt(idx, dummy.matrix);
  });
  houseBaseInst.instanceMatrix.needsUpdate = true;
  houseWallInst.instanceMatrix.needsUpdate = true;
  houseRoofInst.instanceMatrix.needsUpdate = true;
  houseWinInst.instanceMatrix.needsUpdate = true;
  houseTrimInst.instanceMatrix.needsUpdate = true;
  root.add(houseBaseInst, houseWallInst, houseRoofInst, houseWinInst, houseTrimInst);

  // Iconic Paper Fumikiri Railway Crossing Gate at village entry
  const crossPos = curve.getPointAt(0.618);
  const crossTan = curve.getTangentAt(0.618).normalize();
  const crossing = new THREE.Group();
  crossing.position.copy(crossPos);
  crossing.lookAt(crossPos.x + crossTan.x, crossPos.y, crossPos.z + crossTan.z);
  const yellowCard = new THREE.MeshStandardMaterial({ color: 0xefc044, roughness: 0.85 });
  const redSignal = new THREE.MeshBasicMaterial({ color: 0xff4632 });
  for (const sx of [-3.2, 3.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), yellowCard);
    post.position.set(sx, 1.7, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.3, 6), yellowCard);
    arm.position.set(sx, 2.2, 0);
    arm.rotation.z = sx > 0 ? 1.12 : -1.12;
    const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), redSignal);
    l1.position.set(sx - Math.sign(sx) * 0.24, 2.8, 0.1);
    const l2 = l1.clone();
    l2.position.x = sx + Math.sign(sx) * 0.24;
    crossing.add(post, arm, l1, l2);
  }
  root.add(crossing);

  // ---- 9. Handcrafted Seaside Paper Terminal Station with Accordion Chochin Lanterns ----
  // Positioned at u = 0.908 so the lantern-lit timber canopy frames the arriving train on screen-left,
  // leaving the illuminated Night Terminal Contact Board standing cleanly ahead on the open platform terrace!
  const stPos = curve.getPointAt(0.908);
  const stTan = curve.getTangentAt(0.908).normalize();
  const station = new THREE.Group();
  station.position.copy(stPos);
  station.lookAt(stPos.x + stTan.x, stPos.y, stPos.z + stTan.z);

  const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe29e });
  const lanternSpriteMat = new THREE.SpriteMaterial({
    map: tex.softGlow,
    color: 0xffc66e,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Extended timber platform stretching cleanly from the canopy all the way past BOTH legs of the Terminal Contact Board!
  const platStone = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.65, 48), creamStoneCard);
  platStone.position.set(4.6, -0.58, 9.5);
  platStone.receiveShadow = true;
  const platDeck = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.22, 48.2), balsaMat);
  platDeck.position.set(4.6, 0.28, 9.5);
  platDeck.receiveShadow = true;
  station.add(platStone, platDeck);

  // Sloped slate-paper station canopy centered over the arriving carriages (stops cleanly before Contact Board!)
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 15.5), slateCard);
  canopy.position.set(4.5, 4.25, -4.5);
  canopy.rotation.z = -0.14;
  canopy.castShadow = true;
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 15.1), balsaMat);
  soffit.position.set(4.5, 4.12, -4.5);
  soffit.rotation.z = -0.14;
  station.add(canopy, soffit);

  const stationLights: THREE.PointLight[] = [];
  for (const lz of [-10.5, -6.2, -1.8, 2.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.95, 0.24), darkTimberMat);
    col.position.set(5.5, 2.25, lz);
    col.castShadow = true;
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.12), darkTimberMat);
    brace.position.set(4.85, 3.6, lz);
    brace.rotation.z = 0.78;
    station.add(col, brace);

    // Accordion-ribbed Japanese Chochin paper lantern under the canopy eave
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.07, 10), darkTimberMat);
    capTop.position.set(3.05, 3.45, lz);
    const capBot = capTop.clone();
    capBot.position.y = 2.86;
    const chochin = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), lanternGlowMat);
    chochin.scale.set(0.95, 1.15, 0.95);
    chochin.position.set(3.05, 3.15, lz);
    const halo = new THREE.Sprite(lanternSpriteMat);
    halo.scale.set(2.6, 2.6, 1);
    halo.position.set(3.05, 3.15, lz);
    station.add(capTop, capBot, chochin, halo);

    if (lz === -10.5 || lz === -1.8) {
      const pt = new THREE.PointLight(0xffbd63, 0, 26, 1.4);
      pt.position.set(3.05, 2.9, lz);
      station.add(pt);
      stationLights.push(pt);
    }
  }

  // Charming standalone wooden Japanese Chochin platform lamp-post beside the arriving train nose (framed on Stop 6 left!)
  const lampPost = new THREE.Group();
  lampPost.position.set(5.4, 0.35, 12.2);
  const lpShaft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.1, 0.18), darkTimberMat);
  lpShaft.position.y = 2.05;
  lpShaft.castShadow = true;
  const lpArm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.12), darkTimberMat);
  lpArm.position.set(-0.45, 3.9, 0);
  const lpCapT = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.07, 10), darkTimberMat);
  lpCapT.position.set(-0.88, 3.74, 0);
  const lpCapB = lpCapT.clone();
  lpCapB.position.y = 3.16;
  const lpChochin = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), lanternGlowMat);
  lpChochin.scale.set(0.95, 1.15, 0.95);
  lpChochin.position.set(-0.88, 3.45, 0);
  const lpHalo = new THREE.Sprite(lanternSpriteMat);
  lpHalo.scale.set(2.4, 2.4, 1);
  lpHalo.position.set(-0.88, 3.45, 0);
  const lpLight = new THREE.PointLight(0xffbd63, 0, 18, 1.5);
  lpLight.position.set(-0.88, 3.3, 0);
  stationLights.push(lpLight);
  lampPost.add(lpShaft, lpArm, lpCapT, lpCapB, lpChochin, lpHalo, lpLight);
  station.add(lampPost);
  root.add(station);

  // ---- 10. All 6 Standing Physical 3D Paper-Craft Portfolio Boards (100% Diegetic!) ----
  const boardMeshes = new Map<string, THREE.Mesh>();
  const backlitBoardMats: THREE.MeshStandardMaterial[] = [];

  const boardMeta: {
    stopId: StopId;
    key: string;
    texture: THREE.CanvasTexture;
    backlit: boolean;
    hasCanopy: boolean;
  }[] = [
    { stopId: 'departure', key: 'departureSign', texture: prints.departureSign.texture, backlit: false, hasCanopy: false },
    { stopId: 'coast', key: 'aboutBoard', texture: prints.aboutBoard.texture, backlit: false, hasCanopy: true },
    { stopId: 'sea-crossing', key: 'projectsBoard', texture: prints.projectsBoard.texture, backlit: true, hasCanopy: true },
    { stopId: 'cedar-town', key: 'villageBoard', texture: prints.villageBoard.texture, backlit: true, hasCanopy: true },
    { stopId: 'overlook', key: 'timetableBoard', texture: prints.timetableBoard.texture, backlit: true, hasCanopy: true },
    { stopId: 'terminal', key: 'terminalBoard', texture: prints.terminalBoard.texture, backlit: true, hasCanopy: true },
  ];

  for (const bm of boardMeta) {
    const anchor = anchors.get(bm.stopId);
    if (!anchor) continue;

    const grp = new THREE.Group();
    grp.position.copy(anchor.center);
    const lookPos = anchor.center.clone().add(anchor.normal);
    grp.lookAt(lookPos);

    const bw = anchor.width;
    const bh = anchor.height;

    // Handcrafted archival kraft backing panel + clean mitered walnut frame molding
    const backing = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.24, bh + 0.24, 0.14), kraftCard);
    backing.position.z = -0.08;
    backing.castShadow = true;
    backing.receiveShadow = true;
    grp.add(backing);

    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.36, 0.15, 0.22), darkTimberMat);
    topFrame.position.set(0, bh / 2 + 0.08, 0.01);
    topFrame.castShadow = true;
    const botFrame = topFrame.clone();
    botFrame.position.y = -(bh / 2 + 0.08);
    const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(0.15, bh + 0.28, 0.22), darkTimberMat);
    leftFrame.position.set(-(bw / 2 + 0.08), 0, 0.01);
    leftFrame.castShadow = true;
    const rightFrame = leftFrame.clone();
    rightFrame.position.x = bw / 2 + 0.08;
    grp.add(topFrame, botFrame, leftFrame, rightFrame);

    // Cleanly joined timber legs (starting flush UNDER the bottom molding — zero stubs poking up!)
    const postH = 6.2;
    for (const sx of [-bw * 0.36, bw * 0.36]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, postH, 0.22), darkTimberMat);
      post.position.set(sx, -bh / 2 - postH / 2 - 0.14, -0.08);
      post.castShadow = true;
      grp.add(post);

      // Diagonal rear timber footing brace tucked cleanly behind the backing
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 0.12), darkTimberMat);
      strut.position.set(sx, -bh / 2 - 0.95, -0.78);
      strut.rotation.x = 0.52;
      grp.add(strut);
    }

    // Miniature crafted balsa terrace plinth solidly anchored into the hillside with 4 corner pilings
    if (bm.stopId !== 'sea-crossing' && bm.stopId !== 'terminal') {
      const deckW = bw + 1.2;
      const deckD = 1.9;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.24, deckD), balsaMat);
      plinth.position.set(0, -bh / 2 - 0.95, -0.1);
      plinth.receiveShadow = true;
      grp.add(plinth);
      for (const px of [-deckW * 0.44, deckW * 0.44]) {
        for (const pz of [-0.72, 0.52]) {
          const piling = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), darkTimberMat);
          piling.position.set(px, -bh / 2 - 2.35, pz);
          grp.add(piling);
        }
      }
    }

    // Miniature sloped timber & slate-paper roof awning + brass gallery lamps above the board
    if (bm.hasCanopy) {
      const eave = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.85, 0.16, 0.95), slateCard);
      eave.position.set(0, bh / 2 + 0.28, 0.18);
      eave.rotation.x = 0.2;
      eave.castShadow = true;
      grp.add(eave);

      if (bm.backlit) {
        for (const lx of [-bw * 0.28, bw * 0.28]) {
          const shade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 10), brassMat);
          shade.position.set(lx, bh / 2 + 0.14, 0.42);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), lanternGlowMat);
          bulb.position.set(lx, bh / 2 + 0.07, 0.42);
          grp.add(shade, bulb);
        }
      }
    }

    // Printed 300gsm archival cotton / calibrated backlit washi face mesh (crisp dark ink contrast!)
    const faceMat = new THREE.MeshStandardMaterial({
      map: bm.texture,
      emissiveMap: bm.texture,
      emissive: new THREE.Color(bm.backlit ? 0xffefd6 : 0xfff8ea),
      emissiveIntensity: bm.backlit ? 0.24 : 0.14,
      bumpMap: tex.paperBump,
      bumpScale: 0.004,
      roughness: 0.92,
      metalness: 0.0,
    });
    if (bm.backlit) backlitBoardMats.push(faceMat);

    const face = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), faceMat);
    face.position.z = 0.025;
    face.receiveShadow = true;
    face.userData = { diegeticType: 'board', boardKey: bm.key };
    grp.add(face);

    boardMeshes.set(bm.key, face);
    root.add(grp);
  }

  // ---- 10b. Bespoke Per-Stop Handcrafted Paper-Craft Diorama Landmarks! ----
  const vermilionWoodMat = new THREE.MeshStandardMaterial({
    color: 0xb83c22,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.015,
    roughness: 0.84,
  });
  const coralLanternMat = new THREE.MeshBasicMaterial({ color: 0xffa676 });
  const warmDayWinMat = new THREE.MeshBasicMaterial({ color: 0xffe6a6 });
  const sakuraPetalMat = new THREE.PointsMaterial({
    map: tex.softGlow,
    color: 0xffcad4,
    size: 0.42,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });

  // Helper: place any handcrafted landmark relative to spline u, alongTrack, lateral (-inland / +seaward)
  function placeAlongTrack(
    obj: THREE.Object3D,
    u: number,
    along: number,
    lateral: number,
    yOffset = 0,
    snapToTerrain = true,
  ) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const wx = p.x + tan.x * along + right.x * lateral;
    const wz = p.z + tan.z * along + right.z * lateral;
    const wy = snapToTerrain ? terrain.sampleHeight(wx, wz) + yOffset : p.y + yOffset;
    obj.position.set(wx, wy, wz);
    obj.lookAt(wx + right.x, wy, wz + right.z);
    root.add(obj);
  }

  // (A) STOP 0 (Departure Bluff): Terracotta-Roofed Paper Stationmaster Cottage, White Fence & Railway Semaphore!
  {
    const u0 = 0.045;
    const cottage = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.7, 3.2, 3.9), creamStoneCard);
    plinth.position.y = -1.5;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 3.6), cottageWallMat);
    walls.position.y = 1.5;
    walls.castShadow = true;
    walls.receiveShadow = true;
    const roof = new THREE.Mesh(gableGeo, terracottaCard);
    roof.scale.set(1.12, 1.05, 1.08);
    roof.position.y = 3.05;
    roof.castShadow = true;
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.8, 0.62), creamStoneCard);
    chimney.position.set(-1.1, 4.1, -0.7);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 0.12), darkTimberMat);
    door.position.set(0, 0.88, 1.82);
    for (const wx of [-1.25, 1.25]) {
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.0, 0.12), darkTimberMat);
      wFrame.position.set(wx, 1.65, 1.82);
      const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.82, 0.14), warmDayWinMat);
      wPane.position.set(wx, 1.65, 1.83);
      cottage.add(wFrame, wPane);
    }
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.2), terracottaCard);
    porchRoof.position.set(0, 2.2, 2.2);
    porchRoof.rotation.x = 0.25;
    cottage.add(plinth, walls, roof, chimney, door, porchRoof);
    placeAlongTrack(cottage, u0, 2.6, -11.8, -0.1, true);

    // Vintage Railway Semaphore Signal standing beside tracks (between train & Departure Board!)
    const sem = new THREE.Group();
    const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 8), whiteTimberMat);
    sPost.position.y = 2.7;
    sPost.castShadow = true;
    const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 1.55), vermilionWoodMat);
    sBlade.position.set(0.06, 4.65, 0.65);
    sBlade.rotation.x = -0.35;
    const sStripe = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.35, 0.22), whiteTimberMat);
    sStripe.position.set(0.06, 4.82, 1.05);
    sStripe.rotation.x = -0.35;
    const sLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), lanternGlowMat);
    sLamp.position.set(0.14, 4.5, 0);
    sem.add(sPost, sBlade, sStripe, sLamp);
    placeAlongTrack(sem, u0, 2.8, -3.4, -0.3, false);

    // White wooden coastal station fence flanking the bluff behind the train
    const fence = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const fPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), whiteTimberMat);
      fPost.position.set(0, 0.55, (i - 4.5) * 1.45);
      fence.add(fPost);
    }
    const fRail1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 13.5), whiteTimberMat);
    fRail1.position.set(0, 0.85, 0);
    const fRail2 = fRail1.clone();
    fRail2.position.y = 0.42;
    fence.add(fRail1, fRail2);
    placeAlongTrack(fence, u0, 0.8, -6.6, -0.25, true);

    // Hero Blossoming Sakura tree framing the stationmaster cottage on screen-left
    const heroSakura = new THREE.Group();
    const sTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.8, 8), darkTimberMat);
    sTrunk.position.y = 1.4;
    const sCrownMat = new THREE.MeshStandardMaterial({ color: 0xf6c6ce, map: tex.paperAlbedo, roughness: 0.9 });
    const sGeo = makeSakuraCrownGeometry();
    const sC1 = new THREE.Mesh(sGeo, sCrownMat);
    sC1.position.y = 2.0;
    sC1.scale.setScalar(1.45);
    sC1.castShadow = true;
    const sC2 = sC1.clone();
    sC2.rotation.y = Math.PI / 2;
    heroSakura.add(sTrunk, sC1, sC2);
    placeAlongTrack(heroSakura, u0, -3.2, -9.5, -0.25, true);
  }

  // (B) STOP 1 (The Coast): Scenic Red-and-White Octagonal Paper Lighthouse + Origami Sailboats!
  const sailboats: { group: THREE.Group; base: THREE.Vector3; phase: number }[] = [];
  {
    const u1 = 0.1925;
    // Closer heroic coastal lighthouse standing clear of trees in the sunlit Stop 1 gap!
    const lh = new THREE.Group();
    const lhPlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 3.2, 8), creamStoneCard);
    lhPlinth.position.y = -1.4;
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.72, 8.6, 8), creamStoneCard);
    lhBase.position.y = 4.3;
    lhBase.castShadow = true;
    const lhStripe1 = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.48, 1.85, 8), vermilionWoodMat);
    lhStripe1.position.y = 5.4;
    const lhStripe2 = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.65, 1.25, 8), vermilionWoodMat);
    lhStripe2.position.y = 2.3;
    const lhGallery = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.48, 0.32, 8), darkTimberMat);
    lhGallery.position.y = 8.65;
    const lhLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 1.45, 8), warmDayWinMat);
    lhLantern.position.y = 9.5;
    const lhCap = new THREE.Mesh(new THREE.ConeGeometry(1.34, 1.78, 8), vermilionWoodMat);
    lhCap.position.y = 11.0;
    const lhFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.9, 8), brassMat);
    lhFinial.position.y = 12.1;
    lh.add(lhPlinth, lhBase, lhStripe1, lhStripe2, lhGallery, lhLantern, lhCap, lhFinial);
    placeAlongTrack(lh, u1, 0.8, -11.5, -0.25, true);

    // Distant second offshore headland lighthouse
    const lhFar = lh.clone();
    lhFar.scale.setScalar(1.45);
    lhFar.position.set(106, Math.max(4.5, terrain.sampleHeight(106, -96)), -96);
    root.add(lhFar);

    // 5 White Folded-Paper Origami Sailboats bobbing across the coastal sea & Stop 3 sunset crossing!
    const boatHullGeo = new THREE.ConeGeometry(0.85, 2.2, 4);
    boatHullGeo.rotateX(Math.PI / 2);
    boatHullGeo.scale(0.65, 0.42, 1);
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0);
    sailShape.lineTo(0, 2.2);
    sailShape.lineTo(1.25, 0.25);
    sailShape.closePath();
    const sailGeo = new THREE.ExtrudeGeometry(sailShape, { depth: 0.05, bevelEnabled: false });
    const s3BoatSpot = sampleTrackSpot(0.4875, -1.6, -15.5);
    const boatSpecs: [number, number, number][] = [
      [26, -78, 1.15],
      [42, -118, 1.35],
      [64, -182, 1.4],
      [10, -288, 1.2],
      [s3BoatSpot.x, s3BoatSpot.z, 1.35],
    ];
    boatSpecs.forEach(([bx, bz, bs], i) => {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(boatHullGeo, vermilionWoodMat);
      hull.position.y = 0.25;
      const sail = new THREE.Mesh(sailGeo, whiteTimberMat);
      sail.position.set(0, 0.42, -0.2);
      sail.rotation.y = Math.PI / 2;
      const sail2 = new THREE.Mesh(sailGeo, creamStoneCard);
      sail2.scale.set(0.68, 0.72, 1);
      sail2.position.set(0, 0.42, 0.15);
      sail2.rotation.y = -Math.PI / 2;
      boat.add(hull, sail, sail2);
      boat.scale.setScalar(bs);
      boat.position.set(bx, 0.02, bz);
      boat.rotation.y = 0.4 + i * 0.9;
      root.add(boat);
      sailboats.push({ group: boat, base: new THREE.Vector3(bx, 0.02, bz), phase: i * 1.6 });
    });
  }

  // (C) STOP 3 (Sea Crossing Sunset): Floating Vermilion Sea Torii Archway + 18 Glowing Toro Water Lanterns!
  const waterLanterns: { group: THREE.Group; base: THREE.Vector3; phase: number }[] = [];
  {
    // Floating Miyajima-style Vermilion Sea Torii standing right in the sunset ocean between train & board!
    const torii = new THREE.Group();
    for (const sx of [-2.65, 2.65]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.6, 10), vermilionWoodMat);
      col.position.set(sx, 3.6, 0);
      col.castShadow = true;
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 1.0, 10), slateCard);
      foot.position.set(sx, 0.25, 0);
      torii.add(col, foot);
    }
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.4, 0.56), vermilionWoodMat);
    kasagi.position.set(0, 7.25, 0);
    const kasagiCap = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 0.72), slateCard);
    kasagiCap.position.set(0, 7.52, 0);
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 0.34), vermilionWoodMat);
    nuki.position.set(0, 6.18, 0);
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.96, 0.24), darkTimberMat);
    tablet.position.set(0, 6.72, 0);
    torii.add(kasagi, kasagiCap, nuki, tablet);

    for (const lx of [-2.65, 2.65]) {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), coralLanternMat);
      lan.scale.set(0.92, 1.2, 0.92);
      lan.position.set(lx, 5.35, 0.42);
      const halo = new THREE.Sprite(lanternSpriteMat);
      halo.scale.set(2.4, 2.4, 1);
      halo.position.set(lx, 5.35, 0.42);
      torii.add(lan, halo);
    }
    placeAlongTrack(torii, 0.4875, 2.6, -13.2, -0.92, false);

    // 18 Glowing Floating Paper Toro Water Lanterns drifting right across the visible sunset mirror sea!
    for (let i = 0; i < 18; i++) {
      const lu = 0.476 + (i / 18) * 0.036;
      const lp = curve.getPointAt(lu);
      curve.getTangentAt(lu, tan).normalize();
      right.crossVectors(tan, up).normalize();
      const lat = i < 14 ? -(5.4 + (i % 5) * 3.4) : 5.6 + (i % 3) * 3.8;
      const wx = lp.x + right.x * lat + (rng() - 0.5) * 4.2;
      const wz = lp.z + right.z * lat + (rng() - 0.5) * 4.2;
      const toro = new THREE.Group();
      const raft = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.76), darkTimberMat);
      const shade = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.5), lanternGlowMat);
      shade.position.y = 0.36;
      const tHalo = new THREE.Sprite(lanternSpriteMat);
      tHalo.scale.set(2.3, 2.3, 1);
      tHalo.position.y = 0.42;
      toro.add(raft, shade, tHalo);
      toro.position.set(wx, 0.06, wz);
      root.add(toro);
      waterLanterns.push({ group: toro, base: new THREE.Vector3(wx, 0.06, wz), phase: i * 1.1 });
    }
  }

  // (D) STOP 4 (Paper Lantern Village — Blue Hour): Festive Overhead Catenary Lantern Arches + Stone Lanterns!
  {
    for (const lu of [0.638, 0.646]) {
      const lp = curve.getPointAt(lu);
      const lt = curve.getTangentAt(lu).normalize();
      const arch = new THREE.Group();
      arch.position.set(lp.x, lp.y, lp.z);
      arch.lookAt(lp.x + lt.x, lp.y, lp.z + lt.z);
      for (const sx of [-4.2, 4.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6.4, 8), darkTimberMat);
        post.position.set(sx, 3.0, 0);
        arch.add(post);
      }
      // 7 glowing warm coral & amber paper festival lanterns arching cleanly overhead across the tracks
      for (let k = 0; k < 7; k++) {
        const frac = k / 6;
        const lx = THREE.MathUtils.lerp(-3.8, 3.8, frac);
        const sag = Math.sin(frac * Math.PI) * 0.78;
        const ly = 5.8 - sag;
        const lan = new THREE.Mesh(
          new THREE.SphereGeometry(0.25, 10, 8),
          k % 2 === 0 ? coralLanternMat : lanternGlowMat,
        );
        lan.scale.set(0.95, 1.2, 0.95);
        lan.position.set(lx, ly, 0);
        const h = new THREE.Sprite(lanternSpriteMat);
        h.scale.set(2.1, 2.1, 1);
        h.position.set(lx, ly, 0);
        arch.add(lan, h);
      }
      root.add(arch);
    }

    // Carved miniature Japanese stone garden lanterns (Ishidoro) flanking the village lane clear of the board
    for (const [along, lat] of [
      [3.4, -5.8],
      [-2.4, -5.6],
      [14.2, -5.4],
    ] as [number, number][]) {
      const ishi = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.2, 6), creamStoneCard);
      base.position.y = 0.6;
      const fireBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), lanternGlowMat);
      fireBox.position.y = 1.4;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.4, 6), slateCard);
      cap.position.y = 1.82;
      const iHalo = new THREE.Sprite(lanternSpriteMat);
      iHalo.scale.set(1.9, 1.9, 1);
      iHalo.position.y = 1.4;
      ishi.add(base, fireBox, cap, iHalo);
      placeAlongTrack(ishi, 0.635, along, lat, -0.15, true);
    }
  }

  // (E) STOP 5 (Twilight Ridge Overlook): Handcrafted Paper Mountain Clocktower / Belvedere!
  {
    const u5 = 0.7825;
    const tower = new THREE.Group();
    const tPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 3.2), creamStoneCard);
    tPlinth.position.y = -1.6;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.2, 2.8), cottageWallMat);
    shaft.position.y = 3.6;
    shaft.castShadow = true;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.25, 3.15), darkTimberMat);
    trim.position.y = 4.6;
    const belfry = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), darkTimberMat);
    belfry.position.y = 8.0;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.8, 4), slateCard);
    spire.rotation.y = Math.PI / 4;
    spire.position.y = 10.6;
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 8), brassMat);
    finial.position.y = 12.9;
    // Glowing golden circular clock dial facing seaward toward the Stop 5 camera!
    const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.14, 18), brassMat);
    clockRim.rotation.x = Math.PI / 2;
    clockRim.position.set(0, 6.0, 1.44);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.77, 18), lanternGlowMat);
    clockFace.position.set(0, 6.0, 1.52);
    const cHalo = new THREE.Sprite(lanternSpriteMat);
    cHalo.scale.set(3.2, 3.2, 1);
    cHalo.position.set(0, 6.0, 1.65);
    const handH = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.04), darkTimberMat);
    handH.position.set(0.12, 6.12, 1.56);
    handH.rotation.z = -0.65;
    const handM = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.04), darkTimberMat);
    handM.position.set(-0.14, 6.18, 1.56);
    handM.rotation.z = 0.5;
    tower.add(tPlinth, shaft, trim, belfry, spire, finial, clockRim, clockFace, cHalo, handH, handM);
    placeAlongTrack(tower, u5, 2.8, -12.5, -0.2, true);
  }

  // (F) STOP 6 (Seaside Night Terminal): Illuminated Vintage Station Clock & Festive Chochin Lantern String!
  {
    const u6 = 0.93;
    const clkPost = new THREE.Group();
    const cShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.4, 8), darkTimberMat);
    cShaft.position.y = 2.2;
    const cRing = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 18), brassMat);
    cRing.rotation.x = Math.PI / 2;
    cRing.position.set(0, 4.4, 0);
    const cDial = new THREE.Mesh(new THREE.CircleGeometry(0.54, 18), lanternGlowMat);
    cDial.position.set(0, 4.4, 0.12);
    const cH = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.03), darkTimberMat);
    cH.position.set(-0.12, 4.4, 0.15);
    cH.rotation.z = Math.PI / 2; // 21:00!
    const cM = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 0.03), darkTimberMat);
    cM.position.set(0, 4.58, 0.15);
    // Warm coral & amber festival chochin lanterns hanging off twin wooden brackets
    for (const sx of [-1.05, 1.05]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), darkTimberMat);
      arm.position.set(sx * 0.5, 3.65, 0);
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), sx < 0 ? coralLanternMat : lanternGlowMat);
      lan.scale.set(0.92, 1.18, 0.92);
      lan.position.set(sx, 3.3, 0);
      const lh = new THREE.Sprite(lanternSpriteMat);
      lh.scale.set(2.2, 2.2, 1);
      lh.position.set(sx, 3.3, 0);
      clkPost.add(arm, lan, lh);
    }
    clkPost.add(cShaft, cRing, cDial, cH, cM);
    placeAlongTrack(clkPost, u6, 1.6, -5.2, 0.25, false);
  }

  // (G) Cut-paper meadow wildflowers & grass tufts along coastal terraces (kept clear of wooden board fronts)
  const flowerSpots: { x: number; y: number; z: number; rot: number; s: number; colIdx: number }[] = [];
  for (let u = 0.02; u <= 0.88; u += 0.011) {
    if (u > 0.39 && u < 0.61) continue;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    for (let f = 0; f < 3; f++) {
      const dist = 3.6 + rng() * 14;
      const side = rng() > 0.25 ? -1 : 1;
      const fx = p.x + right.x * side * dist + (rng() - 0.5) * 5;
      const fz = p.z + right.z * side * dist + (rng() - 0.5) * 5;
      const fy = terrain.sampleHeight(fx, fz);
      if (fy < 0.8) continue;
      let nearBoard = false;
      for (const bc of boardCenters) {
        if (Math.hypot(fx - bc.x, fz - bc.z) < 7.2) {
          nearBoard = true;
          break;
        }
      }
      if (nearBoard) continue;
      flowerSpots.push({ x: fx, y: fy, z: fz, rot: rng() * Math.PI, s: 0.55 + rng() * 0.55, colIdx: Math.floor(rng() * 4) });
    }
  }
  const tuftShape = new THREE.Shape();
  tuftShape.moveTo(-0.35, 0);
  tuftShape.lineTo(-0.22, 0.55);
  tuftShape.lineTo(-0.08, 0.28);
  tuftShape.lineTo(0, 0.72);
  tuftShape.lineTo(0.1, 0.32);
  tuftShape.lineTo(0.28, 0.52);
  tuftShape.lineTo(0.35, 0);
  tuftShape.closePath();
  const tuftGeo = new THREE.ExtrudeGeometry(tuftShape, { depth: 0.04, bevelEnabled: false });
  tuftGeo.translate(0, 0, -0.02);
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
  const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, flowerSpots.length);
  const tuftColors = [
    new THREE.Color(0x88aa68),
    new THREE.Color(0xe6be58),
    new THREE.Color(0xd25c3c),
    new THREE.Color(0xf4b8c4),
  ];
  flowerSpots.forEach((fl, idx) => {
    dummy.position.set(fl.x, fl.y - 0.05, fl.z);
    dummy.rotation.set(0, fl.rot, 0);
    dummy.scale.setScalar(fl.s);
    dummy.updateMatrix();
    tuftInst.setMatrixAt(idx, dummy.matrix);
    tuftInst.setColorAt(idx, tuftColors[fl.colIdx]!);
  });
  tuftInst.instanceMatrix.needsUpdate = true;
  if (tuftInst.instanceColor) tuftInst.instanceColor.needsUpdate = true;
  root.add(tuftInst);

  // (H) Drifting Sunlit Cherry-Blossom Paper Petals around Stops 0 & 1!
  const petalPts: number[] = [];
  for (let i = 0; i < 90; i++) {
    const u = 0.01 + rng() * 0.22;
    const p = curve.getPointAt(u);
    petalPts.push(p.x + (rng() - 0.5) * 34, p.y + 1.5 + rng() * 9, p.z + (rng() - 0.5) * 28);
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.Float32BufferAttribute(petalPts, 3));
  const blossoms = new THREE.Points(petalGeo, sakuraPetalMat);
  root.add(blossoms);

  // (I) Origami Folded-Paper Seagulls wheeling gently over the coastal headland & sunset sea!
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.88, side: THREE.DoubleSide });
  const birdWingGeo = new THREE.BufferGeometry();
  birdWingGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0.22, -0.95, 0.26, -0.18, 0, 0.04, -0.24,
        0, 0, 0.22, 0, 0.04, -0.24, 0.95, 0.26, -0.18,
      ],
      3,
    ),
  );
  birdWingGeo.computeVertexNormals();
  const birds: { mesh: THREE.Mesh; center: THREE.Vector3; radius: number; speed: number; phase: number }[] = [];
  const birdAnchors: [number, number, number, number][] = [
    [-12, 19, -30, 14],
    [-4, 21, -78, 16],
    [14, 15, -265, 18],
    [22, 13, -295, 15],
    [8, 16, -320, 17],
  ];
  birdAnchors.forEach(([bx, by, bz, r], i) => {
    const bm = new THREE.Mesh(birdWingGeo, birdMat);
    bm.scale.setScalar(1.0 + (i % 2) * 0.25);
    root.add(bm);
    birds.push({
      mesh: bm,
      center: new THREE.Vector3(bx, by, bz),
      radius: r,
      speed: 0.28 + i * 0.04,
      phase: i * 1.4,
    });
  });

  // ---- 11. Layered Cut-Paper Cumulus Clouds (oriented broadside toward seaward coastal cameras!) ----
  const cloudGeo = makePaperCloudGeometry();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xfcf8ee,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.015,
    roughness: 0.94,
    metalness: 0.0,
    emissive: new THREE.Color(0xfff1d6),
    emissiveIntensity: 0.14,
  });

  const cloudSpecs: { base: THREE.Vector3; rotY: number; scale: number; speed: number }[] = [];
  const heroClouds: [number, number, number, number][] = [
    [-82, 29, -45, 5.2],
    [-78, 33, -95, 4.6],
    [-92, 28, -255, 5.4],
    [-86, 32, -310, 4.8],
    [68, 28, -140, 5.0],
    [85, 25, -230, 5.2],
  ];
  for (const [cx, cy, cz, cs] of heroClouds) {
    cloudSpecs.push({ base: new THREE.Vector3(cx, cy, cz), rotY: Math.PI * 0.5 + 0.18, scale: cs, speed: 0.22 });
  }
  for (let i = 0; i < 18; i++) {
    const cx = -135 + rng() * 280;
    const cy = 26 + rng() * 26;
    const cz = -30 - rng() * 560;
    cloudSpecs.push({
      base: new THREE.Vector3(cx, cy, cz),
      rotY: Math.PI * 0.5 + (rng() - 0.5) * 0.45,
      scale: 3.4 + rng() * 3.8,
      speed: 0.22 + rng() * 0.3,
    });
  }

  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudSpecs.length * 2);
  cloudSpecs.forEach((c, idx) => {
    for (let layer = 0; layer < 2; layer++) {
      const k = layer === 0 ? 1 : 0.78;
      dummy.position.set(c.base.x - layer * 1.4, c.base.y - layer * 0.5, c.base.z + layer * 1.5);
      dummy.rotation.set(0, c.rotY, 0);
      dummy.scale.set(c.scale * k, c.scale * k, 1);
      dummy.updateMatrix();
      clouds.setMatrixAt(idx * 2 + layer, dummy.matrix);
    }
  });
  clouds.instanceMatrix.needsUpdate = true;
  root.add(clouds);

  // ---- 12. Warm Golden Paper-Lantern Fireflies (kept 12+ units clear of all boards!) ----
  const flyPts: number[] = [];
  for (let i = 0; i < 120 && flyPts.length < 72 * 3; i++) {
    const u = 0.61 + rng() * 0.34;
    const p = curve.getPointAt(u);
    const fx = p.x + (rng() - 0.5) * 36;
    const fy = p.y + 1.0 + rng() * 6.5;
    const fz = p.z + (rng() - 0.5) * 28;
    let tooClose = false;
    for (const bc of boardCentersAll) {
      if (Math.hypot(fx - bc.x, fz - bc.z) < 12) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;
    flyPts.push(fx, fy, fz);
  }
  const flyGeo = new THREE.BufferGeometry();
  flyGeo.setAttribute('position', new THREE.Float32BufferAttribute(flyPts, 3));
  const fireflyMat = new THREE.PointsMaterial({
    map: tex.softGlow,
    color: 0xffe08a,
    size: 0.82,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fireflies = new THREE.Points(flyGeo, fireflyMat);
  root.add(fireflies);

  const _winDay = new THREE.Color(0x526273);
  const _winWarm = new THREE.Color(0xffd284);
  const _coralDay = new THREE.Color(0xc96248);
  const _coralWarm = new THREE.Color(0xff9c6b);

  function updateWorld(time: number, cloudLight: THREE.Color, lampIntensity: number) {
    cloudMat.color.copy(cloudLight);
    const duskGlow = THREE.MathUtils.clamp(lampIntensity / 1.5, 0, 1);
    cloudMat.emissiveIntensity = THREE.MathUtils.lerp(0.16, 0.04, duskGlow);

    houseWindowMat.color.copy(_winDay).lerp(_winWarm, duskGlow);
    lanternGlowMat.color.copy(_winDay).lerp(_winWarm, Math.min(1, duskGlow * 1.35));
    coralLanternMat.color.copy(_coralDay).lerp(_coralWarm, Math.min(1, duskGlow * 1.3));
    lanternSpriteMat.opacity = duskGlow * 0.52;
    for (const pt of stationLights) pt.intensity = duskGlow * 6.2;

    // Calibrated warm backlit washi glow (keeps WebGL transit backing warm & clean!)
    const boardGlow = 0.14 + duskGlow * 0.28;
    for (const mat of backlitBoardMats) mat.emissiveIntensity = boardGlow;

    fireflyMat.opacity = duskGlow * 0.88;
    fireflies.position.y = Math.sin(time * 0.9) * 0.35;

    // Drifting sunlit cherry blossom petals in the coastal breeze
    sakuraPetalMat.opacity = Math.max(0, 0.85 * (1 - duskGlow * 0.85));
    blossoms.position.x = Math.sin(time * 0.45) * 2.2;
    blossoms.position.y = -((time * 0.42) % 3.5);

    // Gently bobbing origami sailboats & glowing floating Toro water lanterns
    for (const b of sailboats) {
      b.group.position.y = b.base.y + Math.sin(time * 1.4 + b.phase) * 0.12;
      b.group.rotation.z = Math.sin(time * 1.1 + b.phase) * 0.06;
    }
    for (const wl of waterLanterns) {
      wl.group.position.y = wl.base.y + Math.sin(time * 1.6 + wl.phase) * 0.09;
      wl.group.position.x = wl.base.x + Math.sin(time * 0.35 + wl.phase) * 0.45;
      wl.group.rotation.y = Math.sin(time * 0.5 + wl.phase) * 0.2;
    }

    // Gentle origami seagulls gliding in slow coastal arcs
    for (const b of birds) {
      const a = time * b.speed + b.phase;
      b.mesh.position.set(
        b.center.x + Math.cos(a) * b.radius,
        b.center.y + Math.sin(a * 1.7) * 0.9,
        b.center.z + Math.sin(a) * b.radius,
      );
      b.mesh.rotation.y = -a;
      b.mesh.rotation.z = Math.sin(time * 3.2 + b.phase) * 0.18;
    }

    // Gentle parallax float on layered paper clouds (broadside to coastal sightline)
    for (let i = 0; i < cloudSpecs.length; i++) {
      const c = cloudSpecs[i]!;
      const drift = Math.sin(time * 0.045 * c.speed + i) * 5.2;
      for (let layer = 0; layer < 2; layer++) {
        const k = layer === 0 ? 1 : 0.78;
        dummy.position.set(c.base.x - layer * 1.4, c.base.y - layer * 0.5, c.base.z + drift + layer * 1.5);
        dummy.rotation.set(0, c.rotY, 0);
        dummy.scale.set(c.scale * k, c.scale * k, 1);
        dummy.updateMatrix();
        clouds.setMatrixAt(i * 2 + layer, dummy.matrix);
      }
    }
    clouds.instanceMatrix.needsUpdate = true;
  }

  return {
    root,
    boardMeshes,
    backlitBoardMats,
    cloudMat,
    houseWindowMat,
    lanternGlowMat,
    lanternSpriteMat,
    stationLights,
    fireflies,
    fireflyMat,
    updateWorld,
  };
}
