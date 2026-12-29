import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { getProject, projects, STOPS } from '../content';
import {
  buildTrackPoints,
  computeBoardAnchors,
  createAtmosphereState,
  createCameraPose,
  createTrackCurve,
  getActiveStopIndex,
  sampleAtmosphere,
  sampleCameraRig,
  scrollToSplineU,
} from './journeyMath';

describe('Paper Coastal Line journey math & diegetic board geometry', () => {
  it('builds a continuous track curve with finite points and length > 500', () => {
    const pts = buildTrackPoints();
    expect(pts.length).toBeGreaterThan(10);
    const curve = createTrackCurve();
    expect(curve.getLength()).toBeGreaterThan(500);
    for (let t = 0; t <= 1; t += 0.1) {
      const p = curve.getPointAt(scrollToSplineU(t));
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
      expect(Number.isFinite(p.z)).toBe(true);
    }
  });

  it('computes deterministic world anchors for all 6 standing exterior boards ahead of the train', () => {
    const curve = createTrackCurve();
    const anchors = computeBoardAnchors(curve);
    expect(anchors.size).toBe(6);

    for (const [stopId, anchor] of anchors.entries()) {
      expect(stopId).toBeTruthy();
      expect(anchor.normal.length()).toBeCloseTo(1, 3);
      expect(anchor.right.length()).toBeCloseTo(1, 3);
      // Board normal and right must be orthonormal
      expect(Math.abs(anchor.normal.dot(anchor.right))).toBeLessThan(1e-4);
      // Center must sit cleanly above the track elevation
      const railPt = curve.getPointAt(anchor.u);
      expect(anchor.center.y).toBeGreaterThan(railPt.y + 1.5);
    }
  });

  it('transitions smoothly from afternoon day -> dusk -> starry night', () => {
    const a = createAtmosphereState();
    sampleAtmosphere(0, a);
    expect(a.tone).toBe('day');
    expect(a.starOpacity).toBe(0);
    expect(a.lampIntensity).toBe(0);

    sampleAtmosphere(0.5, a);
    expect(a.tone).toBe('dusk');
    expect(a.lampIntensity).toBeGreaterThan(0.3);

    sampleAtmosphere(1, a);
    expect(a.tone).toBe('night');
    expect(a.starOpacity).toBe(1);
    expect(a.lampIntensity).toBeGreaterThan(1.5);
  });

  it('frames exterior boards on desktop & portrait and glides inside Seat 4A at the viaduct stop', () => {
    const curve = createTrackCurve();
    const anchors = computeBoardAnchors(curve);
    const pose = createCameraPose();
    const pos = new THREE.Vector3(0, 10, -150);
    const fwd = new THREE.Vector3(0, 0, -1);
    const right = new THREE.Vector3(1, 0, 0);
    const up = new THREE.Vector3(0, 1, 0);

    // Desktop exterior departure board
    sampleCameraRig(0, pos, fwd, right, up, anchors, 0, 0, 16 / 10, 0, pose);
    expect(pose.interiorBlend).toBe(0);
    expect(pose.fov).toBeCloseTo(42, 1);

    // Portrait exterior departure board zooms wider FOV so board stays legible
    sampleCameraRig(0, pos, fwd, right, up, anchors, 0, 0, 375 / 812, 0, pose);
    expect(pose.interiorBlend).toBe(0);
    expect(pose.fov).toBeCloseTo(47, 1);

    // Inside Lead Car at Viaduct stop (exact 2/6 snap stop)
    sampleCameraRig(2 / 6, pos, fwd, right, up, anchors, 0, 0, 16 / 10, 0, pose);
    expect(pose.interiorBlend).toBeGreaterThan(0.9);
    expect(pose.fov).toBeGreaterThanOrEqual(55);

    // Manual override enters carriage at departure too
    sampleCameraRig(0, pos, fwd, right, up, anchors, 0, 0, 16 / 10, 1, pose);
    expect(pose.interiorBlend).toBe(1);
  });

  it('maps every stop center cleanly back to its own stop index', () => {
    STOPS.forEach((s, idx) => {
      expect(getActiveStopIndex(s.at)).toBe(idx);
    });
  });
});

describe('Portfolio content integrity', () => {
  it('has unique project ids and bilingual copy for all 8 projects', () => {
    expect(projects.length).toBe(8);
    const ids = new Set(projects.map((p) => p.id));
    expect(ids.size).toBe(projects.length);
    for (const p of projects) {
      expect(getProject(p.id)).toBe(p);
      expect(p.title.en.length).toBeGreaterThan(2);
      expect(p.title.id.length).toBeGreaterThan(2);
      expect(p.summary.en.length).toBeGreaterThan(10);
      expect(p.summary.id.length).toBeGreaterThan(10);
    }
  });
});
