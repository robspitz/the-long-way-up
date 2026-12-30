import { describe, expect, it } from "vitest";
import { CLUBS, LEAGUES } from "@/game/clubs";
import { clubInfo, myClub, seeded } from "@/game/core";
import { dailyScore, dailySpec, liveStreak, nextStreak, startDaily } from "@/game/daily";
import { DAILY_SCORE_CAP, dayBefore, ukDay } from "@/game/dailyDay";
import { FLAG, NATIONS, faithOf } from "@/game/data";
import {
  EXPIRY_CARDS,
  canRetire,
  confStr,
  currentCard,
  loadGame,
  retire,
} from "@/game/engine";
import { EVENTS } from "@/game/events";
import { CONUNDRUMS } from "@/game/home";
import { LIFE_EVENTS } from "@/game/life";
import { MOMENTS, TOURNAMENT_MOMENTS } from "@/game/moments";
import { makeFixtures, scoreIn, stateIn } from "@/game/season";
import { SHOP, quote } from "@/game/shop";
import type { Card, Game } from "@/game/types";
import { playCareer, playCareerAs } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const mods = import.meta.glob("../game/**/*.ts", { eager: true }) as Record<
  string,
  Record<string, unknown>
>;

describe("big-match arithmetic", () => {
  it("no story ends with fewer goals on either side than it started with", () => {
    const seen = new Set<unknown>();
    const bad: string[] = [];
    const walk = (x: unknown, d: number) => {
      if (!x || typeof x !== "object" || seen.has(x) || d > 6) return;
      seen.add(x);
      const o = x as Record<string, unknown>;
      if (typeof o["id"] === "string" && typeof o["body"] === "string" && Array.isArray(o["choices"])) {
        const st = stateIn(`${String(o["title"] ?? "")}. ${o["body"]}`);
        if (st)
          for (const c of o["choices"] as Record<string, unknown>[])
            for (const k of ["win", "lose"]) {
              const t = c[k] as [string, unknown] | undefined;
              const sc = t ? scoreIn(t[0]) : null;
              if (!sc) continue;
              // Whichever side the score favours, it has to be reachable from the stated start.
              const hi = Math.max(...sc);
              const lo = Math.min(...sc);
              if (!((hi >= st[0] && lo >= st[1]) || (lo >= st[0] && hi >= st[1])))
                bad.push(`${o["id"]}: ${st.join("-")} cannot become ${sc.join("-")}`);
            }
      }
      for (const v of Array.isArray(x) ? x : Object.values(o)) walk(v, d + 1);
    };
    for (const m of Object.values(mods)) walk(m, 0);
    expect(bad).toEqual([]);
  });

  it("half-time, second half and full-time add up across whole careers", () => {
    const bad = new Set<string>();
    for (let s = 1; s <= 40; s++) {
      let prev: Card | null = null;
      let st: [number, number] | null = null;
      let actAt: [number, number] | null = null;
      playCareer(s * 7 + 1, "smart", 99, undefined, "open", undefined, (g) => {
        if (g.phase !== "cards") {
          prev = null;
          actAt = null;
          return;
        }
        const c = currentCard(g);
        if (!c) return;
        if (!g.outcome) {
          prev = c;
          st = c.score ? [c.score[0], c.score[1]] : null;
          // Each part of a three-part match starts where the last one left it, or later.
          if (c.act && c.score) {
            if (c.act.n > 1 && actAt && (c.score[0] < actAt[0] || c.score[1] < actAt[1]))
              bad.add(`${c.id}: ${actAt.join("-")} then ${c.score.join("-")}`);
            actAt = [c.score[0], c.score[1]];
          }
          return;
        }
        if (prev?.id !== c.id || c.fix === undefined || !st) return;
        const f = g.fixtures[c.fix];
        if (!f?.done) return;
        if (f.gf < st[0] || f.ga < st[1])
          bad.add(`${c.id}: ${st.join("-")} finished ${f.gf}-${f.ga}`);
        if (c.act && c.score && c.act.n === c.act.of && (f.gf !== c.score[0] || f.ga !== c.score[1]))
          bad.add(`${c.id}: pill ${c.score.join("-")} against result ${f.gf}-${f.ga}`);
      });
    }
    expect([...bad]).toEqual([]);
  }, 240_000);
});

