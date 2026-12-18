import type { CSSProperties, JSX } from "react";

const VIGNETTE_STYLE: CSSProperties = {
  backgroundImage:
    "radial-gradient(ellipse 74% 72% at 50% 45%, transparent 40%, color-mix(in srgb, var(--color-shadow) 55%, transparent) 100%)",
};

const VINYL_SHEEN_STYLE: CSSProperties = {
  backgroundImage:
    "conic-gradient(from 24deg at 50% 50%, transparent 0deg, color-mix(in srgb, var(--color-highlight) 12%, transparent) 22deg, color-mix(in srgb, var(--color-highlight) 3%, transparent) 46deg, transparent 72deg, transparent 180deg, color-mix(in srgb, var(--color-highlight) 10%, transparent) 202deg, color-mix(in srgb, var(--color-highlight) 3%, transparent) 226deg, transparent 250deg, transparent 360deg)",
  maskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 32%, black 34%, black 96%, transparent 97.5%)",
  WebkitMaskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 32%, black 34%, black 96%, transparent 97.5%)",
};

const LP_GROOVE_RADII = [90, 82, 74, 66, 58, 50, 42] as const;
const TUBE_CENTERS = [76, 164] as const;
const VU_ORIGINS = [18, 128] as const;
const VU_TICK_DELTAS = [
  [-17.8, -16.1, -20.8, -18.7],
  [-10.5, -21.6, -12.3, -25.2],
  [-1.7, -24.0, -2.0, -27.9],
  [7.4, -22.8, 8.7, -26.6],
  [15.4, -18.4, 18.0, -21.4],
] as const;

const DUST_MOTES = [
  { top: "9%", left: "34%", size: "h-1 w-1", tone: "bg-highlight/20", delay: "0s" },
  { top: "14%", left: "58%", size: "h-1.5 w-1.5", tone: "bg-brass/25", delay: "-4s" },
  { top: "21%", left: "43%", size: "h-1 w-1", tone: "bg-brass/25", delay: "-9s" },
  { top: "11%", left: "66%", size: "h-1 w-1", tone: "bg-highlight/20", delay: "-13s" },
  { top: "26%", left: "51%", size: "h-1.5 w-1.5", tone: "bg-highlight/20", delay: "-17s" },
  { top: "18%", left: "30%", size: "h-1 w-1", tone: "bg-brass/25", delay: "-21s" },
] as const;

