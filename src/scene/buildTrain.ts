import * as THREE from 'three';
import type { SceneTextures } from './textures';

export type TrainRig = {
  leadCar: THREE.Group;
  rearCar: THREE.Group;
  straps: THREE.Group[];
  interiorLight: THREE.PointLight;
  headlightBeam: THREE.Mesh;
  headlightGlowSprite: THREE.Sprite;
  updateLights: (lampIntensity: number, tunnelFactor: number) => void;
};

/**
 * Helper to build a smooth curved crowned roof extrusion (no flat rectangular boxes).
 */
function makeCrownedRoofGeometry(width: number, length: number): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.quadraticCurveTo(-hw, 0.34, -hw * 0.62, 0.44);
  shape.quadraticCurveTo(0, 0.56, hw * 0.62, 0.44);
  shape.quadraticCurveTo(hw, 0.34, hw, 0);
  shape.lineTo(-hw, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.16,
    curveSegments: 16,
  });
  // Center along Z
  geo.translate(0, 0, -length / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to build a smoothly rounded lower hull profile with gentle tumblehome curve.
 */
function makeSideWallGeometry(height: number, length: number, thickness: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(thickness, 0);
  shape.quadraticCurveTo(thickness * 1.15, height * 0.5, thickness * 0.92, height);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.015,
    bevelThickness: 0.02,
  });
  geo.translate(-thickness / 2, 0, -length / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a richly detailed, smooth-curved vintage 2-car Japanese seaside commuter train
 * (classic forest-jade & warm cream lacquer, vermilion beltline, chrome headlamps,
 * detailed bogies & springs, diamond pantograph, reflective glass sashes, and
 * full cedar/brass/moquette interior for Seat 4A).
 */
export function buildTrain(tex: SceneTextures): TrainRig {
  // High-craft PBR materials picking up environment IBL reflections
  const bodyGreen = new THREE.MeshPhysicalMaterial({
    color: 0x1e4d3b,
    roughness: 0.34,
    metalness: 0.14,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
    bumpMap: tex.metalBump,
    bumpScale: 0.012,
  });
  const bodyCream = new THREE.MeshPhysicalMaterial({
    color: 0xf4ead4,
    roughness: 0.38,
    metalness: 0.08,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
    bumpMap: tex.metalBump,
    bumpScale: 0.01,
  });
  const stripeRed = new THREE.MeshPhysicalMaterial({
    color: 0xb8442a,
    roughness: 0.32,
    metalness: 0.12,
    clearcoat: 0.5,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xc9c4b9,
    roughness: 0.62,
    metalness: 0.22,
    bumpMap: tex.metalBump,
    bumpScale: 0.008,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6ebef,
    roughness: 0.18,
    metalness: 0.92,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x252a2f,
    roughness: 0.58,
    metalness: 0.55,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d20,
    roughness: 0.88,
    metalness: 0.05,
  });
  const woodFloor = new THREE.MeshStandardMaterial({
    map: tex.woodAlbedo,
    bumpMap: tex.woodBump,
    bumpScale: 0.025,
    roughness: 0.62,
    metalness: 0.04,
  });
  const woodTrim = new THREE.MeshStandardMaterial({
    color: 0x5c3a22,
    map: tex.woodAlbedo,
    bumpMap: tex.woodBump,
    bumpScale: 0.016,
    roughness: 0.46,
    metalness: 0.06,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    map: tex.seatFabric,
    roughness: 0.88,
    metalness: 0.02,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdcb363,
    roughness: 0.24,
    metalness: 0.85,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0xefe7d6,
    roughness: 0.62,
  });
  const glassExteriorMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8ecf5,
    roughness: 0.08,
    metalness: 0.08,
    transmission: 0,
    transparent: true,
    opacity: 0.24,
    reflectivity: 0.9,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  });
  const rearGlassWarmMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f0f2,
    emissive: 0xffc670,
    emissiveIntensity: 0.08,
    roughness: 0.14,
    metalness: 0.1,
    transparent: true,
    opacity: 0.34,
    clearcoat: 0.9,
  });
  const ceilingLampMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffcf7a,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const tailRedMat = new THREE.MeshStandardMaterial({
    color: 0x991c1c,
    emissive: 0xff3b26,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });

  const CAR_LEN = 12.2;
  const CAR_W = 2.74;
  const FLOOR_Y = 0.72;
  const WALL_BOT_H = 0.92;
  const WIN_H = 1.18;
  const ROOF_Y = FLOOR_Y + WALL_BOT_H + WIN_H; // 2.82

  const roofGeo = makeCrownedRoofGeometry(CAR_W + 0.06, CAR_LEN - 0.12);
  const lowerWallGeo = makeSideWallGeometry(WALL_BOT_H, CAR_LEN - 0.28, 0.14);
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.14, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const flangeGeo = new THREE.CylinderGeometry(0.43, 0.43, 0.04, 20);
  flangeGeo.rotateZ(Math.PI / 2);
  const axleGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.72, 10);
  axleGeo.rotateZ(Math.PI / 2);
  const springGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12);

  const straps: THREE.Group[] = [];

  function buildBogies(parent: THREE.Group) {
    // Underbody steel chassis & traction equipment boxes
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.18, 0.22, CAR_LEN - 0.25), darkSteelMat);
    chassis.position.set(0, FLOOR_Y - 0.1, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    parent.add(chassis);

    // Underbody cylindrical air tanks & resistor boxes between bogies
    const tankGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.5, 14);
    tankGeo.rotateX(Math.PI / 2);
    for (const tx of [-0.72, 0.72]) {
      const tank = new THREE.Mesh(tankGeo, darkSteelMat);
      tank.position.set(tx, FLOOR_Y - 0.34, 0.4);
      parent.add(tank);
    }
    const eqBox = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.34, 1.8), darkSteelMat);
    eqBox.position.set(0, FLOOR_Y - 0.36, -1.2);
    parent.add(eqBox);

    // Two detailed articulated bogie assemblies
    for (const bz of [-3.9, 3.9]) {
      const bogie = new THREE.Group();
      bogie.position.set(0, 0, bz);

      // Side frame castings + coil springs
      for (const side of [-1, 1]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 2.25), darkSteelMat);
        frame.position.set(side * 0.96, 0.46, 0);
        bogie.add(frame);

        for (const sz of [-0.2, 0.2]) {
          const spring = new THREE.Mesh(springGeo, darkSteelMat);
          spring.position.set(side * 0.96, 0.52, sz);
          bogie.add(spring);
        }
      }

      // Twin axles with flanged wheels & journal caps
      for (const wz of [-0.78, 0.78]) {
        const axle = new THREE.Mesh(axleGeo, darkSteelMat);
        axle.position.set(0, 0.38, wz);
        bogie.add(axle);

        for (const side of [-1, 1]) {
          const wheel = new THREE.Mesh(wheelGeo, chromeMat);
          wheel.position.set(side * 0.78, 0.38, wz);
          bogie.add(wheel);

          const flange = new THREE.Mesh(flangeGeo, darkSteelMat);
          flange.position.set(side * 0.72, 0.38, wz);
          bogie.add(flange);

          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 10), darkSteelMat);
          cap.rotation.z = Math.PI / 2;
          cap.position.set(side * 1.0, 0.38, wz);
          bogie.add(cap);
        }
      }
      parent.add(bogie);
    }
  }

  function buildEndCap(parent: THREE.Group, zSign: 1 | -1, isFrontFace: boolean) {
    const z = zSign * (CAR_LEN / 2 - 0.1);
    const group = new THREE.Group();
    group.position.set(0, 0, z);

    // Lower front/rear fascia with slight curved corner pillars
    const lowEnd = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.16, WALL_BOT_H + 0.04, 0.18), bodyGreen);
    lowEnd.position.set(0, FLOOR_Y + WALL_BOT_H / 2, 0);
    lowEnd.castShadow = true;
    group.add(lowEnd);

    // Rounded vertical corner columns for smooth vintage Enoden silhouette
    const cornerGeo = new THREE.CylinderGeometry(0.16, 0.16, WALL_BOT_H + WIN_H + 0.3, 14);
    for (const sx of [-1, 1]) {
      const colLow = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, WALL_BOT_H + 0.04, 14), bodyGreen);
      colLow.position.set(sx * (CAR_W / 2 - 0.14), FLOOR_Y + WALL_BOT_H / 2, 0);
      group.add(colLow);

      const colUp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, WIN_H + 0.28, 14), bodyCream);
      colUp.position.set(sx * (CAR_W / 2 - 0.14), FLOOR_Y + WALL_BOT_H + (WIN_H + 0.28) / 2, 0);
      group.add(colUp);
      void cornerGeo;
    }

    // Vermilion beltline wrap
    const belt = new THREE.Mesh(new THREE.BoxGeometry(CAR_W + 0.02, 0.1, 0.2), stripeRed);
    belt.position.set(0, FLOOR_Y + WALL_BOT_H - 0.08, 0);
    group.add(belt);

    // Upper brow header
    const brow = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.18, 0.32, 0.18), bodyCream);
    brow.position.set(0, ROOF_Y + 0.08, 0);
    group.add(brow);

    // Twin panoramic windshields with aluminum frames + dark rubber gaskets
    for (const px of [-0.62, 0.62]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, WIN_H - 0.08, 0.06), chromeMat);
      frame.position.set(px, FLOOR_Y + WALL_BOT_H + WIN_H / 2, zSign * 0.03);
      // Hollow frame built via top/bot/left/right bars
      const wW = 0.92;
      const wH = WIN_H - 0.14;
      const t = 0.05;
      const cy = FLOOR_Y + WALL_BOT_H + WIN_H / 2;
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(wW, t, 0.1), rubberMat);
      topBar.position.set(px, cy + wH / 2, zSign * 0.04);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(wW, t, 0.1), rubberMat);
      botBar.position.set(px, cy - wH / 2, zSign * 0.04);
      const lBar = new THREE.Mesh(new THREE.BoxGeometry(t, wH, 0.1), rubberMat);
      lBar.position.set(px - wW / 2, cy, zSign * 0.04);
      const rBar = new THREE.Mesh(new THREE.BoxGeometry(t, wH, 0.1), rubberMat);
      rBar.position.set(px + wW / 2, cy, zSign * 0.04);
      group.add(topBar, botBar, lBar, rBar);
      void frame;

      const pane = new THREE.Mesh(new THREE.PlaneGeometry(wW - 0.04, wH - 0.04), glassExteriorMat);
      pane.position.set(px, cy, zSign * 0.05);
      if (zSign < 0) pane.rotation.y = Math.PI;
      group.add(pane);

      // Subtle windshield wiper blade on front cab
      if (isFrontFace) {
        const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.42, 0.025), darkSteelMat);
        wiper.position.set(px - 0.14, FLOOR_Y + WALL_BOT_H + 0.25, zSign * 0.11);
        wiper.rotation.z = -0.35;
        group.add(wiper);
      }
    }

    // Center windshield pillar
    const centerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, WIN_H + 0.04, 0.18), bodyCream);
    centerPillar.position.set(0, FLOOR_Y + WALL_BOT_H + WIN_H / 2, 0);
    group.add(centerPillar);

    // Front bumper / skirt / coupler assembly
    if (isFrontFace) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.22, 0.32, 0.24), darkSteelMat);
      skirt.position.set(0, FLOOR_Y - 0.22, zSign * 0.06);
      group.add(skirt);

      const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.48), darkSteelMat);
      coupler.position.set(0, FLOOR_Y - 0.18, zSign * 0.32);
      group.add(coupler);

      // Classic round roof-brow chrome headlamp housing
      const lampHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.38, 18), chromeMat);
      lampHousing.rotation.x = Math.PI / 2;
      lampHousing.position.set(0, ROOF_Y + 0.28, zSign * 0.08);
      group.add(lampHousing);

      const lampLens = new THREE.Mesh(
        new THREE.CircleGeometry(0.18, 18),
        new THREE.MeshBasicMaterial({ color: 0xfff5d6 }),
      );
      lampLens.position.set(0, ROOF_Y + 0.28, zSign * 0.28);
      if (zSign < 0) lampLens.rotation.y = Math.PI;
      group.add(lampLens);

      // Dual lower chrome-bezel marker / tail lamps
      for (const lx of [-0.9, 0.9]) {
        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.12, 16), chromeMat);
        bezel.rotation.x = Math.PI / 2;
        bezel.position.set(lx, FLOOR_Y + 0.32, zSign * 0.09);
        group.add(bezel);

        const lens = new THREE.Mesh(
          new THREE.CircleGeometry(0.09, 14),
          zSign > 0 ? new THREE.MeshBasicMaterial({ color: 0xffe9b5 }) : tailRedMat,
        );
        lens.position.set(lx, FLOOR_Y + 0.32, zSign * 0.155);
        if (zSign < 0) lens.rotation.y = Math.PI;
        group.add(lens);
      }

      // Warm illuminated destination sign plate above center windshield
      const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.08), darkSteelMat);
      signBox.position.set(0, ROOF_Y + 0.06, zSign * 0.09);
      const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.11), ceilingLampMat);
      signFace.position.set(0, ROOF_Y + 0.06, zSign * 0.135);
      if (zSign < 0) signFace.rotation.y = Math.PI;
      group.add(signBox, signFace);
    } else {
      // Flexible ribbed dark-rubber gangway accordion at articulated inner end
      for (let r = 0; r < 4; r++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.05, 0.12), rubberMat);
        rib.position.set(0, FLOOR_Y + 1.08, zSign * (0.12 + r * 0.16));
        group.add(rib);
      }
    }

    parent.add(group);
  }

  function buildCar(isLead: boolean): THREE.Group {
    const car = new THREE.Group();
    buildBogies(car);

    // Grained warm cedar floorboards
    const floor = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.24, 0.1, CAR_LEN - 0.34), woodFloor);
    floor.position.set(0, FLOOR_Y + 0.05, 0);
    floor.receiveShadow = true;
    car.add(floor);

    // Smooth curved crowned roof + roof vents + louvered AC shrouds
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, ROOF_Y + 0.14, 0);
    roof.castShadow = true;
    roof.receiveShadow = true;
    car.add(roof);

    // Rooftop AC pods & cylindrical ventilators
    for (const az of [-2.4, 2.6]) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 2.2), roofMat);
      ac.position.set(0, ROOF_Y + 0.64, az);
      ac.castShadow = true;
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.1, 1.85), darkSteelMat);
      grille.position.set(0, ROOF_Y + 0.64, az);
      car.add(ac, grille);
    }
    for (const vz of [-4.6, 0.2, 4.7]) {
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 14), roofMat);
      vent.position.set(0, ROOF_Y + 0.62, vz);
      car.add(vent);
    }

    // Both side walls with recessed rounded window sashes, aluminum sills, and sliding doors
    const pillarZs = [-5.6, -3.5, -1.75, 0, 1.75, 3.5, 5.6];
    for (const side of [-1, 1]) {
      const sx = side * (CAR_W / 2 - 0.07);

      const lowWall = new THREE.Mesh(lowerWallGeo, bodyGreen);
      lowWall.position.set(sx, FLOOR_Y, 0);
      if (side < 0) lowWall.scale.x = -1;
      lowWall.castShadow = true;
      lowWall.receiveShadow = true;
      car.add(lowWall);

      // Interior warm wood wainscoting liner
      const liner = new THREE.Mesh(new THREE.BoxGeometry(0.04, WALL_BOT_H - 0.06, CAR_LEN - 0.45), woodTrim);
      liner.position.set(side * (CAR_W / 2 - 0.15), FLOOR_Y + WALL_BOT_H / 2, 0);
      liner.receiveShadow = true;
      car.add(liner);

      // Vermilion beltline molding + recessed walnut window sill
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, CAR_LEN - 0.22), stripeRed);
      belt.position.set(side * (CAR_W / 2 + 0.005), FLOOR_Y + WALL_BOT_H - 0.09, 0);
      car.add(belt);

      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, CAR_LEN - 0.46), woodTrim);
      sill.position.set(side * (CAR_W / 2 - 0.1), FLOOR_Y + WALL_BOT_H + 0.02, 0);
      sill.receiveShadow = true;
      car.add(sill);

      // Upper cream fascia header & drip rail
      const header = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, CAR_LEN - 0.26), bodyCream);
      header.position.set(sx, ROOF_Y + 0.08, 0);
      header.castShadow = true;
      car.add(header);

      const dripRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, CAR_LEN - 0.2), chromeMat);
      dripRail.position.set(side * (CAR_W / 2 + 0.02), ROOF_Y + 0.21, 0);
      car.add(dripRail);

      // Window pillars + aluminum window sashes + horizontal mullion bar
      for (const pz of pillarZs) {
        const w = Math.abs(pz) > 5 ? 0.46 : Math.abs(pz) === 3.5 ? 0.34 : 0.22;
        const pExt = new THREE.Mesh(new THREE.BoxGeometry(0.14, WIN_H + 0.04, w), bodyCream);
        pExt.position.set(sx, FLOOR_Y + WALL_BOT_H + WIN_H / 2, pz);
        pExt.castShadow = true;
        car.add(pExt);

        const pIn = new THREE.Mesh(new THREE.BoxGeometry(0.05, WIN_H, w * 0.78), woodTrim);
        pIn.position.set(side * (CAR_W / 2 - 0.15), FLOOR_Y + WALL_BOT_H + WIN_H / 2, pz);
        pIn.castShadow = true;
        car.add(pIn);
      }

      // Aluminum upper/lower window frame rail & classic Enoden mid-height sash bar
      const sashY = FLOOR_Y + WALL_BOT_H + WIN_H * 0.62;
      const sashBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, CAR_LEN - 1.2), chromeMat);
      sashBar.position.set(side * (CAR_W / 2 - 0.06), sashY, 0);
      car.add(sashBar);

      // Recessed passenger door seams near ends
      for (const dz of [-4.45, 4.45]) {
        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.025, WALL_BOT_H + WIN_H, 0.025), darkSteelMat);
        seam.position.set(side * (CAR_W / 2 + 0.01), FLOOR_Y + (WALL_BOT_H + WIN_H) / 2, dz);
        car.add(seam);
      }

      // Subtle reflective glass panes along the side bays
      const glassMat = isLead ? glassExteriorMat : rearGlassWarmMat;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(CAR_LEN - 1.15, WIN_H - 0.06), glassMat);
      glass.position.set(side * (CAR_W / 2 - 0.05), FLOOR_Y + WALL_BOT_H + WIN_H / 2, 0);
      glass.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      car.add(glass);

      // Interior plush sea-teal moquette longitudinal benches + stainless armrests + overhead luggage rack
      for (const bz of [-2.4, 2.4]) {
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 3.7), seatMat);
        cushion.position.set(side * (CAR_W / 2 - 0.42), FLOOR_Y + 0.44, bz);
        cushion.castShadow = true;
        cushion.receiveShadow = true;
        car.add(cushion);

        // Rounded front seat lip
        const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 3.7, 10), seatMat);
        lip.rotation.x = Math.PI / 2;
        lip.position.set(side * (CAR_W / 2 - 0.67), FLOOR_Y + 0.44, bz);
        car.add(lip);

        // Angled backrest cushion
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 3.7), seatMat);
        back.position.set(side * (CAR_W / 2 - 0.22), FLOOR_Y + 0.72, bz);
        back.rotation.z = side * 0.08;
        back.receiveShadow = true;
        car.add(back);

        // Seat pedestal base
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 3.5), darkSteelMat);
        base.position.set(side * (CAR_W / 2 - 0.38), FLOOR_Y + 0.2, bz);
        car.add(base);

        // Curved stainless vertical stanchion pole at seat end
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.15, 10), chromeMat);
        pole.position.set(side * (CAR_W / 2 - 0.64), FLOOR_Y + 1.12, bz + 1.85);
        car.add(pole);
      }

      // Overhead brushed-brass luggage rack bar + support brackets
      const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, CAR_LEN - 2.4, 10), brassMat);
      rackBar.rotation.x = Math.PI / 2;
      rackBar.position.set(side * 0.88, ROOF_Y - 0.14, 0);
      car.add(rackBar);

      const strapRail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, CAR_LEN - 2.4, 10), brassMat);
      strapRail.rotation.x = Math.PI / 2;
      strapRail.position.set(side * 0.62, ROOF_Y - 0.05, 0);
      car.add(strapRail);

      // Individually swaying commuter hand-straps inside lead car
      if (isLead) {
        for (let sz = -3.8; sz <= 3.8; sz += 1.25) {
          const pivot = new THREE.Group();
          pivot.position.set(side * 0.62, ROOF_Y - 0.05, sz);
          const belt = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.24, 0.018), strapMat);
          belt.position.y = -0.12;
          const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.03), chromeMat);
          clasp.position.y = -0.22;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 18), strapMat);
          ring.position.y = -0.3;
          pivot.add(belt, clasp, ring);
          car.add(pivot);
          straps.push(pivot);
        }
      }
    }

    // Interior ceiling warm brass dome lamps
    for (const lz of [-3.6, -1.2, 1.2, 3.6]) {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.06, 16), brassMat);
      bezel.position.set(0, ROOF_Y + 0.15, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ceilingLampMat);
      bulb.position.set(0, ROOF_Y + 0.14, lz);
      car.add(bezel, bulb);
    }

    // Driver cab interior console desk at front of Lead Car
    if (isLead) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.52), darkSteelMat);
      desk.position.set(-0.52, FLOOR_Y + 0.42, CAR_LEN / 2 - 0.58);
      car.add(desk);

      // Detailed diamond spring pantograph on roof
      const panto = new THREE.Group();
      panto.position.set(0, ROOF_Y + 0.62, -3.4);
      const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.2), darkSteelMat);
      panto.add(baseFrame);
      for (const sx of [-0.42, 0.42]) {
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), chromeMat);
        lower.position.set(sx, 0.34, -0.22);
        lower.rotation.x = 0.58;
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 8), chromeMat);
        upper.position.set(sx, 0.92, -0.22);
        upper.rotation.x = -0.58;
        const lowerR = lower.clone();
        lowerR.position.z = 0.22;
        lowerR.rotation.x = -0.58;
        const upperR = upper.clone();
        upperR.position.z = 0.22;
        upperR.rotation.x = 0.58;
        panto.add(lower, upper, lowerR, upperR);
      }
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.045, 0.14), chromeMat);
      shoe.position.set(0, 1.28, 0);
      panto.add(shoe);
      car.add(panto);
    }

    // End caps: Lead Car has front face at +Z, gangway at -Z; Rear Car has gangway at +Z, tail face at -Z
    buildEndCap(car, 1, isLead);
    buildEndCap(car, -1, !isLead);

    return car;
  }

  const leadCar = buildCar(true);
  const rearCar = buildCar(false);

  // Soft volumetric headlight glow sprite + gentle forward light cone
  const glowSpriteMat = new THREE.SpriteMaterial({
    map: tex.softGlow,
    color: 0xffdf9a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const headlightGlowSprite = new THREE.Sprite(glowSpriteMat);
  headlightGlowSprite.scale.set(3.2, 3.2, 1);
  headlightGlowSprite.position.set(0, ROOF_Y + 0.28, CAR_LEN / 2 + 0.28);
  leadCar.add(headlightGlowSprite);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffdf9e,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(2.8, 18, 20, 1, true);
  beamGeo.rotateX(-Math.PI / 2);
  beamGeo.translate(0, 0, 9);
  const headlightBeam = new THREE.Mesh(beamGeo, beamMat);
  headlightBeam.position.set(0, FLOOR_Y + 0.95, CAR_LEN / 2 + 0.15);
  leadCar.add(headlightBeam);

  // Warm interior cabin point light
  const interiorLight = new THREE.PointLight(0xffcb7d, 0.5, 18, 1.4);
  interiorLight.position.set(0, ROOF_Y - 0.05, 0);
  leadCar.add(interiorLight);

  function updateLights(lampIntensity: number, tunnelFactor: number) {
    const glow = Math.max(lampIntensity, tunnelFactor * 2.0);
    interiorLight.intensity = 0.5 + glow * 2.6;
    beamMat.opacity = Math.min(0.11, glow * 0.052);
    glowSpriteMat.opacity = Math.min(0.9, glow * 0.48);
    ceilingLampMat.emissiveIntensity = 0.35 + glow * 1.65;
    rearGlassWarmMat.emissiveIntensity = 0.08 + glow * 1.25;
    rearGlassWarmMat.opacity = 0.3 + Math.min(0.55, glow * 0.26);
  }

  return {
    leadCar,
    rearCar,
    straps,
    interiorLight,
    headlightBeam,
    headlightGlowSprite,
    updateLights,
  };
}
