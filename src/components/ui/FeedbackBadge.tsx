import type { JSX } from "react";
import { Check, SkipForward, User, X } from "lucide-react";
import type { GuessFeedback } from "@/types/catalog";

export interface FeedbackMeta {
  stampLabel: string;
  description: string;
  ariaLabel: string;
  stampClass: string;
}

const FEEDBACK_META: Record<GuessFeedback, FeedbackMeta> = {
  correct: {
    stampLabel: "Sold",
    description: "correct song",
    ariaLabel: "Correct song",
    stampClass: "border-stamp-green/75 ring-stamp-green/25 text-stamp-green",
  },
  artist: {
    stampLabel: "Artist",
    description: "right artist, wrong song",
    ariaLabel: "Right artist, wrong song",
    stampClass: "border-stamp-blue/75 ring-stamp-blue/25 text-stamp-blue",
  },
  wrong: {
    stampLabel: "Nope",
    description: "wrong artist and song",
    ariaLabel: "Wrong artist and song",
    stampClass: "border-stamp-red/75 ring-stamp-red/25 text-stamp-red",
  },
  skipped: {
    stampLabel: "Skip",
    description: "skipped attempt",
    ariaLabel: "Skipped attempt",
    stampClass: "border-ink-muted/65 ring-ink-muted/20 text-ink-muted",
  },
};

export function getFeedbackMeta(feedback: GuessFeedback): FeedbackMeta {
  return FEEDBACK_META[feedback];
}

export function FeedbackIcon({
  feedback,
  className = "h-3.5 w-3.5",
}: {
  feedback: GuessFeedback;
  className?: string;
}) {
  switch (feedback) {
    case "correct":
      return <Check className={className} strokeWidth={1.75} aria-hidden="true" />;
    case "artist":
      return <User className={className} strokeWidth={1.75} aria-hidden="true" />;
    case "wrong":
      return <X className={className} strokeWidth={1.75} aria-hidden="true" />;
    case "skipped":
      return <SkipForward className={className} strokeWidth={1.75} aria-hidden="true" />;
  }
}

export function Stamp({
  feedback,
  size = "sm",
}: {
  feedback: GuessFeedback;
  size?: "sm" | "lg";
}): JSX.Element {
  const meta = getFeedbackMeta(feedback);
  const sizeClass =
    size === "lg"
      ? "px-3 py-1 text-sm tracking-widest gap-1.5 ring-offset-2"
      : "px-2 py-0.5 text-[11px] tracking-wider gap-1 ring-offset-1";

  return (
    <span
      role="img"
      aria-label={meta.ariaLabel}
      className={`inline-flex shrink-0 -rotate-2 animate-stamp-land select-none items-center justify-center rounded-sm border border-dashed bg-sheet/85 ring-1 ring-offset-sheet font-mono font-semibold uppercase leading-none opacity-95 ${sizeClass} ${meta.stampClass}`}
    >
      <FeedbackIcon
        feedback={feedback}
        className={size === "lg" ? "h-4 w-4" : "h-3 w-3"}
      />
      <span>{meta.stampLabel}</span>
    </span>
  );
}

export function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex items-center justify-center rounded border border-ink/20 border-b-2 border-b-ink/30 bg-paper-dark px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-ink shadow-xs">
      {children}
    </kbd>
  );
}

export function formatDurationClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function getNextUtcRolloverCountdown(now: Date = new Date()): string {
  const nextMidnightMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0,
  );
  const diffMinutes = Math.max(
    1,
    Math.ceil((nextMidnightMs - now.getTime()) / 60_000),
  );
  const hours = String(Math.floor(diffMinutes / 60)).padStart(2, "0");
  const minutes = String(diffMinutes % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}
