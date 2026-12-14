"use client";

import type { JSX } from "react";
import { ExternalLink, Infinity as InfinityIcon } from "lucide-react";
import Link from "next/link";
import type { GameMode } from "@/hooks/useGameState";
import {
  formatShareText,
  getPuzzleNumber,
  getUtcDateString,
  LAUNCH_DATE_UTC,
  parseUtcDateMidnightMs,
} from "@/lib/share";
import { getSleeveDesign } from "@/lib/sleeve";
import {
  MAX_ATTEMPTS, type GuessRecord, type LocalGenreStats, type RoundStatus, type Track,
} from "@/types/catalog";
import { PreviewPlayer } from "@/components/game/PreviewPlayer";
import { RecordSleeve } from "@/components/game/RecordSleeve";
import { ShareReceipt } from "@/components/game/ShareReceipt";
import { getNextUtcRolloverCountdown, Stamp } from "@/components/ui/FeedbackBadge";
import { MemberCard } from "@/components/ui/MemberCard";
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

const MS_PER_UTC_DAY = 86_400_000;

function getDailyDateLabel(puzzleNumber: number | null): string {
  if (puzzleNumber === null) return getUtcDateString();
  const utcMs = parseUtcDateMidnightMs(LAUNCH_DATE_UTC) + puzzleNumber * MS_PER_UTC_DAY;
  return getUtcDateString(new Date(utcMs));
}

function getListenLinks(answer: Track): readonly { label: string; href: string }[] {
  const searchQuery = encodeURIComponent(`${answer.artist} ${answer.title}`);
  const deezerUrl =
    answer.provider === "deezer"
      ? `https://www.deezer.com/track/${encodeURIComponent(answer.providerTrackId)}`
      : `https://www.deezer.com/search/${searchQuery}`;
  return [
    { label: "Deezer", href: deezerUrl },
    { label: "Apple Music", href: `https://music.apple.com/us/search?term=${searchQuery}` },
  ];
}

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
  audioTargetId: _audioTargetId,
  stats,
  onNextRound,
}: ResultModalProps): JSX.Element {
  const winningIndex = guesses.findIndex((g) => g.feedback === "correct");
  const winningNumber = winningIndex >= 0 ? winningIndex + 1 : guesses.length;
  const resolvedPuzzleNumber = puzzleNumber ?? getPuzzleNumber();
  const countdown = getNextUtcRolloverCountdown();
  const scopeLabel = genreId === "all" ? "All Genres" : genreName;

  const headerParts =
    mode === "daily"
      ? [scopeLabel, `Drop #${resolvedPuzzleNumber}`]
      : ["Practice", scopeLabel];
  if (parentCategoryName !== undefined && parentCategoryName.length > 0) {
    headerParts.push(parentCategoryName);
  }

  const shareText = formatShareText({
    puzzleNumber: resolvedPuzzleNumber,
    genreId,
    genreName: scopeLabel,
    genreEmoji,
    guesses: guesses.map((g) => g.feedback),
    streak: stats.currentStreak,
  });

  const practiceLabel = genreId === "all" ? "Practice · All Genres" : "Practice";
  const dateLabel = mode === "daily" ? getDailyDateLabel(puzzleNumber) : practiceLabel;
  const sleeveDesign = answer !== null ? getSleeveDesign(answer.id) : null;
  const listenLinks = answer !== null ? getListenLinks(answer) : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      titleId="riffld-result-modal-title"
      headerText={headerParts.join(" · ")}
      maxWidthClass="max-w-xl"
    >
      <div className="mt-4 min-w-0 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/12 pb-3">
          <div>
            <h2 className="font-display text-3xl leading-none text-ink">
              {status === "won" ? "Sold!" : "Missed it"}
            </h2>
            <p className="mt-1 font-mono text-xs font-medium tabular-nums text-ink-muted">
              {status === "won" ? `${winningNumber} / ${MAX_ATTEMPTS}` : `X / ${MAX_ATTEMPTS}`}
            </p>
          </div>
          <Stamp feedback={status === "won" ? "correct" : "wrong"} size="lg" />
        </div>

        {answer !== null && sleeveDesign !== null && (
          <div className="space-y-3">
            <div className="flex justify-center pt-1">
              <RecordSleeve title={answer.title} artist={answer.artist} design={sleeveDesign} size="lg" />
            </div>
            <div className="text-center">
              <div className="font-display text-xl leading-snug text-ink">{answer.title}</div>
              <div className="mt-0.5 font-label text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {answer.artist}
              </div>
            </div>
            <PreviewPlayer audioTargetId={answer.id} />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Listen</span>
              </span>
              {listenLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-sheet px-3 py-1.5 font-label text-xs font-medium text-ink transition-colors hover:border-ink/30 hover:bg-paper-dark/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        <ShareReceipt shareText={shareText} dateLabel={dateLabel} />
        <MemberCard stats={stats} scopeLabel={scopeLabel} />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/12 pt-4">
          {mode === "daily" ? (
            <>
              <span className="font-mono text-xs font-medium tabular-nums text-ink-muted">
                Next drop {countdown}
              </span>
              <Link
                href={`/play/${encodeURIComponent(genreId)}`}
                className="pressable inline-flex items-center gap-1.5 rounded-lg border border-ink/20 bg-paper-dark/55 px-3.5 py-2 font-label text-xs font-medium text-ink transition-colors hover:border-ink/35 hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <InfinityIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Practice</span>
              </Link>
            </>
          ) : (
            <>
              <span className="font-mono text-xs font-medium text-ink-muted">{practiceLabel}</span>
              {onNextRound !== undefined && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNextRound();
                  }}
                  className="pressable rounded-lg border border-ink/20 bg-ink px-4 py-2 font-label text-xs font-medium text-sheet transition-colors hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  Next record
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
