import type { JSX, ReactNode } from "react";
import type { AutocompleteTrack } from "@/types/catalog";
import { Kbd } from "@/components/ui/FeedbackBadge";

export interface GuessOptionProps {
  id: string;
  track: AutocompleteTrack;
  query: string;
  isActive: boolean;
  isAlreadyGuessed?: boolean;
  onSelect: (trackId: string) => void;
  onMouseEnter?: () => void;
}

export function highlightMatch(text: string, query: string): ReactNode {
  const trimmed = query.trim();
  if (trimmed.length === 0) {
    return text;
  }

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const matchIdx = lowerText.indexOf(lowerQuery);
  if (matchIdx < 0) {
    return text;
  }

  const before = text.slice(0, matchIdx);
  const matched = text.slice(matchIdx, matchIdx + trimmed.length);
  const after = text.slice(matchIdx + trimmed.length);

  return (
    <>
      {before}
      <strong className="rounded-xs bg-mustard/45 px-0.5 font-bold text-ink">
        {matched}
      </strong>
      {after}
    </>
  );
}

export function GuessOption({
  id,
  track,
  query,
  isActive,
  isAlreadyGuessed = false,
  onSelect,
  onMouseEnter,
}: GuessOptionProps): JSX.Element {
  const cardStateClass = isAlreadyGuessed
    ? "cursor-not-allowed border border-ink/20 bg-paper-dark/70 opacity-55"
    : isActive
      ? "cursor-pointer border-2 border-ink border-l-4 border-l-label-red bg-mustard/20 shadow-xs"
      : "cursor-pointer border border-ink/35 texture-paper hover:border-ink hover:bg-paper-dark/50";

  return (
    <li
      id={id}
      role="option"
      aria-selected={isActive}
      aria-disabled={isAlreadyGuessed}
      onMouseEnter={onMouseEnter}
      onClick={() => {
        if (!isAlreadyGuessed) {
          onSelect(track.id);
        }
      }}
      className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 transition-colors duration-(--duration-quick) ${cardStateClass}`}
    >
      <div className="min-w-0">
        <div
          className={`truncate font-label text-sm font-bold tracking-wide ${
            isAlreadyGuessed ? "text-ink-muted" : "text-ink"
          }`}
        >
          {highlightMatch(track.title, query)}
        </div>
        <div className="truncate font-mono text-xs text-ink-muted">
          {highlightMatch(track.artist, query)}
        </div>
      </div>

      {isAlreadyGuessed ? (
        <span className="shrink-0 font-mono text-xs uppercase text-ink-muted">
          guessed
        </span>
      ) : isActive ? (
        <span className="shrink-0">
          <Kbd>enter</Kbd>
        </span>
      ) : null}
    </li>
  );
}
