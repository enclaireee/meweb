'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { journey, projects, ui, type Lang, type Project, type ProjectGroup } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon, IndexListIcon } from './Icons';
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
 * - Mobile / Tablet (`flow`): Native momentum horizontal scroll-snap Kamishibai
 *   Shadowbox Deck with peeking neighboring plates, live scale/focus response,
 *   scrollable filter tabs, brass pagination rail, and collapsible quick index.
 * - Desktop (`stage`): Continuous 100svh horizontal sliding gallery.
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
  const [indexOpen, setIndexOpen] = useState(false);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);

  const safeIdx = Math.min(
    Math.max(0, mode === 'flow' ? flowIdx : activeIndex),
    Math.max(0, filtered.length - 1),
  );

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

  const scrollDeckTo = useCallback((idx: number, instant = false) => {
    const deck = deckRef.current;
    const slide = slideRefs.current[idx];
    if (!deck || !slide) return;
    const targetLeft = slide.offsetLeft - (deck.clientWidth - slide.clientWidth) / 2;
    deck.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: instant ? 'instant' : 'smooth',
    });
  }, []);

  const handleGroupClick = (key: 'all' | ProjectGroup) => {
    onSelectGroup(key);
    if (mode === 'flow') {
      setFlowIdx(0);
      window.requestAnimationFrame(() => scrollDeckTo(0, true));
    } else {
      onSelectPlate(0);
    }
  };

  const handleStep = (delta: number) => {
    if (filtered.length <= 1) return;
    const next = (safeIdx + delta + filtered.length) % filtered.length;
    if (mode === 'flow') {
      setFlowIdx(next);
      scrollDeckTo(next);
    } else {
      onSelectPlate(next);
    }
  };

  // Sync centered swipe-snap slide index smoothly during native touch scrolling
  useEffect(() => {
    if (mode !== 'flow') return;
    const deck = deckRef.current;
    if (!deck) return;

    let rafId = 0;
    const syncCenteredSlide = () => {
      rafId = 0;
      const center = deck.scrollLeft + deck.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < filtered.length; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const slideCenter = el.offsetLeft + el.clientWidth / 2;
        const d = Math.abs(slideCenter - center);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      setFlowIdx((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncCenteredSlide);
    };

    deck.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      deck.removeEventListener('scroll', onScroll);
    };
  }, [mode, filtered.length]);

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

  // MOBILE / TABLET / REDUCED-MOTION FLOW EDITION: Native Swipeable Kamishibai Shadowbox Deck
  if (mode === 'flow') {
    const padNum = (n: number) => String(n).padStart(2, '0');

    return (
      <section
        id="work"
        aria-labelledby="work-heading"
        className="relative scroll-mt-14 overflow-hidden bg-gradient-to-b from-[#20393d] via-[#1b3135] to-[#15282c] pb-12 pt-14 sm:pb-18 sm:pt-20"
      >
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply"
        />

        {/* Soft overhead gallery warm wash behind the shadowbox plates */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(360px 260px at 50% 34%, rgba(240, 179, 106, 0.11) 0%, rgba(21, 40, 44, 0) 74%)',
          }}
        />

        <PaperMotesField variant="cavern" className="z-0 opacity-85" />

        {/* Tucked woodland botanical fern sprigs anchoring lower chamber corners */}
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-3 -left-3 z-0 w-[92px] opacity-60 sm:w-[118px]"
        >
          <CavernBotanicalCornerSvg side="left" className="block h-auto w-full" />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-3 -right-3 z-0 w-[92px] opacity-60 sm:w-[118px]"
        >
          <CavernBotanicalCornerSvg side="right" className="block h-auto w-full" />
        </div>

        {/* Header + Horizontally Scrollable Filter Rail */}
        <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="work-heading"
              className="font-display text-[1.75rem] font-bold leading-tight tracking-[-0.025em] text-[#f4ecdc] sm:text-4xl"
            >
              {journey.projectsSection.heading[lang]}
            </h2>
            <span className="tabular-nums shrink-0 text-xs font-bold tracking-[0.06em] text-[#f0b36a]">
              {padNum(safeIdx + 1)} / {padNum(filtered.length)}
            </span>
          </div>

          <div
            role="tablist"
            aria-label={journey.projectsSection.heading[lang]}
            className="no-scrollbar -mx-5 mt-2 flex items-center gap-5 overflow-x-auto border-b border-[#f4ecdc]/18 px-5 sm:mx-0 sm:px-0"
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
                  className={`relative inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap text-[13.5px] font-semibold transition-colors ${
                    selected ? 'text-[#f0b36a]' : 'text-[#bed0cd] active:text-[#f4ecdc]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="tabular-nums text-xs text-[#9eb5b2]">
                    ({countByGroup(tab.key)})
                  </span>
                  {selected && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#f0b36a]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Native Touch-Swipeable Kamishibai Shadowbox Deck (clear peeking left & right plates!) */}
        <div className="relative z-10 mt-5">
          <div
            ref={deckRef}
            className="mobile-snap-deck no-scrollbar flex items-start gap-3.5 overflow-x-auto px-[9.5vw] pb-1 sm:gap-6 sm:px-[14vw]"
            style={{ scrollPaddingInline: '9.5vw' }}
          >
            {filtered.map((project, idx) => {
              const isCentered = idx === safeIdx;
              const art = PROJECT_ART[project.id] ?? '/art/proj-nest-ui-2026.webp';

              return (
                <article
                  key={project.id}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  aria-current={isCentered ? 'true' : undefined}
                  className={`w-[81vw] max-w-[360px] shrink-0 snap-center transition-[transform,opacity] duration-300 ease-out sm:w-[72vw] sm:max-w-[460px] ${
                    isCentered ? 'scale-100 opacity-100' : 'scale-[0.93] opacity-55'
                  }`}
                >
                  {/* Tactile 300gsm Shadowbox Exhibition Frame */}
                  <button
                    type="button"
                    onClick={() =>
                      isCentered ? onOpenProject(project.id) : scrollDeckTo(idx)
                    }
                    className="shadowbox-mat relative block w-full p-2 text-left transition-transform duration-150 active:scale-[0.985] sm:p-3"
                    aria-label={`${ui.projects.inspect[lang]}: ${project.title[lang]}`}
                  >
                    <span aria-hidden className="pointer-events-none absolute left-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                    <span aria-hidden className="pointer-events-none absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                    <span aria-hidden className="pointer-events-none absolute bottom-1.5 left-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                    <span aria-hidden className="pointer-events-none absolute bottom-1.5 right-1.5 size-1.5 rounded-full bg-[#b58446]/85 shadow-[inset_0_1px_0_#fff3cf]" />
                    <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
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
                  </button>

                  {/* Open Deep-Pine Gallery Placard directly below the matboard */}
                  <div className="mt-3.5">
                    <p className="tabular-nums text-xs font-semibold tracking-[0.02em] text-[#bed0cd]">
                      <span>{ui.projects.groups[project.group][lang]}</span>
                      <span aria-hidden className="mx-2 opacity-40">
                        ·
                      </span>
                      <span>{project.period[lang]}</span>
                    </p>

                    <h3 className="font-display mt-1 text-[1.32rem] font-bold leading-[1.15] tracking-[-0.02em] text-[#fff9ee] sm:text-2xl">
                      {project.title[lang]}
                    </h3>

                    <p className="mt-1 text-[13.5px] font-semibold text-[#f0b36a]">
                      {project.role[lang]}
                    </p>

                    <p className="mt-2 text-[14.5px] leading-[1.56] text-[#e5eeec] sm:text-[15px]">
                      {project.summary[lang]}
                    </p>

                    <p className="mt-2.5 border-t border-[#f4ecdc]/14 pt-2 text-xs font-medium leading-relaxed text-[#b5c9c6]">
                      {project.tags.join(' · ')}
                    </p>

                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id)}
                      className="mt-3.5 inline-flex min-h-11 w-full items-center justify-between border border-[#f0b36a]/45 bg-[#233d42]/85 px-4 text-sm font-bold text-[#f0b36a] transition-colors active:scale-[0.985] active:bg-[#2c4b51]"
                    >
                      <span>{ui.projects.inspect[lang]}</span>
                      <ArrowRightIcon className="size-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom Brass Rail + Stepper + Collapsible Quick-Jump Plate Index */}
        <div className="relative z-10 mx-auto mt-4 max-w-4xl px-5 sm:px-8">
          <div className="flex items-center justify-between gap-2 border-t border-[#f4ecdc]/16 pt-3">
            <div className="flex items-center gap-1 sm:gap-1.5">
              {filtered.map((proj, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={`${proj.id}-dot`}
                    type="button"
                    onClick={() => scrollDeckTo(idx)}
                    aria-label={proj.title[lang]}
                    aria-current={active ? 'step' : undefined}
                    className="inline-flex min-h-11 items-center px-0.5"
                  >
                    <span
                      className={`block h-[2.5px] transition-all duration-300 ${
                        active ? 'w-5 bg-[#f0b36a] sm:w-7' : 'w-2 bg-[#f4ecdc]/28 sm:w-3'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                onClick={() => setIndexOpen((o) => !o)}
                aria-expanded={indexOpen}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap border px-2.5 text-xs font-semibold transition-colors active:scale-95 ${
                  indexOpen
                    ? 'border-[#f0b36a]/60 bg-[#274449] text-[#f0b36a]'
                    : 'border-[#f4ecdc]/20 text-[#dce6e4]'
                }`}
              >
                <IndexListIcon className="size-3.5" />
                <span>{ui.projects.indexList[lang]}</span>
              </button>

              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label={ui.projects.prev[lang]}
                className="inline-flex min-h-11 min-w-9 items-center justify-center text-[#dce6e4] transition-colors active:text-[#f0b36a] sm:min-w-10"
              >
                <ArrowLeftIcon className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label={ui.projects.next[lang]}
                className="inline-flex min-h-11 min-w-9 items-center justify-center text-[#dce6e4] transition-colors active:text-[#f0b36a] sm:min-w-10"
              >
                <ArrowRightIcon className="size-4" />
              </button>
            </div>
          </div>

          {indexOpen && (
            <div className="header-drawer-unfold mt-3 divide-y divide-[#f4ecdc]/12 border-y border-[#f4ecdc]/16">
              {filtered.map((proj, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={`${proj.id}-idx`}
                    type="button"
                    onClick={() => {
                      setIndexOpen(false);
                      scrollDeckTo(idx);
                    }}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 py-2.5 text-left text-sm transition-colors ${
                      active ? 'font-bold text-[#f0b36a]' : 'text-[#cad9d7]'
                    }`}
                  >
                    <span className="truncate">{proj.title[lang]}</span>
                    <span className="tabular-nums shrink-0 text-xs opacity-75">
                      {proj.period[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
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
