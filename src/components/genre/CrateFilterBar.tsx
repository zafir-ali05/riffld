"use client";

import { useRef, type JSX, type KeyboardEvent } from "react";
import type { CrateFilter } from "@/components/genre/GenrePicker";

export interface CrateFilterBarProps {
  filter: CrateFilter;
  onFilterChange: (nextFilter: CrateFilter) => void;
  visibleCount: number;
  totalTracks: number;
  completedDailyCount: number;
}

const FILTER_OPTIONS: readonly { id: CrateFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "daily", label: "Daily only" },
];

export function CrateFilterBar({
  filter,
  onFilterChange,
  visibleCount,
  totalTracks,
  completedDailyCount,
}: CrateFilterBarProps): JSX.Element {
  const filterButtonRefs = useRef<Partial<Record<CrateFilter, HTMLButtonElement | null>>>({});

  const handleFilterKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }
    event.preventDefault();
    const nextFilter: CrateFilter = filter === "all" ? "daily" : "all";
    onFilterChange(nextFilter);
    filterButtonRefs.current[nextFilter]?.focus();
  };

  const summaryText =
    filter === "daily"
      ? `${completedDailyCount}/${visibleCount} played today`
      : `${visibleCount} ${visibleCount === 1 ? "crate" : "crates"}, ${totalTracks.toLocaleString()} ${totalTracks === 1 ? "record" : "records"}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div
        role="group"
        aria-label="Crate mode filter"
        onKeyDown={handleFilterKeyDown}
        className="relative inline-grid grid-cols-2 rounded-lg border border-ink/12 bg-paper-dark/65 p-1"
      >
        <span
          aria-hidden="true"
          style={{ transform: `translateX(${filter === "daily" ? 100 : 0}%)` }}
          className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-md border border-brass/35 bg-sheet shadow-xs transition-transform duration-300 ease-(--ease-out-quart) motion-reduce:transition-none"
        />
        {FILTER_OPTIONS.map(({ id, label }) => (
          <button
            key={id}
            ref={(el) => {
              filterButtonRefs.current[id] = el;
            }}
            type="button"
            aria-pressed={filter === id}
            onClick={() => onFilterChange(id)}
            className={`relative z-10 rounded-md px-3 py-1 font-label text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
              filter === id ? "text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-ink-muted">{summaryText}</p>
    </div>
  );
}
