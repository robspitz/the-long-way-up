import { describe, expect, it } from "vitest";
import { CLUBS, LEAGUES } from "@/game/clubs";
import { overall, seeded } from "@/game/core";
import { BACKGROUNDS, NATIONS } from "@/game/data";
import { canRetire, newGame, retire } from "@/game/engine";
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

  it("peaks mostly at 78-88, with 90+ rare", () => {
    const peaks = Array.from({ length: 150 }, (_, i) => Math.round(playCareer(i * 13 + 5).peakOvr));
    const inBand = peaks.filter((p) => p >= 78 && p <= 88).length / peaks.length;
    const elite = peaks.filter((p) => p >= 90).length / peaks.length;
    expect(inBand).toBeGreaterThan(0.6);
    expect(elite).toBeLessThan(0.05);
  }, 60000);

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
