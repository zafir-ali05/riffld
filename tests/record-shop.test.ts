import { describe, expect, it } from "vitest";
import {
  getGrooveRings, getUnlockedRingCount, getTonearmAngleDeg,
  getTracklistSlotLabel, getPunchCardState,
  OUTER_GROOVE_RADIUS, LABEL_RADIUS, TONEARM_REST_DEG, TONEARM_START_DEG, TONEARM_END_DEG,
} from "@/lib/record-shop";
import { SNIPPET_DURATIONS_MS } from "@/types/catalog";

describe("getGrooveRings", () => {
  it("returns one contiguous ring per snippet window from the outer groove to the label", () => {
    const rings = getGrooveRings();
    expect(rings).toHaveLength(SNIPPET_DURATIONS_MS.length);
    expect(rings[0]?.outerRadius).toBe(OUTER_GROOVE_RADIUS);
    expect(rings[rings.length - 1]?.innerRadius).toBeCloseTo(LABEL_RADIUS, 6);
    for (let i = 1; i < rings.length; i++) {
      expect(rings[i]?.outerRadius).toBeCloseTo(rings[i - 1]!.innerRadius, 6);
    }
  });
  it("sizes each ring in proportion to the seconds it adds", () => {
    const rings = getGrooveRings();
    const band = OUTER_GROOVE_RADIUS - LABEL_RADIUS;
    expect(rings[0]!.outerRadius - rings[0]!.innerRadius).toBeCloseTo(band * (1000 / 16000), 6);
    expect(rings[5]!.outerRadius - rings[5]!.innerRadius).toBeCloseTo(band * (5000 / 16000), 6);
    expect(rings.map((r) => r.durationMs)).toEqual([...SNIPPET_DURATIONS_MS]);
  });
});

describe("getUnlockedRingCount", () => {
  it("unlocks attempt + 1 rings while playing", () => {
    expect(getUnlockedRingCount(0, "playing")).toBe(1);
    expect(getUnlockedRingCount(3, "playing")).toBe(4);
    expect(getUnlockedRingCount(5, "playing")).toBe(6);
  });
  it("clamps out-of-range attempts", () => {
    expect(getUnlockedRingCount(-2, "playing")).toBe(1);
    expect(getUnlockedRingCount(99, "playing")).toBe(6);
    expect(getUnlockedRingCount(Number.NaN, "playing")).toBe(1);
  });
  it("unlocks every ring once the round is over", () => {
    expect(getUnlockedRingCount(1, "won")).toBe(6);
    expect(getUnlockedRingCount(5, "lost")).toBe(6);
  });
});

describe("getTonearmAngleDeg", () => {
  it("rests off the record when not playing", () => {
    expect(getTonearmAngleDeg(5000, false)).toBe(TONEARM_REST_DEG);
  });
  it("tracks linearly from the outer groove to the label over 16 seconds", () => {
    expect(getTonearmAngleDeg(0, true)).toBe(TONEARM_START_DEG);
    expect(getTonearmAngleDeg(8000, true)).toBeCloseTo((TONEARM_START_DEG + TONEARM_END_DEG) / 2, 6);
    expect(getTonearmAngleDeg(20000, true)).toBe(TONEARM_END_DEG);
  });
  it("treats negative or non-finite elapsed time as the start", () => {
    expect(getTonearmAngleDeg(-100, true)).toBe(TONEARM_START_DEG);
    expect(getTonearmAngleDeg(Number.NaN, true)).toBe(TONEARM_START_DEG);
  });
});

describe("getTracklistSlotLabel", () => {
  it("labels six slots as side A then side B", () => {
    expect([0, 1, 2, 3, 4, 5].map(getTracklistSlotLabel)).toEqual(["A1", "A2", "A3", "B1", "B2", "B3"]);
  });
  it("throws on an index outside 0..5", () => {
    expect(() => getTracklistSlotLabel(6)).toThrow(RangeError);
    expect(() => getTracklistSlotLabel(-1)).toThrow(RangeError);
  });
});

describe("getPunchCardState", () => {
  it("punches one hole per streak day and rolls over every 10", () => {
    expect(getPunchCardState(0)).toEqual({ punched: 0, filledCards: 0 });
    expect(getPunchCardState(7)).toEqual({ punched: 7, filledCards: 0 });
    expect(getPunchCardState(10)).toEqual({ punched: 10, filledCards: 0 });
    expect(getPunchCardState(13)).toEqual({ punched: 3, filledCards: 1 });
    expect(getPunchCardState(20)).toEqual({ punched: 10, filledCards: 1 });
  });
  it("treats negative or non-integer streaks as zero or floored", () => {
    expect(getPunchCardState(-4)).toEqual({ punched: 0, filledCards: 0 });
    expect(getPunchCardState(3.9)).toEqual({ punched: 3, filledCards: 0 });
  });
});
