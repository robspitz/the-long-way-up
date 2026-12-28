import { describe, expect, it } from "vitest";
import { CLUB_BY_ID, CLUBS, LEAGUE_BY_ID } from "@/game/clubs";
import { BADGES } from "@/game/badges";
import { derbyRival, seeded } from "@/game/core";
import {
  acceptOffer,
  choose,
  chooseTraining,
  currentCard,
  newGame,
  trophyLabel,
} from "@/game/engine";
import { resultIn, stateIn, tableView, verdictFor, type VerdictIn } from "@/game/season";
import type { Game, PlayerSetup } from "@/game/types";
import { playCareer } from "./sim";

const setup: PlayerSetup = {
  name: "Test Player",
  nation: "England",
  position: "ST",
  foot: "Right",
  trait: "Poacher",
  personality: "Professional",
  background: "Non-League Kid",
  mode: "open",
};
const league = (id: string) => {
  const l = LEAGUE_BY_ID[id];
  if (!l) throw new Error(id);
  return l;
};
const zones = (id: string) => {
  const l = league(id);
  return [l.autoUp, l.po, l.downN, l.rpo];
};

describe("promotion and relegation places, 2026/27", () => {
  it("League Two: top three up, fourth to seventh in the play-offs, two down", () => {
    expect(zones("l2")).toEqual([3, 4, 2, 0]);
    const t = tableView(league("l2"), 7);
    expect(t.up + t.playoff).toBe(7);
  });
  it("Championship play-offs run to eighth; League One is two up and third to sixth", () => {
    expect(zones("ch")).toEqual([2, 6, 3, 0]);
    expect(zones("l1")).toEqual([2, 4, 4, 0]);
  });
  it("the rest of the pyramid and the leagues abroad", () => {
    expect(zones("pl")).toEqual([0, 0, 3, 0]);
    expect(zones("nl")).toEqual([1, 6, 4, 0]);
    expect(zones("spl")).toEqual([0, 0, 1, 1]);
    expect(zones("lal")).toEqual([0, 0, 3, 0]);
    expect(zones("seg")).toEqual([2, 4, 4, 0]);
    expect(zones("bun")).toEqual([0, 0, 2, 1]);
    expect(zones("sa")).toEqual([0, 0, 3, 0]);
    expect(zones("l1f")).toEqual([0, 0, 2, 1]);
    expect(zones("ere")).toEqual([0, 0, 2, 1]);
    expect(zones("pri")).toEqual([0, 0, 2, 1]);
    expect(zones("isr")).toEqual([0, 0, 2, 0]);
  });
});

describe("clubs are in their 2026/27 divisions", () => {
  const at = (id: string) => CLUB_BY_ID[id]?.league;
  it("Bradford City are a League One club", () => {
    expect(at("bradford-city")).toBe("l1");
  });
  it("last season's promotions and relegations are in", () => {
    expect(at("leeds-united")).toBe("pl");
    expect(at("sunderland")).toBe("pl");
    expect(at("coventry-city")).toBe("pl");
    expect(at("west-ham-united")).toBe("ch");
    expect(at("wrexham")).toBe("ch");
    expect(at("leicester-city")).toBe("l1");
    expect(at("rotherham-united")).toBe("l2");
    expect(at("york-city")).toBe("l2");
    expect(at("harrogate-town")).toBe("nl");
    expect(at("morecambe")).toBe("nln");
    expect(at("falkirk")).toBe("spl");
    expect(at("hellas-verona")).toBe("sb");
    expect(at("fc-ashdod")).toBe("leu");
    expect(at("maccabi-petah-tikva")).toBe("isr");
  });
  it("the top four English divisions are complete, and every club has a badge", () => {
    for (const [id, n] of [
      ["pl", 20],
      ["ch", 24],
      ["l1", 24],
      ["l2", 24],
    ] as const)
      expect(CLUBS.filter((c) => c.league === id).length).toBe(n);
    expect(CLUBS.filter((c) => !BADGES[c.id])).toEqual([]);
  });
});

describe("season verdicts match the minutes", () => {
  const base: VerdictIn = {
    apps: 6,
    share: 0.16,
    rating: 7.9,
    goals: 3,
    assists: 1,
    pos: "ST",
    roleFrom: "Bench",
    roleTo: "Starter",
    dOvr: 4,
    trophies: 0,
    age: 18,
    wageUp: 0.6,
    hadBreak: false,
  };
  it("six games off the bench is never a breakthrough", () => {
    expect(verdictFor(base)).toBe("fringe");
  });
  it("half a season is never the biggest words", () => {
    const v = verdictFor({ ...base, apps: 25, share: 0.5, roleFrom: "Rotation" });
    expect(["breakthrough", "outstanding"]).not.toContain(v);
  });
  it("no report says 'first name on the teamsheet' and 'played in patches' together", () => {
    for (let seed = 1; seed <= 25; seed++)
      playCareer(seed, "smart", 34, (g) => {
        const r = g.phase === "report" ? g.report : null;
        if (!r) return;
        const text = `${r.story} ${r.devNote}`;
        const big = /first name on it|Breakthrough|Outstanding/.test(`${r.story} ${r.verdict}`);
        if (big) expect(text).not.toMatch(/in patches|barely played/);
        if (r.apps <= 8) expect(r.verdict).toMatch(/Unused|On the fringes/);
      });
  }, 120000);
});

