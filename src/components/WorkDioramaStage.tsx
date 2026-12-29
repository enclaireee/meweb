'use client';

import Image from 'next/image';
import { useState, type RefObject } from 'react';
import { journey, projects, ui, type Lang, type Project, type ProjectGroup } from '@/content';
import { ArrowRightIcon } from './Icons';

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
 * Chapter 2 — Asymmetric Interactive Cut-Paper Exhibition Ledger.
 * Replaces the generic 4x2 boxed card grid with a 12-column editorial exhibition split:
 * Left (7 cols): full-title hairline-ruled catalog rows (zero truncation, zero repeated buttons).
 * Right (5 cols): sticky hero-scale recessed matboard shadowbox stage showing the active
 * project's 800x560 cut-paper diorama, complete untruncated brief, dot-separated stack, and dossier link.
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

  const [hoveredId, setHoveredId] = useState<string>(orderedProjects[0]?.id ?? 'nest-ui-2026');

  const activeProject =
    visible.find((p) => p.id === hoveredId) ?? visible[0] ?? orderedProjects[0]!;
  const activeArt = PROJECT_ART[activeProject.id] ?? '/art/proj-nest-ui-2026.webp';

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
      className="relative bg-gradient-to-b from-[#223b3f] via-[#1f363a] to-[#1b3135] pb-24 pt-12 sm:pb-32 sm:pt-16"
      style={{ '--work-p': 1 } as React.CSSProperties}
    >
      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply"
      />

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
                  className={`relative inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-[13.5px] transition-colors sm:text-sm ${
                    selected
                      ? 'font-bold text-[#f0b36a]'
                      : 'font-medium text-[#bed0cd] hover:text-[#f4ecdc]'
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

        {/* 12-Column Asymmetric Exhibition Split */}
        <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* LEFT 7 COLS: Full-Title Hairline-Ruled Exhibition Ledger */}
          <div className="divide-y divide-[#f4ecdc]/16 border-b border-[#f4ecdc]/16 lg:col-span-7">
            {visible.map((project, idx) => {
              const isSelected = project.id === activeProject.id;
              const art = PROJECT_ART[project.id] ?? '/art/proj-nest-ui-2026.webp';
              const rowOffset = Math.min(idx, 5) * 7;

              return (
                <article
                  key={project.id}
                  style={{
                    transform: `translate3d(0, calc((1 - var(--work-p)) * ${12 + rowOffset}px), 0)`,
                    willChange: 'transform',
                  }}
                >
                  {/* Desktop row: hover/focus updates right-side hero stage, click opens full dossier */}
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredId(project.id)}
                    onFocus={() => setHoveredId(project.id)}
                    onClick={() => {
                      if (window.innerWidth >= 1024) {
                        onOpenProject(project.id);
                      } else {
                        setHoveredId(project.id);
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

                  {/* Mobile / Tablet inline shadowbox preview for the selected row (zero 8-card clutter!) */}
                  {isSelected && (
                    <div className="pb-6 pl-0 sm:pl-10 lg:hidden">
                      <div className="shadowbox-mat p-2.5 sm:p-3">
                        <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
                          <Image
                            src={art}
                            alt={project.title[lang]}
                            width={800}
                            height={560}
                            unoptimized
                            className="h-full w-full object-cover"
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

          {/* RIGHT 5 COLS (desktop lg+): Sticky Gallery-Scale Recessed Cut-Paper Shadowbox Stage */}
          <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
            <button
              type="button"
              onClick={() => onOpenProject(activeProject.id)}
              className="shadowbox-mat group block w-full p-3.5 text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0b36a]"
              aria-label={`${ui.projects.inspect[lang]}: ${activeProject.title[lang]}`}
            >
              <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
                <Image
                  key={activeProject.id}
                  src={activeArt}
                  alt={activeProject.title[lang]}
                  width={800}
                  height={560}
                  priority
                  unoptimized
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <div className="mt-6">
              <p className="text-xs font-semibold tracking-[0.03em] text-[#f0b36a]">
                {activeProject.role[lang]}
              </p>

              <p className="mt-2.5 text-[15.5px] leading-[1.68] text-[#ebf3f1]">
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
