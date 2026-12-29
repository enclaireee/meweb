'use client';

import Image from 'next/image';
import type { RefObject } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowRightIcon } from './Icons';

const LANDMARK_LABELS = [
  { en: 'Transmission Pylons · PGAS', id: 'Menara Transmisi · PGAS' },
  { en: 'Engineering Hall · Math 2', id: 'Gedung Teknik · Mattek 2' },
  { en: 'Algorithm Studio · FTUI', id: 'Studio Algoritma · FTUI' },
  { en: 'Campus Dome · EXERCISE', id: 'Kubah Kampus · EXERCISE' },
];

const STATION_TAB_LABELS = [
  { en: 'PGAS · SCADA', id: 'PGAS · SCADA' },
  { en: 'FTUI · Math 2', id: 'FTUI · Mattek 2' },
  { en: 'FTUI · Python', id: 'FTUI · Python' },
  { en: 'EXERCISE · Web', id: 'EXERCISE · Web' },
];

/**
 * Chapter 3 — Full-Bleed Cotton About Monograph + Unobscured Horizontal Valley Panorama.
 * Anti-slop redesign:
 * 1. About fills the entire viewport as a bright 300gsm cotton paper sheet (zero outer card box).
 * 2. Experience on desktop (lg+) gives the middle of the viewport completely back to the
 *    3-plane horizontal parallax cut-paper valley (mountains -> pylons & UI dome -> pines),
 *    floating the active role title in open cerulean sky and docking details into a sleek
 *    low-profile archival cotton plinth at the bottom of the stage.
 */
