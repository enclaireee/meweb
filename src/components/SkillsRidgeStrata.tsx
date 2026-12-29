'use client';

import Image from 'next/image';
import type { RefObject } from 'react';
import { journey, type Lang } from '@/content';

const SHEET_STOCKS = [
  {
    surface: 'paper-sheet-cotton',
    deckle: '/art/deckle-cotton.webp',
    numeralColor: 'text-[#8c5220]',
  },
  {
    surface: 'paper-stock-vellum',
    deckle: '/art/deckle-vellum.webp',
    numeralColor: 'text-[#784316]',
  },
  {
    surface: 'paper-stock-kraft',
    deckle: '/art/deckle-kraft.webp',
    numeralColor: 'text-[#66360f]',
  },
  {
    surface: 'paper-sheet-cotton',
    deckle: '/art/deckle-cotton.webp',
    numeralColor: 'text-[#8c5220]',
  },
] as const;

/**
 * Chapter 5 — 3-Plane Uncropped Limestone Ridge + Sticky Layered Hand-Torn Accordion Swatch Deck.
 * Eliminates dead vertical void: Education anchors directly above the four overlapping hand-torn
 * cotton/vellum/kraft paper stocks that fan smoothly upward into a lush full-stage tactile deck
 * with interactive hover-riffle lift on each archival sheet.
 */
