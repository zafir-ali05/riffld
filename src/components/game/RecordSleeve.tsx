import type { CSSProperties, JSX } from "react";
import type { SleeveDesign, SleevePalette, SleevePattern } from "@/lib/sleeve";

export interface RecordSleeveProps {
  title: string;
  artist: string;
  design: SleeveDesign;
  size?: "sm" | "lg";
}

const PALETTE_BG_CLASS: Record<SleevePalette["background"], string> = {
  "label-red": "bg-label-red", mustard: "bg-mustard", teal: "bg-teal",
  paper: "bg-paper", vinyl: "bg-vinyl", kraft: "bg-kraft",
};
const PALETTE_TEXT_CLASS: Record<SleevePalette["ink"], string> = { paper: "text-paper", ink: "text-ink" };
const PALETTE_ACCENT_BG_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "bg-mustard", "label-red": "bg-label-red", teal: "bg-teal",
};
const PALETTE_ACCENT_FILL_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "fill-mustard", "label-red": "fill-label-red", teal: "fill-teal",
};
const PALETTE_ACCENT_STROKE_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "stroke-mustard", "label-red": "stroke-label-red", teal: "stroke-teal",
};
const PALETTE_INK_FILL_CLASS: Record<SleevePalette["ink"], string> = { paper: "fill-paper", ink: "fill-ink" };

const PEEK_VINYL_SHEEN_STYLE: CSSProperties = {
  backgroundImage:
    "conic-gradient(from 28deg at 50% 50%, transparent 0deg, color-mix(in srgb, var(--color-highlight) 16%, transparent) 22deg, color-mix(in srgb, var(--color-highlight) 5%, transparent) 46deg, transparent 70deg, transparent 180deg, color-mix(in srgb, var(--color-highlight) 14%, transparent) 202deg, color-mix(in srgb, var(--color-highlight) 4%, transparent) 226deg, transparent 250deg, transparent 360deg)",
  maskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 32%, black 34%, black 95%, transparent 96%)",
  WebkitMaskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 32%, black 34%, black 95%, transparent 96%)",
};

const RING_WEAR_STYLE: CSSProperties = {
  backgroundImage:
    "radial-gradient(circle at 50% 50%, transparent 55%, color-mix(in srgb, var(--color-shadow) 20%, transparent) 66%, color-mix(in srgb, var(--color-highlight) 6%, transparent) 71%, transparent 78%)",
};

const DOT_XS = [18, 40, 62, 84] as const;
const DOT_YS = [20, 42, 64] as const;

function SleevePatternGraphic({
  pattern,
  palette,
}: {
  pattern: SleevePattern;
  palette: SleevePalette;
}): JSX.Element {
  const accentFill = PALETTE_ACCENT_FILL_CLASS[palette.accent];
  const accentStroke = PALETTE_ACCENT_STROKE_CLASS[palette.accent];
  const inkFill = PALETTE_INK_FILL_CLASS[palette.ink];

  switch (pattern) {
    case "stripes":
      return (
        <g>
          <rect x="-10" y="14" width="120" height="10" className={`${accentFill} opacity-40`} />
          <rect x="-10" y="34" width="120" height="16" className={`${accentFill} opacity-30`} />
          <rect x="-10" y="58" width="120" height="7" className={`${inkFill} opacity-15`} />
          <rect x="-10" y="74" width="120" height="12" className={`${accentFill} opacity-40`} />
        </g>
      );
    case "sunburst":
      return (
        <g className={`${accentFill} opacity-35`}>
          <polygon points="50,50 0,0 25,0" />
          <polygon points="50,50 60,0 90,0" />
          <polygon points="50,50 100,20 100,52" />
          <polygon points="50,50 100,78 75,100" />
          <polygon points="50,50 40,100 10,100" />
          <polygon points="50,50 0,72 0,42" />
        </g>
      );
    case "dots":
      return (
        <g className={`${accentFill} opacity-40`}>
          {DOT_YS.map((cy) =>
            DOT_XS.map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" />),
          )}
        </g>
      );
    case "bars":
      return (
        <g>
          <rect x="8" y="42" width="14" height="58" className={`${accentFill} opacity-40`} />
          <rect x="27" y="24" width="14" height="76" className={`${accentFill} opacity-30`} />
          <rect x="46" y="54" width="14" height="46" className={`${inkFill} opacity-15`} />
          <rect x="65" y="16" width="14" height="84" className={`${accentFill} opacity-40`} />
          <rect x="84" y="36" width="10" height="64" className={`${accentFill} opacity-30`} />
        </g>
      );
    case "rings":
      return (
        <g fill="none">
          <circle cx="68" cy="34" r="14" strokeWidth="6" className={`${accentStroke} opacity-45`} />
          <circle cx="68" cy="34" r="28" strokeWidth="5" className={`${accentStroke} opacity-30`} />
          <circle cx="68" cy="34" r="42" strokeWidth="4" className={`${accentStroke} opacity-20`} />
        </g>
      );
    case "split":
      return (
        <g>
          <polygon points="0,0 100,0 0,100" className={`${accentFill} opacity-30`} />
          <circle cx="68" cy="68" r="18" className={`${inkFill} opacity-15`} />
        </g>
      );
  }
}

