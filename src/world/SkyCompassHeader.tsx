'use client';

import { profile, ui, type ChapterId, type Lang } from '@/content';
import { DownloadIcon } from '@/components/Icons';

const COMPASS_WAYPOINTS: {
  id: ChapterId;
  bearing: string;
  island: Record<Lang, string>;
  role: Record<Lang, string>;
}[] = [
  {
    id: 'sky',
    bearing: '00°',
    island: { en: 'Cloud Quay', id: 'Dermaga Awan' },
    role: { en: 'Overview', id: 'Ikhtisar' },
  },
  {
    id: 'work',
    bearing: '60°',
    island: { en: 'Conservatory', id: 'Konservatori' },
    role: ui.nav.work,
  },
  {
    id: 'experience',
    bearing: '120°',
    island: { en: 'Windmill Terraces', id: 'Teras Kincir' },
    role: ui.nav.experience,
  },
  {
    id: 'leadership',
    bearing: '180°',
    island: { en: 'Lantern Bridge', id: 'Jembatan Lentera' },
    role: ui.nav.leadership,
  },
  {
    id: 'skills',
    bearing: '240°',
    island: { en: 'Scriptorium', id: 'Skriptorium' },
    role: ui.nav.skills,
  },
  {
    id: 'contact',
    bearing: '300°',
    island: { en: 'Observatory Spire', id: 'Menara Observatorium' },
    role: ui.nav.contact,
  },
];

/**
 * Whisper-Minimal Diegetic Top Sky-Compass Header.
 *
 * Replaces traditional heavy navbar chrome with a cartographer's brass-and-ink
 * horizon compass: gliding degree scale, clickable island bearings (clearly
 * named for fast navigation), EN/ID toggle, and a compact CV slip.
 * Adapts smoothly between sunlit charcoal ink and twilight/night archival cream.
 */
