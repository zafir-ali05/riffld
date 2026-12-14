import {
  getBrowserLocalStorage,
  loadDailyProgress,
  type StorageLike,
} from "@/hooks/useLocalStats";
import { getUtcDateString } from "@/lib/share";
import { MAX_ATTEMPTS, type DailyRoundProgress } from "@/types/catalog";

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

export type CrateProgressSummary =
  | { kind: "in_progress"; attempt: number }
  | { kind: "won" }
  | { kind: "lost" }
  | null;

export function filterDailyEligibleRoots(
  roots: readonly RootChannelItem[],
): RootChannelItem[] {
  return roots.filter(
    (root) =>
      root.dailyEligible ||
      root.subgenres.some(
        (sub) =>
          sub.dailyEligible ||
          sub.microGenres.some((micro) => micro.dailyEligible),
      ),
  );
}

function collectChannelIds(root: RootChannelItem): string[] {
  const ids = new Set<string>([root.id]);
  for (const sub of root.subgenres) {
    ids.add(sub.id);
    for (const micro of sub.microGenres) {
      ids.add(micro.id);
    }
  }
  return [...ids];
}

export function getRootProgressSummary(
  root: RootChannelItem,
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>,
): CrateProgressSummary {
  const candidates = collectChannelIds(root)
    .map((id) => progressByChannel[id])
    .filter((item): item is DailyRoundProgress => item !== undefined);

  const inProgress = candidates.find(
    (item) => item.status === "playing" && item.guesses.length > 0,
  );
  if (inProgress !== undefined) {
    const attempt = Math.min(
      Math.max(1, Math.trunc(inProgress.attempt) + 1),
      MAX_ATTEMPTS,
    );
    return { kind: "in_progress", attempt };
  }
  if (candidates.some((item) => item.status === "won")) {
    return { kind: "won" };
  }
  if (candidates.some((item) => item.status === "lost")) {
    return { kind: "lost" };
  }
  return null;
}

export function countCompletedRootDailies(
  rootGenres: readonly RootChannelItem[],
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>,
): number {
  let completed = 0;
  for (const root of rootGenres) {
    const summary = getRootProgressSummary(root, progressByChannel);
    if (summary !== null && (summary.kind === "won" || summary.kind === "lost")) {
      completed += 1;
    }
  }
  return completed;
}

export function loadTodayDailyProgressByChannel(
  rootGenres: readonly RootChannelItem[],
  date: string = getUtcDateString(),
  storage: StorageLike | null = getBrowserLocalStorage(),
): Record<string, DailyRoundProgress> {
  if (storage === null) {
    return {};
  }

  const nextMap: Record<string, DailyRoundProgress> = {};
  for (const root of rootGenres) {
    for (const id of collectChannelIds(root)) {
      const saved = loadDailyProgress(id, date, storage);
      if (saved !== null) {
        nextMap[id] = saved;
      }
    }
  }
  return nextMap;
}
