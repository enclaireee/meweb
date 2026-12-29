import * as THREE from 'three';
import { createCloudMaterial } from './shaders';
import type { SceneTextures } from './textures';

export type WorldRig = {
  root: THREE.Group;
  cloudMat: THREE.ShaderMaterial;
  houseWindowMat: THREE.MeshBasicMaterial;
  lanternGlowMat: THREE.MeshBasicMaterial;
  lanternSpriteMat: THREE.SpriteMaterial;
  stationLights: THREE.PointLight[];
  fireflies: THREE.Points;
  fireflyMat: THREE.PointsMaterial;
  updateWorld: (
    time: number,
    cloudLight: THREE.Color,
    cloudShadow: THREE.Color,
    fogColor: THREE.Color,
    fogDensity: number,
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

// Smooth 2D value noise + fBm for organic coastal terrain sculpting (zero spiky cones!)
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
    freq *= 2.04;
    amp *= 0.5;
  }
  return v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds a single continuous smooth sculpted heightmap terrain along the entire railway corridor,
 * with organic coastal cliffs, valley under the Viaduct, submerged Sea Crossing, Tunnel headland,
 * and vertex-colored meadow/rock/sand transitions.
 */
function buildSculptedTerrain(
  curve: THREE.CatmullRomCurve3,
  tex: SceneTextures,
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

  function evalHeight(wx: number, wz: number): number {
    // Find nearest track sample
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
    // Signed lateral offset: negative = inland (hills), positive = seaward (ocean)
    const side = dx * best.rx + dz * best.rz;
    const u = best.u;

    // Smooth coastal rolling hill noise
    const nLarge = fbm2(wx * 0.011 + 4.3, wz * 0.011 - 2.1);
    const nMed = fbm2(wx * 0.032 - 7.1, wz * 0.032 + 5.4);
    const hills = (nLarge * 28 + nMed * 6.5) - 5.5;

    // Zone masks along spline u:
    // Viaduct river valley dips gracefully below the bridge (u 0.23..0.41)
    const valleyDip = smoothstep(0.21, 0.27, u) * (1 - smoothstep(0.37, 0.43, u));
    // Open Sunset Sea Crossing submerges terrain completely (u 0.41..0.595)
    const seaCrossing = smoothstep(0.39, 0.44, u) * (1 - smoothstep(0.575, 0.608, u));
    // Tunnel headland rises cleanly over the tunnel bore (u 0.605..0.655)
    const tunnelMound = smoothstep(0.598, 0.618, u) * (1 - smoothstep(0.646, 0.665, u));
    // Terminal cove opens slightly to the sea (u 0.91..1.0)
    const terminalFlat = smoothstep(0.89, 0.935, u);

    // Base land elevation by lateral distance from track
    let h: number;
    if (side < 0) {
      // Inland rises organically into rolling coastal hills
      const inlandSlope = smoothstep(-2, -60, side);
      const ridgeH = best.y - 0.5 + inlandSlope * (12 + hills * 1.05);
      h = ridgeH;
    } else {
      // Seaward drops decisively from the track shelf down to sandy cove & open turquoise ocean
      const dropSpan = u < 0.24 ? 11.5 : 18.0;
      const drop = smoothstep(2.0, dropSpan, side);
      const cliffUndulation = (nMed - 0.5) * 2.8;
      h = THREE.MathUtils.lerp(best.y - 0.45, -5.6 + cliffUndulation, drop);
    }

    // Carve smooth track shelf right under rails on land segments (excluding viaduct, sea crossing, tunnel)
    const onLandShelf = 1 - Math.max(valleyDip, seaCrossing, tunnelMound);
    const shelfMask = (1 - smoothstep(2.4, 6.2, Math.abs(side))) * onLandShelf;
    h = THREE.MathUtils.lerp(h, best.y - 0.32, shelfMask);

    // Carve sweeping lush river valley under the Viaduct piers
    if (valleyDip > 0.001) {
      const valleyFloor = -1.6 + Math.pow(Math.min(1, Math.abs(side) / 52), 1.65) * (18 + hills * 0.7);
      h = THREE.MathUtils.lerp(h, valleyFloor, valleyDip);
    }

    // Submerge completely for the open Sea Crossing
    if (seaCrossing > 0.001) {
      h = THREE.MathUtils.lerp(h, -6.5, seaCrossing);
    }

    // Raise organic forested headland mound cleanly over the Cedar Tunnel
    if (tunnelMound > 0.001 && dist < 34) {
      const dome = Math.cos(Math.min(1, dist / 34) * Math.PI * 0.5);
      const coverH = best.y + 6.5 + dome * (10 + nMed * 4);
      h = THREE.MathUtils.lerp(h, coverH, tunnelMound * dome);
    }

    // Level gentle shelf behind Terminal Station
    if (terminalFlat > 0.001 && side > -10 && side < 12) {
      const platMask = (1 - smoothstep(6, 14, Math.abs(side))) * terminalFlat;
      h = THREE.MathUtils.lerp(h, best.y - 0.45, platMask * 0.7);
    }

    // Gentle distant coastal islands rising far out across the sea
    const islands: [number, number, number, number][] = [
      [118, -90, 42, 16],
      [140, -235, 54, 19],
      [-125, -310, 48, 17],
      [125, -420, 44, 15],
      [110, -565, 38, 13],
    ];
    for (const [ix, iz, ir, ih] of islands) {
      const id = Math.hypot(wx - ix, wz - iz);
      if (id < ir) {
        const k = Math.cos((id / ir) * Math.PI * 0.5);
        const islH = -2.5 + k * k * (ih + nMed * 5);
        if (islH > h) h = islH;
      }
    }

    return h;
  }

  // Build smooth subdivided mesh covering the whole coastal corridor
  const geo = new THREE.PlaneGeometry(360, 740, 145, 250);
  geo.rotateX(-Math.PI / 2);
  geo.translate(-15, 0, -300);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, evalHeight(x, z));
  }
  geo.computeVertexNormals();

  // Compute rich organic vertex colors (warm sand -> weathered limestone rock -> lush summer grass -> deep cedar forest)
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color(0xdcc9a2);
  const cRock = new THREE.Color(0x887f72);
  const cGrassSun = new THREE.Color(0x5e8f4b);
  const cGrassDeep = new THREE.Color(0x36603f);
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = norm.getY(i);
    const n = fbm2(x * 0.045, z * 0.045);

    // Base grass tint varying gently across elevation & fBm patches
    cTmp.copy(cGrassSun).lerp(cGrassDeep, smoothstep(8, 30, y) * 0.7 + n * 0.35);

    // Exposed coastal rock on steeper slopes
    const rockFactor = smoothstep(0.84, 0.58, ny);
    cTmp.lerp(cRock, rockFactor * 0.85);

    // Warm sandy beach & coastal ledges near waterline
    const sandFactor = 1 - smoothstep(0.2, 2.2, y);
    cTmp.lerp(cSand, sandFactor * 0.9);

    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: tex.grassAlbedo,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;

  return { mesh, sampleHeight: evalHeight };
}

