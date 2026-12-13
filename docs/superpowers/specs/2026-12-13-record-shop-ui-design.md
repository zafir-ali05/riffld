# Record Shop UI Overhaul: Design

Status: draft, written alongside the implementation plan at the user's request (the user picked the direction and asked to go straight to a plan, skipping mockups).

## Intent

The current UI is a dark zinc dashboard: bordered boxes, monospace labels, lucide icons. It works but feels bland and generic next to Songdle, and it has no identity. The user wants Riffld to feel like Farflung does for maps: one physical world that drives every font, color, texture, and component, down to what the menu buttons are.

The chosen world is **an independent record shop**. The player walks in, digs through genre crates, pulls a record, drops the needle in a listening booth, writes guesses on the back of the sleeve, and walks out with a receipt and a record for their shelf.

## Goals

- Every screen reads as part of the same shop: shop sign header, crate wall home, listening booth game board, sleeve reveal, receipt share.
- The snippet mechanic is shown physically: a turntable whose grooves are the six snippet windows, a tonearm that drops and tracks across them.
- Player history feels like a collection: finished dailies become sleeves on a shelf, the streak is a store punch card.
- It stays fast, high-contrast, keyboard-friendly, and fully playable at 360px wide.

## Non-goals

- No change to game rules, daily seed, scoring, API routes, or storage schema versions.
- No real album artwork. Sleeves are procedural, seeded from the track ID. Real cover art needs a provider and API change and is a separate project.
- No new routes. Collection, member card, and help live in modals opened from the header.
- No tip jar or donation link until the user supplies a real URL.
- No WebGL. 3D effects use CSS 3D transforms only.
- No real-time audio analysis. See Constraints.

## Anti-goals (would count as failure even if it works)

- Generic AI look: purple gradients, glowing orbs, glassmorphism, hero sections, feature grids.
- Decoration that slows play: animations that block input, a turntable that delays playback, a crate wall that takes more taps than the current picker to reach a game.
- Feedback shown only by color.
- Leaking the daily answer through the new visuals (for example, a sleeve seeded from the answer shown before the round ends).

## Constraints

From `AGENTS.md`, restated because they shape the design:

- No new npm dependencies without asking. Fonts load through `next/font/google`, which ships with Next.js and self-hosts the files at build time (no runtime third-party request).
- No animation libraries, UI kits, or CSS-in-JS. Tailwind v4 theme tokens in `src/app/globals.css`, CSS keyframes, inline SVG.
- Tailwind theme tokens only. No arbitrary hex values in class strings.
- Components stay under roughly 200 lines. `ResultModal.tsx` (433), `GuessInput.tsx` (300), `SnippetPlayer.tsx` (302), `TopNav.tsx` (259), `GameBoard.tsx` (274) and `SubgenreDrawer.tsx` (222) are already over and get split as they are rewritten.
- `prefers-reduced-motion`: platter does not spin, tonearm and sleeves jump to final position, no flip or slide transitions.
- Visible focus rings on every control.
- No em dashes and no emojis in code, copy, or docs (share grid squares and `GenreNode.emoji` excepted).
- **No Web Audio analyser on the preview.** Routing the `<audio>` element through `createMediaElementSource` outputs silence when the CDN does not send CORS headers, and Deezer preview CDN behavior is not verified. All motion is driven by the existing playback clock (`audio.elapsedMs`, `audio.status`), never by sample data.
- The vitest environment is `node` with no DOM library. Anything worth testing is a pure function in `src/lib/` or `src/hooks/`. Components are verified visually.

## The shop: decisions per screen

### Look and feel

- **Palette (theme tokens):** `paper` (cream sleeve paper), `kraft` (cardboard crate), `ink` (near-black text), `vinyl` (record black), `wood` (shelf and plinth), `label-red`, `mustard`, `teal`, `stamp-green`, `stamp-blue`. Exact values are the builder's call within these roles; text on paper must meet WCAG AA (4.5:1).
- **Type (four Google fonts via `next/font`):** `Shrikhand` for the shop sign and big headings, `Oswald` for UI labels and buttons, `Permanent Marker` for handwritten guesses and price stickers, `Courier Prime` for the receipt and catalog numbers. Exposed as `--font-display`, `--font-label`, `--font-marker`, `--font-mono` tokens.
- **Texture:** paper grain from an inline SVG `feTurbulence` data URI and wood grain from layered CSS gradients, both defined once as utilities in `globals.css`. No image files.
- **Page background:** wood floor or shelf tone; content sits on paper and cardboard surfaces.

