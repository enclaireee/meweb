'use client';

import Image from 'next/image';
import { useState } from 'react';
import { journey, ui, type Lang } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';

const DUSK_LANTERNS = [
  { left: '15%', top: '66px', size: 32, sway: 15 },
  { left: '32%', top: '76px', size: 30, sway: -12 },
  { left: '50%', top: '80px', size: 36, sway: 17 },
  { left: '68%', top: '76px', size: 30, sway: -13 },
  { left: '85%', top: '66px', size: 32, sway: 15 },
] as const;

export const DUSK_PLAYBILL_COUNT = journey.leadership.roles.length + 1; // 4 roles + 1 Archival Recognition Folio

/**
 * Act 4 — The Dusk Lantern Pavilion (Kamishibai Twilight Playbills).
 *
 * Emerges seamlessly out of Act 3B's live Day-to-Dusk sky morph:
 * - Carved plum-and-gold pavilion veranda eaves (`dusk-pavilion-eaves.webp`) & five
 *   pleated washi lanterns drop from the top proscenium, swinging with scroll inertia (`--scroll-v`)
 * - Sinking coral sunset paper disc, terracotta dusk peaks, and deep plum pines frame the twilight horizon
 * - Replaces normal 2-column webpage lists with 5 horizontal lantern-lit Kamishibai folios
 *   (4 Leadership Playbills + 1 Archival Recognition Honors Folio) gliding across the dusk terrace!
 */
