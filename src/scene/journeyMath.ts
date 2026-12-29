import * as THREE from 'three';
import { STOPS } from '../content';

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
  /** 0 = exterior, 1 = inside the sunlit/lit wooden carriage */
  interiorBlend: number;
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp01((x - edge0) / (edge1 - edge0));
  return u * u * (3 - 2 * u);
}

/**
 * Control points for one continuous ~430-unit coastal railway:
 *  0.00-0.22: Elevated coastal headland hugging turquoise sea
 *  0.22-0.42: Sweeping high viaduct over a sunlit valley & river
 *  0.42-0.62: Low mirror-water Sea Crossing (Spirited Away sunset moment)
 *  0.62-0.69: Cedar hillside tunnel
 *  0.69-0.89: Blue-hour terraced Cedar Town & Twilight Ridge
 *  0.89-1.00: Quiet wooden Night Terminal Station by the sea
 */
export function buildTrackPoints(): THREE.Vector3[] {
  return [
    new THREE.Vector3(-42, 9.2, 18),
    new THREE.Vector3(-26, 8.8, -16),
    new THREE.Vector3(-12, 8.2, -52),
    new THREE.Vector3(-16, 7.8, -88),
    new THREE.Vector3(-30, 10.6, -124), // Viaduct approach
    new THREE.Vector3(-18, 12.2, -160), // Viaduct apex
    new THREE.Vector3(6, 10.2, -194),   // Descending toward sea
    new THREE.Vector3(24, 3.2, -228),
    new THREE.Vector3(34, 0.55, -264),  // Sea Crossing entry
    new THREE.Vector3(30, 0.52, -304),  // Sea Crossing mid (mirror sunset water)
    new THREE.Vector3(18, 0.58, -342),  // Sea Crossing exit
    new THREE.Vector3(2, 3.2, -376),    // Cedar Tunnel entry
    new THREE.Vector3(-12, 3.8, -408),  // Cedar Tunnel exit
    new THREE.Vector3(-26, 5.4, -442),  // Blue-hour Cedar Town
    new THREE.Vector3(-16, 8.8, -478),  // Rising to Twilight Ridge
    new THREE.Vector3(4, 9.8, -514),    // Twilight Overlook
    new THREE.Vector3(16, 7.2, -548),   // Approach to Terminal
    new THREE.Vector3(18, 6.0, -582),   // Terminal Station platform
    new THREE.Vector3(18, 6.0, -610),   // Buffer stop beyond platform
  ];
}

export function createTrackCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(buildTrackPoints(), false, 'catmullrom', 0.45);
}

/** Map scroll progress t in [0..1] to spline parameter u in [0.04..0.935] so train never hits ends. */
export function scrollToSplineU(t: number): number {
  const ct = clamp01(t);
  return 0.045 + ct * 0.885;
}

