import * as THREE from 'three';
import { STOPS, type StopId } from '../content';

export type AtmosphereState = {
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyHorizon: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  sunDir: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  ambientColor: THREE.Color;
  ambientIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  waterDeep: THREE.Color;
  waterShallow: THREE.Color;
  waterSpec: THREE.Color;
  cloudLight: THREE.Color;
  cloudShadow: THREE.Color;
  starOpacity: number;
  lampIntensity: number;
  tone: 'day' | 'dusk' | 'night';
};

export type CameraPose = {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  /** 0 = exterior diorama, 1 = inside the handcrafted paper-and-balsa carriage */
  interiorBlend: number;
};

export type BoardAnchor = {
  stopId: StopId;
  stopIndex: number;
  u: number;
  /** World center of the physical standing board face. */
  center: THREE.Vector3;
  /** Outward facing unit normal (pointing toward the camera). */
  normal: THREE.Vector3;
  /** Horizontal right unit vector along the board face. */
  right: THREE.Vector3;
  /** Vertical up unit vector along the board face. */
  up: THREE.Vector3;
  width: number;
  height: number;
  /** Whether the board stands on the seaward (+right) or inland (-right) side of track. */
  sideSign: 1 | -1;
};

export const clamp01 = (v: number) =>
  Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp01((x - edge0) / (edge1 - edge0));
  return u * u * (3 - 2 * u);
}

/**
 * Continuous ~610-unit coastal paper-diorama railway spline:
 *  0.00-0.23: Elevated stacked-paper coastal headland overlooking pleated turquoise sea
 *  0.23-0.41: High arched cardstock viaduct over a sunlit contour valley
 *  0.41-0.59: Low balsa-wood Sea Crossing skimming over mirror sunset paper waves
 *  0.59-0.64: Stepped paper-mountain tunnel
 *  0.64-0.88: Blue-hour backlit washi Paper Lantern Village & Twilight Ridge
 *  0.88-1.00: Seaside Paper Terminal Station with glowing accordion lanterns
 */
export function buildTrackPoints(): THREE.Vector3[] {
  return [
    new THREE.Vector3(-42, 9.2, 18),
    new THREE.Vector3(-26, 8.8, -16),
    new THREE.Vector3(-14, 8.2, -52),
    new THREE.Vector3(-16, 7.8, -88),
    new THREE.Vector3(-28, 10.6, -124), // Viaduct approach
    new THREE.Vector3(-18, 12.2, -160), // Viaduct apex (Inside Carriage)
    new THREE.Vector3(6, 10.0, -194),   // Descending toward sea
    new THREE.Vector3(24, 3.2, -228),
    new THREE.Vector3(34, 0.72, -264),  // Sea Crossing entry
    new THREE.Vector3(30, 0.70, -304),  // Sea Crossing gallery pier
    new THREE.Vector3(18, 0.76, -342),  // Sea Crossing exit
    new THREE.Vector3(2, 3.4, -376),    // Paper Tunnel entry
    new THREE.Vector3(-12, 4.0, -408),  // Paper Tunnel exit
    new THREE.Vector3(-24, 5.5, -442),  // Paper Lantern Village plaza
    new THREE.Vector3(-16, 8.6, -478),  // Rising to Twilight Ridge
    new THREE.Vector3(4, 9.6, -514),    // Twilight Timetable Overlook
    new THREE.Vector3(16, 7.2, -548),   // Terminal approach
    new THREE.Vector3(18, 6.0, -582),   // Seaside Terminal Station
    new THREE.Vector3(18, 6.0, -610),   // Buffer stop
  ];
}

export function createTrackCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(buildTrackPoints(), false, 'catmullrom', 0.45);
}

/** Map scroll progress t in [0..1] to spline parameter u in [0.045..0.93]. */
export function scrollToSplineU(t: number): number {
  const ct = clamp01(t);
  return 0.045 + ct * 0.885;
}

