import { describe, expect, it } from "vitest";
import { ABROAD_BADGES, ABROAD_FILLERS } from "@/game/abroad";
import { startCareer } from "@/game/challenges";
import { CLUBS, LEAGUE_BY_ID, RIVALS } from "@/game/clubs";
import { clubInfo, derbyRival, isHome, isRivalClub, myClub, namedDerby, seeded } from "@/game/core";
import { dailySpec } from "@/game/daily";
import { NATIONS, faithOf } from "@/game/data";
import { acceptOffer, buildCard, buildSeason, loadGame } from "@/game/engine";
import { EURO_ZONES, qualifies } from "@/game/europe";
import { BIG_MATCHES } from "@/game/bigmatch";
import { MOMENTS } from "@/game/moments";
import { makeFixtures } from "@/game/season";
import type { Game, PlayerSetup } from "@/game/types";
import { playCareerAs } from "./sim";

const setup: PlayerSetup = {
  name: "Test Player",
  nation: "Serbia",
  position: "CM",
  foot: "Right",
  trait: "Engine",
  personality: "Professional",
  background: "Non-League Kid",
  mode: "open",
  pace: "full",
};
const TOP = [
  "red-star-belgrade",
  "partizan",
  "vojvodina",
  "cukaricki",
  "zeleznicar-pancevo",
  "novi-pazar",
  "ofk-beograd",
  "radnicki-1923",
  "imt",
  "radnicki-nis",
  "radnik-surdulica",
  "mladost-lucani",
  "macva-sabac",
  "zemun",
];
const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const at = (clubId: string, seed = 5): Game => {
  const g = startCareer(setup, seed, null, clubId);
  g.clubId = clubId;
  return g;
};