export function SkyCompassHeader({
  lang,
  activeChapter,
  darkTone,
  onJump,
  onSwitchLang,
}: {
  lang: Lang;
  activeChapter: ChapterId;
  darkTone: boolean;
  onJump: (id: ChapterId) => void;
  onSwitchLang: (next: Lang) => void;
}) {
  const activeMeta =
    COMPASS_WAYPOINTS.find((w) => w.id === activeChapter) ?? COMPASS_WAYPOINTS[0]!;

  const inkPrimary = darkTone ? 'text-[#f6efe0]' : 'text-[#12212b]';
  const inkMuted = darkTone
    ? 'text-[#c9d6dc] hover:text-[#fff9ee]'
    : 'text-[#1e3440]/80 hover:text-[#12212b]';
  const accent = darkTone ? 'text-[#f3ba63]' : 'text-[#8c4f1d]';
  const tickStroke = darkTone ? 'rgba(246,239,224,0.34)' : 'rgba(18,33,43,0.3)';
  const ruleLine = darkTone ? 'border-[#f6efe0]/16' : 'border-[#12212b]/16';

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        darkTone
          ? 'bg-[#0e1a29]/72 backdrop-blur-md md:bg-transparent md:backdrop-blur-none'
          : 'bg-[#eef4f6]/74 backdrop-blur-md md:bg-transparent md:backdrop-blur-none'
      }`}
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        backgroundImage: darkTone
          ? 'linear-gradient(180deg, rgba(12,20,34,0.52) 0%, rgba(12,20,34,0.16) 72%, rgba(12,20,34,0) 100%)'
          : 'linear-gradient(180deg, rgba(246,239,224,0.48) 0%, rgba(246,239,224,0.14) 72%, rgba(246,239,224,0) 100%)',
      }}
    >
      <div className="pointer-events-auto mx-auto flex h-12 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-7 lg:px-10">
        {/* Left: Handcrafted Origami Compass Rose Emblem -> Cloud Quay */}
        <button
          type="button"
          onClick={() => onJump('sky')}
          aria-label={profile.name}
          title={`${profile.name} — ${COMPASS_WAYPOINTS[0]!.island[lang]}`}
          className={`group inline-flex min-h-10 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 ${inkPrimary}`}
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="size-7 shrink-0 transition-transform duration-300 ease-out group-hover:rotate-12 group-hover:scale-105"
          >
            <circle
              cx="16"
              cy="16"
              r="13.5"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.15"
              strokeDasharray="2 3"
            />
            <path
              d="M16 3 L19.2 12.8 L29 16 L19.2 19.2 L16 29 L12.8 19.2 L3 16 L12.8 12.8 Z"
              fill={darkTone ? '#f3ba63' : '#f6efe0'}
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="16" r="2.2" fill={darkTone ? '#142235' : '#8c4f1d'} />
          </svg>
          <span className="font-display hidden whitespace-nowrap text-[13.5px] font-bold tracking-[-0.015em] xl:inline">
            Fatih Zamzami
          </span>
        </button>

        {/* Center: Diegetic Horizon Sky-Compass Scale (Desktop & Tablet md+) */}
        <nav
          aria-label={ui.nav.label[lang]}
          className="relative hidden flex-col items-center md:flex"
        >
          {/* Living engraved compass tick tape gliding subtly with --world-p */}
          <div className="relative h-2.5 w-[410px] overflow-hidden lg:w-[490px]" aria-hidden="true">
            <div
              className="flex h-full w-[200%] items-end"
              style={{
                transform: 'translate3d(calc(var(--world-p, 0) * -28%), 0, 0)',
                willChange: 'transform',
              }}
            >
              <svg viewBox="0 0 800 14" preserveAspectRatio="none" className="h-full w-full">
                {Array.from({ length: 81 }).map((_, idx) => {
                  const x = idx * 10;
                  const major = idx % 8 === 0;
                  const mid = idx % 4 === 0;
                  const y1 = major ? 1 : mid ? 5 : 8;
                  return (
                    <line
                      key={idx}
                      x1={x}
                      y1={y1}
                      x2={x}
                      y2={13}
                      stroke={tickStroke}
                      strokeWidth={major ? '1.35' : '0.9'}
                    />
                  );
                })}
              </svg>
            </div>
            {/* Fixed center brass compass needle pointer */}
            <span
              className={`absolute left-1/2 top-0 -translate-x-1/2 border-x-[4px] border-t-[5px] border-x-transparent ${
                darkTone ? 'border-t-[#f3ba63]' : 'border-t-[#8c4f1d]'
              }`}
            />
          </div>

          {/* Clickable Island Bearings */}
          <div className={`flex items-center gap-4 border-t pt-0.5 lg:gap-6 ${ruleLine}`}>
            {COMPASS_WAYPOINTS.map((wp) => {
              const isActive = activeChapter === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onJump(wp.id)}
                  title={`${wp.bearing} · ${wp.island[lang]} — ${wp.role[lang]}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`group relative inline-flex min-h-8 items-center gap-1 whitespace-nowrap px-0.5 text-[12.5px] font-semibold tracking-[0.015em] transition-colors ${
                    isActive ? accent : inkMuted
                  }`}
                >
                  <span className="tabular-nums hidden text-[10px] opacity-60 xl:inline">
                    {wp.bearing}
                  </span>
                  <span>{wp.role[lang]}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-[1.75px] ${
                        darkTone ? 'bg-[#f3ba63]' : 'bg-[#8c4f1d]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile Center: Compact Live Island Bearing Pill */}
        <div className={`flex items-center gap-1.5 text-xs font-semibold md:hidden ${inkPrimary}`}>
          <span className={`tabular-nums text-[10.5px] font-bold ${accent}`}>
            {activeMeta.bearing}
          </span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="truncate max-w-[130px]">{activeMeta.island[lang]}</span>
        </div>

        {/* Right: Minimal EN/ID Ink Toggle + Tactile Brass-Bordered CV Slip */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
          <div
            role="group"
            aria-label={ui.nav.language[lang]}
            className={`inline-flex items-center border px-1 py-0.5 text-[11.5px] font-bold tracking-[0.04em] ${
              darkTone
                ? 'border-[#f6efe0]/24 bg-[#101c2d]/45'
                : 'border-[#12212b]/22 bg-[#f6efe0]/65'
            }`}
          >
            {(['en', 'id'] as const).map((code) => {
              const selected = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSwitchLang(code)}
                  aria-pressed={selected}
                  className={`min-h-7 min-w-7 px-1.5 transition-colors ${
                    selected
                      ? darkTone
                        ? 'bg-[#f3ba63] text-[#12212b]'
                        : 'bg-[#12212b] text-[#f6efe0]'
                      : inkMuted
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>

          <a
            href={profile.contact.cv}
            download
            className={`inline-flex min-h-8 items-center gap-1.5 border px-2.5 py-1 text-[12px] font-bold tracking-[0.02em] transition-colors ${
              darkTone
                ? 'border-[#f3ba63]/55 bg-[#152438]/72 text-[#f6efe0] hover:border-[#f3ba63] hover:text-[#f3ba63]'
                : 'border-[#8c4f1d]/45 bg-[#f6efe0]/92 text-[#12212b] hover:border-[#8c4f1d] hover:text-[#8c4f1d]'
            }`}
          >
            <DownloadIcon className="size-3.5" />
            <span>{ui.nav.cvShort[lang]}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