### Header: the shop sign

- Painted sign reading "Riffld Records" (display font), linking home.
- A small chalkboard: "Drop #142" and a countdown "Next drop 09:12" (existing UTC rollover helper).
- Three counter objects as buttons, each opening a modal:
  - **Shelf**: the player's collection (below).
  - **Card**: member card with stats (below).
  - **Notes**: how to play, styled as liner notes.
- On game pages it also shows the current channel name as a shelf divider tab.

### Home: the crate wall

- Each root genre is a cardboard crate with a hand-lettered divider card (genre name, record count, number of subgenres) and a stack of sleeve tops peeking out.
- Crates show today's daily state per root as a price sticker: "In play 3/6", "Sold" (won), or "Missed" (lost). This reuses the existing `getRootProgressSummary` logic.
- Selecting a crate opens the **crate browser** in place (not a new route): subgenres as sleeves you flip through with a CSS 3D tilt; the focused sleeve lists its micro-genres as divider tabs. Each channel shows two buttons: "Daily" (only if Daily-eligible) and "Practice".
- The Daily / Practice mode toggle from `SubgenreDrawer` is replaced by per-channel buttons, which removes a step.
- Layout: 2 crate columns at 360px, 4 at desktop. Arrow keys move between crates and sleeves; Enter opens; Esc closes the crate browser.

### Game: the listening booth

- **Turntable** (SVG plus CSS):
  - The record is divided into six groove rings, outer to inner, one per snippet window. Each ring's width is proportional to the extra seconds it adds (1, 1, 2, 3, 4, 5 of 16), so the played area of the record equals the time unlocked. Real records play from the outside in, so the needle drop at the outer edge is correct.
  - Unlocked rings are drawn with a sheen; locked rings are matte and dimmed with a small lock tick.
  - The center label during play is a neutral Riffld house label (never track-seeded).
  - The platter spins up smoothly over ~500ms when `audio.status === "playing"` and coasts to a stop afterward, driven by a `requestAnimationFrame` rotation hook rather than a hard-starting CSS loop.
  - The tonearm sits on its rest when idle, lifts and swings over to the outer groove on play with a gentle settle, and tracks inward with `elapsedMs`.
  - Unlocking a new ring sweeps a highlight around the groove like ink filling it.
  - Loading state: tonearm hovers above the record with a "Cueing" label. Error state: needle lifted and a "Skipping" sticker with a Retry button.
- **Controls** on the plinth: a large Play / Stop key and a Skip key that shows the next unlock ("Skip +2s"). Existing keyboard shortcuts stay (Space play/stop or retry, Enter guess).
- **Guess search** styled as a record shop index card box. Combobox behavior is unchanged; only presentation changes. Results render as index cards.
- **Tracklist**: the back of the sleeve lists six slots labelled A1, A2, A3, B1, B2, B3. Each guess is written in the marker font with a rubber stamp:
  - correct: "Sold" (green, check icon)
  - artist: "Artist" (mustard, person icon)
  - wrong: "Nope" (red, x icon)
  - skipped: "Skip" (blue-grey, skip icon)
  Every stamp has text and icon plus an `aria-label` with the full description ("Right artist, wrong song").
- Layout: at desktop the turntable is left and the sleeve back (search plus tracklist) is right. At 360px the order is turntable, controls, search, tracklist, all in one column, with no horizontal scroll.

### Round end: sleeve reveal and receipt

- The record slides back into a procedural sleeve showing the answer title and artist, a catalog number (for example "RFL-0421"), and a pattern and palette seeded from the answer track ID.
- The existing 30s preview player and Deezer / Apple Music link stay, restyled.
- **Receipt**: a till receipt (mono font, zigzag torn edge) showing the share text lines, the date, and the score. The Share button copies the same text the current `formatShareText` produces. The share format is unchanged.
- Member card stats (played, win %, streak, max streak, distribution) appear below.
- Practice mode adds a "Next record" button.
- Win state copy may use one exclamation mark ("Sold!"); all other copy does not.

