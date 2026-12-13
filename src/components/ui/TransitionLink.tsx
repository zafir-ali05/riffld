"use client";

import {
  useEffect,
  useRef,
  type JSX,
  type MouseEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface TransitionLinkProps {
  href: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}

export interface ViewTransitionLike {
  ready?: Promise<unknown>;
  finished?: Promise<unknown>;
  updateCallbackDone?: Promise<unknown>;
}

export interface DocumentWithViewTransition {
  startViewTransition?: (
    callback: () => Promise<void> | void,
  ) => ViewTransitionLike | undefined;
}

export interface TransitionClickEvent {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
  preventDefault: () => void;
}

const NAVIGATION_SETTLE_TIMEOUT_MS = 1200;

function hasStartViewTransition(
  doc: DocumentWithViewTransition,
): doc is DocumentWithViewTransition & {
  startViewTransition: (
    callback: () => Promise<void> | void,
  ) => ViewTransitionLike | undefined;
} {
  return (
    "startViewTransition" in doc && typeof doc.startViewTransition === "function"
  );
}

export function isUnmodifiedLeftClick(event: TransitionClickEvent): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !event.defaultPrevented
  );
}

export function runViewTransitionClick(options: {
  event: TransitionClickEvent;
  href: string;
  prefersReducedMotion: boolean;
  navigate: (href: string) => void;
  doc: DocumentWithViewTransition | undefined;
  waitForNavigation?: () => Promise<void>;
}): boolean {
  const {
    event,
    href,
    prefersReducedMotion,
    navigate,
    doc,
    waitForNavigation,
  } = options;

  if (
    prefersReducedMotion ||
    !isUnmodifiedLeftClick(event) ||
    doc === undefined ||
    !hasStartViewTransition(doc)
  ) {
    return false;
  }

  event.preventDefault();

  let navigated = false;
  try {
    const transition = doc.startViewTransition(() => {
      navigated = true;
      navigate(href);
      return waitForNavigation?.();
    });
    transition?.ready?.catch(() => {});
    transition?.finished?.catch(() => {});
    transition?.updateCallbackDone?.catch(() => {});
  } catch {
    if (!navigated) {
      navigate(href);
    }
  }

  return true;
}

export function TransitionLink({
  href,
  className,
  ariaLabel,
  children,
}: TransitionLinkProps): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();
  const pendingResolveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      pendingResolveRef.current?.();
      pendingResolveRef.current = null;
    };
  }, [pathname]);

  const waitForRouteCommit = (): Promise<void> => {
    if (typeof window === "undefined") {
      return Promise.resolve();
    }
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (href === currentUrl) {
      return Promise.resolve();
    }

    pendingResolveRef.current?.();
    return new Promise<void>((resolve) => {
      let timer = 0;
      const finish = (): void => {
        window.clearTimeout(timer);
        if (pendingResolveRef.current === finish) {
          pendingResolveRef.current = null;
        }
        resolve();
      };
      timer = window.setTimeout(finish, NAVIGATION_SETTLE_TIMEOUT_MS);
      pendingResolveRef.current = finish;
    });
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    runViewTransitionClick({
      event,
      href,
      prefersReducedMotion,
      navigate: (targetHref) => router.push(targetHref),
      doc: typeof document === "undefined" ? undefined : document,
      waitForNavigation: waitForRouteCommit,
    });
  };

  return (
    <Link
      href={href}
      className={className}
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {children}
    </Link>
  );
}
