'use client';

import type { Lang, RoleEntry } from '@/content';
import { ui } from '@/content';

/**
 * Diegetic Weathered Timber & Paper Waystone Signpost (Scene 3 — Windmill Terraces).
 *
 * Planted physically into each floating meadow terrace. Displays crisp scannable
 * role info directly on the wooden signboard and unfolds a full Field Dispatch
 * Folio on click — replacing the old top/bottom webpage plinth bars.
 */
export function WaystoneSignpost({
  role,
  lang,
  active,
  interactive,
  tiltDeg = 0,
  onInspect,
}: {
  role: RoleEntry;
  lang: Lang;
  active: boolean;
  interactive: boolean;
  tiltDeg?: number;
  onInspect: () => void;
}) {
  const orgText = typeof role.org === 'string' ? role.org : role.org[lang];

  return (
    <div className="relative flex flex-col items-center">
      <button
        type="button"
        tabIndex={interactive ? 0 : -1}
        onClick={onInspect}
        aria-label={`${role.title[lang]} — ${orgText}`}
        className={`group relative w-[268px] text-left transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c4f1d] sm:w-[292px] ${
          active ? 'scale-100' : 'scale-[0.94] opacity-86 hover:scale-[0.98] hover:opacity-100'
        }`}
        style={{
          transform: `rotate(${tiltDeg}deg)`,
        }}
      >
        {/* Cut-paper wooden signboard with brass nail heads */}
        <div
          className={`paper-surface-cream relative border px-4 py-3.5 transition-transform duration-300 group-hover:-translate-y-1 ${
            active
              ? 'border-[#8c4f1d] shadow-[0_14px_26px_rgba(32,24,14,0.28)]'
              : 'border-[#8a7357]/70 shadow-[0_10px_18px_rgba(32,24,14,0.2)]'
          }`}
        >
          {/* Twin brass nail heads pinning the archival paper plaque onto the wooden board */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2 top-2 size-1.5 rounded-full bg-[#a87439]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-2 size-1.5 rounded-full bg-[#a87439]"
          />

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="tabular-nums text-[11px] font-bold tracking-[0.02em] text-[#8c4f1d]">
              {role.period[lang]}
            </span>
            {role.current && (
              <span className="border border-[#386b52]/40 bg-[#e6f0e8] px-1.5 py-0.5 text-[10px] font-bold text-[#27543e]">
                {ui.projects.now[lang]}
              </span>
            )}
          </div>

          <h3 className="font-display mt-1.5 text-[16.5px] font-bold leading-snug text-[#12212b]">
            {role.title[lang]}
          </h3>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#534232]">{orgText}</p>
          <p className="mt-2 line-clamp-2 text-[13px] leading-[1.52] text-[#223540]">
            {role.summary[lang]}
          </p>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#12212b]/12 pt-2">
            <span className="truncate text-[11px] font-medium text-[#4e5f66]">
              {role.tags && role.tags.length > 0 ? role.tags.slice(0, 3).join(' · ') : orgText}
            </span>
            <span className="shrink-0 text-[11.5px] font-bold text-[#8c4f1d] group-hover:underline">
              {ui.projects.inspect[lang]} →
            </span>
          </div>
        </div>
      </button>

      {/* Cut-paper wooden signpost stake planted into the floating grass terrace */}
      <div
        aria-hidden="true"
        className="h-10 w-3 border-x border-[#261c14] bg-gradient-to-r from-[#b58755] via-[#8c633b] to-[#694828] shadow-[0_6px_10px_rgba(24,18,12,0.28)]"
      />
    </div>
  );
}