export function RecordSleeve({
  title,
  artist,
  design,
  size = "lg",
}: RecordSleeveProps): JSX.Element {
  const isSmall = size === "sm";
  const wrapperPadClass = isSmall ? "pr-5 sm:pr-6" : "pr-10 sm:pr-11";
  const sleeveSizeClass = isSmall
    ? "h-24 w-24 p-2 sm:h-28 sm:w-28 sm:p-2.5"
    : "h-44 w-44 p-3.5 sm:h-48 sm:w-48 sm:p-4";
  const titleClass = isSmall
    ? "line-clamp-2 font-display text-xs leading-tight"
    : "line-clamp-2 font-display text-base leading-tight sm:text-lg";
  const artistClass = isSmall
    ? "mt-0.5 truncate font-label text-[11px] font-medium opacity-85"
    : "mt-1 truncate font-label text-xs font-medium uppercase tracking-wide opacity-85";

  return (
    <div className={`relative inline-block max-w-full select-none ${wrapperPadClass}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[4%] right-0 z-0 aspect-square h-[92%] animate-sleeve-slide motion-reduce:animate-none"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md">
          <circle cx="50" cy="50" r="48" strokeWidth="1.2" className="fill-vinyl stroke-ink/20" />
          <circle cx="50" cy="50" r="41" fill="none" strokeWidth="0.8" className="stroke-vinyl-groove" />
          <circle cx="50" cy="50" r="35" fill="none" strokeWidth="0.6" className="stroke-ink/14" />
          <circle cx="50" cy="50" r="29" fill="none" strokeWidth="0.8" className="stroke-vinyl-groove" />
          <circle cx="50" cy="50" r="23" fill="none" strokeWidth="0.6" className="stroke-ink/14" />
          <circle
            cx="50"
            cy="50"
            r="16"
            strokeWidth="0.9"
            className={`${PALETTE_ACCENT_FILL_CLASS[design.palette.accent]} stroke-shadow/60`}
          />
          <circle cx="50" cy="50" r="3.2" strokeWidth="0.8" className="fill-metal stroke-shadow/60" />
          <circle cx="50" cy="50" r="1.3" className="fill-highlight/80" />
        </svg>
        <div className="pointer-events-none absolute inset-0 rounded-full" style={PEEK_VINYL_SHEEN_STYLE} />
      </div>

      <div
        className={`relative z-10 flex aspect-square flex-col justify-between overflow-hidden rounded-md border border-ink/18 shadow-md ring-1 ring-inset ring-highlight/10 ${sleeveSizeClass} ${PALETTE_BG_CLASS[design.palette.background]} ${PALETTE_TEXT_CLASS[design.palette.ink]}`}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <g transform={`rotate(${design.rotationDeg} 50 50)`}>
            <SleevePatternGraphic pattern={design.pattern} palette={design.palette} />
          </g>
        </svg>
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 texture-paper opacity-20 mix-blend-soft-light" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-65" style={RING_WEAR_STYLE} />

        <div className="relative z-10 flex items-center justify-between gap-1.5">
          <span
            aria-hidden="true"
            className={`shrink-0 rounded-xs border border-ink/20 ${isSmall ? "h-1.5 w-5" : "h-2 w-7"} ${PALETTE_ACCENT_BG_CLASS[design.palette.accent]}`}
          />
          <span className="font-mono text-[10px] font-medium tracking-wider uppercase opacity-90">
            {design.catalogNumber}
          </span>
        </div>

        <div className="relative z-10 min-w-0">
          <div className={titleClass}>{title}</div>
          <div className={artistClass}>{artist}</div>
        </div>
      </div>
    </div>
  );
}
