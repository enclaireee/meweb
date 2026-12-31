'use client';

import Image from 'next/image';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowDownIcon, ArrowRightIcon } from './Icons';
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
 * - Mobile / Tablet (`flow`): Re-composed vertically as a handheld Cut-Paper
 *   Pop-Up Diorama with portrait pine portal framing wings, soaring origami
 *   glider across the upper sunlit sky, tactile thumb-reachable CTA pair, and
 *   featherweight GPU multiplane parallax (`--m-hero-p`).
 * - Desktop (`stage`): Full-viewport continuous 100svh portal zoom-through.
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
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#78a6bc] via-[#89b3c6] to-[#9cc0ce] pt-14 sm:pt-16"
      >
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />

        <PaperMotesField variant="sunlit" className="z-10" />

        {/* Portrait Sky Composition: Marigold Sun + Rotating Halo + Soaring Origami Glider */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-[54svh] max-w-[1024px] overflow-hidden"
        >
          {/* Sun & cloud nestled in upper-right breathing space without colliding with headline */}
          <div
            className="absolute -right-5 top-5 w-[142px] sm:right-[4%] sm:top-6 sm:w-[192px]"
            style={{
              transform:
                'translate3d(calc(var(--m-hero-p, 0) * 18px), calc(var(--m-hero-p, 0) * -28px), 0)',
              willChange: 'transform',
            }}
          >
            <SunburstHaloSvg className="absolute -left-[22%] -top-[28%] w-[114%] opacity-78" />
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

          {/* Soaring origami paper glider & stitched trail animating across the portrait mid-sky */}
          <div
            className="absolute right-[6%] top-[62%] w-[120px] sm:right-[10%] sm:top-[58%] sm:w-[152px]"
            style={{
              transform:
                'translate3d(calc(var(--m-hero-p, 0) * 28px), calc(var(--m-hero-p, 0) * -22px), 0)',
              willChange: 'transform',
            }}
          >
            <PaperGliderFlightSvg />
          </div>
        </div>

        {/* Full-Height Framing Pine Portal Proscenium Wings — anchored cleanly beneath top valance, zero mid-air cut */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[48px] z-20 overflow-hidden"
        >
          <Image
            src="/art/portal-pine-left.webp"
            alt=""
            width={720}
            height={810}
            priority
            unoptimized
            className="paper-shadow-wing absolute bottom-0 left-0 h-full w-auto max-w-none select-none opacity-90"
            style={{
              transform:
                'translate3d(calc(-78% - var(--m-hero-p, 0) * 18vw), calc(var(--m-hero-p, 0) * 16px), 0)',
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
            className="paper-shadow-wing absolute bottom-0 right-0 h-full w-auto max-w-none select-none opacity-90"
            style={{
              transform:
                'translate3d(calc(78% + var(--m-hero-p, 0) * 18vw), calc(var(--m-hero-p, 0) * 16px), 0)',
              willChange: 'transform',
            }}
          />
        </div>

        {/* Portrait Editorial Title & Tactile Thumb Action Block */}
        <div
          className="relative z-20 mx-auto w-full max-w-4xl px-5 pt-7 sm:px-8 sm:pt-12"
          style={{
            transform: 'translate3d(0, calc(var(--m-hero-p, 0) * -24px), 0)',
            opacity: 'calc(clamp(0.15, 1 - var(--m-hero-p, 0) * 0.9, 1))',
            willChange: 'transform, opacity',
          }}
        >
          <h1 className="font-display paper-hero-unfold-1 max-w-[10.5ch] text-[clamp(2.45rem,10.2vw,4.35rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#12212b] sm:max-w-[14ch]">
            {profile.name}
          </h1>

          <div className="paper-hero-unfold-2 mt-5 border-t border-[#12212b]/24 pt-4 sm:mt-6 sm:flex sm:items-end sm:justify-between sm:gap-8">
            <div className="max-w-[34ch] sm:max-w-[44ch]">
              <p className="text-[15.5px] font-semibold leading-[1.48] text-[#12212b] sm:text-base">
                {journey.hero.subtitle[lang]}
              </p>
              <p className="mt-1.5 text-[13px] font-medium tracking-[0.015em] text-[#1d3340]/88">
                {profile.location[lang]}
              </p>
            </div>

            {/* Tactile folded-paper primary CTA + direct Contact anchor */}
            <div className="mt-5 flex flex-wrap items-center gap-5 sm:mt-0 sm:shrink-0">
              <button
                type="button"
                onClick={onExplore}
                className="header-cv-slip inline-flex min-h-11 items-center gap-2 border border-[#8a7357]/45 bg-[#f6efe0] px-4 py-2 text-sm font-bold tracking-[0.01em] text-[#12212b] shadow-[0_6px_14px_rgba(16,32,42,0.18)] active:scale-[0.97]"
              >
                <span>{ui.hero.explore[lang]}</span>
                <ArrowDownIcon className="size-4 text-[#8c5220]" />
              </button>

              <a
                href="#contact"
                className="inline-flex min-h-11 items-center gap-1.5 border-b-2 border-[#12212b]/65 pb-0.5 text-sm font-bold text-[#12212b] transition-colors active:opacity-75"
              >
                <span>{ui.nav.contact[lang]}</span>
                <ArrowRightIcon className="size-3.5 text-[#12212b]" />
              </a>
            </div>
          </div>
        </div>

        {/* Portrait Multiplane Pop-Up Diorama Stage */}
        <div
          aria-hidden
          className="relative z-10 mt-6 h-[40svh] min-h-[268px] max-h-[410px] w-full overflow-hidden sm:h-[42svh] sm:max-h-[440px]"
        >
          {/* Soft low cloud gliding cleanly above far mountain ridges (never overlaps CTA on short screens) */}
          <div
            className="absolute -left-5 top-0 z-0 w-[96px] opacity-88 sm:left-[6%] sm:w-[130px]"
            style={{
              transform:
                'translate3d(calc(var(--m-hero-p, 0) * -20px), calc(var(--m-hero-p, 0) * 10px), 0)',
              willChange: 'transform',
            }}
          >
            <Image
              src="/art/cloud-right-bottom.webp"
              alt=""
              width={515}
              height={262}
              unoptimized
              className="paper-sky-cutout paper-cloud-drift-b block h-auto w-full select-none"
            />
          </div>

          {/* Plane 1: Far cerulean mist peaks */}
          <Image
            src="/art/layer-far-peaks.webp"
            alt=""
            width={1344}
            height={430}
            priority
            unoptimized
            className="paper-shadow-far absolute -top-[2%] left-1/2 h-auto min-h-[84%] w-[134%] max-w-none select-none object-cover object-top sm:w-[114%]"
            style={{
              transform:
                'translate3d(-50%, calc(var(--m-hero-p, 0) * 18px), 0)',
              willChange: 'transform',
            }}
          />

          {/* Plane 2: Hand-inked slate peaks */}
          <Image
            src="/art/layer-mountains.webp"
            alt=""
            width={1344}
            height={481}
            priority
            unoptimized
            className="paper-plane-shadow absolute top-[9%] left-1/2 h-auto min-h-[84%] w-[134%] max-w-none select-none object-cover object-top sm:w-[114%]"
            style={{
              transform:
                'translate3d(-50%, calc(var(--m-hero-p, 0) * 30px), 0)',
              willChange: 'transform',
            }}
          />

          {/* Plane 3: Living origami swallow flock soaring above the ridge */}
          <div
            className="absolute left-[10%] top-[6%] z-10 w-[132px] select-none sm:left-[18%] sm:w-[180px]"
            style={{
              transform:
                'translate3d(calc(var(--m-hero-p, 0) * 32px), calc(var(--m-hero-p, 0) * -14px), 0)',
              willChange: 'transform',
            }}
          >
            <OrigamiFlockSvg className="block h-auto w-full" />
          </div>

          {/* Plane 4: Apricot valley landmarks framed cleanly for portrait screens */}
          <Image
            src="/art/layer-valley-landmarks.webp"
            alt=""
            width={1344}
            height={530}
            priority
            unoptimized
            className="paper-plane-shadow absolute top-[21%] left-1/2 z-10 h-auto min-h-[80%] w-[124%] max-w-none select-none object-cover object-[56%_top] sm:w-[114%]"
            style={{
              transform:
                'translate3d(-50%, calc(var(--m-hero-p, 0) * 42px), 0)',
              willChange: 'transform',
            }}
          />

          {/* Plane 5: Deep pine foreground ridge */}
          <Image
            src="/art/layer-forest-ridge.webp"
            alt=""
            width={1344}
            height={518}
            priority
            unoptimized
            className="paper-shadow-near absolute -bottom-[2px] left-1/2 z-20 h-[62%] w-[132%] max-w-none select-none object-cover object-top sm:w-[114%]"
            style={{
              transform:
                'translate3d(-50%, calc(var(--m-hero-p, 0) * 50px), 0)',
              willChange: 'transform',
            }}
          />

          {/* Subtle folded scroll cue sitting cleanly above the mobile bottom dock */}
          <div
            className="pointer-events-none absolute bottom-[78px] left-1/2 z-30 -translate-x-1/2 md:bottom-8"
            style={{
              opacity: 'calc(clamp(0, 1 - var(--m-hero-p, 0) * 3.2, 1))',
              willChange: 'opacity',
            }}
          >
            <ScrollFoldCueSvg />
          </div>

          {/* Torn deep-pine deckle edge joining Act 2 seamlessly */}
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
