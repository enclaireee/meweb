'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { profile, ui, type ChapterId, type Lang } from '@/content';
import { ExternalIcon, MenuIcon } from './Icons';

const CHAPTER_THEMES: Record<
  ChapterId,
  {
    darkBg: boolean;
    paperBg: string;
    restBg: string;
    seamBorder: string;
    trackBg: string;
    chipBg: string;
    cvClass: string;
  }
> = {
  sky: {
    darkBg: false,
    paperBg: 'bg-[#78a6bc]',
    restBg: 'bg-[#78a6bc]',
    seamBorder: 'border-[#12212b]/16',
    trackBg: 'bg-[#12212b]/8',
    chipBg: 'bg-[#f6efe0] shadow-[inset_0_-1.5px_0_#8c5220]',
    cvClass:
      'border-[#8a7357]/38 bg-[#f6efe0] text-[#12212b] shadow-[0_2px_6px_rgba(18,33,43,0.14)] hover:border-[#8c5220] hover:bg-[#fbf5e8]',
  },
  work: {
    darkBg: true,
    paperBg: 'bg-[#1d3438]',
    restBg: 'bg-[#1d3438]',
    seamBorder: 'border-[#f4ecdc]/16',
    trackBg: 'bg-[#f4ecdc]/8',
    chipBg: 'bg-[#284246] shadow-[inset_0_-1.5px_0_#f0b36a]',
    cvClass:
      'border-[#f4ecdc]/22 bg-[#253e43] text-[#f4ecdc] shadow-[0_2px_6px_rgba(4,10,16,0.3)] hover:border-[#f0b36a]/65 hover:bg-[#2d4a50]',
  },
  experience: {
    darkBg: false,
    paperBg: 'bg-[#f4ecdc]',
    restBg: 'bg-[#f4ecdc]',
    seamBorder: 'border-[#12212b]/14',
    trackBg: 'bg-[#12212b]/6',
    chipBg: 'bg-[#faf4e8] shadow-[inset_0_-1.5px_0_#8c5220]',
    cvClass:
      'border-[#8a7357]/38 bg-[#faf4e8] text-[#12212b] shadow-[0_2px_6px_rgba(18,33,43,0.12)] hover:border-[#8c5220] hover:bg-[#fffaf0]',
  },
  leadership: {
    darkBg: true,
    paperBg: 'bg-[#261c29]',
    restBg: 'bg-[#261c29]',
    seamBorder: 'border-[#f4ecdc]/16',
    trackBg: 'bg-[#f4ecdc]/8',
    chipBg: 'bg-[#36283b] shadow-[inset_0_-1.5px_0_#f0b36a]',
    cvClass:
      'border-[#f4ecdc]/22 bg-[#34263a] text-[#f4ecdc] shadow-[0_2px_6px_rgba(8,4,12,0.34)] hover:border-[#f0b36a]/65 hover:bg-[#403047]',
  },
  skills: {
    darkBg: false,
    paperBg: 'bg-[#f3ebd9]',
    restBg: 'bg-[#f3ebd9]',
    seamBorder: 'border-[#12212b]/14',
    trackBg: 'bg-[#12212b]/6',
    chipBg: 'bg-[#faf4e8] shadow-[inset_0_-1.5px_0_#8c5220]',
    cvClass:
      'border-[#8a7357]/38 bg-[#faf4e8] text-[#12212b] shadow-[0_2px_6px_rgba(18,33,43,0.12)] hover:border-[#8c5220] hover:bg-[#fffaf0]',
  },
  contact: {
    darkBg: true,
    paperBg: 'bg-[#111e2e]',
    restBg: 'bg-[#111e2e]',
    seamBorder: 'border-[#f4ecdc]/16',
    trackBg: 'bg-[#f4ecdc]/8',
    chipBg: 'bg-[#1b2d42] shadow-[inset_0_-1.5px_0_#f0b36a]',
    cvClass:
      'border-[#f4ecdc]/22 bg-[#1a2b40] text-[#f4ecdc] shadow-[0_2px_6px_rgba(4,8,16,0.38)] hover:border-[#f0b36a]/65 hover:bg-[#223752]',
  },
};

const NAV_CHAPTERS: ChapterId[] = [
  'work',
  'experience',
  'leadership',
  'skills',
  'contact',
];

