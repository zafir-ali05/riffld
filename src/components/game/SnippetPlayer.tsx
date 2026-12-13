"use client";

import { useEffect } from "react";
import {
  AlertCircle,
  Loader2,
  Play,
  RotateCcw,
  SkipForward,
  Square,
} from "lucide-react";
import type { AudioSnippetStatus } from "@/hooks/useAudioSnippet";
import {
  MAX_ATTEMPTS,
  SNIPPET_DURATIONS_MS,
  type GuessRecord,
  type RoundStatus,
} from "@/types/catalog";
import {
  FeedbackIcon,
  formatDurationClock,
  getFeedbackMeta,
  Kbd,
} from "@/components/ui/FeedbackBadge";

export interface SnippetPlayerProps {
  status: AudioSnippetStatus;
  roundStatus: RoundStatus;
  attempt: number;
  elapsedMs: number;
  durationMs: number;
  lastGuess?: GuessRecord;
  isSubmitting?: boolean;
  onToggle: () => void;
  onRetry: () => void;
  onSkip: () => void;
}

const TOTAL_SECONDS =
  (SNIPPET_DURATIONS_MS[SNIPPET_DURATIONS_MS.length - 1] ?? 16000) / 1000;
const MILESTONE_SECONDS = new Set<number>(
  SNIPPET_DURATIONS_MS.map((ms) => ms / 1000),
);
const SECOND_STEPS = Array.from({ length: TOTAL_SECONDS }, (_, idx) => idx + 1);

function isInteractiveElement(element: Element | null): boolean {
  if (!(element instanceof HTMLElement)) {
    return false;
  }
  const tag = element.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    tag === "BUTTON" ||
    tag === "A" ||
    element.isContentEditable
  );
}

