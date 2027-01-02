'use client';

import Image from 'next/image';
import { journey, type Lang } from '@/content';
import { ClockworkGearsSvg } from '../objects/WorldPropsSvg';

const SWATCH_STOCKS = [
  {
    surface: 'paper-sheet-cotton',
    deckle: '/art/deckle-cotton.webp',
    tilt: -1.1,
    pinColor: '#b57c3a',
  },
  {
    surface: 'paper-stock-vellum',
    deckle: '/art/deckle-vellum.webp',
    tilt: 0.9,
    pinColor: '#9e6234',
  },
  {
    surface: 'paper-stock-kraft',
    deckle: '/art/deckle-kraft.webp',
    tilt: -0.7,
    pinColor: '#8c4f1d',
  },
  {
    surface: 'paper-sheet-cotton',
    deckle: '/art/deckle-linen.webp',
    tilt: 1.2,
    pinColor: '#b57c3a',
  },
] as const;

/**
 * Scene 5 — The Clockwork Scriptorium (Skills & Education).
 *
 * Pure cozy candlelit floating-island study:
 *  - Enters via forward Z-depth emergence through the circular leaded-glass
 *    oculus window while meshed brass cut-paper clockwork gears turn behind it.
 *  - Features an embossed Vellum Charter Scroll (Education) above 4 organically
 *    pinned hand-torn archival paper stock swatches (Cotton, Vellum, Kraft, Linen).
 *  - Exits via vertical skyward ascent straight out through the domed skylight
 *    into Scene 6's starlit Moonlit Observatory Spire.
 */
