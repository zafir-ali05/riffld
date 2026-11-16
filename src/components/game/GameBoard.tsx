"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAudioSnippet } from "@/hooks/useAudioSnippet";
import {
  useGameState,
  type UseGameStateOptions,
} from "@/hooks/useGameState";
import { getPuzzleNumber } from "@/lib/share";
import type { DailyPuzzleResponse, Track } from "@/types/catalog";
import { Kbd } from "@/components/ui/FeedbackBadge";
import { GuessInput } from "@/components/game/GuessInput";
import { AttemptPads, GuessList } from "@/components/game/GuessList";
import { ResultModal } from "@/components/game/ResultModal";
import { SnippetPlayer } from "@/components/game/SnippetPlayer";

export interface ChannelBreadcrumb {
  rootId: string;
  rootName: string;
  subgenreName?: string;
  channelId: string;
  channelName: string;
  channelEmoji?: string;
}

export type GameBoardProps =
  | {
      mode: "daily";
      breadcrumb: ChannelBreadcrumb;
      initialPuzzle: DailyPuzzleResponse;
    }
  | {
      mode: "infinite";
      breadcrumb: ChannelBreadcrumb;
      tracks: readonly Track[];
    };

export function GameBoard(props: GameBoardProps) {
  const { breadcrumb } = props;
  const gameOptions: UseGameStateOptions =
    props.mode === "daily"
      ? {
          mode: "daily",
          genreId: breadcrumb.channelId,
          initialPuzzle: props.initialPuzzle,
        }
      : {
          mode: "infinite",
          genreId: breadcrumb.channelId,
          tracks: props.tracks,
        };

  const game = useGameState(gameOptions);
  const audio = useAudioSnippet({
    targetId: game.audioTargetId,
    attempt: game.attempt,
    snippetOffsetMs: game.snippetOffsetMs,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isResultModalDismissed, setIsResultModalDismissed] = useState(false);

  const isRoundFinished = game.status === "won" || game.status === "lost";

  useEffect(() => {
    if (!isRoundFinished) {
      setIsResultModalDismissed(false);
    } else {
      audio.stop();
    }
  }, [isRoundFinished, game.audioTargetId]);

  const handleGuess = async (trackId: string): Promise<void> => {
    if (isSubmitting || game.status !== "playing") {
      return;
    }
    audio.stop();
    setIsSubmitting(true);
    try {
      await game.submitGuess(trackId);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = async (): Promise<void> => {
    if (isSubmitting || game.status !== "playing") {
      return;
    }
    audio.stop();
    setIsSubmitting(true);
    try {
      await game.skipAttempt();
    } finally {
      setIsSubmitting(false);
    }
  };

  const guessedIds = new Set(
    game.guesses
      .filter((item) => item.feedback !== "skipped")
      .map((item) => item.trackId),
  );
  const lastGuess = game.guesses[game.guesses.length - 1];
  const resolvedPuzzleNumber = game.puzzleNumber ?? getPuzzleNumber();
  const displayAttempt = Math.min(game.attempt + 1, 6);

  const trailSegments: string[] = [];
  if (
    breadcrumb.subgenreName !== undefined &&
    breadcrumb.subgenreName.toLowerCase() !== breadcrumb.rootName.toLowerCase()
  ) {
    trailSegments.push(breadcrumb.subgenreName.toLowerCase());
  }
  if (
    breadcrumb.channelName.toLowerCase() !== breadcrumb.rootName.toLowerCase() &&
    breadcrumb.channelName.toLowerCase() !==
      breadcrumb.subgenreName?.toLowerCase()
  ) {
    trailSegments.push(breadcrumb.channelName.toLowerCase());
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-400">
          <Link
            href={`/?genre=${encodeURIComponent(breadcrumb.rootId)}`}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 font-sans text-xs font-medium text-zinc-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            {breadcrumb.rootName}
          </Link>
          {trailSegments.length > 0 && (
            <span>/ {trailSegments.join(" / ")}</span>
          )}
        </div>

        <div className="font-mono text-xs text-zinc-400">
          {props.mode === "daily"
            ? `daily #${resolvedPuzzleNumber} / try ${displayAttempt} of 6`
            : `infinite / try ${displayAttempt} of 6`}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_380px]">
        <section
          aria-label="Audio sampler deck"
          className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-5 sm:p-6"
        >
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
              {breadcrumb.channelName}
            </h1>
            <span className="font-mono text-xs text-zinc-400">
              mpr-6 /{" "}
              {props.mode === "daily" ? `pgm ${resolvedPuzzleNumber}` : "inf"}
            </span>
          </div>

          <SnippetPlayer
            status={audio.status}
            roundStatus={game.status}
            attempt={game.attempt}
            elapsedMs={audio.elapsedMs}
            durationMs={audio.durationMs}
            lastGuess={lastGuess}
            isSubmitting={isSubmitting}
            onToggle={() => {
              void audio.toggle();
            }}
            onRetry={() => {
              void audio.retry();
            }}
            onSkip={() => {
              void handleSkip();
            }}
          />

          <AttemptPads
            guesses={game.guesses}
            attempt={game.attempt}
            status={game.status}
          />

          {isRoundFinished && isResultModalDismissed && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <span className="font-mono text-xs text-zinc-300">
                {game.status === "won"
                  ? `Got it in ${game.guesses.length}!`
                  : "Out of tries"}
              </span>
              <div className="flex items-center gap-2">
                {props.mode === "infinite" && (
                  <button
                    type="button"
                    onClick={() => game.nextRound()}
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                  >
                    Next
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsResultModalDismissed(false)}
                  className="rounded-lg bg-orange-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  Results
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="space-y-4">
          <GuessInput
            tracks={game.tracks}
            guessedTrackIds={guessedIds}
            channelName={breadcrumb.channelName}
            disabled={game.status !== "playing" || isSubmitting}
            onSubmitGuess={(trackId) => {
              void handleGuess(trackId);
            }}
            onOpenChange={setIsDropdownOpen}
          />

          {!isDropdownOpen && (
            <GuessList
              guesses={game.guesses}
              attempt={game.attempt}
              status={game.status}
            />
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1 font-mono text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Kbd>space</Kbd>{" "}
              {audio.status === "error" ? "retry" : "play"}
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>enter</Kbd> guess
            </span>
            {audio.status !== "error" && (
              <span className="flex items-center gap-1.5">
                <Kbd>up</Kbd> <Kbd>dn</Kbd> pick
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Kbd>esc</Kbd> close
            </span>
          </div>
        </div>
      </div>

      <ResultModal
        isOpen={isRoundFinished && !isResultModalDismissed}
        onClose={() => setIsResultModalDismissed(true)}
        mode={props.mode}
        genreId={breadcrumb.channelId}
        genreName={breadcrumb.channelName}
        genreEmoji={breadcrumb.channelEmoji}
        parentCategoryName={breadcrumb.subgenreName ?? breadcrumb.rootName}
        puzzleNumber={game.puzzleNumber}
        status={game.status}
        guesses={game.guesses}
        answer={game.answer}
        audioTargetId={game.audioTargetId}
        stats={game.stats}
        onNextRound={props.mode === "infinite" ? game.nextRound : undefined}
      />
    </div>
  );
}
