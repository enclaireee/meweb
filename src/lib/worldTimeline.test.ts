import { describe, expect, it } from 'vitest';
import {
  ABOUT_REST_PROGRESS,
  ACT_JUMP_PROGRESS,
  chapterForProgress,
  dampCameraProgress,
  duskPlaybillProgress,
  evaluateWorldTimeline,
  scrollYForProgress,
  valleyStationProgress,
  workPlateProgress,
} from './worldTimeline';

describe('worldTimeline continuous causal transitions', () => {
  it('ensures every point from 0 to 1 has at least 1 and at most 2 visible acts', () => {
    for (let i = 0; i <= 200; i++) {
      const p = i / 200;
      const st = evaluateWorldTimeline(p);
      const count = [
        st.heroVisible,
        st.workVisible,
        st.aboutVisible,
        st.valleyVisible,
        st.duskVisible,
        st.skillsVisible,
        st.nightVisible,
      ].filter(Boolean).length;
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(2);
    }
  });

  it('overlaps Hero portal parting directly with Work cavern arrival', () => {
    const midPortal = evaluateWorldTimeline(0.095);
    expect(midPortal.heroVisible).toBe(true);
    expect(midPortal.workVisible).toBe(true);
    expect(midPortal.heroPortalOpen).toBeGreaterThan(0.5);
    expect(midPortal.workEnter).toBeGreaterThan(0.35);
    expect(midPortal.workEnter).toBeLessThan(0.95);
  });

  it('overlaps Cotton About drop directly with sunlit Valley reveal', () => {
    const midDrop = evaluateWorldTimeline(0.525);
    expect(midDrop.aboutVisible).toBe(true);
    expect(midDrop.valleyVisible).toBe(true);
    expect(midDrop.aboutDrop).toBeGreaterThan(0.2);
    expect(midDrop.valleyReveal).toBeGreaterThan(0.2);
  });

  it('overlaps Valley day-to-dusk sky morph directly with Dusk Lantern Pavilion entry', () => {
    const midTwilight = evaluateWorldTimeline(0.75);
    expect(midTwilight.valleyVisible).toBe(true);
    expect(midTwilight.duskVisible).toBe(true);
    expect(midTwilight.duskMorph).toBeGreaterThan(0.3);
    expect(midTwilight.duskEnter).toBeGreaterThan(0.3);
  });

  it('overlaps Shoji cotton screen split directly with Starlit Night Observatory moonrise', () => {
    const midSplit = evaluateWorldTimeline(0.97);
    expect(midSplit.skillsVisible).toBe(true);
    expect(midSplit.nightVisible).toBe(true);
    expect(midSplit.shojiSplit).toBeGreaterThan(0.3);
    expect(midSplit.nightReveal).toBeGreaterThan(0.3);
  });

  it('lands every nav jump coordinate on its matching settled act', () => {
    expect(chapterForProgress(ACT_JUMP_PROGRESS.sky)).toBe('sky');
    expect(evaluateWorldTimeline(ACT_JUMP_PROGRESS.sky).heroOpacity).toBe(1);

    expect(chapterForProgress(ACT_JUMP_PROGRESS.work)).toBe('work');
    expect(evaluateWorldTimeline(ACT_JUMP_PROGRESS.work).workEnter).toBe(1);

    expect(evaluateWorldTimeline(ABOUT_REST_PROGRESS).aboutEnter).toBe(1);
    expect(evaluateWorldTimeline(ABOUT_REST_PROGRESS).aboutDrop).toBe(0);

    expect(chapterForProgress(ACT_JUMP_PROGRESS.experience)).toBe('experience');
    const expState = evaluateWorldTimeline(ACT_JUMP_PROGRESS.experience);
    expect(expState.valleyReveal).toBe(1);
    expect(expState.aboutVisible).toBe(false);
    expect(expState.plinthCopyEnter).toBe(1);

    expect(chapterForProgress(ACT_JUMP_PROGRESS.leadership)).toBe('leadership');
    expect(evaluateWorldTimeline(ACT_JUMP_PROGRESS.leadership).duskEnter).toBe(1);

    expect(chapterForProgress(ACT_JUMP_PROGRESS.skills)).toBe('skills');
    expect(evaluateWorldTimeline(ACT_JUMP_PROGRESS.skills).sheetProgress[3]).toBeGreaterThan(0.9);

    expect(chapterForProgress(ACT_JUMP_PROGRESS.contact)).toBe('contact');
    expect(evaluateWorldTimeline(ACT_JUMP_PROGRESS.contact).nightReveal).toBe(1);
  });

  it('maps sub-act plate, station, and playbill indices monotonically within bounds', () => {
    expect(workPlateProgress(0, 8)).toBeCloseTo(0.148, 3);
    expect(workPlateProgress(7, 8)).toBeCloseTo(0.372, 3);
    expect(valleyStationProgress(0, 4)).toBeCloseTo(0.562, 3);
    expect(valleyStationProgress(3, 4)).toBeCloseTo(0.712, 3);
    expect(duskPlaybillProgress(0, 5)).toBeCloseTo(0.788, 3);
    expect(duskPlaybillProgress(4, 5)).toBeCloseTo(0.865, 3);
    expect(scrollYForProgress(0.5, 0, 10000, 1000)).toBe(4500);
  });

  it('damps camera progress smoothly and snaps cleanly to exact target at rest', () => {
    const step1 = dampCameraProgress(0, 0.5, 16, 72);
    expect(step1).toBeGreaterThan(0.05);
    expect(step1).toBeLessThan(0.2);
    expect(dampCameraProgress(0.49996, 0.5, 16, 72)).toBe(0.5);
  });
});