export function getActiveStopIndex(t: number): number {
  const ct = clamp01(t);
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < STOPS.length; i++) {
    const d = Math.abs(ct - STOPS[i]!.at);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

type BoardPlacementSpec = {
  stopId: StopId;
  stopIndex: number;
  t: number;
  width: number;
  height: number;
  /** Offset along track tangent from train center at stop t. */
  alongTrack: number;
  /** Offset along track right (+seaward, -inland). */
  lateral: number;
  /** Vertical center above track rail height. */
  elevY: number;
  /** Yaw turn (radians) toward camera on the seaward side. */
  yawBias: number;
};

const EXTERIOR_BOARD_SPECS: BoardPlacementSpec[] = [
  // Stop 0: Departure Bluff Archival Monument (stands grounded on sunlit coastal headland ahead of train)
  { stopId: 'departure', stopIndex: 0, t: 0.0, width: 5.9, height: 3.55, alongTrack: 9.0, lateral: -4.5, elevY: 2.95, yawBias: 0.34 },
  // Stop 1: Cliffside About Story Board (grounded along the coastal bend)
  { stopId: 'coast', stopIndex: 1, t: 0.16, width: 5.3, height: 4.1, alongTrack: 8.8, lateral: -4.5, elevY: 2.95, yawBias: 0.32 },
  // Stop 3: Sea Crossing Selected Work Pier Gallery (on a balsa viewing pier alongside the sunset trestle)
  { stopId: 'sea-crossing', stopIndex: 3, t: 0.53, width: 6.1, height: 4.55, alongTrack: 9.2, lateral: -5.0, elevY: 2.9, yawBias: 0.32 },
  // Stop 4: Paper Lantern Village Backlit Shoji Board (Leadership & Awards)
  { stopId: 'cedar-town', stopIndex: 4, t: 0.71, width: 5.9, height: 4.18, alongTrack: 9.0, lateral: -4.8, elevY: 2.95, yawBias: 0.32 },
  // Stop 5: Twilight Ridge Station Timetable Pavilion (Skills & Education)
  { stopId: 'overlook', stopIndex: 5, t: 0.86, width: 5.6, height: 4.1, alongTrack: 8.8, lateral: -4.7, elevY: 2.95, yawBias: 0.32 },
  // Stop 6: Night Terminal Station Illuminated Dispatch Window (Contact)
  { stopId: 'terminal', stopIndex: 6, t: 1.0, width: 5.6, height: 3.92, alongTrack: 8.8, lateral: -4.7, elevY: 2.95, yawBias: 0.34 },
];

/**
 * Computes exact deterministic world-space anchors for every standing exterior paper board
 * so both `buildPaperWorld` and `sampleCameraRig` share one exact geometric truth.
 */
export function computeBoardAnchors(curve: THREE.CatmullRomCurve3): Map<StopId, BoardAnchor> {
  const up = new THREE.Vector3(0, 1, 0);
  const tan = new THREE.Vector3();
  const trackRight = new THREE.Vector3();
  const map = new Map<StopId, BoardAnchor>();

  for (const spec of EXTERIOR_BOARD_SPECS) {
    const u = scrollToSplineU(spec.t);
    const p = curve.getPointAt(u);
    curve.getTangentAt(u, tan).normalize();
    trackRight.crossVectors(tan, up).normalize();

    const center = p
      .clone()
      .addScaledVector(tan, spec.alongTrack)
      .addScaledVector(trackRight, spec.lateral);
    center.y = p.y + spec.elevY;

    // Face outward toward the seaward oncoming camera (+trackRight rotated slightly forward toward +tan)
    const normal = trackRight
      .clone()
      .applyAxisAngle(up, spec.yawBias)
      .normalize();
    const right = new THREE.Vector3().crossVectors(up, normal).normalize();

    map.set(spec.stopId, {
      stopId: spec.stopId,
      stopIndex: spec.stopIndex,
      u,
      center,
      normal,
      right,
      up: up.clone(),
      width: spec.width,
      height: spec.height,
      sideSign: spec.lateral >= 0 ? 1 : -1,
    });
  }

  return map;
}

// ---- Warm Tactile Paper-Craft Day-to-Night Lighting Arc ----
type AtmoKeyframe = {
  t: number;
  skyTop: number;
  skyMid: number;
  skyHorizon: number;
  fogColor: number;
  fogDensity: number;
  sunDir: [number, number, number];
  sunColor: number;
  sunIntensity: number;
  ambientColor: number;
  ambientIntensity: number;
  hemiSky: number;
  hemiGround: number;
  waterDeep: number;
  waterShallow: number;
  waterSpec: number;
  cloudLight: number;
  cloudShadow: number;
  starOpacity: number;
  lampIntensity: number;
};

const ATMO_KEYS: AtmoKeyframe[] = [
  // 0.00: Sunlit Archival Paper Afternoon (Departure & Coast)
  {
    t: 0.0,
    skyTop: 0x2b6fa8,
    skyMid: 0x7ab4db,
    skyHorizon: 0xf4eddc,
    fogColor: 0xece5d4,
    fogDensity: 0.0024,
    sunDir: [0.62, 0.56, -0.55],
    sunColor: 0xfff5dc,
    sunIntensity: 2.35,
    ambientColor: 0xb7d4ec,
    ambientIntensity: 0.78,
    hemiSky: 0x9fd0f2,
    hemiGround: 0x677c58,
    waterDeep: 0x20688c,
    waterShallow: 0x4ca6b3,
    waterSpec: 0xfff4d4,
    cloudLight: 0xfcf8ee,
    cloudShadow: 0x9eb8d2,
    starOpacity: 0,
    lampIntensity: 0.0,
  },
  // 0.28: Honey-Warm Golden Afternoon (Inside Carriage over Arched Paper Viaduct)
  {
    t: 0.30,
    skyTop: 0x356299,
    skyMid: 0x8eaac4,
    skyHorizon: 0xf7dec0,
    fogColor: 0xf0d7b8,
    fogDensity: 0.0026,
    sunDir: [0.76, 0.34, -0.55],
    sunColor: 0xffd79e,
    sunIntensity: 2.4,
    ambientColor: 0xd9c2a8,
    ambientIntensity: 0.72,
    hemiSky: 0xd6d3e0,
    hemiGround: 0x6b6748,
    waterDeep: 0x235b82,
    waterShallow: 0x5ba3a8,
    waterSpec: 0xffdfa8,
    cloudLight: 0xfff4df,
    cloudShadow: 0xa8a7bf,
    starOpacity: 0,
    lampIntensity: 0.25,
  },
  // 0.52: Vermilion & Apricot Sunset (Paper Sea Crossing)
  {
    t: 0.52,
    skyTop: 0x2e4072,
    skyMid: 0xc26e68,
    skyHorizon: 0xf7ae6b,
    fogColor: 0xeba16e,
    fogDensity: 0.003,
    sunDir: [0.85, 0.16, -0.5],
    sunColor: 0xffab62,
    sunIntensity: 2.25,
    ambientColor: 0xc48a78,
    ambientIntensity: 0.68,
    hemiSky: 0xf5a978,
    hemiGround: 0x46343e,
    waterDeep: 0x313e66,
    waterShallow: 0xc4725a,
    waterSpec: 0xffcb78,
    cloudLight: 0xffd59c,
    cloudShadow: 0x695070,
    starOpacity: 0.1,
    lampIntensity: 0.9,
  },
  // 0.72: Cobalt Blue Hour (Backlit Paper Lantern Village)
  {
    t: 0.72,
    skyTop: 0x0e1b3b,
    skyMid: 0x243e70,
    skyHorizon: 0x6e597a,
    fogColor: 0x243559,
    fogDensity: 0.0035,
    sunDir: [0.82, 0.06, -0.56],
    sunColor: 0x8ea9dc,
    sunIntensity: 0.92,
    ambientColor: 0x465e8c,
    ambientIntensity: 0.62,
    hemiSky: 0x4b689c,
    hemiGround: 0x1d2638,
    waterDeep: 0x102040,
    waterShallow: 0x244068,
    waterSpec: 0xf0b878,
    cloudLight: 0x637398,
    cloudShadow: 0x212c47,
    starOpacity: 0.68,
    lampIntensity: 1.75,
  },
  // 1.00: Warm Starry Indigo Night (Seaside Paper Terminal)
  {
    t: 1.0,
    skyTop: 0x081024,
    skyMid: 0x14264a,
    skyHorizon: 0x284066,
    fogColor: 0x162642,
    fogDensity: 0.0036,
    sunDir: [0.46, 0.48, -0.74],
    sunColor: 0xaac4eb,
    sunIntensity: 0.85,
    ambientColor: 0x364d75,
    ambientIntensity: 0.58,
    hemiSky: 0x35507d,
    hemiGround: 0x141c2c,
    waterDeep: 0x0a162e,
    waterShallow: 0x193154,
    waterSpec: 0xf7cc84,
    cloudLight: 0x36496b,
    cloudShadow: 0x141f38,
    starOpacity: 1.0,
    lampIntensity: 2.3,
  },
];

const _cA = new THREE.Color();
const _cB = new THREE.Color();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();

function lerpHex(a: number, b: number, k: number, target: THREE.Color) {
  _cA.setHex(a);
  _cB.setHex(b);
  target.copy(_cA).lerp(_cB, k);
}

export function createAtmosphereState(): AtmosphereState {
  return {
    skyTop: new THREE.Color(),
    skyMid: new THREE.Color(),
    skyHorizon: new THREE.Color(),
    fogColor: new THREE.Color(),
    fogDensity: 0.0024,
    sunDir: new THREE.Vector3(0.62, 0.56, -0.55),
    sunColor: new THREE.Color(),
    sunIntensity: 2.3,
    ambientColor: new THREE.Color(),
    ambientIntensity: 0.78,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    waterDeep: new THREE.Color(),
    waterShallow: new THREE.Color(),
    waterSpec: new THREE.Color(),
    cloudLight: new THREE.Color(),
    cloudShadow: new THREE.Color(),
    starOpacity: 0,
    lampIntensity: 0,
    tone: 'day',
  };
}

export function sampleAtmosphere(t: number, out: AtmosphereState): AtmosphereState {
  const ct = clamp01(t);
  let i = 0;
  while (i < ATMO_KEYS.length - 2 && ct > ATMO_KEYS[i + 1]!.t) i++;
  const a = ATMO_KEYS[i]!;
  const b = ATMO_KEYS[i + 1]!;
  const k = smoothstep(a.t, b.t, ct);

  lerpHex(a.skyTop, b.skyTop, k, out.skyTop);
  lerpHex(a.skyMid, b.skyMid, k, out.skyMid);
  lerpHex(a.skyHorizon, b.skyHorizon, k, out.skyHorizon);
  lerpHex(a.fogColor, b.fogColor, k, out.fogColor);
  out.fogDensity = a.fogDensity + (b.fogDensity - a.fogDensity) * k;

  _vA.set(...a.sunDir);
  _vB.set(...b.sunDir);
  out.sunDir.copy(_vA).lerp(_vB, k).normalize();

  lerpHex(a.sunColor, b.sunColor, k, out.sunColor);
  out.sunIntensity = a.sunIntensity + (b.sunIntensity - a.sunIntensity) * k;
  lerpHex(a.ambientColor, b.ambientColor, k, out.ambientColor);
  out.ambientIntensity = a.ambientIntensity + (b.ambientIntensity - a.ambientIntensity) * k;
  lerpHex(a.hemiSky, b.hemiSky, k, out.hemiSky);
  lerpHex(a.hemiGround, b.hemiGround, k, out.hemiGround);
  lerpHex(a.waterDeep, b.waterDeep, k, out.waterDeep);
  lerpHex(a.waterShallow, b.waterShallow, k, out.waterShallow);
  lerpHex(a.waterSpec, b.waterSpec, k, out.waterSpec);
  lerpHex(a.cloudLight, b.cloudLight, k, out.cloudLight);
  lerpHex(a.cloudShadow, b.cloudShadow, k, out.cloudShadow);
  out.starOpacity = a.starOpacity + (b.starOpacity - a.starOpacity) * k;
  out.lampIntensity = a.lampIntensity + (b.lampIntensity - a.lampIntensity) * k;
  out.tone = ct < 0.28 ? 'day' : ct < 0.62 ? 'dusk' : 'night';
  return out;
}

export function createCameraPose(): CameraPose {
  return {
    position: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    fov: 42,
    interiorBlend: 0,
  };
}

/** Compute exact stop camera pose framing BOTH a standing exterior board AND the nearby paper train. */
function exteriorBoardCamera(
  anchor: BoardAnchor,
  aspect: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3,
): number {
  const portrait = aspect < 0.92;
  const fov = portrait ? 48 : 42;
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(fov * 0.5));

  if (portrait) {
    // Portrait phone: board centered cleanly (~90% width) with unobstructed sightline & sky above
    const dWidth = (anchor.width * 1.12) / (2 * tanHalf * Math.max(0.38, aspect));
    const dHeight = (anchor.height * 1.55) / (2 * tanHalf);
    const d = Math.max(dWidth, dHeight);
    outPos
      .copy(anchor.center)
      .addScaledVector(anchor.normal, d)
      .addScaledVector(anchor.up, anchor.height * 0.12);
    outLook
      .copy(anchor.center)
      .addScaledVector(anchor.up, anchor.height * 0.14);
  } else {
    // Desktop / tablet landscape: oncoming 2-car paper train & coastline on left ~46%, crisp standing board on right ~52%
    const dHeight = (anchor.height * 1.44) / (2 * tanHalf);
    const dWidth = (anchor.width * 1.94) / (2 * tanHalf * Math.max(1.0, aspect));
    const d = Math.max(dHeight, dWidth);
    const shiftLeft = anchor.width * 0.44;
    outPos
      .copy(anchor.center)
      .addScaledVector(anchor.normal, d)
      .addScaledVector(anchor.right, -shiftLeft)
      .addScaledVector(anchor.up, 0.38);
    outLook
      .copy(anchor.center)
      .addScaledVector(anchor.right, -shiftLeft * 0.92)
      .addScaledVector(anchor.up, -0.06);
  }
  return fov;
}

