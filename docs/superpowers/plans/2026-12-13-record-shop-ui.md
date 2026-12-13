# Record Shop UI Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Riffld's generic dark dashboard UI with a cohesive independent record shop world (shop sign header, crate wall home, turntable listening booth, sleeve reveal, receipt share, collection shelf, member card) with slow, smooth, cinematic motion, without changing game logic, APIs, or storage formats.

**Architecture:** Presentation-only rewrite on branch `ui/record-shop`. Hooks (`useGameState`, `useAudioSnippet`, `useLocalStats`), API routes, and `src/lib/server/` are untouched apart from one new read-only storage helper. New pure helpers (`src/lib/record-shop.ts`, `src/lib/sleeve.ts`, `src/lib/motion.ts`) carry all geometry, seeded-design, and motion timeline logic so it can be unit tested in the existing `node` vitest environment. Components are rebuilt one screen at a time and verified visually at 360px and 1280px.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript strict, Tailwind CSS v4 (`@theme` tokens in CSS), `next/font/google`, inline SVG, CSS transitions, keyframes and 3D transforms, the browser Web Animations API (`element.animate`), `requestAnimationFrame`, the View Transitions API (progressive enhancement), lucide-react (already installed), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-13-record-shop-ui-design.md`

## Global Constraints

- No new npm dependencies. `next/font/google` is part of `next`.
- No animation libraries, UI kits, state libraries, or CSS-in-JS.
- Colors and fonts only through Tailwind theme tokens defined in `src/app/globals.css`. No arbitrary hex values in class strings (`bg-[#...]` is banned).
- No `createMediaElementSource` / `AnalyserNode`. Motion is driven by `audio.status` and `audio.elapsedMs`.
- `SNIPPET_DURATIONS_MS` stays the single source of snippet durations. Import it, never hardcode 1/2/4/7/11/16.
- Every animated element honors `prefers-reduced-motion: reduce` (no spin, no flip, no slide; final state shown at once). JS-driven motion checks `usePrefersReducedMotion()` (Task 5); CSS motion is covered by the global guard (Task 1).
- Motion personality is slow, smooth, and cinematic (see the spec's Motion section). Use only the motion tokens from Task 1 and the constants from `src/lib/motion.ts`; no ad hoc durations or `cubic-bezier` values in components.
- **Critical path stays fast.** Audio starts on the click or keypress with no delay. Button press feedback is at most `--duration-quick`. Guess input, Space, Enter, and Esc work during every animation. Cinematic timing applies to the moments around play (arrivals, reveals, coasting), never to the controls themselves.
- Animate only `transform`, `opacity`, `clip-path`, `stroke-dashoffset`, and (sparingly) `filter`. The one exception is the crate browser unfold, which uses the `grid-template-rows: 0fr -> 1fr` technique.
- Cinematic sequences (win, loss, shop opening) are skippable with any key, click, or tap, and announce their outcome through `aria-live` at the start, not the end.
- Every interactive element has a visible focus ring (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink` or the paper-on-dark equivalent token).
- Fully playable at 360px width with no horizontal page scroll.
- Feedback always shows text plus icon plus `aria-label`, never color alone.
- Components stay under roughly 200 lines; split by responsibility.
- No `useMemo` / `useCallback` unless needed for referential equality. No `useEffect` for derived state.
- No em dashes (U+2014) and no emojis in code, comments, UI copy, docs, or commit messages, except `FEEDBACK_SQUARES` and `GenreNode.emoji`.
- UI copy is 1 to 3 words per button or label. Only the win state may use an exclamation mark.
- Track-seeded visuals (sleeve design, catalog number) render only from a revealed `answer`, never from `audioTargetId` or the daily `audioToken`.
- Do not change `formatShareText` output, storage keys, `DailyRoundProgress`, or any API response shape.
- Before each commit: `npm run typecheck`, `npm run lint`, `npm run test` all pass, and `grep -rn $'\u2014' src docs` returns nothing.

## Review Focus

1. **Daily answer leaking through new visuals.** A sleeve, catalog number, or collection entry rendered before the round ends would spoil the daily. Owned by Task 4 (collection only reads finished rounds with an answer) and Task 12 (sleeve only renders from `answer`). Each has a test or explicit check.
2. **360px layout overflow.** Crates, turntable, and receipt are fixed-shape art and the most likely to push the page wider than the viewport. Every visual verification step checks `document.documentElement.scrollWidth <= 360` at 360px.
3. **Keyboard-only play after the restyle.** Restyling the combobox and replacing the mode toggle with per-channel buttons can break tab order or arrow keys. Tasks 8, 9 and 11 each include a keyboard pass.
4. **Corrupt or foreign localStorage data in the collection.** Keys from other versions, malformed JSON, or an in-progress round must not crash the shelf or appear on it. Task 4 tests all three.
5. **Motion getting in the way of play.** A slow needle drop that delays audio, a win sequence that cannot be skipped, an animation that swallows a keypress, or any motion under `prefers-reduced-motion`. Task 5 tests sequence skipping and the reduced-motion hook; Tasks 10, 11 and 13 each include a check that audio and input are not delayed; Task 16 runs a reduced-motion pass and a frame-rate trace.

## File Map

| File | Status | Responsibility |
|---|---|---|
| `src/app/globals.css` | Modify | `@theme` color and font tokens, paper and wood texture utilities, keyframes, reduced-motion guard |
| `src/app/layout.tsx` | Modify | Load four fonts with `next/font/google`, apply font variables and base surface classes |
| `src/lib/record-shop.ts` | Create | Pure helpers: groove ring geometry, unlocked ring count, tonearm angle, tracklist slot labels, punch card state |
| `src/lib/sleeve.ts` | Create | Pure helper: deterministic sleeve design (palette, pattern, rotation, catalog number) from a seed |
| `src/lib/motion.ts` | Create | Pure motion constants and math: duration palette, stagger delays, platter velocity easing, sequence timelines and step lookup |
| `src/hooks/usePrefersReducedMotion.ts` | Create | `matchMedia` hook for JS-driven motion |
| `src/hooks/usePlatterRotation.ts` | Create | `requestAnimationFrame` loop that spins the platter up and coasts it down by writing `transform` to a ref |
| `src/hooks/useSequence.ts` | Create | Runs a `SequenceStep[]` timeline, exposes the current step and `skip()` |
| `src/components/ui/TransitionLink.tsx` | Create | `next/link` wrapper that runs navigation inside `document.startViewTransition` when supported |
| `src/components/game/RoundFinale.tsx` | Create | Win and loss cinematic sequences on the booth before the result modal opens |
| `src/hooks/useLocalStats.ts` | Modify | Add `loadRecordCollection` read-only helper |
| `src/components/ui/FeedbackBadge.tsx` | Modify | Feedback meta becomes stamp meta (labels, tones); `Stamp` component replaces `FeedbackSquareBadge` usage in UI |
| `src/components/ui/Modal.tsx` | Modify | Paper sheet styling, keeps focus trap and Esc |
| `src/components/ui/TopNav.tsx` | Rewrite | Shop sign, chalkboard countdown, three counter buttons, modal switching only |
| `src/components/ui/MemberCard.tsx` | Create | Stats content: punch card, numbers, distribution bars |
| `src/components/ui/LinerNotes.tsx` | Create | How-to-play content |
| `src/components/ui/CollectionShelf.tsx` | Create | Shelf of spines from `loadRecordCollection`, empty state, selected sleeve |
| `src/components/genre/GenrePicker.tsx` | Rewrite | Crate wall grid, today's progress stickers, opens crate browser |
| `src/components/genre/Crate.tsx` | Create | One crate button (divider card, sleeve tops, sticker) |
| `src/components/genre/SubgenreDrawer.tsx` | Rewrite | Crate browser: flippable subgenre sleeves, micro-genre tabs, Daily / Practice links |
| `src/components/genre/ChannelLinks.tsx` | Create | The Daily / Practice link pair for one channel, with progress sticker |
| `src/components/game/Turntable.tsx` | Create | Pure-presentational SVG turntable (platter, grooves, label, tonearm) |
| `src/components/game/SnippetPlayer.tsx` | Rewrite | Composes `Turntable` with plinth controls, keyboard shortcut, status labels |
| `src/components/game/GuessList.tsx` | Rewrite | Sleeve-back tracklist (A1 to B3) with stamps; `AttemptPads` removed |
| `src/components/game/GuessInput.tsx` | Modify | Index-card styling; combobox logic unchanged; extract option rendering |
| `src/components/game/GuessOption.tsx` | Create | One index-card option row (extracted from `GuessInput`) |
| `src/components/game/GameBoard.tsx` | Modify | Listening booth layout; drops `AttemptPads`; shrinks under 200 lines by moving the finished-round bar out |
| `src/components/game/RoundFooter.tsx` | Create | Finished-round bar (Results / Next record) and keyboard hint keys |
| `src/components/game/RecordSleeve.tsx` | Create | Procedural sleeve front from `SleeveDesign` plus title and artist |
| `src/components/game/ShareReceipt.tsx` | Create | Receipt rendering of share text plus Share copy button |
| `src/components/game/ResultModal.tsx` | Rewrite | Composes `RecordSleeve`, preview player, `ShareReceipt`, `MemberCard` |
| `src/components/game/PreviewPlayer.tsx` | Create | 30s preview play/stop (moved out of `ResultModal`, behavior unchanged) |
| `src/app/page.tsx`, `src/app/daily/[genre]/page.tsx`, `src/app/play/[genre]/page.tsx`, `src/app/not-found.tsx` | Modify | Swap zinc wrappers for shop surfaces; not-found art and copy |
| `tests/record-shop.test.ts` | Create | Tests for `src/lib/record-shop.ts` |
| `tests/sleeve.test.ts` | Create | Tests for `src/lib/sleeve.ts` |
| `tests/feedback-meta.test.ts` | Create | Stamp meta completeness test |
| `tests/motion.test.ts` | Create | Tests for `src/lib/motion.ts` |
| `tests/local-stats.test.ts` | Modify | Tests for `loadRecordCollection` |
| `ROADMAP.md` | Modify | Phase 8 checklist, ticked as tasks land |

No new top-level folders. All new files sit in folders the README Project Structure already lists.

## Visual Verification Procedure (referenced by UI tasks)

1. Start the dev server: `npm run dev` (daemon).
2. Delegate to a browser subagent: open the named URLs at viewport 360x780 and 1280x800, take screenshots, report `document.documentElement.scrollWidth` at 360px, tab through the page with the keyboard, and repeat with `prefers-reduced-motion: reduce` emulated where the task says so.
3. Pass criteria: no horizontal scroll at 360px (`scrollWidth <= 360`), every control reachable by Tab with a visible focus ring, nothing in the screenshot uses the old zinc/orange look on the parts the task owns, and the task's own checks listed in its step.
4. Do not use live audio checks to decide pass/fail for layout. Audio playback is checked once in Task 10 with a real preview on a practice channel.

---

### Task 1: Shop design tokens, fonts, and textures

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `ROADMAP.md` (add Phase 8 section with one checkbox per task in this plan, all unticked)

**Interfaces:**
- Produces Tailwind tokens used by every later task:
  - Colors: `paper`, `paper-dark`, `kraft`, `kraft-dark`, `ink`, `ink-muted`, `vinyl`, `vinyl-groove`, `wood`, `wood-dark`, `label-red`, `mustard`, `teal`, `stamp-green`, `stamp-blue`, `stamp-red`. Used as `bg-paper`, `text-ink`, etc.
  - Fonts: `font-display` (Shrikhand), `font-label` (Oswald), `font-marker` (Permanent Marker), `font-mono` (Courier Prime).
  - Utilities: `texture-paper`, `texture-kraft`, `texture-wood` (defined with `@utility`).
  - Easing tokens (Tailwind v4 `--ease-*` namespace, used as `ease-groove` etc.):
    - `--ease-groove: cubic-bezier(0.22, 1, 0.36, 1)` for entrances (long, soft landing). This is the signature curve; use it for most motion.
    - `--ease-lift: cubic-bezier(0.55, 0, 0.8, 0.25)` for exits.
    - `--ease-drift: cubic-bezier(0.45, 0, 0.55, 1)` for on-screen moves and ambient loops.
    - `--ease-settle: cubic-bezier(0.34, 1.3, 0.64, 1)` for paper and sleeve landings (about 4% overshoot).
  - Duration tokens as plain custom properties on `:root` (mirrored by `MOTION_MS` in Task 5): `--duration-quick: 160ms`, `--duration-standard: 480ms`, `--duration-slow: 900ms`, `--duration-cinematic: 1600ms`.
  - Keyframes and animation tokens: `animate-stamp-land` (`--duration-standard`, scale 1.6 to 1 with -8deg to -4deg rotate, `--ease-settle`), `animate-paper-in` (`--duration-slow`, translateY 24px and rotate -1.5deg to rest, `--ease-groove`), `animate-paper-out` (`--duration-standard`, reverse with `--ease-lift`), `animate-rise-in` (`--duration-slow`, translateY 32px plus opacity 0 to rest, `--ease-groove`), `animate-lamp-breathe` (8s `--ease-drift` infinite alternate, opacity 0.75 to 1), `animate-dust-drift` (24s linear infinite, slow diagonal float). The platter is not a CSS animation (see Task 10).
- `src/app/globals.css` ends with a `@media (prefers-reduced-motion: reduce)` block that sets `animation: none !important; transition: none !important;` on `*, *::before, *::after`.

- [ ] **Step 1: Add the `@theme` block to `src/app/globals.css`**

Below `@import "tailwindcss";` add `@theme { --color-paper: ...; ... --font-display: var(--font-shrikhand); --font-label: var(--font-oswald); --font-marker: var(--font-permanent-marker); --font-mono: var(--font-courier-prime); --animate-platter-spin: platter-spin 1.8s linear infinite; ... }` with the `@keyframes` for each animation. Pick values so `ink` on `paper` and `paper` on `wood-dark` are both at least 4.5:1 (check with any contrast calculator and write the two ratios in the commit message body).

- [ ] **Step 2: Add texture utilities**

`@utility texture-paper` uses `background-color: var(--color-paper)` plus a `background-image` of an inline SVG data URI with `<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/>` at low opacity. `texture-kraft` same technique on `kraft`. `texture-wood` uses two `repeating-linear-gradient` layers over `wood`. No image files.

- [ ] **Step 3: Add motion tokens and keyframes, then the reduced-motion guard** (exact values in Interfaces). Also add a `pressable` utility: `transition: transform var(--duration-quick) var(--ease-groove), box-shadow var(--duration-quick) var(--ease-groove)`, `:active` translateY 2px with a smaller shadow, `:hover` translateY -2px with a larger shadow (hover only under `@media (hover: hover)`). Every shop button uses `pressable`.

- [ ] **Step 3b: Add the ambient shop light**

In `layout.tsx`, a fixed, `pointer-events-none`, `aria-hidden` div over the wood background with a warm radial gradient (top center, like a lamp over the counter) using `animate-lamp-breathe`. It sits behind content (`-z-10`).

- [ ] **Step 4: Load fonts in `src/app/layout.tsx`**

Import `Shrikhand`, `Oswald`, `Permanent_Marker`, `Courier_Prime` from `next/font/google`, each with `subsets: ["latin"]`, `display: "swap"`, and `variable: "--font-shrikhand"` (etc.). Shrikhand and Permanent Marker take `weight: "400"`; Courier Prime takes `weight: ["400", "700"]`; Oswald is variable. Put all four `.variable` classes on `<html>`. Body classes become `min-h-screen texture-wood text-ink font-label antialiased`.

- [ ] **Step 5: Verify build and fonts**

Run: `npm run typecheck && npm run lint && npm run test && npm run build`
Expected: all pass; build output lists no font download errors.

- [ ] **Step 6: Add Phase 8 to `ROADMAP.md`**

Title: `## Phase 8: Record Shop UI Overhaul`, link to the spec and this plan, one unticked checkbox per task (8.1 to 8.16). Tick 8.1.

- [ ] **Step 7: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx ROADMAP.md
git commit -m "feat(ui): add record shop theme tokens, fonts, and textures"
```

---

### Task 2: Record shop geometry helpers

**Files:**
- Create: `src/lib/record-shop.ts`
- Test: `tests/record-shop.test.ts`

**Interfaces:**
- Consumes: `SNIPPET_DURATIONS_MS`, `MAX_ATTEMPTS`, `RoundStatus` from `@/types/catalog`; `clampAttemptIndex` must NOT be imported from the hook (hooks are client modules); reimplement the clamp inline.
- Produces:

```ts
export const PLATTER_SIZE = 200;            // SVG viewBox width and height
export const PLATTER_CENTER = 100;
export const OUTER_GROOVE_RADIUS = 96;
export const LABEL_RADIUS = 34;
export const TONEARM_REST_DEG = -28;
export const TONEARM_START_DEG = 0;
export const TONEARM_END_DEG = 24;
export const PUNCH_CARD_SIZE = 10;

export interface GrooveRing {
  index: number;          // 0..5, 0 is outermost
  durationMs: number;     // cumulative unlock at this ring, from SNIPPET_DURATIONS_MS
  outerRadius: number;
  innerRadius: number;
}
export function getGrooveRings(): readonly GrooveRing[];
export function getUnlockedRingCount(attempt: number, status: RoundStatus): number;
export function getTonearmAngleDeg(elapsedMs: number, isPlaying: boolean): number;
export function getTracklistSlotLabel(index: number): string;
export interface PunchCardState { punched: number; filledCards: number; }
export function getPunchCardState(currentStreak: number): PunchCardState;
```

- [ ] **Step 1: Write the failing tests in `tests/record-shop.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import {
  getGrooveRings, getUnlockedRingCount, getTonearmAngleDeg,
  getTracklistSlotLabel, getPunchCardState,
  OUTER_GROOVE_RADIUS, LABEL_RADIUS, TONEARM_REST_DEG, TONEARM_START_DEG, TONEARM_END_DEG,
} from "@/lib/record-shop";
import { SNIPPET_DURATIONS_MS } from "@/types/catalog";

describe("getGrooveRings", () => {
  it("returns one contiguous ring per snippet window from the outer groove to the label", () => {
    const rings = getGrooveRings();
    expect(rings).toHaveLength(SNIPPET_DURATIONS_MS.length);
    expect(rings[0]?.outerRadius).toBe(OUTER_GROOVE_RADIUS);
    expect(rings[rings.length - 1]?.innerRadius).toBeCloseTo(LABEL_RADIUS, 6);
    for (let i = 1; i < rings.length; i++) {
      expect(rings[i]?.outerRadius).toBeCloseTo(rings[i - 1]!.innerRadius, 6);
    }
  });
  it("sizes each ring in proportion to the seconds it adds", () => {
    const rings = getGrooveRings();
    const band = OUTER_GROOVE_RADIUS - LABEL_RADIUS;
    expect(rings[0]!.outerRadius - rings[0]!.innerRadius).toBeCloseTo(band * (1000 / 16000), 6);
    expect(rings[5]!.outerRadius - rings[5]!.innerRadius).toBeCloseTo(band * (5000 / 16000), 6);
    expect(rings.map((r) => r.durationMs)).toEqual([...SNIPPET_DURATIONS_MS]);
  });
});

describe("getUnlockedRingCount", () => {
  it("unlocks attempt + 1 rings while playing", () => {
    expect(getUnlockedRingCount(0, "playing")).toBe(1);
    expect(getUnlockedRingCount(3, "playing")).toBe(4);
    expect(getUnlockedRingCount(5, "playing")).toBe(6);
  });
  it("clamps out-of-range attempts", () => {
    expect(getUnlockedRingCount(-2, "playing")).toBe(1);
    expect(getUnlockedRingCount(99, "playing")).toBe(6);
    expect(getUnlockedRingCount(Number.NaN, "playing")).toBe(1);
  });
  it("unlocks every ring once the round is over", () => {
    expect(getUnlockedRingCount(1, "won")).toBe(6);
    expect(getUnlockedRingCount(5, "lost")).toBe(6);
  });
});

describe("getTonearmAngleDeg", () => {
  it("rests off the record when not playing", () => {
    expect(getTonearmAngleDeg(5000, false)).toBe(TONEARM_REST_DEG);
  });
  it("tracks linearly from the outer groove to the label over 16 seconds", () => {
    expect(getTonearmAngleDeg(0, true)).toBe(TONEARM_START_DEG);
    expect(getTonearmAngleDeg(8000, true)).toBeCloseTo((TONEARM_START_DEG + TONEARM_END_DEG) / 2, 6);
    expect(getTonearmAngleDeg(20000, true)).toBe(TONEARM_END_DEG);
  });
  it("treats negative or non-finite elapsed time as the start", () => {
    expect(getTonearmAngleDeg(-100, true)).toBe(TONEARM_START_DEG);
    expect(getTonearmAngleDeg(Number.NaN, true)).toBe(TONEARM_START_DEG);
  });
});

describe("getTracklistSlotLabel", () => {
  it("labels six slots as side A then side B", () => {
    expect([0, 1, 2, 3, 4, 5].map(getTracklistSlotLabel)).toEqual(["A1", "A2", "A3", "B1", "B2", "B3"]);
  });
  it("throws on an index outside 0..5", () => {
    expect(() => getTracklistSlotLabel(6)).toThrow(RangeError);
    expect(() => getTracklistSlotLabel(-1)).toThrow(RangeError);
  });
});

describe("getPunchCardState", () => {
  it("punches one hole per streak day and rolls over every 10", () => {
    expect(getPunchCardState(0)).toEqual({ punched: 0, filledCards: 0 });
    expect(getPunchCardState(7)).toEqual({ punched: 7, filledCards: 0 });
    expect(getPunchCardState(10)).toEqual({ punched: 10, filledCards: 0 });
    expect(getPunchCardState(13)).toEqual({ punched: 3, filledCards: 1 });
    expect(getPunchCardState(20)).toEqual({ punched: 10, filledCards: 1 });
  });
  it("treats negative or non-integer streaks as zero or floored", () => {
    expect(getPunchCardState(-4)).toEqual({ punched: 0, filledCards: 0 });
    expect(getPunchCardState(3.9)).toEqual({ punched: 3, filledCards: 0 });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/record-shop.test.ts`
Expected: FAIL, cannot resolve `@/lib/record-shop`.

- [ ] **Step 3: Implement `src/lib/record-shop.ts`**

Ring `i` width is `(OUTER_GROOVE_RADIUS - LABEL_RADIUS) * (d[i] - d[i-1]) / d[last]` with `d[-1] = 0`. Tonearm: clamp elapsed to `[0, last duration]`, then linear interpolate. Punch card: `n = max(0, floor(streak))`; if `n === 0` return zeros; `punched = n % 10 === 0 ? 10 : n % 10`; `filledCards = (n - punched) / 10`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/record-shop.test.ts`
Expected: PASS (all describe blocks).

- [ ] **Step 5: Commit**

```bash
git add src/lib/record-shop.ts tests/record-shop.test.ts
git commit -m "feat(ui): add turntable geometry and punch card helpers"
```

---

### Task 3: Seeded sleeve design helper

**Files:**
- Create: `src/lib/sleeve.ts`
- Test: `tests/sleeve.test.ts`

**Interfaces:**
- Produces:

```ts
export const SLEEVE_PATTERNS = ["stripes", "sunburst", "dots", "bars", "rings", "split"] as const;
export type SleevePattern = (typeof SLEEVE_PATTERNS)[number];
export const SLEEVE_PALETTES = [
  { background: "label-red", ink: "paper", accent: "mustard" },
  { background: "mustard", ink: "ink", accent: "label-red" },
  { background: "teal", ink: "paper", accent: "mustard" },
  { background: "paper", ink: "ink", accent: "teal" },
  { background: "vinyl", ink: "paper", accent: "label-red" },
  { background: "kraft", ink: "ink", accent: "teal" },
] as const;
export type SleevePalette = (typeof SLEEVE_PALETTES)[number];
export interface SleeveDesign {
  palette: SleevePalette;
  pattern: SleevePattern;
  rotationDeg: 0 | 90 | 180 | 270;
  catalogNumber: string; // "RFL-" + 4 digits
}
export function hashSeed(seed: string): number;   // FNV-1a 32-bit, unsigned
export function getSleeveDesign(seed: string): SleeveDesign;
```

Palette values are token names, so components map them to classes through a fixed lookup object (`{ "label-red": "bg-label-red", ... }`) written out in full so Tailwind can see the class names. Do not build class names with string templates.

- [ ] **Step 1: Write the failing tests in `tests/sleeve.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { getSleeveDesign, hashSeed, SLEEVE_PATTERNS, SLEEVE_PALETTES } from "@/lib/sleeve";

describe("hashSeed", () => {
  it("matches FNV-1a 32-bit reference values", () => {
    expect(hashSeed("")).toBe(0x811c9dc5);
    expect(hashSeed("a")).toBe(0xe40c292c);
  });
});

describe("getSleeveDesign", () => {
  it("returns the same design for the same seed", () => {
    expect(getSleeveDesign("radiohead-reckoner")).toEqual(getSleeveDesign("radiohead-reckoner"));
  });
  it("produces a catalog number in RFL-0000 format, including for an empty seed", () => {
    expect(getSleeveDesign("abc").catalogNumber).toMatch(/^RFL-\d{4}$/);
    expect(getSleeveDesign("").catalogNumber).toMatch(/^RFL-\d{4}$/);
  });
  it("only uses known palettes, patterns, and rotations", () => {
    const d = getSleeveDesign("tyler-the-creator-see-you-again");
    expect(SLEEVE_PALETTES).toContain(d.palette);
    expect(SLEEVE_PATTERNS).toContain(d.pattern);
    expect([0, 90, 180, 270]).toContain(d.rotationDeg);
  });
  it("spreads 60 different seeds across at least 4 patterns and 4 palettes", () => {
    const designs = Array.from({ length: 60 }, (_, i) => getSleeveDesign(`track-${i}`));
    expect(new Set(designs.map((d) => d.pattern)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(designs.map((d) => d.palette)).size).toBeGreaterThanOrEqual(4);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/sleeve.test.ts`
Expected: FAIL, cannot resolve `@/lib/sleeve`.

- [ ] **Step 3: Implement `src/lib/sleeve.ts`**

FNV-1a: offset basis `0x811c9dc5`, prime `0x01000193`, iterate UTF-16 code units, `Math.imul`, return `h >>> 0`. Derive fields from independent slices of the hash: palette `h % 6`, pattern `(h >>> 8) % 6`, rotation `((h >>> 16) % 4) * 90`, catalog number `String((h >>> 4) % 10000).padStart(4, "0")`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/sleeve.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/sleeve.ts tests/sleeve.test.ts
git commit -m "feat(ui): add seeded procedural sleeve design helper"
```

---

### Task 4: Record collection loader

**Files:**
- Modify: `src/hooks/useLocalStats.ts` (add after `saveDailyProgress`)
- Test: `tests/local-stats.test.ts` (new `describe` block at the end)

**Interfaces:**
- Consumes: existing `StorageLike`, `STORAGE_VERSION`, `migrateDailyProgress(raw, genreId, date)`, `getBrowserLocalStorage()`.
- Produces:

```ts
export interface EnumerableStorageLike extends StorageLike {
  readonly length: number;
  key(index: number): string | null;
}
export interface CollectionEntry {
  genreId: string;
  date: string;              // YYYY-MM-DD
  status: "won" | "lost";
  attempts: number;          // guesses.length
  answer: Track;
}
export function loadRecordCollection(
  storage?: EnumerableStorageLike | null,
): CollectionEntry[];
```

Only keys matching `riffld:v${STORAGE_VERSION}:daily:<genreId>:<YYYY-MM-DD>` are read. Parse `genreId` as everything between `daily:` and the last `:`. Pass the parsed JSON through `migrateDailyProgress`. Keep entries with status `won` or `lost` and a defined `answer`. Sort by `date` descending, then `genreId` ascending. Any JSON parse error skips that key; the function never throws. With `null` storage it returns `[]`. The default argument reads `window.localStorage` only when `typeof window !== "undefined"` (reuse the guard pattern in `getBrowserLocalStorage`, narrowing to `EnumerableStorageLike` with a type guard, not `as`).

- [ ] **Step 1: Write the failing tests**

Build a `Map`-backed fake implementing `EnumerableStorageLike`. Use a real track object from `getCatalog().tracks[0]` as the answer so no track data is invented.

```ts
describe("loadRecordCollection", () => {
  it("returns finished daily rounds with answers, newest first", () => {
    // seed: won pop.x 2026-12-10, lost rock.y 2026-12-12, won hip-hop.z 2026-12-12
    // expect order: hip-hop.z 12-12, rock.y 12-12, pop.x 12-10
    // expect attempts equals guesses.length and status matches
  });
  it("skips in-progress rounds and finished rounds without an answer", () => {
    // seed status "playing" with guesses, and status "won" with answer omitted
    // expect []
  });
  it("ignores other key versions, unrelated keys, and corrupt JSON without throwing", () => {
    // seed riffld:v0:daily:..., riffld:v1:stats, "theme", and riffld:v1:daily:pop.x:2026-12-01 = "{not json"
    // expect []
  });
  it("returns an empty list for null storage", () => {
    expect(loadRecordCollection(null)).toEqual([]);
  });
});
```

Write each test body in full with the concrete seeded objects described in the comments (use `saveDailyProgress(..., fakeStorage)` to seed valid entries so the format stays in sync with production).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/local-stats.test.ts -t loadRecordCollection`
Expected: FAIL, `loadRecordCollection` is not exported.

- [ ] **Step 3: Implement `loadRecordCollection`** per Interfaces.

- [ ] **Step 4: Run the full local-stats suite**

Run: `npx vitest run tests/local-stats.test.ts`
Expected: PASS, including all pre-existing tests.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useLocalStats.ts tests/local-stats.test.ts
git commit -m "feat(ui): add read-only record collection loader"
```

---

### Task 5: Motion helpers and hooks

**Files:**
- Create: `src/lib/motion.ts`
- Create: `src/hooks/usePrefersReducedMotion.ts`
- Create: `src/hooks/usePlatterRotation.ts`
- Create: `src/hooks/useSequence.ts`
- Test: `tests/motion.test.ts`

**Interfaces:**
- Produces in `src/lib/motion.ts`:

```ts
export const MOTION_MS = {
  quick: 160,
  standard: 480,
  slow: 900,
  cinematic: 1600,
} as const;

export const PLATTER_RPM = 33.333;
export const PLATTER_TARGET_DEG_PER_SEC = (PLATTER_RPM * 360) / 60; // 200 deg/s
export const PLATTER_SPINUP_MS = 550;
export const PLATTER_COAST_MS = 750;

export interface SequenceStep<T extends string = string> {
  id: T;
  durationMs: number;
}

export function getStaggerDelayMs(
  index: number,
  stepMs: number = 60,
  maxTotalMs: number = 480,
): number;

export function stepPlatterVelocity(
  currentDegPerSec: number,
  isSpinning: boolean,
  dtMs: number,
): number;

export function getSequenceStepAt<T extends string>(
  steps: readonly SequenceStep<T>[],
  elapsedMs: number,
): { step: T | "done"; index: number };

export function getSequenceTotalMs(
  steps: readonly SequenceStep[],
): number;
```

- Produces in `src/hooks/usePrefersReducedMotion.ts`:
  - `export function usePrefersReducedMotion(): boolean;`
  - Defaults to `false` during SSR, subscribes to `window.matchMedia("(prefers-reduced-motion: reduce)")` in `useEffect` with cleanup.
- Produces in `src/hooks/usePlatterRotation.ts`:
  - `export function usePlatterRotation(ref: RefObject<SVGGElement | null>, isSpinning: boolean): void;`
  - Uses `usePrefersReducedMotion()`. When reduced motion is on, does nothing. Otherwise runs a `requestAnimationFrame` loop while `isSpinning` or `velocity > 0.5`, advancing velocity via `stepPlatterVelocity`, integrating angle modulo 360, and writing `rotate(${angle} ${PLATTER_CENTER} ${PLATTER_CENTER})` to `ref.current`'s `transform` attribute. Stops the loop as soon as velocity reaches 0 and cleans up on unmount.
- Produces in `src/hooks/useSequence.ts`:
  - `export interface UseSequenceResult<T extends string> { step: T | "done"; isRunning: boolean; skip: () => void; }`
  - `export function useSequence<T extends string>(steps: readonly SequenceStep<T>[], active: boolean): UseSequenceResult<T>;`
  - When `active` is false, returns `{ step: "done", isRunning: false, skip }`. When `active` becomes true and reduced motion is on, jumps straight to `"done"`. Otherwise schedules `setTimeout` transitions per step (with cleanup on unmount or `skip()`). Calling `skip()` immediately sets step to `"done"`.

- [ ] **Step 1: Write the failing tests in `tests/motion.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import {
  getStaggerDelayMs,
  stepPlatterVelocity,
  getSequenceStepAt,
  getSequenceTotalMs,
  PLATTER_TARGET_DEG_PER_SEC,
  PLATTER_SPINUP_MS,
  PLATTER_COAST_MS,
} from "@/lib/motion";

describe("getStaggerDelayMs", () => {
  it("multiplies index by stepMs and caps at maxTotalMs", () => {
    expect(getStaggerDelayMs(0, 60, 480)).toBe(0);
    expect(getStaggerDelayMs(3, 60, 480)).toBe(180);
    expect(getStaggerDelayMs(20, 60, 480)).toBe(480);
  });
  it("clamps negative indices to 0", () => {
    expect(getStaggerDelayMs(-2, 60, 480)).toBe(0);
  });
});

describe("stepPlatterVelocity", () => {
  it("ramps smoothly toward target speed when spinning and caps at target", () => {
    const mid = stepPlatterVelocity(0, true, PLATTER_SPINUP_MS / 2);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(PLATTER_TARGET_DEG_PER_SEC);
    const full = stepPlatterVelocity(0, true, PLATTER_SPINUP_MS * 2);
    expect(full).toBe(PLATTER_TARGET_DEG_PER_SEC);
  });
  it("coasts smoothly down to 0 when stopped and never goes negative", () => {
    const mid = stepPlatterVelocity(PLATTER_TARGET_DEG_PER_SEC, false, PLATTER_COAST_MS / 2);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(PLATTER_TARGET_DEG_PER_SEC);
    const stopped = stepPlatterVelocity(PLATTER_TARGET_DEG_PER_SEC, false, PLATTER_COAST_MS * 2);
    expect(stopped).toBe(0);
  });
  it("clamps non-finite or negative dtMs to no change", () => {
    expect(stepPlatterVelocity(100, true, -10)).toBe(100);
    expect(stepPlatterVelocity(100, false, Number.NaN)).toBe(100);
  });
});

describe("getSequenceStepAt", () => {
  const steps = [
    { id: "lift", durationMs: 400 },
    { id: "slide", durationMs: 600 },
    { id: "flip", durationMs: 600 },
  ] as const;

  it("computes total duration", () => {
    expect(getSequenceTotalMs(steps)).toBe(1600);
  });
  it("returns the active step for elapsed timestamps and done past the end", () => {
    expect(getSequenceStepAt(steps, 0)).toEqual({ step: "lift", index: 0 });
    expect(getSequenceStepAt(steps, 399)).toEqual({ step: "lift", index: 0 });
    expect(getSequenceStepAt(steps, 400)).toEqual({ step: "slide", index: 1 });
    expect(getSequenceStepAt(steps, 1000)).toEqual({ step: "flip", index: 2 });
    expect(getSequenceStepAt(steps, 1600)).toEqual({ step: "done", index: 3 });
  });
  it("returns done immediately for an empty sequence", () => {
    expect(getSequenceStepAt([], 0)).toEqual({ step: "done", index: 0 });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/motion.test.ts`
Expected: FAIL, cannot resolve `@/lib/motion`.

- [ ] **Step 3: Implement `src/lib/motion.ts` and the three hooks**

In `stepPlatterVelocity`, clamp `dtMs` to `[0, 100]` (when finite and positive, or allow full `dtMs` for test steps while guarding `<= 0` and non-finite): `rate = isSpinning ? PLATTER_TARGET_DEG_PER_SEC / PLATTER_SPINUP_MS : -PLATTER_TARGET_DEG_PER_SEC / PLATTER_COAST_MS`, clamped to `[0, PLATTER_TARGET_DEG_PER_SEC]`. In `usePlatterRotation`, clamp each frame's `dtMs` to at most `100` so background tabs do not jump.

- [ ] **Step 4: Run tests and checks**

Run: `npm run typecheck && npm run lint && npx vitest run tests/motion.test.ts`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/motion.ts src/hooks/usePrefersReducedMotion.ts src/hooks/usePlatterRotation.ts src/hooks/useSequence.ts tests/motion.test.ts
git commit -m "feat(ui): add cinematic motion helpers and platter/sequence hooks"
```

---

### Task 6: Stamps, key caps, and the paper modal

**Files:**
- Modify: `src/components/ui/FeedbackBadge.tsx`
- Modify: `src/components/ui/Modal.tsx`
- Test: `tests/feedback-meta.test.ts`

**Interfaces:**
- `FeedbackMeta` becomes:

```ts
export interface FeedbackMeta {
  stampLabel: string;     // "Sold" | "Artist" | "Nope" | "Skip"
  description: string;    // "correct song", "right artist, wrong song", "wrong artist and song", "skipped attempt"
  ariaLabel: string;      // "Correct song", "Right artist, wrong song", "Wrong artist and song", "Skipped attempt"
  stampClass: string;     // border + text color tokens, e.g. "border-stamp-green text-stamp-green"
}
export function getFeedbackMeta(feedback: GuessFeedback): FeedbackMeta;
export function Stamp(props: { feedback: GuessFeedback; size?: "sm" | "lg" }): React.JSX.Element;
```

- Keep `FeedbackIcon`, `Kbd`, `formatDurationClock`, `getNextUtcRolloverCountdown` exports and signatures. `Kbd` is restyled as a cream key cap. Remove `FeedbackSquareBadge` and the old `badgeClass` / `padClass` / `textClass` fields; fix every caller in the same commit (callers are in `GuessList`, `SnippetPlayer`, `ResultModal`, `TopNav`; temporary minimal edits are fine since those files are rewritten in later tasks).
- `Stamp` renders a rotated (-4deg) bordered box with `FeedbackIcon` plus `stampLabel` in `font-label uppercase`, `role="img"` and `aria-label={ariaLabel}`, and `animate-stamp-land`.
- `ModalProps` unchanged. Visual change only: backdrop `bg-vinyl/70` with opacity fade (`--duration-standard`), dialog `texture-paper text-ink` with a torn-top edge (CSS `mask` with a zigzag `linear-gradient`), `animate-paper-in` entrance (slides in like paper handed across the counter), and the header in `font-display`. Focus trap and Esc logic unchanged.

- [ ] **Step 1: Write the failing test `tests/feedback-meta.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { getFeedbackMeta } from "@/components/ui/FeedbackBadge";
import type { GuessFeedback } from "@/types/catalog";

const ALL: GuessFeedback[] = ["correct", "artist", "wrong", "skipped"];

describe("getFeedbackMeta stamps", () => {
  it("gives every feedback a short text label and an aria label, so color is never the only signal", () => {
    for (const f of ALL) {
      const meta = getFeedbackMeta(f);
      expect(meta.stampLabel.length).toBeGreaterThan(0);
      expect(meta.stampLabel.split(" ").length).toBeLessThanOrEqual(3);
      expect(meta.ariaLabel.length).toBeGreaterThan(0);
    }
  });
  it("uses distinct stamp labels", () => {
    expect(new Set(ALL.map((f) => getFeedbackMeta(f).stampLabel)).size).toBe(4);
  });
  it("uses the agreed copy", () => {
    expect(ALL.map((f) => getFeedbackMeta(f).stampLabel)).toEqual(["Sold", "Artist", "Nope", "Skip"]);
    expect(getFeedbackMeta("artist").ariaLabel).toBe("Right artist, wrong song");
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx vitest run tests/feedback-meta.test.ts`
Expected: FAIL, `stampLabel` is undefined.

- [ ] **Step 3: Implement the new meta, `Stamp`, `Kbd` styling, and `Modal` styling; patch callers.**

- [ ] **Step 4: Verify**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/FeedbackBadge.tsx src/components/ui/Modal.tsx tests/feedback-meta.test.ts src/components
git commit -m "feat(ui): add rubber stamp feedback and paper modal"
```

---

### Task 7: Shop sign header, member card, liner notes, collection shelf

**Files:**
- Rewrite: `src/components/ui/TopNav.tsx`
- Create: `src/components/ui/MemberCard.tsx`
- Create: `src/components/ui/LinerNotes.tsx`
- Create: `src/components/ui/CollectionShelf.tsx`

**Interfaces:**
- `TopNavProps` unchanged (`activeGenreId?`, `activeGenreName?`, `puzzleNumber?`). Open-modal state becomes `useState<"shelf" | "card" | "notes" | null>`.
- Consumes: `getPunchCardState`, `PUNCH_CARD_SIZE` (Task 2); `getSleeveDesign` (Task 3); `loadRecordCollection`, `CollectionEntry` (Task 4); `loadAllGenreStats` (existing); `Modal`, `Stamp` (Task 6).
- Produces:

```ts
// MemberCard.tsx
export interface MemberCardProps {
  stats: LocalGenreStats;      // already aggregated by the caller
  scopeLabel: string;          // channel name, or "All crates"
}
export function MemberCard(props: MemberCardProps): React.JSX.Element;

// LinerNotes.tsx
export function LinerNotes(): React.JSX.Element;  // static content, no props

// CollectionShelf.tsx
export function CollectionShelf(): React.JSX.Element; // loads collection in an effect on mount
```

- The stats aggregation that lives in `TopNav` today (single channel vs all channels) moves into a pure function in `TopNav.tsx`: `function aggregateStats(all: Record<string, LocalGenreStats>, activeGenreId?: string): LocalGenreStats` (sum played and wins and distribution, max of streaks). It stays file-private.
- Header copy: sign "Riffld Records"; chalkboard "Drop #N" and "Next drop HH:MM"; buttons "Shelf", "Card", "Notes" each with a lucide icon (`Library`, `IdCard`, `NotebookText`) and `aria-label` "Open collection shelf", "Open member card", "Open how to play".
- Header at 360px: sign on the first row, chalkboard and three icon buttons on the second row; button text labels hidden under `sm` but `aria-label` stays.
- `LinerNotes` copy (exact):
  - Heading: "Liner notes"
  - "Pull a record from any crate."
  - "Hit Play to hear the first second. Every guess or skip unlocks more: 1s, 2s, 4s, 7s, 11s, 16s." (render the durations from `SNIPPET_DURATIONS_MS`, do not hardcode them)
  - Stamp key: each `Stamp` with its `description`.
  - "A new daily drop lands at 00:00 UTC."
- `CollectionShelf`: spines are vertical buttons (`writing-mode: vertical-rl`) colored by `getSleeveDesign(entry.answer.id).palette.background`, labelled with channel id's last segment and the date; `aria-label` "<title> by <artist>, <date>, Sold" or "... Missed". Spines cascade onto the shelf with `animate-rise-in` and `getStaggerDelayMs(index, 50, 450)`, and hovering or selecting a spine pulls it out smoothly (`transition-transform duration-[var(--duration-standard)] ease-groove`). Selecting a spine shows a small `RecordSleeve` preview. Since `RecordSleeve` is built in Task 12, render a plain sleeve block here (palette background, title, artist, catalog number) and swap to `RecordSleeve` in Task 12 Step 4. Empty state copy: "Shelf is empty" / "Finished dailies land here."
- `MemberCard`: punch card grid of `PUNCH_CARD_SIZE` holes, punched holes drawn as cut-outs with `aria-hidden`, one visually hidden line "Streak N days"; "Cards filled: N" only when `filledCards > 0`; numbers Played / Win % / Streak / Best; distribution as six price-tag bars labelled 1 to 6 with counts, widths as percentages of the max (inline `style={{ width }}` is allowed for data-driven widths).

- [ ] **Step 1: Build `MemberCard`, `LinerNotes`, `CollectionShelf`.**
- [ ] **Step 2: Rewrite `TopNav` to the sign layout and wire the three modals.** Keep the existing 30s countdown interval with cleanup.
- [ ] **Step 3: Verify code**

Run: `npm run typecheck && npm run lint && npm run test && wc -l src/components/ui/*.tsx`
Expected: all pass; every file under about 200 lines.

- [ ] **Step 4: Visual verification** (procedure above) on `/` and `/play/pop`. Extra checks: each of the three modals opens with Enter, traps focus, closes with Esc and returns focus to its button; the shelf shows the empty state in a fresh browser profile.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui
git commit -m "feat(ui): shop sign header with shelf, member card, and liner notes"
```

---

### Task 8: Crate wall home

**Files:**
- Rewrite: `src/components/genre/GenrePicker.tsx`
- Create: `src/components/genre/Crate.tsx`
- Modify: `src/app/page.tsx` (wrapper classes only; data building unchanged)

**Interfaces:**
- `GenrePickerProps` unchanged. Keep `getRootProgressSummary` and the today's-progress loading effect as they are.
- Produces:

```ts
export type CrateSticker =
  | { kind: "in_progress"; attempt: number }
  | { kind: "won" }
  | { kind: "lost" }
  | null;
export interface CrateProps {
  root: RootChannelItem;
  sticker: CrateSticker;
  isOpen: boolean;
  onOpen: () => void;
}
export function Crate(props: CrateProps): React.JSX.Element;
```

- `Crate` is a single `<button>` with `aria-expanded={isOpen}` and `aria-controls="crate-browser"`. Contents: `texture-kraft` box, a divider card in `font-marker` with the genre name, "N records" and "N subgenres" in `font-label`, three offset sleeve tops colored from `getSleeveDesign(root.id)` (seeded by genre ID, not a track, so no spoiler), and the sticker: "In play 3/6", "Sold", or "Missed" as a round price sticker with matching text.
- Crate motion: on initial load, crates settle in with `animate-rise-in` and `getStaggerDelayMs(index, 60, 420)`. On hover (pointer devices only), the three peeking sleeve tops fan upward by 4px/8px/12px using `--duration-standard` and `--ease-groove`. When a crate is open, it lifts forward (`scale-102`, deeper shadow) while sibling crates dim to `opacity-70` smoothly (`--duration-standard`). Every crate uses `pressable`.
- Grid: `grid-cols-2 gap-3` at base, `sm:grid-cols-3`, `lg:grid-cols-4`. The crate browser (Task 9) renders directly below the grid row containing the open crate on large screens and directly below the open crate on mobile; simplest acceptable implementation: render it below the whole grid and scroll it into view on open (`scrollIntoView({ block: "nearest" })`, instant when reduced motion is set).
- Keyboard: Tab moves between crates in DOM order (no roving tabindex needed). Opening a crate moves focus to the crate browser heading.
- Remove the old totals header; replace with a single shop-window line: "8 crates, 1,234 records" (numbers from props).
- `src/app/page.tsx`: outer `div` loses zinc classes (body already has the wood surface).

- [ ] **Step 1: Build `Crate`.**
- [ ] **Step 2: Rewrite `GenrePicker`** to the crate grid, keeping `SubgenreDrawer` rendering as-is for now (it is restyled in Task 9).
- [ ] **Step 3: Verify code**: `npm run typecheck && npm run lint && npm run test`
- [ ] **Step 4: Visual verification** on `/` and `/?genre=rock`. Extra checks: `?genre=rock` opens the rock crate on load; two crates per row at 360px; stickers show for a channel after finishing one daily round there.
- [ ] **Step 5: Commit**

```bash
git add src/components/genre src/app/page.tsx
git commit -m "feat(ui): crate wall home page"
```

---

### Task 9: Crate browser with flippable sleeves

**Files:**
- Rewrite: `src/components/genre/SubgenreDrawer.tsx`
- Create: `src/components/genre/ChannelLinks.tsx`
- Modify: `src/components/genre/GenrePicker.tsx` (drop the mode state and `onModeChange` prop wiring)

**Interfaces:**
- `MicroChannelItem`, `SubgenreSectionItem`, `RootChannelItem` stay exported from `SubgenreDrawer.tsx` unchanged (page.tsx imports them).
- `SubgenreDrawerProps` becomes:

```ts
export interface SubgenreDrawerProps {
  rootGenre: RootChannelItem;
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>;
  onClose: () => void;
}
```

- Produces:

```ts
export interface ChannelLinksProps {
  channelId: string;
  dailyEligible: boolean;
  progress?: DailyRoundProgress;
}
export function ChannelLinks(props: ChannelLinksProps): React.JSX.Element;
```

`ChannelLinks` renders "Daily" (to `/daily/<id>`, only when `dailyEligible`) and "Practice" (to `/play/<id>`) as `next/link` elements styled as sticker buttons; when `progress` exists, the Daily link text becomes "Resume" (playing with guesses), "Sold" (won), or "Missed" (lost) with the same href. The link `aria-label` always includes the channel name and mode, for example "Daily, Shoegaze".

- Crate browser layout: `id="crate-browser"`, `role="region"`, `aria-labelledby` its heading (`font-display`, root name). Unfolds smoothly via a `grid-template-rows: 0fr -> 1fr` wrapper (`--duration-slow`, `--ease-groove`). A "Whole crate" row first with `ChannelLinks` for the root. Then subgenre sleeves in a horizontal scroll strip (`overflow-x-auto snap-x`, the strip scrolls, not the page). Sleeves fan in with `animate-rise-in` and `getStaggerDelayMs(index, 55, 440)`. Each sleeve is a `<button aria-pressed>`; the selected sleeve tilts forward (`[transform:perspective(800px)_rotateX(8deg)]` via a utility defined in `globals.css`, not an arbitrary value in JSX) and the others lean back, transitioning over `--duration-standard` with `--ease-settle`. Below the strip, the selected subgenre's micro-genres render as divider tabs, each with its name, track count, and `ChannelLinks`. If a subgenre has no children, it shows its own `ChannelLinks` (current behavior: `microNodes` falls back to `[sub]`).
- Keyboard: Left / Right arrow moves selection between sleeves when a sleeve has focus; Esc calls `onClose` and returns focus to the crate button.
- Close button: "Close" with `X` icon.

- [ ] **Step 1: Build `ChannelLinks`.**
- [ ] **Step 2: Rewrite `SubgenreDrawer` as the crate browser; add the tilt utilities to `globals.css`.**
- [ ] **Step 3: Remove mode state from `GenrePicker`; pass `onClose`.**
- [ ] **Step 4: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/genre/*.tsx`
- [ ] **Step 5: Visual verification** on `/?genre=electronic` with reduced motion on and off. Extra checks: reaching a practice game from a cold load takes at most 3 interactions (crate, sleeve, Practice); arrow keys move between sleeves; Esc closes and focus returns to the crate; no tilt animation under reduced motion.
- [ ] **Step 6: Commit**

```bash
git add src/components/genre src/app/globals.css
git commit -m "feat(ui): crate browser with sleeves and channel links"
```

---

### Task 10: Turntable and plinth controls

**Files:**
- Create: `src/components/game/Turntable.tsx`
- Rewrite: `src/components/game/SnippetPlayer.tsx`

**Interfaces:**
- Consumes: `getGrooveRings`, `getUnlockedRingCount`, `getTonearmAngleDeg`, `PLATTER_SIZE`, `PLATTER_CENTER`, `LABEL_RADIUS` (Task 2); `usePlatterRotation` (Task 5).
- Produces:

```ts
export interface TurntableProps {
  unlockedRings: number;            // 1..6
  isSpinning: boolean;
  tonearmAngleDeg: number;
  state: "idle" | "cueing" | "playing" | "skipping";
}
export function Turntable(props: TurntableProps): React.JSX.Element;
```

- `SnippetPlayerProps` unchanged, so `GameBoard` does not change in this task.
- `Turntable` is purely presentational and `aria-hidden="true"`; all information it shows is also exposed by `SnippetPlayer` as text. SVG `viewBox="0 0 200 200"` for the platter inside a plinth `div` (`texture-wood`, rounded).
  - **Platter spin-up and coast-down:** attach a `ref` to the platter `<g>` and call `usePlatterRotation(platterRef, isSpinning)`. Do not use a hard-starting CSS keyframe loop; the hook eases velocity up over `PLATTER_SPINUP_MS` and coasts down over `PLATTER_COAST_MS`, and does nothing under reduced motion.
  - **Groove unlock sweep:** one `<circle>` per ring with `r` at the ring's mid radius and `strokeWidth` equal to its width. Unlocked rings `stroke-vinyl-groove` with a highlight stroke whose `stroke-dasharray` equals the ring circumference and `stroke-dashoffset` transitions from circumference to `0` over `--duration-slow` with `--ease-groove` when a new ring unlocks. Locked rings sit at 35% opacity.
  - **Center label:** `label-red` disc, "RIFFLD" in display font, small "33 1/3", with a subtle warm specular sheen that stays fixed while the grooves turn beneath it.
  - **Tonearm:** a separate SVG positioned top-right of the platter, rotated by `tonearmAngleDeg` around its pivot with `transition: transform var(--duration-slow) var(--ease-settle)` when swinging between rest and the record, and `transition: transform 250ms linear` while tracking inward during play (off under reduced motion via the global guard). `state === "cueing"` lifts the arm (`translateY(-4px)`) with a subtle shadow offset; `state === "skipping"` shows a "Skipping" sticker on the plinth.
- Size: `w-full max-w-sm aspect-square` so it scales down at 360px.
- `SnippetPlayer` composition:
  - Header line in `font-mono`: elapsed / unlocked clock (existing `formatDurationClock`), `aria-live="polite"` as today.
  - `Turntable` with `unlockedRings = getUnlockedRingCount(attempt, roundStatus)`, `isSpinning = status === "playing"`, `tonearmAngleDeg = getTonearmAngleDeg(elapsedMs, status === "playing")`, state mapped from `AudioSnippetStatus` (`idle -> idle`, `loading -> cueing`, `playing -> playing`, `error -> skipping`).
  - The existing 16-step `role="progressbar"` stays (restyled as a strip of groove ticks under the platter) so screen readers keep the same semantics.
  - Plinth buttons (all using `pressable`): Play / Stop key (`Play` / `Square` icons, text "Play" / "Stop", min 48px tall); Retry replaces it in the error state ("Retry", `RotateCcw`); Skip key with text "Skip +Ns" where N is the next unlock delta computed as today (when on the last attempt the label is just "Skip"). Audio starts immediately on click or Space with zero artificial delay.
  - Last-guess line uses `Stamp size="sm"` plus the guessed title.
  - Keep the Space shortcut effect exactly as it is.
- Split rule: if `SnippetPlayer.tsx` exceeds about 200 lines, move the plinth buttons into a file-private component in the same file first; only create a new file if it still exceeds the limit.

- [ ] **Step 1: Build `Turntable`.**
- [ ] **Step 2: Rewrite `SnippetPlayer`.**
- [ ] **Step 3: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/Turntable.tsx src/components/game/SnippetPlayer.tsx`
- [ ] **Step 4: Visual and audio verification** on `/play/pop` (practice, so no daily state is consumed). Extra checks: Play starts audio immediately while the platter spins up smoothly and the arm swings onto the record; when audio stops, the platter coasts to a stop and the arm returns to rest; Skip sweeps the newly unlocked groove ring around the record; Space toggles play when the input is not focused; with reduced motion the platter does not spin and the arm jumps. Simulate an error by blocking `/api/audio/*` in the browser and confirm the "Skipping" sticker and Retry.
- [ ] **Step 5: Commit**

```bash
git add src/components/game/Turntable.tsx src/components/game/SnippetPlayer.tsx
git commit -m "feat(ui): turntable snippet player with groove rings and tonearm"
```

---

### Task 11: Sleeve-back tracklist and index card search

**Files:**
- Rewrite: `src/components/game/GuessList.tsx`
- Modify: `src/components/game/GuessInput.tsx`
- Create: `src/components/game/GuessOption.tsx`

**Interfaces:**
- Consumes: `getTracklistSlotLabel` (Task 2), `Stamp`, `getFeedbackMeta` (Task 6).
- `GuessListProps` unchanged. `GuessList` export kept; `AttemptPads` export removed (its only caller, `GameBoard`, drops it in Task 12; until then, delete the `AttemptPads` usage in `GameBoard` in this task so the build stays green).
- `GuessInputProps` unchanged. Combobox state, Fuse config, ARIA attributes, and keyboard handling unchanged. Only markup classes change, plus option rendering moves to:

```ts
export interface GuessOptionProps {
  id: string;                 // option element id used by aria-activedescendant
  track: AutocompleteTrack;
  query: string;
  isActive: boolean;
  onSelect: (trackId: string) => void;
}
export function GuessOption(props: GuessOptionProps): React.JSX.Element;
```

`highlightMatch` moves into `GuessOption.tsx` with it.
- Tracklist: a `texture-paper` panel titled "Tracklist" with the channel name in `font-marker`. Six rows as an ordered list (`<ol>`), each row: slot label (`A1`..`B3`) in `font-mono`, then either the guess title and artist in `font-marker` with a `Stamp` on the right, the current slot marked "Now playing" with a small spinning-record icon (static under reduced motion), or an empty ruled line. Newly added guess text reveals left-to-right via a CSS `clip-path: inset(0 100% 0 0)` to `inset(0 0 0 0)` keyframe (`--duration-standard`, `--ease-groove`), like marker ink being written, and its `Stamp` lands after a `220ms` delay with `animate-stamp-land` (instant under reduced motion, never blocking the next guess). Skipped rows show "Skipped" in place of a title. After a loss, no answer is shown here (the reveal is in the result modal).
- Search: input styled as an index card (`texture-paper`, ruled lines, `font-marker` placeholder "Search the crate"); dropdown opens with `animate-paper-in` (`--duration-standard`), options as stacked index cards with title in `font-label` and artist in `font-mono`. Empty state copy: "No match". Disabled state: input greyed with text "Round over" in the placeholder.

- [ ] **Step 1: Extract `GuessOption` with no visual change, run `npm run typecheck && npm run test`.**
- [ ] **Step 2: Restyle `GuessInput` and `GuessOption`.**
- [ ] **Step 3: Rewrite `GuessList` as the tracklist; remove `AttemptPads` and its usage.**
- [ ] **Step 4: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/Guess*.tsx`
- [ ] **Step 5: Visual verification** on `/play/rock`. Extra checks: type a partial title, arrow down, Enter submits; a stamp appears on A1 with its text visible; Tab order is search input, Skip, Play; screen reader name of each row includes the slot, title, and stamp label.
- [ ] **Step 6: Commit**

```bash
git add src/components/game
git commit -m "feat(ui): sleeve-back tracklist and index card search"
```

---

### Task 12: Listening booth layout, sleeve reveal, and receipt

**Files:**
- Modify: `src/components/game/GameBoard.tsx`
- Create: `src/components/game/RoundFooter.tsx`
- Create: `src/components/game/RecordSleeve.tsx`
- Create: `src/components/game/ShareReceipt.tsx`
- Create: `src/components/game/PreviewPlayer.tsx`
- Rewrite: `src/components/game/ResultModal.tsx`
- Modify: `src/components/ui/CollectionShelf.tsx` (swap the placeholder sleeve for `RecordSleeve`)
- Modify: `src/app/daily/[genre]/page.tsx`, `src/app/play/[genre]/page.tsx` (wrapper classes only)

**Interfaces:**
- Consumes: `getSleeveDesign`, `SleeveDesign` (Task 3); `MemberCard` (Task 7); `Stamp` (Task 6); `formatShareText` (existing, unchanged).
- `GameBoardProps`, `ChannelBreadcrumb`, and `ResultModalProps` unchanged.
- Produces:

```ts
// RecordSleeve.tsx
export interface RecordSleeveProps {
  title: string;
  artist: string;
  design: SleeveDesign;
  size?: "sm" | "lg";
}
export function RecordSleeve(props: RecordSleeveProps): React.JSX.Element;

// ShareReceipt.tsx
export interface ShareReceiptProps {
  shareText: string;     // exactly what formatShareText returned
  dateLabel: string;     // YYYY-MM-DD UTC, or "Practice"
}
export function ShareReceipt(props: ShareReceiptProps): React.JSX.Element; // owns copied state and the Share button

// PreviewPlayer.tsx
export interface PreviewPlayerProps { audioTargetId: string | null; }
export function PreviewPlayer(props: PreviewPlayerProps): React.JSX.Element; // moved logic from ResultModal, unchanged behavior

// RoundFooter.tsx
export interface RoundFooterProps {
  status: RoundStatus;
  guessCount: number;
  mode: GameMode;
  audioStatus: AudioSnippetStatus;
  isResultModalDismissed: boolean;
  onShowResults: () => void;
  onNextRound: () => void;
}
export function RoundFooter(props: RoundFooterProps): React.JSX.Element;
```

- `GameBoard` layout: breadcrumb becomes a shelf divider tab (root name links to `/?genre=<root>`, trail in `font-marker`); status line "Drop #N, try 3 of 6" or "Practice, try 3 of 6" in `font-mono`. Grid `lg:grid-cols-[1fr_380px]` stays (that arbitrary value is layout, not color; keep it as is). Left column: booth panel (`texture-wood` plinth) with channel name in `font-display` and `SnippetPlayer`. Right column: `GuessInput`, `GuessList`. `RoundFooter` holds the finished-round bar (copy: win "Sold in N!", loss "Missed it"; buttons "Results" and, in practice, "Next record") and the keyboard hint keys currently inline in `GameBoard`. `GameBoard` ends under about 200 lines.
- `RecordSleeve`: square sleeve, background and ink from the palette lookup object, pattern drawn as inline SVG per `SleevePattern` (six small `case` branches), rotated by `rotationDeg`, title in `font-display`, artist in `font-label`, catalog number in `font-mono` top-right, a vinyl disc peeking from the right edge that glides out softly (`--duration-slow`, `--ease-groove`) when mounted.
- `ShareReceipt`: `font-mono`, `bg-paper`, zigzag top and bottom edges (CSS mask), header "RIFFLD RECORDS", the date label, each line of `shareText` on its own row (`whitespace-pre`), a dashed rule, "THANK YOU". Lines print out in sequence using `animate-rise-in` with `getStaggerDelayMs(index, 70, 420)` (instant under reduced motion). Share button text "Share" / "Copied" using `pressable` and the existing clipboard logic moved from `ResultModal` (keep its error handling as is).
- `ResultModal` order: heading ("Sold!" on win, "Missed it" on loss; `font-display`), `RecordSleeve` (only when `answer !== null`; seed `answer.id`), title and artist as text, `PreviewPlayer`, external link ("Listen" with `ExternalLink` icon, same URLs as today), `ShareReceipt`, `MemberCard` (scope label is the channel name), and in practice "Next record". Daily mode shows "Next drop HH:MM".
- Spoiler rule: `RecordSleeve` must only be constructed from `answer`. Never call `getSleeveDesign` with `audioTargetId`.

- [ ] **Step 1: Move preview logic into `PreviewPlayer` and clipboard logic into `ShareReceipt` with current visuals; run `npm run typecheck && npm run test`.**
- [ ] **Step 2: Build `RecordSleeve` and wire `ResultModal` to the new order and look.**
- [ ] **Step 3: Build `RoundFooter`; restyle `GameBoard`; update the two game pages' wrappers.**
- [ ] **Step 4: Swap the shelf placeholder for `RecordSleeve size="sm"`.**
- [ ] **Step 5: Spoiler check**

Run: `grep -n "getSleeveDesign" -r src/components src/app`
Expected: calls only in `ResultModal.tsx` (with `answer.id`), `CollectionShelf.tsx` (with `entry.answer.id`), and `Crate.tsx` (with `root.id`). No call takes `audioTargetId`, `audioToken`, or a value derived from either.

- [ ] **Step 6: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/*.tsx`
- [ ] **Step 7: Visual verification** on `/play/hip-hop` (play a round to a win and a loss with Skip) and one daily channel. Extra checks: the receipt text matches what Share copies; the copied text is byte-identical to the pre-overhaul format (`Riffld #N · Genre · S/6`, grid, streak, URL); the sleeve shows only after the round ends; after finishing the daily, its spine appears on the Shelf; the receipt fits at 360px without horizontal scroll (long genre names wrap or the receipt line scrolls inside the receipt only).
- [ ] **Step 8: Commit**

```bash
git add src/components src/app
git commit -m "feat(ui): listening booth layout, sleeve reveal, and receipt share"
```

---

### Task 13: Cinematic win and loss finale sequences

**Files:**
- Create: `src/components/game/RoundFinale.tsx`
- Modify: `src/components/game/GameBoard.tsx` (mount `RoundFinale` on fresh round completion, open `ResultModal` once the finale completes or is skipped)

**Interfaces:**
- Consumes: `useSequence`, `SequenceStep`, `MOTION_MS` (Task 5); `getSleeveDesign` (Task 3); `RecordSleeve` (Task 12); `RoundStatus`, `Track` (existing).
- Produces:

```ts
export interface RoundFinaleProps {
  status: "won" | "lost";
  answer: Track;
  onComplete: () => void;
}
export function RoundFinale(props: RoundFinaleProps): React.JSX.Element;
```

- **Sequences (using `useSequence`):**
  - Win (`WIN_STEPS`, total `MOTION_MS.cinematic` = 1600ms):
    1. `"lift"` (450ms): vinyl disc lifts off the turntable with a soft upward arc (`--ease-groove`).
    2. `"sleeve"` (650ms): disc slides smoothly into the procedural sleeve (`getSleeveDesign(answer.id)`).
    3. `"turn"` (500ms): sleeve rotates softly (`perspective(1000px) rotateY`) to present the front cover and "Sold!" stamp.
  - Loss (`LOSS_STEPS`, total 1200ms):
    1. `"coast"` (600ms): vinyl slows and dims slightly as the tonearm returns gently to rest.
    2. `"reveal"` (600ms): the sleeve slides up softly with "Missed it".
- **Skippable and accessible:**
  - Announce the outcome immediately on mount via an `aria-live="polite"` region ("Sold! <title> by <artist>" or "Missed it. <title> by <artist>").
  - Any click, tap, or keypress (`keydown` listener with cleanup) calls `skip()` and `onComplete()`. Show a quiet hint "Tap or press any key" in `font-mono`.
  - Under `prefers-reduced-motion: reduce`, `useSequence` finishes immediately so `ResultModal` opens with zero delay.
  - When restoring an already-finished daily round from `localStorage` on page refresh, do NOT replay `RoundFinale` (open `ResultModal` directly). Track whether the round transitioned from `"playing"` in the current session via a ref in `GameBoard`.
- **Spoiler rule:** `RoundFinale` is only rendered when `answer !== null` and `status === "won" || status === "lost"`.

- [ ] **Step 1: Build `RoundFinale.tsx`.**
- [ ] **Step 2: Wire `RoundFinale` in `GameBoard.tsx`** so only a live transition from `"playing"` to `"won" | "lost"` plays the finale, and `onComplete` opens `ResultModal`.
- [ ] **Step 3: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/RoundFinale.tsx src/components/game/GameBoard.tsx`
- [ ] **Step 4: Visual verification** on `/play/pop`. Extra checks: win sequence plays smoothly for ~1.6s then opens `ResultModal`; loss sequence plays smoothly for ~1.2s then opens `ResultModal`; pressing any key or clicking mid-sequence jumps straight to `ResultModal`; refreshing a finished daily opens `ResultModal` without replaying the finale; with reduced motion on, `ResultModal` opens immediately.
- [ ] **Step 5: Commit**

```bash
git add src/components/game/RoundFinale.tsx src/components/game/GameBoard.tsx
git commit -m "feat(ui): add skippable cinematic win and loss finale sequences"
```

---

### Task 14: Crate-to-booth page transitions

**Files:**
- Create: `src/components/ui/TransitionLink.tsx`
- Modify: `src/app/globals.css` (add `@view-transition` and `::view-transition-old/new` rules using `--duration-slow` and `--ease-groove`, gated off under `prefers-reduced-motion: reduce`)
- Modify: `src/components/genre/ChannelLinks.tsx` (use `TransitionLink` instead of raw `next/link`)
- Modify: `src/components/game/Turntable.tsx` (add `view-transition-name: active-record` on the vinyl platter group so the record carries over smoothly when supported)

**Interfaces:**
- Consumes: `usePrefersReducedMotion` (Task 5), `next/link`, `useRouter` from `next/navigation`.
- Produces:

```ts
export interface TransitionLinkProps {
  href: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}
export function TransitionLink(props: TransitionLinkProps): React.JSX.Element;
```

- Behavior: renders a standard `next/link` so right-click, Cmd-click, middle-click, and prefetching work normally. On unmodified left-click, if `prefersReducedMotion` is false and `typeof document.startViewTransition === "function"`, prevents default and runs `document.startViewTransition(() => router.push(href))`. Otherwise falls through to normal Next.js navigation. Never throws if the transition is aborted.

- [ ] **Step 1: Build `TransitionLink.tsx` and add the View Transition CSS rules in `src/app/globals.css`.**
- [ ] **Step 2: Wire `TransitionLink` in `ChannelLinks.tsx` and add the `view-transition-name` utility on the active sleeve and `Turntable` platter.**
- [ ] **Step 3: Verify code**: `npm run typecheck && npm run lint && npm run test`
- [ ] **Step 4: Visual verification** clicking Practice from a crate browser into `/play/pop` and back via the breadcrumb. Extra checks: transition glides smoothly in Chromium; Cmd-click still opens a new tab; with reduced motion on, navigation is instant.
- [ ] **Step 5: Commit**

```bash
git add src/components/ui/TransitionLink.tsx src/components/genre/ChannelLinks.tsx src/components/game/Turntable.tsx src/app/globals.css
git commit -m "feat(ui): add progressive view transitions from crate to listening booth"
```

---

### Task 15: Record not found page and leftover zinc sweep

**Files:**
- Modify: `src/app/not-found.tsx`
- Modify: any file still matching the sweep below

**Interfaces:** none new.

- Not-found: warped record inline SVG (ellipse with a wavy path), heading "Record not found" (`font-display`), line "That crate does not exist.", link "Back to crates" to `/`.

- [ ] **Step 1: Rewrite `not-found.tsx`.**
- [ ] **Step 2: Sweep for the old look**

Run: `grep -rnE "zinc-|orange-|emerald-|amber-|\\[#" src/components src/app`
Expected: no matches. Replace any hit with shop tokens.

- [ ] **Step 3: Verify code**: `npm run typecheck && npm run lint && npm run test && npm run build`
- [ ] **Step 4: Visual verification** on `/does-not-exist` and `/daily/not-a-genre`.
- [ ] **Step 5: Commit**

```bash
git add src
git commit -m "feat(ui): record not found page and theme sweep"
```

---

### Task 16: Full audit and docs

**Files:**
- Modify: `ROADMAP.md` (tick 8.1 to 8.16)
- Modify: `README.md` only if it describes UI visuals that are now wrong (check the Core Loop and screenshots sections; do not rewrite unrelated text)

**Interfaces:** none new.

- [ ] **Step 1: Run the full verification checklist**

Run: `npm run typecheck && npm run lint && npm run test && npm run build`
Expected: all pass, zero lint warnings.

- [ ] **Step 2: Copy rules check**

Run: `grep -rn $'\u2014' src docs` and `perl -CSD -ne 'print "$ARGV:$.: $_" if /[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B1B}\x{2B1C}]/; close ARGV if eof' $(git ls-files src)`
Expected: no em dashes anywhere; emoji matches only inside `FEEDBACK_SQUARES` usage or `GenreNode.emoji` rendering.

- [ ] **Step 3: Dependency check**

Run: `git diff main -- package.json package-lock.json`
Expected: empty.

- [ ] **Step 4: Anti-spoiler check on a daily page**

With the dev server running, have the browser subagent load `/daily/<an eligible channel>`, then search the page HTML, the RSC payload, and all network responses before any guess for the answer's title (get the title by finishing the round in a second, separate browser profile afterward). Expected: no match before the round ends in the first profile.

- [ ] **Step 5: Full visual and motion pass** (procedure above) on `/`, `/?genre=latin`, `/daily/<eligible>`, `/play/<channel>`, win/loss finale, result modal, all three header modals, and not-found, at 360px and 1280px, with reduced motion off and on. Verify smooth platter spin-up/coast-down, non-blocking input during animations, and no horizontal overflow. Save the screenshots to the conversation artifacts folder for the user.

- [ ] **Step 6: Tick Phase 8 in `ROADMAP.md`; commit**

```bash
git add ROADMAP.md README.md
git commit -m "docs: mark record shop UI overhaul complete"
```