describe("dates", () => {
  it("an August 2026 debut is remembered as 2026", () => {
    let found = 0;
    for (let seed = 1; seed <= 60 && found < 5; seed++) {
      let checked = false;
      playCareer(seed, "low", 17, undefined, "open", undefined, (g) => {
        if (checked || g.seasonNo > 0 || g.phase !== "cards" || g.outcome) return;
        const c = currentCard(g);
        if (c?.id !== "debut") return;
        checked = true;
        // Whichever way he plays it, a debut that is remembered is remembered in the right year.
        c.choices.forEach((_, i) => {
          for (let t = 0; t < 4; t++) {
            const g2 = choose(structuredClone(g), i, seeded(seed * 100 + i * 10 + t));
            const m = g2.memories.find((x) => x.text.startsWith("the debut"));
            if (!m) continue;
            found++;
            expect(m.year).toBe(2026);
          }
        });
      });
    }
    expect(found).toBeGreaterThan(0);
  }, 120000);
  it("club trophies are dated by season", () => {
    expect(trophyLabel({ year: 2031, name: "Championship title" })).toBe(
      "Championship title 2030/31",
    );
    expect(trophyLabel({ year: 2030, name: "World Cup" })).toBe("World Cup 2030");
  });
});

describe("offers", () => {
  it("never quote a fee above the release clause, or promise more than the role", () => {
    let fees = 0;
    for (let seed = 1; seed <= 40; seed++)
      playCareer(seed, "smart", 33, (g) => {
        if (g.phase !== "window") return;
        for (const o of g.offers) {
          if (g.releaseClause !== null && o.fee !== null && o.kind === "transfer") {
            fees++;
            expect(o.fee).toBeLessThanOrEqual(g.releaseClause);
          }
          if (o.role === "Bench" || o.role === "Rotation")
            expect(o.reason).not.toMatch(/Guaranteed starter|best player they've had|every week/);
          if (g.age > 22) expect(o.reason).not.toMatch(/one for the future/);
        }
      });
    expect(fees).toBeGreaterThan(0);
  }, 120000);
});

describe("match moments", () => {
  it("read the score and the result out of the story", () => {
    expect(stateIn("Half-Time, 2-0 Down. Nobody is making eye contact.")).toEqual([0, 2]);
    expect(stateIn("Stockport are one up and the referee has given a penalty")).toEqual([1, 0]);
    expect(resultIn("They draw 2-2 and it feels like a win.")).toBe("D");
    expect(resultIn("The club still lose, 2-1, but the manager singles you out.")).toBe("L");
  });
  it("a derby is only ever against a real rival", () => {
    const g = { clubId: "southampton", clubMeta: {} } as unknown as Game;
    expect(derbyRival(g)?.id).toBe("portsmouth");
    expect(derbyRival({ clubId: "norwich-city", clubMeta: {} } as unknown as Game)).toBeNull();
    for (let seed = 1; seed <= 12; seed++)
      playCareer(seed, "smart", 30, undefined, "open", undefined, (g2) => {
        if (g2.phase !== "cards") return;
        for (const c of g2.cards) if (c.id === "derby") expect(derbyRival(g2)).not.toBeNull();
      });
  }, 120000);
  it("in Quick pace the one match moment is the debut or a big game", () => {
    const big = [
      "debut",
      "derby",
      "cup_giant",
      "cup_banana",
      "fa_qualifier",
      "fa_trophy",
      "cup_final_pen",
      "sixpointer",
      "run_in",
      "final_day",
      "survival_day",
    ];
    for (let seed = 1; seed <= 6; seed++) {
      let g = newGame({ ...setup, pace: "quick" }, seeded(seed));
      const o = g.offers[0];
      if (!o) throw new Error("no offer");
      g = acceptOffer(g, o.id, seeded(seed + 1));
      for (let yr = 0; yr < 4; yr++) {
        const s = chooseTraining(
          { ...g, seasonNo: yr, clubSeasons: yr, history: yr ? [{ ...blank }] : [] },
          "tech",
          seeded(seed * 10 + yr),
        );
        const moments = s.cards.filter((c) => c.kind === "moment");
        // One game: a single moment, or one big match told in three parts.
        if (moments[0]?.act) {
          expect(moments.length).toBe(3);
          expect(new Set(moments.map((m) => m.fix ?? m.opp)).size).toBe(1);
          continue;
        }
        expect(moments.length).toBe(1);
        if (moments[0]?.rare) continue;
        expect([...big, "rival_h2h"]).toContain(moments[0]?.id);
        if (moments[0]?.id !== "debut" && moments[0]?.at !== undefined)
          expect(moments[0].at).toBeGreaterThan(s.fixtures.length * 0.5);
      }
    }
  });
});

const blank = {
  season: "2026/27",
  age: 16,
  clubId: "stockport-county",
  leagueName: "League One",
  loan: false,
  apps: 20,
  goals: 3,
  assists: 1,
  cs: null,
  rating: 6.9,
  ovr: 60,
  finish: "10th",
  trophies: [],
};
