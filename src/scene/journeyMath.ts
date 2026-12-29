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
 * Continuous ~620-unit coastal paper-diorama railway spline aligned cleanly with exact i/6 stops:
 *  u 0.00-0.23 (Stops 0 & 1): Elevated coastal sakura headland overlooking pleated turquoise sea
 *  u 0.23-0.39 (Stop 2, u=0.34): High arched cardstock viaduct over golden valley (Inside Carriage)
 *  u 0.40-0.54 (Stop 3, u=0.49): Low balsa Sea Crossing over mirror vermilion sunset waves
 *  u 0.55-0.60 (Mid 3->4): Layered paper-mountain tunnel
 *  u 0.61-0.84 (Stops 4 & 5, u=0.635 & 0.783): Blue-hour Paper Lantern Village & Twilight Ridge
 *  u 0.85-1.00 (Stop 6, u=0.93): Starry Seaside Terminal Station with glowing chochin lanterns
 */
export function buildTrackPoints(): THREE.Vector3[] {
  return [
    new THREE.Vector3(-42, 9.2, 18),
    new THREE.Vector3(-26, 8.8, -16),   // Stop 0 Departure Bluff (u ~ 0.045)
    new THREE.Vector3(-12, 8.2, -52),
    new THREE.Vector3(-10, 7.6, -88),   // Stop 1 The Coast (u ~ 0.19)
    new THREE.Vector3(-24, 10.6, -124), // Viaduct approach
    new THREE.Vector3(-16, 12.2, -160), // Stop 2 Viaduct apex / Inside Carriage (u ~ 0.34)
    new THREE.Vector3(10, 8.8, -196),   // Descending toward sea
    new THREE.Vector3(30, 1.4, -234),   // Sea Crossing entry
    new THREE.Vector3(34, 0.72, -272),  // Stop 3 Sea Crossing Gallery (u ~ 0.49)
    new THREE.Vector3(24, 0.78, -310),  // Sea Crossing exit
    new THREE.Vector3(6, 3.2, -346),    // Paper Tunnel entry (u ~ 0.56)
    new THREE.Vector3(-10, 4.2, -380),  // Paper Tunnel exit (u ~ 0.60)
    new THREE.Vector3(-22, 5.4, -414),  // Stop 4 Paper Lantern Village (u ~ 0.635)
    new THREE.Vector3(-20, 7.2, -450),  // Village upper lane
    new THREE.Vector3(-4, 9.2, -486),   // Stop 5 Twilight Ridge Overlook (u ~ 0.783)
    new THREE.Vector3(10, 8.4, -522),   // Descending to coast
    new THREE.Vector3(18, 6.4, -558),   // Terminal approach
    new THREE.Vector3(18, 6.0, -592),   // Stop 6 Seaside Terminal Station (u ~ 0.93)
    new THREE.Vector3(18, 6.0, -622),   // Buffer stop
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
  /** Yaw turn (radians) toward oncoming coastal camera so vista opens gracefully on screen-left. */
  yawBias: number;
};

const EXTERIOR_BOARD_SPECS: BoardPlacementSpec[] = [
  // Stop 0: Departure Bluff Archival Monument
  { stopId: 'departure', stopIndex: 0, t: STOPS[0]!.at, width: 5.8, height: 3.65, alongTrack: 9.2, lateral: -4.4, elevY: 2.9, yawBias: 0.44 },
  // Stop 1: Cliffside About Story Board
  { stopId: 'coast', stopIndex: 1, t: STOPS[1]!.at, width: 5.4, height: 4.15, alongTrack: 9.0, lateral: -4.4, elevY: 2.95, yawBias: 0.42 },
  // Stop 3: Sea Crossing Selected Work Pier Gallery
  { stopId: 'sea-crossing', stopIndex: 3, t: STOPS[3]!.at, width: 6.1, height: 4.55, alongTrack: 9.4, lateral: -4.9, elevY: 2.9, yawBias: 0.40 },
  // Stop 4: Paper Lantern Village Backlit Shoji Board
  { stopId: 'cedar-town', stopIndex: 4, t: STOPS[4]!.at, width: 6.0, height: 4.3, alongTrack: 9.2, lateral: -4.7, elevY: 2.95, yawBias: 0.42 },
  // Stop 5: Twilight Ridge Station Timetable Pavilion
  { stopId: 'overlook', stopIndex: 5, t: STOPS[5]!.at, width: 5.7, height: 4.2, alongTrack: 9.0, lateral: -4.6, elevY: 2.95, yawBias: 0.42 },
  // Stop 6: Night Terminal Station Illuminated Dispatch Window
  { stopId: 'terminal', stopIndex: 6, t: STOPS[6]!.at, width: 5.7, height: 4.05, alongTrack: 9.0, lateral: -4.7, elevY: 2.95, yawBias: 0.44 },
];

/**
 * Computes exact deterministic world-space anchors for every standing exterior paper board
 * so WebGL frames, Retina CSS3D planes, and the camera rig share one exact geometric truth.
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

    // Face outward toward the seaward oncoming camera (+trackRight rotated gracefully toward +tan)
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
    skyTop: 0x2668a4,
    skyMid: 0x76b4dc,
    skyHorizon: 0xf7efe0,
    fogColor: 0xeee7d8,
    fogDensity: 0.0021,
    sunDir: [0.62, 0.56, -0.55],
    sunColor: 0xfff5dc,
    sunIntensity: 2.4,
    ambientColor: 0xb7d4ec,
    ambientIntensity: 0.8,
    hemiSky: 0xa2d4f4,
    hemiGround: 0x677c58,
    waterDeep: 0x1c668c,
    waterShallow: 0x49aab8,
    waterSpec: 0xfff4d4,
    cloudLight: 0xfdf9f0,
    cloudShadow: 0x9eb8d2,
    starOpacity: 0,
    lampIntensity: 0.0,
  },
  // 0.30: Honey-Warm Golden Afternoon (Inside Carriage over Arched Paper Viaduct)
  {
    t: 0.32,
    skyTop: 0x356299,
    skyMid: 0x8eaac4,
    skyHorizon: 0xf8dec0,
    fogColor: 0xf0d7b8,
    fogDensity: 0.0024,
    sunDir: [0.76, 0.34, -0.55],
    sunColor: 0xffd79e,
    sunIntensity: 2.42,
    ambientColor: 0xd9c2a8,
    ambientIntensity: 0.74,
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
  // 0.50: Vermilion & Apricot Sunset (Paper Sea Crossing)
  {
    t: 0.50,
    skyTop: 0x2c3c72,
    skyMid: 0xc66b64,
    skyHorizon: 0xf9b06b,
    fogColor: 0xeba16e,
    fogDensity: 0.0027,
    sunDir: [0.85, 0.16, -0.5],
    sunColor: 0xffab62,
    sunIntensity: 2.3,
    ambientColor: 0xc48a78,
    ambientIntensity: 0.7,
    hemiSky: 0xf5a978,
    hemiGround: 0x46343e,
    waterDeep: 0x313e66,
    waterShallow: 0xc8725a,
    waterSpec: 0xffcb78,
    cloudLight: 0xffd8a2,
    cloudShadow: 0x695070,
    starOpacity: 0.12,
    lampIntensity: 1.0,
  },
  // 0.67: Cobalt Blue Hour (Backlit Paper Lantern Village)
  {
    t: 0.67,
    skyTop: 0x0e1b3b,
    skyMid: 0x223b6e,
    skyHorizon: 0x685478,
    fogColor: 0x203256,
    fogDensity: 0.0031,
    sunDir: [0.82, 0.06, -0.56],
    sunColor: 0x8ea9dc,
    sunIntensity: 0.95,
    ambientColor: 0x465e8c,
    ambientIntensity: 0.65,
    hemiSky: 0x4b689c,
    hemiGround: 0x1d2638,
    waterDeep: 0x102040,
    waterShallow: 0x244068,
    waterSpec: 0xf0b878,
    cloudLight: 0x637398,
    cloudShadow: 0x212c47,
    starOpacity: 0.72,
    lampIntensity: 1.85,
  },
  // 1.00: Warm Starry Indigo Night (Seaside Paper Terminal)
  {
    t: 1.0,
    skyTop: 0x081024,
    skyMid: 0x14264a,
    skyHorizon: 0x284066,
    fogColor: 0x162642,
    fogDensity: 0.0032,
    sunDir: [0.46, 0.48, -0.74],
    sunColor: 0xaac4eb,
    sunIntensity: 0.9,
    ambientColor: 0x364d75,
    ambientIntensity: 0.62,
    hemiSky: 0x35507d,
    hemiGround: 0x141c2c,
    waterDeep: 0x0a162e,
    waterShallow: 0x193154,
    waterSpec: 0xf7cc84,
    cloudLight: 0x36496b,
    cloudShadow: 0x141f38,
    starOpacity: 1.0,
    lampIntensity: 2.35,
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
    fogDensity: 0.0021,
    sunDir: new THREE.Vector3(0.62, 0.56, -0.55),
    sunColor: new THREE.Color(),
    sunIntensity: 2.35,
    ambientColor: new THREE.Color(),
    ambientIntensity: 0.8,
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
  out.tone = ct < 0.28 ? 'day' : ct < 0.58 ? 'dusk' : 'night';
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

/**
 * Computes exact stop camera pose framing BOTH a sweeping miniature diorama vista (left ~48%)
 * AND the grounded wooden signboard with razor-sharp Retina CSS3D text (right ~48%).
 */
function exteriorBoardCamera(
  anchor: BoardAnchor,
  aspect: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3,
): number {
  const portrait = aspect < 0.92;
  const fov = portrait ? 47 : 42;
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(fov * 0.5));

  if (portrait) {
    // Portrait phone / narrow tablet: board fills ~92% width dead-center with sky, landmarks & track above/below
    const dWidth = (anchor.width * 1.1) / (2 * tanHalf * Math.max(0.38, aspect));
    const dHeight = (anchor.height * 1.48) / (2 * tanHalf);
    const d = Math.max(dWidth, dHeight);
    outPos
      .copy(anchor.center)
      .addScaledVector(anchor.normal, d)
      .addScaledVector(anchor.up, anchor.height * 0.1);
    outLook
      .copy(anchor.center)
      .addScaledVector(anchor.up, anchor.height * 0.1);
  } else {
    // Desktop landscape: sweeping 3/4 miniature train & landmark diorama on left, crisp standing board on right with clean right margin
    const dHeight = (anchor.height * 1.44) / (2 * tanHalf);
    const dWidth = (anchor.width * 2.04) / (2 * tanHalf * Math.max(1.0, aspect));
    const d = Math.max(dHeight, dWidth);
    const shiftLeft = anchor.width * 0.40;
    outPos
      .copy(anchor.center)
      .addScaledVector(anchor.normal, d)
      .addScaledVector(anchor.right, -shiftLeft)
      .addScaledVector(anchor.up, 0.56);
    outLook
      .copy(anchor.center)
      .addScaledVector(anchor.right, -shiftLeft * 0.94)
      .addScaledVector(anchor.up, -0.02);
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
  { t: 0 / 6, kind: 'board', stopId: 'departure' },
  { t: 0.5 / 6, kind: 'chase', pos: [15.0, 5.0, 11.0], look: [-2.0, 2.0, -2.5], fov: 44 },
  { t: 1 / 6, kind: 'board', stopId: 'coast' },
  { t: 1.5 / 6, kind: 'chase', pos: [7.2, 2.6, 2.4], look: [0.0, 1.8, 3.5], fov: 48 },
  { t: 2 / 6, kind: 'interior' }, // Inside Lead Car reading hanging Nakazuri + Carriage Wall Plaque!
  { t: 2.5 / 6, kind: 'chase', pos: [12.5, 3.2, 8.0], look: [-1.2, 1.5, -1.5], fov: 45 },
  { t: 3 / 6, kind: 'board', stopId: 'sea-crossing' },
  { t: 3.5 / 6, kind: 'chase', pos: [2.2, 3.5, -9.8], look: [0.0, 1.8, 12.0], fov: 50 }, // Through Paper Tunnel!
  { t: 4 / 6, kind: 'board', stopId: 'cedar-town' },
  { t: 4.5 / 6, kind: 'chase', pos: [13.5, 5.4, 8.0], look: [-2.2, 2.2, -2.0], fov: 45 },
  { t: 5 / 6, kind: 'board', stopId: 'overlook' },
  { t: 5.5 / 6, kind: 'chase', pos: [12.5, 4.0, 9.2], look: [-1.5, 1.9, -1.5], fov: 44 },
  { t: 6 / 6, kind: 'board', stopId: 'terminal' },
];

/**
 * Adds a gentle dwell plateau (±0.014) around each exact i/6 stop so tiny scroll nudges keep
 * the showcase framing locked dead-center on the text & diorama.
 */
function applyStopDwell(t: number): number {
  const ct = clamp01(t);
  const seg = ct * 6;
  const idx = Math.min(5, Math.floor(seg));
  const local = seg - idx;
  const dwell = 0.08;
  let remapped: number;
  if (local <= dwell) remapped = 0;
  else if (local >= 1 - dwell) remapped = 1;
  else remapped = (local - dwell) / (1 - 2 * dwell);
  return (idx + remapped) / 6;
}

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
  const ct = applyStopDwell(t);
  const portrait = aspect < 0.92;

  const evalInterior = (pOut: THREE.Vector3, lOut: THREE.Vector3): number => {
    const px = portrait ? 0.08 : 0.48;
    const py = portrait ? 1.80 : 1.84;
    const pz = portrait ? -2.28 : -1.95;
    const lx = portrait ? -0.18 : 0.16;
    const ly = portrait ? 1.85 : 1.88;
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

  // Subtle interactive diorama parallax (gentle enough that Retina CSS3D text stays rock steady!)
  const swayScale = interior > 0.5 ? 0.16 : 0.34;
  out.position
    .addScaledVector(trainRight, pointerX * swayScale)
    .addScaledVector(trainUp, -pointerY * swayScale * 0.5);

  out.fov = fov;
  out.interiorBlend = interior;
  return out;
}
