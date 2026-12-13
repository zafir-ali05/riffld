"use client";

import { useEffect, useRef, useState, type JSX, type MouseEvent } from "react";
import { useSequence } from "@/hooks/useSequence";
import { MOTION_MS, type SequenceStep } from "@/lib/motion";
import { TONEARM_REST_DEG } from "@/lib/record-shop";
import { getSleeveDesign } from "@/lib/sleeve";
import type { Track } from "@/types/catalog";
import { RecordSleeve } from "@/components/game/RecordSleeve";
import { Stamp } from "@/components/ui/FeedbackBadge";

type WinStep = "lift" | "sleeve" | "turn";
type LossStep = "coast" | "reveal";
type FinaleStep = WinStep | LossStep;

const LIFT_MS = 450;
const SLEEVE_MS = 650;
const TURN_MS = MOTION_MS.cinematic - LIFT_MS - SLEEVE_MS;
const COAST_MS = 600;
const REVEAL_MS = 600;

export const WIN_STEPS: readonly SequenceStep<WinStep>[] = [
  { id: "lift", durationMs: LIFT_MS },
  { id: "sleeve", durationMs: SLEEVE_MS },
  { id: "turn", durationMs: TURN_MS },
];

export const LOSS_STEPS: readonly SequenceStep<LossStep>[] = [
  { id: "coast", durationMs: COAST_MS },
  { id: "reveal", durationMs: REVEAL_MS },
];

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);

export interface RoundFinaleProps {
  status: "won" | "lost";
  answer: Track;
  onComplete: () => void;
}

function FinaleDiscSvg(): JSX.Element {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="h-full w-full drop-shadow-xl">
      <circle cx="100" cy="100" r="96" strokeWidth="2.5" className="fill-vinyl stroke-ink" />
      <circle cx="100" cy="100" r="82" fill="none" strokeWidth="1.2" className="stroke-vinyl-groove" />
      <circle cx="100" cy="100" r="68" fill="none" strokeWidth="1.2" className="stroke-vinyl-groove" />
      <circle cx="100" cy="100" r="54" fill="none" strokeWidth="1.2" className="stroke-vinyl-groove" />
      <circle cx="100" cy="100" r="42" fill="none" strokeWidth="1" className="stroke-paper/20" />
      <circle cx="100" cy="100" r="34" strokeWidth="1.5" className="fill-label-red stroke-ink" />
      <circle cx="100" cy="100" r="30" fill="none" strokeWidth="0.6" className="stroke-paper/45" />
      <text x="100" y="88" textAnchor="middle" className="fill-paper font-display text-[10px] tracking-wider">RIFFLD</text>
      <text x="100" y="118" textAnchor="middle" className="fill-paper/90 font-mono text-[6px] font-bold tracking-widest">33 1/3</text>
      <circle cx="100" cy="100" r="4" strokeWidth="1" className="fill-paper stroke-ink" />
      <circle cx="100" cy="100" r="1.5" className="fill-ink" />
    </svg>
  );
}

