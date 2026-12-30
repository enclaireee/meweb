'use client';

/**
 * Lightweight Pure-Code Inline SVG Kinetic Accents (Part 2 of the Hybrid Pipeline).
 *
 * Layered delicately over the baked 2x-supersampled 300gsm cut-paper planes to add
 * subtle physical life — crisp flapping origami swallows, whisper-quiet SCADA signal
 * pulses along PGAS transmission catenaries, curved gilded silk lantern suspension
 * cords, and architectural starmap constellation hairlines. Every motion automatically
 * halts under `prefers-reduced-motion: reduce`.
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
 * Whisper-subtle SCADA telemetry pulses traveling along curved high-voltage
 * catenary lines in Act 3B (Experience Valley PGAS station).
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
      <circle r="3.4" fill="#f0b36a" className="paper-scada-pulse">
        <animateMotion dur="5.2s" repeatCount="indefinite" rotate="auto">
          <mpath href="#scada-line-1" />
        </animateMotion>
      </circle>
      <circle r="2.6" fill="#fff6d8" className="paper-scada-pulse">
        <animateMotion dur="6.8s" begin="-2.4s" repeatCount="indefinite" rotate="auto">
          <mpath href="#scada-line-2" />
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
        strokeOpacity="0.48"
        strokeWidth="1.25"
      />
      <path
        d="M 1226 58 Q 1328 82 1422 42"
        stroke="#d8a768"
        strokeOpacity="0.48"
        strokeWidth="1.25"
      />
    </svg>
  );
}

/**
 * Hand-punched circular brass paper pinholes connected by whisper-faint
 * architectural starmap hairlines in Act 6 (Night Observatory).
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
  // Subtle star-chart hairlines joining adjacent sky pinholes (viewBox 1000x600 matching % coords)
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
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full"
        style={{
          opacity: interactiveReveal ? 'calc(var(--night-reveal, 0) * 0.22)' : 0.16,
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
              strokeWidth="0.7"
              strokeDasharray="3 5"
            />
          );
        })}
      </svg>

      {stars.map((st, idx) => (
        <svg
          key={idx}
          viewBox="0 0 8 8"
          width={st.size}
          height={st.size}
          className="absolute fill-[#d4b072]"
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
          <circle cx="4" cy="4" r="3.4" />
        </svg>
      ))}
    </div>
  );
}
