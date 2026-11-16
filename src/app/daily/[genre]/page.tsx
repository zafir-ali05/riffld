import { notFound } from "next/navigation";
import { getCatalog, getGenreById, isDailyEligibleChannel } from "@/lib/catalog";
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

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <TopNav
        activeGenreId={channelNode.id}
        activeGenreName={channelNode.name}
        puzzleNumber={puzzle.puzzleNumber}
      />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <GameBoard
          mode="daily"
          breadcrumb={breadcrumb}
          initialPuzzle={puzzle}
        />
      </main>
    </div>
  );
}
