'use client';

import Image from 'next/image';
import { journey, ui, type Lang, type RoleEntry } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/Icons';
import { CutPaperWindmillSvg, SwallowFlockSvg } from '../objects/WorldPropsSvg';
import { WaystoneSignpost } from '../objects/WaystoneSignpost';

/**
 * Scene 3 — The Windmill Terraces (Experience — 4 Planted Waystone Signposts).
 *
 * Pure golden-afternoon sky-island chain:
 *  - Enters laterally from the right, continuing Scene 2's east colonnade bank.
 *  - Turning cut-paper windmills & distant stone viaduct islets glide in layered
 *    2.5D parallax behind 4 weathered timber Waystone Signposts planted right on
 *    the terraced grass (zero top/bottom webpage bars!).
 *  - Exits via gentle downward dusk glide as the sky blooms rosy-plum into Scene 4.
 */
export function WindmillTerracesScene({
  lang,
  layout,
  visible = true,
  interactive = true,
  activeIndex,
  onSelectTerrace,
  onInspectRole,
}: {
  lang: Lang;
  layout: 'stage' | 'portrait';
  visible?: boolean;
  interactive?: boolean;
  activeIndex: number;
  onSelectTerrace: (idx: number) => void;
  onInspectRole: (role: RoleEntry, index: number) => void;
}) {
  const roles = journey.experience.roles;
  const safeIdx = Math.min(Math.max(0, activeIndex), roles.length - 1);

  if (layout === 'portrait') {
    return (
      <section
        id="experience"
        aria-labelledby="terraces-heading-portrait"
        className="relative scroll-mt-12 overflow-hidden bg-gradient-to-b from-[#9dc0c4] via-[#d9b88a] to-[#cc926b] pb-16 pt-12"
      >
        {/* Distant Viaducts + Turning Windmills Crest */}
        <div aria-hidden="true" className="pointer-events-none relative h-[190px] w-full overflow-hidden sm:h-[230px]">
          <Image
            src="/art/arch-terraces-far.webp"
            alt=""
            width={1440}
            height={420}
            unoptimized
            className="absolute inset-x-0 top-2 h-auto w-[138%] max-w-none -translate-x-[14%] select-none opacity-82"
          />
          <div className="absolute right-[10%] top-4 w-[96px] sm:w-[116px]">
            <CutPaperWindmillSvg spinDuration="14s" />
          </div>
          <div className="absolute left-[10%] top-12 w-[78px] sm:w-[96px]">
            <CutPaperWindmillSvg spinDuration="18s" delay="-5s" />
          </div>
          <Image
            src="/art/arch-terraces-mid.webp"
            alt=""
            width={1800}
            height={480}
            unoptimized
            className="absolute bottom-0 left-1/2 h-[72%] w-[165%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8">
          <h2
            id="terraces-heading-portrait"
            className="font-display text-[1.95rem] font-bold leading-tight tracking-[-0.025em] text-[#12212b] sm:text-4xl"
          >
            {journey.experience.heading[lang]}
          </h2>

          {/* Stepped Vertical Terrace Waystones — each planted into its own mini floating grass sky-ledge! */}
          <div className="mt-7 grid grid-cols-1 gap-8 sm:grid-cols-2">
            {roles.map((role, idx) => (
              <div
                key={`${role.period.en}-${idx}`}
                className={`flex flex-col items-center ${idx % 2 === 1 ? 'sm:mt-6' : ''}`}
              >
                <WaystoneSignpost
                  role={role}
                  lang={lang}
                  active={true}
                  interactive={true}
                  tiltDeg={idx % 2 === 0 ? -0.8 : 0.8}
                  onInspect={() => onInspectRole(role, idx)}
                />
                {/* Sculpted floating cut-paper grassy rock islet beneath each signpost stake */}
                <svg
                  viewBox="0 0 220 46"
                  fill="none"
                  aria-hidden="true"
                  className="-mt-1.5 h-auto w-[195px] drop-shadow-[0_8px_12px_rgba(32,24,14,0.22)]"
                >
                  <path
                    d="M16 14 L52 34 L108 44 L168 32 L204 14 Z"
                    fill="#ccb38d"
                    stroke="#262822"
                    strokeWidth="1.35"
                    strokeLinejoin="round"
                  />
                  <path d="M108 14 L204 14 L168 32 L108 44 Z" fill="#9c805c" fillOpacity="0.55" />
                  <path
                    d="M8 15 Q56 4 110 8 Q164 4 212 15 Q162 21 110 19 Q58 21 8 15 Z"
                    fill="#6e9668"
                    stroke="#262822"
                    strokeWidth="1.35"
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // DESKTOP 2.5D CONTINUOUS STAGE MODE
  return (
    <section
      id="experience"
      aria-labelledby="terraces-heading"
      aria-hidden={!visible}
      className={`arch-preserve-3d absolute inset-0 z-20 flex flex-col justify-between ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Plane 0 (Deep Horizon Z: -240px): Golden Cloud-Sea & Distant Waterfall Cliffs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[22%] h-[58vh]"
        style={{
          opacity: 'calc(var(--s3-enter, 0) * (1 - var(--s3-exit, 0)))',
          transform:
            'translate3d(calc((1 - var(--s3-enter, 0)) * 14vw + var(--s3-pan, 0) * -5vw + var(--ptr-x, 0) * -4px), calc(var(--s3-exit, 0) * -14vh), -240px) scale(1.22)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-terraces-horizon.webp"
          alt=""
          width={1440}
          height={520}
          unoptimized
          className="h-full w-full select-none object-cover object-bottom"
        />
      </div>

      {/* Plane 1 (Far Z: -160px): Distant Golden Viaduct Sky-Islets & Village Cliffs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[16vh] h-[42vh]"
        style={{
          opacity: 'calc(var(--s3-enter, 0) * (1 - var(--s3-exit, 0)))',
          transform:
            'translate3d(calc((1 - var(--s3-enter, 0)) * 22vw + var(--s3-pan, 0) * -10vw + var(--ptr-x, 0) * -8px), calc(var(--s3-exit, 0) * -18vh), -160px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-terraces-far.webp"
          alt=""
          width={1440}
          height={440}
          unoptimized
          className="h-full w-full select-none object-contain"
        />
      </div>

      {/* Plane 4 (Foreground Z: +100px): Cut-Paper Golden Meadow Corner Ridges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[24vh]"
        style={{
          opacity: 'calc(var(--s3-enter, 0) * (1 - var(--s3-exit, 0)))',
          transform:
            'translate3d(calc((1 - var(--s3-enter, 0)) * 34vw + var(--s3-pan, 0) * -16vw + var(--ptr-x, 0) * -18px), calc(var(--s3-exit, 0) * -28vh), 100px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-terraces-fore.webp"
          alt=""
          width={1440}
          height={300}
          unoptimized
          className="h-full w-full select-none object-cover object-bottom"
        />
      </div>

      {/* Afternoon Swallow Flock */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[18%] top-[19vh] w-[168px]"
        style={{
          opacity: 'calc(var(--s3-enter, 0) * (1 - var(--s3-exit, 0)))',
          transform:
            'translate3d(calc(var(--s3-pan, 0) * -18vw + var(--ptr-x, 0) * -14px), calc(var(--s3-exit, 0) * -12vh), -20px)',
          willChange: 'transform, opacity',
        }}
      >
        <SwallowFlockSvg tone="day" className="h-auto w-full opacity-85" />
      </div>

      {/* Subtle Open-Sky Heading Whisper (zero boxy bar!) */}
      <div
        className="relative z-20 mx-auto w-full max-w-[1120px] px-10 pt-[70px] xl:px-12"
        style={{
          opacity:
            'calc(clamp(0, (var(--s3-enter, 0) - 0.45) * 1.85, 1) * clamp(0, 1 - var(--s3-exit, 0) * 2.4, 1))',
          transform:
            'translate3d(calc((1 - var(--s3-enter, 0)) * 18vw), calc(var(--s3-exit, 0) * -28px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="flex items-baseline justify-between gap-6">
          <h2
            id="terraces-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-none tracking-[-0.025em] text-[#12212b]"
          >
            {journey.experience.heading[lang]}
          </h2>
          <div className="flex items-center gap-2">
            {roles.map((r, idx) => (
              <button
                key={`${r.period.en}-step`}
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={() => onSelectTerrace(idx)}
                aria-label={r.title[lang]}
                aria-current={idx === safeIdx ? 'step' : undefined}
                className="inline-flex min-h-9 items-center py-2"
              >
                <span
                  className={`block h-[2.5px] transition-all duration-300 ${
                    idx === safeIdx
                      ? 'w-8 bg-[#8c4f1d]'
                      : 'w-4 bg-[#12212b]/28 hover:bg-[#12212b]/65'
                  }`}
                />
              </button>
            ))}
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => onSelectTerrace((safeIdx - 1 + roles.length) % roles.length)}
              aria-label={ui.projects.prev[lang]}
              className="ml-2 inline-flex size-9 items-center justify-center text-[#12212b]/75 hover:text-[#8c4f1d]"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => onSelectTerrace((safeIdx + 1) % roles.length)}
              aria-label={ui.projects.next[lang]}
              className="inline-flex size-9 items-center justify-center text-[#12212b]/75 hover:text-[#8c4f1d]"
            >
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* PANORAMIC FLOATING MEADOW TERRACE CHAIN + TURNING WINDMILLS + 4 PLANTED WAYSTONES */}
      <div
        className="arch-preserve-3d relative z-20 flex flex-1 items-end pb-[4vh]"
        style={{
          opacity: 'calc(var(--s3-enter, 0) * (1 - var(--s3-exit, 0)))',
          transform:
            'translate3d(calc((1 - var(--s3-enter, 0)) * 34vw), calc(var(--s3-exit, 0) * -26vh), 0)',
          willChange: 'transform, opacity',
        }}
      >
        {/* Synchronized Panoramic 4-Terrace World Track */}
        <div
          className="relative h-[68vh] w-[178vw] max-w-[2380px] min-w-[1620px] shrink-0"
          style={{
            transform:
              'translate3d(calc(4vw + var(--s3-pan, 0) * -78vw + var(--ptr-x, 0) * -14px), 0, 0)',
            willChange: 'transform',
          }}
        >
          {/* Turning Cut-Paper Windmills prominently positioned in clearings beside the signposts */}
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[34%] left-[21%] w-[108px] xl:w-[124px]">
            <CutPaperWindmillSvg spinDuration="14s" />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[31%] left-[46%] w-[102px] xl:w-[116px]">
            <CutPaperWindmillSvg spinDuration="17s" delay="-4s" />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[35%] left-[71%] w-[112px] xl:w-[128px]">
            <CutPaperWindmillSvg spinDuration="13s" delay="-9s" />
          </div>

          {/* 4-Islet Sculpted Meadow Terrace Landmass */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%]">
            <Image
              src="/art/arch-terraces-mid.webp"
              alt=""
              width={1800}
              height={480}
              unoptimized
              className="h-full w-full select-none object-fill"
            />
          </div>

          {/* 4 Planted Timber Waystone Signposts positioned organically on each terrace */}
          {[
            { left: '12%', bottom: '36%', tilt: -1.2 },
            { left: '36%', bottom: '32%', tilt: 0.9 },
            { left: '60%', bottom: '37%', tilt: -0.8 },
            { left: '84%', bottom: '33%', tilt: 1.1 },
          ].map((pos, idx) => {
            const role = roles[idx];
            if (!role) return null;
            return (
              <div
                key={`${role.period.en}-waystone`}
                className="absolute z-20 -translate-x-1/2"
                style={{ left: pos.left, bottom: pos.bottom }}
              >
                <WaystoneSignpost
                  role={role}
                  lang={lang}
                  active={idx === safeIdx}
                  interactive={interactive}
                  tiltDeg={pos.tilt}
                  onInspect={() => onInspectRole(role, idx)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
