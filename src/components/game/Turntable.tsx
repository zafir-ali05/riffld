"use client";

import { useEffect, useId, useRef, useState, type JSX } from "react";
import { usePlatterRotation } from "@/hooks/usePlatterRotation";
import { MOTION_MS } from "@/lib/motion";
import { getGrooveRings, LABEL_RADIUS, PLATTER_CENTER, PLATTER_SIZE, TONEARM_START_DEG } from "@/lib/record-shop";

export interface TurntableProps {
  unlockedRings: number;
  isSpinning: boolean;
  tonearmAngleDeg: number;
  state: "idle" | "cueing" | "playing" | "skipping";
}

const GROOVE_RINGS = getGrooveRings();
const STAGE_SIZE = 250;
const PIVOT_X = 208;
const PIVOT_Y = 54;
const STYLUS_X = 165;
const STYLUS_Y = 197;
const REST_X = 237.2;
const REST_Y = 200.4;
const ARM_LEN = Math.hypot(STYLUS_X - PIVOT_X, STYLUS_Y - PIVOT_Y);
const ARM_BASE_DEG =
  (Math.atan2(PIVOT_X - STYLUS_X, STYLUS_Y - PIVOT_Y) * 180) / Math.PI;
const STYLUS_TIP_Y = PIVOT_Y + ARM_LEN;
const GROOVE_TEXTURE_RADII = [42, 58, 74, 88] as const;

