import { describe, expect, it } from "vitest";
import { CLUBS, LEAGUES } from "@/game/clubs";
import { overall, seeded } from "@/game/core";
import { BACKGROUNDS, NATIONS } from "@/game/data";
import { canRetire, newGame, priceOf, retire } from "@/game/engine";
import { verdictFor } from "@/game/season";
import { followerTarget } from "@/game/people";
import { wageBand, clubInfo, youthWage } from "@/game/core";
import { getClub } from "@/game/core";
import type { PlayerSetup } from "@/game/types";
import { ABROAD_EVENTS, EVENTS, MONEY_EVENTS, SPAIN_EVENTS } from "@/game/events";
import { playCareer, playCareerAs } from "./sim";

const REQUIRED = [
  "Premier League",
  "Championship",
  "League One",
  "League Two",
  "National League",
  "Scottish Premiership",
  "La Liga",
  "Segunda Division",
  "Bundesliga",
  "Serie A",
  "Ligue 1",
  "Eredivisie",
  "Primeira Liga",
];

describe("content", () => {
  it("has at least 12 clubs in each of the 13 leagues", () => {
    for (const name of REQUIRED) {
      const l = LEAGUES.find((x) => x.name === name);
      expect(l, name).toBeDefined();
      expect(CLUBS.filter((c) => c.league === l?.id).length, name).toBeGreaterThanOrEqual(12);
    }
  });
  it("has at least 40 distinct events", () => {
    const ids = new Set(
      [...EVENTS, ...ABROAD_EVENTS, ...SPAIN_EVENTS, ...MONEY_EVENTS].map((e) => e.id),
    );
    expect(ids.size).toBeGreaterThanOrEqual(40);
  });
  it("offers the home nations in the nationality list", () => {
    for (const n of ["England", "Scotland", "Wales", "Ireland"])
      expect(NATIONS.some((x) => x.name === n)).toBe(true);
  });
});

describe("balancing", () => {
  it("starts every background between 52 and 62 overall", () => {
    for (const bg of BACKGROUNDS)
      for (let s = 1; s <= 40; s++) {
        const g = newGame(
          {
            name: "T",
            nation: "England",
            position: "ST",
            foot: "Right",
            trait: "Poacher",
            personality: "Quiet",
            background: bg.id,
            mode: "open",
          },
          seeded(s),
        );
        const o = overall(g);
        expect(o).toBeGreaterThanOrEqual(52);
        expect(o).toBeLessThanOrEqual(62);
        expect(g.offers.length).toBeGreaterThanOrEqual(2);
      }
  });

  it("develops slowly: no career is 80 by 21, the Premier League is not inevitable, some plateau", () => {
    const runs = 150;
    const peaks: number[] = [];
    let at21 = 0;
    let n21 = 0;
    let fast = 0;
    let top = 0;
    for (let i = 0; i < runs; i++) {
      let prev = 0;
      let pl = false;
      const g = playCareer(i * 13 + 5, "smart", 99, (s) => {
        if (s.phase !== "report" || !s.report) return;
        const o = overall(s);
        if (prev && o - prev > 7) fast++;
        prev = o;
        if (s.age === 20) {
          at21 += o;
          n21++;
          expect(o).toBeLessThan(80);
        }
        if (s.report.leagueName === "Premier League" && s.report.apps >= 25) pl = true;
      });
      if (pl) top++;
      peaks.push(Math.round(g.peakOvr));
    }
    const sorted = [...peaks].sort((a, b) => a - b);
    expect(at21 / n21).toBeLessThan(72);
    expect(fast).toBe(0);
    expect(top / runs).toBeLessThan(0.66);
    expect(top / runs).toBeGreaterThan(0.15);
    // Some careers plateau in the low 70s; the best still get somewhere.
    expect(peaks.filter((p) => p < 73).length / runs).toBeGreaterThan(0.15);
    expect(sorted[Math.floor(runs * 0.9)]).toBeGreaterThanOrEqual(79);
    // Eight of 150 after the summer order changed which dice each season draws: still a rarity.
    expect(peaks.filter((p) => p >= 90).length / runs).toBeLessThan(0.06);
  }, 240000);

  it("grows slower on the bench at a big club than starting lower down", () => {
    let bench = 0;
    let low = 0;
    for (let i = 0; i < 60; i++) {
      const at20 = (policy: "bench" | "low") => {
        let ovr = 0;
        playCareer(i * 17 + 3, policy, 30, (g) => {
          if (g.age === 20) ovr = overall(g);
        });
        return ovr;
      };
      bench += at20("bench");
      low += at20("low");
    }
    expect(low).toBeGreaterThan(bench);
  }, 60000);
});

