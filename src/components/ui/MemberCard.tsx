import type { JSX } from "react";
import { getStaggerDelayMs } from "@/lib/motion";
import { getPunchCardState, PUNCH_CARD_SIZE } from "@/lib/record-shop";
import type { LocalGenreStats } from "@/types/catalog";

export interface MemberCardProps {
  stats: LocalGenreStats;
  scopeLabel: string;
}

const PUNCH_SLOTS = Array.from({ length: PUNCH_CARD_SIZE }, (_, idx) => idx);

export function MemberCard({
  stats,
  scopeLabel,
}: MemberCardProps): JSX.Element {
  const { punched, filledCards } = getPunchCardState(stats.currentStreak);
  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.wins / stats.gamesPlayed) * 100)
      : 0;
  const maxBucket = Math.max(1, ...stats.guessDistribution);

  const statItems = [
    { label: "Played", value: String(stats.gamesPlayed) },
    { label: "Win %", value: `${winRate}%` },
    { label: "Streak", value: String(stats.currentStreak) },
    { label: "Best", value: String(stats.maxStreak) },
  ] as const;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-ink/12 bg-paper-dark/45 p-4 text-ink">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              Member card
            </div>
            <div className="font-display text-lg leading-tight text-ink">
              {scopeLabel}
            </div>
          </div>
          {filledCards > 0 ? (
            <span className="rounded-md border border-ink/15 bg-sheet px-2 py-0.5 font-mono text-[11px] font-medium text-ink">
              Cards filled: {filledCards}
            </span>
          ) : null}
        </div>

        <div aria-hidden="true" className="mt-3.5 grid grid-cols-5 gap-2.5">
          {PUNCH_SLOTS.map((slot) => {
            const isPunched = slot < punched;
            return (
              <div
                key={slot}
                className={
                  isPunched
                    ? "mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-brass/45 bg-paper-dark shadow-inner"
                    : "mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-ink/25 bg-sheet/85 font-mono text-xs text-ink-muted"
                }
              >
                {isPunched ? (
                  <span className="h-2.5 w-2.5 rounded-full border border-kraft-dark/30 bg-brass/80" />
                ) : (
                  <span>{slot + 1}</span>
                )}
              </div>
            );
          })}
        </div>
        <p className="sr-only">
          {scopeLabel === "All Genres"
            ? `Streak ${stats.currentStreak}`
            : `Streak ${stats.currentStreak} days`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-ink/12 bg-sheet p-3"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {item.label}
            </div>
            <div className="mt-1 font-display text-2xl leading-none tabular-nums text-ink">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          Guess distribution
        </h3>
        <div className="space-y-1.5">
          {stats.guessDistribution.map((count, idx) => {
            const widthPercent = Math.round((count / maxBucket) * 100);
            const hasCount = count > 0;
            return (
              <div
                key={idx}
                className="flex items-center gap-2.5 font-mono text-xs"
              >
                <span aria-hidden="true" className="w-3 font-medium text-ink-muted">
                  {idx + 1}
                </span>
                <span className="sr-only">Try {idx + 1}:</span>
                <div className="flex-1">
                  <div
                    style={{
                      width: `${widthPercent}%`,
                      animationDelay: `${getStaggerDelayMs(idx, 28, 140)}ms`,
                    }}
                    className={
                      hasCount
                        ? "flex h-6 min-w-8 origin-left items-center justify-end rounded-r border border-ink/20 bg-mustard/90 px-2 font-medium tabular-nums text-paper animate-bar-grow transition-[width] duration-350 ease-(--ease-out-quart) motion-reduce:animate-none motion-reduce:transition-none"
                        : "flex h-6 min-w-8 origin-left items-center justify-end rounded-r border border-ink/12 bg-paper-dark/60 px-2 tabular-nums text-ink-muted animate-bar-grow transition-[width] duration-350 ease-(--ease-out-quart) motion-reduce:animate-none motion-reduce:transition-none"
                    }
                  >
                    <span>{count}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
