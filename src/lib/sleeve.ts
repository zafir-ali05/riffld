export const SLEEVE_PATTERNS = ["stripes", "sunburst", "dots", "bars", "rings", "split"] as const;
export type SleevePattern = (typeof SLEEVE_PATTERNS)[number];

export const SLEEVE_PALETTES = [
  { background: "label-red", ink: "paper", accent: "mustard" },
  { background: "mustard", ink: "ink", accent: "label-red" },
  { background: "teal", ink: "paper", accent: "mustard" },
  { background: "paper", ink: "ink", accent: "teal" },
  { background: "vinyl", ink: "paper", accent: "label-red" },
  { background: "kraft", ink: "ink", accent: "teal" },
] as const;
export type SleevePalette = (typeof SLEEVE_PALETTES)[number];

const ROTATIONS = [0, 90, 180, 270] as const;

export interface SleeveDesign {
  palette: SleevePalette;
  pattern: SleevePattern;
  rotationDeg: 0 | 90 | 180 | 270;
  catalogNumber: string;
}

/**
 * Computes an unsigned 32-bit FNV-1a hash over UTF-16 code units.
 */
export function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Derives a deterministic procedural sleeve design from an arbitrary seed string.
 */
export function getSleeveDesign(seed: string): SleeveDesign {
  const h = hashSeed(seed);
  const palette = SLEEVE_PALETTES[h % SLEEVE_PALETTES.length] ?? SLEEVE_PALETTES[0];
  const pattern = SLEEVE_PATTERNS[(h >>> 8) % SLEEVE_PATTERNS.length] ?? SLEEVE_PATTERNS[0];
  const rotationDeg = ROTATIONS[(h >>> 16) % ROTATIONS.length] ?? 0;
  const digits = String((h >>> 4) % 10000).padStart(4, "0");

  return {
    palette,
    pattern,
    rotationDeg,
    catalogNumber: `RFL-${digits}`,
  };
}