describe("endings", () => {
  it("never forces retirement before the mid-30s and ends careers by the mid-40s", () => {
    for (let i = 0; i < 80; i++) {
      const g = playCareer(i * 11 + 2);
      expect(g.ending?.kind).toBe("forced");
      expect(g.age).toBeGreaterThanOrEqual(34);
      expect(g.age).toBeLessThanOrEqual(46);
    }
  }, 60000);

  it("lets the player retire only from age 30", () => {
    const young = newGame(
      {
        name: "T",
        nation: "Wales",
        position: "GK",
        foot: "Left",
        trait: "Leader",
        personality: "Showman",
        background: "Big Academy",
        mode: "open",
      },
      seeded(1),
    );
    expect(canRetire({ ...young, phase: "hub", age: 29 })).toBe(false);
    expect(retire({ ...young, age: 29 }).phase).not.toBe("legacy");
    const g = playCareer(9, "smart", 30);
    expect(g.ending?.kind).toBe("retired");
    expect(g.age).toBe(30);
    expect(g.ending?.title).toBeTruthy();
  });
});

describe("North West", () => {
  const setup = (mode: PlayerSetup["mode"], nation = "England"): PlayerSetup => ({
    name: "T",
    nation,
    position: "CM",
    foot: "Right",
    trait: "Engine",
    personality: "Quiet",
    background: "Non-League Kid",
    mode,
  });

  it("has the named North West clubs", () => {
    for (const n of [
      "Stockport County",
      "Oldham Athletic",
      "Rochdale",
      "Salford City",
      "Altrincham",
      "Macclesfield",
    ]) {
      const c = CLUBS.find((x) => x.name === n);
      expect(c?.nw, n).toBe(true);
    }
  });

  it("gives a normal career at least one North West first offer, usually two", () => {
    let two = 0;
    const runs = 200;
    for (let s = 1; s <= runs; s++) {
      const g = newGame(setup("open", s % 2 ? "England" : "Israel"), seeded(s));
      const nw = g.offers.filter((o) => getClub(o.clubId).nw).length;
      expect(nw).toBeGreaterThanOrEqual(1);
      if (nw >= 2) two++;
    }
    expect(two / runs).toBeGreaterThan(0.5);
  });

  it("only ever offers North West clubs in Never Leave The North West mode", () => {
    for (let i = 0; i < 40; i++) {
      const g = playCareer(
        i * 19 + 4,
        "smart",
        99,
        (s) => {
          for (const o of s.offers) expect(getClub(o.clubId).nw).toBe(true);
        },
        "northwest",
      );
      for (const o of newGame(setup("northwest"), seeded(i + 1)).offers)
        expect(getClub(o.clubId).nw).toBe(true);
      for (const h of g.history) expect(getClub(h.clubId).nw, h.clubId).toBe(true);
      expect([
        "King of the North West",
        "One-Town Legend",
        "Northern Soul",
        "M60 Journeyman",
        "Local Hero",
        "Never Left",
      ]).toContain(g.ending?.title);
    }
  }, 60000);
});