describe("contracts", () => {
  it("no contract-expiry story fires while a deal has more than a year to run", () => {
    const bad = new Set<string>();
    const RE =
      /deal is up|contract (has|is|runs|was)[^.]{0,40}(year left|six months|expir|running (out|down))|year left on|out of contract/i;
    let renewals = 0;
    for (let s = 1; s <= 60; s++) {
      let years = -1;
      playCareer(s * 7 + 1, "smart", 99, undefined, "open", undefined, (g) => {
        if (years >= 0 && g.contractYears >= years + 2) renewals++;
        years = g.contractYears;
        if (g.phase !== "cards" || g.outcome) return;
        const c = currentCard(g);
        if (!c) return;
        if ((EXPIRY_CARDS.includes(c.id) || RE.test(c.body)) && g.contractYears > 1)
          bad.add(`${c.id} with ${g.contractYears} years left`);
      });
    }
    expect(renewals).toBeGreaterThan(20);
    expect([...bad]).toEqual([]);
  }, 240_000);
});

describe("retiring", () => {
  it("is offered on the summer screen and the offers screen once a season has been played", () => {
    let hub: Game | null = null;
    let win: Game | null = null;
    let first: Game | null = null;
    playCareer(5, "smart", 99, undefined, "open", undefined, (g) => {
      if (g.phase === "firstOffers" && !first) first = clone(g);
      if (g.phase === "hub" && g.seasonNo >= 2 && !hub) hub = clone(g);
      if (g.phase === "window" && !g.jan && g.seasonNo >= 2 && !win) win = clone(g);
    });
    expect(first && canRetire(first)).toBe(false);
    for (const g of [hub, win]) {
      expect(g).not.toBeNull();
      if (!g) continue;
      expect(canRetire(g)).toBe(true);
      const done = retire(g);
      expect(done.phase).toBe("after");
      expect(done.ending?.kind).toBe("retired");
    }
  });
});

describe("nations", () => {
  const names = NATIONS.map((n) => n.name);
  it("lists every UN member that fields a side, alphabetically, with a flag, and not Palestine", () => {
    expect(names.length).toBe(196);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(
      [...names].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())),
    );
    expect(names.some((n) => /palestin/i.test(n))).toBe(false);
    expect(names).toContain("Israel");
    for (const n of NATIONS) expect(FLAG[n.name], n.name).toMatch(/^[a-z]{2}(-[a-z]{3})?$/);
    for (const n of ["Bhutan", "Vanuatu", "Honduras", "Kiribati", "Nepal", "Uzbekistan"])
      expect(names).toContain(n);
  });
  it("gives every nation a call-up level and a tournament tier", () => {
    for (const n of NATIONS) {
      expect(n.lvl, n.name).toBeGreaterThanOrEqual(38);
      expect(n.lvl, n.name).toBeLessThanOrEqual(84);
      expect(n.str, n.name).toBeGreaterThanOrEqual(0);
      expect(n.str, n.name).toBeLessThanOrEqual(5);
    }
    const nz = NATIONS.find((n) => n.name === "New Zealand")!;
    // Minnows on the world stage, giants in their own confederation.
    expect(confStr(nz)).toBeGreaterThan(nz.str);
    expect(confStr(NATIONS.find((n) => n.name === "Bhutan")!)).toBe(0);
  });
  it("a minnow's player is capped at a level a lower-league player can reach", () => {
    let caps = 0;
    for (let s = 1; s <= 6; s++) caps += playCareerAs("Bhutan", s * 11).caps;
    expect(caps).toBeGreaterThan(0);
  }, 120_000);
});

