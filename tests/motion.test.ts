import { describe, expect, it } from "vitest";
import {
  getStaggerDelayMs,
  stepPlatterVelocity,
  getSequenceStepAt,
  getSequenceTotalMs,
  resolvePresencePhase,
  PANEL_ENTER_MS,
  PANEL_EXIT_MS,
  PLATTER_TARGET_DEG_PER_SEC,
  PLATTER_SPINUP_MS,
  PLATTER_COAST_MS,
  type PresencePhase,
} from "@/lib/motion";

describe("getStaggerDelayMs", () => {
  it("multiplies index by stepMs and caps at maxTotalMs", () => {
    expect(getStaggerDelayMs(0, 60, 480)).toBe(0);
    expect(getStaggerDelayMs(3, 60, 480)).toBe(180);
    expect(getStaggerDelayMs(20, 60, 480)).toBe(480);
  });
  it("clamps negative indices to 0", () => {
    expect(getStaggerDelayMs(-2, 60, 480)).toBe(0);
  });
});

describe("stepPlatterVelocity", () => {
  it("ramps smoothly toward target speed when spinning and caps at target", () => {
    const mid = stepPlatterVelocity(0, true, PLATTER_SPINUP_MS / 2);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(PLATTER_TARGET_DEG_PER_SEC);
    const full = stepPlatterVelocity(0, true, PLATTER_SPINUP_MS * 2);
    expect(full).toBe(PLATTER_TARGET_DEG_PER_SEC);
  });
  it("coasts smoothly down to 0 when stopped and never goes negative", () => {
    const mid = stepPlatterVelocity(PLATTER_TARGET_DEG_PER_SEC, false, PLATTER_COAST_MS / 2);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(PLATTER_TARGET_DEG_PER_SEC);
    const stopped = stepPlatterVelocity(PLATTER_TARGET_DEG_PER_SEC, false, PLATTER_COAST_MS * 2);
    expect(stopped).toBe(0);
  });
  it("clamps non-finite or negative dtMs to no change", () => {
    expect(stepPlatterVelocity(100, true, -10)).toBe(100);
    expect(stepPlatterVelocity(100, false, Number.NaN)).toBe(100);
  });
});

describe("getSequenceStepAt", () => {
  const steps = [
    { id: "lift", durationMs: 400 },
    { id: "slide", durationMs: 600 },
    { id: "flip", durationMs: 600 },
  ] as const;

  it("computes total duration", () => {
    expect(getSequenceTotalMs(steps)).toBe(1600);
  });
  it("returns the active step for elapsed timestamps and done past the end", () => {
    expect(getSequenceStepAt(steps, 0)).toEqual({ step: "lift", index: 0 });
    expect(getSequenceStepAt(steps, 399)).toEqual({ step: "lift", index: 0 });
    expect(getSequenceStepAt(steps, 400)).toEqual({ step: "slide", index: 1 });
    expect(getSequenceStepAt(steps, 1000)).toEqual({ step: "flip", index: 2 });
    expect(getSequenceStepAt(steps, 1600)).toEqual({ step: "done", index: 3 });
  });
  it("returns done immediately for an empty sequence", () => {
    expect(getSequenceStepAt([], 0)).toEqual({ step: "done", index: 0 });
  });
});

describe("presence engine constants and resolvePresencePhase", () => {
  it("exports positive panel enter and exit timings", () => {
    expect(PANEL_ENTER_MS).toBe(340);
    expect(PANEL_EXIT_MS).toBe(210);
  });

  it("mounts as entering and requests enter frames when opening from closed", () => {
    const step = resolvePresencePhase("closed", true, false, PANEL_EXIT_MS);
    expect(step).toEqual({
      nextPhase: "entering" satisfies PresencePhase,
      scheduleEnter: true,
      scheduleExit: false,
    });
  });

  it("settles immediately to open when reduced motion is enabled", () => {
    expect(resolvePresencePhase("closed", true, true, PANEL_EXIT_MS)).toEqual({
      nextPhase: "open",
      scheduleEnter: false,
      scheduleExit: false,
    });
    expect(resolvePresencePhase("entering", true, true, PANEL_EXIT_MS)).toEqual({
      nextPhase: "open",
      scheduleEnter: false,
      scheduleExit: false,
    });
  });

  it("keeps open phase stable without rescheduling", () => {
    expect(resolvePresencePhase("open", true, false, PANEL_EXIT_MS)).toEqual({
      nextPhase: "open",
      scheduleEnter: false,
      scheduleExit: false,
    });
  });

  it("transitions open or entering to exiting and schedules exit timer when closing", () => {
    expect(resolvePresencePhase("open", false, false, PANEL_EXIT_MS)).toEqual({
      nextPhase: "exiting",
      scheduleEnter: false,
      scheduleExit: true,
    });
    expect(resolvePresencePhase("entering", false, false, PANEL_EXIT_MS)).toEqual({
      nextPhase: "exiting",
      scheduleEnter: false,
      scheduleExit: true,
    });
  });

  it("closes immediately when already closed, reduced motion is on, or exit duration is zero", () => {
    expect(resolvePresencePhase("closed", false, false, PANEL_EXIT_MS)).toEqual({
      nextPhase: "closed",
      scheduleEnter: false,
      scheduleExit: false,
    });
    expect(resolvePresencePhase("open", false, true, PANEL_EXIT_MS)).toEqual({
      nextPhase: "closed",
      scheduleEnter: false,
      scheduleExit: false,
    });
    expect(resolvePresencePhase("open", false, false, 0)).toEqual({
      nextPhase: "closed",
      scheduleEnter: false,
      scheduleExit: false,
    });
  });

  it("recovers back toward open when reopened mid-exit", () => {
    expect(resolvePresencePhase("exiting", true, false, PANEL_EXIT_MS)).toEqual({
      nextPhase: "open",
      scheduleEnter: false,
      scheduleExit: false,
    });
  });
});
