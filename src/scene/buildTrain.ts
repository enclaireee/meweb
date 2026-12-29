import * as THREE from 'three';

export type TrainRig = {
  leadCar: THREE.Group;
  rearCar: THREE.Group;
  straps: THREE.Group[];
  interiorLight: THREE.PointLight;
  headlightBeam: THREE.Mesh;
  headlightGlow: THREE.MeshBasicMaterial;
  windowGlowMat: THREE.MeshStandardMaterial;
  updateLights: (lampIntensity: number, tunnelFactor: number) => void;
};

/**
 * Builds a stylized vintage 2-car coastal summer commuter train (forest-jade & warm cream).
 * Lead Car is genuinely hollow with open panoramic windows, cedar floor & sills,
 * sea-teal bench seats, brass handrails, and swaying hanging straps so the camera
 * can glide cleanly inside Seat 4A looking out over the passing landscape.
 */
export function buildTrain(): TrainRig {
  // Shared stylized matte/satin materials
  const bodyGreen = new THREE.MeshStandardMaterial({ color: 0x265341, roughness: 0.62, metalness: 0.08 });
  const bodyCream = new THREE.MeshStandardMaterial({ color: 0xf4ebd7, roughness: 0.68, metalness: 0.04 });
  const stripeRed = new THREE.MeshStandardMaterial({ color: 0xc85538, roughness: 0.55, metalness: 0.08 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, roughness: 0.75, metalness: 0.12 });
  const underMat = new THREE.MeshStandardMaterial({ color: 0x232629, roughness: 0.85, metalness: 0.25 });
  const woodFloor = new THREE.MeshStandardMaterial({ color: 0x7b5336, roughness: 0.78 });
  const woodTrim = new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.68 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x2c6670, roughness: 0.82 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd8ae62, roughness: 0.35, metalness: 0.65 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0xeae2d2, roughness: 0.7 });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc,
    emissive: 0xffc168,
    emissiveIntensity: 0.1,
    roughness: 0.25,
    transparent: true,
    opacity: 0.24,
  });

  const CAR_LEN = 11.4;
  const CAR_W = 2.68;
  const FLOOR_Y = 0.62;
  const WALL_BOT_H = 0.88;
  const WIN_H = 1.16;
  const ROOF_Y = FLOOR_Y + WALL_BOT_H + WIN_H; // 2.66

  const straps: THREE.Group[] = [];

  function buildBogies(parent: THREE.Group) {
    const bogieGeo = new THREE.BoxGeometry(2.1, 0.32, 1.9);
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 2.36, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const z of [-3.6, 3.6]) {
      const b = new THREE.Mesh(bogieGeo, underMat);
      b.position.set(0, 0.42, z);
      parent.add(b);
      for (const wz of [-0.62, 0.62]) {
        const w = new THREE.Mesh(wheelGeo, underMat);
        w.position.set(0, 0.35, z + wz);
        parent.add(w);
      }
    }
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.12, 0.22, CAR_LEN - 0.2), underMat);
    chassis.position.set(0, FLOOR_Y - 0.08, 0);
    parent.add(chassis);
  }

  function buildCarShell(isLead: boolean): THREE.Group {
    const g = new THREE.Group();
    buildBogies(g);

    // Interior warm cedar floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.18, 0.1, CAR_LEN - 0.3), woodFloor);
    floor.position.set(0, FLOOR_Y + 0.04, 0);
    g.add(floor);

    // Lower side walls (forest-jade exterior + warm wood interior liner)
    const lowerSideGeo = new THREE.BoxGeometry(0.12, WALL_BOT_H, CAR_LEN - 0.2);
    const stripeGeo = new THREE.BoxGeometry(0.14, 0.1, CAR_LEN - 0.16);
    const sillGeo = new THREE.BoxGeometry(0.18, 0.07, CAR_LEN - 0.4);
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(lowerSideGeo, bodyGreen);
      wall.position.set(side * (CAR_W / 2 - 0.06), FLOOR_Y + WALL_BOT_H / 2, 0);
      g.add(wall);

      const stripe = new THREE.Mesh(stripeGeo, stripeRed);
      stripe.position.set(side * (CAR_W / 2 - 0.055), FLOOR_Y + WALL_BOT_H - 0.08, 0);
      g.add(stripe);

      const sill = new THREE.Mesh(sillGeo, woodTrim);
      sill.position.set(side * (CAR_W / 2 - 0.08), FLOOR_Y + WALL_BOT_H + 0.02, 0);
      g.add(sill);

      // Upper cream header above windows
      const header = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.26, CAR_LEN - 0.2), bodyCream);
      header.position.set(side * (CAR_W / 2 - 0.065), ROOF_Y + 0.08, 0);
      g.add(header);

      // Window pillars leaving 4 generous panoramic open bays along each side
      const pillarPositions = [-5.45, -2.85, -0.25, 2.35, 5.45];
      for (const pz of pillarPositions) {
        const w = Math.abs(pz) > 5 ? 0.42 : 0.26;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.13, WIN_H + 0.04, w), bodyCream);
        pillar.position.set(side * (CAR_W / 2 - 0.065), FLOOR_Y + WALL_BOT_H + WIN_H / 2, pz);
        g.add(pillar);

        // Dark cedar inner pillar frame
        const innerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, WIN_H, w * 0.72), woodTrim);
        innerPillar.position.set(side * (CAR_W / 2 - 0.14), FLOOR_Y + WALL_BOT_H + WIN_H / 2, pz);
        g.add(innerPillar);
      }

      // Subtle warm glowing window glass plane on rear car (lead car windows stay crystal open for interior camera!)
      if (!isLead) {
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(CAR_LEN - 0.9, WIN_H - 0.08), windowGlowMat);
        glass.position.set(side * (CAR_W / 2 - 0.03), FLOOR_Y + WALL_BOT_H + WIN_H / 2, 0);
        glass.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        g.add(glass);
      }
    }

    // Front & rear bulkheads (with open wide windshield in front of lead car)
    for (const end of [-1, 1]) {
      const z = end * (CAR_LEN / 2 - 0.08);
      const lowEnd = new THREE.Mesh(new THREE.BoxGeometry(CAR_W, WALL_BOT_H + 0.04, 0.16), bodyGreen);
      lowEnd.position.set(0, FLOOR_Y + WALL_BOT_H / 2, z);
      g.add(lowEnd);

      const stripeEnd = new THREE.Mesh(new THREE.BoxGeometry(CAR_W + 0.02, 0.1, 0.18), stripeRed);
      stripeEnd.position.set(0, FLOOR_Y + WALL_BOT_H - 0.08, z);
      g.add(stripeEnd);

      const topEnd = new THREE.Mesh(new THREE.BoxGeometry(CAR_W, 0.3, 0.16), bodyCream);
      topEnd.position.set(0, ROOF_Y + 0.06, z);
      g.add(topEnd);

      // Corner & center windshield mullions
      for (const px of [-CAR_W / 2 + 0.16, 0, CAR_W / 2 - 0.16]) {
        const mw = px === 0 ? 0.14 : 0.28;
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(mw, WIN_H, 0.16), bodyCream);
        mullion.position.set(px, FLOOR_Y + WALL_BOT_H + WIN_H / 2, z);
        g.add(mullion);
      }
    }

    // Curved-feel roof + AC vent pods
    const roofBase = new THREE.Mesh(new THREE.BoxGeometry(CAR_W + 0.06, 0.18, CAR_LEN + 0.08), roofMat);
    roofBase.position.set(0, ROOF_Y + 0.26, 0);
    g.add(roofBase);

    const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.42, 0.16, CAR_LEN - 0.3), roofMat);
    roofCrown.position.set(0, ROOF_Y + 0.38, 0);
    g.add(roofCrown);

    // Interior warm ceiling light strip
    const ceilingStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.05, CAR_LEN - 1.6),
      new THREE.MeshBasicMaterial({ color: 0xffe4ad }),
    );
    ceilingStrip.position.set(0, ROOF_Y + 0.15, 0);
    g.add(ceilingStrip);

    // Cozy interior benches + brass luggage rails + hanging straps (Lead Car & visible through Rear Car)
    const benchGeo = new THREE.BoxGeometry(0.46, 0.14, 3.8);
    const backGeo = new THREE.BoxGeometry(0.11, 0.46, 3.8);
    for (const side of [-1, 1]) {
      for (const bz of [-2.2, 2.2]) {
        const seat = new THREE.Mesh(benchGeo, seatMat);
        seat.position.set(side * (CAR_W / 2 - 0.38), FLOOR_Y + 0.42, bz);
        g.add(seat);

        const back = new THREE.Mesh(backGeo, seatMat);
        back.position.set(side * (CAR_W / 2 - 0.2), FLOOR_Y + 0.68, bz);
        g.add(back);
      }

      // Brass handrail bar
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, CAR_LEN - 2.2, 8), brassMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * 0.66, ROOF_Y - 0.08, 0);
      g.add(rail);

      // Hanging commuter straps on lead car (animated sway in rAF!)
      if (isLead) {
        for (let sz = -3.4; sz <= 3.4; sz += 1.36) {
          const pivot = new THREE.Group();
          pivot.position.set(side * 0.66, ROOF_Y - 0.08, sz);
          const cord = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.24, 0.024), strapMat);
          cord.position.y = -0.12;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 6, 12), strapMat);
          ring.position.y = -0.28;
          pivot.add(cord, ring);
          g.add(pivot);
          straps.push(pivot);
        }
      }
    }

    // Minimal stylized pantograph on lead roof
    if (isLead) {
      const panto = new THREE.Group();
      panto.position.set(0, ROOF_Y + 0.46, -2.5);
      const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), underMat);
      bar1.position.set(0, 0.36, -0.25);
      bar1.rotation.x = 0.52;
      const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), underMat);
      bar2.position.set(0, 0.36, 0.25);
      bar2.rotation.x = -0.52;
      const collector = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.14), underMat);
      collector.position.set(0, 0.72, 0);
      panto.add(bar1, bar2, collector);
      g.add(panto);
    }

    return g;
  }

  const leadCar = buildCarShell(true);
  const rearCar = buildCarShell(false);

  // Headlight housing + glowing lamp + volumetric light cone on front (+Z) of Lead Car
  const headlightGlow = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
  const lampOrb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), headlightGlow);
  lampOrb.rotation.x = Math.PI / 2;
  lampOrb.position.set(0, ROOF_Y + 0.08, CAR_LEN / 2 + 0.02);
  leadCar.add(lampOrb);

  // Tail/marker warm lamps
  for (const sx of [-0.88, 0.88]) {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), headlightGlow);
    marker.position.set(sx, FLOOR_Y + 0.34, CAR_LEN / 2 + 0.03);
    leadCar.add(marker);
  }

  // Translucent volumetric headlight cone projecting forward (+Z)
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffdf9e,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(3.2, 20, 16, 1, true);
  beamGeo.rotateX(-Math.PI / 2);
  beamGeo.translate(0, 0, 10);
  const headlightBeam = new THREE.Mesh(beamGeo, beamMat);
  headlightBeam.position.set(0, FLOOR_Y + 0.95, CAR_LEN / 2 + 0.1);
  leadCar.add(headlightBeam);

  // Warm interior cabin point light (lights the cedar interior gently at dusk, tunnel, and night)
  const interiorLight = new THREE.PointLight(0xffcb7d, 0.4, 16, 1.5);
  interiorLight.position.set(0, ROOF_Y - 0.1, 0);
  leadCar.add(interiorLight);

  function updateLights(lampIntensity: number, tunnelFactor: number) {
    const glow = Math.max(lampIntensity, tunnelFactor * 1.9);
    interiorLight.intensity = 0.45 + glow * 2.2;
    beamMat.opacity = Math.min(0.14, glow * 0.065);
    windowGlowMat.emissiveIntensity = 0.1 + glow * 1.4;
    windowGlowMat.opacity = 0.16 + Math.min(0.68, glow * 0.35);
  }

  return {
    leadCar,
    rearCar,
    straps,
    interiorLight,
    headlightBeam,
    headlightGlow,
    windowGlowMat,
    updateLights,
  };
}
