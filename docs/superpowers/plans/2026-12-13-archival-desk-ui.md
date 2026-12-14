# Sunlit Archival Paper & Record Desk UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the cartoony dark-cardboard UI with a realistic sunlit archival paper and walnut/aluminum record desk centered in a `max-w-2xl` middle-third column, featuring a redesigned Riffld vinyl-monogram wordmark and an instant-play All-Genres randomized homepage with persistent `riffld:v1:practice:all` stats and an on-demand 3-tier Crate Picker modal.

**Architecture:** Presentation and homepage-flow overhaul on branch `ui/record-shop` preserving all existing API routes (`/api/audio/[trackId]`, `/api/daily/[genre]`), daily seed determinism, `SNIPPET_DURATIONS_MS`, and Daily `localStorage` keys (`riffld:v1:stats`, `riffld:v1:daily:<genreId>:<date>`). Adds one isolated versioned key (`riffld:v1:practice:all`) for All-Genres Practice stats, client-safe crate progress helpers (`src/lib/crate-progress.ts`), server-only crate tree aggregation (`src/lib/server/crate-tree.ts` so `node:fs` never enters client bundles), and memoized Fuse indexing for 3,082-track search on `/`.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind CSS v4 (`@theme`, `@utility`), `next/font/google` (`Newsreader`, `DM_Sans`, `IBM_Plex_Mono`), inline SVG, CSS transitions/keyframes/3D/View Transitions, `requestAnimationFrame`, Fuse.js, lucide-react, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-13-archival-desk-ui-design.md`

## Global Constraints

- Zero new npm dependencies. `Newsreader`, `DM_Sans`, and `IBM_Plex_Mono` load via `next/font/google`.
- No animation libraries, UI kits, or CSS-in-JS.
- Colors and fonts only through Tailwind theme tokens defined in `src/app/globals.css`. No arbitrary hex values in JSX (`bg-[#...]` is banned). Every text/background pairing must meet WCAG AA (`>= 4.5:1`).
- No `border-2 border-ink`, no hard `0 3px 0` cartoon shadows, no `Shrikhand`, no `Permanent Marker`, and no jagged `torn-top` edges on structural modals (thermal `torn-edges` belong only on `ShareReceipt`).
- No `createMediaElementSource` / `AnalyserNode`. Turntable motion uses `audio.status`, `audio.elapsedMs`, and `usePlatterRotation`.
- `SNIPPET_DURATIONS_MS` stays the single source of snippet durations. Import it, never hardcode 1/2/4/7/11/16.
- Every animated element honors `prefers-reduced-motion: reduce` globally (`globals.css`) and in JS hooks (`usePrefersReducedMotion`).
- Audio starts immediately on click or `Space` with zero artificial delay. Guess input, `Space`, `Enter`, and `Esc` remain responsive during animations.
- Every interactive control has a visible `focus-visible:outline-2 focus-visible:outline-offset-2` focus ring and works cleanly at 360px width with zero horizontal page scroll (`scrollWidth <= 360`).
- Feedback always pairs color with text, icon, and `aria-label`.
- Every component stays under roughly 200 lines; strict TypeScript (`noUncheckedIndexedAccess`, zero `any`); no imports from `@/lib/server/*` or `node:fs` in client modules (`src/components/`, `src/hooks/`, `src/lib/*.ts`).
- `useMemo` is used in `GuessInput` specifically for memoizing `new Fuse(tracks, FUSE_OPTIONS)` across 3,082 tracks; avoid unnecessary `useMemo` / `useCallback` or derived-state `useEffect` elsewhere.
- Track-seeded visuals (`RecordSleeve`, catalog number) render ONLY from a revealed `answer` (or `entry.answer` in Collection Shelf), never from `audioTargetId` or daily `audioToken`.
- Daily `riffld:v1:stats` and `riffld:v1:daily:<genreId>:<date>` formats remain untouched. All-Genres Practice stats live in `riffld:v1:practice:all`.
- No em dashes (`U+2014`) and no stray emojis in code, comments, UI copy, docs, or commit messages (only `FEEDBACK_SQUARES` and `GenreNode.emoji`). Button and label copy stays 1 to 3 words; exclamation mark only in win state (`Sold!`, `Sold in N!`).
- Before each commit: `npm run typecheck`, `npm run lint`, `npm run test` pass, and `grep -rn $'\u2014' src docs` returns nothing.

## Review Focus

1. **3,082-track Fuse typing lag on `/`:** Rebuilding `new Fuse(tracks, FUSE_OPTIONS)` on every keystroke across 3,082 tracks causes visible jank. Pinned to Task 6 (`useMemo` keyed on `tracks` + browser typing check on `/`).
2. **All-Genres Practice stats polluting Daily `riffld:v1:stats` or dropping same-day rounds:** Writing `"all"` into `riffld:v1:stats` would inflate `"Daily Crates"` totals and `computeUpdatedGenreStats` would drop a second round on the same UTC day. Pinned to Task 2 (`riffld:v1:practice:all` + pure tests in `tests/local-stats.test.ts` and `tests/game-state.test.ts`).
3. **Broken `/daily/all` share link when sharing from `/`:** `formatShareText` appends `/daily/${genreId}` by default, which is a 404 for `"all"`. Pinned to Task 2 (`genreId === "all"` emits `${baseUrl}` + unit test in `tests/daily.test.ts`, keeping every channel share link byte-identical).
4. **Daily answer spoilers before round end:** Rendering `RecordSleeve` from `audioTargetId` or passing server-only modules into client components would leak answers. Pinned to Task 4 (`src/lib/server/crate-tree.ts` isolation), Task 8 (`grep -n "getSleeveDesign"`), and Task 10 (raw SSR `curl` + browser check on `/daily/<eligible>`).
5. **360px horizontal overflow or above-the-fold desktop crowding:** Switching to a `max-w-2xl` single-column booth could push search below 800px desktop fold or overflow at 360px if the turntable plinth or receipt is oversized. Pinned to Tasks 3, 5, 7, 8, and 10 browser checks at 360x780 and 1280x800.

## File Map

| File | Status | Responsibility |
|---|---|---|
| `src/app/globals.css` | Modify | Recalibrated sunlit archival `@theme` tokens (`paper`, `sheet`, `metal`, `metal-dark`, `brass`, `desk`, etc.), `surface-sheet`, `surface-walnut`, `surface-aluminum`, realistic `pressable`, drop `torn-top` and `--font-marker` |
| `src/app/layout.tsx` | Modify | Replace fonts with `Newsreader`, `DM_Sans`, `IBM_Plex_Mono` via `next/font/google`, sunlit `texture-paper` body |
| `src/hooks/useLocalStats.ts` | Modify | Add `PRACTICE_ALL_STORAGE_KEY`, `loadPracticeAllStats`, `recordPracticeAllRoundResult` |
| `src/hooks/useGameState.ts` | Modify | Load/persist `riffld:v1:practice:all` when `mode === "infinite" && genreId === "all"`, plus `applyInfiniteAllRoundCompletion` helper |
| `src/lib/share.ts` | Modify | Emit `${baseUrl}` instead of `/daily/all` when `genreId === "all"` |
| `src/lib/crate-progress.ts` | Create | Client-safe channel types (`MicroChannelItem`, `SubgenreSectionItem`, `RootChannelItem`) and progress helpers (`getRootProgressSummary`, `countCompletedRootDailies`, `loadTodayDailyProgressByChannel`) |
| `src/lib/server/crate-tree.ts` | Create | Server-only `ROOT_DISPLAY_ORDER` and `buildRootChannelItems(catalog)` (imports `@/lib/catalog`) |
| `src/components/ui/RiffldLogo.tsx` | Create | Minimal hairline vinyl-groove & spindle SVG monogram + `Newsreader` `Riffld` wordmark |
| `src/components/ui/Modal.tsx` | Modify | Clean elevated `surface-sheet` archival dialog (no `torn-top`) |
| `src/components/ui/FeedbackBadge.tsx` | Modify | Muted double-hairline inked `Stamp` badges + clean keycaps `Kbd` |
| `src/components/ui/TopNav.tsx` | Rewrite | Centered `max-w-2xl` header with `RiffldLogo`, UTC drop indicator, counter buttons, 2-tab Member Card on `/` |
| `src/components/ui/MemberCard.tsx` | Modify | Cotton letterpress loyalty card with recessed die-cut circular punch holes and hairline bars |
| `src/components/ui/LinerNotes.tsx` | Modify | Editorial instruction sheet on `surface-sheet` |
| `src/components/ui/CollectionShelf.tsx` | Modify | Oiled-walnut shelf with `h-52` matte-linen spines and `<RecordSleeve size="sm" />` |
| `src/components/genre/Crate.tsx` | Modify | Matte linen/kraft archival bin card with soft layered sleeve tops and hairline status pill |
| `src/components/genre/SubgenreDrawer.tsx` | Modify | Unfolded bin browser with matte-linen 3D tilt sleeves, `"All"` vs `"Daily only"` filter support |
| `src/components/genre/ChannelLinks.tsx` | Modify | Hairline archival `Daily` / `Practice` `TransitionLink` buttons |
| `src/components/genre/GenrePicker.tsx` | Modify | Centered crate picker view with `"All Genres"` top row, `"All"` vs `"Daily only"` filter toggle, 2x4 bin grid |
| `src/components/genre/CratePickerModal.tsx` | Create | Wraps `GenrePicker` inside `Modal` for on-demand switching from any booth page |
| `src/components/game/Turntable.tsx` | Modify | Compact walnut plinth, machined bezel, fixed conic-gradient vinyl sheen, micro-groove bands, archival house label, multi-part brushed-aluminum tonearm with cast shadow |
| `src/components/game/SnippetPlayer.tsx` | Modify | Brushed-aluminum transport strip, slim 16-step hairline groove meter, stamped last-guess readout |
| `src/components/game/GuessInput.tsx` | Modify | Cotton-paper catalog search bar with `useMemo` Fuse index for 3,082 tracks |
| `src/components/game/GuessOption.tsx` | Modify | Archival catalog row styling (`font-label` title, `font-mono` artist, hairline dividers) |
| `src/components/game/GuessList.tsx` | Modify | Linen cardstock tracklist (`A1`-`B3`) with `font-display italic` ink reveal and inked stamps |
| `src/components/game/RoundFooter.tsx` | Modify | Compact finished-round bar and subtle keycap legend |
| `src/components/game/GameBoard.tsx` | Modify | Centered `max-w-2xl` single-column booth with Booth Channel Bar (`"Crate: ..."` + `"Daily drops (N/8)"` + `"Try N / 6"`) and `CratePickerModal` |
| `src/components/game/RoundFinale.tsx` | Modify | Warm sunlit `bg-paper/95` finale sequences matching archival palette |
| `src/components/game/RecordSleeve.tsx` | Modify | Matte linen cover with subtle vinyl ring-wear vignette, editorial `Newsreader` typography, glossy conic-sheen vinyl disc |
| `src/components/game/ShareReceipt.tsx` | Modify | Fine thermal-paper `torn-edges` till receipt |
| `src/components/game/PreviewPlayer.tsx` | Modify | Brushed-aluminum 30s preview button and hairline progress scrubber |
| `src/components/game/ResultModal.tsx` | Modify | Elevated `surface-sheet` summary modal with `"All Genres"` scope support |
| `src/app/page.tsx` | Modify | Instant-play All-Genres booth (`allTracks`, `rootGenres`, `initialRootId`, `initialFilter`) |
| `src/app/daily/[genre]/page.tsx` | Modify | Pass `rootGenres` to `GameBoard` so `"Crates"` switcher works on daily routes |
| `src/app/play/[genre]/page.tsx` | Modify | Pass `rootGenres` to `GameBoard` so `"Crates"` switcher works on practice routes |
| `src/app/not-found.tsx` | Modify | Centered `max-w-md` archival `Crate 404` card with realistic warped micro-groove vinyl SVG |
| `tests/local-stats.test.ts` | Modify | Tests for `loadPracticeAllStats` and `recordPracticeAllRoundResult` |
| `tests/game-state.test.ts` | Modify | Tests for `applyInfiniteAllRoundCompletion` (persist `"all"` rounds, leave other infinite channels unpersisted) |
| `tests/daily.test.ts` | Modify | Test `formatShareText` with `genreId: "all"` |
| `tests/crate-tree.test.ts` | Create | Tests for `buildRootChannelItems`, `getRootProgressSummary`, `countCompletedRootDailies` |
| `ROADMAP.md` | Modify | Add and tick Phase 9 checklist (`9.1`-`9.10`) |
| `README.md` | Modify | Update `/` homepage and Project Structure description for archival desk & instant-play booth |

---

### Task 1: Sunlit archival theme tokens, typography, and surface utilities

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `ROADMAP.md`

**Interfaces:**
- Produces Tailwind `@theme` color tokens in `src/app/globals.css`:
  - Existing semantic names recalibrated: `paper` (`#F5F1E8`), `paper-dark` (`#EAE3D3`), `kraft` (`#D8C7AE`), `kraft-dark` (`#B7A284`), `ink` (`#191714`), `ink-muted` (`#625B52`), `vinyl` (`#131211`), `vinyl-groove` (`#252320`), `wood` (`#5A3E2B`), `wood-dark` (`#362317`), `label-red` (`#A8382B`), `mustard` (`#B8862D`), `teal` (`#235B59`), `stamp-green` (`#1D633E`), `stamp-blue` (`#33516B`), `stamp-red` (`#9E2D26`).
  - New surface & hardware tokens: `sheet` (`#FCF9F2`), `metal` (`#D8D6D0`), `metal-dark` (`#9B978F`), `brass` (`#A68341`), `desk` (`#EFE9DC`).
- Produces font tokens mapped from `next/font/google` CSS variables:
  - `--font-display: var(--font-newsreader), Georgia, serif;`
  - `--font-label: var(--font-dm-sans), system-ui, sans-serif;`
  - `--font-mono: var(--font-ibm-plex-mono), monospace;`
  - Temporarily keep `--font-marker` aliased to `--font-newsreader` in Task 1 so unmigrated components continue compiling until Task 9 removes `--font-marker`.
- Produces `@utility` classes in `src/app/globals.css`:
  - `surface-sheet`: `background-color: var(--color-sheet); border: 1px solid color-mix(in srgb, var(--color-ink) 14%, transparent); box-shadow: 0 1px 2px color-mix(in srgb, var(--color-ink) 6%, transparent), 0 8px 24px -6px color-mix(in srgb, var(--color-ink) 9%, transparent);`
  - `surface-walnut`: oiled walnut grain (`wood` base, subtle directional wood fibers, inner bevel highlight, realistic drop shadow).
  - `surface-aluminum`: linear brushed metal (`metal` / `sheet` highlight / `metal-dark` subtle horizontal sheen + `1px` bezel).
  - Updated `texture-paper` (`paper` + subtle cellulose SVG grain at `0.035` opacity), `texture-kraft` (`kraft` + `0.05` opacity grain), `ambient-lamp` (soft sunlit overhead wash blending `sheet` and `desk`), and realistic `pressable` (soft multi-layered shadow, subtle `-1px` hover lift, `1px` active depression, no `0 3px 0` comic border-shadow).
  - Keep `torn-edges` (used on `ShareReceipt`), `sleeve-tilt-forward`, `sleeve-tilt-back`, `view-transition-record`, and all keyframes (`stamp-land`, `paper-in`, `paper-out`, `rise-in`, `lamp-breathe`, `dust-drift`, `ink-reveal`, `sleeve-slide`). Keep `torn-top` temporarily until Task 3 drops it from `Modal`.

- [ ] **Step 1: Update `@theme` colors, fonts, and textures in `src/app/globals.css`**

Verify WCAG AA contrast >= 4.5:1 on `ink` on `paper`/`sheet` (~15:1+), `ink-muted` on `paper`/`sheet` (~6.0:1+), and `sheet`/`paper` on `wood-dark`, `label-red`, and `teal`.

- [ ] **Step 2: Load `Newsreader`, `DM_Sans`, and `IBM_Plex_Mono` in `src/app/layout.tsx`**

Import `Newsreader` (weights `["400", "500", "600"]`, style `["normal", "italic"]`, variable `--font-newsreader`), `DM_Sans` (variable `--font-dm-sans`), and `IBM_Plex_Mono` (weights `["400", "500", "600"]`, variable `--font-ibm-plex-mono`) from `next/font/google`. Bind all three `.variable` classes on `<html>`. Body classes become `min-h-screen texture-paper text-ink font-label antialiased`. Keep the fixed `aria-hidden="true"` `ambient-lamp` layer behind content (`-z-10`).

- [ ] **Step 3: Add `## Phase 9: Sunlit Archival Desk UI Overhaul` to `ROADMAP.md`**

Add unticked checkboxes `9.1` through `9.10` matching the 10 tasks of this plan; tick `9.1`.

- [ ] **Step 4: Verify**

Run: `npm run typecheck && npm run lint && npm run test && npm run build`
Expected: all pass, zero warnings/errors.

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx ROADMAP.md
git commit -m "feat(ui): add sunlit archival desk tokens, typography, and surfaces"
```

---

### Task 2: Persistent All-Genres Practice stats and share URL support

**Files:**
- Modify: `src/hooks/useLocalStats.ts`
- Modify: `src/hooks/useGameState.ts`
- Modify: `src/lib/share.ts`
- Test: `tests/local-stats.test.ts`
- Test: `tests/game-state.test.ts`
- Test: `tests/daily.test.ts`

**Interfaces:**
- Produces in `src/hooks/useLocalStats.ts`:

```ts
export const PRACTICE_ALL_STORAGE_KEY = "riffld:v1:practice:all";

export interface PracticeAllStoreEnvelope {
  version: number;
  stats: LocalGenreStats;
}

export function loadPracticeAllStats(
  storage?: StorageLike | null,
): LocalGenreStats;

export function recordPracticeAllRoundResult(
  input: Pick<RecordRoundResultInput, "won" | "attempt">,
  storage?: StorageLike | null,
): LocalGenreStats;
```

- Produces in `src/hooks/useGameState.ts`:
  - Add `storage?: StorageLike | null;` to `UseInfiniteGameOptions` (defaulting to `getBrowserLocalStorage()`).
  - Export pure helper `applyInfiniteAllRoundCompletion(options: { genreId: string; status: RoundStatus; attempt: number; storage?: StorageLike | null }): LocalGenreStats | null` which calls `recordPracticeAllRoundResult` ONLY when `genreId === "all"` and `(status === "won" || status === "lost")`, returning `null` for all other channels.
  - Inside `useGameState`, when `mode === "infinite" && genreId === "all"`, load `loadPracticeAllStats(options.storage)` in the mount `useEffect` and update `setStats(updated)` via `applyInfiniteAllRoundCompletion` when a round finishes in `submitGuess`.
- Modifies `formatShareText` in `src/lib/share.ts`:
  - When `genreId === "all"`, use `url = baseUrl` instead of `${baseUrl}/daily/${genreId}`; all other `genreId` values still emit `${baseUrl}/daily/${genreId}` unchanged.

- [ ] **Step 1: Write failing tests in `tests/local-stats.test.ts`, `tests/game-state.test.ts`, and `tests/daily.test.ts`**

Add tests asserting:
1. `tests/local-stats.test.ts`:
   - `loadPracticeAllStats(null)` returns default stats; corrupt JSON in `PRACTICE_ALL_STORAGE_KEY` falls back to defaults without touching `STATS_STORAGE_KEY`.
   - `recordPracticeAllRoundResult` increments `gamesPlayed`, `wins`, `guessDistribution[attempt]`, and `currentStreak`/`maxStreak` across multiple wins on the SAME UTC day (no same-day deduplication), resets `currentStreak` to `0` on a loss while preserving `maxStreak`, and leaves `STATS_STORAGE_KEY` empty.
2. `tests/game-state.test.ts`:
   - `applyInfiniteAllRoundCompletion` persists and returns updated stats when `genreId === "all"` and `status` is `"won"` or `"lost"`, and returns `null` (writing nothing) for `"pop"` or when `status === "playing"`.
3. `tests/daily.test.ts`:
   - `formatShareText({ puzzleNumber: 42, genreId: "all", genreName: "All Genres", guesses: ["wrong", "correct"], streak: 3, appUrl: "https://riffld.app" })` ends with `https://riffld.app` (not `/daily/all`), while `genreId: "pop"` still ends with `https://riffld.app/daily/pop`.

- [ ] **Step 2: Run targeted tests to verify they fail**

Run: `npx vitest run tests/local-stats.test.ts tests/game-state.test.ts tests/daily.test.ts`
Expected: FAIL (`loadPracticeAllStats`, `applyInfiniteAllRoundCompletion` undefined, `/daily/all` returned).

- [ ] **Step 3: Implement `useLocalStats.ts`, `useGameState.ts`, and `share.ts`**

In `recordPracticeAllRoundResult`, validate `attempt` with the same `0..MAX_ATTEMPTS - 1` clamp used by `computeUpdatedGenreStats`, parse `PRACTICE_ALL_STORAGE_KEY` via `sanitizeGenreStats`, and write `{ version: STORAGE_VERSION, stats: updated }`. Ensure SSR (`storage === null`) is safe.

- [ ] **Step 4: Run full check**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: all pass (13 test files, 136+ tests).

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useLocalStats.ts src/hooks/useGameState.ts src/lib/share.ts tests/local-stats.test.ts tests/game-state.test.ts tests/daily.test.ts
git commit -m "feat(stats): persist all-genres practice stats and support all share URL"
```

---

### Task 3: Redesigned Riffld logo, centered archival header, modals, and stamps

**Files:**
- Create: `src/components/ui/RiffldLogo.tsx`
- Modify: `src/components/ui/Modal.tsx`
- Modify: `src/components/ui/FeedbackBadge.tsx`
- Rewrite: `src/components/ui/TopNav.tsx`
- Modify: `src/components/ui/MemberCard.tsx`
- Modify: `src/components/ui/LinerNotes.tsx`
- Modify: `src/components/ui/CollectionShelf.tsx`
- Modify: `src/app/globals.css` (remove unused `torn-top` utility)

**Interfaces:**
- Produces `RiffldLogo.tsx`:

```ts
export interface RiffldLogoProps {
  compact?: boolean;
}
export function RiffldLogo(props: RiffldLogoProps): React.JSX.Element;
```

Renders a minimal inline SVG vinyl-groove & precision spindle monogram (`28x28`, concentric hairline rings + subtle `label-red` inner ring + `ink` spindle) paired with `"Riffld"` in `font-display text-2xl tracking-tight text-ink` and optional subtle mono sublabel `"RECORD DESK"` (`hidden sm:inline`). Zero cartoon badge/border.
- `TopNavProps` stays `{ activeGenreId?: string; activeGenreName?: string; puzzleNumber?: number }`.
  - Centered `max-w-2xl` header on opaque `bg-sheet` with `border-b border-ink/12`.
  - Left: `<Link href="/">` wrapping `<RiffldLogo />` (plus optional quiet channel pill when `activeGenreId` is a channel other than `"all"`).
  - Right: compact mono drop badge (`#N · HH:MM`) and three hairline buttons (`Shelf`, `Card`, `Notes` with `1.5px`-stroke icons and visible focus rings).
  - Member Card modal inside `TopNav`: when `activeGenreId === undefined || activeGenreId === "all"`, renders a clean two-tab switch (`All Genres` from `loadPracticeAllStats()` vs `Daily Crates` aggregated from `loadAllGenreStats()`); on a specific channel route, renders that channel's Daily `MemberCard`.
- `Modal.tsx`: `surface-sheet rounded-2xl text-ink shadow-xl animate-paper-in` (removes `torn-top` and `border-ink/20` heavy look). Focus trap and `Esc` untouched.
- `FeedbackBadge.tsx`: `Stamp` switches from `border-2 -rotate-4` cartoon tag to muted double-hairline inked stamp (`border border-dashed`/`ring-1` or double `border`, `bg-sheet/80`, soft opacity, `-rotate-2`, preserving `FeedbackIcon` + `stampLabel` + `role="img"` + `aria-label`). `Kbd` becomes refined archival keycap (`bg-paper-dark border border-ink/20 text-ink shadow-xs`). Keep `getFeedbackMeta` and all test exports intact.
- `MemberCard.tsx`: cotton letterpress card with `PUNCH_CARD_SIZE` recessed circular die-cut punch holes (`rounded-full`, subtle inner shadow on punched slots, hairline dashed ring on open slots), `font-display` stat numbers, hairline distribution bars (`1`-`6`).
- `LinerNotes.tsx`: clean editorial typography on `bg-paper-dark/50` cards.
- `CollectionShelf.tsx`: `surface-walnut` shelf recess with `h-52` matte-linen spines (`border border-ink/20`, soft gradient spine crease, generous `pt-3 pb-3.5` padding) + `<RecordSleeve size="sm" />` inspection block below.

- [ ] **Step 1: Create `RiffldLogo.tsx` and restyle `Modal.tsx`, `FeedbackBadge.tsx`, `MemberCard.tsx`, `LinerNotes.tsx`, `CollectionShelf.tsx`.**
- [ ] **Step 2: Rewrite `TopNav.tsx` with `max-w-2xl` centering and 2-tab Member Card on `/`.** Remove `@utility torn-top` from `src/app/globals.css`.
- [ ] **Step 3: Check line counts and static checks.**

Run: `npm run typecheck && npm run lint && npm run test && wc -l src/components/ui/*.tsx`
Expected: all pass; every file under ~200 lines.

- [ ] **Step 4: Visual check (start `npm run dev` daemon and delegate to `browser` on `flash`)** on `/` at 360x780 and 1280x800: verify centered `max-w-2xl` header, new `Riffld` monogram logo, Shelf/Card (2 tabs)/Notes modals (no jagged `torn-top`, solid paper, focus trap, Esc), and `scrollWidth <= 360`.
- [ ] **Step 5: Commit**

```bash
git add src/components/ui src/app/globals.css
git commit -m "feat(ui): centered archival header, vinyl monogram logo, and paper modals"
```

---

### Task 4: Server-safe crate tree helper and realistic Crate Picker modal

**Files:**
- Create: `src/lib/crate-progress.ts`
- Create: `src/lib/server/crate-tree.ts`
- Modify: `src/components/genre/Crate.tsx`
- Modify: `src/components/genre/SubgenreDrawer.tsx`
- Modify: `src/components/genre/ChannelLinks.tsx`
- Modify: `src/components/genre/GenrePicker.tsx`
- Create: `src/components/genre/CratePickerModal.tsx`
- Test: `tests/crate-tree.test.ts`

**Interfaces:**
- Produces in `src/lib/crate-progress.ts` (client-safe, NO `fs` / server imports):

```ts
export interface MicroChannelItem {
  id: string;
  name: string;
  trackCount: number;
  dailyEligible: boolean;
}
export interface SubgenreSectionItem {
  id: string;
  name: string;
  trackCount: number;
  dailyEligible: boolean;
  microGenres: MicroChannelItem[];
}
export interface RootChannelItem {
  id: string;
  indexLabel: string;
  name: string;
  trackCount: number;
  subgenreCount: number;
  microGenreCount: number;
  dailyEligible: boolean;
  subgenres: SubgenreSectionItem[];
}
export type CrateProgressSummary =
  | { kind: "in_progress"; attempt: number }
  | { kind: "won" }
  | { kind: "lost" }
  | null;

export function getRootProgressSummary(
  root: RootChannelItem,
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>,
): CrateProgressSummary;

export function countCompletedRootDailies(
  rootGenres: readonly RootChannelItem[],
  progressByChannel: Readonly<Record<string, DailyRoundProgress>>,
): number;

export function loadTodayDailyProgressByChannel(
  rootGenres: readonly RootChannelItem[],
  date?: string,
): Record<string, DailyRoundProgress>;
```

- Produces in `src/lib/server/crate-tree.ts` (server-only, imports `@/lib/catalog`):

```ts
export const ROOT_DISPLAY_ORDER: readonly string[];
export function buildRootChannelItems(catalog?: CatalogData): RootChannelItem[];
```

- Re-export `MicroChannelItem`, `SubgenreSectionItem`, `RootChannelItem` from `SubgenreDrawer.tsx` for compatibility until callers import from `@/lib/crate-progress`.
- Produces in `src/components/genre/GenrePicker.tsx`:

```ts
export type CrateFilter = "all" | "daily";
export interface GenrePickerProps {
  rootGenres: readonly RootChannelItem[];
  totalTracks: number;
  activeChannelId?: string;
  initialRootId?: string;
  initialFilter?: CrateFilter;
  onSelectAllGenres?: () => void;
}
```

- Produces in `src/components/genre/CratePickerModal.tsx`:

```ts
export interface CratePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  rootGenres: readonly RootChannelItem[];
  totalTracks: number;
  activeChannelId?: string;
  initialRootId?: string;
  initialFilter?: CrateFilter;
  onSelectAllGenres?: () => void;
}
export function CratePickerModal(props: CratePickerModalProps): React.JSX.Element;
```

- **Realistic Crate Picker styling:**
  - Inside `Modal` (`max-w-2xl`): top filter segmented toggle (`"All"` vs `"Daily only"`), `"All Genres (Random)"` card button (shown in `"All"` view; calls `onSelectAllGenres` on `/` or navigates via `TransitionLink href="/"` from channel routes), `2x4` grid (`grid-cols-2 sm:grid-cols-4 gap-2.5`, clean and compact at 360px and centered modal), realistic `Crate` bin cards (`border border-ink/15`, linen/kraft cardstock, layered soft sleeve edges peeking above with subtle drop shadows, editorial `Newsreader` label, understated status pill `"In play N/6"` / `"Sold"` / `"Missed"`).
  - Unfolded `SubgenreDrawer`: clean matte-linen sleeves (`border border-ink/15`, subtle tilt, soft shadow), micro-genre rows with hairline `Daily` / `Practice` `TransitionLink` buttons (hiding `Practice` links when `filter === "daily"`).

- [ ] **Step 1: Write failing tests in `tests/crate-tree.test.ts`**

Test `buildRootChannelItems()` (returns all 8 roots in `ROOT_DISPLAY_ORDER` with accurate positive track counts), `getRootProgressSummary` (`"in_progress"`, `"won"`, `"lost"`, `null`), and `countCompletedRootDailies` (counts only roots with `"won"` or `"lost"`).

- [ ] **Step 2: Run tests to verify RED**

Run: `npx vitest run tests/crate-tree.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/crate-progress.ts` and `src/lib/server/crate-tree.ts`; verify GREEN.**
- [ ] **Step 4: Restyle `Crate`, `ChannelLinks`, `SubgenreDrawer`, `GenrePicker`, and create `CratePickerModal`.**
- [ ] **Step 5: Verify**

Run: `npm run typecheck && npm run lint && npm run test && wc -l src/components/genre/*.tsx`
Expected: all pass; every file under ~200 lines.

- [ ] **Step 6: Commit**

```bash
git add src/lib/crate-progress.ts src/lib/server/crate-tree.ts src/components/genre tests/crate-tree.test.ts
git commit -m "feat(crates): server-safe crate tree helper and realistic crate picker modal"
```

---

### Task 5: Realistic walnut and brushed-aluminum turntable

**Files:**
- Modify: `src/components/game/Turntable.tsx`
- Modify: `src/components/game/SnippetPlayer.tsx`

**Interfaces:**
- `TurntableProps` and `SnippetPlayerProps` stay unchanged.
- **Turntable visual & hardware craft:**
  - Compact plinth (`max-w-[340px] w-full aspect-square` inside a `surface-walnut` deck chassis) so the turntable + search input stay above the fold at 1280x800 and fit cleanly at 360x780.
  - Recessed `surface-aluminum` platter bezel (`1px` machined rim + `bg-vinyl` platter well).
  - Spinning `<g ref={platterRef}>` driven by `usePlatterRotation(platterRef, isSpinning)`: 6 proportional `getGrooveRings()` bands with fine hairline micro-grooves inside each ring, smooth `stroke-dashoffset` highlight sweep on unlocked rings, and an archival cream/terracotta center label (`"RIFFLD"`, `"33⅓ RPM"`, `"HOUSE PRESSING"`, neutral house label, never track-seeded).
  - Fixed outside `platterRef`: two opposing soft conic-gradient light reflections (`conic-gradient` highlight wedges at ~12% opacity) over the grooves + brushed center spindle pin.
  - Multi-part machined aluminum tonearm (`metal` / `metal-dark` gradients, rear counterweight cylinder, gimbal pivot housing, angled headshell with finger lift, and soft cast shadow on the platter/plinth that offsets on `state === "cueing"`), keeping `TONEARM_START_DEG` until `activeTracking` is true so the 900ms drop-in swing settles cleanly.
- **SnippetPlayer:**
  - Slim hairline 16-step groove meter (`role="progressbar"` computed from `SNIPPET_DURATIONS_MS`), crisp mono clock readout, brushed-aluminum Play/Stop (or Retry on error) and Skip (`Skip +Ns`) buttons (`pressable`, min 44px-48px height, visible focus rings), and `Stamp size="sm"` + italic title last-guess line.

- [ ] **Step 1: Rewrite `Turntable.tsx` and `SnippetPlayer.tsx` (each under ~200 lines; split private subcomponents inside `Turntable.tsx` if needed, or extract `TonearmSvg` if close to 200 lines).**
- [ ] **Step 2: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/Turntable.tsx src/components/game/SnippetPlayer.tsx`
- [ ] **Step 3: Visual verification** via `browser` on `/play/pop` at 360x780 and 1280x800: confirm realistic walnut/aluminum/conic-vinyl materials, smooth spin-up/coast-down, immediate audio on Play/Space, and zero 360px overflow.
- [ ] **Step 4: Commit**

```bash
git add src/components/game/Turntable.tsx src/components/game/SnippetPlayer.tsx
git commit -m "feat(ui): realistic walnut and brushed aluminum turntable"
```

---

### Task 6: Memoized-Fuse archival search and linen sleeve-back tracklist

**Files:**
- Modify: `src/components/game/GuessInput.tsx`
- Modify: `src/components/game/GuessOption.tsx`
- Modify: `src/components/game/GuessList.tsx`

**Interfaces:**
- `GuessInputProps`, `GuessOptionProps`, and `GuessListProps` stay unchanged.
- `GuessInput`:
  - Memoize Fuse index: `const fuse = useMemo(() => new Fuse(tracks, FUSE_OPTIONS), [tracks]);` (justified for 3,082 tracks on `/`).
  - Styling: `bg-sheet border border-ink/20 rounded-xl shadow-xs`, placeholder `` `Search ${tracks.length.toLocaleString()} tracks...` `` when `channelName === "All Genres"` (or `` `Search ${channelName}...` `` on channel routes, or `"Round over"` when `isRoundOver`).
  - Dropdown: `surface-sheet rounded-xl animate-paper-in` with clean archival `GuessOption` rows (`font-label` title, `font-mono` artist, subtle `bg-paper-dark` active state, `<Kbd>enter</Kbd>`).
- `GuessList`:
  - Linen cardstock sheet (`surface-sheet rounded-2xl`), header `"Tracklist"` + `channelName` + `{guesses.length} / 6`, subtle `Side A` / `Side B` divider between `A3` and `B1`, italic `Newsreader` guesses (`font-display italic`) with `animate-ink-reveal`, double-hairline inked `Stamp` badges, and `"Now playing"` indicator on active slot.

- [ ] **Step 1: Update `GuessInput.tsx`, `GuessOption.tsx`, and `GuessList.tsx` (all under ~200 lines).**
- [ ] **Step 2: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/Guess*.tsx`
- [ ] **Step 3: Commit**

```bash
git add src/components/game/GuessInput.tsx src/components/game/GuessOption.tsx src/components/game/GuessList.tsx
git commit -m "feat(ui): memoized archival catalog search and linen tracklist"
```

---

### Task 7: Centered middle-third booth and instant-play All-Genres homepage

**Files:**
- Modify: `src/components/game/RoundFooter.tsx`
- Modify: `src/components/game/GameBoard.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/daily/[genre]/page.tsx`
- Modify: `src/app/play/[genre]/page.tsx`

**Interfaces:**
- `GameBoardProps` adds `rootGenres: readonly RootChannelItem[]`, `totalTracks: number`, optional `initialCrateRootId?: string`, and `isHomeAllGenres?: boolean` (or `mode: "infinite"` with `breadcrumb.channelId === "all"`).
- Centered `max-w-2xl` single-column flow inside `<main className="mx-auto max-w-2xl px-4 py-5 sm:py-6">`:
  1. **Booth Channel Bar** (`surface-sheet rounded-xl px-3.5 py-2.5`):
     - Left: interactive `"Crate: All Genres"` (or `"Crate: <channelName>"`) switcher button (`pressable`) opening `CratePickerModal` in `"all"` view.
     - Right: `"Daily drops (N/8)"` button opening `CratePickerModal` in `"daily"` filter view (computed via `countCompletedRootDailies` + `loadTodayDailyProgressByChannel` on mount), plus `"Drop #N, try X / 6"` or `"Practice, try X / 6"` readout.
  2. `SnippetPlayer` (realistic compact turntable + controls).
  3. `GuessInput` (catalog search).
  4. `GuessList` (linen tracklist).
  5. `RoundFooter` (finished-round bar + subtle keycap legend).
- `src/app/page.tsx`:
  - Loads `catalog = getCatalog()`, sorts `allTracks = [...catalog.tracks].sort((a, b) => a.id.localeCompare(b.id))` deterministically, calls `buildRootChannelItems(catalog)`, and mounts `<TopNav activeGenreId="all" />` + `<GameBoard mode="infinite" breadcrumb={{ rootId: "all", rootName: "All Genres", channelId: "all", channelName: "All Genres" }} tracks={allTracks} rootGenres={rootItems} totalTracks={catalog.tracks.length} initialCrateRootId={requestedGenre} />`.
  - When `initialCrateRootId` matches a known root ID (`/?genre=rock`), `GameBoard` opens `CratePickerModal` automatically to that crate on load (without stealing focus abruptly).
- `src/app/daily/[genre]/page.tsx` and `src/app/play/[genre]/page.tsx`: pass `rootGenres={buildRootChannelItems(catalog)}` and `totalTracks={catalog.tracks.length}` into `GameBoard` and use `max-w-2xl` `<main>`.

- [ ] **Step 1: Update `RoundFooter.tsx`, `GameBoard.tsx`, `src/app/page.tsx`, `daily/[genre]/page.tsx`, and `play/[genre]/page.tsx`.** Keep `GameBoard.tsx` under ~200 lines!
- [ ] **Step 2: Verify code**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/GameBoard.tsx src/components/game/RoundFooter.tsx`
- [ ] **Step 3: Visual verification** via `browser` on `/`, `/?genre=rock`, `/play/pop`, and `/daily/pop` at 1280x800 and 360x780:
  - Confirm `/` loads directly into randomized All-Genres listening booth centered in the middle third (`max-w-2xl`) with turntable + search visible above the fold at 1280x800.
  - Confirm clicking `"Crates"` opens the Crate Picker modal, clicking `"Daily drops (0/8)"` opens it filtered to `"Daily only"`, and `/?genre=rock` opens directly to Rock inside the picker.
  - Confirm searching on `/` across 3,082 tracks feels instant (no typing lag) and submitting a guess works cleanly.
  - Confirm `scrollWidth <= 360` at 360x780 on all routes.
- [ ] **Step 4: Commit**

```bash
git add src/components/game/GameBoard.tsx src/components/game/RoundFooter.tsx src/app/page.tsx src/app/daily src/app/play
git commit -m "feat(home): centered middle-third booth and instant-play all-genres home"
```

---

### Task 8: Realistic sleeve reveal, thermal receipt, preview player, and sunlit finale

**Files:**
- Modify: `src/components/game/RoundFinale.tsx`
- Modify: `src/components/game/RecordSleeve.tsx`
- Modify: `src/components/game/ShareReceipt.tsx`
- Modify: `src/components/game/PreviewPlayer.tsx`
- Modify: `src/components/game/ResultModal.tsx`

**Interfaces:**
- Props on all five components stay unchanged.
- `RoundFinale.tsx`: swap dark `bg-vinyl/85 text-paper` backdrop to warm sunlit archival `bg-paper/95 text-ink`, keeping exact `WIN_STEPS` / `LOSS_STEPS`, `aria-live="polite"`, and capture-phase `keydown`/click skip behavior.
- `RecordSleeve.tsx`: matte linen cover (`texture-paper` grain overlay, subtle circular vinyl ring-wear vignette at low opacity, `border border-ink/20`, `font-display` title, `font-label` artist, `font-mono` `RFL-xxxx`, plus glossy peeking vinyl disc with fixed radial conic highlight sheen).
- `ShareReceipt.tsx`: crisp `bg-sheet` thermal paper with subtle `torn-edges` serrations, hairline dashed rules, `font-mono` staggered lines, and hairline `"Share"` / `"Copied"` button.
- `PreviewPlayer.tsx`: brushed-aluminum play/stop button + slim hairline 30s scrubber (`abortControllerRef` and `visibilitychange` stop preserved).
- `ResultModal.tsx`: clean archival cardstock presentation; pass `scopeLabel={genreId === "all" ? "All Genres" : genreName}` to `MemberCard` (and `"Practice · All Genres"` or channel subtitle cleanly).
- **Anti-spoiler check:** Run `grep -n "getSleeveDesign" -r src/components src/app` and confirm `getSleeveDesign` only uses `answer.id`, `entry.answer.id`, `root.id`, or `sub.id`.

- [ ] **Step 1: Restyle `RoundFinale.tsx`, `RecordSleeve.tsx`, `ShareReceipt.tsx`, `PreviewPlayer.tsx`, and `ResultModal.tsx` (each under ~200 lines).**
- [ ] **Step 2: Run anti-spoiler grep and static checks**: `npm run typecheck && npm run lint && npm run test && wc -l src/components/game/*.tsx && grep -n "getSleeveDesign" -r src/components src/app`
- [ ] **Step 3: Visual verification** via `browser` on `/` (play an All-Genres round to completion via Skip, verify `RoundFinale`, `ResultModal` with `RecordSleeve`, `ShareReceipt`, `"All Genres"` persistent `MemberCard` incrementing `Played: 1`, and reload `/` to confirm `Played: 1` persisted in `Card` modal while `"Daily Crates"` tab stays `0`).
- [ ] **Step 4: Commit**

```bash
git add src/components/game
git commit -m "feat(ui): realistic linen sleeves, thermal receipt, and sunlit finale"
```

---

### Task 9: Archival Crate 404 page and cartoon-artifact sweep

**Files:**
- Modify: `src/app/not-found.tsx`
- Modify: `src/app/globals.css` (remove temporary `--font-marker` alias)
- Modify: any file matching the sweep below

**Interfaces:** none new.

- Rewrite `src/app/not-found.tsx`: centered `max-w-md` `surface-sheet` card (`"Crate 404"`), realistic warped micro-groove vinyl SVG (`conic` specular sheen + wavy groove curves), `font-display` heading `"Record not found"`, `"That crate does not exist."`, and hairline `"Back to crates"` link to `/`.
- Remove `--font-marker` from `src/app/globals.css`.
- Sweep `src/` for any leftover cartoon or old-theme classes/fonts:
  `grep -rnE "border-2 border-ink|shadow-\[|font-marker|Shrikhand|Permanent_Marker|torn-top|zinc-|orange-|emerald-|amber-|\[#" src/components src/app`

- [ ] **Step 1: Rewrite `src/app/not-found.tsx` and remove `--font-marker` from `src/app/globals.css`.**
- [ ] **Step 2: Run cartoon/theme sweep grep and fix any hits.**
- [ ] **Step 3: Verify code**: `npm run typecheck && npm run lint && npm run test`
- [ ] **Step 4: Visual check** on `/does-not-exist` at 360x780 and 1280x800.
- [ ] **Step 5: Commit**

```bash
git add src
git commit -m "feat(ui): archival 404 card and remove remaining cartoon styling"
```

---

### Task 10: Final audit, screenshots, and documentation

**Files:**
- Modify: `ROADMAP.md` (tick `9.1` through `9.10`)
- Modify: `README.md` (update `/` instant-play All-Genres flow and Project Structure file list cleanly, zero em dashes)

**Interfaces:** none new.

- [ ] **Step 1: Browser anti-spoiler + full visual pass** (with `npm run dev` running):
  - Check `/daily/country` (raw `curl` SSR check + browser check before any guess: zero `"answer"`, zero `"providerTrackId"`, opaque `dt_...` token).
  - Full visual & 360px overflow pass across `/`, `/?genre=rock`, `/play/pop`, `/daily/country`, `RoundFinale`, `ResultModal`, `CratePickerModal`, `Shelf`, `Card` (both `All Genres` and `Daily Crates` tabs), `Notes`, and `/does-not-exist` at 1280x800 and 360x780.
  - Save updated screenshots to `/Users/zafir/.gemini/antigravity/brain/4aa8d5cf-e1db-40f9-851c-fe8dce88efc9/screenshots-v2/`.
- [ ] **Step 2: Stop `npm run dev` daemon and clear `.next`.**
- [ ] **Step 3: Full verification checklist**:
  - `npm run typecheck && npm run lint && npm run test && npm run build` (all exit 0, zero lint warnings).
  - `grep -rn $'\u2014' src docs ROADMAP.md` (0 matches).
  - `perl -CSD -ne 'print "$ARGV:$.: $_" if /[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B1B}\x{2B1C}]/; close ARGV if eof' $(git ls-files src)` (only `FEEDBACK_SQUARES`, `GenreNode.emoji`, and existing catalog track data).
  - `git diff main -- package.json package-lock.json` (empty).
- [ ] **Step 4: Tick Phase 9 (`9.1`-`9.10`) in `ROADMAP.md`, update `README.md`, re-run `npm run typecheck && npm run lint && npm run test && npm run build`, and commit:**

```bash
git add ROADMAP.md README.md
git commit -m "docs: mark sunlit archival desk UI overhaul complete"
```
