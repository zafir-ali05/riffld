"use client";

import { useEffect, useState, type JSX } from "react";
import { ChevronDown, Disc3 } from "lucide-react";
import { CratePickerModal } from "@/components/genre/CratePickerModal";
import type { CrateFilter } from "@/components/genre/GenrePicker";
import type { GameMode } from "@/hooks/useGameState";
import {
  countCompletedRootDailies,
  loadTodayDailyProgressByChannel,
  type RootChannelItem,
} from "@/lib/crate-progress";
import type { DailyRoundProgress, RoundStatus } from "@/types/catalog";

export interface BoothChannelBarProps {
  mode: GameMode;
  rootId: string;
  channelId: string;
  channelName: string;
  puzzleNumber: number;
  displayAttempt: number;
  rootGenres: readonly RootChannelItem[];
  totalTracks: number;
  initialCrateRootId?: string;
  roundStatus: RoundStatus;
  guessCount: number;
}

export function BoothChannelBar({
  mode,
  rootId,
  channelId,
  channelName,
  puzzleNumber,
  displayAttempt,
  rootGenres,
  totalTracks,
  initialCrateRootId,
  roundStatus,
  guessCount,
}: BoothChannelBarProps): JSX.Element {
  const validInitialRoot =
    initialCrateRootId !== undefined &&
    rootGenres.some((root) => root.id === initialCrateRootId)
      ? initialCrateRootId
      : undefined;

  const [isPickerOpen, setIsPickerOpen] = useState(validInitialRoot !== undefined);
  const [pickerFilter, setPickerFilter] = useState<CrateFilter>("all");
  const [pickerRootId, setPickerRootId] = useState<string | undefined>(validInitialRoot);
  const [syncedInitialRoot, setSyncedInitialRoot] = useState<string | undefined>(
    validInitialRoot,
  );
  const [progressByChannel, setProgressByChannel] = useState<
    Record<string, DailyRoundProgress>
  >({});

  if (validInitialRoot !== syncedInitialRoot) {
    setSyncedInitialRoot(validInitialRoot);
    if (validInitialRoot !== undefined) {
      setPickerFilter("all");
      setPickerRootId(validInitialRoot);
      setIsPickerOpen(true);
    }
  }

  useEffect(() => {
    setProgressByChannel(loadTodayDailyProgressByChannel(rootGenres));
  }, [rootGenres, roundStatus, guessCount]);

  const dailyRoots = rootGenres.filter(
    (root) =>
      root.dailyEligible ||
      root.subgenres.some(
        (sub) =>
          sub.dailyEligible ||
          sub.microGenres.some((micro) => micro.dailyEligible),
      ),
  );
  const completedDailyCount = countCompletedRootDailies(
    dailyRoots,
    progressByChannel,
  );
  const isAllGenres = mode === "infinite" && channelId === "all";

  const openPicker = (filter: CrateFilter): void => {
    setPickerFilter(filter);
    setPickerRootId(filter === "all" && rootId !== "all" ? rootId : undefined);
    setIsPickerOpen(true);
  };

  return (
    <>
      <div className="surface-sheet flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-ink">
        <button
          type="button"
          onClick={() => openPicker("all")}
          aria-haspopup="dialog"
          aria-expanded={isPickerOpen && pickerFilter === "all"}
          className="pressable inline-flex min-w-0 max-w-full items-center gap-2 rounded-lg border border-ink/15 bg-paper-dark/55 px-3 py-1.5 text-left font-label text-xs font-medium text-ink transition-colors hover:border-ink/30 hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <Disc3
            className="h-3.5 w-3.5 shrink-0 text-label-red"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="truncate">
            <span className="text-ink-muted">Crate:</span>{" "}
            <span className="font-semibold text-ink">{channelName}</span>
          </span>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 text-ink-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {dailyRoots.length > 0 ? (
            <button
              type="button"
              onClick={() => openPicker("daily")}
              aria-haspopup="dialog"
              aria-expanded={isPickerOpen && pickerFilter === "daily"}
              className="pressable inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-sheet px-2.5 py-1.5 font-mono text-[11px] font-medium whitespace-nowrap text-ink transition-colors hover:border-ink/30 hover:bg-paper-dark/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  completedDailyCount > 0 ? "bg-stamp-green" : "bg-label-red"
                }`}
              />
              <span>
                Daily drops ({completedDailyCount}/{dailyRoots.length})
              </span>
            </button>
          ) : null}

          <span className="rounded-lg border border-ink/12 bg-paper-dark/60 px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap tabular-nums text-ink-muted">
            {mode === "daily"
              ? `Drop #${puzzleNumber}, try ${displayAttempt} / 6`
              : `Practice, try ${displayAttempt} / 6`}
          </span>
        </div>
      </div>

      <CratePickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        rootGenres={rootGenres}
        totalTracks={totalTracks}
        activeChannelId={channelId}
        initialRootId={pickerRootId}
        initialFilter={pickerFilter}
        onSelectAllGenres={isAllGenres ? () => setIsPickerOpen(false) : undefined}
      />
    </>
  );
}