export function RoundFinale({ status, answer, onComplete }: RoundFinaleProps): JSX.Element {
  const steps: readonly SequenceStep<FinaleStep>[] = status === "won" ? WIN_STEPS : LOSS_STEPS;
  const { step, skip } = useSequence(steps, true);
  const [hasEntered, setHasEntered] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);

  const completeOnce = (): void => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  const handleSkip = (event?: MouseEvent<HTMLElement>): void => {
    event?.stopPropagation();
    skip();
    completeOnce();
  };

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setHasEntered(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (step === "done") completeOnce();
  }, [step]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (MODIFIER_KEYS.has(event.key)) return;
      if (event.code === "Space" || event.key === "Enter" || event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
      skip();
      completeOnce();
    };
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, []);

  const design = getSleeveDesign(answer.id);
  const isWin = status === "won";
  const isWinLift = isWin && step === "lift";
  const isWinSleeve = isWin && step === "sleeve";
  const isWinTurn = isWin && (step === "turn" || step === "done");
  const isLossReveal = !isWin && (step === "reveal" || step === "done");

  const winSleeveTransform = isWinTurn
    ? "perspective(1000px) rotateY(0deg) translate3d(0px, 0px, 0px) scale(1)"
    : isWinSleeve
      ? "perspective(1000px) rotateY(-28deg) translate3d(0px, 0px, 0px) scale(0.95)"
      : "perspective(1000px) rotateY(-42deg) translate3d(-32px, 12px, 0px) scale(0.9)";

  const winDiscTransform = isWinSleeve || isWinTurn
    ? "translate3d(28px, 0px, 0px) scale(0.86) rotate(8deg)"
    : hasEntered
      ? "translate3d(14px, -30px, 0px) scale(1) rotate(-12deg)"
      : "translate3d(0px, 24px, 0px) scale(0.88) rotate(0deg)";

  const announcement = isWin ? `Sold! ${answer.title} by ${answer.artist}` : `Missed it. ${answer.title} by ${answer.artist}`;

  return (
    <div onClick={handleSkip} className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-x-hidden bg-vinyl/85 p-4 text-paper select-none">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 ambient-lamp opacity-90" />
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</p>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <div className="relative flex h-64 w-full items-center justify-center sm:h-72">
          {isWin ? (
            <>
              <div aria-hidden="true" className={`pointer-events-none absolute bottom-3 h-36 w-36 rounded-full border-2 border-ink bg-wood-dark shadow-inner transition-opacity duration-(--duration-standard) ease-groove ${isWinLift ? "opacity-90" : "opacity-0"}`} />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute h-40 w-40 transition-[transform,opacity] ${isWinTurn || isWinSleeve ? "opacity-0" : "opacity-100"}`}
                style={{ transform: winDiscTransform, transitionDuration: `${isWinSleeve ? SLEEVE_MS : LIFT_MS}ms`, transitionTimingFunction: "var(--ease-groove)" }}
              >
                <FinaleDiscSvg />
              </div>
              <div
                className={`relative transition-[transform,opacity] ${isWinSleeve || isWinTurn ? "opacity-100" : "opacity-0"}`}
                style={{ transform: winSleeveTransform, transitionDuration: `${isWinTurn ? TURN_MS : SLEEVE_MS}ms`, transitionTimingFunction: isWinTurn ? "var(--ease-settle)" : "var(--ease-groove)" }}
              >
                <RecordSleeve title={answer.title} artist={answer.artist} design={design} size="lg" />
                {isWinTurn && (
                  <div className="pointer-events-none absolute -top-3 -right-2 z-20 rounded-sm bg-paper shadow-md">
                    <Stamp feedback="correct" size="lg" />
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-ink texture-wood shadow-xl transition-[transform,opacity] ${isLossReveal ? "scale-90 -translate-y-4 opacity-25" : "scale-100 translate-y-0 opacity-100"}`}
                style={{ transitionDuration: `${REVEAL_MS}ms`, transitionTimingFunction: "var(--ease-groove)" }}
              >
                <div
                  className="h-36 w-36 transition-[transform,opacity,filter]"
                  style={{ transform: hasEntered ? "rotate(28deg)" : "rotate(0deg)", opacity: hasEntered ? 0.72 : 1, filter: hasEntered ? "brightness(0.75)" : "brightness(1)", transitionDuration: `${COAST_MS}ms`, transitionTimingFunction: "var(--ease-groove)" }}
                >
                  <FinaleDiscSvg />
                </div>
                <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
                  <circle cx="91" cy="68" r="3" className="fill-wood-dark stroke-ink" strokeWidth="1" />
                  <circle cx="84" cy="22" r="5" className="fill-kraft stroke-ink" strokeWidth="1.5" />
                  <g style={{ transformOrigin: "84px 22px", transformBox: "view-box", transform: `rotate(${hasEntered ? TONEARM_REST_DEG : 14}deg)`, transition: `transform ${COAST_MS}ms var(--ease-settle)` }}>
                    <line x1="84" y1="22" x2="64" y2="74" strokeWidth="3" strokeLinecap="round" className="stroke-ink" />
                    <line x1="84" y1="22" x2="64" y2="74" strokeWidth="1.5" strokeLinecap="round" className="stroke-paper" />
                    <rect x="59" y="70" width="7" height="10" rx="1" className="fill-wood-dark stroke-ink" strokeWidth="1" />
                  </g>
                </svg>
              </div>
              <div
                className="relative z-10 transition-[transform,opacity]"
                style={{ opacity: isLossReveal ? 1 : 0, transform: isLossReveal ? "translate3d(0px, 0px, 0px) scale(1)" : "translate3d(0px, 32px, 0px) scale(0.94)", transitionDuration: `${REVEAL_MS}ms`, transitionTimingFunction: "var(--ease-groove)" }}
              >
                <RecordSleeve title={answer.title} artist={answer.artist} design={design} size="lg" />
              </div>
            </>
          )}
        </div>

        <div className={`mt-4 w-full max-w-xs space-y-1 transition-[transform,opacity] duration-(--duration-standard) ease-groove ${isWinTurn || isLossReveal ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
          <div className="font-display text-3xl leading-none text-paper">{isWin ? "Sold!" : "Missed it"}</div>
          <div className="truncate font-display text-lg text-mustard">{answer.title}</div>
          <div className="truncate font-label text-xs font-semibold uppercase tracking-wider text-paper/80">{answer.artist}</div>
        </div>

        <button type="button" onClick={handleSkip} className="mt-6 rounded-md px-3 py-1.5 font-mono text-xs tracking-wide text-paper/75 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper">
          Tap or press any key
        </button>
      </div>
    </div>
  );
}
