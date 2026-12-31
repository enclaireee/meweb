'use client';

import Image from 'next/image';
import { journey, type Lang } from '@/content';
import { StudioCraftAccentsSvg } from './KineticPaperAccents';

const SHEET_STOCKS = [
  {
    surface: 'paper-sheet-cotton',
    deckle: '/art/deckle-cotton.webp',
    deckleTransform: 'translate3d(-2%, 0, 0)',
  },
  {
    surface: 'paper-stock-vellum',
    deckle: '/art/deckle-vellum.webp',
    deckleTransform: 'scaleX(-1) translate3d(5%, 0, 0)',
  },
  {
    surface: 'paper-stock-kraft',
    deckle: '/art/deckle-kraft.webp',
    deckleTransform: 'translate3d(-9%, 0, 0)',
  },
  {
    surface: 'paper-sheet-cotton',
    deckle: '/art/deckle-cotton.webp',
    deckleTransform: 'scaleX(-1) translate3d(-6%, 0, 0)',
  },
] as const;

/**
 * Act 5 — The Papermaker's Archival Swatch Studio & Double-Leaf Shoji Cotton Split.
 *
 * Causal entrance: Crowned at its upper edge by uncropped Sage-Limestone peaks & White
 * Cotton pines sweeping up directly over Act 4's twilight veranda.
 * Inside: Universitas Indonesia Electrical Engineering anchors above 4 edge-to-edge
 * hand-torn archival paper stocks (`Cotton -> Vellum -> Kraft -> Cotton`), each with a
 * distinct deckle silhouette and zero clipart side frames or decorative section numbers.
 * Causal exit: The archival cotton page splits right down a hand-torn vertical center
 * deckle seam (`shoji-screen-left/right.webp`) and parts wide left & right (±58vw) to
 * unveil Act 6's Starlit Night Observatory shimmering directly behind the paper.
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
      <section
        id="skills"
        aria-labelledby="skills-heading-flow"
        className="relative scroll-mt-14 bg-[#f3ebd9]"
      >
        {/* 3-Plane Uncropped Sage-Limestone Horizon blending seamlessly into #f3ebd9 warm cotton */}
        <div
          aria-hidden
          className="relative h-[176px] w-full overflow-hidden bg-[#241a28] sm:h-[240px]"
        >
          <Image
            src="/art/layer-ridge-peaks.webp"
            alt=""
            width={1344}
            height={320}
            unoptimized
            className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[82%] w-[118%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/layer-ridge-pines.webp"
            alt=""
            width={1344}
            height={270}
            unoptimized
            className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[66%] w-[118%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <div
            className="absolute inset-x-0 bottom-0 z-30 h-5"
            style={{
              background:
                'linear-gradient(180deg, rgba(243,235,217,0) 0%, #f3ebd9 100%)',
            }}
          />
        </div>

        <div className="relative -mt-1 overflow-hidden bg-[#f3ebd9] pb-0 pt-5">
          <div
            aria-hidden
            className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
          />

          {/* Subtle blind-embossed botanical leaf corner motif */}
          <svg
            aria-hidden="true"
            viewBox="0 0 110 110"
            fill="none"
            className="pointer-events-none absolute right-4 top-3 z-0 size-20 select-none opacity-30"
          >
            <path d="M102 24 L102 8 L86 8" stroke="#8c5220" strokeWidth="1.2" />
            <g className="paper-fern-sway" style={{ transformOrigin: '86px 96px', animationDuration: '9.2s' }}>
              <path d="M86 96 Q74 62 46 34" stroke="#638b82" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M74 74 Q58 72 52 62 Q66 62 74 74 Z" fill="#638b82" fillOpacity="0.48" />
              <path d="M64 58 Q74 44 84 42 Q76 54 64 58 Z" fill="#638b82" fillOpacity="0.42" />
              <path d="M56 46 Q42 46 36 36 Q48 36 56 46 Z" fill="#638b82" fillOpacity="0.38" />
            </g>
          </svg>

          <div className="relative z-10 mx-auto max-w-4xl px-5 pb-9 sm:px-8">
            <h2
              id="skills-heading-flow"
              className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-[#12212b] sm:text-4xl"
            >
              {journey.skillsAndEducation.heading[lang]}
            </h2>

            <div className="mt-5 border-t border-[#12212b]/16 pt-4">
              <p className="font-display text-[1.3rem] font-bold leading-snug text-[#12212b] sm:text-2xl">
                {edu.degree[lang]}
              </p>
              <p className="tabular-nums mt-1.5 text-[13.5px] font-semibold text-[#8c5220]">
                <span>{edu.school}</span>
                <span aria-hidden className="mx-2 text-[#12212b]/35">
                  ·
                </span>
                <span className="text-[#3d4f58]">{edu.period[lang]}</span>
              </p>
              <p className="mt-3 max-w-[58ch] text-[14.5px] leading-[1.65] text-[#293b44]">
                {edu.coursework[lang]}
              </p>
            </div>
          </div>

          {/* Four Tactile Hand-Torn Archival Paper Stock Swatches */}
          <div className="relative z-10">
            {groups.map((group, idx) => {
              const itemsText =
                typeof group.items === 'string' ? group.items : group.items[lang];
              const stock = SHEET_STOCKS[idx % SHEET_STOCKS.length] ?? SHEET_STOCKS[0];
              const isLast = idx === groups.length - 1;

              return (
                <article
                  key={`${group.label.en}-mobile`}
                  className={`${stock.surface} relative mt-5 px-5 sm:px-8 ${
                    isLast ? 'pb-10 pt-6 sm:pb-12 sm:pt-7' : 'py-6 sm:py-7'
                  }`}
                  style={{ zIndex: 10 + idx }}
                >
                  <div
                    aria-hidden
                    className="paper-deckle-cast pointer-events-none absolute inset-x-0 -top-6 h-7 overflow-hidden"
                  >
                    <Image
                      src={stock.deckle}
                      alt=""
                      width={1440}
                      height={52}
                      unoptimized
                      className="block h-full w-[124%] max-w-none select-none object-cover object-top"
                      style={{ transform: stock.deckleTransform }}
                    />
                  </div>
                  <div className="mx-auto max-w-4xl">
                    <div className="flex items-center gap-2.5">
                      <span aria-hidden className="inline-block h-[2px] w-4 bg-[#8c5220]" />
                      <h3 className="font-display text-[1.15rem] font-bold text-[#12212b] sm:text-xl">
                        {group.label[lang]}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-[15.5px] font-medium leading-[1.72] text-[#1e3039]">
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

  // CONTINUOUS 100SVH DESKTOP CINEMA STAGE (z-40: sweeps up over Dusk, then splits Shoji-style to reveal Night)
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
      {/* RISING SAGE-LIMESTONE & COTTON PINE CURTAIN EDGE sweeping above the top of the studio */}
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
              'linear-gradient(180deg, rgba(243,235,217,0) 0%, rgba(243,235,217,0.92) 76%, #f3ebd9 100%)',
          }}
        />
      </div>

      {/* MAIN PAPERMAKER'S STUDIO CANVAS — pure edge-to-edge paper strata filling cleanly to bottom */}
      <div
        className="relative flex h-svh flex-col overflow-hidden bg-[#f3ebd9] pt-[92px] xl:pt-[108px]"
        style={{
          opacity: 'calc(1 - var(--shoji-fade, 0))',
          willChange: 'opacity',
        }}
      >
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />

        <StudioCraftAccentsSvg className="z-10" />

        {/* Upper Archival Colophon: Skills & Education + Universitas Indonesia Electrical Engineering */}
        <div className="relative z-20 mx-auto w-full max-w-[1060px] shrink-0 px-10 pb-8 xl:max-w-[1140px] xl:px-12 xl:pb-10">
          <div className="grid grid-cols-12 items-end gap-8">
            <div className="col-span-5">
              <h2
                id="skills-heading"
                className="font-display text-[clamp(2.15rem,3.6vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]"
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
                <span aria-hidden className="mx-2 opacity-45">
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

        {/* Four Distinct Hand-Torn Archival Paper Stock Swatches stretching smoothly to bottom edge */}
        <div className="relative z-20 flex flex-1 flex-col">
          {groups.map((group, idx) => {
            const itemsText =
              typeof group.items === 'string' ? group.items : group.items[lang];
            const stock = SHEET_STOCKS[idx % SHEET_STOCKS.length] ?? SHEET_STOCKS[0];
            const varName = `--sheet-${idx}`;
            const slideDist = 30 + idx * 24;
            const isLast = idx === groups.length - 1;

            return (
              <article
                key={group.label.en}
                className={`${stock.surface} paper-swatch-lift group relative -mt-1.5 flex items-center ${
                  isLast ? 'flex-1 items-start pt-8 xl:pt-10' : 'py-6 xl:py-7'
                }`}
                style={{
                  zIndex: 10 + idx,
                  transform: `translate3d(0, calc((1 - var(${varName}, 1)) * ${slideDist}px), 0)`,
                  opacity: `calc(0.32 + var(${varName}, 1) * 0.68)`,
                  willChange: 'transform, opacity',
                }}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 -top-6 h-7 overflow-hidden"
                >
                  <Image
                    src={stock.deckle}
                    alt=""
                    width={1440}
                    height={52}
                    unoptimized
                    className="block h-full w-[120%] max-w-none select-none object-cover object-top"
                    style={{ transform: stock.deckleTransform }}
                  />
                </div>

                <div className="mx-auto grid w-full max-w-[1060px] grid-cols-12 items-baseline gap-8 px-10 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 xl:max-w-[1140px] xl:px-12">
                  <div className="col-span-4 flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className="inline-block h-[2px] w-0 bg-[#8c5220] transition-all duration-300 ease-out group-hover:w-5"
                    />
                    <h3 className="font-display text-lg font-bold text-[#12212b] transition-colors duration-200 group-hover:text-[#784316] xl:text-xl">
                      {group.label[lang]}
                    </h3>
                  </div>

                  <p className="col-span-8 text-[15.5px] font-medium leading-[1.62] text-[#1e3039] xl:text-[16.5px]">
                    {itemsText}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* CAUSAL EXIT: DOUBLE-LEAF HAND-TORN COTTON SHOJI SCREENS PARTING WIDE LEFT & RIGHT */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
        style={{
          opacity: 'var(--shoji-fade, 0)',
          willChange: 'opacity',
        }}
      >
        {/* Warm golden starlight peeking along the vertical hand-torn seam right as screens begin parting */}
        <div
          className="absolute inset-y-0 left-1/2 z-0 w-24 -translate-x-1/2"
          style={{
            background:
              'linear-gradient(90deg, rgba(240,179,106,0) 0%, rgba(240,179,106,0.34) 50%, rgba(240,179,106,0) 100%)',
            opacity: 'calc(clamp(0, var(--shoji-split, 0) * 3.5, 1) * (1 - var(--shoji-split, 0)))',
            willChange: 'opacity',
          }}
        />
        <Image
          src="/art/shoji-screen-left.webp"
          alt=""
          width={760}
          height={1000}
          unoptimized
          className="paper-shoji-shadow-left absolute inset-y-0 left-0 z-10 h-full w-[53.5vw] max-w-none select-none object-cover object-right"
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
          className="paper-shoji-shadow-right absolute inset-y-0 right-0 z-10 h-full w-[53.5vw] max-w-none select-none object-cover object-left"
          style={{
            transform: 'translate3d(calc(var(--shoji-split, 0) * 58vw), 0, 0)',
            willChange: 'transform',
          }}
        />
      </div>
    </section>
  );
}
