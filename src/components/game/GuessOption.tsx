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
      <strong className="rounded-xs bg-mustard/30 px-0.5 font-semibold text-ink">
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
  const rowStateClass = isAlreadyGuessed
    ? isActive
      ? "cursor-not-allowed bg-paper-dark/70 opacity-60"
      : "cursor-not-allowed bg-paper-dark/35 opacity-55"
    : isActive
      ? "cursor-pointer bg-paper-dark"
      : "cursor-pointer bg-sheet hover:bg-paper-dark/55";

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
      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors duration-(--duration-quick) motion-reduce:transition-none ${rowStateClass}`}
    >
      <div className="min-w-0">
        <div
          className={`truncate font-label text-sm font-medium tracking-tight ${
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
        <span className="shrink-0 rounded border border-ink/15 bg-paper px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          Guessed
        </span>
      ) : isActive ? (
        <span className="shrink-0">
          <Kbd>enter</Kbd>
        </span>
      ) : null}
    </li>
  );
}
