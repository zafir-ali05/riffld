import type { JSX } from "react";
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
      <div className="rounded-xl border-2 border-ink texture-kraft p-4 text-ink shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-marker text-base text-ink">{scopeLabel}</span>
          {filledCards > 0 ? (
            <span className="rounded border border-ink bg-paper px-2 py-0.5 font-mono text-xs font-bold text-ink">
              Cards filled: {filledCards}
            </span>
          ) : null}
        </div>

        <div aria-hidden="true" className="mt-3 grid grid-cols-5 gap-2.5">
          {PUNCH_SLOTS.map((slot) => {
            const isPunched = slot < punched;
            return (
              <div
                key={slot}
                className={
                  isPunched
                    ? "flex h-9 items-center justify-center rounded-full border-2 border-ink bg-wood-dark shadow-inner"
                    : "flex h-9 items-center justify-center rounded-full border-2 border-dashed border-ink/50 bg-paper/75 font-mono text-xs font-bold text-ink"
                }
              >
                {isPunched ? (
                  <span className="h-2 w-2 rounded-full border border-kraft-dark/50 bg-wood" />
                ) : (
                  <span>{slot + 1}</span>
                )}
              </div>
            );
          })}
        </div>
        <p className="sr-only">Streak {stats.currentStreak} days</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-ink/25 bg-paper-dark/60 p-3"
          >
            <div className="font-mono text-xs uppercase text-ink-muted">
              {item.label}
            </div>
            <div className="mt-1 font-display text-2xl leading-none text-ink">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-2.5 font-mono text-xs uppercase tracking-wider text-ink-muted">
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
                <span aria-hidden="true" className="w-3 font-bold text-ink">
                  {idx + 1}
                </span>
                <span className="sr-only">Try {idx + 1}:</span>
                <div className="flex-1">
                  <div
                    style={{ width: `${widthPercent}%` }}
                    className={
                      hasCount
                        ? "flex h-6 min-w-9 items-center justify-between gap-1.5 rounded-r border border-ink bg-mustard px-2 font-bold text-ink"
                        : "flex h-6 min-w-9 items-center justify-between gap-1.5 rounded-r border border-ink/30 bg-paper-dark px-2 text-ink-muted"
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full border border-ink/60 bg-paper"
                    />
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
