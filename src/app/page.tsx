import { getCatalog } from "@/lib/catalog";
import { buildRootChannelItems } from "@/lib/server/crate-tree";
import { GameBoard } from "@/components/game/GameBoard";
import { TopNav } from "@/components/ui/TopNav";

interface HomePageProps {
  searchParams?: Promise<{ genre?: string | string[] }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams =
    searchParams !== undefined ? await searchParams : undefined;
  const rawGenre = resolvedParams?.genre;
  const candidateGenre =
    typeof rawGenre === "string"
      ? rawGenre.trim()
      : Array.isArray(rawGenre) && typeof rawGenre[0] === "string"
        ? rawGenre[0].trim()
        : undefined;

  const catalog = getCatalog();
  const rootItems = buildRootChannelItems(catalog);
  const requestedGenre =
    candidateGenre !== undefined &&
    rootItems.some((item) => item.id === candidateGenre)
      ? candidateGenre
      : undefined;
  const allTracks = [...catalog.tracks].sort((a, b) => a.id.localeCompare(b.id));

  return (
    <div className="min-h-screen">
      <TopNav activeGenreId="all" />
      <main className="mx-auto max-w-2xl px-4 py-5 sm:py-6">
        <GameBoard
          mode="infinite"
          breadcrumb={{
            rootId: "all",
            rootName: "All Genres",
            channelId: "all",
            channelName: "All Genres",
          }}
          tracks={allTracks}
          rootGenres={rootItems}
          totalTracks={catalog.tracks.length}
          initialCrateRootId={requestedGenre}
        />
      </main>
    </div>
  );
}
