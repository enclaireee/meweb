'use client';

import Image from 'next/image';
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
 * Act 5 — The Papermaker's Archival Swatch Studio & Double-Leaf Shoji Cotton Split.
 *
 * Causal entrance: Crowned at its upper edge by uncropped Sage-Limestone peaks & White
 * Cotton pines sweeping up directly over Act 4's dusk veranda, lifting bright archival
 * cotton across the viewport.
 * Inside: Universitas Indonesia Electrical Engineering anchors above 4 overlapping
 * hand-torn archival paper stocks (`Cotton -> Vellum -> Kraft -> Cotton`) flanked by
 * delicate cut-paper botanical atelier borders (`atelier-wing-left/right.webp`).
 * Causal exit: The archival cotton page splits right down a hand-torn vertical center
 * deckle seam (`shoji-screen-left/right.webp`) and parts wide left & right (±56vw) to
 * unveil Act 6's Starlit Night Observatory shimmering directly behind the paper!
 */
export function SkillsRidgeStrata({
  lang,
  mode = 'stage',
  visible = true,
  interactive = true,
}: {
  lang: Lang;
  mode?: 'stage' | 'flow';
  visible?: boolean;
  interactive?: boolean;
}) {
  const edu = journey.skillsAndEducation.education;
  const groups = journey.skillsAndEducation.groups;

  // MOBILE / TABLET / REDUCED-MOTION FLOW EDITION
  if (mode === 'flow') {
    return (
      <section id="skills" aria-labelledby="skills-heading-flow" className="relative bg-[#f3ebd9]">
        {/* 3-Plane Uncropped Sage-Limestone Horizon */}
        <div
          aria-hidden
          className="relative h-[200px] w-full overflow-hidden bg-[#261c29] sm:h-[260px]"
        >
          <Image
            src="/art/layer-ridge-peaks.webp"
            alt=""
            width={1344}
            height={320}
            unoptimized
            className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[78%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/layer-ridge-pines.webp"
            alt=""
            width={1344}
            height={270}
            unoptimized
            className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[62%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <div
            className="absolute inset-x-0 bottom-0 z-30 h-12"
            style={{
              background:
                'linear-gradient(180deg, rgba(243,235,217,0) 0%, rgba(243,235,217,0.85) 70%, #f3ebd9 100%)',
            }}
          />
        </div>

        <div className="relative -mt-1 overflow-hidden bg-[#f3ebd9] pb-16 pt-6">
          <div
            aria-hidden
            className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
          />

          <div className="relative z-10 mx-auto max-w-4xl px-5 pb-8 sm:px-8">
            <h2
              id="skills-heading-flow"
              className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-[#12212b] sm:text-4xl"
            >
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
                  <div className="mx-auto max-w-4xl">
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

  // CONTINUOUS 100SVH DESKTOP CINEMA STAGE (z-40: sweeps up over Dusk, then splits Shoji-style to reveal Night!)
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      aria-hidden={!visible}
      className={`absolute inset-0 z-40 overflow-visible ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      style={{
        transform: 'translate3d(0, calc((1 - var(--skills-enter, 0)) * 108svh), 0)',
        willChange: 'transform',
      }}
    >
      {/* RISING SAGE-LIMESTONE & COTTON PINE CURTAIN EDGE sweeping above the top of the atelier */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-[185px] z-10 h-[200px] overflow-hidden"
        style={{
          opacity: 'calc(1 - var(--shoji-fade, 0))',
          willChange: 'opacity',
        }}
      >
        <Image
          src="/art/layer-ridge-peaks.webp"
          alt=""
          width={1344}
          height={320}
          unoptimized
          className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[84%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
        />
        <Image
          src="/art/layer-ridge-pines.webp"
          alt=""
          width={1344}
          height={270}
          unoptimized
          className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[66%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
        />
        <div
          className="absolute inset-x-0 bottom-0 z-30 h-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(243,235,217,0) 0%, rgba(243,235,217,0.9) 75%, #f3ebd9 100%)',
          }}
        />
      </div>

      {/* MAIN PAPERMAKER'S STUDIO CANVAS (fades smoothly to reveal identical interlocking Shoji doors at split) */}
      <div
        className="relative flex h-svh flex-col justify-center overflow-hidden bg-[#f3ebd9] pt-16"
        style={{
          opacity: 'calc(1 - var(--shoji-fade, 0))',
          willChange: 'opacity',
        }}
      >
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />

        {/* Newly crafted botanical kraft & sage cut-paper atelier borders (uncropped silhouette shifted cleanly outward!) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[52px] z-30 overflow-hidden"
        >
          <Image
            src="/art/atelier-wing-left.webp"
            alt=""
            width={290}
            height={810}
            unoptimized
            className="absolute bottom-0 left-0 h-full w-auto max-w-none select-none opacity-85"
            style={{ transform: 'translate3d(-48%, 0, 0)' }}
          />
          <Image
            src="/art/atelier-wing-right.webp"
            alt=""
            width={290}
            height={810}
            unoptimized
            className="absolute bottom-0 right-0 h-full w-auto max-w-none select-none opacity-85"
            style={{ transform: 'translate3d(48%, 0, 0)' }}
          />
        </div>

        {/* Upper Archival Colophon: Skills & Education + UI Electrical Engineering (clean margin inside botanical border!) */}
        <div className="relative z-20 mx-auto w-full max-w-[920px] px-8 pb-6 xl:max-w-[1040px] xl:pb-8">
          <div className="grid grid-cols-12 items-end gap-8">
            <div className="col-span-5">
              <h2
                id="skills-heading"
                className="font-display text-[clamp(2rem,3.4vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]"
              >
                {journey.skillsAndEducation.heading[lang]}
              </h2>
            </div>

            <div className="col-span-7">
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
              <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#293b44]">
                {edu.coursework[lang]}
              </p>
            </div>
          </div>
        </div>

        {/* Four Overlapping Hand-Torn Archival Paper Stock Swatches fanning smoothly upward */}
        <div className="relative z-20 flex flex-col">
          {groups.map((group, idx) => {
            const itemsText =
              typeof group.items === 'string' ? group.items : group.items[lang];
            const stock = SHEET_STOCKS[idx % SHEET_STOCKS.length] ?? SHEET_STOCKS[0];
            const varName = `--sheet-${idx}`;
            const slideDist = 34 + idx * 28;
            const sideNudge = idx % 2 === 0 ? -18 : 18;

            return (
              <article
                key={group.label.en}
                className={`${stock.surface} group relative -mt-1.5 py-5 xl:py-6`}
                style={{
                  zIndex: 10 + idx,
                  transform: `translate3d(calc((1 - var(${varName}, 1)) * ${sideNudge}px), calc((1 - var(${varName}, 1)) * ${slideDist}px), 0)`,
                  opacity: `calc(0.28 + var(${varName}, 1) * 0.72)`,
                  willChange: 'transform, opacity',
                }}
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

                <div className="mx-auto grid max-w-[920px] grid-cols-12 items-baseline gap-6 px-8 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 xl:max-w-[1040px]">
                  <div className="col-span-4 flex items-baseline gap-3.5">
                    <span
                      className={`tabular-nums text-xs font-bold tracking-wider ${stock.numeralColor}`}
                    >
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#12212b] xl:text-xl">
                      {group.label[lang]}
                    </h3>
                  </div>

                  <p className="col-span-8 text-[15px] font-medium leading-[1.6] text-[#1e3039] xl:text-[16.5px]">
                    {itemsText}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* CAUSAL EXIT: DOUBLE-LEAF HAND-TORN COTTON SHOJI SCREENS PARTING WIDE LEFT & RIGHT! */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
        style={{
          opacity: 'var(--shoji-fade, 0)',
          willChange: 'opacity',
        }}
      >
        <Image
          src="/art/shoji-screen-left.webp"
          alt=""
          width={760}
          height={1000}
          unoptimized
          className="paper-shoji-shadow-left absolute inset-y-0 left-0 h-full w-[53.5vw] max-w-none select-none object-cover object-right"
          style={{
            transform: 'translate3d(calc(var(--shoji-split, 0) * -58vw), 0, 0)',
            willChange: 'transform',
          }}
        />
        <Image
          src="/art/shoji-screen-right.webp"
          alt=""
          width={760}
          height={1000}
          unoptimized
          className="paper-shoji-shadow-right absolute inset-y-0 right-0 h-full w-[53.5vw] max-w-none select-none object-cover object-left"
          style={{
            transform: 'translate3d(calc(var(--shoji-split, 0) * 58vw), 0, 0)',
            willChange: 'transform',
          }}
        />
      </div>
    </section>
  );
}
