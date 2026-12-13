"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { getSequenceStepAt, type SequenceStep } from "@/lib/motion";

export interface UseSequenceResult<T extends string> {
  step: T | "done";
  isRunning: boolean;
  skip: () => void;
}

interface SequencePhase<T extends string> {
  active: boolean;
  stepsKey: string;
  step: T | "done";
}

function getStepsKey<T extends string>(steps: readonly SequenceStep<T>[]): string {
  return steps.map((item) => `${item.id}:${item.durationMs}`).join("|");
}

export function useSequence<T extends string>(
  steps: readonly SequenceStep<T>[],
  active: boolean,
): UseSequenceResult<T> {
  const prefersReducedMotion = usePrefersReducedMotion();
  const stepsKey = getStepsKey(steps);
  const initialStep = getSequenceStepAt(steps, 0).step;

  const [phase, setPhase] = useState<SequencePhase<T>>(() => ({
    active,
    stepsKey,
    step: active && !prefersReducedMotion ? initialStep : "done",
  }));

  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearTimeouts(): void {
    for (const handle of timeoutsRef.current) {
      clearTimeout(handle);
    }
    timeoutsRef.current = [];
  }

  if (phase.active !== active || phase.stepsKey !== stepsKey) {
    setPhase({
      active,
      stepsKey,
      step: active && !prefersReducedMotion ? initialStep : "done",
    });
  }

  useEffect(() => {
    clearTimeouts();

    if (!active || prefersReducedMotion) {
      return clearTimeouts;
    }

    const startStep = getSequenceStepAt(steps, 0).step;
    if (startStep === "done") {
      return clearTimeouts;
    }

    let cumulativeMs = 0;
    const handles: ReturnType<typeof setTimeout>[] = [];

    for (let index = 0; index < steps.length; index++) {
      const item = steps[index];
      if (!item) {
        continue;
      }
      const durationMs =
        Number.isFinite(item.durationMs) && item.durationMs > 0 ? item.durationMs : 0;
      if (durationMs === 0) {
        continue;
      }

      cumulativeMs += durationMs;
      const nextStep = getSequenceStepAt(steps, cumulativeMs).step;
      const handle = setTimeout(() => {
        setPhase((prev) => {
          if (!prev.active || prev.stepsKey !== stepsKey) {
            return prev;
          }
          return { ...prev, step: nextStep };
        });
      }, cumulativeMs);
      handles.push(handle);
    }

    timeoutsRef.current = handles;

    return clearTimeouts;
    // stepsKey encodes the sequence ids and durations so inline step arrays do not reset timers.
  }, [active, prefersReducedMotion, stepsKey]);

  function skip(): void {
    clearTimeouts();
    setPhase((prev) => (prev.step === "done" ? prev : { ...prev, step: "done" }));
  }

  if (!active || prefersReducedMotion || initialStep === "done") {
    return {
      step: "done",
      isRunning: false,
      skip,
    };
  }

  const currentStep = phase.active === active && phase.stepsKey === stepsKey ? phase.step : initialStep;

  return {
    step: currentStep,
    isRunning: currentStep !== "done",
    skip,
  };
}