export function ScriptoriumScene({
  lang,
  layout,
  visible = true,
  interactive = true,
}: {
  lang: Lang;
  layout: 'stage' | 'portrait';
  visible?: boolean;
  interactive?: boolean;
}) {
  const edu = journey.skillsAndEducation.education;
  const groups = journey.skillsAndEducation.groups;

  if (layout === 'portrait') {
    return (
      <section
        id="skills"
        aria-labelledby="scriptorium-heading-portrait"
        className="relative scroll-mt-12 overflow-hidden bg-gradient-to-b from-[#251b1a] via-[#2e221d] to-[#1b1925] pb-16 pt-12"
      >
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply" />

        {/* Rotating Brass Clockwork Gears in Arched Twilight Skylight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 top-4 w-[240px] opacity-65 sm:right-6 sm:w-[300px]"
        >
          <ClockworkGearsSvg className="h-auto w-full" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8">
          <h2
            id="scriptorium-heading-portrait"
            className="font-display text-[1.95rem] font-bold leading-tight tracking-[-0.025em] text-[#f6efe0] sm:text-4xl"
          >
            {journey.skillsAndEducation.heading[lang]}
          </h2>

          {/* Embossed Vellum Education Charter Scroll */}
          <article className="paper-stock-vellum relative mt-6 border border-[#8c6c46] px-5 py-5 shadow-[0_14px_28px_rgba(8,5,4,0.45)]">
            <span aria-hidden="true" className="absolute left-2.5 top-2.5 size-2 rounded-full bg-[#b57c3a]" />
            <span aria-hidden="true" className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#b57c3a]" />
            <p className="font-display text-xl font-bold leading-snug text-[#12212b]">
              {edu.degree[lang]}
            </p>
            <p className="tabular-nums mt-1 text-sm font-semibold text-[#8c4f1d]">
              {edu.school} · <span className="text-[#3d4f58]">{edu.period[lang]}</span>
            </p>
            <p className="mt-2.5 text-[14.5px] leading-[1.64] text-[#223540]">
              {edu.coursework[lang]}
            </p>
          </article>

          {/* 4 Hand-Torn Pinned Archival Paper Stock Swatches */}
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {groups.map((group, idx) => {
              const stock = SWATCH_STOCKS[idx % SWATCH_STOCKS.length] ?? SWATCH_STOCKS[0];
              const itemsText =
                typeof group.items === 'string' ? group.items : group.items[lang];
              return (
                <article
                  key={`${group.label.en}-portrait`}
                  className={`${stock.surface} relative border border-[#8a7052]/65 px-5 pb-5 pt-6 shadow-[0_12px_24px_rgba(8,5,4,0.38)]`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -top-4 h-5 overflow-hidden"
                  >
                    <Image
                      src={stock.deckle}
                      alt=""
                      width={1440}
                      height={52}
                      unoptimized
                      className="h-full w-full select-none object-cover object-top"
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-2 size-2 -translate-x-1/2 rounded-full"
                    style={{ backgroundColor: stock.pinColor }}
                  />
                  <h3 className="font-display mt-1 text-lg font-bold text-[#12212b]">
                    {group.label[lang]}
                  </h3>
                  <p className="mt-2 text-[14.5px] font-medium leading-[1.65] text-[#1e3039]">
                    {itemsText}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // DESKTOP 2.5D CONTINUOUS STAGE MODE
  return (
    <section
      id="skills"
      aria-labelledby="scriptorium-heading"
      aria-hidden={!visible}
      className={`arch-preserve-3d absolute inset-0 z-30 flex items-center justify-center ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Deep Starlit Night Sky & Moonlit Paper Clouds visible right through the circular oculus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[27%] z-0 w-[390px] -translate-x-1/2 -translate-y-1/2 xl:w-[410px]"
        style={{
          opacity: 'calc(var(--s5-enter, 0) * (1 - var(--s5-exit, 0)))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -5px), calc(var(--s5-exit, 0) * 76svh + var(--ptr-y, 0) * -3px), -160px) scale(calc(0.92 + var(--s5-enter, 0) * 0.08))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-scriptorium-sky.webp"
          alt=""
          width={640}
          height={640}
          unoptimized
          className="h-auto w-full select-none"
        />
      </div>

      {/* Meshed Turning Brass Clockwork Gears visible cleanly inside the elevated upper oculus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[27%] z-0 w-[265px] -translate-x-1/2 -translate-y-1/2 xl:w-[300px]"
        style={{
          opacity: 'calc(var(--s5-enter, 0) * (1 - var(--s5-exit, 0)))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -10px), calc(var(--s5-exit, 0) * 86svh + var(--ptr-y, 0) * -6px), -90px) scale(calc(0.84 + var(--s5-enter, 0) * 0.16))',
          willChange: 'transform, opacity',
        }}
      >
        <ClockworkGearsSvg className="h-auto w-full" />
      </div>

      {/* Candlelit Timber Study Wall with Recessed Arched Bookshelves, Candle Sconces & Elevated Oculus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          opacity: 'calc(var(--s5-enter, 0) * (1 - var(--s5-exit, 0)))',
          transform:
            'translate3d(0, calc(var(--s5-exit, 0) * 108svh), calc((1 - var(--s5-enter, 0)) * -180px)) scale(calc(0.84 + var(--s5-enter, 0) * 0.16))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-scriptorium-frame.webp"
          alt=""
          width={1440}
          height={900}
          unoptimized
          className="h-full w-full select-none object-cover"
        />
      </div>

      {/* Drafting Board Artifacts cleanly framed between the left & right recessed bookshelves */}
      <div
        className="relative z-20 mx-auto flex h-full w-full max-w-[1020px] flex-col justify-end px-8 pb-[6.5vh] pt-[12vh] xl:max-w-[1060px]"
        style={{
          opacity:
            'calc(clamp(0, (var(--s5-enter, 0) - 0.35) * 1.55, 1) * clamp(0, 1 - var(--s5-exit, 0) * 2.5, 1))',
          transform:
            'translate3d(0, calc((1 - var(--s5-enter, 0)) * 34px + var(--s5-exit, 0) * 102svh), 0)',
          willChange: 'transform, opacity',
        }}
      >
        {/* Heading flanking the upper skylight cleanly inside the timber study */}
        <div className="mb-auto pt-4">
          <h2
            id="scriptorium-heading"
            className="font-display max-w-[10ch] text-[clamp(1.95rem,3vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#f6efe0]"
          >
            {journey.skillsAndEducation.heading[lang]}
          </h2>
        </div>

        {/* Embossed Vellum Education Charter resting cleanly on the timber dado rail */}
        <article className="paper-stock-vellum relative border border-[#96734a] px-6 py-4 shadow-[0_14px_28px_rgba(8,5,4,0.48)]">
          <span aria-hidden="true" className="absolute left-2.5 top-2.5 size-2 rounded-full bg-[#b57c3a]" />
          <span aria-hidden="true" className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#b57c3a]" />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[#12212b] xl:text-2xl">
              {edu.degree[lang]}
            </h3>
            <span className="tabular-nums text-xs font-bold text-[#8c4f1d]">
              {edu.school} · {edu.period[lang]}
            </span>
          </div>
          <p className="mt-1.5 max-w-[74ch] text-sm leading-relaxed text-[#223540]">
            {edu.coursework[lang]}
          </p>
        </article>

        {/* 4 Staggered Hand-Torn Archival Paper Stock Swatches Pinned on the Workbench */}
        <div className="mt-6 grid grid-cols-2 gap-6 xl:mt-7 xl:gap-7">
          {groups.map((group, idx) => {
            const stock = SWATCH_STOCKS[idx % SWATCH_STOCKS.length] ?? SWATCH_STOCKS[0];
            const itemsText =
              typeof group.items === 'string' ? group.items : group.items[lang];
            const varName = `--swatch-${idx}`;

            return (
              <article
                key={group.label.en}
                className={`${stock.surface} group relative border border-[#8a7052]/75 px-6 pb-4 pt-5 shadow-[0_14px_28px_rgba(8,5,4,0.42)] transition-transform duration-300 ease-out hover:-translate-y-1.5`}
                style={{
                  transform: `translate3d(0, calc((1 - var(${varName}, 1)) * 22px), 0) rotate(${stock.tilt}deg)`,
                  opacity: `calc(0.4 + var(${varName}, 1) * 0.6)`,
                  willChange: 'transform, opacity',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-4 h-5 overflow-hidden"
                >
                  <Image
                    src={stock.deckle}
                    alt=""
                    width={1440}
                    height={52}
                    unoptimized
                    className="h-full w-full select-none object-cover object-top"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-2 size-2 -translate-x-1/2 rounded-full shadow-[inset_0_1px_0_#fff3cf]"
                  style={{ backgroundColor: stock.pinColor }}
                />

                <h3 className="font-display text-lg font-bold text-[#12212b] transition-colors group-hover:text-[#8c4f1d] xl:text-xl">
                  {group.label[lang]}
                </h3>
                <p className="mt-1.5 text-[14.5px] font-medium leading-[1.6] text-[#1e3039] xl:text-[15px]">
                  {itemsText}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
