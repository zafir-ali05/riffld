"use client";

import { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { useAudioSnippet } from "@/hooks/useAudioSnippet";
import { useGameState, type UseGameStateOptions } from "@/hooks/useGameState";
import { getPuzzleNumber } from "@/lib/share";
import type { DailyPuzzleResponse, Track } from "@/types/catalog";
import { GuessInput } from "@/components/game/GuessInput";
import { GuessList } from "@/components/game/GuessList";
import { ResultModal } from "@/components/game/ResultModal";
import { RoundFinale } from "@/components/game/RoundFinale";
import { RoundFooter } from "@/components/game/RoundFooter";
import { SnippetPlayer } from "@/components/game/SnippetPlayer";

type FinalePhase = "idle" | "playing" | "completed";

export interface ChannelBreadcrumb {
  rootId: string;
  rootName: string;
  subgenreName?: string;
  channelId: string;
  channelName: string;
  channelEmoji?: string;
}

export type GameBoardProps =
  | { mode: "daily"; breadcrumb: ChannelBreadcrumb; initialPuzzle: DailyPuzzleResponse }
  | { mode: "infinite"; breadcrumb: ChannelBreadcrumb; tracks: readonly Track[] };

function getTrailSegments(breadcrumb: ChannelBreadcrumb): string[] {
  const segments: string[] = [];
  const rootLower = breadcrumb.rootName.toLowerCase();
  const subLower = breadcrumb.subgenreName?.toLowerCase();
  if (breadcrumb.subgenreName !== undefined && subLower !== rootLower) {
    segments.push(breadcrumb.subgenreName);
  }
  const chanLower = breadcrumb.channelName.toLowerCase();
  if (chanLower !== rootLower && chanLower !== subLower) {
    segments.push(breadcrumb.channelName);
  }
  return segments;
}

export function GameBoard(props: GameBoardProps) {
  const { breadcrumb } = props;
  const gameOptions: UseGameStateOptions =
    props.mode === "daily"
      ? { mode: "daily", genreId: breadcrumb.channelId, initialPuzzle: props.initialPuzzle }
      : { mode: "infinite", genreId: breadcrumb.channelId, tracks: props.tracks };

  const game = useGameState(gameOptions);
  const audio = useAudioSnippet({
    targetId: game.audioTargetId,
    attempt: game.attempt,
    snippetOffsetMs: game.snippetOffsetMs,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isResultModalDismissed, setIsResultModalDismissed] = useState(false);
  const [finalePhase, setFinalePhase] = useState<FinalePhase>("idle");
  const actedInRoundRef = useRef(false);

  const isRoundFinished = game.status === "won" || game.status === "lost";

  useEffect(() => {
    if (!isRoundFinished) {
      actedInRoundRef.current = false;
      setFinalePhase("idle");
      setIsResultModalDismissed(false);
    } else {
      audio.stop();
    }
  }, [isRoundFinished, game.audioTargetId]);

  useEffect(() => {
    if (!isRoundFinished || finalePhase !== "idle") return;
    setFinalePhase(game.answer !== null && actedInRoundRef.current ? "playing" : "completed");
  }, [isRoundFinished, game.answer, finalePhase]);

  const runTurnAction = async (action: () => Promise<unknown>): Promise<void> => {
    if (isSubmitting || game.status !== "playing") return;
    audio.stop();
    actedInRoundRef.current = true;
    setIsSubmitting(true);
    try {
      await action();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextRound = (): void => {
    actedInRoundRef.current = false;
    setFinalePhase("idle");
    setIsResultModalDismissed(false);
    game.nextRound();
  };

  const guessedIds = new Set(
    game.guesses.filter((item) => item.feedback !== "skipped").map((item) => item.trackId),
  );
  const lastGuess = game.guesses[game.guesses.length - 1];
  const resolvedPuzzleNumber = game.puzzleNumber ?? getPuzzleNumber();
  const displayAttempt = Math.min(game.attempt + 1, 6);
  const trailSegments = getTrailSegments(breadcrumb);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Crate path" className="flex flex-wrap items-center gap-2.5">
          <TransitionLink
            href={`/?genre=${encodeURIComponent(breadcrumb.rootId)}`}
            className="pressable inline-flex items-center rounded-t-lg rounded-b-xs border-2 border-ink texture-kraft px-3 py-1.5 font-label text-xs font-bold uppercase tracking-wider text-ink hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
          >
            {breadcrumb.rootName}
          </TransitionLink>
          {trailSegments.length > 0 && (
            <span className="font-marker text-sm text-paper/95">/ {trailSegments.join(" / ")}</span>
          )}
        </nav>

        <div className="rounded-lg border-2 border-kraft-dark bg-vinyl px-3 py-1.5 font-mono text-xs text-paper shadow-inner">
          {props.mode === "daily" ? `Drop #${resolvedPuzzleNumber}, try ${displayAttempt} of 6` : `Practice, try ${displayAttempt} of 6`}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_380px]">
        <section aria-label="Audio sampler deck" className="rounded-2xl border-2 border-ink texture-wood p-4 text-paper shadow-2xl ring-1 ring-kraft/35 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h1 className="font-display text-2xl tracking-tight text-paper sm:text-3xl">{breadcrumb.channelName}</h1>
            <span className="shrink-0 font-mono text-xs font-bold text-mustard">
              {props.mode === "daily" ? `Drop #${resolvedPuzzleNumber}` : "Practice"}
            </span>
          </div>

          <SnippetPlayer
            status={audio.status} roundStatus={game.status} attempt={game.attempt}
            elapsedMs={audio.elapsedMs} durationMs={audio.durationMs}
            lastGuess={lastGuess} isSubmitting={isSubmitting}
            onToggle={() => void audio.toggle()} onRetry={() => void audio.retry()}
            onSkip={() => void runTurnAction(() => game.skipAttempt())}
          />
        </section>

        <div className="min-w-0 space-y-4">
          <GuessInput
            tracks={game.tracks} guessedTrackIds={guessedIds} channelName={breadcrumb.channelName}
            disabled={game.status !== "playing" || isSubmitting}
            isRoundOver={isRoundFinished}
            onSubmitGuess={(trackId) => void runTurnAction(() => game.submitGuess(trackId))}
            onOpenChange={setIsDropdownOpen}
          />

          {!isDropdownOpen && (
            <GuessList guesses={game.guesses} attempt={game.attempt} status={game.status} channelName={breadcrumb.channelName} />
          )}

          <RoundFooter
            status={game.status} guessCount={game.guesses.length} mode={props.mode}
            audioStatus={audio.status} isResultModalDismissed={isResultModalDismissed}
            onShowResults={() => setIsResultModalDismissed(false)} onNextRound={handleNextRound}
          />
        </div>
      </div>

      {finalePhase === "playing" && (game.status === "won" || game.status === "lost") && game.answer !== null && (
        <RoundFinale status={game.status} answer={game.answer} onComplete={() => setFinalePhase("completed")} />
      )}

      <ResultModal
        isOpen={isRoundFinished && finalePhase === "completed" && !isResultModalDismissed}
        onClose={() => setIsResultModalDismissed(true)}
        mode={props.mode} genreId={breadcrumb.channelId} genreName={breadcrumb.channelName}
        genreEmoji={breadcrumb.channelEmoji} parentCategoryName={breadcrumb.subgenreName ?? breadcrumb.rootName}
        puzzleNumber={game.puzzleNumber} status={game.status} guesses={game.guesses}
        answer={game.answer} audioTargetId={game.audioTargetId} stats={game.stats}
        onNextRound={props.mode === "infinite" ? handleNextRound : undefined}
      />
    </div>
  );
}
