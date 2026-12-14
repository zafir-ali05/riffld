"use client";

import { useMemo, useState, type JSX, type KeyboardEvent } from "react";
import Fuse from "fuse.js";
import { Search } from "lucide-react";
import type { AutocompleteTrack } from "@/types/catalog";
import { GuessOption } from "@/components/game/GuessOption";
import { Kbd } from "@/components/ui/FeedbackBadge";

export interface GuessInputProps {
  tracks: readonly AutocompleteTrack[];
  guessedTrackIds: ReadonlySet<string>;
  channelName: string;
  disabled?: boolean;
  isRoundOver?: boolean;
  onSubmitGuess: (trackId: string) => void;
  onOpenChange?: (isOpen: boolean) => void;
}

const MAX_VISIBLE_OPTIONS = 6;
const FUSE_OPTIONS = {
  keys: [{ name: "title", weight: 0.55 }, { name: "artist", weight: 0.45 }],
  threshold: 0.38,
  ignoreLocation: true,
};

export function GuessInput({
  tracks,
  guessedTrackIds,
  channelName,
  disabled = false,
  isRoundOver = disabled,
  onSubmitGuess,
  onOpenChange,
}: GuessInputProps): JSX.Element {
  const [query, setQuery] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Memoize index so typing on the 3,082-track All Genres catalog stays responsive.
  const fuse = useMemo(() => new Fuse(tracks, FUSE_OPTIONS), [tracks]);

  const trimmedQuery = query.trim();
  const allMatches: AutocompleteTrack[] =
    trimmedQuery.length > 0 ? fuse.search(trimmedQuery).map((res) => res.item) : [];
  const visibleMatches = allMatches.slice(0, MAX_VISIBLE_OPTIONS);
  const showDropdown = !disabled && !isRoundOver && isOpen && trimmedQuery.length > 0;
  const safeActiveIndex =
    visibleMatches.length > 0 ? Math.min(activeIndex, visibleMatches.length - 1) : 0;

  const setOpenState = (next: boolean, value: string = query): void => {
    setIsOpen(next);
    onOpenChange?.(next && value.trim().length > 0);
  };

  const commitTrack = (track: AutocompleteTrack): void => {
    if (disabled || guessedTrackIds.has(track.id)) return;
    setQuery("");
    setActiveIndex(0);
    setOpenState(false, "");
    onSubmitGuess(track.id);
  };

  const handleSubmit = (): void => {
    if (disabled) return;
    const candidate =
      visibleMatches[safeActiveIndex] ??
      visibleMatches.find((t) => !guessedTrackIds.has(t.id));
    if (candidate !== undefined && !guessedTrackIds.has(candidate.id)) {
      commitTrack(candidate);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpenState(false);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!showDropdown && trimmedQuery.length > 0) setOpenState(true);
      else if (visibleMatches.length > 0) {
        setActiveIndex((prev) => (prev + 1) % visibleMatches.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (visibleMatches.length > 0) {
        setActiveIndex((prev) => (prev - 1 + visibleMatches.length) % visibleMatches.length);
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
    }
  };

  const activeOption = visibleMatches[safeActiveIndex];
  const activeOptionId =
    showDropdown && activeOption !== undefined ? `guess-option-${activeOption.id}` : undefined;
  const canGuess =
    !disabled && visibleMatches.some((item) => !guessedTrackIds.has(item.id));
  const placeholder = isRoundOver
    ? "Round over"
    : channelName === "All Genres"
      ? `Search ${tracks.length.toLocaleString()} tracks...`
      : `Search ${channelName}...`;
  const inputStateClass = isRoundOver
    ? "border-ink/12 bg-paper-dark/65 text-ink-muted placeholder:text-ink-muted"
    : showDropdown
      ? "border-ink/40 bg-sheet text-ink placeholder:text-ink-muted"
      : "border-ink/20 bg-sheet text-ink placeholder:text-ink-muted hover:border-ink/30 focus:border-ink/45";

  return (
    <div className="space-y-2.5">
      <div className="flex items-stretch gap-2">
        <label htmlFor="riffld-guess-combobox" className="sr-only">
          Search song or artist
        </label>
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            id="riffld-guess-combobox"
            type="text"
            role="combobox"
            aria-label="Search song or artist"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls="guess-autocomplete-listbox"
            aria-activedescendant={activeOptionId}
            disabled={disabled}
            value={isRoundOver ? "" : query}
            placeholder={placeholder}
            onChange={(event) => {
              const nextValue = event.target.value;
              setQuery(nextValue);
              setActiveIndex(0);
              setOpenState(nextValue.trim().length > 0, nextValue);
            }}
            onFocus={() => {
              if (trimmedQuery.length > 0) setOpenState(true);
            }}
            onKeyDown={handleKeyDown}
            className={`h-11 w-full rounded-xl border py-2 pr-3 pl-10 font-label text-sm shadow-xs transition-colors duration-(--duration-quick) motion-reduce:transition-none focus:outline-2 focus:outline-offset-2 focus:outline-ink disabled:cursor-not-allowed ${inputStateClass}`}
          />
        </div>

        <button
          type="button"
          disabled={!canGuess}
          onClick={handleSubmit}
          className="pressable inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-ink/20 bg-ink px-4 font-label text-sm font-semibold tracking-wide text-sheet hover:bg-ink/90 disabled:cursor-not-allowed disabled:border-ink/12 disabled:bg-paper-dark/70 disabled:text-ink-muted disabled:opacity-75 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Guess
        </button>
      </div>

      {showDropdown && (
        <div
          style={{ animationDuration: "var(--duration-standard)" }}
          className="surface-sheet animate-paper-in overflow-hidden rounded-xl text-ink motion-reduce:animate-none"
        >
          {visibleMatches.length === 0 ? (
            <div id="guess-autocomplete-listbox" role="listbox" aria-label="Matching songs" className="px-4 py-6 text-center text-ink-muted">
              <p className="font-display text-sm italic text-ink">No matching tracks</p>
              <p className="mt-0.5 font-mono text-xs text-ink-muted">Try another title or artist</p>
            </div>
          ) : (
            <ul id="guess-autocomplete-listbox" role="listbox" aria-label="Matching songs" className="divide-y divide-ink/10">
              {visibleMatches.map((track, idx) => (
                <GuessOption
                  key={track.id}
                  id={`guess-option-${track.id}`}
                  track={track}
                  query={trimmedQuery}
                  isActive={idx === safeActiveIndex}
                  isAlreadyGuessed={guessedTrackIds.has(track.id)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onSelect={() => commitTrack(track)}
                />
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/12 bg-paper-dark/45 px-3.5 py-2 font-mono text-xs text-ink-muted">
            <span>
              {allMatches.length.toLocaleString()} {allMatches.length === 1 ? "match" : "matches"} in {channelName}
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Kbd>up</Kbd> <Kbd>dn</Kbd> move <Kbd>esc</Kbd> close
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
