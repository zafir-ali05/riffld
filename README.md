<div align="center">

# Riffld

**The music guessing game built around genres and subgenres, from mainstream hits to underground cuts.**

Guess the track from a progressive audio snippet across pop, classic rock, 90s hip-hop, country, R&B, reggaeton, hyperpop, corridos tumbados, amapiano, shoegaze, drift phonk, and dozens of other genres and subgenres.

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Status](https://img.shields.io/badge/status-pre--alpha-orange)](#roadmap)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#contributing)

</div>

---

## Table of Contents

- [Why Riffld?](#why-riffld)
- [Core Loop](#core-loop)
- [How It Works](#how-it-works)
  - [Snippet Progression](#1-snippet-progression)
  - [Guess Feedback](#2-guess-feedback)
  - [Game Scopes: Daily & Infinite](#3-game-scopes)
- [Genre Taxonomy](#genre-taxonomy)
- [Audio & Catalog Sourcing](#audio--catalog-sourcing)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Data Model (Static JSON)](#data-model-static-json)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Scripts](#scripts)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [Legal & Licensing Notes](#legal--licensing-notes)

---

## Why Riffld?

Heardle and Songdle are fun, but they usually throw every listener into one generic chart pool or a handful of surface-level buckets. Whether you want to play mainstream chart pop, classic rock, and 2000s R&B, or drill down into Bad Bunny deep cuts, Midwest emo, and 3 a.m. breakcore, Riffld opens directly into an instant-play All-Genres listening booth and gives every genre and subgenre its own playable crate.

Riffld is a **Songdle clone built around genre depth**:

| | Typical music guessers | **Riffld** |
|---|---|---|
| Entry | Generic chart pool only | Instant-play All-Genres booth on `/` plus per-genre crates via `CratePickerModal` |
| Catalog | Single mixed top-chart pool | Curated per **mainstream genre & deep subgenre** channel (3,082 tracks across 66 micro-genres) |
| Taxonomy | Flat ("Pop", "Rock") | 3-tier tree: **Root -> Subgenre -> Micro-genre** |
| Feedback | Wrong / Correct | Wrong · **Right artist, wrong track** · Correct · Skipped |
| Setup | Heavy backend | Zero-DB static JSON catalog + `localStorage` stats |

---

## Core Loop

```mermaid
flowchart LR
    A[Land on / All-Genres booth<br/>or open CratePickerModal] --> B[Listen to audio snippet<br/>1s -> 2s -> 4s -> 7s -> 11s -> 16s]
    B --> C[Guess via fuzzy<br/>autocomplete or Skip]
    C -->|Wrong / Artist match| D[Unlock longer snippet]
    D --> B
    C -->|Correct / Out of tries| E[Reveal track +<br/>30s preview]
    E --> F[Update localStorage<br/>streaks & stats]
    F --> G[Share emoji grid]
```

1. **Play right away or pick a crate**: `/` drops straight into a randomized All-Genres listening booth (non-repeating within the session), or open `CratePickerModal` from the booth bar (`/?genre=<root>` deep-links straight to a root crate; `"Daily drops"` opens with the `"Daily only"` filter active).
2. **Listen**: play a short snippet on the oiled-walnut and brushed-gunmetal turntable (`1s -> 2s -> 4s -> 7s -> 11s -> 16s`).
3. **Guess or skip**: search the active pool with typo-tolerant Fuse.js autocomplete. Every wrong guess or skip unlocks more audio.
4. **Share & track**: switch across `Shelf`, `Card`, and `Notes` inside the unified `CounterFolio` (with All-Genres practice and Daily Crate stats in `Card`) and share your spoiler-free result receipt.

---

## How It Works

### 1. Snippet Progression

Following the classic Heardle / Songdle formula, each wrong guess or skip unlocks more of the track:

| Attempt | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| **Audio revealed** | 1s | 2s | 4s | 7s | 11s | 16s |

- Playback uses the Web Audio API / HTML5 Audio to slice 30-second preview streams accurately.
- Each track can optionally define a `snippetOffsetMs` so songs with silent or ambient intros start right where the beat or hook drops.

### 2. Guess Feedback

Each guess row renders a double-hairline inked stamp paired with text and `aria-label` (plus `FEEDBACK_SQUARES` in `src/types/catalog.ts` for share text):

| Stamp | Square | Meaning |
|---|---|---|
| **Sold** | Green | Exact song match - round won! |
| **Artist** | Yellow | Correct artist, wrong song |
| **Nope** | Red | Incorrect artist and song |
| **Skip** | White | Skipped attempt to unlock more audio |

### 3. Game Scopes

#### Instant-Play All-Genres Booth (`/`)
- Opening `/` starts directly in Practice mode across all 3,082 catalog tracks (`genreId = "all"`, non-repeating within the session) with no standalone genre grid cluttering the home screen.
- All-Genres Practice rounds persist to a dedicated versioned `localStorage` key (`riffld:v1:practice:all`), keeping `riffld:v1:stats` isolated for Daily Mode.
- On `/`, the header opens the unified morphing `CounterFolio` (`Shelf`, `Card`, `Notes`) with smooth presence exit and dynamic height transitions; its `Card` tab switches between **All Genres** (persistent practice record) and **Daily Crates** (rollup across daily channels).
- Clicking **Crate: All Genres** or **Daily drops (N/8)** in `BoothChannelBar` opens `CratePickerModal` (`/?genre=<root>` opens that root crate automatically; `"Daily drops"` toggles the `"Daily only"` filter), featuring a persistent morphing crate/subgenre drawer (`CrateDrawerFrame` + `SubgenreDrawer`).

#### Listening-Room Visual System
- **After-hours palette**: `#141311` listening-room background, warm charcoal slate cards (`#1F1D1A`), brushed gunmetal hardware (`#322E2A`), oiled walnut plinths (`#4A3222`), and warm bone typography (`#EFE9DD` / `#A69E91`) paired with Newsreader, DM Sans, and IBM Plex Mono.
- **Choreographed surfaces**: `usePresence` drives mount/exit phases for `Modal`, `CounterFolio`, and `CrateDrawerFrame`, keeping height and directional tab transitions smooth while honoring `prefers-reduced-motion`.

#### Daily Mode (`/daily/[genre]`)
- **One synchronized puzzle per genre channel per day**, rolling over at 00:00 UTC.
- The daily track is selected deterministically from the genre's JSON catalog using `hash(channelId + YYYY-MM-DD + DAILY_SEED_SALT)`, so every player gets the exact same song without needing a database.
- **Shareable result receipt**, spoiler-free (`formatShareText` emits the 6-square emoji grid from `FEEDBACK_SQUARES` and links to `/daily/<genreId>`, or `/` when `genreId === "all"`):

  ```text
  Riffld #142 · Reggaeton · 3/6
  [6-square feedback grid]
  Streak: 12
  riffld.app/daily/latin.urbano.reggaeton
  ```

#### Infinite / Practice Mode (`/play/[genre]`)
- Endless non-repeating random rounds in any genre or subgenre channel.
- Great for practicing niche subgenres or binge-playing when you finish the daily puzzle.

---

## Genre Taxonomy

Genres form a **three-level tree**. Every track belongs to a primary micro-genre (which automatically rolls up into its parent subgenre and root genre channels).

```text
Root Genre
└── Subgenre
    └── Micro-genre
```

### Launch taxonomy (v1)

| Root | Subgenres / micro-genres |
|---|---|
| **Pop** | Dance-Pop · Synth-Pop · Indie Pop · Bedroom Pop · 80s & 90s Pop · 2000s & 2010s Pop · Art Pop |
| **Hip-Hop & R&B** | Trap · Melodic Rap · 90s East Coast · 90s West Coast · Boom Bap · UK Drill · Cloud Rap · Contemporary R&B · 90s / 2000s R&B · Neo-Soul |
| **Rock & Alternative** | Classic Rock · Alternative Rock · Indie Rock · Pop Punk · Grunge · Hard Rock & Metal · Metalcore · Post-Punk · Midwest Emo · Shoegaze · Math Rock |
| **Electronic & Dance** | House · Techno · EDM / Festival · Drum & Bass · UK Garage / 2-Step · Hyperpop · Glitchcore · Breakcore · Vaporwave · Future Funk · Drift Phonk · Ambient |
| **Latin** | Reggaeton · Latin Pop · Latin Trap · Bachata · Salsa · Cumbia · Corridos Tumbados · Baile Funk |
| **Country & Folk** | Contemporary Country · Classic Country · Country Pop · Americana · Indie Folk · Bluegrass |
| **Soul, Funk & Jazz** | Classic Soul & Motown · Funk & Disco · Classic Jazz · Lo-Fi / Jazz Hop · Blues |
| **Global & Regional** | K-Pop · J-Rock · City Pop · Afrobeats · Amapiano · Reggae · Dancehall |

### Taxonomy Schema

The genre hierarchy lives as version-controlled static JSON in [`src/data/genres/`](src/data/genres/).

```jsonc
// src/data/genres/latin.json
{
  "id": "latin",
  "name": "Latin",
  "children": [
    {
      "id": "latin.urbano",
      "name": "Urbano",
      "children": [
        {
          "id": "latin.urbano.reggaeton",
          "name": "Reggaeton",
          "aliases": ["reggaetón", "perreo", "dembow"]
        },
        {
          "id": "latin.urbano.latin-trap",
          "name": "Latin Trap",
          "aliases": ["trap latino"]
        }
      ]
    },
    {
      "id": "latin.regional-mexican",
      "name": "Regional Mexican",
      "children": [
        {
          "id": "latin.regional-mexican.corridos-tumbados",
          "name": "Corridos Tumbados",
          "aliases": ["corridos bélicos", "trap corridos"]
        }
      ]
    }
  ]
}
```

**Rules for adding a genre**
1. IDs are lowercase, kebab-case, dot-separated, and **never renamed** once shipped (since `localStorage` stats key off them). Use `aliases` for display/search synonyms.
2. A genre channel needs **at least 30 curated tracks** before it is enabled for Daily Mode.

---

## Audio & Catalog Sourcing

Riffld keeps data management dead simple: **curated static JSON tracklists** paired with **on-demand 30-second audio previews** from public music APIs.

### Audio Previews

| Priority | Source | Notes |
|---|---|---|
| 1 | **Deezer API** | Free, public 30s MP3 `preview` URLs with no auth required. Primary audio source. |
| 2 | **iTunes / Apple Music Search API** | Free, unauthenticated 30s M4A `previewUrl` and artwork fallback. |

Because preview URLs from providers like Deezer are signed and expire after a few hours, the static JSON catalog stores only the **provider track ID** (plus song title and artist). When a round starts, Next.js resolves a fresh preview URL via `/api/audio/[trackId]`.

### Building the Catalog

A lightweight CLI script (`npm run catalog:add`) lets you seed or expand a genre's JSON file by searching Deezer/iTunes by playlist, artist, or track name and writing the normalized metadata directly to `src/data/tracks/<genre>.json`.

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["Browser (Next.js Client)"]
      UI[Game UI · Tailwind]
      AE[Snippet Player<br/>Web Audio / HTML5 Audio]
      FS[Fuse.js<br/>Fuzzy Autocomplete]
      LS[(localStorage<br/>Streaks & Stats)]
    end

    subgraph Server["Next.js App Router"]
      JSON[(Static JSON<br/>Genres & Tracks)]
      API["/api/daily & /api/audio"]
    end

    EXT[Deezer / iTunes API<br/>30s MP3 Previews]

    UI --> FS
    UI <--> LS
    UI --> API
    AE --> API
    API --> JSON
    API --> EXT
```

**Key design decisions**

| Decision | Rationale |
|---|---|
| **Zero database (Static JSON)** | A few thousand tracks across dozens of genres easily fit in a few hundred kilobytes of JSON. No Postgres, Prisma, or Docker required. |
| **Client-side `localStorage` for stats** | Just like Wordle and Songdle, streaks and play history live in the browser - no login wall or auth complexity. Daily stats (`riffld:v1:stats`) and All-Genres practice stats (`riffld:v1:practice:all`) are stored separately. |
| **Deterministic daily seed** | Daily tracks are chosen via a hashed date + salt on the server, requiring zero state persistence. |
| **Fuse.js for search** | Memoized Fuse.js indexes search the active pool (up to 3,082 tracks on `/`), making client-side fuzzy matching fast. |

---

## Tech Stack

| Layer | Choice |
|---|---|
| **Framework** | [Next.js](https://nextjs.org) (App Router) + React + **TypeScript** (strict) |
| **Styling / UI** | [Tailwind CSS](https://tailwindcss.com), [Lucide Icons](https://lucide.dev) |
| **Audio** | Web Audio API / HTML5 `<audio>` for precise snippet cutoffs |
| **Data Storage** | Static JSON files (`src/data/`) + browser `localStorage` |
| **Search** | [Fuse.js](https://www.fusejs.io) for typo-tolerant artist + title autocomplete |
| **Testing** | Vitest (unit) |
| **Tooling** | ESLint, Prettier |

---

## Data Model (Static JSON)

All data is typed in [`src/types/`](src/types/) and stored in [`src/data/`](src/data/).

```ts
// src/types/catalog.ts
export interface GenreNode {
  id: string;        // e.g. "latin.urbano.reggaeton"
  name: string;      // e.g. "Reggaeton"
  emoji?: string;
  aliases?: string[];
  children?: GenreNode[];
}

export interface Track {
  id: string;               // internal unique slug, e.g. "bad-bunny-safaera"
  title: string;            // "Safaera"
  artist: string;           // "Bad Bunny"
  genreId: string;          // "latin.urbano.reggaeton"
  provider: "deezer" | "itunes";
  providerTrackId: string;  // e.g. "908604612"
  snippetOffsetMs?: number; // optional start offset (default 0)
}

export interface LocalGenreStats {
  gamesPlayed: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: [number, number, number, number, number, number]; // tries 1-6
  lastPlayedDate?: string; // "YYYY-MM-DD"
}
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20 LTS
- **npm** ≥ 10 (or pnpm / yarn)

No database, Docker containers, or API keys are required to run the project!

### Local setup

**1. Clone and install**

```bash
git clone https://github.com/<your-org>/riffld.git
cd riffld
npm install
```

**2. Configure environment**

```bash
cp .env.example .env.local
```

**3. Start the dev server**

```bash
npm run dev
```

Open <http://localhost:3000> to play.

---

## Environment Variables

Copy `.env.example` -> `.env.local`.

| Variable | Required | Scope | Description |
|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | client + server | Public base URL (e.g. `http://localhost:3000`), used in share text |
| `DAILY_SEED_SALT` | Yes | server | Random string mixed into the daily hash so future answers can't be trivially guessed |

```dotenv
# .env.example
NEXT_PUBLIC_APP_URL="http://localhost:3000"
DAILY_SEED_SALT="change-me-in-production"
```

---

## Project Structure

```text
riffld/
├── scripts/
│   └── catalog.ts               # CLI helper to fetch Deezer/iTunes tracks into JSON
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── globals.css          # Dark listening-room palette tokens, animations & surface utilities
│   │   ├── layout.tsx           # Root layout, ambient lamp & Google fonts (Newsreader, DM Sans, IBM Plex Mono)
│   │   ├── page.tsx             # Instant-play All-Genres booth (supports /?genre=<root>)
│   │   ├── daily/[genre]/       # Daily challenge for a genre channel
│   │   ├── play/[genre]/        # Infinite practice mode for a genre channel
│   │   ├── not-found.tsx        # Warped vinyl record 404 fallback page
│   │   └── api/
│   │       ├── audio/[trackId]/ # Resolves fresh 30s preview URL from Deezer/iTunes
│   │       └── daily/[genre]/   # Returns today's puzzle metadata & validates guesses
│   ├── components/
│   │   ├── game/                # BoothChannelBar, GameBoard, GuessInput, GuessList, GuessOption, PreviewPlayer, RecordSleeve, ResultModal, RoundFinale, RoundFooter, ShareReceipt, SnippetPlayer, TonearmSvg, Turntable
│   │   ├── genre/               # AllGenresCard, ChannelLinks, Crate, CrateDrawerFrame, CrateFilterBar, CrateGrid, CratePickerModal, GenrePicker, SubgenreDrawer
│   │   └── ui/                  # CollectionShelf, CounterFolio, FeedbackBadge, LinerNotes, ListeningRoomBackdrop, MemberCard, Modal, RiffldLogo, TopNav, TransitionLink
│   ├── data/
│   │   ├── genres/              # Genre taxonomy JSON files (8 root genres)
│   │   └── tracks/              # Curated track catalogs per root genre (.json)
│   ├── hooks/                   # useAudioSnippet, useGameState, useLocalStats, usePlatterRotation, usePrefersReducedMotion, usePresence, useSequence
│   ├── lib/
│   │   ├── server/
│   │   │   ├── crate-tree.ts    # Server-safe crate tree & track-count rollup builder
│   │   │   ├── daily.ts         # Server-only deterministic daily track selector & tokens
│   │   │   └── providers.ts     # Server-only Deezer & iTunes preview URL resolvers
│   │   ├── catalog.ts           # Helpers to load & filter static JSON genres/tracks
│   │   ├── crate-progress.ts    # Client helper for per-root daily drop progress summaries
│   │   ├── feedback.ts          # Guess comparison (exact / artist match / wrong)
│   │   ├── motion.ts            # Record desk animation helpers & timings
│   │   ├── record-shop.ts       # Turntable groove & label geometry helpers
│   │   ├── share.ts             # UTC date, puzzle number & spoiler-free share formatter
│   │   └── sleeve.ts            # Seeded procedural record sleeve designs
│   └── types/
│       └── catalog.ts           # Shared TypeScript interfaces & game constants
├── tests/                       # Vitest unit tests for game logic & catalog integrity
├── .env.example
├── ROADMAP.md
└── README.md
```

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start Next.js development server on `:3000` |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run test` | Run Vitest unit tests (including JSON catalog validation) |
| `npm run catalog:add` | Interactive CLI to search Deezer/iTunes and append tracks to `src/data/tracks/` |

---

## Contributing

Contributions are welcome, especially **genre & subgenre track curation**! Adding a new subgenre or expanding an existing one is just a JSON pull request.

### Genre / Catalog PR Checklist

- [ ] Genre node follows the `root.sub.micro` ID convention in `src/data/genres/`
- [ ] Track entries in `src/data/tracks/` have valid Deezer or iTunes track IDs
- [ ] At least 30 tracks for a micro-genre to qualify for Daily Mode
- [ ] `npm run test` passes (validates JSON schema and checks for duplicate tracks)

---

## Roadmap

### v0.1: Foundations
- [x] Next.js + TypeScript + Tailwind scaffold
- [x] Genre taxonomy JSON + initial seed tracks
- [x] Deezer / iTunes preview resolver endpoint (`/api/audio/[trackId]`)

### v1.0: MVP
- [x] **Classic Snippet Mode** (`1s / 2s / 4s / 7s / 11s / 16s`)
- [x] **Fuse.js** autocomplete with artist/song feedback
- [x] **Daily Mode** & **Infinite Mode** across launch genres and subgenres
- [x] **`localStorage` stats & streaks** + shareable emoji grid
- [x] **Dark Listening-Room UI & Instant-Play `/`**: After-hours palette (`#141311`, charcoal slate, gunmetal, oiled walnut, warm bone ink), instant-play All-Genres booth with `riffld:v1:practice:all`, unified morphing `CounterFolio` (`Shelf`, `Card`, `Notes`), and `CratePickerModal` with persistent morphing crate drawer

### v1.5: Polish & Expansion
- [x] Seed launch catalog past 50+ micro-genres (3,082 tracks across 66 micro-genres)
- [ ] Custom era filters in Infinite Mode (e.g., *90s*, *2000s*, *2020s*)
- [ ] Audio visualizer & mobile PWA polish

---

## Legal & Licensing Notes

- Riffld streams **only short official 30-second previews** provided by public APIs (Deezer, Apple Music/iTunes) and links out to the full track on those platforms. It never hosts or redistributes audio files.
- Riffld isn't affiliated with Heardle, Songdle, Deezer, Apple Music, or any artist featured in the game.

---

<div align="center">

**Made by people who have strong opinions about subgenres.**

[Report a bug](../../issues/new?labels=bug) · [Request a genre](../../issues/new?labels=genre) · [Start a discussion](../../discussions)

</div>
