import { describe, expect, it } from "vitest";
import {
  getCatalog,
  getTracksForChannel,
  isDailyEligibleChannel,
  type CatalogData,
} from "@/lib/catalog";
import {
  countCompletedRootDailies,
  getRootProgressSummary,
  loadTodayDailyProgressByChannel,
  type RootChannelItem,
} from "@/lib/crate-progress";
import {
  buildRootChannelItems,
  ROOT_DISPLAY_ORDER,
} from "@/lib/server/crate-tree";
import { getDailyProgressStorageKey } from "@/hooks/useLocalStats";
import {
  MIN_DAILY_ELIGIBLE_TRACKS,
  type DailyRoundProgress,
  type GuessRecord,
  type Track,
} from "@/types/catalog";

function makeGuess(attempt: number, feedback: GuessRecord["feedback"] = "wrong"): GuessRecord {
  return {
    trackId: `track-${attempt}`,
    feedback,
    attempt,
  };
}

function makeProgress(
  genreId: string,
  overrides: Partial<DailyRoundProgress> = {},
): DailyRoundProgress {
  return {
    version: 1,
    genreId,
    date: "2026-04-01",
    status: "playing",
    attempt: 0,
    guesses: [],
    ...overrides,
  };
}

function makeRoot(id: string, name: string): RootChannelItem {
  return {
    id,
    indexLabel: "01",
    name,
    trackCount: 40,
    subgenreCount: 1,
    microGenreCount: 1,
    dailyEligible: true,
    subgenres: [
      {
        id: `${id}.sub`,
        name: `${name} Sub`,
        trackCount: 40,
        dailyEligible: true,
        microGenres: [
          {
            id: `${id}.sub.micro`,
            name: `${name} Micro`,
            trackCount: 40,
            dailyEligible: true,
          },
        ],
      },
    ],
  };
}

function makeTracks(genreId: string, count: number): Track[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `${genreId}-track-${idx}`,
    title: `Song ${idx}`,
    artist: `Artist ${idx}`,
    genreId,
    provider: "deezer",
    providerTrackId: `${genreId}-dz-${idx}`,
  }));
}

describe("ROOT_DISPLAY_ORDER and buildRootChannelItems", () => {
  it("returns all 8 roots in ROOT_DISPLAY_ORDER with accurate positive track counts", () => {
    expect(ROOT_DISPLAY_ORDER).toEqual([
      "pop",
      "hip-hop",
      "rock",
      "electronic",
      "latin",
      "country",
      "soul-jazz",
      "global",
    ]);

    const catalog = getCatalog();
    const roots = buildRootChannelItems(catalog);

    expect(roots).toHaveLength(8);
    expect(roots.map((root) => root.id)).toEqual([...ROOT_DISPLAY_ORDER]);

    roots.forEach((root, index) => {
      expect(root.indexLabel).toBe(String(index + 1).padStart(2, "0"));
      expect(root.trackCount).toBeGreaterThan(0);
      expect(root.trackCount).toBe(getTracksForChannel(root.id, catalog).length);
      expect(root.dailyEligible).toBe(isDailyEligibleChannel(root.id, catalog));
      expect(root.subgenreCount).toBe(root.subgenres.length);
      expect(root.microGenreCount).toBe(
        root.subgenres.reduce((sum, sub) => sum + sub.microGenres.length, 0),
      );

      for (const sub of root.subgenres) {
        expect(sub.trackCount).toBe(getTracksForChannel(sub.id, catalog).length);
        expect(sub.dailyEligible).toBe(isDailyEligibleChannel(sub.id, catalog));
        for (const micro of sub.microGenres) {
          expect(micro.trackCount).toBe(getTracksForChannel(micro.id, catalog).length);
          expect(micro.dailyEligible).toBe(isDailyEligibleChannel(micro.id, catalog));
        }
      }
    });
  });

  it("sorts custom catalogs by ROOT_DISPLAY_ORDER then name and handles flat subgenres", () => {
    const customCatalog: CatalogData = {
      genres: [
        {
          id: "ambient",
          name: "Ambient",
          children: [{ id: "ambient.drone", name: "Drone" }],
        },
        {
          id: "rock",
          name: "Rock",
          children: [
            {
              id: "rock.alt",
              name: "Alt Rock",
              children: [{ id: "rock.alt.shoegaze", name: "Shoegaze" }],
            },
          ],
        },
        {
          id: "pop",
          name: "Pop",
          children: [],
        },
      ],
      tracks: [
        ...makeTracks("rock.alt.shoegaze", MIN_DAILY_ELIGIBLE_TRACKS),
        ...makeTracks("ambient.drone", 5),
        ...makeTracks("pop", 2),
      ],
    };

    const roots = buildRootChannelItems(customCatalog);
    expect(roots.map((r) => r.id)).toEqual(["pop", "rock", "ambient"]);

    const rock = roots[1]!;
    expect(rock.trackCount).toBe(MIN_DAILY_ELIGIBLE_TRACKS);
    expect(rock.dailyEligible).toBe(true);
    expect(rock.subgenreCount).toBe(1);
    expect(rock.microGenreCount).toBe(1);
    expect(rock.subgenres[0]?.microGenres[0]?.id).toBe("rock.alt.shoegaze");

    const ambient = roots[2]!;
    expect(ambient.indexLabel).toBe("03");
    expect(ambient.trackCount).toBe(5);
    expect(ambient.dailyEligible).toBe(false);
    expect(ambient.subgenres[0]?.microGenres).toEqual([
      {
        id: "ambient.drone",
        name: "Drone",
        trackCount: 5,
        dailyEligible: false,
      },
    ]);
  });
});

