'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { journey, type ChapterId } from '@/content';
import {
  evaluateArchipelagoTimeline,
  type ArchipelagoTimelineState,
} from './cameraTimeline';
import { activeItemIndex, dampValue, dampedVelocity, stickyProgress } from './math';

export interface SceneFlags {
  quayVis: boolean;
  quayInt: boolean;
  conservatoryVis: boolean;
  conservatoryInt: boolean;
  terracesVis: boolean;
  terracesInt: boolean;
  bridgeVis: boolean;
  bridgeInt: boolean;
  scriptoriumVis: boolean;
  scriptoriumInt: boolean;
  spireVis: boolean;
  spireInt: boolean;
  headerDark: boolean;
  journalOpen: boolean;
}

const INITIAL_FLAGS: SceneFlags = {
  quayVis: true,
  quayInt: true,
  conservatoryVis: false,
  conservatoryInt: false,
  terracesVis: false,
  terracesInt: false,
  bridgeVis: false,
  bridgeInt: false,
  scriptoriumVis: false,
  scriptoriumInt: false,
  spireVis: false,
  spireInt: false,
  headerDark: false,
  journalOpen: false,
};

function flagsEqual(a: SceneFlags, b: SceneFlags): boolean {
  return (
    a.quayVis === b.quayVis &&
    a.quayInt === b.quayInt &&
    a.conservatoryVis === b.conservatoryVis &&
    a.conservatoryInt === b.conservatoryInt &&
    a.terracesVis === b.terracesVis &&
    a.terracesInt === b.terracesInt &&
    a.bridgeVis === b.bridgeVis &&
    a.bridgeInt === b.bridgeInt &&
    a.scriptoriumVis === b.scriptoriumVis &&
    a.scriptoriumInt === b.scriptoriumInt &&
    a.spireVis === b.spireVis &&
    a.spireInt === b.spireInt &&
    a.headerDark === b.headerDark &&
    a.journalOpen === b.journalOpen
  );
}

export interface WorldCameraBindings {
  activeChapter: ChapterId;
  scrolled: boolean;
  activeWorkIdx: number;
  activeTerraceIdx: number;
  activeBridgeIdx: number;
  flags: SceneFlags;
}

export const BRIDGE_ITEM_COUNT = journey.leadership.roles.length + 1; // 4 lanterns + 1 Honor Banner

/**
 * Single 60fps damped 2.5D camera choreographer for Desktop Cinema Stage mode.
 *
 * Writes all continuous GPU CSS variables directly onto `stageRef` and `rootRef`
 * (zero React re-renders during smooth scrolling) and settles cleanly to 0% idle GPU.
 */
