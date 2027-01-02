import type { ChapterId } from '@/content';
import {
  applyBreathingZones,
  clamp,
  easeOutCubic,
  rangeProgress,
  sampleColorRamp,
  smootherstep,
  smoothstep,
} from './math';

/**
 * Master continuous 2.5D world timeline for The Floating Paper Archipelago.
 *
 * Track length: 1400vh on desktop (`>= 1024px`) so every single island —
 * including the Scriptorium (Skills) and Observatory Spire (Contact) — gets
 * generous breathing room and a distinct physical camera trajectory:
 *
 *   1. Cloud Quay (Hero + About Journal)      [0.000 -> 0.165]  Z-plunge + diagonal dive
 *   2. Hanging Conservatory (Work, 8 plates)  [0.165 -> 0.405]  Curved 2.5D gallery glide -> lateral bank
 *   3. Windmill Terraces (Experience, 4)      [0.405 -> 0.585]  Panoramic lateral pan -> dusk descent
 *   4. Twilight Lantern Bridge (Lead + Award) [0.585 -> 0.745]  Bridge drift -> forward Z-push through rose window
 *   5. Clockwork Scriptorium (Skills + Edu)   [0.745 -> 0.885]  Warm study linger -> vertical skyward ascent
 *   6. Moonlit Observatory Spire (Contact)    [0.885 -> 1.000]  Starlit spire emergence & moonrise rest
 */
export const ARCHIPELAGO_TRACK_VH = 1400;

export const ISLAND_JUMP_PROGRESS: Record<ChapterId, number> = {
  sky: 0.0,
  work: 0.218,
  experience: 0.452,
  leadership: 0.635,
  skills: 0.818,
  contact: 0.968,
};

export const JOURNAL_REST_PROGRESS = 0.092;

/**
 * Gentle magnetic breathing zones at each island's settled composition.
 * Sum of overlapping strengths is strictly < 0.45, guaranteeing strict
 * monotonicity and zero scroll-hijacking.
 */
const BREATHING_ZONES = [
  { center: 0.092, radius: 0.032, strength: 0.26 }, // Field Journal reading pause
  { center: 0.218, radius: 0.025, strength: 0.2 }, // Conservatory arrival
  { center: 0.452, radius: 0.025, strength: 0.2 }, // Windmill Terraces arrival
  { center: 0.635, radius: 0.024, strength: 0.2 }, // Lantern Bridge arrival
  { center: 0.822, radius: 0.034, strength: 0.28 }, // Scriptorium inspection linger
  { center: 0.965, radius: 0.028, strength: 0.24 }, // Observatory Contact rest
] as const;

/**
 * Continuous Ghibli Coastal Day-to-Night sky color ramps.
 */
const SKY_TOP_RAMP = [
  { p: 0.0, color: '#5f9bc0' }, // Sunlit summer cerulean (Cloud Quay)
  { p: 0.19, color: '#6ba5b8' }, // Bright conservatory glass sky
  { p: 0.39, color: '#7db0c4' }, // Crisp afternoon sky
  { p: 0.48, color: '#c99c68' }, // Warm golden-hour amber (Windmill Terraces)
  { p: 0.57, color: '#9c625e' }, // Rose-apricot sunset
  { p: 0.64, color: '#452c4a' }, // Rosy-plum twilight (Lantern Bridge)
  { p: 0.78, color: '#241c36' }, // Deep evening indigo (Scriptorium skylight)
  { p: 0.91, color: '#0f1d33' }, // Starlit coastal midnight (Observatory Spire)
  { p: 1.0, color: '#0b1628' },
] as const;

const SKY_MID_RAMP = [
  { p: 0.0, color: '#8abbd1' },
  { p: 0.21, color: '#95c1c7' },
  { p: 0.39, color: '#b4d0cf' },
  { p: 0.48, color: '#e8c186' },
  { p: 0.57, color: '#d4876a' },
  { p: 0.64, color: '#6d445d' },
  { p: 0.78, color: '#352745' },
  { p: 0.91, color: '#172a45' },
  { p: 1.0, color: '#12223a' },
] as const;

const SKY_BOTTOM_RAMP = [
  { p: 0.0, color: '#dceae8' },
  { p: 0.21, color: '#dfe8de' },
  { p: 0.39, color: '#f0e4c8' },
  { p: 0.48, color: '#f7ddb0' },
  { p: 0.57, color: '#eba97a' },
  { p: 0.64, color: '#a8635a' },
  { p: 0.78, color: '#4a334d' },
  { p: 0.91, color: '#1d3452' },
  { p: 1.0, color: '#152740' },
] as const;

