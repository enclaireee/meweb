'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CHAPTERS,
  getProject,
  journey,
  ui,
  type ChapterId,
  type Lang,
  type ProjectGroup,
} from '@/content';
import {
  activeChapterIndex,
  activeLandmarkIndex,
  clamp,
  dampedVelocity,
  stickyProgress,
} from '@/lib/scrollMath';
import {
  ACT_JUMP_PROGRESS,
  WORLD_TRACK_VH,
  dampCameraProgress,
  duskPlaybillProgress,
  evaluateWorldTimeline,
  scrollYForProgress,
  valleyStationProgress,
  workPlateProgress,
} from '@/lib/worldTimeline';
import {
  AboutCottonLayer,
  ExperienceValleyFlow,
  ValleyCanyonLayer,
} from './ExperienceValleyPan';
import { HeroPaperStage } from './HeroPaperStage';
import { DUSK_PLAYBILL_COUNT, LeadershipTerrace } from './LeadershipTerrace';
import { MobileChapterDock } from './MobileChapterDock';
import { NightOutpostContact } from './NightOutpostContact';
import { PaperNavBar } from './PaperRibbon';
import { ProjectDossierSheet } from './ProjectDossierSheet';
import { SkillsRidgeStrata } from './SkillsRidgeStrata';
import { ORDERED_PROJECTS, WorkDioramaStage } from './WorkDioramaStage';

interface ActFlags {
  heroVis: boolean;
  heroInt: boolean;
  workVis: boolean;
  workInt: boolean;
  aboutVis: boolean;
  aboutInt: boolean;
  valleyVis: boolean;
  valleyInt: boolean;
  duskVis: boolean;
  duskInt: boolean;
  skillsVis: boolean;
  skillsInt: boolean;
  nightVis: boolean;
  nightInt: boolean;
}

const INITIAL_FLAGS: ActFlags = {
  heroVis: true,
  heroInt: true,
  workVis: false,
  workInt: false,
  aboutVis: false,
  aboutInt: false,
  valleyVis: false,
  valleyInt: false,
  duskVis: false,
  duskInt: false,
  skillsVis: false,
  skillsInt: false,
  nightVis: false,
  nightInt: false,
};

function flagsEqual(a: ActFlags, b: ActFlags): boolean {
  return (
    a.heroVis === b.heroVis &&
    a.heroInt === b.heroInt &&
    a.workVis === b.workVis &&
    a.workInt === b.workInt &&
    a.aboutVis === b.aboutVis &&
    a.aboutInt === b.aboutInt &&
    a.valleyVis === b.valleyVis &&
    a.valleyInt === b.valleyInt &&
    a.duskVis === b.duskVis &&
    a.duskInt === b.duskInt &&
    a.skillsVis === b.skillsVis &&
    a.skillsInt === b.skillsInt &&
    a.nightVis === b.nightVis &&
    a.nightInt === b.nightInt
  );
}

/**
 * Unified Continuous 100svh Cut-Paper World Orchestrator.
 *
 * - On desktop (`>= 1024px`) with standard motion: drives all 6 acts & 5 causal
 *   physical paper transitions inside ONE locked `100svh` theater via a silky
 *   camera-damped 60fps CSS-variable choreographer (at most 2 acts composited at once,
 *   settling cleanly to 0% idle GPU).
 * - On mobile / tablet (`< 1024px`) or `prefers-reduced-motion: reduce`: automatically
 *   switches to a crisp, zero-scroll-trap vertical cut-paper showcase preserving every
 *   crafted visual asset, bilingual toggle, and interactive project dossier.
 */
