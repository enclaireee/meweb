'use client';

import Image from 'next/image';
import { useState } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowUpIcon, CopyIcon, ExternalIcon } from './Icons';

const PAPER_STARS = [
  { left: '19%', top: '16%', size: 11, lift: 28 },
  { left: '32%', top: '24%', size: 8, lift: 18 },
  { left: '47%', top: '13%', size: 12, lift: 32 },
  { left: '61%', top: '21%', size: 9, lift: 22 },
  { left: '72%', top: '12%', size: 10, lift: 26 },
  { left: '26%', top: '34%', size: 7, lift: 15 },
  { left: '78%', top: '29%', size: 8, lift: 20 },
] as const;

/**
 * Act 6 — The Starlit Night Observatory & Cut-Paper Moonrise Finale.
 *
 * Waits shimmering directly behind Act 5's parting hand-torn cotton Shoji doors (`z-25`):
 * - Deep starlit midnight indigo paper sky + 3-depth hand-cut bronze 4-point paper stars
 * - Newly crafted midnight alpine observatory archway (`night-arch-left/right.webp`) easing
 *   inward along the outer clearing wings
 * - 300gsm golden-ochre crescent moon (`layer-crescent-moon.webp`) smoothly rising upward
 *   above uncropped indigo peaks & midnight pines
 * - Quiet monumental contact letter, oversized mailto, copy action, and balanced colophon!
 */