export function SnippetPlayer({
  status,
  roundStatus,
  attempt,
  elapsedMs,
  durationMs,
  lastGuess,
  isSubmitting = false,
  onToggle,
  onRetry,
  onSkip,
}: SnippetPlayerProps) {
  const nextAttemptIndex = Math.min(attempt + 1, MAX_ATTEMPTS - 1);
  const nextDurationMs =
    SNIPPET_DURATIONS_MS[nextAttemptIndex] ?? durationMs;
  const currentSec = Math.round(durationMs / 1000);
  const nextSec = Math.round(nextDurationMs / 1000);
  const deltaSec = Math.max(0, nextSec - currentSec);
  const playedSec =
    status === "playing" ? Math.ceil(elapsedMs / 1000) : 0;

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (
        event.code !== "Space" ||
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      if (isInteractiveElement(document.activeElement)) {
        return;
      }

      event.preventDefault();
      if (status === "error") {
        onRetry();
      } else {
        onToggle();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status, onToggle, onRetry]);

  const lastGuessMeta =
    lastGuess !== undefined ? getFeedbackMeta(lastGuess.feedback) : undefined;

  return (
    <div>
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:p-5">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-zinc-400">snippet</span>
          <span className="text-zinc-300" aria-live="polite">
            {status === "error"
              ? `--:-- / ${formatDurationClock(durationMs)}`
              : `${formatDurationClock(elapsedMs)} / ${formatDurationClock(durationMs)}`}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Unlocked audio snippet duration"
          aria-valuemin={0}
          aria-valuemax={TOTAL_SECONDS}
          aria-valuenow={currentSec}
          className="mt-3.5 grid grid-cols-16 gap-1 sm:gap-1.5"
        >
          {SECOND_STEPS.map((sec) => {
            const isMilestone = MILESTONE_SECONDS.has(sec);
            const isUnlocked = status !== "error" && sec <= currentSec;
            const isNextWindow =
              status !== "error" &&
              roundStatus === "playing" &&
              sec > currentSec &&
              sec <= nextSec;
            const isActivePlayhead =
              status === "playing" && sec <= playedSec && sec <= currentSec;
            const isNextMilestoneLabel =
              status !== "error" &&
              roundStatus === "playing" &&
              nextSec > currentSec &&
              sec === nextSec;

            let dotClass = "border border-zinc-700 bg-transparent";
            if (isActivePlayhead) {
              dotClass = "border border-orange-500 bg-orange-500";
            } else if (isUnlocked) {
              dotClass = "border border-zinc-100 bg-zinc-100";
            } else if (isNextWindow) {
              dotClass = "border-2 border-orange-500 bg-transparent";
            }

            return (
              <div key={sec} className="flex flex-col items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full sm:h-3 sm:w-3 ${dotClass}`} />
                <span
                  className={`h-3 font-mono text-[10px] leading-none sm:text-xs ${
                    isNextMilestoneLabel
                      ? "font-semibold text-orange-500"
                      : "text-zinc-400"
                  }`}
                >
                  {isMilestone ? sec : ""}
                </span>
              </div>
            );
          })}
        </div>

        <div className="my-4 border-t border-zinc-800/80" />

        {status === "error" ? (
          <div role="alert" className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <div>
              <div className="font-mono text-sm text-zinc-100">
                Preview didn&apos;t load
              </div>
              <div className="mt-0.5 font-mono text-xs text-zinc-400">
                Deezer and iTunes both failed. Your guesses are saved.
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              {lastGuess !== undefined && lastGuessMeta !== undefined ? (
                <>
                  <div className="font-mono text-xs text-zinc-400">
                    guess {lastGuess.attempt + 1}
                  </div>
                  <div className="mt-0.5 font-mono text-sm text-zinc-100">
                    {lastGuess.feedback === "skipped"
                      ? "Skipped"
                      : `${lastGuess.artist ?? "Unknown"} - ${lastGuess.title ?? lastGuess.trackId}`}
                  </div>
                  <div
                    className={`mt-1 flex items-center gap-1.5 font-mono text-xs ${lastGuessMeta.stampClass}`}
                  >
                    <FeedbackIcon
                      feedback={lastGuess.feedback}
                      className="h-3.5 w-3.5"
                    />
                    <span>{lastGuessMeta.description}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="font-mono text-xs text-zinc-400">
                    guess {attempt + 1}
                  </div>
                  <div className="mt-0.5 font-mono text-sm text-zinc-100">
                    Listen to the {formatDurationClock(durationMs)} snippet
                  </div>
                  <div className="mt-1 font-mono text-xs text-zinc-400">
                    pick a song or skip for more audio
                  </div>
                </>
              )}
            </div>

            {roundStatus === "playing" && (
              <div className="font-mono text-xs text-orange-500">
                {deltaSec > 0
                  ? `skip unlocks ${formatDurationClock(nextDurationMs)}`
                  : "final attempt"}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={status === "error" ? onRetry : onToggle}
            aria-label={
              status === "error"
                ? "Retry audio"
                : status === "playing" || status === "loading"
                  ? "Stop snippet"
                  : `Play ${formatDurationClock(durationMs)} snippet`
            }
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-orange-500 text-zinc-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            {status === "error" ? (
              <RotateCcw className="h-6 w-6" aria-hidden="true" />
            ) : status === "loading" ? (
              <Loader2
                className="h-6 w-6 motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : status === "playing" ? (
              <Square className="h-5 w-5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
            )}
          </button>

          <div>
            <div className="text-base font-semibold text-zinc-100">
              {status === "error"
                ? "Retry"
                : status === "loading"
                  ? "Loading"
                  : status === "playing"
                    ? `Stop ${formatDurationClock(durationMs)}`
                    : `Play ${formatDurationClock(durationMs)}`}
            </div>
            <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-zinc-400">
              <Kbd>space</Kbd>
              <span>{status === "error" ? "try again" : "play or stop"}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={roundStatus !== "playing" || isSubmitting}
          onClick={onSkip}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          {deltaSec > 0 ? `Skip +${deltaSec}s` : "Skip"}
        </button>
      </div>
    </div>
  );
}
