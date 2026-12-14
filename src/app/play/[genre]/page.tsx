import { notFound } from "next/navigation";
import { getCatalog, getGenreById, getTracksForChannel } from "@/lib/catalog";
import { buildRootChannelItems } from "@/lib/server/crate-tree";
import {
  GameBoard,
  type ChannelBreadcrumb,
} from "@/components/game/GameBoard";
import { TopNav } from "@/components/ui/TopNav";

interface PlayGenrePageProps {
  params: Promise<{ genre: string }>;
}

function decodeParam(raw: string): string | null {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return null;
  }
}

export default async function PlayGenrePage({ params }: PlayGenrePageProps) {
  const resolved = await params;
  const genreId =
    typeof resolved?.genre === "string" ? decodeParam(resolved.genre) : null;

  if (genreId === null || genreId.length === 0) {
    notFound();
  }

  const catalog = getCatalog();
  const channelNode = getGenreById(genreId, catalog);
  if (channelNode === undefined) {
    notFound();
  }

  const tracks = getTracksForChannel(genreId, catalog);
  if (tracks.length === 0) {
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
      />
      <main className="mx-auto max-w-2xl px-4 py-5 sm:py-6">
        <GameBoard
          mode="infinite"
          breadcrumb={breadcrumb}
          tracks={tracks}
          rootGenres={rootGenres}
          totalTracks={catalog.tracks.length}
        />
      </main>
    </div>
  );
}
