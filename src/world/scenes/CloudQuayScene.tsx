'use client';

import Image from 'next/image';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowDownIcon, ArrowRightIcon } from '@/components/Icons';
import { OrigamiAirshipSvg, SwallowFlockSvg } from '../objects/WorldPropsSvg';

/**
 * Scene 1 — Cloud Quay (Opening Arrival + Unfolding Craftsman's Field Journal).
 *
 * v2 Craft Pass:
 *  - Portrait & Tablet: Origami Airship floats in its own clear mid-sky corridor
 *    below the title block (zero overlap with name at 390px or 768px!).
 *  - Desktop Stage: Swallows fly across open mid-sky between title & airship;
 *    when the Field Journal unfolds (`--s1-journal -> 1`), it elevates cleanly to
 *    foreground Z (+160px) while the airship & quay recede gently behind it so
 *    About typography is 100% unobstructed and razor-sharp.
 */
export function CloudQuayScene({
  lang,
  layout,
  visible = true,
  interactive = true,
  journalOpen = false,
  onOpenJournal,
  onExploreWork,
}: {
  lang: Lang;
  layout: 'stage' | 'portrait';
  visible?: boolean;
  interactive?: boolean;
  journalOpen?: boolean;
  onOpenJournal: () => void;
  onExploreWork: () => void;
}) {
  if (layout === 'portrait') {
    return (
      <section
        id="sky"
        aria-label={profile.name}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#5f9bc0] via-[#8abbd1] to-[#c9dde1] pt-16"
      >
        <div aria-hidden="true" className="paper-grain pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply" />

        {/* Distant sunlit floating sky-islets & seamless Ghibli cumulus bank */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[14%] z-0 h-[38svh]">
          <Image
            src="/art/arch-distant-archipelago.webp"
            alt=""
            width={1440}
            height={360}
            priority
            unoptimized
            className="absolute inset-x-0 top-0 h-auto w-[135%] max-w-none -translate-x-[12%] select-none opacity-80"
          />
          <Image
            src="/art/arch-clouds-far.webp"
            alt=""
            width={1440}
            height={520}
            priority
            unoptimized
            className="absolute bottom-0 left-1/2 h-auto w-[145%] max-w-none -translate-x-1/2 select-none"
            style={{
              WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 66%, transparent 100%)',
              maskImage: 'linear-gradient(to bottom, #000 0%, #000 66%, transparent 100%)',
            }}
          />
        </div>

        {/* Soaring Swallows tucked cleanly in upper-right breathing space */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[6%] top-[13%] z-10 w-[112px] opacity-90 sm:right-[10%] sm:w-[154px]"
        >
          <SwallowFlockSvg tone="day" className="h-auto w-full" />
        </div>

        {/* Open-Sky Bitter Title Composition */}
        <div className="relative z-20 mx-auto w-full max-w-2xl px-5 pt-7 sm:px-8 sm:pt-12">
          <h1 className="font-display max-w-[10.5ch] text-[clamp(2.4rem,9.8vw,4.25rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#12212b] sm:max-w-[13ch]">
            {profile.name}
          </h1>

          <div className="mt-4 max-w-[38ch] border-t border-[#12212b]/22 pt-3.5">
            <p className="text-[15.5px] font-semibold leading-[1.48] text-[#12212b] sm:text-base">
              {journey.hero.subtitle[lang]}
            </p>
            <p className="mt-1 text-[13px] font-medium text-[#1e3644]">
              {profile.location[lang]}
            </p>
          </div>
        </div>

        {/* Dedicated Mid-Sky Corridor for Moored Origami Airship (zero overlap with title!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-20 mx-auto my-2 flex w-full max-w-2xl justify-end px-5 sm:px-8"
        >
          <div className="w-[215px] drop-shadow-[0_14px_20px_rgba(18,38,52,0.24)] sm:w-[275px]">
            <OrigamiAirshipSvg className="h-auto w-full" />
          </div>
        </div>

        {/* Cloud Quay Sky-Island Base + Diegetic Field Journal & Launch Objects */}
        <div className="relative z-20 mt-auto">
          <div className="relative z-30 mx-auto flex max-w-2xl flex-wrap items-end justify-between gap-3 px-5 pb-3 sm:px-8">
            <button
              type="button"
              onClick={onOpenJournal}
              className="paper-surface-cream group relative flex items-center gap-3 border border-[#7d6042] px-4 py-3 text-left transition-transform active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="absolute -bottom-2.5 right-4 h-3.5 w-3 bg-[#b34c38] [clip-path:polygon(0_0,100%_0,100%_100%,50%_72%,0_100%)]"
              />
              <svg viewBox="0 0 28 32" fill="none" aria-hidden="true" className="size-7 shrink-0">
                <rect x="3" y="2" width="22" height="28" rx="2" fill="#8b5a36" stroke="#1e2a30" strokeWidth="1.4" />
                <rect x="6" y="5" width="16" height="22" fill="#f7efde" stroke="#1e2a30" strokeWidth="1" />
                <line x1="9" y1="11" x2="19" y2="11" stroke="#7d6042" strokeWidth="1.2" />
                <line x1="9" y1="16" x2="17" y2="16" stroke="#7d6042" strokeWidth="1.2" />
                <line x1="9" y1="21" x2="15" y2="21" stroke="#7d6042" strokeWidth="1.2" />
              </svg>
              <div>
                <span className="font-display block text-sm font-bold text-[#12212b]">
                  {journey.about.heading[lang]}
                </span>
                <span className="block text-[11.5px] font-semibold text-[#7c491d]">
                  {lang === 'en' ? 'Open Field Journal' : 'Buka Jurnal Lapangan'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onExploreWork}
              className="inline-flex min-h-11 items-center gap-2 border border-[#12212b]/35 bg-[#12212b] px-4 py-2.5 text-sm font-bold text-[#f6efe0] shadow-[0_8px_18px_rgba(14,28,38,0.28)] active:scale-[0.98]"
            >
              <span>{ui.hero.explore[lang]}</span>
              <ArrowDownIcon className="size-4 text-[#f3ba63]" />
            </button>
          </div>

          <div aria-hidden="true" className="pointer-events-none relative h-[196px] w-full overflow-visible sm:h-[290px]">
            <Image
              src="/art/arch-cloud-quay.webp"
              alt=""
              width={1344}
              height={520}
              priority
              unoptimized
              className="absolute bottom-0 left-1/2 h-auto w-[130%] max-w-none -translate-x-1/2 select-none sm:w-[112%]"
            />
          </div>
          {/* Soft atmospheric cloud-mist transition into the Conservatory */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-14"
            style={{
              background:
                'linear-gradient(180deg, rgba(30,58,59,0) 0%, rgba(30,58,59,0.72) 78%, #1e3a3b 100%)',
            }}
          />
        </div>
      </section>
    );
  }

  // DESKTOP 2.5D CONTINUOUS STAGE MODE
  return (
    <section
      id="sky"
      aria-label={profile.name}
      aria-hidden={!visible}
      className={`arch-preserve-3d absolute inset-0 z-30 ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Plane 1 (Far Z: -240px): Distant Populated Laputa Archipelago (Observatory, Lighthouse, Waterfall, Sky-Skiff) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[21%] h-[42vh]"
        style={{
          opacity: 'calc(var(--s1-op, 1) * (1 - var(--s1-launch, 0) * 0.72))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -6px), calc(var(--s1-launch, 0) * -14vh + var(--ptr-y, 0) * -3px), -240px) scale(calc(1.22 + var(--s1-launch, 0) * 0.24))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-distant-archipelago.webp"
          alt=""
          width={1440}
          height={440}
          priority
          unoptimized
          className="mx-auto h-full w-auto max-w-none select-none object-contain"
        />
      </div>

      {/* Plane 1B (Mid-Far Z: -165px): Flanking Sunlit Garden Cottage & Stone Ruin Terraces */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[17%] h-[46vh]"
        style={{
          opacity: 'calc(var(--s1-op, 1) * (1 - var(--s1-journal, 0) * 0.35) * (1 - var(--s1-launch, 0) * 0.8))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -10px), calc(var(--s1-launch, 0) * 14vh + var(--ptr-y, 0) * -4px), -165px) scale(calc(1.14 + var(--s1-launch, 0) * 0.32))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-quay-mid-islets.webp"
          alt=""
          width={1440}
          height={460}
          priority
          unoptimized
          className="mx-auto h-full w-auto max-w-none select-none object-contain"
        />
      </div>

      {/* Plane 2 (Mid-Far Z: -110px): Seamless Miyazaki Cumulus Cloud Bank */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[7%] h-[48vh]"
        style={{
          opacity: 'var(--s1-op, 1)',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -13px), calc(var(--s1-launch, 0) * 28vh + var(--ptr-y, 0) * -5px), -110px) scale(calc(1.10 + var(--s1-launch, 0) * 0.48))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-clouds-far.webp"
          alt=""
          width={1440}
          height={520}
          priority
          unoptimized
          className="h-full w-full select-none object-cover object-bottom"
        />
      </div>

      {/* Plane 3: Soaring Origami Swallow Flock cleanly positioned in open mid-sky between title & airship */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[50%] top-[14%] w-[172px] xl:w-[196px]"
        style={{
          opacity:
            'calc(var(--s1-op, 1) * clamp(0, 1 - var(--s1-journal, 0) * 1.4, 1) * (1 - var(--s1-launch, 0) * 0.85))',
          transform:
            'translate3d(calc(var(--s1-launch, 0) * 28vw + var(--ptr-x, 0) * -18px), calc(var(--s1-launch, 0) * -18vh + var(--ptr-y, 0) * -8px), -30px) rotate(calc(var(--scroll-v, 0) * -8deg))',
          willChange: 'transform, opacity',
        }}
      >
        <SwallowFlockSvg tone="day" className="h-auto w-full" />
      </div>

      {/* Plane 4 (Mid Z: 0px): Open-Sky Editorial Title Crest */}
      <div
        className="absolute inset-x-0 top-[14vh] mx-auto w-full max-w-[1080px] px-10 xl:max-w-[1180px]"
        style={{
          opacity:
            'calc(var(--s1-op, 1) * clamp(0, 1 - var(--s1-journal, 0) * 1.8, 1) * clamp(0, 1 - var(--s1-launch, 0) * 2.1, 1))',
          transform:
            'translate3d(0, calc(var(--s1-journal, 0) * -32px + var(--s1-launch, 0) * -58px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <div className="max-w-[540px]">
          <h1 className="font-display text-[clamp(2.85rem,5.2vw,4.75rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#12212b]">
            {profile.name}
          </h1>

          <div className="mt-5 border-t border-[#12212b]/24 pt-4">
            <p className="max-w-[42ch] text-[15.5px] font-semibold leading-[1.52] text-[#142530] xl:text-base">
              {journey.hero.subtitle[lang]}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onExploreWork}
                tabIndex={interactive && !journalOpen ? 0 : -1}
                className="group inline-flex min-h-10 items-center gap-2 border-b-2 border-[#12212b] pb-0.5 text-sm font-bold text-[#12212b] transition-colors hover:border-[#8c4f1d] hover:text-[#8c4f1d]"
              >
                <span>{ui.hero.explore[lang]}</span>
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onOpenJournal}
                tabIndex={interactive && !journalOpen ? 0 : -1}
                className="inline-flex min-h-10 items-center gap-2 border-b border-[#12212b]/45 pb-0.5 text-sm font-semibold text-[#1e3440] transition-colors hover:border-[#8c4f1d] hover:text-[#8c4f1d]"
              >
                <span>
                  {lang === 'en' ? 'Read Field Journal' : 'Baca Jurnal Lapangan'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Plane 5: Moored Origami Airship gently receding slightly when Field Journal unfolds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[9%] top-[20vh] w-[285px] xl:right-[12%] xl:w-[330px]"
        style={{
          opacity: 'calc(var(--s1-op, 1) * (1 - var(--s1-journal, 0) * 0.72))',
          transform:
            'translate3d(calc(var(--s1-launch, 0) * 32vw + var(--s1-journal, 0) * 8vw + var(--ptr-x, 0) * 18px), calc(var(--s1-launch, 0) * -28vh + var(--s1-journal, 0) * -6vh + var(--ptr-y, 0) * -10px), -20px) rotate(calc(var(--s1-launch, 0) * -12deg + var(--scroll-v, 0) * -5deg)) scale(calc(1 + var(--s1-launch, 0) * 0.25))',
          willChange: 'transform, opacity',
        }}
      >
        <OrigamiAirshipSvg className="h-auto w-full drop-shadow-[0_18px_24px_rgba(16,36,50,0.26)]" />
      </div>

      {/* Plane 6: Floating Cloud Quay Sky-Island (sits behind unfolded Field Journal!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-4 h-[46vh] min-h-[310px]"
        style={{
          opacity: 'calc(var(--s1-op, 1) * (1 - var(--s1-journal, 0) * 0.42))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -14px), calc(var(--s1-launch, 0) * 58vh + var(--s1-journal, 0) * 10vh + var(--ptr-y, 0) * -6px), -10px) scale(calc(1 + var(--s1-launch, 0) * 0.45))',
          transformOrigin: '50% 90%',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-cloud-quay.webp"
          alt=""
          width={1344}
          height={520}
          priority
          unoptimized
          className="mx-auto h-full w-auto max-w-[1380px] select-none object-contain object-bottom"
        />
      </div>

      {/* Diegetic Closed Field Journal resting on Cloud Quay Pier */}
      <div
        className="absolute bottom-[25vh] left-[48%] -translate-x-1/2"
        style={{
          opacity:
            'calc(var(--s1-op, 1) * clamp(0, 1 - var(--s1-journal, 0) * 2.6, 1) * clamp(0, 1 - var(--s1-launch, 0) * 2.2, 1))',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -10px), calc(var(--s1-launch, 0) * 38vh), 10px)',
          pointerEvents: interactive && !journalOpen ? 'auto' : 'none',
          willChange: 'transform, opacity',
        }}
      >
        <button
          type="button"
          onClick={onOpenJournal}
          tabIndex={interactive && !journalOpen ? 0 : -1}
          className="paper-surface-cream group relative flex items-center gap-3 border border-[#7c5d3d] px-4 py-2.5 text-left transition-transform duration-300 hover:-translate-y-1.5 hover:-rotate-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c4f1d]"
        >
          <span
            aria-hidden="true"
            className="absolute -bottom-3 right-4 h-4 w-3 bg-[#b34c38] [clip-path:polygon(0_0,100%_0,100%_100%,50%_72%,0_100%)]"
          />
          <span className="size-2.5 rounded-full bg-[#c97e38] shadow-[0_0_0_3px_rgba(201,126,56,0.22)]" />
          <div>
            <span className="font-display block text-sm font-bold text-[#12212b]">
              {journey.about.heading[lang]}
            </span>
            <span className="block text-[11px] font-semibold text-[#7c491d]">
              {lang === 'en' ? 'Field Journal · Scroll or click' : 'Jurnal · Gulir atau klik'}
            </span>
          </div>
        </button>
      </div>

      {/* Plane 7 (Foreground Clouds): Sit BEHIND the open Field Journal (+20px) and part wide on launch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-16 w-[42vw] max-w-[590px]"
        style={{
          opacity: 'var(--s1-op, 1)',
          transform:
            'translate3d(calc(var(--s1-launch, 0) * -48vw + var(--ptr-x, 0) * -26px), calc(var(--s1-launch, 0) * 18vh + var(--ptr-y, 0) * -8px), 24px) scale(calc(1 + var(--s1-launch, 0) * 0.65))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-clouds-fore-left.webp"
          alt=""
          width={680}
          height={520}
          priority
          unoptimized
          className="h-auto w-full select-none"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-16 w-[42vw] max-w-[590px]"
        style={{
          opacity: 'var(--s1-op, 1)',
          transform:
            'translate3d(calc(var(--s1-launch, 0) * 48vw + var(--ptr-x, 0) * -26px), calc(var(--s1-launch, 0) * 18vh + var(--ptr-y, 0) * -8px), 24px) scale(calc(1 + var(--s1-launch, 0) * 0.65))',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-clouds-fore-right.webp"
          alt=""
          width={680}
          height={520}
          priority
          unoptimized
          className="h-auto w-full select-none"
        />
      </div>

      {/* FOREGROUND READING PLANE (Z: +65px, strictly in front of airship, island & clouds!) */}
      <div
        aria-hidden={!journalOpen}
        className="absolute inset-0 z-50 flex items-center justify-center px-8 pt-10"
        style={{
          opacity: 'var(--s1-journal, 0)',
          transform:
            'translate3d(0, calc((1 - var(--s1-journal, 0)) * 46px), 65px) scale(calc(0.88 + var(--s1-journal, 0) * 0.06))',
          pointerEvents: journalOpen && interactive ? 'auto' : 'none',
          willChange: 'transform, opacity',
        }}
      >
        <article className="paper-surface-cream relative w-full max-w-[940px] border border-[#7c6143] px-9 py-8 shadow-[0_28px_60px_rgba(10,24,36,0.38)] xl:px-12 xl:py-10">
          {/* Center bookbinding spine shadow crease */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[41%] hidden w-6 -translate-x-1/2 lg:block"
            style={{
              background:
                'linear-gradient(90deg, rgba(84,62,38,0) 0%, rgba(84,62,38,0.13) 48%, rgba(255,252,244,0.55) 54%, rgba(84,62,38,0) 100%)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-5 left-[41%] h-6 w-4 -translate-x-1/2 bg-[#b34c38] shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_74%,0_100%)]"
          />

          <div className="grid grid-cols-12 items-start gap-10">
            <div className="col-span-5 pr-4">
              <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]">
                {journey.about.heading[lang]}
              </h2>
              <p className="font-display mt-5 text-lg font-medium leading-[1.42] text-[#7c491d] xl:text-xl">
                {journey.hero.line[lang]}
              </p>
              <p className="mt-7 border-t border-[#12212b]/16 pt-3.5 text-xs font-semibold text-[#485a63]">
                {profile.name} · {profile.location[lang]}
              </p>
            </div>

            <div className="col-span-7 space-y-4 pl-2 text-[15.5px] leading-[1.74] text-[#1e3039] xl:text-[16.5px]">
              {journey.about.paragraphs.map((p, i) => (
                <p key={i} className="max-w-[54ch]">
                  {p[lang]}
                </p>
              ))}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onExploreWork}
                  tabIndex={journalOpen && interactive ? 0 : -1}
                  className="group inline-flex min-h-10 items-center gap-2 border-b-2 border-[#8c4f1d] pb-0.5 text-sm font-bold text-[#8c4f1d] hover:border-[#12212b] hover:text-[#12212b]"
                >
                  <span>
                    {lang === 'en'
                      ? 'Continue to Hanging Conservatory'
                      : 'Lanjut ke Konservatori Gantung'}
                  </span>
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
