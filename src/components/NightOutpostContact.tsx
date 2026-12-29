'use client';

import Image from 'next/image';
import { useState, type RefObject } from 'react';
import { journey, profile, ui, type Lang } from '@/content';
import { ArrowUpIcon, CopyIcon, ExternalIcon } from './Icons';

/**
 * Chapter 6 — Direct-to-Sky Starlit Night Outpost Close.
 * Crowned by our hand-inked indigo peaks, midnight pines & crisp cut-paper ochre crescent moon
 * rising out of Chapter 5's cotton sheet, flowing seamlessly into #111e2e night paper.
 * Zero centered CTA box — monumental serif typography and oversized underlined email set
 * directly against the spacious starlit paper sky.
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
      style={{ '--night-p': 1 } as React.CSSProperties}
    >
      {/* Seamless Full-Aspect Hand-Inked Night Outpost Horizon (crescent moon, bronze stars & indigo peaks) */}
      <div className="relative overflow-hidden bg-[#f3ebd9] pt-6 sm:pt-10">
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
        />
        <Image
          src="/art/layer-night-outpost.webp"
          alt=""
          width={1344}
          height={420}
          unoptimized
          className="pointer-events-none relative z-10 block h-auto w-full select-none"
          style={{
            transform: 'translate3d(0, calc((1 - var(--night-p)) * 14px), 0)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Direct-on-night-paper monumental editorial close (zero centered CTA box) */}
      <div className="relative -mt-1 overflow-hidden bg-gradient-to-b from-[#111e2e] to-[#0c1724] pb-16 pt-8 sm:pb-24 sm:pt-12">
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute inset-0 opacity-18 mix-blend-multiply"
        />

        <div
          className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12"
          style={{
            transform: 'translate3d(0, calc((1 - var(--night-p)) * 16px), 0)',
            willChange: 'transform',
          }}
        >
          <h2
            id="contact-heading"
            className="font-display max-w-[14ch] text-[clamp(2.35rem,5.8vw,4.85rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#f4ecdc]"
          >
            {journey.contact.heading[lang]}
          </h2>

          <p className="mt-5 max-w-[50ch] text-base leading-[1.68] text-[#cad6e2] sm:text-lg">
            {journey.contact.note[lang]}
          </p>

          {/* Oversized direct editorial mailto + quiet inline copy trigger */}
          <div className="mt-9 flex flex-wrap items-baseline gap-x-7 gap-y-4">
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
          <div className="mt-16 flex flex-col justify-between gap-6 border-t border-[#f4ecdc]/16 pt-7 sm:flex-row sm:items-center md:pr-44">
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
