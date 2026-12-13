"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import {
  MAX_PREVIEW_DURATION_MS,
  type AudioPreviewResponse,
} from "@/types/catalog";
import { formatDurationClock } from "@/components/ui/FeedbackBadge";

export interface PreviewPlayerProps {
  audioTargetId: string | null;
}

function isAudioPreviewResponse(value: unknown): value is AudioPreviewResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "previewUrl" in value &&
    typeof value.previewUrl === "string" &&
    value.previewUrl.length > 0
  );
}

export function PreviewPlayer({
  audioTargetId,
}: PreviewPlayerProps): JSX.Element {
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewElapsedMs, setPreviewElapsedMs] = useState(0);
  const [hasError, setHasError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setIsPlayingPreview(false);
    setPreviewElapsedMs(0);
    setHasError(false);

    return () => {
      if (audioRef.current !== null) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, [audioTargetId]);

  const toggleFullPreview = async (): Promise<void> => {
    if (isPlayingPreview && audioRef.current !== null) {
      audioRef.current.pause();
      setIsPlayingPreview(false);
      setPreviewElapsedMs(0);
      return;
    }

    if (!audioTargetId) {
      return;
    }

    setHasError(false);

    try {
      const element = new Audio();
      audioRef.current?.pause();
      audioRef.current = element;

      const res = await fetch(`/api/audio/${encodeURIComponent(audioTargetId)}`);
      if (!res.ok) {
        setHasError(true);
        return;
      }

      const data: unknown = await res.json();
      if (!isAudioPreviewResponse(data)) {
        setHasError(true);
        return;
      }

      element.src = data.previewUrl;
      element.ontimeupdate = () => {
        const ms = Math.min(
          MAX_PREVIEW_DURATION_MS,
          Math.round(element.currentTime * 1000),
        );
        setPreviewElapsedMs(ms);
      };
      element.onended = () => {
        setIsPlayingPreview(false);
        setPreviewElapsedMs(0);
      };
      element.onerror = () => {
        setIsPlayingPreview(false);
        setHasError(true);
      };

      await element.play();
      setIsPlayingPreview(true);
    } catch {
      setIsPlayingPreview(false);
      setHasError(true);
    }
  };

  const progressPercent = Math.min(
    100,
    Math.round((previewElapsedMs / MAX_PREVIEW_DURATION_MS) * 100),
  );
  const elapsedSec = Math.round(previewElapsedMs / 1000);

  return (
    <div className="rounded-xl border-2 border-ink bg-paper-dark/65 px-3.5 py-2.5 text-ink">
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!audioTargetId}
          onClick={() => {
            void toggleFullPreview();
          }}
          aria-label={
            hasError
              ? "Retry preview"
              : isPlayingPreview
                ? "Stop preview"
                : "Play 30s preview"
          }
          className={`pressable flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
            hasError
              ? "bg-stamp-red text-paper hover:bg-label-red"
              : isPlayingPreview
                ? "bg-label-red text-paper hover:bg-stamp-red"
                : "bg-mustard text-ink hover:bg-paper"
          }`}
        >
          {hasError ? (
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          ) : isPlayingPreview ? (
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
          )}
        </button>

        {hasError ? (
          <div role="alert" className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className="truncate font-mono text-xs font-bold text-stamp-red">
              Preview unavailable
            </span>
            <button
              type="button"
              onClick={() => {
                void toggleFullPreview();
              }}
              className="shrink-0 font-mono text-xs font-bold uppercase underline text-ink hover:text-label-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div
              role="progressbar"
              aria-label="30-second preview progress"
              aria-valuemin={0}
              aria-valuemax={30}
              aria-valuenow={elapsedSec}
              className="h-2 flex-1 overflow-hidden rounded-full border border-ink bg-paper"
            >
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-label-red transition-[width] duration-150"
              />
            </div>

            <span className="shrink-0 font-mono text-xs font-bold text-ink-muted">
              {formatDurationClock(previewElapsedMs)} / 0:30
            </span>
          </>
        )}
      </div>
    </div>
  );
}
