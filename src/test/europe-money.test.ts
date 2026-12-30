import { describe, expect, it } from "vitest";
import { getLeague, myClub, seeded } from "@/game/core";
import {
  afterReport,
  afterTournament,
  buyItem,
  choose,
  chooseTraining,
  currentCard,
  next,
  openWindow,
  stay,
} from "@/game/engine";
import { EURO_CARD_IDS, EURO_ZONES, euroNow, qualifies } from "@/game/europe";
import {
  budgetOf,
  quote,
  settleYear,
  SHOP,
  shopItem,
  tierOf,
  upkeepOf,
  worthOf,
} from "@/game/shop";
import type { Game, Rng } from "@/game/types";
import { playCareer } from "./sim";

const copy = (g: Game) => JSON.parse(JSON.stringify(g)) as Game;

/** Plays on at the same club until the wanted phase comes round. */
function playOn(g0: Game, rng: Rng, until: (g: Game) => boolean): Game {
  let g = g0;
  for (let i = 0; i < 400 && !until(g); i++) {
    if (g.phase === "hub") g = openWindow(g);
    else if (g.phase === "window") {
      if (g.contractYears <= 0) throw new Error("contract ran out");
      g = stay(g);
    } else if (g.phase === "training") g = chooseTraining(g, "tech", rng);
    else if (g.phase === "cards") {
      const c = currentCard(g);
      if (!c) throw new Error("no card");
      g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    } else if (g.phase === "report") g = afterReport(g, rng);
    else if (g.phase === "tournamentResult") g = afterTournament(g, rng);
    else throw new Error(`stuck in ${g.phase}`);
  }
  return g;
}

/** A career caught mid-season at a club whose cup is the one named, with years left on the deal. */
function midSeason(cup: string, leagues: string[]): Game {
  for (let seed = 1; seed < 80; seed++) {
    let hit: Game | null = null;
    playCareer(seed, "smart", 99, undefined, "open", "England", (g) => {
      if (hit || g.phase !== "cards" || g.outcome || g.parentClubId) return;
      const L = myClub(g).league;
      if (L.cup === cup && leagues.includes(L.id) && g.contractYears >= 3 && g.age < 30)
        hit = copy(g);
    });
    if (hit) return hit;
  }
  throw new Error("no such season");
}