export function SkillsRidgeStrata({
  lang,
  stageRef,
  folioTrackRef,
}: {
  lang: Lang;
  stageRef: RefObject<HTMLElement | null>;
  folioTrackRef: RefObject<HTMLDivElement | null>;
}) {
  const edu = journey.skillsAndEducation.education;
  const groups = journey.skillsAndEducation.groups;

  return (
    <section
      id="skills"
      ref={stageRef}
      aria-labelledby="skills-heading"
      className="relative bg-[#f3ebd9]"
      style={
        {
          '--ridge-p': 1,
          '--ridge-travel': 0,
        } as React.CSSProperties
      }
    >
      {/* 3-Plane Uncropped Hand-Inked Sage-Limestone Horizon rising from #261c29 dusk into #f3ebd9 cotton */}
      <div
        aria-hidden
        className="relative h-[220px] w-full overflow-hidden bg-[#261c29] sm:h-[290px] lg:h-[360px]"
      >
        <Image
          src="/art/layer-ridge-peaks.webp"
          alt=""
          width={1344}
          height={320}
          unoptimized
          className="paper-plane-shadow pointer-events-none absolute bottom-0 left-1/2 z-10 h-[78%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ridge-travel) * -22px), calc(var(--ridge-travel) * 20px), 0)',
            willChange: 'transform',
          }}
        />
        <Image
          src="/art/layer-ridge-pines.webp"
          alt=""
          width={1344}
          height={270}
          unoptimized
          className="paper-shadow-near pointer-events-none absolute -bottom-1 left-1/2 z-20 h-[62%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ridge-travel) * 24px), calc((1 - var(--ridge-p)) * 18px), 0)',
            willChange: 'transform',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-12"
          style={{
            background:
              'linear-gradient(180deg, rgba(243,235,217,0) 0%, rgba(243,235,217,0.85) 70%, #f3ebd9 100%)',
          }}
        />
      </div>

      {/* DESKTOP (lg+): Sticky 175vh Layered Hand-Torn Archival Paper Swatch Accordion Unfold */}
      <div
        ref={folioTrackRef}
        className="relative -mt-1 hidden bg-[#f3ebd9] lg:block"
        style={
          {
            height: '175vh',
            '--sheet-0': 1,
            '--sheet-1': 1,
            '--sheet-2': 1,
            '--sheet-3': 1,
          } as React.CSSProperties
        }
      >
        <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden bg-[#f3ebd9] pt-16">
          <div
            aria-hidden
            className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
          />

          {/* Upper Archival Cotton Anchor: Title Left + UI Electrical Engineering Specimen Right */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-8 pb-8 pt-2 lg:px-12 xl:pb-10">
            <div className="grid grid-cols-12 items-end gap-12">
              <div className="col-span-6">
                <h2
                  id="skills-heading"
                  className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]"
                >
                  {journey.skillsAndEducation.heading[lang]}
                </h2>
              </div>

              <div className="col-span-6">
                <p className="font-display text-xl font-bold leading-snug text-[#12212b] xl:text-2xl">
                  {edu.degree[lang]}
                </p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-[#3d4f58]">
                  <span>{edu.school}</span>
                  <span aria-hidden className="mx-2 opacity-50">
                    ·
                  </span>
                  <span>{edu.period[lang]}</span>
                </p>
                <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-[#293b44]">
                  {edu.coursework[lang]}
                </p>
              </div>
            </div>
          </div>

          {/* Four Overlapping Hand-Torn Archival Paper Stock Strata Sheets unfolding cleanly right below Education */}
          <div className="relative z-20 flex flex-col">
            {groups.map((group, idx) => {
              const itemsText =
                typeof group.items === 'string' ? group.items : group.items[lang];
              const stock = SHEET_STOCKS[idx % SHEET_STOCKS.length] ?? SHEET_STOCKS[0];
              const varName = `--sheet-${idx}`;
              const slideDist = 38 + idx * 32;

              return (
                <article
                  key={group.label.en}
                  className={`${stock.surface} group relative -mt-2 py-6 xl:py-7`}
                  style={{
                    zIndex: 10 + idx,
                    transform: `translate3d(0, calc((1 - var(${varName})) * ${slideDist}px), 0)`,
                    opacity: `calc(0.32 + var(${varName}) * 0.68)`,
                    willChange: 'transform, opacity',
                  }}
                >
                  {/* Real hand-torn deckled paper top edge casting physical shadow onto the sheet behind */}
                  <Image
                    src={stock.deckle}
                    alt=""
                    width={1440}
                    height={52}
                    unoptimized
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 -top-6 block h-7 w-full select-none object-cover object-top"
                  />

                  <div className="mx-auto grid max-w-[1360px] grid-cols-12 items-baseline gap-8 px-8 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 lg:px-12">
                    <div className="col-span-4 flex items-baseline gap-4">
                      <span
                        className={`tabular-nums text-xs font-bold tracking-wider ${stock.numeralColor}`}
                      >
                        0{idx + 1}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#12212b] xl:text-xl">
                        {group.label[lang]}
                      </h3>
                    </div>

                    <p className="col-span-8 pr-40 text-[16px] font-medium leading-[1.65] text-[#1e3039] xl:text-[17px]">
                      {itemsText}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Crisp stacked hand-torn archival paper stock strata */}
      <div className="relative -mt-1 overflow-hidden bg-[#f3ebd9] pb-16 pt-6 lg:hidden">
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />

        <div className="relative z-10 mx-auto max-w-2xl px-5 pb-8 sm:px-8">
          <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-[#12212b] sm:text-4xl">
            {journey.skillsAndEducation.heading[lang]}
          </h2>

          <div className="mt-5 border-t border-[#12212b]/16 pt-4">
            <p className="font-display text-xl font-bold text-[#12212b]">
              {edu.degree[lang]}
            </p>
            <p className="tabular-nums mt-1 text-sm font-semibold text-[#3d4f58]">
              {edu.school} · {edu.period[lang]}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[#293b44]">
              {edu.coursework[lang]}
            </p>
          </div>
        </div>

        <div className="relative z-10">
          {groups.map((group, idx) => {
            const itemsText =
              typeof group.items === 'string' ? group.items : group.items[lang];
            const stock = SHEET_STOCKS[idx % SHEET_STOCKS.length] ?? SHEET_STOCKS[0];

            return (
              <article
                key={`${group.label.en}-mobile`}
                className={`${stock.surface} relative mt-4 px-5 py-6 sm:px-8`}
              >
                <Image
                  src={stock.deckle}
                  alt=""
                  width={1440}
                  height={52}
                  unoptimized
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 -top-6 block h-7 w-full select-none object-cover object-top"
                />
                <div className="mx-auto max-w-2xl">
                  <div className="flex items-baseline gap-3">
                    <span
                      className={`tabular-nums text-xs font-bold tracking-wider ${stock.numeralColor}`}
                    >
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#12212b]">
                      {group.label[lang]}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-[15.5px] font-medium leading-[1.68] text-[#1e3039]">
                    {itemsText}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
