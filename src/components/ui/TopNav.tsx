"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadAllGenreStats } from "@/hooks/useLocalStats";
import { getPuzzleNumber } from "@/lib/share";
import {
  SNIPPET_DURATIONS_MS,
  type GuessFeedback,
  type LocalGenreStats,
} from "@/types/catalog";
import {
  FeedbackSquareBadge,
  getFeedbackMeta,
  getNextUtcRolloverCountdown,
  Kbd,
} from "@/components/ui/FeedbackBadge";
import { Modal } from "@/components/ui/Modal";

export interface TopNavProps {
  activeGenreId?: string;
  activeGenreName?: string;
  puzzleNumber?: number;
}

const FEEDBACK_ORDER: readonly GuessFeedback[] = [
  "correct",
  "artist",
  "wrong",
  "skipped",
];

export function TopNav({
  activeGenreId,
  activeGenreName,
  puzzleNumber: initialPuzzleNumber,
}: TopNavProps) {
  const [openModal, setOpenModal] = useState<"stats" | "help" | null>(null);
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
    if (openModal === "stats") {
      setAllStats(loadAllGenreStats());
    }
  }, [openModal]);

  const entries = Object.entries(allStats);
  const activeStats =
    activeGenreId !== undefined ? allStats[activeGenreId] : undefined;

  const totalPlayed =
    activeStats !== undefined
      ? activeStats.gamesPlayed
      : entries.reduce((sum, [, item]) => sum + item.gamesPlayed, 0);
  const totalWins =
    activeStats !== undefined
      ? activeStats.wins
      : entries.reduce((sum, [, item]) => sum + item.wins, 0);
  const currentStreak =
    activeStats !== undefined
      ? activeStats.currentStreak
      : entries.reduce((max, [, item]) => Math.max(max, item.currentStreak), 0);
  const maxStreak =
    activeStats !== undefined
      ? activeStats.maxStreak
      : entries.reduce((max, [, item]) => Math.max(max, item.maxStreak), 0);
  const distribution = activeStats?.guessDistribution ?? [
    entries.reduce((sum, [, s]) => sum + (s.guessDistribution[0] ?? 0), 0),
    entries.reduce((sum, [, s]) => sum + (s.guessDistribution[1] ?? 0), 0),
    entries.reduce((sum, [, s]) => sum + (s.guessDistribution[2] ?? 0), 0),
    entries.reduce((sum, [, s]) => sum + (s.guessDistribution[3] ?? 0), 0),
    entries.reduce((sum, [, s]) => sum + (s.guessDistribution[4] ?? 0), 0),
    entries.reduce((sum, [, s]) => sum + (s.guessDistribution[5] ?? 0), 0),
  ];
  const maxBucket = Math.max(1, ...distribution);
  const winRate =
    totalPlayed > 0 ? Math.round((totalWins / totalPlayed) * 100) : 0;

  return (
    <>
      <header className="border-b border-zinc-800/80 bg-zinc-950">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/"
              className="flex items-baseline gap-2 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              <span className="text-xl font-bold tracking-tight text-zinc-100">
                riffld
              </span>
              <span className="font-mono text-xs text-orange-500">mpr-6</span>
            </Link>

            <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/"
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 font-mono text-xs text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              >
                Genres
              </Link>
              <button
                type="button"
                onClick={() => setOpenModal("stats")}
                className="rounded-lg px-3 py-1.5 font-mono text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              >
                Stats
              </button>
              <button
                type="button"
                onClick={() => setOpenModal("help")}
                className="rounded-lg px-3 py-1.5 font-mono text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              >
                How to play
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs text-zinc-400">
            <span>
              daily <strong className="font-normal text-zinc-200">#{puzzleNumber}</strong>
            </span>
            <span>
              next in <strong className="font-normal text-zinc-200">{countdown}</strong> utc
            </span>
          </div>
        </div>
      </header>

      <Modal
        isOpen={openModal === "stats"}
        onClose={() => setOpenModal(null)}
        titleId="riffld-stats-modal-title"
        headerText={`stats / ${(activeGenreName ?? "all channels").toLowerCase()}`}
        maxWidthClass="max-w-lg"
      >
        <div className="mt-4 space-y-5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <div className="font-mono text-xs text-zinc-400">played</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">{totalPlayed}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <div className="font-mono text-xs text-zinc-400">win rate</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">{winRate}%</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <div className="font-mono text-xs text-zinc-400">streak</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">{currentStreak}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <div className="font-mono text-xs text-zinc-400">best</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">{maxStreak}</div>
            </div>
          </div>

          <div>
            <div className="mb-2.5 font-mono text-xs text-zinc-400">
              guess distribution / {(activeGenreName ?? "all channels").toLowerCase()}
            </div>
            <div className="space-y-1.5">
              {distribution.map((count, idx) => {
                const widthPercent = Math.max(8, Math.round((count / maxBucket) * 100));
                return (
                  <div key={idx} className="flex items-center gap-2.5 font-mono text-xs">
                    <span className="w-3 text-zinc-400">{idx + 1}</span>
                    <div className="flex-1">
                      <div
                        style={{ width: `${widthPercent}%` }}
                        className="flex h-6 items-center justify-end rounded bg-zinc-700/80 px-2 text-zinc-200"
                      >
                        {count}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={openModal === "help"}
        onClose={() => setOpenModal(null)}
        titleId="riffld-help-modal-title"
        headerText="mpr-6 / manual"
        maxWidthClass="max-w-lg"
      >
        <div className="mt-4 space-y-4 text-sm text-zinc-300">
          <p>
            Guess the track from a progressive audio snippet in 6 tries. Each wrong guess or skip unlocks more audio.
          </p>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
            <div className="font-mono text-xs text-zinc-400">snippet progression</div>
            <div className="mt-2 flex flex-wrap gap-2 font-mono text-xs text-zinc-200">
              {SNIPPET_DURATIONS_MS.map((ms, idx) => (
                <span
                  key={ms}
                  className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1"
                >
                  {idx + 1}: {ms / 1000}s
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
            <div className="font-mono text-xs text-zinc-400">feedback</div>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FEEDBACK_ORDER.map((fb) => {
                const meta = getFeedbackMeta(fb);
                return (
                  <div key={fb} className="flex items-center gap-2.5 font-mono text-xs">
                    <FeedbackSquareBadge feedback={fb} />
                    <span className="text-zinc-200">{meta.description}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Kbd>space</Kbd> play
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>enter</Kbd> guess
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>up</Kbd> <Kbd>dn</Kbd> pick
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>esc</Kbd> close
            </span>
          </div>
        </div>
      </Modal>
    </>
  );
}
