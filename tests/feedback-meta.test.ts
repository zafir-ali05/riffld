import { describe, expect, it } from "vitest";
import { getFeedbackMeta } from "@/components/ui/FeedbackBadge";
import type { GuessFeedback } from "@/types/catalog";

const ALL: GuessFeedback[] = ["correct", "artist", "wrong", "skipped"];

describe("getFeedbackMeta stamps", () => {
  it("gives every feedback a short text label and an aria label, so color is never the only signal", () => {
    for (const f of ALL) {
      const meta = getFeedbackMeta(f);
      expect(meta.stampLabel.length).toBeGreaterThan(0);
      expect(meta.stampLabel.split(" ").length).toBeLessThanOrEqual(3);
      expect(meta.ariaLabel.length).toBeGreaterThan(0);
    }
  });
  it("uses distinct stamp labels", () => {
    expect(new Set(ALL.map((f) => getFeedbackMeta(f).stampLabel)).size).toBe(4);
  });
  it("uses the agreed copy", () => {
    expect(ALL.map((f) => getFeedbackMeta(f).stampLabel)).toEqual(["Sold", "Artist", "Nope", "Skip"]);
    expect(getFeedbackMeta("artist").ariaLabel).toBe("Right artist, wrong song");
  });
});
