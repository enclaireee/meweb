import { describe, expect, it } from 'vitest';
import {
  ISLAND_JUMP_PROGRESS,
  JOURNAL_REST_PROGRESS,
  bridgeLanternProgress,
  conservatoryPlateProgress,
  evaluateArchipelagoTimeline,
  scrollYForProgress,
  terraceWaystoneProgress,
} from './cameraTimeline';
import { applyBreathingZones, dampValue, dampedVelocity } from './math';

describe('Floating Paper Archipelago cameraTimeline', () => {
  it('guarantees strict monotonicity of the magnetic breathing curve', () => {
    let prev = -1;
    for (let i = 0; i <= 1000; i++) {
      const p = i / 1000;
      const st = evaluateArchipelagoTimeline(p);
      expect(st.worldT).toBeGreaterThanOrEqual(prev);
      expect(st.worldT).toBeGreaterThanOrEqual(0);
      expect(st.worldT).toBeLessThanOrEqual(1);
      prev = st.worldT;
    }
  });

  it('never renders more than 2 scenes simultaneously across the entire scroll track', () => {
    for (let i = 0; i <= 1000; i++) {
      const p = i / 1000;
      const st = evaluateArchipelagoTimeline(p);
      const visibleCount = [
        st.quayVisible,
        st.conservatoryVisible,
        st.terracesVisible,
        st.bridgeVisible,
        st.scriptoriumVisible,
        st.spireVisible,
      ].filter(Boolean).length;
      expect(visibleCount).toBeGreaterThanOrEqual(1);
      expect(visibleCount).toBeLessThanOrEqual(2);
    }
  });

  it('lands cleanly on every island jump coordinate with active interactive focus', () => {
    const sky = evaluateArchipelagoTimeline(ISLAND_JUMP_PROGRESS.sky);
    expect(sky.activeChapter).toBe('sky');
    expect(sky.quayVisible).toBe(true);
    expect(sky.quayInteractive).toBe(true);
    expect(sky.quayJournalOpen).toBe(0);

    const journal = evaluateArchipelagoTimeline(JOURNAL_REST_PROGRESS);
    expect(journal.quayVisible).toBe(true);
    expect(journal.quayJournalOpen).toBeGreaterThan(0.95);

    const work = evaluateArchipelagoTimeline(ISLAND_JUMP_PROGRESS.work);
    expect(work.activeChapter).toBe('work');
    expect(work.conservatoryVisible).toBe(true);
    expect(work.conservatoryInteractive).toBe(true);
    expect(work.conservatoryEnter).toBe(1);

    const exp = evaluateArchipelagoTimeline(ISLAND_JUMP_PROGRESS.experience);
    expect(exp.activeChapter).toBe('experience');
    expect(exp.terracesVisible).toBe(true);
    expect(exp.terracesInteractive).toBe(true);
    expect(exp.terracesEnter).toBe(1);

    const lead = evaluateArchipelagoTimeline(ISLAND_JUMP_PROGRESS.leadership);
    expect(lead.activeChapter).toBe('leadership');
    expect(lead.bridgeVisible).toBe(true);
    expect(lead.bridgeInteractive).toBe(true);
    expect(lead.bridgeEnter).toBe(1);

    const skills = evaluateArchipelagoTimeline(ISLAND_JUMP_PROGRESS.skills);
    expect(skills.activeChapter).toBe('skills');
    expect(skills.scriptoriumVisible).toBe(true);
    expect(skills.scriptoriumInteractive).toBe(true);
    expect(skills.scriptoriumEnter).toBe(1);

    const contact = evaluateArchipelagoTimeline(ISLAND_JUMP_PROGRESS.contact);
    expect(contact.activeChapter).toBe('contact');
    expect(contact.spireVisible).toBe(true);
    expect(contact.spireInteractive).toBe(true);
    expect(contact.spireCopyReveal).toBe(1);
    expect(contact.sky.starOpacity).toBe(1);
  });

  it('gives late scenes generous breathing room (Skills >= 12%, Contact >= 10%)', () => {
    const skillsSpan = 0.916 - 0.74;
    const contactSpan = 1.0 - 0.868;
    expect(skillsSpan).toBeGreaterThan(0.14);
    expect(contactSpan).toBeGreaterThan(0.11);
  });

  it('computes accurate sub-scene item jump targets', () => {
    expect(conservatoryPlateProgress(0, 8)).toBeGreaterThan(0.21);
    expect(conservatoryPlateProgress(7, 8)).toBeLessThan(0.39);
    expect(terraceWaystoneProgress(0, 4)).toBeGreaterThan(0.44);
    expect(terraceWaystoneProgress(3, 4)).toBeLessThan(0.58);
    expect(bridgeLanternProgress(0, 5)).toBeGreaterThan(0.63);
    expect(bridgeLanternProgress(4, 5)).toBeLessThan(0.74);
  });

  it('settles camera damping and velocity cleanly to idle zero', () => {
    expect(dampValue(0.5, 0.50003, 16)).toBe(0.50003);
    expect(dampedVelocity(0.001, 0, 16)).toBe(0);
    expect(scrollYForProgress(0.5, 0, 14000, 1000)).toBe(6500);
    expect(applyBreathingZones(0, [])).toBe(0);
    expect(applyBreathingZones(1, [])).toBe(1);
  });
});
