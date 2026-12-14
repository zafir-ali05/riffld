import { notFound } from "next/navigation";
import { getCatalog, getGenreById, isDailyEligibleChannel } from "@/lib/catalog";
import { buildRootChannelItems } from "@/lib/server/crate-tree";
import { getDailyPuzzlePayload } from "@/lib/server/daily";
import {
  GameBoard,
  type ChannelBreadcrumb,
} from "@/components/game/GameBoard";
import { TopNav } from "@/components/ui/TopNav";

export const dynamic = "force-dynamic";

interface DailyGenrePageProps {
  params: Promise<{ genre: string }>;
}

function decodeParam(raw: string): string | null {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return null;
  }
}

export default async function DailyGenrePage({ params }: DailyGenrePageProps) {
  const resolved = await params;
  const genreId =
    typeof resolved?.genre === "string" ? decodeParam(resolved.genre) : null;

  if (genreId === null || genreId.length === 0) {
    notFound();
  }

  const catalog = getCatalog();
  const channelNode = getGenreById(genreId, catalog);
  if (channelNode === undefined || !isDailyEligibleChannel(genreId, catalog)) {
    notFound();
  }

  const puzzle = getDailyPuzzlePayload(genreId, undefined, { catalog });
  if (puzzle === null) {
    notFound();
  }

  const parts = genreId.split(".");
  const rootId = parts[0] ?? genreId;
  const rootNode = getGenreById(rootId, catalog) ?? channelNode;
  const subgenreId =
    parts.length >= 2 ? `${parts[0]}.${parts[1]}` : undefined;
  const subgenreNode =
    subgenreId !== undefined ? getGenreById(subgenreId, catalog) : undefined;

  const breadcrumb: ChannelBreadcrumb = {
    rootId: rootNode.id,
    rootName: rootNode.name,
    ...(subgenreNode !== undefined ? { subgenreName: subgenreNode.name } : {}),
    channelId: channelNode.id,
    channelName: channelNode.name,
    channelEmoji:
      channelNode.emoji ?? subgenreNode?.emoji ?? rootNode.emoji,
  };

  const rootGenres = buildRootChannelItems(catalog);

  return (
    <div className="min-h-screen">
      <TopNav
        activeGenreId={channelNode.id}
        activeGenreName={channelNode.name}
        puzzleNumber={puzzle.puzzleNumber}
      />
      <main className="mx-auto max-w-2xl px-4 py-5 sm:py-6">
        <GameBoard
          mode="daily"
          breadcrumb={breadcrumb}
          initialPuzzle={puzzle}
          rootGenres={rootGenres}
          totalTracks={catalog.tracks.length}
        />
      </main>
    </div>
  );
}
