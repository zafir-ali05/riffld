"use client";

import { useEffect, useRef, useState, type CSSProperties, type JSX, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { X } from "lucide-react";
import { CollectionShelf } from "@/components/ui/CollectionShelf";
import { LinerNotes } from "@/components/ui/LinerNotes";
import { MemberCard } from "@/components/ui/MemberCard";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { usePresence } from "@/hooks/usePresence";
import { PANEL_ENTER_MS, PANEL_EXIT_MS, type PresencePhase } from "@/lib/motion";
import type { LocalGenreStats } from "@/types/catalog";

export type CounterTab = "shelf" | "card" | "notes";
type MemberCardTab = "all" | "daily";

export interface CounterFolioProps {
  activeTab: CounterTab | null;
  onSelectTab: (tab: CounterTab) => void;
  onClose: () => void;
  isAllScope: boolean;
  activeScopeLabel: string;
  dailyCardStats: LocalGenreStats;
  practiceAllStats: LocalGenreStats;
}

const FOLIO_TABS = [
  { id: "shelf", label: "Shelf", title: "Collection shelf" },
  { id: "card", label: "Card", title: "Member card" },
  { id: "notes", label: "Notes", title: "Liner notes" },
] as const;
const CARD_TABS = [
  { id: "all", label: "All Genres" },
  { id: "daily", label: "Daily Crates" },
] as const;
const CARD_ORDER: readonly MemberCardTab[] = ["all", "daily"];
const TAB_ORDER: readonly CounterTab[] = ["shelf", "card", "notes"];
const FOCUSABLE =
  'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function handleTabArrowKey<T extends string>(
  event: ReactKeyboardEvent<HTMLDivElement>,
  order: readonly T[],
  currentIndex: number,
  onSelect: (tab: T) => void,
  refs: Partial<Record<T, HTMLButtonElement | null>>,
): void {
  const nextIdx =
    event.key === "ArrowRight" ? (currentIndex + 1) % order.length
      : event.key === "ArrowLeft" ? (currentIndex + order.length - 1) % order.length
      : event.key === "Home" ? 0
      : event.key === "End" ? order.length - 1 : -1;
  const nextTab = nextIdx >= 0 ? order[nextIdx] : undefined;
  if (nextTab === undefined) return;
  event.preventDefault();
  onSelect(nextTab);
  refs[nextTab]?.focus();
}

function getPanelStyle(phase: PresencePhase): CSSProperties {
  const isShown = phase === "open";
  return {
    transformOrigin: "top center",
    opacity: isShown ? 1 : 0,
    transform: isShown
      ? "perspective(1200px) translate3d(0, 0, 0) scale(1) rotateX(0deg)"
      : "perspective(1200px) translate3d(0, -14px, 0) scale(0.975) rotateX(-4deg)",
    transition: phase === "exiting"
      ? `transform ${PANEL_EXIT_MS}ms var(--ease-in-quad), opacity ${PANEL_EXIT_MS}ms var(--ease-in-quad)`
      : `transform ${PANEL_ENTER_MS}ms var(--ease-out-quart), opacity ${PANEL_ENTER_MS}ms var(--ease-out-quart)`,
  };
}

