import {
  getCatalog,
  getMicroGenreNodes,
  getTracksForChannel,
  isDailyEligibleChannel,
} from "@/lib/catalog";
import { GenrePicker } from "@/components/genre/GenrePicker";
import type {
  MicroChannelItem,
  RootChannelItem,
  SubgenreSectionItem,
} from "@/components/genre/SubgenreDrawer";
import { TopNav } from "@/components/ui/TopNav";

const ROOT_DISPLAY_ORDER: readonly string[] = [
  "pop",
  "hip-hop",
  "rock",
  "electronic",
  "latin",
  "country",
  "soul-jazz",
  "global",
];

interface HomePageProps {
  searchParams?: Promise<{ genre?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams =
    searchParams !== undefined ? await searchParams : undefined;
  const requestedGenre =
    typeof resolvedParams?.genre === "string"
      ? resolvedParams.genre.trim()
      : undefined;

  const catalog = getCatalog();
  const sortedRoots = [...catalog.genres].sort((a, b) => {
    const idxA = ROOT_DISPLAY_ORDER.indexOf(a.id);
    const idxB = ROOT_DISPLAY_ORDER.indexOf(b.id);
    const orderA = idxA >= 0 ? idxA : 999;
    const orderB = idxB >= 0 ? idxB : 999;
    return orderA - orderB || a.name.localeCompare(b.name);
  });

  const rootItems: RootChannelItem[] = sortedRoots.map((root, idx) => {
    const subgenres: SubgenreSectionItem[] = (root.children ?? []).map((sub) => {
      const microNodes =
        sub.children !== undefined && sub.children.length > 0
          ? sub.children
          : [sub];

      const microGenres: MicroChannelItem[] = microNodes.map((micro) => ({
        id: micro.id,
        name: micro.name,
        trackCount: getTracksForChannel(micro.id, catalog).length,
        dailyEligible: isDailyEligibleChannel(micro.id, catalog),
      }));

      return {
        id: sub.id,
        name: sub.name,
        trackCount: getTracksForChannel(sub.id, catalog).length,
        dailyEligible: isDailyEligibleChannel(sub.id, catalog),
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
      trackCount: getTracksForChannel(root.id, catalog).length,
      subgenreCount: subgenres.length,
      microGenreCount,
      dailyEligible: isDailyEligibleChannel(root.id, catalog),
      subgenres,
    };
  });

  const totalMicroGenres = getMicroGenreNodes(catalog).length;
  const totalTracks = catalog.tracks.length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <GenrePicker
          rootGenres={rootItems}
          totalMicroGenres={totalMicroGenres}
          totalTracks={totalTracks}
          initialRootId={requestedGenre}
        />
      </main>
    </div>
  );
}
