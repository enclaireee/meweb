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
  easeOutCubic,
  revealProgress,
  stickyProgress,
} from '@/lib/scrollMath';
import { ExperienceValleyPan } from './ExperienceValleyPan';
import { HeroPaperStage } from './HeroPaperStage';
import { LeadershipTerrace } from './LeadershipTerrace';
import { NightOutpostContact } from './NightOutpostContact';
import { ElevationRail, PaperNavBar } from './PaperRibbon';
import { ProjectDossierSheet } from './ProjectDossierSheet';
import { SkillsRidgeStrata } from './SkillsRidgeStrata';
import { WorkDioramaStage } from './WorkDioramaStage';

export function PaperWorldPortfolio({
  lang: initialLang,
  initialProjectId,
}: {
  lang: Lang;
  initialProjectId?: string;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('sky');
  const [scrolled, setScrolled] = useState(false);
  const [scrollFraction, setScrollFraction] = useState(0);
  const [activeGroup, setActiveGroup] = useState<'all' | ProjectGroup>('all');
  const [activeStation, setActiveStation] = useState(0);
  const [openProjectId, setOpenProjectId] = useState<string | null>(
    initialProjectId && getProject(initialProjectId) ? initialProjectId : null,
  );

  const heroRef = useRef<HTMLElement | null>(null);
  const workRef = useRef<HTMLElement | null>(null);
  const expTrackRef = useRef<HTMLDivElement | null>(null);
  const duskRef = useRef<HTMLElement | null>(null);
  const ridgeRef = useRef<HTMLElement | null>(null);
  const nightRef = useRef<HTMLElement | null>(null);

  const activeChapterRef = useRef<ChapterId>('sky');
  const activeStationRef = useRef<number>(0);
  const scrolledRef = useRef<boolean>(false);
  const lastFracRef = useRef<number>(0);

  // Shared 60fps pure-2D rAF scroll & pointer depth choreographer
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let dirty = true;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;

    const updateFrame = () => {
      rafId = 0;
      const vh = window.innerHeight || 900;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const frac = clamp(window.scrollY / maxScroll, 0, 1);

      const nextScrolled = window.scrollY > 36;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      if (Math.abs(frac - lastFracRef.current) > 0.008) {
        lastFracRef.current = frac;
        setScrollFraction(frac);
      }

      // Smooth pointer interpolation on Hero sky cutouts
      if (!reduced && heroRef.current) {
        ptrX += (targetPtrX - ptrX) * 0.1;
        ptrY += (targetPtrY - ptrY) * 0.1;
        heroRef.current.style.setProperty('--ptr-x', ptrX.toFixed(4));
        heroRef.current.style.setProperty('--ptr-y', ptrY.toFixed(4));
      }

      // Chapter 1: Hero multi-plane curtain part
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const heroP = reduced ? 0 : clamp(-rect.top / Math.max(1, rect.height * 0.85), 0, 1);
        heroRef.current.style.setProperty('--hero-p', heroP.toFixed(4));
      }

      // Chapter 2: Selected Work exhibition ledger arrival
      if (workRef.current) {
        const rect = workRef.current.getBoundingClientRect();
        const p = reduced ? 1 : easeOutCubic(revealProgress(rect.top, vh, 1.0, 0.35));
        workRef.current.style.setProperty('--work-p', p.toFixed(4));
      }

      // Chapter 3: Horizontal side-pan valley track (desktop lg+)
      if (expTrackRef.current) {
        const rect = expTrackRef.current.getBoundingClientRect();
        if (rect.height > 0) {
          const vp = stickyProgress(rect.top, rect.height, vh);
          expTrackRef.current.style.setProperty('--valley-p', vp.toFixed(4));
          const station = activeLandmarkIndex(vp, journey.experience.roles.length);
          if (station !== activeStationRef.current) {
            activeStationRef.current = station;
            setActiveStation(station);
          }
        }
      }

      // Chapter 4: Dusk Lantern Monograph gentle rise
      if (duskRef.current) {
        const rect = duskRef.current.getBoundingClientRect();
        const p = reduced ? 1 : easeOutCubic(revealProgress(rect.top, vh, 0.95, 0.25));
        duskRef.current.style.setProperty('--dusk-p', p.toFixed(4));
      }

      // Chapter 5: Cotton Specimen Sheet horizontal strata alignment
      if (ridgeRef.current) {
        const rect = ridgeRef.current.getBoundingClientRect();
        const p = reduced ? 1 : easeOutCubic(revealProgress(rect.top, vh, 0.95, 0.25));
        ridgeRef.current.style.setProperty('--ridge-p', p.toFixed(4));
      }

      // Chapter 6: Night Outpost parallax settle
      if (nightRef.current) {
        const rect = nightRef.current.getBoundingClientRect();
        const p = reduced ? 1 : easeOutCubic(revealProgress(rect.top, vh, 0.98, 0.32));
        nightRef.current.style.setProperty('--night-p', p.toFixed(4));
      }

      // Active chapter highlight across adaptive header & bottom-right folio indicator
      const chapterEls = CHAPTERS.map((ch) => document.getElementById(ch.id));
      const tops = chapterEls.map((el) => (el ? el.getBoundingClientRect().top : 99999));
      const idx = activeChapterIndex(tops, vh);
      const nextChapter = CHAPTERS[idx]?.id ?? 'sky';
      if (nextChapter !== activeChapterRef.current) {
        activeChapterRef.current = nextChapter;
        setActiveChapter(nextChapter);
      }

      const pointerStillMoving =
        !reduced &&
        (Math.abs(targetPtrX - ptrX) > 0.004 || Math.abs(targetPtrY - ptrY) > 0.004);
      if (dirty || pointerStillMoving) {
        dirty = false;
        if (pointerStillMoving) {
          rafId = window.requestAnimationFrame(updateFrame);
        }
      }
    };

    const schedule = () => {
      dirty = true;
      if (!rafId) rafId = window.requestAnimationFrame(updateFrame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== 'mouse') return;
      targetPtrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPtrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      schedule();
    };

    updateFrame();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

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

  const handleJump = useCallback((id: ChapterId) => {
    if (id === 'sky') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectStation = useCallback((index: number) => {
    const track = expTrackRef.current;
    if (!track) return;
    const totalRoles = journey.experience.roles.length;
    const frac = totalRoles <= 1 ? 0 : index / (totalRoles - 1);
    const travel = Math.max(0, track.offsetHeight - window.innerHeight);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: trackTop + travel * frac,
      behavior: 'smooth',
    });
  }, []);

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
    <div className="relative min-h-svh w-full overflow-x-clip">
      <a
        href="#work"
        className="fixed left-4 top-4 z-50 -translate-y-24 border-2 border-[#12212b] bg-[#f4ecdc] px-4 py-2 text-sm font-bold text-[#12212b] transition-transform focus:translate-y-0"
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

      <ElevationRail
        lang={lang}
        activeChapter={activeChapter}
        scrollFraction={scrollFraction}
        onJump={handleJump}
      />

      <main>
        <HeroPaperStage
          lang={lang}
          stageRef={heroRef}
          onExplore={() => handleJump('work')}
        />

        <WorkDioramaStage
          lang={lang}
          stageRef={workRef}
          activeGroup={activeGroup}
          onSelectGroup={setActiveGroup}
          onOpenProject={handleOpenProject}
        />

        <ExperienceValleyPan
          lang={lang}
          trackRef={expTrackRef}
          activeStation={activeStation}
          onSelectStation={handleSelectStation}
          onOpenProject={handleOpenProject}
        />

        <LeadershipTerrace
          lang={lang}
          stageRef={duskRef}
          onOpenProject={handleOpenProject}
        />

        <SkillsRidgeStrata lang={lang} stageRef={ridgeRef} />
      </main>

      <NightOutpostContact
        lang={lang}
        stageRef={nightRef}
        onBackToSky={() => handleJump('sky')}
      />

      <ProjectDossierSheet
        lang={lang}
        project={activeProject}
        onClose={handleCloseProject}
        onNavigate={handleNavigateProject}
      />
    </div>
  );
}
