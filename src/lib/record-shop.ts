import { MAX_ATTEMPTS, SNIPPET_DURATIONS_MS, type RoundStatus } from "@/types/catalog";

export const PLATTER_SIZE = 200;
export const PLATTER_CENTER = 100;
export const OUTER_GROOVE_RADIUS = 96;
export const LABEL_RADIUS = 34;
export const TONEARM_REST_DEG = -28;
export const TONEARM_START_DEG = 0;
export const TONEARM_END_DEG = 24;
export const PUNCH_CARD_SIZE = 10;

export interface GrooveRing {
  index: number;
  durationMs: number;
  outerRadius: number;
  innerRadius: number;
}

export interface PunchCardState {
  punched: number;
  filledCards: number;
}

function clampAttempt(attempt: number): number {
  if (!Number.isFinite(attempt)) {
    return 0;
  }
  return Math.min(Math.max(0, Math.trunc(attempt)), MAX_ATTEMPTS - 1);
}

/**
 * Returns concentric groove rings from the outer rim inward to the center label,
 * sized in proportion to the extra playback time each attempt unlocks.
 */
export function getGrooveRings(): readonly GrooveRing[] {
  const totalDurationMs = SNIPPET_DURATIONS_MS[SNIPPET_DURATIONS_MS.length - 1];
  if (!totalDurationMs || totalDurationMs <= 0) {
    return [];
  }

  const bandWidth = OUTER_GROOVE_RADIUS - LABEL_RADIUS;
  const rings: GrooveRing[] = [];
  let previousDurationMs = 0;
  let outerRadius = OUTER_GROOVE_RADIUS;

  for (let index = 0; index < SNIPPET_DURATIONS_MS.length; index++) {
    const durationMs = SNIPPET_DURATIONS_MS[index];
    if (durationMs === undefined) {
      continue;
    }
    const deltaMs = durationMs - previousDurationMs;
    const width = bandWidth * (deltaMs / totalDurationMs);
    const innerRadius = outerRadius - width;

    rings.push({
      index,
      durationMs,
      outerRadius,
      innerRadius,
    });

    previousDurationMs = durationMs;
    outerRadius = innerRadius;
  }

  return rings;
}

export function getUnlockedRingCount(attempt: number, status: RoundStatus): number {
  if (status !== "playing") {
    return MAX_ATTEMPTS;
  }
  return clampAttempt(attempt) + 1;
}

export function getTonearmAngleDeg(elapsedMs: number, isPlaying: boolean): number {
  if (!isPlaying) {
    return TONEARM_REST_DEG;
  }

  const totalDurationMs = SNIPPET_DURATIONS_MS[SNIPPET_DURATIONS_MS.length - 1];
  if (!totalDurationMs || totalDurationMs <= 0 || !Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return TONEARM_START_DEG;
  }

  const clampedElapsedMs = Math.min(elapsedMs, totalDurationMs);
  const progress = clampedElapsedMs / totalDurationMs;
  return TONEARM_START_DEG + (TONEARM_END_DEG - TONEARM_START_DEG) * progress;
}

export function getTracklistSlotLabel(index: number): string {
  if (!Number.isInteger(index) || index < 0 || index >= MAX_ATTEMPTS) {
    throw new RangeError(`Tracklist slot index must be an integer between 0 and ${MAX_ATTEMPTS - 1}`);
  }

  const half = MAX_ATTEMPTS / 2;
  const side = index < half ? "A" : "B";
  const trackNumber = (index % half) + 1;
  return `${side}${trackNumber}`;
}

export function getPunchCardState(currentStreak: number): PunchCardState {
  if (!Number.isFinite(currentStreak)) {
    return { punched: 0, filledCards: 0 };
  }

  const normalized = Math.max(0, Math.floor(currentStreak));
  if (normalized === 0) {
    return { punched: 0, filledCards: 0 };
  }

  const remainder = normalized % PUNCH_CARD_SIZE;
  const punched = remainder === 0 ? PUNCH_CARD_SIZE : remainder;
  const filledCards = (normalized - punched) / PUNCH_CARD_SIZE;
  return { punched, filledCards };
}
