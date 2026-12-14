"use client";

import type { JSX } from "react";
import { Infinity as InfinityIcon } from "lucide-react";
import { TransitionLink } from "@/components/ui/TransitionLink";

export interface AllGenresCardProps {
  totalTracks: number;
  rootCount: number;
  isActive: boolean;
  onSelectAllGenres?: () => void;
}

const ALL_CARD_BASE =
  "pressable flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function AllGenresCard({
  totalTracks,
  rootCount,
  isActive,
  onSelectAllGenres,
}: AllGenresCardProps): JSX.Element {
  const cardClass = `${ALL_CARD_BASE} ${
    isActive
      ? "border-ink/30 bg-paper-dark/70 ring-1 ring-mustard/70"
      : "border-ink/15 bg-paper-dark/45 hover:border-ink/30 hover:bg-paper-dark/70"
  }`;

  const body = (
    <>
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-sheet text-ink shadow-xs">
          <InfinityIcon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="font-display text-base font-medium leading-tight text-ink">
            All Genres (Random)
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-ink-muted">
            {totalTracks.toLocaleString()} {totalTracks === 1 ? "record" : "records"} across{" "}
            {rootCount} {rootCount === 1 ? "crate" : "crates"}
          </div>
        </div>
      </div>
      <span className="shrink-0 rounded-md border border-ink/15 bg-sheet px-2.5 py-1 font-label text-xs font-medium text-ink shadow-xs">
        {isActive ? "Active" : "Practice"}
      </span>
    </>
  );

  return (
    <div className="mt-4">
      {onSelectAllGenres !== undefined ? (
        <button type="button" onClick={onSelectAllGenres} className={cardClass}>
          {body}
        </button>
      ) : (
        <TransitionLink
          href="/"
          ariaLabel={`All Genres (Random), ${totalTracks.toLocaleString()} records`}
          className={cardClass}
        >
          {body}
        </TransitionLink>
      )}
    </div>
  );
}
