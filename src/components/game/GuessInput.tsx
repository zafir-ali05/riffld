"use client";

import { useState, type KeyboardEvent } from "react";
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
}: GuessInputProps) {
  const [query, setQuery] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  const trimmedQuery = query.trim();
  const allMatches: AutocompleteTrack[] =
    trimmedQuery.length > 0
      ? new Fuse(tracks, FUSE_OPTIONS).search(trimmedQuery).map((res) => res.item)
      : [];
  const visibleMatches = allMatches.slice(0, MAX_VISIBLE_OPTIONS);
  const showDropdown = !disabled && isOpen && trimmedQuery.length > 0;

  const setOpenState = (next: boolean): void => {
    setIsOpen(next);
    onOpenChange?.(next && query.trim().length > 0);
  };

  const commitTrack = (track: AutocompleteTrack): void => {
    if (disabled || guessedTrackIds.has(track.id)) return;
    setQuery("");
    setSelectedTrackId(null);
    setActiveIndex(0);
    setIsOpen(false);
    onOpenChange?.(false);
    onSubmitGuess(track.id);
  };

  const handleSubmit = (): void => {
    if (disabled) return;
    if (selectedTrackId !== null && !guessedTrackIds.has(selectedTrackId)) {
      const chosen = tracks.find((t) => t.id === selectedTrackId);
      if (chosen !== undefined) {
        commitTrack(chosen);
        return;
      }
    }
    const candidate =
      visibleMatches[activeIndex] ??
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

  const activeOption = visibleMatches[activeIndex];
  const activeOptionId =
    showDropdown && activeOption !== undefined ? `guess-option-${activeOption.id}` : undefined;
  const canGuess =
    !disabled &&
    (selectedTrackId !== null || visibleMatches.some((item) => !guessedTrackIds.has(item.id)));

  return (
    <div className="space-y-3">
      <div className={`overflow-hidden rounded-xl border-2 shadow-md transition-colors duration-(--duration-quick) ${isRoundOver ? "border-ink/45 bg-paper-dark text-ink-muted" : "border-ink texture-paper text-ink"}`}>
        <div className="flex items-center justify-between gap-2 border-b-2 border-label-red/75 px-4 py-2">
          <label htmlFor="riffld-guess-combobox" className="font-mono text-xs font-bold uppercase tracking-wider text-ink-muted">
            Crate search
          </label>
          <span className="truncate font-marker text-xs text-ink-muted">{channelName}</span>
        </div>

        <div className="px-4 pt-3 pb-2.5">
          <div className="flex gap-2 border-b border-teal/30 pb-2.5">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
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
                placeholder={isRoundOver ? "Round over" : "Search the crate"}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setQuery(nextValue);
                  setSelectedTrackId(null);
                  setActiveIndex(0);
                  const nextOpen = nextValue.trim().length > 0;
                  setIsOpen(nextOpen);
                  onOpenChange?.(nextOpen);
                }}
                onFocus={() => { if (trimmedQuery.length > 0) setOpenState(true); }}
                onKeyDown={handleKeyDown}
                className={`w-full rounded-lg border-2 py-2 pr-3 pl-9 font-mono text-sm font-bold placeholder:font-marker placeholder:font-normal focus:outline-2 focus:outline-offset-2 focus:outline-ink disabled:cursor-not-allowed ${isRoundOver ? "border-ink/25 bg-paper-dark/80 text-ink-muted placeholder:text-ink-muted" : showDropdown ? "border-label-red bg-paper text-ink placeholder:text-ink-muted/75" : "border-ink/40 bg-paper/80 text-ink placeholder:text-ink-muted/75 focus:border-ink"}`}
              />
            </div>

            <button
              type="button"
              disabled={!canGuess}
              onClick={handleSubmit}
              className="pressable shrink-0 rounded-lg border-2 border-ink bg-mustard px-4 py-2 font-label text-sm font-bold uppercase tracking-wider text-ink hover:bg-paper-dark disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Guess
            </button>
          </div>
          <div aria-hidden="true" className="h-2.5 border-b border-teal/25" />
        </div>
      </div>

      {showDropdown && (
        <div style={{ animationDuration: "var(--duration-standard)" }} className="animate-paper-in rounded-xl border-2 border-ink texture-paper p-3 text-ink shadow-lg">
          {visibleMatches.length === 0 ? (
            <div id="guess-autocomplete-listbox" role="listbox" aria-label="Matching songs" className="rounded-lg border border-dashed border-ink/30 bg-paper-dark/40 py-6 text-center font-marker text-sm text-ink-muted">
              No match
            </div>
          ) : (
            <ul id="guess-autocomplete-listbox" role="listbox" aria-label="Matching songs" className="space-y-1.5">
              {visibleMatches.map((track, idx) => (
                <GuessOption
                  key={track.id}
                  id={`guess-option-${track.id}`}
                  track={track}
                  query={trimmedQuery}
                  isActive={idx === activeIndex}
                  isAlreadyGuessed={guessedTrackIds.has(track.id)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onSelect={() => commitTrack(track)}
                />
              ))}
            </ul>
          )}

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-teal/30 pt-2.5 font-mono text-xs text-ink-muted">
            <span>{allMatches.length} {allMatches.length === 1 ? "match" : "matches"} in {channelName.toLowerCase()}</span>
            <span className="flex items-center gap-1.5"><Kbd>up</Kbd> <Kbd>dn</Kbd> move <Kbd>esc</Kbd> close</span>
          </div>
        </div>
      )}
    </div>
  );
}