describe("Serbian SuperLiga", () => {
  it("is the real 2026/27 league: fourteen clubs, four down, every badge real", () => {
    const L = LEAGUE_BY_ID["srb"]!;
    expect([L.country, L.countryName, L.size, L.games, L.downN, L.rpo, L.down]).toEqual([
      "SRB",
      "Serbia",
      14,
      33,
      4,
      0,
      "srb2",
    ]);
    expect(L.cup).toBe("Serbian Cup");
    const ids = CLUBS.filter((c) => c.league === "srb").map((c) => c.id);
    expect([...ids].sort()).toEqual([...TOP].sort());
    // All fourteen are in the game, so nobody invented fills the fixture list.
    expect(ABROAD_FILLERS["srb"]).toBeUndefined();
    const below = CLUBS.filter((c) => c.league === "srb2").map((c) => c.id);
    expect(below).toEqual(
      expect.arrayContaining(["tsc", "napredak-krusevac", "spartak-subotica", "javor-matis"]),
    );
    expect(LEAGUE_BY_ID["srb2"]?.up).toBe("srb");
    for (const id of [...ids, ...below])
      expect(ABROAD_BADGES[id], id).toMatch(/^https:\/\/r2\.thesportsdb\.com\//);
    expect(new Set(CLUBS.map((c) => c.id)).size).toBe(CLUBS.length);
  });

  it("deals a full fixture list against the other thirteen", () => {
    const g = at("vojvodina");
    makeFixtures(g, seeded(4));
    expect(g.fixtures.length).toBe(33);
    const names = new Set(g.fixtures.map((f) => f.name ?? f.opp));
    expect(names.size).toBe(13);
  });

  it("makes Red Star against Partizan the Eternal Derby, both ways round", () => {
    expect(RIVALS["red-star-belgrade"]).toBe("partizan");
    expect(RIVALS["partizan"]).toBe("red-star-belgrade");
    expect(isRivalClub("partizan", "red-star-belgrade")).toBe(true);
    const derby = MOMENTS.find((d) => d.id === "derby")!;
    for (const [me, them] of [
      ["red-star-belgrade", "Partizan"],
      ["partizan", "Red Star Belgrade"],
    ] as const) {
      const g = at(me);
      expect(derbyRival(g)?.name).toBe(them);
      expect(namedDerby(g)?.name).toBe("The Eternal Derby");
      const card = buildCard(derby, g, "moment", "", seeded(3), 0);
      expect(card.title).toBe("The Eternal Derby");
      expect(card.body).toContain(them);
      expect(card.body).toMatch(/four hundred yards/);
      expect(card.body).not.toMatch(/[{}[\]|]/);
      const act = BIG_MATCHES.find((b) => b.id === "bm_derby")!.acts[0]!;
      expect(buildCard(act, g, "moment", "", seeded(3), 0).title).toMatch(/^The Eternal Derby/);
    }
    // Other derbies keep their ordinary name.
    const v = at("vojvodina");
    expect(namedDerby(v)).toBeNull();
    const rangers = at("rangers");
    expect(buildCard(derby, rangers, "moment", "", seeded(3), 0).title).toBe("Derby Day");
  });

  it("plays the Eternal Derby in a Full season at either club", () => {
    for (const club of ["red-star-belgrade", "partizan"])
      for (let seed = 1; seed <= 6; seed++) {
        const start = startCareer(setup, seed * 13, null, club);
        const g = acceptOffer(start, start.offers[0]?.id ?? "", seeded(seed));
        // Past the debut season: the derby is never left out, whichever way it is told.
        g.clubSeasons = 1;
        g.recentMoments = [];
        buildSeason(g, seeded(seed + 40));
        const titles = g.cards.map((c) => c.title);
        expect(titles.some((t) => t.startsWith("The Eternal Derby")), `${club} ${seed}`).toBe(true);
        expect(titles).not.toContain("Derby Day");
      }
  });

  it("sends the top clubs into Europe: champions to the Champions League, the cup to the Europa League", () => {
    const z = EURO_ZONES["srb"]!;
    expect(z.conf).toBe("UEFA");
    expect(z.places).toEqual([1, 0, 2]);
    expect(z.qual).toBe(true);
    const g = at("red-star-belgrade");
    const L = myClub(g).league;
    expect(qualifies(L, 1, false)?.tier).toBe(1);
    expect(qualifies(L, 2, false)?.tier).toBe(3);
    expect(qualifies(L, 3, false)?.tier).toBe(3);
    expect(qualifies(L, 6, true)?.tier).toBe(2);
    expect(qualifies(L, 6, false)).toBeNull();
  });

  it("is home for Serbians and an easy move for the neighbours", () => {
    const serbia = NATIONS.find((n) => n.name === "Serbia")!;
    expect(serbia.home).toContain("SRB");
    expect(isHome(at("partizan"), "SRB")).toBe(true);
    for (const n of ["Montenegro", "Bosnia and Herzegovina", "North Macedonia"])
      expect(NATIONS.find((x) => x.name === n)!.friendly, n).toContain("SRB");
    // Religion stays where it was: Serbia's own setting is untouched, England's is still none.
    expect(faithOf("Serbia")).toBe("orthodox");
    expect(faithOf("England")).toBeNull();
  });

  it("turns up in offers the way other abroad leagues do, without taking over", () => {
    let serb = 0;
    let offers = 0;
    const clubs = new Set<string>();
    const tally = (g: Game) => {
      if (g.phase !== "window") return;
      for (const o of g.offers) {
        offers++;
        if (clubInfo(g.clubMeta, o.clubId).league.country === "SRB") {
          serb++;
          clubs.add(o.clubId);
        }
      }
    };
    for (let s = 1; s <= 12; s++) playCareerAs("England", s * 7919, tally);
    const abroadShare = serb / offers;
    for (let s = 1; s <= 8; s++) playCareerAs("Serbia", s * 311, tally);
    expect(serb).toBeGreaterThan(0);
    expect(clubs.size).toBeGreaterThanOrEqual(3);
    expect(abroadShare).toBeLessThan(0.1);
  }, 240_000);

  it("leaves old saves and the Daily Challenge start alone", () => {
    // A save from before the league existed: an English club, no Serbian ids anywhere.
    const old = clone(startCareer({ ...setup, nation: "England" }, 77, null, "stockport-county"));
    const back = loadGame(JSON.stringify(old));
    expect(back?.offers[0]?.clubId).toBe("stockport-county");
    expect(back?.player.name).toBe("Test Player");
    const spec = dailySpec("2026-12-31");
    expect(LEAGUE_BY_ID[CLUBS.find((c) => c.id === spec.startClub)!.league]?.country).not.toBe("SRB");
  });
});
