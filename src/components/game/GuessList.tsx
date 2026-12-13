import type { JSX } from "react";
import { Disc3 } from "lucide-react";
import { getTracklistSlotLabel } from "@/lib/record-shop";
import {
  MAX_ATTEMPTS,
  type GuessRecord,
  type RoundStatus,
} from "@/types/catalog";
import { getFeedbackMeta, Stamp } from "@/components/ui/FeedbackBadge";

export interface GuessListProps {
  guesses: readonly GuessRecord[];
  attempt: number;
  status: RoundStatus;
  channelName?: string;
}

const ATTEMPT_SLOTS = Array.from({ length: MAX_ATTEMPTS }, (_, idx) => idx);

export function GuessList({
  guesses,
  attempt,
  status,
  channelName,
}: GuessListProps): JSX.Element {
  return (
    <section
      aria-label="Tracklist"
      className="rounded-xl border-2 border-ink texture-paper p-4 text-ink shadow-md sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-2 border-b-2 border-ink pb-2.5">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h2 className="shrink-0 font-display text-lg tracking-tight text-ink">
            Tracklist
          </h2>
          <span className="truncate font-marker text-sm text-ink-muted">
            {channelName ?? "Side A / B"}
          </span>
        </div>
        <span className="shrink-0 font-mono text-xs font-bold text-ink-muted">
          {guesses.length} / {MAX_ATTEMPTS}
        </span>
      </div>

      <ol className="mt-1 divide-y divide-ink/20">
        {ATTEMPT_SLOTS.map((slotIndex) => {
          const slotLabel = getTracklistSlotLabel(slotIndex);
          const guess = guesses[slotIndex];
          const isCurrent =
            status === "playing" &&
            slotIndex === attempt &&
            guess === undefined;
          const sideDividerClass =
            slotIndex === 3 ? "border-t-2 border-t-ink/40" : "";

          if (guess !== undefined) {
            const meta = getFeedbackMeta(guess.feedback);
            const isSkipped = guess.feedback === "skipped";
            const titleText = isSkipped
              ? "Skipped"
              : (guess.title ?? guess.trackId);
            const artistText = isSkipped ? null : (guess.artist ?? "Unknown");
            const rowAriaLabel = isSkipped
              ? `${slotLabel}: Skipped, ${meta.stampLabel} (${meta.ariaLabel})`
              : `${slotLabel}: ${titleText} by ${artistText}, ${meta.stampLabel} (${meta.ariaLabel})`;

            return (
              <li
                key={slotIndex}
                aria-label={rowAriaLabel}
                className={`flex min-h-13 items-center gap-3 px-2 py-2 ${sideDividerClass}`}
              >
                <span
                  aria-hidden="true"
                  className="w-7 shrink-0 font-mono text-xs font-bold text-ink-muted"
                >
                  {slotLabel}
                </span>
                <div
                  key="filled"
                  className="flex min-w-0 flex-1 items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 animate-ink-reveal pr-1">
                    {isSkipped ? (
                      <div className="truncate font-marker text-sm text-ink-muted">
                        Skipped
                      </div>
                    ) : (
                      <>
                        <div className="truncate font-marker text-sm leading-snug text-ink">
                          {titleText}
                        </div>
                        <div className="truncate font-marker text-xs text-ink-muted">
                          {artistText}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="shrink-0 [&>[role=img]]:[animation-delay:220ms]">
                    <Stamp feedback={guess.feedback} size="sm" />
                  </div>
                </div>
              </li>
            );
          }

          if (isCurrent) {
            return (
              <li
                key={slotIndex}
                aria-label={`${slotLabel}: Now playing`}
                className={`flex min-h-13 items-center gap-3 rounded-sm bg-mustard/20 px-2 py-2 ${sideDividerClass}`}
              >
                <span
                  aria-hidden="true"
                  className="w-7 shrink-0 font-mono text-xs font-bold text-label-red"
                >
                  {slotLabel}
                </span>
                <div
                  key="current"
                  className="flex min-w-0 flex-1 items-center gap-2"
                >
                  <Disc3
                    className="h-4 w-4 shrink-0 text-label-red motion-safe:animate-spin"
                    style={{ animationDuration: "3s" }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-label-red">
                    Now playing
                  </span>
                </div>
              </li>
            );
          }

          return (
            <li
              key={slotIndex}
              aria-label={`${slotLabel}: Empty`}
              className={`flex min-h-13 items-center gap-3 px-2 py-2 ${sideDividerClass}`}
            >
              <span
                aria-hidden="true"
                className="w-7 shrink-0 font-mono text-xs font-bold text-ink-muted/60"
              >
                {slotLabel}
              </span>
              <div key="empty" className="flex min-w-0 flex-1 items-center">
                <span
                  aria-hidden="true"
                  className="h-0 w-full border-b border-ink/25"
                />
                <span className="sr-only">Empty</span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