/**
 * Compact 300gsm Cut-Paper Proscenium Header.
 *
 * - Hand-torn fibrous paper bottom valance (`header-deckle-mask.webp`) adapting
 *   across all 6 world chapters with a soft cast shadow.
 * - Standalone 3-layer folded origami mountain-and-sun crest logo
 *   (`header-origami-crest.webp`, matched by `/icon.svg`).
 * - Sliding die-cut paper bookmark rail (`header-tab-light/dark.webp`) gliding
 *   smoothly behind hovered, focused, and active chapters.
 * - Compact folded EN / ID flip-tab, dog-eared archival CV slip, and unfolding
 *   hand-torn cotton mobile folio drawer.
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
  const [hoveredChapter, setHoveredChapter] = useState<ChapterId | null>(null);
  const [tabRect, setTabRect] = useState<{ left: number; width: number } | null>(null);

  const navRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Partial<Record<ChapterId, HTMLButtonElement | null>>>({});

  const theme = CHAPTER_THEMES[activeChapter];
  const isDark = theme.darkBg;
  const activeBg = scrolled ? theme.paperBg : theme.restBg;

  const navItems: { id: ChapterId; label: string }[] = NAV_CHAPTERS.map((id) => ({
    id,
    label: ui.nav[id as keyof typeof ui.nav][lang],
  }));

  const targetTabChapter: ChapterId | null =
    hoveredChapter ?? (activeChapter !== 'sky' ? activeChapter : null);

  const syncTabRect = useCallback(() => {
    if (!targetTabChapter || !navRef.current) {
      setTabRect(null);
      return;
    }
    const btn = btnRefs.current[targetTabChapter];
    if (!btn) {
      setTabRect(null);
      return;
    }
    setTabRect({
      left: btn.offsetLeft - 12,
      width: btn.offsetWidth + 24,
    });
  }, [targetTabChapter]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncTabRect);
    const onResize = () => syncTabRect();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [syncTabRect, lang]);

  const handleJump = (id: ChapterId) => {
    setMenuOpen(false);
    setHoveredChapter(null);
    onJump(id);
  };

  const inkPrimary = isDark ? 'text-[#f4ecdc]' : 'text-[#12212b]';
  const inkMuted = isDark
    ? 'text-[#c9d7d5] hover:text-[#f4ecdc]'
    : 'text-[#1a2e39] hover:text-[#12212b]';

  return (
    <header className="header-valance-shadow fixed inset-x-0 top-0 z-40">
      {/* Compact 300gsm fibrous paper valance body */}
      <div
        className={`header-paper-grain relative z-20 transition-colors duration-400 ${activeBg}`}
      >
        <div className="mx-auto flex h-12 max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          {/* Left: Standalone 3-layer folded origami crest logo */}
          <button
            type="button"
            onClick={() => handleJump('sky')}
            aria-label={profile.name}
            className="group inline-flex size-10 shrink-0 items-center justify-center focus-visible:outline-offset-2"
          >
            <Image
              src="/art/header-origami-crest.webp"
              alt=""
              width={112}
              height={112}
              unoptimized
              aria-hidden
              className="size-8 select-none object-contain transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:-rotate-6 group-hover:scale-105 group-active:scale-95"
            />
          </button>

          {/* Center: Sleek chapter rail with sliding die-cut paper bookmark tab */}
          <nav
            ref={navRef}
            aria-label={ui.nav.label[lang]}
            onMouseLeave={() => setHoveredChapter(null)}
            className="relative hidden items-center gap-6 md:flex lg:gap-7"
          >
            {/* Die-cut 300gsm paper bookmark slipping cleanly out of the valance */}
            <div
              aria-hidden
              className="header-tab-glide pointer-events-none absolute -top-1.5 z-0 h-[46px]"
              style={{
                width: tabRect ? `${tabRect.width}px` : '84px',
                opacity: tabRect ? 1 : 0,
                transform: tabRect
                  ? `translate3d(${tabRect.left}px, ${
                      hoveredChapter && hoveredChapter !== activeChapter ? 1 : 3
                    }px, 0)`
                  : 'translate3d(0, -12px, 0)',
                willChange: 'transform, width, opacity',
              }}
            >
              <Image
                src={isDark ? '/art/header-tab-dark.webp' : '/art/header-tab-light.webp'}
                alt=""
                width={240}
                height={88}
                unoptimized
                className="block h-full w-full select-none object-fill"
              />
            </div>

            {navItems.map((item) => {
              const isActive = activeChapter === item.id;
              const isTargeted = targetTabChapter === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    btnRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => handleJump(item.id)}
                  onMouseEnter={() => setHoveredChapter(item.id)}
                  onFocus={() => setHoveredChapter(item.id)}
                  onBlur={() => setHoveredChapter(null)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative z-10 inline-flex h-10 items-center whitespace-nowrap px-1 text-[13.5px] font-semibold tracking-[0.015em] transition-transform duration-200 ${
                    isTargeted ? `${inkPrimary} translate-y-[1px]` : inkMuted
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Compact folded EN/ID flip-tab + dog-eared CV slip + mobile toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              role="group"
              aria-label={ui.nav.language[lang]}
              className={`relative inline-flex h-8 items-center border p-0.5 text-xs tracking-[0.06em] transition-colors ${theme.seamBorder} ${theme.trackBg}`}
            >
              <span
                aria-hidden
                className={`pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 w-[calc(50%-2px)] transition-transform duration-300 ease-out ${theme.chipBg}`}
                style={{
                  transform:
                    lang === 'id' ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 0, 0)',
                }}
              />
              <button
                type="button"
                onClick={() => onSwitchLang('en')}
                aria-pressed={lang === 'en'}
                className={`relative z-10 inline-flex h-full min-w-8 items-center justify-center px-1.5 transition-colors ${
                  lang === 'en' ? `${inkPrimary} font-bold` : `${inkMuted} font-medium`
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onSwitchLang('id')}
                aria-pressed={lang === 'id'}
                className={`relative z-10 inline-flex h-full min-w-8 items-center justify-center px-1.5 transition-colors ${
                  lang === 'id' ? `${inkPrimary} font-bold` : `${inkMuted} font-medium`
                }`}
              >
                ID
              </button>
            </div>

            <a
              href={profile.contact.cv}
              download
              className={`header-cv-slip group hidden h-8 items-center gap-1.5 whitespace-nowrap border px-3 text-[13px] font-semibold sm:inline-flex ${theme.cvClass}`}
            >
              <span>{ui.nav.cv[lang]}</span>
              <ExternalIcon className="size-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={ui.nav.label[lang]}
              className={`inline-flex size-9 items-center justify-center border transition-colors md:hidden ${theme.seamBorder} ${theme.trackBg} ${inkPrimary}`}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </div>

      {/* Delicate hand-torn 300gsm bottom deckle lip + gliding origami scroll thread */}
      <div
        aria-hidden
        className="pointer-events-none relative z-10 -mt-[1px] h-[10px] w-full select-none"
      >
        <div
          className={`header-paper-grain header-deckle-lip h-full w-full transition-colors duration-400 ${activeBg}`}
        />

        {/* Whisper-fine stitched world progress rule + origami paper glider riding --world-p */}
        <div
          className={`absolute inset-x-0 -bottom-[2px] h-[2px] transition-opacity duration-300 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className="h-full w-full origin-left"
            style={{
              backgroundColor: isDark ? 'rgba(240, 179, 106, 0.58)' : 'rgba(140, 82, 32, 0.45)',
              transform: 'scaleX(var(--world-p, 0))',
              willChange: 'transform',
            }}
          />
          <div
            className="absolute -top-[9px] left-0 w-[26px]"
            style={{
              transform: 'translate3d(calc(var(--world-p, 0) * (100vw - 32px)), 0, 0)',
              willChange: 'transform',
            }}
          >
            <Image
              src="/art/header-paper-glider.webp"
              alt=""
              width={84}
              height={56}
              unoptimized
              className="block h-auto w-full drop-shadow-[0_2px_4px_rgba(10,20,26,0.28)]"
            />
          </div>
        </div>
      </div>

      {/* Mobile unfolding archival cotton folio sheet with matching deckle edge */}
      {menuOpen && (
        <div className="header-drawer-unfold relative z-40 -mt-[9px] md:hidden">
          <div className="paper-sheet-cotton border-t border-[#12212b]/14 px-5 pb-5 pt-4">
            <div className="flex flex-col divide-y divide-[#12212b]/12">
              {navItems.map((item) => {
                const isActive = activeChapter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleJump(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className="font-display flex min-h-11 items-center justify-between py-2 text-left text-lg font-bold text-[#12212b]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {isActive && (
                        <span
                          aria-hidden
                          className="inline-block size-2 rotate-45 bg-[#8c5220]"
                        />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <span aria-hidden className="font-sans text-sm text-[#8c5220]">
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            <a
              href={profile.contact.cv}
              download
              className="header-cv-slip mt-4 inline-flex min-h-10 items-center gap-2 border border-[#8a7357]/42 bg-[#faf4e8] px-3.5 py-2 text-sm font-bold text-[#12212b]"
            >
              <span>{ui.nav.cv[lang]}</span>
              <ExternalIcon className="size-3.5 text-[#8c5220]" />
            </a>
          </div>
          <div
            aria-hidden
            className="paper-sheet-cotton header-deckle-lip -mt-[1px] h-[12px] w-full"
          />
        </div>
      )}
    </header>
  );
}
