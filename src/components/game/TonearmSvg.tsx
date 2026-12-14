import { useId, type JSX } from "react";

export interface TonearmSvgProps {
  displayedAngleDeg: number;
  activeTracking: boolean;
  isCueing: boolean;
}

const STAGE_SIZE = 250;
const PIVOT_X = 208;
const PIVOT_Y = 54;
const STYLUS_X = 165;
const STYLUS_Y = 197;
const ARM_LEN = Math.hypot(STYLUS_X - PIVOT_X, STYLUS_Y - PIVOT_Y);
const ARM_BASE_DEG = (Math.atan2(PIVOT_X - STYLUS_X, STYLUS_Y - PIVOT_Y) * 180) / Math.PI;
const COLLAR_OFFSET_X = 5;
const COLLAR_LEN = 123;
const COLLAR_Y = PIVOT_Y + COLLAR_LEN;
const HEADSHELL_ANGLE_DEG = 11;
const HEADSHELL_TIP_LEN = ARM_LEN - COLLAR_LEN;

// Collar coordinates when the arm sits at TONEARM_REST_DEG (-28 deg).
const REST_COLLAR_X = 236.9;
const REST_COLLAR_Y = 173.7;

const CORNER_SCREWS = [
  [10, 10],
  [240, 10],
  [10, 240],
  [240, 240],
] as const;