/** Compute discrete active stop index (0..6) closest to scroll progress t. */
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
  // 0.00: Bright Summer Afternoon (Departure & Coast)
  {
    t: 0.0,
    skyTop: 0x1e66b2,
    skyMid: 0x5aa3db,
    skyHorizon: 0xd4ecfa,
    fogColor: 0xcbe5f5,
    fogDensity: 0.0032,
    sunDir: [0.58, 0.62, -0.52],
    sunColor: 0xfff7e4,
    sunIntensity: 2.1,
    ambientColor: 0x9ec9ef,
    ambientIntensity: 0.72,
    hemiSky: 0x8cc8f5,
    hemiGround: 0x4b7051,
    waterDeep: 0x186a9e,
    waterShallow: 0x39a4b8,
    waterSpec: 0xfff7dc,
    cloudLight: 0xfffdf8,
    cloudShadow: 0x8bb2d6,
    starOpacity: 0,
    lampIntensity: 0,
  },
  // 0.24: Warm Late Afternoon (approaching Viaduct)
  {
    t: 0.24,
    skyTop: 0x2665a8,
    skyMid: 0x6ea5cf,
    skyHorizon: 0xf4e3c8,
    fogColor: 0xeadac4,
    fogDensity: 0.0034,
    sunDir: [0.72, 0.42, -0.55],
    sunColor: 0xffe4b8,
    sunIntensity: 2.0,
    ambientColor: 0xc9b9a6,
    ambientIntensity: 0.68,
    hemiSky: 0xb7d1e6,
    hemiGround: 0x576944,
    waterDeep: 0x1e5c8a,
    waterShallow: 0x4c9ca8,
    waterSpec: 0xffe5b0,
    cloudLight: 0xfff6e5,
    cloudShadow: 0x9ba9c4,
    starOpacity: 0,
    lampIntensity: 0.08,
  },
  // 0.46: Golden Hour / Sunset Sea Crossing
  {
    t: 0.48,
    skyTop: 0x2b3f74,
    skyMid: 0xb8666a,
    skyHorizon: 0xf9a45c,
    fogColor: 0xeb9b66,
    fogDensity: 0.0038,
    sunDir: [0.84, 0.14, -0.52],
    sunColor: 0xffa054,
    sunIntensity: 2.15,
    ambientColor: 0xb8766a,
    ambientIntensity: 0.62,
    hemiSky: 0xf29f6d,
    hemiGround: 0x3b2c38,
    waterDeep: 0x2d365c,
    waterShallow: 0xb86452,
    waterSpec: 0xffc26b,
    cloudLight: 0xffcf94,
    cloudShadow: 0x5b4466,
    starOpacity: 0.08,
    lampIntensity: 0.75,
  },
  // 0.70: Blue Hour (Cedar Town)
  {
    t: 0.70,
    skyTop: 0x0c1733,
    skyMid: 0x1d3563,
    skyHorizon: 0x5f4e6d,
    fogColor: 0x1e2e4f,
    fogDensity: 0.0044,
    sunDir: [0.88, -0.04, -0.46],
    sunColor: 0x7694cc,
    sunIntensity: 0.78,
    ambientColor: 0x364d7a,
    ambientIntensity: 0.56,
    hemiSky: 0x3c588c,
    hemiGround: 0x161d2e,
    waterDeep: 0x0c1a36,
    waterShallow: 0x1d3559,
    waterSpec: 0xe6a86a,
    cloudLight: 0x56648a,
    cloudShadow: 0x1b243d,
    starOpacity: 0.62,
    lampIntensity: 1.55,
  },
  // 1.00: Quiet Starry Night (Terminal Station)
  {
    t: 1.0,
    skyTop: 0x050a18,
    skyMid: 0x0d1b36,
    skyHorizon: 0x1d3252,
    fogColor: 0x0f1c33,
    fogDensity: 0.0046,
    sunDir: [0.42, 0.48, -0.77], // Pale moonlight direction
    sunColor: 0x9ab8e8,
    sunIntensity: 0.7,
    ambientColor: 0x26395c,
    ambientIntensity: 0.52,
    hemiSky: 0x263d66,
    hemiGround: 0x0d131f,
    waterDeep: 0x060f21,
    waterShallow: 0x122644,
    waterSpec: 0xf4c77b,
    cloudLight: 0x2c3c5c,
    cloudShadow: 0x0d1528,
    starOpacity: 1.0,
    lampIntensity: 2.2,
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
    fogDensity: 0.0032,
    sunDir: new THREE.Vector3(0.58, 0.62, -0.52),
    sunColor: new THREE.Color(),
    sunIntensity: 2,
    ambientColor: new THREE.Color(),
    ambientIntensity: 0.7,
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

/** Pure, allocation-free atmosphere interpolation along t in [0..1]. */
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

type CamKeyframe = {
  t: number;
  /** Local offset relative to Lead Car (right, up, forward). */
  pos: [number, number, number];
  /** Local look-at target relative to Lead Car (right, up, forward). */
  look: [number, number, number];
  fov: number;
  interior: number;
};

/**
 * Multi-angle dynamic camera rig along the journey:
 *  - Wide sunlit coastal aerial sweep
 *  - Low seaward side chase
 *  - Gliding smoothly INSIDE the warm wooden train carriage looking out the window!
 *  - Swooping back outside over the mirror-like Sunset Sea Crossing
 *  - Behind-the-roof chase entering Cedar Tunnel -> opening wide over Blue-Hour Cedar Town
 *  - High starry Twilight Overlook
 *  - Intimate lantern-lit platform view at Terminal Station
 */
const CAM_KEYS: CamKeyframe[] = [
  // 0.00 Departure: sweeping sunlit coastal bluff hero angle (open sky/ocean left, train right)
  { t: 0.0, pos: [21, 5.8, 19], look: [-4.5, 2.0, -3.5], fov: 44, interior: 0 },
  // 0.16 The Coast: low dynamic cliffside chase alongside the train
  { t: 0.16, pos: [10.5, 2.5, 6.5], look: [-0.8, 1.4, -4], fov: 45, interior: 0 },
  // 0.26 Approaching Viaduct: gliding close toward the open carriage window
  { t: 0.26, pos: [4.2, 2.0, 0.8], look: [0.0, 1.6, 4.5], fov: 50, interior: 0.25 },
  // 0.34 The Viaduct: INSIDE the warm wooden carriage looking diagonally out at the golden valley!
  { t: 0.34, pos: [-0.62, 1.68, -1.2], look: [8.5, 1.25, 4.8], fov: 58, interior: 1.0 },
  // 0.41 Leaving carriage: pulling cleanly back outside over the descending slope
  { t: 0.41, pos: [8.5, 3.2, 5.0], look: [0.0, 1.2, 1.0], fov: 47, interior: 0.15 },
  // 0.53 Sea Crossing: low mirror-water sunset tracking shot
  { t: 0.53, pos: [13.5, 1.75, 11.5], look: [-1.2, 1.35, -3.0], fov: 44, interior: 0 },
  // 0.63 Cedar Tunnel: tight roof-chase entering the dark tunnel with headlight beam forward
  { t: 0.63, pos: [1.6, 3.6, -10.5], look: [0.0, 1.8, 14.0], fov: 50, interior: 0 },
  // 0.71 Cedar Town: sweeping out into cobalt blue-hour hillside village
  { t: 0.71, pos: [13.5, 5.4, 8.5], look: [-3.0, 1.8, -1.5], fov: 45, interior: 0 },
  // 0.86 Twilight Ridge: elevated starry panoramic crane shot from landward side
  { t: 0.86, pos: [-12.5, 8.2, -11.0], look: [2.5, 1.5, 7.5], fov: 46, interior: 0 },
  // 1.00 Terminal Station: quiet seaside night platform beside warm lanterns
  { t: 1.0, pos: [9.5, 2.7, 12.5], look: [-1.2, 1.7, -1.0], fov: 42, interior: 0 },
];

const _pOff = new THREE.Vector3();
const _lOff = new THREE.Vector3();
const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();
const _lA = new THREE.Vector3();
const _lB = new THREE.Vector3();

export function createCameraPose(): CameraPose {
  return {
    position: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    fov: 44,
    interiorBlend: 0,
  };
}

/**
 * Compute world-space camera pose from train frame + scroll progress t + optional manual interior override.
 */
export function sampleCameraRig(
  t: number,
  trainPos: THREE.Vector3,
  trainForward: THREE.Vector3,
  trainRight: THREE.Vector3,
  trainUp: THREE.Vector3,
  pointerX: number,
  pointerY: number,
  isPortrait: boolean,
  forceInterior: number, // 0..1 smooth manual cabin override
  out: CameraPose,
): CameraPose {
  const ct = clamp01(t);
  let i = 0;
  while (i < CAM_KEYS.length - 2 && ct > CAM_KEYS[i + 1]!.t) i++;
  const a = CAM_KEYS[i]!;
  const b = CAM_KEYS[i + 1]!;
  const k = smoothstep(a.t, b.t, ct);

  _pA.set(...a.pos);
  _pB.set(...b.pos);
  _pOff.copy(_pA).lerp(_pB, k);

  _lA.set(...a.look);
  _lB.set(...b.look);
  _lOff.copy(_lA).lerp(_lB, k);

  let fov = a.fov + (b.fov - a.fov) * k;
  let interior = a.interior + (b.interior - a.interior) * k;

  // Blend smoothly into Seat 4A interior view whenever the user toggles "Inside Carriage"
  if (forceInterior > 0.001) {
    const fi = clamp01(forceInterior);
    _pA.set(-0.62, 1.68, -1.2);
    _lA.set(8.5, 1.25, 4.8);
    _pOff.lerp(_pA, fi);
    _lOff.lerp(_lA, fi);
    fov = fov + (58 - fov) * fi;
    interior = Math.max(interior, fi);
  }

  // Portrait phones get a gently wider FOV and slightly pulled-back exterior distance
  if (isPortrait) {
    fov += 9 * (1 - interior * 0.5);
    const pull = 1 + 0.16 * (1 - interior);
    _pOff.multiplyScalar(pull);
  }

  // Subtle interactive pointer look-around (gentle outside, natural head-turn inside carriage)
  const lookYaw = pointerX * (interior > 0.5 ? 2.8 : 2.1);
  const lookPitch = -pointerY * (interior > 0.5 ? 1.1 : 1.0);
  const camSwayX = pointerX * (1 - interior) * 1.1;
  const camSwayY = -pointerY * (1 - interior) * 0.55;

  out.position
    .copy(trainPos)
    .addScaledVector(trainRight, _pOff.x + camSwayX)
    .addScaledVector(trainUp, _pOff.y + camSwayY)
    .addScaledVector(trainForward, _pOff.z);

  out.lookAt
    .copy(trainPos)
    .addScaledVector(trainRight, _lOff.x)
    .addScaledVector(trainUp, _lOff.y + lookPitch)
    .addScaledVector(trainForward, _lOff.z + lookYaw);

  out.fov = fov;
  out.interiorBlend = interior;
  return out;
}
