'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';

/**
 * Lightweight Pure-Code Inline SVG Kinetic Accents (Part 2 of the Hybrid Pipeline).
 *
 * Layered delicately over the baked 2x-supersampled 300gsm cut-paper planes to add
 * tactile physical life across every act — flapping origami swallows, rotating sun
 * drafting halos, soaring paper gliders, sunlit cotton motes, cavern woodland ferns,
 * blind-embossed archival compass watermarks, canyon mist ribbons, SCADA tower beacons,
 * twilight swallows & lantern ember halos, papermaker crop marks, moon astrolabe rings,
 * twinkling brass-pinhole stars, and periodic shooting paper comets.
 *
 * Every motion is pure GPU transform/opacity and halts cleanly under
 * `prefers-reduced-motion: reduce`.
 */

export function OrigamiFlockSvg({ className = '' }: { className?: string }) {
  const birds = [
    { x: 58, y: 120, scale: 1.0, rot: -12, delay: '0s' },
    { x: 162, y: 58, scale: 0.88, rot: -7, delay: '-1.1s' },
    { x: 244, y: 98, scale: 0.68, rot: -14, delay: '-2.3s' },
  ];

  return (
    <svg
      viewBox="0 0 300 165"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible select-none ${className}`}
    >
      {birds.map((b, idx) => (
        <g key={idx} transform={`translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.scale})`}>
          <g className="paper-bird-glide" style={{ animationDelay: b.delay }}>
            {/* Far folded parchment wing */}
            <path
              className="paper-bird-wing-far"
              style={{ animationDelay: b.delay }}
              d="M-4 -2 L14 -26 L22 -6 Z"
              fill="#dfd0b4"
              stroke="#243038"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Sunlit folded cotton body */}
            <path
              d="M-28 6 L8 -5 L30 -9 L10 5 L-14 11 Z"
              fill="#f8f1e2"
              stroke="#243038"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Near sunlit wing with subtle breathing flap */}
            <path
              className="paper-bird-wing-near"
              style={{ animationDelay: b.delay }}
              d="M-8 1 L-2 -23 L15 -2 Z"
              fill="#fffaf0"
              stroke="#243038"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Warm ochre origami beak fold */}
            <path
              d="M22 -7.5 L32 -9.5 L23 -4 Z"
              fill="#d89b49"
              stroke="#243038"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

/**
 * Slow-rotating architectural sunburst drafting ring tucked behind Act 1's marigold sun.
 */
export function SunburstHaloSvg({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <g className="paper-sun-halo-spin" style={{ transformOrigin: '130px 130px' }}>
        <circle
          cx="130"
          cy="130"
          r="98"
          stroke="#fff6dd"
          strokeOpacity="0.34"
          strokeWidth="1"
          strokeDasharray="4 7"
        />
        <circle
          cx="130"
          cy="130"
          r="116"
          stroke="#f3c155"
          strokeOpacity="0.28"
          strokeWidth="0.9"
          strokeDasharray="2 10"
        />
        {ticks.map((deg, idx) => {
          const longTick = idx % 3 === 0;
          const r1 = longTick ? 86 : 92;
          const r2 = longTick ? 108 : 102;
          const rad = (deg * Math.PI) / 180;
          const x1 = 130 + Math.cos(rad) * r1;
          const y1 = 130 + Math.sin(rad) * r1;
          const x2 = 130 + Math.cos(rad) * r2;
          const y2 = 130 + Math.sin(rad) * r2;
          return (
            <line
              key={deg}
              x1={x1.toFixed(1)}
              y1={y1.toFixed(1)}
              x2={x2.toFixed(1)}
              y2={y2.toFixed(1)}
              stroke={longTick ? '#fff4d2' : '#f3c155'}
              strokeOpacity={longTick ? '0.45' : '0.32'}
              strokeWidth={longTick ? '1.35' : '0.9'}
              strokeLinecap="round"
            />
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Miniature hand-folded origami paper glider soaring above a stitched flight trail
 * in the open sunlit sky of Act 1.
 */
export function PaperGliderFlightSvg({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none relative select-none ${className}`}>
      <svg viewBox="0 0 210 92" fill="none" className="block h-auto w-full overflow-visible">
        <path
          d="M 8 76 C 48 72, 76 42, 118 38 C 142 36, 154 24, 172 18"
          stroke="#f8f2e4"
          strokeOpacity="0.52"
          strokeWidth="1.25"
          strokeDasharray="3.5 5.5"
          strokeLinecap="round"
        />
        <circle cx="8" cy="76" r="2.2" fill="#f8f2e4" fillOpacity="0.5" />
      </svg>
      <div className="paper-glider-soar absolute right-0 top-0 w-[44px]">
        <Image
          src="/art/header-paper-glider.webp"
          alt=""
          width={84}
          height={56}
          unoptimized
          className="block h-auto w-full drop-shadow-[0_4px_6px_rgba(18,33,43,0.24)]"
        />
      </div>
    </div>
  );
}

