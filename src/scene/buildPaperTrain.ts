import * as THREE from 'three';
import type { DiegeticPrints } from './paperPrints';
import type { PaperTextures } from './paperTextures';

export type PaperTrainRig = {
  leadCar: THREE.Group;
  rearCar: THREE.Group;
  straps: THREE.Group[];
  ceilingFans: THREE.Group[];
  nakazuriPivots: THREE.Group[];
  nakazuriMeshes: THREE.Mesh[];
  carriagePlaqueMesh: THREE.Mesh;
  interiorLight: THREE.PointLight;
  updateLights: (lampIntensity: number, tunnelFactor: number) => void;
};

function makeFoldedRoofGeometry(width: number, length: number): THREE.ExtrudeGeometry {
  const hw = width / 2;
  // Crisp folded architectural cardstock roof arch (5 subtle folded planes catching studio highlights!)
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw * 0.94, 0.22);
  shape.lineTo(-hw * 0.62, 0.42);
  shape.lineTo(0, 0.52);
  shape.lineTo(hw * 0.62, 0.42);
  shape.lineTo(hw * 0.94, 0.22);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.05,
    bevelThickness: 0.12,
  });
  geo.translate(0, 0, -length / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a completely new, museum-grade 1:24 Handcrafted Paper-Craft & Balsa-Wood
 * Vintage 2-Car Coastal Commuter Train:
 * - Layered archival celadon & cotton-cream cardstock panels with crisp cream cut-paper rim trim
 * - Recessed balsa-wood window mullions, brass drip rails, diamond brass-wire pantograph
 * - Detailed coiled-spring cardstock & brass bogie trucks
 * - Rich interior with laminated balsa floor, origami-tufted teal seats, tiny paper crane on sill,
 *   4 gently swaying clickable overhead Nakazuri cardstock placards, and a framed wooden
 *   Carriage Wall Plaque displaying the active Experience role directly inside the train!
 */
export function buildPaperTrain(tex: PaperTextures, prints: DiegeticPrints): PaperTrainRig {
  const celadonCard = new THREE.MeshStandardMaterial({
    color: 0x2c5d48,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.015,
    roughness: 0.86,
    metalness: 0.02,
  });
  const creamCard = new THREE.MeshStandardMaterial({
    color: 0xf7f1e3,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.014,
    roughness: 0.88,
    metalness: 0.02,
  });
  const vermilionCard = new THREE.MeshStandardMaterial({
    color: 0xc2462b,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.012,
    roughness: 0.82,
    metalness: 0.04,
  });
  const roofCard = new THREE.MeshStandardMaterial({
    color: 0xe6dfd0,
    map: tex.paperAlbedo,
    bumpMap: tex.paperBump,
    bumpScale: 0.018,
    roughness: 0.9,
    metalness: 0.02,
  });
  const kraftUnder = new THREE.MeshStandardMaterial({
    color: 0x3b3530,
    map: tex.paperAlbedo,
    roughness: 0.9,
    metalness: 0.1,
  });
  const balsaFloorMat = new THREE.MeshStandardMaterial({
    map: tex.balsaAlbedo,
    bumpMap: tex.balsaBump,
    bumpScale: 0.024,
    roughness: 0.72,
    metalness: 0.02,
  });
  const walnutTrimMat = new THREE.MeshStandardMaterial({
    color: 0x6b472d,
    map: tex.balsaAlbedo,
    bumpMap: tex.balsaBump,
    bumpScale: 0.018,
    roughness: 0.65,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a854,
    roughness: 0.28,
    metalness: 0.84,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    map: tex.seatLinen,
    bumpMap: tex.paperBump,
    bumpScale: 0.012,
    roughness: 0.92,
    metalness: 0.01,
  });
  const strapPaperMat = new THREE.MeshStandardMaterial({
    color: 0xf6efdf,
    roughness: 0.85,
  });
  const washiWindowMat = new THREE.MeshStandardMaterial({
    color: 0xfbf5e6,
    map: tex.washiAlbedo,
    emissive: 0xffc670,
    emissiveIntensity: 0.08,
    roughness: 0.62,
    transparent: true,
    opacity: 0.28,
  });
  const lampWashiMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffcb78,
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  const tailGlowMat = new THREE.MeshStandardMaterial({
    color: 0xc2462b,
    emissive: 0xff4c30,
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });

  // Slightly generous miniature interior width (3.0) so the camera glides cleanly inside Seat 4A!
  const CAR_LEN = 12.6;
  const CAR_W = 2.98;
  const FLOOR_Y = 0.72;
  const WALL_BOT_H = 0.92;
  const WIN_H = 1.24;
  const ROOF_Y = FLOOR_Y + WALL_BOT_H + WIN_H; // 2.88

  const roofGeo = makeFoldedRoofGeometry(CAR_W + 0.14, CAR_LEN - 0.1);
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.14, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const axleGeo = new THREE.CylinderGeometry(0.075, 0.075, 1.82, 10);
  axleGeo.rotateZ(Math.PI / 2);

  const straps: THREE.Group[] = [];
  const ceilingFans: THREE.Group[] = [];
  const nakazuriPivots: THREE.Group[] = [];
  const nakazuriMeshes: THREE.Mesh[] = [];

  function buildBogies(parent: THREE.Group) {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.22, 0.2, CAR_LEN - 0.3), kraftUnder);
    chassis.position.set(0, FLOOR_Y - 0.1, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    parent.add(chassis);

    // Underside cardboard equipment housings & compressed air cylinders
    const underBox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 2.2), kraftUnder);
    underBox.position.set(0, FLOOR_Y - 0.34, -0.8);
    const airTank = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.8, 12), kraftUnder);
    airTank.rotation.x = Math.PI / 2;
    airTank.position.set(0.55, FLOOR_Y - 0.34, 1.4);
    parent.add(underBox, airTank);

    for (const bz of [-4.0, 4.0]) {
      const bogie = new THREE.Group();
      bogie.position.set(0, 0, bz);
      for (const side of [-1, 1]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 2.35), kraftUnder);
        frame.position.set(side * 1.0, 0.46, 0);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 2.2), brassMat);
        trim.position.set(side * 1.0, 0.46, 0);
        // Twin miniature brass coil springs on bogie side-frame
        for (const spz of [-0.22, 0.22]) {
          const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 10), brassMat);
          coil.position.set(side * 1.02, 0.48, spz);
          bogie.add(coil);
        }
        bogie.add(frame, trim);
      }
      for (const wz of [-0.78, 0.78]) {
        const axle = new THREE.Mesh(axleGeo, kraftUnder);
        axle.position.set(0, 0.38, wz);
        bogie.add(axle);
        for (const side of [-1, 1]) {
          const w = new THREE.Mesh(wheelGeo, brassMat);
          w.position.set(side * 0.78, 0.38, wz);
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.18, 12), kraftUnder);
          hub.rotation.z = Math.PI / 2;
          hub.position.set(side * 0.78, 0.38, wz);
          bogie.add(w, hub);
        }
      }
      parent.add(bogie);
    }
  }

  function buildEndCap(parent: THREE.Group, zSign: 1 | -1, isFrontFace: boolean) {
    const z = zSign * (CAR_LEN / 2 - 0.1);
    const group = new THREE.Group();
    group.position.set(0, 0, z);

    // Multi-layered paper cardstock front fascia with embossed relief plate
    const lowEnd = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.16, WALL_BOT_H + 0.04, 0.18), celadonCard);
    lowEnd.position.set(0, FLOOR_Y + WALL_BOT_H / 2, 0);
    lowEnd.castShadow = true;
    const insetPlate = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.56, WALL_BOT_H - 0.24, 0.22), celadonCard);
    insetPlate.position.set(0, FLOOR_Y + WALL_BOT_H / 2 - 0.04, zSign * 0.015);
    // Fine gold pinstripe fillet along the embossed panel
    const brassFillet = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.36, 0.032, 0.23), brassMat);
    brassFillet.position.set(0, FLOOR_Y + 0.12, zSign * 0.01);
    group.add(lowEnd, insetPlate, brassFillet);

    // Cream paper-edge vertical corner trim columns
    for (const sx of [-1, 1]) {
      const colLow = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, WALL_BOT_H + 0.04, 14), celadonCard);
      colLow.position.set(sx * (CAR_W / 2 - 0.14), FLOOR_Y + WALL_BOT_H / 2, 0);
      const colUp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, WIN_H + 0.32, 14), creamCard);
      colUp.position.set(sx * (CAR_W / 2 - 0.14), FLOOR_Y + WALL_BOT_H + (WIN_H + 0.32) / 2, 0);
      group.add(colLow, colUp);
    }

    const belt = new THREE.Mesh(new THREE.BoxGeometry(CAR_W + 0.06, 0.12, 0.23), vermilionCard);
    belt.position.set(0, FLOOR_Y + WALL_BOT_H - 0.08, 0);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.14, 0.36, 0.21), creamCard);
    brow.position.set(0, ROOF_Y + 0.1, 0);
    const centerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, WIN_H + 0.06, 0.2), creamCard);
    centerPillar.position.set(0, FLOOR_Y + WALL_BOT_H + WIN_H / 2, 0);
    group.add(belt, brow, centerPillar);

    // Recessed walnut & brass windshield moldings + miniature angled wiper blades
    for (const px of [-0.68, 0.68]) {
      const cy = FLOOR_Y + WALL_BOT_H + WIN_H / 2;
      const wW = 0.98;
      const wH = WIN_H - 0.12;
      const tb = new THREE.Mesh(new THREE.BoxGeometry(wW, 0.065, 0.13), walnutTrimMat);
      tb.position.set(px, cy + wH / 2, zSign * 0.04);
      const bb = new THREE.Mesh(new THREE.BoxGeometry(wW, 0.065, 0.13), walnutTrimMat);
      bb.position.set(px, cy - wH / 2, zSign * 0.04);
      const lb = new THREE.Mesh(new THREE.BoxGeometry(0.055, wH, 0.13), walnutTrimMat);
      lb.position.set(px - wW / 2, cy, zSign * 0.04);
      const rb = lb.clone();
      rb.position.x = px + wW / 2;
      group.add(tb, bb, lb, rb);

      if (isFrontFace) {
        const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.56, 0.024), kraftUnder);
        wiper.position.set(px + 0.1, cy - 0.26, zSign * 0.11);
        wiper.rotation.z = 0.42;
        group.add(wiper);
      }
    }

    if (isFrontFace) {
      // Fluted cardstock lower skirt + brass coupler bar + vertical brass boarding grab handles
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.22, 0.34, 0.24), kraftUnder);
      skirt.position.set(0, FLOOR_Y - 0.24, zSign * 0.07);
      const cowcatcher = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.48, 0.12, 0.34), brassMat);
      cowcatcher.position.set(0, FLOOR_Y - 0.34, zSign * 0.14);
      const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.52), brassMat);
      coupler.position.set(0, FLOOR_Y - 0.18, zSign * 0.32);
      group.add(skirt, cowcatcher, coupler);

      for (const hx of [-1.22, 1.22]) {
        const grab = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), brassMat);
        grab.position.set(hx, FLOOR_Y + 0.48, zSign * 0.14);
        group.add(grab);
      }

      // Warm backlit destination headsign bezel on the front brow
      const signBezel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, 0.12), walnutTrimMat);
      signBezel.position.set(0, ROOF_Y + 0.1, zSign * 0.11);
      const signGlow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.13), lampWashiMat);
      signGlow.position.set(0, ROOF_Y + 0.1, zSign * 0.12);
      group.add(signBezel, signGlow);

      // Handcrafted vintage brass round headlamp housing + warm washi lens + visor hood
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.42, 18), brassMat);
      housing.rotation.x = Math.PI / 2;
      housing.position.set(0, ROOF_Y + 0.32, zSign * 0.12);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 16, 1, true, -Math.PI * 0.42, Math.PI * 0.84), brassMat);
      visor.rotation.x = Math.PI / 2;
      visor.position.set(0, ROOF_Y + 0.34, zSign * 0.3);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.195, 16), lampWashiMat);
      lens.position.set(0, ROOF_Y + 0.32, zSign * 0.34);
      if (zSign < 0) lens.rotation.y = Math.PI;
      group.add(housing, visor, lens);

      // Vintage front brass marker lanterns
      for (const lx of [-0.94, 0.94]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.14, 14), brassMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(lx, FLOOR_Y + 0.36, zSign * 0.1);
        const dot = new THREE.Mesh(
          new THREE.CircleGeometry(0.09, 14),
          zSign > 0 ? lampWashiMat : tailGlowMat,
        );
        dot.position.set(lx, FLOOR_Y + 0.36, zSign * 0.175);
        if (zSign < 0) dot.rotation.y = Math.PI;
        group.add(ring, dot);
      }
    } else {
      // Accordion-folded paper gangway bellows connecting the two carriages
      for (let r = 0; r < 5; r++) {
        const scale = r % 2 === 0 ? 1.0 : 0.92;
        const pleat = new THREE.Mesh(new THREE.BoxGeometry(1.48 * scale, 2.1 * scale, 0.11), kraftUnder);
        pleat.position.set(0, FLOOR_Y + 1.1, zSign * (0.12 + r * 0.13));
        group.add(pleat);
      }
    }

    parent.add(group);
  }

  let carriagePlaqueMesh!: THREE.Mesh;

  function buildCar(isLead: boolean): THREE.Group {
    const car = new THREE.Group();
    buildBogies(car);

    // Laminated balsa wood interior floorboards
    const floor = new THREE.Mesh(new THREE.BoxGeometry(CAR_W - 0.24, 0.1, CAR_LEN - 0.36), balsaFloorMat);
    floor.position.set(0, FLOOR_Y + 0.05, 0);
    floor.receiveShadow = true;
    car.add(floor);

    // Folded archival cardstock roof + embossed clerestory + vents
    const roof = new THREE.Mesh(roofGeo, roofCard);
    roof.position.set(0, ROOF_Y + 0.14, 0);
    roof.castShadow = true;
    roof.receiveShadow = true;
    car.add(roof);

    // Roof clerestory vents & folded louver pods
    for (const az of [-2.6, 2.8]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.22, 2.3), creamCard);
      pod.position.set(0, ROOF_Y + 0.6, az);
      pod.castShadow = true;
      const louver = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.9), walnutTrimMat);
      louver.position.set(0, ROOF_Y + 0.6, az);
      car.add(pod, louver);
    }

    // Layered multi-sheet side walls
    const pillarZs = [-5.8, -3.7, -1.85, 0, 1.85, 3.7, 5.8];
    for (const side of [-1, 1]) {
      const sx = side * (CAR_W / 2 - 0.08);

      // Outer celadon cardstock hull + slightly proud cream cut-paper trim strip
      const lowWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, WALL_BOT_H, CAR_LEN - 0.26), celadonCard);
      lowWall.position.set(sx, FLOOR_Y + WALL_BOT_H / 2, 0);
      lowWall.castShadow = true;
      lowWall.receiveShadow = true;
      car.add(lowWall);

      // Embossed paper relief panels along side skirt (tactile cardstock layering!)
      for (const pz of [-2.8, 0, 2.8]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 2.45), celadonCard);
        panel.position.set(side * (CAR_W / 2 + 0.005), FLOOR_Y + 0.42, pz);
        car.add(panel);
      }

      // Interior walnut balsa wainscoting + warm wide windowsill
      const liner = new THREE.Mesh(new THREE.BoxGeometry(0.05, WALL_BOT_H - 0.06, CAR_LEN - 0.44), walnutTrimMat);
      liner.position.set(side * (CAR_W / 2 - 0.16), FLOOR_Y + WALL_BOT_H / 2, 0);
      liner.receiveShadow = true;
      car.add(liner);

      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, CAR_LEN - 0.2), vermilionCard);
      belt.position.set(side * (CAR_W / 2 + 0.015), FLOOR_Y + WALL_BOT_H - 0.08, 0);
      car.add(belt);

      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, CAR_LEN - 0.42), walnutTrimMat);
      sill.position.set(side * (CAR_W / 2 - 0.11), FLOOR_Y + WALL_BOT_H + 0.02, 0);
      sill.receiveShadow = true;
      car.add(sill);

      // Upper cream fascia + fine brass drip rail
      const header = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, CAR_LEN - 0.24), creamCard);
      header.position.set(sx, ROOF_Y + 0.08, 0);
      header.castShadow = true;
      car.add(header);

      const drip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, CAR_LEN - 0.18), brassMat);
      drip.position.set(side * (CAR_W / 2 + 0.025), ROOF_Y + 0.22, 0);
      car.add(drip);

      // Multi-layer cream outer / walnut inner window pillars
      for (const pz of pillarZs) {
        const w = Math.abs(pz) > 5 ? 0.48 : Math.abs(pz) === 3.7 ? 0.34 : 0.22;
        const pExt = new THREE.Mesh(new THREE.BoxGeometry(0.15, WIN_H + 0.06, w), creamCard);
        pExt.position.set(sx, FLOOR_Y + WALL_BOT_H + WIN_H / 2, pz);
        pExt.castShadow = true;
        const pIn = new THREE.Mesh(new THREE.BoxGeometry(0.06, WIN_H, w * 0.78), walnutTrimMat);
        pIn.position.set(side * (CAR_W / 2 - 0.16), FLOOR_Y + WALL_BOT_H + WIN_H / 2, pz);
        pIn.castShadow = true;
        car.add(pExt, pIn);
      }

      // Delicate wooden sash cross-bar
      const sashBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, CAR_LEN - 1.2), walnutTrimMat);
      sashBar.position.set(side * (CAR_W / 2 - 0.08), FLOOR_Y + WALL_BOT_H + WIN_H * 0.66, 0);
      car.add(sashBar);

      // Translucent glowing washi window pane on Rear Car (Lead Car windows stay open & crystal clear for interior framing!)
      if (!isLead) {
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(CAR_LEN - 1.2, WIN_H - 0.08), washiWindowMat);
        pane.position.set(side * (CAR_W / 2 - 0.05), FLOOR_Y + WALL_BOT_H + WIN_H / 2, 0);
        pane.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        car.add(pane);
      }

      // Plush linen-paper benches + brass overhead rails
      for (const bz of [-2.45, 2.45]) {
        // Leave the lead car's front-inland bay (side === 1, bz > 0) open so the Carriage Wall Plaque
        // stands in a dedicated unobstructed display nook with full sightline to its CTA button!
        if (isLead && side === 1 && bz > 0) continue;
        const benchLen = isLead && side === 1 && bz < 0 ? 2.1 : 3.8;
        const benchZ = isLead && side === 1 && bz < 0 ? -3.45 : bz;
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, benchLen), seatMat);
        cushion.position.set(side * (CAR_W / 2 - 0.44), FLOOR_Y + 0.44, benchZ);
        cushion.castShadow = true;
        cushion.receiveShadow = true;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, benchLen), seatMat);
        back.position.set(side * (CAR_W / 2 - 0.23), FLOOR_Y + 0.72, benchZ);
        back.rotation.z = side * 0.07;
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, benchLen - 0.2), kraftUnder);
        ped.position.set(side * (CAR_W / 2 - 0.4), FLOOR_Y + 0.2, benchZ);
        car.add(cushion, back, ped);
      }

      // Mount overhead brass grab rails cleanly outboard (1.14) so all 4 Nakazuri placards stay 100% unobstructed!
      const brassRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, CAR_LEN - 2.2, 10), brassMat);
      brassRail.rotation.x = Math.PI / 2;
      brassRail.position.set(side * 1.14, ROOF_Y - 0.06, 0);
      car.add(brassRail);

      // Hanging paper commuter rings (tsurikawa)
      if (isLead) {
        for (const sz of [-3.6, -2.0, 2.1, 3.6]) {
          const pivot = new THREE.Group();
          pivot.position.set(side * 1.14, ROOF_Y - 0.06, sz);
          const beltStrip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.22, 0.016), strapPaperMat);
          beltStrip.position.y = -0.11;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 16), strapPaperMat);
          ring.position.y = -0.28;
          pivot.add(beltStrip, ring);
          car.add(pivot);
          straps.push(pivot);
        }
      }
    }

    // Warm brass-and-washi ceiling globe lamps
    for (const lz of [-3.6, -1.2, 1.2, 3.6]) {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.06, 14), brassMat);
      bezel.position.set(0, ROOF_Y + 0.14, lz);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), lampWashiMat);
      globe.position.set(0, ROOF_Y + 0.08, lz);
      car.add(bezel, globe);
    }

    if (isLead) {
      // ---- DIEGETIC INTERIOR 1: 4 Swinging Overhead Nakazuri Experience Placards ----
      // Suspended neatly between the outer brass grab rails (zero visual occlusion!)
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.08, 8), brassMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, ROOF_Y + 0.06, 0.64);
      car.add(bar);

      const nakazuriX = [0.74, 0.25, -0.25, -0.74]; // Left-to-right across screen (local +X is screen-left!)
      prints.nakazuri.forEach((plate, i) => {
        const pivot = new THREE.Group();
        pivot.position.set(nakazuriX[i]!, ROOF_Y + 0.06, 0.64);

        const clipL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.068, 0.04), brassMat);
        clipL.position.set(-0.11, -0.034, 0);
        const clipR = clipL.clone();
        clipR.position.x = 0.11;

        const mat = new THREE.MeshStandardMaterial({
          map: plate.texture,
          emissiveMap: plate.texture,
          emissive: new THREE.Color(0xfff4df),
          emissiveIntensity: 0.2,
          bumpMap: tex.paperBump,
          bumpScale: 0.005,
          roughness: 0.88,
          side: THREE.DoubleSide,
        });
        const card = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.54), mat);
        card.position.set(0, -0.31, 0);
        // Face back toward Seat 4A camera (-Z)
        card.rotation.y = Math.PI;
        card.userData = { diegeticType: 'nakazuri', roleIndex: i };
        pivot.add(clipL, clipR, card);
        car.add(pivot);
        nakazuriPivots.push(pivot);
        nakazuriMeshes.push(card);
      });

      // ---- DIEGETIC INTERIOR 2: Framed Balsa-Wood & Cotton-Paper Carriage Plaque ----
      // Mounted physically inside the carriage in its open inland nook (local +X = screen-left),
      // leaving the panoramic seaward window (local -X, screen-right) wide open!
      const plaqueW = 1.92;
      const plaqueH = 1.32;
      const plaqueGroup = new THREE.Group();
      plaqueGroup.position.set(0.32, 1.56, 1.38);
      // Face back toward camera at local (-0.48, 1.84, -1.95): turn slightly toward -X
      plaqueGroup.rotation.y = Math.PI + 0.2;

      const backBoard = new THREE.Mesh(new THREE.BoxGeometry(plaqueW + 0.14, plaqueH + 0.14, 0.06), walnutTrimMat);
      backBoard.position.z = -0.035;
      backBoard.castShadow = true;
      const topMold = new THREE.Mesh(new THREE.BoxGeometry(plaqueW + 0.18, 0.07, 0.09), walnutTrimMat);
      topMold.position.set(0, plaqueH / 2 + 0.04, 0);
      const botMold = topMold.clone();
      botMold.position.y = -(plaqueH / 2 + 0.04);
      const leftMold = new THREE.Mesh(new THREE.BoxGeometry(0.07, plaqueH + 0.14, 0.09), walnutTrimMat);
      leftMold.position.set(-(plaqueW / 2 + 0.04), 0, 0);
      const rightMold = leftMold.clone();
      rightMold.position.x = plaqueW / 2 + 0.04;

      // Brass mounting brackets connecting plaque cleanly to the carriage floorboards
      const mountRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 8), brassMat);
      mountRod.position.set(-plaqueW / 2 + 0.14, -plaqueH / 2 - 0.44, -0.02);
      const mountRod2 = mountRod.clone();
      mountRod2.position.x = plaqueW / 2 - 0.14;

      const plaqueMat = new THREE.MeshStandardMaterial({
        map: prints.carriagePlaque.texture,
        emissiveMap: prints.carriagePlaque.texture,
        emissive: new THREE.Color(0xfff1d6),
        emissiveIntensity: 0.24,
        bumpMap: tex.paperBump,
        bumpScale: 0.005,
        roughness: 0.9,
      });
      carriagePlaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(plaqueW, plaqueH), plaqueMat);
      carriagePlaqueMesh.position.z = 0.01;
      carriagePlaqueMesh.userData = { diegeticType: 'board', boardKey: 'carriagePlaque' };
      plaqueGroup.add(backBoard, topMold, botMold, leftMold, rightMold, mountRod, mountRod2, carriagePlaqueMesh);
      car.add(plaqueGroup);

      // Tiny handcrafted paper coffee cup & folded vermilion origami crane on the open SEAWARD windowsill (local -X = screen-right)!
      const sillX = -(CAR_W / 2 - 0.14);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.12, 12), creamCard);
      cup.position.set(sillX, FLOOR_Y + WALL_BOT_H + 0.12, 0.35);
      const cupBand = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.04, 12), vermilionCard);
      cupBand.position.set(sillX, FLOOR_Y + WALL_BOT_H + 0.11, 0.35);
      car.add(cup, cupBand);

      const crane = new THREE.Group();
      crane.position.set(sillX, FLOOR_Y + WALL_BOT_H + 0.09, 0.72);
      const wingL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 3), vermilionCard);
      wingL.rotation.set(0.3, 0, 1.25);
      wingL.position.set(-0.04, 0.03, 0);
      const wingR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 3), vermilionCard);
      wingR.rotation.set(0.3, 0, -1.25);
      wingR.position.set(0.04, 0.03, 0);
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), vermilionCard);
      crane.add(body, wingL, wingR);
      car.add(crane);

      // ---- FANCY INTERIOR DETAILS: Spinning Brass Ceiling Fans, Pleated Curtains, Luggage Rack & Sunbeams ----
      // 1) Twin vintage brass ceiling fans spinning gently overhead
      for (const fz of [-0.55, 2.35]) {
        const fan = new THREE.Group();
        fan.position.set(0, ROOF_Y + 0.06, fz);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.08, 12), brassMat);
        fan.add(hub);
        for (let b = 0; b < 4; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.015, 0.09), walnutTrimMat);
          blade.position.set(Math.cos((b * Math.PI) / 2) * 0.25, -0.02, Math.sin((b * Math.PI) / 2) * 0.25);
          blade.rotation.y = -(b * Math.PI) / 2;
          blade.rotation.x = 0.18;
          fan.add(blade);
        }
        car.add(fan);
        ceilingFans.push(fan);
      }

      // 2) Delicate pleated cream linen window valance curtains tucked cleanly at the seaward pillar edges
      const curtainMat = new THREE.MeshStandardMaterial({
        color: 0xf7efe0,
        map: tex.paperAlbedo,
        roughness: 0.92,
      });
      for (const pz of [-1.72, 0.12, 1.98, 3.55]) {
        const drape = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.16), curtainMat);
        drape.position.set(-(CAR_W / 2 - 0.16), ROOF_Y - 0.38, pz);
        car.add(drape);
      }

      // 3) Overhead brass luggage rack on seaward wall holding a miniature belted kraft suitcase
      const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3.6, 8), brassMat);
      rackBar.rotation.x = Math.PI / 2;
      rackBar.position.set(-(CAR_W / 2 - 0.36), ROOF_Y - 0.06, 1.4);
      car.add(rackBar);
      for (const rz of [-0.2, 1.4, 3.0]) {
        const brk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.04), brassMat);
        brk.position.set(-(CAR_W / 2 - 0.24), ROOF_Y - 0.06, rz);
        car.add(brk);
      }
      const suitcase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.56), new THREE.MeshStandardMaterial({ color: 0x9b6b42, map: tex.paperAlbedo, roughness: 0.88 }));
      suitcase.position.set(-(CAR_W / 2 - 0.26), ROOF_Y + 0.05, 1.65);
      const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.19, 0.04), walnutTrimMat);
      strap1.position.set(-(CAR_W / 2 - 0.26), ROOF_Y + 0.05, 1.48);
      const strap2 = strap1.clone();
      strap2.position.z = 1.82;
      car.add(suitcase, strap1, strap2);

      // 4) Soft golden-hour diagonal sunlight shafts slanting across the balsa floorboards!
      const sunShaftMat = new THREE.MeshBasicMaterial({
        color: 0xffe4a8,
        transparent: true,
        opacity: 0.065,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      for (const sz of [-0.8, 0.9]) {
        const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.4), sunShaftMat);
        shaft.position.set(-0.35, FLOOR_Y + 0.85, sz);
        shaft.rotation.set(0.15, Math.PI / 2, 0.58);
        car.add(shaft);
      }

      // Fine etched brass-wire diamond pantograph on roof with ceramic insulators
      const panto = new THREE.Group();
      panto.position.set(0, ROOF_Y + 0.58, -3.6);
      panto.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 1.2), kraftUnder));
      for (const ix of [-0.46, 0.46]) {
        for (const iz of [-0.46, 0.46]) {
          const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 10), creamCard);
          ins.position.set(ix, -0.06, iz);
          panto.add(ins);
        }
      }
      for (const sx of [-0.42, 0.42]) {
        const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 8), brassMat);
        l1.position.set(sx, 0.34, -0.22);
        l1.rotation.x = 0.58;
        const u1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), brassMat);
        u1.position.set(sx, 0.92, -0.22);
        u1.rotation.x = -0.58;
        const l2 = l1.clone();
        l2.position.z = 0.22;
        l2.rotation.x = -0.58;
        const u2 = u1.clone();
        u2.position.z = 0.22;
        u2.rotation.x = 0.58;
        panto.add(l1, u1, l2, u2);
      }
      const collector = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.045, 0.14), brassMat);
      collector.position.set(0, 1.28, 0);
      panto.add(collector);
      car.add(panto);
    }

    buildEndCap(car, 1, isLead);
    buildEndCap(car, -1, !isLead);
    return car;
  }

  const leadCar = buildCar(true);
  const rearCar = buildCar(false);

  // Soft warm paper headlamp glow + compact downward track-only beam (never slashes across roadside boards!)
  const glowSpriteMat = new THREE.SpriteMaterial({
    map: tex.softGlow,
    color: 0xffdf9a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowSprite = new THREE.Sprite(glowSpriteMat);
  glowSprite.scale.set(2.1, 2.1, 1);
  glowSprite.position.set(0, ROOF_Y + 0.32, CAR_LEN / 2 + 0.36);
  leadCar.add(glowSprite);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffdf9e,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(1.1, 5.8, 16, 1, true);
  beamGeo.rotateX(-Math.PI / 2);
  beamGeo.translate(0, 0, 2.9);
  const headlightBeam = new THREE.Mesh(beamGeo, beamMat);
  headlightBeam.position.set(0, FLOOR_Y + 0.65, CAR_LEN / 2 + 0.16);
  headlightBeam.rotation.x = 0.14; // Aim cleanly down onto the railway tracks
  leadCar.add(headlightBeam);

  // Warm honey interior cabin point light
  const interiorLight = new THREE.PointLight(0xffcb7d, 0.85, 18, 1.35);
  interiorLight.position.set(0, ROOF_Y - 0.12, 0.2);
  leadCar.add(interiorLight);

  function updateLights(lampIntensity: number, tunnelFactor: number) {
    const glow = Math.max(lampIntensity, tunnelFactor * 2.0);
    interiorLight.intensity = 0.85 + glow * 2.2;
    beamMat.opacity = Math.min(0.042, glow * 0.02);
    glowSpriteMat.opacity = Math.min(0.62, glow * 0.32);
    lampWashiMat.emissiveIntensity = 0.42 + glow * 1.25;
    washiWindowMat.emissiveIntensity = 0.12 + glow * 1.2;
    washiWindowMat.opacity = 0.26 + Math.min(0.54, glow * 0.25);
  }

  return {
    leadCar,
    rearCar,
    straps,
    ceilingFans,
    nakazuriPivots,
    nakazuriMeshes,
    carriagePlaqueMesh,
    interiorLight,
    updateLights,
  };
}
