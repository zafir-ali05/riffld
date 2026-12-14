"use client";

import { useId, useRef, useState, type JSX, type KeyboardEvent } from "react";
import { Disc3, X } from "lucide-react";
import { ChannelLinks } from "@/components/genre/ChannelLinks";
import type { CrateFilter } from "@/components/genre/GenrePicker";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { MicroChannelItem, RootChannelItem } from "@/lib/crate-progress";
import { getStaggerDelayMs } from "@/lib/motion";
import { getSleeveDesign, type SleevePalette } from "@/lib/sleeve";
import type { DailyRoundProgress } from "@/types/catalog";

export interface SubgenreDrawerProps {
  rootGenre: RootChannelItem;
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>;
  onClose: () => void;
  filter?: CrateFilter;
  activeChannelId?: string;
  slideDir?: -1 | 0 | 1;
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

export function SubgenreDrawer({
  rootGenre, progressByChannel, onClose, filter = "all", activeChannelId, slideDir = 0,
}: SubgenreDrawerProps): JSX.Element {
  const headingId = useId();
  const sleeveRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prefersReducedMotion = usePrefersReducedMotion();
  const showPractice = filter !== "daily";

  const visibleSubgenres = filter === "daily"
    ? rootGenre.subgenres.filter((sub) => sub.dailyEligible || sub.microGenres.some((m) => m.dailyEligible))
    : rootGenre.subgenres;
  const matchingActiveSub = activeChannelId !== undefined
    ? visibleSubgenres.find((s) => s.id === activeChannelId || s.microGenres.some((m) => m.id === activeChannelId))
    : undefined;
  const [selectedSubId, setSelectedSubId] = useState<string | null>(
    () => matchingActiveSub?.id ?? visibleSubgenres[0]?.id ?? null,
  );
  const [syncedRootId, setSyncedRootId] = useState<string>(rootGenre.id);
  if (rootGenre.id !== syncedRootId) {
    setSyncedRootId(rootGenre.id);
    setSelectedSubId(matchingActiveSub?.id ?? visibleSubgenres[0]?.id ?? null);
  }

  const selectedSub = visibleSubgenres.find((sub) => sub.id === selectedSubId) ?? matchingActiveSub ?? visibleSubgenres[0];
  const rawMicros: readonly MicroChannelItem[] = selectedSub === undefined
    ? []
    : selectedSub.microGenres.length > 0 ? selectedSub.microGenres : [selectedSub];
  const microItems = filter === "daily" ? rawMicros.filter((micro) => micro.dailyEligible) : rawMicros;
  const showSelectedSubLinks = selectedSub !== undefined &&
    (microItems.length === 0 || microItems.some((micro) => micro.id !== selectedSub.id)) &&
    (showPractice || selectedSub.dailyEligible);

  const handleSleeveKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const total = visibleSubgenres.length;
    if (total === 0) return;
    event.preventDefault();
    const nextSub = visibleSubgenres[(index + (event.key === "ArrowRight" ? 1 : -1) + total) % total];
    if (nextSub === undefined) return;
    setSelectedSubId(nextSub.id);
    const nextBtn = sleeveRefs.current[nextSub.id];
    nextBtn?.focus();
    nextBtn?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  const slideClass = slideDir > 0
    ? "animate-panel-glide-right motion-reduce:animate-none"
    : slideDir < 0 ? "animate-panel-glide-left motion-reduce:animate-none" : "";

  return (
    <section
      id="crate-browser"
      role="region"
      aria-labelledby={headingId}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        event.nativeEvent.stopImmediatePropagation();
        onClose();
      }}
      className="min-w-0 overflow-hidden rounded-xl border border-ink/15 texture-kraft p-3.5 text-ink shadow-md sm:p-4"
    >
      <div key={rootGenre.id} className={slideClass}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-[11px] uppercase tracking-wider text-ink/85">
                Crate {rootGenre.indexLabel} / {formatRecords(rootGenre.trackCount)}
              </div>
              <h2 id={headingId} tabIndex={-1} className="mt-0.5 font-display text-xl leading-tight text-ink focus:outline-none sm:text-2xl">
                {rootGenre.name}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="pressable inline-flex shrink-0 items-center gap-1 rounded-lg border border-ink/15 bg-sheet px-2.5 py-1.5 font-label text-xs font-medium text-ink hover:border-ink/30 hover:bg-paper-dark/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          {showPractice || rootGenre.dailyEligible ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-ink/15 bg-sheet px-3 py-2.5 shadow-xs">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-sm font-medium text-ink sm:text-base">Whole crate</span>
                <span className="font-mono text-xs text-ink-muted">{formatRecords(rootGenre.trackCount)}</span>
                {activeChannelId === rootGenre.id ? (
                  <span className="rounded-full border border-ink/15 bg-paper-dark/70 px-2 py-0.5 font-mono text-[10px] text-ink-muted">Active</span>
                ) : null}
              </div>
              <ChannelLinks channelId={rootGenre.id} channelName={rootGenre.name} dailyEligible={rootGenre.dailyEligible} progress={progressByChannel[rootGenre.id]} showPractice={showPractice} />
            </div>
          ) : null}

          {visibleSubgenres.length > 0 ? (
            <div className="mt-3.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-ink/85">Subgenre sleeves</div>
              <div role="group" aria-label={`${rootGenre.name} subgenres`} className="-mx-1 mt-1 flex snap-x scroll-px-3 gap-2.5 overflow-x-auto px-2 py-3.5 sm:gap-3">
                {visibleSubgenres.map((sub, index) => {
                  const isSelected = selectedSub?.id === sub.id;
                  const design = getSleeveDesign(sub.id);
                  return (
                    <div key={sub.id} style={{ animationDelay: `${getStaggerDelayMs(index, 28, 168)}ms`, animationDuration: "280ms" }} className="shrink-0 snap-start animate-rise-in motion-reduce:animate-none">
                      <button
                        ref={(el) => { sleeveRefs.current[sub.id] = el; }}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedSubId(sub.id)}
                        onKeyDown={(event) => handleSleeveKeyDown(event, index)}
                        className={`flex h-28 w-28 flex-col justify-between rounded-lg border border-ink/15 p-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:h-32 sm:w-32 ${PALETTE_BG[design.palette.background]} ${PALETTE_INK[design.palette.ink]} ${
                          isSelected ? "view-transition-record sleeve-tilt-forward ring-2 ring-mustard/80 shadow-lg" : "sleeve-tilt-back shadow-sm"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span aria-hidden="true" className={`h-1.5 w-6 rounded-xs ${PALETTE_ACCENT[design.palette.accent]}`} />
                          <span className="font-mono text-[10px] tracking-wider">{design.catalogNumber}</span>
                        </div>
                        <span className="line-clamp-3 font-display text-xs leading-tight sm:text-sm">{sub.name}</span>
                        <div className="flex w-full items-center justify-between gap-1 font-mono text-[10px]">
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
            <div key={selectedSub.id} style={{ animationDuration: "200ms" }} className="mt-2 border-t border-ink/15 pt-3 animate-paper-in motion-reduce:animate-none">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div>
                  <h3 className="font-display text-base font-medium leading-tight text-ink sm:text-lg">{selectedSub.name}</h3>
                  <p className="font-mono text-[11px] text-ink/85">{formatRecords(selectedSub.trackCount)}</p>
                </div>
                {showSelectedSubLinks ? (
                  <ChannelLinks channelId={selectedSub.id} channelName={selectedSub.name} dailyEligible={selectedSub.dailyEligible} progress={progressByChannel[selectedSub.id]} showPractice={showPractice} />
                ) : null}
              </div>
              {microItems.length > 0 ? (
                <div className="mt-2.5 space-y-2">
                  {microItems.map((micro) => {
                    const isActiveMicro = activeChannelId === micro.id;
                    return (
                      <div key={micro.id} className={`flex flex-wrap items-center justify-between gap-2.5 rounded-lg border bg-sheet px-3 py-2.5 shadow-xs ${isActiveMicro ? "border-ink/30 ring-1 ring-mustard/70" : "border-ink/15"}`}>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-label text-sm font-medium leading-snug text-ink">{micro.name}</span>
                            {isActiveMicro ? <span className="rounded-full border border-ink/15 bg-paper-dark/70 px-2 py-0.5 font-mono text-[10px] text-ink-muted">Active</span> : null}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-ink-muted">{formatRecords(micro.trackCount)}</div>
                        </div>
                        <ChannelLinks channelId={micro.id} channelName={micro.name} dailyEligible={micro.dailyEligible} progress={progressByChannel[micro.id]} showPractice={showPractice} />
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
      </div>
    </section>
  );
}
