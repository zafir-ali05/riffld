"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { getBrowserLocalStorage, loadDailyProgress } from "@/hooks/useLocalStats";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { getStaggerDelayMs } from "@/lib/motion";
import { getUtcDateString } from "@/lib/share";
import type { DailyRoundProgress } from "@/types/catalog";
import { Crate, type CrateSticker } from "@/components/genre/Crate";
import { SubgenreDrawer, type RootChannelItem } from "@/components/genre/SubgenreDrawer";

export interface GenrePickerProps {
  rootGenres: readonly RootChannelItem[];
  totalMicroGenres: number;
  totalTracks: number;
  initialRootId?: string;
}

function collectChannelIds(root: RootChannelItem): string[] {
  const ids = [root.id];
  for (const sub of root.subgenres) {
    ids.push(sub.id);
    for (const micro of sub.microGenres) {
      ids.push(micro.id);
    }
  }
  return ids;
}

function getRootProgressSummary(
  root: RootChannelItem,
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>,
): CrateSticker {
  const candidates = collectChannelIds(root)
    .map((id) => progressByChannel[id])
    .filter((item): item is DailyRoundProgress => item !== undefined);

  const inProgress = candidates.find(
    (item) => item.status === "playing" && item.guesses.length > 0,
  );
  if (inProgress !== undefined) {
    return { kind: "in_progress", attempt: inProgress.attempt + 1 };
  }
  if (candidates.some((item) => item.status === "won")) {
    return { kind: "won" };
  }
  if (candidates.some((item) => item.status === "lost")) {
    return { kind: "lost" };
  }
  return null;
}

export function GenrePicker({
  rootGenres,
  totalMicroGenres: _totalMicroGenres,
  totalTracks,
  initialRootId,
}: GenrePickerProps): JSX.Element | null {
  const validInitialRootId =
    initialRootId !== undefined && rootGenres.some((item) => item.id === initialRootId)
      ? initialRootId
      : null;

  const [openRootId, setOpenRootId] = useState<string | null>(validInitialRootId);
  const [syncedInitialRootId, setSyncedInitialRootId] = useState<string | null>(validInitialRootId);
  const [progressByChannel, setProgressByChannel] = useState<Record<string, DailyRoundProgress>>({});

  if (validInitialRootId !== syncedInitialRootId) {
    setSyncedInitialRootId(validInitialRootId);
    setOpenRootId(validInitialRootId);
  }

  const browserRef = useRef<HTMLDivElement | null>(null);
  const crateButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const shouldFocusBrowserRef = useRef(false);
  const returnFocusRootIdRef = useRef<string | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const storage = getBrowserLocalStorage();
    if (storage === null) return;
    const today = getUtcDateString();
    const nextMap: Record<string, DailyRoundProgress> = {};
    for (const root of rootGenres) {
      for (const id of collectChannelIds(root)) {
        const saved = loadDailyProgress(id, today, storage);
        if (saved !== null) nextMap[id] = saved;
      }
    }
    setProgressByChannel(nextMap);
  }, [rootGenres]);

  useEffect(() => {
    if (openRootId === null) {
      const targetRootId = returnFocusRootIdRef.current;
      returnFocusRootIdRef.current = null;
      if (targetRootId !== null) {
        crateButtonRefs.current[targetRootId]?.focus();
      }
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

  const activeRoot =
    openRootId !== null ? rootGenres.find((item) => item.id === openRootId) : undefined;
  const hasOpenCrate = activeRoot !== undefined;

  const handleToggleCrate = (rootId: string): void => {
    returnFocusRootIdRef.current = null;
    if (openRootId === rootId) {
      shouldFocusBrowserRef.current = false;
      setOpenRootId(null);
      return;
    }
    shouldFocusBrowserRef.current = true;
    setOpenRootId(rootId);
  };

  const handleCloseBrowser = (): void => {
    if (openRootId !== null) returnFocusRootIdRef.current = openRootId;
    shouldFocusBrowserRef.current = false;
    setOpenRootId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="sr-only">Record crates</h1>
        <p className="font-mono text-sm font-bold tracking-wide text-paper">
          {rootGenres.length} {rootGenres.length === 1 ? "crate" : "crates"},{" "}
          {totalTracks.toLocaleString()} {totalTracks === 1 ? "record" : "records"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {rootGenres.map((root, index) => {
          const isOpen = activeRoot?.id === root.id;
          const sticker = getRootProgressSummary(root, progressByChannel);
          const delayMs = getStaggerDelayMs(index, 60, 420);

          return (
            <div
              key={root.id}
              style={{ animationDelay: `${delayMs}ms` }}
              className={`animate-rise-in ${isOpen ? "relative z-10" : ""}`}
            >
              <div
                className={`h-full transition-opacity duration-(--duration-standard) ease-groove ${
                  hasOpenCrate && !isOpen ? "opacity-70" : "opacity-100"
                }`}
              >
                <Crate
                  root={root}
                  sticker={sticker}
                  isOpen={isOpen}
                  onOpen={() => handleToggleCrate(root.id)}
                  buttonRef={(el) => {
                    crateButtonRefs.current[root.id] = el;
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {activeRoot !== undefined ? (
        <div ref={browserRef} tabIndex={-1} className="min-w-0 focus:outline-none">
          <SubgenreDrawer
            key={activeRoot.id}
            rootGenre={activeRoot}
            progressByChannel={progressByChannel}
            onClose={handleCloseBrowser}
          />
        </div>
      ) : null}
    </div>
  );
}
