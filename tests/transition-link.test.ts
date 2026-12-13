import { describe, expect, it, vi } from "vitest";
import {
  isUnmodifiedLeftClick,
  runViewTransitionClick,
  type DocumentWithViewTransition,
  type TransitionClickEvent,
} from "@/components/ui/TransitionLink";

function makeClickEvent(
  overrides: Partial<TransitionClickEvent> = {},
): TransitionClickEvent {
  return {
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
    preventDefault: vi.fn(),
    ...overrides,
  };
}

describe("isUnmodifiedLeftClick", () => {
  it("accepts a plain primary mouse click", () => {
    expect(isUnmodifiedLeftClick(makeClickEvent())).toBe(true);
  });

  it("rejects non-left clicks, modifier keys, and already-prevented events", () => {
    expect(isUnmodifiedLeftClick(makeClickEvent({ button: 1 }))).toBe(false);
    expect(isUnmodifiedLeftClick(makeClickEvent({ button: 2 }))).toBe(false);
    expect(isUnmodifiedLeftClick(makeClickEvent({ metaKey: true }))).toBe(false);
    expect(isUnmodifiedLeftClick(makeClickEvent({ ctrlKey: true }))).toBe(false);
    expect(isUnmodifiedLeftClick(makeClickEvent({ shiftKey: true }))).toBe(false);
    expect(isUnmodifiedLeftClick(makeClickEvent({ altKey: true }))).toBe(false);
    expect(
      isUnmodifiedLeftClick(makeClickEvent({ defaultPrevented: true })),
    ).toBe(false);
  });
});

describe("runViewTransitionClick", () => {
  it("prevents default and navigates inside document.startViewTransition when supported", () => {
    const event = makeClickEvent();
    const navigate = vi.fn();
    let boundToDoc = false;

    const doc: DocumentWithViewTransition = {
      startViewTransition(this: unknown, callback: () => void) {
        boundToDoc = this === doc;
        callback();
        return {
          ready: Promise.resolve(),
          finished: Promise.resolve(),
          updateCallbackDone: Promise.resolve(),
        };
      },
    };

    const handled = runViewTransitionClick({
      event,
      href: "/play/pop",
      prefersReducedMotion: false,
      navigate,
      doc,
    });

    expect(handled).toBe(true);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith("/play/pop");
    expect(boundToDoc).toBe(true);
  });

  it("falls through to default link behavior when reduced motion is enabled", () => {
    const event = makeClickEvent();
    const navigate = vi.fn();
    const startViewTransition = vi.fn();

    const doc: DocumentWithViewTransition = {
      startViewTransition,
    };

    const handled = runViewTransitionClick({
      event,
      href: "/play/pop",
      prefersReducedMotion: true,
      navigate,
      doc,
    });

    expect(handled).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(startViewTransition).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("falls through to default link behavior on Cmd-click or right-click", () => {
    const navigate = vi.fn();
    const startViewTransition = vi.fn();
    const doc: DocumentWithViewTransition = {
      startViewTransition,
    };

    for (const overrides of [{ metaKey: true }, { button: 2 }, { button: 1 }]) {
      const event = makeClickEvent(overrides);
      const handled = runViewTransitionClick({
        event,
        href: "/play/pop",
        prefersReducedMotion: false,
        navigate,
        doc,
      });

      expect(handled).toBe(false);
      expect(event.preventDefault).not.toHaveBeenCalled();
    }

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("falls through when document or startViewTransition is unavailable", () => {
    const eventA = makeClickEvent();
    const eventB = makeClickEvent();
    const navigate = vi.fn();

    expect(
      runViewTransitionClick({
        event: eventA,
        href: "/play/pop",
        prefersReducedMotion: false,
        navigate,
        doc: undefined,
      }),
    ).toBe(false);

    expect(
      runViewTransitionClick({
        event: eventB,
        href: "/play/pop",
        prefersReducedMotion: false,
        navigate,
        doc: {},
      }),
    ).toBe(false);

    expect(eventA.preventDefault).not.toHaveBeenCalled();
    expect(eventB.preventDefault).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("swallows rejected transition promises without throwing", async () => {
    const event = makeClickEvent();
    const navigate = vi.fn();

    const doc: DocumentWithViewTransition = {
      startViewTransition(callback: () => void) {
        callback();
        return {
          ready: Promise.reject(new Error("Transition skipped")),
          finished: Promise.reject(new Error("Transition aborted")),
          updateCallbackDone: Promise.reject(new Error("Update failed")),
        };
      },
    };

    const handled = runViewTransitionClick({
      event,
      href: "/daily/pop",
      prefersReducedMotion: false,
      navigate,
      doc,
    });

    await Promise.resolve();
    expect(handled).toBe(true);
    expect(navigate).toHaveBeenCalledWith("/daily/pop");
  });

  it("falls back to direct navigation if startViewTransition throws synchronously", () => {
    const event = makeClickEvent();
    const navigate = vi.fn();

    const doc: DocumentWithViewTransition = {
      startViewTransition() {
        throw new Error("InvalidStateError");
      },
    };

    const handled = runViewTransitionClick({
      event,
      href: "/play/pop",
      prefersReducedMotion: false,
      navigate,
      doc,
    });

    expect(handled).toBe(true);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith("/play/pop");
  });

  it("awaits waitForNavigation inside the view transition update callback when provided", async () => {
    const event = makeClickEvent();
    const navigate = vi.fn();
    let resolveCommit: (() => void) | undefined;
    let callbackPromise: Promise<void> | void = undefined;

    const doc: DocumentWithViewTransition = {
      startViewTransition(callback) {
        callbackPromise = callback();
        return {
          ready: Promise.resolve(),
          finished: Promise.resolve(),
          updateCallbackDone: Promise.resolve(),
        };
      },
    };

    const handled = runViewTransitionClick({
      event,
      href: "/play/pop",
      prefersReducedMotion: false,
      navigate,
      doc,
      waitForNavigation: () =>
        new Promise<void>((resolve) => {
          resolveCommit = resolve;
        }),
    });

    expect(handled).toBe(true);
    expect(navigate).toHaveBeenCalledWith("/play/pop");
    expect(callbackPromise).toBeInstanceOf(Promise);

    let settled = false;
    void Promise.resolve(callbackPromise).then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    resolveCommit?.();
    await callbackPromise;
    expect(settled).toBe(true);
  });
});
