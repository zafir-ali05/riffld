"use client";

import { useEffect, useRef, useState, type JSX, type KeyboardEvent } from "react";
import { Infinity as InfinityIcon } from "lucide-react";
import { Crate } from "@/components/genre/Crate";
import { SubgenreDrawer } from "@/components/genre/SubgenreDrawer";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { usePresence } from "@/hooks/usePresence";
import {
  countCompletedRootDailies, filterDailyEligibleRoots, getRootProgressSummary,
  loadTodayDailyProgressByChannel, type RootChannelItem,
} from "@/lib/crate-progress";
import { getStaggerDelayMs } from "@/lib/motion";
import type { DailyRoundProgress } from "@/types/catalog";

export type CrateFilter = "all" | "daily";

export interface GenrePickerProps {
  rootGenres: readonly RootChannelItem[];
  totalTracks: number;
  activeChannelId?: string;
  initialRootId?: string;
  initialFilter?: CrateFilter;
  onSelectAllGenres?: () => void;
}

const FILTER_OPTIONS: readonly { id: CrateFilter; label: string }[] = [{ id: "all", label: "All" }, { id: "daily", label: "Daily only" }];
const ALL_CARD_BASE =
  "pressable flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

function resolveRootId(rootGenres: readonly RootChannelItem[], candidate?: string): string | null {
  if (candidate === undefined || candidate.length === 0) return null;
  if (rootGenres.some((item) => item.id === candidate)) return candidate;
  const rootPart = candidate.split(".")[0];
  return rootPart !== undefined && rootGenres.some((item) => item.id === rootPart) ? rootPart : null;
}

