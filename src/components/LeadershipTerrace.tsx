'use client';

import Image from 'next/image';
import type { RefObject } from 'react';
import { journey, ui, type Lang } from '@/content';
import { ArrowRightIcon } from './Icons';

const DUSK_LANTERNS = [
  { left: '26%', top: '34%', size: 46, sway: 14, depth: -18, delay: '0s' },
  { left: '38%', top: '42%', size: 40, sway: -12, depth: -12, delay: '0.8s' },
  { left: '50%', top: '45%', size: 50, sway: 16, depth: -22, delay: '1.6s' },
  { left: '62%', top: '41%', size: 40, sway: -13, depth: -14, delay: '0.4s' },
  { left: '74%', top: '33%', size: 44, sway: 14, depth: -19, delay: '1.2s' },
] as const;

/**
 * Chapter 4 — 5-Plane Dusk Lantern Theater & Dual-Speed Monograph.
 * Uncropped multiplane twilight diorama:
 * 1. Dusk teal-to-plum sky wash -> 2. Sinking hand-cut coral-ochre sunset disc visible above the
 * ridge -> 3. Uncropped hand-inked terracotta sunset mountains -> 4. Five pleated washi lanterns
 * suspended on a fine inked catenary garland swinging as velocity pendulums -> 5. Foreground
 * deep dusk-plum pines melting seamlessly into #261c29.
 */