export function ListeningRoomBackdrop(): JSX.Element {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none">
      <div className="absolute inset-0 backdrop-slats opacity-65" />
      <div className="absolute inset-0" style={VIGNETTE_STYLE} />
      <div className="absolute inset-0 ambient-lamp animate-lamp-breathe" />

      <div className="absolute inset-0 hidden lg:block">
        <div className="mx-auto h-full max-w-2xl border-x border-brass/8" />
      </div>

      <div className="hidden lg:block">
        <div className="absolute top-1/2 -left-36 h-72 w-72 -translate-y-1/2 opacity-75 xl:-left-44 xl:h-96 xl:w-96 xl:opacity-90">
          <svg viewBox="0 0 200 200" className="h-full w-full animate-backdrop-spin">
            <circle cx="100" cy="100" r="98" strokeWidth="1" className="fill-vinyl stroke-vinyl-groove" />
            {LP_GROOVE_RADII.map((radius) => (
              <circle
                key={radius}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                strokeWidth="0.65"
                className="stroke-vinyl-groove"
              />
            ))}
            <circle cx="100" cy="100" r="36" fill="none" strokeWidth="0.5" className="stroke-ink/8" />
            <circle cx="100" cy="100" r="32" strokeWidth="0.75" className="fill-kraft stroke-brass/35" />
            <path d="M 69 94 A 31.5 31.5 0 0 1 131 94 Z" className="fill-label-red/55" />
            <circle cx="100" cy="100" r="27" fill="none" strokeWidth="0.45" className="stroke-brass/30" />
            <circle cx="100" cy="100" r="3.2" strokeWidth="0.6" className="fill-paper-dark stroke-brass/40" />
          </svg>
          <div className="absolute inset-0 rounded-full" style={VINYL_SHEEN_STYLE} />
        </div>

        <div className="absolute bottom-10 left-3 w-36 xl:left-7 xl:w-52">
          <div className="flex items-end gap-2 px-3">
            <div className="h-14 w-11 -rotate-3 rounded-xs border border-ink/12 bg-kraft/45 shadow-sm xl:h-16 xl:w-13" />
            <div className="h-16 w-12 rotate-2 rounded-xs border border-ink/12 bg-teal/40 shadow-sm xl:h-20 xl:w-14" />
            <div className="h-13 w-10 -rotate-1 rounded-xs border border-ink/12 bg-label-red/35 shadow-sm xl:h-15 xl:w-12" />
          </div>
          <div className="h-2.5 w-full rounded-xs border border-ink/12 surface-walnut" />
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="absolute top-24 right-3 w-36 opacity-85 lg:right-4 xl:top-28 xl:right-8 xl:w-60 xl:opacity-95">
          <svg viewBox="0 0 240 168" className="h-auto w-full">
            <rect x="2" y="2" width="236" height="164" rx="8" strokeWidth="1" className="fill-metal-dark stroke-ink/15" />
            <rect x="16" y="14" width="208" height="44" rx="4" strokeWidth="0.75" className="fill-paper-dark stroke-ink/10" />
            {TUBE_CENTERS.map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="34" r="16" className="fill-brass/20 animate-lamp-breathe" />
                <rect x={cx - 10} y="19" width="20" height="28" rx="10" strokeWidth="0.75" className="fill-brass/25 stroke-ink/20" />
                <path
                  d={`M ${cx - 4} 42 L ${cx - 2} 28 L ${cx} 35 L ${cx + 2} 28 L ${cx + 4} 42`}
                  fill="none"
                  strokeWidth="1"
                  strokeLinecap="round"
                  className="stroke-mustard animate-lamp-breathe"
                />
                <rect x={cx - 8} y="45" width="16" height="7" rx="1.5" strokeWidth="0.5" className="fill-metal stroke-ink/15" />
              </g>
            ))}

            {VU_ORIGINS.map((x, index) => {
              const pivotX = x + 47;
              return (
                <g key={x}>
                  <rect x={x} y="68" width="94" height="46" rx="4" strokeWidth="0.75" className="fill-brass/15 stroke-ink/20" />
                  <path d={`M ${x + 27.7} 93.6 A 26 26 0 0 1 ${x + 55} 86.3`} fill="none" strokeWidth="0.9" className="stroke-ink/40" />
                  <path d={`M ${x + 55} 86.3 A 26 26 0 0 1 ${x + 66.3} 93.6`} fill="none" strokeWidth="1.1" className="stroke-label-red/70" />
                  {VU_TICK_DELTAS.map(([dx1, dy1, dx2, dy2]) => (
                    <line
                      key={`${dx1}-${dy1}`}
                      x1={pivotX + dx1}
                      y1={111 + dy1}
                      x2={pivotX + dx2}
                      y2={111 + dy2}
                      strokeWidth="0.65"
                      className="stroke-ink/40"
                    />
                  ))}
                  <line
                    x1={pivotX}
                    y1="111"
                    x2={index === 0 ? pivotX + 5.5 : pivotX + 2.5}
                    y2="84.5"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    className="stroke-label-red/85"
                  />
                  <circle cx={pivotX} cy="111" r="2.5" className="fill-brass/75" />
                </g>
              );
            })}

            {[44, 196].map((cx, index) => (
              <g key={cx}>
                <circle cx={cx} cy="141" r="10" strokeWidth="0.85" className="fill-metal stroke-brass/55" />
                <line
                  x1={cx}
                  y1="141"
                  x2={index === 0 ? cx + 5 : cx - 4}
                  y2="134"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  className="stroke-brass"
                />
              </g>
            ))}

            <circle cx="120" cy="130" r="2" className="fill-brass/80 animate-lamp-breathe" />
            <text x="120" y="147" textAnchor="middle" className="fill-ink-muted/65 font-mono text-[6.5px] tracking-[0.14em]">
              33⅓ RPM · STEREO · ARCHIVE
            </text>
          </svg>
        </div>
      </div>

      {DUST_MOTES.map((mote) => (
        <span
          key={`${mote.top}-${mote.left}`}
          style={{ top: mote.top, left: mote.left, animationDelay: mote.delay }}
          className={`absolute rounded-full animate-dust-drift ${mote.size} ${mote.tone}`}
        />
      ))}
    </div>
  );
}
