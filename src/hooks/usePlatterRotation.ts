"use client";

import { useEffect, useRef, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { stepPlatterVelocity } from "@/lib/motion";
import { PLATTER_CENTER } from "@/lib/record-shop";

const MAX_FRAME_DT_MS = 100;
const COAST_STOP_THRESHOLD_DEG_PER_SEC = 0.5;

export function usePlatterRotation(
  ref: RefObject<SVGGElement | null>,
  isSpinning: boolean,
): void {
  const prefersReducedMotion = usePrefersReducedMotion();
  const angleRef = useRef(0);
  const velocityRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      velocityRef.current = 0;
      return;
    }

    if (
      typeof window === "undefined" ||
      typeof window.requestAnimationFrame !== "function"
    ) {
      return;
    }

    if (!isSpinning && velocityRef.current <= COAST_STOP_THRESHOLD_DEG_PER_SEC) {
      velocityRef.current = 0;
      return;
    }

    let frameId = 0;
    let lastTimeMs: number | null = null;
    let cancelled = false;

    const tick = (nowMs: number) => {
      if (cancelled) {
        return;
      }

      if (lastTimeMs !== null) {
        // Clamp frame delta so background tab throttling does not cause a large angle jump.
        const dtMs = Math.min(Math.max(0, nowMs - lastTimeMs), MAX_FRAME_DT_MS);
        const nextVelocity = stepPlatterVelocity(velocityRef.current, isSpinning, dtMs);
        velocityRef.current = nextVelocity;

        if (nextVelocity > 0) {
          angleRef.current = (angleRef.current + (nextVelocity * dtMs) / 1000) % 360;
          if (ref.current) {
            ref.current.setAttribute(
              "transform",
              `rotate(${angleRef.current} ${PLATTER_CENTER} ${PLATTER_CENTER})`,
            );
          }
        }
      }

      lastTimeMs = nowMs;

      if (isSpinning || velocityRef.current > COAST_STOP_THRESHOLD_DEG_PER_SEC) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        velocityRef.current = 0;
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, [ref, isSpinning, prefersReducedMotion]);
}
