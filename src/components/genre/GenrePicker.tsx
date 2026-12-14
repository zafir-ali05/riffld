"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { Infinity as InfinityIcon } from "lucide-react";
import { Crate } from "@/components/genre/Crate";
import { SubgenreDrawer } from "@/components/genre/SubgenreDrawer";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  countCompletedRootDailies,
  getRootProgressSummary,
  loadTodayDailyProgressByChannel,
  type RootChannelItem,
} from "@/lib/crate-progress";
import { getStaggerDelayMs } from "@/lib/motion";
import type { DailyRoundProgress } from "@/types/catalog";

export type CrateFilter = "all" | "daily";

export interface GenrePickerProps {
  rootGenres: readonly RootChannelItem[];
  totalTracks: number;
  totalMicroGenres?: number;
  activeChannelId?: string;
  initialRootId?: string;
  initialFilter?: CrateFilter;
  onSelectAllGenres?: () => void;
}

const FILTER_OPTIONS: readonly { id: CrateFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "daily", label: "Daily only" },
];
const ALL_CARD_BASE =
  "pressable flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

function resolveRootId(rootGenres: readonly RootChannelItem[], candidate?: string): string | null {
  if (candidate === undefined || candidate.length === 0) return null;
  if (rootGenres.some((item) => item.id === candidate)) return candidate;
  const rootPart = candidate.split(".")[0];
  return rootPart !== undefined && rootGenres.some((item) => item.id === rootPart) ? rootPart : null;
}

