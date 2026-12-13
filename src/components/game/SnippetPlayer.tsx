"use client";

import { useEffect, type JSX } from "react";
import { AlertCircle, Loader2, Play, RotateCcw, SkipForward, Square } from "lucide-react";
import type { AudioSnippetStatus } from "@/hooks/useAudioSnippet";
import { getTonearmAngleDeg, getUnlockedRingCount } from "@/lib/record-shop";
import { MAX_ATTEMPTS, SNIPPET_DURATIONS_MS, type GuessRecord, type RoundStatus } from "@/types/catalog";
import { Turntable, type TurntableProps } from "@/components/game/Turntable";
import { formatDurationClock, Kbd, Stamp } from "@/components/ui/FeedbackBadge";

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

const TOTAL_SECONDS = (SNIPPET_DURATIONS_MS[SNIPPET_DURATIONS_MS.length - 1] ?? 16000) / 1000;
const MILESTONE_SECONDS = new Set<number>(SNIPPET_DURATIONS_MS.map((ms) => ms / 1000));
const SECOND_STEPS = Array.from({ length: TOTAL_SECONDS }, (_, idx) => idx + 1);
const INTERACTIVE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"]);

const STATUS_UI: Record<AudioSnippetStatus, {
  turntable: TurntableProps["state"];
  header: string;
  buttonClass: string;
  buttonText: string;
}> = {
  idle: { turntable: "idle", header: "Snippet", buttonClass: "bg-mustard text-ink hover:bg-paper", buttonText: "Play" },
  loading: { turntable: "cueing", header: "Cueing", buttonClass: "bg-mustard text-ink hover:bg-paper", buttonText: "Stop" },
  playing: { turntable: "playing", header: "Playing", buttonClass: "bg-label-red text-paper hover:bg-stamp-red", buttonText: "Stop" },
  error: { turntable: "skipping", header: "Skipping", buttonClass: "bg-stamp-red text-paper hover:bg-label-red", buttonText: "Retry" },
};

function isInteractiveElement(element: Element | null): boolean {
  return element instanceof HTMLElement && (INTERACTIVE_TAGS.has(element.tagName) || element.isContentEditable);
}

function PrimaryActionIcon({ status }: { status: AudioSnippetStatus }): JSX.Element {
  if (status === "error") return <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />;
  if (status === "loading") return <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" />;
  if (status === "playing") return <Square className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />;
  return <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />;
}

function getProgressTickClass(isActivePlayhead: boolean, isUnlocked: boolean, isNextWindow: boolean): string {
  if (isActivePlayhead) return "border border-ink bg-label-red";
  if (isUnlocked) return "border border-ink bg-ink";
  if (isNextWindow) return "border-2 border-mustard bg-mustard/30";
  return "border border-ink/30 bg-paper-dark";
}

function PlinthControls({
  status, roundStatus, durationMs, deltaSec, isSubmitting, onToggle, onRetry, onSkip,
}: Pick<SnippetPlayerProps, "status" | "roundStatus" | "durationMs" | "onToggle" | "onRetry" | "onSkip"> & {
  deltaSec: number; isSubmitting: boolean;
}): JSX.Element {
  const ui = STATUS_UI[status];
  const primaryAriaLabel =
    status === "error" ? "Retry audio" : status === "playing" || status === "loading" ? "Stop snippet" : `Play ${formatDurationClock(durationMs)} snippet`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button" onClick={status === "error" ? onRetry : onToggle} aria-label={primaryAriaLabel}
          className={`pressable inline-flex min-h-12 min-w-28 items-center justify-center gap-2 rounded-xl border-2 border-ink px-4 py-2.5 font-label text-sm font-bold uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${ui.buttonClass}`}
        >
          <PrimaryActionIcon status={status} />
          <span>{ui.buttonText}</span>
        </button>
        <div className="hidden items-center gap-1.5 font-mono text-xs font-bold text-ink sm:flex">
          <Kbd>space</Kbd>
          <span>{status === "error" ? "retry" : "play / stop"}</span>
        </div>
      </div>
      <button
        type="button" disabled={roundStatus !== "playing" || isSubmitting} onClick={onSkip}
        className="pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-ink bg-paper px-4 py-2.5 font-label text-sm font-bold uppercase tracking-wider text-ink hover:bg-paper-dark disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <SkipForward className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{deltaSec > 0 ? `Skip +${deltaSec}s` : "Skip"}</span>
      </button>
    </div>
  );
}

