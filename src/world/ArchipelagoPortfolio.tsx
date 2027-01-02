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
  type RoleEntry,
} from '@/content';
import {
  ARCHIPELAGO_TRACK_VH,
  ISLAND_JUMP_PROGRESS,
  JOURNAL_REST_PROGRESS,
  bridgeLanternProgress,
  conservatoryPlateProgress,
  scrollYForProgress,
  terraceWaystoneProgress,
} from '@/engine/cameraTimeline';
import { activeChapterFromTops, clamp } from '@/engine/math';
import { BRIDGE_ITEM_COUNT, useWorldCamera } from '@/engine/useWorldCamera';
import {
  ORDERED_PROJECTS,
  PaperFolioOverlay,
  type FolioPayload,
} from './PaperFolioOverlay';
import { SkyAtmosphere } from './SkyAtmosphere';
import { SkyCompassHeader } from './SkyCompassHeader';
import { CloudQuayScene } from './scenes/CloudQuayScene';
import { ConservatoryScene } from './scenes/ConservatoryScene';
import { LanternBridgeScene } from './scenes/LanternBridgeScene';
import { ObservatorySpireScene } from './scenes/ObservatorySpireScene';
import { ScriptoriumScene } from './scenes/ScriptoriumScene';
import { WindmillTerracesScene } from './scenes/WindmillTerracesScene';

const DARK_PORTRAIT_CHAPTERS = new Set<ChapterId>([
  'work',
  'leadership',
  'skills',
  'contact',
]);

/**
 * Root Orchestrator — The Floating Paper Archipelago.
 *
 * - Desktop (`>= 1024px`, standard motion): One locked `100svh` 2.5D shadowbox
 *   stage (`1400vh` scroll track) with continuous multi-axis camera choreography,
 *   magnetic breathing zones, unified Ghibli day-to-night sky, and whisper-minimal
 *   top Sky-Compass header.
 * - Mobile / Tablet (`< 1024px`) or `prefers-reduced-motion`: Seamless vertical
 *   portrait diorama scenes preserving every sky-island, interactive scene object,
 *   and unfolding cotton paper folio.
 */
