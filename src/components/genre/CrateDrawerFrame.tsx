"use client";

import type { JSX, RefObject } from "react";
import type { CrateFilter } from "@/components/genre/GenrePicker";
import { SubgenreDrawer } from "@/components/genre/SubgenreDrawer";
import type { RootChannelItem } from "@/lib/crate-progress";
import type { DailyRoundProgress } from "@/types/catalog";

export interface CrateDrawerFrameProps {
  isDrawerOpen: boolean;
  isExpanded: boolean;
  browserRef: RefObject<HTMLDivElement | null>;
  displayedRoot: RootChannelItem;
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>;
  onClose: () => void;
  filter: CrateFilter;
  activeChannelId?: string;
  slideDir: -1 | 0 | 1;
}

export function CrateDrawerFrame({
  isDrawerOpen,
  isExpanded,
  browserRef,
  displayedRoot,
  progressByChannel,
  onClose,
  filter,
  activeChannelId,
  slideDir,
}: CrateDrawerFrameProps): JSX.Element {
  return (
    <div
      aria-hidden={!isDrawerOpen}
      inert={!isDrawerOpen}
      className={`grid min-w-0 transition-[grid-template-rows,opacity,margin-top] duration-320 ease-(--ease-out-quart) motion-reduce:transition-none ${
        isExpanded
          ? "mt-3.5 grid-rows-[1fr] opacity-100"
          : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="min-h-0 min-w-0 overflow-hidden">
        <div ref={browserRef} tabIndex={-1} className="min-w-0 focus:outline-none">
          <SubgenreDrawer
            rootGenre={displayedRoot}
            progressByChannel={progressByChannel}
            onClose={onClose}
            filter={filter}
            activeChannelId={activeChannelId}
            slideDir={slideDir}
          />
        </div>
      </div>
    </div>
  );
}
