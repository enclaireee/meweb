'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { journey, projects, ui, type Lang, type Project, type ProjectGroup } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';

export const PROJECT_ART: Record<string, string> = {
  'nest-ui-2026': '/art/proj-nest-ui-2026.webp',
  demandx: '/art/proj-demandx.webp',
  'ot-observability-lab': '/art/proj-ot-observability-lab.webp',
  'teater-musikal-akm': '/art/proj-teater-musikal-akm.webp',
  'ime-ftui-website': '/art/proj-ime-ftui-website.webp',
  'adhd-eeg-game': '/art/proj-adhd-eeg-game.webp',
  'komat-unpar-2025': '/art/proj-komat-unpar-2025.webp',
  'solar-lighting-monitor': '/art/proj-solar-lighting-monitor.webp',
};

// Lead with our two museum-grade cut-paper diorama interiors, then industrial OT & full portfolio
const SHOWCASE_ORDER = [
  'nest-ui-2026',
  'demandx',
  'ot-observability-lab',
  'teater-musikal-akm',
  'ime-ftui-website',
  'adhd-eeg-game',
  'komat-unpar-2025',
  'solar-lighting-monitor',
];

const orderedProjects: Project[] = SHOWCASE_ORDER.map(
  (id) => projects.find((p) => p.id === id)!,
).filter(Boolean);

/**
 * Chapter 2 — Scroll-Tracking Asymmetric Cut-Paper Exhibition Ledger & Interactive Shadowbox Stage.
 * Dynamic interactions beyond passive scrolling:
 * 1. Peripheral deep-pine cut-paper forest wings parallax silently along wide desktop edges.
 * 2. Scrolling down the 8-project ledger automatically cycles the sticky right-side recessed
 *    shadowbox diorama stage (while hover/focus/arrow stepper give instant direct control).
 * 3. Hovering the gallery matboard window drives real inner-recess 2D parallax depth inside
 *    the thick 300gsm bevel frame without ever shifting the outer frame target.
 */
