"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  Infinity as InfinityIcon,
  Play,
  Square,
} from "lucide-react";
import type { GameMode } from "@/hooks/useGameState";
import { formatShareText, getPuzzleNumber } from "@/lib/share";
import {
  MAX_ATTEMPTS,
  MAX_PREVIEW_DURATION_MS,
  type AudioPreviewResponse,
  type GuessRecord,
  type LocalGenreStats,
  type RoundStatus,
  type Track,
} from "@/types/catalog";
import {
  FeedbackSquareBadge,
  formatDurationClock,
  getNextUtcRolloverCountdown,
} from "@/components/ui/FeedbackBadge";
import { Modal } from "@/components/ui/Modal";

export interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: GameMode;
  genreId: string;
  genreName: string;
  genreEmoji?: string;
  parentCategoryName?: string;
  puzzleNumber: number | null;
  status: RoundStatus;
  guesses: readonly GuessRecord[];
  answer: Track | null;
  audioTargetId: string | null;
  stats: LocalGenreStats;
  onNextRound?: () => void;
}

const SLOTS = Array.from({ length: MAX_ATTEMPTS }, (_, idx) => idx);

export function ResultModal({
  isOpen,
  onClose,
  mode,
  genreId,
  genreName,
  genreEmoji,
  parentCategoryName,
  puzzleNumber,
  status,
  guesses,
  answer,
  audioTargetId,
  stats,
  onNextRound,
}: ResultModalProps) {
  const [copied, setCopied] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewElapsedMs, setPreviewElapsedMs] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      if (audioRef.current !== null) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      setIsPlayingPreview(false);
      setPreviewElapsedMs(0);
      setCopied(false);
    }
  }, [isOpen, answer?.id]);

  useEffect(() => {
    return () => {
      if (audioRef.current !== null) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  const toggleFullPreview = async (): Promise<void> => {
    if (isPlayingPreview && audioRef.current !== null) {
      audioRef.current.pause();
      setIsPlayingPreview(false);
      setPreviewElapsedMs(0);
      return;
    }

    const targetId = answer?.id ?? audioTargetId;
    if (!targetId) {
      return;
    }

    try {
      const element = new Audio();
      audioRef.current?.pause();
      audioRef.current = element;

      const res = await fetch(`/api/audio/${encodeURIComponent(targetId)}`);
      if (!res.ok) {
        return;
      }
      const data = (await res.json()) as AudioPreviewResponse;
      if (!data.previewUrl) {
        return;
      }

      element.src = data.previewUrl;
      element.ontimeupdate = () => {
        const ms = Math.min(
          MAX_PREVIEW_DURATION_MS,
          Math.round(element.currentTime * 1000),
        );
        setPreviewElapsedMs(ms);
      };
      element.onended = () => {
        setIsPlayingPreview(false);
        setPreviewElapsedMs(0);
      };
      element.onerror = () => {
        setIsPlayingPreview(false);
      };

      await element.play();
      setIsPlayingPreview(true);
    } catch {
      setIsPlayingPreview(false);
    }
  };

  const winningIndex = guesses.findIndex((g) => g.feedback === "correct");
  const winningNumber = winningIndex >= 0 ? winningIndex + 1 : guesses.length;
  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.wins / stats.gamesPlayed) * 100)
      : 0;
  const maxDist = Math.max(1, ...stats.guessDistribution);
  const resolvedPuzzleNumber = puzzleNumber ?? getPuzzleNumber();
  const countdown = getNextUtcRolloverCountdown();

  const headerParts = [
    genreName.toLowerCase(),
    mode === "daily" ? `daily #${resolvedPuzzleNumber}` : "infinite",
  ];
  if (parentCategoryName !== undefined && parentCategoryName.length > 0) {
    headerParts.push(parentCategoryName.toLowerCase());
  }

  const handleShare = async (): Promise<void> => {
    const text = formatShareText({
      puzzleNumber: resolvedPuzzleNumber,
      genreId,
      genreName,
      genreEmoji,
      guesses: guesses.map((g) => g.feedback),
      streak: stats.currentStreak,
    });

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const searchQuery =
    answer !== null
      ? encodeURIComponent(`${answer.artist} ${answer.title}`)
      : "";
  const deezerUrl =
    answer?.provider === "deezer"
      ? `https://www.deezer.com/track/${encodeURIComponent(answer.providerTrackId)}`
      : `https://www.deezer.com/search/${searchQuery}`;
  const appleMusicUrl = `https://music.apple.com/us/search?term=${searchQuery}`;
  const progressPercent = Math.min(
    100,
    Math.round((previewElapsedMs / MAX_PREVIEW_DURATION_MS) * 100),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      titleId="riffld-result-modal-title"
      headerText={headerParts.join(" / ")}
      maxWidthClass="max-w-2xl"
    >
      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
            <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
              <span>result</span>
              <span>
                {status === "won" ? `${winningNumber} / 6` : "X / 6"}
              </span>
            </div>

            <h2 className="mt-2 text-2xl font-bold text-zinc-100">
              {status === "won" ? `Got it in ${winningNumber}!` : "Out of tries"}
            </h2>

            <div className="mt-3 flex items-center gap-2">
              {SLOTS.map((idx) => {
                const item = guesses[idx];
                return item !== undefined ? (
                  <FeedbackSquareBadge
                    key={idx}
                    feedback={item.feedback}
                    size="md"
                  />
                ) : (
                  <span
                    key={idx}
                    aria-label="Unused attempt"
                    className="inline-flex h-8 w-8 rounded-lg border border-zinc-800 bg-zinc-900"
                  />
                );
              })}
            </div>

            <div className="mt-3 font-mono text-xs text-zinc-400">
              streak {stats.currentStreak} / best {stats.maxStreak}
            </div>
          </div>

          {answer !== null && (
            <>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-zinc-800 font-mono text-[11px] text-zinc-400">
                    cover art
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-base font-bold text-zinc-100">
                      {answer.title}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-zinc-400">
                      {answer.artist}
                    </div>

                    <div className="mt-2.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={toggleFullPreview}
                        aria-label={
                          isPlayingPreview ? "Stop preview" : "Play 30s preview"
                        }
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500 text-zinc-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                      >
                        {isPlayingPreview ? (
                          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        )}
                      </button>

                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          style={{ width: `${progressPercent}%` }}
                          className="h-full bg-orange-500"
                        />
                      </div>

                      <span className="shrink-0 font-mono text-xs text-zinc-400">
                        {formatDurationClock(previewElapsedMs)} / 0:30
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={deezerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Deezer
                </a>
                <a
                  href={appleMusicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Apple Music
                </a>
              </div>
            </>
          )}
        </div>

        <div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="font-mono text-xs text-zinc-400">played</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">
                {stats.gamesPlayed}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="font-mono text-xs text-zinc-400">win rate</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">
                {winRate}%
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="font-mono text-xs text-zinc-400">streak</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">
                {stats.currentStreak}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="font-mono text-xs text-zinc-400">best</div>
              <div className="mt-1 text-2xl font-bold text-zinc-100">
                {stats.maxStreak}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2.5 font-mono text-xs text-zinc-400">
              guess distribution / {genreName.toLowerCase()}
            </div>
            <div className="space-y-1.5">
              {stats.guessDistribution.map((count, idx) => {
                const isWinningBucket = status === "won" && idx === winningIndex;
                const widthPercent = Math.max(8, Math.round((count / maxDist) * 100));

                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 font-mono text-xs"
                  >
                    <span
                      className={`w-3 ${
                        isWinningBucket
                          ? "font-semibold text-orange-500"
                          : "text-zinc-400"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <div
                        style={{ width: `${widthPercent}%` }}
                        className={`flex h-6 items-center justify-end rounded px-2 ${
                          isWinningBucket
                            ? "bg-orange-500 font-semibold text-zinc-950"
                            : "bg-zinc-700/80 text-zinc-200"
                        }`}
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
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
        <span className="font-mono text-xs text-zinc-400">
          next {genreName.toLowerCase()} daily in {countdown} utc
        </span>

        <div className="flex flex-wrap items-center gap-2.5">
          {mode === "daily" ? (
            <Link
              href={`/play/${encodeURIComponent(genreId)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/70 px-4 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Play infinite
            </Link>
          ) : (
            onNextRound !== undefined && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNextRound();
                }}
                className="rounded-xl border border-zinc-700 bg-zinc-800/70 px-4 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              >
                Next
              </button>
            )
          )}

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Share
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
