export const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const easeOutCubic = (t: number): number => {
  const c = clamp(t);
  return 1 - (1 - c) ** 3;
};

export const easeOutQuart = (t: number): number => {
  const c = clamp(t);
  return 1 - (1 - c) ** 4;
};

export const smoothstep = (t: number): number => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

/**
 * Remap a parent progress [0..1] onto a sub-range [start..end] clamped to [0..1].
 */
export function rangeProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp((progress - start) / (end - start), 0, 1);
}

/**
 * Compute normalized scroll progress [0..1] for a tall sticky scroll-track element
 * given its bounding top, total height, and viewport height.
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
 * Compute element entrance visibility progress [0..1] as an element enters
 * from the bottom edge of the viewport up to the upper reading zone.
 */
export function revealProgress(
  rectTop: number,
  viewportHeight: number,
  startRatio = 0.96,
  endRatio = 0.28,
): number {
  const start = viewportHeight * startRatio;
  const end = viewportHeight * endRatio;
  if (start === end) return rectTop <= end ? 1 : 0;
  return clamp((start - rectTop) / (start - end), 0, 1);
}

/**
 * Signed continuous parallax progress [-1..1] across a section's full pass through
 * the viewport: -1 when entering bottom edge, 0 when centered, +1 when exiting top.
 */
export function viewportTravelProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
): number {
  const totalSpan = Math.max(1, viewportHeight + rectHeight);
  const passed = viewportHeight - rectTop;
  const normalized = clamp(passed / totalSpan, 0, 1);
  return normalized * 2 - 1;
}

/**
 * Frame-rate-independent damped scroll velocity normalized to [-1..1].
 * Drives pendulum sway on cut-paper lanterns and banking on soaring origami birds.
 */
export function dampedVelocity(
  current: number,
  rawDeltaPx: number,
  dtMs: number,
  sensitivityPx = 75,
): number {
  const target = clamp(rawDeltaPx / Math.max(1, sensitivityPx), -1, 1);
  const decay = 1 - Math.exp(-Math.max(1, dtMs) / 110);
  const next = lerp(current, target, decay);
  return Math.abs(next) < 0.002 ? 0 : clamp(next, -1, 1);
}

/**
 * Compute discrete active landmark index [0..count-1] from continuous horizontal
 * valley progress [0..1].
 */
export function activeLandmarkIndex(progress: number, count: number): number {
  if (count <= 1) return 0;
  const p = clamp(progress, 0, 1);
  return Math.min(count - 1, Math.round(p * (count - 1)));
}

/**
 * Given viewport-relative tops for ordered chapters, return the active chapter index.
 */
export function activeChapterIndex(tops: number[], viewportHeight: number): number {
  if (tops.length === 0) return 0;
  const threshold = viewportHeight * 0.38;
  let active = 0;
  for (let i = 0; i < tops.length; i++) {
    const top = tops[i];
    if (top !== undefined && top <= threshold) {
      active = i;
    }
  }
  return active;
}
