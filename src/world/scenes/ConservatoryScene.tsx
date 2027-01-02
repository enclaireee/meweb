'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { journey, ui, type Lang, type ProjectGroup } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/Icons';
import { ORDERED_PROJECTS, PROJECT_ART_MAP } from '../PaperFolioOverlay';

/**
 * Scene 2 — The Hanging Conservatory Gallery (Selected Work — 8 Projects).
 *
 * Pure storybook vine-draped floating glasshouse:
 *  - Enters via diagonal Z-plunge from Cloud Quay's parting clouds.
 *  - 4 hanging Wax-Seal Silk Filter Ribbons drape cleanly from the upper arch.
 *  - 8 depth-staggered suspended exhibition frames hang by twin twine cords
 *    along a sweeping 2.5D curved colonnade arc (responding to scroll velocity
 *    with gentle pendulum tilt and subtle hover 3D depth).
 *  - Exits by banking laterally right out the open east colonnade into Scene 3.
 */
export function ConservatoryScene({
  lang,
  layout,
  visible = true,
  interactive = true,
  activeGroup,
  activeIndex,
  onSelectGroup,
  onSelectPlate,
  onOpenProject,
}: {
  lang: Lang;
  layout: 'stage' | 'portrait';
  visible?: boolean;
  interactive?: boolean;
  activeGroup: 'all' | ProjectGroup;
  activeIndex: number;
  onSelectGroup: (g: 'all' | ProjectGroup) => void;
  onSelectPlate: (idx: number) => void;
  onOpenProject: (id: string) => void;
}) {
  const filtered =
    activeGroup === 'all'
      ? ORDERED_PROJECTS
      : ORDERED_PROJECTS.filter((p) => p.group === activeGroup);

  const [mobileIdx, setMobileIdx] = useState(0);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const activeBoxRef = useRef<HTMLDivElement | null>(null);

  const safeIdx = Math.min(
    Math.max(0, layout === 'portrait' ? mobileIdx : activeIndex),
    Math.max(0, filtered.length - 1),
  );

  const filterTabs: { key: 'all' | ProjectGroup; label: string; seal: string }[] = [
    { key: 'all', label: ui.projects.all[lang], seal: '#b8533d' },
    { key: 'web', label: ui.projects.groups.web[lang], seal: '#4d7e6b' },
    { key: 'data', label: ui.projects.groups.data[lang], seal: '#c4863c' },
    { key: 'hardware', label: ui.projects.groups.hardware[lang], seal: '#5a6e8a' },
  ];

  const countByGroup = (key: 'all' | ProjectGroup) =>
    key === 'all'
      ? ORDERED_PROJECTS.length
      : ORDERED_PROJECTS.filter((p) => p.group === key).length;

  const scrollDeckTo = useCallback((idx: number, instant = false) => {
    const deck = deckRef.current;
    const slide = slideRefs.current[idx];
    if (!deck || !slide) return;
    const left = slide.offsetLeft - (deck.clientWidth - slide.clientWidth) / 2;
    deck.scrollTo({
      left: Math.max(0, left),
      behavior: instant ? 'instant' : 'smooth',
    });
  }, []);

  const handleGroupSelect = (key: 'all' | ProjectGroup) => {
    onSelectGroup(key);
    if (layout === 'portrait') {
      setMobileIdx(0);
      window.requestAnimationFrame(() => scrollDeckTo(0, true));
    } else {
      onSelectPlate(0);
    }
  };

  const handleStep = (delta: number) => {
    if (filtered.length <= 1) return;
    const next = (safeIdx + delta + filtered.length) % filtered.length;
    if (layout === 'portrait') {
      setMobileIdx(next);
      scrollDeckTo(next);
    } else {
      onSelectPlate(next);
    }
  };

  useEffect(() => {
    if (layout !== 'portrait') return;
    const deck = deckRef.current;
    if (!deck) return;
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const center = deck.scrollLeft + deck.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < filtered.length; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - center);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      setMobileIdx((prev) => (prev === best ? prev : best));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(sync);
    };
    deck.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      deck.removeEventListener('scroll', onScroll);
    };
  }, [layout, filtered.length]);

  const handleBoxMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !activeBoxRef.current) return;
    const r = activeBoxRef.current.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    activeBoxRef.current.style.setProperty('--box-x', nx.toFixed(3));
    activeBoxRef.current.style.setProperty('--box-y', ny.toFixed(3));
  };

  const handleBoxLeave = () => {
    if (!activeBoxRef.current) return;
    activeBoxRef.current.style.setProperty('--box-x', '0');
    activeBoxRef.current.style.setProperty('--box-y', '0');
  };

  // MOBILE / TABLET PORTRAIT DIORAMA SCENE
  if (layout === 'portrait') {
    return (
      <section
        id="work"
        aria-labelledby="conservatory-heading-portrait"
        className="relative scroll-mt-12 overflow-hidden bg-gradient-to-b from-[#1e3a3b] via-[#1b3436] to-[#233f3f] pb-16 pt-2"
      >
        {/* Recessed Conservatory Arched Glasshouse Windows */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-75">
          <Image
            src="/art/arch-conservatory-backdrop.webp"
            alt=""
            width={1440}
            height={900}
            unoptimized
            className="h-full w-full select-none object-cover"
          />
        </div>

        {/* Vaulted Conservatory Glasshouse Canopy */}
        <div aria-hidden="true" className="pointer-events-none relative h-[110px] w-full overflow-hidden sm:h-[146px]">
          <Image
            src="/art/arch-conservatory-vault.webp"
            alt=""
            width={1440}
            height={240}
            unoptimized
            className="h-full w-full select-none object-cover object-top"
          />
        </div>

        {/* Conservatory Title + Hanging Wax-Seal Silk Filter Ribbons */}
        <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="conservatory-heading-portrait"
              className="font-display text-[1.9rem] font-bold leading-tight tracking-[-0.025em] text-[#f6efe0] sm:text-4xl"
            >
              {journey.projectsSection.heading[lang]}
            </h2>
            <span className="tabular-nums text-xs font-bold text-[#f3ba63]">
              {String(safeIdx + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
            </span>
          </div>

          {/* Diegetic Wax-Seal Silk Ribbons */}
          <div
            role="tablist"
            aria-label={journey.projectsSection.heading[lang]}
            className="no-scrollbar -mx-5 mt-3.5 flex items-center gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0"
          >
            {filterTabs.map((tab) => {
              const selected = activeGroup === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleGroupSelect(tab.key)}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-2 border px-3 py-1.5 text-xs font-bold transition-all ${
                    selected
                      ? 'border-[#f3ba63] bg-[#f6efe0] text-[#12212b] shadow-[0_6px_14px_rgba(8,18,20,0.32)]'
                      : 'border-[#f6efe0]/22 bg-[#162b2d]/80 text-[#d0dfdc]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: tab.seal }}
                  />
                  <span>{tab.label}</span>
                  <span className="tabular-nums opacity-65">({countByGroup(tab.key)})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Swipeable Suspended Exhibition Frames */}
        <div
          ref={deckRef}
          className="no-scrollbar relative z-10 mt-6 flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-[7vw] pb-4 sm:px-[14vw]"
        >
          {filtered.map((project, idx) => {
            const art = PROJECT_ART_MAP[project.id] ?? '/art/proj-nest-ui-2026.webp';
            return (
              <article
                key={project.id}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                className="w-[84vw] max-w-[440px] shrink-0 snap-center"
              >
                {/* Twin twine hanger cords */}
                <div aria-hidden="true" className="mx-auto flex w-[62%] justify-between">
                  <span className="block h-5 w-[1.5px] bg-[#d8be96]/60" />
                  <span className="block h-5 w-[1.5px] bg-[#d8be96]/60" />
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="shadowbox-mat group relative block w-full p-2.5 text-left transition-transform active:scale-[0.99]"
                  aria-label={`${ui.projects.inspect[lang]}: ${project.title[lang]}`}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]" />
                  <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 size-1.5 rounded-full bg-[#b58446]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 size-1.5 rounded-full bg-[#b58446]" />
                  <div className="shadowbox-window aspect-[10/7] w-full overflow-hidden">
                    <Image
                      src={art}
                      alt={project.title[lang]}
                      width={800}
                      height={560}
                      loading="eager"
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  </div>
                </button>

                {/* Brass-pinned diegetic museum placard hanging beneath frame */}
                <div className="paper-surface-cream mt-3 border border-[#7c6244] px-4 py-3.5">
                  <p className="tabular-nums text-[11px] font-bold text-[#8c4f1d]">
                    {project.role[lang]} · {project.period[lang]}
                  </p>
                  <h3 className="font-display mt-1 text-lg font-bold leading-snug text-[#12212b]">
                    {project.title[lang]}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-[1.55] text-[#223540]">
                    {project.summary[lang]}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-[#8c4f1d] underline decoration-[#8c4f1d]/45 underline-offset-4"
                  >
                    <span>{ui.projects.inspect[lang]}</span>
                    <ArrowRightIcon className="size-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Minimal Brass Pagination & Arrows */}
        <div className="relative z-10 mx-auto mt-2 flex max-w-3xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-1.5">
            {filtered.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                aria-label={p.title[lang]}
                onClick={() => {
                  setMobileIdx(idx);
                  scrollDeckTo(idx);
                }}
                className="inline-flex min-h-9 items-center py-2"
              >
                <span
                  className={`block h-[2px] transition-all ${
                    idx === safeIdx ? 'w-7 bg-[#f3ba63]' : 'w-3 bg-[#f6efe0]/30'
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label={ui.projects.prev[lang]}
              className="inline-flex size-10 items-center justify-center border border-[#f6efe0]/22 bg-[#162a2c] text-[#f6efe0]"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label={ui.projects.next[lang]}
              className="inline-flex size-10 items-center justify-center border border-[#f6efe0]/22 bg-[#162a2c] text-[#f6efe0]"
            >
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // DESKTOP 2.5D CONTINUOUS STAGE MODE (Hanging Conservatory Colonnade)
  return (
    <section
      id="work"
      aria-labelledby="conservatory-heading"
      aria-hidden={!visible}
      className={`arch-preserve-3d absolute inset-0 z-20 flex flex-col justify-between ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Conservatory Interior Glasshouse Backdrop (Recessed Arched Mullioned Glass & Sunbeams) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: 'calc(var(--s2-enter, 0) * (1 - var(--s2-exit, 0)))',
          background:
            'radial-gradient(920px 560px at 50% 42%, rgba(44, 80, 78, 0.90) 0%, rgba(22, 44, 46, 0.97) 72%, rgba(14, 30, 33, 0.99) 100%)',
          willChange: 'opacity',
        }}
      >
        <div className="paper-grain absolute inset-0 opacity-24 mix-blend-multiply" />
        <Image
          src="/art/arch-conservatory-backdrop.webp"
          alt=""
          width={1440}
          height={900}
          unoptimized
          className="h-full w-full select-none object-cover opacity-90"
          style={{
            transform: 'translate3d(calc(var(--ptr-x, 0) * -6px), calc(var(--ptr-y, 0) * -4px), 0)',
          }}
        />
      </div>

      {/* Upper Arched Greenhouse Vault Ribbing (high clearance — zero text overlap!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[96px]"
        style={{
          opacity: 'calc(var(--s2-enter, 0) * (1 - var(--s2-exit, 0)))',
          transform:
            'translate3d(calc(var(--s2-exit, 0) * -24vw + var(--ptr-x, 0) * -8px), calc((1 - var(--s2-enter, 0)) * -100px), 35px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-conservatory-vault.webp"
          alt=""
          width={1440}
          height={220}
          unoptimized
          className="h-full w-full select-none object-cover object-top"
        />
      </div>

      {/* Lower Botanical Conservatory Planter Ledge & Garden Lanterns (outer corners — pagination rail stays clear!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[196px]"
        style={{
          opacity: 'calc(var(--s2-enter, 0) * (1 - var(--s2-exit, 0)))',
          transform:
            'translate3d(calc(var(--s2-exit, 0) * -32vw + var(--ptr-x, 0) * -14px), calc((1 - var(--s2-enter, 0)) * 90px), 65px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-conservatory-floor.webp"
          alt=""
          width={1440}
          height={240}
          unoptimized
          className="h-full w-full select-none object-cover object-bottom"
        />
      </div>

      {/* Multi-Layer Monstera, Fern & Terrarium Portal Pillars framing Left & Right Conservatory Wings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 top-[44px] z-30 h-[calc(100svh-44px)]"
        style={{
          opacity: 'calc(var(--s2-enter, 0) * (1 - var(--s2-exit, 0)))',
          transform:
            'translate3d(calc(-24% + (1 - var(--s2-enter, 0)) * -24vw + var(--s2-exit, 0) * -42vw + var(--ptr-x, 0) * -16px), 0, 95px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-conservatory-left.webp"
          alt=""
          width={460}
          height={900}
          unoptimized
          className="h-full w-auto max-w-none select-none"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 top-[44px] z-30 h-[calc(100svh-44px)]"
        style={{
          opacity: 'calc(var(--s2-enter, 0) * (1 - var(--s2-exit, 0)))',
          transform:
            'translate3d(calc(24% + (1 - var(--s2-enter, 0)) * 24vw + var(--s2-exit, 0) * -36vw + var(--ptr-x, 0) * -16px), 0, 95px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-conservatory-right.webp"
          alt=""
          width={460}
          height={900}
          unoptimized
          className="h-full w-auto max-w-none select-none"
        />
      </div>

      {/* Upper Conservatory Keystone Header + 4 Hanging Wax-Seal Silk Filter Ribbons */}
      <div
        className="relative z-20 mx-auto w-full max-w-[940px] px-8 pt-[86px] xl:max-w-[1040px] xl:pt-[92px]"
        style={{
          opacity:
            'calc(clamp(0, (var(--s2-enter, 0) - 0.45) * 1.85, 1) * clamp(0, 1 - var(--s2-exit, 0) * 2.4, 1))',
          transform:
            'translate3d(calc(var(--s2-exit, 0) * -22vw), calc((1 - var(--s2-enter, 0)) * -24px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-end justify-between gap-6 border-b border-[#f6efe0]/16 pb-3">
          <h2
            id="conservatory-heading"
            className="font-display text-[clamp(1.65rem,2.7vw,2.4rem)] font-bold leading-none tracking-[-0.025em] text-[#f6efe0]"
          >
            {journey.projectsSection.heading[lang]}
          </h2>

          {/* Diegetic Wax-Seal Silk Filter Ribbons */}
          <div
            role="tablist"
            aria-label={journey.projectsSection.heading[lang]}
            className="flex items-center gap-2.5"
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
                  onClick={() => handleGroupSelect(tab.key)}
                  className={`inline-flex min-h-9 items-center gap-2 border px-3 py-1 text-xs font-bold tracking-[0.02em] transition-all duration-200 ${
                    selected
                      ? 'border-[#f3ba63] bg-[#f6efe0] text-[#12212b] shadow-[0_6px_14px_rgba(6,16,18,0.34)]'
                      : 'border-[#f6efe0]/22 bg-[#162b2d]/70 text-[#cfe0dc] hover:border-[#f3ba63]/55 hover:text-[#fff9ee]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: tab.seal }}
                  />
                  <span>{tab.label}</span>
                  <span className="tabular-nums opacity-65">({countByGroup(tab.key)})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CENTER STAGE: Sweeping 2.5D Curved Arc of Hanging Exhibition Frames */}
      <div
        className="arch-preserve-3d relative z-20 flex flex-1 items-center"
        style={{
          opacity:
            'calc(clamp(0, (var(--s2-enter, 0) - 0.35) * 1.55, 1) * clamp(0, 1 - var(--s2-exit, 0) * 2.3, 1))',
          transform:
            'translate3d(calc(var(--s2-exit, 0) * -42vw), calc((1 - var(--s2-enter, 0)) * 36px), calc((1 - var(--s2-enter, 0)) * -180px))',
          willChange: 'transform, opacity',
        }}
      >
        <div
          className="arch-preserve-3d relative flex h-full w-full items-center"
          style={
            {
              '--frame-w': 'min(780px, 60vw)',
              '--frame-gap': 'min(74px, 5vw)',
              '--frame-stride': 'calc(var(--frame-w) + var(--frame-gap))',
            } as React.CSSProperties
          }
        >
          <div
            className="arch-preserve-3d flex items-center"
            style={{
              gap: 'var(--frame-gap)',
              paddingLeft: 'calc(50vw - var(--frame-w) / 2)',
              paddingRight: 'calc(50vw - var(--frame-w) / 2)',
              transform: `translate3d(calc(var(--s2-glide, 0) * -${Math.max(0, filtered.length - 1)} * var(--frame-stride)), 0, 0)`,
              willChange: 'transform',
            }}
          >
            {filtered.map((project, idx) => {
              const isCentered = idx === safeIdx;
              const delta = idx - safeIdx;
              const dist = Math.abs(delta);
              const art = PROJECT_ART_MAP[project.id] ?? '/art/proj-nest-ui-2026.webp';

              const arcZ = isCentered ? 0 : dist === 1 ? -95 : -170;
              const arcY = isCentered ? 0 : idx % 2 === 0 ? -12 : 12;
              const arcRotY = isCentered ? 0 : Math.max(-14, Math.min(14, delta * -10));

              return (
                <article
                  key={project.id}
                  aria-current={isCentered ? 'true' : undefined}
                  className="relative shrink-0 transition-[transform,opacity] duration-500 ease-out"
                  style={{
                    width: 'var(--frame-w)',
                    transformOrigin: '50% 0%',
                    transform: `translate3d(0, ${arcY}px, ${arcZ}px) rotateY(${arcRotY}deg) rotate(calc(var(--scroll-v, 0) * ${isCentered ? -1.8 : -2.6}deg))`,
                    opacity: isCentered ? 1 : dist === 1 ? 0.42 : 0.14,
                  }}
                >
                  <div className="grid grid-cols-12 items-center gap-7 xl:gap-8">
                    {/* Left 7 Cols: Recessed 300gsm Shadowbox Diorama Plate suspended by twin twine cords */}
                    <div
                      ref={isCentered ? activeBoxRef : undefined}
                      onPointerMove={isCentered ? handleBoxMove : undefined}
                      onPointerLeave={isCentered ? handleBoxLeave : undefined}
                      className="relative col-span-7"
                      style={{ '--box-x': 0, '--box-y': 0 } as React.CSSProperties}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-[16%] -top-28 flex justify-between"
                      >
                        <span className="block h-28 w-[1.5px] bg-gradient-to-b from-[#e8cfa3]/0 via-[#e8cfa3]/45 to-[#e8cfa3]/85" />
                        <span className="block h-28 w-[1.5px] bg-gradient-to-b from-[#e8cfa3]/0 via-[#e8cfa3]/45 to-[#e8cfa3]/85" />
                      </div>

                      <button
                        type="button"
                        tabIndex={interactive && isCentered ? 0 : -1}
                        onClick={() =>
                          isCentered ? onOpenProject(project.id) : onSelectPlate(idx)
                        }
                        aria-label={`${ui.projects.inspect[lang]}: ${project.title[lang]}`}
                        className="shadowbox-mat group relative block w-full p-3 text-left transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3ba63]"
                      >
                        <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 size-1.5 rounded-full bg-[#b58446]" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 size-1.5 rounded-full bg-[#b58446]" />

                        <div className="shadowbox-window relative aspect-[10/7] w-full overflow-hidden">
                          <div
                            className="h-full w-full transition-transform duration-300 ease-out"
                            style={{
                              transform: isCentered
                                ? 'scale(1.06) translate3d(calc(var(--box-x, 0) * -9px + var(--scroll-v, 0) * -7px), calc(var(--box-y, 0) * -6px), 0)'
                                : 'scale(1.03)',
                              willChange: 'transform',
                            }}
                          >
                            <Image
                              src={art}
                              alt={project.title[lang]}
                              width={800}
                              height={560}
                              loading="eager"
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Right 5 Cols: Diegetic Brass-Pinned Museum Placard */}
                    <div className="col-span-5">
                      <div className="paper-surface-cream relative border border-[#7d6245] px-5 py-5 shadow-[0_14px_28px_rgba(7,16,18,0.42)]">
                        <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 size-1.5 rounded-full bg-[#b58446]" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 size-1.5 rounded-full bg-[#b58446]" />

                        <p className="tabular-nums text-[11.5px] font-bold tracking-[0.02em] text-[#8c4f1d]">
                          {project.role[lang]} · {project.period[lang]}
                        </p>

                        <h3 className="font-display mt-1.5 text-[clamp(1.3rem,1.9vw,1.72rem)] font-bold leading-[1.14] tracking-[-0.02em] text-[#12212b]">
                          {project.title[lang]}
                        </h3>

                        <p className="mt-2.5 text-[14px] leading-[1.6] text-[#1e3039]">
                          {project.summary[lang]}
                        </p>

                        <p className="mt-3.5 border-t border-[#12212b]/14 pt-2.5 text-[11.5px] font-medium text-[#4a5c64]">
                          {project.tags.slice(0, 5).join(' · ')}
                        </p>

                        <button
                          type="button"
                          tabIndex={interactive && isCentered ? 0 : -1}
                          onClick={() => onOpenProject(project.id)}
                          className="group mt-4 inline-flex min-h-9 items-center gap-1.5 border-b-2 border-[#8c4f1d] pb-0.5 text-sm font-bold text-[#8c4f1d] transition-colors hover:border-[#12212b] hover:text-[#12212b]"
                        >
                          <span>{ui.projects.inspect[lang]}</span>
                          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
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

      {/* Bottom Conservatory Rail: Quiet Plate Notches + Brass Stepper Arrows */}
      <div
        className="relative z-20 mx-auto w-full max-w-[960px] px-8 pb-5 xl:max-w-[1060px] xl:pb-7"
        style={{
          opacity: 'calc(var(--s2-enter, 0) * (1 - var(--s2-exit, 0)))',
          transform: 'translate3d(calc(var(--s2-exit, 0) * -18vw), 0, 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-center justify-between gap-4 border-t border-[#f6efe0]/14 pt-3">
          <div className="flex items-center gap-2">
            {filtered.map((proj, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={`${proj.id}-notch`}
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
                        ? 'w-9 bg-[#f3ba63]'
                        : 'w-4 bg-[#f6efe0]/28 group-hover:w-6 group-hover:bg-[#f6efe0]/65'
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
              className="inline-flex size-10 items-center justify-center text-[#cfe0dc] transition-colors hover:text-[#f3ba63]"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleStep(1)}
              aria-label={ui.projects.next[lang]}
              className="inline-flex size-10 items-center justify-center text-[#cfe0dc] transition-colors hover:text-[#f3ba63]"
            >
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
