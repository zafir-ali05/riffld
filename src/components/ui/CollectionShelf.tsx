"use client";

import { useEffect, useState, type JSX } from "react";
import { Check, X } from "lucide-react";
import { RecordSleeve } from "@/components/game/RecordSleeve";
import { Stamp } from "@/components/ui/FeedbackBadge";
import {
  loadRecordCollection,
  type CollectionEntry,
} from "@/hooks/useLocalStats";
import { getStaggerDelayMs } from "@/lib/motion";
import { getSleeveDesign, type SleevePalette } from "@/lib/sleeve";
import { MAX_ATTEMPTS } from "@/types/catalog";

const PALETTE_BG_CLASS: Record<SleevePalette["background"], string> = {
  "label-red": "bg-label-red",
  mustard: "bg-mustard",
  teal: "bg-teal",
  paper: "bg-paper",
  vinyl: "bg-vinyl",
  kraft: "bg-kraft",
};

const PALETTE_INK_CLASS: Record<SleevePalette["ink"], string> = {
  paper: "text-paper",
  ink: "text-ink",
};

const PALETTE_ACCENT_BG_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "bg-mustard",
  "label-red": "bg-label-red",
  teal: "bg-teal",
};

function getEntryKey(entry: CollectionEntry): string {
  return `${entry.genreId}:${entry.date}`;
}

export function CollectionShelf(): JSX.Element {
  const [entries, setEntries] = useState<CollectionEntry[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadRecordCollection();
    setEntries(loaded);
    const first = loaded[0];
    setSelectedKey(first !== undefined ? getEntryKey(first) : null);
  }, []);

  if (entries.length === 0) {
    return (
      <div className="mt-4 rounded-xl border-2 border-ink texture-wood p-5 text-center shadow-inner">
        <div className="mx-auto max-w-xs rounded-lg border border-ink/30 texture-paper px-4 py-5">
          <p className="font-display text-lg text-ink">Shelf is empty</p>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            Finished dailies land here.
          </p>
        </div>
      </div>
    );
  }

  const selectedEntry =
    entries.find((entry) => getEntryKey(entry) === selectedKey) ?? entries[0];
  const selectedDesign =
    selectedEntry !== undefined
      ? getSleeveDesign(selectedEntry.answer.id)
      : undefined;

  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-xl border-2 border-ink texture-wood px-3 pt-2 pb-0 shadow-inner">
        <div
          role="region"
          aria-label="Finished daily records"
          className="flex items-end gap-1.5 overflow-x-auto px-1 pt-5"
        >
          {entries.map((entry, index) => {
            const key = getEntryKey(entry);
            const isSelected =
              selectedEntry !== undefined && getEntryKey(selectedEntry) === key;
            const design = getSleeveDesign(entry.answer.id);
            const channelSegment =
              entry.genreId.split(".").pop() ?? entry.genreId;
            const statusLabel = entry.status === "won" ? "Sold" : "Missed";
            const delayMs = getStaggerDelayMs(index, 50, 450);

            return (
              <div
                key={key}
                style={{ animationDelay: `${delayMs}ms` }}
                className="shrink-0 animate-rise-in"
              >
                <button
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  aria-pressed={isSelected}
                  aria-label={`${entry.answer.title} by ${entry.answer.artist}, ${entry.date}, ${statusLabel}`}
                  className={`flex h-48 w-10 items-center justify-between gap-1.5 rounded-t-sm border-x border-t border-ink px-1.5 pt-2.5 pb-3 text-left [writing-mode:vertical-rl] transition-transform duration-(--duration-standard) ease-groove focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper ${PALETTE_BG_CLASS[design.palette.background]} ${PALETTE_INK_CLASS[design.palette.ink]} ${
                    isSelected
                      ? "-translate-y-3 shadow-lg"
                      : "hover:-translate-y-2 focus-visible:-translate-y-2"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-full shrink-0 rounded-xs ${PALETTE_ACCENT_BG_CLASS[design.palette.accent]}`}
                  />
                  <span className="min-h-0 flex-1 truncate font-label text-xs font-bold uppercase tracking-wide">
                    {channelSegment}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] opacity-85">
                    {entry.date}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[10px] font-bold uppercase">
                    {entry.status === "won" ? (
                      <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <X className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                    )}
                    <span>{statusLabel}</span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="-mx-3 h-3 border-t-2 border-ink bg-wood-dark"
        />
      </div>

      {selectedEntry !== undefined && selectedDesign !== undefined ? (
        <div className="flex flex-col gap-4 rounded-xl border border-ink/25 bg-paper-dark/60 p-3.5 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <RecordSleeve
              key={`${selectedEntry.genreId}:${selectedEntry.date}:${selectedEntry.answer.id}`}
              title={selectedEntry.answer.title}
              artist={selectedEntry.answer.artist}
              design={selectedDesign}
              size="sm"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {selectedEntry.status === "won" ? (
                <Stamp feedback="correct" size="sm" />
              ) : (
                <span
                  role="img"
                  aria-label="Missed daily"
                  className="inline-flex shrink-0 items-center gap-1 rounded-sm border-2 border-stamp-red px-2 py-0.5 font-label text-xs font-bold uppercase tracking-wider text-stamp-red"
                >
                  <X className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                  <span>Missed</span>
                </span>
              )}
              <span className="font-mono text-xs text-ink-muted">
                {selectedEntry.status === "won"
                  ? `${selectedEntry.attempts}/${MAX_ATTEMPTS}`
                  : selectedEntry.date}
              </span>
            </div>

            <div className="font-display text-base leading-snug text-ink">
              {selectedEntry.answer.title}
            </div>
            <div className="font-label text-sm text-ink-muted">
              {selectedEntry.answer.artist}
            </div>
            <div className="font-mono text-xs text-ink-muted">
              {selectedEntry.genreId} / {selectedEntry.date}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