export interface SkyAtmosphereState {
  topColor: string;
  midColor: string;
  bottomColor: string;
  /** 0 = bright day, 1 = twilight/night (drives smooth ink inversion & glow) */
  nightFactor: number;
  /** Sun altitude progress [0 = high morning, 1 = set below horizon] */
  sunDescent: number;
  sunOpacity: number;
  /** Warm dusk horizon band glow [0..1] */
  duskGlow: number;
  /** Starfield & moonlight presence [0..1] */
  starOpacity: number;
  /** Compass header dark-theme boolean threshold */
  headerDark: boolean;
}

export interface ArchipelagoTimelineState {
  rawP: number;
  worldT: number;
  activeChapter: ChapterId;
  /** Continuous compass heading [0..300] degrees */
  compassDeg: number;
  sky: SkyAtmosphereState;

  // Scene 1: Cloud Quay (Hero + About Field Journal)
  quayVisible: boolean;
  quayInteractive: boolean;
  quayJournalOpen: number;
  quayLaunch: number;
  quayOpacity: number;

  // Scene 2: Hanging Conservatory (Work - 8 plates)
  conservatoryVisible: boolean;
  conservatoryInteractive: boolean;
  conservatoryEnter: number;
  conservatoryGlide: number;
  conservatoryExit: number;

  // Scene 3: Windmill Terraces (Experience - 4 signposts)
  terracesVisible: boolean;
  terracesInteractive: boolean;
  terracesEnter: number;
  terracesPan: number;
  terracesExit: number;

  // Scene 4: Twilight Lantern Bridge (Leadership & Awards - 5 hanging objects)
  bridgeVisible: boolean;
  bridgeInteractive: boolean;
  bridgeEnter: number;
  bridgeDrift: number;
  bridgeExit: number;

  // Scene 5: Clockwork Scriptorium (Skills & Education)
  scriptoriumVisible: boolean;
  scriptoriumInteractive: boolean;
  scriptoriumEnter: number;
  scriptoriumInspect: number;
  scriptoriumExit: number;
  swatchProgress: [number, number, number, number];

  // Scene 6: Moonlit Observatory Spire (Contact Finale)
  spireVisible: boolean;
  spireInteractive: boolean;
  spireEnter: number;
  spireCopyReveal: number;
}

export function chapterForProgress(rawP: number): ChapterId {
  const p = clamp(rawP, 0, 1);
  if (p < 0.178) return 'sky';
  if (p < 0.415) return 'work';
  if (p < 0.602) return 'experience';
  if (p < 0.762) return 'leadership';
  if (p < 0.892) return 'skills';
  return 'contact';
}