export function GenrePicker({
  rootGenres,
  totalTracks,
  totalMicroGenres: _totalMicroGenres,
  activeChannelId,
  initialRootId,
  initialFilter = "all",
  onSelectAllGenres,
}: GenrePickerProps): JSX.Element | null {
  const validInitialRootId = resolveRootId(rootGenres, initialRootId);
  const [openRootId, setOpenRootId] = useState<string | null>(validInitialRootId);
  const [syncedInitialRootId, setSyncedInitialRootId] = useState<string | null>(validInitialRootId);
  const [filter, setFilter] = useState<CrateFilter>(initialFilter);
  const [syncedInitialFilter, setSyncedInitialFilter] = useState<CrateFilter>(initialFilter);
  const [progressByChannel, setProgressByChannel] = useState<Record<string, DailyRoundProgress>>({});

  if (validInitialRootId !== syncedInitialRootId) {
    setSyncedInitialRootId(validInitialRootId);
    setOpenRootId(validInitialRootId);
  }
  if (initialFilter !== syncedInitialFilter) {
    setSyncedInitialFilter(initialFilter);
    setFilter(initialFilter);
  }

  const browserRef = useRef<HTMLDivElement | null>(null);
  const crateButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const shouldFocusBrowserRef = useRef(false);
  const returnFocusRootIdRef = useRef<string | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setProgressByChannel(loadTodayDailyProgressByChannel(rootGenres));
  }, [rootGenres]);

  useEffect(() => {
    if (openRootId === null) {
      const targetRootId = returnFocusRootIdRef.current;
      returnFocusRootIdRef.current = null;
      if (targetRootId !== null) crateButtonRefs.current[targetRootId]?.focus();
      return;
    }
    if (!shouldFocusBrowserRef.current) return;
    shouldFocusBrowserRef.current = false;
    const browserEl = browserRef.current;
    if (browserEl === null) return;
    const heading = browserEl.querySelector("h2");
    if (heading instanceof HTMLElement) {
      if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    } else {
      browserEl.focus({ preventScroll: true });
    }
    browserEl.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  }, [openRootId, prefersReducedMotion]);

  if (rootGenres.length === 0) return null;

  const visibleRoots = filter === "daily"
    ? rootGenres.filter((r) => r.dailyEligible || r.subgenres.some((s) => s.dailyEligible || s.microGenres.some((m) => m.dailyEligible)))
    : rootGenres;
  const activeRoot = openRootId !== null ? visibleRoots.find((item) => item.id === openRootId) : undefined;
  const activeRootFromChannel = resolveRootId(rootGenres, activeChannelId);
  const completedDailyCount = countCompletedRootDailies(visibleRoots, progressByChannel);
  const isAllGenresActive = activeChannelId === "all";
  const allCardClass = `${ALL_CARD_BASE} ${
    isAllGenresActive
      ? "border-ink/30 bg-paper-dark/70 ring-1 ring-mustard/70"
      : "border-ink/15 bg-paper-dark/45 hover:border-ink/30 hover:bg-paper-dark/70"
  }`;
  const allCardBody = (
    <>
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-sheet text-ink shadow-xs">
          <InfinityIcon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="font-display text-base font-medium leading-tight text-ink">All Genres (Random)</div>
          <div className="mt-0.5 font-mono text-[11px] text-ink-muted">
            {totalTracks.toLocaleString()} {totalTracks === 1 ? "record" : "records"} across {rootGenres.length} {rootGenres.length === 1 ? "crate" : "crates"}
          </div>
        </div>
      </div>
      <span className="shrink-0 rounded-md border border-ink/15 bg-sheet px-2.5 py-1 font-label text-xs font-medium text-ink shadow-xs">
        {isAllGenresActive ? "Active" : "Practice"}
      </span>
    </>
  );

  const handleToggleCrate = (rootId: string): void => {
    returnFocusRootIdRef.current = null;
    shouldFocusBrowserRef.current = openRootId !== rootId;
    setOpenRootId(openRootId === rootId ? null : rootId);
  };
  const handleCloseBrowser = (): void => {
    if (openRootId !== null) returnFocusRootIdRef.current = openRootId;
    shouldFocusBrowserRef.current = false;
    setOpenRootId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="Crate mode filter" className="inline-grid grid-cols-2 gap-1 rounded-lg border border-ink/12 bg-paper-dark/65 p-1">
          {FILTER_OPTIONS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`rounded-md px-3 py-1 font-label text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${filter === id ? "bg-sheet text-ink shadow-xs" : "text-ink-muted hover:text-ink"}`}>
              {label}
            </button>
          ))}
        </div>
        <p className="font-mono text-xs text-ink-muted">
          {filter === "daily"
            ? `${completedDailyCount}/${visibleRoots.length} solved today`
            : `${visibleRoots.length} ${visibleRoots.length === 1 ? "crate" : "crates"}, ${totalTracks.toLocaleString()} ${totalTracks === 1 ? "record" : "records"}`}
        </p>
      </div>
      {filter === "all" ? (
        onSelectAllGenres !== undefined ? (
          <button type="button" onClick={onSelectAllGenres} className={allCardClass}>{allCardBody}</button>
        ) : (
          <TransitionLink href="/" ariaLabel={`All Genres (Random), ${totalTracks.toLocaleString()} records`} className={allCardClass}>{allCardBody}</TransitionLink>
        )
      ) : null}
      {visibleRoots.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {visibleRoots.map((root, index) => {
            const isOpen = activeRoot?.id === root.id;
            return (
              <div key={root.id} style={{ animationDelay: `${getStaggerDelayMs(index, 60, 420)}ms` }} className={`animate-rise-in ${isOpen ? "relative z-10" : ""}`}>
                <div className={`h-full transition-opacity duration-(--duration-standard) ease-groove ${activeRoot !== undefined && !isOpen ? "opacity-75" : "opacity-100"}`}>
                  <Crate root={root} sticker={getRootProgressSummary(root, progressByChannel)} isOpen={isOpen} isActive={activeRootFromChannel === root.id} onOpen={() => handleToggleCrate(root.id)} buttonRef={(el) => { crateButtonRefs.current[root.id] = el; }} />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-ink/15 bg-paper-dark/45 p-4 text-center font-mono text-xs text-ink-muted">No daily crates available yet.</p>
      )}
      {activeRoot !== undefined ? (
        <div ref={browserRef} tabIndex={-1} className="min-w-0 focus:outline-none">
          <SubgenreDrawer key={activeRoot.id} rootGenre={activeRoot} progressByChannel={progressByChannel} onClose={handleCloseBrowser} filter={filter} activeChannelId={activeChannelId} />
        </div>
      ) : null}
    </div>
  );
}
