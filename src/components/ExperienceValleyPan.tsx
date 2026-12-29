'use client';

import Image from 'next/image';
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
 * Act 3A (Desktop Continuous Stage) — The Craftsman's Deckled Cotton Folio (About).
 *
 * Rises physically over Act 2's retreating pine cavern crowned by a real hand-torn
 * fibrous cotton edge (`deckle-cotton.webp`), rests quietly for reading, then lowers
 * downward to `calc(100svh - 216px)` — literally becoming the docked bottom plinth
 * as the sunlit 6-plane paper valley opens right behind it!
 */
export function AboutCottonLayer({
  lang,
  visible = true,
  interactive = true,
}: {
  lang: Lang;
  visible?: boolean;
  interactive?: boolean;
}) {
  const edu = journey.skillsAndEducation.education;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      aria-hidden={!visible}
      className={`paper-sheet-cotton absolute inset-0 z-30 flex items-center ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      style={{
        transform:
          'translate3d(0, calc((1 - var(--about-enter, 0)) * 105svh + var(--about-drop, 0) * calc(100svh - 216px)), 0)',
        boxShadow: '0 -18px 34px rgba(10, 22, 26, 0.34)',
        willChange: 'transform',
      }}
    >
      {/* Real hand-torn 300gsm fibrous cotton top deckle lip sweeping upward across Work */}
      <Image
        src="/art/deckle-cotton.webp"
        alt=""
        width={1440}
        height={52}
        unoptimized
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-8 z-20 block h-9 w-full select-none object-cover object-top"
      />

      {/* Delicate cut-paper botanical atelier flanking borders (uncropped silhouette shifted cleanly to outer walls) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[52px] overflow-hidden"
        style={{
          opacity: 'calc((1 - var(--about-fade, 0)) * 0.65)',
          willChange: 'opacity',
        }}
      >
        <Image
          src="/art/atelier-wing-left.webp"
          alt=""
          width={290}
          height={810}
          unoptimized
          className="absolute bottom-0 left-0 h-full w-auto max-w-none select-none"
          style={{ transform: 'translate3d(-48%, 0, 0)' }}
        />
        <Image
          src="/art/atelier-wing-right.webp"
          alt=""
          width={290}
          height={810}
          unoptimized
          className="absolute bottom-0 right-0 h-full w-auto max-w-none select-none"
          style={{ transform: 'translate3d(48%, 0, 0)' }}
        />
      </div>

      {/* Serene Asymmetric Editorial Cotton Spread */}
      <div
        className="relative z-10 mx-auto w-full max-w-[920px] px-8 pt-10 xl:max-w-[1040px]"
        style={{
          opacity: 'calc(1 - var(--about-fade, 0))',
          transform: 'translate3d(0, calc(var(--about-fade, 0) * -28px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="grid grid-cols-12 items-start gap-12">
          <div className="col-span-5 flex flex-col justify-between">
            <div>
              <h2
                id="about-heading"
                className="font-display text-[clamp(2.3rem,4.2vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]"
              >
                {journey.about.heading[lang]}
              </h2>

              <p className="font-display mt-5 max-w-[30ch] text-xl font-medium leading-[1.38] text-[#263a45] xl:text-2xl">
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

          <div className="col-span-6 col-start-7 space-y-5 text-[16px] leading-[1.76] text-[#1e3039] xl:text-[17px]">
            {journey.about.paragraphs.map((p, i) => (
              <p key={i} className="max-w-[58ch]">
                {p[lang]}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Act 3B (Desktop Continuous Stage) — The 6-Plane Sunlit Canyon Traverse & Day-to-Dusk Morph.
 *
 * Uncovered behind the descending Cotton About sheet, glides horizontally across
 * 6 parallax cut-paper depth planes (PGAS pylons -> Math 2 -> Python -> UI Rektorat Dome),
 * then morphs the EXACT same valley sky smoothly from sunlit cerulean into dusk twilight
 * while the golden sun sinks behind the mountains to launch Act 4!
 */
export function ValleyCanyonLayer({
  lang,
  visible = true,
  interactive = true,
  activeStation,
  onSelectStation,
  onOpenProject,
}: {
  lang: Lang;
  visible?: boolean;
  interactive?: boolean;
  activeStation: number;
  onSelectStation: (index: number) => void;
  onOpenProject: (id: string) => void;
}) {
  const roles = journey.experience.roles;
  const activeRole = roles[activeStation] ?? roles[0]!;
  const activeOrg =
    typeof activeRole.org === 'string' ? activeRole.org : activeRole.org[lang];
  const activeLandmark = LANDMARK_LABELS[activeStation]?.[lang] ?? activeOrg;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      aria-hidden={!visible}
      className={`absolute inset-0 z-20 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#7eaac0] via-[#9cc0ce] to-[#d6985a] ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Live Day-to-Dusk Atmospheric Sky Wash overlaid cleanly on the exact same sky! */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#284246] via-[#4a3e48] to-[#261c29]"
        style={{
          opacity: 'var(--dusk-morph, 0)',
          willChange: 'opacity',
        }}
      />

      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 z-0 opacity-35 mix-blend-multiply"
      />

      {/* Top Open-Sky Monumental Role Header directly on Cerulean Paper */}
      <div
        className="relative z-20 mx-auto w-full max-w-[1360px] px-12 pt-[74px] xl:pt-[82px]"
        style={{
          opacity: 'calc(var(--valley-reveal, 0) * (1 - var(--dusk-morph, 0) * 1.45))',
          transform:
            'translate3d(0, calc((1 - var(--valley-reveal, 0)) * -20px + var(--dusk-morph, 0) * -32px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-end justify-between gap-8 border-b border-[#12212b]/20 pb-3.5">
          <div className="flex items-baseline gap-5">
            <span
              aria-hidden
              className="font-display tabular-nums text-4xl font-bold leading-none text-[#12212b]/25 xl:text-5xl"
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
        style={{
          transform: 'scale(calc(1.05 - var(--valley-reveal, 0) * 0.05))',
          transformOrigin: '50% 60%',
          willChange: 'transform',
        }}
      >
        {/* Plane 1: Sun & Clouds — sun physically SINKS behind the mountains during Day-to-Dusk morph! */}
        <Image
          src="/art/sun-cloud-left.webp"
          alt=""
          width={640}
          height={464}
          unoptimized
          className="paper-sky-cutout absolute right-[10%] top-[3%] w-[162px] select-none"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -10vw), calc(var(--dusk-morph, 0) * 34vh), 0)',
            opacity: 'calc(1 - var(--dusk-morph, 0) * 0.9)',
            willChange: 'transform, opacity',
          }}
        />
        <Image
          src="/art/cloud-right-top.webp"
          alt=""
          width={552}
          height={272}
          unoptimized
          className="paper-sky-cutout absolute left-[18%] top-[8%] w-[144px] select-none"
          style={{
            transform: 'translate3d(calc(var(--valley-pan, 0) * -16vw), calc(var(--dusk-morph, 0) * -10vh), 0)',
            opacity: 'calc(0.92 - var(--dusk-morph, 0) * 0.92)',
            willChange: 'transform, opacity',
          }}
        />

        {/* Plane 2: Hazy cerulean mist peaks panning -20vw */}
        <Image
          src="/art/layer-far-peaks.webp"
          alt=""
          width={1344}
          height={430}
          unoptimized
          className="paper-shadow-far absolute bottom-[24%] left-0 h-[68%] w-[132vw] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -20vw), calc(var(--dusk-morph, 0) * 18vh), 0)',
            opacity: 'calc(1 - var(--dusk-morph, 0) * 0.85)',
            willChange: 'transform, opacity',
          }}
        />

        {/* Plane 3: Main hand-inked slate peaks panning -36vw */}
        <Image
          src="/art/layer-mountains.webp"
          alt=""
          width={1344}
          height={481}
          unoptimized
          className="paper-plane-shadow absolute bottom-[14%] left-0 h-[74%] w-[148vw] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -36vw), calc(var(--dusk-morph, 0) * 24vh), 0)',
            opacity: 'calc(1 - var(--dusk-morph, 0) * 0.85)',
            willChange: 'transform, opacity',
          }}
        />

        {/* Plane 4: Living Origami Swallow Flock counter-gliding +32vw & banking with --scroll-v */}
        <Image
          src="/art/layer-origami-birds.webp"
          alt=""
          width={560}
          height={260}
          unoptimized
          className="absolute left-[12%] top-[18%] z-10 w-[200px] select-none"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * 32vw), calc(var(--valley-pan, 0) * -22px + var(--dusk-morph, 0) * -18vh), 0) rotate(calc(var(--scroll-v, 0) * -6deg))',
            opacity: 'calc(1 - var(--dusk-morph, 0) * 1.1)',
            willChange: 'transform, opacity',
          }}
        />

        {/* Plane 5: Apricot valley with PGAS Power Pylons & UI Rektorat Dome panning -60vw */}
        <Image
          src="/art/layer-valley-landmarks.webp"
          alt=""
          width={1344}
          height={530}
          unoptimized
          className="paper-plane-shadow absolute bottom-[2%] left-0 z-10 h-[86%] w-[172vw] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -60vw), calc(var(--dusk-morph, 0) * 32vh), 0)',
            opacity: 'calc(1 - var(--dusk-morph, 0) * 0.9)',
            willChange: 'transform, opacity',
          }}
        />

        {/* Plane 6: Deep pine foreground ridge sweeping fast -92vw */}
        <Image
          src="/art/layer-forest-ridge.webp"
          alt=""
          width={1344}
          height={518}
          unoptimized
          className="paper-shadow-near absolute -bottom-2 left-0 z-20 h-[56%] w-[204vw] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -92vw), calc(var(--dusk-morph, 0) * 36vh), 0)',
            opacity: 'calc(1 - var(--dusk-morph, 0) * 0.9)',
            willChange: 'transform, opacity',
          }}
        />
      </div>

      {/* BOTTOM DOCKED HAND-TORN DECKLED COTTON PLINTH (exact 216px dock height catching About drop!) */}
      <div
        className="paper-sheet-cotton relative z-20 min-h-[216px]"
        style={{
          transform: 'translate3d(0, calc(var(--dusk-morph, 0) * 120%), 0)',
          willChange: 'transform',
        }}
      >
        <Image
          src="/art/deckle-cotton.webp"
          alt=""
          width={1440}
          height={52}
          unoptimized
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-7 block h-8 w-full select-none object-cover object-top"
        />

        <div
          className="mx-auto max-w-[1360px] px-12 py-4"
          style={{
            opacity: 'var(--plinth-in, 1)',
            willChange: 'opacity',
          }}
        >
          {/* Clickable station tabs bar + live continuous canyon travel meter */}
          <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-[#12212b]/14 pb-3">
            <div className="flex flex-wrap items-center gap-7">
              {roles.map((role, idx) => {
                const active = idx === activeStation;
                const orgText =
                  typeof role.org === 'string' ? role.org : role.org[lang];
                const tabLabel = STATION_TAB_LABELS[idx]?.[lang] ?? orgText;
                return (
                  <button
                    key={`${orgText}-tab-${idx}`}
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    onClick={() => onSelectStation(idx)}
                    aria-current={active ? 'step' : undefined}
                    className={`relative inline-flex min-h-9 items-center gap-2 text-xs font-semibold tracking-[0.02em] transition-colors ${
                      active ? 'text-[#12212b]' : 'text-[#3d4f58] hover:text-[#12212b]'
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
                    transform: 'scaleX(max(0.06, var(--valley-pan, 0)))',
                    willChange: 'transform',
                  }}
                />
              </span>
            </div>
          </div>

          {/* Active station editorial details (full-width clean balance now that corner pill is gone!) */}
          <div className="mt-3.5 grid grid-cols-12 items-start gap-8">
            <div className="col-span-8">
              <p className="text-[14.5px] leading-[1.58] text-[#1a2c35]">
                {activeRole.summary[lang]}
              </p>
              {activeRole.highlights.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {activeRole.highlights.map((h, hi) => (
                    <li
                      key={hi}
                      className="flex items-start gap-2.5 text-[13px] leading-snug text-[#2d404a]"
                    >
                      <span
                        aria-hidden
                        className="mt-1.5 size-1.5 shrink-0 rotate-45 bg-[#8c5220]"
                      />
                      <span>{h[lang]}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="col-span-4 flex flex-col items-end justify-between gap-3 text-right">
              {activeRole.tags && activeRole.tags.length > 0 && (
                <p className="text-xs font-semibold leading-relaxed text-[#3d4f58]">
                  {activeRole.tags.join(' · ')}
                </p>
              )}

              {activeRole.projectId && (
                <button
                  type="button"
                  tabIndex={interactive ? 0 : -1}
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
    </section>
  );
}

/**
 * Mobile / Tablet / Reduced-Motion Flow Edition for About + Experience Valley.
 */
export function ExperienceValleyFlow({
  lang,
  onOpenProject,
}: {
  lang: Lang;
  onOpenProject: (id: string) => void;
}) {
  const roles = journey.experience.roles;
  const edu = journey.skillsAndEducation.education;

  return (
    <section id="experience" aria-labelledby="experience-heading-flow" className="relative">
      {/* Multi-layer apricot valley silhouette + real hand-torn cotton top edge */}
      <div className="relative overflow-hidden bg-[#172b2f] pt-6">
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

      {/* Archival Cotton About Spread */}
      <div className="paper-sheet-cotton relative -mt-px py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-[#12212b] sm:text-4xl">
            {journey.about.heading[lang]}
          </h2>
          <p className="font-display mt-4 max-w-[36ch] text-xl font-medium leading-[1.38] text-[#263a45]">
            {journey.hero.line[lang]}
          </p>
          <div className="mt-6 space-y-4 text-[15.5px] leading-[1.75] text-[#1e3039]">
            {journey.about.paragraphs.map((p, i) => (
              <p key={i}>{p[lang]}</p>
            ))}
          </div>
          <div className="mt-6 border-t border-[#12212b]/18 pt-4 text-sm text-[#2c3f49]">
            <p className="font-bold text-[#12212b]">{edu.degree[lang]}</p>
            <p>
              {edu.school} · {profile.location[lang]} · {edu.period[lang]}
            </p>
          </div>
        </div>
      </div>

      {/* Multiplane panoramic horizon strip + Experience ledger */}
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
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <h2
            id="experience-heading-flow"
            className="font-display text-3xl font-bold tracking-[-0.02em] text-[#12212b]"
          >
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
    </section>
  );
}
