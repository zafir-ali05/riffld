export const MOTION_MS = {
  quick: 160,
  standard: 480,
  slow: 900,
  cinematic: 1600,
} as const;

export const PLATTER_RPM = 33.333;
export const PLATTER_TARGET_DEG_PER_SEC = (PLATTER_RPM * 360) / 60;
export const PLATTER_SPINUP_MS = 550;
export const PLATTER_COAST_MS = 750;

export interface SequenceStep<T extends string = string> {
  id: T;
  durationMs: number;
}

export function getStaggerDelayMs(
  index: number,
  stepMs: number = 60,
  maxTotalMs: number = 480,
): number {
  if (!Number.isFinite(index) || index <= 0) {
    return 0;
  }
  if (!Number.isFinite(stepMs) || stepMs <= 0) {
    return 0;
  }
  if (!Number.isFinite(maxTotalMs) || maxTotalMs <= 0) {
    return 0;
  }
  return Math.min(index * stepMs, maxTotalMs);
}

export function stepPlatterVelocity(
  currentDegPerSec: number,
  isSpinning: boolean,
  dtMs: number,
): number {
  if (!Number.isFinite(dtMs) || dtMs <= 0) {
    return currentDegPerSec;
  }

  const base = Number.isFinite(currentDegPerSec) ? currentDegPerSec : 0;
  const rate = isSpinning
    ? PLATTER_TARGET_DEG_PER_SEC / PLATTER_SPINUP_MS
    : -PLATTER_TARGET_DEG_PER_SEC / PLATTER_COAST_MS;
  const next = base + rate * dtMs;

  return Math.min(Math.max(0, next), PLATTER_TARGET_DEG_PER_SEC);
}

export function getSequenceStepAt<T extends string>(
  steps: readonly SequenceStep<T>[],
  elapsedMs: number,
): { step: T | "done"; index: number } {
  if (steps.length === 0) {
    return { step: "done", index: 0 };
  }

  const elapsed = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
  let cursor = 0;

  for (let index = 0; index < steps.length; index++) {
    const item = steps[index];
    if (!item) {
      continue;
    }
    const duration =
      Number.isFinite(item.durationMs) && item.durationMs > 0 ? item.durationMs : 0;
    if (elapsed < cursor + duration) {
      return { step: item.id, index };
    }
    cursor += duration;
  }

  return { step: "done", index: steps.length };
}

export function getSequenceTotalMs(steps: readonly SequenceStep[]): number {
  let total = 0;
  for (const item of steps) {
    if (Number.isFinite(item.durationMs) && item.durationMs > 0) {
      total += item.durationMs;
    }
  }
  return total;
}