export function evaluateArchipelagoTimeline(rawInputP: number): ArchipelagoTimelineState {
  const rawP = clamp(rawInputP, 0, 1);
  const worldT = applyBreathingZones(rawP, BREATHING_ZONES);
  const t = worldT;

  // Continuous Ghibli Day-to-Night Sky Atmosphere
  const nightFactor = smootherstep(rangeProgress(t, 0.56, 0.66));
  const sunDescent = smootherstep(rangeProgress(t, 0.0, 0.56));
  const sunOpacity = 1 - smoothstep(rangeProgress(t, 0.36, 0.46));
  const duskGlow =
    smoothstep(rangeProgress(t, 0.48, 0.61)) *
    (1 - smoothstep(rangeProgress(t, 0.74, 0.87)));
  const starOpacity = smoothstep(rangeProgress(t, 0.72, 0.90));

  const sky: SkyAtmosphereState = {
    topColor: sampleColorRamp(t, SKY_TOP_RAMP),
    midColor: sampleColorRamp(t, SKY_MID_RAMP),
    bottomColor: sampleColorRamp(t, SKY_BOTTOM_RAMP),
    nightFactor,
    sunDescent,
    sunOpacity,
    duskGlow,
    starOpacity,
    headerDark: t >= 0.595 || (t >= 0.185 && t < 0.41),
  };

  // Scene 1: Cloud Quay (Hero + Unfolding Field Journal -> Z-plunge launch)
  const quayJournalIn = smoothstep(rangeProgress(t, 0.042, 0.072));
  const quayJournalOut = smoothstep(rangeProgress(t, 0.118, 0.145));
  const quayJournalOpen = quayJournalIn * (1 - quayJournalOut);
  const quayLaunch = smootherstep(rangeProgress(t, 0.138, 0.21));
  const quayOpacity = 1 - smoothstep(rangeProgress(t, 0.186, 0.212));
  const quayVisible = t < 0.214;
  const quayInteractive = quayVisible && quayLaunch < 0.45;

  // Scene 2: Hanging Conservatory (Diagonal dive in -> 2.5D curved arc glide -> lateral bank out)
  const conservatoryEnter = easeOutCubic(rangeProgress(t, 0.148, 0.21));
  const conservatoryGlide = rangeProgress(t, 0.212, 0.388);
  const conservatoryExit = smootherstep(rangeProgress(t, 0.388, 0.44));
  const conservatoryVisible = t > 0.146 && t < 0.442;
  const conservatoryInteractive =
    conservatoryVisible && conservatoryEnter > 0.6 && conservatoryExit < 0.4;

  // Scene 3: Windmill Terraces (Lateral entrance -> 4-islet pan -> dusk descent)
  const terracesEnter = easeOutCubic(rangeProgress(t, 0.392, 0.442));
  const terracesPan = rangeProgress(t, 0.442, 0.578);
  const terracesExit = smootherstep(rangeProgress(t, 0.578, 0.624));
  const terracesVisible = t > 0.39 && t < 0.626;
  const terracesInteractive =
    terracesVisible && terracesEnter > 0.6 && terracesExit < 0.4;

  // Scene 4: Twilight Lantern Bridge (Rise into dusk -> bridge drift -> Z-push through rose window)
  const bridgeEnter = easeOutCubic(rangeProgress(t, 0.58, 0.628));
  const bridgeDrift = rangeProgress(t, 0.628, 0.738);
  const bridgeExit = smootherstep(rangeProgress(t, 0.738, 0.784));
  const bridgeVisible = t > 0.578 && t < 0.786;
  const bridgeInteractive =
    bridgeVisible && bridgeEnter > 0.6 && bridgeExit < 0.4;

  // Scene 5: Clockwork Scriptorium (Rose-window emerge -> swatch linger -> skyward oculus ascent)
  const scriptoriumEnter = easeOutCubic(rangeProgress(t, 0.742, 0.788));
  const scriptoriumInspect = rangeProgress(t, 0.772, 0.816);
  const scriptoriumExit = smootherstep(rangeProgress(t, 0.868, 0.914));
  const scriptoriumVisible = t > 0.74 && t < 0.916;
  const scriptoriumInteractive =
    scriptoriumVisible && scriptoriumEnter > 0.6 && scriptoriumExit < 0.38;

  const swatchProgress: [number, number, number, number] = [
    Math.max(0.85, easeOutCubic(rangeProgress(scriptoriumInspect, 0.0, 0.35))),
    easeOutCubic(rangeProgress(scriptoriumInspect, 0.12, 0.55)),
    easeOutCubic(rangeProgress(scriptoriumInspect, 0.28, 0.76)),
    easeOutCubic(rangeProgress(scriptoriumInspect, 0.45, 0.95)),
  ];

  // Scene 6: Moonlit Observatory Spire (Skyward emergence -> moonrise contact finale)
  const spireEnter = easeOutCubic(rangeProgress(t, 0.87, 0.932));
  const spireCopyReveal = smoothstep(rangeProgress(t, 0.902, 0.946));
  const spireVisible = t > 0.868;
  const spireInteractive = spireVisible && spireEnter > 0.55;

  return {
    rawP,
    worldT: t,
    activeChapter: chapterForProgress(t),
    compassDeg: t * 300,
    sky,
    quayVisible,
    quayInteractive,
    quayJournalOpen,
    quayLaunch,
    quayOpacity,
    conservatoryVisible,
    conservatoryInteractive,
    conservatoryEnter,
    conservatoryGlide,
    conservatoryExit,
    terracesVisible,
    terracesInteractive,
    terracesEnter,
    terracesPan,
    terracesExit,
    bridgeVisible,
    bridgeInteractive,
    bridgeEnter,
    bridgeDrift,
    bridgeExit,
    scriptoriumVisible,
    scriptoriumInteractive,
    scriptoriumEnter,
    scriptoriumInspect,
    scriptoriumExit,
    swatchProgress,
    spireVisible,
    spireInteractive,
    spireEnter,
    spireCopyReveal,
  };
}

/**
 * Compute exact window.scrollY for target normalized scroll progress [0..1].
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
 * Progress target for a specific frame inside Scene 2 (Hanging Conservatory).
 */
export function conservatoryPlateProgress(index: number, count: number): number {
  if (count <= 1) return 0.218;
  const frac = clamp(index / (count - 1), 0, 1);
  return 0.216 + frac * (0.384 - 0.216);
}

/**
 * Progress target for a specific waystone terrace inside Scene 3 (Windmill Terraces).
 */
export function terraceWaystoneProgress(index: number, count: number): number {
  if (count <= 1) return 0.452;
  const frac = clamp(index / (count - 1), 0, 1);
  return 0.448 + frac * (0.574 - 0.448);
}

/**
 * Progress target for a specific lantern or honor banner inside Scene 4 (Lantern Bridge).
 */
export function bridgeLanternProgress(index: number, count: number): number {
  if (count <= 1) return 0.635;
  const frac = clamp(index / (count - 1), 0, 1);
  return 0.632 + frac * (0.734 - 0.632);
}