describe("nationalities", () => {
  it("includes Israel and the rest of the requested list", () => {
    const want = [
      "England",
      "Scotland",
      "Wales",
      "Ireland",
      "Israel",
      "Spain",
      "France",
      "Germany",
      "Italy",
      "Netherlands",
      "Portugal",
      "Belgium",
      "Croatia",
      "Denmark",
      "Norway",
      "Sweden",
      "Poland",
      "Turkey",
      "Greece",
      "Austria",
      "Switzerland",
      "Czechia",
      "Ukraine",
      "Brazil",
      "Argentina",
      "Uruguay",
      "Colombia",
      "Mexico",
      "USA",
      "Canada",
      "Japan",
      "South Korea",
      "Australia",
      "Nigeria",
      "Ghana",
      "Senegal",
      "Morocco",
      "Egypt",
    ];
    for (const n of want)
      expect(
        NATIONS.some((x) => x.name === n),
        n,
      ).toBe(true);
  });

  it("lists every nationality in alphabetical order", () => {
    const names = NATIONS.map((x) => x.name);
    expect(names).toEqual(
      [...names].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())),
    );
    expect(names.indexOf("Israel")).toBeGreaterThan(names.indexOf("Ireland"));
    expect(names.indexOf("Israel")).toBeLessThan(names.indexOf("Italy"));
  });

  it("calls Israeli players up for Israel and sends them to tournament summers", () => {
    let capped = 0;
    let tournaments = 0;
    for (let i = 0; i < 40; i++) {
      const g = playCareerAs("Israel", i * 23 + 7, (s) => {
        if (s.phase === "tournamentResult") tournaments++;
      });
      if (g.caps > 0) capped++;
    }
    expect(capped).toBeGreaterThan(10);
    expect(tournaments).toBeGreaterThan(0);
  }, 60000);
});

describe("playtest rules", () => {
  const base = {
    apps: 40,
    share: 0.85,
    assists: 3,
    pos: "ST" as const,
    dOvr: 2,
    trophies: 0,
    age: 20,
    hadBreak: false,
  };
  it("never calls a 14-goal season that made him a Star a poor one", () => {
    const v = verdictFor({
      ...base,
      rating: 6.3,
      goals: 14,
      roleFrom: "Starter",
      roleTo: "Star",
      wageUp: 1,
    });
    expect(["breakthrough", "strong", "outstanding"]).toContain(v);
    expect(
      verdictFor({
        ...base,
        rating: 6.2,
        goals: 3,
        roleFrom: "Starter",
        roleTo: "Starter",
        wageUp: 0,
      }),
    ).toBe("difficult");
  });

  it("prices shopping like shopping and houses like houses", () => {
    const g = newGame(
      {
        name: "T",
        nation: "England",
        position: "ST",
        foot: "Right",
        trait: "Poacher",
        personality: "Quiet",
        background: "Non-League Kid",
        mode: "open",
      },
      seeded(3),
    );
    const rich = { ...g, wage: 14600 };
    expect(-priceOf(rich, -5)).toBeLessThan(3000); // trainers
    expect(-priceOf(rich, -2)).toBeLessThan(1500); // a family meal
    expect(-priceOf(rich, -30)).toBeGreaterThan(400000); // a house
    expect(-priceOf({ ...g, wage: 300 }, -5)).toBeLessThan(400);
  });

  it("plays exactly the league's games, keeps offers inside the stated wages, and never lets followers explode", () => {
    for (let i = 0; i < 25; i++) {
      let prevF = 0;
      let prevValue = -1;
      playCareer(i * 7 + 2, "smart", 99, (s) => {
        if (s.phase === "window" || s.phase === "hub") {
          for (const o of s.offers) {
            if (o.kind === "loan" || o.kind === "renewal") continue;
            const band = wageBand(clubInfo(s.clubMeta, o.clubId));
            expect(o.wage).toBeLessThanOrEqual(band[1] * 1.07);
            expect(o.wage).toBeGreaterThanOrEqual(Math.min(120, band[0] * youthWage(s.age)) * 0.9);
          }
        }
        if (s.phase !== "report" || !s.report) return;
        const r = s.report;
        const games = LEAGUES.find((l) => l.name === r.leagueName)?.games;
        expect(r.matches.length).toBe(games);
        expect(r.matches.every((m) => m.done)).toBe(true);
        if (s.player.position !== "GK")
          expect(r.matches.reduce((a, m) => a + m.mine, (r.janGoals ?? 0) + (r.offGoals ?? 0))).toBe(r.goals);
        expect(r.table?.place).toBe(r.matches[r.matches.length - 1]?.pos);
        if (prevValue >= 0) expect(r.valueFrom).toBe(prevValue);
        prevValue = r.valueTo;
        if (prevF) expect(s.followers).toBeLessThan(Math.max(prevF * 8, followerTarget(s) * 3));
        prevF = s.followers;
        expect(s.followers).toBeLessThan(60_000_000);
      });
    }
  }, 60000);
});