### Collection shelf (header modal)

- Spines on a wooden shelf, one per finished daily round found in `localStorage` (current-version daily keys whose status is won or lost and that store an answer). Newest first.
- Each spine shows the channel, the date, and a Sold/Missed mark; selecting it shows the sleeve front with title and artist.
- Empty state: "Shelf is empty" plus one line explaining that finished dailies land here.
- This reads only data the player already revealed, so it cannot spoil anything.

### Member card (header modal)

- A store loyalty card: streak shown as a 10-hole punch card (a full card rolls into "Cards filled: N"), plus played, win %, max streak, and guess distribution as price-tag bars.
- Scoped to the current channel on game pages and to all channels on home, matching current `TopNav` behavior.

### Not found

- "Record not found": a warped record illustration and a "Back to crates" link.

## Motion: slower, smoother, cinematic

The motion personality is unhurried and tactile, like handling physical vinyl under a warm shop lamp. It uses three layers (primary object motion, secondary shadow and depth shifts, and a quiet ambient lamp glow) built with CSS transitions, keyframes, `requestAnimationFrame`, and the browser View Transitions API (with automatic fallback).

- **Timing palette:** `quick` (160ms) for button presses and hover lifts; `standard` (480ms) for stamps, tooltips, and exits; `slow` (900ms) for sleeves, modals, and crate reveals; `cinematic` (1600ms) for the win and loss sequences.
- **Easing:** one signature deceleration curve (`--ease-groove: cubic-bezier(0.22, 1, 0.36, 1)`) for most entrances, `--ease-lift` for exits, `--ease-drift` for ambient and on-screen moves, and `--ease-settle` (slight ~4% overshoot) for paper and sleeve landings.
- **Critical path stays fast:** audio starts immediately on click or Space, button presses react in 160ms, and guess input, Space, Enter, and Esc work during any animation.
- **Skippable sequences:** win and loss finales announce the result immediately via `aria-live` and can be skipped with any key, click, or tap.
- **Key moments:**
  - **Shop ambient:** a warm overhead counter lamp softly breathes over the wood background.
  - **Crate wall and browser:** picking a crate pulls it forward and dims the others; the crate browser unfolds smoothly and subgenre sleeves fan in with a staggered cascade. Flipping sleeves tilts and settles them with 3D perspective.
  - **Crate to booth:** clicking Daily or Practice runs a progressive View Transition so the record carries over onto the turntable (falling back to a normal navigation when unsupported).
  - **Turntable:** `usePlatterRotation` eases angular velocity up to 33 1/3 rpm on play and coasts it down on stop; the tonearm swings and settles; newly unlocked groove rings sweep around via `stroke-dashoffset`.
  - **Tracklist:** each submitted guess reveals like marker ink being written, followed by the rubber stamp landing with a slight settle.
  - **Round finale:** on win, the platter eases up, the record lifts and slides into the newly revealed sleeve, and the sleeve turns to show the cover before the receipt prints line by line in the result modal. On loss, the platter slows to a stop and the tonearm returns gently before the modal opens.
  - **Shelf:** newly earned records slide into place when opening the collection shelf.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, CSS transitions and animations are disabled globally and JS hooks jump directly to the final state.

## Approaches considered

1. **Restyle in place (chosen).** Keep every hook, API, and data shape. Rewrite presentation components, split oversized ones, add three small pure helper modules. Lowest risk to game logic and spoiler rules, testable helpers, and each screen can ship independently.
2. **Three.js turntable and crate scene.** Most striking, but adds a dependency (needs approval), hurts first load and low-end mobile, and is hard to make keyboard and screen-reader friendly. Rejected for now; it could replace the SVG turntable later without touching anything else.
3. **Theme layer only (tokens and fonts, same components).** Fast, but the shop objects (crates, turntable, sleeves, receipt) are new components, so this would not deliver the identity the user asked for.

## Left to the builder

- Exact color values within the named roles, as long as AA contrast holds.
- Exact SVG artwork for crates, tonearm, sleeves, and warped record.
- Exact sleeve patterns, as long as they come from the `SleevePattern` set in the plan.
- Micro-interactions beyond those listed, as long as they respect reduced motion and never block input.
