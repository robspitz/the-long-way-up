import { describe, expect, it } from "vitest";
import { CLUBS } from "@/game/clubs";
import { clubInfo, seeded, sentences } from "@/game/core";
import { dreamSummerLine } from "@/game/dream";
import { buildSeason, currentCard, departed, leftGames, loadGame, next } from "@/game/engine";
import { EVENTS } from "@/game/events";
import { euroNow } from "@/game/europe";
import { journal, mendNote } from "@/game/journal";
import type { Euro, Game } from "@/game/types";
import cutSave from "./fixtures/journal-cut-save.json";
import { playCareer } from "./sim";

class Found extends Error {
  constructor(readonly g: Game) {
    super("found");
  }
}
function until(ok: (g: Game) => boolean, from = 1, to = 60): Game {
  for (let seed = from; seed <= to; seed++) {
    try {
      playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
        if (ok(g)) throw new Found(structuredClone(g));
      });
    } catch (e) {
      if (e instanceof Found) return e.g;
      throw e;
    }
  }
  throw new Error("no such moment in these careers");
}

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const ARRIVALS = new Set(["new_manager", "new_gaffer", "slump_sack"]);

/** One pass over bot careers, shared by the tests that read a season card by card. */
interface Seen {
  seasons: number;
  arrivals: number;
  introduced: number;
  midSeason: number;
  twice: string[];
  lateIntro: string[];
  early: string[];
  sold: number;
  back: string[];
  notListed: string[];
  leftLines: number;
  leftWrong: string[];
  dreamLines: number;
  dreamInEurope: number;
  dreamFalse: string[];
  }
let cache: Seen | null = null;
function seen(): Seen {
  if (cache) return cache;
  const s: Seen = {
    seasons: 0, arrivals: 0, introduced: 0, midSeason: 0, twice: [], lateIntro: [], early: [], sold: 0, back: [],
    notListed: [], leftLines: 0, leftWrong: [], dreamLines: 0, dreamInEurope: 0, dreamFalse: [],
  };
  for (let seed = 1; seed <= 45; seed++) {
    let season = -1, euSeason = -1, lastKey = "", shown = 0;
    let managers = new Set<string>();
    let sold: string[] = [];
    let pending: string | null = null;
    playCareer(seed, "smart", 99, undefined, seed % 5 === 0 ? "northwest" : "open", undefined, (g) => {
      if (g.seasonNo !== season) {
        season = g.seasonNo;
        managers = new Set();
        sold = [];
        shown = 0;
        pending = null;
        s.seasons++;
      }
      if (g.seasonNo !== euSeason && g.clubId && g.phase !== "firstOffers") {
        euSeason = g.seasonNo;
        const d = structuredClone(g);
        d.player.dream = "european";
        const line = dreamSummerLine(d) ?? "";
        const says = /in Europe this year|are in the /.test(line);
        // Once it is won, or the career is over, there is no line about where the club stands.
        const open = /It says 'the European Cup'/.test(line);
        if (open) s.dreamLines++;
        if (open && says) s.dreamInEurope++;
        if (open && says !== !!euroNow(g)) s.dreamFalse.push(`${clubInfo(g.clubMeta, g.clubId).league.name}: ${line}`);
      }
      const c = g.phase === "cards" && g.cardMode === "season" ? currentCard(g) : null;
      if (!c) return;
      const key = `${g.seasonNo}:${g.cardIndex}:${g.outcome ? 1 : 0}`;
      if (key === lastKey) return;
      lastKey = key;
      const text = g.outcome ? g.outcome.text : `${c.title} ${c.body} ${c.choices.map((x) => x.label).join(" ")}`;
      const people = JSON.stringify(g.people);
      if (!g.outcome) {
        // A change written for later in the season: until its card, the old man is the manager.
        const due = g.notes["mgrNext"] ? (JSON.parse(g.notes["mgrNext"]) as { name: string }).name : null;
        if (due) {
          pending = due;
          if (g.manager === due) s.early.push(`seed ${seed}: ${due} is manager before his arrival card`);
          if (text.includes(due)) s.early.push(`seed ${seed}: ${c.id} names ${due} before he arrives`);
        }
        if (ARRIVALS.has(c.id)) {
          s.arrivals++;
          if (c.id === "new_gaffer") {
            s.introduced++;
            if (shown > 0 || !/^Pre-season/.test(c.stage)) s.lateIntro.push(`seed ${seed}: [${c.stage}] card ${g.cardIndex}`);
          } else {
            s.midSeason++;
            if (!c.body.includes(g.manager)) s.twice.push(`seed ${seed}: ${c.id} does not name ${g.manager}`);
          }
          if (c.id === "new_manager" && pending && g.manager !== pending)
            s.early.push(`seed ${seed}: ${pending} did not take over at his card`);
          if (managers.has(g.manager)) s.twice.push(`seed ${seed}: [${c.stage}] ${c.id}: ${g.manager} arrives twice`);
        }
        const left = g.fixtures.filter((m) => !m.done).length;
        for (const m of text.matchAll(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+) (league )?(games?|matches) (left|to go|to play|remaining)\b/gi)) {
          const n = WORDS[(m[1] ?? "").toLowerCase()] ?? Number(m[1]);
          s.leftLines++;
          if (n !== left) s.leftWrong.push(`seed ${seed}: [${c.stage}] ${c.id} says "${m[0]}", ${left} left`);
        }
        for (const name of sold)
          if (new RegExp(`\\b${name}\\b`).test(text) && !people.includes(name))
            s.back.push(`seed ${seed}: [${c.stage}] ${c.id}: ${name}`);
        if (c.gone) {
          s.sold++;
          sold.push(c.gone);
          if (!departed(g).includes(c.gone)) s.notListed.push(`seed ${seed}: ${c.gone}`);
        }
      } else if (!c.gone)
        for (const name of sold)
          if (new RegExp(`\\b${name}\\b`).test(text) && !people.includes(name))
            s.back.push(`seed ${seed}: outcome of ${c.id}: ${name}`);
      managers.add(g.manager);
      shown++;
    });
  }
  cache = s;
  return s;
}