const _segPosA = new THREE.Vector3();
const _segPosB = new THREE.Vector3();
const _segLookA = new THREE.Vector3();
const _segLookB = new THREE.Vector3();
const _inPos = new THREE.Vector3();
const _inLook = new THREE.Vector3();

type RigWaypoint = {
  t: number;
  kind: 'board' | 'interior' | 'chase';
  stopId?: StopId;
  /** Local train offsets for chase/interior waypoints (right, up, forward). */
  pos?: [number, number, number];
  look?: [number, number, number];
  fov?: number;
};

const WAYPOINTS: RigWaypoint[] = [
  { t: 0.0, kind: 'board', stopId: 'departure' },
  { t: 0.08, kind: 'chase', pos: [14.5, 4.6, 10.5], look: [-2.0, 1.8, -2.5], fov: 44 },
  { t: 0.16, kind: 'board', stopId: 'coast' },
  { t: 0.25, kind: 'chase', pos: [6.8, 2.5, 2.2], look: [0.0, 1.8, 3.5], fov: 48 },
  { t: 0.34, kind: 'interior' }, // Inside Lead Car reading hanging Nakazuri + Carriage Wall Plaque!
  { t: 0.43, kind: 'chase', pos: [11.5, 3.0, 7.5], look: [-1.2, 1.5, -1.5], fov: 45 },
  { t: 0.53, kind: 'board', stopId: 'sea-crossing' },
  { t: 0.62, kind: 'chase', pos: [2.2, 3.6, -9.8], look: [0.0, 1.8, 12.0], fov: 50 }, // Through Paper Tunnel!
  { t: 0.71, kind: 'board', stopId: 'cedar-town' },
  { t: 0.79, kind: 'chase', pos: [13.0, 5.2, 7.5], look: [-2.2, 2.2, -2.0], fov: 45 },
  { t: 0.86, kind: 'board', stopId: 'overlook' },
  { t: 0.93, kind: 'chase', pos: [12.0, 3.8, 9.0], look: [-1.5, 1.9, -1.5], fov: 44 },
  { t: 1.0, kind: 'board', stopId: 'terminal' },
];

