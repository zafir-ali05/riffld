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

const STATUS_UI: Record<AudioSnippetStatus, { turntable: TurntableProps["state"]; header: string; dotClass: string; buttonText: string }> = {
  idle: { turntable: "idle", header: "Snippet", dotClass: "bg-ink-muted/45", buttonText: "Play" },
  loading: { turntable: "cueing", header: "Cueing", dotClass: "bg-mustard", buttonText: "Stop" },
  playing: { turntable: "playing", header: "Playing", dotClass: "bg-label-red", buttonText: "Stop" },
  error: { turntable: "skipping", header: "Skipping", dotClass: "bg-stamp-red", buttonText: "Retry" },
};

function isInteractiveElement(element: Element | null): boolean {
  return element instanceof HTMLElement && (INTERACTIVE_TAGS.has(element.tagName) || element.isContentEditable);
}

function PrimaryActionIcon({ status }: { status: AudioSnippetStatus }): JSX.Element {
  if (status === "error") return <RotateCcw className="h-4 w-4 shrink-0 text-stamp-red" strokeWidth={1.75} aria-hidden="true" />;
  if (status === "loading") return <Loader2 className="h-4 w-4 shrink-0 text-mustard motion-safe:animate-spin" strokeWidth={1.75} aria-hidden="true" />;
  if (status === "playing") return <Square className="h-3.5 w-3.5 shrink-0 fill-label-red text-label-red" aria-hidden="true" />;
  return <Play className="h-3.5 w-3.5 shrink-0 fill-ink text-ink" aria-hidden="true" />;
}

function getProgressTickClass(isActivePlayhead: boolean, isUnlocked: boolean, isNextWindow: boolean): string {
  if (isActivePlayhead) return "border border-label-red bg-label-red";
  if (isUnlocked) return "border border-ink/85 bg-ink/85";
  if (isNextWindow) return "border border-brass/75 bg-mustard/25";
  return "border border-ink/15 bg-sheet/80";
}

function PlinthControls({
  status, roundStatus, durationMs, deltaSec, isSubmitting, onToggle, onRetry, onSkip,
}: Pick<SnippetPlayerProps, "status" | "roundStatus" | "durationMs" | "onToggle" | "onRetry" | "onSkip"> & {
  deltaSec: number; isSubmitting: boolean;
}): JSX.Element {
  const ui = STATUS_UI[status];
  const primaryAriaLabel = status === "error" ? "Retry audio" : status === "idle" ? `Play ${formatDurationClock(durationMs)} snippet` : "Stop snippet";
  const primaryRingClass = status === "playing" ? "ring-1 ring-label-red/35" : status === "error" ? "ring-1 ring-stamp-red/40" : "";

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-3">
        <button
          type="button" onClick={status === "error" ? onRetry : onToggle} aria-label={primaryAriaLabel}
          className={`surface-aluminum pressable inline-flex min-h-11 min-w-28 items-center justify-center gap-2 rounded-xl px-4 py-2 font-label text-sm font-semibold tracking-wide text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${primaryRingClass}`}
        >
          <PrimaryActionIcon status={status} />
          <span>{ui.buttonText}</span>
        </button>
        <div className="hidden items-center gap-1.5 font-mono text-xs text-ink-muted sm:flex">
          <Kbd>space</Kbd>
          <span>{status === "error" ? "retry" : "play / stop"}</span>
        </div>
      </div>

      <button
        type="button" disabled={roundStatus !== "playing" || isSubmitting} onClick={onSkip}
        className="surface-aluminum pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 font-label text-sm font-semibold tracking-wide text-ink disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <SkipForward className="h-4 w-4 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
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
    <div className="surface-sheet space-y-2.5 rounded-2xl p-3 text-ink sm:p-3.5">
      <div className="flex items-center justify-between gap-2 font-mono text-xs uppercase tracking-wider">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${ui.dotClass}`} aria-hidden="true" />
          <span>{ui.header}</span>
        </span>
        <span aria-live="polite" className="font-medium tabular-nums text-ink">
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
        className="grid grid-cols-16 gap-0.5 rounded-lg border border-ink/15 bg-paper-dark/60 px-2 py-1.5 sm:gap-1 sm:px-2.5"
      >
        {SECOND_STEPS.map((sec) => {
          const isNextLabel = status !== "error" && roundStatus === "playing" && nextSec > currentSec && sec === nextSec;
          const tickClass = getProgressTickClass(
            status === "playing" && sec <= playedSec && sec <= currentSec,
            status !== "error" && sec <= currentSec,
            status !== "error" && roundStatus === "playing" && sec > currentSec && sec <= nextSec,
          );
          return (
            <div key={sec} className="flex min-w-0 flex-col items-center gap-1">
              <span className={`h-1.5 w-full rounded-xs transition-colors duration-(--duration-quick) ${tickClass}`} />
              <span className={`h-2.5 font-mono text-[9px] leading-none tabular-nums sm:text-[11px] ${isNextLabel ? "font-semibold text-label-red" : "text-ink-muted"}`}>
                {MILESTONE_SECONDS.has(sec) ? sec : ""}
              </span>
            </div>
          );
        })}
      </div>

      {status === "error" ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-stamp-red/40 bg-paper-dark/45 px-3 py-1.5 text-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-stamp-red" strokeWidth={1.75} aria-hidden="true" />
          <div>
            <div className="font-mono text-xs font-semibold text-ink">Preview didn&apos;t load</div>
            <div className="mt-0.5 font-mono text-xs text-ink-muted">Deezer and iTunes both failed. Your guesses are saved.</div>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink/12 bg-paper-dark/45 px-3 py-1.5">
          {lastGuess !== undefined ? (
            <div className="flex min-w-0 items-center gap-2.5">
              <Stamp feedback={lastGuess.feedback} size="sm" />
              <span className={`truncate font-display text-sm italic ${lastGuess.feedback === "skipped" ? "text-ink-muted" : "text-ink"}`}>
                {lastGuess.feedback === "skipped" ? "Skipped" : (lastGuess.title ?? lastGuess.trackId)}
              </span>
            </div>
          ) : (
            <span className="font-mono text-xs text-ink">
              Guess {attempt + 1} of {MAX_ATTEMPTS}: {formatDurationClock(durationMs)} snippet
            </span>
          )}
          {roundStatus === "playing" ? (
            <span className="font-mono text-xs text-ink-muted">
              {deltaSec > 0 ? `skip unlocks ${formatDurationClock(nextDurationMs)}` : "final attempt"}
            </span>
          ) : null}
        </div>
      )}

      <PlinthControls
        status={status} roundStatus={roundStatus} durationMs={durationMs} deltaSec={deltaSec}
        isSubmitting={isSubmitting} onToggle={onToggle} onRetry={onRetry} onSkip={onSkip}
      />
    </div>
  );
}
