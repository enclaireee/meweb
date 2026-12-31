'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { journey, ui, type Lang } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';
import {
  DuskLanternCordSvg,
  DuskSwallowSilhouetteSvg,
  PaperMotesField,
} from './KineticPaperAccents';

/**
 * Hand-cut pleated washi lanterns flanking the upper twilight veranda, clear of
 * all center typography while swinging softly with both idle breeze and scroll velocity (`--scroll-v`).
 */
const DUSK_LANTERNS = [
  { left: '4.5%', top: '60px', size: 46, sway: 16, breezeDur: '5.8s', delay: '-0.6s' },
  { left: '11.5%', top: '72px', size: 38, sway: -13, breezeDur: '4.9s', delay: '-2.1s' },
  { left: '88.5%', top: '72px', size: 38, sway: 13, breezeDur: '5.3s', delay: '-3.4s' },
  { left: '95.5%', top: '60px', size: 46, sway: -16, breezeDur: '6.2s', delay: '-1.5s' },
] as const;

const MOBILE_LANTERNS = [
  { side: 'left-[7%]', top: '52px', size: 34, dur: '5.4s', delay: '-0.8s' },
  { side: 'right-[7%]', top: '52px', size: 34, dur: '6.1s', delay: '-2.7s' },
] as const;

export const DUSK_PLAYBILL_COUNT = journey.leadership.roles.length + 1; // 4 roles + 1 Recognition Ledger

