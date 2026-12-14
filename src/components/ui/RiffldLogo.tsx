import type { JSX } from "react";

export interface RiffldLogoProps {
  compact?: boolean;
}

export function RiffldLogo({ compact = false }: RiffldLogoProps): JSX.Element {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        aria-hidden="true"
        className="h-7 w-7 shrink-0"
      >
        <circle
          cx="14"
          cy="14"
          r="12.5"
          fill="none"
          strokeWidth="1.1"
          className="stroke-ink/85"
        />
        <circle
          cx="14"
          cy="14"
          r="9.75"
          fill="none"
          strokeWidth="0.65"
          className="stroke-ink/35"
        />
        <circle
          cx="14"
          cy="14"
          r="7.25"
          fill="none"
          strokeWidth="0.65"
          className="stroke-ink/25"
        />
        <circle
          cx="14"
          cy="14"
          r="4.5"
          strokeWidth="1.15"
          className="fill-label-red/12 stroke-label-red"
        />
        <circle cx="14" cy="14" r="1.5" className="fill-ink" />
      </svg>
      <span className="inline-flex items-baseline gap-2">
        <span className="font-display text-2xl leading-none tracking-tight text-ink">
          Riffld
        </span>
        {!compact && (
          <span className="hidden font-mono text-[10px] font-medium uppercase tracking-widest text-ink-muted sm:inline">
            RECORD DESK
          </span>
        )}
      </span>
    </span>
  );
}
