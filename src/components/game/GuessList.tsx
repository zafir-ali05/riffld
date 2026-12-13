import {
  MAX_ATTEMPTS,
  type GuessRecord,
  type RoundStatus,
} from "@/types/catalog";
import {
  FeedbackIcon,
  getFeedbackMeta,
  Stamp,
} from "@/components/ui/FeedbackBadge";

export interface GuessListProps {
  guesses: readonly GuessRecord[];
  attempt: number;
  status: RoundStatus;
}

const ATTEMPT_SLOTS = Array.from({ length: MAX_ATTEMPTS }, (_, idx) => idx);

export function AttemptPads({ guesses, attempt, status }: GuessListProps) {
  return (
    <div
      role="list"
      aria-label="Attempt pads"
      className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3"
    >
      {ATTEMPT_SLOTS.map((slotIndex) => {
        const guess = guesses[slotIndex];
        const isCurrent = status === "playing" && slotIndex === attempt && guess === undefined;

        if (guess !== undefined) {
          const meta = getFeedbackMeta(guess.feedback);
          return (
            <div
              key={slotIndex}
              role="listitem"
              aria-label={`Attempt ${slotIndex + 1}: ${meta.ariaLabel}`}
              className={`flex min-h-20 flex-col justify-between rounded-xl border-2 bg-paper p-3 ${meta.stampClass}`}
            >
              <div className="flex items-center justify-between font-mono text-xs font-semibold">
                <span>{slotIndex + 1}</span>
                <FeedbackIcon feedback={guess.feedback} className="h-3.5 w-3.5" />
              </div>
              <div className="font-mono text-xs font-medium">
                {meta.stampLabel}
              </div>
            </div>
          );
        }

        if (isCurrent) {
          return (
            <div
              key={slotIndex}
              role="listitem"
              aria-label={`Attempt ${slotIndex + 1}: Current attempt`}
              className="flex min-h-20 flex-col justify-between rounded-xl border-2 border-dashed border-orange-500 bg-zinc-900/70 p-3 text-orange-500"
            >
              <span className="font-mono text-xs font-semibold">
                {slotIndex + 1}
              </span>
              <span className="font-mono text-xs">now</span>
            </div>
          );
        }

        return (
          <div
            key={slotIndex}
            role="listitem"
            aria-label={`Attempt ${slotIndex + 1}: Unused`}
            className="flex min-h-20 flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 text-zinc-500"
          >
            <span className="font-mono text-xs">{slotIndex + 1}</span>
            <span className="sr-only">Unused</span>
          </div>
        );
      })}
    </div>
  );
}

export function GuessList({ guesses, attempt, status }: GuessListProps) {
  return (
    <section
      aria-label="Guess history"
      className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-100">Guesses</h2>
        <span className="font-mono text-xs text-zinc-400">
          {guesses.length} of {MAX_ATTEMPTS}
        </span>
      </div>

      <ol className="mt-3 divide-y divide-zinc-800/80">
        {ATTEMPT_SLOTS.map((slotIndex) => {
          const guess = guesses[slotIndex];
          const isCurrent =
            status === "playing" && slotIndex === attempt && guess === undefined;

          if (guess !== undefined) {
            const meta = getFeedbackMeta(guess.feedback);
            const label =
              guess.feedback === "skipped"
                ? "Skipped"
                : `${guess.artist ?? "Unknown"} - ${guess.title ?? guess.trackId}`;

            return (
              <li
                key={slotIndex}
                className="flex items-center justify-between gap-3 py-3 first:pt-2 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Stamp feedback={guess.feedback} size="sm" />
                  <span
                    className={`truncate text-sm ${
                      guess.feedback === "skipped"
                        ? "text-zinc-400"
                        : "text-zinc-100"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-xs text-zinc-400">
                  {meta.stampLabel}
                </span>
              </li>
            );
          }

          if (isCurrent) {
            return (
              <li
                key={slotIndex}
                className="flex items-center gap-3 py-3 first:pt-2 last:pb-1"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-dashed border-orange-500 font-mono text-xs text-orange-500">
                  {slotIndex + 1}
                </span>
                <span className="text-sm text-orange-500">Your next guess</span>
              </li>
            );
          }

          return (
            <li
              key={slotIndex}
              className="flex items-center gap-3 py-3 first:pt-2 last:pb-1"
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 font-mono text-xs text-zinc-500">
                {slotIndex + 1}
              </span>
              <span className="font-mono text-sm text-zinc-600">-</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