describe("who goes into Europe", () => {
  const pl = getLeague("pl");
  it("follows the league places in England", () => {
    expect(qualifies(pl, 1, false)?.name).toBe("Champions League");
    expect(qualifies(pl, 4, false)?.name).toBe("Champions League");
    expect(qualifies(pl, 5, false)?.name).toBe("Europa League");
    expect(qualifies(pl, 6, false)?.name).toBe("Conference League");
    expect(qualifies(pl, 7, false)).toBeNull();
  });

  it("sends the FA Cup winners into the Europa League, unless the league earned better", () => {
    const mid = qualifies(pl, 12, true);
    expect(mid?.name).toBe("Europa League");
    expect(mid?.via).toBe("FA Cup winners");
    expect(qualifies(pl, 6, true)?.name).toBe("Europa League");
    expect(qualifies(pl, 2, true)?.name).toBe("Champions League");
    // A Championship side that wins it goes too.
    expect(qualifies(getLeague("ch"), 9, true)?.name).toBe("Europa League");
    // The EFL Trophy and the FA Trophy are not tickets to anywhere.
    expect(qualifies(getLeague("l1"), 9, true)).toBeNull();
    expect(qualifies(getLeague("nl"), 3, true)).toBeNull();
  });

  it("does the same for every national cup in the game", () => {
    for (const id of Object.keys(EURO_ZONES)) {
      const L = getLeague(id);
      const z = EURO_ZONES[id]!;
      const t = qualifies(L, L.size, true);
      // New Zealand's cup leads nowhere; everywhere else the cup winners travel.
      if (z.cup === 0) expect(t, id).toBeNull();
      else {
        expect(t, id).not.toBeNull();
        expect(t?.via, id).toBe(`${L.cup} winners`);
      }
      // India's champions go into the second Asian competition, not the first.
      expect(qualifies(L, 1, false)?.tier, id).toBe(z.places[0] > 0 ? 1 : 2);
      expect(qualifies(L, L.size, false), id).toBeNull();
    }
    expect(qualifies(getLeague("spl"), 6, true)?.name).toBe("Europa League");
    expect(qualifies(getLeague("lal"), 14, true)?.name).toBe("Europa League");
    expect(qualifies(getLeague("seg"), 5, true)?.name).toBe("Europa League");
    expect(qualifies(getLeague("bun"), 11, true)?.name).toBe("Europa League");
  });

  it("gives FA Cup winners a European season the next year, with nights to play", () => {
    const rng = seeded(5);
    const mid = midSeason("FA Cup", ["pl", "ch"]);
    const club = mid.clubId;
    mid.work.cupWon = true;
    // No January window this season: the test is about May.
    mid.flags["jan"] = mid.year;
    const report = playOn(mid, rng, (g) => g.phase === "report");
    const notes = report.report?.finishNotes.join(" ") ?? "";
    expect(notes).toContain("won the FA Cup");
    // Through the cup, or through the league if they also finished high enough.
    expect(notes).toMatch(/into the (Europa|Champions) League next season/);
    expect(report.euro?.tier).toBeGreaterThan(0);
    expect(report.euro?.clubId).toBe(club);

    // Past any summer tournament or ceremony, to the first card of the next league season.
    const season = playOn(
      afterReport(report, rng),
      rng,
      (g) => g.phase === "cards" && g.cardMode === "season" && g.year > report.year,
    );
    expect(season.clubId).toBe(club);
    const eu = euroNow(season);
    expect(eu).not.toBeNull();
    const nights = season.cards.filter((c) => EURO_CARD_IDS.has(c.id));
    expect(nights.length).toBeGreaterThan(0);
    expect(nights[0]?.stage).toContain(eu!.name);
    expect(JSON.stringify(nights)).not.toMatch(/\{comp\}|\{foe2?\}/);

    const end = playOn(season, rng, (g) => g.phase === "report");
    const told = end.report?.finishNotes.join(" ") ?? "";
    expect(told).toMatch(new RegExp(`${eu!.name}`));
    // The club's games include the European ones.
    expect(end.report?.games ?? 0).toBeGreaterThan(getLeague(myClub(season).league.id).games + 8);
  }, 120_000);

  it("only hands out a continental trophy to a club that was in the competition", () => {
    for (let seed = 1; seed <= 25; seed++) {
      let was: string | null = null;
      playCareer(seed, "bench", 36, undefined, "open", undefined, (g) => {
        if (g.phase === "cards") was = euroNow(g)?.name ?? null;
        if (g.phase !== "report" || !g.report) return;
        for (const t of g.report.trophies)
          if (/Champions League|Europa League|Conference League|Libertadores/.test(t))
            expect(was, `seed ${seed}`).toBe(t);
      });
    }
  }, 240_000);
});

