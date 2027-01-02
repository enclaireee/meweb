'use client';

/**
 * Modular Pure-Code Inline SVG Living World Props for The Floating Paper Archipelago.
 *
 * Every prop uses pure GPU CSS animations that halt cleanly under
 * `prefers-reduced-motion: reduce`, with crisp hand-inked contours and warm
 * Ghibli paper-cut shading.
 */

/**
 * Moored Laputa/Howl-inspired Origami Paper Airship hovering beside Cloud Quay.
 */
export function OrigamiAirshipSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible select-none ${className}`}
    >
      <g className="arch-airship-bob">
        {/* Tail fin (terracotta folded paper) */}
        <path
          d="M28 64 L6 46 L14 78 L4 100 L36 86 Z"
          fill="#c46a4d"
          stroke="#1f2d34"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M14 78 L36 74" stroke="#f3d4bc" strokeWidth="1" strokeOpacity="0.65" />

        {/* Fluttering pennant streamer off the stern */}
        <path
          d="M8 74 Q-16 68 -34 78 Q-18 85 8 79 Z"
          fill="#e8a454"
          stroke="#1f2d34"
          strokeWidth="1.1"
          className="arch-pennant-wave"
          style={{ transformOrigin: '8px 76px' }}
        />

        {/* Pleated 300gsm cream paper balloon hull */}
        <path
          d="M32 74 C36 30, 108 12, 182 22 C232 29, 262 50, 266 72 C262 96, 224 114, 174 118 C108 122, 42 106, 32 74 Z"
          fill="#f8f1e2"
          stroke="#1f2d34"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        {/* Lower hull warm shadow facet */}
        <path
          d="M34 78 C64 98, 128 106, 186 102 C226 98, 254 86, 265 73 C258 96, 222 114, 174 118 C108 122, 44 106, 34 78 Z"
          fill="#e3d3b6"
        />
        {/* Sunlit upper paper-core bevel ridge */}
        <path
          d="M52 46 C96 24, 168 20, 228 38"
          stroke="#fffdf8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        {/* Folded longitudinal paper seams & brass nose cap */}
        <path
          d="M36 74 C98 54, 182 52, 262 72"
          stroke="#1f2d34"
          strokeWidth="1.05"
          strokeOpacity="0.45"
        />
        <path
          d="M44 58 C104 38, 178 36, 254 62"
          stroke="#1f2d34"
          strokeWidth="0.85"
          strokeOpacity="0.3"
        />
        <path
          d="M46 90 C106 104, 180 102, 250 84"
          stroke="#1f2d34"
          strokeWidth="0.85"
          strokeOpacity="0.32"
        />
        {/* Ochre equatorial cloth band */}
        <path
          d="M126 19 C136 56, 136 86, 124 119 L146 119 C158 86, 158 56, 148 19 Z"
          fill="#d98e48"
          fillOpacity="0.86"
          stroke="#1f2d34"
          strokeWidth="1.1"
        />
        {/* Brass prow nose cone */}
        <path
          d="M254 62 L272 72 L253 82 Z"
          fill="#d9a04e"
          stroke="#1f2d34"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Rigging lines suspending the timber gondola */}
        <g stroke="#3d3024" strokeWidth="1.15" strokeOpacity="0.8">
          <line x1="94" y1="108" x2="108" y2="140" />
          <line x1="128" y1="115" x2="128" y2="140" />
          <line x1="164" y1="115" x2="162" y2="140" />
          <line x1="196" y1="108" x2="180" y2="140" />
        </g>

        {/* Wooden paper-cut gondola cabin with warm glowing portholes */}
        <path
          d="M102 140 L188 140 L176 164 L114 164 Z"
          fill="#9d6d42"
          stroke="#1f2d34"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M108 140 L182 140 L178 147 L112 147 Z" fill="#c99b68" />
        <circle cx="128" cy="153" r="4.2" fill="#fce09c" stroke="#1f2d34" strokeWidth="1.1" />
        <circle cx="145" cy="153" r="4.2" fill="#fce09c" stroke="#1f2d34" strokeWidth="1.1" />
        <circle cx="162" cy="153" r="4.2" fill="#fce09c" stroke="#1f2d34" strokeWidth="1.1" />

        {/* Tiny spinning stern propeller */}
        <g className="arch-propeller-spin" style={{ transformOrigin: '96px 152px' }}>
          <ellipse cx="96" cy="144" rx="2.6" ry="8" fill="#e8d6b8" stroke="#1f2d34" strokeWidth="1" />
          <ellipse cx="96" cy="160" rx="2.6" ry="8" fill="#e8d6b8" stroke="#1f2d34" strokeWidth="1" />
        </g>
        <circle cx="96" cy="152" r="2.6" fill="#d9a04e" stroke="#1f2d34" strokeWidth="1" />
      </g>
    </svg>
  );
}

/**
 * Turning Cut-Paper Ghibli Windmill planted on Scene 3's floating meadow terraces.
 */
export function CutPaperWindmillSvg({
  className = '',
  spinDuration = '15s',
  delay = '0s',
}: {
  className?: string;
  spinDuration?: string;
  delay?: string;
}) {
  return (
    <svg
      viewBox="0 0 150 200"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible select-none ${className}`}
    >
      {/* Stone & plaster tapering tower body */}
      <path
        d="M54 192 L62 72 L88 72 L96 192 Z"
        fill="#f2e6cf"
        stroke="#222a2e"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Shaded right half facet */}
      <path d="M75 72 L88 72 L96 192 L75 192 Z" fill="#d6c2a1" />
      {/* Arched timber door & warm window */}
      <path
        d="M68 192 L68 168 A7 7 0 0 1 82 168 L82 192 Z"
        fill="#6e4a2f"
        stroke="#222a2e"
        strokeWidth="1.2"
      />
      <rect
        x="70"
        y="116"
        width="10"
        height="14"
        rx="5"
        fill="#f6cf7a"
        stroke="#222a2e"
        strokeWidth="1.15"
      />
      {/* Conical terracotta shingle roof cap */}
      <path
        d="M52 76 L75 44 L98 76 Z"
        fill="#bf674b"
        stroke="#222a2e"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M75 44 L98 76 L75 76 Z" fill="#954a34" />

      {/* Rotating 4-blade cut-paper lattice windmill sails */}
      <g
        className="arch-windmill-spin"
        style={{
          transformOrigin: '75px 68px',
          animationDuration: spinDuration,
          animationDelay: delay,
        }}
      >
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 75 68)`}>
            {/* Main wooden spar */}
            <line x1="75" y1="68" x2="75" y2="8" stroke="#4f3723" strokeWidth="2.4" strokeLinecap="round" />
            {/* Folded cream cloth paper sail */}
            <path
              d="M75 12 L94 16 L90 56 L75 56 Z"
              fill="#faf3e3"
              fillOpacity="0.94"
              stroke="#222a2e"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {/* Sail lattice ribs */}
            <line x1="75" y1="24" x2="93" y2="27" stroke="#8a7254" strokeWidth="0.9" />
            <line x1="75" y1="36" x2="92" y2="38" stroke="#8a7254" strokeWidth="0.9" />
            <line x1="75" y1="47" x2="91" y2="48" stroke="#8a7254" strokeWidth="0.9" />
          </g>
        ))}
        <circle cx="75" cy="68" r="5.5" fill="#d99a4a" stroke="#222a2e" strokeWidth="1.3" />
      </g>
    </svg>
  );
}

/**
 * Meshed turning brass cut-paper clockwork gears for Scene 5 (Clockwork Scriptorium).
 */
export function ClockworkGearsSvg({ className = '' }: { className?: string }) {
  const gearPath = (cx: number, cy: number, rOut: number, rIn: number, teeth: number) => {
    const pts: string[] = [];
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const r = i % 2 === 0 ? rOut : rIn;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `${pts.join(' ')} Z`;
  };

  return (
    <svg
      viewBox="0 0 360 360"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible select-none ${className}`}
    >
      {/* Large slow primary brass gear */}
      <g className="arch-gear-cw" style={{ transformOrigin: '165px 180px' }}>
        <path
          d={gearPath(165, 180, 108, 92, 16)}
          fill="#c49354"
          fillOpacity="0.22"
          stroke="#e2b979"
          strokeOpacity="0.58"
          strokeWidth="1.6"
        />
        <circle cx="165" cy="180" r="68" stroke="#e2b979" strokeOpacity="0.42" strokeWidth="1.4" />
        <circle cx="165" cy="180" r="22" stroke="#f0cd90" strokeOpacity="0.65" strokeWidth="1.6" />
        {[0, 60, 120, 180, 240, 300].map((d) => {
          const rad = (d * Math.PI) / 180;
          return (
            <line
              key={d}
              x1={(165 + Math.cos(rad) * 22).toFixed(1)}
              y1={(180 + Math.sin(rad) * 22).toFixed(1)}
              x2={(165 + Math.cos(rad) * 68).toFixed(1)}
              y2={(180 + Math.sin(rad) * 68).toFixed(1)}
              stroke="#e2b979"
              strokeOpacity="0.45"
              strokeWidth="2.2"
            />
          );
        })}
      </g>

      {/* Secondary counter-rotating upper-right gear */}
      <g className="arch-gear-ccw" style={{ transformOrigin: '278px 112px' }}>
        <path
          d={gearPath(278, 112, 54, 44, 10)}
          fill="#d9a866"
          fillOpacity="0.2"
          stroke="#f0cd90"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />
        <circle cx="278" cy="112" r="26" stroke="#f0cd90" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="278" cy="112" r="8" fill="#e2b979" fillOpacity="0.5" />
      </g>

      {/* Small lower-left escapement pinion */}
      <g className="arch-gear-ccw" style={{ transformOrigin: '72px 268px' }}>
        <path
          d={gearPath(72, 268, 42, 34, 8)}
          fill="#c49354"
          fillOpacity="0.18"
          stroke="#e2b979"
          strokeOpacity="0.5"
          strokeWidth="1.3"
        />
        <circle cx="72" cy="268" r="14" stroke="#f0cd90" strokeOpacity="0.5" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/**
 * Counter-rotating celestial brass astrolabe halo framing the rising crescent moon.
 */
