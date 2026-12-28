import { describe, expect, it } from "vitest";
import { BADGES } from "@/game/badges";
import { CLUBS, CLUB_BY_ID, LEAGUES, LEAGUE_BY_ID, RIVALS } from "@/game/clubs";
import { clubInfo, seeded } from "@/game/core";
import { acceptOffer, newGame } from "@/game/engine";
import { dropLeague } from "@/game/nonleague";
import type { Game, PlayerSetup } from "@/game/types";
import { playCareer } from "./sim";

const kid = (mode: "open" | "northwest" = "open"): PlayerSetup => ({
  name: "Test Player",
  nation: "England",
  position: "CM",
  foot: "Right",
  trait: "Engine",
  personality: "Professional",
  background: "Non-League Kid",
  mode,
});
const inLeague = (id: string) => CLUBS.filter((c) => c.league === id);

describe("the non-league pyramid", () => {
  it("has full divisions of real clubs, each with a real badge", () => {
    for (const [id, n] of [
      ["nl", 24],
      ["nln", 24],
      ["nls", 24],
      ["npl", 22],
      ["npw", 22],
      ["npe", 22],
    ] as const) {
      expect(inLeague(id).length, id).toBe(n);
      expect(LEAGUE_BY_ID[id]?.size, id).toBe(n);
      expect(
        inLeague(id).filter((c) => !BADGES[c.id]?.startsWith("https://")),
        id,
      ).toEqual([]);
    }
    expect(new Set(CLUBS.map((c) => c.id)).size).toBe(CLUBS.length);
  });

  it("puts the named clubs in their real 2026/27 divisions", () => {
    const at = (id: string) => CLUB_BY_ID[id]?.league;
    for (const id of ["chorley", "southport", "chester", "radcliffe", "marine", "macclesfield"])
      expect(at(id), id).toBe("nln");
    for (const id of ["torquay-united", "maidstone-united", "dorking-wanderers", "truro-city"])
      expect(at(id), id).toBe("nls");
    for (const id of ["bury", "fc-united-of-manchester", "hyde-united", "curzon-ashton"])
      expect(at(id), id).toBe("npl");
    for (const id of ["mossley", "stalybridge-celtic", "prescot-cables", "runcorn-linnets"])
      expect(at(id), id).toBe("npw");
    for (const id of ["blyth-spartans", "morpeth-town", "matlock-town"])
      expect(at(id), id).toBe("npe");
    expect(at("kidderminster-harriers")).toBe("nl");
  });

  it("flags the North West clubs, and only those", () => {
    for (const id of [
      "chorley",
      "southport",
      "chester",
      "bury",
      "hyde-united",
      "mossley",
      "bootle",
    ])
      expect(CLUB_BY_ID[id]?.nw, id).toBe(true);
    for (const id of ["darlington", "torquay-united", "guiseley", "blyth-spartans", "hereford"])
      expect(CLUB_BY_ID[id]?.nw, id).toBe(false);
  });

  it("links every tier up and down, splitting by geography", () => {
    for (const L of LEAGUES) {
      if (L.up) expect(LEAGUE_BY_ID[L.up], `${L.id} up`).toBeDefined();
      if (L.down) expect(LEAGUE_BY_ID[L.down], `${L.id} down`).toBeDefined();
    }
    const chain = ["npw", "npl", "nln", "nl", "l2"];
    chain.slice(0, -1).forEach((id, i) => expect(LEAGUE_BY_ID[id]?.up, id).toBe(chain[i + 1]));
    expect(LEAGUE_BY_ID["npe"]?.up).toBe("npl");
    expect(LEAGUE_BY_ID["nls"]?.up).toBe("nl");
    const drop = (club: string, from: string) =>
      dropLeague(CLUB_BY_ID[club] as never, LEAGUE_BY_ID[from] as never);
    expect(drop("altrincham", "nl")).toBe("nln");
    expect(drop("woking", "nl")).toBe("nls");
    expect(drop("torquay-united", "nl")).toBe("nls");
    expect(drop("chorley", "nln")).toBe("npl");
    expect(drop("bury", "npl")).toBe("npw");
    expect(drop("guiseley", "npl")).toBe("npe");
    expect(drop("blyth-spartans", "npl")).toBe("npe");
    expect(drop("torquay-united", "nls")).toBe("isl");
    // Step 3 play-offs are 2nd to 5th; steps 1 and 2 run to 7th.
    expect(LEAGUE_BY_ID["npl"]).toMatchObject({ autoUp: 1, po: 4, downN: 4 });
    expect(LEAGUE_BY_ID["nln"]).toMatchObject({ autoUp: 1, po: 6, downN: 4 });
  });

  it("keeps tier six realistic: part-time wages and a sensible spread", () => {
    const ratings = inLeague("nln").map((c) => clubInfo({}, c.id).rating);
    expect(Math.max(...ratings)).toBeLessThan(clubInfo({}, "altrincham").rating + 4);
    expect(Math.min(...ratings)).toBeGreaterThan(clubInfo({}, "bury").rating - 8);
    expect(LEAGUE_BY_ID["nln"]?.wage).toBeLessThanOrEqual(500);
    expect(LEAGUE_BY_ID["npl"]?.wage).toBeLessThanOrEqual(300);
    expect(LEAGUE_BY_ID["npw"]?.wage).toBeLessThan(LEAGUE_BY_ID["npl"]?.wage ?? 0);
  });

  it("has the local rivalries", () => {
    expect(RIVALS["bury"]).toBe("fc-united-of-manchester");
    expect(RIVALS["fc-united-of-manchester"]).toBe("bury");
    expect(RIVALS["chorley"]).toBe("southport");
    expect(RIVALS["southport"]).toBe("chorley");
    expect(RIVALS["chester"]).toBe("wrexham");
  });

  it("lets a Non-League Kid start at Bury or Chorley, in both modes", () => {
    for (const mode of ["open", "northwest"] as const) {
      const started = new Set<string>();
      let always = true;
      for (let seed = 1; seed <= 400; seed++) {
        const rng = seeded(seed);
        const g = newGame(kid(mode), rng);
        const low = g.offers.filter(
          (o) => (clubInfo(g.clubMeta, o.clubId).league.base ?? 99) <= 46,
        );
        if (!low.length) always = false;
        for (const o of low) {
          if (o.clubId !== "bury" && o.clubId !== "chorley") continue;
          if (started.has(o.clubId)) continue;
          const after: Game = acceptOffer(g, o.id, rng);
          expect(after.clubId).toBe(o.clubId);
          expect(after.wage).toBeLessThan(700);
          started.add(o.clubId);
        }
      }
      expect(always, `${mode}: a part-time club every time`).toBe(true);
      expect([...started].sort(), mode).toEqual(["bury", "chorley"]);
    }
  });

  it("gives part-timers day-job stories, FA Cup qualifiers and the Trophy", () => {
    const seen = new Set<string>();
    let lowSeasons = 0;
    for (let i = 0; i < 12; i++)
      playCareer(i * 17 + 3, "low", 30, undefined, "northwest", "England", (g: Game) => {
        if (!g.clubId || clubInfo(g.clubMeta, g.clubId).league.base > 47) return;
        lowSeasons++;
        for (const id of [...g.recentEvents, ...g.recentMoments]) seen.add(id);
      });
    expect(lowSeasons).toBeGreaterThan(0);
    for (const id of ["pt_shift", "pt_envelope", "pt_training", "fa_qualifier", "fa_trophy"])
      expect(seen, id).toContain(id);
  }, 120000);
});
