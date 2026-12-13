"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { Check, Copy } from "lucide-react";
import { getStaggerDelayMs } from "@/lib/motion";

export interface ShareReceiptProps {
  shareText: string;
  dateLabel: string;
}

export function ShareReceipt({
  shareText,
  dateLabel,
}: ShareReceiptProps): JSX.Element {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const copied = copiedText === shareText;

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  const handleShare = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedText(shareText);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopiedText(null);
        resetTimerRef.current = null;
      }, 2000);
    } catch {
      setCopiedText(null);
    }
  };

  const lines = shareText.split("\n");

  return (
    <div className="min-w-0 space-y-3">
      <div className="min-w-0 rounded-xl border border-ink/25 bg-paper-dark/90 p-3 shadow-inner">
        <div className="min-w-0 torn-edges bg-paper px-4 py-6 font-mono text-ink">
          <div className="text-center">
            <div className="text-sm font-bold tracking-widest uppercase">
              RIFFLD RECORDS
            </div>
            <div className="mt-0.5 text-xs text-ink-muted">{dateLabel}</div>
          </div>

          <hr
            aria-hidden="true"
            className="my-3 border-0 border-t border-dashed border-ink/40"
          />

          <div className="max-w-full overflow-x-auto pb-1">
            {lines.map((line, index) => (
              <div
                key={`${index}-${line}`}
                style={{
                  animationDelay: `${getStaggerDelayMs(index, 70, 420)}ms`,
                }}
                className="animate-rise-in whitespace-pre text-xs leading-relaxed"
              >
                {line}
              </div>
            ))}
          </div>

          <hr
            aria-hidden="true"
            className="my-3 border-0 border-t border-dashed border-ink/40"
          />

          <div className="text-center text-xs font-bold tracking-widest uppercase text-ink-muted">
            THANK YOU
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          void handleShare();
        }}
        className={`pressable inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink px-4 py-2.5 font-label text-sm font-bold uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
          copied
            ? "bg-stamp-green text-paper"
            : "bg-mustard text-ink hover:bg-paper-dark"
        }`}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Share</span>
          </>
        )}
      </button>
    </div>
  );
}
