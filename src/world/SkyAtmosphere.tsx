'use client';

/**
 * Unified Continuous Ghibli Coastal Day-to-Night Sky Atmosphere.
 *
 * Lives permanently behind all 6 Floating Paper Archipelago scenes in desktop
 * 2.5D stage mode so the sky, sun altitude, warm twilight horizon bloom,
 * pinhole starfield, and drifting cotton motes transition continuously from
 * bright summer cerulean to starlit indigo with zero abrupt background cuts.
 */

const SKY_STARS = [
  { x: 11, y: 14, r: 2.2, delay: '0s' },
  { x: 22, y: 26, r: 1.5, delay: '-1.3s' },
  { x: 31, y: 11, r: 2.4, delay: '-2.6s' },
  { x: 42, y: 22, r: 1.6, delay: '-0.8s' },
  { x: 54, y: 15, r: 2.0, delay: '-3.1s' },
  { x: 65, y: 28, r: 1.5, delay: '-1.9s' },
  { x: 74, y: 12, r: 2.5, delay: '-2.2s' },
  { x: 84, y: 21, r: 1.8, delay: '-0.4s' },
  { x: 91, y: 14, r: 1.6, delay: '-3.8s' },
  { x: 17, y: 39, r: 1.4, delay: '-2.9s' },
  { x: 48, y: 34, r: 1.5, delay: '-1.1s' },
  { x: 79, y: 36, r: 1.8, delay: '-0.6s' },
] as const;

const ATMOSPHERE_MOTES = [
  { left: '9%', top: '28%', size: 4, dur: '11s', delay: '0s' },
  { left: '21%', top: '62%', size: 3, dur: '14s', delay: '-3.2s' },
  { left: '36%', top: '44%', size: 3.5, dur: '12.5s', delay: '-6.1s' },
  { left: '53%', top: '24%', size: 4.5, dur: '15s', delay: '-1.8s' },
  { left: '67%', top: '56%', size: 3, dur: '13s', delay: '-4.9s' },
  { left: '81%', top: '34%', size: 4, dur: '11.5s', delay: '-7.4s' },
  { left: '91%', top: '66%', size: 3.5, dur: '14.5s', delay: '-2.5s' },
] as const;

export function SkyAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, var(--sky-top, #639cbe) 0%, var(--sky-mid, #89b9cf) 54%, var(--sky-bottom, #d7e6e4) 100%)',
      }}
    >
      {/* Subtle 300gsm fibrous cotton tooth across the living sky */}
      <div className="paper-grain absolute inset-0 opacity-32 mix-blend-multiply" />

      {/* Warm rosy-apricot sunset horizon glow blooming during afternoon -> twilight */}
      <div
        className="absolute inset-x-0 bottom-0 h-[58%]"
        style={{
          opacity: 'var(--dusk-glow, 0)',
          background:
            'radial-gradient(110% 85% at 50% 100%, rgba(242, 168, 96, 0.48) 0%, rgba(196, 98, 92, 0.22) 48%, rgba(69, 46, 74, 0) 80%)',
          willChange: 'opacity',
        }}
      />

      {/* Sunlit Cut-Paper Marigold Sun & Rotating Brass Drafting Halo descending across day cycle */}
      <div
        className="absolute right-[13%] top-[10%] size-[156px] xl:size-[182px]"
        style={{
          opacity: 'var(--sun-op, 1)',
          transform:
            'translate3d(calc(var(--world-t, 0) * -28vw + var(--ptr-x, 0) * 14px), calc(var(--sun-descent, 0) * 56vh + var(--ptr-y, 0) * -8px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <svg viewBox="0 0 220 220" fill="none" className="h-full w-full overflow-visible">
          <g className="arch-halo-spin" style={{ transformOrigin: '110px 110px' }}>
            <circle
              cx="110"
              cy="110"
              r="96"
              stroke="#fff8e4"
              strokeOpacity="0.34"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <circle
              cx="110"
              cy="110"
              r="82"
              stroke="#f5c65c"
              strokeOpacity="0.3"
              strokeWidth="0.9"
              strokeDasharray="2 10"
            />
            {Array.from({ length: 16 }).map((_, i) => {
              const rad = (i * 22.5 * Math.PI) / 180;
              const r1 = i % 2 === 0 ? 74 : 79;
              const r2 = i % 2 === 0 ? 92 : 87;
              return (
                <line
                  key={i}
                  x1={(110 + Math.cos(rad) * r1).toFixed(1)}
                  y1={(110 + Math.sin(rad) * r1).toFixed(1)}
                  x2={(110 + Math.cos(rad) * r2).toFixed(1)}
                  y2={(110 + Math.sin(rad) * r2).toFixed(1)}
                  stroke="#fff5d4"
                  strokeOpacity="0.45"
                  strokeWidth={i % 2 === 0 ? '1.3' : '0.85'}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
          {/* 300gsm Sunlit Marigold Disc */}
          <circle
            cx="110"
            cy="110"
            r="48"
            fill="#f7c85c"
            stroke="#fff7de"
            strokeWidth="2"
            filter="drop-shadow(0 8px 18px rgba(178, 108, 36, 0.28))"
          />
          <circle cx="110" cy="110" r="41" fill="none" stroke="#d88f3a" strokeOpacity="0.45" strokeWidth="1" />
        </svg>
      </div>

      {/* Hand-Punched Brass Pinhole Starfield + Constellation Hairlines emerging at night */}
      <div
        className="absolute inset-0"
        style={{
          opacity: 'var(--star-op, 0)',
          transform: 'translate3d(calc(var(--ptr-x, 0) * -6px), calc(var(--ptr-y, 0) * -4px), 0)',
          willChange: 'transform, opacity',
        }}
      >
        <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMin slice" fill="none" className="h-full w-full">
          {/* Delicate engraved constellation hairlines */}
          <path
            d="M110 78 L220 146 L310 62 L420 123 M540 84 L650 156 L740 67 L840 118"
            stroke="#f4d8a0"
            strokeOpacity="0.16"
            strokeWidth="0.9"
            strokeDasharray="3 6"
          />
          {SKY_STARS.map((s, idx) => (
            <g key={idx}>
              <circle
                cx={s.x * 10}
                cy={s.y * 5.6}
                r={s.r * 2.6}
                fill="#f8d488"
                fillOpacity="0.16"
                className="arch-star-twinkle"
                style={{ animationDelay: s.delay }}
              />
              <circle
                cx={s.x * 10}
                cy={s.y * 5.6}
                r={s.r}
                fill="#fff6dc"
                className="arch-star-twinkle"
                style={{ animationDelay: s.delay }}
              />
            </g>
          ))}
          {/* Periodic delicate shooting paper star high in upper open starfield */}
          <line
            x1="280"
            y1="42"
            x2="332"
            y2="64"
            stroke="#fff6da"
            strokeWidth="1.35"
            strokeLinecap="round"
            className="arch-shooting-star"
          />
        </svg>
      </div>

      {/* Gently drifting airborne sunlit cotton motes / twilight fireflies */}
      <div className="absolute inset-0">
        {ATMOSPHERE_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="arch-mote-drift absolute rounded-full"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              backgroundColor: 'rgba(255, 245, 214, 0.72)',
              boxShadow: '0 0 8px rgba(247, 200, 96, 0.45)',
              animationDuration: m.dur,
              animationDelay: m.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
