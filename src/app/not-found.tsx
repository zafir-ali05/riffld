import type { CSSProperties, JSX } from "react";
import { TopNav } from "@/components/ui/TopNav";
import { TransitionLink } from "@/components/ui/TransitionLink";

const DISC_CX = 112;
const DISC_CY = 56;
const DISC_RX = 88;
const DISC_RY = 27;
const MAX_WARP_PX = 3.2;
const GROOVE_RATIOS = [
  0.37, 0.43, 0.49, 0.55, 0.61, 0.67, 0.73, 0.79, 0.85, 0.91, 0.96,
] as const;

const WARPED_VINYL_SHEEN_STYLE: CSSProperties = {
  width: "78.57%",
  aspectRatio: "1 / 1",
  left: "50%",
  top: "50%",
  transform: "translate(-50%, -50%) rotate(-3deg) scaleY(0.307)",
  backgroundImage:
    "conic-gradient(from 24deg at 50% 50%, transparent 0deg, color-mix(in srgb, var(--color-highlight) 18%, transparent) 22deg, color-mix(in srgb, var(--color-highlight) 5%, transparent) 46deg, transparent 70deg, transparent 180deg, color-mix(in srgb, var(--color-highlight) 14%, transparent) 202deg, color-mix(in srgb, var(--color-highlight) 4%, transparent) 226deg, transparent 250deg, transparent 360deg)",
  maskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 33%, black 37%, black 88%, transparent 92%)",
  WebkitMaskImage:
    "radial-gradient(circle at 50% 50%, transparent 0%, transparent 33%, black 37%, black 88%, transparent 92%)",
};

function getWarpedPoint(
  ratio: number,
  theta: number,
): { x: string; y: string } {
  const warpStrength = Math.max(0, (ratio - 0.31) / 0.69);
  const warpAmp = MAX_WARP_PX * warpStrength ** 1.35;
  const x = DISC_CX + DISC_RX * ratio * Math.cos(theta);
  const y =
    DISC_CY +
    DISC_RY * ratio * Math.sin(theta) +
    warpAmp * (Math.sin(2 * theta - 0.5) + 0.35 * Math.cos(3 * theta));
  return { x: x.toFixed(1), y: y.toFixed(1) };
}

function buildWarpedEllipsePath(ratio: number, steps = 48): string {
  const commands: string[] = [];
  for (let i = 0; i < steps; i += 1) {
    const theta = (i / steps) * Math.PI * 2;
    const pt = getWarpedPoint(ratio, theta);
    commands.push(`${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`);
  }
  commands.push("Z");
  return commands.join(" ");
}

function buildWarpedArcPath(
  ratio: number,
  startRad: number,
  endRad: number,
  steps = 14,
): string {
  const commands: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const theta = startRad + ((endRad - startRad) * i) / steps;
    const pt = getWarpedPoint(ratio, theta);
    commands.push(`${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`);
  }
  return commands.join(" ");
}

const OUTER_DISC_PATH = buildWarpedEllipsePath(1);
const GROOVE_PATHS = GROOVE_RATIOS.map((ratio) => buildWarpedEllipsePath(ratio));
const CREST_ARC_TOP = buildWarpedArcPath(0.82, 3.6, 5.1);
const CREST_ARC_BOTTOM = buildWarpedArcPath(0.76, 0.4, 1.9);

function WarpedRecordIllustration(): JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-28 w-56 sm:h-32 sm:w-64"
    >
      <svg
        viewBox="0 0 224 112"
        aria-hidden="true"
        className="h-full w-full overflow-visible"
      >
        <ellipse cx="112" cy="76" rx="86" ry="20" className="fill-shadow/45" />
        <ellipse cx="112" cy="74" rx="68" ry="14" className="fill-shadow/30" />
        <g transform={`rotate(-3 ${DISC_CX} ${DISC_CY})`}>
          <path
            d={OUTER_DISC_PATH}
            strokeWidth="0.9"
            className="fill-vinyl stroke-ink/18"
          />
          {GROOVE_PATHS.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="none"
              strokeWidth={idx % 2 === 0 ? "0.75" : "0.4"}
              className={idx % 2 === 0 ? "stroke-vinyl-groove" : "stroke-ink/14"}
            />
          ))}
          <path
            d={CREST_ARC_TOP}
            fill="none"
            strokeWidth="0.7"
            strokeLinecap="round"
            className="stroke-highlight/16"
          />
          <path
            d={CREST_ARC_BOTTOM}
            fill="none"
            strokeWidth="0.6"
            strokeLinecap="round"
            className="stroke-highlight/16"
          />
        </g>
      </svg>

      <div
        className="pointer-events-none absolute rounded-full"
        style={WARPED_VINYL_SHEEN_STYLE}
      />

      <svg
        viewBox="0 0 224 112"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <g transform={`rotate(-3 ${DISC_CX} ${DISC_CY})`}>
          <ellipse
            cx={DISC_CX}
            cy={DISC_CY}
            rx="27"
            ry="8.4"
            strokeWidth="0.75"
            className="fill-vinyl-groove stroke-ink/18"
          />
          <ellipse
            cx={DISC_CX}
            cy={DISC_CY}
            rx="23.5"
            ry="7.2"
            fill="none"
            strokeWidth="0.45"
            className="stroke-ink/18"
          />
          <ellipse
            cx={DISC_CX}
            cy={DISC_CY}
            rx="9.5"
            ry="3"
            fill="none"
            strokeWidth="0.45"
            className="stroke-ink/18"
          />
          <ellipse
            cx={DISC_CX}
            cy={DISC_CY}
            rx="3.8"
            ry="1.2"
            strokeWidth="0.6"
            className="fill-metal stroke-metal-dark/60"
          />
        </g>
      </svg>
    </div>
  );
}

export default function NotFound(): JSX.Element {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-6 sm:py-16">
        <div className="surface-sheet mx-auto max-w-md rounded-xl px-6 py-8 text-center sm:px-8 sm:py-10">
          <div className="inline-block rounded-md border border-ink/15 bg-paper-dark/60 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-ink-muted">
            Crate 404
          </div>
          <div className="mt-5">
            <WarpedRecordIllustration />
          </div>
          <h1 className="mt-4 font-display text-3xl tracking-tight text-ink sm:text-4xl">
            Record not found
          </h1>
          <p className="mt-2 font-mono text-sm text-ink-muted">
            That crate does not exist.
          </p>
          <div className="mt-7">
            <TransitionLink
              href="/"
              className="pressable inline-flex items-center rounded-lg border border-ink/20 bg-sheet px-5 py-2.5 font-label text-xs font-medium text-ink transition-colors hover:border-ink/35 hover:bg-paper-dark/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Back to crates
            </TransitionLink>
          </div>
        </div>
      </main>
    </div>
  );
}