export function PaperWorldPortfolio({
  lang: initialLang,
  initialProjectId,
}: {
  lang: Lang;
  initialProjectId?: string;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [cinemaMode, setCinemaMode] = useState<boolean>(false);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('sky');
  const [scrolled, setScrolled] = useState(false);
  const [activeGroup, setActiveGroup] = useState<'all' | ProjectGroup>('all');
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [activeStation, setActiveStation] = useState(0);
  const [activeDuskIdx, setActiveDuskIdx] = useState(0);
  const [flags, setFlags] = useState<ActFlags>(INITIAL_FLAGS);
  const [openProjectId, setOpenProjectId] = useState<string | null>(
    initialProjectId && getProject(initialProjectId) ? initialProjectId : null,
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeChapterRef = useRef<ChapterId>('sky');
  const scrolledRef = useRef<boolean>(false);
  const activeWorkRef = useRef<number>(0);
  const activeStationRef = useRef<number>(0);
  const activeDuskRef = useRef<number>(0);
  const flagsRef = useRef<ActFlags>(INITIAL_FLAGS);
  const filteredCountRef = useRef<number>(ORDERED_PROJECTS.length);

  const filteredProjects =
    activeGroup === 'all'
      ? ORDERED_PROJECTS
      : ORDERED_PROJECTS.filter((p) => p.group === activeGroup);

  useEffect(() => {
    filteredCountRef.current = Math.max(1, filteredProjects.length);
  }, [filteredProjects.length]);

  // Mobile-first mode detection: flow by default, progressively upgrade to 100svh cinema on lg+ with standard motion
  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const evaluateMode = () => {
      const nextCinema = mqDesktop.matches && !mqReduced.matches;
      setCinemaMode(nextCinema);
    };
    evaluateMode();
    mqDesktop.addEventListener('change', evaluateMode);
    mqReduced.addEventListener('change', evaluateMode);
    window.addEventListener('resize', evaluateMode, { passive: true });
    return () => {
      mqDesktop.removeEventListener('change', evaluateMode);
      mqReduced.removeEventListener('change', evaluateMode);
      window.removeEventListener('resize', evaluateMode);
    };
  }, []);

  // DESKTOP CINEMA MODE: Single 60fps silky camera-damped multiplane world loop
  useEffect(() => {
    if (!cinemaMode) return;

    let rafId = 0;
    let dirty = true;
    let camP = -1; // Initialize to exact targetP on first frame (0ms jump on reload!)
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let scrollVel = 0;

    const applyTimeline = (now: number) => {
      rafId = 0;
      const dt = Math.min(48, Math.max(8, now - lastTime));
      lastTime = now;

      const vh = window.innerHeight || 900;
      const currScrollY = window.scrollY;
      const deltaY = currScrollY - lastScrollY;
      lastScrollY = currScrollY;

      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;

      const rect = track.getBoundingClientRect();
      const targetP = stickyProgress(rect.top, rect.height, vh);

      if (camP < 0) {
        camP = targetP;
      } else {
        camP = dampCameraProgress(camP, targetP, dt, 72);
      }

      scrollVel = dampedVelocity(scrollVel, deltaY, dt, 64);

      ptrX += (targetPtrX - ptrX) * 0.1;
      ptrY += (targetPtrY - ptrY) * 0.1;

      const st = evaluateWorldTimeline(camP);

      // Update top progress thread on root
      if (rootRef.current) {
        rootRef.current.style.setProperty('--world-p', camP.toFixed(4));
      }

      // Write all GPU custom properties directly onto the single stage container (zero React re-renders!)
      const s = stage.style;
      s.setProperty('--ptr-x', ptrX.toFixed(4));
      s.setProperty('--ptr-y', ptrY.toFixed(4));
      s.setProperty('--scroll-v', scrollVel.toFixed(4));

      s.setProperty('--hero-zoom', st.heroZoom.toFixed(4));
      s.setProperty('--hero-fade', st.heroTitleFade.toFixed(4));
      s.setProperty('--hero-mtn-clear', st.heroMountainsClear.toFixed(4));
      s.setProperty('--hero-portal', st.heroPortalOpen.toFixed(4));
      s.setProperty('--hero-op', st.heroOpacity.toFixed(4));

      s.setProperty('--work-enter', st.workEnter.toFixed(4));
      s.setProperty('--work-scroll', st.workScroll.toFixed(4));
      s.setProperty('--work-exit', st.workExit.toFixed(4));

      s.setProperty('--about-enter', st.aboutEnter.toFixed(4));
      s.setProperty('--about-fade', st.aboutCopyFade.toFixed(4));
      s.setProperty('--about-drop', st.aboutDrop.toFixed(4));
      s.setProperty('--about-op', st.aboutOpacity.toFixed(4));

      s.setProperty('--valley-reveal', st.valleyReveal.toFixed(4));
      s.setProperty('--valley-pan', st.valleyPan.toFixed(4));
      s.setProperty('--plinth-in', st.plinthCopyEnter.toFixed(4));
      s.setProperty('--dusk-morph', st.duskMorph.toFixed(4));

      s.setProperty('--dusk-enter', st.duskEnter.toFixed(4));
      s.setProperty('--dusk-scroll', st.duskScroll.toFixed(4));
      s.setProperty('--dusk-exit', st.duskExit.toFixed(4));

      s.setProperty('--skills-enter', st.skillsEnter.toFixed(4));
      s.setProperty('--sheet-0', st.sheetProgress[0].toFixed(4));
      s.setProperty('--sheet-1', st.sheetProgress[1].toFixed(4));
      s.setProperty('--sheet-2', st.sheetProgress[2].toFixed(4));
      s.setProperty('--sheet-3', st.sheetProgress[3].toFixed(4));
      s.setProperty('--shoji-fade', st.shojiCopyFade.toFixed(4));
      s.setProperty('--shoji-split', st.shojiSplit.toFixed(4));

      s.setProperty('--night-reveal', st.nightReveal.toFixed(4));
      s.setProperty('--night-copy', st.nightCopyReveal.toFixed(4));

      // Discrete semantic updates (only fire when crossing thresholds!)
      const nextScrolled = currScrollY > 28;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      if (st.activeChapter !== activeChapterRef.current) {
        activeChapterRef.current = st.activeChapter;
        setActiveChapter(st.activeChapter);
      }

      const workIdx = activeLandmarkIndex(st.workScroll, filteredCountRef.current);
      if (workIdx !== activeWorkRef.current) {
        activeWorkRef.current = workIdx;
        setActiveWorkIdx(workIdx);
      }

      const stationIdx = activeLandmarkIndex(st.valleyPan, journey.experience.roles.length);
      if (stationIdx !== activeStationRef.current) {
        activeStationRef.current = stationIdx;
        setActiveStation(stationIdx);
      }

      const duskIdx = activeLandmarkIndex(st.duskScroll, DUSK_PLAYBILL_COUNT);
      if (duskIdx !== activeDuskRef.current) {
        activeDuskRef.current = duskIdx;
        setActiveDuskIdx(duskIdx);
      }

      const nextFlags: ActFlags = {
        heroVis: st.heroVisible,
        heroInt: st.heroVisible && st.heroOpacity > 0.45 && st.heroPortalOpen < 0.55,
        workVis: st.workVisible,
        workInt: st.workVisible && st.workEnter > 0.55 && st.workExit < 0.45,
        aboutVis: st.aboutVisible,
        aboutInt: st.aboutVisible && st.aboutEnter > 0.65 && st.aboutDrop < 0.35,
        valleyVis: st.valleyVisible,
        valleyInt: st.valleyVisible && st.valleyReveal > 0.65 && st.duskMorph < 0.45,
        duskVis: st.duskVisible,
        duskInt: st.duskVisible && st.duskEnter > 0.65 && st.duskExit < 0.45,
        skillsVis: st.skillsVisible,
        skillsInt: st.skillsVisible && st.skillsEnter > 0.65 && st.shojiCopyFade < 0.45,
        nightVis: st.nightVisible,
        nightInt: st.nightVisible && st.nightReveal > 0.55,
      };

      if (!flagsEqual(nextFlags, flagsRef.current)) {
        flagsRef.current = nextFlags;
        setFlags(nextFlags);
      }

      const camStillMoving = Math.abs(targetP - camP) > 0.00008;
      const ptrStillMoving =
        Math.abs(targetPtrX - ptrX) > 0.004 || Math.abs(targetPtrY - ptrY) > 0.004;
      const velStillSettling = Math.abs(scrollVel) > 0.003;

      if (dirty || camStillMoving || ptrStillMoving || velStillSettling) {
        dirty = false;
        if (camStillMoving || ptrStillMoving || velStillSettling) {
          rafId = window.requestAnimationFrame(applyTimeline);
        }
      }
    };

    const schedule = () => {
      dirty = true;
      if (!rafId) rafId = window.requestAnimationFrame(applyTimeline);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPtrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPtrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      schedule();
    };

    applyTimeline(performance.now());
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [cinemaMode]);

  // MOBILE / REDUCED-MOTION FLOW MODE: lightweight scroll observer for adaptive header, dock & subtle depth parallax
  useEffect(() => {
    if (cinemaMode) return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const updateFlow = () => {
      rafId = 0;
      const vh = window.innerHeight || 812;
      const currY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const frac = clamp(currY / maxScroll, 0, 1);

      if (rootRef.current) {
        rootRef.current.style.setProperty('--world-p', frac.toFixed(4));

        if (mqReduced.matches) {
          rootRef.current.style.setProperty('--m-hero-p', '0');
          rootRef.current.style.setProperty('--m-night-p', '1');
        } else {
          const heroP = clamp(currY / Math.max(1, vh * 0.85), 0, 1);
          rootRef.current.style.setProperty('--m-hero-p', heroP.toFixed(4));

          const contactEl = document.getElementById('contact');
          if (contactEl) {
            const cTop = contactEl.getBoundingClientRect().top;
            const nightP = clamp((vh * 1.05 - cTop) / Math.max(1, vh * 0.65), 0, 1);
            rootRef.current.style.setProperty('--m-night-p', nightP.toFixed(4));
          }
        }
      }

      const nextScrolled = currY > 28;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      const chapterEls = CHAPTERS.map((ch) => document.getElementById(ch.id));
      const tops = chapterEls.map((el) => (el ? el.getBoundingClientRect().top : 99999));
      const idx = activeChapterIndex(tops, vh);
      const nextChapter = CHAPTERS[idx]?.id ?? 'sky';
      if (nextChapter !== activeChapterRef.current) {
        activeChapterRef.current = nextChapter;
        setActiveChapter(nextChapter);
      }
    };

    const scheduleFlow = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateFlow);
    };

    updateFlow();
    window.addEventListener('scroll', scheduleFlow, { passive: true });
    window.addEventListener('resize', scheduleFlow, { passive: true });
    mqReduced.addEventListener('change', scheduleFlow);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleFlow);
      window.removeEventListener('resize', scheduleFlow);
      mqReduced.removeEventListener('change', scheduleFlow);
    };
  }, [cinemaMode]);

  // Sync browser Back/Forward with project deep links (/[lang]/p/[id])
  useEffect(() => {
    const onPopState = () => {
      const m = window.location.pathname.match(/^\/(en|id)(?:\/p\/([^/]+))?\/?$/);
      if (!m) return;
      const nextLang = m[1] as Lang;
      setLang(nextLang);
      document.documentElement.lang = nextLang;
      setOpenProjectId(m[2] && getProject(m[2]) ? m[2] : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const scrollToWorldProgress = useCallback((targetP: number) => {
    const track = trackRef.current;
    if (!track) return;
    const vh = window.innerHeight || 900;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const y = scrollYForProgress(targetP, trackTop, track.offsetHeight, vh);
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const handleJump = useCallback(
    (id: ChapterId) => {
      if (cinemaMode) {
        scrollToWorldProgress(ACT_JUMP_PROGRESS[id]);
        return;
      }
      if (id === 'sky') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const targetEl =
        id === 'experience'
          ? document.getElementById('experience-valley') ?? document.getElementById(id)
          : document.getElementById(id);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [cinemaMode, scrollToWorldProgress],
  );

  const handleSelectWorkGroup = useCallback(
    (g: 'all' | ProjectGroup) => {
      setActiveGroup(g);
      activeWorkRef.current = 0;
      setActiveWorkIdx(0);
      if (cinemaMode) {
        const nextCount =
          g === 'all'
            ? ORDERED_PROJECTS.length
            : ORDERED_PROJECTS.filter((p) => p.group === g).length;
        filteredCountRef.current = Math.max(1, nextCount);
        scrollToWorldProgress(workPlateProgress(0, nextCount));
      }
    },
    [cinemaMode, scrollToWorldProgress],
  );

  const handleSelectWorkPlate = useCallback(
    (index: number) => {
      const count = filteredCountRef.current;
      scrollToWorldProgress(workPlateProgress(index, count));
    },
    [scrollToWorldProgress],
  );

  const handleSelectStation = useCallback(
    (index: number) => {
      scrollToWorldProgress(valleyStationProgress(index, journey.experience.roles.length));
    },
    [scrollToWorldProgress],
  );

  const handleSelectDuskPlaybill = useCallback(
    (index: number) => {
      scrollToWorldProgress(duskPlaybillProgress(index, DUSK_PLAYBILL_COUNT));
    },
    [scrollToWorldProgress],
  );

  const handleSwitchLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      setLang(next);
      document.documentElement.lang = next;
      const nextPath = openProjectId ? `/${next}/p/${openProjectId}` : `/${next}`;
      window.history.replaceState(null, '', nextPath);
    },
    [lang, openProjectId],
  );

  const handleOpenProject = useCallback(
    (id: string) => {
      if (!getProject(id)) return;
      setOpenProjectId(id);
      window.history.pushState(null, '', `/${lang}/p/${id}`);
    },
    [lang],
  );

  const handleNavigateProject = useCallback(
    (id: string) => {
      if (!getProject(id)) return;
      setOpenProjectId(id);
      window.history.replaceState(null, '', `/${lang}/p/${id}`);
    },
    [lang],
  );

  const handleCloseProject = useCallback(() => {
    setOpenProjectId(null);
    window.history.pushState(null, '', `/${lang}`);
  }, [lang]);

  const activeProject = openProjectId ? getProject(openProjectId) ?? null : null;

  return (
    <div
      ref={rootRef}
      className="relative min-h-svh w-full overflow-x-clip"
      style={
        {
          '--world-p': 0,
          '--m-hero-p': 0,
          '--m-night-p': 1,
        } as React.CSSProperties
      }
    >
      <a
        href="#work"
        onClick={(e) => {
          if (cinemaMode) {
            e.preventDefault();
            handleJump('work');
          }
        }}
        className="fixed left-4 top-4 z-[60] -translate-y-24 border-2 border-[#12212b] bg-[#f4ecdc] px-4 py-2 text-sm font-bold text-[#12212b] transition-transform focus:translate-y-0"
      >
        {ui.nav.skip[lang]}
      </a>

      <PaperNavBar
        lang={lang}
        activeChapter={activeChapter}
        scrolled={scrolled}
        onJump={handleJump}
        onSwitchLang={handleSwitchLang}
      />

      {cinemaMode ? (
        /* DESKTOP CONTINUOUS 100SVH PAPER-CUT WORLD: ZERO NORMAL WEBPAGE SECTIONS! */
        <div
          ref={trackRef}
          className="relative w-full"
          style={{ height: `${WORLD_TRACK_VH}vh` }}
        >
          <main
            ref={stageRef}
            className="sticky top-0 h-svh w-full overflow-hidden bg-[#1b3135]"
            style={
              {
                '--ptr-x': 0,
                '--ptr-y': 0,
                '--scroll-v': 0,
                '--hero-zoom': 0,
                '--hero-fade': 0,
                '--hero-mtn-clear': 0,
                '--hero-portal': 0,
                '--hero-op': 1,
                '--work-enter': 0,
                '--work-scroll': 0,
                '--work-exit': 0,
                '--about-enter': 0,
                '--about-fade': 0,
                '--about-drop': 0,
                '--valley-reveal': 0,
                '--valley-pan': 0,
                '--plinth-in': 0,
                '--dusk-morph': 0,
                '--dusk-enter': 0,
                '--dusk-scroll': 0,
                '--dusk-exit': 0,
                '--skills-enter': 0,
                '--sheet-0': 0.88,
                '--sheet-1': 0,
                '--sheet-2': 0,
                '--sheet-3': 0,
                '--shoji-fade': 0,
                '--shoji-split': 0,
                '--night-reveal': 0,
              } as React.CSSProperties
            }
          >
            {/* Act 1 (z-35): Sunlit Overlook -> Parts open through pine portal into Act 2 */}
            <HeroPaperStage
              lang={lang}
              mode="stage"
              visible={flags.heroVis}
              interactive={flags.heroInt}
              onExplore={() => handleJump('work')}
            />

            {/* Act 2 (z-20): Hollow Exhibition Chamber — Kamishibai Sliding Shadowbox Gallery */}
            <WorkDioramaStage
              lang={lang}
              mode="stage"
              visible={flags.workVis}
              interactive={flags.workInt}
              activeGroup={activeGroup}
              activeIndex={activeWorkIdx}
              onSelectGroup={handleSelectWorkGroup}
              onSelectPlate={handleSelectWorkPlate}
              onOpenProject={handleOpenProject}
            />

            {/* Act 3A (z-30): Deckled Cotton About Folio -> Rises over Work, then drops into Valley Plinth */}
            <AboutCottonLayer
              lang={lang}
              visible={flags.aboutVis}
              interactive={flags.aboutInt}
            />

            {/* Act 3B (z-20): 6-Plane Sunlit Canyon Dolly -> Live Day-to-Dusk Sky Morph into Act 4 */}
            <ValleyCanyonLayer
              lang={lang}
              visible={flags.valleyVis}
              interactive={flags.valleyInt}
              activeStation={activeStation}
              onSelectStation={handleSelectStation}
              onOpenProject={handleOpenProject}
            />

            {/* Act 4 (z-30): Dusk Lantern Pavilion -> Eaves, Swinging Lanterns & 5 Twilight Playbills */}
            <LeadershipTerrace
              lang={lang}
              mode="stage"
              visible={flags.duskVis}
              interactive={flags.duskInt}
              activeIndex={activeDuskIdx}
              onSelectPlaybill={handleSelectDuskPlaybill}
              onOpenProject={handleOpenProject}
            />

            {/* Act 5 (z-40): Papermaker's Swatch Studio -> Double-Leaf Torn Shoji Cotton Screen Parting */}
            <SkillsRidgeStrata
              lang={lang}
              mode="stage"
              visible={flags.skillsVis}
              interactive={flags.skillsInt}
            />

            {/* Act 6 (z-25): Starlit Night Observatory & Moonrise Contact Finale */}
            <NightOutpostContact
              lang={lang}
              mode="stage"
              visible={flags.nightVis}
              interactive={flags.nightInt}
              onBackToSky={() => handleJump('sky')}
            />
          </main>
        </div>
      ) : (
        /* MOBILE / TABLET / REDUCED-MOTION: MOBILE-FIRST HANDHELD CUT-PAPER THEATER */
        <>
          <main>
            <HeroPaperStage
              lang={lang}
              mode="flow"
              onExplore={() => handleJump('work')}
            />

            <WorkDioramaStage
              lang={lang}
              mode="flow"
              activeGroup={activeGroup}
              activeIndex={activeWorkIdx}
              onSelectGroup={handleSelectWorkGroup}
              onSelectPlate={handleSelectWorkPlate}
              onOpenProject={handleOpenProject}
            />

            <ExperienceValleyFlow
              lang={lang}
              onOpenProject={handleOpenProject}
            />

            <LeadershipTerrace
              lang={lang}
              mode="flow"
              onOpenProject={handleOpenProject}
            />

            <SkillsRidgeStrata lang={lang} mode="flow" />
          </main>

          <NightOutpostContact
            lang={lang}
            mode="flow"
            onBackToSky={() => handleJump('sky')}
          />

          <MobileChapterDock
            lang={lang}
            activeChapter={activeChapter}
            onJump={handleJump}
          />
        </>
      )}

      <ProjectDossierSheet
        lang={lang}
        project={activeProject}
        onClose={handleCloseProject}
        onNavigate={handleNavigateProject}
      />
    </div>
  );
}
