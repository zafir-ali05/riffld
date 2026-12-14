import type { JSX } from "react";
import {
  getFeedbackMeta,
  Kbd,
  Stamp,
} from "@/components/ui/FeedbackBadge";
import { getStaggerDelayMs } from "@/lib/motion";
import { SNIPPET_DURATIONS_MS, type GuessFeedback } from "@/types/catalog";

const FEEDBACK_ORDER: readonly GuessFeedback[] = [
  "correct",
  "artist",
  "wrong",
  "skipped",
];

export function LinerNotes(): JSX.Element {
  const durationsList = SNIPPET_DURATIONS_MS.map((ms) => `${ms / 1000}s`).join(
    ", ",
  );

  return (
    <div className="mt-4 space-y-4 text-sm text-ink">
      <div
        style={{ animationDelay: `${getStaggerDelayMs(0, 35, 140)}ms`, animationDuration: "300ms" }}
        className="space-y-1.5 border-b border-ink/12 pb-3.5 leading-relaxed animate-rise-in motion-reduce:animate-none"
      >
        <p className="font-display text-lg leading-snug text-ink">
          Pull a record from any crate.
        </p>
        <p className="font-label text-xs leading-relaxed text-ink-muted">
          Hit Play to hear the first second. Every guess or skip unlocks more:{" "}
          <span className="font-mono text-ink">{durationsList}</span>.
        </p>
      </div>

      <div
        style={{ animationDelay: `${getStaggerDelayMs(1, 35, 140)}ms`, animationDuration: "300ms" }}
        className="rounded-xl border border-ink/12 bg-paper-dark/50 p-3.5 animate-rise-in motion-reduce:animate-none"
      >
        <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          Groove unlocks
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-xs text-ink">
          {SNIPPET_DURATIONS_MS.map((ms, idx) => (
            <span
              key={ms}
              style={{ animationDelay: `${getStaggerDelayMs(idx, 25, 150)}ms`, animationDuration: "260ms" }}
              className="rounded border border-ink/15 bg-sheet px-2 py-1 font-medium animate-rise-in motion-reduce:animate-none"
            >
              {idx + 1}: {ms / 1000}s
            </span>
          ))}
        </div>
      </div>

      <div
        style={{ animationDelay: `${getStaggerDelayMs(2, 35, 140)}ms`, animationDuration: "300ms" }}
        className="rounded-xl border border-ink/12 bg-paper-dark/50 p-3.5 animate-rise-in motion-reduce:animate-none"
      >
        <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          Stamp key
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {FEEDBACK_ORDER.map((fb) => {
            const meta = getFeedbackMeta(fb);
            return (
              <div
                key={fb}
                className="flex items-center gap-2.5 font-label text-xs"
              >
                <Stamp feedback={fb} size="sm" />
                <span className="text-ink-muted">{meta.description}</span>
              </div>
            );
          })}
        </div>
      </div>

      <p
        style={{ animationDelay: `${getStaggerDelayMs(3, 35, 140)}ms`, animationDuration: "300ms" }}
        className="font-mono text-xs text-ink-muted animate-rise-in motion-reduce:animate-none"
      >
        A new daily drop lands at 00:00 UTC.
      </p>

      <div
        style={{ animationDelay: `${getStaggerDelayMs(4, 35, 140)}ms`, animationDuration: "300ms" }}
        className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink/12 pt-3 font-mono text-xs text-ink-muted animate-rise-in motion-reduce:animate-none"
      >
        <span className="flex items-center gap-1.5">
          <Kbd>Space</Kbd> Play
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Enter</Kbd> Guess
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Up</Kbd> <Kbd>Dn</Kbd> Pick
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Esc</Kbd> Close
        </span>
      </div>
    </div>
  );
}
