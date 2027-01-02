/**
 * Pure mathematical utilities for The Floating Paper Archipelago 2.5D world engine.
 *
 * Zero DOM dependencies — 100% deterministic and unit-testable.
 */

export const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (t: number): number => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

export const smootherstep = (t: number): number => {
  const c = clamp(t);
  return c * c * c * (c * (c * 6 - 15) + 10);
};

export const easeOutCubic = (t: number): number => {
  const c = clamp(t);
  return 1 - (1 - c) ** 3;
};

export const easeInOutCubic = (t: number): number => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
};

/**
 * Remap a parent progress [0..1] onto a sub-range [start..end] clamped to [0..1].
 */
export function rangeProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp((progress - start) / (end - start), 0, 1);
}

/**
 * Compute normalized scroll progress [0..1] for a tall sticky scroll track.
 */
export function stickyProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
): number {
  const travel = Math.max(1, rectHeight - viewportHeight);
  return clamp(-rectTop / travel, 0, 1);
}

/**
 * Frame-rate-independent exponential camera damping.
 * Snaps cleanly within epsilon so rAF settles to 0% idle CPU/GPU.
 */
export function dampValue(
  current: number,
  target: number,
  dtMs: number,
  tauMs = 76,
  epsilon = 0.00008,
): number {
  const diff = target - current;
  if (Math.abs(diff) < epsilon) return target;
  const alpha = 1 - Math.exp(-Math.max(1, dtMs) / Math.max(1, tauMs));
  return current + diff * alpha;
}

/**
 * Frame-rate-independent damped scroll velocity normalized to [-1..1].
 * Drives lantern pendulum sway, hanging frame tilt, windmill wind gusts,
 * and origami bird banking.
 */
export function dampedVelocity(
  current: number,
  rawDeltaPx: number,
  dtMs: number,
  sensitivityPx = 70,
): number {
  const target = clamp(rawDeltaPx / Math.max(1, sensitivityPx), -1, 1);
  const decay = 1 - Math.exp(-Math.max(1, dtMs) / 115);
  const next = lerp(current, target, decay);
  return Math.abs(next) < 0.002 ? 0 : clamp(next, -1, 1);
}

/**
 * Gentle magnetic breathing-zone reparameterization.
 *
 * Maps a raw linear progress `t` in [0..1] through a strictly monotonic C^1
 * curve whose derivative dips gently around each focal `anchor` (creating a
 * cushioned hover feeling at composed island frames without ever locking or
 * hijacking native browser scroll).
 */
export function applyBreathingZones(
  rawT: number,
  anchors: readonly { center: number; radius: number; strength: number }[],
): number {
  const t = clamp(rawT, 0, 1);
  let offset = 0;
  for (const { center, radius, strength } of anchors) {
    const d = (t - center) / Math.max(0.001, radius);
    if (Math.abs(d) < 1) {
      // Derivative of -strength * radius * sin(pi * d) / pi is -strength * cos(pi * d),
      // so keeping sum(strength) < 0.6 guarantees strict monotonicity everywhere.
      const s = clamp(strength, 0, 0.45);
      const w = 0.5 * (1 + Math.cos(Math.PI * d)); // C^1 bell on [-1, 1]
      offset -= s * radius * d * w * 0.45;
    }
  }
  return clamp(t + offset, 0, 1);
}

/**
 * RGB hex color mixing for continuous Ghibli day-to-night sky gradients.
 */
export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixHexColor(a: string, b: string, t: number): string {
  const u = clamp(t, 0, 1);
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(lerp(ar, br, u));
  const g = Math.round(lerp(ag, bg, u));
  const bl = Math.round(lerp(ab, bb, u));
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * Evaluate a piecewise-linear / smoothstep color ramp at progress p in [0..1].
 */
export function sampleColorRamp(
  p: number,
  stops: readonly { p: number; color: string }[],
): string {
  if (stops.length === 0) return '#78a6bc';
  const u = clamp(p, 0, 1);
  if (u <= stops[0]!.p) return stops[0]!.color;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!;
    const b = stops[i + 1]!;
    if (u <= b.p) {
      const local = smoothstep(rangeProgress(u, a.p, b.p));
      return mixHexColor(a.color, b.color, local);
    }
  }
  return stops[stops.length - 1]!.color;
}

/**
 * Compute discrete active landmark/item index [0..count-1] from continuous [0..1].
 */
export function activeItemIndex(progress: number, count: number): number {
  if (count <= 1) return 0;
  const p = clamp(progress, 0, 1);
  return Math.min(count - 1, Math.round(p * (count - 1)));
}

/**
 * Given viewport-relative tops for ordered chapters (mobile portrait flow),
 * return the active chapter index.
 */
export function activeChapterFromTops(tops: number[], viewportHeight: number): number {
  if (tops.length === 0) return 0;
  const threshold = viewportHeight * 0.42;
  let active = 0;
  for (let i = 0; i < tops.length; i++) {
    const top = tops[i];
    if (top !== undefined && top <= threshold) {
      active = i;
    }
  }
  return active;
}
