"use client";

import { useEffect, useState, type JSX } from "react";
import Link from "next/link";
import { IdCard, Library, NotebookText } from "lucide-react";
import {
  createDefaultGenreStats,
  loadAllGenreStats,
  loadPracticeAllStats,
} from "@/hooks/useLocalStats";
import { getPuzzleNumber } from "@/lib/share";
import type { LocalGenreStats } from "@/types/catalog";
import { CounterFolio, type CounterTab } from "@/components/ui/CounterFolio";
import { getNextUtcRolloverCountdown } from "@/components/ui/FeedbackBadge";
import { RiffldLogo } from "@/components/ui/RiffldLogo";

export interface TopNavProps {
  activeGenreId?: string;
  activeGenreName?: string;
  puzzleNumber?: number;
}

const BUCKET_INDICES = [0, 1, 2, 3, 4, 5] as const;

function aggregateStats(
  all: Record<string, LocalGenreStats>,
  activeGenreId?: string,
): LocalGenreStats {
  if (activeGenreId !== undefined && activeGenreId !== "all") {
    return all[activeGenreId] ?? createDefaultGenreStats();
  }
  const totals = createDefaultGenreStats();
  for (const item of Object.values(all)) {
    totals.gamesPlayed += item.gamesPlayed;
    totals.wins += item.wins;
    totals.currentStreak = Math.max(totals.currentStreak, item.currentStreak);
    totals.maxStreak = Math.max(totals.maxStreak, item.maxStreak);
    for (const i of BUCKET_INDICES) {
      totals.guessDistribution[i] += item.guessDistribution[i] ?? 0;
    }
  }
  return totals;
}

const COUNTER_BUTTON_BASE =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2 font-label text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:px-2.5";

const COUNTER_ITEMS = [
  { id: "shelf", label: "Shelf", ariaLabel: "Open collection shelf", Icon: Library },
  { id: "card", label: "Card", ariaLabel: "Open member card", Icon: IdCard },
  { id: "notes", label: "Notes", ariaLabel: "Open how to play", Icon: NotebookText },
] as const;

export function TopNav({
  activeGenreId,
  activeGenreName,
  puzzleNumber: initialPuzzleNumber,
}: TopNavProps): JSX.Element {
  const [openModal, setOpenModal] = useState<CounterTab | null>(null);
  const [countdown, setCountdown] = useState<string>("24:00");
  const [puzzleNumber, setPuzzleNumber] = useState<number>(initialPuzzleNumber ?? 0);
  const [allStats, setAllStats] = useState<Record<string, LocalGenreStats>>({});
  const [practiceAllStats, setPracticeAllStats] = useState<LocalGenreStats>(() =>
    createDefaultGenreStats(),
  );

  useEffect(() => {
    const updateClock = (): void => {
      const now = new Date();
      setCountdown(getNextUtcRolloverCountdown(now));
      if (initialPuzzleNumber === undefined) {
        setPuzzleNumber(getPuzzleNumber(now));
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30_000);
    return () => clearInterval(timer);
  }, [initialPuzzleNumber]);

  useEffect(() => {
    if (openModal === "card") {
      setAllStats(loadAllGenreStats());
      setPracticeAllStats(loadPracticeAllStats());
    }
  }, [openModal]);

  const isAllScope = activeGenreId === undefined || activeGenreId === "all";
  const showChannelPill =
    !isAllScope && activeGenreName !== undefined && activeGenreName.trim().length > 0;
  const dailyCardStats = aggregateStats(allStats, activeGenreId);

  return (
    <>
      <header className="relative z-50 border-b border-ink/12 bg-sheet/95 text-ink backdrop-blur-xs">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center rounded-lg py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <RiffldLogo compact={showChannelPill} />
            </Link>
            {showChannelPill ? (
              <span className="hidden min-w-0 max-w-36 truncate rounded-full border border-ink/12 bg-paper-dark/65 px-2.5 py-0.5 font-label text-xs font-medium text-ink-muted sm:inline-block">
                {activeGenreName}
              </span>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              aria-label={`Daily drop #${puzzleNumber}, next drop in ${countdown}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-ink/12 bg-paper-dark/55 px-2.5 py-1 font-mono text-[11px] tabular-nums text-ink-muted"
            >
              <span className="font-medium text-ink">#{puzzleNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{countdown}</span>
            </div>

            <nav aria-label="Shop counter" className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              {COUNTER_ITEMS.map(({ id, label, ariaLabel, Icon }) => {
                const isActive = openModal === id;
                const activeClass = isActive
                  ? "border-brass/55 bg-paper-dark text-ink"
                  : "border-ink/15 bg-sheet text-ink hover:border-ink/30 hover:bg-paper-dark/60";
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setOpenModal((prev) => (prev === id ? null : id))}
                    aria-label={ariaLabel}
                    aria-expanded={isActive}
                    className={`${COUNTER_BUTTON_BASE} ${activeClass}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <CounterFolio
        activeTab={openModal}
        onSelectTab={(tab) => setOpenModal(tab)}
        onClose={() => setOpenModal(null)}
        isAllScope={isAllScope}
        activeScopeLabel={activeGenreName ?? activeGenreId ?? "All Genres"}
        dailyCardStats={dailyCardStats}
        practiceAllStats={practiceAllStats}
      />
    </>
  );
}