export function ArchipelagoPortfolio({
  lang: initialLang,
  initialProjectId,
}: {
  lang: Lang;
  initialProjectId?: string;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [stageMode, setStageMode] = useState<boolean>(false);
  const [portraitChapter, setPortraitChapter] = useState<ChapterId>('sky');
  const [activeGroup, setActiveGroup] = useState<'all' | ProjectGroup>('all');
  const [folio, setFolio] = useState<FolioPayload | null>(() => {
    if (initialProjectId) {
      const p = getProject(initialProjectId);
      if (p) return { kind: 'project', project: p };
    }
    return null;
  });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);

  const filteredProjects =
    activeGroup === 'all'
      ? ORDERED_PROJECTS
      : ORDERED_PROJECTS.filter((p) => p.group === activeGroup);

  // Detect desktop 2.5D stage mode vs portrait diorama / reduced-motion mode
  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const evaluate = () => setStageMode(mqDesktop.matches && !mqReduced.matches);
    evaluate();
    mqDesktop.addEventListener('change', evaluate);
    mqReduced.addEventListener('change', evaluate);
    window.addEventListener('resize', evaluate, { passive: true });
    return () => {
      mqDesktop.removeEventListener('change', evaluate);
      mqReduced.removeEventListener('change', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  // Desktop 2.5D continuous camera loop
  const camera = useWorldCamera({
    enabled: stageMode,
    rootRef,
    trackRef,
    stageRef,
    filteredProjectCount: filteredProjects.length,
  });

  // Portrait mode lightweight scroll observer for compass tape & adaptive header ink
  useEffect(() => {
    if (stageMode) return;
    let rafId = 0;
    const chapterRef = { current: 'sky' as ChapterId };

    const updatePortrait = () => {
      rafId = 0;
      const vh = window.innerHeight || 812;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const frac = clamp(window.scrollY / maxScroll, 0, 1);
      if (rootRef.current) {
        rootRef.current.style.setProperty('--world-p', frac.toFixed(4));
      }
      const tops = CHAPTERS.map((ch) => {
        const el = document.getElementById(ch.id);
        return el ? el.getBoundingClientRect().top : 99999;
      });
      const idx = activeChapterFromTops(tops, vh);
      const next = CHAPTERS[idx]?.id ?? 'sky';
      if (next !== chapterRef.current) {
        chapterRef.current = next;
        setPortraitChapter(next);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updatePortrait);
    };

    updatePortrait();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [stageMode]);

  // Sync browser Back/Forward with project deep links (/[lang]/p/[id])
  useEffect(() => {
    const onPopState = () => {
      const m = window.location.pathname.match(/^\/(en|id)(?:\/p\/([^/]+))?\/?$/);
      if (!m) return;
      const nextLang = m[1] as Lang;
      setLang(nextLang);
      document.documentElement.lang = nextLang;
      if (m[2]) {
        const proj = getProject(m[2]);
        setFolio(proj ? { kind: 'project', project: proj } : null);
      } else {
        setFolio(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const scrollToProgress = useCallback((targetP: number) => {
    const track = trackRef.current;
    if (!track) return;
    const vh = window.innerHeight || 900;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const y = scrollYForProgress(targetP, trackTop, track.offsetHeight, vh);
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const handleJump = useCallback(
    (id: ChapterId) => {
      if (stageMode) {
        scrollToProgress(ISLAND_JUMP_PROGRESS[id]);
        return;
      }
      if (id === 'sky') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [stageMode, scrollToProgress],
  );

  const handleOpenJournal = useCallback(() => {
    if (stageMode) {
      scrollToProgress(JOURNAL_REST_PROGRESS);
    } else {
      setFolio({ kind: 'about' });
    }
  }, [stageMode, scrollToProgress]);

  const handleSelectGroup = useCallback(
    (g: 'all' | ProjectGroup) => {
      setActiveGroup(g);
      if (stageMode) {
        const nextCount =
          g === 'all'
            ? ORDERED_PROJECTS.length
            : ORDERED_PROJECTS.filter((p) => p.group === g).length;
        scrollToProgress(conservatoryPlateProgress(0, nextCount));
      }
    },
    [stageMode, scrollToProgress],
  );

  const handleSelectPlate = useCallback(
    (idx: number) => {
      scrollToProgress(conservatoryPlateProgress(idx, filteredProjects.length));
    },
    [filteredProjects.length, scrollToProgress],
  );

  const handleSelectTerrace = useCallback(
    (idx: number) => {
      scrollToProgress(terraceWaystoneProgress(idx, journey.experience.roles.length));
    },
    [scrollToProgress],
  );

  const handleSelectBridgeItem = useCallback(
    (idx: number) => {
      scrollToProgress(bridgeLanternProgress(idx, BRIDGE_ITEM_COUNT));
    },
    [scrollToProgress],
  );

  const handleSwitchLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      setLang(next);
      document.documentElement.lang = next;
      const nextPath =
        folio?.kind === 'project' ? `/${next}/p/${folio.project.id}` : `/${next}`;
      window.history.replaceState(null, '', nextPath);
    },
    [lang, folio],
  );

  const handleOpenProject = useCallback(
    (id: string) => {
      const proj = getProject(id);
      if (!proj) return;
      setFolio({ kind: 'project', project: proj });
      window.history.pushState(null, '', `/${lang}/p/${id}`);
    },
    [lang],
  );

  const handleNavigateProject = useCallback(
    (id: string) => {
      const proj = getProject(id);
      if (!proj) return;
      setFolio({ kind: 'project', project: proj });
      window.history.replaceState(null, '', `/${lang}/p/${id}`);
    },
    [lang],
  );

  const handleCloseFolio = useCallback(() => {
    const wasProject = folio?.kind === 'project';
    setFolio(null);
    if (wasProject) {
      window.history.pushState(null, '', `/${lang}`);
    }
  }, [folio, lang]);

  const handleInspectExperience = useCallback((role: RoleEntry, index: number) => {
    setFolio({ kind: 'experience', role, index });
  }, []);

  const handleInspectLeadership = useCallback((role: RoleEntry, index: number) => {
    setFolio({ kind: 'leadership', role, index });
  }, []);

  const handleInspectAwards = useCallback(() => {
    setFolio({ kind: 'awards' });
  }, []);

  const activeChapter = stageMode ? camera.activeChapter : portraitChapter;
  const headerDark = stageMode
    ? camera.flags.headerDark
    : DARK_PORTRAIT_CHAPTERS.has(portraitChapter);

  return (
    <div
      ref={rootRef}
      className="relative min-h-svh w-full overflow-x-clip"
      style={{ '--world-p': 0 } as React.CSSProperties}
    >
      <a
        href="#work"
        onClick={(e) => {
          if (stageMode) {
            e.preventDefault();
            handleJump('work');
          }
        }}
        className="fixed left-4 top-4 z-[60] -translate-y-24 border-2 border-[#12212b] bg-[#f6efe0] px-4 py-2 text-sm font-bold text-[#12212b] transition-transform focus:translate-y-0"
      >
        {ui.nav.skip[lang]}
      </a>

      <SkyCompassHeader
        lang={lang}
        activeChapter={activeChapter}
        darkTone={headerDark}
        onJump={handleJump}
        onSwitchLang={handleSwitchLang}
      />

      {stageMode ? (
        /* DESKTOP 2.5D FLOATING PAPER ARCHIPELAGO STAGE */
        <div
          ref={trackRef}
          className="relative w-full"
          style={{ height: `${ARCHIPELAGO_TRACK_VH}vh` }}
        >
          <main
            ref={stageRef}
            id="archipelago-viewport"
            className="arch-viewport-stage sticky top-0 h-svh w-full overflow-hidden bg-[#639cbe]"
            style={
              {
                '--ptr-x': 0,
                '--ptr-y': 0,
                '--scroll-v': 0,
                '--world-t': 0,
                '--sky-top': '#639cbe',
                '--sky-mid': '#89b9cf',
                '--sky-bottom': '#d7e6e4',
                '--sky-night': 0,
                '--sun-descent': 0,
                '--sun-op': 1,
                '--dusk-glow': 0,
                '--star-op': 0,
                '--s1-journal': 0,
                '--s1-launch': 0,
                '--s1-op': 1,
                '--s2-enter': 0,
                '--s2-glide': 0,
                '--s2-exit': 0,
                '--s3-enter': 0,
                '--s3-pan': 0,
                '--s3-exit': 0,
                '--s4-enter': 0,
                '--s4-drift': 0,
                '--s4-exit': 0,
                '--s5-enter': 0,
                '--s5-inspect': 0,
                '--s5-exit': 0,
                '--swatch-0': 0.85,
                '--swatch-1': 0,
                '--swatch-2': 0,
                '--swatch-3': 0,
                '--s6-enter': 0,
                '--s6-copy': 0,
              } as React.CSSProperties
            }
          >
            {/* Unified Continuous Ghibli Day-to-Night Sky Atmosphere */}
            <SkyAtmosphere />

            {/* 3D Camera Rig (preserve-3d, zero overflow:hidden so depth never flattens) */}
            <div
              className="arch-preserve-3d relative h-full w-full"
              style={{
                transform:
                  'rotateX(calc(var(--ptr-y, 0) * -1.4deg)) rotateY(calc(var(--ptr-x, 0) * 1.8deg))',
                willChange: 'transform',
              }}
            >
              <CloudQuayScene
                lang={lang}
                layout="stage"
                visible={camera.flags.quayVis}
                interactive={camera.flags.quayInt}
                journalOpen={camera.flags.journalOpen}
                onOpenJournal={handleOpenJournal}
                onExploreWork={() => handleJump('work')}
              />

              <ConservatoryScene
                lang={lang}
                layout="stage"
                visible={camera.flags.conservatoryVis}
                interactive={camera.flags.conservatoryInt}
                activeGroup={activeGroup}
                activeIndex={camera.activeWorkIdx}
                onSelectGroup={handleSelectGroup}
                onSelectPlate={handleSelectPlate}
                onOpenProject={handleOpenProject}
              />

              <WindmillTerracesScene
                lang={lang}
                layout="stage"
                visible={camera.flags.terracesVis}
                interactive={camera.flags.terracesInt}
                activeIndex={camera.activeTerraceIdx}
                onSelectTerrace={handleSelectTerrace}
                onInspectRole={handleInspectExperience}
              />

              <LanternBridgeScene
                lang={lang}
                layout="stage"
                visible={camera.flags.bridgeVis}
                interactive={camera.flags.bridgeInt}
                activeIndex={camera.activeBridgeIdx}
                onSelectItem={handleSelectBridgeItem}
                onInspectRole={handleInspectLeadership}
                onInspectAwards={handleInspectAwards}
              />

              <ScriptoriumScene
                lang={lang}
                layout="stage"
                visible={camera.flags.scriptoriumVis}
                interactive={camera.flags.scriptoriumInt}
              />

              <ObservatorySpireScene
                lang={lang}
                layout="stage"
                visible={camera.flags.spireVis}
                interactive={camera.flags.spireInt}
                onReturnToQuay={() => handleJump('sky')}
              />
            </div>
          </main>
        </div>
      ) : (
        /* PORTRAIT DIORAMA SCENES (MOBILE / TABLET / REDUCED MOTION) */
        <div className="bg-gradient-to-b from-[#639cbe] via-[#89b9cf] to-[#0a1424]">
          <main>
            <CloudQuayScene
              lang={lang}
              layout="portrait"
              onOpenJournal={handleOpenJournal}
              onExploreWork={() => handleJump('work')}
            />

            <ConservatoryScene
              lang={lang}
              layout="portrait"
              activeGroup={activeGroup}
              activeIndex={0}
              onSelectGroup={handleSelectGroup}
              onSelectPlate={handleSelectPlate}
              onOpenProject={handleOpenProject}
            />

            <WindmillTerracesScene
              lang={lang}
              layout="portrait"
              activeIndex={0}
              onSelectTerrace={handleSelectTerrace}
              onInspectRole={handleInspectExperience}
            />

            <LanternBridgeScene
              lang={lang}
              layout="portrait"
              activeIndex={0}
              onSelectItem={handleSelectBridgeItem}
              onInspectRole={handleInspectLeadership}
              onInspectAwards={handleInspectAwards}
            />

            <ScriptoriumScene lang={lang} layout="portrait" />
          </main>

          <ObservatorySpireScene
            lang={lang}
            layout="portrait"
            onReturnToQuay={() => handleJump('sky')}
          />
        </div>
      )}

      <PaperFolioOverlay
        lang={lang}
        folio={folio}
        onClose={handleCloseFolio}
        onNavigateProject={handleNavigateProject}
        onOpenProject={handleOpenProject}
      />
    </div>
  );
}