export function SnippetPlayer({
  status, roundStatus, attempt, elapsedMs, durationMs,
  lastGuess, isSubmitting = false, onToggle, onRetry, onSkip,
}: SnippetPlayerProps): JSX.Element {
  const nextAttemptIndex = Math.min(attempt + 1, MAX_ATTEMPTS - 1);
  const nextDurationMs = SNIPPET_DURATIONS_MS[nextAttemptIndex] ?? durationMs;
  const currentSec = Math.round(durationMs / 1000);
  const nextSec = Math.round(nextDurationMs / 1000);
  const deltaSec = Math.max(0, nextSec - currentSec);
  const playedSec = status === "playing" ? Math.ceil(elapsedMs / 1000) : 0;
  const ui = STATUS_UI[status];
  const isSpinning = status === "playing";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.code !== "Space" || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isInteractiveElement(document.activeElement)) return;
      event.preventDefault();
      if (status === "error") onRetry();
      else onToggle();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status, onToggle, onRetry]);

  return (
    <div className="space-y-4 rounded-2xl border-2 border-ink texture-kraft p-4 text-ink shadow-md sm:p-5">
      <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink">
        <span>{ui.header}</span>
        <span aria-live="polite">
          {status === "error"
            ? `--:-- / ${formatDurationClock(durationMs)}`
            : `${formatDurationClock(elapsedMs)} / ${formatDurationClock(durationMs)}`}
        </span>
      </div>

      <Turntable
        unlockedRings={getUnlockedRingCount(attempt, roundStatus)}
        isSpinning={isSpinning}
        tonearmAngleDeg={getTonearmAngleDeg(elapsedMs, isSpinning)}
        state={ui.turntable}
      />

      <div
        role="progressbar" aria-label="Unlocked audio snippet duration"
        aria-valuemin={0} aria-valuemax={TOTAL_SECONDS} aria-valuenow={currentSec}
        className="grid grid-cols-16 gap-1 rounded-xl border-2 border-ink bg-paper px-2.5 py-2.5 sm:gap-1.5 sm:px-3"
      >
        {SECOND_STEPS.map((sec) => {
          const isNextLabel = status !== "error" && roundStatus === "playing" && nextSec > currentSec && sec === nextSec;
          const tickClass = getProgressTickClass(
            status === "playing" && sec <= playedSec && sec <= currentSec,
            status !== "error" && sec <= currentSec,
            status !== "error" && roundStatus === "playing" && sec > currentSec && sec <= nextSec,
          );
          return (
            <div key={sec} className="flex flex-col items-center gap-1.5">
              <span className={`h-3 w-full rounded-xs ${tickClass}`} />
              <span className={`h-3 font-mono text-[10px] leading-none sm:text-xs ${isNextLabel ? "font-bold text-label-red" : "font-bold text-ink-muted"}`}>
                {MILESTONE_SECONDS.has(sec) ? sec : ""}
              </span>
            </div>
          );
        })}
      </div>

      {status === "error" ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border-2 border-stamp-red bg-paper px-3.5 py-2.5 text-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-stamp-red" aria-hidden="true" />
          <div>
            <div className="font-mono text-sm font-bold text-ink">Preview didn&apos;t load</div>
            <div className="mt-0.5 font-mono text-xs text-ink-muted">Deezer and iTunes both failed. Your guesses are saved.</div>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-ink bg-paper px-3.5 py-2.5">
          {lastGuess !== undefined ? (
            <div className="flex min-w-0 items-center gap-2.5">
              <Stamp feedback={lastGuess.feedback} size="sm" />
              <span className="truncate font-mono text-sm font-bold text-ink">
                {lastGuess.feedback === "skipped" ? "Skipped" : (lastGuess.title ?? lastGuess.trackId)}
              </span>
            </div>
          ) : (
            <span className="font-mono text-xs font-bold text-ink">
              Guess {attempt + 1} of {MAX_ATTEMPTS}: {formatDurationClock(durationMs)} snippet
            </span>
          )}
          {roundStatus === "playing" ? (
            <span className="font-mono text-xs font-bold text-ink-muted">
              {deltaSec > 0 ? `skip unlocks ${formatDurationClock(nextDurationMs)}` : "final attempt"}
            </span>
          ) : null}
        </div>
      )}

      <PlinthControls
        status={status} roundStatus={roundStatus} durationMs={durationMs}
        deltaSec={deltaSec} isSubmitting={isSubmitting}
        onToggle={onToggle} onRetry={onRetry} onSkip={onSkip}
      />
    </div>
  );
}
