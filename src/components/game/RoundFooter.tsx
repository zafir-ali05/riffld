import type { JSX } from "react";
import type { AudioSnippetStatus } from "@/hooks/useAudioSnippet";
import type { GameMode } from "@/hooks/useGameState";
import type { RoundStatus } from "@/types/catalog";
import { Kbd, Stamp } from "@/components/ui/FeedbackBadge";

export interface RoundFooterProps {
  status: RoundStatus;
  guessCount: number;
  mode: GameMode;
  audioStatus: AudioSnippetStatus;
  isResultModalDismissed: boolean;
  onShowResults: () => void;
  onNextRound: () => void;
}

export function RoundFooter({
  status,
  guessCount,
  mode,
  audioStatus,
  isResultModalDismissed,
  onShowResults,
  onNextRound,
}: RoundFooterProps): JSX.Element {
  const isRoundFinished = status === "won" || status === "lost";

  return (
    <div className="space-y-3">
      {isRoundFinished && isResultModalDismissed && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-ink texture-paper p-3.5 text-ink shadow-md">
          <div className="flex items-center gap-2.5">
            <Stamp
              feedback={status === "won" ? "correct" : "wrong"}
              size="sm"
            />
            <span className="font-display text-base text-ink">
              {status === "won" ? `Sold in ${guessCount}!` : "Missed it"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === "infinite" && (
              <button
                type="button"
                onClick={onNextRound}
                className="pressable rounded-lg border-2 border-ink bg-paper px-3 py-1.5 font-label text-xs font-bold uppercase tracking-wider text-ink hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Next record
              </button>
            )}
            <button
              type="button"
              onClick={onShowResults}
              className="pressable rounded-lg border-2 border-ink bg-mustard px-3.5 py-1.5 font-label text-xs font-bold uppercase tracking-wider text-ink hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Results
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1 font-mono text-xs text-paper/85">
        <span className="flex items-center gap-1.5">
          <Kbd>space</Kbd>{" "}
          {audioStatus === "error" ? "retry" : "play"}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>enter</Kbd> guess
        </span>
        {audioStatus !== "error" && (
          <span className="flex items-center gap-1.5">
            <Kbd>up</Kbd> <Kbd>dn</Kbd> pick
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Kbd>esc</Kbd> close
        </span>
      </div>
    </div>
  );
}
