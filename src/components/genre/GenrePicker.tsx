"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { AllGenresCard } from "@/components/genre/AllGenresCard";
import { CrateDrawerFrame } from "@/components/genre/CrateDrawerFrame";
import { CrateFilterBar } from "@/components/genre/CrateFilterBar";
import { CrateGrid } from "@/components/genre/CrateGrid";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { usePresence } from "@/hooks/usePresence";
import {
  countCompletedRootDailies,
  filterDailyEligibleRoots,
  loadTodayDailyProgressByChannel,
  type RootChannelItem,
} from "@/lib/crate-progress";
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

const DRAWER_SCROLL_SETTLE_MS = 140;

function resolveRootId(rootGenres: readonly RootChannelItem[], candidate?: string): string | null {
  if (candidate === undefined || candidate.length === 0) return null;
  if (rootGenres.some((item) => item.id === candidate)) return candidate;
  const rootPart = candidate.split(".")[0];
  return rootPart !== undefined && rootGenres.some((item) => item.id === rootPart) ? rootPart : null;
}

function getSlideDirection(
  roots: readonly RootChannelItem[],
  prevId: string | null,
  nextId: string,
): -1 | 0 | 1 {
  if (prevId === null) return 0;
  const prevIdx = roots.findIndex((item) => item.id === prevId);
  const nextIdx = roots.findIndex((item) => item.id === nextId);
  if (prevIdx === -1 || nextIdx === -1 || prevIdx === nextIdx) return 0;
  return nextIdx > prevIdx ? 1 : -1;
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
  const activeRoot =
    openRootId !== null ? visibleRoots.find((item) => item.id === openRootId) : undefined;
  const activeRootId = activeRoot?.id ?? null;

  const [displayedRootId, setDisplayedRootId] = useState<string | null>(activeRootId);
  const [syncedActiveRootId, setSyncedActiveRootId] = useState<string | null>(activeRootId);
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);

  if (activeRootId !== syncedActiveRootId) {
    setSyncedActiveRootId(activeRootId);
    if (activeRootId !== null) {
      setSlideDir(getSlideDirection(visibleRoots, syncedActiveRootId, activeRootId));
      setDisplayedRootId(activeRootId);
    }
  }

  const isDrawerOpen = activeRoot !== undefined;
  const { isMounted: isDrawerMounted, phase: drawerPhase } = usePresence(isDrawerOpen, 320);

  const browserRef = useRef<HTMLDivElement | null>(null);
  const crateButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const shouldFocusBrowserRef = useRef(false);
  const shouldScrollBrowserRef = useRef(false);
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
    if (!shouldFocusBrowserRef.current || browserRef.current === null) return;
    shouldFocusBrowserRef.current = false;
    const heading = browserRef.current.querySelector("h2");
    const target = heading instanceof HTMLElement ? heading : browserRef.current;
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }, [openRootId, isDrawerMounted]);

  useEffect(() => {
    if (openRootId === null || drawerPhase !== "open" || !shouldScrollBrowserRef.current) return;
    const scrollToDrawer = (): void => {
      shouldScrollBrowserRef.current = false;
      browserRef.current?.scrollIntoView({
        block: "nearest",
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };
    if (prefersReducedMotion) {
      scrollToDrawer();
      return;
    }
    const timer = window.setTimeout(scrollToDrawer, DRAWER_SCROLL_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [openRootId, drawerPhase, prefersReducedMotion]);

  if (rootGenres.length === 0) return null;

  const displayedRoot =
    displayedRootId !== null ? rootGenres.find((item) => item.id === displayedRootId) : undefined;
  const activeRootFromChannel = resolveRootId(rootGenres, activeChannelId);
  const completedDailyCount = countCompletedRootDailies(visibleRoots, progressByChannel);

  const handleToggleCrate = (rootId: string): void => {
    const isOpening = openRootId !== rootId;
    returnFocusRootIdRef.current = null;
    shouldFocusBrowserRef.current = isOpening;
    shouldScrollBrowserRef.current = isOpening;
    setOpenRootId(isOpening ? rootId : null);
  };

  const handleCloseBrowser = (): void => {
    if (openRootId !== null) returnFocusRootIdRef.current = openRootId;
    shouldFocusBrowserRef.current = false;
    shouldScrollBrowserRef.current = false;
    setOpenRootId(null);
  };

  return (
    <div>
      <CrateFilterBar
        filter={filter}
        onFilterChange={setFilter}
        visibleCount={visibleRoots.length}
        totalTracks={totalTracks}
        completedDailyCount={completedDailyCount}
      />
      {filter === "all" ? (
        <AllGenresCard
          totalTracks={totalTracks}
          rootCount={rootGenres.length}
          isActive={activeChannelId === "all"}
          onSelectAllGenres={onSelectAllGenres}
        />
      ) : null}
      <CrateGrid
        visibleRoots={visibleRoots}
        activeRootId={activeRootId}
        activeRootFromChannel={activeRootFromChannel}
        isDrawerOpen={isDrawerOpen}
        progressByChannel={progressByChannel}
        onToggleCrate={handleToggleCrate}
        setCrateButtonRef={(rootId, el) => { crateButtonRefs.current[rootId] = el; }}
      />
      {isDrawerMounted && displayedRoot !== undefined ? (
        <CrateDrawerFrame
          isDrawerOpen={isDrawerOpen}
          isExpanded={drawerPhase === "open"}
          browserRef={browserRef}
          displayedRoot={displayedRoot}
          progressByChannel={progressByChannel}
          onClose={handleCloseBrowser}
          filter={filter}
          activeChannelId={activeChannelId}
          slideDir={slideDir}
        />
      ) : null}
    </div>
  );
}
