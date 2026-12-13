import type { JSX } from "react";
import type { SleeveDesign, SleevePalette, SleevePattern } from "@/lib/sleeve";

export interface RecordSleeveProps {
  title: string;
  artist: string;
  design: SleeveDesign;
  size?: "sm" | "lg";
}

const PALETTE_BG_CLASS: Record<SleevePalette["background"], string> = {
  "label-red": "bg-label-red",
  mustard: "bg-mustard",
  teal: "bg-teal",
  paper: "bg-paper",
  vinyl: "bg-vinyl",
  kraft: "bg-kraft",
};

const PALETTE_TEXT_CLASS: Record<SleevePalette["ink"], string> = {
  paper: "text-paper",
  ink: "text-ink",
};

const PALETTE_ACCENT_BG_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "bg-mustard",
  "label-red": "bg-label-red",
  teal: "bg-teal",
};

const PALETTE_ACCENT_FILL_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "fill-mustard",
  "label-red": "fill-label-red",
  teal: "fill-teal",
};

const PALETTE_ACCENT_STROKE_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "stroke-mustard",
  "label-red": "stroke-label-red",
  teal: "stroke-teal",
};

const PALETTE_INK_FILL_CLASS: Record<SleevePalette["ink"], string> = {
  paper: "fill-paper",
  ink: "fill-ink",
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
          <rect x="-10" y="14" width="120" height="10" className={`${accentFill} opacity-45`} />
          <rect x="-10" y="34" width="120" height="16" className={`${accentFill} opacity-35`} />
          <rect x="-10" y="58" width="120" height="7" className={`${inkFill} opacity-20`} />
          <rect x="-10" y="74" width="120" height="12" className={`${accentFill} opacity-45`} />
        </g>
      );
    case "sunburst":
      return (
        <g className={`${accentFill} opacity-40`}>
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
        <g className={`${accentFill} opacity-45`}>
          {DOT_YS.map((cy) =>
            DOT_XS.map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" />),
          )}
        </g>
      );
    case "bars":
      return (
        <g>
          <rect x="8" y="42" width="14" height="58" className={`${accentFill} opacity-45`} />
          <rect x="27" y="24" width="14" height="76" className={`${accentFill} opacity-35`} />
          <rect x="46" y="54" width="14" height="46" className={`${inkFill} opacity-20`} />
          <rect x="65" y="16" width="14" height="84" className={`${accentFill} opacity-45`} />
          <rect x="84" y="36" width="10" height="64" className={`${accentFill} opacity-35`} />
        </g>
      );
    case "rings":
      return (
        <g fill="none">
          <circle cx="68" cy="34" r="14" strokeWidth="6" className={`${accentStroke} opacity-50`} />
          <circle cx="68" cy="34" r="28" strokeWidth="5" className={`${accentStroke} opacity-35`} />
          <circle cx="68" cy="34" r="42" strokeWidth="4" className={`${accentStroke} opacity-25`} />
        </g>
      );
    case "split":
      return (
        <g>
          <polygon points="0,0 100,0 0,100" className={`${accentFill} opacity-35`} />
          <circle cx="68" cy="68" r="18" className={`${inkFill} opacity-20`} />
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
    ? "mt-0.5 truncate font-label text-[11px] font-medium opacity-90"
    : "mt-1 truncate font-label text-xs font-semibold uppercase tracking-wide opacity-90";

  return (
    <div className={`relative inline-block max-w-full select-none ${wrapperPadClass}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[4%] right-0 z-0 aspect-square h-[92%] animate-sleeve-slide"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-sm">
          <circle cx="50" cy="50" r="48" strokeWidth="2.5" className="fill-vinyl stroke-ink" />
          <circle cx="50" cy="50" r="40" fill="none" strokeWidth="1.2" className="stroke-vinyl-groove" />
          <circle cx="50" cy="50" r="32" fill="none" strokeWidth="1" className="stroke-vinyl-groove" />
          <circle cx="50" cy="50" r="24" fill="none" strokeWidth="1" className="stroke-vinyl-groove" />
          <circle
            cx="50"
            cy="50"
            r="16"
            strokeWidth="1.5"
            className={`${PALETTE_ACCENT_FILL_CLASS[design.palette.accent]} stroke-ink`}
          />
          <circle cx="50" cy="50" r="3.5" strokeWidth="1" className="fill-paper stroke-ink" />
        </svg>
      </div>

      <div
        className={`relative z-10 flex aspect-square flex-col justify-between overflow-hidden rounded-lg border-2 border-ink shadow-md ${sleeveSizeClass} ${PALETTE_BG_CLASS[design.palette.background]} ${PALETTE_TEXT_CLASS[design.palette.ink]}`}
      >
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <g transform={`rotate(${design.rotationDeg} 50 50)`}>
            <SleevePatternGraphic pattern={design.pattern} palette={design.palette} />
          </g>
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-1.5">
          <span
            aria-hidden="true"
            className={`shrink-0 rounded-xs border border-ink/40 ${isSmall ? "h-1.5 w-5" : "h-2 w-7"} ${PALETTE_ACCENT_BG_CLASS[design.palette.accent]}`}
          />
          <span className="font-mono text-[10px] font-bold tracking-wider uppercase">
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
