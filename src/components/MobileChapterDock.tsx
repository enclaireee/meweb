'use client';

import { ui, type ChapterId, type Lang } from '@/content';
import {
  DockLanternIcon,
  DockNightIcon,
  DockSwatchesIcon,
  DockValleyIcon,
  DockWorkIcon,
} from './Icons';

type DockChapterId = Exclude<ChapterId, 'sky'>;

const DOCK_ITEMS: {
  id: DockChapterId;
  Icon: typeof DockWorkIcon;
}[] = [
  { id: 'work', Icon: DockWorkIcon },
  { id: 'experience', Icon: DockValleyIcon },
  { id: 'leadership', Icon: DockLanternIcon },
  { id: 'skills', Icon: DockSwatchesIcon },
  { id: 'contact', Icon: DockNightIcon },
];

const DOCK_THEMES: Record<
  ChapterId,
  {
    bg: string;
    activeText: string;
    idleText: string;
    activeTabBg: string;
    accentBar: string;
    border: string;
  }
> = {
  sky: {
    bg: 'bg-[#f4ecdc]',
    activeText: 'text-[#12212b]',
    idleText: 'text-[#2c3f49]',
    activeTabBg: 'bg-[#e6d8be]/75',
    accentBar: 'bg-[#8c5220]',
    border: 'border-[#12212b]/12',
  },
  work: {
    bg: 'bg-[#192e32]',
    activeText: 'text-[#f0b36a]',
    idleText: 'text-[#bed0cd]',
    activeTabBg: 'bg-[#264146]/80',
    accentBar: 'bg-[#f0b36a]',
    border: 'border-[#f4ecdc]/14',
  },
  experience: {
    bg: 'bg-[#f4ecdc]',
    activeText: 'text-[#8c5220]',
    idleText: 'text-[#2c3f49]',
    activeTabBg: 'bg-[#e6d8be]/75',
    accentBar: 'bg-[#8c5220]',
    border: 'border-[#12212b]/12',
  },
  leadership: {
    bg: 'bg-[#211824]',
    activeText: 'text-[#f0b36a]',
    idleText: 'text-[#d9c4b0]',
    activeTabBg: 'bg-[#34263b]/80',
    accentBar: 'bg-[#f0b36a]',
    border: 'border-[#f4ecdc]/14',
  },
  skills: {
    bg: 'bg-[#f3ebd9]',
    activeText: 'text-[#8c5220]',
    idleText: 'text-[#2c3f49]',
    activeTabBg: 'bg-[#e2d2b6]/75',
    accentBar: 'bg-[#8c5220]',
    border: 'border-[#12212b]/12',
  },
  contact: {
    bg: 'bg-[#0e1a28]',
    activeText: 'text-[#f0b36a]',
    idleText: 'text-[#b5c7d8]',
    activeTabBg: 'bg-[#1a2c42]/80',
    accentBar: 'bg-[#f0b36a]',
    border: 'border-[#f4ecdc]/14',
  },
};

/**
 * Mobile-First Cut-Paper Thumb Dock (`< 768px`).
 *
 * Replaces the top-right mobile hamburger drawer with a one-thumb bottom
 * chapter rail crafted from the same 300gsm textured paper stocks as the world:
 * - Hand-torn upward deckle edge casting a soft paper elevation shadow
 * - Adaptive 6-chapter paper ground & ink contrast (WCAG AA+)
 * - Sliding warm ochre / apricot-gold bookmark indicator
 * - Respects iOS / Android `env(safe-area-inset-bottom)` home indicator
 */
export function MobileChapterDock({
  lang,
  activeChapter,
  onJump,
}: {
  lang: Lang;
  activeChapter: ChapterId;
  onJump: (id: ChapterId) => void;
}) {
  const theme = DOCK_THEMES[activeChapter];
  const activeIdx = DOCK_ITEMS.findIndex((item) => item.id === activeChapter);

  return (
    <nav
      aria-label={ui.nav.railLabel[lang]}
      className="mobile-dock-shadow fixed inset-x-0 bottom-0 z-40 md:hidden"
    >
      {/* Upward-facing hand-torn 300gsm deckle lip crowning the thumb dock */}
      <div
        aria-hidden
        className="pointer-events-none relative -mb-[1px] h-[9px] w-full select-none"
      >
        <div
          className={`header-paper-grain header-deckle-lip h-full w-full rotate-180 transition-colors duration-400 ${theme.bg}`}
        />
      </div>

      {/* Tactile 300gsm fibrous paper rail body with safe-area bottom inset */}
      <div
        className={`header-paper-grain relative border-t transition-colors duration-400 ${theme.bg} ${theme.border}`}
        style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
      >
        <div className="relative mx-auto grid max-w-lg grid-cols-5 px-1.5 pt-1">
          {/* Sliding active folded-paper bookmark backing */}
          {activeIdx >= 0 && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-1 left-1.5 w-[calc((100%-12px)/5)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
              }}
            >
              <div
                className={`relative mx-0.5 h-full transition-colors duration-300 ${theme.activeTabBg}`}
              >
                <span
                  className={`absolute inset-x-2.5 top-0 h-[2px] transition-colors duration-300 ${theme.accentBar}`}
                />
              </div>
            </div>
          )}

          {DOCK_ITEMS.map(({ id, Icon }) => {
            const isActive = activeChapter === id;
            const fullLabel = ui.nav[id][lang];
            const shortLabel = ui.nav.dockShort[id][lang];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onJump(id)}
                aria-label={fullLabel}
                aria-current={isActive ? 'location' : undefined}
                className={`relative z-10 flex min-h-[52px] flex-col items-center justify-center gap-1 px-0.5 py-1.5 transition-transform duration-150 active:scale-95 ${
                  isActive ? theme.activeText : theme.idleText
                }`}
              >
                <Icon
                  className={`size-[18px] transition-transform duration-200 ${
                    isActive ? '-translate-y-0.5 scale-105' : ''
                  }`}
                />
                <span
                  className={`max-w-full truncate text-[10.5px] leading-none tracking-[0.005em] ${
                    isActive ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