describe("religion only where it is taken seriously", () => {
  it("maps the nations the owner named, and leaves secular ones alone", () => {
    expect(faithOf("Israel")).toBe("jewish");
    for (const n of ["Saudi Arabia", "Iran", "Pakistan"]) expect(faithOf(n)).toBe("muslim");
    for (const n of ["India", "Nepal"]) expect(faithOf(n)).toBe("hindu");
    for (const n of ["Thailand", "Myanmar"]) expect(faithOf(n)).toBe("buddhist");
    for (const n of ["Poland", "Croatia", "Philippines"]) expect(faithOf(n)).toBe("catholic");
    expect(faithOf("Ethiopia")).toBe("orthodox");
    for (const n of ["England", "Scotland", "Wales", "France", "Germany", "Netherlands", "Sweden", "Spain", "Italy", "Japan", "Australia", "USA"])
      expect(faithOf(n), n).toBeNull();
  });

  const WORDS: Record<string, RegExp> = {
    jewish: /yom kippur|synagogue|friday night dinner/i,
    muslim: /ramadan|\beid\b|mosque|iftar|imam/i,
    hindu: /diwali|mandir/i,
    buddhist: /makha bucha|the abbot|novices|\balms\b/i,
    christian: /\bchurch\b|\bpastor\b|\bshrine\b|patron saint|\beaster\b|\bparish\b|nativity|christening/i,
    sikh: /gurdwara|vaisakhi/i,
  };
  const XMAS = /christmas|boxing day/i;
  const allowed: Record<string, string[]> = {
    England: [],
    Japan: [],
    Israel: ["jewish"],
    "Saudi Arabia": ["muslim"],
    India: ["hindu"],
    Thailand: ["buddhist"],
    Poland: ["christian"],
    Ethiopia: ["christian"],
    Ghana: ["christian"],
  };
  it("never deals a story from a faith that is not the player's", () => {
    const bad = new Set<string>();
    const got = new Set<string>();
    for (const [nation, ok] of Object.entries(allowed))
      for (let s = 1; s <= 8; s++)
        playCareer(s * 17 + nation.length, "smart", 99, undefined, "open", nation, (g) => {
          if (g.phase !== "cards" || g.outcome) return;
          const c = currentCard(g);
          if (!c) return;
          const text = `${c.title} ${c.body} ${c.choices.map((x) => `${x.label} ${x.win.text} ${x.lose?.text ?? ""}`).join(" ")}`;
          for (const [faith, re] of Object.entries(WORDS)) {
            const m = re.exec(text);
            if (!m) continue;
            if (ok.includes(faith)) got.add(`${nation}:${faith}`);
            else bad.add(`${nation}: ${c.id} mentions "${m[0]}"`);
          }
          // Christmas at home is not a story for a player whose country does not keep it.
          if (c.personal && XMAS.test(c.title + c.body) && ["Israel", "Saudi Arabia", "India", "Thailand"].includes(nation))
            bad.add(`${nation}: ${c.id} is a Christmas story`);
        });
    expect([...bad]).toEqual([]);
    // And the stories that do belong turn up.
    for (const k of ["Israel:jewish", "Saudi Arabia:muslim", "India:hindu", "Thailand:buddhist", "Poland:christian"])
      expect([...got]).toContain(k);
  }, 400_000);
});