export function WorkDioramaStage({
  lang,
  stageRef,
  activeGroup,
  onSelectGroup,
  onOpenProject,
}: {
  lang: Lang;
  stageRef: RefObject<HTMLElement | null>;
  activeGroup: 'all' | ProjectGroup;
  onSelectGroup: (g: 'all' | ProjectGroup) => void;
  onOpenProject: (id: string) => void;
}) {
  const visible =
    activeGroup === 'all'
      ? orderedProjects
      : orderedProjects.filter((p) => p.group === activeGroup);

  const [selectedId, setSelectedId] = useState<string>(orderedProjects[0]?.id ?? 'nest-ui-2026');
  const manualLockedRef = useRef<boolean>(false);
  const unlockTimerRef = useRef<number | null>(null);
  const rowRefs = useRef<Record<string, HTMLElement | null>>({});
  const stageBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  // Scroll-linked project spotlight on desktop lg+: scrolling through the ledger cycles the shadowbox!
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const handleScrollSync = () => {
      if (window.innerWidth < 1024) return;
      if (manualLockedRef.current) return;

      const sectionTop = stageRef.current?.getBoundingClientRect().top ?? -999;
      if (sectionTop >= -36) {
        const first = visible[0];
        if (first) setSelectedId((prev) => (prev === first.id ? prev : first.id));
        return;
      }

      const targetY = window.innerHeight * 0.34;
      let closestId: string | null = null;
      let closestDist = Number.POSITIVE_INFINITY;

      for (const proj of visible) {
        const el = rowRefs.current[proj.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - targetY);
        if (dist < closestDist && rect.bottom > 100 && rect.top < window.innerHeight - 100) {
          closestDist = dist;
          closestId = proj.id;
        }
      }

      if (closestId) {
        setSelectedId((prev) => (prev === closestId ? prev : closestId));
      }
    };

    window.addEventListener('scroll', handleScrollSync, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSync);
  }, [stageRef, visible]);

  const activeIdx = Math.max(
    0,
    visible.findIndex((p) => p.id === selectedId),
  );
  const activeProject = visible[activeIdx] ?? visible[0] ?? orderedProjects[0]!;
  const activeArt = PROJECT_ART[activeProject.id] ?? '/art/proj-nest-ui-2026.webp';

  const selectManually = (id: string) => {
    manualLockedRef.current = true;
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
    }
    unlockTimerRef.current = window.setTimeout(() => {
      manualLockedRef.current = false;
      unlockTimerRef.current = null;
    }, 900);
    setSelectedId(id);
  };

  const stepProject = (delta: number) => {
    if (visible.length <= 1) return;
    const nextIdx = (activeIdx + delta + visible.length) % visible.length;
    const next = visible[nextIdx];
    if (next) selectManually(next.id);
  };

  // Real physical depth-recess parallax inside the shadowbox window on pointer move
  const handleBoxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !stageBoxRef.current) return;
    const rect = stageBoxRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    stageBoxRef.current.style.setProperty('--box-x', nx.toFixed(3));
    stageBoxRef.current.style.setProperty('--box-y', ny.toFixed(3));
  };

  const handleBoxPointerLeave = () => {
    if (!stageBoxRef.current) return;
    stageBoxRef.current.style.setProperty('--box-x', '0');
    stageBoxRef.current.style.setProperty('--box-y', '0');
  };

  const countByGroup = (key: 'all' | ProjectGroup) =>
    key === 'all'
      ? orderedProjects.length
      : orderedProjects.filter((p) => p.group === key).length;

  const filterTabs: { key: 'all' | ProjectGroup; label: string }[] = [
    { key: 'all', label: ui.projects.all[lang] },
    { key: 'web', label: ui.projects.groups.web[lang] },
    { key: 'data', label: ui.projects.groups.data[lang] },
    { key: 'hardware', label: ui.projects.groups.hardware[lang] },
  ];

  return (
    <section
      id="work"
      ref={stageRef}
      aria-labelledby="work-heading"
      className="relative overflow-x-clip bg-gradient-to-b from-[#223b3f] via-[#1f363a] to-[#1b3135] pb-24 pt-12 sm:pb-32 sm:pt-16"
      style={
        {
          '--work-p': 1,
          '--work-travel': 0,
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply"
      />

      {/* Peripheral Cut-Paper Pine Forest Wings moving at contrasting parallax depths on wide screens */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          src="/art/layer-wing-left.webp"
          alt=""
          width={520}
          height={480}
          unoptimized
          className="paper-shadow-wing absolute -left-24 top-[14%] hidden w-[260px] select-none opacity-35 2xl:block"
          style={{
            transform: 'translate3d(0, calc(var(--work-travel) * -90px), 0)',
            willChange: 'transform',
          }}
        />
        <Image
          src="/art/layer-wing-right.webp"
          alt=""
          width={520}
          height={480}
          unoptimized
          className="paper-shadow-wing absolute -right-24 bottom-[10%] hidden w-[280px] select-none opacity-35 2xl:block"
          style={{
            transform: 'translate3d(0, calc(var(--work-travel) * 110px), 0)',
            willChange: 'transform',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Asymmetric Exhibition Header + Clean Hairline Typographic Filter Tabs */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#f4ecdc]/20 pb-7 md:flex-row md:items-end">
          <div>
            <h2
              id="work-heading"
              className="font-display text-[clamp(2.25rem,4.6vw,3.85rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#f4ecdc]"
            >
              {journey.projectsSection.heading[lang]}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={journey.projectsSection.heading[lang]}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-6"
          >
            {filterTabs.map((tab) => {
              const selected = activeGroup === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectGroup(tab.key)}
                  className={`relative inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-[13.5px] font-semibold transition-colors sm:text-sm ${
                    selected
                      ? 'text-[#f0b36a]'
                      : 'text-[#bed0cd] hover:text-[#f4ecdc]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="tabular-nums text-xs text-[#9eb5b2]">
                    ({countByGroup(tab.key)})
                  </span>
                  {selected && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-1.5 h-[2px] bg-[#f0b36a]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Column Asymmetric Exhibition Split (stable min-height prevents scroll jump when filtering) */}
        <div className="mt-8 grid min-h-[640px] grid-cols-1 items-start gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* LEFT 7 COLS: Full-Title Hairline-Ruled Exhibition Ledger */}
          <div className="divide-y divide-[#f4ecdc]/16 border-b border-[#f4ecdc]/16 lg:col-span-7">
            {visible.map((project, idx) => {
              const isSelected = project.id === activeProject.id;
              const art = PROJECT_ART[project.id] ?? '/art/proj-nest-ui-2026.webp';
              const rowOffset = Math.min(idx, 5) * 7;

              return (
                <article
                  key={project.id}
                  ref={(node) => {
                    rowRefs.current[project.id] = node;
                  }}
                  style={{
                    transform: `translate3d(0, calc((1 - var(--work-p)) * ${12 + rowOffset}px), 0)`,
                    willChange: 'transform',
                  }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => selectManually(project.id)}
                    onFocus={() => selectManually(project.id)}
                    onClick={() => {
                      if (window.innerWidth >= 1024) {
                        onOpenProject(project.id);
                      } else {
                        selectManually(project.id);
                      }
                    }}
                    className="group flex w-full items-baseline justify-between gap-4 py-5 text-left transition-colors sm:py-6"
                  >
                    <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                      <span
                        className={`tabular-nums shrink-0 text-xs font-bold tracking-wider transition-colors ${
                          isSelected ? 'text-[#f0b36a]' : 'text-[#9eb5b2]'
                        }`}
                      >
                        0{idx + 1}
                      </span>

                      <div className="min-w-0">
                        <h3
                          className={`font-display text-lg font-bold leading-snug transition-transform duration-200 sm:text-xl lg:text-[1.45rem] ${
                            isSelected
                              ? 'translate-x-1.5 text-[#fff9ee]'
                              : 'text-[#dce6e4] group-hover:translate-x-1.5 group-hover:text-[#fff9ee]'
                          }`}
                        >
                          {project.title[lang]}
                        </h3>
                        <p className="tabular-nums mt-1.5 text-xs font-medium text-[#b5c9c6] sm:text-sm">
                          {ui.projects.groups[project.group][lang]} · {project.period[lang]}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden
                      className={`shrink-0 text-base transition-transform duration-200 ${
                        isSelected
                          ? 'translate-x-0.5 text-[#f0b36a]'
                          : 'text-[#9eb5b2] group-hover:translate-x-0.5 group-hover:text-[#f0b36a]'
                      }`}
                    >
                      ↗
                    </span>
                  </button>

                  {/* Mobile / Tablet inline recessed shadowbox preview for selected row */}
                  {isSelected && (
                    <div className="pb-6 pl-0 sm:pl-10 lg:hidden">
                      <div className="shadowbox-mat p-2.5 sm:p-3">
                        <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
                          <Image
                            key={`${project.id}-mobile`}
                            src={art}
                            alt={project.title[lang]}
                            width={800}
                            height={560}
                            unoptimized
                            className="shadowbox-plate-enter h-full w-full object-cover"
                          />
                        </div>
                      </div>

                      <p className="mt-4 text-xs font-semibold text-[#f0b36a]">
                        {project.role[lang]}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#e5eeec]">
                        {project.summary[lang]}
                      </p>
                      <p className="mt-3 text-xs font-medium text-[#b5c9c6]">
                        {project.tags.join(' · ')}
                      </p>

                      <button
                        type="button"
                        onClick={() => onOpenProject(project.id)}
                        className="mt-4 inline-flex min-h-11 items-center gap-2 border-b border-[#f0b36a] pb-0.5 text-sm font-bold text-[#f0b36a]"
                      >
                        <span>{ui.projects.inspect[lang]}</span>
                        <ArrowRightIcon className="size-3.5" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* RIGHT 5 COLS (desktop lg+): Sticky Multi-Plane Recessed Shadowbox Stage with Depth Parallax */}
          <div id="work-stage-box" className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
            <div
              ref={stageBoxRef}
              onPointerMove={handleBoxPointerMove}
              onPointerLeave={handleBoxPointerLeave}
              style={
                {
                  '--box-x': 0,
                  '--box-y': 0,
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                onClick={() => onOpenProject(activeProject.id)}
                className="shadowbox-mat group block w-full p-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0b36a]"
                aria-label={`${ui.projects.inspect[lang]}: ${activeProject.title[lang]}`}
              >
                <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
                  {/* Recessed inner diorama shifting smoothly on pointer & scroll inside stationary matboard */}
                  <div
                    className="h-full w-full transition-transform duration-300 ease-out"
                    style={{
                      transform:
                        'scale(1.06) translate3d(calc(var(--box-x) * -10px), calc(var(--box-y) * -7px + var(--work-travel) * -8px), 0)',
                      willChange: 'transform',
                    }}
                  >
                    <Image
                      key={activeProject.id}
                      src={activeArt}
                      alt={activeProject.title[lang]}
                      width={800}
                      height={560}
                      priority
                      unoptimized
                      className="shadowbox-plate-enter h-full w-full object-cover"
                    />
                  </div>
                </div>
              </button>
            </div>

            {/* Plate counter + tactile Prev / Next folio stepper */}
            <div className="mt-4 flex items-center justify-between border-b border-[#f4ecdc]/14 pb-3">
              <p className="text-xs font-semibold tracking-[0.03em] text-[#f0b36a]">
                {activeProject.role[lang]}
              </p>

              <div className="flex items-center gap-3">
                <span className="tabular-nums text-xs font-semibold text-[#bed0cd]">
                  0{activeIdx + 1} / 0{visible.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepProject(-1)}
                    aria-label={ui.projects.prev[lang]}
                    className="inline-flex min-h-9 min-w-9 items-center justify-center border border-[#f4ecdc]/22 text-[#f4ecdc] transition-colors hover:border-[#f0b36a] hover:text-[#f0b36a]"
                  >
                    <ArrowLeftIcon className="size-3.5" />
                  </button>
                  <button
                    id="work-next-btn"
                    type="button"
                    onClick={() => stepProject(1)}
                    aria-label={ui.projects.next[lang]}
                    className="inline-flex min-h-9 min-w-9 items-center justify-center border border-[#f4ecdc]/22 text-[#f4ecdc] transition-colors hover:border-[#f0b36a] hover:text-[#f0b36a]"
                  >
                    <ArrowRightIcon className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[15.5px] leading-[1.68] text-[#ebf3f1]">
                {activeProject.summary[lang]}
              </p>

              <p className="mt-4 border-t border-[#f4ecdc]/16 pt-3.5 text-xs font-medium leading-relaxed text-[#bed0cd]">
                {activeProject.tags.join(' · ')}
              </p>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onOpenProject(activeProject.id)}
                  className="group inline-flex min-h-11 items-center gap-2 border-b-2 border-[#f0b36a] pb-1 text-sm font-bold tracking-[0.02em] text-[#f0b36a] transition-colors hover:border-[#fff5de] hover:text-[#fff5de]"
                >
                  <span>{ui.projects.inspect[lang]}</span>
                  <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