describe("getRootProgressSummary", () => {
  const pop = makeRoot("pop", "Pop");
  const rock = makeRoot("rock", "Rock");

  it("returns null when no channels under the root have progress or guesses", () => {
    expect(getRootProgressSummary(pop, {})).toBeNull();
    expect(
      getRootProgressSummary(pop, {
        "pop.sub": makeProgress("pop.sub", { status: "playing", guesses: [] }),
        "rock.sub.micro": makeProgress("rock.sub.micro", { status: "won" }),
      }),
    ).toBeNull();
  });

  it("returns in_progress with 1-indexed attempt when a channel is playing with guesses", () => {
    const summary = getRootProgressSummary(pop, {
      "pop.sub.micro": makeProgress("pop.sub.micro", {
        status: "playing",
        attempt: 2,
        guesses: [makeGuess(0), makeGuess(1)],
      }),
    });
    expect(summary).toEqual({ kind: "in_progress", attempt: 3 });
  });

  it("returns won and lost summaries when completed", () => {
    expect(
      getRootProgressSummary(pop, {
        "pop.sub": makeProgress("pop.sub", {
          status: "won",
          attempt: 1,
          guesses: [makeGuess(0), makeGuess(1, "correct")],
        }),
      }),
    ).toEqual({ kind: "won" });

    expect(
      getRootProgressSummary(rock, {
        rock: makeProgress("rock", {
          status: "lost",
          attempt: 5,
          guesses: [makeGuess(0), makeGuess(1), makeGuess(2), makeGuess(3), makeGuess(4), makeGuess(5)],
        }),
      }),
    ).toEqual({ kind: "lost" });
  });

  it("prioritizes in_progress over won and won over lost within the same root", () => {
    expect(
      getRootProgressSummary(pop, {
        pop: makeProgress("pop", { status: "lost", guesses: [makeGuess(0)] }),
        "pop.sub": makeProgress("pop.sub", { status: "won", guesses: [makeGuess(0, "correct")] }),
      }),
    ).toEqual({ kind: "won" });

    expect(
      getRootProgressSummary(pop, {
        pop: makeProgress("pop", { status: "won", guesses: [makeGuess(0, "correct")] }),
        "pop.sub.micro": makeProgress("pop.sub.micro", {
          status: "playing",
          attempt: 1,
          guesses: [makeGuess(0)],
        }),
      }),
    ).toEqual({ kind: "in_progress", attempt: 2 });
  });
});

describe("countCompletedRootDailies", () => {
  const roots = [
    makeRoot("pop", "Pop"),
    makeRoot("rock", "Rock"),
    makeRoot("latin", "Latin"),
    makeRoot("global", "Global"),
  ];

  it("counts only roots with won or lost summary", () => {
    const progressByChannel: Record<string, DailyRoundProgress> = {
      pop: makeProgress("pop", { status: "won", guesses: [makeGuess(0, "correct")] }),
      "pop.sub": makeProgress("pop.sub", { status: "lost", guesses: [makeGuess(0)] }),
      "rock.sub.micro": makeProgress("rock.sub.micro", { status: "lost", guesses: [makeGuess(0)] }),
      latin: makeProgress("latin", { status: "won", guesses: [makeGuess(0, "correct")] }),
      "latin.sub": makeProgress("latin.sub", {
        status: "playing",
        attempt: 1,
        guesses: [makeGuess(0)],
      }),
      global: makeProgress("global", { status: "playing", guesses: [] }),
    };

    expect(countCompletedRootDailies(roots, progressByChannel)).toBe(2);
  });
});

describe("loadTodayDailyProgressByChannel", () => {
  it("loads saved daily progress for channels in rootGenres for the given date", () => {
    const roots = [makeRoot("pop", "Pop"), makeRoot("rock", "Rock")];
    const date = "2026-04-01";
    const store = new Map<string, string>();
    store.set(
      getDailyProgressStorageKey("pop.sub.micro", date),
      JSON.stringify(
        makeProgress("pop.sub.micro", {
          date,
          status: "won",
          attempt: 0,
          guesses: [makeGuess(0, "correct")],
        }),
      ),
    );
    store.set(
      getDailyProgressStorageKey("rock", "2026-03-31"),
      JSON.stringify(
        makeProgress("rock", {
          date: "2026-03-31",
          status: "won",
          guesses: [makeGuess(0, "correct")],
        }),
      ),
    );

    const mockStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    };

    const loaded = loadTodayDailyProgressByChannel(roots, date, mockStorage);
    expect(Object.keys(loaded)).toEqual(["pop.sub.micro"]);
    expect(loaded["pop.sub.micro"]?.status).toBe("won");

    expect(loadTodayDailyProgressByChannel(roots, date, null)).toEqual({});
  });
});
