'use client';

import Image from 'next/image';
import { useState, type RefObject } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowUpIcon, CopyIcon, ExternalIcon } from './Icons';

const PAPER_STARS = [
  { left: '14%', top: '14%', size: 10, speed: -22 },
  { left: '29%', top: '24%', size: 8, speed: -14 },
  { left: '46%', top: '11%', size: 11, speed: -26 },
  { left: '64%', top: '19%', size: 9, speed: -18 },
  { left: '91%', top: '24%', size: 8, speed: -15 },
] as const;

/**
 * Chapter 6 — 5-Plane Starlit Night Outpost Moonrise & Direct-to-Sky Close.
 * Engineered so the uncropped rising golden cut-paper crescent moon, bronze paper stars,
 * hand-inked twilight indigo peaks, midnight pines, and monumental night contact close
 * compose ONE breathtaking final viewport frame on desktop.
 */
export function NightOutpostContact({
  lang,
  stageRef,
  onBackToSky,
}: {
  lang: Lang;
  stageRef: RefObject<HTMLElement | null>;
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

  return (
    <footer
      id="contact"
      ref={stageRef}
      aria-labelledby="contact-heading"
      className="relative bg-[#111e2e]"
      style={
        {
          '--night-p': 1,
          '--night-travel': 0,
        } as React.CSSProperties
      }
    >
      {/* 5-Plane Separated Uncropped Starlit Moonrise Horizon (ample open cotton sky above peaks!) */}
      <div
        aria-hidden
        className="relative h-[240px] w-full overflow-hidden bg-[#f3ebd9] sm:h-[310px] lg:h-[365px]"
      >
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply" />

        {/* Plane 2: Hand-cut 4-point bronze paper star flecks drifting at independent parallax depths */}
        <div className="pointer-events-none absolute inset-0 z-10">
          {PAPER_STARS.map((st, idx) => (
            <svg
              key={idx}
              viewBox="0 0 16 16"
              width={st.size}
              height={st.size}
              className="absolute fill-[#a68652]"
              style={{
                left: st.left,
                top: st.top,
                transform: `translate3d(0, calc(var(--night-travel) * ${st.speed}px), 0)`,
                willChange: 'transform',
              }}
            >
              <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
            </svg>
          ))}
        </div>

        {/* Plane 3: Hand-cut 300gsm golden-ochre crescent moon physically RISING above the indigo peaks! */}
        <Image
          src="/art/layer-crescent-moon.webp"
          alt=""
          width={220}
          height={220}
          unoptimized
          className="paper-sky-cutout pointer-events-none absolute right-[12%] top-[7%] z-10 w-[72px] select-none sm:right-[13%] sm:w-[96px] lg:right-[14%] lg:top-[8%] lg:w-[116px]"
          style={{
            transform:
              'translate3d(0, calc((1 - var(--night-p)) * 116px), 0) rotate(calc((1 - var(--night-p)) * -18deg))',
            willChange: 'transform',
          }}
        />

        {/* Plane 4: Uncropped hand-inked twilight indigo mountain peaks extending cleanly behind midnight pines */}
        <Image
          src="/art/layer-night-mountains.webp"
          alt=""
          width={1344}
          height={360}
          unoptimized
          className="paper-plane-shadow pointer-events-none absolute bottom-0 left-1/2 z-20 h-[72%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--night-travel) * -20px), calc((1 - var(--night-p)) * 22px), 0)',
            willChange: 'transform',
          }}
        />

        {/* Plane 5: Uncropped foreground midnight pines (object-top preserves 100% of pine silhouettes!) */}
        <Image
          src="/art/layer-night-pines.webp"
          alt=""
          width={1344}
          height={310}
          unoptimized
          className="paper-shadow-near pointer-events-none absolute -bottom-1 left-1/2 z-30 h-[56%] w-[108%] max-w-none select-none object-cover object-top"
          style={{
            transform:
              'translate3d(calc(-50% + var(--night-travel) * 24px), calc((1 - var(--night-p)) * 34px), 0) scale(calc(1 + (1 - var(--night-p)) * 0.04))',
            transformOrigin: '50% 100%',
            willChange: 'transform',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-12"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,30,46,0) 0%, rgba(17,30,46,0.82) 68%, #111e2e 100%)',
          }}
        />
      </div>

      {/* Direct-on-night-paper monumental editorial close framed beneath the risen moon */}
      <div className="relative -mt-1 overflow-hidden bg-gradient-to-b from-[#111e2e] to-[#0c1724] pb-14 pt-6 sm:pb-16 sm:pt-8">
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-18 mix-blend-multiply"
        />

        <div
          className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12"
          style={{
            transform: 'translate3d(0, calc((1 - var(--night-p)) * 18px), 0)',
            willChange: 'transform',
          }}
        >
          <h2
            id="contact-heading"
            className="font-display max-w-[14ch] text-[clamp(2.35rem,5.4vw,4.45rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#f4ecdc]"
          >
            {journey.contact.heading[lang]}
          </h2>

          <p className="mt-4 max-w-[50ch] text-base leading-[1.68] text-[#cad6e2] sm:text-lg">
            {journey.contact.note[lang]}
          </p>

          {/* Oversized direct editorial mailto + quiet inline copy trigger */}
          <div className="mt-7 flex flex-wrap items-baseline gap-x-7 gap-y-4">
            <a
              href={`mailto:${profile.contact.email}`}
              className="font-display break-all text-[clamp(1.2rem,3vw,2.3rem)] font-bold leading-snug text-[#f0b36a] underline decoration-[#f0b36a]/45 decoration-2 underline-offset-8 transition-colors hover:text-[#fbd093] hover:decoration-[#fbd093]"
            >
              {profile.contact.email}
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-11 items-center gap-2 border-b border-[#cad6e2]/40 pb-1 text-sm font-semibold text-[#dce6f0] transition-colors hover:border-[#f0b36a] hover:text-[#f0b36a]"
            >
              <CopyIcon copied={copied} className="size-4" />
              <span>{copied ? ui.contact.copied[lang] : ui.contact.copy[lang]}</span>
            </button>
          </div>

          {/* Hairline Bottom Colophon (padded cleanly away from fixed bottom-right folio pill) */}
          <div className="mt-12 flex flex-col justify-between gap-6 border-t border-[#f4ecdc]/16 pt-6 sm:flex-row sm:items-center md:pr-44">
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm font-semibold text-[#f4ecdc]">
              <a
                href={profile.contact.cv}
                download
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
                  className="inline-flex min-h-11 items-center gap-1.5 underline decoration-[#f4ecdc]/35 transition-colors hover:text-[#f0b36a]"
                >
                  <span>{ui.contact.linkedin[lang]}</span>
                  <ExternalIcon className="size-3.5" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#a4b7c9]">
              <p className="font-medium">
                {profile.name} · {profile.location[lang]}
              </p>

              <button
                type="button"
                onClick={onBackToSky}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#f4ecdc] transition-colors hover:text-[#f0b36a]"
              >
                <ArrowUpIcon className="size-4" />
                <span>{ui.contact.backToTop[lang]}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
