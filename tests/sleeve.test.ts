import { describe, expect, it } from "vitest";
import { getSleeveDesign, hashSeed, SLEEVE_PATTERNS, SLEEVE_PALETTES } from "@/lib/sleeve";

describe("hashSeed", () => {
  it("matches FNV-1a 32-bit reference values", () => {
    expect(hashSeed("")).toBe(0x811c9dc5);
    expect(hashSeed("a")).toBe(0xe40c292c);
  });
});

describe("getSleeveDesign", () => {
  it("returns the same design for the same seed", () => {
    expect(getSleeveDesign("radiohead-reckoner")).toEqual(getSleeveDesign("radiohead-reckoner"));
  });
  it("produces a catalog number in RFL-0000 format, including for an empty seed", () => {
    expect(getSleeveDesign("abc").catalogNumber).toMatch(/^RFL-\d{4}$/);
    expect(getSleeveDesign("").catalogNumber).toMatch(/^RFL-\d{4}$/);
  });
  it("only uses known palettes, patterns, and rotations", () => {
    const d = getSleeveDesign("tyler-the-creator-see-you-again");
    expect(SLEEVE_PALETTES).toContain(d.palette);
    expect(SLEEVE_PATTERNS).toContain(d.pattern);
    expect([0, 90, 180, 270]).toContain(d.rotationDeg);
  });
  it("spreads 60 different seeds across at least 4 patterns and 4 palettes", () => {
    const designs = Array.from({ length: 60 }, (_, i) => getSleeveDesign(`track-${i}`));
    expect(new Set(designs.map((d) => d.pattern)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(designs.map((d) => d.palette)).size).toBeGreaterThanOrEqual(4);
  });
});