export function useWorldCamera({
  enabled,
  rootRef,
  trackRef,
  stageRef,
  filteredProjectCount,
}: {
  enabled: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  stageRef: RefObject<HTMLElement | null>;
  filteredProjectCount: number;
}): WorldCameraBindings {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('sky');
  const [scrolled, setScrolled] = useState(false);
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [activeTerraceIdx, setActiveTerraceIdx] = useState(0);
  const [activeBridgeIdx, setActiveBridgeIdx] = useState(0);
  const [flags, setFlags] = useState<SceneFlags>(INITIAL_FLAGS);

  const countRef = useRef(Math.max(1, filteredProjectCount));
  const chapterRef = useRef<ChapterId>('sky');
  const scrolledRef = useRef(false);
  const workRef = useRef(0);
  const terraceRef = useRef(0);
  const bridgeRef = useRef(0);
  const flagsRef = useRef<SceneFlags>(INITIAL_FLAGS);

  useEffect(() => {
    countRef.current = Math.max(1, filteredProjectCount);
  }, [filteredProjectCount]);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let dirty = true;
    let camP = -1;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let scrollVel = 0;

    const writeCssVars = (st: ArchipelagoTimelineState) => {
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!stage) return;

      if (root) {
        root.style.setProperty('--world-p', st.worldT.toFixed(4));
        root.style.setProperty('--compass-deg', st.compassDeg.toFixed(2));
        root.style.setProperty('--sky-night', st.sky.nightFactor.toFixed(4));
      }

      const s = stage.style;
      // Continuous pointer & wind velocity
      s.setProperty('--ptr-x', ptrX.toFixed(4));
      s.setProperty('--ptr-y', ptrY.toFixed(4));
      s.setProperty('--scroll-v', scrollVel.toFixed(4));
      s.setProperty('--world-t', st.worldT.toFixed(4));

      // Continuous Ghibli Day-to-Night Sky Atmosphere
      s.setProperty('--sky-top', st.sky.topColor);
      s.setProperty('--sky-mid', st.sky.midColor);
      s.setProperty('--sky-bottom', st.sky.bottomColor);
      s.setProperty('--sky-night', st.sky.nightFactor.toFixed(4));
      s.setProperty('--sun-descent', st.sky.sunDescent.toFixed(4));
      s.setProperty('--sun-op', st.sky.sunOpacity.toFixed(4));
      s.setProperty('--dusk-glow', st.sky.duskGlow.toFixed(4));
      s.setProperty('--star-op', st.sky.starOpacity.toFixed(4));

      // Scene 1: Cloud Quay
      s.setProperty('--s1-journal', st.quayJournalOpen.toFixed(4));
      s.setProperty('--s1-launch', st.quayLaunch.toFixed(4));
      s.setProperty('--s1-op', st.quayOpacity.toFixed(4));

      // Scene 2: Hanging Conservatory
      s.setProperty('--s2-enter', st.conservatoryEnter.toFixed(4));
      s.setProperty('--s2-glide', st.conservatoryGlide.toFixed(4));
      s.setProperty('--s2-exit', st.conservatoryExit.toFixed(4));

      // Scene 3: Windmill Terraces
      s.setProperty('--s3-enter', st.terracesEnter.toFixed(4));
      s.setProperty('--s3-pan', st.terracesPan.toFixed(4));
      s.setProperty('--s3-exit', st.terracesExit.toFixed(4));

      // Scene 4: Twilight Lantern Bridge
      s.setProperty('--s4-enter', st.bridgeEnter.toFixed(4));
      s.setProperty('--s4-drift', st.bridgeDrift.toFixed(4));
      s.setProperty('--s4-exit', st.bridgeExit.toFixed(4));

      // Scene 5: Clockwork Scriptorium
      s.setProperty('--s5-enter', st.scriptoriumEnter.toFixed(4));
      s.setProperty('--s5-inspect', st.scriptoriumInspect.toFixed(4));
      s.setProperty('--s5-exit', st.scriptoriumExit.toFixed(4));
      s.setProperty('--swatch-0', st.swatchProgress[0].toFixed(4));
      s.setProperty('--swatch-1', st.swatchProgress[1].toFixed(4));
      s.setProperty('--swatch-2', st.swatchProgress[2].toFixed(4));
      s.setProperty('--swatch-3', st.swatchProgress[3].toFixed(4));

      // Scene 6: Moonlit Observatory Spire
      s.setProperty('--s6-enter', st.spireEnter.toFixed(4));
      s.setProperty('--s6-copy', st.spireCopyReveal.toFixed(4));
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(48, Math.max(8, now - lastTime));
      lastTime = now;

      const vh = window.innerHeight || 900;
      const currScrollY = window.scrollY;
      const deltaY = currScrollY - lastScrollY;
      lastScrollY = currScrollY;

      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const targetP = stickyProgress(rect.top, rect.height, vh);

      camP = camP < 0 ? targetP : dampValue(camP, targetP, dt, 76, 0.00008);
      scrollVel = dampedVelocity(scrollVel, deltaY, dt, 68);
      ptrX = dampValue(ptrX, targetPtrX, dt, 110, 0.003);
      ptrY = dampValue(ptrY, targetPtrY, dt, 110, 0.003);

      const st = evaluateArchipelagoTimeline(camP);
      writeCssVars(st);

      const nextScrolled = currScrollY > 24;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      if (st.activeChapter !== chapterRef.current) {
        chapterRef.current = st.activeChapter;
        setActiveChapter(st.activeChapter);
      }

      const nextWorkIdx = activeItemIndex(st.conservatoryGlide, countRef.current);
      if (nextWorkIdx !== workRef.current) {
        workRef.current = nextWorkIdx;
        setActiveWorkIdx(nextWorkIdx);
      }

      const nextTerraceIdx = activeItemIndex(
        st.terracesPan,
        journey.experience.roles.length,
      );
      if (nextTerraceIdx !== terraceRef.current) {
        terraceRef.current = nextTerraceIdx;
        setActiveTerraceIdx(nextTerraceIdx);
      }

      const nextBridgeIdx = activeItemIndex(st.bridgeDrift, BRIDGE_ITEM_COUNT);
      if (nextBridgeIdx !== bridgeRef.current) {
        bridgeRef.current = nextBridgeIdx;
        setActiveBridgeIdx(nextBridgeIdx);
      }

      const nextFlags: SceneFlags = {
        quayVis: st.quayVisible,
        quayInt: st.quayInteractive,
        conservatoryVis: st.conservatoryVisible,
        conservatoryInt: st.conservatoryInteractive,
        terracesVis: st.terracesVisible,
        terracesInt: st.terracesInteractive,
        bridgeVis: st.bridgeVisible,
        bridgeInt: st.bridgeInteractive,
        scriptoriumVis: st.scriptoriumVisible,
        scriptoriumInt: st.scriptoriumInteractive,
        spireVis: st.spireVisible,
        spireInt: st.spireInteractive,
        headerDark: st.sky.headerDark,
        journalOpen: st.quayJournalOpen > 0.45,
      };

      if (!flagsEqual(nextFlags, flagsRef.current)) {
        flagsRef.current = nextFlags;
        setFlags(nextFlags);
      }

      const camMoving = Math.abs(targetP - camP) > 0.00008;
      const ptrMoving =
        Math.abs(targetPtrX - ptrX) > 0.003 || Math.abs(targetPtrY - ptrY) > 0.003;
      const velSettling = Math.abs(scrollVel) > 0.002;

      if (dirty || camMoving || ptrMoving || velSettling) {
        dirty = false;
        if (camMoving || ptrMoving || velSettling) {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    };

    const schedule = () => {
      dirty = true;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPtrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPtrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      schedule();
    };

    tick(performance.now());
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [enabled, rootRef, trackRef, stageRef]);

  return {
    activeChapter,
    scrolled,
    activeWorkIdx,
    activeTerraceIdx,
    activeBridgeIdx,
    flags,
  };
}
