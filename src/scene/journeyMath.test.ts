import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { getProject, projects, STOPS } from '../content';
import {
  buildTrackPoints,
  createAtmosphereState,
  createCameraPose,
  createTrackCurve,
  getActiveStopIndex,
  sampleAtmosphere,
  sampleCameraRig,
  scrollToSplineU,
} from './journeyMath';

describe('Summer Train journey math', () => {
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

  it('glides naturally inside the carriage at the viaduct stop and supports manual interior override', () => {
    const pose = createCameraPose();
    const pos = new THREE.Vector3(0, 10, -150);
    const fwd = new THREE.Vector3(0, 0, -1);
    const right = new THREE.Vector3(1, 0, 0);
    const up = new THREE.Vector3(0, 1, 0);

    sampleCameraRig(0, pos, fwd, right, up, 0, 0, false, 0, pose);
    expect(pose.interiorBlend).toBe(0);

    sampleCameraRig(0.34, pos, fwd, right, up, 0, 0, false, 0, pose);
    expect(pose.interiorBlend).toBeGreaterThan(0.9);
    expect(pose.fov).toBeGreaterThan(54);

    // Manual override enters carriage at departure too
    sampleCameraRig(0, pos, fwd, right, up, 0, 0, false, 1, pose);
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