export function AstrolabeHaloSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible select-none ${className}`}
    >
      <g className="arch-halo-spin" style={{ transformOrigin: '140px 140px' }}>
        <circle
          cx="140"
          cy="140"
          r="122"
          stroke="#f2c46c"
          strokeOpacity="0.34"
          strokeWidth="1.15"
          strokeDasharray="6 8"
        />
        <circle cx="140" cy="18" r="3.4" fill="#f7d282" fillOpacity="0.72" />
        <circle cx="140" cy="262" r="2.6" fill="#f7d282" fillOpacity="0.52" />
      </g>
      <g className="arch-halo-spin-rev" style={{ transformOrigin: '140px 140px' }}>
        <circle
          cx="140"
          cy="140"
          r="98"
          stroke="#dce8f5"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="2 7"
        />
        <ellipse
          cx="140"
          cy="140"
          rx="114"
          ry="44"
          transform="rotate(-24 140 140)"
          stroke="#f2c46c"
          strokeOpacity="0.24"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

/**
 * Soaring origami swallow flock (lightweight pure-GPU wing flap).
 */
export function SwallowFlockSvg({
  className = '',
  tone = 'day',
}: {
  className?: string;
  tone?: 'day' | 'dusk';
}) {
  const birds = [
    { x: 46, y: 92, s: 1.0, rot: -11, d: '0s' },
    { x: 138, y: 44, s: 0.84, rot: -6, d: '-1.1s' },
    { x: 214, y: 78, s: 0.66, rot: -14, d: '-2.2s' },
  ];
  const bodyFill = tone === 'day' ? '#fbf5e8' : '#e6a57c';
  const wingFill = tone === 'day' ? '#e5d6bc' : '#9c5a5c';
  const ink = tone === 'day' ? '#20313a' : '#2a1829';

  return (
    <svg
      viewBox="0 0 260 130"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible select-none ${className}`}
    >
      {birds.map((b, idx) => (
        <g key={idx} transform={`translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.s})`}>
          <g className="paper-bird-glide" style={{ animationDelay: b.d }}>
            <path
              className="paper-bird-wing-far"
              style={{ animationDelay: b.d }}
              d="M-4 -2 L12 -22 L20 -5 Z"
              fill={wingFill}
              stroke={ink}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M-24 5 L7 -4 L26 -8 L9 4 L-12 9 Z"
              fill={bodyFill}
              stroke={ink}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              className="paper-bird-wing-near"
              style={{ animationDelay: b.d }}
              d="M-7 1 L-1 -20 L14 -2 Z"
              fill={tone === 'day' ? '#ffffff' : '#f4c298'}
              stroke={ink}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
