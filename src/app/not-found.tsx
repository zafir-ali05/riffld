import type { JSX } from "react";
import Link from "next/link";
import { TopNav } from "@/components/ui/TopNav";

function WarpedRecordIllustration(): JSX.Element {
  return (
    <svg
      viewBox="0 0 220 112"
      aria-hidden="true"
      className="mx-auto h-28 w-52 overflow-visible sm:h-32 sm:w-60"
    >
      <ellipse
        cx="110"
        cy="76"
        rx="86"
        ry="24"
        className="fill-ink/15"
      />
      <ellipse
        cx="110"
        cy="60"
        rx="86"
        ry="29"
        transform="rotate(-3 110 60)"
        strokeWidth="2.5"
        className="fill-vinyl stroke-ink"
      />
      <path
        d="M 36 62 C 56 38, 92 48, 114 40 C 142 32, 174 44, 184 56 C 188 68, 158 80, 124 81 C 86 82, 44 78, 36 62 Z"
        fill="none"
        strokeWidth="1.5"
        className="stroke-vinyl-groove"
      />
      <path
        d="M 52 61 C 68 47, 94 53, 112 48 C 134 43, 158 51, 166 59 C 170 67, 146 74, 118 75 C 88 76, 58 72, 52 61 Z"
        fill="none"
        strokeWidth="1.5"
        className="stroke-paper/20"
      />
      <path
        d="M 48 53 Q 78 41 108 45"
        fill="none"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="stroke-paper/25"
      />
      <ellipse
        cx="110"
        cy="60"
        rx="28"
        ry="11"
        transform="rotate(-3 110 60)"
        strokeWidth="2"
        className="fill-label-red stroke-ink"
      />
      <ellipse
        cx="110"
        cy="60"
        rx="6"
        ry="2.5"
        transform="rotate(-3 110 60)"
        strokeWidth="1.5"
        className="fill-paper stroke-ink"
      />
    </svg>
  );
}

export default function NotFound(): JSX.Element {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-6 sm:py-16">
        <div className="rounded-2xl border-2 border-ink texture-kraft p-2.5 shadow-lg sm:p-3">
          <div className="rounded-xl border-2 border-ink texture-paper px-6 py-8 sm:px-10 sm:py-10">
            <div className="inline-block rounded-md border-2 border-ink texture-kraft px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink">
              Crate 404
            </div>
            <div className="mt-5">
              <WarpedRecordIllustration />
            </div>
            <h1 className="mt-4 font-display text-3xl text-ink sm:text-4xl">
              Record not found
            </h1>
            <p className="mt-2 font-mono text-sm text-ink-muted">
              That crate does not exist.
            </p>
            <div className="mt-7">
              <Link
                href="/"
                className="pressable inline-flex items-center rounded-xl border-2 border-ink bg-label-red px-5 py-2.5 font-label text-sm font-bold uppercase tracking-wide text-paper hover:bg-stamp-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Back to crates
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