export function LeadershipTerrace({
  lang,
  mode = 'stage',
  visible = true,
  interactive = true,
  activeIndex = 0,
  onSelectPlaybill,
  onOpenProject,
}: {
  lang: Lang;
  mode?: 'stage' | 'flow';
  visible?: boolean;
  interactive?: boolean;
  activeIndex?: number;
  onSelectPlaybill?: (index: number) => void;
  onOpenProject: (id: string) => void;
}) {
  const [flowIdx, setFlowIdx] = useState(0);
  const roles = journey.leadership.roles;
  const awards = journey.leadership.awards;
  const totalCount = roles.length + 1;
  const safeIdx = Math.min(Math.max(0, mode === 'flow' ? flowIdx : activeIndex), totalCount - 1);

  const handleSelect = (idx: number) => {
    const clamped = (idx + totalCount) % totalCount;
    if (mode === 'flow') {
      setFlowIdx(clamped);
    } else {
      onSelectPlaybill?.(clamped);
    }
  };

  // MOBILE / TABLET / REDUCED-MOTION FLOW EDITION
  if (mode === 'flow') {
    const isHonors = safeIdx === roles.length;
    const activeRole = !isHonors ? roles[safeIdx] ?? roles[0]! : null;

    return (
      <section
        id="leadership"
        aria-labelledby="leadership-heading-flow"
        className="relative scroll-mt-14 overflow-hidden bg-[#261c29] pb-16"
      >
        {/* Twilight Dusk Veranda Horizon */}
        <div
          aria-hidden
          className="relative h-[220px] w-full overflow-hidden bg-gradient-to-b from-[#284246] via-[#4a3e48] to-[#261c29] sm:h-[280px]"
        >
          <div className="paper-grain absolute inset-0 opacity-24 mix-blend-multiply" />
          <Image
            src="/art/dusk-pavilion-eaves.webp"
            alt=""
            width={1440}
            height={390}
            unoptimized
            className="paper-shadow-wing absolute inset-x-0 top-0 z-30 h-[76px] w-full select-none object-cover object-top sm:h-[104px]"
          />
          <div className="paper-sky-cutout absolute left-1/2 top-[26%] z-0 size-20 -translate-x-1/2 rounded-full border-2 border-[#8e462c] bg-[#e59256] sm:size-28" />
          <Image
            src="/art/layer-dusk-mountains.webp"
            alt=""
            width={1344}
            height={360}
            unoptimized
            className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[72%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/layer-dusk-pines.webp"
            alt=""
            width={1344}
            height={320}
            unoptimized
            className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[56%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <div
            className="absolute inset-x-0 bottom-0 z-30 h-12"
            style={{
              background:
                'linear-gradient(180deg, rgba(38,28,41,0) 0%, rgba(38,28,41,0.85) 70%, #261c29 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-5 pt-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e8a764]/24 pb-5">
            <h2
              id="leadership-heading-flow"
              className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-[#f4ecdc] sm:text-4xl"
            >
              {journey.leadership.heading[lang]}
            </h2>

            <div className="flex items-center gap-5 text-sm font-semibold">
              <button
                type="button"
                onClick={() => handleSelect(0)}
                className={`min-h-10 border-b-2 pb-1 transition-colors ${
                  !isHonors
                    ? 'border-[#f0b36a] text-[#f0b36a]'
                    : 'border-transparent text-[#d9c4b0]'
                }`}
              >
                {ui.leadership.rolesTab[lang]} ({roles.length})
              </button>
              <button
                type="button"
                onClick={() => handleSelect(roles.length)}
                className={`min-h-10 border-b-2 pb-1 transition-colors ${
                  isHonors
                    ? 'border-[#f0b36a] text-[#f0b36a]'
                    : 'border-transparent text-[#d9c4b0]'
                }`}
              >
                {ui.leadership.awardsTab[lang]} ({awards.length})
              </button>
            </div>
          </div>

          <div className="paper-dusk-folio mt-6 p-6 sm:p-8">
            {activeRole ? (
              <div>
                <div className="tabular-nums flex flex-wrap items-baseline justify-between gap-2 text-xs font-semibold text-[#d9c4b0]">
                  <span>
                    0{safeIdx + 1} / 0{totalCount} · {activeRole.period[lang]}
                  </span>
                  {activeRole.badge && (
                    <span className="italic text-[#f0b36a]">{activeRole.badge[lang]}</span>
                  )}
                </div>
                <h3 className="font-display mt-3 text-2xl font-bold text-[#fff7e8]">
                  {activeRole.title[lang]}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#f0b36a]">
                  {typeof activeRole.org === 'string' ? activeRole.org : activeRole.org[lang]}
                </p>
                <p className="mt-3.5 text-[15.5px] leading-[1.68] text-[#e2d7d1]">
                  {activeRole.summary[lang]}
                </p>
                {activeRole.projectId && (
                  <button
                    type="button"
                    onClick={() => onOpenProject(activeRole.projectId!)}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 border-b border-[#f0b36a] pb-0.5 text-sm font-bold text-[#f0b36a]"
                  >
                    <span>{ui.projects.related[lang]}</span>
                    <ArrowRightIcon className="size-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div>
                <p className="tabular-nums text-xs font-semibold text-[#f0b36a]">
                  0{totalCount} / 0{totalCount} · {ui.leadership.awardsTab[lang]}
                </p>
                <div className="mt-4 divide-y divide-[#e8a764]/20">
                  {awards.map((award, idx) => (
                    <div key={`${award.year}-${idx}`} className="grid grid-cols-12 gap-3 py-3.5">
                      <span className="font-display tabular-nums col-span-3 text-lg font-bold text-[#f0b36a]">
                        {award.year}
                      </span>
                      <div className="col-span-9">
                        <h3 className="font-display text-base font-bold text-[#fff7e8]">
                          {award.title[lang]}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#d6c9c2]">{award.detail[lang]}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-[#e8a764]/18 pt-4">
              <button
                type="button"
                onClick={() => handleSelect(safeIdx - 1)}
                aria-label={ui.projects.prev[lang]}
                className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-[#f4ecdc]"
              >
                <ArrowLeftIcon className="size-3.5" />
                <span>{ui.projects.prev[lang]}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelect(safeIdx + 1)}
                aria-label={ui.projects.next[lang]}
                className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-[#f0b36a]"
              >
                <span>{ui.projects.next[lang]}</span>
                <ArrowRightIcon className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // CONTINUOUS 100SVH DESKTOP CINEMA STAGE (z-30: emerges out of Valley's Day-to-Dusk Sky Morph!)
  const isHonorsActive = safeIdx === roles.length;

  return (
    <section
      id="leadership"
      aria-labelledby="leadership-heading"
      aria-hidden={!visible}
      className={`absolute inset-0 z-30 flex flex-col justify-between overflow-hidden ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Solid twilight plum backdrop settling seamlessly over Valley's dusk morph wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#284246] via-[#413542] to-[#261c29]"
        style={{
          opacity: 'var(--dusk-enter, 0)',
          willChange: 'opacity',
        }}
      >
        <div className="paper-grain absolute inset-0 opacity-24 mix-blend-multiply" />
      </div>

      {/* TOP CANOPY PLANE: Compact Carved Veranda Eaves + Garland + 5 Swinging Washi Lanterns strictly above heading! */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[52px] z-30 h-[145px] overflow-visible"
        style={{
          transform:
            'translate3d(0, calc((1 - var(--dusk-enter, 0)) * -120% - var(--dusk-exit, 0) * 120%), 0)',
          willChange: 'transform',
        }}
      >
        <Image
          src="/art/dusk-pavilion-eaves.webp"
          alt=""
          width={1440}
          height={390}
          priority
          unoptimized
          className="paper-shadow-wing absolute inset-x-0 top-0 z-20 h-[78px] w-full select-none object-cover object-top xl:h-[90px]"
        />

        {/* Delicate gold-ink catenary lantern garland suspended neatly beneath the eaves */}
        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="absolute inset-0 z-10 h-full w-full fill-none stroke-[#e8a764]/50"
          strokeWidth="1.5"
        >
          <path d="M100 58 Q720 102 1340 58" />
        </svg>

        {/* Five pleated washi paper lanterns swinging dynamically as velocity pendulums! */}
        {DUSK_LANTERNS.map((lantern, idx) => (
          <div
            key={idx}
            className="absolute z-10"
            style={{
              left: lantern.left,
              top: lantern.top,
              width: `${lantern.size}px`,
              transformOrigin: '50% 0%',
              transform: `translate3d(-50%, 0, 0) rotate(calc(var(--scroll-v, 0) * ${lantern.sway}deg))`,
              willChange: 'transform',
            }}
          >
            <Image
              src="/art/lantern-cutout.webp"
              alt=""
              width={180}
              height={260}
              unoptimized
              className="paper-lantern-shadow block h-auto w-full select-none"
            />
          </div>
        ))}
      </div>

      {/* LOWER HORIZON DEPTH PLANES: Coral Sunset Disc + Uncropped Terracotta Peaks + Plum Pines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[56vh] overflow-hidden"
        style={{
          transform:
            'translate3d(0, calc((1 - var(--dusk-enter, 0)) * 52vh), 0)',
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0) * 0.45))',
          willChange: 'transform, opacity',
        }}
      >
        <div
          className="paper-sky-cutout absolute left-1/2 top-[6%] z-0 size-32 rounded-full border-2 border-[#8e462c] bg-[#e59256] xl:size-36"
          style={{
            transform:
              'translate3d(calc(-50% + var(--dusk-scroll, 0) * -4vw), calc(var(--dusk-scroll, 0) * 58px), 0)',
            willChange: 'transform',
          }}
        />

        <Image
          src="/art/layer-dusk-mountains.webp"
          alt=""
          width={1344}
          height={360}
          unoptimized
          className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[68%] w-[114%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--dusk-scroll, 0) * -5vw), 0, 0)',
            willChange: 'transform',
          }}
        />

        <Image
          src="/art/layer-dusk-pines.webp"
          alt=""
          width={1344}
          height={320}
          unoptimized
          className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[52%] w-[114%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--dusk-scroll, 0) * 6vw), 0, 0)',
            willChange: 'transform',
          }}
        />

        <div
          className="absolute inset-x-0 bottom-0 z-30 h-20"
          style={{
            background:
              'linear-gradient(180deg, rgba(38,28,41,0) 0%, rgba(38,28,41,0.88) 72%, #261c29 100%)',
          }}
        />
      </div>

      {/* PAVILION HEADER BAR (positioned cleanly BELOW the lowest swinging lantern on both 1280x800 and 1440x900!) */}
      <div
        className="relative z-20 mx-auto w-full max-w-[1060px] px-10 pt-[196px] xl:pt-[206px]"
        style={{
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0)))',
          transform: 'translate3d(0, calc((1 - var(--dusk-enter, 0)) * 28px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-end justify-between gap-6 border-b border-[#e8a764]/28 pb-3">
          <div className="flex items-baseline gap-4">
            <h2
              id="leadership-heading"
              className="font-display text-[clamp(1.65rem,2.75vw,2.45rem)] font-bold leading-none tracking-[-0.025em] text-[#fff7e8]"
            >
              {journey.leadership.heading[lang]}
            </h2>
            <span className="tabular-nums text-xs font-semibold tracking-[0.06em] text-[#f0b36a]">
              0{safeIdx + 1} / 0{totalCount}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(0)}
              className={`relative inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold transition-colors ${
                !isHonorsActive
                  ? 'text-[#f0b36a]'
                  : 'text-[#d9c4b0] hover:text-[#fff7e8]'
              }`}
            >
              <span>{ui.leadership.rolesTab[lang]}</span>
              <span className="tabular-nums text-xs opacity-75">({roles.length})</span>
              {!isHonorsActive && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#f0b36a]"
                />
              )}
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(roles.length)}
              className={`relative inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold transition-colors ${
                isHonorsActive
                  ? 'text-[#f0b36a]'
                  : 'text-[#d9c4b0] hover:text-[#fff7e8]'
              }`}
            >
              <span>{ui.leadership.awardsTab[lang]}</span>
              <span className="tabular-nums text-xs opacity-75">({awards.length})</span>
              {isHonorsActive && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#f0b36a]"
                />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* CENTER STAGE: Gliding Kamishibai Twilight Playbills (items-center for crisp tailored playbill heights!) */}
      <div
        className="relative z-20 flex flex-1 items-center overflow-hidden"
        style={{
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0)))',
          transform:
            'translate3d(0, calc((1 - var(--dusk-enter, 0)) * 42px + var(--dusk-exit, 0) * -18px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div
          className="relative flex w-full items-center"
          style={
            {
              '--folio-w': 'min(740px, 62vw)',
              '--folio-gap': 'min(48px, 3.6vw)',
              '--folio-stride': 'calc(var(--folio-w) + var(--folio-gap))',
            } as React.CSSProperties
          }
        >
          <div
            className="flex items-center"
            style={{
              gap: 'var(--folio-gap)',
              paddingLeft: 'calc(50vw - var(--folio-w) / 2)',
              paddingRight: 'calc(50vw - var(--folio-w) / 2)',
              transform: `translate3d(calc(var(--dusk-scroll, 0) * -${totalCount - 1} * var(--folio-stride)), 0, 0)`,
              willChange: 'transform',
            }}
          >
            {/* Playbills 01–04: Leadership Roles */}
            {roles.map((role, idx) => {
              const isCentered = idx === safeIdx;
              const dist = Math.abs(idx - safeIdx);
              const orgText = typeof role.org === 'string' ? role.org : role.org[lang];

              return (
                <article
                  key={`${orgText}-${idx}`}
                  onClick={() => !isCentered && handleSelect(idx)}
                  className={`paper-dusk-folio shrink-0 p-7 transition-[transform,opacity] duration-300 ease-out xl:p-9 ${
                    isCentered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                  style={{
                    width: 'var(--folio-w)',
                    transform: isCentered
                      ? 'scale(1)'
                      : dist === 1
                        ? 'scale(0.88)'
                        : 'scale(0.78)',
                    opacity: isCentered ? 1 : dist === 1 ? 0.36 : 0.14,
                  }}
                >
                  <div className="tabular-nums flex flex-wrap items-baseline justify-between gap-3 border-b border-[#e8a764]/22 pb-3 text-xs font-semibold tracking-[0.04em] text-[#d9c4b0]">
                    <span>
                      <span className="text-[#f0b36a]">0{idx + 1}</span>
                      <span aria-hidden className="mx-2 opacity-50">
                        ·
                      </span>
                      <span>{role.period[lang]}</span>
                    </span>

                    <div className="flex items-center gap-3">
                      {role.badge && (
                        <span className="italic text-[#f0b36a]">{role.badge[lang]}</span>
                      )}
                      {role.current && (
                        <span className="text-[#c8dfcf]">{ui.projects.now[lang]}</span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display mt-5 text-[clamp(1.65rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#fff7e8]">
                    {role.title[lang]}
                  </h3>

                  <p className="mt-2 text-sm font-semibold tracking-[0.02em] text-[#f0b36a] xl:text-base">
                    {orgText}
                  </p>

                  <p className="mt-4 max-w-[58ch] text-[15.5px] leading-[1.7] text-[#e8ded8] xl:text-[16.5px]">
                    {role.summary[lang]}
                  </p>

                  {role.projectId && (
                    <div className="mt-6">
                      <button
                        type="button"
                        tabIndex={interactive && isCentered ? 0 : -1}
                        onClick={() => onOpenProject(role.projectId!)}
                        className="group inline-flex min-h-10 items-center gap-2 border-b-2 border-[#f0b36a] pb-0.5 text-sm font-bold text-[#f0b36a] transition-colors hover:border-[#fff7e8] hover:text-[#fff7e8]"
                      >
                        <span>{ui.projects.related[lang]}</span>
                        <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}

            {/* Playbill 05: Archival Recognition & Honors Folio */}
            <article
              onClick={() => !isHonorsActive && handleSelect(roles.length)}
              className={`paper-dusk-folio shrink-0 p-7 transition-[transform,opacity] duration-300 ease-out xl:p-8 ${
                isHonorsActive ? 'cursor-default' : 'cursor-pointer'
              }`}
              style={{
                width: 'var(--folio-w)',
                transform: isHonorsActive
                  ? 'scale(1)'
                  : Math.abs(roles.length - safeIdx) === 1
                    ? 'scale(0.88)'
                    : 'scale(0.78)',
                opacity: isHonorsActive
                  ? 1
                  : Math.abs(roles.length - safeIdx) === 1
                    ? 0.36
                    : 0.14,
              }}
            >
              <div className="flex items-baseline justify-between border-b border-[#e8a764]/22 pb-3">
                <h3 className="font-display text-xl font-bold text-[#fff7e8] xl:text-2xl">
                  {ui.leadership.awardsTab[lang]}
                </h3>
                <span className="tabular-nums text-xs font-semibold text-[#f0b36a]">
                  0{totalCount} / 0{totalCount}
                </span>
              </div>

              <div className="mt-2 divide-y divide-[#e8a764]/18">
                {awards.map((award, idx) => (
                  <div
                    key={`${award.year}-${idx}`}
                    className="grid grid-cols-12 items-baseline gap-4 py-3 xl:py-3.5"
                  >
                    <span className="font-display tabular-nums col-span-2 text-lg font-bold text-[#f0b36a] xl:text-xl">
                      {award.year}
                    </span>
                    <div className="col-span-10">
                      <h4 className="font-display text-base font-bold leading-snug text-[#fff7e8] xl:text-lg">
                        {award.title[lang]}
                      </h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#d6c9c2] xl:text-sm">
                        {award.detail[lang]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </div>

      {/* BOTTOM DUSK PAVILION PLAYBILL RAIL */}
      <div
        className="relative z-20 mx-auto w-full max-w-[1160px] px-12 pb-6 xl:pb-8"
        style={{
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0)))',
          willChange: 'opacity',
        }}
      >
        <div className="flex items-center justify-between gap-6 border-t border-[#e8a764]/20 pt-3.5">
          <div className="flex items-center gap-2">
            {Array.from({ length: totalCount }).map((_, idx) => {
              const active = idx === safeIdx;
              const label =
                idx < roles.length
                  ? typeof roles[idx]!.org === 'string'
                    ? roles[idx]!.org
                    : roles[idx]!.org[lang]
                  : ui.leadership.awardsTab[lang];
              return (
                <button
                  key={`dusk-step-${idx}`}
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => handleSelect(idx)}
                  aria-current={active ? 'step' : undefined}
                  className={`inline-flex min-h-9 items-center gap-2 px-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-b-2 border-[#f0b36a] text-[#fff7e8]'
                      : 'text-[#d9c4b0]/75 hover:text-[#fff7e8]'
                  }`}
                >
                  <span className="tabular-nums">0{idx + 1}</span>
                  {active && (
                    <span className="max-w-[220px] truncate text-[#f0b36a]">{label}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(safeIdx - 1)}
              aria-label={ui.projects.prev[lang]}
              className="inline-flex min-h-9 min-w-9 items-center justify-center border border-[#e8a764]/28 text-[#f4ecdc] transition-colors hover:border-[#f0b36a] hover:text-[#f0b36a]"
            >
              <ArrowLeftIcon className="size-3.5" />
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(safeIdx + 1)}
              aria-label={ui.projects.next[lang]}
              className="inline-flex min-h-9 min-w-9 items-center justify-center border border-[#e8a764]/28 text-[#f4ecdc] transition-colors hover:border-[#f0b36a] hover:text-[#f0b36a]"
            >
              <ArrowRightIcon className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
