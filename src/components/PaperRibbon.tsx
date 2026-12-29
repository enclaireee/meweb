'use client';

import { useState } from 'react';
import { CHAPTERS, profile, ui, type ChapterId, type Lang } from '@/content';
import { ExternalIcon, MenuIcon } from './Icons';

const CHAPTER_THEMES: Record<
  ChapterId,
  { darkBg: boolean; scrolledBg: string; borderColor: string }
> = {
  sky: {
    darkBg: false,
    scrolledBg: 'bg-[#7eaac0]/98',
    borderColor: 'border-[#12212b]/14',
  },
  work: {
    darkBg: true,
    scrolledBg: 'bg-[#1f363a]/98',
    borderColor: 'border-[#f4ecdc]/14',
  },
  experience: {
    darkBg: false,
    scrolledBg: 'bg-[#f4ecdc]/98',
    borderColor: 'border-[#12212b]/14',
  },
  leadership: {
    darkBg: true,
    scrolledBg: 'bg-[#261c29]/98',
    borderColor: 'border-[#f4ecdc]/14',
  },
  skills: {
    darkBg: false,
    scrolledBg: 'bg-[#f3ebd9]/98',
    borderColor: 'border-[#12212b]/14',
  },
  contact: {
    darkBg: true,
    scrolledBg: 'bg-[#111e2e]/98',
    borderColor: 'border-[#f4ecdc]/14',
  },
};

/**
 * Edge-aligned whisper-clean editorial top navigation.
 * Zero floating boxes or swallowtail ribbon clutter — adapts seamlessly between dark
 * and light paper ink tones as the visitor travels down through the 6 paper strata.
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
          : 'bg-transparent border-b border-transparent'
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

        {/* Center-Right: Hairline editorial chapter links (desktop) */}
        <nav
          aria-label={ui.nav.label[lang]}
          className="hidden items-center gap-6 md:flex lg:gap-9"
        >
          {navItems.map((item) => {
            const isActive = activeChapter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className={`relative inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium tracking-[0.01em] transition-colors ${
                  isActive ? `${inkPrimary} font-semibold` : inkMuted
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
                <span aria-hidden className="text-sm font-sans text-[#8c5220]">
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

/**
 * Quiet floating bottom-right editorial chapter folio index (`01 / 06 · Sky`).
 * Replaces the cluttered 6-box right rail so full-bleed cut-paper horizons breathe
 * completely unobscured while preserving instant random-access chapter navigation.
 */
export function ElevationRail({
  lang,
  activeChapter,
  scrollFraction,
  onJump,
}: {
  lang: Lang;
  activeChapter: ChapterId;
  scrollFraction: number;
  onJump: (id: ChapterId) => void;
}) {
  const [open, setOpen] = useState(false);

  const currentIdx = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.id === activeChapter),
  );
  const current = CHAPTERS[currentIdx] ?? CHAPTERS[0]!;
  const isDark = CHAPTER_THEMES[activeChapter].darkBg;
  const pct = Math.round(Math.min(100, Math.max(4, scrollFraction * 100)));

  return (
    <aside
      aria-label={ui.nav.railLabel[lang]}
      className="fixed bottom-5 right-5 z-30 hidden flex-col items-end gap-2 md:flex"
    >
      {open && (
        <div
          className={`w-52 border p-2 transition-opacity ${
            isDark
              ? 'border-[#f4ecdc]/22 bg-[#16272e] text-[#f4ecdc]'
              : 'border-[#12212b]/20 bg-[#f7f0e2] text-[#12212b]'
          }`}
        >
          <div className="flex flex-col">
            {CHAPTERS.map((ch, idx) => {
              const active = ch.id === activeChapter;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onJump(ch.id);
                  }}
                  aria-current={active ? 'location' : undefined}
                  className={`flex min-h-10 items-center justify-between px-3 text-left text-xs font-semibold transition-colors ${
                    active
                      ? isDark
                        ? 'bg-[#f0b36a] text-[#12212b]'
                        : 'bg-[#12212b] text-[#f4ecdc]'
                      : isDark
                        ? 'text-[#dce6e4] hover:bg-[#f4ecdc]/10'
                        : 'text-[#243742] hover:bg-[#12212b]/8'
                  }`}
                >
                  <span>{ch.section[lang]}</span>
                  <span className="tabular-nums opacity-75">0{idx + 1}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`group flex min-h-10 items-center gap-3 border px-3.5 py-2 text-xs font-semibold tracking-[0.04em] transition-colors ${
          isDark
            ? 'border-[#f4ecdc]/24 bg-[#16272e]/95 text-[#f4ecdc] hover:border-[#f0b36a]'
            : 'border-[#12212b]/22 bg-[#f7f0e2]/95 text-[#12212b] hover:border-[#8c5220]'
        }`}
      >
        <span className="tabular-nums font-bold">
          0{currentIdx + 1} / 0{CHAPTERS.length}
        </span>
        <span
          aria-hidden
          className={`h-3 w-px ${isDark ? 'bg-[#f4ecdc]/25' : 'bg-[#12212b]/25'}`}
        />
        <span>{current.shortLabel[lang]}</span>
        <span
          aria-hidden
          className={`relative ml-1 block h-1 w-10 overflow-hidden ${
            isDark ? 'bg-[#f4ecdc]/18' : 'bg-[#12212b]/18'
          }`}
        >
          <span
            className={`block h-full transition-[width] duration-150 ${
              isDark ? 'bg-[#f0b36a]' : 'bg-[#8c5220]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </span>
      </button>
    </aside>
  );
}
