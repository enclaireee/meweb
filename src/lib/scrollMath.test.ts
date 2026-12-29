import { describe, expect, it } from 'vitest';
import {
  activeChapterIndex,
  activeLandmarkIndex,
  clamp,
  dampedVelocity,
  easeOutCubic,
  rangeProgress,
  revealProgress,
  smoothstep,
  stickyProgress,
  viewportTravelProgress,
} from './scrollMath';

describe('scrollMath', () => {
  it('clamps numbers cleanly', () => {
    expect(clamp(-0.5)).toBe(0);
    expect(clamp(0.42)).toBe(0.42);
    expect(clamp(1.8)).toBe(1);
  });

  it('computes sticky progress across scroll travel', () => {
    expect(stickyProgress(0, 2400, 800)).toBe(0);
    expect(stickyProgress(-800, 2400, 800)).toBeCloseTo(0.5);
    expect(stickyProgress(-1600, 2400, 800)).toBe(1);
    expect(stickyProgress(-2500, 2400, 800)).toBe(1);
  });

  it('computes sub-range progress cleanly for staggered paper layers', () => {
    expect(rangeProgress(0.1, 0.2, 0.6)).toBe(0);
    expect(rangeProgress(0.4, 0.2, 0.6)).toBeCloseTo(0.5);
    expect(rangeProgress(0.8, 0.2, 0.6)).toBe(1);
  });

  it('computes signed viewport travel progress across [-1..1]', () => {
    expect(viewportTravelProgress(900, 500, 900)).toBe(-1);
    expect(viewportTravelProgress(200, 500, 900)).toBeCloseTo(0);
    expect(viewportTravelProgress(-500, 500, 900)).toBe(1);
  });

  it('damps scroll velocity smoothly toward target and decays to zero', () => {
    const kicked = dampedVelocity(0, 120, 16);
    expect(kicked).toBeGreaterThan(0);
    expect(kicked).toBeLessThanOrEqual(1);
    const settled = dampedVelocity(0.001, 0, 16);
    expect(settled).toBe(0);
  });

  it('computes reveal progress monotonically', () => {
    const a = revealProgress(900, 900);
    const b = revealProgress(540, 900);
    const c = revealProgress(180, 900);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(c).toBe(1);
  });

  it('maps horizontal progress to landmark indices', () => {
    expect(activeLandmarkIndex(0, 4)).toBe(0);
    expect(activeLandmarkIndex(0.34, 4)).toBe(1);
    expect(activeLandmarkIndex(0.66, 4)).toBe(2);
    expect(activeLandmarkIndex(1, 4)).toBe(3);
  });

  it('identifies active chapter from section top offsets', () => {
    expect(activeChapterIndex([0, 900, 1800], 900)).toBe(0);
    expect(activeChapterIndex([-800, 120, 1020], 900)).toBe(1);
    expect(activeChapterIndex([-1900, -1000, -20], 900)).toBe(2);
  });

  it('eases smoothly from 0 to 1', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
    expect(easeOutCubic(1)).toBe(1);
    expect(smoothstep(0.5)).toBeCloseTo(0.5);
  });
});
