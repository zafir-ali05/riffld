"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  PANEL_EXIT_MS,
  resolvePresencePhase,
  type PresencePhase,
} from "@/lib/motion";

export interface PresenceState {
  isMounted: boolean;
  phase: PresencePhase;
  isActive: boolean;
}

export function usePresence(
  isOpen: boolean,
  exitDurationMs: number = PANEL_EXIT_MS,
): PresenceState {
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<PresencePhase>(() =>
    isOpen ? (reducedMotion ? "open" : "entering") : "closed",
  );
  const phaseRef = useRef<PresencePhase>(phase);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const step = resolvePresencePhase(
      phaseRef.current,
      isOpen,
      reducedMotion,
      exitDurationMs,
    );

    if (step.nextPhase !== phaseRef.current) {
      phaseRef.current = step.nextPhase;
      setPhase(step.nextPhase);
    }

    let raf1: number | null = null;
    let raf2: number | null = null;
    let exitTimer: number | null = null;

    if (step.scheduleEnter) {
      raf1 = window.requestAnimationFrame(() => {
        raf1 = null;
        raf2 = window.requestAnimationFrame(() => {
          raf2 = null;
          phaseRef.current = "open";
          setPhase("open");
        });
      });
    } else if (step.scheduleExit) {
      exitTimer = window.setTimeout(() => {
        exitTimer = null;
        phaseRef.current = "closed";
        setPhase("closed");
      }, exitDurationMs);
    }

    return () => {
      if (raf1 !== null) {
        window.cancelAnimationFrame(raf1);
      }
      if (raf2 !== null) {
        window.cancelAnimationFrame(raf2);
      }
      if (exitTimer !== null) {
        window.clearTimeout(exitTimer);
      }
    };
  }, [isOpen, reducedMotion, exitDurationMs]);

  return {
    isMounted: phase !== "closed",
    phase,
    isActive: phase === "open",
  };
}