/**
 * Subtle folded-paper diamond & chevron scroll cue resting at Act 1's lower clearing.
 */
export function ScrollFoldCueSvg({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex flex-col items-center gap-1.5 select-none ${className}`}
    >
      <span className="block h-6 w-px bg-gradient-to-b from-transparent via-[#f8f2e4]/65 to-[#f8f2e4]" />
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className="paper-scroll-cue size-6 drop-shadow-[0_3px_6px_rgba(10,20,26,0.35)]"
      >
        <path
          d="M14 2 L24 14 L14 26 L4 14 Z"
          fill="#f6efe0"
          fillOpacity="0.92"
          stroke="#1b3135"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 12.5 L14 16.5 L17.5 12.5"
          stroke="#8c5220"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

type MoteVariant = 'sunlit' | 'cavern' | 'dusk' | 'night';

const MOTE_PRESETS: Record<
  MoteVariant,
  readonly {
    left: string;
    top: string;
    size: number;
    dx: string;
    dy: string;
    dur: string;
    delay: string;
    diamond?: boolean;
  }[]
> = {
  sunlit: [
    { left: '14%', top: '34%', size: 4, dx: '26px', dy: '-38px', dur: '10.5s', delay: '-1.2s' },
    { left: '28%', top: '52%', size: 5, dx: '34px', dy: '-44px', dur: '12.2s', delay: '-4.8s', diamond: true },
    { left: '44%', top: '26%', size: 3.5, dx: '22px', dy: '-32px', dur: '9.8s', delay: '-2.6s' },
    { left: '66%', top: '42%', size: 4.5, dx: '-24px', dy: '-46px', dur: '11.4s', delay: '-6.5s', diamond: true },
    { left: '78%', top: '30%', size: 3.5, dx: '20px', dy: '-34px', dur: '10.1s', delay: '-3.1s' },
    { left: '53%', top: '56%', size: 4, dx: '28px', dy: '-40px', dur: '13s', delay: '-7.8s' },
  ],
  cavern: [
    { left: '11%', top: '28%', size: 4.5, dx: '18px', dy: '-54px', dur: '11.5s', delay: '-1.4s' },
    { left: '17%', top: '68%', size: 5.5, dx: '24px', dy: '-62px', dur: '13.2s', delay: '-5.2s', diamond: true },
    { left: '24%', top: '44%', size: 3.5, dx: '-14px', dy: '-44px', dur: '10.4s', delay: '-3.0s' },
    { left: '76%', top: '32%', size: 4, dx: '-20px', dy: '-52px', dur: '12.1s', delay: '-6.1s' },
    { left: '84%', top: '62%', size: 5, dx: '-18px', dy: '-58px', dur: '10.8s', delay: '-2.3s', diamond: true },
    { left: '90%', top: '38%', size: 3.5, dx: '-12px', dy: '-48px', dur: '14s', delay: '-8.4s' },
  ],
  dusk: [
    { left: '12%', top: '76%', size: 4.5, dx: '22px', dy: '-88px', dur: '11.2s', delay: '-1.8s' },
    { left: '23%', top: '82%', size: 5.5, dx: '16px', dy: '-96px', dur: '13.4s', delay: '-6.2s', diamond: true },
    { left: '37%', top: '86%', size: 3.5, dx: '-18px', dy: '-78px', dur: '10.2s', delay: '-3.5s' },
    { left: '63%', top: '84%', size: 4, dx: '20px', dy: '-84px', dur: '12.5s', delay: '-7.9s' },
    { left: '77%', top: '79%', size: 5, dx: '-16px', dy: '-92px', dur: '11.8s', delay: '-2.4s', diamond: true },
    { left: '88%', top: '74%', size: 4, dx: '-22px', dy: '-82px', dur: '10.6s', delay: '-5.0s' },
  ],
  night: [
    { left: '15%', top: '74%', size: 4.5, dx: '18px', dy: '-74px', dur: '12.4s', delay: '-2.1s' },
    { left: '27%', top: '80%', size: 3.5, dx: '14px', dy: '-66px', dur: '10.8s', delay: '-5.4s', diamond: true },
    { left: '43%', top: '84%', size: 4, dx: '-16px', dy: '-70px', dur: '13.6s', delay: '-8.2s' },
    { left: '58%', top: '82%', size: 3.5, dx: '20px', dy: '-68px', dur: '11.4s', delay: '-3.3s' },
    { left: '73%', top: '78%', size: 4.5, dx: '-14px', dy: '-76px', dur: '12.8s', delay: '-6.7s', diamond: true },
    { left: '86%', top: '72%', size: 4, dx: '-18px', dy: '-64px', dur: '10.2s', delay: '-1.2s' },
  ],
};

const MOTE_COLORS: Record<MoteVariant, { fill: string; glow: string }> = {
  sunlit: { fill: '#fff8e3', glow: '0 0 8px rgba(255, 245, 210, 0.55)' },
  cavern: { fill: '#f3c168', glow: '0 0 10px rgba(240, 179, 106, 0.55)' },
  dusk: { fill: '#f7c46c', glow: '0 0 12px rgba(240, 169, 92, 0.65)' },
  night: { fill: '#f5d284', glow: '0 0 12px rgba(245, 210, 132, 0.62)' },
};

/**
 * Floating hand-punched paper motes & warm fireflies tuned per act palette.
 */
export function PaperMotesField({
  variant,
  className = '',
}: {
  variant: MoteVariant;
  className?: string;
}) {
  const items = MOTE_PRESETS[variant];
  const palette = MOTE_COLORS[variant];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {items.map((m, idx) => (
        <span
          key={idx}
          className="paper-mote-float absolute block"
          style={
            {
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              backgroundColor: palette.fill,
              borderRadius: m.diamond ? '1px' : '9999px',
              boxShadow: palette.glow,
              rotate: m.diamond ? '45deg' : undefined,
              '--mote-dx': m.dx,
              '--mote-dy': m.dy,
              '--mote-dur': m.dur,
              animationDelay: m.delay,
              willChange: 'transform, opacity',
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Swaying cut-paper woodland fern sprigs & brass gallery pinheads tucked cleanly
 * into the lower outer corners of Act 2's Hollow Exhibition Chamber.
 */
export function CavernBotanicalCornerSvg({
  side,
  className = '',
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  const flip = side === 'right';
  return (
    <svg
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      {/* Back pale-sage fern frond */}
      <g
        className="paper-fern-sway"
        style={{
          transformOrigin: '16px 212px',
          animationDelay: flip ? '-3.2s' : '-0.8s',
          animationDuration: '8.4s',
        }}
      >
        <path
          d="M16 212 Q36 146 86 92"
          stroke="#497371"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {[
          [28, 182, -26],
          [38, 160, -20],
          [50, 138, -14],
          [64, 118, -8],
          [76, 102, -4],
        ].map(([x, y, ang], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
            <path
              d="M0 0 Q-16 -10 -24 -4 Q-12 6 0 2 Z"
              fill="#3c6463"
              stroke="#122428"
              strokeWidth="1"
            />
            <path
              d="M0 0 Q18 -10 26 -2 Q12 6 0 2 Z"
              fill="#4e7a78"
              stroke="#122428"
              strokeWidth="1"
            />
          </g>
        ))}
      </g>

      {/* Foreground deeper pine botanical sprig with sunlit edge */}
      <g
        className="paper-fern-sway"
        style={{
          transformOrigin: '12px 216px',
          animationDelay: flip ? '-1.4s' : '-4.1s',
          animationDuration: '6.8s',
        }}
      >
        <path
          d="M12 216 Q62 172 128 148"
          stroke="#729d98"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {[
          [34, 198, 22],
          [58, 182, 26],
          [82, 168, 30],
          [106, 157, 34],
        ].map(([x, y, ang], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
            <path
              d="M0 0 Q-14 -12 -22 -4 Q-10 6 0 2 Z"
              fill="#28484b"
              stroke="#0f1e22"
              strokeWidth="1.1"
            />
            <path
              d="M0 0 Q16 -12 24 -3 Q12 6 0 2 Z"
              fill="#345a5c"
              stroke="#0f1e22"
              strokeWidth="1.1"
            />
          </g>
        ))}
      </g>

      {/* Tiny brass gallery pin anchoring corner */}
      <circle cx="24" cy="196" r="4.5" fill="#d9a157" stroke="#182b2f" strokeWidth="1.2" />
      <circle cx="22.8" cy="194.8" r="1.4" fill="#fff2cf" />
    </svg>
  );
}

/**
 * Blind-embossed architectural topographic contours, drafting compass rose, and a
 * miniature folded origami crane pin nestled into Act 3A's archival cotton margin.
 */
export function AboutCraftWatermarkSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 420"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Blind-embossed concentric topographic elevation rings */}
      <g stroke="#8a7357" strokeOpacity="0.18" strokeWidth="1">
        <path d="M210 38 C288 42, 368 106, 376 196 C384 282, 316 364, 224 378 C134 390, 56 320, 48 228 C40 132, 122 34, 210 38 Z" />
        <path
          d="M214 78 C272 82, 330 132, 334 198 C338 264, 286 326, 218 334 C150 342, 92 288, 86 220 C80 150, 146 74, 214 78 Z"
          strokeDasharray="4 6"
        />
        <path d="M212 118 C252 122, 290 158, 294 202 C298 248, 260 288, 216 294 C170 300, 130 264, 126 218 C122 170, 166 114, 212 118 Z" />
      </g>

      {/* Slow-turning brass drafting compass dial */}
      <g
        className="paper-astrolabe-spin"
        style={{ transformOrigin: '210px 210px' }}
        stroke="#8c5220"
        strokeOpacity="0.22"
      >
        <circle cx="210" cy="210" r="142" strokeWidth="0.9" strokeDasharray="2 9" />
        <line x1="210" y1="54" x2="210" y2="74" strokeWidth="1.2" />
        <line x1="210" y1="346" x2="210" y2="366" strokeWidth="1.2" />
        <line x1="54" y1="210" x2="74" y2="210" strokeWidth="1.2" />
        <line x1="346" y1="210" x2="366" y2="210" strokeWidth="1.2" />
      </g>

      {/* Delicate 4-point compass needle & pressed origami crane motif */}
      <g transform="translate(210 210)">
        <path
          d="M0 -44 L8 -8 L44 0 L8 8 L0 44 L-8 8 L-44 0 L-8 -8 Z"
          fill="#e2d2b6"
          fillOpacity="0.52"
          stroke="#8c5220"
          strokeOpacity="0.34"
          strokeWidth="1"
        />
        <circle cx="0" cy="0" r="5" fill="#f4ecdc" stroke="#8c5220" strokeOpacity="0.55" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="1.8" fill="#8c5220" fillOpacity="0.65" />
      </g>
    </svg>
  );
}

/**
 * Drifting translucent vellum mist ribbons sliding lazily between sunlit canyon ridges in Act 3B.
 */
export function ValleyAtmosphereSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 240"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <g className="paper-mist-drift">
        <path
          d="M-60 128 Q180 94 420 122 T900 112 T1500 126 L1500 164 Q1180 146 900 156 T380 160 T-60 152 Z"
          fill="#f6efe0"
          fillOpacity="0.22"
        />
      </g>
      <g className="paper-mist-drift" style={{ animationDelay: '-5.8s', animationDuration: '16.5s' }}>
        <path
          d="M-40 168 Q260 146 560 172 T1120 162 T1480 176 L1480 206 Q1160 192 840 202 T280 200 T-40 192 Z"
          fill="#fbf5e8"
          fillOpacity="0.18"
        />
      </g>
    </svg>
  );
}

/**
 * Whisper-subtle SCADA telemetry pulses traveling along curved high-voltage
 * catenary lines + pulsing warm ochre tower beacons in Act 3B (Experience Valley PGAS station).
 */
export function ScadaCatenaryPulseSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1344 530"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <path id="scada-line-1" d="M -20 148 Q 145 190 282 178 Q 345 216 403 224" />
        <path id="scada-line-2" d="M -20 198 Q 145 240 282 222 Q 345 256 403 258" />
      </defs>

      {/* Pulsing telemetry beacon rings atop PGAS transmission pylons */}
      <g>
        <circle
          cx="282"
          cy="178"
          r="5"
          stroke="#f0b36a"
          strokeWidth="1.4"
          className="paper-scada-beacon"
        />
        <circle cx="282" cy="178" r="2.6" fill="#fff4d2" />

        <circle
          cx="403"
          cy="224"
          r="4.5"
          stroke="#f0b36a"
          strokeWidth="1.25"
          className="paper-scada-beacon"
          style={{ animationDelay: '-1.6s' }}
        />
        <circle cx="403" cy="224" r="2.2" fill="#fff4d2" />
      </g>

      {/* Travelling telemetry signal packets */}
      <circle r="3.6" fill="#f0b36a" className="paper-scada-pulse">
        <animateMotion dur="5.2s" repeatCount="indefinite" rotate="auto">
          <mpath href="#scada-line-1" />
        </animateMotion>
      </circle>
      <circle r="2.6" fill="#fff6d8" className="paper-scada-pulse">
        <animateMotion dur="6.8s" begin="-2.4s" repeatCount="indefinite" rotate="auto">
          <mpath href="#scada-line-2" />
        </animateMotion>
      </circle>
      <circle r="2.2" fill="#f3c155" fillOpacity="0.85" className="paper-scada-pulse">
        <animateMotion dur="5.2s" begin="-2.6s" repeatCount="indefinite" rotate="auto">
          <mpath href="#scada-line-1" />
        </animateMotion>
      </circle>
    </svg>
  );
}

/**
 * Delicate gilded silk catenary cords suspending the flanking pleated washi
 * lanterns beneath the carved dusk veranda eaves.
 */
export function DuskLanternCordSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M 18 42 Q 112 82 214 58"
        stroke="#d8a768"
        strokeOpacity="0.52"
        strokeWidth="1.25"
      />
      <path
        d="M 1226 58 Q 1328 82 1422 42"
        stroke="#d8a768"
        strokeOpacity="0.52"
        strokeWidth="1.25"
      />
      {/* Tiny brass bead knots along flanking cords */}
      <circle cx="65" cy="59" r="2.4" fill="#f0b36a" fillOpacity="0.7" />
      <circle cx="165" cy="69" r="2.4" fill="#f0b36a" fillOpacity="0.7" />
      <circle cx="1275" cy="69" r="2.4" fill="#f0b36a" fillOpacity="0.7" />
      <circle cx="1375" cy="59" r="2.4" fill="#f0b36a" fillOpacity="0.7" />
    </svg>
  );
}

/**
 * Distant twilight origami swallow silhouettes gliding slowly across Act 4's sinking sunset disc.
 */
export function DuskSwallowSilhouetteSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 100"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none overflow-visible select-none ${className}`}
    >
      <g className="paper-dusk-swallow">
        <path
          d="M52 54 L66 44 L76 48 L64 53 Z"
          fill="#26192b"
          fillOpacity="0.82"
        />
        <path
          d="M64 51 L58 37 L70 47 Z"
          fill="#35243b"
          fillOpacity="0.85"
          className="paper-bird-wing-near"
          style={{ transformOrigin: '64px 51px' }}
        />
      </g>
      <g className="paper-dusk-swallow" style={{ animationDelay: '-6.8s', animationDuration: '18s' }}>
        <g transform="translate(24 12) scale(0.76)">
          <path
            d="M52 54 L66 44 L76 48 L64 53 Z"
            fill="#26192b"
            fillOpacity="0.76"
          />
          <path
            d="M64 51 L58 37 L70 47 Z"
            fill="#35243b"
            fillOpacity="0.78"
            className="paper-bird-wing-near"
            style={{ transformOrigin: '64px 51px', animationDelay: '-0.8s' }}
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Papermaker's blind-embossed corner registration crop-marks & pressed botanical sprig
 * adorning the outer archival margins of Act 5 (Skills Swatch Studio).
 */
export function StudioCraftAccentsSvg({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 select-none ${className}`}>
      {/* Subtle top-left & top-right archival registration marks */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute left-6 top-[88px] hidden size-10 opacity-35 xl:block"
      >
        <path d="M8 24 L8 8 L24 8" stroke="#8c5220" strokeWidth="1.2" />
        <circle cx="16" cy="16" r="2.2" fill="#8c5220" />
      </svg>

      <svg
        viewBox="0 0 110 110"
        fill="none"
        className="absolute right-6 top-[82px] hidden size-20 opacity-35 xl:block"
      >
        <path d="M102 24 L102 8 L86 8" stroke="#8c5220" strokeWidth="1.2" />
        {/* Pressed botanical leaf sprig resting gently in right margin */}
        <g
          className="paper-fern-sway"
          style={{ transformOrigin: '86px 96px', animationDuration: '9.2s' }}
        >
          <path d="M86 96 Q74 62 46 34" stroke="#638b82" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M74 74 Q58 72 52 62 Q66 62 74 74 Z" fill="#638b82" fillOpacity="0.48" />
          <path d="M64 58 Q74 44 84 42 Q76 54 64 58 Z" fill="#638b82" fillOpacity="0.42" />
          <path d="M56 46 Q42 46 36 36 Q48 36 56 46 Z" fill="#638b82" fillOpacity="0.38" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Counter-rotating brass celestial astrolabe rings framing Act 6's golden crescent moon.
 */
export function MoonAstrolabeHaloSvg({ className = '' }: { className?: string }) {
  const dots = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <g className="paper-astrolabe-spin" style={{ transformOrigin: '130px 130px' }}>
        <circle
          cx="130"
          cy="130"
          r="94"
          stroke="#d4b072"
          strokeOpacity="0.32"
          strokeWidth="0.9"
          strokeDasharray="3 8"
        />
        {dots.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x = 130 + Math.cos(rad) * 94;
          const y = 130 + Math.sin(rad) * 94;
          return (
            <circle
              key={deg}
              cx={x.toFixed(1)}
              cy={y.toFixed(1)}
              r={deg % 90 === 0 ? '2.2' : '1.1'}
              fill="#f0c874"
              fillOpacity={deg % 90 === 0 ? '0.62' : '0.35'}
            />
          );
        })}
      </g>
      <g className="paper-astrolabe-spin-rev" style={{ transformOrigin: '130px 130px' }}>
        <circle
          cx="130"
          cy="130"
          r="116"
          stroke="#f0b36a"
          strokeOpacity="0.2"
          strokeWidth="0.85"
          strokeDasharray="16 24 4 14"
        />
      </g>
    </svg>
  );
}

/**
 * Hand-punched circular brass paper pinholes connected by whisper-faint
 * architectural starmap hairlines + gentle twinkling + periodic shooting paper comet
 * in Act 6 (Night Observatory).
 */
export function NightConstellationSvg({
  stars,
  interactiveReveal = true,
  className = '',
}: {
  stars: readonly { left: string; top: string; size: number; lift: number }[];
  interactiveReveal?: boolean;
  className?: string;
}) {
  const edges: [number, number][] = [
    [0, 1],
    [1, 7],
    [7, 2],
    [2, 3],
    [3, 4],
    [3, 6],
  ];

  const toXY = (s: { left: string; top: string }) => [
    parseFloat(s.left) * 10,
    parseFloat(s.top) * 6,
  ];

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full"
        style={{
          opacity: interactiveReveal ? 'calc(var(--night-reveal, 0) * 0.26)' : 0.18,
          willChange: 'opacity',
        }}
      >
        {edges.map(([a, b], idx) => {
          const sa = stars[a];
          const sb = stars[b];
          if (!sa || !sb) return null;
          const [x1, y1] = toXY(sa);
          const [x2, y2] = toXY(sb);
          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#d4b072"
              strokeWidth="0.75"
              strokeDasharray="3 5"
            />
          );
        })}
      </svg>

      {/* Periodic delicate paper-comet shooting star streaking across the upper observatory sky */}
      <div
        className="paper-shooting-star absolute left-[18%] top-[14%] h-[2px] w-[76px] origin-left rounded-full"
        style={{
          background:
            'linear-gradient(90deg, rgba(245, 210, 132, 0) 0%, rgba(245, 210, 132, 0.55) 65%, #fff5d6 100%)',
          boxShadow: '0 0 8px rgba(245, 210, 132, 0.65)',
          willChange: 'transform, opacity',
        }}
      />

      {stars.map((st, idx) => {
        const isMajor = st.size >= 4.5;
        const dur = `${3.4 + (idx % 4) * 1.1}s`;
        const delay = `${-idx * 0.85}s`;
        return (
          <div
            key={idx}
            className="absolute"
            style={{
              left: st.left,
              top: st.top,
              opacity: interactiveReveal ? 'calc(0.28 + var(--night-reveal, 0) * 0.72)' : 0.85,
              transform: interactiveReveal
                ? `translate3d(calc(var(--ptr-x, 0) * ${-4 - idx}px), calc((1 - var(--night-reveal, 0)) * ${st.lift}px), 0)`
                : undefined,
              willChange: interactiveReveal ? 'transform, opacity' : undefined,
            }}
          >
            <svg
              viewBox="0 0 12 12"
              width={isMajor ? st.size * 2.1 : st.size * 1.35}
              height={isMajor ? st.size * 2.1 : st.size * 1.35}
              className="paper-star-twinkle block fill-[#e2be7c]"
              style={
                {
                  '--twinkle-dur': dur,
                  animationDelay: delay,
                } as CSSProperties
              }
            >
              {isMajor ? (
                <path d="M6 0.6 L7.3 4.7 L11.4 6 L7.3 7.3 L6 11.4 L4.7 7.3 L0.6 6 L4.7 4.7 Z" />
              ) : (
                <circle cx="6" cy="6" r="3.4" />
              )}
            </svg>
          </div>
        );
      })}
    </div>
  );
}