/**
 * Act 4 — The Dusk Lantern Veranda (Borderless Open-Sky Twilight Folios).
 *
 * - Mobile / Tablet (`flow`): Twilight veranda crowned with carved eaves &
 *   flanking swaying pleated washi lanterns, clean segmented Leadership /
 *   Recognition paper switch, swipe-snap Leadership folios, and instant-scan
 *   Awards ledger.
 * - Desktop (`stage`): Continuous 100svh dusk veranda theater.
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
  const [flowTab, setFlowTab] = useState<'roles' | 'awards'>('roles');
  const [flowRoleIdx, setFlowRoleIdx] = useState(0);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);

  const roles = journey.leadership.roles;
  const awards = journey.leadership.awards;
  const totalCount = roles.length + 1;
  const safeIdx = Math.min(Math.max(0, activeIndex), totalCount - 1);

  const handleSelect = (idx: number) => {
    const clamped = (idx + totalCount) % totalCount;
    onSelectPlaybill?.(clamped);
  };

  const scrollRoleTo = useCallback((idx: number) => {
    const deck = deckRef.current;
    const slide = slideRefs.current[idx];
    if (!deck || !slide) return;
    const targetLeft = slide.offsetLeft - (deck.clientWidth - slide.clientWidth) / 2;
    deck.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, []);

  const handleMobileRoleStep = (delta: number) => {
    const next = (flowRoleIdx + delta + roles.length) % roles.length;
    setFlowRoleIdx(next);
    scrollRoleTo(next);
  };

  // Track active centered Leadership folio during native touch swipes
  useEffect(() => {
    if (mode !== 'flow' || flowTab !== 'roles') return;
    const deck = deckRef.current;
    if (!deck) return;

    let rafId = 0;
    const syncIdx = () => {
      rafId = 0;
      const center = deck.scrollLeft + deck.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < roles.length; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const slideCenter = el.offsetLeft + el.clientWidth / 2;
        const d = Math.abs(slideCenter - center);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      setFlowRoleIdx((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncIdx);
    };

    deck.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      deck.removeEventListener('scroll', onScroll);
    };
  }, [mode, flowTab, roles.length]);

  // MOBILE / TABLET / REDUCED-MOTION FLOW EDITION
  if (mode === 'flow') {
    const padNum = (n: number) => String(n).padStart(2, '0');

    return (
      <section
        id="leadership"
        aria-labelledby="leadership-heading-flow"
        className="relative scroll-mt-14 overflow-hidden bg-[#241a28] pb-16"
      >
        {/* Twilight Dusk Veranda Canopy with Flanking Pleated Washi Lanterns */}
        <div
          aria-hidden
          className="relative h-[225px] w-full overflow-hidden bg-gradient-to-b from-[#1e1726] via-[#34263b] to-[#241a28] sm:h-[275px]"
        >
          <div className="paper-grain absolute inset-0 opacity-24 mix-blend-multiply" />
          <PaperMotesField variant="dusk" className="z-20 opacity-85" />

          <Image
            src="/art/dusk-pavilion-eaves.webp"
            alt=""
            width={1440}
            height={390}
            unoptimized
            className="paper-shadow-wing absolute inset-x-0 top-0 z-30 h-[66px] w-full select-none object-cover object-top sm:h-[92px]"
          />

          {/* Two swaying hand-cut pleated washi paper lanterns flanking the open dusk sky */}
          {MOBILE_LANTERNS.map((lantern, idx) => (
            <div
              key={idx}
              className={`absolute z-20 ${lantern.side}`}
              style={{ top: lantern.top, width: `${lantern.size}px` }}
            >
              <div
                className="paper-lantern-breeze relative"
                style={{
                  animationDuration: lantern.dur,
                  animationDelay: lantern.delay,
                }}
              >
                <span
                  aria-hidden
                  className="paper-lantern-ember pointer-events-none absolute left-1/2 top-[44%] -z-10 size-[145%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(247, 197, 107, 0.56) 0%, rgba(232, 146, 72, 0.16) 54%, rgba(232, 146, 72, 0) 76%)',
                    animationDelay: lantern.delay,
                  }}
                />
                <Image
                  src="/art/lantern-cutout.webp"
                  alt=""
                  width={180}
                  height={260}
                  unoptimized
                  className="paper-lantern-shadow relative block h-auto w-full select-none"
                />
              </div>
            </div>
          ))}

          {/* Sinking sunset disc & dusk swallows */}
          <div className="paper-sky-cutout absolute left-1/2 top-[34%] z-0 size-20 -translate-x-1/2 rounded-full border-2 border-[#8e462c] bg-[#e59256] shadow-[0_0_40px_rgba(229,146,86,0.3)] sm:size-26" />
          <DuskSwallowSilhouetteSvg className="absolute left-1/2 top-[28%] z-10 w-[180px] -translate-x-1/2" />

          <Image
            src="/art/layer-dusk-mountains.webp"
            alt=""
            width={1344}
            height={360}
            unoptimized
            className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[72%] w-[116%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/layer-dusk-pines.webp"
            alt=""
            width={1344}
            height={320}
            unoptimized
            className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[56%] w-[116%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <div
            className="absolute inset-x-0 bottom-0 z-30 h-14"
            style={{
              background:
                'linear-gradient(180deg, rgba(36,26,40,0) 0%, rgba(36,26,40,0.88) 72%, #241a28 100%)',
            }}
          />
        </div>

        {/* Header + Tactile Two-Segment Dusk Switch */}
        <div className="relative z-10 mx-auto max-w-4xl px-5 pt-3 sm:px-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="leadership-heading-flow"
              className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-[#f4ecdc] sm:text-4xl"
            >
              {journey.leadership.heading[lang]}
            </h2>
            {flowTab === 'roles' && (
              <span className="tabular-nums shrink-0 text-xs font-bold tracking-[0.06em] text-[#f0b36a]">
                {padNum(flowRoleIdx + 1)} / {padNum(roles.length)}
              </span>
            )}
          </div>

          <div
            role="tablist"
            aria-label={journey.leadership.heading[lang]}
            className="mt-4 grid grid-cols-2 border border-[#f4ecdc]/18 bg-[#1d1521]/80 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={flowTab === 'roles'}
              onClick={() => setFlowTab('roles')}
              className={`min-h-11 text-sm font-bold transition-colors ${
                flowTab === 'roles'
                  ? 'bg-[#36283b] text-[#f0b36a] shadow-[inset_0_-2px_0_#f0b36a]'
                  : 'text-[#d9c4b0] active:text-[#fff7e8]'
              }`}
            >
              {ui.leadership.rolesTab[lang]}{' '}
              <span className="tabular-nums text-xs opacity-75">({roles.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={flowTab === 'awards'}
              onClick={() => setFlowTab('awards')}
              className={`min-h-11 text-sm font-bold transition-colors ${
                flowTab === 'awards'
                  ? 'bg-[#36283b] text-[#f0b36a] shadow-[inset_0_-2px_0_#f0b36a]'
                  : 'text-[#d9c4b0] active:text-[#fff7e8]'
              }`}
            >
              {ui.leadership.awardsTab[lang]}{' '}
              <span className="tabular-nums text-xs opacity-75">({awards.length})</span>
            </button>
          </div>
        </div>

        {/* Content: Swipeable Twilight Playbill Deck OR Instant-Scan Recognition Ledger */}
        {flowTab === 'roles' ? (
          <div className="relative z-10 mt-6">
            <div
              ref={deckRef}
              className="mobile-snap-deck no-scrollbar flex items-stretch gap-4 overflow-x-auto px-[6vw] pb-2 sm:gap-6 sm:px-[10vw]"
              style={{ scrollPaddingInline: '6vw' }}
            >
              {roles.map((role, idx) => {
                const isCentered = idx === flowRoleIdx;
                const orgText = typeof role.org === 'string' ? role.org : role.org[lang];

                return (
                  <article
                    key={`${orgText}-dusk-m-${idx}`}
                    ref={(el) => {
                      slideRefs.current[idx] = el;
                    }}
                    aria-current={isCentered ? 'true' : undefined}
                    className={`w-[86vw] max-w-[400px] shrink-0 snap-center border-t border-[#f4ecdc]/16 pt-5 transition-[transform,opacity] duration-300 sm:w-[76vw] sm:max-w-[500px] ${
                      isCentered ? 'scale-100 opacity-100' : 'scale-[0.95] opacity-45'
                    }`}
                  >
                    <h3 className="font-display text-[1.5rem] font-bold leading-[1.15] tracking-[-0.02em] text-[#fff7e8] sm:text-3xl">
                      {role.title[lang]}
                    </h3>

                    <p className="tabular-nums mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
                      <span className="text-[#f0b36a]">{orgText}</span>
                      <span aria-hidden className="text-[#f4ecdc]/35">
                        ·
                      </span>
                      <span className="text-[#d9c4b0]">{role.period[lang]}</span>
                      {role.badge && (
                        <>
                          <span aria-hidden className="text-[#f4ecdc]/35">
                            ·
                          </span>
                          <span className="whitespace-nowrap italic text-[#f0b36a]">
                            {role.badge[lang]}
                          </span>
                        </>
                      )}
                      {role.current && (
                        <>
                          <span aria-hidden className="text-[#f4ecdc]/35">
                            ·
                          </span>
                          <span className="text-[#c8dfcf]">{ui.projects.now[lang]}</span>
                        </>
                      )}
                    </p>

                    <p className="mt-4 max-w-[54ch] text-[15.5px] leading-[1.7] text-[#e6dcd6]">
                      {role.summary[lang]}
                    </p>

                    {role.projectId && (
                      <button
                        type="button"
                        onClick={() => onOpenProject(role.projectId!)}
                        className="mt-5 inline-flex min-h-11 items-center gap-2 border-b-2 border-[#f0b36a] pb-0.5 text-sm font-bold text-[#f0b36a] active:opacity-80"
                      >
                        <span>{ui.projects.related[lang]}</span>
                        <ArrowRightIcon className="size-3.5" />
                      </button>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="mx-auto mt-5 max-w-4xl px-5 sm:px-8">
              <div className="flex items-center justify-between border-t border-[#f4ecdc]/14 pt-3">
                <div className="flex items-center gap-1.5">
                  {roles.map((role, idx) => {
                    const active = idx === flowRoleIdx;
                    return (
                      <button
                        key={`flow-dusk-${idx}`}
                        type="button"
                        onClick={() => scrollRoleTo(idx)}
                        aria-label={role.title[lang]}
                        aria-current={active ? 'step' : undefined}
                        className="inline-flex min-h-11 items-center px-0.5"
                      >
                        <span
                          className={`block h-[2.5px] transition-all duration-300 ${
                            active ? 'w-8 bg-[#f0b36a]' : 'w-3.5 bg-[#f4ecdc]/28'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMobileRoleStep(-1)}
                    aria-label={ui.projects.prev[lang]}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#d9c4b0] active:text-[#f0b36a]"
                  >
                    <ArrowLeftIcon className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMobileRoleStep(1)}
                    aria-label={ui.projects.next[lang]}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#d9c4b0] active:text-[#f0b36a]"
                  >
                    <ArrowRightIcon className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="paper-copy-settle relative z-10 mx-auto mt-5 max-w-4xl px-5 sm:px-8">
            <div className="divide-y divide-[#f4ecdc]/14 border-y border-[#f4ecdc]/16">
              {awards.map((award, idx) => (
                <div key={`${award.year}-${idx}`} className="grid grid-cols-12 items-baseline gap-3 py-4">
                  <span className="font-display tabular-nums col-span-3 text-lg font-bold text-[#f0b36a] sm:col-span-2">
                    {award.year}
                  </span>
                  <div className="col-span-9 sm:col-span-10">
                    <h3 className="font-display text-[1.08rem] font-bold leading-snug text-[#fff7e8]">
                      {award.title[lang]}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#d6c9c2]">
                      {award.detail[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  // CONTINUOUS 100SVH DESKTOP CINEMA STAGE (z-30: emerges cleanly out of Valley's Day-to-Dusk Sky Morph)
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
      {/* Unified twilight plum sky settling seamlessly over Valley's dusk morph wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#1e1726] via-[#34263b] to-[#241a28]"
        style={{
          opacity: 'var(--dusk-enter, 0)',
          willChange: 'opacity',
        }}
      >
        <div className="paper-grain absolute inset-0 opacity-24 mix-blend-multiply" />
      </div>

      {/* Rising twilight lantern fireflies drifting gently up from the dusk peaks */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0)))',
          willChange: 'opacity',
        }}
      >
        <PaperMotesField variant="dusk" />
      </div>

      {/* TOP CANOPY PLANE: Carved Twilight Eaves + Flanking Pleated Washi Lanterns (zero text overlap) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[52px] z-30 h-[155px] overflow-visible"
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
          className="paper-shadow-wing absolute inset-x-0 top-0 z-20 h-[76px] w-full select-none object-cover object-top xl:h-[86px]"
        />

        <DuskLanternCordSvg className="absolute inset-x-0 top-0 z-10 h-[120px] w-full" />

        {/* Four generous hand-cut pleated washi paper lanterns flanking the open twilight sky */}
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
            <div
              className="paper-lantern-breeze relative"
              style={{
                animationDuration: lantern.breezeDur,
                animationDelay: lantern.delay,
              }}
            >
              {/* Soft flickering backlit candle-core aura behind pleated washi body */}
              <span
                aria-hidden
                className="paper-lantern-ember pointer-events-none absolute left-1/2 top-[43%] -z-10 size-[135%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(247, 197, 107, 0.52) 0%, rgba(232, 146, 72, 0.16) 52%, rgba(232, 146, 72, 0) 74%)',
                  animationDelay: lantern.delay,
                }}
              />
              <Image
                src="/art/lantern-cutout.webp"
                alt=""
                width={180}
                height={260}
                unoptimized
                className="paper-lantern-shadow relative block h-auto w-full select-none"
              />
            </div>
          </div>
        ))}
      </div>

      {/* LOWER HORIZON DEPTH PLANES: Low Sinking Sunset Disc + Twilight Swallows + Terracotta Peaks + Deep Plum Pines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[36vh] overflow-hidden"
        style={{
          transform: 'translate3d(0, calc((1 - var(--dusk-enter, 0)) * 42vh), 0)',
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0) * 0.45))',
          willChange: 'transform, opacity',
        }}
      >
        {/* Sinking sunset paper disc nestled low behind the terracotta mountain crest */}
        <div
          className="paper-sky-cutout absolute left-1/2 top-[24%] z-0 size-28 rounded-full border-2 border-[#8e462c] bg-[#e59256] shadow-[0_0_54px_rgba(229,146,86,0.35)] xl:size-32"
          style={{
            transform:
              'translate3d(calc(-50% + var(--dusk-scroll, 0) * -4vw), calc(var(--dusk-scroll, 0) * 44px), 0)',
            willChange: 'transform',
          }}
        />

        {/* Distant twilight swallow silhouettes crossing the sunset glow */}
        <DuskSwallowSilhouetteSvg className="absolute left-1/2 top-[16%] z-10 w-[230px] -translate-x-1/2" />

        <Image
          src="/art/layer-dusk-mountains.webp"
          alt=""
          width={1344}
          height={360}
          unoptimized
          className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[78%] w-[114%] max-w-none select-none object-cover object-top"
          style={{
            transform: 'translate3d(calc(-50% + var(--dusk-scroll, 0) * -5vw), 0, 0)',
            willChange: 'transform',
          }}
        />

        <Image
          src="/art/layer-dusk-pines.webp"
          alt=""
          width={1344}
          height={320}
          unoptimized
          className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[60%] w-[114%] max-w-none select-none object-cover object-top"
          style={{
            transform: 'translate3d(calc(-50% + var(--dusk-scroll, 0) * 6vw), 0, 0)',
            willChange: 'transform',
          }}
        />

        <div
          className="absolute inset-x-0 bottom-0 z-30 h-24"
          style={{
            background:
              'linear-gradient(180deg, rgba(36,26,40,0) 0%, rgba(36,26,40,0.88) 72%, #241a28 100%)',
          }}
        />
      </div>

      {/* PAVILION HEADER BAR — whisper-clean title + simple Leadership / Recognition switch */}
      <div
        className="relative z-20 mx-auto w-full max-w-[920px] px-8 pt-[140px] xl:max-w-[1000px] xl:pt-[152px]"
        style={{
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0)))',
          transform: 'translate3d(0, calc((1 - var(--dusk-enter, 0)) * 26px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-end justify-between gap-6 border-b border-[#f4ecdc]/18 pb-3.5">
          <h2
            id="leadership-heading"
            className="font-display text-[clamp(1.65rem,2.75vw,2.45rem)] font-bold leading-none tracking-[-0.025em] text-[#fff7e8]"
          >
            {journey.leadership.heading[lang]}
          </h2>

          <div className="flex items-center gap-6">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(0)}
              className={`relative inline-flex min-h-9 items-center text-sm font-semibold transition-colors ${
                !isHonorsActive ? 'text-[#f0b36a]' : 'text-[#d9c4b0] hover:text-[#fff7e8]'
              }`}
            >
              <span>{ui.leadership.rolesTab[lang]}</span>
              {!isHonorsActive && (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#f0b36a]" />
              )}
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(roles.length)}
              className={`relative inline-flex min-h-9 items-center text-sm font-semibold transition-colors ${
                isHonorsActive ? 'text-[#f0b36a]' : 'text-[#d9c4b0] hover:text-[#fff7e8]'
              }`}
            >
              <span>{ui.leadership.awardsTab[lang]}</span>
              {isHonorsActive && (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#f0b36a]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* CENTER STAGE: Borderless Open-Sky Twilight Folios gliding smoothly above the terracotta ridge */}
      <div
        className="relative z-20 flex flex-1 items-center overflow-hidden pb-20 xl:pb-24"
        style={{
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0)))',
          transform:
            'translate3d(0, calc((1 - var(--dusk-enter, 0)) * 36px + var(--dusk-exit, 0) * -18px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div
          className="relative flex w-full items-center"
          style={
            {
              '--folio-w': 'min(840px, 68vw)',
              '--folio-gap': 'min(96px, 7vw)',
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
            {/* Open-Sky Leadership Folios (Zero boxed SaaS card, zero eyebrow, zero numbered prefixes) */}
            {roles.map((role, idx) => {
              const isCentered = idx === safeIdx;
              const dist = Math.abs(idx - safeIdx);
              const orgText = typeof role.org === 'string' ? role.org : role.org[lang];

              return (
                <article
                  key={`${orgText}-${idx}`}
                  onClick={() => !isCentered && handleSelect(idx)}
                  className={`shrink-0 transition-[transform,opacity] duration-300 ease-out ${
                    isCentered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                  style={{
                    width: 'var(--folio-w)',
                    transform: isCentered ? 'scale(1)' : 'scale(0.92)',
                    opacity: isCentered ? 1 : dist === 1 ? 0.22 : 0.06,
                  }}
                >
                  <h3 className="font-display max-w-[18ch] text-[clamp(2rem,3.4vw,3.15rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#fff7e8]">
                    {role.title[lang]}
                  </h3>

                  <p className="tabular-nums mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-semibold xl:text-base">
                    <span className="text-[#f0b36a]">{orgText}</span>
                    <span aria-hidden className="text-[#f4ecdc]/35">
                      ·
                    </span>
                    <span className="text-[#d9c4b0]">{role.period[lang]}</span>
                    {role.badge && (
                      <>
                        <span aria-hidden className="text-[#f4ecdc]/35">
                          ·
                        </span>
                        <span className="italic text-[#f0b36a]">{role.badge[lang]}</span>
                      </>
                    )}
                    {role.current && (
                      <>
                        <span aria-hidden className="text-[#f4ecdc]/35">
                          ·
                        </span>
                        <span className="text-[#c8dfcf]">{ui.projects.now[lang]}</span>
                      </>
                    )}
                  </p>

                  <p className="mt-5 max-w-[54ch] text-[16px] leading-[1.72] text-[#ece3de] xl:text-[17.5px]">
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

            {/* Borderless Open-Sky Recognition Ledger (zero boxed container, zero duplicate heading) */}
            <article
              onClick={() => !isHonorsActive && handleSelect(roles.length)}
              className={`shrink-0 transition-[transform,opacity] duration-300 ease-out ${
                isHonorsActive ? 'cursor-default' : 'cursor-pointer'
              }`}
              style={{
                width: 'var(--folio-w)',
                transform: isHonorsActive ? 'scale(1)' : 'scale(0.92)',
                opacity: isHonorsActive
                  ? 1
                  : Math.abs(roles.length - safeIdx) === 1
                    ? 0.22
                    : 0.06,
              }}
            >
              <div className="divide-y divide-[#f4ecdc]/16 border-y border-[#f4ecdc]/16">
                {awards.map((award, idx) => (
                  <div
                    key={`${award.year}-${idx}`}
                    className="grid grid-cols-12 items-baseline gap-4 py-3.5 xl:py-4"
                  >
                    <span className="font-display tabular-nums col-span-2 text-lg font-bold text-[#f0b36a] xl:text-xl">
                      {award.year}
                    </span>
                    <div className="col-span-10">
                      <h4 className="font-display text-lg font-bold leading-snug text-[#fff7e8] xl:text-xl">
                        {award.title[lang]}
                      </h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#dfd3cc] xl:text-sm">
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

      {/* BOTTOM DUSK VERANDA RAIL: Quiet Hairline Notches + Borderless Stepper Arrows */}
      <div
        className="relative z-20 mx-auto w-full max-w-[920px] px-8 pb-6 xl:max-w-[1000px] xl:pb-8"
        style={{
          opacity: 'calc(var(--dusk-enter, 0) * (1 - var(--dusk-exit, 0)))',
          willChange: 'opacity',
        }}
      >
        <div className="flex items-center justify-between gap-6 border-t border-[#f4ecdc]/16 pt-3">
          <div className="flex items-center gap-2">
            {Array.from({ length: totalCount }).map((_, idx) => {
              const active = idx === safeIdx;
              const label =
                idx < roles.length
                  ? `${roles[idx]!.title[lang]} — ${
                      typeof roles[idx]!.org === 'string'
                        ? roles[idx]!.org
                        : roles[idx]!.org[lang]
                    }`
                  : ui.leadership.awardsTab[lang];
              return (
                <button
                  key={`dusk-step-${idx}`}
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => handleSelect(idx)}
                  aria-label={label}
                  aria-current={active ? 'step' : undefined}
                  title={label}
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(safeIdx - 1)}
              aria-label={ui.projects.prev[lang]}
              className="inline-flex min-h-10 min-w-10 items-center justify-center text-[#d9c4b0] transition-colors hover:text-[#f0b36a]"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelect(safeIdx + 1)}
              aria-label={ui.projects.next[lang]}
              className="inline-flex min-h-10 min-w-10 items-center justify-center text-[#d9c4b0] transition-colors hover:text-[#f0b36a]"
            >
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
