'use client';

import { useState } from 'react';
import { profile, ui, type ChapterId, type Lang } from '@/content';
import { ExternalIcon, MenuIcon } from './Icons';

const CHAPTER_THEMES: Record<
  ChapterId,
  { darkBg: boolean; scrolledBg: string; borderColor: string }
> = {
  sky: {
    darkBg: false,
    scrolledBg: 'bg-[#78a6bc]/94',
    borderColor: 'border-[#12212b]/14',
  },
  work: {
    darkBg: true,
    scrolledBg: 'bg-[#1d3438]/94',
    borderColor: 'border-[#f4ecdc]/14',
  },
  experience: {
    darkBg: false,
    scrolledBg: 'bg-[#f4ecdc]/94',
    borderColor: 'border-[#12212b]/14',
  },
  leadership: {
    darkBg: true,
    scrolledBg: 'bg-[#261c29]/94',
    borderColor: 'border-[#f4ecdc]/14',
  },
  skills: {
    darkBg: false,
    scrolledBg: 'bg-[#f3ebd9]/94',
    borderColor: 'border-[#12212b]/14',
  },
  contact: {
    darkBg: true,
    scrolledBg: 'bg-[#111e2e]/94',
    borderColor: 'border-[#f4ecdc]/14',
  },
};

/**
 * Edge-aligned whisper-clean editorial top navigation.
 * Adapts seamlessly between dark and light paper ink tones as the continuous
 * 100svh paper world morphs across its six acts, with a subtle 2px GPU-driven
 * paper-ink thread along the bottom hairline and zero corner floating HUD pills.
 */
export function PaperNavBar({
  lang,
  activeChapter,
  scrolled,
  onJump,
  onSwitchLang,
}: {
  lang: Lang;
  activeChapter: ChapterId;
  scrolled: boolean;
  onJump: (id: ChapterId) => void;
  onSwitchLang: (next: Lang) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const theme = CHAPTER_THEMES[activeChapter];
  const isDark = theme.darkBg;

  const navItems: { id: ChapterId; label: string }[] = [
    { id: 'work', label: ui.nav.work[lang] },
    { id: 'experience', label: ui.nav.experience[lang] },
    { id: 'leadership', label: ui.nav.leadership[lang] },
    { id: 'skills', label: ui.nav.skills[lang] },
    { id: 'contact', label: ui.nav.contact[lang] },
  ];

  const handleJump = (id: ChapterId) => {
    setMenuOpen(false);
    onJump(id);
  };

  const inkPrimary = isDark ? 'text-[#f4ecdc]' : 'text-[#12212b]';
  const inkMuted = isDark
    ? 'text-[#c9d7d5] hover:text-[#f4ecdc]'
    : 'text-[#233742] hover:text-[#12212b]';
  const activeBar = isDark ? 'bg-[#f0b36a]' : 'bg-[#8c5220]';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? `${theme.scrolledBg} border-b ${theme.borderColor}`
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-2 sm:px-8 lg:px-12">
        {/* Left: Quiet editorial wordmark */}
        <button
          type="button"
          onClick={() => handleJump('sky')}
          aria-label={profile.name}
          className={`font-display inline-flex min-h-11 items-center gap-3 whitespace-nowrap text-base font-bold tracking-[0.04em] transition-colors sm:text-lg ${inkPrimary}`}
        >
          <span>MFZ</span>
          <span
            aria-hidden
            className={`hidden h-3.5 w-px lg:inline-block ${
              isDark ? 'bg-[#f4ecdc]/28' : 'bg-[#12212b]/28'
            }`}
          />
          <span
            className={`hidden font-sans text-xs font-medium tracking-[0.02em] lg:inline ${
              isDark ? 'text-[#bed0cd]' : 'text-[#1f333e]'
            }`}
          >
            {profile.location[lang]}
          </span>
        </button>

        {/* Center-Right: Five hairline editorial chapter links (desktop) */}
        <nav
          aria-label={ui.nav.label[lang]}
          className="hidden items-center gap-5 md:flex lg:gap-8"
        >
          {navItems.map((item) => {
            const isActive = activeChapter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold tracking-[0.01em] transition-colors ${
                  isActive ? inkPrimary : inkMuted
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-2 h-[2px] ${activeBar}`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Far Right: Clean EN / ID toggle + CV link + Mobile drawer toggle */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div
            role="group"
            aria-label={ui.nav.language[lang]}
            className="inline-flex items-center text-xs tracking-wider"
          >
            <button
              type="button"
              onClick={() => onSwitchLang('en')}
              aria-pressed={lang === 'en'}
              className={`inline-flex min-h-11 min-w-8 items-center justify-center transition-colors ${
                lang === 'en'
                  ? `${inkPrimary} font-bold underline decoration-2`
                  : `${inkMuted} font-medium`
              }`}
            >
              EN
            </button>
            <span
              aria-hidden
              className={isDark ? 'text-[#f4ecdc]/40' : 'text-[#12212b]/40'}
            >
              /
            </span>
            <button
              type="button"
              onClick={() => onSwitchLang('id')}
              aria-pressed={lang === 'id'}
              className={`inline-flex min-h-11 min-w-8 items-center justify-center transition-colors ${
                lang === 'id'
                  ? `${inkPrimary} font-bold underline decoration-2`
                  : `${inkMuted} font-medium`
              }`}
            >
              ID
            </button>
          </div>

          <a
            href={profile.contact.cv}
            download
            className={`hidden min-h-11 items-center gap-1.5 whitespace-nowrap text-sm font-semibold underline decoration-1 transition-colors sm:inline-flex ${inkPrimary} ${
              isDark
                ? 'decoration-[#f0b36a]/65 hover:text-[#f0b36a]'
                : 'decoration-[#12212b]/45 hover:text-[#8c5220]'
            }`}
          >
            <span>{ui.nav.cv[lang]}</span>
            <ExternalIcon className="size-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={ui.nav.label[lang]}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center md:hidden ${inkPrimary}`}
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      {/* Whisper-thin continuous scroll thread integrated cleanly along header bottom edge */}
      <div
        aria-hidden
        className={`pointer-events-none h-[2px] w-full origin-left transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`h-full w-full origin-left ${activeBar}`}
          style={{
            transform: 'scaleX(var(--world-p, 0))',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Clean archival cotton mobile drop sheet */}
      {menuOpen && (
        <div className="paper-sheet-cotton border-y border-[#12212b]/18 px-5 py-5 md:hidden">
          <div className="flex flex-col divide-y divide-[#12212b]/12">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className="font-display flex min-h-12 items-center justify-between py-2 text-left text-xl font-bold text-[#12212b]"
              >
                <span>{item.label}</span>
                <span aria-hidden className="font-sans text-sm text-[#8c5220]">
                  →
                </span>
              </button>
            ))}
          </div>
          <a
            href={profile.contact.cv}
            download
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#12212b] underline decoration-[#8c5220]"
          >
            <span>{ui.nav.cv[lang]}</span>
            <ExternalIcon className="size-3.5" />
          </a>
        </div>
      )}
    </header>
  );
}
