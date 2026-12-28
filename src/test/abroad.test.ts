import { describe, expect, it } from "vitest";
import { ABROAD_CLUBS, ABROAD_FILLERS, ABROAD_LEAGUES } from "@/game/abroad";
import { BADGES } from "@/game/badges";
import { CLUBS, LEAGUE_BY_ID } from "@/game/clubs";
import { playCareerAs } from "./sim";

const destinations = [
  "bel",
  "tur",
  "gre",
  "aut",
  "sui",
  "swe",
  "den",
  "nor",
  "cro",
  "cze",
  "pol",
  "cyp",
  "j1",
  "kor",
  "aus",
  "bra",
  "arg",
];

describe("abroad destinations", () => {
  it("has real clubs and badges for every added league", () => {
    expect(ABROAD_LEAGUES.map((l) => l.id)).toEqual(expect.arrayContaining(destinations));
    for (const id of destinations) {
      expect(LEAGUE_BY_ID[id], id).toBeDefined();
      const clubs = ABROAD_CLUBS.filter((c) => c.league === id);
      expect(clubs.length, id).toBeGreaterThanOrEqual(id === "cro" ? 10 : 12);
      for (const club of clubs)
        expect(BADGES[club.id], club.name).toMatch(/^https:\/\/r2\.thesportsdb\.com\//);
    }
    // Croatia has ten clubs, all in the game; the smaller sides fill the division below.
    expect(ABROAD_FILLERS["cro"]).toBeUndefined();
    expect(ABROAD_FILLERS["cro2"]).toEqual(expect.arrayContaining(["Vukovar", "Dubrava"]));
    expect(new Set(CLUBS.map((c) => c.id)).size).toBe(CLUBS.length);
  });

  it("spreads offers across many countries instead of defaulting to Israel", () => {
    const countries = new Map<string, number>();
    let offers = 0;
    for (let seed = 1; seed <= 20; seed++) {
      playCareerAs("England", seed * 7919, (g) => {
        if (g.phase !== "window") return;
        for (const offer of g.offers) {
          const club = CLUBS.find((c) => c.id === offer.clubId);
          const country = club && LEAGUE_BY_ID[club.league]?.country;
          if (!country) continue;
          offers++;
          countries.set(country, (countries.get(country) ?? 0) + 1);
        }
      });
    }
    expect(offers).toBeGreaterThan(0);
    expect(countries.size).toBeGreaterThanOrEqual(18);
    for (const country of ["BEL", "BRA", "ARG", "JPN", "TUR"])
      expect(countries.has(country), country).toBe(true);
    expect((countries.get("ISR") ?? 0) / offers).toBeLessThan(0.15);
  }, 30_000);
});
