import { describe, expect, it } from "vitest";
import { CLUBS, LEAGUES } from "@/game/clubs";
import { overall, seeded } from "@/game/core";
import { BACKGROUNDS, NATIONS } from "@/game/data";
import { canRetire, newGame, retire } from "@/game/engine";
import { ABROAD_EVENTS, EVENTS, MONEY_EVENTS, SPAIN_EVENTS } from "@/game/events";
import { playCareer } from "./sim";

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
