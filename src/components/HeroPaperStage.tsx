'use client';

import Image from 'next/image';
import type { RefObject } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowRightIcon } from './Icons';

/**
 * Chapter 1 — The 7-Plane Sticky Paper-Theater Proscenium Descent.
 * On desktop (lg+), scrolling through 185vh opens a physical toy-theater curtain:
 * 1. Sky Paper -> 2. Sun & Clouds -> 3. Distant Mist Peaks -> 4. Main Hand-Inked Mountains
 * -> 5. Soaring Origami Swallows (banking with scroll velocity) -> 6. Apricot Valley Pylons
 * & UI Rektorat Dome zooming gently closer -> 7. Curved Scissor-Cut Pine Proscenium Wings
 * physically parting wide left & right to reveal the deep pine exhibition hall below.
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
      className="relative bg-[#78a6bc] lg:h-[185vh]"
      style={
        {
          '--hero-p': 0,
          '--hero-fade': 0,
          '--ptr-x': 0,
          '--ptr-y': 0,
          '--scroll-v': 0,
        } as React.CSSProperties
      }
    >
      <div className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-gradient-to-b from-[#78a6bc] via-[#89b3c6] to-[#9cc0ce] pt-16 sm:pt-20 lg:sticky lg:top-0 lg:h-svh">
        {/* Plane 0: Tactile 300gsm cold-press sky paper grain */}
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />

        {/* Plane 1: Hand-cut sky sun & 3 drifting paper cloud cutouts in open sky pockets */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-[460px] max-w-[1440px] sm:top-14"
        >
          <div
            className="absolute right-2 top-[292px] w-[142px] select-none sm:right-[3%] sm:top-4 sm:w-[184px] lg:right-[6%] lg:top-4 lg:w-[235px] xl:right-[8%] xl:w-[260px]"
            style={{ willChange: 'transform' }}
          >
            <Image
              src="/art/sun-cloud-left.webp"
              alt=""
              width={640}
              height={464}
              priority
              unoptimized
              className="paper-sky-cutout block h-auto w-full"
              style={{
                transform:
                  'translate3d(calc(var(--hero-p) * 110px + var(--ptr-x) * 16px), calc(var(--hero-p) * -42px + var(--ptr-y) * -8px), 0) rotate(calc(var(--hero-p) * 7deg))',
                willChange: 'transform',
              }}
            />
          </div>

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
                'translate3d(calc(var(--hero-p) * -95px + var(--ptr-x) * -14px), calc(var(--hero-p) * -28px + var(--ptr-y) * -6px), 0)',
              willChange: 'transform',
            }}
          />

          <Image
            src="/art/cloud-right-bottom.webp"
            alt=""
            width={515}
            height={262}
            unoptimized
            className="paper-sky-cutout absolute left-[46%] top-[320px] hidden w-[124px] select-none md:block lg:left-[45%] lg:top-[248px] lg:w-[140px] xl:top-[300px]"
            style={{
              transform:
                'translate3d(calc(var(--hero-p) * -130px + var(--ptr-x) * -20px), calc(var(--hero-p) * -18px + var(--ptr-y) * -9px), 0)',
              willChange: 'transform',
            }}
          />
        </div>

        {/* Plane 1.5 (Typography Plane): Monumental Bitter Poster directly on Cerulean Paper */}
        <div
          className="relative z-20 mx-auto w-full max-w-[1360px] px-5 pt-8 sm:px-8 sm:pt-10 lg:px-12 lg:pt-12"
          style={{
            opacity: 'calc(1 - var(--hero-fade))',
            transform: 'translate3d(0, calc(var(--hero-fade) * -58px), 0)',
            willChange: 'transform, opacity',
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

        {/* Planes 2, 3, 4, 5, 6, 7: 6-Layer Stacked Multiplane Cut-Paper Proscenium Theater */}
        <div
          aria-hidden
          className="relative z-10 mt-4 h-[290px] w-full overflow-hidden sm:mt-6 sm:h-[360px] md:h-[420px] lg:mt-0 lg:h-[52vh] lg:min-h-[410px] lg:max-h-[540px]"
        >
          {/* Plane 2 (Aerial Far): Hazy cerulean mist peaks adding true distant mountain depth */}
          <Image
            src="/art/layer-far-peaks.webp"
            alt=""
            width={1344}
            height={430}
            priority
            unoptimized
            className="paper-shadow-far pointer-events-none absolute -top-[4%] h-auto min-h-[82%] w-[116%] max-w-none select-none object-cover object-top sm:w-[108%] lg:w-[104%]"
            style={{
              left: '50%',
              transform:
                'translate3d(calc(-50% + var(--ptr-x) * -5px), calc(var(--hero-p) * -14px + var(--ptr-y) * -2px), 0) scale(calc(1 + var(--hero-p) * 0.04))',
              transformOrigin: '50% 100%',
              willChange: 'transform',
            }}
          />

          {/* Plane 3 (Mid-Far): Main slate-blue hand-inked cut-paper mountain peaks */}
          <Image
            src="/art/layer-mountains.webp"
            alt=""
            width={1344}
            height={481}
            priority
            unoptimized
            className="paper-plane-shadow pointer-events-none absolute top-[8%] h-auto min-h-[82%] w-[114%] max-w-none select-none object-cover object-top sm:top-[6%] sm:w-[106%] lg:top-[5%] lg:w-[103%]"
            style={{
              left: '50%',
              transform:
                'translate3d(calc(-50% + var(--ptr-x) * -10px), calc(var(--hero-p) * -18px + var(--ptr-y) * -4px), 0) scale(calc(1 + var(--hero-p) * 0.09))',
              transformOrigin: '50% 100%',
              willChange: 'transform',
            }}
          />

          {/* Plane 4 (Living Cut-Paper Actor): Soaring folded origami swallows banking with scroll velocity */}
          <div
            className="pointer-events-none absolute left-[16%] top-[10%] z-10 w-[145px] select-none sm:left-[24%] sm:w-[190px] lg:left-[27%] lg:top-[8%] lg:w-[230px]"
            style={{ willChange: 'transform' }}
          >
            <Image
              src="/art/layer-origami-birds.webp"
              alt=""
              width={560}
              height={260}
              unoptimized
              className="block h-auto w-full"
              style={{
                transform:
                  'translate3d(calc(var(--hero-p) * 24vw + var(--ptr-x) * -18px), calc(var(--hero-p) * -10vh + var(--ptr-y) * -8px), 0) rotate(calc(var(--scroll-v) * -7deg + var(--hero-p) * 5deg)) scale(calc(1 + var(--hero-p) * 0.14))',
                willChange: 'transform',
              }}
            />
          </div>

          {/* Plane 5 (Mid-Near): Apricot terraced valley with inked power pylons (left) & UI Rektorat dome (right) */}
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            priority
            unoptimized
            className="paper-plane-shadow pointer-events-none absolute top-[20%] z-10 h-auto min-h-[78%] w-[114%] max-w-none select-none object-cover object-top sm:top-[18%] sm:w-[106%] lg:top-[17%] lg:w-[103%]"
            style={{
              left: '50%',
              transform:
                'translate3d(calc(-50% + var(--ptr-x) * -16px), calc(var(--hero-p) * -28px + var(--ptr-y) * -6px), 0) scale(calc(1 + var(--hero-p) * 0.16))',
              transformOrigin: '50% 90%',
              willChange: 'transform',
            }}
          />

          {/* Plane 6 (Near): Sage & deep pine wooded cut-paper ridge */}
          <Image
            src="/art/layer-forest-ridge.webp"
            alt=""
            width={1344}
            height={518}
            priority
            unoptimized
            className="paper-shadow-near pointer-events-none absolute -bottom-[2px] z-20 h-[62%] w-[114%] max-w-none select-none object-cover object-top sm:h-[61%] sm:w-[106%] lg:h-[60%] lg:w-[103%]"
            style={{
              left: '50%',
              transform:
                'translate3d(calc(-50% + var(--ptr-x) * -24px), calc(var(--hero-p) * 26px + var(--ptr-y) * -8px), 0) scale(calc(1 + var(--hero-p) * 0.22))',
              transformOrigin: '50% 100%',
              willChange: 'transform',
            }}
          />

          {/* Plane 7 (Proscenium Theater Wings): Curved scissor-cut pine wings parting WIDE OPEN on scroll! */}
          <Image
            src="/art/layer-wing-left.webp"
            alt=""
            width={520}
            height={480}
            priority
            unoptimized
            className="paper-shadow-wing pointer-events-none absolute -bottom-2 -left-4 z-30 hidden h-[66%] w-auto select-none lg:block"
            style={{
              transform:
                'translate3d(calc(var(--hero-p) * -24vw + var(--ptr-x) * -32px), calc(var(--hero-p) * 24px + var(--ptr-y) * -10px), 0) scale(calc(1 + var(--hero-p) * 0.28))',
              transformOrigin: '0% 100%',
              willChange: 'transform',
            }}
          />

          <Image
            src="/art/layer-wing-right.webp"
            alt=""
            width={520}
            height={480}
            priority
            unoptimized
            className="paper-shadow-wing pointer-events-none absolute -bottom-2 -right-4 z-30 hidden h-[66%] w-auto select-none lg:block"
            style={{
              transform:
                'translate3d(calc(var(--hero-p) * 24vw + var(--ptr-x) * -32px), calc(var(--hero-p) * 24px + var(--ptr-y) * -10px), 0) scale(calc(1 + var(--hero-p) * 0.28))',
              transformOrigin: '100% 100%',
              willChange: 'transform',
            }}
          />

          {/* Authentic hand-torn deep-pine deckled paper foreground edge sealing seamlessly into Chapter 2 (#223b3f) */}
          <Image
            src="/art/deckle-pine.webp"
            alt=""
            width={1440}
            height={52}
            priority
            unoptimized
            className="pointer-events-none absolute inset-x-0 -bottom-1 z-30 block h-9 w-full select-none object-cover object-top sm:h-11"
          />
        </div>
      </div>
    </section>
  );
}
