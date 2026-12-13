"use client";

import { useId, useRef, useState, type JSX, type KeyboardEvent } from "react";
import { Disc3, X } from "lucide-react";
import { ChannelLinks } from "@/components/genre/ChannelLinks";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { getStaggerDelayMs } from "@/lib/motion";
import { getSleeveDesign, type SleevePalette } from "@/lib/sleeve";
import type { DailyRoundProgress } from "@/types/catalog";

export interface MicroChannelItem {
  id: string;
  name: string;
  trackCount: number;
  dailyEligible: boolean;
}

export interface SubgenreSectionItem {
  id: string;
  name: string;
  trackCount: number;
  dailyEligible: boolean;
  microGenres: MicroChannelItem[];
}

export interface RootChannelItem {
  id: string;
  indexLabel: string;
  name: string;
  trackCount: number;
  subgenreCount: number;
  microGenreCount: number;
  dailyEligible: boolean;
  subgenres: SubgenreSectionItem[];
}

export interface SubgenreDrawerProps {
  rootGenre: RootChannelItem;
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>;
  onClose: () => void;
}

const PALETTE_BG: Record<SleevePalette["background"], string> = {
  "label-red": "bg-label-red", mustard: "bg-mustard", teal: "bg-teal",
  paper: "bg-paper", vinyl: "bg-vinyl", kraft: "bg-kraft",
};
const PALETTE_INK: Record<SleevePalette["ink"], string> = { paper: "text-paper", ink: "text-ink" };
const PALETTE_ACCENT: Record<SleevePalette["accent"], string> = {
  mustard: "bg-mustard", "label-red": "bg-label-red", teal: "bg-teal",
};

function formatRecords(count: number): string {
  return `${count.toLocaleString()} ${count === 1 ? "record" : "records"}`;
}

export function SubgenreDrawer({ rootGenre, progressByChannel, onClose }: SubgenreDrawerProps): JSX.Element {
  const headingId = useId();
  const [selectedSubId, setSelectedSubId] = useState<string | null>(() => rootGenre.subgenres[0]?.id ?? null);
  const sleeveRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prefersReducedMotion = usePrefersReducedMotion();

  const selectedSub = rootGenre.subgenres.find((sub) => sub.id === selectedSubId) ?? rootGenre.subgenres[0];
  const microItems: readonly MicroChannelItem[] =
    selectedSub === undefined ? [] : selectedSub.microGenres.length > 0 ? selectedSub.microGenres : [selectedSub];
  const hasDistinctChildren =
    selectedSub !== undefined && microItems.some((micro) => micro.id !== selectedSub.id);

  const handleSleeveKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const total = rootGenre.subgenres.length;
    if (total === 0) return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextSub = rootGenre.subgenres[(index + delta + total) % total];
    if (nextSub === undefined) return;
    setSelectedSubId(nextSub.id);
    const nextBtn = sleeveRefs.current[nextSub.id];
    nextBtn?.focus();
    nextBtn?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <div className="-mx-2 grid min-w-0 animate-crate-unfold grid-rows-[1fr]">
      <div className="min-h-0 min-w-0 overflow-hidden">
        <div className="px-2 py-2">
          <section
            id="crate-browser"
            role="region"
            aria-labelledby={headingId}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.preventDefault();
              event.stopPropagation();
              onClose();
            }}
            className="min-w-0 rounded-2xl border-2 border-ink texture-kraft p-4 text-ink shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                  Crate {rootGenre.indexLabel} / {formatRecords(rootGenre.trackCount)}
                </div>
                <h2 id={headingId} tabIndex={-1} className="mt-1 font-display text-2xl leading-tight text-ink focus:outline-none sm:text-3xl">
                  {rootGenre.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="pressable inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-ink bg-paper px-3 py-1.5 font-label text-xs font-bold uppercase tracking-wide text-ink hover:bg-paper-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-ink texture-paper px-3.5 py-2.5 shadow-sm">
              <div>
                <span className="font-marker text-sm text-ink sm:text-base">Whole crate</span>
                <span className="ml-2 font-mono text-xs text-ink-muted">{formatRecords(rootGenre.trackCount)}</span>
              </div>
              <ChannelLinks channelId={rootGenre.id} channelName={rootGenre.name} dailyEligible={rootGenre.dailyEligible} progress={progressByChannel[rootGenre.id]} />
            </div>

            {rootGenre.subgenres.length > 0 ? (
              <div className="mt-4">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-ink">Subgenre sleeves</div>
                <div role="group" aria-label={`${rootGenre.name} subgenres`} className="-mx-2 mt-1 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 py-5 sm:gap-4">
                  {rootGenre.subgenres.map((sub, index) => {
                    const isSelected = selectedSub?.id === sub.id;
                    const design = getSleeveDesign(sub.id);
                    const delayMs = getStaggerDelayMs(index, 55, 440);
                    return (
                      <div key={sub.id} style={{ animationDelay: `${delayMs}ms` }} className="shrink-0 snap-start animate-rise-in">
                        <button
                          ref={(el) => { sleeveRefs.current[sub.id] = el; }}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedSubId(sub.id)}
                          onKeyDown={(event) => handleSleeveKeyDown(event, index)}
                          className={`flex h-36 w-36 flex-col justify-between rounded-lg border-2 border-ink p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:h-40 sm:w-40 ${PALETTE_BG[design.palette.background]} ${PALETTE_INK[design.palette.ink]} ${
                            isSelected ? "view-transition-record sleeve-tilt-forward ring-2 ring-mustard shadow-xl" : "sleeve-tilt-back shadow-md"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-1">
                            <span aria-hidden="true" className={`h-2 w-7 rounded-xs ${PALETTE_ACCENT[design.palette.accent]}`} />
                            <span className="font-mono text-[10px] font-bold tracking-wider">{design.catalogNumber}</span>
                          </div>
                          <span className="line-clamp-3 font-display text-sm leading-tight sm:text-base">{sub.name}</span>
                          <div className="flex w-full items-center justify-between gap-1 font-mono text-[11px] font-bold">
                            <span>{formatRecords(sub.trackCount)}</span>
                            {isSelected ? <Disc3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {selectedSub !== undefined ? (
              <div className="mt-2 border-t-2 border-ink/20 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg leading-tight text-ink sm:text-xl">{selectedSub.name}</h3>
                    <p className="font-mono text-xs font-bold text-ink">{formatRecords(selectedSub.trackCount)}</p>
                  </div>
                  {hasDistinctChildren ? (
                    <ChannelLinks channelId={selectedSub.id} channelName={selectedSub.name} dailyEligible={selectedSub.dailyEligible} progress={progressByChannel[selectedSub.id]} />
                  ) : null}
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {microItems.map((micro) => (
                    <div key={micro.id} className="flex flex-col justify-between gap-3 rounded-t-md rounded-b-xl border-2 border-ink texture-paper p-3.5 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-marker text-sm leading-snug text-ink sm:text-base">{micro.name}</span>
                        <span className="shrink-0 rounded border border-ink/30 bg-paper-dark px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink-muted">
                          {formatRecords(micro.trackCount)}
                        </span>
                      </div>
                      <ChannelLinks channelId={micro.id} channelName={micro.name} dailyEligible={micro.dailyEligible} progress={progressByChannel[micro.id]} />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
