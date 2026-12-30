import { CLUBS } from "@/game/clubs";
import { describe, expect, it } from "vitest";
import { clubInfo, isHome, myClub, seeded } from "@/game/core";
import {
  acceptOffer,
  afterReport,
  choose,
  currentCard,
  januaryWindow,
  leaveJanuary,
  loadGame,
  next,
  refuseSale,
  stay,
} from "@/game/engine";
import {
  bondLabel,
  CONUNDRUMS,
  kidAge,
  kidStage,
  partnerView,
  PARTNER_JOBS,
  pickConundrum,
} from "@/game/home";
import type { Game, Offer } from "@/game/types";
import { playCareer } from "./sim";

const isHomeCard = (id: string) => id.startsWith("c_");

/** A career stopped part-way through a season, at a card, when the test says so. */
function midSeason(seed: number, when: (g: Game) => boolean): Game {
  let hit: Game | null = null;
  playCareer(seed, "smart", 99, undefined, "open", "England", (s) => {
    if (!hit && s.phase === "cards" && s.cardMode === "season" && !s.outcome && when(s)) hit = s;
  });
  if (!hit) throw new Error(`no such moment in career ${seed}`);
  return hit;
}

/** Plays on from a card with first choices until the test's condition, or the report. */
function playOn(g0: Game, seed: number, until: (g: Game) => boolean = () => false): Game {
  const rng = seeded(seed);
  let g = g0;
  for (let i = 0; i < 120 && g.phase !== "report" && !until(g); i++) {
    if (g.phase === "cards") g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    else if (g.phase === "janNews") g = leaveJanuary(g);
    else if (g.phase === "window" && g.jan) g = stay(g, rng);
    else break;
  }
  return g;
}

