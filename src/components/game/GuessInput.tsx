"use client";

import { useState, type ReactNode } from "react";
import Fuse from "fuse.js";
import { Search } from "lucide-react";
import type { AutocompleteTrack } from "@/types/catalog";
import { Kbd } from "@/components/ui/FeedbackBadge";

export interface GuessInputProps {
  tracks: readonly AutocompleteTrack[];
  guessedTrackIds: ReadonlySet<string>;
  channelName: string;
  disabled?: boolean;
  onSubmitGuess: (trackId: string) => void;
  onOpenChange?: (isOpen: boolean) => void;
}

const MAX_VISIBLE_OPTIONS = 6;

function highlightMatch(text: string, query: string): ReactNode {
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
      <strong className="font-semibold text-zinc-100">{matched}</strong>
      {after}
    </>
  );
}

export function GuessInput({
  tracks,
  guessedTrackIds,
  channelName,
  disabled = false,
  onSubmitGuess,
  onOpenChange,
}: GuessInputProps) {
  const [query, setQuery] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  const trimmedQuery = query.trim();
  const fuse = new Fuse(tracks, {
    keys: [
      { name: "title", weight: 0.55 },
      { name: "artist", weight: 0.45 },
    ],
    threshold: 0.38,
    ignoreLocation: true,
  });

  const allMatches: AutocompleteTrack[] =
    trimmedQuery.length > 0
      ? fuse.search(trimmedQuery).map((res) => res.item)
      : [];
  const visibleMatches = allMatches.slice(0, MAX_VISIBLE_OPTIONS);
  const showDropdown = !disabled && isOpen && trimmedQuery.length > 0;

  const setOpenState = (next: boolean): void => {
    setIsOpen(next);
    onOpenChange?.(next && query.trim().length > 0);
  };

  const commitTrack = (track: AutocompleteTrack): void => {
    if (disabled || guessedTrackIds.has(track.id)) {
      return;
    }
    setQuery("");
    setSelectedTrackId(null);
    setActiveIndex(0);
    setIsOpen(false);
    onOpenChange?.(false);
    onSubmitGuess(track.id);
  };

  const handleSubmit = (): void => {
    if (disabled) {
      return;
    }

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

  const activeOption = visibleMatches[activeIndex];
  const activeOptionId =
    showDropdown && activeOption !== undefined
      ? `guess-option-${activeOption.id}`
      : undefined;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
        <label
          htmlFor="riffld-guess-combobox"
          className="block font-mono text-xs text-zinc-400"
        >
          your guess
        </label>

        <div className="mt-2 flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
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
              value={query}
              placeholder="Search song or artist"
              onChange={(event) => {
                const nextValue = event.target.value;
                setQuery(nextValue);
                setSelectedTrackId(null);
                setActiveIndex(0);
                const nextOpen = nextValue.trim().length > 0;
                setIsOpen(nextOpen);
                onOpenChange?.(nextOpen);
              }}
              onFocus={() => {
                if (trimmedQuery.length > 0) {
                  setOpenState(true);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setOpenState(false);
                  return;
                }
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  if (!showDropdown && trimmedQuery.length > 0) {
                    setOpenState(true);
                    return;
                  }
                  if (visibleMatches.length > 0) {
                    setActiveIndex((prev) => (prev + 1) % visibleMatches.length);
                  }
                  return;
                }
                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  if (visibleMatches.length > 0) {
                    setActiveIndex(
                      (prev) =>
                        (prev - 1 + visibleMatches.length) %
                        visibleMatches.length,
                    );
                  }
                  return;
                }
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleSubmit();
                }
              }}
              className={`w-full rounded-xl border bg-zinc-950 py-2.5 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-orange-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40 ${
                showDropdown ? "border-orange-500" : "border-zinc-800"
              }`}
            />
          </div>

          <button
            type="button"
            disabled={
              disabled ||
              (selectedTrackId === null &&
                !visibleMatches.some((item) => !guessedTrackIds.has(item.id)))
            }
            onClick={handleSubmit}
            className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            Guess
          </button>
        </div>
      </div>

      {showDropdown && (
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 sm:p-4">
          {visibleMatches.length === 0 ? (
            <div
              id="guess-autocomplete-listbox"
              role="listbox"
              aria-label="Matching songs"
              className="py-6 text-center font-mono text-xs text-zinc-400"
            >
              0 matches in {channelName.toLowerCase()}
            </div>
          ) : (
            <ul
              id="guess-autocomplete-listbox"
              role="listbox"
              aria-label="Matching songs"
              className="space-y-1"
            >
              {visibleMatches.map((track, idx) => {
                const isActive = idx === activeIndex;
                const isAlreadyGuessed = guessedTrackIds.has(track.id);

                return (
                  <li
                    key={track.id}
                    id={`guess-option-${track.id}`}
                    role="option"
                    aria-selected={isActive}
                    aria-disabled={isAlreadyGuessed}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      if (!isAlreadyGuessed) {
                        commitTrack(track);
                      }
                    }}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${
                      isAlreadyGuessed
                        ? "cursor-not-allowed opacity-50"
                        : isActive
                          ? "cursor-pointer bg-zinc-800/80"
                          : "cursor-pointer hover:bg-zinc-800/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`truncate text-sm ${
                          isAlreadyGuessed ? "text-zinc-400" : "text-zinc-100"
                        }`}
                      >
                        {highlightMatch(track.title, trimmedQuery)}
                      </div>
                      <div className="truncate font-mono text-xs text-zinc-400">
                        {highlightMatch(track.artist, trimmedQuery)}
                      </div>
                    </div>

                    {isAlreadyGuessed ? (
                      <span className="shrink-0 font-mono text-xs text-zinc-500">
                        guessed
                      </span>
                    ) : isActive ? (
                      <span className="shrink-0 rounded border border-orange-500 px-1.5 py-0.5 font-mono text-[11px] leading-none text-orange-500">
                        enter
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-3 font-mono text-xs text-zinc-400">
            <span>
              {allMatches.length} {allMatches.length === 1 ? "match" : "matches"} in{" "}
              {channelName.toLowerCase()}
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>up</Kbd> <Kbd>dn</Kbd> move <Kbd>esc</Kbd> close
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