const euro = (g: Game, tier: Euro["tier"], name = ""): Euro =>
  ({ clubId: g.clubId, year: g.year, tier, name, via: "", qual: false, reach: -1, conf: "UEFA" }) as Euro;
const idOf = (name: string) => {
  const c = CLUBS.find((x) => x.name === name);
  if (!c) throw new Error(`no club called ${name}`);
  return c.id;
};

describe("the European Cup dream line", () => {
  const base = () => {
    const g = until((x) => x.phase === "hub" && x.history.length >= 3);
    g.player.dream = "european";
    return g;
  };
  it("never tells a club outside Europe that it is in Europe, in any division", { timeout: 120000 }, () => {
    const g = base();
    const clubs: [string, RegExp][] = [
      ["Chester", /five promotions from the Premier League/],
      ["Altrincham", /four promotions from the Premier League/],
      ["Salford City", /three promotions from the Premier League/],
      ["Stockport County", /two promotions from the Premier League/],
      ["Wrexham", /one promotion from the Premier League/],
      ["Arsenal", /did not qualify for Europe this year/],
    ];
    for (const [name, honest] of clubs) {
      g.clubId = idOf(name);
      // The record every club carries when it has not qualified: it exists, with tier 0.
      g.euro = euro(g, 0);
      const line = dreamSummerLine(g) ?? "";
      expect(line, name).toMatch(honest);
      expect(line, name).not.toMatch(/in Europe this year|are in the /);
      expect(line, name).toContain(name);
    }
  });
  it("says so only when this club qualified for this season", () => {
    const g = base();
    g.clubId = idOf("Arsenal");
    g.euro = euro(g, 1, "Champions League");
    expect(dreamSummerLine(g)).toMatch(/Arsenal are in the Champions League this year/);
    g.euro = euro(g, 2, "Europa League");
    expect(dreamSummerLine(g)).toMatch(/at least in Europe this year: the Europa League/);
    // Last year's ticket, or another club's, is not this year's.
    g.euro = { ...euro(g, 1, "Champions League"), year: g.year - 1 };
    expect(dreamSummerLine(g)).toMatch(/did not qualify/);
    g.euro = { ...euro(g, 1, "Champions League"), clubId: idOf("Wrexham") };
    expect(dreamSummerLine(g)).toMatch(/did not qualify/);
    g.clubId = idOf("Chester");
    g.euro = { ...euro(g, 1, "Champions League"), clubId: idOf("Arsenal") };
    expect(dreamSummerLine(g)).not.toMatch(/in Europe this year|are in the /);
  });
  it("agrees with the fixture list every summer of 45 careers", { timeout: 120000 }, () => {
    const s = seen();
    expect(s.dreamLines).toBeGreaterThan(700);
    expect(s.dreamInEurope).toBeGreaterThan(20);
    expect(s.dreamFalse).toEqual([]);
  });
});

