'use client';

import Image from 'next/image';
import type { RefObject } from 'react';
import { journey, type Lang } from '@/content';

/**
 * Chapter 5 — Full-Bleed Archival Cotton Specimen Sheet: Skills & Education.
 * Crowned by our hand-inked sage-limestone mountain strata & pale cotton pines horizon,
 * opening seamlessly onto a bright warm #f3ebd9 archival cotton sheet with zero 2x2
 * boxes and zero pill-chip borders — four horizontal hairline-ruled discipline rows
 * gliding gently into alignment on scroll.
 */
export function SkillsRidgeStrata({
  lang,
  stageRef,
}: {
  lang: Lang;
  stageRef: RefObject<HTMLElement | null>;
}) {
  const edu = journey.skillsAndEducation.education;
  const groups = journey.skillsAndEducation.groups;

  return (
    <section
      id="skills"
      ref={stageRef}
      aria-labelledby="skills-heading"
      className="relative bg-[#f3ebd9] pb-20 sm:pb-28"
      style={{ '--ridge-p': 1 } as React.CSSProperties}
    >
      {/* Seamless Full-Aspect Hand-Inked Sage-Limestone Ridge rising from #261c29 dusk into #f3ebd9 cotton */}
      <div className="relative overflow-hidden bg-[#261c29] pt-6 sm:pt-10">
        <Image
          src="/art/layer-ridge-strata.webp"
          alt=""
          width={1344}
          height={340}
          unoptimized
          className="pointer-events-none block h-auto w-full select-none"
          style={{
            transform: 'translate3d(0, calc((1 - var(--ridge-p)) * 14px), 0)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Bright full-bleed archival cotton specimen canvas */}
      <div className="relative -mt-1 overflow-hidden bg-[#f3ebd9] pt-6 sm:pt-10">
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />

        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          {/* Asymmetric Top Specimen Header: Title Left, Education Anchor Right */}
          <div className="grid grid-cols-1 gap-8 border-b-2 border-[#12212b]/18 pb-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-6">
              <h2
                id="skills-heading"
                className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]"
              >
                {journey.skillsAndEducation.heading[lang]}
              </h2>
            </div>

            <div className="lg:col-span-6">
              <p className="font-display text-xl font-bold leading-snug text-[#12212b] sm:text-2xl">
                {edu.degree[lang]}
              </p>
              <p className="tabular-nums mt-1 text-sm font-semibold text-[#3d4f58]">
                <span>{edu.school}</span>
                <span aria-hidden className="mx-2 opacity-50">
                  ·
                </span>
                <span>{edu.period[lang]}</span>
              </p>
              <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[#293b44]">
                {edu.coursework[lang]}
              </p>
            </div>
          </div>

          {/* Four Hairline-Ruled Horizontal Typographic Strata Rows (zero pill chips, subtle glide) */}
          <div className="divide-y divide-[#12212b]/15 border-b border-[#12212b]/15">
            {groups.map((group, idx) => {
              const itemsText =
                typeof group.items === 'string' ? group.items : group.items[lang];
              const dir = idx % 2 === 0 ? -1 : 1;

              return (
                <article
                  key={group.label.en}
                  className="grid grid-cols-1 items-baseline gap-3 py-7 sm:py-8 md:grid-cols-12 md:gap-8"
                  style={{
                    transform: `translate3d(calc((1 - var(--ridge-p)) * ${dir * 22}px), 0, 0)`,
                    willChange: 'transform',
                  }}
                >
                  <div className="flex items-baseline gap-4 md:col-span-4">
                    <span className="tabular-nums text-xs font-bold tracking-wider text-[#8c5220]">
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#12212b] sm:text-xl">
                      {group.label[lang]}
                    </h3>
                  </div>

                  <p className="text-[16px] font-medium leading-[1.72] text-[#1e3039] sm:text-[17px] md:col-span-8">
                    {itemsText}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
