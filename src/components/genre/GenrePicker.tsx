"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import type { GameMode } from "@/hooks/useGameState";
import {
  getBrowserLocalStorage,
  loadDailyProgress,
} from "@/hooks/useLocalStats";
import { getUtcDateString } from "@/lib/share";
import type { DailyRoundProgress } from "@/types/catalog";
import {
  SubgenreDrawer,
  type RootChannelItem,
} from "@/components/genre/SubgenreDrawer";

export interface GenrePickerProps {
  rootGenres: readonly RootChannelItem[];
  totalMicroGenres: number;
  totalTracks: number;
  initialRootId?: string;
}

function getRootProgressSummary(
  root: RootChannelItem,
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>,
): { kind: "in_progress"; attempt: number } | { kind: "won" } | { kind: "lost" } | null {
  const candidates: DailyRoundProgress[] = [];
  const rootProgress = progressByChannel[root.id];
  if (rootProgress !== undefined) {
    candidates.push(rootProgress);
  }

  for (const sub of root.subgenres) {
    const subProgress = progressByChannel[sub.id];
    if (subProgress !== undefined) {
      candidates.push(subProgress);
    }
    for (const micro of sub.microGenres) {
      const microProgress = progressByChannel[micro.id];
      if (microProgress !== undefined) {
        candidates.push(microProgress);
      }
    }
  }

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
  totalMicroGenres,
  totalTracks,
  initialRootId,
}: GenrePickerProps) {
  const defaultRootId =
    initialRootId !== undefined &&
    rootGenres.some((item) => item.id === initialRootId)
      ? initialRootId
      : (rootGenres[0]?.id ?? "");

  const [selectedRootId, setSelectedRootId] = useState<string>(defaultRootId);
  const [mode, setMode] = useState<GameMode>("daily");
  const [progressByChannel, setProgressByChannel] = useState<
    Record<string, DailyRoundProgress>
  >({});

  useEffect(() => {
    const storage = getBrowserLocalStorage();
    if (storage === null) {
      return;
    }

    const today = getUtcDateString();
    const nextMap: Record<string, DailyRoundProgress> = {};

    for (const root of rootGenres) {
      const rootSaved = loadDailyProgress(root.id, today, storage);
      if (rootSaved !== null) {
        nextMap[root.id] = rootSaved;
      }

      for (const sub of root.subgenres) {
        const subSaved = loadDailyProgress(sub.id, today, storage);
        if (subSaved !== null) {
          nextMap[sub.id] = subSaved;
        }

        for (const micro of sub.microGenres) {
          const microSaved = loadDailyProgress(micro.id, today, storage);
          if (microSaved !== null) {
            nextMap[micro.id] = microSaved;
          }
        }
      }
    }

    setProgressByChannel(nextMap);
  }, [rootGenres]);

  const activeRoot =
    rootGenres.find((item) => item.id === selectedRootId) ?? rootGenres[0];

  if (activeRoot === undefined) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_1fr]">
      <div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
            <span>bank a / genres</span>
            <span>{rootGenres.length} genres</span>
          </div>
          <h1 className="mt-2.5 font-mono text-xl text-zinc-100">
            Pick a channel
          </h1>
          <p className="mt-1.5 font-mono text-xs text-zinc-400">
            {totalMicroGenres} micro-genres / {totalTracks.toLocaleString()} tracks
          </p>
        </div>

        <div className="mt-5 mb-2.5 font-mono text-xs text-zinc-400">
          genres
        </div>

        <div
          role="listbox"
          aria-label="Root genres"
          className="grid grid-cols-2 gap-3"
        >
          {rootGenres.map((root) => {
            const isSelected = root.id === activeRoot.id;
            const summary = getRootProgressSummary(root, progressByChannel);

            return (
              <button
                key={root.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setSelectedRootId(root.id)}
                className={`flex flex-col justify-between rounded-xl p-3.5 text-left motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                  isSelected
                    ? "border-2 border-orange-500 bg-zinc-800/80"
                    : "border border-zinc-800 bg-zinc-800/45 hover:border-zinc-700 hover:bg-zinc-800/75"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1 font-mono text-xs">
                  <span className="text-zinc-400">{root.indexLabel}</span>

                  {summary?.kind === "in_progress" && (
                    <span className="text-orange-500">
                      try {summary.attempt}/6
                    </span>
                  )}
                  {summary?.kind === "won" && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-400">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      done
                    </span>
                  )}
                  {summary?.kind === "lost" && (
                    <span className="inline-flex items-center gap-0.5 text-red-400">
                      <X className="h-3 w-3" aria-hidden="true" />
                      done
                    </span>
                  )}
                </div>

                <div className="mt-3 text-sm font-semibold text-zinc-100">
                  {root.name}
                </div>

                <div className="mt-2 font-mono text-xs text-zinc-400">
                  {root.trackCount} tracks / {root.microGenreCount}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <SubgenreDrawer
        rootGenre={activeRoot}
        mode={mode}
        onModeChange={setMode}
        progressByChannel={progressByChannel}
      />
    </div>
  );
}
