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
 * Chapter 3 — Deckled Archival Cotton About Spread + 6-Plane Sticky Multiplane Canyon Traverse.
 * Vertical scroll drives a genuine 6-layer horizontal Disney-style multiplane dolly across:
 * 1. Sun & Sky Clouds (-10vw) -> 2. Distant Mist Peaks (-22vw) -> 3. Hand-Inked Slate Peaks (-38vw)
 * -> 4. Counter-Soaring Origami Swallows (+24vw, banking with --scroll-v!) -> 5. Apricot Valley
 * Landmarks with Power Pylons & UI Rektorat Dome (-60vw) -> 6. Fast Foreground Pine Ridge (-92vw),
 * anchored above a hand-torn deckled archival cotton plinth.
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
      {/* Multi-layer apricot valley silhouette + real hand-torn cotton deckled top edge emerging from deep pine */}
      <div className="relative overflow-hidden bg-[#1b3135] pt-6">
        <div aria-hidden className="relative h-28 w-full overflow-hidden sm:h-40">
          <Image
            src="/art/layer-far-peaks.webp"
            alt=""
            width={1344}
            height={430}
            unoptimized
            className="paper-shadow-far pointer-events-none absolute inset-x-0 bottom-4 h-[140%] w-full select-none object-cover object-top opacity-45"
          />
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            unoptimized
            className="paper-plane-shadow pointer-events-none absolute inset-x-0 -bottom-4 h-[165%] w-full select-none object-cover object-bottom"
          />
          {/* Authentic hand-torn 300gsm deckled cotton sheet top edge */}
          <Image
            src="/art/deckle-cotton.webp"
            alt=""
            width={1440}
            height={52}
            unoptimized
            className="pointer-events-none absolute inset-x-0 -bottom-1 z-10 block h-9 w-full select-none object-cover object-top sm:h-11"
          />
        </div>
      </div>

      {/* PART A: Full-Bleed Archival Cotton Paper About Spread (zero floating card box) */}
      <div className="paper-sheet-cotton relative -mt-px py-16 sm:py-24 lg:py-28">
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

      {/* PART B — DESKTOP (lg+): 6-Plane Sticky Multiplane Horizontal Canyon Traverse */}
      <div
        ref={trackRef}
        className="relative hidden lg:block"
        style={
          {
            height: '330vh',
            '--valley-p': 0,
            '--scroll-v': 0,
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

          {/* CENTER STAGE: COMPLETELY UNOBSCURED 6-PLANE HORIZONTAL MULTIPLANE VALLEY DOLLY */}
          <div
            aria-hidden
            className="pointer-events-none relative z-10 flex-1 overflow-hidden"
          >
            {/* Plane 1 (Sky Celestial): Sun & drifting clouds panning slowest (-10vw) */}
            <Image
              src="/art/sun-cloud-left.webp"
              alt=""
              width={640}
              height={464}
              unoptimized
              className="paper-sky-cutout absolute right-[10%] top-[3%] w-[162px] select-none opacity-95"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -10vw), 0, 0)',
                willChange: 'transform',
              }}
            />
            <Image
              src="/art/cloud-right-top.webp"
              alt=""
              width={552}
              height={272}
              unoptimized
              className="paper-sky-cutout absolute left-[18%] top-[8%] w-[144px] select-none opacity-90"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -16vw), 0, 0)',
                willChange: 'transform',
              }}
            />

            {/* Plane 2 (Aerial Far): Hazy cerulean-slate mountain range panning at -20vw */}
            <Image
              src="/art/layer-far-peaks.webp"
              alt=""
              width={1344}
              height={430}
              unoptimized
              className="paper-shadow-far absolute bottom-[24%] left-0 h-[68%] w-[132vw] max-w-none select-none object-cover object-top"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -20vw), 0, 0)',
                willChange: 'transform',
              }}
            />

            {/* Plane 3 (Mid-Far): Main hand-inked slate peaks panning at -36vw */}
            <Image
              src="/art/layer-mountains.webp"
              alt=""
              width={1344}
              height={481}
              unoptimized
              className="paper-plane-shadow absolute bottom-[14%] left-0 h-[74%] w-[148vw] max-w-none select-none object-cover object-top"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -36vw), 0, 0)',
                willChange: 'transform',
              }}
            />

            {/* Plane 4 (Living Origami Flock): Counter-gliding across the canyon (+32vw) and banking with --scroll-v! */}
            <Image
              src="/art/layer-origami-birds.webp"
              alt=""
              width={560}
              height={260}
              unoptimized
              className="absolute left-[12%] top-[20%] z-10 w-[205px] select-none"
              style={{
                transform:
                  'translate3d(calc(var(--valley-p) * 32vw), calc(var(--valley-p) * -22px), 0) rotate(calc(var(--scroll-v) * -6deg))',
                willChange: 'transform',
              }}
            />

            {/* Plane 5 (Mid-Near): Apricot terraced valley with power pylons & UI Rektorat dome panning at -60vw */}
            <Image
              src="/art/layer-valley-landmarks.webp"
              alt=""
              width={1344}
              height={530}
              unoptimized
              className="paper-plane-shadow absolute bottom-[2%] left-0 z-10 h-[86%] w-[172vw] max-w-none select-none object-cover object-top"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -60vw), 0, 0)',
                willChange: 'transform',
              }}
            />

            {/* Plane 6 (Near Foreground): Deep pine foreground ridge sweeping fast at -92vw */}
            <Image
              src="/art/layer-forest-ridge.webp"
              alt=""
              width={1344}
              height={518}
              unoptimized
              className="paper-shadow-near absolute -bottom-2 left-0 z-20 h-[56%] w-[204vw] max-w-none select-none object-cover object-top"
              style={{
                transform: 'translate3d(calc(var(--valley-p) * -92vw), 0, 0)',
                willChange: 'transform',
              }}
            />
          </div>

          {/* BOTTOM DOCKED HAND-TORN DECKLED ARCHIVAL COTTON PLINTH */}
          <div className="paper-sheet-cotton relative z-20">
            {/* Real hand-torn deckled top lip overhanging the pine foreground */}
            <Image
              src="/art/deckle-cotton.webp"
              alt=""
              width={1440}
              height={52}
              unoptimized
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-7 block h-8 w-full select-none object-cover object-top"
            />

            <div className="mx-auto max-w-[1360px] px-8 py-4 lg:px-12 lg:py-5">
              {/* Clickable station tabs bar + continuous canyon travel indicator */}
              <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-[#12212b]/14 pb-3">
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

                {/* Live continuous canyon-traverse progress meter */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-[#3d4f58]">
                    {ui.experience.panHint[lang]}
                  </span>
                  <span
                    aria-hidden
                    className="relative block h-1 w-20 overflow-hidden bg-[#12212b]/16"
                  >
                    <span
                      className="block h-full origin-left bg-[#8c5220]"
                      style={{
                        transform: 'scaleX(max(0.06, var(--valley-p)))',
                        willChange: 'transform',
                      }}
                    />
                  </span>
                </div>
              </div>

              {/* Active station editorial details (padded cleanly away from bottom-right folio pill) */}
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

      {/* MOBILE / TABLET (< lg): Multiplane panoramic strip + torn cotton edge + crisp hairline timeline */}
      <div className="lg:hidden">
        <div
          aria-hidden
          className="relative h-48 w-full overflow-hidden bg-gradient-to-b from-[#7eaac0] via-[#9cc0ce] to-[#d6985a] sm:h-60"
        >
          <Image
            src="/art/layer-far-peaks.webp"
            alt=""
            width={1344}
            height={430}
            unoptimized
            className="paper-shadow-far absolute inset-x-0 bottom-[28%] h-[75%] w-full select-none object-cover object-top"
          />
          <Image
            src="/art/layer-mountains.webp"
            alt=""
            width={1344}
            height={481}
            unoptimized
            className="paper-plane-shadow absolute inset-x-0 bottom-[20%] h-[78%] w-full select-none object-cover object-top"
          />
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            unoptimized
            className="paper-plane-shadow absolute inset-x-0 bottom-0 h-[84%] w-full select-none object-cover object-top"
          />
          <Image
            src="/art/deckle-cotton.webp"
            alt=""
            width={1440}
            height={52}
            unoptimized
            className="pointer-events-none absolute inset-x-0 -bottom-1 z-10 block h-9 w-full select-none object-cover object-top"
          />
        </div>

        <div className="paper-sheet-cotton -mt-px pb-16 pt-6">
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