describe("money", () => {
  const summer = (seed = 3): Game => {
    let hit: Game | null = null;
    playCareer(seed, "smart", 99, undefined, "open", "England", (g) => {
      if (!hit && g.phase === "hub" && g.seasonNo >= 3 && g.contractYears >= 2) hit = copy(g);
    });
    if (!hit) throw new Error("no summer");
    const g = hit as Game;
    g.flags = { ...g.flags };
    for (const k of ["house", "cars", "foundation", "home_paid"]) delete g.flags[k];
    g.owned = {};
    g.age = Math.max(g.age, 22);
    return g;
  };

  it("shows where the wage goes", () => {
    const g = summer();
    g.wage = 1000;
    const b = budgetOf(g);
    expect(b.living).toBe(550);
    expect(b.costs).toBe(550);
    expect(b.left).toBe(450);
    g.owned["car"] = 2;
    expect(budgetOf(g).upkeep).toBe(Math.round(4000 / 52));
    expect(budgetOf(g).costs).toBe(550 + Math.round(4000 / 52));
  });

  it("takes the price out of savings and keeps a receipt with before and after", () => {
    const g = summer();
    g.savings = 20000;
    const q = quote(g, "car1");
    expect(q?.ok).toBe(true);
    expect(q?.after).toBe(13500);
    const b = buyItem(g, "car1", seeded(1));
    expect(b.savings).toBe(13500);
    expect(b.receipt).toMatchObject({ id: "car1", cost: 6500, from: 20000, to: 13500 });
    expect(tierOf(b, "car")).toBe(1);
    // Twice is refused.
    expect(buyItem(b, "car1", seeded(1)).savings).toBe(13500);
  });

  it("refuses what he cannot afford, and sells during the season to a player who can", () => {
    const g = summer();
    g.savings = 5000;
    expect(quote(g, "car2")?.ok).toBe(false);
    expect(quote(g, "car2")?.why).toBe("£43k short");
    expect(buyItem(g, "car2", seeded(1)).savings).toBe(5000);
    g.savings = 9e6;
    g.phase = "cards";
    expect(quote(g, "car2")?.ok).toBe(true);
    expect(buyItem(g, "car2", seeded(1)).savings).toBeLessThan(9e6);
    g.phase = "legacy";
    expect(quote(g, "car2")?.ok).toBe(false);
  });

  it("trades the old house in when he moves up", () => {
    let g = summer();
    g.savings = 1e6;
    g = buyItem(g, "home1", seeded(1));
    expect(g.savings).toBe(835000);
    const q = quote(g, "home2");
    expect(q?.tradeIn).toBe(150000);
    expect(q?.cost).toBe(370000);
    g = buyItem(g, "home2", seeded(1));
    expect(g.savings).toBe(465000);
    expect(tierOf(g, "home")).toBe(2);
    expect(quote(g, "home1")?.ok).toBe(false);
  });

  it("allows one holiday a summer", () => {
    let g = summer();
    g.savings = 50000;
    const morale = g.meters.morale;
    g.meters.morale = 50;
    g = buyItem(g, "hol1", seeded(1));
    expect(g.meters.morale).toBe(57);
    expect(quote(g, "hol2")?.why).toBe("One holiday a summer");
    g.year += 1;
    expect(quote(g, "hol2")?.ok).toBe(true);
    expect(morale).toBeGreaterThanOrEqual(0);
  });

  it("charges the running costs every year and pays the rent", () => {
    const g = summer();
    g.owned = { car: 2, prop1: 2 };
    g.savings = 10000;
    expect(upkeepOf(g)).toBe(4000);
    const notes = settleYear(g, seeded(2));
    expect(g.savings).toBe(10000 + 18000 - 4000);
    expect(notes.join(" ")).toContain("Rent came in");
  });

  it("sells things off, at a loss, when the bills cannot be paid", () => {
    const g = summer();
    g.owned = { car: 4, home: 3 };
    g.savings = 1000;
    const notes = settleYear(g, seeded(2)).join(" ");
    expect(notes).toContain("Sold, in a hurry");
    expect(tierOf(g, "car")).toBe(0);
    expect(g.savings).toBeGreaterThanOrEqual(0);
    expect(g.memories.some((m) => m.text.includes("sell up"))).toBe(true);
  });

  it("makes the papers notice a summer of showing off", () => {
    let g = summer();
    g.wage = 4000;
    g.savings = 500000;
    const fans = g.meters.fans;
    g = buyItem(g, "car3", seeded(1));
    expect(g.receipt?.press).toContain("added up your summer");
    expect(g.meters.fans).toBeLessThan(fans + 1);
  });

  it("counts property and rent in what he retires with", () => {
    const g = summer();
    g.owned = { prop1: 3, home: 2 };
    g.savings = 40000;
    const w = worthOf(g);
    expect(w.assets).toBe(3 * 180000 + 520000);
    expect(w.income).toBe(27000);
  });

  it("has every kind of thing Rob asked for, each with a price", () => {
    const groups = new Set(SHOP.map((i) => i.group));
    for (const gname of [
      "home",
      "car",
      "watch",
      "holiday",
      "family",
      "charity",
      "business",
      "property",
    ])
      expect(groups.has(gname as never), gname).toBe(true);
    for (const it of SHOP) {
      expect(it.price, it.id).toBeGreaterThan(0);
      expect(it.said.length, it.id).toBeGreaterThan(0);
    }
    expect(shopItem("char3")?.upkeep).toBeGreaterThan(0);
  });
});
