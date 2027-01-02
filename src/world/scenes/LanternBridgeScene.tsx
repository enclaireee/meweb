'use client';

import Image from 'next/image';
import { journey, ui, type Lang, type RoleEntry } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/Icons';
import { PleatedLanternObject } from '../objects/PleatedLanternObject';
import { SwallowFlockSvg } from '../objects/WorldPropsSvg';

/**
 * Scene 4 — Twilight Lantern Bridge (Leadership & Recognition).
 *
 * Pure rosy-plum dusk sky-bridge:
 *  - Enters smoothly from below as the afternoon sky deepens to twilight.
 *  - 4 glowing pleated-washi lanterns with dangling calligraphed slips
 *    (Leadership roles) + 1 gilded Festival Honor Banner (Awards) hang from
 *    the bridge cables and swing with real scroll-velocity pendulum physics.
 *  - Exits via forward Z-depth push into the warm amber rose-window of Scene 5.
 */
export function LanternBridgeScene({
  lang,
  layout,
  visible = true,
  interactive = true,
  activeIndex,
  onSelectItem,
  onInspectRole,
  onInspectAwards,
}: {
  lang: Lang;
  layout: 'stage' | 'portrait';
  visible?: boolean;
  interactive?: boolean;
  activeIndex: number;
  onSelectItem: (idx: number) => void;
  onInspectRole: (role: RoleEntry, index: number) => void;
  onInspectAwards: () => void;
}) {
  const roles = journey.leadership.roles;
  const awards = journey.leadership.awards;
  const totalCount = roles.length + 1;
  const safeIdx = Math.min(Math.max(0, activeIndex), totalCount - 1);

  if (layout === 'portrait') {
    return (
      <section
        id="leadership"
        aria-labelledby="bridge-heading-portrait"
        className="relative scroll-mt-12 overflow-hidden bg-gradient-to-b from-[#452e4a] via-[#2c1e34] to-[#23192c] pb-14 pt-2"
      >
        {/* Distant Twilight Pagodas & Rising Kongming Sky-Lanterns */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[90px] h-[380px] opacity-85"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
          }}
        >
          <Image
            src="/art/arch-bridge-horizon.webp"
            alt=""
            width={1440}
            height={580}
            unoptimized
            className="h-full w-full select-none object-cover object-top"
          />
        </div>

        {/* Dusk Timber Bridge Canopy */}
        <div aria-hidden="true" className="pointer-events-none relative h-[108px] w-full overflow-hidden sm:h-[138px]">
          <Image
            src="/art/arch-bridge-canopy.webp"
            alt=""
            width={1440}
            height={240}
            unoptimized
            className="h-full w-full select-none object-cover object-top"
          />
          <div className="absolute right-[10%] top-[44%] w-[132px] opacity-80">
            <SwallowFlockSvg tone="dusk" className="h-auto w-full" />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8">
          <h2
            id="bridge-heading-portrait"
            className="font-display text-[1.95rem] font-bold leading-tight tracking-[-0.025em] text-[#fff6e6] sm:text-4xl"
          >
            {journey.leadership.heading[lang]}
          </h2>

          {/* Hanging Glowing Washi Lanterns Grid */}
          <div className="mt-4 grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2">
            {roles.map((role, idx) => (
              <PleatedLanternObject
                key={`${role.period.en}-${idx}`}
                role={role}
                lang={lang}
                active={true}
                interactive={true}
                swaySign={idx % 2 === 0 ? 1 : -1}
                breezeDur={`${5.1 + idx * 0.55}s`}
                breezeDelay={`${-idx * 1.1}s`}
                cordHeight={22}
                onInspect={() => onInspectRole(role, idx)}
              />
            ))}
          </div>

          {/* Hanging Festival Honor Banner (Recognition — 4 Awards) */}
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={onInspectAwards}
              className="paper-surface-cream group relative w-full max-w-lg border-2 border-[#c88c42] px-5 py-5 text-left shadow-[0_16px_32px_rgba(10,4,16,0.48)] transition-transform active:scale-[0.99]"
            >
              {/* Vermilion top lacquer dowel rod */}
              <span
                aria-hidden="true"
                className="absolute -inset-x-2 -top-2 h-2.5 rounded-full border border-[#2a1714] bg-[#9c3e2c]"
              />
              <h3 className="font-display text-lg font-bold text-[#8c4f1d]">
                {ui.leadership.awardsTab[lang]}
              </h3>
              <ul className="mt-3 divide-y divide-[#12212b]/12">
                {awards.map((aw, i) => (
                  <li key={`${aw.year}-${i}`} className="flex items-baseline gap-3 py-2 text-sm">
                    <span className="font-display tabular-nums shrink-0 font-bold text-[#8c4f1d]">
                      {aw.year}
                    </span>
                    <span className="font-semibold text-[#12212b]">{aw.title[lang]}</span>
                  </li>
                ))}
              </ul>
            </button>
          </div>
        </div>

        {/* Arched Stone Twilight Bridge Base */}
        <div aria-hidden="true" className="pointer-events-none relative mt-8 h-[160px] w-full overflow-hidden sm:h-[210px]">
          <Image
            src="/art/arch-bridge-arch.webp"
            alt=""
            width={1440}
            height={520}
            unoptimized
            className="absolute bottom-0 left-1/2 h-auto min-h-full w-[132%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
        </div>
      </section>
    );
  }

  // DESKTOP 2.5D CONTINUOUS STAGE MODE
  return (
    <section
      id="leadership"
      aria-labelledby="bridge-heading"
      aria-hidden={!visible}
      className={`arch-preserve-3d absolute inset-0 z-25 flex flex-col justify-between ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Deep Horizon (Z: -220px): Dusk Mountain-Islands, Warm-Lit Pagodas & Rising Sky-Lanterns */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[76vh]"
        style={{
          opacity: 'calc(var(--s4-enter, 0) * (1 - var(--s4-exit, 0)))',
          transform:
            'translate3d(calc(var(--s4-drift, 0) * -4vw + var(--ptr-x, 0) * -5px), calc((1 - var(--s4-enter, 0)) * 18vh + var(--s4-exit, 0) * -10vh), -220px) scale(calc(1.20 + var(--s4-exit, 0) * 0.18))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-bridge-horizon.webp"
          alt=""
          width={1440}
          height={580}
          unoptimized
          className="h-full w-full select-none object-cover object-bottom"
        />
      </div>

      {/* Upper Dusk Pavilion Canopy (Layered Curved Tiled Eaves + Corner Mini-Lanterns) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[122px]"
        style={{
          opacity: 'calc(var(--s4-enter, 0) * (1 - var(--s4-exit, 0)))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -8px), calc((1 - var(--s4-enter, 0)) * -95px + var(--s4-exit, 0) * -60px), 40px) scale(calc(1 + var(--s4-exit, 0) * 0.35))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-bridge-canopy.webp"
          alt=""
          width={1440}
          height={240}
          unoptimized
          className="h-full w-full select-none object-cover object-top"
        />
      </div>

      {/* Dusk Swallows Gliding Across Rosy Twilight Sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[14%] top-[22vh] z-10 w-[180px]"
        style={{
          opacity: 'calc(var(--s4-enter, 0) * (1 - var(--s4-exit, 0)))',
          transform:
            'translate3d(calc(var(--s4-drift, 0) * 16vw + var(--ptr-x, 0) * -12px), 0, -40px)',
          willChange: 'transform, opacity',
        }}
      >
        <SwallowFlockSvg tone="dusk" className="h-auto w-full opacity-80" />
      </div>

      {/* Lower Arched Stone-and-Timber Twilight Sky-Bridge with Toro Lanterns & Fairy Lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-4 z-10 h-[38vh]"
        style={{
          opacity: 'calc(var(--s4-enter, 0) * (1 - var(--s4-exit, 0)))',
          transform:
            'translate3d(calc(var(--s4-drift, 0) * -8vw + var(--ptr-x, 0) * -12px), calc((1 - var(--s4-enter, 0)) * 34vh + var(--s4-exit, 0) * 28vh), 40px) scale(calc(1 + var(--s4-exit, 0) * 0.42))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-bridge-arch.webp"
          alt=""
          width={1440}
          height={540}
          unoptimized
          className="mx-auto h-full w-[112%] max-w-none select-none object-cover object-top"
        />
      </div>

      {/* Foreground Shadowbox Twilight Willow Boughs & Glowing Firefly Motes (outer corners) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[24vh]"
        style={{
          opacity: 'calc(var(--s4-enter, 0) * (1 - var(--s4-exit, 0)))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -18px), calc((1 - var(--s4-enter, 0)) * 36vh + var(--s4-exit, 0) * 32vh), 105px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-bridge-fore.webp"
          alt=""
          width={1440}
          height={280}
          unoptimized
          className="h-full w-full select-none object-cover object-bottom"
        />
      </div>

      {/* Whisper Header Row (cleanly below eaves!) */}
      <div
        className="relative z-30 mx-auto w-full max-w-[1060px] px-10 pt-[84px] xl:px-12"
        style={{
          opacity: 'calc(var(--s4-enter, 0) * (1 - var(--s4-exit, 0)))',
          transform:
            'translate3d(0, calc((1 - var(--s4-enter, 0)) * 22px + var(--s4-exit, 0) * -32px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-baseline justify-between gap-6">
          <h2
            id="bridge-heading"
            className="font-display text-[clamp(1.65rem,2.7vw,2.4rem)] font-bold leading-none tracking-[-0.025em] text-[#fff6e6]"
          >
            {journey.leadership.heading[lang]}
          </h2>

          <div className="flex items-center gap-2">
            {Array.from({ length: totalCount }).map((_, idx) => (
              <button
                key={`bridge-step-${idx}`}
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={() => onSelectItem(idx)}
                aria-label={
                  idx < roles.length
                    ? roles[idx]!.title[lang]
                    : ui.leadership.awardsTab[lang]
                }
                aria-current={idx === safeIdx ? 'step' : undefined}
                className="inline-flex min-h-9 items-center py-2"
              >
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    idx === safeIdx
                      ? 'w-8 bg-[#f3ba63]'
                      : 'w-4 bg-[#f6efe0]/30 hover:bg-[#f6efe0]/65'
                  }`}
                />
              </button>
            ))}
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => onSelectItem((safeIdx - 1 + totalCount) % totalCount)}
              aria-label={ui.projects.prev[lang]}
              className="ml-2 inline-flex size-9 items-center justify-center text-[#dfd0c6] hover:text-[#f3ba63]"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => onSelectItem((safeIdx + 1) % totalCount)}
              aria-label={ui.projects.next[lang]}
              className="inline-flex size-9 items-center justify-center text-[#dfd0c6] hover:text-[#f3ba63]"
            >
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CENTER STAGE: Shared Hemp Cable + Swinging Pleated Washi Lanterns + Hanging Honor Banner */}
      <div
        className="arch-preserve-3d relative z-20 flex flex-1 items-start pt-4"
        style={{
          opacity: 'calc(var(--s4-enter, 0) * (1 - var(--s4-exit, 0)))',
          transform:
            'translate3d(0, calc((1 - var(--s4-enter, 0)) * 42px), calc(var(--s4-exit, 0) * 200px)) scale(calc(1 + var(--s4-exit, 0) * 0.28))',
          willChange: 'transform, opacity',
        }}
      >
        <div
          className="relative flex items-start gap-8 px-[12vw] xl:gap-11"
          style={{
            transform:
              'translate3d(calc(4vw + var(--s4-drift, 0) * -46vw + var(--ptr-x, 0) * -12px), 0, 0)',
            willChange: 'transform',
          }}
        >
          {/* Shared gilded hemp cable from which every lantern cord physically hangs */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[20vw] -right-[20vw] top-0 h-[1.5px] bg-gradient-to-r from-[#d89c6a]/20 via-[#e8b074]/75 to-[#d89c6a]/20"
          />
          {roles.map((role, idx) => (
            <div key={`${role.period.en}-lantern`} className="shrink-0">
              <PleatedLanternObject
                role={role}
                lang={lang}
                active={idx === safeIdx}
                interactive={interactive}
                swaySign={idx % 2 === 0 ? 1 : -1}
                breezeDur={`${5.0 + idx * 0.6}s`}
                breezeDelay={`${-idx * 1.2}s`}
                cordHeight={idx % 2 === 0 ? 34 : 58}
                onInspect={() => onInspectRole(role, idx)}
              />
            </div>
          ))}

          {/* Gilded Festival Honor Banner (Recognition — 4 Awards) */}
          <div
            className="shrink-0"
            style={{
              transformOrigin: '50% 0%',
              transform: 'rotate(calc(var(--scroll-v, 0) * -5deg))',
              willChange: 'transform',
            }}
          >
            <div className="arch-lantern-pendulum flex flex-col items-center" style={{ animationDuration: '6.4s' }}>
              <span aria-hidden="true" className="block h-10 w-[1.5px] bg-[#f3c379]/80" />
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={onInspectAwards}
                className={`paper-surface-cream group relative w-[330px] border-2 px-5 py-5 text-left transition-all duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3ba63] ${
                  safeIdx === roles.length
                    ? 'scale-100 border-[#d69648] shadow-[0_18px_36px_rgba(10,4,16,0.52)]'
                    : 'scale-[0.94] border-[#8a7357]/70 opacity-85 hover:opacity-100'
                }`}
              >
                {/* Crimson lacquer scroll rod */}
                <span
                  aria-hidden="true"
                  className="absolute -inset-x-2.5 -top-2 h-2.5 rounded-full border border-[#2a1714] bg-[#9c3e2c]"
                />
                <h3 className="font-display text-lg font-bold text-[#8c4f1d]">
                  {ui.leadership.awardsTab[lang]}
                </h3>
                <ul className="mt-2.5 divide-y divide-[#12212b]/12">
                  {awards.map((aw, i) => (
                    <li key={`${aw.year}-${i}`} className="py-2">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-display tabular-nums text-sm font-bold text-[#8c4f1d]">
                          {aw.year}
                        </span>
                        <span className="text-[13.5px] font-bold text-[#12212b]">
                          {aw.title[lang]}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-[#3d4f58]">{aw.detail[lang]}</p>
                    </li>
                  ))}
                </ul>
                {/* Hanging silk tassel notch at bottom of scroll */}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3.5 left-1/2 h-4 w-5 -translate-x-1/2 bg-[#9c3e2c] [clip-path:polygon(0_0,100%_0,100%_100%,50%_68%,0_100%)]"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
