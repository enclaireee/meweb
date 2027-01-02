'use client';

import type { Lang, RoleEntry } from '@/content';
import { ui } from '@/content';

/**
 * Diegetic Pleated Washi Lantern & Hanging Calligraphed Slip (Scene 4).
 *
 * Swings physically on an independent damped pendulum driven by `--scroll-v`
 * and gentle twilight breeze. Clicking the lantern/slip unfolds its full
 * Twilight Scroll Folio.
 */
export function PleatedLanternObject({
  role,
  lang,
  active,
  interactive,
  swaySign = 1,
  breezeDur = '5.6s',
  breezeDelay = '0s',
  cordHeight = 46,
  onInspect,
}: {
  role: RoleEntry;
  lang: Lang;
  active: boolean;
  interactive: boolean;
  swaySign?: 1 | -1;
  breezeDur?: string;
  breezeDelay?: string;
  cordHeight?: number;
  onInspect: () => void;
}) {
  const orgText = typeof role.org === 'string' ? role.org : role.org[lang];

  return (
    <div
      className="relative flex flex-col items-center"
      style={{
        transformOrigin: '50% 0%',
        transform: `rotate(calc(var(--scroll-v, 0) * ${swaySign * 7}deg))`,
        willChange: 'transform',
      }}
    >
      <div
        className="arch-lantern-pendulum flex flex-col items-center"
        style={{
          transformOrigin: '50% 0%',
          animationDuration: breezeDur,
          animationDelay: breezeDelay,
        }}
      >
        {/* Hanging hemp cord from the twilight bridge cable */}
        <span
          aria-hidden="true"
          className="block w-[1.5px] bg-gradient-to-b from-[#d89c6a]/75 to-[#f3c379]"
          style={{ height: `${cordHeight}px` }}
        />

        <button
          type="button"
          tabIndex={interactive ? 0 : -1}
          onClick={onInspect}
          aria-label={`${role.title[lang]} — ${orgText}`}
          className={`group relative flex flex-col items-center text-left transition-transform duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3ba63] ${
            active ? 'scale-100' : 'scale-[0.94] opacity-85 hover:scale-[0.98] hover:opacity-100'
          }`}
        >
          {/* Glowing Pleated Washi Lantern SVG */}
          <div className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-4 rounded-full transition-opacity duration-500 ${
                active ? 'opacity-90' : 'opacity-45 group-hover:opacity-80'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(247, 198, 108, 0.52) 0%, rgba(230, 134, 72, 0.16) 52%, rgba(230, 134, 72, 0) 76%)',
              }}
            />
            <svg
              viewBox="0 0 72 86"
              fill="none"
              aria-hidden="true"
              className="relative h-[68px] w-[58px] drop-shadow-[0_8px_14px_rgba(14,6,18,0.48)] transition-transform duration-300 group-hover:-translate-y-0.5"
            >
              {/* Top & bottom lacquer wooden caps */}
              <rect x="22" y="4" width="28" height="7" rx="2" fill="#2d1b2d" stroke="#f0b66c" strokeWidth="1" />
              <rect x="24" y="72" width="24" height="6" rx="2" fill="#2d1b2d" stroke="#f0b66c" strokeWidth="1" />
              {/* Pleated glowing paper lantern globe */}
              <ellipse
                cx="36"
                cy="42"
                rx="25"
                ry="30"
                fill={active ? '#fbd88f' : '#e8b36b'}
                stroke="#321e2f"
                strokeWidth="1.5"
              />
              {/* Inner candle core glow */}
              <ellipse cx="36" cy="42" rx="14" ry="20" fill="#fff6d4" fillOpacity="0.65" />
              {/* Pleated horizontal bamboo ribs */}
              {[24, 34, 44, 54, 63].map((ry) => (
                <path
                  key={ry}
                  d={`M14 ${ry} Q36 ${ry + 4} 58 ${ry}`}
                  stroke="#9c542a"
                  strokeOpacity="0.45"
                  strokeWidth="1.05"
                />
              ))}
              {/* Brass hanging tassel ring */}
              <circle cx="36" cy="81" r="3" stroke="#f0b66c" strokeWidth="1.3" />
            </svg>
          </div>

          {/* Short twine connecting lantern bottom to paper slip */}
          <span aria-hidden="true" className="block h-3 w-[1.5px] bg-[#f0b66c]/75" />

          {/* Dangling Tactile Washi Paper Slip (Diegetic Plaque) */}
          <div
            className={`paper-surface-cream relative w-[235px] border px-4 py-3.5 transition-all duration-300 group-hover:-translate-y-1 sm:w-[252px] ${
              active
                ? 'border-[#d69648] shadow-[0_14px_26px_rgba(10,5,16,0.48)]'
                : 'border-[#8a7357]/60 shadow-[0_10px_18px_rgba(10,5,16,0.34)]'
            }`}
          >
            {/* Brass eyelet pin at top center of slip */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1.5 size-1.5 -translate-x-1/2 rounded-full bg-[#b57c3a]"
            />
            <p className="tabular-nums pt-1 text-[11px] font-bold tracking-[0.02em] text-[#8c4f1d]">
              {role.period[lang]}
              {role.badge ? ` · ${role.badge[lang]}` : ''}
            </p>
            <h3 className="font-display mt-1 text-[16px] font-bold leading-snug text-[#12212b]">
              {role.title[lang]}
            </h3>
            <p className="mt-0.5 text-[12.5px] font-semibold text-[#3d4f58]">{orgText}</p>
            <p className="mt-2 line-clamp-2 text-[12.5px] leading-[1.5] text-[#283c47]">
              {role.summary[lang]}
            </p>
            <span className="mt-2.5 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#8c4f1d] group-hover:underline">
              {ui.projects.inspect[lang]} →
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