/**
 * Helper to create a curved arch viaduct span geometry between piers.
 */
function makeViaductArchGeometry(spanLen: number, archH: number, width: number): THREE.ExtrudeGeometry {
  const half = spanLen / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half, archH);
  shape.lineTo(half, archH);
  shape.lineTo(half, 0);
  // Semicircular masonry arch cutout underneath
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
  // Rotate so span runs along Z and width runs along X
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the entire detailed, smooth 3D coastal railway world along `curve`.
 */
export function buildWorld(curve: THREE.CatmullRomCurve3, tex: SceneTextures): WorldRig {
  const root = new THREE.Group();
  const rng = makeRng(202609);
  const up = new THREE.Vector3(0, 1, 0);
  const dummy = new THREE.Object3D();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();

  // ---- 1. Smooth Sculpted Coastal Terrain ----
  const terrain = buildSculptedTerrain(curve, tex);
  root.add(terrain.mesh);

  // ---- 2. Twin Steel Rails + Textured Ballast Bed + Wooden Sleepers ----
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

  const railMat = new THREE.MeshStandardMaterial({
    color: 0xaab4be,
    roughness: 0.24,
    metalness: 0.88,
  });
  root.add(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftRailPts), 240, 0.065, 6, false), railMat),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightRailPts), 240, 0.065, 6, false), railMat),
  );

  // Textured crushed-gravel ballast ribbon along land sections (explicit upright frame = zero Frenet twist)
  const ballastMat = new THREE.MeshStandardMaterial({
    map: tex.ballastAlbedo,
    roughness: 0.94,
    metalness: 0.02,
  });
  const landSegments: [number, number][] = [
    [0.0, 0.225],
    [0.618, 0.99],
  ];
  // Trapezoidal cross-section offsets: (lateral, vertical) from track center
  const profile: [number, number][] = [
    [-2.45, -0.58],
    [-1.48, -0.06],
    [1.48, -0.06],
    [2.45, -0.58],
  ];
  for (const [u0, u1] of landSegments) {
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
        uvs.push(j / (profile.length - 1), frac * 22);
      }
      if (k < steps) {
        const row0 = k * 4;
        const row1 = (k + 1) * 4;
        for (let j = 0; j < 3; j++) {
          indices.push(row0 + j, row1 + j, row0 + j + 1);
          indices.push(row0 + j + 1, row1 + j, row1 + j + 1);
        }
      }
    }
    const ballastGeo = new THREE.BufferGeometry();
    ballastGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    ballastGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    ballastGeo.setIndex(indices);
    ballastGeo.computeVertexNormals();
    const ballastMesh = new THREE.Mesh(ballastGeo, ballastMat);
    ballastMesh.receiveShadow = true;
    root.add(ballastMesh);
  }

  // Instanced textured timber sleepers
  const SLEEPER_COUNT = 380;
  const sleeperMat = new THREE.MeshStandardMaterial({
    color: 0x5c4433,
    map: tex.woodAlbedo,
    bumpMap: tex.woodBump,
    bumpScale: 0.02,
    roughness: 0.88,
  });
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(2.38, 0.14, 0.26), sleeperMat, SLEEPER_COUNT);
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

  // ---- 3. Detailed Japanese Railway Catenary Poles + Insulators + Dipping Wires ----
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x595652, roughness: 0.72, metalness: 0.25 });
  const insulatorMat = new THREE.MeshStandardMaterial({ color: 0xd9e0e5, roughness: 0.25, metalness: 0.1 });
  const poleUs: number[] = [];
  for (let u = 0.02; u <= 0.945; u += 0.035) {
    if (u > 0.612 && u < 0.694) continue;
    poleUs.push(u);
  }
  const poleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.15, 6.8, 10), poleMat, poleUs.length);
  const armInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.8, 0.08, 0.08), poleMat, poleUs.length);
  const braceInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), poleMat, poleUs.length);
  const insInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 10), insulatorMat, poleUs.length);
  poleInst.castShadow = true;

  const contactAnchors: THREE.Vector3[] = [];
  const catenaryAnchors: THREE.Vector3[] = [];
  poleUs.forEach((u, idx) => {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const polePos = p.clone().addScaledVector(right, -2.6);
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

    const bracePos = polePos.clone().addScaledVector(right, 0.8);
    dummy.position.set(bracePos.x, baseY + 5.1, bracePos.z);
    dummy.rotateZ(-0.78);
    dummy.updateMatrix();
    braceInst.setMatrixAt(idx, dummy.matrix);

    const insPos = polePos.clone().addScaledVector(right, 2.45);
    dummy.position.set(insPos.x, baseY + 5.58, insPos.z);
    dummy.lookAt(insPos.x + tan.x, baseY + 5.58, insPos.z + tan.z);
    dummy.updateMatrix();
    insInst.setMatrixAt(idx, dummy.matrix);

    contactAnchors.push(new THREE.Vector3(insPos.x, baseY + 5.25, insPos.z));
    catenaryAnchors.push(new THREE.Vector3(insPos.x, baseY + 5.95, insPos.z));
  });
  poleInst.instanceMatrix.needsUpdate = true;
  armInst.instanceMatrix.needsUpdate = true;
  braceInst.instanceMatrix.needsUpdate = true;
  insInst.instanceMatrix.needsUpdate = true;
  root.add(poleInst, armInst, braceInst, insInst);

  // Dual overhead wires (taut lower contact wire + sagging upper catenary wire)
  const wireVerts: number[] = [];
  for (let i = 0; i < contactAnchors.length - 1; i++) {
    const c0 = contactAnchors[i]!;
    const c1 = contactAnchors[i + 1]!;
    const m0 = catenaryAnchors[i]!;
    const m1 = catenaryAnchors[i + 1]!;
    if (c0.distanceTo(c1) > 40) continue;
    const steps = 8;
    for (let s = 0; s < steps; s++) {
      const k0 = s / steps;
      const k1 = (s + 1) / steps;
      const sag0 = Math.sin(k0 * Math.PI) * 0.52;
      const sag1 = Math.sin(k1 * Math.PI) * 0.52;
      // Lower contact wire
      wireVerts.push(
        THREE.MathUtils.lerp(c0.x, c1.x, k0),
        THREE.MathUtils.lerp(c0.y, c1.y, k0) - sag0 * 0.12,
        THREE.MathUtils.lerp(c0.z, c1.z, k0),
        THREE.MathUtils.lerp(c0.x, c1.x, k1),
        THREE.MathUtils.lerp(c0.y, c1.y, k1) - sag1 * 0.12,
        THREE.MathUtils.lerp(c0.z, c1.z, k1),
      );
      // Upper catenary messenger wire
      wireVerts.push(
        THREE.MathUtils.lerp(m0.x, m1.x, k0),
        THREE.MathUtils.lerp(m0.y, m1.y, k0) - sag0,
        THREE.MathUtils.lerp(m0.z, m1.z, k0),
        THREE.MathUtils.lerp(m0.x, m1.x, k1),
        THREE.MathUtils.lerp(m0.y, m1.y, k1) - sag1,
        THREE.MathUtils.lerp(m0.z, m1.z, k1),
      );
    }
  }
  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireVerts, 3));
  root.add(
    new THREE.LineSegments(
      wireGeo,
      new THREE.LineBasicMaterial({ color: 0x222932, transparent: true, opacity: 0.6 }),
    ),
  );

  // ---- 4. Authentic Arched Masonry Viaduct (u 0.22..0.415) ----
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.stoneAlbedo,
    bumpMap: tex.stoneBump,
    bumpScale: 0.04,
    roughness: 0.86,
    metalness: 0.04,
  });
  const railingMat = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.5, metalness: 0.7 });
  const archSpanGeo = makeViaductArchGeometry(11.8, 5.2, 3.6);
  for (let u = 0.23; u <= 0.405; u += 0.024) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();

    const spanGroup = new THREE.Group();
    spanGroup.position.set(p.x, p.y - 0.12, p.z);
    spanGroup.lookAt(p.x + tan.x, p.y - 0.12 + tan.y, p.z + tan.z);

    // Curved stone arch spandrel
    const arch = new THREE.Mesh(archSpanGeo, stoneMat);
    arch.castShadow = true;
    arch.receiveShadow = true;
    spanGroup.add(arch);

    // Cantilevered deck cornice + steel safety railings
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.34, 12.1), stoneMat);
    cornice.position.set(0, -0.18, 0);
    cornice.receiveShadow = true;
    spanGroup.add(cornice);

    for (const sx of [-1.95, 1.95]) {
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 12.1), railingMat);
      topRail.position.set(sx, 0.78, 0);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 12.1), railingMat);
      midRail.position.set(sx, 0.42, 0);
      spanGroup.add(topRail, midRail);
      for (const pz of [-4.5, 0, 4.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), railingMat);
        post.position.set(sx, 0.4, pz);
        spanGroup.add(post);
      }
    }

    // Tapered stone pier column reaching cleanly into the sculpted valley floor
    if (p.y > 4.2) {
      const pierH = p.y - 2.0;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, pierH, 2.3), stoneMat);
      pier.position.set(0, -5.0 - pierH / 2, 5.8);
      pier.castShadow = true;
      pier.receiveShadow = true;
      spanGroup.add(pier);
    }

    root.add(spanGroup);
  }

  // ---- 5. Cross-Braced Timber Trestle Across the Sunset Sea Crossing (u 0.42..0.615) ----
  const trestleWood = new THREE.MeshStandardMaterial({
    color: 0x4e3929,
    map: tex.woodAlbedo,
    bumpMap: tex.woodBump,
    bumpScale: 0.025,
    roughness: 0.84,
  });
  const pilingUs: number[] = [];
  for (let u = 0.42; u <= 0.615; u += 0.013) pilingUs.push(u);
  const pilingInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.21, 3.2, 10),
    trestleWood,
    pilingUs.length * 2,
  );
  const capInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.95, 0.22, 0.34),
    trestleWood,
    pilingUs.length,
  );
  pilingUs.forEach((u, idx) => {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1.15 : 1.15;
      dummy.position.set(p.x + right.x * side, p.y - 1.65, p.z + right.z * side);
      dummy.rotation.set(0, 0, side * 0.08);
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

  // ---- 6. Arched Stone-Portal Cedar Tunnel (u 0.604..0.654) ----
  const tunnelInnerMat = new THREE.MeshStandardMaterial({
    color: 0x171a22,
    roughness: 0.96,
    side: THREE.DoubleSide,
  });
  for (let u = 0.604; u <= 0.654; u += 0.0072) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    const isPortal = u < 0.61 || u > 0.648;
    const arch = new THREE.Mesh(
      new THREE.CylinderGeometry(4.3, 4.7, 5.4, 18, 1, true, -Math.PI * 0.52, Math.PI * 1.04),
      isPortal ? stoneMat : tunnelInnerMat,
    );
    arch.rotation.x = Math.PI / 2;
    arch.rotation.z = Math.PI / 2;
    const wrap = new THREE.Group();
    wrap.position.set(p.x, p.y + 0.5, p.z);
    wrap.lookAt(p.x + tan.x, p.y + 0.5 + tan.y, p.z + tan.z);
    wrap.add(arch);
    if (isPortal) {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.42, 10, 20, Math.PI), stoneMat);
      collar.position.set(0, 0, 0);
      wrap.add(collar);
    }
    root.add(wrap);
  }

  // ---- 7. Organic Multi-Cluster Coastal Pine & Broadleaf Trees (NO SINGLE CONES!) ----
  type TreePlacement = { x: number; y: number; z: number; s: number; rot: number };
  const trees: TreePlacement[] = [];
  for (let u = 0.01; u <= 0.94; u += 0.009) {
    if (u > 0.40 && u < 0.60) continue;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    for (let k = 0; k < 2; k++) {
      const dist = 7.5 + rng() * 34;
      const side = u > 0.66 && u < 0.88 && rng() > 0.78 ? 1 : -1;
      const tx = p.x + right.x * side * dist + (rng() - 0.5) * 8;
      const tz = p.z + right.z * side * dist + (rng() - 0.5) * 8;
      const ty = terrain.sampleHeight(tx, tz);
      if (ty < 1.2) continue; // Keep trees strictly above the sandy waterline!
      trees.push({ x: tx, y: ty, z: tz, s: 0.78 + rng() * 0.92, rot: rng() * Math.PI * 2 });
    }
  }

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x523b2c,
    map: tex.woodAlbedo,
    roughness: 0.9,
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.02,
    flatShading: false,
  });

  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.28, 3.2, 8), trunkMat, trees.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  // 4 overlapping organic smooth foliage puffs per tree (clustered pine/broadleaf silhouette)
  const PUFFS_PER_TREE = 4;
  const canopyInst = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1.35, 2),
    canopyMat,
    trees.length * PUFFS_PER_TREE,
  );
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  const foliagePalette = [
    new THREE.Color(0x2f5e3e),
    new THREE.Color(0x3f7146),
    new THREE.Color(0x4c7e47),
    new THREE.Color(0x284e38),
  ];

  const puffOffsets: [number, number, number, number, number][] = [
    [0, 3.6, 0, 1.35, 0.92],
    [-0.95, 2.95, 0.45, 1.05, 0.76],
    [0.92, 3.05, -0.4, 1.02, 0.74],
    [0.15, 4.45, -0.15, 0.82, 0.68],
  ];

  trees.forEach((tr, idx) => {
    dummy.position.set(tr.x, tr.y + 1.35 * tr.s, tr.z);
    dummy.rotation.set((rng() - 0.5) * 0.08, tr.rot, (rng() - 0.5) * 0.08);
    dummy.scale.setScalar(tr.s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    const cos = Math.cos(tr.rot);
    const sin = Math.sin(tr.rot);
    const baseCol = foliagePalette[idx % foliagePalette.length]!;
    for (let k = 0; k < PUFFS_PER_TREE; k++) {
      const [ox, oy, oz, sx, sy] = puffOffsets[k]!;
      const rx = (ox * cos - oz * sin) * tr.s;
      const rz = (ox * sin + oz * cos) * tr.s;
      dummy.position.set(tr.x + rx, tr.y + oy * tr.s, tr.z + rz);
      dummy.rotation.set(k * 0.4, tr.rot + k * 0.9, 0);
      dummy.scale.set(sx * tr.s, sy * tr.s, sx * tr.s);
      dummy.updateMatrix();
      const ci = idx * PUFFS_PER_TREE + k;
      canopyInst.setMatrixAt(ci, dummy.matrix);
      canopyInst.setColorAt(ci, baseCol);
    }
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  root.add(trunkInst, canopyInst);

  // ---- 8. Detailed Gabled Japanese Coastal Houses + Railway Crossing Gate (Cedar Town) ----
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.86 });
  const tileRoofMat = new THREE.MeshStandardMaterial({ color: 0x2c3849, roughness: 0.72, metalness: 0.14 });
  const darkTimberMat = new THREE.MeshStandardMaterial({ color: 0x3f2d20, map: tex.woodAlbedo, roughness: 0.78 });
  const houseWindowMat = new THREE.MeshBasicMaterial({ color: 0xffd184 });

  // Build gabled roof extrusion once
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.3, 0);
  gableShape.lineTo(0, 1.55);
  gableShape.lineTo(2.3, 0);
  gableShape.lineTo(1.9, -0.18);
  gableShape.lineTo(0, 1.15);
  gableShape.lineTo(-1.9, -0.18);
  gableShape.closePath();
  const gableRoofGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 4.1,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  gableRoofGeo.translate(0, 0, -2.05);
  gableRoofGeo.computeVertexNormals();

  const houseSpecs: { x: number; y: number; z: number; rot: number; s: number }[] = [];
  for (let i = 0; i < 24; i++) {
    const u = 0.665 + (i / 24) * 0.18;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const dist = 9.5 + rng() * 20;
    const x = p.x - right.x * dist + (rng() - 0.5) * 6;
    const z = p.z - right.z * dist + (rng() - 0.5) * 6;
    const y = Math.max(p.y - 0.2, terrain.sampleHeight(x, z));
    houseSpecs.push({ x, y, z, rot: Math.atan2(right.x, right.z) + (rng() - 0.5) * 0.45, s: 0.88 + rng() * 0.44 });
  }

  const houseWallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.6, 2.7, 3.3), wallMat, houseSpecs.length);
  const houseRoofInst = new THREE.InstancedMesh(gableRoofGeo, tileRoofMat, houseSpecs.length);
  const houseWinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.66, 0.88, 1.45), houseWindowMat, houseSpecs.length);
  const houseTrimInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.72, 0.14, 3.42), darkTimberMat, houseSpecs.length);
  houseWallInst.castShadow = true;
  houseWallInst.receiveShadow = true;
  houseRoofInst.castShadow = true;

  houseSpecs.forEach((h, idx) => {
    dummy.position.set(h.x, h.y + 1.3 * h.s, h.z);
    dummy.rotation.set(0, h.rot, 0);
    dummy.scale.setScalar(h.s);
    dummy.updateMatrix();
    houseWallInst.setMatrixAt(idx, dummy.matrix);
    houseWinInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(h.x, h.y + 0.18 * h.s, h.z);
    dummy.updateMatrix();
    houseTrimInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(h.x, h.y + 2.65 * h.s, h.z);
    dummy.updateMatrix();
    houseRoofInst.setMatrixAt(idx, dummy.matrix);
  });
  houseWallInst.instanceMatrix.needsUpdate = true;
  houseRoofInst.instanceMatrix.needsUpdate = true;
  houseWinInst.instanceMatrix.needsUpdate = true;
  houseTrimInst.instanceMatrix.needsUpdate = true;
  root.add(houseWallInst, houseRoofInst, houseWinInst, houseTrimInst);

  // Iconic Japanese Coastal Railway Crossing Gate (Fumikiri) at Cedar Town entrance (u = 0.682)
  const crossPos = curve.getPointAt(0.682);
  const crossTan = curve.getTangentAt(0.682).normalize();
  const crossing = new THREE.Group();
  crossing.position.copy(crossPos);
  crossing.lookAt(crossPos.x + crossTan.x, crossPos.y, crossPos.z + crossTan.z);
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xefc034, roughness: 0.45 });
  const redSignalMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });
  for (const sx of [-3.2, 3.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 10), yellowMat);
    post.position.set(sx, 1.7, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.4, 8), yellowMat);
    arm.position.set(sx, 2.2, 0);
    arm.rotation.z = sx > 0 ? 1.15 : -1.15;
    const lamp1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), redSignalMat);
    lamp1.position.set(sx - Math.sign(sx) * 0.25, 2.8, 0.1);
    const lamp2 = lamp1.clone();
    lamp2.position.x = sx + Math.sign(sx) * 0.25;
    crossing.add(post, arm, lamp1, lamp2);
  }
  root.add(crossing);

  // ---- 9. Detailed Lantern-Lit Seaside Timber Terminal Station (u = 0.935) ----
  const stPos = curve.getPointAt(0.935);
  const stTan = curve.getTangentAt(0.935).normalize();
  const station = new THREE.Group();
  station.position.copy(stPos);
  station.lookAt(stPos.x + stTan.x, stPos.y, stPos.z + stTan.z);

  const deckMat = new THREE.MeshStandardMaterial({
    map: tex.woodAlbedo,
    bumpMap: tex.woodBump,
    bumpScale: 0.03,
    roughness: 0.72,
  });
  const yellowTactileMat = new THREE.MeshStandardMaterial({ color: 0xe6b93c, roughness: 0.65 });
  const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe09c });
  const lanternSpriteMat = new THREE.SpriteMaterial({
    map: tex.softGlow,
    color: 0xffc66e,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Stone platform base + planked timber deck + subtle tactile platform edge line
  const platStone = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.35, 26), stoneMat);
  platStone.position.set(4.4, -0.45, 0);
  platStone.receiveShadow = true;
  const platDeck = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.18, 26.2), deckMat);
  platDeck.position.set(4.4, 0.3, 0);
  platDeck.receiveShadow = true;
  const tactileLine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 25.4), yellowTactileMat);
  tactileLine.position.set(1.88, 0.4, 0);
  station.add(platStone, platDeck, tactileLine);

  // Sloped timber-truss station canopy + flanged columns with diagonal knee braces
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 18.5), tileRoofMat);
  canopy.position.set(4.4, 4.15, 0);
  canopy.rotation.z = -0.14;
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  const canopySoffit = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.08, 18.1), deckMat);
  canopySoffit.position.set(4.4, 4.0, 0);
  canopySoffit.rotation.z = -0.14;
  station.add(canopy, canopySoffit);

  const stationLights: THREE.PointLight[] = [];
  for (const lz of [-7.2, -2.4, 2.4, 7.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.85, 0.24), darkTimberMat);
    col.position.set(5.5, 2.25, lz);
    col.castShadow = true;
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.12), darkTimberMat);
    brace.position.set(4.85, 3.55, lz);
    brace.rotation.z = 0.78;
    station.add(col, brace);

    // Detailed hanging station lantern (iron cap + warm glowing cylinder + soft radial sprite)
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 6), railingMat);
    cord.position.set(2.9, 3.62, lz);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 12), railingMat);
    cap.position.set(2.9, 3.32, lz);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.48, 12), lanternGlowMat);
    bulb.position.set(2.9, 3.02, lz);
    const sprite = new THREE.Sprite(lanternSpriteMat);
    sprite.scale.set(4.2, 4.2, 1);
    sprite.position.set(2.9, 3.02, lz);
    station.add(cord, cap, bulb, sprite);

    if (lz === -7.2 || lz === 2.4) {
      const pt = new THREE.PointLight(0xffbd63, 0, 28, 1.35);
      pt.position.set(2.9, 2.85, lz);
      station.add(pt);
      stationLights.push(pt);
    }
  }

  // Slatted wooden station benches & seaside balustrade
  for (const bz of [-4.2, 4.2]) {
    const bSeat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 3.2), deckMat);
    bSeat.position.set(5.05, 0.88, bz);
    const bBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 3.2), deckMat);
    bBack.position.set(5.38, 1.15, bz);
    station.add(bSeat, bBack);
  }
  const topRailing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 25.5), darkTimberMat);
  topRailing.position.set(7.2, 1.48, 0);
  const midRailing = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 25.5), darkTimberMat);
  midRailing.position.set(7.2, 0.98, 0);
  station.add(topRailing, midRailing);
  for (let rz = -12; rz <= 12; rz += 3) {
    const rPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.14), darkTimberMat);
    rPost.position.set(7.2, 0.92, rz);
    station.add(rPost);
  }
  root.add(station);

  // ---- 10. Silky Smooth Volumetric Billboarded Cumulus Clouds (Zero Faceted Spheres!) ----
  const cloudOffsets: { base: THREE.Vector3; scale: THREE.Vector3; speed: number }[] = [];
  // Iconic sunlit summer cumulus towers visible right in the Departure sky sightline
  const heroBank: [number, number, number, number][] = [
    [-115, 36, -65, 42],
    [-92, 46, -72, 36],
    [-132, 30, -58, 34],
    [-70, 34, -95, 38],
    [-55, 44, -108, 34],
    [68, 32, -165, 42],
    [94, 40, -172, 36],
  ];
  for (const [hx, hy, hz, hs] of heroBank) {
    cloudOffsets.push({
      base: new THREE.Vector3(hx, hy, hz),
      scale: new THREE.Vector3(hs * 1.4, hs * 0.95, 1),
      speed: 0.25,
    });
  }
  for (let c = 0; c < 24; c++) {
    const cx = -130 + rng() * 340;
    const cy = 28 + rng() * 44;
    const cz = -40 - rng() * 620;
    const puffs = 3 + Math.floor(rng() * 3);
    for (let k = 0; k < puffs; k++) {
      const s = 22 + rng() * 26;
      cloudOffsets.push({
        base: new THREE.Vector3(cx + (k - puffs / 2) * s * 0.45, cy + (rng() - 0.35) * s * 0.25, cz + (rng() - 0.5) * 18),
        scale: new THREE.Vector3(s * 1.45, s * 0.88, 1),
        speed: 0.25 + rng() * 0.4,
      });
    }
  }
  const cloudMat = createCloudMaterial(tex.cloudPuff);
  const clouds = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), cloudMat, cloudOffsets.length);
  clouds.frustumCulled = false;
  cloudOffsets.forEach((c, idx) => {
    dummy.position.copy(c.base);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.copy(c.scale);
    dummy.updateMatrix();
    clouds.setMatrixAt(idx, dummy.matrix);
  });
  clouds.instanceMatrix.needsUpdate = true;
  root.add(clouds);

  // ---- 11. Warm Twilight Fireflies near Cedar Town & Night Station ----
  const FLY_COUNT = 84;
  const flyPos = new Float32Array(FLY_COUNT * 3);
  for (let i = 0; i < FLY_COUNT; i++) {
    const u = 0.69 + rng() * 0.28;
    const p = curve.getPointAt(u);
    flyPos[i * 3] = p.x + (rng() - 0.5) * 34;
    flyPos[i * 3 + 1] = p.y + 0.8 + rng() * 7;
    flyPos[i * 3 + 2] = p.z + (rng() - 0.5) * 26;
  }
  const flyGeo = new THREE.BufferGeometry();
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  const fireflyMat = new THREE.PointsMaterial({
    map: tex.softGlow,
    color: 0xffe08a,
    size: 0.9,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fireflies = new THREE.Points(flyGeo, fireflyMat);
  root.add(fireflies);

  const _winDay = new THREE.Color(0x4b5c6e);
  const _winWarm = new THREE.Color(0xffd082);

  function updateWorld(
    time: number,
    cloudLight: THREE.Color,
    cloudShadow: THREE.Color,
    fogColor: THREE.Color,
    fogDensity: number,
    lampIntensity: number,
  ) {
    cloudMat.uniforms.uLightCol!.value.copy(cloudLight);
    cloudMat.uniforms.uShadowCol!.value.copy(cloudShadow);
    cloudMat.uniforms.uFogColor!.value.copy(fogColor);
    cloudMat.uniforms.uFogDensity!.value = fogDensity * 0.72;

    const duskGlow = THREE.MathUtils.clamp(lampIntensity / 1.5, 0, 1);
    cloudMat.uniforms.uOpacity!.value = THREE.MathUtils.lerp(0.92, 0.35, duskGlow);
    houseWindowMat.color.copy(_winDay).lerp(_winWarm, duskGlow);
    lanternGlowMat.color.copy(_winDay).lerp(_winWarm, Math.min(1, duskGlow * 1.3));
    lanternSpriteMat.opacity = duskGlow * 0.85;
    for (const pt of stationLights) pt.intensity = duskGlow * 7.2;
    fireflyMat.opacity = duskGlow * 0.9;
    fireflies.position.y = Math.sin(time * 0.9) * 0.45;

    for (let i = 0; i < cloudOffsets.length; i++) {
      const c = cloudOffsets[i]!;
      const drift = Math.sin(time * 0.032 * c.speed + i) * 9.5;
      dummy.position.set(c.base.x + drift, c.base.y, c.base.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.copy(c.scale);
      dummy.updateMatrix();
      clouds.setMatrixAt(i, dummy.matrix);
    }
    clouds.instanceMatrix.needsUpdate = true;
  }

  return {
    root,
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
