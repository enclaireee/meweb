'use client';

import Image from 'next/image';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowRightIcon } from './Icons';
import {
  OrigamiFlockSvg,
  PaperGliderFlightSvg,
  PaperMotesField,
  ScrollFoldCueSvg,
  SunburstHaloSvg,
} from './KineticPaperAccents';

/**
 * Act 1 — The 8-Plane Sunlit Overlook & Pine Portal Gate.
 *
 * In continuous desktop stage mode (`stage`):
 * Scrolling zooms the camera straight THROUGH the layered cut-paper valley:
 * 1. Typography lifts & dissolves cleanly (`--hero-fade`)
 * 2. Sky cerulean backdrop & drifting clouds dissolve as the valley opens (`--hero-portal`)
 * 3. Far mist peaks, slate mountains, origami swallows, apricot pylons/UI dome, and pine
 *    ridge zoom past & part downward/outward
 * 4. Our newly crafted deep-pine cut-paper forest archway (`portal-pine-left/right.webp`)
 *    scales up and parts wide left & right (±48vw), physically unveiling Act 2 (The Hollow
 *    Exhibition Chamber) emerging directly through the central opening!
 */
export function HeroPaperStage({
  lang,
  mode = 'stage',
  visible = true,
  interactive = true,
  onExplore,
}: {
  lang: Lang;
  mode?: 'stage' | 'flow';
  visible?: boolean;
  interactive?: boolean;
  onExplore: () => void;
}) {
  if (mode === 'flow') {
    return (
      <section
        id="sky"
        aria-label={profile.name}
        className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-gradient-to-b from-[#78a6bc] via-[#89b3c6] to-[#9cc0ce] pt-16 sm:pt-20"
      >
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />

        <PaperMotesField variant="sunlit" className="z-10" />

        {/* Sky sun & drifting cloud cutouts */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-[420px] max-w-[1440px]"
        >
          <div className="absolute right-2 top-[280px] w-[140px] sm:right-[4%] sm:top-6 sm:w-[190px]">
            <SunburstHaloSvg className="absolute -left-[20%] -top-[28%] w-[115%] opacity-75" />
            <Image
              src="/art/sun-cloud-left.webp"
              alt=""
              width={640}
              height={464}
              priority
              unoptimized
              className="paper-sky-cutout paper-cloud-drift-a relative block h-auto w-full select-none"
            />
          </div>
          <Image
            src="/art/cloud-right-bottom.webp"
            alt=""
            width={515}
            height={262}
            unoptimized
            className="paper-sky-cutout paper-cloud-drift-b absolute left-[46%] top-[300px] hidden w-[130px] select-none md:block"
          />
        </div>

        {/* Poster typography */}
        <div className="relative z-20 mx-auto w-full max-w-[1360px] px-5 pt-7 sm:px-8 sm:pt-10">
          <h1 className="font-display paper-hero-unfold-1 max-w-[14ch] text-[clamp(2.5rem,7.2vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#12212b]">
            {profile.name}
          </h1>

          <div className="paper-hero-unfold-2 mt-5 grid grid-cols-1 items-end gap-4 border-t border-[#12212b]/26 pt-4 md:grid-cols-12">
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
            </div>
          </div>
        </div>

        {/* Multiplane landscape base */}
        <div
          aria-hidden
          className="relative z-10 mt-6 h-[290px] w-full overflow-hidden sm:h-[360px] md:h-[420px]"
        >
          <Image
            src="/art/layer-far-peaks.webp"
            alt=""
            width={1344}
            height={430}
            priority
            unoptimized
            className="paper-shadow-far absolute -top-[4%] left-1/2 h-auto min-h-[82%] w-[114%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/layer-mountains.webp"
            alt=""
            width={1344}
            height={481}
            priority
            unoptimized
            className="paper-plane-shadow absolute top-[8%] left-1/2 h-auto min-h-[82%] w-[114%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <div className="absolute left-[14%] top-[8%] z-10 w-[140px] select-none sm:w-[175px]">
            <OrigamiFlockSvg className="block h-auto w-full" />
          </div>
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            priority
            unoptimized
            className="paper-plane-shadow absolute top-[20%] left-1/2 z-10 h-auto min-h-[78%] w-[114%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/layer-forest-ridge.webp"
            alt=""
            width={1344}
            height={518}
            priority
            unoptimized
            className="paper-shadow-near absolute -bottom-[2px] left-1/2 z-20 h-[62%] w-[114%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/deckle-pine.webp"
            alt=""
            width={1440}
            height={52}
            priority
            unoptimized
            className="absolute inset-x-0 -bottom-1 z-30 block h-9 w-full select-none object-cover object-top sm:h-11"
          />
        </div>
      </section>
    );
  }

  // CONTINUOUS 100SVH DESKTOP CINEMA LAYER (z-35: parts open to reveal Act 2 behind it!)
  return (
    <section
      id="sky"
      aria-label={profile.name}
      aria-hidden={!visible}
      className={`absolute inset-0 z-[35] overflow-hidden ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      style={{
        opacity: 'var(--hero-op, 1)',
        willChange: 'opacity',
      }}
    >
      {/* Plane 0: Cerulean Sky Paper Backdrop — dissolves cleanly via --hero-mtn-clear so Work glows through! */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#78a6bc] via-[#89b3c6] to-[#9cc0ce]"
        style={{
          opacity: 'calc(1 - var(--hero-mtn-clear, 0))',
          willChange: 'opacity',
        }}
      >
        <div className="paper-grain absolute inset-0 opacity-45 mix-blend-multiply" />
      </div>

      {/* Plane 1: Hand-cut Sun with Rotating Drafting Halo, Drifting Clouds, Origami Glider & Sunlit Motes */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-14 mx-auto h-[460px] max-w-[1440px]"
        style={{
          opacity: 'calc(1 - var(--hero-mtn-clear, 0) * 1.15)',
          willChange: 'opacity',
        }}
      >
        <PaperMotesField variant="sunlit" />

        <div
          className="absolute right-[17%] top-4 w-[188px] xl:right-[18%] xl:w-[218px]"
          style={{
            transform:
              'translate3d(calc(var(--hero-zoom, 0) * 18vw + var(--ptr-x, 0) * 16px), calc(var(--hero-zoom, 0) * -14vh + var(--ptr-y, 0) * -8px), 0) rotate(calc(var(--hero-zoom, 0) * 12deg))',
            willChange: 'transform',
          }}
        >
          <SunburstHaloSvg className="absolute -left-[22%] -top-[30%] w-[112%] opacity-80" />
          <Image
            src="/art/sun-cloud-left.webp"
            alt=""
            width={640}
            height={464}
            priority
            unoptimized
            className="paper-sky-cutout paper-cloud-drift-a relative block h-auto w-full select-none"
          />
        </div>

        {/* Soaring folded origami paper glider tracing a stitched sky arc */}
        <div
          className="absolute right-[21%] top-[238px] w-[142px] xl:right-[23%] xl:top-[264px] xl:w-[158px]"
          style={{
            transform:
              'translate3d(calc(var(--hero-zoom, 0) * 24vw + var(--ptr-x, 0) * -12px), calc(var(--hero-zoom, 0) * -16vh + var(--ptr-y, 0) * -7px), 0)',
            willChange: 'transform',
          }}
        >
          <PaperGliderFlightSvg />
        </div>

        <div
          className="absolute left-[57%] top-[282px] w-[124px] xl:top-[308px] xl:w-[138px]"
          style={{
            transform:
              'translate3d(calc(var(--hero-zoom, 0) * -16vw + var(--ptr-x, 0) * -14px), calc(var(--hero-zoom, 0) * -10vh + var(--ptr-y, 0) * -6px), 0)',
            willChange: 'transform',
          }}
        >
          <Image
            src="/art/cloud-right-top.webp"
            alt=""
            width={552}
            height={272}
            priority
            unoptimized
            className="paper-sky-cutout paper-cloud-drift-b block h-auto w-full select-none"
          />
        </div>

        <div
          className="absolute left-[34%] top-[292px] w-[108px] xl:top-[322px] xl:w-[118px]"
          style={{
            transform:
              'translate3d(calc(var(--hero-zoom, 0) * -22vw + var(--ptr-x, 0) * -20px), calc(var(--hero-zoom, 0) * -8vh + var(--ptr-y, 0) * -9px), 0)',
            willChange: 'transform',
          }}
        >
          <Image
            src="/art/cloud-right-bottom.webp"
            alt=""
            width={515}
            height={262}
            unoptimized
            className="paper-sky-cutout paper-cloud-drift-a block h-auto w-full select-none"
            style={{ animationDelay: '-4.2s' }}
          />
        </div>
      </div>

      {/* Plane 1.5 (Typography Plane): Monumental Bitter Poster centered inside the open pine clearing */}
      <div
        className="relative z-20 mx-auto w-full max-w-[820px] px-8 pt-[13vh] xl:max-w-[920px] xl:pt-[13.5vh]"
        style={{
          opacity: 'calc(1 - var(--hero-fade, 0))',
          transform:
            'translate3d(0, calc(var(--hero-fade, 0) * -68px), 0) scale(calc(1 + var(--hero-fade, 0) * 0.04))',
          transformOrigin: '50% 0%',
          willChange: 'transform, opacity',
        }}
      >
        <h1 className="font-display paper-hero-unfold-1 max-w-[13ch] text-[clamp(2.75rem,4.9vw,4.55rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#12212b]">
          {profile.name}
        </h1>

        <div className="paper-hero-unfold-2 mt-5 grid grid-cols-12 items-end gap-6 border-t border-[#12212b]/26 pt-4">
          <p className="col-span-8 max-w-[46ch] text-[15px] font-medium leading-[1.55] text-[#142530] xl:text-base">
            {journey.hero.subtitle[lang]}
          </p>

          <div className="col-span-4 flex items-center justify-end">
            <button
              type="button"
              onClick={onExplore}
              tabIndex={interactive ? 0 : -1}
              className="group inline-flex min-h-11 items-center gap-2 border-b-2 border-[#12212b] pb-1 text-[15px] font-bold tracking-[0.01em] text-[#12212b] transition-colors hover:border-[#784316] hover:text-[#66360f]"
            >
              <span>{ui.hero.explore[lang]}</span>
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Delicate folded-paper scroll cue at bottom-center clearing, dissolving cleanly on scroll */}
      <div
        className="pointer-events-none absolute bottom-5 left-1/2 z-[25] -translate-x-1/2"
        style={{
          opacity: 'calc(clamp(0, 1 - var(--hero-fade, 0) * 1.8, 1))',
          willChange: 'opacity',
        }}
      >
        <ScrollFoldCueSvg />
      </div>

      {/* Planes 2–6: Layered Mountain Valley Horizons parting & sinking cleanly OUT of Work's window */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[52vh] min-h-[380px] max-h-[540px]"
      >
        <Image
          src="/art/layer-far-peaks.webp"
          alt=""
          width={1344}
          height={430}
          priority
          unoptimized
          className="paper-shadow-far absolute -top-[4%] left-1/2 h-auto min-h-[84%] w-[106%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ptr-x, 0) * -5px), calc(var(--hero-mtn-clear, 0) * 42vh + var(--ptr-y, 0) * -2px), 0) scale(calc(1 + var(--hero-mtn-clear, 0) * 0.28))',
            opacity: 'calc(1 - var(--hero-mtn-clear, 0))',
            transformOrigin: '50% 100%',
            willChange: 'transform, opacity',
          }}
        />

        <Image
          src="/art/layer-mountains.webp"
          alt=""
          width={1344}
          height={481}
          priority
          unoptimized
          className="paper-plane-shadow absolute top-[5%] left-1/2 h-auto min-h-[84%] w-[106%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ptr-x, 0) * -10px), calc(var(--hero-mtn-clear, 0) * 56vh + var(--ptr-y, 0) * -4px), 0) scale(calc(1 + var(--hero-mtn-clear, 0) * 0.42))',
            opacity: 'calc(1 - var(--hero-mtn-clear, 0))',
            transformOrigin: '50% 100%',
            willChange: 'transform, opacity',
          }}
        />

        <div
          className="absolute left-[26%] top-[7%] z-10 w-[215px] select-none"
          style={{
            transform:
              'translate3d(calc(var(--hero-mtn-clear, 0) * 34vw + var(--ptr-x, 0) * -18px), calc(var(--hero-mtn-clear, 0) * -22vh + var(--ptr-y, 0) * -8px), 0) rotate(calc(var(--scroll-v, 0) * -8deg + var(--hero-mtn-clear, 0) * 9deg)) scale(calc(1 + var(--hero-mtn-clear, 0) * 0.28))',
            opacity: 'calc(1 - var(--hero-mtn-clear, 0))',
            willChange: 'transform, opacity',
          }}
        >
          <OrigamiFlockSvg className="block h-auto w-full" />
        </div>

        <Image
          src="/art/layer-valley-landmarks.webp"
          alt=""
          width={1344}
          height={530}
          priority
          unoptimized
          className="paper-plane-shadow absolute top-[17%] left-1/2 z-10 h-auto min-h-[80%] w-[106%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ptr-x, 0) * -16px), calc(var(--hero-mtn-clear, 0) * 68vh + var(--ptr-y, 0) * -6px), 0) scale(calc(1 + var(--hero-mtn-clear, 0) * 0.56))',
            opacity: 'calc(1 - var(--hero-mtn-clear, 0))',
            transformOrigin: '50% 90%',
            willChange: 'transform, opacity',
          }}
        />

        <Image
          src="/art/layer-forest-ridge.webp"
          alt=""
          width={1344}
          height={518}
          priority
          unoptimized
          className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[62%] w-[106%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ptr-x, 0) * -24px), calc(var(--hero-mtn-clear, 0) * 76vh + var(--ptr-y, 0) * -8px), 0) scale(calc(1 + var(--hero-mtn-clear, 0) * 0.68))',
            opacity: 'calc(1 - var(--hero-mtn-clear, 0) * 0.92)',
            transformOrigin: '50% 100%',
            willChange: 'transform, opacity',
          }}
        />
      </div>

      {/* Plane 7 (THE MOUNTAIN PORTAL GATE): Starts cleanly below 56px header & hugs outer edges before parting wide! */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[56px] z-30 overflow-hidden"
      >
        <Image
          src="/art/portal-pine-left.webp"
          alt=""
          width={720}
          height={810}
          priority
          unoptimized
          className="paper-shadow-wing absolute bottom-0 left-0 h-full w-auto max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(-38% + var(--hero-portal, 0) * -54vw + var(--ptr-x, 0) * -22px), calc(4% + var(--hero-portal, 0) * 14vh + var(--ptr-y, 0) * -8px), 0) scale(calc(1.02 + var(--hero-portal, 0) * 1.15))',
            transformOrigin: '0% 70%',
            willChange: 'transform',
          }}
        />
        <Image
          src="/art/portal-pine-right.webp"
          alt=""
          width={720}
          height={810}
          priority
          unoptimized
          className="paper-shadow-wing absolute bottom-0 right-0 h-full w-auto max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(38% + var(--hero-portal, 0) * 54vw + var(--ptr-x, 0) * -22px), calc(4% + var(--hero-portal, 0) * 14vh + var(--ptr-y, 0) * -8px), 0) scale(calc(1.02 + var(--hero-portal, 0) * 1.15))',
            transformOrigin: '100% 70%',
            willChange: 'transform',
          }}
        />
      </div>
    </section>
  );
}
