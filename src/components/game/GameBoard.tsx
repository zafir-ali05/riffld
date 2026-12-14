"use client";

import { useEffect, useRef, useState } from "react";
import { BoothChannelBar } from "@/components/game/BoothChannelBar";
import { GuessInput } from "@/components/game/GuessInput";
import { GuessList } from "@/components/game/GuessList";
import { ResultModal } from "@/components/game/ResultModal";
import { RoundFinale } from "@/components/game/RoundFinale";
import { RoundFooter } from "@/components/game/RoundFooter";
import { SnippetPlayer } from "@/components/game/SnippetPlayer";
import { useAudioSnippet } from "@/hooks/useAudioSnippet";
import { useGameState, type UseGameStateOptions } from "@/hooks/useGameState";
import type { RootChannelItem } from "@/lib/crate-progress";
import { getPuzzleNumber } from "@/lib/share";
import type { DailyPuzzleResponse, Track } from "@/types/catalog";

type FinalePhase = "idle" | "playing" | "completed";

export interface ChannelBreadcrumb {
  rootId: string;
  rootName: string;
  subgenreName?: string;
  channelId: string;
  channelName: string;
  channelEmoji?: string;
}

interface SharedGameBoardProps {
  breadcrumb: ChannelBreadcrumb;
  rootGenres: readonly RootChannelItem[];
  totalTracks: number;
  initialCrateRootId?: string;
}

export type GameBoardProps =
  | (SharedGameBoardProps & { mode: "daily"; initialPuzzle: DailyPuzzleResponse })
  | (SharedGameBoardProps & { mode: "infinite"; tracks: readonly Track[] });

function getParentCategoryName(breadcrumb: ChannelBreadcrumb): string | undefined {
  if (
    breadcrumb.subgenreName !== undefined &&
    breadcrumb.subgenreName !== breadcrumb.channelName
  ) {
    return breadcrumb.subgenreName;
  }
  return breadcrumb.rootName !== breadcrumb.channelName ? breadcrumb.rootName : undefined;
}

export function GameBoard(props: GameBoardProps) {
  const { breadcrumb, rootGenres, totalTracks, initialCrateRootId } = props;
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

  return (
    <div className="space-y-4">
      <h1 className="sr-only">{breadcrumb.channelName}</h1>

      <BoothChannelBar
        mode={props.mode}
        rootId={breadcrumb.rootId}
        channelId={breadcrumb.channelId}
        channelName={breadcrumb.channelName}
        puzzleNumber={resolvedPuzzleNumber}
        displayAttempt={displayAttempt}
        rootGenres={rootGenres}
        totalTracks={totalTracks}
        initialCrateRootId={initialCrateRootId}
        roundStatus={game.status}
        guessCount={game.guesses.length}
      />

      <section aria-label="Audio sampler deck">
        <SnippetPlayer
          status={audio.status} roundStatus={game.status} attempt={game.attempt}
          elapsedMs={audio.elapsedMs} durationMs={audio.durationMs}
          lastGuess={lastGuess} isSubmitting={isSubmitting}
          onToggle={() => void audio.toggle()} onRetry={() => void audio.retry()}
          onSkip={() => void runTurnAction(() => game.skipAttempt())}
        />
      </section>

      <GuessInput
        tracks={game.tracks} guessedTrackIds={guessedIds} channelName={breadcrumb.channelName}
        disabled={game.status !== "playing" || isSubmitting} isRoundOver={isRoundFinished}
        onSubmitGuess={(trackId) => void runTurnAction(() => game.submitGuess(trackId))}
        onOpenChange={setIsDropdownOpen}
      />

      {game.error !== null && (
        <p role="alert" className="rounded-lg border border-stamp-red/35 bg-sheet px-3 py-2 font-mono text-xs text-stamp-red">
          {game.error}
        </p>
      )}

      {!isDropdownOpen && (
        <GuessList guesses={game.guesses} attempt={game.attempt} status={game.status} channelName={breadcrumb.channelName} />
      )}

      <RoundFooter
        status={game.status} guessCount={game.guesses.length} mode={props.mode}
        audioStatus={audio.status} isResultModalDismissed={isResultModalDismissed}
        onShowResults={() => setIsResultModalDismissed(false)} onNextRound={handleNextRound}
      />

      {finalePhase === "playing" && (game.status === "won" || game.status === "lost") && game.answer !== null && (
        <RoundFinale status={game.status} answer={game.answer} onComplete={() => setFinalePhase("completed")} />
      )}

      <ResultModal
        isOpen={isRoundFinished && finalePhase === "completed" && !isResultModalDismissed}
        onClose={() => setIsResultModalDismissed(true)}
        mode={props.mode} genreId={breadcrumb.channelId} genreName={breadcrumb.channelName}
        genreEmoji={breadcrumb.channelEmoji} parentCategoryName={getParentCategoryName(breadcrumb)}
        puzzleNumber={game.puzzleNumber} status={game.status} guesses={game.guesses}
        answer={game.answer} audioTargetId={game.audioTargetId} stats={game.stats}
        onNextRound={props.mode === "infinite" ? handleNextRound : undefined}
      />
    </div>
  );
}
