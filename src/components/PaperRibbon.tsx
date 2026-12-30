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
    seamBorder: 'border-[#12212b]/18',
    trackBg: 'bg-[#12212b]/10',
    chipBg: 'bg-[#f6efe0] shadow-[inset_0_-2px_0_#8c5220]',
    cvClass:
      'border-[#8a7357]/42 bg-[#f6efe0] text-[#12212b] shadow-[0_3px_8px_rgba(18,33,43,0.16)] hover:border-[#8c5220] hover:bg-[#fbf5e8]',
  },
  work: {
    darkBg: true,
    paperBg: 'bg-[#1d3438]',
    restBg: 'bg-[#1d3438]',
    seamBorder: 'border-[#f4ecdc]/18',
    trackBg: 'bg-[#f4ecdc]/10',
    chipBg: 'bg-[#284246] shadow-[inset_0_-2px_0_#f0b36a]',
    cvClass:
      'border-[#f4ecdc]/24 bg-[#263f44] text-[#f4ecdc] shadow-[0_3px_8px_rgba(4,10,16,0.35)] hover:border-[#f0b36a]/65 hover:bg-[#2e4c52]',
  },
  experience: {
    darkBg: false,
    paperBg: 'bg-[#f4ecdc]',
    restBg: 'bg-[#f4ecdc]',
    seamBorder: 'border-[#12212b]/16',
    trackBg: 'bg-[#12212b]/8',
    chipBg: 'bg-[#faf4e8] shadow-[inset_0_-2px_0_#8c5220]',
    cvClass:
      'border-[#8a7357]/42 bg-[#faf4e8] text-[#12212b] shadow-[0_3px_8px_rgba(18,33,43,0.14)] hover:border-[#8c5220] hover:bg-[#fffaf0]',
  },
  leadership: {
    darkBg: true,
    paperBg: 'bg-[#261c29]',
    restBg: 'bg-[#261c29]',
    seamBorder: 'border-[#f4ecdc]/18',
    trackBg: 'bg-[#f4ecdc]/10',
    chipBg: 'bg-[#36283b] shadow-[inset_0_-2px_0_#f0b36a]',
    cvClass:
      'border-[#f4ecdc]/24 bg-[#34263a] text-[#f4ecdc] shadow-[0_3px_8px_rgba(8,4,12,0.4)] hover:border-[#f0b36a]/65 hover:bg-[#403047]',
  },
  skills: {
    darkBg: false,
    paperBg: 'bg-[#f3ebd9]',
    restBg: 'bg-[#f3ebd9]',
    seamBorder: 'border-[#12212b]/16',
    trackBg: 'bg-[#12212b]/8',
    chipBg: 'bg-[#faf4e8] shadow-[inset_0_-2px_0_#8c5220]',
    cvClass:
      'border-[#8a7357]/42 bg-[#faf4e8] text-[#12212b] shadow-[0_3px_8px_rgba(18,33,43,0.14)] hover:border-[#8c5220] hover:bg-[#fffaf0]',
  },
  contact: {
    darkBg: true,
    paperBg: 'bg-[#111e2e]',
    restBg: 'bg-[#111e2e]',
    seamBorder: 'border-[#f4ecdc]/18',
    trackBg: 'bg-[#f4ecdc]/10',
    chipBg: 'bg-[#1b2d42] shadow-[inset_0_-2px_0_#f0b36a]',
    cvClass:
      'border-[#f4ecdc]/24 bg-[#1a2b40] text-[#f4ecdc] shadow-[0_3px_8px_rgba(4,8,16,0.44)] hover:border-[#f0b36a]/65 hover:bg-[#223752]',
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
 * Tactile 300gsm Cut-Paper Proscenium Header.
 *
 * Features five bespoke pure-code papercraft assets (`art/generators/headerCrafts.mjs`):
 *  - Hand-torn fibrous paper bottom deckle valance (`header-deckle-mask.webp`) casting
 *    an organic shadow onto the active diorama chapter below.
 *  - 3-layer folded origami mountain-and-sun crest (`header-origami-crest.webp`) beside
 *    the `MFZ` monogram that lifts and tilts on hover.
 *  - Bookbinder's sliding die-cut paper bookmark tab (`header-tab-light/dark.webp`)
 *    that drops out of the header rail and glides horizontally across hovered & active chapters.
 *  - Folded paper EN / ID flip-tab + dog-eared archival CV paper slip.
 *  - Perforated stitch scroll thread with a miniature folded origami paper glider
 *    (`header-paper-glider.webp`) flying across `--world-p` and banking with `--scroll-v`.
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
      left: btn.offsetLeft - 14,
      width: btn.offsetWidth + 28,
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
  const threadFill = isDark ? 'bg-[#f0b36a]' : 'bg-[#8c5220]';

  return (
    <header className="header-valance-shadow fixed inset-x-0 top-0 z-40">
      {/* Main 300gsm fibrous paper valance body */}
      <div
        className={`header-paper-grain relative z-20 transition-colors duration-400 ${activeBg}`}
      >
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-1.5 sm:px-8 lg:px-12">
          {/* Left: Folded 3-layer origami crest + crisp MFZ monogram */}
          <button
            type="button"
            onClick={() => handleJump('sky')}
            aria-label={profile.name}
            className={`group font-display inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap text-base font-bold tracking-[0.04em] transition-colors sm:text-lg ${inkPrimary}`}
          >
            <span className="relative inline-flex size-8 shrink-0 items-center justify-center transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:-rotate-6 group-hover:scale-105 group-active:scale-95">
              <Image
                src="/art/header-origami-crest.webp"
                alt=""
                width={112}
                height={112}
                unoptimized
                aria-hidden
                className="size-8 select-none object-contain"
              />
            </span>
            <span>MFZ</span>
          </button>

          {/* Center: Bookbinder's archival chapter rail with sliding die-cut paper bookmark tab */}
          <nav
            ref={navRef}
            aria-label={ui.nav.label[lang]}
            onMouseLeave={() => setHoveredChapter(null)}
            className="relative hidden items-center gap-6 md:flex lg:gap-8"
          >
            {/* Physical die-cut 300gsm paper bookmark slipping down from the top rail */}
            <div
              aria-hidden
              className="header-tab-glide pointer-events-none absolute -top-2 z-0 h-[56px]"
              style={{
                width: tabRect ? `${tabRect.width}px` : '96px',
                opacity: tabRect ? 1 : 0,
                transform: tabRect
                  ? `translate3d(${tabRect.left}px, ${
                      hoveredChapter && hoveredChapter !== activeChapter ? 1 : 4
                    }px, 0)`
                  : 'translate3d(0, -14px, 0)',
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
                  className={`relative z-10 inline-flex min-h-11 items-center whitespace-nowrap px-1 text-sm font-semibold tracking-[0.01em] transition-transform duration-200 ${
                    isTargeted ? `${inkPrimary} translate-y-[1px]` : inkMuted
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Tactile folded EN/ID flip-tab + dog-eared archival CV slip + mobile fold button */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Folded card-stock EN / ID toggle with sliding paper backing */}
            <div
              role="group"
              aria-label={ui.nav.language[lang]}
              className={`relative inline-flex items-center border p-0.5 text-xs tracking-wider transition-colors ${theme.seamBorder} ${theme.trackBg}`}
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
                className={`relative z-10 inline-flex min-h-10 min-w-9 items-center justify-center px-2 transition-colors ${
                  lang === 'en' ? `${inkPrimary} font-bold` : `${inkMuted} font-medium`
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onSwitchLang('id')}
                aria-pressed={lang === 'id'}
                className={`relative z-10 inline-flex min-h-10 min-w-9 items-center justify-center px-2 transition-colors ${
                  lang === 'id' ? `${inkPrimary} font-bold` : `${inkMuted} font-medium`
                }`}
              >
                ID
              </button>
            </div>

            {/* Dog-eared archival CV paper slip */}
            <a
              href={profile.contact.cv}
              download
              className={`header-cv-slip group hidden min-h-10 items-center gap-1.5 whitespace-nowrap border px-3.5 py-2 text-sm font-semibold sm:inline-flex ${theme.cvClass}`}
            >
              <span>{ui.nav.cv[lang]}</span>
              <ExternalIcon className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>

            {/* Mobile tactile paper-card menu trigger */}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={ui.nav.label[lang]}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center border transition-colors md:hidden ${theme.seamBorder} ${theme.trackBg} ${inkPrimary}`}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </div>

      {/* Hand-torn fibrous 300gsm bottom deckle lip */}
      <div
        aria-hidden
        className="pointer-events-none relative z-10 -mt-[1px] h-[14px] w-full select-none"
      >
        <div
          className={`header-paper-grain header-deckle-lip h-full w-full transition-colors duration-400 ${activeBg}`}
        />
      </div>

      {/* Elevated perforated paper-fold stitch thread & flying origami glider riding along --world-p */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-[13px] z-30 select-none transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`h-px w-full border-t border-dashed ${
            isDark ? 'border-[#f4ecdc]/24' : 'border-[#12212b]/22'
          }`}
        />
        <div
          className={`-mt-px h-[2px] w-full origin-left ${threadFill}`}
          style={{
            transform: 'scaleX(var(--world-p, 0))',
            willChange: 'transform',
          }}
        />
        <div
          className="absolute left-0 top-0 w-[30px]"
          style={{
            transform:
              'translate3d(calc(var(--world-p, 0) * (100vw - 34px)), -46%, 0) rotate(calc(var(--scroll-v, 0) * 10deg))',
            willChange: 'transform',
          }}
        >
          <Image
            src="/art/header-paper-glider.webp"
            alt=""
            width={84}
            height={56}
            unoptimized
            className="block h-auto w-full select-none"
          />
        </div>
      </div>

      {/* Mobile unfolding archival cotton folio sheet crowned by a matching torn deckle bottom edge */}
      {menuOpen && (
        <div className="header-drawer-unfold relative z-40 -mt-[13px] md:hidden">
          <div className="paper-sheet-cotton border-t border-[#12212b]/14 px-5 pb-6 pt-5">
            <div className="flex flex-col divide-y divide-[#12212b]/12">
              {navItems.map((item) => {
                const isActive = activeChapter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleJump(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className="font-display flex min-h-12 items-center justify-between py-2.5 text-left text-xl font-bold text-[#12212b]"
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
              className="header-cv-slip mt-5 inline-flex min-h-11 items-center gap-2 border border-[#8a7357]/45 bg-[#faf4e8] px-4 py-2 text-sm font-bold text-[#12212b]"
            >
              <span>{ui.nav.cv[lang]}</span>
              <ExternalIcon className="size-3.5 text-[#8c5220]" />
            </a>
          </div>
          <div
            aria-hidden
            className="paper-sheet-cotton header-deckle-lip -mt-[1px] h-[15px] w-full"
          />
        </div>
      )}
    </header>
  );
}
