"use client";

import type { JSX } from "react";
import { Crate } from "@/components/genre/Crate";
import { getRootProgressSummary, type RootChannelItem } from "@/lib/crate-progress";
import { getStaggerDelayMs } from "@/lib/motion";
import type { DailyRoundProgress } from "@/types/catalog";

export interface CrateGridProps {
  visibleRoots: readonly RootChannelItem[];
  activeRootId: string | null;
  activeRootFromChannel: string | null;
  isDrawerOpen: boolean;
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>;
  onToggleCrate: (rootId: string) => void;
  setCrateButtonRef: (rootId: string, el: HTMLButtonElement | null) => void;
}

export function CrateGrid({
  visibleRoots,
  activeRootId,
  activeRootFromChannel,
  isDrawerOpen,
  progressByChannel,
  onToggleCrate,
  setCrateButtonRef,
}: CrateGridProps): JSX.Element {
  if (visibleRoots.length === 0) {
    return (
      <p className="mt-4 rounded-xl border border-ink/15 bg-paper-dark/45 p-4 text-center font-mono text-xs text-ink-muted">
        No daily crates available yet.
      </p>
    );
  }

  return (
    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {visibleRoots.map((root, index) => {
        const isOpen = activeRootId === root.id;
        return (
          <div
            key={root.id}
            style={{
              animationDelay: `${getStaggerDelayMs(index, 24, 168)}ms`,
              animationDuration: "280ms",
            }}
            className={`animate-rise-in motion-reduce:animate-none ${isOpen ? "relative z-10" : ""}`}
          >
            <div
              className={`h-full transition-[opacity,transform] duration-250 ease-(--ease-out-quart) motion-reduce:transition-none ${
                isDrawerOpen && !isOpen ? "scale-[0.985] opacity-70" : "scale-100 opacity-100"
              }`}
            >
              <Crate
                root={root}
                sticker={getRootProgressSummary(root, progressByChannel)}
                isOpen={isOpen}
                isActive={activeRootFromChannel === root.id}
                onOpen={() => onToggleCrate(root.id)}
                buttonRef={(el) => setCrateButtonRef(root.id, el)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
