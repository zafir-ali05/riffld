"use client";

import type { JSX, Ref } from "react";
import { Check, X } from "lucide-react";
import type { CrateProgressSummary, RootChannelItem } from "@/lib/crate-progress";
import { getSleeveDesign, type SleevePalette } from "@/lib/sleeve";
import { MAX_ATTEMPTS } from "@/types/catalog";

export type CrateSticker = CrateProgressSummary;

export interface CrateProps {
  root: RootChannelItem;
  sticker: CrateSticker;
  isOpen: boolean;
  onOpen: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
  isActive?: boolean;
}

const PALETTE_BG_CLASS: Record<SleevePalette["background"], string> = {
  "label-red": "bg-label-red",
  mustard: "bg-mustard",
  teal: "bg-teal",
  paper: "bg-paper",
  vinyl: "bg-vinyl",
  kraft: "bg-kraft",
};

const PALETTE_ACCENT_BG_CLASS: Record<SleevePalette["accent"], string> = {
  mustard: "bg-mustard",
  "label-red": "bg-label-red",
  teal: "bg-teal",
};

const PALETTE_INK_BG_CLASS: Record<SleevePalette["ink"], string> = {
  paper: "bg-paper",
  ink: "bg-ink",
};

function StatusPill({ sticker }: { sticker: CrateSticker }): JSX.Element | null {
  if (sticker === null) {
    return null;
  }

  if (sticker.kind === "won") {
    return (
      <span className="absolute top-1.5 right-1.5 z-20 inline-flex items-center gap-1 rounded-full border border-stamp-green/45 bg-sheet/95 px-2 py-0.5 font-mono text-[10px] font-medium leading-none text-stamp-green shadow-xs">
        <Check className="h-2.5 w-2.5 shrink-0" strokeWidth={2} aria-hidden="true" />
        <span className="sr-only">, Daily status: </span>
        <span>Sold</span>
      </span>
    );
  }

  if (sticker.kind === "lost") {
    return (
      <span className="absolute top-1.5 right-1.5 z-20 inline-flex items-center gap-1 rounded-full border border-stamp-red/45 bg-sheet/95 px-2 py-0.5 font-mono text-[10px] font-medium leading-none text-stamp-red shadow-xs">
        <X className="h-2.5 w-2.5 shrink-0" strokeWidth={2} aria-hidden="true" />
        <span className="sr-only">, Daily status: </span>
        <span>Missed</span>
      </span>
    );
  }

  return (
    <span className="absolute top-1.5 right-1.5 z-20 inline-flex items-center gap-1 rounded-full border border-mustard/55 bg-sheet/95 px-2 py-0.5 font-mono text-[10px] font-medium leading-none text-ink shadow-xs">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-mustard" />
      <span className="sr-only">, Daily status: </span>
      <span>
        In play {sticker.attempt}/{MAX_ATTEMPTS}
      </span>
    </span>
  );
}

export function Crate({
  root,
  sticker,
  isOpen,
  onOpen,
  buttonRef,
  isActive = false,
}: CrateProps): JSX.Element {
  const design = getSleeveDesign(root.id);
  const stateClass = isOpen
    ? "border-brass/65 ring-1 ring-brass/50 shadow-lg"
    : isActive
      ? "border-ink/30 ring-1 ring-ink/20"
      : "border-ink/15";

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls="crate-browser"
      onClick={onOpen}
      className={`group pressable relative flex h-full w-full flex-col rounded-xl border texture-kraft text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${stateClass}`}
    >
      <div
        aria-hidden="true"
        className="relative mx-2 mt-2 h-11 overflow-hidden rounded-t-md border-x border-t border-ink/15 bg-kraft-dark/65 shadow-inner"
      >
        <span
          className={`absolute inset-x-4 top-1.5 h-12 rounded-t-xs border border-ink/15 shadow-xs transition-transform duration-320 ease-(--ease-out-quart) motion-reduce:transition-none ${
            isOpen ? "-translate-y-3 -rotate-3" : "-rotate-1 group-hover:-translate-y-1.5"
          } ${PALETTE_INK_BG_CLASS[design.palette.ink]}`}
        />
        <span
          className={`absolute inset-x-3 top-2.5 h-12 rounded-t-xs border border-ink/15 shadow-xs transition-transform duration-320 ease-(--ease-out-quart) motion-reduce:transition-none ${
            isOpen ? "-translate-y-2 rotate-2" : "rotate-1 group-hover:-translate-y-1"
          } ${PALETTE_ACCENT_BG_CLASS[design.palette.accent]}`}
        />
        <span
          className={`absolute inset-x-2 top-3.5 flex h-12 items-start justify-between rounded-t-xs border border-ink/15 px-1.5 pt-1 shadow-sm transition-transform duration-320 ease-(--ease-out-quart) motion-reduce:transition-none ${
            isOpen ? "-translate-y-1 rotate-0" : "-rotate-0.5 group-hover:-translate-y-0.5"
          } ${PALETTE_BG_CLASS[design.palette.background]}`}
        >
          <span
            className={`h-0.5 w-5 rounded-xs ${PALETTE_ACCENT_BG_CLASS[design.palette.accent]}`}
          />
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between rounded-b-xl border-t border-ink/15 texture-kraft px-2 pt-1.5 pb-2">
        <div className="rounded-md border border-ink/12 bg-sheet px-2 py-1.5 shadow-xs">
          <div aria-hidden="true" className="font-mono text-[10px] leading-none text-ink-muted">
            {root.indexLabel}
          </div>
          <div className="mt-0.5 font-display text-sm font-medium leading-tight text-ink sm:text-base">
            {root.name}
            <span className="sr-only">, </span>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 font-mono text-[10px] tracking-tight text-ink/85">
          <span>
            {root.trackCount.toLocaleString()}{" "}
            {root.trackCount === 1 ? "record" : "records"}
            <span className="sr-only">, </span>
          </span>
          <span>
            {root.subgenreCount}{" "}
            {root.subgenreCount === 1 ? "subgenre" : "subgenres"}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="mx-auto mt-1.5 h-1 w-8 rounded-full bg-wood-dark/45"
        />
      </div>

      <StatusPill sticker={sticker} />
    </button>
  );
}