export function NightOutpostContact({
  lang,
  mode = 'stage',
  visible = true,
  interactive = true,
  onBackToSky,
}: {
  lang: Lang;
  mode?: 'stage' | 'flow';
  visible?: boolean;
  interactive?: boolean;
  onBackToSky: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard blocked in non-secure context; mailto remains directly clickable
    }
  };

  // MOBILE / TABLET / REDUCED-MOTION FLOW EDITION
  if (mode === 'flow') {
    return (
      <footer
        id="contact"
        aria-labelledby="contact-heading-flow"
        className="relative bg-[#111e2e]"
      >
        {/* Uncropped Starlit Moonrise Horizon */}
        <div
          aria-hidden
          className="relative h-[220px] w-full overflow-hidden bg-[#f3ebd9] sm:h-[290px]"
        >
          <div className="paper-grain absolute inset-0 opacity-45 mix-blend-multiply" />
          <div className="absolute inset-0 z-10">
            {PAPER_STARS.slice(0, 5).map((st, idx) => (
              <svg
                key={idx}
                viewBox="0 0 16 16"
                width={st.size}
                height={st.size}
                className="absolute fill-[#a68652]"
                style={{ left: st.left, top: st.top }}
              >
                <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
              </svg>
            ))}
          </div>
          <Image
            src="/art/layer-crescent-moon.webp"
            alt=""
            width={220}
            height={220}
            unoptimized
            className="paper-sky-cutout absolute right-[12%] top-[8%] z-10 w-[72px] select-none sm:w-[96px]"
          />
          <Image
            src="/art/layer-night-mountains.webp"
            alt=""
            width={1344}
            height={360}
            unoptimized
            className="paper-plane-shadow absolute bottom-0 left-1/2 z-20 h-[72%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <Image
            src="/art/layer-night-pines.webp"
            alt=""
            width={1344}
            height={310}
            unoptimized
            className="paper-shadow-near absolute -bottom-1 left-1/2 z-30 h-[56%] w-[108%] max-w-none -translate-x-1/2 select-none object-cover object-top"
          />
          <div
            className="absolute inset-x-0 bottom-0 z-30 h-12"
            style={{
              background:
                'linear-gradient(180deg, rgba(17,30,46,0) 0%, rgba(17,30,46,0.82) 68%, #111e2e 100%)',
            }}
          />
        </div>

        <div className="relative -mt-1 overflow-hidden bg-gradient-to-b from-[#111e2e] to-[#0c1724] pb-14 pt-6 sm:pb-16">
          <div
            aria-hidden
            className="paper-grain pointer-events-none absolute inset-0 opacity-18 mix-blend-multiply"
          />

          <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
            <h2
              id="contact-heading-flow"
              className="font-display max-w-[14ch] text-[clamp(2.25rem,6vw,3.8rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#f4ecdc]"
            >
              {journey.contact.heading[lang]}
            </h2>

            <p className="mt-4 max-w-[50ch] text-base leading-[1.68] text-[#cad6e2]">
              {journey.contact.note[lang]}
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-4">
              <a
                href={`mailto:${profile.contact.email}`}
                className="font-display break-all text-[clamp(1.2rem,3.6vw,2rem)] font-bold leading-snug text-[#f0b36a] underline decoration-[#f0b36a]/45 decoration-2 underline-offset-8 transition-colors hover:text-[#fbd093]"
              >
                {profile.contact.email}
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-11 items-center gap-2 border-b border-[#cad6e2]/40 pb-1 text-sm font-semibold text-[#dce6f0]"
              >
                <CopyIcon copied={copied} className="size-4" />
                <span>{copied ? ui.contact.copied[lang] : ui.contact.copy[lang]}</span>
              </button>
            </div>

            <div className="mt-10 flex flex-col justify-between gap-5 border-t border-[#f4ecdc]/16 pt-6 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-[#f4ecdc]">
                <a
                  href={profile.contact.cv}
                  download
                  className="inline-flex min-h-11 items-center gap-1.5 underline decoration-[#f0b36a]/55"
                >
                  <span>{ui.contact.cv[lang]}</span>
                  <ExternalIcon className="size-3.5" />
                </a>
                {profile.contact.github && (
                  <a
                    href={profile.contact.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 underline decoration-[#f4ecdc]/35"
                  >
                    <span>{ui.contact.github[lang]}</span>
                    <ExternalIcon className="size-3.5" />
                  </a>
                )}
                {profile.contact.linkedin && (
                  <a
                    href={profile.contact.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 underline decoration-[#f4ecdc]/35"
                  >
                    <span>{ui.contact.linkedin[lang]}</span>
                    <ExternalIcon className="size-3.5" />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onBackToSky}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#f4ecdc]"
              >
                <ArrowUpIcon className="size-4" />
                <span>{ui.contact.backToTop[lang]}</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // CONTINUOUS 100SVH DESKTOP CINEMA STAGE (z-25: unveiled straight through Act 5's parting Shoji cotton screens!)
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      aria-hidden={!visible}
      className={`absolute inset-0 z-[25] flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#132234] via-[#101d2d] to-[#0b1521] ${
        visible ? 'visible' : 'invisible'
      } ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 opacity-22 mix-blend-multiply"
      />

      {/* Plane 1: 3-Depth Hand-Cut Bronze 4-Point Paper Stars */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
        {PAPER_STARS.map((st, idx) => (
          <svg
            key={idx}
            viewBox="0 0 16 16"
            width={st.size}
            height={st.size}
            className="absolute fill-[#d4b072]"
            style={{
              left: st.left,
              top: st.top,
              opacity: 'calc(0.25 + var(--night-reveal, 0) * 0.75)',
              transform: `translate3d(calc(var(--ptr-x, 0) * ${-4 - idx}px), calc((1 - var(--night-reveal, 0)) * ${st.lift}px), 0)`,
              willChange: 'transform, opacity',
            }}
          >
            <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
          </svg>
        ))}
      </div>

      {/* Plane 2: Hand-Cut 300gsm Golden-Ochre Crescent Moon rising gracefully into the starlit clearing */}
      <Image
        src="/art/layer-crescent-moon.webp"
        alt=""
        width={220}
        height={220}
        unoptimized
        aria-hidden
        className="paper-sky-cutout pointer-events-none absolute right-[18%] top-[13%] z-10 w-[112px] select-none xl:right-[20%] xl:top-[14%] xl:w-[130px]"
        style={{
          transform:
            'translate3d(calc(var(--ptr-x, 0) * 10px), calc((1 - var(--night-reveal, 0)) * 135px + var(--ptr-y, 0) * -6px), 0) rotate(calc((1 - var(--night-reveal, 0)) * -20deg))',
          opacity: 'calc(0.15 + var(--night-reveal, 0) * 0.85)',
          willChange: 'transform, opacity',
        }}
      />

      {/* Plane 3 & 4: Uncropped Twilight Indigo Peaks & Midnight Pines along lower observatory horizon */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44vh] overflow-hidden"
      >
        <Image
          src="/art/layer-night-mountains.webp"
          alt=""
          width={1344}
          height={360}
          unoptimized
          className="paper-plane-shadow absolute bottom-0 left-1/2 z-10 h-[76%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ptr-x, 0) * -8px), calc((1 - var(--night-reveal, 0)) * 42px), 0)',
            willChange: 'transform',
          }}
        />
        <Image
          src="/art/layer-night-pines.webp"
          alt=""
          width={1344}
          height={310}
          unoptimized
          className="paper-shadow-near absolute -bottom-1 left-1/2 z-20 h-[58%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--ptr-x, 0) * -14px), calc((1 - var(--night-reveal, 0)) * 64px), 0)',
            willChange: 'transform',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 z-30 h-28"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,21,33,0) 0%, rgba(11,21,33,0.92) 72%, #0b1521 100%)',
          }}
        />
      </div>

      {/* Plane 5 (OBSERVATORY PINE ARCHWAY): Uncropped tall cut-paper midnight pines framing outer clearing */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[52px] z-20 overflow-hidden"
      >
        <Image
          src="/art/night-arch-left.webp"
          alt=""
          width={400}
          height={732}
          unoptimized
          className="paper-shadow-wing absolute bottom-0 left-0 h-[86%] w-auto max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(-40% + (1 - var(--night-reveal, 0)) * -14vw + var(--ptr-x, 0) * -14px), 0, 0)',
            willChange: 'transform',
          }}
        />
        <Image
          src="/art/night-arch-right.webp"
          alt=""
          width={402}
          height={732}
          unoptimized
          className="paper-shadow-wing absolute bottom-0 right-0 h-[86%] w-auto max-w-none select-none"
          style={{
            transform:
              'translate3d(calc(40% + (1 - var(--night-reveal, 0)) * 14vw + var(--ptr-x, 0) * -14px), 0, 0)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* CENTER OBSERVATORY CONTACT LETTER (generous starlit margins inside pine clearing!) */}
      <div className="relative z-30 flex flex-1 flex-col justify-center">
        <div
          className="mx-auto w-full max-w-[780px] px-8 pt-14 xl:max-w-[840px]"
          style={{
            opacity: 'var(--night-reveal, 0)',
            transform:
              'translate3d(0, calc((1 - var(--night-reveal, 0)) * 28px), 0) scale(calc(0.95 + var(--night-reveal, 0) * 0.05))',
            willChange: 'transform, opacity',
          }}
        >
          <h2
            id="contact-heading"
            className="font-display max-w-[14ch] text-[clamp(2.4rem,4.6vw,4.15rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#f4ecdc]"
          >
            {journey.contact.heading[lang]}
          </h2>

          <p className="mt-4 max-w-[46ch] text-base leading-[1.68] text-[#cad6e2] xl:text-lg">
            {journey.contact.note[lang]}
          </p>

          <div className="mt-8 flex flex-wrap items-baseline gap-x-7 gap-y-4">
            <a
              href={`mailto:${profile.contact.email}`}
              tabIndex={interactive ? 0 : -1}
              className="font-display break-all text-[clamp(1.3rem,2.6vw,2.15rem)] font-bold leading-snug text-[#f0b36a] underline decoration-[#f0b36a]/45 decoration-2 underline-offset-8 transition-colors hover:text-[#fbd093] hover:decoration-[#fbd093]"
            >
              {profile.contact.email}
            </a>

            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={handleCopy}
              className="inline-flex min-h-11 items-center gap-2 border-b border-[#cad6e2]/45 pb-1 text-sm font-semibold text-[#dce6f0] transition-colors hover:border-[#f0b36a] hover:text-[#f0b36a]"
            >
              <CopyIcon copied={copied} className="size-4" />
              <span>{copied ? ui.contact.copied[lang] : ui.contact.copy[lang]}</span>
            </button>
          </div>
        </div>
      </div>

      {/* BALANCED BOTTOM OBSERVATORY COLOPHON (zero corner-pill collision, clear of side pines!) */}
      <div
        className="relative z-30 mx-auto w-full max-w-[780px] px-8 pb-8 xl:max-w-[840px]"
        style={{
          opacity: 'var(--night-reveal, 0)',
          willChange: 'opacity',
        }}
      >
        <div className="flex items-center justify-between gap-6 border-t border-[#f4ecdc]/18 pt-5">
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm font-semibold text-[#f4ecdc]">
            <a
              href={profile.contact.cv}
              download
              tabIndex={interactive ? 0 : -1}
              className="inline-flex min-h-11 items-center gap-1.5 underline decoration-[#f0b36a]/55 transition-colors hover:text-[#f0b36a]"
            >
              <span>{ui.contact.cv[lang]}</span>
              <ExternalIcon className="size-3.5" />
            </a>

            {profile.contact.github && (
              <a
                href={profile.contact.github}
                target="_blank"
                rel="noreferrer"
                tabIndex={interactive ? 0 : -1}
                className="inline-flex min-h-11 items-center gap-1.5 underline decoration-[#f4ecdc]/35 transition-colors hover:text-[#f0b36a]"
              >
                <span>{ui.contact.github[lang]}</span>
                <ExternalIcon className="size-3.5" />
              </a>
            )}

            {profile.contact.linkedin && (
              <a
                href={profile.contact.linkedin}
                target="_blank"
                rel="noreferrer"
                tabIndex={interactive ? 0 : -1}
                className="inline-flex min-h-11 items-center gap-1.5 underline decoration-[#f4ecdc]/35 transition-colors hover:text-[#f0b36a]"
              >
                <span>{ui.contact.linkedin[lang]}</span>
                <ExternalIcon className="size-3.5" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-6 text-xs text-[#a4b7c9]">
            <p className="font-medium">
              {profile.name} · {profile.location[lang]}
            </p>

            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={onBackToSky}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#f4ecdc] transition-colors hover:text-[#f0b36a]"
            >
              <ArrowUpIcon className="size-4" />
              <span>{ui.contact.backToTop[lang]}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