describe("a new manager", () => {
  it("is introduced once, before anybody has played under him that season", { timeout: 120000 }, () => {
    const s = seen();
    expect(s.introduced).toBeGreaterThan(20);
    expect(s.lateIntro).toEqual([]);
  });
  it("never arrives as a man who has already been the manager that season", () => {
    const s = seen();
    expect(s.midSeason).toBeGreaterThan(20);
    expect(s.twice).toEqual([]);
  });
  it("takes over when his story is reached, not when the season is dealt", () => {
    expect(seen().early).toEqual([]);
    // The larger unseen-first pool changes which seeds meet this rare story. Deal the
    // manager story explicitly, preserving the real season writer and arrival path.
    const g = loadGame(JSON.stringify((cutSave as unknown as { save: Game }).save));
    if (!g) throw new Error("manager fixture did not load");
    g.age = 26;
    g.clubSeasons = 3;
    g.parentClubId = null;
    g.people.manager.since = g.year - 1;
    const lead = until((x) => x.phase === "cards" && x.cardMode === "season" && x.age < 28).cards[0];
    if (!lead) throw new Error("manager fixture needs an opening card");
    const pool = [...EVENTS];
    const def = EVENTS.find((d) => d.id === "new_manager");
    if (!def) throw new Error("manager story missing");
    g.seen = {};
    g.recentEvents = [];
    try {
      EVENTS.splice(0, EVENTS.length, def);
      buildSeason(g, () => 0.9999, { lead });
    } finally {
      EVENTS.splice(0, EVENTS.length, ...pool);
    }
    expect(g.notes["mgrNext"]).toBeTruthy();
    const due = (JSON.parse(g.notes["mgrNext"] ?? "{}") as { name: string }).name;
    expect(g.manager).not.toBe(due);
    expect(g.people.manager.name).toBe(g.manager);
    const card = g.cards.find((c) => c.id === "new_manager");
    expect(card?.body).toContain(`${g.manager} has left`);
    expect(card?.body).toContain(due);
    const rng = seeded(71);
    let after = g;
    for (let i = 0; i < g.cards.length && currentCard(after)?.id !== "new_manager"; i++)
      after = next(after, rng);
    expect(currentCard(after)?.id).toBe("new_manager");
    expect(after.manager).toBe(due);
    expect(after.people.manager.name).toBe(due);
    expect(after.notes["mgrNext"]).toBeUndefined();
  }, 60000);
});

describe("a team-mate sold in January", () => {
  it("is in no story for the rest of that season", () => {
    const s = seen();
    expect(s.sold).toBeGreaterThan(60);
    expect(s.notListed).toEqual([]);
    expect(s.back).toEqual([]);
  });
  it("is written out of stories already dealt, and is not picked again at that club", () => {
    const g = until((x) => x.phase === "cards" && !x.outcome && !!currentCard(x)?.gone && x.cardIndex + 2 < x.cards.length);
    const name = currentCard(g)?.gone ?? "";
    expect(departed(g)).toContain(name);
    for (const c of g.cards.slice(g.cardIndex + 1)) expect(`${c.title} ${c.body}`).not.toMatch(new RegExp(`\\b${name}\\b`));
    // At another club the list is that club's own.
    expect(departed({ ...g, clubId: "somewhere-else" })).toEqual([]);
  });
});

