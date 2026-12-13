import type { JSX } from "react";
import {
  getFeedbackMeta,
  Kbd,
  Stamp,
} from "@/components/ui/FeedbackBadge";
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
      <div className="space-y-2 border-b border-ink/20 pb-3 leading-relaxed">
        <p className="font-marker text-base text-ink">
          Pull a record from any crate.
        </p>
        <p className="font-mono text-xs text-ink-muted">
          Hit Play to hear the first second. Every guess or skip unlocks more:{" "}
          {durationsList}.
        </p>
      </div>

      <div className="rounded-xl border border-ink/25 bg-paper-dark/60 p-3.5">
        <div className="font-mono text-xs uppercase tracking-wider text-ink-muted">
          Groove unlocks
        </div>
        <div className="mt-2 flex flex-wrap gap-2 font-mono text-xs text-ink">
          {SNIPPET_DURATIONS_MS.map((ms, idx) => (
            <span
              key={ms}
              className="rounded border border-ink/30 bg-paper px-2 py-1 font-bold"
            >
              {idx + 1}: {ms / 1000}s
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-ink/25 bg-paper-dark/60 p-3.5">
        <div className="font-mono text-xs uppercase tracking-wider text-ink-muted">
          Stamp key
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {FEEDBACK_ORDER.map((fb) => {
            const meta = getFeedbackMeta(fb);
            return (
              <div
                key={fb}
                className="flex items-center gap-2.5 font-mono text-xs"
              >
                <Stamp feedback={fb} size="sm" />
                <span className="text-ink-muted">{meta.description}</span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="font-mono text-xs text-ink-muted">
        A new daily drop lands at 00:00 UTC.
      </p>

      <div className="flex flex-wrap items-center gap-3 border-t border-ink/20 pt-3 font-mono text-xs text-ink-muted">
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