export function ExperienceValleyPan({
  lang,
  trackRef,
  activeStation,
  onSelectStation,
  onOpenProject,
}: {
  lang: Lang;
  trackRef: RefObject<HTMLDivElement | null>;
  activeStation: number;
  onSelectStation: (index: number) => void;
  onOpenProject: (id: string) => void;
}) {
  const roles = journey.experience.roles;
  const activeRole = roles[activeStation] ?? roles[0]!;
  const activeOrg =
    typeof activeRole.org === 'string' ? activeRole.org : activeRole.org[lang];
  const activeLandmark = LANDMARK_LABELS[activeStation]?.[lang] ?? activeOrg;
  const edu = journey.skillsAndEducation.education;

  return (
    <section id="experience" aria-labelledby="experience-heading" className="relative">
      {/* Cut-paper apricot valley transition emerging from Chapter 2 deep pine (#1b3135) into full-bleed cotton */}
      <div className="relative overflow-hidden bg-[#1b3135] pt-4">
        <div aria-hidden className="relative h-24 w-full overflow-hidden sm:h-32">
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            unoptimized
            className="paper-plane-shadow pointer-events-none absolute inset-x-0 bottom-[-14px] h-[165%] w-full select-none object-cover object-bottom"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
            style={{
              background:
                'linear-gradient(180deg, rgba(244,236,220,0) 0%, rgba(244,236,220,0.85) 68%, #f4ecdc 100%)',
            }}
          />
        </div>
      </div>

      {/* PART A: Full-Bleed Archival Cotton Paper About Spread (zero floating card box) */}
      <div className="paper-sheet-cotton relative py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <h2 className="font-display text-[clamp(2.25rem,4.4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]">
                  {journey.about.heading[lang]}
                </h2>

                <p className="font-display mt-6 max-w-[32ch] text-xl font-medium leading-[1.38] text-[#263a45] sm:text-2xl">
                  {journey.hero.line[lang]}
                </p>
              </div>

              <div className="mt-8 border-t border-[#12212b]/18 pt-5 text-sm leading-relaxed text-[#2c3f49]">
                <p className="font-bold text-[#12212b]">{edu.degree[lang]}</p>
                <p>
                  {edu.school} · {profile.location[lang]}
                </p>
                <p className="tabular-nums mt-0.5 text-xs font-semibold text-[#485a63]">
                  {edu.period[lang]}
                </p>
              </div>
            </div>

            <div className="space-y-5 text-[16px] leading-[1.78] text-[#1e3039] sm:text-[17px] lg:col-span-6 lg:col-start-7">
              {journey.about.paragraphs.map((p, i) => (
                <p key={i} className="max-w-[60ch]">
                  {p[lang]}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PART B — DESKTOP (lg+): Unobscured Sticky 3-Plane Horizontal Cut-Paper Valley Panorama */}
      <div
        ref={trackRef}
        className="relative hidden lg:block"
        style={
          {
            height: '300vh',
            '--valley-p': 0,
          } as React.CSSProperties
        }
      >
        <div className="sticky top-0 flex h-svh w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#7eaac0] via-[#9cc0ce] to-[#d6985a]">
          <div
            aria-hidden
            className="paper-grain pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply"
          />

          {/* Top Open-Sky Monumental Role Header (zero box — crisp printing ink directly on cerulean sky!) */}
          <div className="relative z-20 mx-auto w-full max-w-[1360px] px-8 pt-20 lg:px-12">
            <div className="flex items-end justify-between gap-8 border-b border-[#12212b]/20 pb-4">
              <div className="flex items-baseline gap-5">
                <span
                  aria-hidden
                  className="font-display tabular-nums text-5xl font-bold leading-none text-[#12212b]/25 xl:text-6xl"
                >
                  0{activeStation + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold leading-tight text-[#12212b] xl:text-3xl">
                    {activeRole.title[lang]}
                  </h3>
                  <p className="tabular-nums mt-1 text-sm font-semibold text-[#1a2e39]">
                    <span>{activeOrg}</span>
                    <span aria-hidden className="mx-2 opacity-50">
                      ·
                    </span>
                    <span>{activeRole.period[lang]}</span>
                    {activeRole.current && (
                      <>
                        <span aria-hidden className="mx-2 opacity-50">
                          ·
                        </span>
                        <span className="italic text-[#66360f]">
                          {ui.projects.now[lang]}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <h2
                  id="experience-heading"
                  className="font-display text-lg font-bold text-[#12212b]"
                >
                  {journey.experience.heading[lang]}
                </h2>
                <p className="mt-0.5 text-xs font-semibold tracking-[0.03em] text-[#1e3440]">
                  {activeLandmark}
                </p>
              </div>
            </div>
          </div>

          {/* CENTER STAGE: COMPLETELY UNOBSCURED 3-PLANE HORIZONTAL CUT-PAPER VALLEY PANORAMA */}
          <div
            aria-hidden
            className="pointer-events-none relative z-10 flex-1 overflow-hidden"
          >
            {/* Plane 1 (Far): Hand-inked slate mountain peaks panning slow */}
            <Image
              src="/art/layer-mountains.webp"
              alt=""
              width={1344}
              height={481}
              unoptimized
              className="paper-plane-shadow absolute bottom-[24%] left-0 h-[84%] w-[142vw] max-w-none select-none object-cover object-top"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -26vw), 0, 0)',
                willChange: 'transform',
              }}
            />

            {/* Plane 2 (Mid): Apricot terraced valley with power pylons & UI Rektorat dome panning medium */}
            <Image
              src="/art/layer-valley-landmarks.webp"
              alt=""
              width={1344}
              height={530}
              unoptimized
              className="paper-plane-shadow absolute bottom-[6%] left-0 h-[92%] w-[166vw] max-w-none select-none object-cover object-top"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -52vw), 0, 0)',
                willChange: 'transform',
              }}
            />

            {/* Plane 3 (Near): Deep pine foreground ridge panning fast */}
            <Image
              src="/art/layer-forest-ridge.webp"
              alt=""
              width={1344}
              height={518}
              unoptimized
              className="paper-plane-shadow absolute -bottom-2 left-0 h-[56%] w-[192vw] max-w-none select-none object-cover object-top"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -76vw), 0, 0)',
                willChange: 'transform',
              }}
            />
          </div>

          {/* BOTTOM DOCKED ARCHIVAL COTTON PLINTH (low-profile exhibition ledger beneath the panorama) */}
          <div className="paper-sheet-cotton relative z-20 border-t-2 border-[#6a5640]">
            <div className="mx-auto max-w-[1360px] px-8 py-4 lg:px-12 lg:py-5">
              {/* Clickable station tabs bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#12212b]/14 pb-3">
                <div className="flex flex-wrap items-center gap-6 xl:gap-8">
                  {roles.map((role, idx) => {
                    const active = idx === activeStation;
                    const orgText =
                      typeof role.org === 'string' ? role.org : role.org[lang];
                    const tabLabel = STATION_TAB_LABELS[idx]?.[lang] ?? orgText;
                    return (
                      <button
                        key={`${orgText}-tab-${idx}`}
                        type="button"
                        onClick={() => onSelectStation(idx)}
                        aria-current={active ? 'step' : undefined}
                        className={`relative inline-flex min-h-9 items-center gap-2 text-xs tracking-[0.02em] transition-colors ${
                          active
                            ? 'font-bold text-[#12212b]'
                            : 'font-semibold text-[#3d4f58] hover:text-[#12212b]'
                        }`}
                      >
                        <span
                          className={`tabular-nums ${
                            active ? 'text-[#8c5220]' : 'text-[#44565f]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span>{tabLabel}</span>
                        {active && (
                          <span
                            aria-hidden
                            className="absolute inset-x-0 -bottom-3 h-[2px] bg-[#8c5220]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <span className="text-xs font-medium text-[#3d4f58]">
                  {ui.experience.panHint[lang]}
                </span>
              </div>

              {/* Active station editorial details (2-column compact plinth with clear room for bottom-right folio pill) */}
              <div className="mt-4 grid grid-cols-12 items-start gap-8 pb-2">
                <div className="col-span-7">
                  <p className="text-[15px] leading-[1.62] text-[#1a2c35]">
                    {activeRole.summary[lang]}
                  </p>
                  {activeRole.highlights.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5">
                      {activeRole.highlights.map((h, hi) => (
                        <li
                          key={hi}
                          className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[#2d404a]"
                        >
                          <span
                            aria-hidden
                            className="mt-2 size-1.5 shrink-0 rotate-45 bg-[#8c5220]"
                          />
                          <span>{h[lang]}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="col-span-5 flex flex-col items-end justify-between gap-3 pr-0 text-right md:pr-44">
                  {activeRole.tags && activeRole.tags.length > 0 && (
                    <p className="text-xs font-semibold leading-relaxed text-[#3d4f58]">
                      {activeRole.tags.join(' · ')}
                    </p>
                  )}

                  {activeRole.projectId && (
                    <button
                      type="button"
                      onClick={() => onOpenProject(activeRole.projectId!)}
                      className="group inline-flex min-h-10 items-center gap-2 border-b-2 border-[#8c5220] pb-0.5 text-sm font-bold text-[#12212b] transition-colors hover:text-[#8c5220]"
                    >
                      <span>{ui.projects.related[lang]}</span>
                      <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Unobscured panoramic strip + crisp hairline editorial timeline on cotton paper */}
      <div className="lg:hidden">
        <div
          aria-hidden
          className="relative h-44 w-full overflow-hidden bg-gradient-to-b from-[#7eaac0] via-[#9cc0ce] to-[#d6985a] sm:h-56"
        >
          <Image
            src="/art/layer-mountains.webp"
            alt=""
            width={1344}
            height={481}
            unoptimized
            className="paper-plane-shadow absolute bottom-[22%] inset-x-0 h-[78%] w-full select-none object-cover object-top"
          />
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            unoptimized
            className="paper-plane-shadow absolute bottom-0 inset-x-0 h-[84%] w-full select-none object-cover object-top"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12"
            style={{
              background:
                'linear-gradient(180deg, rgba(244,236,220,0) 0%, rgba(244,236,220,0.88) 72%, #f4ecdc 100%)',
            }}
          />
        </div>

        <div className="paper-sheet-cotton pb-16 pt-6">
          <div className="mx-auto max-w-2xl px-5 sm:px-8">
            <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#12212b]">
              {journey.experience.heading[lang]}
            </h2>

            <div className="mt-6 divide-y divide-[#12212b]/16 border-t border-[#12212b]/18">
              {roles.map((role, idx) => {
                const orgText = typeof role.org === 'string' ? role.org : role.org[lang];
                return (
                  <article key={`${orgText}-mobile-${idx}`} className="py-6">
                    <div className="tabular-nums flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#44565f]">
                      <span className="text-[#8c5220]">
                        0{idx + 1} · {orgText}
                      </span>
                      <span>{role.period[lang]}</span>
                    </div>

                    <h3 className="font-display mt-2 text-xl font-bold text-[#12212b]">
                      {role.title[lang]}
                    </h3>

                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#1e3039]">
                      {role.summary[lang]}
                    </p>

                    {role.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {role.highlights.map((h, hi) => (
                          <li
                            key={hi}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2c3f49]"
                          >
                            <span
                              aria-hidden
                              className="mt-2 size-1.5 shrink-0 rotate-45 bg-[#8c5220]"
                            />
                            <span>{h[lang]}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      {role.tags && role.tags.length > 0 && (
                        <p className="text-xs font-semibold text-[#3d4f58]">
                          {role.tags.join(' · ')}
                        </p>
                      )}
                      {role.projectId && (
                        <button
                          type="button"
                          onClick={() => onOpenProject(role.projectId!)}
                          className="inline-flex min-h-10 items-center gap-1.5 border-b border-[#8c5220] pb-0.5 text-xs font-bold text-[#12212b]"
                        >
                          <span>{ui.projects.related[lang]}</span>
                          <ArrowRightIcon className="size-3.5" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
