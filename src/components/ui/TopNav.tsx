"use client";

import { useEffect, useState, type JSX } from "react";
import Link from "next/link";
import { IdCard, Library, NotebookText } from "lucide-react";
import {
  createDefaultGenreStats,
  loadAllGenreStats,
} from "@/hooks/useLocalStats";
import { getPuzzleNumber } from "@/lib/share";
import type { GuessDistribution, LocalGenreStats } from "@/types/catalog";
import { CollectionShelf } from "@/components/ui/CollectionShelf";
import { getNextUtcRolloverCountdown } from "@/components/ui/FeedbackBadge";
import { LinerNotes } from "@/components/ui/LinerNotes";
import { MemberCard } from "@/components/ui/MemberCard";
import { Modal } from "@/components/ui/Modal";

export interface TopNavProps {
  activeGenreId?: string;
  activeGenreName?: string;
  puzzleNumber?: number;
}

type CounterModal = "shelf" | "card" | "notes" | null;

function aggregateStats(
  all: Record<string, LocalGenreStats>,
  activeGenreId?: string,
): LocalGenreStats {
  if (activeGenreId !== undefined) {
    return all[activeGenreId] ?? createDefaultGenreStats();
  }

  let gamesPlayed = 0;
  let wins = 0;
  let currentStreak = 0;
  let maxStreak = 0;
  const distribution: GuessDistribution = [0, 0, 0, 0, 0, 0];

  for (const item of Object.values(all)) {
    gamesPlayed += item.gamesPlayed;
    wins += item.wins;
    currentStreak = Math.max(currentStreak, item.currentStreak);
    maxStreak = Math.max(maxStreak, item.maxStreak);
    distribution[0] += item.guessDistribution[0] ?? 0;
    distribution[1] += item.guessDistribution[1] ?? 0;
    distribution[2] += item.guessDistribution[2] ?? 0;
    distribution[3] += item.guessDistribution[3] ?? 0;
    distribution[4] += item.guessDistribution[4] ?? 0;
    distribution[5] += item.guessDistribution[5] ?? 0;
  }

  return {
    gamesPlayed,
    wins,
    currentStreak,
    maxStreak,
    guessDistribution: distribution,
  };
}

const COUNTER_BUTTON_CLASS =
  "pressable inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-paper px-2.5 py-1.5 font-label text-xs font-bold uppercase tracking-wide text-ink hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper sm:px-3";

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
  const [openModal, setOpenModal] = useState<CounterModal>(null);
  const [countdown, setCountdown] = useState<string>("24:00");
  const [puzzleNumber, setPuzzleNumber] = useState<number>(
    initialPuzzleNumber ?? 0,
  );
  const [allStats, setAllStats] = useState<Record<string, LocalGenreStats>>({});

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
    }
  }, [openModal]);

  const cardStats = aggregateStats(allStats, activeGenreId);
  const scopeLabel = activeGenreName ?? "All crates";

  return (
    <>
      <header className="border-b-4 border-ink bg-wood-dark text-paper shadow-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-2.5 rounded-lg border-2 border-mustard/80 bg-vinyl px-3.5 py-1.5 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border-2 border-paper bg-label-red"
              />
              <span className="font-display text-xl tracking-tight text-paper sm:text-2xl">
                Riffld Records
              </span>
            </Link>
            {activeGenreName !== undefined &&
            activeGenreName.trim().length > 0 ? (
              <span className="min-w-0 truncate rounded-t-md rounded-b-xs border-2 border-ink texture-kraft px-2.5 py-1 font-marker text-xs text-ink shadow-sm sm:max-w-48 sm:text-sm">
                {activeGenreName}
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 rounded-lg border-2 border-kraft-dark bg-vinyl px-2.5 py-1.5 font-mono text-[11px] text-paper shadow-inner sm:px-3 sm:text-xs">
              <span>
                Drop{" "}
                <strong className="font-bold text-mustard">#{puzzleNumber}</strong>
              </span>
              <span className="text-paper/90">
                Next drop <strong className="font-bold text-paper">{countdown}</strong>
              </span>
            </div>

            <nav aria-label="Shop counter" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {COUNTER_ITEMS.map(({ id, label, ariaLabel, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOpenModal(id)}
                  aria-label={ariaLabel}
                  aria-expanded={openModal === id}
                  className={COUNTER_BUTTON_CLASS}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <Modal
        isOpen={openModal === "shelf"}
        onClose={() => setOpenModal(null)}
        titleId="riffld-shelf-modal-title"
        headerText="Collection shelf"
        maxWidthClass="max-w-lg"
      >
        <CollectionShelf />
      </Modal>

      <Modal
        isOpen={openModal === "card"}
        onClose={() => setOpenModal(null)}
        titleId="riffld-card-modal-title"
        headerText="Member card"
        maxWidthClass="max-w-lg"
      >
        <div className="mt-4">
          <MemberCard stats={cardStats} scopeLabel={scopeLabel} />
        </div>
      </Modal>

      <Modal
        isOpen={openModal === "notes"}
        onClose={() => setOpenModal(null)}
        titleId="riffld-notes-modal-title"
        headerText="Liner notes"
        maxWidthClass="max-w-lg"
      >
        <LinerNotes />
      </Modal>
    </>
  );
}
