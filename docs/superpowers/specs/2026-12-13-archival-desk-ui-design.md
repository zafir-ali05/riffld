# Sunlit Archival Paper & Record Desk UI Redesign

Status: draft, awaiting user approval before planning.

## Intent and Why

The first `ui/record-shop` pass established the record shop metaphor, turntable mechanics, and procedural sleeves, but four issues kept it from feeling polished:

1. **Cartoony look:** Thick 2px dark outlines on every card, hard neo-brutalist drop shadows (`0 3px 0`), jagged comic modal borders, and bubbly/handwritten display fonts (`Shrikhand`, `Permanent Marker`) make the interface read like a cartoon sticker sheet instead of real physical objects.
2. **Spread-out layout:** A `max-w-7xl` four-column home grid and corner-pinned header scatter content to the edges of the viewport, leaving the center empty on desktop. Games like Farflung and Krillion anchor around the middle third of the screen so the experience feels focused and alive immediately.
3. **Unrefined logo:** The black-and-mustard pill sign with a red dot feels heavy and generic. It needs an authentic record-label emblem and crisp editorial wordmark.
4. **Empty homepage:** Showing only a static genre grid forces extra clicks before hearing a single note. Landing directly in an instant-play randomized all-genres game (like Songdle), with an always-accessible crate switcher to pick any genre, subgenre, or daily channel, makes `/` immediately playable and lively.

Note on `AGENTS.md`: `AGENTS.md` originally stated "The home page is the genre picker." This spec updates `/` at the user's explicit request to open directly into an instant-play randomized All-Genres booth while still keeping `/` free of marketing hero sections, testimonials, or "Get Started" pages, and keeping the full 3-tier genre/subgenre crate picker one tap away inside the booth.

## Goals

- **Realistic physical materials:** Replace cartoon borders and hard comic shadows with sunlit cotton paper, 1px hairline ink rules, soft multi-layered elevation shadows, oiled walnut grain, brushed anodized aluminum hardware, radial conic-gradient vinyl sheen, linen cardstock, and muted double-hairline inked stamps.
- **Middle-third focus:** Center every screen (`/`, `/daily/[genre]`, `/play/[genre]`, 404) inside a balanced ~672px (`max-w-2xl`) column with clean vertical rhythm and comfortable above-the-fold ergonomics on desktop and 360px mobile.
- **Redesigned Riffld logo:** Minimal hairline vinyl-groove and spindle SVG monogram paired with refined editorial serif typography (`Newsreader`).
- **Instant-play All-Genres `/`:** Opening `/` immediately loads the listening booth in randomized Practice mode across the full 3,082-track catalog (`genreId = "all"`, non-repeating within the session), with a prominent `"Crates"` switcher in the booth bar to browse genres, subgenres, and Daily drops (and `/?genre=<root>` still deep-links into that crate inside the picker).
- **Preserved cinematic motion and invariants:** Keep the smooth `usePlatterRotation` spin-up and coast-down, groove `stroke-dashoffset` sweeps, skippable `RoundFinale`, and progressive `TransitionLink` View Transitions, all adapted to the sunlit archival palette and reduced-motion rules.

## Non-Goals

- No changes to game rules, `SNIPPET_DURATIONS_MS`, daily seed algorithm, UTC rollover, API routes (`/api/audio/[trackId]`, `/api/daily/[genre]`), or existing Daily `localStorage` keys (`riffld:v1:stats`, `riffld:v1:daily:<genreId>:<date>`) and schema versions. All-Genres Practice on `/` uses one separate versioned key (`riffld:v1:practice:all`) so Daily stats stay isolated.
- No real album cover artwork fetching. `RecordSleeve` stays procedural and seeded from revealed `answer.id` (or `entry.answer.id` in Collection Shelf).
- No new routes. Shelf, Member Card, Liner Notes, and the Crate Picker open as drawers or modals, while `/daily/[genre]` and `/play/[genre]` remain intact.
- No WebGL / Three.js, no UI kits, no CSS-in-JS, no Web Audio `AnalyserNode` (`createMediaElementSource`), and no tip jar link.

