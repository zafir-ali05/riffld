"use client";

import type { JSX, Ref } from "react";
import { Check, X } from "lucide-react";
import { getSleeveDesign, type SleevePalette } from "@/lib/sleeve";
import { MAX_ATTEMPTS } from "@/types/catalog";
import type { RootChannelItem } from "@/components/genre/SubgenreDrawer";

export type CrateSticker =
  | { kind: "in_progress"; attempt: number }
  | { kind: "won" }
  | { kind: "lost" }
  | null;

export interface CrateProps {
  root: RootChannelItem;
  sticker: CrateSticker;
  isOpen: boolean;
  onOpen: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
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

function PriceSticker({ sticker }: { sticker: CrateSticker }): JSX.Element | null {
  if (sticker === null) {
    return null;
  }

  if (sticker.kind === "won") {
    return (
      <span className="absolute top-1.5 right-1.5 z-20 flex h-12 w-12 rotate-6 flex-col items-center justify-center rounded-full border-2 border-ink bg-stamp-green text-center text-paper shadow-sm sm:h-13 sm:w-13">
        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.75} aria-hidden="true" />
        <span className="sr-only">, Daily status: </span>
        <span className="font-label text-[10px] font-bold uppercase leading-none tracking-wide">
          Sold
        </span>
      </span>
    );
  }

  if (sticker.kind === "lost") {
    return (
      <span className="absolute top-1.5 right-1.5 z-20 flex h-12 w-12 -rotate-6 flex-col items-center justify-center rounded-full border-2 border-ink bg-stamp-red text-center text-paper shadow-sm sm:h-13 sm:w-13">
        <X className="h-3.5 w-3.5 shrink-0" strokeWidth={2.75} aria-hidden="true" />
        <span className="sr-only">, Daily status: </span>
        <span className="font-label text-[10px] font-bold uppercase leading-none tracking-tight">
          Missed
        </span>
      </span>
    );
  }

  return (
    <span className="absolute top-1.5 right-1.5 z-20 flex h-12 w-12 rotate-6 flex-col items-center justify-center rounded-full border-2 border-ink bg-mustard text-center text-ink shadow-sm sm:h-13 sm:w-13">
      <span className="sr-only">, Daily status: </span>
      <span className="font-label text-[9px] font-bold uppercase leading-none tracking-tight">
        In play{" "}
      </span>
      <span className="mt-0.5 font-marker text-[11px] leading-none">
        {sticker.attempt}/{MAX_ATTEMPTS}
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
}: CrateProps): JSX.Element {
  const design = getSleeveDesign(root.id);

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls="crate-browser"
      onClick={onOpen}
      className={`group pressable relative flex h-full w-full flex-col rounded-xl border-2 border-ink texture-kraft text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper ${
        isOpen
          ? "scale-102 ring-2 ring-mustard drop-shadow-2xl drop-shadow-vinyl/60"
          : ""
      }`}
    >
      <div
        aria-hidden="true"
        className="relative mx-2 mt-2 h-14 overflow-visible rounded-t-md border-x-2 border-t-2 border-ink bg-kraft-dark"
      >
        <span
          className={`absolute inset-x-4 top-1 h-16 -rotate-2 rounded-t-xs border-2 border-ink transition-transform duration-(--duration-standard) ease-groove group-hover:-translate-y-3 ${PALETTE_INK_BG_CLASS[design.palette.ink]}`}
        />
        <span
          className={`absolute inset-x-3 top-2.5 h-16 rotate-1 rounded-t-xs border-2 border-ink transition-transform duration-(--duration-standard) ease-groove group-hover:-translate-y-2 ${PALETTE_ACCENT_BG_CLASS[design.palette.accent]}`}
        />
        <span
          className={`absolute inset-x-2 top-4 flex h-16 items-start justify-between rounded-t-xs border-2 border-ink px-1.5 pt-1 -rotate-1 transition-transform duration-(--duration-standard) ease-groove group-hover:-translate-y-1 ${PALETTE_BG_CLASS[design.palette.background]}`}
        >
          <span
            className={`h-1 w-6 rounded-xs ${PALETTE_ACCENT_BG_CLASS[design.palette.accent]}`}
          />
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between rounded-b-lg border-t-2 border-ink texture-kraft px-2.5 pt-2 pb-2.5">
        <div className="-mt-2 rounded-md border-2 border-ink texture-paper px-2.5 py-2 shadow-sm">
          <div className="font-marker text-sm leading-tight text-ink sm:text-base">
            {root.name}
            <span className="sr-only">, </span>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 font-label text-xs font-semibold uppercase tracking-wide text-ink">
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
          className="mx-auto mt-2 h-1.5 w-10 rounded-full border border-ink/70 bg-wood-dark/85"
        />
      </div>

      <PriceSticker sticker={sticker} />
    </button>
  );
}
