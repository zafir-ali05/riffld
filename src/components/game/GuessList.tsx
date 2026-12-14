import type { JSX } from "react";
import { Disc3 } from "lucide-react";
import { getTracklistSlotLabel } from "@/lib/record-shop";
import { MAX_ATTEMPTS, type GuessRecord, type RoundStatus } from "@/types/catalog";
import { getFeedbackMeta, Stamp } from "@/components/ui/FeedbackBadge";

export interface GuessListProps {
  guesses: readonly GuessRecord[];
  attempt: number;
  status: RoundStatus;
  channelName?: string;
}

const SIDE_SLOT_COUNT = Math.floor(MAX_ATTEMPTS / 2);
const SIDE_A_SLOTS = Array.from({ length: SIDE_SLOT_COUNT }, (_, idx) => idx);
const SIDE_B_SLOTS = Array.from(
  { length: MAX_ATTEMPTS - SIDE_SLOT_COUNT },
  (_, idx) => idx + SIDE_SLOT_COUNT,
);

function TracklistRow({
  slotIndex,
  guess,
  isCurrent,
}: {
  slotIndex: number;
  guess?: GuessRecord;
  isCurrent: boolean;
}): JSX.Element {
  const slotLabel = getTracklistSlotLabel(slotIndex);

  if (guess !== undefined) {
    const meta = getFeedbackMeta(guess.feedback);
    const isSkipped = guess.feedback === "skipped";
    const titleText = isSkipped ? "Skipped" : (guess.title ?? guess.trackId);
    const artistText = isSkipped ? null : (guess.artist ?? "Unknown");
    const rowAriaLabel = isSkipped
      ? `${slotLabel}: Skipped, ${meta.stampLabel} (${meta.ariaLabel})`
      : `${slotLabel}: ${titleText} by ${artistText}, ${meta.stampLabel} (${meta.ariaLabel})`;

    return (
      <li aria-label={rowAriaLabel} className="flex min-h-13 items-center gap-3 px-4 py-2 sm:px-5">
        <span aria-hidden="true" className="w-6 shrink-0 font-mono text-xs font-medium text-ink-muted">
          {slotLabel}
        </span>
        <div key="filled" className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <div className="min-w-0 flex-1 animate-ink-reveal pr-1 motion-reduce:animate-none">
            {isSkipped ? (
              <div className="truncate font-display text-sm italic text-ink-muted">Skipped</div>
            ) : (
              <>
                <div className="truncate font-display text-sm italic leading-snug text-ink">
                  {titleText}
                </div>
                <div className="truncate font-mono text-xs text-ink-muted">{artistText}</div>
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
      <li aria-label={`${slotLabel}: Now playing`} className="flex min-h-13 items-center gap-3 bg-paper-dark/55 px-4 py-2 sm:px-5">
        <span aria-hidden="true" className="w-6 shrink-0 font-mono text-xs font-semibold text-label-red">
          {slotLabel}
        </span>
        <div key="current" className="flex min-w-0 flex-1 items-center gap-2">
          <Disc3 className="h-4 w-4 shrink-0 text-label-red motion-safe:animate-spin" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-label-red">
            Now playing
          </span>
        </div>
      </li>
    );
  }

  return (
    <li aria-label={`${slotLabel}: Empty`} className="flex min-h-13 items-center gap-3 px-4 py-2 sm:px-5">
      <span aria-hidden="true" className="w-6 shrink-0 font-mono text-xs text-ink-muted">
        {slotLabel}
      </span>
      <div key="empty" className="flex min-w-0 flex-1 items-center">
        <span aria-hidden="true" className="h-0 w-full border-b border-dashed border-ink/15" />
        <span className="sr-only">Empty</span>
      </div>
    </li>
  );
}

function TracklistSide({
  label,
  start,
  slots,
  guesses,
  attempt,
  status,
}: {
  label: string;
  start?: number;
  slots: readonly number[];
  guesses: readonly GuessRecord[];
  attempt: number;
  status: RoundStatus;
}): JSX.Element {
  return (
    <ol aria-label={label} start={start} className="divide-y divide-ink/10">
      {slots.map((slotIndex) => {
        const guess = guesses[slotIndex];
        return (
          <TracklistRow
            key={slotIndex}
            slotIndex={slotIndex}
            guess={guess}
            isCurrent={status === "playing" && slotIndex === attempt && guess === undefined}
          />
        );
      })}
    </ol>
  );
}

export function GuessList({
  guesses,
  attempt,
  status,
  channelName,
}: GuessListProps): JSX.Element {
  return (
    <section aria-label="Tracklist" className="surface-sheet overflow-hidden rounded-2xl text-ink">
      <div className="flex items-baseline justify-between gap-2 border-b border-ink/12 bg-paper-dark/45 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h2 className="shrink-0 font-display text-lg tracking-tight text-ink">Tracklist</h2>
          <span className="truncate font-mono text-xs text-ink-muted">
            {channelName ?? "Side A / B"}
          </span>
        </div>
        <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-ink-muted">
          {guesses.length} / {MAX_ATTEMPTS}
        </span>
      </div>

      <TracklistSide label="Side A" slots={SIDE_A_SLOTS} guesses={guesses} attempt={attempt} status={status} />

      <div
        aria-hidden="true"
        className="flex items-center gap-2.5 border-y border-ink/12 bg-paper-dark/35 px-4 py-1 font-mono text-[11px] uppercase tracking-widest text-ink-muted sm:px-5"
      >
        <span>Side A</span>
        <span className="h-px flex-1 bg-ink/12" />
        <span>Side B</span>
      </div>

      <TracklistSide
        label="Side B"
        start={SIDE_SLOT_COUNT + 1}
        slots={SIDE_B_SLOTS}
        guesses={guesses}
        attempt={attempt}
        status={status}
      />
    </section>
  );
}