/**
 * Evaluates exact world-space camera position, lookAt, FOV, and interiorBlend
 * with automatic responsive portrait/landscape framing around every physical 3D paper board.
 */
export function sampleCameraRig(
  t: number,
  trainPos: THREE.Vector3,
  trainForward: THREE.Vector3,
  trainRight: THREE.Vector3,
  trainUp: THREE.Vector3,
  anchors: Map<StopId, BoardAnchor>,
  pointerX: number,
  pointerY: number,
  aspect: number,
  forceInterior: number,
  out: CameraPose,
): CameraPose {
  const ct = clamp01(t);
  const portrait = aspect < 0.92;

  const evalInterior = (pOut: THREE.Vector3, lOut: THREE.Vector3): number => {
    // Seat 4A interior view: framed Carriage Plaque cleanly on screen-left (inland wall),
    // swaying overhead Nakazuri placards above, and open golden-hour viaduct window on screen-right!
    const px = portrait ? 0.12 : 0.48;
    const py = portrait ? 1.82 : 1.84;
    const pz = portrait ? -2.25 : -1.95;
    const lx = portrait ? -0.18 : 0.16;
    const ly = portrait ? 1.88 : 1.88;
    const lz = portrait ? 1.6 : 1.75;

    pOut
      .copy(trainPos)
      .addScaledVector(trainRight, px)
      .addScaledVector(trainUp, py)
      .addScaledVector(trainForward, pz);
    lOut
      .copy(trainPos)
      .addScaledVector(trainRight, lx)
      .addScaledVector(trainUp, ly)
      .addScaledVector(trainForward, lz);
    return portrait ? 62 : 55;
  };

  const evalWaypoint = (
    wp: RigWaypoint,
    pOut: THREE.Vector3,
    lOut: THREE.Vector3,
  ): { fov: number; interior: number } => {
    if (wp.kind === 'board' && wp.stopId) {
      const anchor = anchors.get(wp.stopId);
      if (anchor) {
        const fov = exteriorBoardCamera(anchor, aspect, pOut, lOut);
        return { fov, interior: 0 };
      }
    }
    if (wp.kind === 'interior') {
      const fov = evalInterior(pOut, lOut);
      return { fov, interior: 1 };
    }
    const [rx, ry, rz] = wp.pos ?? [12, 4, 10];
    const [lx, ly, lz] = wp.look ?? [0, 1.5, 0];
    const pull = portrait ? 1.18 : 1.0;
    pOut
      .copy(trainPos)
      .addScaledVector(trainRight, rx * pull)
      .addScaledVector(trainUp, ry * pull)
      .addScaledVector(trainForward, rz * pull);
    lOut
      .copy(trainPos)
      .addScaledVector(trainRight, lx)
      .addScaledVector(trainUp, ly)
      .addScaledVector(trainForward, lz);
    return { fov: (wp.fov ?? 44) + (portrait ? 8 : 0), interior: 0 };
  };

  let idx = 0;
  while (idx < WAYPOINTS.length - 2 && ct > WAYPOINTS[idx + 1]!.t) idx++;
  const wa = WAYPOINTS[idx]!;
  const wb = WAYPOINTS[idx + 1]!;
  const k = smoothstep(wa.t, wb.t, ct);

  const aMeta = evalWaypoint(wa, _segPosA, _segLookA);
  const bMeta = evalWaypoint(wb, _segPosB, _segLookB);

  out.position.copy(_segPosA).lerp(_segPosB, k);
  out.lookAt.copy(_segLookA).lerp(_segLookB, k);
  let fov = aMeta.fov + (bMeta.fov - aMeta.fov) * k;
  let interior = aMeta.interior + (bMeta.interior - aMeta.interior) * k;

  // Manual "Step Inside Carriage" override works smoothly anywhere on the line
  if (forceInterior > 0.001) {
    const fi = clamp01(forceInterior);
    const inFov = evalInterior(_inPos, _inLook);
    out.position.lerp(_inPos, fi);
    out.lookAt.lerp(_inLook, fi);
    fov = fov + (inFov - fov) * fi;
    interior = Math.max(interior, fi);
  }

  // Subtle interactive diorama parallax (gentle enough that clickable 3D board stamps stay steady!)
  const swayScale = interior > 0.5 ? 0.22 : 0.45;
  out.position
    .addScaledVector(trainRight, pointerX * swayScale)
    .addScaledVector(trainUp, -pointerY * swayScale * 0.55);

  out.fov = fov;
  out.interiorBlend = interior;
  return out;
}
