'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { journey, projects, ui, type Lang, type Project, type ProjectGroup } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';
import { CavernBotanicalCornerSvg, PaperMotesField } from './KineticPaperAccents';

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

export const ORDERED_PROJECTS: Project[] = SHOWCASE_ORDER.map(
  (id) => projects.find((p) => p.id === id)!,
).filter(Boolean);

/**
 * Act 2 — The Hollow Mountain Exhibition Chamber (Full-World Kamishibai Paper Gallery).
 *
 * Replaces normal vertical project lists with a real sliding cut-paper Kamishibai
 * shadowbox stage nested inside the deep pine cavern:
 * - Emerges directly through Hero's parting pine portal (`scale(0.80 -> 1.00)`)
 * - Flanked by newly crafted layered woodland paper curtains (`cavern-curtain-left/right.webp`)
 * - Scrolling glides smoothly along the horizontal theater rail of 300gsm matboard plates
 *   with recessed neighboring plates peeking on the wings + inner pointer-depth parallax
 * - Exits causally as the woodland curtains pull outward behind the rising Cotton About folio!
 */
export function WorkDioramaStage({
  lang,
  mode = 'stage',
  visible = true,
  interactive = true,
  activeGroup,
  activeIndex,
  onSelectGroup,
  onSelectPlate,
  onOpenProject,
}: {
  lang: Lang;
  mode?: 'stage' | 'flow';
  visible?: boolean;
  interactive?: boolean;
  activeGroup: 'all' | ProjectGroup;
  activeIndex: number;
  onSelectGroup: (g: 'all' | ProjectGroup) => void;
  onSelectPlate: (index: number) => void;
  onOpenProject: (id: string) => void;
}) {
  const filtered =
    activeGroup === 'all'
      ? ORDERED_PROJECTS
      : ORDERED_PROJECTS.filter((p) => p.group === activeGroup);

  const [flowIdx, setFlowIdx] = useState(0);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);

  const safeIdx = Math.min(
    Math.max(0, mode === 'flow' ? flowIdx : activeIndex),
    Math.max(0, filtered.length - 1),
  );
  const activeProject = filtered[safeIdx] ?? filtered[0] ?? ORDERED_PROJECTS[0]!;
  const activeArt = PROJECT_ART[activeProject.id] ?? '/art/proj-nest-ui-2026.webp';

  const countByGroup = (key: 'all' | ProjectGroup) =>
    key === 'all'
      ? ORDERED_PROJECTS.length
      : ORDERED_PROJECTS.filter((p) => p.group === key).length;

  const filterTabs: { key: 'all' | ProjectGroup; label: string }[] = [
    { key: 'all', label: ui.projects.all[lang] },
    { key: 'web', label: ui.projects.groups.web[lang] },
    { key: 'data', label: ui.projects.groups.data[lang] },
    { key: 'hardware', label: ui.projects.groups.hardware[lang] },
  ];

  const handleGroupClick = (key: 'all' | ProjectGroup) => {
    onSelectGroup(key);
    if (mode === 'flow') {
      setFlowIdx(0);
    } else {
      onSelectPlate(0);
    }
  };

  const handleStep = (delta: number) => {
    if (filtered.length <= 1) return;
    const next = (safeIdx + delta + filtered.length) % filtered.length;
    if (mode === 'flow') {
      setFlowIdx(next);
    } else {
      onSelectPlate(next);
    }
  };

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

  // MOBILE / TABLET / REDUCED-MOTION FLOW EDITION
  if (mode === 'flow') {
    return (
      <section
        id="work"
        aria-labelledby="work-heading"
        className="relative scroll-mt-14 overflow-hidden bg-gradient-to-b from-[#20393d] via-[#1c3236] to-[#172b2f] pb-16 pt-20 sm:pb-20 sm:pt-24"
      >
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply"
        />
        <PaperMotesField variant="cavern" className="z-0 opacity-85" />

        <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#f4ecdc]/20 pb-5 sm:flex-row sm:items-end">
            <h2
              id="work-heading"
              className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-[#f4ecdc] sm:text-4xl"
            >
              {journey.projectsSection.heading[lang]}
            </h2>

            <div
              role="tablist"
              aria-label={journey.projectsSection.heading[lang]}
              className="flex flex-wrap items-center gap-x-4 gap-y-1"
            >
              {filterTabs.map((tab) => {
                const selected = activeGroup === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleGroupClick(tab.key)}
                    className={`relative inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-xs font-semibold transition-colors sm:text-sm ${
                      selected ? 'text-[#f0b36a]' : 'text-[#bed0cd] hover:text-[#f4ecdc]'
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

          {/* Kamishibai Touch Diorama Stage */}
          <div className="mt-7">
            <button
              type="button"
              onClick={() => onOpenProject(activeProject.id)}
              className="shadowbox-mat relative block w-full p-2.5 text-left sm:p-3.5"
              aria-label={`${ui.projects.inspect[lang]}: ${activeProject.title[lang]}`}
            >
              <span aria-hidden className="pointer-events-none absolute left-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
              <span aria-hidden className="pointer-events-none absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
              <span aria-hidden className="pointer-events-none absolute bottom-1.5 left-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
              <span aria-hidden className="pointer-events-none absolute bottom-1.5 right-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
              <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
                <Image
                  key={activeProject.id}
                  src={activeArt}
                  alt={activeProject.title[lang]}
                  width={800}
                  height={560}
                  unoptimized
                  className="shadowbox-plate-enter h-full w-full object-cover"
                />
              </div>
            </button>

            <div className="mt-5 flex items-center justify-between border-b border-[#f4ecdc]/16 pb-3">
              <div className="tabular-nums text-xs font-semibold text-[#bed0cd]">
                {ui.projects.groups[activeProject.group][lang]} · {activeProject.period[lang]}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label={ui.projects.prev[lang]}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#f4ecdc] transition-colors hover:text-[#f0b36a]"
                >
                  <ArrowLeftIcon className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label={ui.projects.next[lang]}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#f4ecdc] transition-colors hover:text-[#f0b36a]"
                >
                  <ArrowRightIcon className="size-4" />
                </button>
              </div>
            </div>

            <div key={activeProject.id} className="paper-copy-settle">
              <h3 className="font-display mt-4 text-2xl font-bold text-[#fff9ee]">
                {activeProject.title[lang]}
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-[#f0b36a]">
                {activeProject.role[lang]}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#e5eeec]">
                {activeProject.summary[lang]}
              </p>
              <p className="mt-3 text-xs font-medium text-[#b5c9c6]">
                {activeProject.tags.join(' · ')}
              </p>

              <button
                type="button"
                onClick={() => onOpenProject(activeProject.id)}
                className="mt-5 inline-flex min-h-11 items-center gap-2 border-b-2 border-[#f0b36a] pb-1 text-sm font-bold text-[#f0b36a]"
              >
                <span>{ui.projects.inspect[lang]}</span>
                <ArrowRightIcon className="size-4" />
              </button>
            </div>

            {/* Compact direct-select plate strip */}
            <div className="mt-7 divide-y divide-[#f4ecdc]/12 border-t border-[#f4ecdc]/14">
              {filtered.map((proj, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setFlowIdx(idx)}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 py-2.5 text-left text-sm transition-colors ${
                      active ? 'font-bold text-[#f0b36a]' : 'text-[#cad9d7]'
                    }`}
                  >
                    <span className="truncate">{proj.title[lang]}</span>
                    <span className="tabular-nums shrink-0 text-xs opacity-70">
                      {proj.period[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // CONTINUOUS 100SVH DESKTOP CINEMA STAGE (z-20: unveiled right through Hero's parting forest portal!)
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      aria-hidden={!visible}
      className={`absolute inset-0 z-20 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#1e363a] via-[#1a2f33] to-[#14262a] ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      style={{
        opacity: 'calc(var(--work-enter, 0) * (1 - var(--work-exit, 0) * 0.72))',
        transform:
          'scale(calc(0.84 + var(--work-enter, 0) * 0.16 - var(--work-exit, 0) * 0.06))',
        transformOrigin: '50% 52%',
        willChange: 'transform, opacity',
      }}
    >
      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply"
      />

      {/* Subtle warm gallery overhead spotlight shifting gently with pointer depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(620px 380px at 50% 48%, rgba(240, 179, 106, 0.11) 0%, rgba(240, 179, 106, 0.03) 48%, rgba(20, 38, 42, 0) 76%)',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * 28px), calc(var(--ptr-y, 0) * 18px), 0)',
          willChange: 'transform',
        }}
      />

      {/* Drifting amber cavern firefly motes flanking the gallery */}
      <PaperMotesField variant="cavern" className="z-10" />

      {/* Hand-Cut Layered Woodland Cavern Stage Curtains + Swaying Corner Botanical Ferns */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[52px] z-30 overflow-hidden"
      >
        <Image
          src="/art/cavern-curtain-left.webp"
          alt=""
          width={310}
          height={810}
          priority
          unoptimized
          className="paper-shadow-wing absolute bottom-0 left-0 h-full w-auto max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(-54% + (1 - var(--work-enter, 0)) * -18vw + var(--work-exit, 0) * -22vw + var(--ptr-x, 0) * -10px), calc(var(--work-exit, 0) * -10vh), 0)',
            willChange: 'transform',
          }}
        />
        <Image
          src="/art/cavern-curtain-right.webp"
          alt=""
          width={310}
          height={810}
          priority
          unoptimized
          className="paper-shadow-wing absolute bottom-0 right-0 h-full w-auto max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(54% + (1 - var(--work-enter, 0)) * 18vw + var(--work-exit, 0) * 22vw + var(--ptr-x, 0) * -10px), calc(var(--work-exit, 0) * -10vh), 0)',
            willChange: 'transform',
          }}
        />

        {/* Swaying cut-paper botanical fern corners anchored behind the outer curtains */}
        <div
          className="absolute -bottom-3 -left-2 w-[124px] xl:w-[144px]"
          style={{
            transform:
              'translate3d(calc((1 - var(--work-enter, 0)) * -10vw + var(--work-exit, 0) * -14vw + var(--ptr-x, 0) * -14px), 0, 0)',
            willChange: 'transform',
          }}
        >
          <CavernBotanicalCornerSvg side="left" className="block h-auto w-full opacity-85" />
        </div>
        <div
          className="absolute -bottom-3 -right-2 w-[124px] xl:w-[144px]"
          style={{
            transform:
              'translate3d(calc((1 - var(--work-enter, 0)) * 10vw + var(--work-exit, 0) * 14vw + var(--ptr-x, 0) * -14px), 0, 0)',
            willChange: 'transform',
          }}
        >
          <CavernBotanicalCornerSvg side="right" className="block h-auto w-full opacity-85" />
        </div>
      </div>

      {/* Top Cavern Header + Hairline Category Filters */}
      <div className="relative z-20 mx-auto w-full max-w-[920px] px-8 pt-[76px] xl:max-w-[1040px] xl:pt-[84px]">
        <div className="flex items-end justify-between gap-6 border-b border-[#f4ecdc]/18 pb-3.5">
          <h2
            id="work-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-none tracking-[-0.025em] text-[#f4ecdc]"
          >
            {journey.projectsSection.heading[lang]}
          </h2>

          <div
            role="tablist"
            aria-label={journey.projectsSection.heading[lang]}
            className="flex items-center gap-5 xl:gap-6"
          >
            {filterTabs.map((tab) => {
              const selected = activeGroup === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => handleGroupClick(tab.key)}
                  className={`relative inline-flex min-h-10 items-center gap-1 whitespace-nowrap text-sm font-semibold transition-colors ${
                    selected ? 'text-[#f0b36a]' : 'text-[#bed0cd] hover:text-[#f4ecdc]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="tabular-nums text-xs text-[#9eb5b2]">
                    ({countByGroup(tab.key)})
                  </span>
                  {selected && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-1 h-[2px] bg-[#f0b36a]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CENTER STAGE: Continuous Horizontal Kamishibai Sliding Shadowbox Rail */}
      <div
        id="work-stage-box"
        className="relative z-20 flex flex-1 items-center overflow-hidden"
      >
        <div
          className="relative flex h-full w-full items-center"
          style={
            {
              '--plate-step': 'min(840px, 64vw)',
              '--plate-gap': 'min(58px, 4.2vw)',
              '--plate-stride': 'calc(var(--plate-step) + var(--plate-gap))',
            } as React.CSSProperties
          }
        >
          {/* Sliding theater rail anchored so Plate 0 centers at workScroll = 0 */}
          <div
            className="flex items-center"
            style={{
              gap: 'var(--plate-gap)',
              paddingLeft: 'calc(50vw - var(--plate-step) / 2)',
              paddingRight: 'calc(50vw - var(--plate-step) / 2)',
              transform: `translate3d(calc(var(--work-scroll, 0) * -${Math.max(0, filtered.length - 1)} * var(--plate-stride)), 0, 0)`,
              willChange: 'transform',
            }}
          >
            {filtered.map((project, idx) => {
              const isCentered = idx === safeIdx;
              const dist = Math.abs(idx - safeIdx);
              const art = PROJECT_ART[project.id] ?? '/art/proj-nest-ui-2026.webp';

              return (
                <article
                  key={project.id}
                  aria-current={isCentered ? 'true' : undefined}
                  className="shrink-0 transition-[transform,opacity] duration-300 ease-out"
                  style={{
                    width: 'var(--plate-step)',
                    transform: isCentered
                      ? 'scale(1)'
                      : dist === 1
                        ? 'scale(0.85)'
                        : 'scale(0.76)',
                    opacity: isCentered ? 1 : dist === 1 ? 0.34 : 0.12,
                  }}
                >
                  <div className="grid grid-cols-12 items-center gap-7 xl:gap-9">
                    {/* Left 7 Cols: Recessed 300gsm Matboard Shadowbox Window with Inner Depth Parallax */}
                    <div
                      ref={isCentered ? stageBoxRef : undefined}
                      onPointerMove={isCentered ? handleBoxPointerMove : undefined}
                      onPointerLeave={isCentered ? handleBoxPointerLeave : undefined}
                      className="col-span-7"
                      style={
                        {
                          '--box-x': 0,
                          '--box-y': 0,
                        } as React.CSSProperties
                      }
                    >
                      <button
                        type="button"
                        tabIndex={interactive && isCentered ? 0 : -1}
                        onClick={() =>
                          isCentered ? onOpenProject(project.id) : onSelectPlate(idx)
                        }
                        className="shadowbox-mat group relative block w-full p-3 text-left transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0b36a] xl:p-3.5"
                        aria-label={`${ui.projects.inspect[lang]}: ${project.title[lang]}`}
                      >
                        {/* Bookbinder brass corner pins on the 300gsm shadowbox mat */}
                        <span aria-hidden className="pointer-events-none absolute left-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                        <span aria-hidden className="pointer-events-none absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                        <span aria-hidden className="pointer-events-none absolute bottom-1.5 left-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                        <span aria-hidden className="pointer-events-none absolute bottom-1.5 right-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                        <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
                          <div
                            className="h-full w-full transition-transform duration-300 ease-out"
                            style={{
                              transform: isCentered
                                ? 'scale(1.06) translate3d(calc(var(--box-x, 0) * -10px + var(--scroll-v, 0) * -8px), calc(var(--box-y, 0) * -7px), 0)'
                                : 'scale(1.04)',
                              willChange: 'transform',
                            }}
                          >
                            <Image
                              src={art}
                              alt={project.title[lang]}
                              width={800}
                              height={560}
                              priority={idx < 2}
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Right 5 Cols: Clean Gallery Placard directly on Deep Pine Paper (zero eyebrow!) */}
                    <div className="col-span-5 flex flex-col justify-center">
                      <h3 className="font-display text-[clamp(1.45rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#fff9ee]">
                        {project.title[lang]}
                      </h3>

                      <p className="tabular-nums mt-2.5 text-xs font-semibold tracking-[0.02em] text-[#f0b36a]">
                        <span>{project.role[lang]}</span>
                        <span aria-hidden className="mx-2 text-[#f4ecdc]/35">
                          ·
                        </span>
                        <span className="text-[#bed0cd]">{project.period[lang]}</span>
                      </p>

                      <p className="mt-3.5 text-[14.5px] leading-[1.64] text-[#e5eeec] xl:text-[15.5px]">
                        {project.summary[lang]}
                      </p>

                      <p className="mt-4 border-t border-[#f4ecdc]/16 pt-3 text-xs font-medium leading-relaxed text-[#b5c9c6]">
                        {project.tags.join(' · ')}
                      </p>

                      <div className="mt-5">
                        <button
                          type="button"
                          tabIndex={interactive && isCentered ? 0 : -1}
                          onClick={() => onOpenProject(project.id)}
                          className="group inline-flex min-h-11 items-center gap-2 border-b-2 border-[#f0b36a] pb-1 text-sm font-bold tracking-[0.02em] text-[#f0b36a] transition-colors hover:border-[#fff5de] hover:text-[#fff5de]"
                        >
                          <span>{ui.projects.inspect[lang]}</span>
                          <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Cavern Gallery Rail: Quiet Hairline Plate Notches + Borderless Stepper Arrows */}
      <div className="relative z-20 mx-auto w-full max-w-[920px] px-8 pb-6 xl:max-w-[1040px] xl:pb-8">
        <div className="flex items-center justify-between gap-4 border-t border-[#f4ecdc]/14 pt-3">
          <div className="flex items-center gap-2">
            {filtered.map((proj, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={`${proj.id}-rail`}
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => onSelectPlate(idx)}
                  aria-label={proj.title[lang]}
                  aria-current={active ? 'step' : undefined}
                  title={proj.title[lang]}
                  className="group inline-flex min-h-9 items-center py-2"
                >
                  <span
                    className={`block h-[2px] transition-all duration-300 ${
                      active
                        ? 'w-9 bg-[#f0b36a]'
                        : 'w-4 bg-[#f4ecdc]/28 group-hover:w-6 group-hover:bg-[#f4ecdc]/65'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleStep(-1)}
              aria-label={ui.projects.prev[lang]}
              className="inline-flex min-h-10 min-w-10 items-center justify-center text-[#bed0cd] transition-colors hover:text-[#f0b36a]"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              id="work-next-btn"
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleStep(1)}
              aria-label={ui.projects.next[lang]}
              className="inline-flex min-h-10 min-w-10 items-center justify-center text-[#bed0cd] transition-colors hover:text-[#f0b36a]"
            >
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
