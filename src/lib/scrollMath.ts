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
