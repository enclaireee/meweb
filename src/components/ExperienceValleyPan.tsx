'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';
import {
  AboutCraftWatermarkSvg,
  OrigamiFlockSvg,
  PaperMotesField,
  ScadaCatenaryPulseSvg,
  ValleyAtmosphereSvg,
} from './KineticPaperAccents';

const STATION_TAB_LABELS = [
  { en: 'PGAS · SCADA', id: 'PGAS · SCADA' },
  { en: 'FTUI · Math 2', id: 'FTUI · Mattek 2' },
  { en: 'FTUI · Python', id: 'FTUI · Python' },
  { en: 'EXERCISE · Web', id: 'EXERCISE · Web' },
];

/**
 * Act 3A (Desktop Continuous Stage) — The Craftsman's Deckled Cotton Folio (About).
 *
 * Pure wide-margined 300gsm archival cotton spread crowned by a real hand-torn top
 * deckle edge (`deckle-cotton.webp`) — zero stamped clipart borders, zero duplicate
 * education blocks. Rests cleanly for reading, then lowers to `calc(100svh - 216px)`
 * and hands off seamlessly onto Valley's identical bottom plinth.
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
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      aria-hidden={!visible}
      className={`paper-sheet-cotton absolute inset-0 z-30 flex items-center ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      style={{
        opacity: 'var(--about-op, 1)',
        transform:
          'translate3d(0, calc((1 - var(--about-enter, 0)) * 105svh + var(--about-drop, 0) * calc(100svh - 216px)), 0)',
        boxShadow: '0 -18px 34px rgba(10, 22, 26, 0.32)',
        willChange: 'transform, opacity',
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

      {/* Blind-embossed topographic contours & rotating drafting compass watermark in open archival margin */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[6%] right-[4%] z-0 w-[300px] xl:bottom-[8%] xl:right-[6%] xl:w-[350px]"
        style={{
          opacity: 'calc((1 - var(--about-fade, 0)) * 0.72)',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -12px), calc(var(--ptr-y, 0) * -8px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <AboutCraftWatermarkSvg className="block h-auto w-full" />
      </div>

      {/* Serene Asymmetric Archival Cotton Spread — generous open breathing margins */}
      <div
        className="relative z-10 mx-auto w-full max-w-[1060px] px-10 pt-10 xl:max-w-[1140px] xl:px-12"
        style={{
          opacity: 'calc(1 - var(--about-fade, 0))',
          transform: 'translate3d(0, calc(var(--about-fade, 0) * -28px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="grid grid-cols-12 items-start gap-12">
          <div className="col-span-5">
            <h2
              id="about-heading"
              className="font-display text-[clamp(2.35rem,4.2vw,3.55rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]"
            >
              {journey.about.heading[lang]}
            </h2>

            <p className="font-display mt-6 max-w-[28ch] text-xl font-medium leading-[1.4] text-[#263a45] xl:text-2xl">
              {journey.hero.line[lang]}
            </p>

            <p className="mt-8 border-t border-[#12212b]/16 pt-4 text-xs font-semibold tracking-[0.02em] text-[#485a63]">
              {profile.location[lang]}
            </p>
          </div>

          <div className="col-span-6 col-start-7 space-y-5 text-[16px] leading-[1.78] text-[#1e3039] xl:text-[17px]">
            {journey.about.paragraphs.map((p, i) => (
              <p key={i} className="max-w-[56ch]">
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
 * then morphs the exact same valley sky smoothly from sunlit cerulean into twilight plum
 * while the golden sun sinks behind the mountains to launch Act 4.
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

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      aria-hidden={!visible}
      className={`absolute inset-0 z-20 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#7eaac0] via-[#92b8c9] to-[#b5cad4] ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Live Day-to-Dusk Atmospheric Sky Wash overlaid cleanly on the exact same sky */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#201929] via-[#34273b] to-[#241a28]"
        style={{
          opacity: 'var(--dusk-morph, 0)',
          willChange: 'opacity',
        }}
      />

      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 z-0 opacity-35 mix-blend-multiply"
      />

      {/* Top Open-Sky Role Header — clean editorial hierarchy, zero giant ghost numerals or landmark breadcrumbs */}
      <div
        className="relative z-20 mx-auto w-full max-w-[1260px] px-10 pt-[76px] xl:px-12 xl:pt-[84px]"
        style={{
          opacity: 'calc(var(--valley-reveal, 0) * clamp(0, 1 - var(--dusk-morph, 0) * 3, 1))',
          transform:
            'translate3d(0, calc((1 - var(--valley-reveal, 0)) * -18px + var(--dusk-morph, 0) * -36px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-end justify-between gap-8 border-b border-[#12212b]/18 pb-3.5">
          <div key={`station-hd-${activeStation}`} className="paper-copy-settle">
            <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-[#12212b] xl:text-3xl">
              {activeRole.title[lang]}
            </h3>
            <p className="tabular-nums mt-1 text-sm font-semibold text-[#1a2e39]">
              <span>{activeOrg}</span>
              <span aria-hidden className="mx-2 opacity-45">
                ·
              </span>
              <span>{activeRole.period[lang]}</span>
              {activeRole.current && (
                <>
                  <span aria-hidden className="mx-2 opacity-45">
                    ·
                  </span>
                  <span className="italic text-[#66360f]">{ui.projects.now[lang]}</span>
                </>
              )}
            </p>
          </div>

          <h2
            id="experience-heading"
            className="font-display shrink-0 text-lg font-bold tracking-[-0.015em] text-[#12212b]/80"
          >
            {journey.experience.heading[lang]}
          </h2>
        </div>
      </div>

      {/* CENTER STAGE: UNOBSCURED 6-PLANE HORIZONTAL MULTIPLANE VALLEY DOLLY */}
      <div
        aria-hidden
        className="pointer-events-none relative z-10 flex-1 overflow-hidden"
        style={{
          transform: 'scale(calc(1.04 - var(--valley-reveal, 0) * 0.04))',
          transformOrigin: '50% 60%',
          willChange: 'transform',
        }}
      >
        {/* Sunlit canyon pollen motes dissolving gracefully during Day-to-Dusk morph */}
        <div
          className="absolute inset-0 z-10"
          style={{
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.4, 1))',
            willChange: 'opacity',
          }}
        >
          <PaperMotesField variant="sunlit" />
        </div>

        {/* Plane 1: Sun & Cloud — sun sinks behind the mountain ridge during Day-to-Dusk morph */}
        <div
          className="absolute right-[10%] top-[4%] w-[158px]"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -10vw), calc(var(--dusk-morph, 0) * 34vh), 0)',
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.4, 1))',
            willChange: 'transform, opacity',
          }}
        >
          <Image
            src="/art/sun-cloud-left.webp"
            alt=""
            width={640}
            height={464}
            unoptimized
            className="paper-sky-cutout paper-cloud-drift-a block h-auto w-full select-none"
          />
        </div>
        <div
          className="absolute left-[18%] top-[8%] w-[138px]"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -16vw), calc(var(--dusk-morph, 0) * -10vh), 0)',
            opacity: 'calc(clamp(0, 0.92 - var(--dusk-morph, 0) * 1.4, 1))',
            willChange: 'transform, opacity',
          }}
        >
          <Image
            src="/art/cloud-right-top.webp"
            alt=""
            width={552}
            height={272}
            unoptimized
            className="paper-sky-cutout paper-cloud-drift-b block h-auto w-full select-none"
          />
        </div>

        {/* Plane 2: Hazy cerulean mist peaks panning -16vw (natural aspect, zero horizontal clip) */}
        <Image
          src="/art/layer-far-peaks.webp"
          alt=""
          width={1344}
          height={430}
          unoptimized
          className="paper-shadow-far absolute -bottom-[2vw] left-0 h-auto w-[118vw] max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -16vw), calc(var(--dusk-morph, 0) * 18vh), 0)',
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.15, 1))',
            willChange: 'transform, opacity',
          }}
        />

        {/* Plane 3: Main hand-inked slate peaks panning -22vw (natural aspect, zero horizontal clip) */}
        <Image
          src="/art/layer-mountains.webp"
          alt=""
          width={1344}
          height={481}
          unoptimized
          className="paper-plane-shadow absolute -bottom-[6vw] left-0 h-auto w-[124vw] max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -22vw), calc(var(--dusk-morph, 0) * 24vh), 0)',
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.15, 1))',
            willChange: 'transform, opacity',
          }}
        />

        {/* Plane 3.5: Soft vellum canyon mist ribbons gliding gently between mountains & valley */}
        <div
          className="absolute inset-x-0 bottom-[6%] z-10 h-[38%]"
          style={{
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.3, 1))',
            willChange: 'opacity',
          }}
        >
          <ValleyAtmosphereSvg className="block h-full w-full" />
        </div>

        {/* Plane 4: Living Origami Swallow Flock counter-gliding +32vw & banking with --scroll-v */}
        <div
          className="absolute left-[12%] top-[14%] z-10 w-[195px] select-none"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * 32vw), calc(var(--valley-pan, 0) * -22px + var(--dusk-morph, 0) * -18vh), 0) rotate(calc(var(--scroll-v, 0) * -6deg))',
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.4, 1))',
            willChange: 'transform, opacity',
          }}
        >
          <OrigamiFlockSvg className="block h-auto w-full" />
        </div>

        {/* Plane 5: Apricot valley with PGAS Power Pylons & UI Rektorat Dome + exact 1:1 living SCADA telemetry pulses */}
        <div
          className="paper-plane-shadow absolute -bottom-[11vw] left-0 z-10 aspect-[1344/530] w-[132vw] max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -30vw), calc(var(--dusk-morph, 0) * 32vh), 0)',
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.2, 1))',
            willChange: 'transform, opacity',
          }}
        >
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            unoptimized
            className="block h-full w-full"
          />
          <ScadaCatenaryPulseSvg className="absolute inset-0 h-full w-full" />
        </div>

        {/* Plane 6: Deep pine foreground ridge sweeping fast -42vw (natural aspect, frames apricot hills cleanly) */}
        <Image
          src="/art/layer-forest-ridge.webp"
          alt=""
          width={1344}
          height={518}
          unoptimized
          className="paper-shadow-near absolute -bottom-[17vw] left-0 z-20 h-auto w-[144vw] max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(var(--valley-pan, 0) * -42vw), calc(var(--dusk-morph, 0) * 36vh), 0)',
            opacity: 'calc(clamp(0, 1 - var(--dusk-morph, 0) * 1.2, 1))',
            willChange: 'transform, opacity',
          }}
        />
      </div>

      {/* BOTTOM DOCKED HAND-TORN DECKLED COTTON PLINTH (exact 216px dock height catching About drop) */}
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
          className="mx-auto max-w-[1260px] px-10 py-4 xl:px-12"
          style={{
            opacity: 'var(--plinth-in, 1)',
            willChange: 'opacity',
          }}
        >
          {/* Quiet station selector tabs — zero numeric prefixes, zero coaching text, zero duplicate progress bars */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#12212b]/14 pb-3">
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
                    className={`relative inline-flex min-h-9 items-center text-xs font-semibold tracking-[0.02em] transition-colors ${
                      active ? 'text-[#12212b]' : 'text-[#44565f] hover:text-[#12212b]'
                    }`}
                  >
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

            {activeRole.tags && activeRole.tags.length > 0 && (
              <p className="text-xs font-medium text-[#44565f]">
                {activeRole.tags.join(' · ')}
              </p>
            )}
          </div>

          {/* Active station editorial details */}
          <div
            key={`station-body-${activeStation}`}
            className="paper-copy-settle mt-3.5 grid grid-cols-12 items-start gap-8"
          >
            <div className="col-span-9">
              <p className="max-w-[74ch] text-[14.5px] leading-[1.6] text-[#1a2c35]">
                {activeRole.summary[lang]}
              </p>
              {activeRole.highlights.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {activeRole.highlights.map((h, hi) => (
                    <li
                      key={hi}
                      className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#2d404a]"
                    >
                      <span
                        aria-hidden
                        className="mt-2 size-1 shrink-0 rounded-full bg-[#8c5220]"
                      />
                      <span>{h[lang]}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="col-span-3 flex items-start justify-end">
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
 * Mobile / Tablet / Reduced-Motion Flow Edition for About + Interactive Sunlit Valley Experience.
 *
 * - Act 3A (About): Rises directly from Work's deep pine chamber via a crisp
 *   hand-torn cotton deckle lip, embossed with the drafting compass watermark.
 * - Act 3B (Experience): Interactive 6-plane sunlit valley panorama physically
 *   driven by swiping the 4 experience station cards or tapping the 4 station tabs.
 */
export function ExperienceValleyFlow({
  lang,
  onOpenProject,
}: {
  lang: Lang;
  onOpenProject: (id: string) => void;
}) {
  const roles = journey.experience.roles;
  const [activeIdx, setActiveIdx] = useState(0);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keep active station tab centered in horizontal tab strip without shifting vertical scroll
  useEffect(() => {
    const tab = tabRefs.current[activeIdx];
    const parent = tab?.parentElement;
    if (!tab || !parent) return;
    const targetLeft = tab.offsetLeft - (parent.clientWidth - tab.clientWidth) / 2;
    parent.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeIdx]);

  const scrollStationTo = useCallback((idx: number) => {
    const deck = deckRef.current;
    const slide = slideRefs.current[idx];
    if (!deck || !slide) return;
    const targetLeft = slide.offsetLeft - (deck.clientWidth - slide.clientWidth) / 2;
    deck.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, []);

  const handleStep = (delta: number) => {
    const next = (activeIdx + delta + roles.length) % roles.length;
    setActiveIdx(next);
    scrollStationTo(next);
  };

  // Drive live 6-plane mountain parallax (--m-pan: 0..1) directly from horizontal swipe progress!
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    let rafId = 0;
    const syncPan = () => {
      rafId = 0;
      const maxScroll = Math.max(1, deck.scrollWidth - deck.clientWidth);
      const p = Math.min(1, Math.max(0, deck.scrollLeft / maxScroll));
      if (stageRef.current) {
        stageRef.current.style.setProperty('--m-pan', p.toFixed(4));
      }

      const center = deck.scrollLeft + deck.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < roles.length; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const slideCenter = el.offsetLeft + el.clientWidth / 2;
        const d = Math.abs(slideCenter - center);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      setActiveIdx((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncPan);
    };

    syncPan();
    deck.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      deck.removeEventListener('scroll', onScroll);
    };
  }, [roles.length]);

  const padNum = (n: number) => String(n).padStart(2, '0');

  return (
    <section id="experience" aria-labelledby="experience-heading-flow" className="relative">
      {/* Crisp Hand-Torn Cotton Deckle Edge rising directly out of Work's Deep Pine Chamber */}
      <div aria-hidden className="relative -mt-px bg-[#15282c] pt-7">
        <Image
          src="/art/deckle-cotton.webp"
          alt=""
          width={1440}
          height={52}
          unoptimized
          className="paper-deckle-cast pointer-events-none block h-9 w-full select-none object-cover object-top sm:h-11"
        />
      </div>

      {/* Act 3A: Archival Cotton About Spread */}
      <div id="about" className="paper-sheet-cotton relative -mt-1 overflow-hidden pb-14 pt-8 sm:pb-18 sm:pt-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-10 -right-10 z-0 w-[220px] opacity-55 sm:w-[270px]"
        >
          <AboutCraftWatermarkSvg className="block h-auto w-full" />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
          <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-[#12212b] sm:text-4xl">
            {journey.about.heading[lang]}
          </h2>

          <p className="font-display mt-4 max-w-[34ch] text-[1.22rem] font-medium leading-[1.36] text-[#263a45] sm:text-2xl">
            {journey.hero.line[lang]}
          </p>

          <p className="mt-4 border-t border-[#12212b]/14 pt-3 text-xs font-semibold tracking-[0.02em] text-[#485a63]">
            {profile.location[lang]}
          </p>

          <div className="mt-5 space-y-4 text-[15.5px] leading-[1.74] text-[#1e3039] sm:text-base">
            {journey.about.paragraphs.map((p, i) => (
              <p key={i} className="max-w-[58ch]">
                {p[lang]}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Act 3B: Living Interactive 6-Plane Sunlit Canyon Theater */}
      <div
        id="experience-valley"
        ref={stageRef}
        className="relative scroll-mt-14"
        style={{ '--m-pan': 0 } as React.CSSProperties}
      >
        {/* Top Interactive 6-Plane Valley Panorama — pans live at 6 parallax speeds when swiping roles! */}
        <div
          aria-hidden
          className="relative h-[206px] w-full overflow-hidden bg-gradient-to-b from-[#7eaac0] via-[#92b8c9] to-[#b5cad4] sm:h-[280px]"
        >
          <div className="paper-grain pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply" />
          <PaperMotesField variant="sunlit" className="z-10 opacity-80" />

          {/* Plane 1: Sun & Cloud gliding gently below top valance clearance */}
          <div
            className="absolute right-[8%] top-[16%] w-[104px] sm:w-[144px]"
            style={{
              transform: 'translate3d(calc(var(--m-pan, 0) * -22px), 0, 0)',
              willChange: 'transform',
            }}
          >
            <Image
              src="/art/sun-cloud-left.webp"
              alt=""
              width={640}
              height={464}
              unoptimized
              className="paper-sky-cutout paper-cloud-drift-a block h-auto w-full select-none"
            />
          </div>
          <div
            className="absolute left-[10%] top-[22%] w-[88px] opacity-90 sm:w-[126px]"
            style={{
              transform: 'translate3d(calc(var(--m-pan, 0) * -32px), 0, 0)',
              willChange: 'transform',
            }}
          >
            <Image
              src="/art/cloud-right-top.webp"
              alt=""
              width={552}
              height={272}
              unoptimized
              className="paper-sky-cutout paper-cloud-drift-b block h-auto w-full select-none"
            />
          </div>

          {/* Plane 2: Far cerulean mist peaks (-14%) */}
          <Image
            src="/art/layer-far-peaks.webp"
            alt=""
            width={1344}
            height={430}
            unoptimized
            className="paper-shadow-far absolute bottom-[18%] left-0 h-[72%] w-[134%] max-w-none select-none object-cover object-top"
            style={{
              transform: 'translate3d(calc(var(--m-pan, 0) * -14%), 0, 0)',
              willChange: 'transform',
            }}
          />

          {/* Plane 3: Slate peaks (-22%) */}
          <Image
            src="/art/layer-mountains.webp"
            alt=""
            width={1344}
            height={481}
            unoptimized
            className="paper-plane-shadow absolute bottom-[10%] left-0 h-[78%] w-[144%] max-w-none select-none object-cover object-top"
            style={{
              transform: 'translate3d(calc(var(--m-pan, 0) * -22%), 0, 0)',
              willChange: 'transform',
            }}
          />

          {/* Plane 3.5: Soft vellum mist ribbons */}
          <div className="absolute inset-x-0 bottom-[10%] z-10 h-[36%]">
            <ValleyAtmosphereSvg className="block h-full w-full" />
          </div>

          {/* Plane 4: Living origami swallow flock counter-gliding (+32vw) */}
          <div
            className="absolute left-[10%] top-[18%] z-10 w-[130px] select-none sm:w-[168px]"
            style={{
              transform: 'translate3d(calc(var(--m-pan, 0) * 32vw), calc(var(--m-pan, 0) * -10px), 0)',
              willChange: 'transform',
            }}
          >
            <OrigamiFlockSvg className="block h-auto w-full" />
          </div>

          {/* Plane 5: Apricot valley landmarks (PGAS Pylons -> UI Rektorat Dome) + live SCADA pulses (-32%) */}
          <div
            className="paper-plane-shadow absolute -bottom-[8px] left-0 z-10 h-[84%] w-[158%] max-w-none select-none"
            style={{
              transform: 'translate3d(calc(var(--m-pan, 0) * -32%), 0, 0)',
              willChange: 'transform',
            }}
          >
            <Image
              src="/art/layer-valley-landmarks.webp"
              alt=""
              width={1344}
              height={530}
              unoptimized
              className="block h-full w-full object-cover object-top"
            />
            <ScadaCatenaryPulseSvg className="absolute inset-0 h-full w-full" />
          </div>

          {/* Plane 6: Deep pine foreground ridge (-40%) */}
          <Image
            src="/art/layer-forest-ridge.webp"
            alt=""
            width={1344}
            height={518}
            unoptimized
            className="paper-shadow-near absolute -bottom-3 left-0 z-20 h-[44%] w-[172%] max-w-none select-none object-cover object-top"
            style={{
              transform: 'translate3d(calc(var(--m-pan, 0) * -40%), 0, 0)',
              willChange: 'transform',
            }}
          />

          {/* Seamless hand-torn cotton top edge joining plinth */}
          <Image
            src="/art/deckle-cotton.webp"
            alt=""
            width={1440}
            height={52}
            unoptimized
            className="paper-deckle-cast pointer-events-none absolute inset-x-0 -bottom-1 z-30 block h-9 w-full select-none object-cover object-top sm:h-11"
          />
        </div>

        {/* Interactive Cotton Plinth synced 1:1 with the 6-plane Valley Panorama */}
        <div className="paper-sheet-cotton -mt-px pb-16 pt-5 sm:pb-20">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="experience-heading-flow"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#12212b] sm:text-4xl"
              >
                {journey.experience.heading[lang]}
              </h2>
              <span className="tabular-nums shrink-0 text-xs font-bold tracking-[0.06em] text-[#8c5220]">
                {padNum(activeIdx + 1)} / {padNum(roles.length)}
              </span>
            </div>

            {/* Horizontally scrollable 4-Station Valley Tabs */}
            <div
              role="tablist"
              aria-label={journey.experience.heading[lang]}
              className="no-scrollbar -mx-5 mt-3 flex items-center gap-5 overflow-x-auto border-b border-[#12212b]/16 px-5 sm:mx-0 sm:px-0"
            >
              {roles.map((role, idx) => {
                const active = idx === activeIdx;
                const orgText = typeof role.org === 'string' ? role.org : role.org[lang];
                const tabLabel = STATION_TAB_LABELS[idx]?.[lang] ?? orgText;
                return (
                  <button
                    key={`${orgText}-mtab-${idx}`}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => scrollStationTo(idx)}
                    className={`relative inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-[13px] font-semibold tracking-[0.015em] transition-colors ${
                      active ? 'text-[#12212b]' : 'text-[#485a63] active:text-[#12212b]'
                    }`}
                  >
                    <span>{tabLabel}</span>
                    {active && (
                      <span
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[#8c5220]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Native Swipe-Snap Experience Station Deck */}
          <div className="mt-5">
            <div
              ref={deckRef}
              className="mobile-snap-deck no-scrollbar flex items-stretch gap-4 overflow-x-auto px-[6vw] pb-2 sm:gap-6 sm:px-[10vw]"
              style={{ scrollPaddingInline: '6vw' }}
            >
              {roles.map((role, idx) => {
                const isCentered = idx === activeIdx;
                const orgText = typeof role.org === 'string' ? role.org : role.org[lang];
                return (
                  <article
                    key={`${orgText}-mobile-${idx}`}
                    ref={(el) => {
                      slideRefs.current[idx] = el;
                    }}
                    aria-current={isCentered ? 'true' : undefined}
                    className={`w-[88vw] max-w-[420px] shrink-0 snap-center border-b border-[#12212b]/14 pb-5 transition-opacity duration-300 sm:w-[78vw] sm:max-w-[540px] ${
                      isCentered ? 'opacity-100' : 'opacity-45'
                    }`}
                  >
                    <h3 className="font-display text-[1.4rem] font-bold leading-[1.18] tracking-[-0.02em] text-[#12212b] sm:text-2xl">
                      {role.title[lang]}
                    </h3>

                    <p className="tabular-nums mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-semibold text-[#44565f]">
                      <span className="text-[#8c5220]">{orgText}</span>
                      <span aria-hidden className="opacity-45">
                        ·
                      </span>
                      <span>{role.period[lang]}</span>
                      {role.current && (
                        <>
                          <span aria-hidden className="opacity-45">
                            ·
                          </span>
                          <span className="italic text-[#66360f]">{ui.projects.now[lang]}</span>
                        </>
                      )}
                    </p>

                    <p className="mt-3 text-[15.5px] leading-[1.68] text-[#1e3039]">
                      {role.summary[lang]}
                    </p>

                    {role.highlights.length > 0 && (
                      <ul className="mt-3.5 space-y-2">
                        {role.highlights.map((h, hi) => (
                          <li
                            key={hi}
                            className="flex items-start gap-2.5 text-[14.5px] leading-[1.58] text-[#2c3f49]"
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

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#12212b]/12 pt-3">
                      {role.tags && role.tags.length > 0 && (
                        <p className="text-xs font-semibold text-[#3d4f58]">
                          {role.tags.join(' · ')}
                        </p>
                      )}
                      {role.projectId && (
                        <button
                          type="button"
                          onClick={() => onOpenProject(role.projectId!)}
                          className="inline-flex min-h-11 items-center gap-1.5 border-b-2 border-[#8c5220] pb-0.5 text-sm font-bold text-[#12212b] active:text-[#8c5220]"
                        >
                          <span>{ui.projects.related[lang]}</span>
                          <ArrowRightIcon className="size-3.5 text-[#8c5220]" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Quiet Valley Station Progress Rail + Thumb Steppers */}
          <div className="mx-auto mt-3 max-w-4xl px-5 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                {roles.map((role, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={`valley-dot-${idx}`}
                      type="button"
                      onClick={() => scrollStationTo(idx)}
                      aria-label={role.title[lang]}
                      aria-current={active ? 'step' : undefined}
                      className="inline-flex min-h-11 items-center px-0.5"
                    >
                      <span
                        className={`block h-[2.5px] transition-all duration-300 ${
                          active ? 'w-8 bg-[#8c5220]' : 'w-3.5 bg-[#12212b]/22'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label={ui.projects.prev[lang]}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#12212b] active:text-[#8c5220]"
                >
                  <ArrowLeftIcon className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label={ui.projects.next[lang]}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#12212b] active:text-[#8c5220]"
                >
                  <ArrowRightIcon className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