export function CounterFolio({
  activeTab, onSelectTab, onClose, isAllScope, activeScopeLabel, dailyCardStats, practiceAllStats,
}: CounterFolioProps): JSX.Element | null {
  const isOpen = activeTab !== null;
  const { isMounted, phase } = usePresence(isOpen, PANEL_EXIT_MS);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayedTab, setDisplayedTab] = useState<CounterTab>(activeTab ?? "shelf");
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);
  const [syncedTab, setSyncedTab] = useState<CounterTab | null>(activeTab);
  const [cardTab, setCardTab] = useState<MemberCardTab>("all");
  const [contentHeight, setContentHeight] = useState<number | null>(null);

  if (activeTab !== syncedTab) {
    setSyncedTab(activeTab);
    if (activeTab !== null) {
      const prevIdx = syncedTab !== null ? TAB_ORDER.indexOf(syncedTab) : -1;
      const nextIdx = TAB_ORDER.indexOf(activeTab);
      setSlideDir(prevIdx === -1 ? 0 : nextIdx > prevIdx ? 1 : nextIdx < prevIdx ? -1 : 0);
      setDisplayedTab(activeTab);
    }
  }

  const folioRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<CounterTab, HTMLButtonElement | null>>>({});
  const cardTabButtonRefs = useRef<Partial<Record<MemberCardTab, HTMLButtonElement | null>>>({});
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || !isMounted || typeof document === "undefined") return;
    const previousFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const folioNode = folioRef.current;
    if (folioNode !== null) (folioNode.querySelectorAll<HTMLElement>(FOCUSABLE)[0] ?? folioNode).focus();

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onCloseRef.current(); return; }
      if (event.key !== "Tab" || folioRef.current === null) return;
      const nodes = Array.from(folioRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (first === undefined || last === undefined) { event.preventDefault(); return; }
      const active = document.activeElement;
      if (!folioRef.current.contains(active)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && active === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => { document.removeEventListener("keydown", handleKeyDown); previousFocused?.focus(); };
  }, [isOpen, isMounted]);

  useEffect(() => {
    if (!isMounted || prefersReducedMotion || typeof ResizeObserver === "undefined") {
      setContentHeight(null);
      return;
    }
    const node = measureRef.current;
    if (node === null) return;
    const updateHeight = (): void => setContentHeight(node.offsetHeight);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(node);
    return () => observer.disconnect();
  }, [isMounted, prefersReducedMotion, displayedTab, cardTab]);

  if (!isMounted) return null;

  const tabIndex = TAB_ORDER.indexOf(displayedTab);
  const activeMeta = FOLIO_TABS[tabIndex] ?? FOLIO_TABS[0];
  const backdropStyle: CSSProperties = {
    opacity: phase === "open" ? 1 : 0,
    transition: phase === "exiting" ? `opacity ${PANEL_EXIT_MS}ms var(--ease-in-quad)` : "opacity 320ms var(--ease-out-quart)",
  };
  const slideClass =
    slideDir > 0 ? "animate-panel-glide-right motion-reduce:animate-none"
      : slideDir < 0 ? "animate-panel-glide-left motion-reduce:animate-none" : "";

  return (
    <div
      aria-hidden={!isOpen}
      onMouseDown={(e) => { if (isOpen && (e.target === e.currentTarget || e.target === backdropRef.current)) onClose(); }}
      className={`fixed inset-0 z-40 flex items-start justify-center overflow-y-auto px-4 pt-16 pb-6 sm:pt-18 ${isOpen ? "" : "pointer-events-none"}`}
    >
      <div ref={backdropRef} aria-hidden="true" style={backdropStyle} className="fixed inset-0 bg-shadow/72 backdrop-blur-[3px] motion-reduce:transition-none" />
      <div ref={folioRef} role="dialog" aria-modal="true" aria-labelledby="riffld-folio-title" tabIndex={-1} style={getPanelStyle(phase)} className="surface-sheet relative z-10 w-full max-w-lg max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-2xl p-5 text-ink shadow-xl focus:outline-none motion-reduce:transition-none sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="riffld-folio-title" className="sr-only">{activeMeta.title}</h2>
          <div role="tablist" aria-label="Shop counter sections" onKeyDown={(e) => handleTabArrowKey(e, TAB_ORDER, tabIndex, onSelectTab, tabButtonRefs.current)} className="relative grid flex-1 grid-cols-3 rounded-lg border border-ink/12 bg-paper-dark/80 p-1">
            <span aria-hidden="true" style={{ transform: `translateX(${tabIndex * 100}%)` }} className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md border border-brass/35 bg-sheet shadow-xs transition-transform duration-300 ease-(--ease-out-quart) motion-reduce:transition-none" />
            {FOLIO_TABS.map(({ id, label }) => {
              const isSelected = displayedTab === id;
              return (
                <button key={id} ref={(el) => { tabButtonRefs.current[id] = el; }} id={`riffld-folio-tab-${id}`} type="button" role="tab" tabIndex={isSelected ? 0 : -1} aria-selected={isSelected} aria-controls={`riffld-folio-panel-${id}`} onClick={() => onSelectTab(id)} className={`relative z-10 rounded-md px-3 py-1.5 font-label text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${isSelected ? "text-ink" : "text-ink-muted hover:text-ink"}`}>{label}</button>
              );
            })}
          </div>
          <button type="button" onClick={onClose} aria-label="Close panel" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink/15 bg-paper-dark/50 text-ink-muted transition-colors hover:border-ink/25 hover:bg-paper-dark hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div style={{ height: contentHeight !== null ? `${contentHeight}px` : "auto" }} className="overflow-hidden transition-[height] duration-300 ease-(--ease-out-quart) motion-reduce:transition-none">
          <div ref={measureRef} className="flow-root">
            <div key={displayedTab} role="tabpanel" id={`riffld-folio-panel-${displayedTab}`} aria-labelledby={`riffld-folio-tab-${displayedTab}`} className={slideClass}>
              {displayedTab === "shelf" ? <CollectionShelf /> : displayedTab === "notes" ? <LinerNotes /> : (
                <div className="mt-4 space-y-4">
                  {isAllScope ? (
                    <>
                      <div role="tablist" aria-label="Member card scope" onKeyDown={(e) => handleTabArrowKey(e, CARD_ORDER, CARD_ORDER.indexOf(cardTab), setCardTab, cardTabButtonRefs.current)} className="relative grid grid-cols-2 rounded-lg border border-ink/12 bg-paper-dark/65 p-1">
                        <span aria-hidden="true" style={{ transform: `translateX(${cardTab === "daily" ? 100 : 0}%)` }} className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-md border border-brass/35 bg-sheet shadow-xs transition-transform duration-300 ease-(--ease-out-quart) motion-reduce:transition-none" />
                        {CARD_TABS.map(({ id, label }) => (
                          <button key={id} ref={(el) => { cardTabButtonRefs.current[id] = el; }} id={`riffld-card-tab-${id}`} type="button" role="tab" tabIndex={cardTab === id ? 0 : -1} aria-selected={cardTab === id} aria-controls={`riffld-card-panel-${id}`} onClick={() => setCardTab(id)} className={`relative z-10 rounded-md px-3 py-1.5 font-label text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${cardTab === id ? "text-ink" : "text-ink-muted hover:text-ink"}`}>{label}</button>
                        ))}
                      </div>
                      <div role="tabpanel" id={`riffld-card-panel-${cardTab}`} aria-labelledby={`riffld-card-tab-${cardTab}`}>
                        <MemberCard stats={cardTab === "all" ? practiceAllStats : dailyCardStats} scopeLabel={cardTab === "all" ? "All Genres" : "Daily Crates"} />
                      </div>
                    </>
                  ) : <MemberCard stats={dailyCardStats} scopeLabel={activeScopeLabel} />}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