export function TonearmSvg({
  displayedAngleDeg,
  activeTracking,
  isCueing,
}: TonearmSvgProps): JSX.Element {
  const metalId = useId();
  const bevelId = useId();
  const collarX = PIVOT_X + COLLAR_OFFSET_X;

  return (
    <svg
      viewBox={`0 0 ${STAGE_SIZE} ${STAGE_SIZE}`}
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--color-metal-dark)" />
          <stop offset="35%" stopColor="var(--color-metal)" />
          <stop offset="54%" stopColor="var(--color-highlight)" stopOpacity="0.45" />
          <stop offset="80%" stopColor="var(--color-metal)" />
          <stop offset="100%" stopColor="var(--color-metal-dark)" />
        </linearGradient>
        <linearGradient id={bevelId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-highlight)" stopOpacity="0.35" />
          <stop offset="45%" stopColor="var(--color-metal)" />
          <stop offset="100%" stopColor="var(--color-metal-dark)" />
        </linearGradient>
      </defs>

      {CORNER_SCREWS.map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle
            cx={cx} cy={cy} r={2.6}
            fill={`url(#${bevelId})`} strokeWidth={0.5} className="stroke-shadow/65"
          />
          <line
            x1={cx - 1.4} y1={cy - 1} x2={cx + 1.4} y2={cy + 1}
            strokeWidth={0.55} className="stroke-shadow/75"
          />
        </g>
      ))}

      <text
        x={18} y={237}
        className="fill-ink/65 font-mono text-[5.2px] font-medium uppercase tracking-[0.18em]"
      >
        RIFFLD DECK
      </text>
      <text
        x={18} y={243.5}
        className="fill-brass/80 font-mono text-[4.5px] uppercase tracking-widest"
      >
        33⅓ RPM
      </text>

      <circle
        cx={REST_COLLAR_X} cy={REST_COLLAR_Y} r={5.2}
        strokeWidth={0.75} className="fill-vinyl stroke-ink/25"
      />
      <path
        d={`M ${REST_COLLAR_X - 3.6} ${REST_COLLAR_Y - 2.4} L ${REST_COLLAR_X - 3.6} ${REST_COLLAR_Y + 2.4} Q ${REST_COLLAR_X} ${REST_COLLAR_Y + 4.4} ${REST_COLLAR_X + 3.6} ${REST_COLLAR_Y + 2.4} L ${REST_COLLAR_X + 3.6} ${REST_COLLAR_Y - 2.4}`}
        fill="none" strokeWidth={1.3} strokeLinecap="round" className="stroke-ink/45"
      />

      <circle
        cx={PIVOT_X} cy={PIVOT_Y} r={16.5}
        fill={`url(#${bevelId})`} strokeWidth={0.75} className="stroke-shadow/65"
      />
      <circle
        cx={PIVOT_X} cy={PIVOT_Y} r={12.5}
        strokeWidth={0.6} className="fill-vinyl stroke-shadow/75"
      />
      <circle
        cx={PIVOT_X} cy={PIVOT_Y} r={9.5}
        fill={`url(#${bevelId})`} strokeWidth={0.6} className="stroke-shadow/65"
      />

      <g
        style={{
          transform: isCueing ? "translateY(-4px)" : "translateY(0px)",
          filter: isCueing
            ? "drop-shadow(3px 8px 4px color-mix(in srgb, var(--color-shadow) 65%, transparent))"
            : "drop-shadow(1px 3px 2.5px color-mix(in srgb, var(--color-shadow) 55%, transparent))",
          transition:
            "transform var(--duration-quick) var(--ease-groove), filter var(--duration-quick) var(--ease-groove)",
        }}
      >
        <g
          style={{
            transformOrigin: `${PIVOT_X}px ${PIVOT_Y}px`,
            transformBox: "view-box",
            transform: `rotate(${displayedAngleDeg}deg)`,
            transition: activeTracking
              ? "transform 250ms linear"
              : "transform var(--duration-slow) var(--ease-settle)",
          }}
        >
          <g transform={`rotate(${ARM_BASE_DEG} ${PIVOT_X} ${PIVOT_Y})`}>
            <line
              x1={PIVOT_X} y1={PIVOT_Y - 27} x2={PIVOT_X} y2={PIVOT_Y}
              strokeWidth={2.8} strokeLinecap="round" className="stroke-metal-dark"
            />
            <rect
              x={PIVOT_X - 6.5} y={PIVOT_Y - 25} width={13} height={14.5} rx={1.8}
              fill={`url(#${metalId})`} strokeWidth={0.6} className="stroke-shadow/65"
            />
            <rect
              x={PIVOT_X - 6.5} y={PIVOT_Y - 12.5} width={13} height={2}
              className="fill-brass/80"
            />

            <path
              d={`M ${PIVOT_X} ${PIVOT_Y + 5} C ${PIVOT_X - 4} ${PIVOT_Y + 42}, ${PIVOT_X + 9} ${PIVOT_Y + 84}, ${collarX} ${COLLAR_Y}`}
              fill="none" stroke={`url(#${metalId})`} strokeWidth={3.4} strokeLinecap="round"
            />
            <path
              d={`M ${PIVOT_X - 0.5} ${PIVOT_Y + 6} C ${PIVOT_X - 4.5} ${PIVOT_Y + 42}, ${PIVOT_X + 8.3} ${PIVOT_Y + 84}, ${collarX - 0.5} ${COLLAR_Y - 1}`}
              fill="none" strokeWidth={0.7} className="stroke-highlight/35"
            />

            <rect
              x={PIVOT_X - 6} y={PIVOT_Y - 5} width={12} height={10} rx={2.5}
              fill={`url(#${bevelId})`} strokeWidth={0.6} className="stroke-shadow/65"
            />
            <circle
              cx={PIVOT_X} cy={PIVOT_Y} r={3.2}
              strokeWidth={0.6} className="fill-brass stroke-shadow/65"
            />

            <g transform={`translate(${collarX} ${COLLAR_Y}) rotate(${HEADSHELL_ANGLE_DEG})`}>
              <rect
                x={-2.4} y={-3} width={4.8} height={5} rx={0.8}
                fill={`url(#${metalId})`} strokeWidth={0.5} className="stroke-shadow/65"
              />
              <path
                d="M -3.5 2 L 3.5 2 L 4.3 22 L -4.3 22 Z"
                fill={`url(#${bevelId})`} strokeWidth={0.65} className="stroke-shadow/65"
              />
              <rect x={-2.3} y={6} width={4.6} height={11} rx={0.6} className="fill-label-red" />
              <path
                d="M 3.8 11 Q 8.8 12 9.4 16"
                fill="none" strokeWidth={1.2} strokeLinecap="round" className="stroke-ink/45"
              />
              <circle
                cx={0} cy={HEADSHELL_TIP_LEN} r={1.4}
                strokeWidth={0.6} className="fill-highlight stroke-shadow/80"
              />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
