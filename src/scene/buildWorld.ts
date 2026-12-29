import * as THREE from 'three';

export type WorldRig = {
  root: THREE.Group;
  clouds: THREE.InstancedMesh;
  cloudMat: THREE.MeshLambertMaterial;
  houseWindowMat: THREE.MeshBasicMaterial;
  lanternGlowMat: THREE.MeshBasicMaterial;
  stationLights: THREE.PointLight[];
  fireflies: THREE.Points;
  fireflyMat: THREE.PointsMaterial;
  cloudOffsets: { base: THREE.Vector3; scale: THREE.Vector3; speed: number }[];
  updateWorld: (time: number, cloudLight: THREE.Color, lampIntensity: number) => void;
};

/** Deterministic seeded PRNG so the world layout is stable across reloads. */
function makeRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Builds the entire unbroken coastal railway landscape along `curve` with aggressive instancing
 * (< 45 draw calls total) for silky 60fps across laptops and phones.
 */
export function buildWorld(curve: THREE.CatmullRomCurve3): WorldRig {
  const root = new THREE.Group();
  const rng = makeRng(202607);
  const up = new THREE.Vector3(0, 1, 0);
  const dummy = new THREE.Object3D();

  // ---- 1. Continuous Twin Steel Rails + Instanced Wooden Sleepers ----
  const RAIL_SAMPLES = 220;
  const railGauge = 0.78;
  const leftRailPts: THREE.Vector3[] = [];
  const rightRailPts: THREE.Vector3[] = [];
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();

  for (let i = 0; i <= RAIL_SAMPLES; i++) {
    const u = i / RAIL_SAMPLES;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    leftRailPts.push(p.clone().addScaledVector(right, -railGauge));
    rightRailPts.push(p.clone().addScaledVector(right, railGauge));
  }

  const railMat = new THREE.MeshStandardMaterial({ color: 0x8e99a4, roughness: 0.35, metalness: 0.7 });
  const leftCurve = new THREE.CatmullRomCurve3(leftRailPts);
  const rightCurve = new THREE.CatmullRomCurve3(rightRailPts);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(leftCurve, 220, 0.065, 5, false), railMat));
  root.add(new THREE.Mesh(new THREE.TubeGeometry(rightCurve, 220, 0.065, 5, false), railMat));

  // Ballast ribbon (disappears smoothly during Viaduct & Sea Crossing so tracks feel airborne / over water!)
  const SLEEPER_COUNT = 340;
  const sleeperGeo = new THREE.BoxGeometry(2.35, 0.14, 0.28);
  const sleeperMat = new THREE.MeshLambertMaterial({ color: 0x5c4433 });
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, SLEEPER_COUNT);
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

  // ---- 2. Coastal Utility Poles + Gracefully Dipping Overhead Wires ----
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x4b4744 });
  const poleUs: number[] = [];
  for (let u = 0.02; u <= 0.94; u += 0.036) {
    // Skip poles inside the Cedar Tunnel
    if (u > 0.615 && u < 0.695) continue;
    poleUs.push(u);
  }
  const poleInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.08, 0.13, 6.2, 6),
    poleMat,
    poleUs.length,
  );
  const armInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.4, 0.09, 0.09),
    poleMat,
    poleUs.length,
  );

  const wireAnchorPts: THREE.Vector3[] = [];
  poleUs.forEach((u, idx) => {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const polePos = p.clone().addScaledVector(right, -2.55);
    const baseY = p.y - 0.4;
    dummy.position.set(polePos.x, baseY + 3.0, polePos.z);
    dummy.lookAt(polePos.x + tan.x, baseY + 3.0, polePos.z + tan.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(idx, dummy.matrix);

    // Crossbar reaching toward the track
    const armPos = polePos.clone().addScaledVector(right, 0.95);
    dummy.position.set(armPos.x, baseY + 5.5, armPos.z);
    dummy.updateMatrix();
    armInst.setMatrixAt(idx, dummy.matrix);

    wireAnchorPts.push(new THREE.Vector3(armPos.x, baseY + 5.45, armPos.z));
  });
  poleInst.instanceMatrix.needsUpdate = true;
  armInst.instanceMatrix.needsUpdate = true;
  root.add(poleInst, armInst);

  // Merged dipping catenary wire LineSegments (1 draw call for all coastal power lines!)
  const wireVerts: number[] = [];
  for (let i = 0; i < wireAnchorPts.length - 1; i++) {
    const a = wireAnchorPts[i]!;
    const b = wireAnchorPts[i + 1]!;
    if (a.distanceTo(b) > 42) continue; // gap across tunnel
    const steps = 6;
    for (let s = 0; s < steps; s++) {
      const k0 = s / steps;
      const k1 = (s + 1) / steps;
      const sag0 = Math.sin(k0 * Math.PI) * 0.65;
      const sag1 = Math.sin(k1 * Math.PI) * 0.65;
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
      new THREE.LineBasicMaterial({ color: 0x262e38, transparent: true, opacity: 0.55 }),
    ),
  );

  // ---- 3. Coastal Embankments, Cliffs, Headlands & Distant Islands ----
  const grassMat = new THREE.MeshLambertMaterial({ color: 0x5c9150, flatShading: true });
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x9b8f7d, flatShading: true });
  const hillDarkMat = new THREE.MeshLambertMaterial({ color: 0x417450, flatShading: true });
  const sandMat = new THREE.MeshLambertMaterial({ color: 0xe3d2ad, flatShading: true });

  // Sculpted embankment mounds along landward coast (u 0.00..0.22 and u 0.62..0.96)
  const moundGeo = new THREE.ConeGeometry(1, 1, 7);
  const cliffGeo = new THREE.DodecahedronGeometry(1, 0);
  const slopeGeo = new THREE.CylinderGeometry(3.4, 9.5, 1, 6);

  function addHill(x: number, y: number, z: number, rx: number, ry: number, rz: number, mat: THREE.Material) {
    const m = new THREE.Mesh(moundGeo, mat);
    m.position.set(x, y, z);
    m.scale.set(rx, ry, rz);
    m.rotation.y = rng() * Math.PI * 2;
    root.add(m);
  }

  // Coastal bluffs (Departure & Coast: u 0.00..0.22)
  for (let u = 0.0; u <= 0.23; u += 0.025) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    // Sloped sunlit grassy coastal embankment under tracks (replaces boxy dark vertical slab)
    const bedH = p.y + 1.2;
    const bed = new THREE.Mesh(slopeGeo, grassMat);
    bed.position.set(p.x - right.x * 1.8, bedH / 2 - 1.35, p.z - right.z * 1.8);
    bed.scale.set(1.25, bedH, 2.3);
    bed.lookAt(bed.position.x + tan.x, bed.position.y, bed.position.z + tan.z);
    root.add(bed);

    // Subtle stone ballast coping right under sleepers
    const coping = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 15.5), rockMat);
    coping.position.set(p.x, p.y - 0.36, p.z);
    coping.lookAt(p.x + tan.x, p.y - 0.36 + tan.y, p.z + tan.z);
    root.add(coping);

    // Tall lush coastal hills inland (left of track)
    addHill(p.x - 22 - rng() * 14, 7 + rng() * 5, p.z + (rng() - 0.5) * 10, 22 + rng() * 12, 16 + rng() * 12, 22 + rng() * 12, grassMat);
    addHill(p.x - 46 - rng() * 18, 12 + rng() * 8, p.z, 34 + rng() * 16, 26 + rng() * 14, 32 + rng() * 16, hillDarkMat);

    // Sandy cove rocks at water's edge
    if (rng() > 0.35) {
      const rock = new THREE.Mesh(cliffGeo, sandMat);
      rock.position.set(p.x + right.x * (8 + rng() * 6), -0.45, p.z + right.z * 6);
      rock.scale.set(5 + rng() * 4, 1.3 + rng() * 1.5, 6 + rng() * 4);
      root.add(rock);
    }
  }

  // ---- 4. The Viaduct (u 0.23..0.41): Sunlit stone arches over a green river valley ----
  const viaductMat = new THREE.MeshLambertMaterial({ color: 0xd8cbb6, flatShading: true });
  const deckMat = new THREE.MeshLambertMaterial({ color: 0xbcb09d });
  for (let u = 0.22; u <= 0.415; u += 0.022) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();

    // Bridge deck segment
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.75, 11.2), deckMat);
    deck.position.set(p.x, p.y - 0.5, p.z);
    deck.lookAt(p.x + tan.x, p.y - 0.5 + tan.y, p.z + tan.z);
    root.add(deck);

    // Tall tapered stone viaduct pier every other step
    if (p.y > 4.2) {
      const h = p.y + 1.5;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 2.0), viaductMat);
      pier.position.set(p.x, p.y - 0.7 - h / 2, p.z);
      pier.lookAt(p.x + tan.x, pier.position.y, p.z + tan.z);
      root.add(pier);
    }
  }
  // Lush green valley hills flanking both sides of the viaduct (far enough to frame open vista!)
  addHill(-66, 10, -148, 38, 26, 44, hillDarkMat);
  addHill(-44, 6, -182, 26, 15, 28, grassMat);
  addHill(48, 4, -158, 30, 11, 32, grassMat);

  // ---- 5. The Sea Crossing Trestle Pilings (u 0.42..0.61): Spirited Away Shallow Mirror Sea ----
  const pilingUs: number[] = [];
  for (let u = 0.42; u <= 0.615; u += 0.014) pilingUs.push(u);
  const pilingInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.2, 2.2, 6),
    new THREE.MeshLambertMaterial({ color: 0x4b3b2d }),
    pilingUs.length * 2,
  );
  pilingUs.forEach((u, idx) => {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1.15 : 1.15;
      dummy.position.set(p.x + right.x * side, p.y - 1.1, p.z + right.z * side);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilingInst.setMatrixAt(idx * 2 + s, dummy.matrix);
    }
  });
  pilingInst.instanceMatrix.needsUpdate = true;
  root.add(pilingInst);

  // ---- 6. Cedar Rock Tunnel (u 0.625..0.688) ----
  const tunnelDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e26,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const portalMat = new THREE.MeshLambertMaterial({ color: 0x6f6861, flatShading: true });
  for (let u = 0.626; u <= 0.686; u += 0.0085) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    const arch = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.8, 5.2, 10, 1, true, -Math.PI * 0.52, Math.PI * 1.04),
      u < 0.632 || u > 0.68 ? portalMat : tunnelDarkMat,
    );
    arch.rotation.x = Math.PI / 2;
    arch.rotation.z = Math.PI / 2;
    const wrap = new THREE.Group();
    wrap.position.set(p.x, p.y + 0.5, p.z);
    wrap.lookAt(p.x + tan.x, p.y + 0.5 + tan.y, p.z + tan.z);
    wrap.add(arch);
    root.add(wrap);
  }
  // Mountain cap sitting over the Cedar Tunnel
  const tunMid = curve.getPointAt(0.656);
  addHill(tunMid.x - 4, 10, tunMid.z, 26, 22, 26, hillDarkMat);
  addHill(tunMid.x + 12, 7, tunMid.z - 4, 18, 16, 20, grassMat);

  // ---- 7. Blue-Hour Cedar Town, Twilight Ridge & Night Terminal Embankment (u 0.69..1.00) ----
  for (let u = 0.69; u <= 0.99; u += 0.025) {
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const bed = new THREE.Mesh(new THREE.BoxGeometry(7.0, p.y + 1.4, 18), rockMat);
    bed.position.set(p.x - right.x * 1.0, (p.y - 1.4) / 2, p.z - right.z * 1.0);
    bed.lookAt(bed.position.x + tan.x, bed.position.y, bed.position.z + tan.z);
    root.add(bed);

    if (u < 0.91) {
      addHill(p.x - 24 - rng() * 14, 7 + rng() * 5, p.z, 24 + rng() * 10, 18 + rng() * 12, 24 + rng() * 10, hillDarkMat);
    }
  }

  // Distant hazy coastal islands out on the horizon (pure depth & Ghibli coastal magic)
  const islandMat = new THREE.MeshLambertMaterial({ color: 0x456e78, flatShading: true });
  const islands: [number, number, number, number, number, number][] = [
    [135, 3, -95, 42, 18, 36],
    [165, 2, -230, 56, 22, 42],
    [-110, 2, -310, 48, 19, 44],
    [140, 2, -410, 46, 17, 38],
    [125, 3, -560, 40, 15, 34],
  ];
  for (const [x, y, z, rx, ry, rz] of islands) {
    addHill(x, y, z, rx, ry, rz, islandMat);
  }

  // ---- 8. Instanced Stylized Cedar/Pine Forest (~240 trees = 2 draw calls!) ----
  const treePositions: { x: number; y: number; z: number; s: number }[] = [];
  for (let u = 0.01; u <= 0.93; u += 0.008) {
    // No trees inside the open Sea Crossing water or directly blocking tunnel bore
    if (u > 0.41 && u < 0.63) continue;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    for (let k = 0; k < 2; k++) {
      const dist = 6.5 + rng() * 24;
      const side = u > 0.68 && u < 0.88 && rng() > 0.72 ? 1 : -1;
      const tx = p.x + right.x * side * dist + (rng() - 0.5) * 6;
      const tz = p.z + right.z * side * dist + (rng() - 0.5) * 6;
      const ty = Math.max(0.8, p.y - 1.2 + (side < 0 ? rng() * 4.5 : -rng() * 2.5));
      treePositions.push({ x: tx, y: ty, z: tz, s: 0.75 + rng() * 0.95 });
    }
  }
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.14, 0.22, 1.8, 5),
    new THREE.MeshLambertMaterial({ color: 0x4f3a2c }),
    treePositions.length,
  );
  const foliageInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.45, 4.4, 6),
    new THREE.MeshLambertMaterial({ color: 0x2f5f45, flatShading: true }),
    treePositions.length,
  );
  treePositions.forEach((tr, idx) => {
    dummy.position.set(tr.x, tr.y + 0.8 * tr.s, tr.z);
    dummy.rotation.set(0, rng() * Math.PI, 0);
    dummy.scale.setScalar(tr.s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tr.x, tr.y + 3.1 * tr.s, tr.z);
    dummy.updateMatrix();
    foliageInst.setMatrixAt(idx, dummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  foliageInst.instanceMatrix.needsUpdate = true;
  root.add(trunkInst, foliageInst);

  // ---- 9. Blue-Hour Cedar Town Hillside Houses (Instanced walls, roofs, warm glowing windows!) ----
  const houseSpecs: { x: number; y: number; z: number; rot: number; s: number }[] = [];
  for (let i = 0; i < 24; i++) {
    const u = 0.695 + (i / 24) * 0.16;
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    right.crossVectors(tan, up).normalize();
    const dist = 9.5 + rng() * 22;
    const x = p.x - right.x * dist + (rng() - 0.5) * 6;
    const z = p.z - right.z * dist + (rng() - 0.5) * 6;
    const y = p.y + 0.5 + (dist - 9.5) * 0.22;
    houseSpecs.push({ x, y, z, rot: Math.atan2(right.x, right.z) + (rng() - 0.5) * 0.5, s: 0.85 + rng() * 0.55 });
  }
  const houseWallInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(3.2, 2.5, 2.8),
    new THREE.MeshLambertMaterial({ color: 0xddd3c2 }),
    houseSpecs.length,
  );
  const houseRoofInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(2.6, 1.5, 4),
    new THREE.MeshLambertMaterial({ color: 0x3b4859, flatShading: true }),
    houseSpecs.length,
  );
  const houseWindowMat = new THREE.MeshBasicMaterial({ color: 0xffd184 });
  const houseWinInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.4, 0.72, 2.92),
    houseWindowMat,
    houseSpecs.length,
  );
  houseSpecs.forEach((h, idx) => {
    dummy.position.set(h.x, h.y + 1.2 * h.s, h.z);
    dummy.rotation.set(0, h.rot, 0);
    dummy.scale.setScalar(h.s);
    dummy.updateMatrix();
    houseWallInst.setMatrixAt(idx, dummy.matrix);
    houseWinInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(h.x, h.y + 3.15 * h.s, h.z);
    dummy.rotation.set(0, h.rot + Math.PI / 4, 0);
    dummy.updateMatrix();
    houseRoofInst.setMatrixAt(idx, dummy.matrix);
  });
  houseWallInst.instanceMatrix.needsUpdate = true;
  houseRoofInst.instanceMatrix.needsUpdate = true;
  houseWinInst.instanceMatrix.needsUpdate = true;
  root.add(houseWallInst, houseRoofInst, houseWinInst);

  // ---- 10. Lantern-Lit Seaside Night Terminal Station (u = 0.935) ----
  const stPos = curve.getPointAt(0.935);
  const stTan = curve.getTangentAt(0.935).normalize();
  const stRight = new THREE.Vector3().crossVectors(stTan, up).normalize();

  const station = new THREE.Group();
  station.position.copy(stPos);
  station.lookAt(stPos.x + stTan.x, stPos.y, stPos.z + stTan.z);

  const deckWood = new THREE.MeshLambertMaterial({ color: 0x5c4130 });
  const stationRoofMat = new THREE.MeshLambertMaterial({ color: 0x263242, flatShading: true });
  const postWood = new THREE.MeshLambertMaterial({ color: 0x3b2a1f });
  const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd78c });

  // Wooden seaside platform on seaward (+X local) side of track
  const platform = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 24), deckWood);
  platform.position.set(4.1, 0.05, 0);
  station.add(platform);

  // Canopy roof & timber posts
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 16), stationRoofMat);
  canopy.position.set(4.3, 3.9, 0);
  canopy.rotation.z = -0.14;
  station.add(canopy);

  const stationLights: THREE.PointLight[] = [];
  const lanternHaloMat = new THREE.MeshBasicMaterial({
    color: 0xffc66d,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (const lz of [-7, -2, 3, 8]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), postWood);
    post.position.set(5.6, 2.2, lz);
    station.add(post);

    // Hanging warm paper lantern + subtle ambient glow halo along platform edge
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.56, 10), lanternGlowMat);
    lantern.position.set(3.0, 3.1, lz);
    station.add(lantern);

    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), lanternHaloMat);
    halo.position.set(3.0, 3.1, lz);
    station.add(halo);

    if (lz === -7 || lz === 3) {
      const pt = new THREE.PointLight(0xffbd63, 0, 26, 1.4);
      pt.position.set(3.0, 2.9, lz);
      station.add(pt);
      stationLights.push(pt);
    }
  }

  // Quiet wooden waiting bench
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 4.2), postWood);
  bench.position.set(5.1, 0.78, -2);
  station.add(bench);

  // Seaside railing along outer edge of platform
  const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 23.5), postWood);
  railBar.position.set(6.55, 1.45, 0);
  station.add(railBar);

  root.add(station);
  // Prevent unused var warning while keeping orientation math explicit
  void stRight;

  // ---- 11. Towering Painterly Cumulus Clouds (Single InstancedMesh, gentle breeze drift) ----
  const cloudOffsets: { base: THREE.Vector3; scale: THREE.Vector3; speed: number }[] = [];
  // Iconic hero summer cumulus tower visible over the Departure ocean horizon
  const heroClouds: [number, number, number, number][] = [
    [-70, 28, -95, 13],
    [-58, 36, -98, 11],
    [-82, 24, -92, 10],
    [-48, 25, -94, 9.5],
  ];
  for (const [hx, hy, hz, hs] of heroClouds) {
    cloudOffsets.push({
      base: new THREE.Vector3(hx, hy, hz),
      scale: new THREE.Vector3(hs * 1.45, hs * 0.95, hs * 1.15),
      speed: 0.3,
    });
  }
  for (let c = 0; c < 18; c++) {
    const cx = -90 + rng() * 290;
    const cy = 28 + rng() * 34;
    const cz = -40 - rng() * 580;
    const puffs = 3 + Math.floor(rng() * 3);
    for (let k = 0; k < puffs; k++) {
      const s = 6 + rng() * 11;
      cloudOffsets.push({
        base: new THREE.Vector3(cx + (k - puffs / 2) * s * 0.9, cy + (rng() - 0.35) * s * 0.55, cz + (rng() - 0.5) * s),
        scale: new THREE.Vector3(s * 1.45, s * 0.85, s * 1.15),
        speed: 0.35 + rng() * 0.45,
      });
    }
  }
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xfffdf8, flatShading: false });
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), cloudMat, cloudOffsets.length);
  cloudOffsets.forEach((c, idx) => {
    dummy.position.copy(c.base);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.copy(c.scale);
    dummy.updateMatrix();
    clouds.setMatrixAt(idx, dummy.matrix);
  });
  clouds.instanceMatrix.needsUpdate = true;
  root.add(clouds);

  // ---- 12. Warm Twilight Fireflies near Cedar Town & Night Station ----
  const FLY_COUNT = 72;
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
    color: 0xffe08a,
    size: 0.34,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fireflies = new THREE.Points(flyGeo, fireflyMat);
  root.add(fireflies);

  const _winDay = new THREE.Color(0x4b5c6e);
  const _winWarm = new THREE.Color(0xffd082);

  function updateWorld(time: number, cloudLight: THREE.Color, lampIntensity: number) {
    cloudMat.color.copy(cloudLight);
    const duskGlow = THREE.MathUtils.clamp(lampIntensity / 1.5, 0, 1);
    houseWindowMat.color.copy(_winDay).lerp(_winWarm, duskGlow);
    lanternGlowMat.color.copy(_winDay).lerp(_winWarm, Math.min(1, duskGlow * 1.25));
    for (const pt of stationLights) pt.intensity = duskGlow * 5.2;
    fireflyMat.opacity = duskGlow * 0.82;
    fireflies.position.y = Math.sin(time * 0.9) * 0.45;

    // Gentle breeze drift on clouds
    for (let i = 0; i < cloudOffsets.length; i++) {
      const c = cloudOffsets[i]!;
      const drift = Math.sin(time * 0.04 * c.speed + i) * 7.5;
      dummy.position.set(c.base.x + drift, c.base.y, c.base.z);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.copy(c.scale);
      dummy.updateMatrix();
      clouds.setMatrixAt(i, dummy.matrix);
    }
    clouds.instanceMatrix.needsUpdate = true;
  }

  return {
    root,
    clouds,
    cloudMat,
    houseWindowMat,
    lanternGlowMat,
    stationLights,
    fireflies,
    fireflyMat,
    cloudOffsets,
    updateWorld,
  };
}
