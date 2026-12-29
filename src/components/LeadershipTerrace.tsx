'use client';

import Image from 'next/image';
import type { RefObject } from 'react';
import { journey, ui, type Lang } from '@/content';
import { ArrowRightIcon } from './Icons';

/**
 * Chapter 4 — Dusk Lantern Monograph: Leadership & Recognition.
 * Crowned by our hand-inked terracotta mountains + deep plum pines + warm lantern beads
 * horizon plate, flowing seamlessly into #261c29 deep dusk plum paper with zero boxed
 * cards and zero pill badges — pure warm archival cream typography and gold hairlines.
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
      className="relative bg-[#261c29] pb-20 sm:pb-28"
      style={{ '--dusk-p': 1 } as React.CSSProperties}
    >
      {/* Seamless Full-Aspect Hand-Inked Dusk Lantern Horizon rising from dusk teal sky into #261c29 */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#2c4a4e] via-[#284045] to-[#261c29] pt-6 sm:pt-10">
        <Image
          src="/art/layer-dusk-terrace.webp"
          alt=""
          width={1344}
          height={420}
          unoptimized
          className="pointer-events-none block h-auto w-full select-none"
          style={{
            transform: 'translate3d(0, calc((1 - var(--dusk-p)) * 16px), 0)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Dusk plum monograph canvas (zero boxed cards, zero pill badges) */}
      <div className="relative -mt-1 overflow-hidden bg-[#261c29] pt-4 sm:pt-8">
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

            {/* Right 5 cols: 4 Archival Recognition Honors (pure print monograph list) */}
            <div className="lg:col-span-5">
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
