import type { ChapterId } from '@/content';
import { clamp, easeOutCubic, rangeProgress, smoothstep } from './scrollMath';

/**
 * Master normalized scroll-timeline architecture for the continuous 100svh
 * Cut-Paper Shadowbox World (desktop lg+).
 *
 * Every chapter physically transforms into the next in the exact same viewport:
 *  Act 1 (Overlook)       -> Pine portal arch zooms & parts open into Act 2
 *  Act 2 (Work Chamber)   -> Cavern curtains lift; deckled Cotton About rises
 *  Act 3A (Cotton About)  -> Cotton sheet drops into bottom plinth, uncovering Valley
 *  Act 3B (Canyon Dolly)  -> Daylight sky morphs to Dusk Plum; eaves & lanterns drop
 *  Act 4 (Dusk Pavilion)  -> Eaves lift; Sage-Limestone ridge sweeps up into Studio
 *  Act 5 (Swatch Studio)  -> Double-leaf torn Cotton Shoji screens part left/right
 *  Act 6 (Night Outpost)  -> Starlit observatory & rising golden crescent moon
 */
export const WORLD_TRACK_VH = 1180;

/**
 * Exact normalized progress coordinates [0..1] for instant top-nav chapter jumps.
 * Each coordinate lands cleanly at the settled, 100%-readable frame of that chapter.
 */
export const ACT_JUMP_PROGRESS: Record<ChapterId, number> = {
  sky: 0.0,
  work: 0.148,
  experience: 0.562,
  leadership: 0.788,
  skills: 0.946,
  contact: 1.0,
};

/**
 * Exact normalized progress for the About Cotton Folio resting beat (between Work & Valley).
 */
export const ABOUT_REST_PROGRESS = 0.458;

export interface WorldTimelineState {
  p: number;
  activeChapter: ChapterId;

  // Act 1: Hero Overlook & Portal Zoom-Through
  heroVisible: boolean;
  heroZoom: number;
  heroTitleFade: number;
  heroMountainsClear: number;
  heroPortalOpen: number;
  heroOpacity: number;

  // Act 2: Hollow Exhibition Chamber (Kamishibai Work Gallery)
  workVisible: boolean;
  workEnter: number;
  workScroll: number;
  workExit: number;

  // Act 3A: Craftsman's Deckled Cotton Folio (About)
  aboutVisible: boolean;
  aboutEnter: number;
  aboutCopyFade: number;
  aboutDrop: number;
  aboutOpacity: number;

  // Act 3B: 6-Plane Sunlit Canyon Traverse (Experience)
  valleyVisible: boolean;
  valleyReveal: number;
  valleyPan: number;
  plinthCopyEnter: number;
  duskMorph: number;

  // Act 4: Dusk Lantern Pavilion (Leadership & Recognition)
  duskVisible: boolean;
  duskEnter: number;
  duskScroll: number;
  duskExit: number;

  // Act 5: Papermaker's Archival Swatch Studio (Skills & Education)
  skillsVisible: boolean;
  skillsEnter: number;
  skillsUnfold: number;
  sheetProgress: [number, number, number, number];
  shojiCopyFade: number;
  shojiSplit: number;

  // Act 6: Starlit Night Observatory & Moonrise Finale (Contact)
  nightVisible: boolean;
  nightReveal: number;
  nightCopyReveal: number;
}

/**
 * Derive the active top-nav chapter for adaptive header ink & active underline.
 */
export function chapterForProgress(rawP: number): ChapterId {
  const p = clamp(rawP, 0, 1);
  if (p < 0.115) return 'sky';
  if (p < 0.415) return 'work';
  if (p < 0.752) return 'experience';
  if (p < 0.892) return 'leadership';
  if (p < 0.968) return 'skills';
  return 'contact';
}

/**
 * Pure deterministic evaluation of every layer & causal transition at progress `p` [0..1].
 * Guarantees at most 2 acts are visible simultaneously for locked 60fps compositing.
 */