export function GenrePicker({
  rootGenres, totalTracks, activeChannelId, initialRootId, initialFilter = "all", onSelectAllGenres,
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

  const visibleRoots = filter === "daily" ? filterDailyEligibleRoots(rootGenres) : rootGenres;
  const activeRoot = openRootId !== null ? visibleRoots.find((item) => item.id === openRootId) : undefined;
  const activeRootId = activeRoot?.id ?? null;

  const [displayedRootId, setDisplayedRootId] = useState<string | null>(activeRootId);
  const [syncedActiveRootId, setSyncedActiveRootId] = useState<string | null>(activeRootId);
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);

  if (activeRootId !== syncedActiveRootId) {
    setSyncedActiveRootId(activeRootId);
    if (activeRootId !== null) {
      const prevIdx = syncedActiveRootId !== null ? visibleRoots.findIndex((item) => item.id === syncedActiveRootId) : -1;
      const nextIdx = visibleRoots.findIndex((item) => item.id === activeRootId);
      setSlideDir(prevIdx === -1 || nextIdx === -1 ? 0 : nextIdx > prevIdx ? 1 : nextIdx < prevIdx ? -1 : 0);
      setDisplayedRootId(activeRootId);
    }
  }

  const isDrawerOpen = activeRoot !== undefined;
  const { isMounted: isDrawerMounted, phase: drawerPhase } = usePresence(isDrawerOpen, 320);

  const browserRef = useRef<HTMLDivElement | null>(null);
  const crateButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const filterButtonRefs = useRef<Partial<Record<CrateFilter, HTMLButtonElement | null>>>({});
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
    const browserEl = browserRef.current;
    if (browserEl === null) return;
    shouldFocusBrowserRef.current = false;
    const heading = browserEl.querySelector("h2");
    if (heading instanceof HTMLElement) {
      if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    } else {
      browserEl.focus({ preventScroll: true });
    }
    browserEl.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  }, [openRootId, isDrawerMounted, prefersReducedMotion]);

  if (rootGenres.length === 0) return null;

  const displayedRoot = displayedRootId !== null
    ? visibleRoots.find((item) => item.id === displayedRootId) ?? rootGenres.find((item) => item.id === displayedRootId)
    : undefined;
  const isExpanded = drawerPhase === "open";
  const activeRootFromChannel = resolveRootId(rootGenres, activeChannelId);
  const completedDailyCount = countCompletedRootDailies(visibleRoots, progressByChannel);
  const isAllGenresActive = activeChannelId === "all";
  const allCardClass = `${ALL_CARD_BASE} ${isAllGenresActive ? "border-ink/30 bg-paper-dark/70 ring-1 ring-mustard/70" : "border-ink/15 bg-paper-dark/45 hover:border-ink/30 hover:bg-paper-dark/70"}`;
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
      <span className="shrink-0 rounded-md border border-ink/15 bg-sheet px-2.5 py-1 font-label text-xs font-medium text-ink shadow-xs">{isAllGenresActive ? "Active" : "Practice"}</span>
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
  const handleFilterKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextFilter: CrateFilter = filter === "all" ? "daily" : "all";
    setFilter(nextFilter);
    filterButtonRefs.current[nextFilter]?.focus();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="Crate mode filter" onKeyDown={handleFilterKeyDown} className="relative inline-grid grid-cols-2 rounded-lg border border-ink/12 bg-paper-dark/65 p-1">
          <span aria-hidden="true" style={{ transform: `translateX(${filter === "daily" ? 100 : 0}%)` }} className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-md border border-brass/35 bg-sheet shadow-xs transition-transform duration-300 ease-(--ease-out-quart) motion-reduce:transition-none" />
          {FILTER_OPTIONS.map(({ id, label }) => (
            <button key={id} ref={(el) => { filterButtonRefs.current[id] = el; }} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`relative z-10 rounded-md px-3 py-1 font-label text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${filter === id ? "text-ink" : "text-ink-muted hover:text-ink"}`}>{label}</button>
          ))}
        </div>
        <p className="font-mono text-xs text-ink-muted">
          {filter === "daily" ? `${completedDailyCount}/${visibleRoots.length} played today` : `${visibleRoots.length} ${visibleRoots.length === 1 ? "crate" : "crates"}, ${totalTracks.toLocaleString()} ${totalTracks === 1 ? "record" : "records"}`}
        </p>
      </div>
      {filter === "all" ? (
        <div className="mt-4">
          {onSelectAllGenres !== undefined
            ? <button type="button" onClick={onSelectAllGenres} className={allCardClass}>{allCardBody}</button>
            : <TransitionLink href="/" ariaLabel={`All Genres (Random), ${totalTracks.toLocaleString()} records`} className={allCardClass}>{allCardBody}</TransitionLink>}
        </div>
      ) : null}
      {visibleRoots.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {visibleRoots.map((root, index) => {
            const isOpen = activeRoot?.id === root.id;
            return (
              <div key={root.id} style={{ animationDelay: `${getStaggerDelayMs(index, 24, 168)}ms`, animationDuration: "280ms" }} className={`animate-rise-in motion-reduce:animate-none ${isOpen ? "relative z-10" : ""}`}>
                <div className={`h-full transition-[opacity,transform] duration-250 ease-(--ease-out-quart) motion-reduce:transition-none ${isDrawerOpen && !isOpen ? "scale-[0.985] opacity-70" : "scale-100 opacity-100"}`}>
                  <Crate root={root} sticker={getRootProgressSummary(root, progressByChannel)} isOpen={isOpen} isActive={activeRootFromChannel === root.id} onOpen={() => handleToggleCrate(root.id)} buttonRef={(el) => { crateButtonRefs.current[root.id] = el; }} />
                </div>
              </div>
            );
          })}
        </div>
      ) : <p className="mt-4 rounded-xl border border-ink/15 bg-paper-dark/45 p-4 text-center font-mono text-xs text-ink-muted">No daily crates available yet.</p>}
      {isDrawerMounted && displayedRoot !== undefined ? (
        <div aria-hidden={!isDrawerOpen} inert={!isDrawerOpen} className={`grid min-w-0 transition-[grid-template-rows,opacity,margin-top] duration-320 ease-(--ease-out-quart) motion-reduce:transition-none ${isExpanded ? "mt-3.5 grid-rows-[1fr] opacity-100" : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"}`}>
          <div className="min-h-0 min-w-0 overflow-hidden">
            <div ref={browserRef} tabIndex={-1} className="min-w-0 focus:outline-none">
              <SubgenreDrawer rootGenre={displayedRoot} progressByChannel={progressByChannel} onClose={handleCloseBrowser} filter={filter} activeChannelId={activeChannelId} slideDir={slideDir} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