## Anti-Goals (Failure Even If It Works)

- Thick 2px comic borders, `0 3px 0` solid drop shadows, bubbly/marker display fonts, or jagged paper edges on structural modals.
- Full-width spread-out `max-w-7xl` grids on `/`.
- Blocking input or delaying audio during animations.
- Color-only feedback without text, icon, and `aria-label`.
- Daily answer leaks in HTML, RSC payloads, network responses, or track-seeded visuals before round end.
- Input typing lag on `/` caused by re-indexing 3,082 tracks on every keystroke in `GuessInput`.

## Constraints and Technical Contracts

- **Dependencies:** Zero new npm dependencies. Load `Newsreader`, `DM_Sans`, and `IBM_Plex_Mono` via `next/font/google`.
- **Fonts (`src/app/layout.tsx` & `src/app/globals.css`):**
  - `--font-display`: `Newsreader` (optical serif with regular and italic weights, used for the logo wordmark, headings, and sleeve titles).
  - `--font-label`: `DM Sans` (clean humanist sans for buttons, controls, and UI copy).
  - `--font-mono`: `IBM Plex Mono` (precision tabular monospace for timestamps, `A1`-`B3` slots, Drop # countdown, catalog numbers, and thermal receipt).
  - Remove `Shrikhand` and `Permanent Marker`, and drop `--font-marker` (or map any residual reference cleanly so all components use `font-display`, `font-label`, or `font-mono`).
- **Color Palette (`@theme` in `src/app/globals.css`):**
  - Keep existing semantic token names (`paper`, `paper-dark`, `kraft`, `kraft-dark`, `ink`, `ink-muted`, `vinyl`, `vinyl-groove`, `wood`, `wood-dark`, `label-red`, `mustard`, `teal`, `stamp-green`, `stamp-blue`, `stamp-red`) recalibrated to realistic sunlit print and hardware values so `src/lib/sleeve.ts` and existing contracts stay compatible:
    - `paper`: warm sunlit cotton desk (`#F5F1E8`)
    - `paper-dark`: recessed paper / mat (`#EAE3D3`)
    - `kraft`: warm archival tan cardstock (`#D8C7AE`)
    - `kraft-dark`: folder edge / tan shadow (`#B7A284`)
    - `ink`: deep charcoal-sepia ink (`#191714`)
    - `ink-muted`: warm slate-grey print (`#625B52`)
    - `vinyl`: deep pressing black (`#131211`)
    - `vinyl-groove`: micro-groove dark graphite (`#252320`)
    - `wood`: warm oiled walnut (`#5A3E2B`)
    - `wood-dark`: deep walnut plinth shadow (`#362317`)
    - `label-red`: muted terracotta pressing ink (`#A8382B`)
    - `mustard`: warm brushed brass / ochre (`#B8862D`)
    - `teal`: deep archival slate-teal (`#235B59`)
    - `stamp-green`: muted ink-pad forest (`#1D633E`)
    - `stamp-blue`: muted ink-pad indigo (`#33516B`)
    - `stamp-red`: muted ink-pad crimson (`#9E2D26`)
  - Add realistic surface and hardware tokens:
    - `sheet`: crisp elevated ivory card (`#FCF9F2`)
    - `metal`: brushed anodized aluminum (`#D8D6D0`)
    - `metal-dark`: machined steel bezel (`#9B978F`)
    - `brass`: warm tonearm brass trim (`#A68341`)
    - `desk`: outer desk ambient tint (`#EFE9DC`)
  - Every text/background pairing must meet WCAG AA (at least 4.5:1 for normal text).
- **Fuse Performance on `/` (3,082 tracks):** Memoize `new Fuse(tracks, FUSE_OPTIONS)` in `GuessInput` with `useMemo` keyed on `tracks` (`AGENTS.md` allows `useMemo` for a measured performance need; 3,082 tracks on every keystroke qualifies).
- **All-Genres Mode, Persistent Stats, and Share Formatting (`src/hooks/useLocalStats.ts`, `src/hooks/useGameState.ts`, `src/lib/share.ts`, `src/app/page.tsx`):**
  - On `/`, `HomePage` loads `getCatalog()`, passes `allTracks` (3,082 tracks from `catalog.tracks`, sorted deterministically by `id`) and `rootGenres` (for the Crate Picker Drawer) into the client view.
  - **Persistent All-Genres Practice stats (user choice, Option B):**
    - Add a dedicated versioned `localStorage` key `PRACTICE_ALL_STORAGE_KEY = "riffld:v1:practice:all"` storing `{ version: 1, stats: LocalGenreStats }`.
    - Add pure helpers in `src/hooks/useLocalStats.ts`: `loadPracticeAllStats(storage?)` and `recordPracticeAllRoundResult(input, storage?)` (no UTC-day deduplication: every completed round on `/` increments `gamesPlayed`; a win increments `wins`, updates `guessDistribution[attempt]`, and increments `currentStreak` / `maxStreak`; a loss resets `currentStreak` to `0`). Parse defensively via `sanitizeGenreStats`, never touch `localStorage` during SSR, and cover in `tests/local-stats.test.ts`.
    - In `useGameState` (`mode === "infinite"`), when `genreId === "all"`, load `loadPracticeAllStats` on mount and persist completed rounds with `recordPracticeAllRoundResult` (per-genre `/play/[genre]` routes stay unpersisted Practice mode).
    - Keeping `"all"` in its own storage key ensures `riffld:v1:stats` and `TopNav`'s `"Daily Crates"` rollup are never inflated by Practice rounds.
    - **Member Card presentation (our call):** On `/`, `ResultModal` renders `<MemberCard stats={game.stats} scopeLabel="All Genres" />`. In `TopNav`'s Member Card modal on `/`, show a two-tab switch (`All Genres` persistent practice record vs `Daily Crates` rollup across `riffld:v1:stats`). On `/daily/[genre]` and `/play/[genre]`, Member Card behavior stays unchanged (genre Daily stats).
  - **Share formatting (`src/lib/share.ts`):** Keep `formatShareText` byte-identical for every channel (`${baseUrl}/daily/${genreId}`). When `genreId === "all"`, emit `${baseUrl}` instead of a broken `/daily/all` link, and cover `"all"` share formatting with a unit test in `tests/daily.test.ts`.
- **File Sizes & Strictness:** Every React component stays under ~200 lines; strict TypeScript (`noUncheckedIndexedAccess`, zero `any`), no arbitrary hex classes in JSX, no em dashes (`U+2014`), no stray emojis.

## Screen-by-Screen Design

### 1. Visual System, Materials, and Lighting

- **Desk Surface (`body`):** Sunlit warm cotton paper (`--color-paper`) with subtle cellulose grain (`texture-paper` at low SVG noise opacity) and a gentle overhead daylight glow (`ambient-lamp` tuned to warm sunlight rather than a dark bar spotlight).
- **Elevated Sheets (`surface-sheet`):** `bg-sheet` with `border border-ink/15`, crisp inner highlight, and multi-layered soft shadow (`0 1px 2px rgba(..., 0.06), 0 8px 24px -6px rgba(..., 0.08)`). No thick `border-2 border-ink` boxes and no solid `0 3px 0` cartoon shadows.
- **Hardware (`surface-walnut`, `surface-aluminum`):** Oiled walnut grain with subtle bevel (`wood` / `wood-dark`), and linear brushed aluminum (`metal` -> `paper` highlight -> `metal-dark`) for turntable controls and tonearm.
- **Tactile Press (`pressable`):** Smooth `160ms` transition (`--duration-quick`) with subtle `1px` downward press and softened shadow on `:active`, replacing the `2px`/`3px` comic bounce.
- **No cartoon masks on structural panels:** Drop `torn-top` from `Modal`. Keep fine thermal-paper serrations (`torn-edges`) only on `ShareReceipt` so the till receipt looks genuinely printed.

### 2. Centered Header & Redesigned Logo (`TopNav`)

- **Centered width:** Header content aligns to the same `max-w-2xl` (~672px) column as the game board, with a hairline bottom divider (`border-b border-ink/12`) on opaque `bg-sheet` (avoiding generic glassmorphism).
- **New Riffld Logo:**
  - Remove the black pill container, mustard outline, red dot, and `Shrikhand` text.
  - Replace with a crisp custom inline SVG vinyl monogram (`28x28` hairline concentric pressing grooves around a tiny precision spindle hole and quiet label ring in `label-red` / `ink`) paired with `Riffld` in upright/editorial `Newsreader` (`font-display text-2xl tracking-tight text-ink`) and an optional whisper-quiet tracked mono sub-label (`RECORD DESK` on `sm:` and above).
  - On channel pages (`/daily/[genre]`, `/play/[genre]`), display the active channel cleanly as an inline breadcrumb/pill next to the logo or directly in the booth channel bar (avoiding cramped overflow at 360px).
- **Compact Right Cluster:** Subtle mono UTC drop counter (`#346 · 04:55`) and three quiet hairline counter buttons (`Shelf`, `Card`, `Notes` with refined `1.5px`-stroke icons, labels hidden or compact at 360px while preserving `aria-label`).

### 3. Instant-Play All-Genres Home (`/`) and Booth Flow

- **Unified Centered Column (`max-w-2xl mx-auto px-4`):** Everything flows vertically in the middle third of the screen so the player's eyes never jump across wide gaps:
  1. **Booth Channel Bar:**
     - Left: Interactive **"Crate: All Genres"** (on `/`) or **"Crate: <ChannelName>"** button with a `SlidersHorizontal` / `Disc3` icon and `ChevronDown` ("Switch crate" affordance) that opens the **Crate Picker Drawer** directly in place.
     - Right: Active mode pill (`Daily #N` or `Practice`, plus a quick `"Daily drops (N/8)"` shortcut on `/` that counts how many of the 8 root crates have at least one finished daily drop today via `getRootProgressSummary`, our call) and `"Try N / 6"` mono counter.
     - Note on `/?genre=<root>`: If `/` is opened with `?genre=rock` (from a breadcrumb link or external bookmark), the Crate Picker Drawer opens automatically to that root crate so existing `/?genre=<root>` links work seamlessly!
  2. **Compact Realistic Turntable (`Turntable` + `SnippetPlayer`):**
     - Fits comfortably above the fold alongside the search bar on desktop (`1280x800`) by sizing the plinth cleanly (`max-w-sm` or `max-w-[340px]` centered inside a refined walnut-and-aluminum deck frame).
     - **Walnut plinth:** Subtle oiled wood grain, recessed dark aluminum platter well (`1px` machined bezel), and subtle corner screw/badge details (`RIFFLD DECK`, `33⅓ RPM`).
     - **Realistic vinyl platter:** Deep pressing black (`vinyl`) with two opposing fixed soft conic-gradient light reflections (`conic-gradient` highlight wedges outside the spinning `<g>`), fine micro-grooves inside each of the 6 proportional `getGrooveRings()` bands, subtle `stroke-dashoffset` sheen sweep when a new ring unlocks, and a realistic paper center pressing label (`paper-dark` & `label-red` fine print ring: `"RIFFLD"`, `"33⅓ RPM"`, `"HOUSE PRESSING"`, never track-seeded).
     - **Machined tonearm:** Multi-part SVG arm in brushed aluminum (`metal` / `metal-dark`) with rear counterweight cylinder, gimbal pivot housing, S/straight arm tube, angled headshell with subtle finger lift, and soft drop-shadow cast onto the plinth/record that shifts slightly when `state === "cueing"`. Still uses `getTonearmAngleDeg` and smooth settle/tracking transitions.
     - **Hardware Transport Strip:** Brushed-aluminum tactile `Play` / `Stop` button (or `Retry` on `"Skipping"` error), clean `Skip +Ns` button, crisp tabular `0:00 / 0:01` readout, and a slim 16-step hairline groove progress bar.
  3. **Catalog Search (`GuessInput`):**
     - Styled as an archival catalog search strip (`bg-sheet`, `1px` `border-ink/20`, crisp focus ring) right below the turntable controls: placeholder `"Search 3,082 tracks..."` on `/` (or `"Search <Channel>..."` on channel routes), `"Round over"` when `isRoundOver` is true.
     - Dropdown options render as clean archival catalog cards (`font-label` title, `font-mono` artist, hairline dividers, subtle `bg-paper-dark` active highlight).
  4. **Sleeve-Back Tracklist (`GuessList`):**
     - Linen cardstock sheet (`bg-sheet` / `bg-paper-dark` header) directly below Search, showing `"Tracklist"` + active channel name + `0 / 6` counter.
     - Six ruled rows (`A1`-`A3`, `B1`-`B3`) with subtle `Side A / Side B` rule. Submitted titles render in clean editorial italic `Newsreader` (`font-display italic`) with ink-reveal animation, paired with muted double-hairline inked rubber stamps (`Sold`, `Artist`, `Nope`, `Skip` with icon + text + `aria-label`).

### 4. Genre & Subgenre Crate Picker (Drawer / Modal)

- Opens from the booth's `"Crates"` or `"Daily drops (N/8)"` button (or automatically when `/?genre=<root>` is present).
- **Filter toggle (our call):** Includes an `"All"` vs `"Daily only"` filter toggle at the top of the drawer. Clicking `"Crates"` opens in `"All"` view (`"All Genres (Random)"` row + 8 root bins + `Daily` and `Practice` links). Clicking `"Daily drops (N/8)"` opens the same drawer with `"Daily only"` active so only daily-eligible channels and their `Daily` links appear (toggleable back to `"All"` in one click).
- Uses the centered archival `Modal` container (`max-w-2xl`) so switching genres feels lightweight and keeps the player anchored in the middle third:
  - **Top Action Row:** `"All Genres (Random · 3,082 tracks)"` button (shown in `"All"` view) that closes the drawer on `/` or navigates back to `/` when invoked from a `/daily/...` or `/play/...` page.
  - **Genre Bins (`2x4` grid on desktop, `2x4` compact on 360px):** Each root genre is a clean linen/kraft bin card (`border border-ink/15`, soft layered elevation, fine top divider tab with genre name, subtle layered sleeve edges peeking above with realistic soft drop shadows, track + subgenre counts, and a crisp archival status tag for `"In play N/6"`, `"Sold"`, or `"Missed"`).
  - **Unfolded Bin Browser:** Selecting a root bin reveals its subgenres as clean matte-linen sleeves with soft 3D tilt (`perspective(800px)`), `RFL` sub-index, and below them the micro-genre rows with crisp `Daily` (if eligible, showing `"Resume"` / `"Sold"` / `"Missed"` state) and `Practice` `TransitionLink` buttons (hiding `Practice` links when `"Daily only"` is active).

### 5. Round End (`RoundFinale`, `ResultModal`, `RecordSleeve`, `ShareReceipt`, `PreviewPlayer`)

- **Skippable `RoundFinale`:** Keep the existing 1.6s win (`lift` -> `sleeve` -> `turn`) and 1.2s loss (`coast` -> `reveal`) `useSequence` choreography, re-skinned to a warm sunlit cotton-paper / walnut backdrop (`bg-paper/92` with warm daylight glow and dark `ink` typography) instead of dark `bg-vinyl/85`, so the transition from desk to modal feels cohesive.
- **`ResultModal`:** Clean `bg-sheet` archival cardstock dialog (`border border-ink/15`, soft deep shadow, no jagged `torn-top` edge). Order unchanged: heading (`"Sold!"` / `"Missed it"` + inked `Stamp`), `RecordSleeve`, title & artist, `PreviewPlayer` (aluminum play button + hairline 30s scrubber), external `Listen` links (`Deezer` / `Apple Music`), `ShareReceipt`, `MemberCard`, and `"Next record"` (in Practice/All-Genres mode) or `"Next drop HH:MM"` (in Daily mode).
- **`RecordSleeve`:** Realistic matte linen square cover (`bg-paper` / palette background with fine linen texture, subtle circular vinyl ring-wear vignette at low opacity, crisp `Newsreader` title + `DM Sans` artist + `IBM Plex Mono` `RFL-xxxx` catalog number, geometric SVG motif, and a glossy black vinyl disc with conic specular sheen gliding smoothly out the right edge).
- **`ShareReceipt`:** Fine thermal-paper till receipt (`bg-sheet`, `font-mono`, subtle `torn-edges` serrations at top and bottom only, `"RIFFLD RECORDS"`, date/mode line, staggered `formatShareText` lines, dashed rule, `"THANK YOU"`, and hairline `"Share"` / `"Copied"` button).

### 6. Header Modals (`CollectionShelf`, `MemberCard`, `LinerNotes`) and 404

- **Collection Shelf:** Recessed oiled-walnut shelf (`surface-walnut`) holding vertical matte-linen record spines (`h-52` with generous top/bottom padding so `"Sold"` / `"Missed"` never crowds the edge, subtle inter-spine shadow, smooth pull-out on hover/selection) plus `<RecordSleeve size="sm" />` inspection panel below.
- **Member Card:** Letterpress cotton loyalty card (`bg-sheet`, hairline border, `"MEMBER CARD"` mono stamp) with 10 recessed die-cut circular punch holes (`PunchCardState`), Played / Win % / Streak / Best cells, and crisp horizontal distribution bars (`1`-`6`).
- **Liner Notes:** Clean editorial instruction card explaining the 6 progressive snippet windows (`SNIPPET_DURATIONS_MS`), inked stamp legend, and `00:00 UTC` daily reset.
- **Not Found (`not-found.tsx`):** Centered `max-w-md` archival cardstock panel (`Crate 404`) with a realistic warped micro-groove vinyl SVG (`conic` highlight + wavy groove curves), `"Record not found"`, `"That crate does not exist."`, and `"Back to crates"` link to `/`.

## Approaches Considered

1. **Option 1: Sunlit Archival Paper & Record Desk + Instant-Play `/` (Chosen)**
   - Directly solves all four critiques: realistic cotton paper/walnut/aluminum materials, centered `max-w-2xl` layout matching Farflung/Krillion, minimal vinyl-monogram Riffld logo, and instant-play Songdle-style `/` with an integrated Crate Picker drawer. Reuses existing hooks (`useGameState`, `useAudioSnippet`, `useLocalStats`, `usePlatterRotation`, `useSequence`) and API routes with zero backend/DB changes.
2. **Option 2: Late-Night Hi-Fi Listening Bar (Dark Walnut & Charcoal)**
   - Equally realistic hardware aesthetic, but keeps the screen dark instead of moving toward Farflung's sunlit print-and-paper clarity. Rejected in conversation by the user.
3. **Option 3: Incremental Border/Font Tweak on Current Layout**
   - Swapping only `border-2` and fonts while keeping the spread-out 1280px 4-column crate wall leaves the homepage empty and fails to deliver the centered, instant-play experience. Rejected.

## Left to the Builder

- Exact hex values for the recalibrated palette tokens within WCAG AA (`>= 4.5:1` verified on `ink` on `paper`/`sheet`, `ink-muted` on `paper`/`sheet`, and `paper`/`sheet` on `wood-dark`/`label-red`/`teal`).
- Exact SVG path details for the Riffld vinyl monogram, brushed-aluminum tonearm + gimbal/counterweight, and warped 404 record.
- Exact visual sizing of the centered turntable so both the turntable and search box fit cleanly above the fold on `1280x800` while scaling smoothly at `360x780` with zero horizontal overflow.