describe("a personal decision every season", () => {
  it("deals exactly one, in both paces, and never more", () => {
    for (const quick of [false, true]) {
      for (let seed = 1; seed <= 14; seed++) {
        const seen = new Map<number, Set<string>>();
        const played = new Set<number>();
        const g = playCareer(
          seed * 7 + (quick ? 3 : 0),
          "smart",
          99,
          undefined,
          "open",
          undefined,
          (s) => {
            if (quick && s.pace !== "quick") s.pace = "quick";
            const c = currentCard(s);
            if (s.phase !== "cards" || s.cardMode !== "season" || !c) return;
            played.add(s.seasonNo);
            if (!isHomeCard(c.id)) return;
            const set = seen.get(s.seasonNo) ?? new Set<string>();
            set.add(c.id);
            seen.set(s.seasonNo, set);
          },
        );
        expect(g.history.length).toBeGreaterThan(5);
        for (const n of played) expect(seen.get(n)?.size ?? 0, `seed ${seed} season ${n}`).toBe(1);
      }
    }
  }, 120_000);

  it("covers the whole of a life, not one corner of it", () => {
    const themes = new Set<string>();
    const ids = new Set<string>();
    for (let seed = 1; seed <= 25; seed++)
      playCareer(seed, "smart", 99, undefined, "open", undefined, (s) => {
        const c = currentCard(s);
        if (s.phase !== "cards" || !c || !isHomeCard(c.id)) return;
        ids.add(c.id);
        const def = CONUNDRUMS.find((d) => d.id === c.id);
        if (def) themes.add(def.theme);
        const text = [
          c.title,
          c.body,
          ...c.choices.flatMap((x) => [x.label, x.win.text, x.lose?.text ?? ""]),
        ].join(" ");
        expect(text, c.id).not.toMatch(/\{|\}|undefined|NaN/);
        expect(c.choices.length, c.id).toBeGreaterThanOrEqual(2);
      });
    expect([...themes].sort()).toEqual(
      ["family", "identity", "kids", "loyalty", "mates", "money", "partner"].sort(),
    );
    expect(ids.size).toBeGreaterThan(24);
  }, 120_000);

  it("keeps the big curveballs rare", () => {
    let withOne = 0;
    let most = 0;
    const n = 80;
    for (let seed = 1; seed <= n; seed++) {
      const g = playCareer(seed, "smart");
      if (g.curveballs.length) withOne++;
      most = Math.max(most, g.curveballs.length);
    }
    expect(withOne / n).toBeLessThan(0.5);
    expect(most).toBeLessThanOrEqual(2);
  }, 120_000);

  it("brings an old choice back years later", () => {
    const g = midSeason(4, (s) => s.age >= 26);
    const lent = { ...g, seen: {}, flags: { mate_lent: g.year - 4 } };
    expect(pickConundrum(lent, () => 0)?.id).toBe("c_mate_back");
    const refused = { ...g, seen: {}, flags: { mate_refused: g.year - 4 } };
    expect(pickConundrum(refused, () => 0)?.id).toBe("c_mate_carl");
    // Nothing owed, nothing comes back.
    const clean = pickConundrum({ ...g, seen: {}, flags: {} }, () => 0);
    expect(clean?.echo ?? false).toBe(false);
  });

  it("offers the coming-out thread only to a player who came out, and never as a setback", () => {
    const d = CONUNDRUMS.find((c) => c.id === "c_out_letter");
    expect(d).toBeTruthy();
    const g = midSeason(4, (s) => s.age >= 24);
    expect(d?.when?.({ ...g, flags: {} })).toBe(false);
    expect(d?.when?.({ ...g, flags: { out: g.year - 2 } })).toBe(true);
    for (const c of d?.choices ?? []) {
      expect(c.lose).toBeUndefined();
      expect(c.win[1].morale ?? 0).toBeGreaterThan(0);
      for (const k of ["trust", "fans", "form", "media"] as const)
        expect(c.win[1][k] ?? 0).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("the partner and the children", () => {
  const withFamily = (from: number): Game => {
    for (let seed = from; seed < from + 40; seed++) {
      try {
        return midSeason(seed, (s) => !!s.people.family.partner && s.people.family.kids.length > 0);
      } catch {
        /* a career without a family: try the next */
      }
    }
    throw new Error("no career with a family");
  };

  it("gives the partner a job and the children birthdays", () => {
    let found = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const g = withFamily(seed * 5);
      found++;
      const f = g.people.family;
      expect(PARTNER_JOBS.map((j) => j.job)).toContain(f.job);
      expect(f.born.length).toBe(f.kids.length);
      expect(f.bond).toBeGreaterThanOrEqual(0);
      expect(f.bond).toBeLessThanOrEqual(100);
      const older = { ...g, year: g.year + 9 };
      expect(kidAge(older, 0)).toBe(kidAge(g, 0) + 9);
    }
    expect(found).toBeGreaterThan(1);
    expect(kidStage(0)).toMatch(/baby/);
    expect(kidStage(8)).toMatch(/primary/);
    expect(kidStage(14)).toMatch(/embarrassed/);
    expect(bondLabel(80).label).toBe("Solid");
    expect(bondLabel(10).label).toBe("On thin ice");
  }, 60_000);

  it("has the partner weigh in on a move, and the move costs or helps at home", () => {
    const g0 = withFamily(3);
    const g: Game = JSON.parse(JSON.stringify(g0));
    g.people.family.job = "a primary school teacher";
    g.people.family.bond = 70;
    g.flags = {};
    const here = myClub(g).league.country;
    const awayClub = CLUBS.map((c) => c.id).find((id) => {
      const L = clubInfo(g.clubMeta, id).league;
      return L.country !== here && !isHome(g, L.country) && !L.money;
    });
    expect(awayClub).toBeTruthy();
    const offer = (clubId: string): Offer => ({
      id: "t",
      clubId,
      kind: "transfer",
      role: "Starter",
      wage: g.wage,
      years: 3,
      reason: "",
      stance: "open",
      clause: null,
      fee: 1,
    });
    const view = partnerView(g, offer(awayClub ?? ""));
    expect(view?.mood).toBe("against");
    expect(view?.line).toMatch(/teacher|school/);
    expect(view?.bond ?? 0).toBeLessThan(0);
    // A partner who can work anywhere, and a promise made in the kitchen, change the answer.
    g.people.family.job = "a software developer";
    g.people.family.born = g.people.family.kids.map(() => g.year - 1);
    g.flags["pact_together"] = g.year - 1;
    expect(partnerView(g, offer(awayClub ?? ""))?.mood).toBe("for");
    // Nobody at home, nobody to ask.
    g.people.family.partner = null;
    expect(partnerView(g, offer(awayClub ?? ""))).toBeNull();
  }, 60_000);

  it("sits him down when things at home get bad, and can end it", () => {
    const g0 = withFamily(3);
    const g: Game = JSON.parse(JSON.stringify(g0));
    g.people.family.bond = 28;
    expect(pickConundrum(g, () => 0.9)?.id).toBe("c_the_talk");
    g.people.family.bond = 8;
    const last = pickConundrum(g, () => 0.9);
    expect(last?.id).toBe("c_last_chance");
    expect(last?.choices.some((c) => c.lose?.[1].partner === "split")).toBe(true);
    // The way back is always on the card as well.
    expect(last?.choices.some((c) => (c.win[1].bond ?? 0) >= 25)).toBe(true);
  }, 60_000);
});

describe("the January window", () => {
  const settled = (seed: number) =>
    midSeason(
      seed,
      (s) => s.age >= 21 && !s.parentClubId && s.cardIndex === 0 && s.contractYears >= 2,
    );

  it("a January bid moves him mid-season, and the season carries on at the new club", () => {
    const g0 = settled(5);
    const rng = seeded(11);
    const w = januaryWindow(g0, rng, "bid");
    expect(w.phase).toBe("window");
    expect(w.jan).not.toBeNull();
    const o = w.offers[0];
    expect(o?.kind).toBe("transfer");
    expect(o?.years ?? 0).toBeGreaterThanOrEqual(2);
    let g = acceptOffer(w, o?.id ?? "", rng);
    // A big enough move goes to deadline day, in January as in August.
    for (let i = 0; i < 12 && g.cardMode === "deadline"; i++)
      g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    if (g.clubId === g0.clubId) return; // collapsed at the fax machine: covered elsewhere
    expect(g.clubId).toBe(o?.clubId);
    expect(g.year).toBe(g0.year);
    expect(g.jan).toBeNull();
    expect(["janNews", "cards", "report"]).toContain(g.phase);
    // The half-season before he arrived is already in the book.
    const done = g.fixtures.filter((m) => m.done).length;
    expect(done).toBeGreaterThan(g.fixtures.length * 0.3);
    for (const c of g.cards) expect(c.at ?? 0).toBeGreaterThanOrEqual(done - 1);
    const end = playOn(g, 3);
    expect(end.phase).toBe("report");
    const rec = end.history[end.history.length - 1];
    expect(rec?.clubId).toBe(o?.clubId);
    expect(rec?.janFrom).toBe(g0.clubId);
    expect(rec?.season).toBe(
      g0.history.length ? `${g0.year}/${String(g0.year + 1).slice(2)}` : rec?.season,
    );
  }, 60_000);

  it("a frozen-out player can go on loan till May and comes back in the summer", () => {
    const g0 = settled(6);
    const rng = seeded(12);
    const w = januaryWindow(g0, rng, "loan");
    const o = w.offers[0];
    expect(o?.kind).toBe("loan");
    const g = acceptOffer(w, o?.id ?? "", rng);
    expect(g.parentClubId).toBe(g0.clubId);
    expect(g.clubId).toBe(o?.clubId);
    expect(g.news.join(" ")).toMatch(/until the end of the season/);
    const end = playOn(g, 4);
    expect(end.phase).toBe("report");
    expect(end.history[end.history.length - 1]?.loan).toBe(true);
    let summer = afterReport(end, seeded(5));
    for (let i = 0; i < 20 && summer.phase !== "hub" && summer.phase !== "legacy"; i++) {
      if (summer.phase === "cards")
        summer = summer.outcome ? next(summer, rng) : choose(summer, 0, rng);
      else if (summer.phase === "tournamentResult") break;
      else break;
    }
    if (summer.phase === "hub") {
      expect(summer.clubId).toBe(g0.clubId);
      expect(summer.parentClubId).toBeNull();
    }
  }, 60_000);

  it("staying put picks the season up exactly where it stopped", () => {
    const g0 = settled(7);
    const rng = seeded(13);
    const w = januaryWindow(g0, rng, "bid");
    const g = stay(w, rng);
    expect(g.jan).toBeNull();
    expect(g.clubId).toBe(g0.clubId);
    expect(["cards", "report"]).toContain(g.phase);
    if (g.phase === "cards") expect(g.cards.map((c) => c.id)).toEqual(g0.cards.map((c) => c.id));
  }, 60_000);

  it("a met release clause sells him over his head: he cannot simply stay", () => {
    const g0: Game = JSON.parse(JSON.stringify(settled(8)));
    g0.releaseClause = 5_000_000;
    let stayed = 0;
    let sold = 0;
    // Sixty tries: refusing works four times in ten, and thirty was too few to show it reliably.
    for (let i = 0; i < 60; i++) {
      const rng = seeded(100 + i);
      const w = januaryWindow(g0, rng, "sold");
      const o = w.offers[0];
      expect(o?.forced).toBe(true);
      expect(o?.fee).toBe(5_000_000);
      // The stay button does nothing.
      expect(stay(w, rng).phase).toBe("window");
      const g = refuseSale(w, rng);
      expect(g.jan).toBeNull();
      if (g.clubId === g0.clubId) {
        stayed++;
        expect(g.meters.trust).toBeLessThan(g0.meters.trust);
        expect(g.memories.some((m) => /Refused to go/.test(m.text))).toBe(true);
      } else {
        sold++;
        expect(g.clubId).toBe(o?.clubId);
        expect(g.memories.some((m) => /against his wishes/.test(m.text))).toBe(true);
      }
      expect(g.phase).toBe("janNews");
      expect(g.news.length).toBeGreaterThan(0);
      expect(leaveJanuary(g).phase).not.toBe("janNews");
    }
    expect(sold).toBeGreaterThan(stayed);
    expect(stayed).toBeGreaterThan(3);
  }, 60_000);

  it("comes up some winters, not every winter, and nobody is sold twice a year", () => {
    let seasons = 0;
    let windows = 0;
    let loans = 0;
    let forced = 0;
    let moved = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const perSeason = new Map<number, number>();
      let was = false;
      const g = playCareer(seed, "smart", 99, undefined, "open", undefined, (s) => {
        const open = s.phase === "window" && s.jan !== null;
        if (open && !was) {
          windows++;
          perSeason.set(s.seasonNo, (perSeason.get(s.seasonNo) ?? 0) + 1);
          if (s.offers.some((o) => o.kind === "loan")) loans++;
          if (s.offers.some((o) => o.forced)) forced++;
        }
        was = open;
      });
      seasons += g.history.length;
      moved += g.history.filter((h) => h.janFrom).length;
      for (const n of perSeason.values()) expect(n).toBe(1);
    }
    const rate = windows / seasons;
    expect(rate).toBeGreaterThan(0.06);
    expect(rate).toBeLessThan(0.35);
    expect(loans).toBeGreaterThan(1);
    expect(forced).toBeGreaterThan(0);
    expect(forced).toBeLessThan(windows * 0.3);
    expect(moved).toBeGreaterThan(3);
  }, 120_000);
});

describe("older saves", () => {
  it("load with a family that has no job, bond or birthdays yet", () => {
    let g0: Game | null = null;
    for (let seed = 1; seed < 40 && !g0; seed++) {
      try {
        g0 = midSeason(seed, (s) => !!s.people.family.partner && s.people.family.kids.length > 0);
      } catch {
        /* try the next */
      }
    }
    const raw = JSON.parse(JSON.stringify(g0)) as Record<string, unknown>;
    delete raw["jan"];
    const fam = (raw["people"] as { family: Record<string, unknown> }).family;
    delete fam["bond"];
    delete fam["job"];
    delete fam["born"];
    const g = loadGame(JSON.stringify(raw));
    expect(g).not.toBeNull();
    expect(g?.jan).toBeNull();
    expect(g?.people.family.bond).toBe(70);
    expect(g?.people.family.job).toBeTruthy();
    expect(g?.people.family.born.length).toBe(g?.people.family.kids.length);
    expect(playOn(g as Game, 2).phase).toBe("report");
  }, 60_000);
});