export function evaluateWorldTimeline(rawP: number): WorldTimelineState {
  const p = clamp(rawP, 0, 1);

  // Act 1: Hero Overlook -> Portal Zoom-Through into Work
  const heroZoom = smoothstep(rangeProgress(p, 0.0, 0.135));
  const heroTitleFade = smoothstep(rangeProgress(p, 0.01, 0.056));
  const heroMountainsClear = smoothstep(rangeProgress(p, 0.018, 0.098));
  const heroPortalOpen = smoothstep(rangeProgress(p, 0.02, 0.138));
  const heroOpacity = 1 - smoothstep(rangeProgress(p, 0.115, 0.146));
  const heroVisible = p < 0.15;

  // Act 2: Hollow Exhibition Chamber (Work Kamishibai)
  const workEnter = easeOutCubic(rangeProgress(p, 0.056, 0.138));
  const workScroll = rangeProgress(p, 0.145, 0.375);
  const workExit = smoothstep(rangeProgress(p, 0.375, 0.436));
  const workVisible = p > 0.052 && p < 0.442;

  // Act 3A: Deckled Archival Cotton Folio (About) — drops into plinth then hands off seamlessly to Valley
  const aboutEnter = easeOutCubic(rangeProgress(p, 0.375, 0.438));
  const aboutCopyFade = smoothstep(rangeProgress(p, 0.495, 0.528));
  const aboutDrop = smoothstep(rangeProgress(p, 0.495, 0.548));
  const aboutOpacity = 1 - smoothstep(rangeProgress(p, 0.544, 0.556));
  const aboutVisible = p > 0.372 && p < 0.558;

  // Act 3B: 6-Plane Sunlit Canyon Dolly -> Live Day-to-Dusk Morph
  const valleyReveal = easeOutCubic(rangeProgress(p, 0.495, 0.554));
  const valleyPan = rangeProgress(p, 0.558, 0.715);
  const plinthCopyEnter = smoothstep(rangeProgress(p, 0.542, 0.560));
  const duskMorph = smoothstep(rangeProgress(p, 0.715, 0.785));
  const valleyVisible = p > 0.492 && p < 0.788;

  // Act 4: Dusk Lantern Pavilion (Leadership & Awards Playbills)
  const duskEnter = easeOutCubic(rangeProgress(p, 0.718, 0.785));
  const duskScroll = rangeProgress(p, 0.785, 0.865);
  const duskExit = smoothstep(rangeProgress(p, 0.872, 0.914));
  const duskVisible = p > 0.714 && p < 0.917;

  // Act 5: Papermaker's Archival Swatch Studio -> Shoji Cotton Screen Parting
  const skillsEnter = easeOutCubic(rangeProgress(p, 0.872, 0.914));
  const skillsUnfold = rangeProgress(p, 0.904, 0.95);
  const sheetProgress: [number, number, number, number] = [
    Math.max(0.88, easeOutCubic(rangeProgress(skillsUnfold, 0.0, 0.25))),
    easeOutCubic(rangeProgress(skillsUnfold, 0.14, 0.48)),
    easeOutCubic(rangeProgress(skillsUnfold, 0.34, 0.72)),
    easeOutCubic(rangeProgress(skillsUnfold, 0.56, 0.96)),
  ];
  const shojiCopyFade = smoothstep(rangeProgress(p, 0.949, 0.962));
  const shojiSplit = smoothstep(rangeProgress(p, 0.953, 0.988));
  const skillsVisible = p > 0.87 && p < 0.992;

  // Act 6: Starlit Night Observatory & Moonrise Finale
  const nightReveal = easeOutCubic(rangeProgress(p, 0.953, 0.994));
  const nightCopyReveal = smoothstep(rangeProgress(p, 0.972, 0.994));
  const nightVisible = p > 0.95;

  return {
    p,
    activeChapter: chapterForProgress(p),
    heroVisible,
    heroZoom,
    heroTitleFade,
    heroMountainsClear,
    heroPortalOpen,
    heroOpacity,
    workVisible,
    workEnter,
    workScroll,
    workExit,
    aboutVisible,
    aboutEnter,
    aboutCopyFade,
    aboutDrop,
    aboutOpacity,
    valleyVisible,
    valleyReveal,
    valleyPan,
    plinthCopyEnter,
    duskMorph,
    duskVisible,
    duskEnter,
    duskScroll,
    duskExit,
    skillsVisible,
    skillsEnter,
    skillsUnfold,
    sheetProgress,
    shojiCopyFade,
    shojiSplit,
    nightVisible,
    nightReveal,
    nightCopyReveal,
  };
}

/**
 * Compute exact window.scrollY target to land on normalized progress `targetP` [0..1].
 */
export function scrollYForProgress(
  targetP: number,
  trackTopDocY: number,
  trackHeight: number,
  viewportHeight: number,
): number {
  const travel = Math.max(1, trackHeight - viewportHeight);
  return Math.max(0, Math.round(trackTopDocY + clamp(targetP, 0, 1) * travel));
}

/**
 * Compute exact normalized progress for selecting plate `index` inside Act 2 (Work Kamishibai).
 */
export function workPlateProgress(index: number, count: number): number {
  if (count <= 1) return 0.148;
  const frac = clamp(index / (count - 1), 0, 1);
  return 0.148 + frac * (0.372 - 0.148);
}

/**
 * Compute exact normalized progress for selecting landmark `index` inside Act 3B (Valley Pan).
 */
export function valleyStationProgress(index: number, count: number): number {
  if (count <= 1) return 0.562;
  const frac = clamp(index / (count - 1), 0, 1);
  return 0.562 + frac * (0.712 - 0.562);
}

/**
 * Compute exact normalized progress for selecting playbill `index` inside Act 4 (Dusk Pavilion).
 */
export function duskPlaybillProgress(index: number, count: number): number {
  if (count <= 1) return 0.788;
  const frac = clamp(index / (count - 1), 0, 1);
  return 0.788 + frac * (0.865 - 0.788);
}

/**
 * Frame-rate-independent camera damping toward scroll target progress.
 * Snaps cleanly when within epsilon so the rAF loop settles to 0% idle CPU.
 */
export function dampCameraProgress(
  currentP: number,
  targetP: number,
  dtMs: number,
  tauMs = 72,
): number {
  const diff = targetP - currentP;
  if (Math.abs(diff) < 0.00008) return targetP;
  const alpha = 1 - Math.exp(-Math.max(1, dtMs) / Math.max(1, tauMs));
  return clamp(currentP + diff * alpha, 0, 1);
}