describe("the daily challenge", () => {
  it("gives everybody the same start on the same day and a different one the next", () => {
    const a = dailySpec("2026-12-30");
    const b = dailySpec("2026-12-30");
    expect(a).toEqual(b);
    const days = ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
    expect(new Set(days.map((d) => dailySpec(d).seed)).size).toBe(days.length);
    const g1 = startDaily("Rob Spitz", "2026-12-30", true);
    const g2 = startDaily("Somebody Else", "2026-12-30", true);
    expect(g1.age).toBe(16);
    expect(g1.offers.length).toBe(1);
    expect(g1.offers[0]?.clubId).toBe(a.startClub);
    expect(g2.offers[0]?.clubId).toBe(a.startClub);
    expect(g1.attrs).toEqual(g2.attrs);
    expect(g1.player.nation).toBe(g2.player.nation);
    expect(g1.player.position).toBe(g2.player.position);
    expect(g1.rngState).toBe(g2.rngState);
    expect(g1.daily).toEqual({ day: "2026-12-30", scored: true });
    expect(g1.pace).toBe("quick");
    expect(CLUBS.some((c) => c.id === a.startClub)).toBe(true);
  });
  it("turns over at midnight in the UK, summer and winter", () => {
    expect(ukDay(new Date("2026-12-30T23:59:00Z"))).toBe("2026-12-30");
    expect(ukDay(new Date("2026-12-31T00:01:00Z"))).toBe("2026-12-31");
    // British Summer Time: 23:30 UTC is already tomorrow in London.
    expect(ukDay(new Date("2026-07-01T23:30:00Z"))).toBe("2026-07-02");
    expect(dayBefore("2027-01-01")).toBe("2026-12-31");
  });
  it("scores a finished career inside the server's cap, and rewards a better one", () => {
    const scores: number[] = [];
    for (let s = 1; s <= 30; s++) {
      const g = playCareer(s * 5, "smart");
      const sc = dailyScore(g);
      expect(sc).toBeGreaterThanOrEqual(0);
      expect(sc).toBeLessThanOrEqual(DAILY_SCORE_CAP);
      scores.push(sc);
    }
    const bench = playCareer(5, "bench");
    expect(Math.max(...scores)).toBeGreaterThan(dailyScore(bench));
    expect(Math.max(...scores)).toBeLessThan(DAILY_SCORE_CAP);
  }, 240_000);
  it("counts consecutive days, and loses the streak after a missed one", () => {
    let st = nextStreak(null, "2026-12-29");
    st = nextStreak(st, "2026-12-30");
    st = nextStreak(st, "2026-12-30");
    expect(st.n).toBe(2);
    expect(liveStreak(st, "2026-12-31")).toBe(2);
    expect(liveStreak(st, "2027-01-01")).toBe(0);
    expect(nextStreak(st, "2027-01-02").n).toBe(1);
  });
  it("a career saved before the daily existed loads with no daily on it", () => {
    const g = playCareer(3, "smart", 20);
    const raw = JSON.parse(JSON.stringify(g)) as Record<string, unknown>;
    delete raw["daily"];
    const back = loadGame(JSON.stringify(raw));
    expect(back).not.toBeNull();
    expect(back?.daily).toBeUndefined();
  });
});

describe("the wider shop", () => {
  it("has a range in every department, cheapest affordable to a teenager", () => {
    const by = (gr: string) => SHOP.filter((i) => i.group === gr);
    expect(by("home").length).toBeGreaterThanOrEqual(8);
    expect(by("car").length).toBeGreaterThanOrEqual(7);
    expect(by("watch").length).toBeGreaterThanOrEqual(6);
    expect(by("holiday").length).toBeGreaterThanOrEqual(6);
    expect(by("partner").length).toBeGreaterThanOrEqual(4);
    expect(by("style").length).toBeGreaterThanOrEqual(8);
    expect(by("invest").length).toBeGreaterThanOrEqual(4);
    expect(new Set(SHOP.map((i) => i.id)).size).toBe(SHOP.length);
    expect(Math.min(...SHOP.map((i) => i.price))).toBeLessThan(100);
    for (const i of by("invest")) expect(i.risk ?? 0, i.id).toBeGreaterThan(0);
  });
  it("dates need somebody to take, and the ring needs somebody not yet married", () => {
    let g: Game | null = null;
    playCareer(9, "smart", 99, undefined, "open", undefined, (x) => {
      if (!g && x.phase === "hub" && x.age >= 22) g = clone(x);
    });
    const s = g as unknown as Game;
    s.savings = 5_000_000;
    s.people.family.partner = null;
    expect(quote(s, "date1")?.ok).toBe(false);
    expect(quote(s, "ring")?.ok).toBe(false);
    s.people.family.partner = "Jo";
    s.people.family.married = 0;
    expect(quote(s, "date1")?.ok).toBe(true);
    expect(quote(s, "ring")?.ok).toBe(true);
    s.people.family.married = s.year;
    expect(quote(s, "ring")?.ok).toBe(false);
  });
});

