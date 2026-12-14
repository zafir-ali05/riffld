"use client";

import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import { TonearmSvg } from "@/components/game/TonearmSvg";
import { usePlatterRotation } from "@/hooks/usePlatterRotation";
import { MOTION_MS } from "@/lib/motion";
import {
  getGrooveRings,
  LABEL_RADIUS,
  PLATTER_CENTER,
  PLATTER_SIZE,
  TONEARM_START_DEG,
  type GrooveRing,
} from "@/lib/record-shop";

export interface TurntableProps {
  unlockedRings: number;
  isSpinning: boolean;
  tonearmAngleDeg: number;
  state: "idle" | "cueing" | "playing" | "skipping";
}

const GROOVE_RINGS = getGrooveRings();
const GROOVE_GLINTS = [40, 56, 72, 87] as const;

const VINYL_SHEEN_STYLE: CSSProperties = {
  backgroundImage:
    "conic-gradient(from 28deg at 50% 50%, transparent 0deg, color-mix(in srgb, var(--color-highlight) 14%, transparent) 22deg, color-mix(in srgb, var(--color-highlight) 4%, transparent) 46deg, transparent 70deg, transparent 180deg, color-mix(in srgb, var(--color-highlight) 12%, transparent) 202deg, color-mix(in srgb, var(--color-highlight) 3%, transparent) 226deg, transparent 250deg, transparent 360deg)",
  maskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 34%, black 35.5%, black 95.5%, transparent 96.5%)",
  WebkitMaskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 34%, black 35.5%, black 95.5%, transparent 96.5%)",
};

function getMicroGrooveRadii(ring: GrooveRing): number[] {
  const width = ring.outerRadius - ring.innerRadius;
  const count = Math.max(1, Math.floor((width - 0.8) / 1.8));
  const step = width / (count + 1);
  return Array.from({ length: count }, (_, idx) => ring.outerRadius - step * (idx + 1));
}

const RING_MICRO_GROOVES = GROOVE_RINGS.map((ring) => getMicroGrooveRadii(ring));

export function Turntable({
  unlockedRings,
  isSpinning,
  tonearmAngleDeg,
  state,
}: TurntableProps): JSX.Element {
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

  return (
    <div aria-hidden="true" className="rounded-xl border border-ink/15 surface-walnut p-1.5 sm:p-2">
      <div className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-lg border border-shadow/60 bg-wood-dark/40 shadow-inner">
        <div className="view-transition-record absolute top-[10%] left-[2%] h-4/5 w-4/5 rounded-full surface-aluminum">
          <svg viewBox={`0 0 ${PLATTER_SIZE} ${PLATTER_SIZE}`} className="absolute inset-0 h-full w-full">
            <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={97.6} strokeWidth={0.75} className="fill-vinyl stroke-ink/20" />
            <g ref={platterRef}>
              {GROOVE_RINGS.map((ring, ringIdx) => {
                const isUnlocked = ring.index < unlockedRings;
                const midRadius = (ring.outerRadius + ring.innerRadius) / 2;
                const ringWidth = ring.outerRadius - ring.innerRadius;
                const circumference = 2 * Math.PI * midRadius;
                const microGrooves = RING_MICRO_GROOVES[ringIdx] ?? [];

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
                      className="stroke-brass/20 transition-[stroke-dashoffset] duration-(--duration-slow) ease-groove motion-reduce:transition-none"
                    />
                    {microGrooves.map((microRadius) => (
                      <circle
                        key={microRadius} cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={microRadius}
                        fill="none" strokeWidth={0.32}
                        className={isUnlocked ? "stroke-ink/12" : "stroke-ink/6"}
                      />
                    ))}
                    <circle
                      cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={ring.innerRadius}
                      fill="none" strokeWidth={0.55}
                      className={isUnlocked ? "stroke-ink/18" : "stroke-ink/8"}
                    />
                  </g>
                );
              })}

              {GROOVE_GLINTS.map((radius, idx) => (
                <circle
                  key={radius} cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={radius}
                  fill="none" strokeWidth={0.55} strokeDasharray="10 185" strokeLinecap="round"
                  transform={`rotate(${idx * 42 - 30} ${PLATTER_CENTER} ${PLATTER_CENTER})`}
                  className="stroke-highlight/14"
                />
              ))}

              <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={LABEL_RADIUS} strokeWidth={0.75} className="fill-sheet stroke-ink/25" />
              <path d="M 67.47 92 A 33.5 33.5 0 0 1 132.53 92 Z" className="fill-label-red" />
              <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={LABEL_RADIUS - 2.5} fill="none" strokeWidth={0.45} className="stroke-ink/20" />
              <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={10.5} fill="none" strokeWidth={0.4} className="stroke-ink/20" />
              <text x={PLATTER_CENTER} y={PLATTER_CENTER - 14.5} textAnchor="middle" className="fill-paper font-display text-[9px] font-medium tracking-[0.18em]">
                RIFFLD
              </text>
              <text x={PLATTER_CENTER} y={PLATTER_CENTER + 14.5} textAnchor="middle" className="fill-ink font-mono text-[4.8px] font-semibold tracking-widest">
                33⅓ RPM
              </text>
              <text x={PLATTER_CENTER} y={PLATTER_CENTER + 21} textAnchor="middle" className="fill-ink-muted font-mono text-[3.8px] uppercase tracking-[0.14em]">
                HOUSE PRESSING
              </text>
            </g>
          </svg>

          <div className="pointer-events-none absolute inset-0 rounded-full" style={VINYL_SHEEN_STYLE} />

          <svg viewBox={`0 0 ${PLATTER_SIZE} ${PLATTER_SIZE}`} className="pointer-events-none absolute inset-0 h-full w-full">
            <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={3.5} strokeWidth={0.6} className="fill-metal stroke-shadow/70" />
            <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={1.8} strokeWidth={0.5} className="fill-highlight/80 stroke-metal-dark" />
            <circle cx={PLATTER_CENTER} cy={PLATTER_CENTER} r={0.8} className="fill-shadow/85" />
          </svg>
        </div>

        <TonearmSvg displayedAngleDeg={displayedAngleDeg} activeTracking={activeTracking} isCueing={state === "cueing"} />

        {state === "cueing" || state === "skipping" ? (
          <span
            className={`pointer-events-none absolute top-2.5 left-6 inline-flex items-center gap-1.5 rounded-full border border-ink/20 bg-sheet/95 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider shadow-xs ${
              state === "skipping" ? "text-stamp-red" : "text-ink"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${state === "skipping" ? "bg-stamp-red" : "bg-mustard"}`} />
            {state === "cueing" ? "Cueing" : "Skipping"}
          </span>
        ) : null}
      </div>
    </div>
  );
}