export function LeadershipTerrace({
  lang,
  stageRef,
  onOpenProject,
}: {
  lang: Lang;
  stageRef: RefObject<HTMLElement | null>;
  onOpenProject: (id: string) => void;
}) {
  return (
    <section
      id="leadership"
      ref={stageRef}
      aria-labelledby="leadership-heading"
      className="relative bg-[#261c29] pb-24 sm:pb-32"
      style={
        {
          '--dusk-p': 1,
          '--dusk-travel': 0,
          '--scroll-v': 0,
        } as React.CSSProperties
      }
    >
      {/* 5-Plane Separated Uncropped Live Parallax Dusk Lantern Horizon */}
      <div
        aria-hidden
        className="relative h-[260px] w-full overflow-hidden bg-gradient-to-b from-[#284246] via-[#4a3e48] to-[#261c29] sm:h-[340px] lg:h-[430px]"
      >
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply" />

        {/* Plane 2: Hand-cut warm coral-ochre sunset paper disc visibly sinking behind the terracotta peaks */}
        <div
          className="paper-sky-cutout pointer-events-none absolute left-1/2 top-[11%] z-0 size-24 rounded-full border-2 border-[#8e462c] bg-[#e59256] sm:size-32 lg:size-36"
          style={{
            transform:
              'translate3d(-50%, calc(var(--dusk-travel) * 68px), 0)',
            willChange: 'transform',
          }}
        />

        {/* Plane 3: Uncropped hand-inked terracotta sunset mountains extending cleanly behind foreground pines */}
        <Image
          src="/art/layer-dusk-mountains.webp"
          alt=""
          width={1344}
          height={360}
          unoptimized
          className="paper-plane-shadow pointer-events-none absolute bottom-0 left-1/2 z-10 h-[74%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--dusk-travel) * -22px), calc(var(--dusk-travel) * 20px), 0)',
            willChange: 'transform',
          }}
        />

        {/* Plane 4: Delicate gold-ink garland line + five pleated washi lanterns swinging with --scroll-v! */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <svg
            viewBox="0 0 1440 430"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full fill-none stroke-[#e8a764]/45"
            strokeWidth="1.5"
            style={{
              transform: 'translate3d(0, calc(var(--dusk-travel) * -14px), 0)',
              willChange: 'transform',
            }}
          >
            <path d="M260 120 Q720 235 1180 120" />
          </svg>

          {DUSK_LANTERNS.map((lantern, idx) => (
            <div
              key={idx}
              className="absolute"
              style={{
                left: lantern.left,
                top: lantern.top,
                width: `${lantern.size}px`,
                transformOrigin: '50% 0%',
                transform: `translate3d(-50%, calc(var(--dusk-travel) * ${lantern.depth}px), 0) rotate(calc(var(--scroll-v) * ${lantern.sway}deg))`,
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

        {/* Plane 5: Uncropped foreground deep dusk-plum pines (object-top preserves 100% of pine silhouettes!) */}
        <Image
          src="/art/layer-dusk-pines.webp"
          alt=""
          width={1344}
          height={320}
          unoptimized
          className="paper-shadow-near pointer-events-none absolute -bottom-1 left-1/2 z-30 h-[58%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--dusk-travel) * 26px), calc((1 - var(--dusk-p)) * 20px), 0)',
            willChange: 'transform',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-12"
          style={{
            background:
              'linear-gradient(180deg, rgba(38,28,41,0) 0%, rgba(38,28,41,0.85) 70%, #261c29 100%)',
          }}
        />
      </div>

      {/* Dusk plum monograph canvas (zero boxed cards, zero pill badges, dual-column parallax) */}
      <div className="relative -mt-1 overflow-hidden bg-[#261c29] pt-6 sm:pt-10">
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-multiply"
        />

        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="border-b border-[#e8a764]/24 pb-7">
            <h2
              id="leadership-heading"
              className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#f4ecdc]"
            >
              {journey.leadership.heading[lang]}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
            {/* Left 7 cols: 4 Hairline-Ruled Leadership Monograph Entries */}
            <div className="lg:col-span-7">
              <h3 className="font-display text-lg font-bold tracking-[0.02em] text-[#f0b36a]">
                {ui.leadership.rolesTab[lang]}
              </h3>

              <div className="mt-4 divide-y divide-[#e8a764]/20 border-t border-[#e8a764]/20">
                {journey.leadership.roles.map((role, idx) => {
                  const orgText = typeof role.org === 'string' ? role.org : role.org[lang];
                  return (
                    <article
                      key={`${orgText}-${idx}`}
                      className="py-6 sm:py-7"
                      style={{
                        transform: `translate3d(0, calc((1 - var(--dusk-p)) * ${16 + idx * 7}px), 0)`,
                        willChange: 'transform',
                      }}
                    >
                      <div className="tabular-nums flex flex-wrap items-baseline justify-between gap-2 text-xs font-semibold tracking-[0.03em] text-[#d9c4b0]">
                        <span>{role.period[lang]}</span>
                        <div className="flex flex-wrap items-center gap-3">
                          {role.badge && (
                            <span className="italic text-[#f0b36a]">
                              {role.badge[lang]}
                            </span>
                          )}
                          {role.current && (
                            <span className="text-[#c8dfcf]">
                              {ui.projects.now[lang]}
                            </span>
                          )}
                        </div>
                      </div>

                      <h4 className="font-display mt-2.5 text-xl font-bold leading-snug text-[#fff7e8] sm:text-2xl">
                        {role.title[lang]}
                      </h4>

                      <p className="mt-1 text-sm font-semibold text-[#f0b36a]">
                        {orgText}
                      </p>

                      <p className="mt-3 max-w-[60ch] text-[15.5px] leading-[1.68] text-[#e2d7d1]">
                        {role.summary[lang]}
                      </p>

                      {role.projectId && (
                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={() => onOpenProject(role.projectId!)}
                            className="group inline-flex min-h-10 items-center gap-2 border-b border-[#f0b36a] pb-0.5 text-sm font-bold text-[#f0b36a] transition-colors hover:border-[#fff7e8] hover:text-[#fff7e8]"
                          >
                            <span>{ui.projects.related[lang]}</span>
                            <ArrowRightIcon className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right 5 cols: 4 Archival Recognition Honors with secondary depth parallax & clean folio clearance */}
            <div
              className="pb-16 lg:col-span-5 lg:pr-20"
              style={{
                transform: 'translate3d(0, calc(var(--dusk-travel) * -22px), 0)',
                willChange: 'transform',
              }}
            >
              <h3 className="font-display text-lg font-bold tracking-[0.02em] text-[#f0b36a]">
                {ui.leadership.awardsTab[lang]}
              </h3>

              <div className="mt-4 divide-y divide-[#e8a764]/20 border-t border-[#e8a764]/20">
                {journey.leadership.awards.map((award, idx) => (
                  <article
                    key={`${award.year}-${idx}`}
                    className="grid grid-cols-12 items-baseline gap-4 py-5 sm:py-6"
                    style={{
                      transform: `translate3d(calc((1 - var(--dusk-p)) * ${14 + idx * 5}px), 0, 0)`,
                      willChange: 'transform',
                    }}
                  >
                    <span className="font-display tabular-nums col-span-3 text-xl font-bold text-[#f0b36a] sm:text-2xl">
                      {award.year}
                    </span>

                    <div className="col-span-9">
                      <h4 className="font-display text-lg font-bold leading-snug text-[#fff7e8]">
                        {award.title[lang]}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-[#d6c9c2]">
                        {award.detail[lang]}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
