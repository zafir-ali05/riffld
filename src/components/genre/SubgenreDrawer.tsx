"use client";

import Link from "next/link";
import { Check, Infinity as InfinityIcon, Play, X } from "lucide-react";
import type { GameMode } from "@/hooks/useGameState";
import type { DailyRoundProgress } from "@/types/catalog";

export interface MicroChannelItem {
  id: string;
  name: string;
  trackCount: number;
  dailyEligible: boolean;
}

export interface SubgenreSectionItem {
  id: string;
  name: string;
  trackCount: number;
  dailyEligible: boolean;
  microGenres: MicroChannelItem[];
}

export interface RootChannelItem {
  id: string;
  indexLabel: string;
  name: string;
  trackCount: number;
  subgenreCount: number;
  microGenreCount: number;
  dailyEligible: boolean;
  subgenres: SubgenreSectionItem[];
}

export interface SubgenreDrawerProps {
  rootGenre: RootChannelItem;
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>;
}

function getChannelHref(
  channelId: string,
  mode: GameMode,
  dailyEligible: boolean,
): string {
  if (mode === "daily" && dailyEligible) {
    return `/daily/${encodeURIComponent(channelId)}`;
  }
  return `/play/${encodeURIComponent(channelId)}`;
}

export function SubgenreDrawer({
  rootGenre,
  mode,
  onModeChange,
  progressByChannel,
}: SubgenreDrawerProps) {
  const rootHref = getChannelHref(
    rootGenre.id,
    mode,
    rootGenre.dailyEligible,
  );

  return (
    <section
      aria-label={`${rootGenre.name} channels`}
      className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-5 sm:p-7"
    >
      <div className="font-mono text-xs text-zinc-400">
        bank a / {rootGenre.indexLabel}
      </div>

      <div className="mt-1.5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
            {rootGenre.name}
          </h2>
          <p className="mt-1.5 font-mono text-xs text-zinc-400">
            {rootGenre.trackCount.toLocaleString()} tracks / {rootGenre.subgenreCount} subgenres / {rootGenre.microGenreCount} micro-genres
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Game mode"
            className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950 p-1"
          >
            <button
              type="button"
              aria-pressed={mode === "daily"}
              onClick={() => onModeChange("daily")}
              className={`rounded-lg px-5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                mode === "daily"
                  ? "bg-orange-500 text-zinc-950"
                  : "text-zinc-300 hover:text-zinc-100"
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              aria-pressed={mode === "infinite"}
              onClick={() => onModeChange("infinite")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                mode === "infinite"
                  ? "bg-orange-500 text-zinc-950"
                  : "text-zinc-300 hover:text-zinc-100"
              }`}
            >
              <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Infinite
            </button>
          </div>

          <Link
            href={rootHref}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Play all
          </Link>
        </div>
      </div>

      <p className="mt-4 font-mono text-xs text-zinc-400">
        {mode === "daily"
          ? "One song per channel per day. Same song for everyone."
          : "Endless random rounds in this channel. No repeats until reset."}
      </p>

      <div className="mt-6 space-y-6">
        {rootGenre.subgenres.map((subgenre) => {
          const subgenreHref = getChannelHref(
            subgenre.id,
            mode,
            subgenre.dailyEligible,
          );

          return (
            <div key={subgenre.id}>
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-sm font-semibold text-zinc-100">
                    {subgenre.name}
                  </span>
                  <span className="ml-2 font-mono text-xs text-zinc-400">
                    {subgenre.trackCount}
                  </span>
                </div>

                <Link
                  href={subgenreHref}
                  className="font-mono text-xs text-orange-500 hover:text-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  play all
                </Link>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                {subgenre.microGenres.map((micro) => {
                  const progress = progressByChannel[micro.id];
                  const isInProgress =
                    progress !== undefined &&
                    progress.status === "playing" &&
                    progress.guesses.length > 0;
                  const isWon = progress?.status === "won";
                  const isLost = progress?.status === "lost";
                  const href = getChannelHref(
                    micro.id,
                    mode,
                    micro.dailyEligible,
                  );

                  return (
                    <Link
                      key={micro.id}
                      href={href}
                      className={`group flex flex-col justify-between rounded-xl p-3.5 motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                        isInProgress
                          ? "border-2 border-orange-500 bg-zinc-800/75"
                          : "border border-zinc-800 bg-zinc-800/50 hover:border-zinc-700 hover:bg-zinc-800"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-zinc-100">
                          {micro.name}
                        </span>

                        {isInProgress && (
                          <span className="shrink-0 font-mono text-xs text-orange-500">
                            try {progress.attempt + 1}/6
                          </span>
                        )}
                        {isWon && (
                          <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-xs text-emerald-400">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            {progress.guesses.length}/6
                          </span>
                        )}
                        {isLost && (
                          <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-xs text-red-400">
                            <X className="h-3 w-3" aria-hidden="true" />
                            X/6
                          </span>
                        )}
                      </div>

                      <div className="mt-4 font-mono text-xs text-zinc-400">
                        {micro.trackCount} tracks
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
