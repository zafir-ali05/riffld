import {
  getCatalog,
  getTracksForChannel,
  isDailyEligibleChannel,
  type CatalogData,
} from "@/lib/catalog";
import type {
  MicroChannelItem,
  RootChannelItem,
  SubgenreSectionItem,
} from "@/lib/crate-progress";

export const ROOT_DISPLAY_ORDER: readonly string[] = [
  "pop",
  "hip-hop",
  "rock",
  "electronic",
  "latin",
  "country",
  "soul-jazz",
  "global",
];

export function buildRootChannelItems(catalog?: CatalogData): RootChannelItem[] {
  const resolved = getCatalog(catalog);
  const sortedRoots = [...resolved.genres].sort((a, b) => {
    const idxA = ROOT_DISPLAY_ORDER.indexOf(a.id);
    const idxB = ROOT_DISPLAY_ORDER.indexOf(b.id);
    const orderA = idxA >= 0 ? idxA : 999;
    const orderB = idxB >= 0 ? idxB : 999;
    return orderA - orderB || a.name.localeCompare(b.name);
  });

  return sortedRoots.map((root, idx) => {
    const subgenres: SubgenreSectionItem[] = (root.children ?? []).map((sub) => {
      const microNodes =
        sub.children !== undefined && sub.children.length > 0
          ? sub.children
          : [sub];

      const microGenres: MicroChannelItem[] = microNodes.map((micro) => ({
        id: micro.id,
        name: micro.name,
        trackCount: getTracksForChannel(micro.id, resolved).length,
        dailyEligible: isDailyEligibleChannel(micro.id, resolved),
      }));

      return {
        id: sub.id,
        name: sub.name,
        trackCount: getTracksForChannel(sub.id, resolved).length,
        dailyEligible: isDailyEligibleChannel(sub.id, resolved),
        microGenres,
      };
    });

    const microGenreCount = subgenres.reduce(
      (sum, sub) => sum + sub.microGenres.length,
      0,
    );

    return {
      id: root.id,
      indexLabel: String(idx + 1).padStart(2, "0"),
      name: root.name,
      trackCount: getTracksForChannel(root.id, resolved).length,
      subgenreCount: subgenres.length,
      microGenreCount,
      dailyEligible: isDailyEligibleChannel(root.id, resolved),
      subgenres,
    };
  });
}