describe("the new leagues", () => {
  const want: Record<string, [string, number, number]> = {
    mex: ["MEX", 18, 34],
    rsa: ["RSA", 16, 30],
    chn: ["CHN", 16, 30],
    ind: ["IND", 14, 26],
    mar: ["MAR", 16, 30],
    hon: ["HON", 10, 36],
    uru: ["URU", 16, 37],
    ukr: ["UKR", 16, 30],
    rus: ["RUS", 16, 30],
    nga: ["NGA", 20, 38],
    nzl: ["NZL", 12, 22],
    wal: ["WAL", 16, 30],
    irl: ["IRL", 10, 36],
  };
  let start: Game | null = null;
  playCareer(3, "smart", 99, undefined, "open", undefined, (g) => {
    if (!start && g.phase === "hub") start = clone(g);
  });
  it("have real formats, real clubs, and a full fixture list", () => {
    for (const [id, [country, size, games]] of Object.entries(want)) {
      const L = LEAGUES.find((l) => l.id === id);
      expect(L, id).toBeDefined();
      if (!L) continue;
      expect([L.country, L.size, L.games], id).toEqual([country, size, games]);
      const clubs = CLUBS.filter((c) => c.league === id);
      expect(clubs.length, id).toBeGreaterThanOrEqual(10);
      const g = clone(start as unknown as Game);
      g.clubId = clubs[0]!.id;
      makeFixtures(g, seeded(4));
      expect(g.fixtures.length, id).toBe(games);
      expect(myClub(g).league.id).toBe(id);
      // Nobody is met more often than the format allows.
      const meets = new Map<string, number>();
      for (const f of g.fixtures) meets.set(f.name ?? f.opp, (meets.get(f.name ?? f.opp) ?? 0) + 1);
      expect(Math.max(...meets.values()), id).toBeLessThanOrEqual(Math.ceil(games / (size - 1)) + 1);
    }
  });
  it("count as home for their own nationals", () => {
    const g = clone(start as unknown as Game);
    for (const [nation, club] of [["Mexico", "toluca"], ["Nigeria", "enyimba"], ["Wales", "bala-town"], ["Ireland", "bohemians"]] as const) {
      const n = NATIONS.find((x) => x.name === nation)!;
      expect(n.home).toContain(clubInfo(g.clubMeta, club).league.country);
    }
  });
});

describe("twice the stories", () => {
  it("has roughly doubled every main pool, with no id used twice", () => {
    expect(EVENTS.length).toBeGreaterThanOrEqual(88);
    expect(MOMENTS.length).toBeGreaterThanOrEqual(52);
    expect(LIFE_EVENTS.length).toBeGreaterThanOrEqual(58);
    expect(CONUNDRUMS.length).toBeGreaterThanOrEqual(70);
    expect(TOURNAMENT_MOMENTS.length).toBeGreaterThanOrEqual(12);
    for (const pool of [EVENTS, MOMENTS, LIFE_EVENTS, CONUNDRUMS, TOURNAMENT_MOMENTS]) {
      const ids = pool.map((d) => d.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    // The new stories carry a prefix, so none of them can shadow an older one.
    const fresh = [...EVENTS, ...MOMENTS, ...LIFE_EVENTS, ...CONUNDRUMS, ...TOURNAMENT_MOMENTS]
      .map((d) => d.id)
      .filter((id) => /^(x|m|l|t|a)_/.test(id));
    expect(fresh.length).toBeGreaterThan(100);
    expect(new Set(fresh).size).toBe(fresh.length);
  });
});
