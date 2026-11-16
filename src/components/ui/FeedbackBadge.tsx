import { Check, SkipForward, User, X } from "lucide-react";
import type { GuessFeedback } from "@/types/catalog";

export interface FeedbackMeta {
  shortLabel: string;
  description: string;
  ariaLabel: string;
  badgeClass: string;
  padClass: string;
  textClass: string;
}

const FEEDBACK_META: Record<GuessFeedback, FeedbackMeta> = {
  correct: {
    shortLabel: "correct",
    description: "correct song",
    ariaLabel: "Correct song",
    badgeClass: "bg-emerald-500 text-zinc-950",
    padClass: "bg-emerald-500 text-zinc-950",
    textClass: "text-emerald-400",
  },
  artist: {
    shortLabel: "artist",
    description: "right artist, wrong song",
    ariaLabel: "Right artist, wrong song",
    badgeClass: "bg-amber-400 text-zinc-950",
    padClass: "bg-amber-400 text-zinc-950 ring-2 ring-zinc-100",
    textClass: "text-amber-400",
  },
  wrong: {
    shortLabel: "wrong",
    description: "wrong artist and song",
    ariaLabel: "Wrong artist and song",
    badgeClass: "bg-red-500 text-zinc-950",
    padClass: "bg-red-500 text-zinc-950",
    textClass: "text-red-400",
  },
  skipped: {
    shortLabel: "skipped",
    description: "skipped attempt",
    ariaLabel: "Skipped attempt",
    badgeClass: "bg-zinc-600 text-zinc-100",
    padClass: "bg-zinc-600 text-zinc-100",
    textClass: "text-zinc-400",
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
      return <Check className={className} strokeWidth={2.5} aria-hidden="true" />;
    case "artist":
      return <User className={className} strokeWidth={2.5} aria-hidden="true" />;
    case "wrong":
      return <X className={className} strokeWidth={2.5} aria-hidden="true" />;
    case "skipped":
      return <SkipForward className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
}

export function FeedbackSquareBadge({
  feedback,
  size = "sm",
}: {
  feedback: GuessFeedback;
  size?: "sm" | "md";
}) {
  const meta = getFeedbackMeta(feedback);
  const dimensions = size === "md" ? "h-8 w-8 rounded-lg" : "h-6 w-6 rounded-md";

  return (
    <span
      role="img"
      aria-label={meta.ariaLabel}
      className={`inline-flex shrink-0 items-center justify-center ${dimensions} ${meta.badgeClass}`}
    >
      <FeedbackIcon
        feedback={feedback}
        className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"}
      />
    </span>
  );
}

export function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex items-center justify-center rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] leading-none text-zinc-300">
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