export function Turntable({
  unlockedRings,
  isSpinning,
  tonearmAngleDeg,
  state,
}: TurntableProps): JSX.Element {
  const sheenId = useId();
  const platterRef = useRef<SVGGElement | null>(null);
  const [isTracking, setIsTracking] = useState(false);

  usePlatterRotation(platterRef, isSpinning);

  useEffect(() => {
    if (state !== "playing") {
      setIsTracking(false);
      return;
    }
    const timer = window.setTimeout(() => setIsTracking(true), MOTION_MS.slow);
    return () => {
      window.clearTimeout(timer);
      setIsTracking(false);
    };
  }, [state]);

  const activeTracking = state === "playing" && isTracking;
  const displayedAngleDeg = state === "playing" && !isTracking ? TONEARM_START_DEG : tonearmAngleDeg;
  const isCueing = state === "cueing";

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-square w-full max-w-sm rounded-2xl border-2 border-ink texture-wood shadow-inner"
    >
      <div className="relative h-full w-full">
        <svg
          viewBox={`0 0 ${PLATTER_SIZE} ${PLATTER_SIZE}`}
          className="view-transition-record absolute top-[10%] left-[2%] h-4/5 w-4/5 overflow-visible"
        >
          <defs>
            <radialGradient id={sheenId} gradientUnits="userSpaceOnUse" cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={96}>
              <stop offset="36%" stopColor="var(--color-paper)" stopOpacity="0.03" />
              <stop offset="72%" stopColor="var(--color-paper)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--color-mustard)" stopOpacity="0.02" />
            </radialGradient>
          </defs>

          <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={99} strokeWidth={1.5} className="fill-wood-dark stroke-ink" />
          <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={97} strokeWidth={1} className="fill-vinyl stroke-ink" />

          <g ref={platterRef}>
            {GROOVE_RINGS.map((ring) => {
              const isUnlocked = ring.index < unlockedRings;
              const midRadius = (ring.outerRadius + ring.innerRadius) / 2;
              const ringWidth = ring.outerRadius - ring.innerRadius;
              const circumference = 2 * Math.PI * midRadius;

              return (
                <g key={ring.index}>
                  <circle
                    cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={midRadius}
                    fill="none" strokeWidth={ringWidth}
                    className={isUnlocked ? "stroke-vinyl-groove" : "stroke-vinyl-groove opacity-35"}
                  />
                  <circle
                    cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={midRadius}
                    fill="none" strokeWidth={ringWidth}
                    strokeDasharray={circumference}
                    transform={`rotate(-90 ${PLATTER_CENTER} ${PLATTER_CENTER})`}
                    style={{ strokeDashoffset: isUnlocked ? 0 : circumference }}
                    className="stroke-mustard/25 transition-[stroke-dashoffset] duration-(--duration-slow) ease-groove motion-reduce:transition-none"
                  />
                  <circle
                    cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={ring.innerRadius}
                    fill="none" strokeWidth={0.5}
                    className={isUnlocked ? "stroke-ink/80" : "stroke-ink/40"}
                  />
                </g>
              );
            })}

            {GROOVE_TEXTURE_RADII.map((radius, idx) => (
              <circle
                key={radius} cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={radius}
                fill="none" strokeWidth={0.6} strokeDasharray="12 180" strokeLinecap="round"
                transform={`rotate(${idx * 42 - 30} ${PLATTER_CENTER} ${PLATTER_CENTER})`}
                className="stroke-paper/15"
              />
            ))}

            <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={LABEL_RADIUS} strokeWidth={1.5} className="fill-label-red stroke-ink" />
            <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={LABEL_RADIUS - 3.5} fill="none" strokeWidth={0.6} className="stroke-paper/45" />
            <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={9} fill="none" strokeWidth={0.5} className="stroke-paper/35" />
            <text x={PLATTER_CENTER} y={PLATTER_CENTER - 13} textAnchor="middle" className="fill-paper font-display text-[10px] tracking-wider">RIFFLD</text>
            <text x={PLATTER_CENTER} y={PLATTER_CENTER + 19} textAnchor="middle" className="fill-paper/90 font-mono text-[5.5px] font-bold tracking-widest">33 1/3</text>
          </g>

          <g className="pointer-events-none">
            <path d="M 18.59 49.13 A 96 96 0 0 1 64.04 10.99 L 87.08 68.01 A 34.5 34.5 0 0 0 70.74 81.72 Z" fill={`url(#${sheenId})`} />
            <path d="M 181.41 150.87 A 96 96 0 0 1 135.96 189.01 L 112.92 131.99 A 34.5 34.5 0 0 0 129.26 118.28 Z" fill={`url(#${sheenId})`} />
          </g>

          <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={3.2} strokeWidth={1} className="fill-paper stroke-ink" />
          <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={1.2} className="fill-ink" />
        </svg>

        <svg viewBox={`0 0 ${STAGE_SIZE} ${STAGE_SIZE}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <circle cx={REST_X} cy={REST_Y} r={6} strokeWidth={1.5} className="fill-wood-dark stroke-ink" />
          <path
            d={`M ${REST_X - 4} ${REST_Y - 2.5} L ${REST_X - 4} ${REST_Y + 3} M ${REST_X + 4} ${REST_Y - 2.5} L ${REST_X + 4} ${REST_Y + 3}`}
            strokeWidth={1.5}
            strokeLinecap="round"
            className="stroke-kraft"
          />

          <circle cx={PIVOT_X} cy={PIVOT_Y} r={14} strokeWidth={1.5} className="fill-wood-dark stroke-ink" />
          <circle cx={PIVOT_X} cy={PIVOT_Y} r={10} strokeWidth={1.2} className="fill-kraft stroke-ink" />

          <g
            style={{
              transform: isCueing ? "translateY(-4px)" : "translateY(0px)",
              filter: isCueing
                ? "drop-shadow(2px 6px 3px color-mix(in srgb, var(--color-ink) 45%, transparent))"
                : "drop-shadow(1px 2px 2px color-mix(in srgb, var(--color-ink) 35%, transparent))",
              transition: "transform var(--duration-quick) var(--ease-groove), filter var(--duration-quick) var(--ease-groove)",
            }}
          >
            <g
              style={{
                transformOrigin: `${PIVOT_X}px ${PIVOT_Y}px`,
                transformBox: "view-box",
                transform: `rotate(${displayedAngleDeg}deg)`,
                transition: activeTracking ? "transform 250ms linear" : "transform var(--duration-slow) var(--ease-settle)",
              }}
            >
              <g transform={`rotate(${ARM_BASE_DEG} ${PIVOT_X} ${PIVOT_Y})`}>
                <line x1={PIVOT_X} y1={PIVOT_Y - 22} x2={PIVOT_X} y2={PIVOT_Y + 122} strokeWidth={3.5} strokeLinecap="round" className="stroke-ink" />
                <line x1={PIVOT_X} y1={PIVOT_Y} x2={PIVOT_X} y2={PIVOT_Y + 122} strokeWidth={1.8} strokeLinecap="round" className="stroke-paper" />
                <rect x={PIVOT_X - 5.5} y={PIVOT_Y - 23} width={11} height={13} rx={2} strokeWidth={1.5} className="fill-kraft stroke-ink" />
                <circle cx={PIVOT_X} cy={PIVOT_Y} r={5.5} strokeWidth={1.5} className="fill-mustard stroke-ink" />
                <rect x={PIVOT_X - 4.5} y={STYLUS_TIP_Y - 23} width={9} height={21} rx={1.5} strokeWidth={1.5} className="fill-wood-dark stroke-ink" />
                <rect x={PIVOT_X - 2.5} y={STYLUS_TIP_Y - 19} width={5} height={11} rx={0.5} className="fill-label-red" />
                <line x1={PIVOT_X + 4.5} y1={STYLUS_TIP_Y - 16} x2={PIVOT_X + 10} y2={STYLUS_TIP_Y - 14} strokeWidth={1.5} strokeLinecap="round" className="stroke-ink" />
                <circle cx={PIVOT_X} cy={STYLUS_TIP_Y} r={1.8} strokeWidth={0.8} className="fill-paper stroke-ink" />
              </g>
            </g>
          </g>
        </svg>
      </div>

      {state === "cueing" ? (
        <span className="pointer-events-none absolute top-3 left-3 rounded-sm border-2 border-ink bg-mustard px-2 py-0.5 font-label text-xs font-bold uppercase tracking-wider text-ink shadow-sm">
          Cueing
        </span>
      ) : null}

      {state === "skipping" ? (
        <span className="pointer-events-none absolute top-3 left-3 -rotate-3 rounded-sm border-2 border-ink bg-stamp-red px-2.5 py-0.5 font-label text-xs font-bold uppercase tracking-wider text-paper shadow-sm">
          Skipping
        </span>
      ) : null}
    </div>
  );
}
