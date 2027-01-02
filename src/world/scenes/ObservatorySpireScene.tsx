'use client';

import Image from 'next/image';
import { useState } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowUpIcon, CopyIcon, DownloadIcon, ExternalIcon, MailIcon } from '@/components/Icons';
import { AstrolabeHaloSvg } from '../objects/WorldPropsSvg';

/**
 * Scene 6 — The Moonlit Observatory Spire (Contact Finale).
 *
 * Pure starlit coastal midnight finale:
 *  - Emerges as the camera ascends vertically out of the Clockwork Scriptorium's
 *    domed skylight into the vast starlit indigo sky.
 *  - Rising 300gsm golden crescent moon ringed by counter-rotating brass
 *    astrolabe halos above the floating stone observatory spire balcony.
 *  - Contact lives diegetically on an open Wax-Sealed Archival Cotton Letter,
 *    a tethered brass CV luggage tag, and celestial brass medallions — zero
 *    generic webpage footer chrome.
 */
export function ObservatorySpireScene({
  lang,
  layout,
  visible = true,
  interactive = true,
  onReturnToQuay,
}: {
  lang: Lang;
  layout: 'stage' | 'portrait';
  visible?: boolean;
  interactive?: boolean;
  onReturnToQuay: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts; mailto link remains direct
    }
  };

  if (layout === 'portrait') {
    return (
      <footer
        id="contact"
        aria-labelledby="spire-heading-portrait"
        className="relative scroll-mt-12 overflow-hidden bg-gradient-to-b from-[#162740] via-[#101e33] to-[#0a1424] pb-16 pt-12"
      >
        {/* Moonlit Silver Cloud Sea & Distant Domed Observatory Spires */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-12 h-[320px] opacity-85"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
          }}
        >
          <Image
            src="/art/arch-spire-horizon.webp"
            alt=""
            width={1440}
            height={520}
            unoptimized
            className="h-full w-full select-none object-cover object-bottom"
          />
        </div>

        {/* Starfield + Rising Astrolabe Crescent Moon */}
        <div aria-hidden="true" className="pointer-events-none relative mx-auto h-[160px] max-w-3xl">
          <div className="absolute right-[10%] top-2 w-[88px] sm:w-[110px]">
            <AstrolabeHaloSvg className="absolute -inset-[44%] h-[188%] w-[188%]" />
            <Image
              src="/art/arch-crescent-moon.webp"
              alt=""
              width={280}
              height={280}
              unoptimized
              className="relative h-auto w-full select-none"
            />
          </div>
        </div>

        {/* Open Wax-Sealed Archival Cotton Contact Letter */}
        <div className="relative z-20 mx-auto -mt-8 max-w-xl px-5 sm:px-8">
          <article className="paper-surface-cream relative border border-[#8c7050] px-5 py-6 shadow-[0_20px_44px_rgba(4,9,18,0.58)] sm:px-8 sm:py-7">
            <h2
              id="spire-heading-portrait"
              className="font-display text-[clamp(1.9rem,7vw,2.8rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#12212b]"
            >
              {journey.contact.heading[lang]}
            </h2>

            <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.66] text-[#223540]">
              {journey.contact.note[lang]}
            </p>

            <a
              href={`mailto:${profile.contact.email}`}
              className="font-display mt-5 flex items-center gap-2 break-all text-[1.12rem] font-bold text-[#8c4f1d] underline decoration-[#8c4f1d]/45 decoration-2 underline-offset-4 sm:text-xl"
            >
              <MailIcon className="size-5 shrink-0" />
              <span>{profile.contact.email}</span>
            </a>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <a
                href={`mailto:${profile.contact.email}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#12212b] px-3 text-sm font-bold text-[#f6efe0] active:scale-[0.98]"
              >
                <MailIcon className="size-4 text-[#f3ba63]" />
                <span>{ui.contact.email[lang]}</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex min-h-11 items-center justify-center gap-2 border px-3 text-sm font-bold transition-colors active:scale-[0.98] ${
                  copied
                    ? 'border-[#9c3e2c] bg-[#9c3e2c] text-[#fff8eb]'
                    : 'border-[#9c3e2c]/65 bg-[#faf3e4] text-[#8a3322]'
                }`}
              >
                <CopyIcon copied={copied} className="size-4" />
                <span>{copied ? ui.contact.copied[lang] : ui.contact.copy[lang]}</span>
              </button>
            </div>
          </article>

          {/* Hanging Brass CV Tag + Celestial Medallions */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <a
              href={profile.contact.cv}
              download
              className="inline-flex min-h-11 items-center justify-center gap-1.5 border border-[#f3ba63]/55 bg-[#15253a]/85 px-2 text-xs font-bold text-[#f6efe0] sm:text-sm"
            >
              <DownloadIcon className="size-3.5 text-[#f3ba63]" />
              <span>{ui.nav.cvShort[lang]}</span>
            </a>

            {profile.contact.github && (
              <a
                href={profile.contact.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 border border-[#f6efe0]/24 bg-[#15253a]/85 px-2 text-xs font-bold text-[#f6efe0] sm:text-sm"
              >
                <span>{ui.contact.github[lang]}</span>
                <ExternalIcon className="size-3.5 text-[#9eb4ca]" />
              </a>
            )}

            {profile.contact.linkedin && (
              <a
                href={profile.contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 border border-[#f6efe0]/24 bg-[#15253a]/85 px-2 text-xs font-bold text-[#f6efe0] sm:text-sm"
              >
                <span>{ui.contact.linkedin[lang]}</span>
                <ExternalIcon className="size-3.5 text-[#9eb4ca]" />
              </a>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#f6efe0]/16 pt-4 text-xs text-[#9eb4ca]">
            <span>
              {profile.name} · {profile.location[lang]}
            </span>
            <button
              type="button"
              onClick={onReturnToQuay}
              className="inline-flex min-h-10 items-center gap-1.5 font-bold text-[#f6efe0]"
            >
              <ArrowUpIcon className="size-4 text-[#f3ba63]" />
              <span>{ui.contact.backToTop[lang]}</span>
            </button>
          </div>
        </div>

        {/* Observatory Spire Stone Balcony Base */}
        <div aria-hidden="true" className="pointer-events-none relative -mb-16 mt-6 h-[170px] w-full overflow-hidden">
          <Image
            src="/art/arch-spire-balcony.webp"
            alt=""
            width={1440}
            height={440}
            unoptimized
            className="absolute bottom-0 left-1/2 h-auto min-h-full w-[135%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
        </div>
      </footer>
    );
  }

  // DESKTOP 2.5D CONTINUOUS STAGE MODE
  return (
    <footer
      id="contact"
      aria-labelledby="spire-heading"
      aria-hidden={!visible}
      className={`arch-preserve-3d absolute inset-0 z-25 flex flex-col justify-between ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Far Horizon (Z: -220px): Silver-Rimmed Midnight Cloud Banks & Distant Domed Observatory Spires */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[16%] z-0 h-[56vh]"
        style={{
          opacity: 'var(--s6-enter, 0)',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -5px), calc((1 - var(--s6-enter, 0)) * -14vh), -220px) scale(1.20)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-spire-horizon.webp"
          alt=""
          width={1440}
          height={520}
          unoptimized
          className="h-full w-full select-none object-cover object-bottom"
        />
      </div>

      {/* Upper Observatory Dome Stone Arch Corner Proscenium (Z: +85px, outer corners only!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[36vh]"
        style={{
          opacity: 'var(--s6-enter, 0)',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -14px), calc((1 - var(--s6-enter, 0)) * -16vh), 85px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-spire-frame.webp"
          alt=""
          width={1440}
          height={360}
          unoptimized
          className="h-full w-full select-none object-cover object-top"
        />
      </div>

      {/* Rising 300gsm Golden Crescent Moon + Counter-Rotating Brass Astrolabe Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[15%] top-[13%] z-10 w-[114px] xl:right-[17%] xl:w-[132px]"
        style={{
          opacity: 'var(--s6-enter, 0)',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * 12px), calc((1 - var(--s6-enter, 0)) * 120px + var(--ptr-y, 0) * -6px), -60px) rotate(calc((1 - var(--s6-enter, 0)) * -18deg))',
          willChange: 'transform, opacity',
        }}
      >
        <AstrolabeHaloSvg className="absolute -inset-[48%] h-[196%] w-[196%] opacity-90" />
        <Image
          src="/art/arch-crescent-moon.webp"
          alt=""
          width={280}
          height={280}
          unoptimized
          className="relative h-auto w-full select-none"
        />
      </div>

      {/* Observatory Spire Stone Cloister Balcony, Telescope, Armillary Sphere & Midnight Cypresses */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-2 z-10 h-[38vh]"
        style={{
          opacity: 'var(--s6-enter, 0)',
          transform:
            'translate3d(calc(var(--ptr-x, 0) * -12px), calc((1 - var(--s6-enter, 0)) * -24vh), 40px)',
          willChange: 'transform, opacity',
        }}
      >
        <Image
          src="/art/arch-spire-balcony.webp"
          alt=""
          width={1440}
          height={480}
          unoptimized
          className="mx-auto h-full w-full max-w-[1480px] select-none object-cover object-top"
        />
      </div>

      {/* CENTER DIEGETIC OBJECT: Open Wax-Sealed Archival Cotton Letter on the Observatory Desk */}
      <div className="relative z-20 flex flex-1 items-center justify-center px-8 pt-12">
        <div
          className="w-full max-w-[720px]"
          style={{
            opacity: 'var(--s6-copy, 0)',
            transform:
              'translate3d(0, calc((1 - var(--s6-copy, 0)) * 28px), 0) scale(calc(0.95 + var(--s6-copy, 0) * 0.05))',
            willChange: 'transform, opacity',
          }}
        >
          <article className="paper-surface-cream relative border border-[#8c7050] px-9 py-8 shadow-[0_24px_54px_rgba(4,10,22,0.58)] xl:px-11 xl:py-9">
            {/* Subtle folded stationery crease across middle */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#12212b]/8"
            />

            <h2
              id="spire-heading"
              className="font-display text-[clamp(2.1rem,3.6vw,3.15rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#12212b]"
            >
              {journey.contact.heading[lang]}
            </h2>

            <p className="mt-3.5 max-w-[50ch] text-[15.5px] leading-[1.68] text-[#223540] xl:text-base">
              {journey.contact.note[lang]}
            </p>

            {/* Direct Ink Mailto + Tactile Crimson Wax-Seal Stamp Button */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#12212b]/14 pt-6">
              <a
                href={`mailto:${profile.contact.email}`}
                tabIndex={interactive ? 0 : -1}
                className="font-display break-all text-[clamp(1.2rem,2.1vw,1.72rem)] font-bold text-[#8c4f1d] underline decoration-[#8c4f1d]/45 decoration-2 underline-offset-6 transition-colors hover:text-[#12212b]"
              >
                {profile.contact.email}
              </a>

              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={handleCopy}
                className={`group inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-5 py-2 text-xs font-bold tracking-[0.03em] shadow-[0_6px_14px_rgba(120,38,24,0.28)] transition-all active:scale-95 ${
                  copied
                    ? 'border-[#3a6b4e] bg-[#3a6b4e] text-[#fffaf0]'
                    : 'border-[#7c291b] bg-[#a33b2a] text-[#fff8eb] hover:bg-[#8c2e1f]'
                }`}
              >
                <CopyIcon copied={copied} className="size-3.5" />
                <span>{copied ? ui.contact.copied[lang] : ui.contact.copy[lang]}</span>
              </button>
            </div>
          </article>

          {/* Hanging Archival Cream Brass-Eyelet CV Luggage Tag + Celestial Parapet Tokens */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={profile.contact.cv}
                download
                tabIndex={interactive ? 0 : -1}
                className="paper-surface-cream group inline-flex min-h-10 items-center gap-2 border border-[#b58a4c] px-4 py-1.5 text-xs font-bold text-[#12212b] shadow-[0_10px_20px_rgba(4,9,18,0.42)] transition-transform hover:-translate-y-0.5 hover:text-[#8c4f1d]"
              >
                <span aria-hidden="true" className="size-2 rounded-full border border-[#8c5a24] bg-[#16263b]" />
                <DownloadIcon className="size-3.5 text-[#8c4f1d]" />
                <span>{ui.contact.cv[lang]}</span>
              </a>

              {profile.contact.github && (
                <a
                  href={profile.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={interactive ? 0 : -1}
                  className="inline-flex min-h-10 items-center gap-1.5 border border-[#f3ba63]/36 bg-[#13243b]/85 px-4 py-1.5 text-xs font-bold text-[#eef4fa] shadow-[0_8px_16px_rgba(4,9,18,0.34)] transition-colors hover:border-[#f3ba63] hover:text-[#f3ba63]"
                >
                  <span>{ui.contact.github[lang]}</span>
                  <ExternalIcon className="size-3.5 text-[#f3ba63]" />
                </a>
              )}

              {profile.contact.linkedin && (
                <a
                  href={profile.contact.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={interactive ? 0 : -1}
                  className="inline-flex min-h-10 items-center gap-1.5 border border-[#f3ba63]/36 bg-[#13243b]/85 px-4 py-1.5 text-xs font-bold text-[#eef4fa] shadow-[0_8px_16px_rgba(4,9,18,0.34)] transition-colors hover:border-[#f3ba63] hover:text-[#f3ba63]"
                >
                  <span>{ui.contact.linkedin[lang]}</span>
                  <ExternalIcon className="size-3.5 text-[#f3ba63]" />
                </a>
              )}
            </div>

            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={onReturnToQuay}
              className="inline-flex min-h-10 items-center gap-1.5 border border-[#f6efe0]/28 bg-[#13243b]/85 px-4 py-1.5 text-xs font-bold text-[#f6efe0] shadow-[0_8px_16px_rgba(4,9,18,0.34)] transition-colors hover:border-[#f3ba63] hover:text-[#f3ba63]"
            >
              <ArrowUpIcon className="size-3.5 text-[#f3ba63]" />
              <span>{ui.contact.backToTop[lang]}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
