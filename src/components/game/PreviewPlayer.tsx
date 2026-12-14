"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { Loader2, Play, RotateCcw, Square } from "lucide-react";
import { MAX_PREVIEW_DURATION_MS, type AudioPreviewResponse } from "@/types/catalog";
import { formatDurationClock } from "@/components/ui/FeedbackBadge";

export interface PreviewPlayerProps {
  audioTargetId: string | null;
}

interface UnlockableAudioContext {
  state: string;
  resume(): Promise<void>;
}

let sharedPreviewAudioContext: UnlockableAudioContext | null = null;

function unlockPreviewAudioSynchronously(): void {
  if (typeof window === "undefined") return;
  if (sharedPreviewAudioContext === null) {
    const win = window as unknown as {
      AudioContext?: new () => UnlockableAudioContext;
      webkitAudioContext?: new () => UnlockableAudioContext;
    };
    const Ctor = win.AudioContext ?? win.webkitAudioContext;
    if (typeof Ctor !== "function") return;
    try { sharedPreviewAudioContext = new Ctor(); } catch { return; }
  }
  if (sharedPreviewAudioContext.state === "suspended") {
    // Safari/iOS resume rejections are handled when element.play() runs.
    void sharedPreviewAudioContext.resume().catch(() => {});
  }
}

function isAudioPreviewResponse(value: unknown): value is AudioPreviewResponse {
  return (
    typeof value === "object" && value !== null && "previewUrl" in value &&
    typeof value.previewUrl === "string" && value.previewUrl.length > 0
  );
}

function releasePreviewMedia(
  abortRef: { current: AbortController | null },
  audioRef: { current: HTMLAudioElement | null },
): void {
  if (abortRef.current !== null) { abortRef.current.abort(); abortRef.current = null; }
  if (audioRef.current !== null) {
    audioRef.current.pause();
    audioRef.current.ontimeupdate = null;
    audioRef.current.onended = null;
    audioRef.current.onerror = null;
    audioRef.current.src = "";
    audioRef.current = null;
  }
}

export function PreviewPlayer({ audioTargetId }: PreviewPlayerProps): JSX.Element {
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewElapsedMs, setPreviewElapsedMs] = useState(0);
  const [hasError, setHasError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const stopPreview = (): void => {
    releasePreviewMedia(abortControllerRef, audioRef);
    setIsLoadingPreview(false);
    setIsPlayingPreview(false);
    setPreviewElapsedMs(0);
  };

  const failPreview = (): void => {
    stopPreview();
    setHasError(true);
  };

  const stopPreviewRef = useRef(stopPreview);
  stopPreviewRef.current = stopPreview;
  useEffect(() => { setHasError(false); return () => stopPreviewRef.current(); }, [audioTargetId]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibilityChange = (): void => {
      if (document.visibilityState === "hidden" || document.hidden) stopPreviewRef.current();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const toggleFullPreview = async (): Promise<void> => {
    if (isPlayingPreview || isLoadingPreview || abortControllerRef.current !== null || audioRef.current !== null) {
      stopPreview();
      return;
    }
    if (!audioTargetId) return;

    // Unlock audio synchronously inside the user click gesture before awaiting fetch.
    unlockPreviewAudioSynchronously();
    const controller = new AbortController();
    const element = new Audio();
    abortControllerRef.current = controller;
    audioRef.current = element;
    setHasError(false);
    setIsLoadingPreview(true);
    setPreviewElapsedMs(0);

    const isStale = (): boolean =>
      controller.signal.aborted ||
      abortControllerRef.current !== controller ||
      audioRef.current !== element;

    try {
      const res = await fetch(`/api/audio/${encodeURIComponent(audioTargetId)}`, {
        signal: controller.signal,
      });
      if (isStale()) return;
      if (!res.ok) return failPreview();
      const data: unknown = await res.json();
      if (isStale()) return;
      if (!isAudioPreviewResponse(data)) return failPreview();

      element.src = data.previewUrl;
      element.ontimeupdate = () => {
        if (audioRef.current === element) {
          setPreviewElapsedMs(Math.min(MAX_PREVIEW_DURATION_MS, Math.round(element.currentTime * 1000)));
        }
      };
      element.onended = () => { if (audioRef.current === element) stopPreview(); };
      element.onerror = () => { if (audioRef.current === element) failPreview(); };

      await element.play();
      if (isStale()) {
        element.pause();
        element.src = "";
        return;
      }
      abortControllerRef.current = null;
      setIsLoadingPreview(false);
      setIsPlayingPreview(true);
    } catch {
      if (controller.signal.aborted || abortControllerRef.current !== controller) return;
      failPreview();
    }
  };

  const progressPercent = Math.min(100, Math.round((previewElapsedMs / MAX_PREVIEW_DURATION_MS) * 100));
  const elapsedSec = Math.round(previewElapsedMs / 1000);
  const isActive = isPlayingPreview || isLoadingPreview;
  const ringClass = hasError ? "ring-1 ring-stamp-red/45" : isPlayingPreview ? "ring-1 ring-label-red/40" : "";

  return (
    <div className="rounded-xl border border-ink/15 bg-paper-dark/45 px-3.5 py-2.5 text-ink">
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!audioTargetId}
          onClick={() => void toggleFullPreview()}
          aria-label={hasError ? "Retry preview" : isActive ? "Stop preview" : "Play 30s preview"}
          className={`surface-aluminum pressable flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${ringClass}`}
        >
          {hasError ? <RotateCcw className="h-4 w-4 text-stamp-red" strokeWidth={1.75} aria-hidden="true" />
            : isLoadingPreview ? <Loader2 className="h-4 w-4 text-mustard motion-safe:animate-spin" strokeWidth={1.75} aria-hidden="true" />
            : isPlayingPreview ? <Square className="h-3.5 w-3.5 fill-label-red text-label-red" aria-hidden="true" />
            : <Play className="ml-0.5 h-3.5 w-3.5 fill-ink text-ink" aria-hidden="true" />}
        </button>

        {hasError ? (
          <div role="alert" className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className="truncate font-mono text-xs font-medium text-stamp-red">Preview unavailable</span>
            <button
              type="button"
              onClick={() => void toggleFullPreview()}
              className="shrink-0 font-mono text-xs font-semibold uppercase underline text-ink hover:text-label-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div
              role="progressbar" aria-label="30-second preview progress"
              aria-valuemin={0} aria-valuemax={30} aria-valuenow={elapsedSec}
              className="h-1.5 flex-1 overflow-hidden rounded-full border border-ink/15 bg-sheet"
            >
              <div style={{ width: `${progressPercent}%` }} className="h-full rounded-full bg-label-red transition-[width] duration-(--duration-quick) motion-reduce:transition-none" />
            </div>
            <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-ink-muted">
              {formatDurationClock(previewElapsedMs)} / 0:30
            </span>
          </>
        )}
      </div>
    </div>
  );
}
