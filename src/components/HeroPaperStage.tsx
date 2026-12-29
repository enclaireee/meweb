'use client';

import Image from 'next/image';
import type { RefObject } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowRightIcon } from './Icons';

/**
 * Chapter 1 — Monumental Full-Bleed Cut-Paper Sky Theater.
 * Oversized Bitter display lettering set directly onto 300gsm textured cerulean sky
 * above a generous 4-plane hand-inked cut-paper panorama (sun & clouds -> slate peaks
 * -> apricot power pylons & UI Rektorat dome -> parting pine proscenium wings).
 */
export function HeroPaperStage({
  lang,
  stageRef,
  onExplore,
}: {
  lang: Lang;
  stageRef: RefObject<HTMLElement | null>;
  onExplore: () => void;
}) {
  return (
    <section
      id="sky"
      ref={stageRef}
      aria-label={profile.name}
      className="relative flex min-h-svh flex-col justify-between overflow-x-clip bg-gradient-to-b from-[#78a6bc] via-[#89b3c6] to-[#9cc0ce] pt-16 sm:pt-20"
      style={
        {
          '--hero-p': 0,
          '--ptr-x': 0,
          '--ptr-y': 0,
        } as React.CSSProperties
      }
    >
      {/* Tactile 300gsm cold-press sky paper grain */}
      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      {/* Plane 0: Hand-cut sky sun & drifting paper clouds placed cleanly in open sky pockets */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-[460px] max-w-[1440px] sm:top-14"
      >
        <Image
          src="/art/sun-cloud-left.webp"
          alt=""
          width={640}
          height={464}
          priority
          unoptimized
          className="paper-sky-cutout paper-float-slow absolute right-2 top-[292px] w-[142px] select-none sm:right-[3%] sm:top-4 sm:w-[184px] lg:right-[6%] lg:top-4 lg:w-[235px] xl:right-[8%] xl:w-[260px]"
          style={{
            transform:
              'translate3d(calc(var(--hero-p) * 62px + var(--ptr-x) * 14px), calc(var(--hero-p) * 28px + var(--ptr-y) * -7px), 0)',
            willChange: 'transform',
          }}
        />

        <Image
          src="/art/cloud-right-top.webp"
          alt=""
          width={552}
          height={272}
          priority
          unoptimized
          className="paper-sky-cutout absolute right-[28%] top-[168px] hidden w-[148px] select-none lg:block xl:right-[29%] xl:w-[178px]"
          style={{
            transform:
              'translate3d(calc(var(--hero-p) * -48px + var(--ptr-x) * -12px), calc(var(--hero-p) * 22px + var(--ptr-y) * -5px), 0)',
            willChange: 'transform',
          }}
        />

        <Image
          src="/art/cloud-right-bottom.webp"
          alt=""
          width={515}
          height={262}
          unoptimized
          className="paper-sky-cutout absolute left-[46%] top-[336px] hidden w-[124px] select-none md:block lg:left-[43%] lg:top-[352px] lg:w-[150px]"
          style={{
            transform:
              'translate3d(calc(var(--hero-p) * -64px + var(--ptr-x) * -16px), calc(var(--hero-p) * 30px + var(--ptr-y) * -8px), 0)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Plane 1: Monumental Asymmetric Editorial Typography directly on Cerulean Paper */}
      <div
        className="relative z-20 mx-auto w-full max-w-[1360px] px-5 pt-8 sm:px-8 sm:pt-10 lg:px-12 lg:pt-12"
        style={{
          transform: 'translate3d(0, calc(var(--hero-p) * 26px), 0)',
          willChange: 'transform',
        }}
      >
        <h1 className="font-display max-w-[14ch] text-[clamp(2.55rem,6.4vw,5.4rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#12212b]">
          {profile.name}
        </h1>

        <div className="mt-5 grid grid-cols-1 items-end gap-4 border-t border-[#12212b]/26 pt-4 md:grid-cols-12 md:gap-8">
          <p className="max-w-[50ch] text-[15px] font-medium leading-[1.55] text-[#142530] sm:text-base md:col-span-7">
            {journey.hero.subtitle[lang]}
          </p>

          <div className="flex flex-wrap items-center gap-6 md:col-span-5 md:justify-end">
            <button
              type="button"
              onClick={onExplore}
              className="group inline-flex min-h-11 items-center gap-2.5 border-b-2 border-[#12212b] pb-1 text-[15px] font-bold tracking-[0.01em] text-[#12212b] transition-colors hover:border-[#784316] hover:text-[#66360f]"
            >
              <span>{ui.hero.explore[lang]}</span>
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <span className="hidden text-xs font-semibold tracking-[0.04em] text-[#1f3440] lg:inline">
              {ui.hero.scrollHint[lang]} ↓
            </span>
          </div>
        </div>
      </div>

      {/* Planes 2, 3, 4: Generous Full-Bleed Edge-to-Edge 4-Plane Cut-Paper Panorama */}
      <div
        aria-hidden
        className="relative z-10 mt-6 h-[270px] w-full overflow-hidden sm:mt-8 sm:h-[340px] md:h-[400px] lg:mt-4 lg:h-[47vh] lg:min-h-[380px] lg:max-h-[490px]"
      >
        {/* Plane 2 (Far): Slate-blue hand-inked cut-paper mountain peaks */}
        <Image
          src="/art/layer-mountains.webp"
          alt=""
          width={1344}
          height={481}
          priority
          unoptimized
          className="paper-plane-shadow pointer-events-none absolute top-[5%] h-auto min-h-[82%] w-[114%] max-w-none select-none object-cover object-top sm:top-[3%] sm:w-[106%] lg:top-[2%] lg:w-[103%]"
          style={{
            left: '50%',
            transform:
              'translate3d(calc(-50% + var(--ptr-x) * -8px), calc(var(--hero-p) * 44px + var(--ptr-y) * -3px), 0)',
            willChange: 'transform',
          }}
        />

        {/* Plane 3 (Mid): Apricot terraced valley with inked power pylons (left) & UI Rektorat dome (right) */}
        <Image
          src="/art/layer-valley-landmarks.webp"
          alt=""
          width={1344}
          height={530}
          priority
          unoptimized
          className="paper-plane-shadow pointer-events-none absolute top-[19%] h-auto min-h-[78%] w-[114%] max-w-none select-none object-cover object-top sm:top-[16%] sm:w-[106%] lg:top-[14%] lg:w-[103%]"
          style={{
            left: '50%',
            transform:
              'translate3d(calc(-50% + var(--ptr-x) * -15px), calc(var(--hero-p) * 22px + var(--ptr-y) * -5px), 0)',
            willChange: 'transform',
          }}
        />

        {/* Plane 4 (Near): Sage & deep pine wooded cut-paper ridge parting outward like theater wings */}
        <Image
          src="/art/layer-forest-ridge.webp"
          alt=""
          width={1344}
          height={518}
          priority
          unoptimized
          className="paper-plane-shadow pointer-events-none absolute -bottom-[2px] h-[64%] w-[114%] max-w-none select-none object-cover object-top sm:h-[63%] sm:w-[106%] lg:h-[62%] lg:w-[103%]"
          style={{
            left: '50%',
            transform:
              'translate3d(calc(-50% + var(--ptr-x) * -22px), calc(var(--hero-p) * -10px + var(--ptr-y) * -7px), 0) scale(calc(1 + var(--hero-p) * 0.04))',
            transformOrigin: '50% 100%',
            willChange: 'transform',
          }}
        />

        {/* Seamless melt into Chapter 2's deep pine paper world (#223b3f) */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(34,59,63,0) 0%, rgba(34,59,63,0.78) 65%, #223b3f 100%)',
          }}
        />
      </div>
    </section>
  );
}
