"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { X } from "lucide-react";
import { usePresence } from "@/hooks/usePresence";
import {
  PANEL_ENTER_MS,
  PANEL_EXIT_MS,
  type PresencePhase,
} from "@/lib/motion";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  headerText?: string;
  maxWidthClass?: string;
  variant?: "dialog" | "drawer";
  children: ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const DRAWER_ENTER_MS = 360;

function getSurfaceStyle(
  variant: "dialog" | "drawer",
  phase: PresencePhase,
): CSSProperties {
  const enterMs = variant === "drawer" ? DRAWER_ENTER_MS : PANEL_ENTER_MS;

  if (phase === "open") {
    return {
      opacity: 1,
      transform: "translate3d(0, 0, 0) scale(1)",
      transition: `transform ${enterMs}ms var(--ease-out-quart), opacity ${enterMs}ms var(--ease-out-quart)`,
    };
  }

  if (phase === "exiting") {
    const exitTransform =
      variant === "drawer"
        ? "translate3d(0, 18px, 0) scale(0.985)"
        : "translate3d(0, 8px, 0) scale(0.975)";
    return {
      opacity: 0,
      transform: exitTransform,
      transition: `transform ${PANEL_EXIT_MS}ms var(--ease-in-quad), opacity ${PANEL_EXIT_MS}ms var(--ease-in-quad)`,
    };
  }

  const enterTransform =
    variant === "drawer"
      ? "translate3d(0, 28px, 0) scale(0.98)"
      : "translate3d(0, 12px, 0) scale(0.965)";
  return {
    opacity: 0,
    transform: enterTransform,
    transition: `transform ${enterMs}ms var(--ease-out-quart), opacity ${enterMs}ms var(--ease-out-quart)`,
  };
}

export function Modal({
  isOpen,
  onClose,
  titleId,
  headerText,
  maxWidthClass = "max-w-2xl",
  variant = "dialog",
  children,
}: ModalProps) {
  const { isMounted, phase } = usePresence(isOpen, PANEL_EXIT_MS);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || !isMounted || typeof document === "undefined") {
      return;
    }

    const previousFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const dialogNode = dialogRef.current;
    if (dialogNode !== null) {
      const focusable = dialogNode.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      const firstTarget = focusable[0] ?? dialogNode;
      firstTarget.focus();
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || dialogRef.current === null) {
        return;
      }

      const nodes = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (first === undefined || last === undefined) {
        event.preventDefault();
        return;
      }

      const active = document.activeElement;
      if (!dialogRef.current.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocused?.focus();
    };
  }, [isOpen, isMounted]);

  if (!isMounted) {
    return null;
  }

  const backdropStyle: CSSProperties = {
    opacity: phase === "open" ? 1 : 0,
    transition:
      phase === "exiting"
        ? `opacity ${PANEL_EXIT_MS}ms var(--ease-in-quad)`
        : "opacity 320ms var(--ease-out-quart)",
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        isOpen ? "" : "pointer-events-none"
      }`}
    >
      <div
        aria-hidden="true"
        style={backdropStyle}
        onMouseDown={() => {
          if (isOpen) {
            onClose();
          }
        }}
        className="fixed inset-0 bg-shadow/72 backdrop-blur-[3px] motion-reduce:transition-none"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={getSurfaceStyle(variant, phase)}
        className={`surface-sheet relative z-10 w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-2xl p-5 text-ink shadow-xl focus:outline-none motion-reduce:transition-none sm:p-6`}
      >
        <div className="flex items-center justify-between gap-4">
          <div id={titleId} className="truncate font-display text-lg text-ink">
            {headerText}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink/15 bg-paper-dark/50 text-ink-muted transition-colors hover:border-ink/25 hover:bg-paper-dark hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