describe("games left", () => {
  it("is the number of fixtures actually left, wherever it is said", () => {
    const s = seen();
    expect(s.leftLines).toBeGreaterThan(15);
    expect(s.leftWrong).toEqual([]);
  });
  it("corrects a run-in story an older save had already been dealt", () => {
    const g = until((x) => x.phase === "cards" && x.cardMode === "season" && x.cards.some((c, i) => c.id === "run_in" && i > x.cardIndex));
    const card = g.cards.find((c) => c.id === "run_in");
    if (!card) throw new Error("no run-in card");
    const now = card.body;
    const left = g.fixtures.length - (card.fix ?? card.at ?? 0);
    expect(left).toBeGreaterThan(0);
    card.body = now.replace(/^\S+ games? left/, "Three games left");
    const back = loadGame(JSON.stringify(g));
    expect(back?.cards.find((c) => c.id === "run_in")?.body).toBe(now);
    expect(leftGames({ ...g, flags: { ...g.flags, dealAt: g.fixtures.length - left } })).toBe(now.match(/^\S+ games?/)?.[0]);
  }, 60000);
  it("counts from where the card sits", () => {
    const g = until((x) => x.phase === "cards" && x.cardMode === "season" && x.fixtures.length > 10);
    const undone = g.fixtures.filter((m) => !m.done).length;
    expect(leftGames(g)).toMatch(new RegExp(`^\\S+ game${undone === 1 ? "" : "s"}$`));
    g.flags["dealAt"] = g.fixtures.length - 4;
    expect(leftGames(g)).toBe("Four games");
    g.flags["dealAt"] = g.fixtures.length - 1;
    expect(leftGames(g)).toBe("One game");
  });
});

describe("journal entries in older saves", () => {
  const raw = JSON.stringify((cutSave as unknown as { save: Game }).save);
  const before = (cutSave as unknown as { save: Game }).save;
  const WHOLE = /[.!?]["')’”]*$/;
  it("the fixture really is cut the way the old build cut it", () => {
    const cut = before.history.filter((r) => /\s\d\.$/.test(r.note ?? ""));
    expect(cut.length).toBeGreaterThanOrEqual(5);
    expect(cut[0]?.note).toMatch(/ a \d\.$/);
  });
  it("are finished from the season's own numbers when the save loads", () => {
    const g = loadGame(raw);
    if (!g) throw new Error("the old save did not load");
    expect(g.history.length).toBe(before.history.length);
    g.history.forEach((r, i) => {
      const old = before.history[i];
      if (!old) throw new Error("missing season");
      // Nothing about the season itself changes.
      expect({ ...r, note: undefined }).toEqual({ ...old, note: undefined });
      if (/\s\d\.$/.test(old.note ?? "")) {
        expect(r.note).toBe(`${old.note}${r.rating.toFixed(2).slice(2)} average.`);
        expect(r.note).toContain(`${r.rating.toFixed(2)} average.`);
      }
    });
    for (const e of journal(g).entries) {
      expect(e.story, e.season).toMatch(WHOLE);
      expect(e.story, e.season).not.toMatch(/\s\d\.$/);
      for (const x of sentences(e.story)) expect(x, e.season).toMatch(WHOLE);
    }
  });
  it("is idempotent: loading a repaired save changes nothing more", () => {
    const once = loadGame(raw);
    const twice = loadGame(JSON.stringify(once));
    expect(twice?.history).toEqual(once?.history);
  });
  it("mends one note at a time", () => {
    const r = { rating: 7.12, apps: 31 };
    expect(mendNote("A breakthrough season. 31 appearances, a 7.", r)).toBe("A breakthrough season. 31 appearances, a 7.12 average.");
    expect(mendNote("A breakthrough season. 31 appearances, a 7.12 average.", r)).toBe("A breakthrough season. 31 appearances, a 7.12 average.");
    expect(mendNote("Dependable. 40 games for Bury, an 8.", { rating: 8.03, apps: 40 })).toBe("Dependable. 40 games for Bury, an 8.03 average.");
    // Cut somewhere the numbers cannot finish: the whole sentences are kept, the stump goes.
    expect(mendNote("A difficult year. 12 appearances for Bury and a manager who", r)).toBe("A difficult year.");
    expect(mendNote("A difficult year. 12 appearances, a 6.", r)).toBe("A difficult year.");
    // Nothing whole left: the entry is written from the record instead.
    expect(mendNote("Twelve appearances for Bury and a manager who", r)).toBeUndefined();
    // A sentence that honestly ends in a number is left alone.
    expect(mendNote("He scored 9.", r)).toBe("He scored 9.");
  });
  it("splits sentences without breaking a decimal", () => {
    expect(sentences("A good year. 31 games, a 7.12 average, and a song. 'Fine.' Done!")).toEqual([
      "A good year.", "31 games, a 7.12 average, and a song.", "'Fine.'", "Done!",
    ]);
  });
});
