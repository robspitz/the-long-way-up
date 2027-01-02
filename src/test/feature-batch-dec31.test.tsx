import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Game as GameShell } from "@/components/game/Game";
import { EpilogueScreen } from "@/components/game/Phase3";
import { startCareer } from "@/game/challenges";
import { CLUBS } from "@/game/clubs";
import { clubInfo, getClub, isRivalClub, rngFrom, seeded } from "@/game/core";
import { CUP_FOLLOW } from "@/game/cups";
import {
  JAN,
  SAVE_KEY,
  acceptOffer,
  afterReport,
  afterTournament,
  careerSummary,
  choose,
  chooseTraining,
  cupSide,
  currentCard,
  januaryWindow,
  leaveJanuary,
  newGame,
  next,
  openWindow,
  refuseSale,
  seeEpilogue,
  stay,
} from "@/game/engine";
import {
  HALL_KEY,
  addToHall,
  careerPath,
  hallEntry,
  hallRank,
  legacyScore,
  readHall,
  type HallEntry,
} from "@/game/hall";
import { historyLines } from "@/game/history";
import { isCaptain, loyaltySummer, nextLoyalty, renewalFloor, saleFactor } from "@/game/loyalty";
import { setManager } from "@/game/people";
import { ORIGINS, prologue } from "@/game/prologue";
import type { Game, Origin, PlayerSetup, SeasonRecord } from "@/game/types";
import { playCareer } from "./sim";

const setup: PlayerSetup = {
  name: "Test Player",
  nation: "England",
  position: "CM",
  foot: "Right",
  trait: "Engine",
  personality: "Professional",
  background: "Non-League Kid",
  mode: "open",
  pace: "quick",
};
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

/** A man who never leaves: signs every new deal his club offers and turns everybody else down. */
function stayer(seed: number, seasons: number, clubId: string, onSummer?: (g: Game) => void): Game {
  const r = rngFrom(seed);
  const rng = r.rng;
  let g = startCareer(setup, seed, null, clubId);
  for (let i = 0; i < 9000 && g.phase !== "legacy" && g.phase !== "after"; i++) {
    if (g.phase === "firstOffers") g = acceptOffer(g, g.offers[0]?.id ?? "", rng);
    else if (g.phase === "hub") {
      if (g.seasonNo >= seasons) break;
      onSummer?.(g);
      g = openWindow(g);
    } else if (g.phase === "window" && g.jan)
      g = g.offers.some((o) => o.forced && !o.gone) ? refuseSale(g, rng) : stay(g, rng);
    else if (g.phase === "window") {
      const deal = g.offers.find((o) => o.kind === "renewal" && !o.gone);
      if (deal) g = acceptOffer(g, deal.id, rng);
      else if (g.contractYears <= 0) break;
      else g = stay(g, rng);
    } else if (g.phase === "training") g = chooseTraining(g, "rest", rng);
    else if (g.phase === "cards") g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    else if (g.phase === "janNews") g = leaveJanuary(g);
    else if (g.phase === "report") g = afterReport(g, rng);
    else if (g.phase === "tournamentResult") g = afterTournament(g, rng);
    else break;
  }
  return g;
}

describe("1. the career path after the epilogue", () => {
  const rec = (x: Partial<SeasonRecord>): SeasonRecord => ({
    season: "2026/27",
    age: 16,
    clubId: "stockport-county",
    leagueName: "League One",
    loan: false,
    apps: 30,
    goals: 6,
    assists: 2,
    cs: null,
    rating: 6.9,
    ovr: 60,
    finish: "8th",
    trophies: [],
    ...x,
  });

  it("lists every season with club, months, league, age, games, goals and trophies", () => {
    const history = [
      rec({}),
      rec({
        season: "2027/28",
        age: 17,
        clubId: "altrincham",
        leagueName: "National League",
        loan: true,
        janFrom: "stockport-county",
        janApps: 12,
        janGoals: 3,
        janLeague: "League One",
        apps: 31,
        goals: 9,
      }),
      rec({ season: "2028/29", age: 18, apps: 40, goals: 11, trophies: ["League One title"] }),
    ];
    const rows = careerPath(history);
    // A split season is two lines, and the two add back up to the season.
    expect(rows.map((r) => r.clubId)).toEqual([
      "stockport-county",
      "stockport-county",
      "altrincham",
      "stockport-county",
    ]);
    expect(rows[1]).toMatchObject({ months: "Aug–Jan", league: "League One", apps: 12, goals: 3 });
    expect(rows[2]).toMatchObject({ months: "Jan–May", loan: true, apps: 19, goals: 6, age: 17 });
    expect(rows[3]?.trophies).toEqual(["League One title"]);
    expect(rows.length).toBe(history.flatMap(historyLines).length);
  });

  it("is on the epilogue screen of a finished career, one row per club spell", () => {
    const done = seeEpilogue(playCareer(4, "smart", 34), seeded(2));
    expect(done.epilogue).toBeTruthy();
    if (!done.epilogue) return;
    render(<EpilogueScreen g={done} ep={done.epilogue} onBack={() => {}} onNew={() => {}} />);
    const rows = within(screen.getByTestId("epilogue-path")).getAllByTestId("path-row");
    const path = careerPath(done.history);
    expect(rows.length).toBe(path.length);
    const first = path[0];
    expect(rows[0]?.textContent).toContain(getClub(first?.clubId ?? "").name);
    expect(rows[0]?.textContent).toContain(`Age ${first?.age}`);
    expect(rows[0]?.textContent).toContain(first?.league ?? "");
    expect(rows[0]?.textContent).toContain(`${first?.apps} games`);
  }, 120_000);
});

describe("2. the prologue", () => {
  const start = (origin?: Origin, extra: Partial<PlayerSetup> = {}) =>
    newGame({ ...setup, ...extra, ...(origin ? { origin } : {}) }, rngFrom(77).rng);

  it("the plain start is exactly the career it always was", () => {
    const strip = (g: Game) => ({
      ...g,
      offers: g.offers.map(({ id: _id, ...o }) => o),
      player: 0,
    });
    expect(strip(start("scouted"))).toEqual(strip(start()));
  });

  it("every other start changes how he begins", () => {
    const plain = start();
    const released = start("released", { background: "Big Academy" });
    const academy = start(undefined, { background: "Big Academy" });
    expect(released.meters.confidence).toBeLessThan(academy.meters.confidence);
    expect(released.offers.length).toBeGreaterThan(0);
    if (academy.offers.some((o) => clubInfo({}, o.clubId).league.base < 76))
      expect(released.offers.every((o) => clubInfo({}, o.clubId).league.base < 76)).toBe(true);

    const trial = start("trial");
    expect(trial.offers.length).toBeLessThanOrEqual(2);
    const signed = acceptOffer(trial, trial.offers[0]?.id ?? "", seeded(1));
    expect(signed.contractYears).toBe(1);
    expect(signed.news.join(" ")).toMatch(/trial/);

    const late = start("late");
    expect(late.potential).toBeCloseTo(plain.potential + 2, 5);
    expect(late.peakOvr).toBeLessThan(plain.peakOvr);

    const family = start("family");
    expect(family.meters.media).toBe(plain.meters.media + 10);
    expect(family.followers).toBe(plain.followers * 3);
  });

  it("tells a different opening for each start, and names the foot he chose", () => {
    const openings = ORIGINS.map((o) => prologue(start(o.id))[0]);
    expect(new Set(openings).size).toBe(ORIGINS.length);
    expect(prologue(start(undefined, { foot: "Left" })).join(" ")).toMatch(/Left-footed/);
    expect(prologue(start(undefined, { foot: "Right" })).join(" ")).toMatch(/Right-footed/);
    expect(prologue(start(undefined, { foot: "Both" })).join(" ")).toMatch(/Two-footed/);
    for (const o of ORIGINS) expect(prologue(start(o.id)).join(" ")).not.toMatch(/[{}]/);
  });
});

describe("3. a one-club career", () => {
  it("a man who stays is offered a better deal a year early, every time", () => {
    let asked = 0;
    stayer(16, 14, "stockport-county", (g) => {
      if (g.contractYears !== 1 || g.clubSeasons < 3 || g.role === "Bench" || g.parentClubId)
        return;
      asked++;
      const deal = g.offers.find((o) => o.kind === "renewal");
      expect(deal, `season ${g.seasonNo}`).toBeTruthy();
      if (g.age < 32) expect(deal?.wage ?? 0).toBeGreaterThanOrEqual(g.wage);
      expect(deal?.years ?? 0).toBeGreaterThanOrEqual(2);
    });
    expect(asked).toBeGreaterThan(0);
  }, 180_000);

  it("can be played from sixteen to a stand with his name on it, at one club", () => {
    const g = stayer(16, 16, "stockport-county");
    const s = careerSummary(g);
    expect(s.permClubs).toEqual(["stockport-county"]);
    expect(g.clubSeasons).toBeGreaterThanOrEqual(15);
    expect(g.flags["loy5"]).toBeTruthy();
    expect(g.flags["testimonial"]).toBeTruthy();
    expect(isCaptain(g)).toBe(true);
    expect(g.notes["stand"]).toBe("stockport-county");
    expect(g.memories.some((m) => /testimonial/.test(m.text))).toBe(true);
    expect(g.memories.some((m) => /club captain/.test(m.text))).toBe(true);
  }, 180_000);

  it("pays each reward once, and tells him what is next", () => {
    const base = copy(stayer(11, 3, "stockport-county"));
    const g: Game = { ...base, clubSeasons: 10, wage: 1000, savings: 0, role: "Starter" };
    g.meters.trust = 60;
    const news = loyaltySummer(g);
    expect(news.join(" ")).toMatch(/loyalty bonus/);
    expect(news.join(" ")).toMatch(/testimonial/);
    expect(news.join(" ")).toMatch(/club captain/);
    expect(g.savings).toBe(1000 * 6 + 1000 * 12);
    expect(nextLoyalty(g)).toEqual({ seasons: 12, what: "a statue fund" });
    const saved = g.savings;
    expect(loyaltySummer(g).join(" ")).not.toMatch(/testimonial|loyalty bonus|club captain/);
    expect(g.savings).toBe(saved);
  }, 120_000);

  it("never runs out of new managers, however long he stays", () => {
    const g = copy(stayer(11, 3, "stockport-county"));
    delete g.notes["gaffers"];
    const rng = seeded(4);
    const names = [g.manager];
    for (let i = 0; i < 20; i++) {
      setManager(g, rng, g.year, true);
      expect(names, `after ${i} sackings`).not.toContain(g.manager);
      names.push(g.manager);
    }
  }, 120_000);

  it("makes renewals competitive and forced sales rare for a man who has stayed", () => {
    const base = copy(stayer(11, 3, "stockport-county"));
    const fresh: Game = { ...base, clubSeasons: 1, age: 24 };
    const loyal: Game = { ...base, clubSeasons: 8, age: 24 };
    expect(renewalFloor(fresh)).toBeLessThan(1);
    expect(renewalFloor(loyal)).toBeGreaterThan(1);
    expect(renewalFloor({ ...loyal, age: 34 })).toBeGreaterThan(
      renewalFloor({ ...fresh, age: 34 }),
    );
    expect(JAN.sold).toBeLessThanOrEqual(0.07);
    expect(saleFactor(fresh)).toBe(1);
    expect(saleFactor(loyal)).toBeLessThanOrEqual(0.2);
  }, 120_000);
});

describe("4. rival clubs", () => {
  const parked = (): Game => {
    let hit: Game | null = null;
    playCareer(8, "smart", 99, undefined, "open", "England", (s) => {
      if (
        !hit &&
        s.phase === "cards" &&
        s.cardMode === "season" &&
        !s.outcome &&
        s.age >= 21 &&
        !s.parentClubId &&
        s.cardIndex === 0 &&
        s.contractYears >= 2
      )
        hit = copy(s);
    });
    if (!hit) throw new Error("no season found");
    return hit;
  };

  it("a release clause never sells him to the rivals over his head", () => {
    const g0 = parked();
    g0.releaseClause = 5_000_000;
    // Somewhere with neighbours who would love to do it.
    const home = CLUBS.filter(
      (c) => clubInfo(g0.clubMeta, c.id).league.country === "ENG" && c.id !== g0.clubId,
    ).find((c) => CLUBS.filter((x) => isRivalClub(c.id, x.id)).length >= 2);
    expect(home).toBeTruthy();
    g0.clubId = home?.id ?? g0.clubId;
    for (let i = 0; i < 150; i++) {
      const w = januaryWindow(g0, seeded(300 + i), "sold");
      const o = w.offers.find((x) => x.forced);
      expect(o).toBeTruthy();
      expect(isRivalClub(g0.clubId, o?.clubId ?? "")).toBe(false);
    }
  }, 120_000);

  it("across whole careers, a rival's bid is always his own choice and never a forced sale", () => {
    let rivalBids = 0;
    for (let seed = 1; seed <= 24; seed++)
      playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
        if (g.phase !== "window") return;
        for (const o of g.offers) {
          if (o.forced) expect(isRivalClub(g.clubId, o.clubId), `seed ${seed}`).toBe(false);
          if (o.rival) {
            rivalBids++;
            expect(o.forced ?? false).toBe(false);
            expect(o.stance).not.toBe("clause");
            expect(isRivalClub(g.clubId, o.clubId)).toBe(true);
            expect(o.note ?? "").toMatch(/chose|choose/);
          }
        }
      });
    expect(rivalBids).toBeGreaterThan(0);
  }, 240_000);

  it("going to the rivals by choice is remembered by both ends", () => {
    const g0 = parked();
    const w = januaryWindow(g0, seeded(5), "bid");
    const o = copy(w.offers[0]);
    expect(o).toBeTruthy();
    if (!o) return;
    const foe = CLUBS.find((c) => isRivalClub(g0.clubId, c.id));
    // Not every club has an enemy: this one is given one, by moving him next door to it.
    const from = foe ? g0.clubId : "burnley";
    const to = foe ? foe.id : "blackburn-rovers";
    expect(isRivalClub(from, to)).toBe(true);
    const start: Game = {
      ...copy(w),
      clubId: from,
      offers: [{ ...o, clubId: to, kind: "free", fee: null }],
    };
    const before = start.legacyPts;
    let g = acceptOffer(start, o.id, seeded(9));
    for (let i = 0; i < 12 && g.cardMode === "deadline"; i++)
      g = g.outcome ? next(g, seeded(9)) : choose(g, 0, seeded(9));
    expect(g.clubId).toBe(to);
    expect(g.flags["judas"]).toBe(g.year);
    expect(g.legacyPts).toBe(before - 2);
    expect(g.memories.some((m) => /Crossed the divide/.test(m.text) && m.good === false)).toBe(
      true,
    );
  }, 120_000);
});

describe("5. the Hall of Fame", () => {
  const entry = (id: string, score: number): HallEntry => ({
    id,
    name: id,
    nation: "England",
    position: "CM",
    title: "Journeyman",
    score,
    peak: 70,
    apps: 300,
    goals: 40,
    cs: 0,
    caps: 0,
    seasons: 12,
    trophies: [],
    clubs: ["stockport-county"],
    firstClub: "stockport-county",
    lastClub: "stockport-county",
    from: 2026,
    to: 2038,
    age: 28,
    path: [],
  });

  it("keeps finished careers best first, one entry per career", () => {
    let list = addToHall([], entry("b", 500));
    list = addToHall(list, entry("a", 900));
    list = addToHall(list, entry("c", 100));
    expect(list.map((x) => x.id)).toEqual(["a", "b", "c"]);
    list = addToHall(list, entry("c", 1200));
    expect(list.map((x) => x.id)).toEqual(["c", "a", "b"]);
    expect(hallRank(list, "a")).toBe(2);
    expect(hallRank(list, "nobody")).toBe(0);
    expect(readHall(JSON.stringify(list))).toEqual(list);
    expect(readHall("not json")).toEqual([]);
    expect(readHall(JSON.stringify([{ id: 4 }, null]))).toEqual([]);
  });

  it("only a finished career goes in, with its road and a legacy score", () => {
    const live = stayer(11, 2, "stockport-county");
    expect(hallEntry(live)).toBeNull();
    const done = playCareer(4, "smart", 34);
    const e = hallEntry(done);
    expect(e).toBeTruthy();
    expect(e?.score).toBe(legacyScore(done));
    expect(e?.path.length).toBe(careerPath(done.history).length);
    expect(e?.title).toBe(done.ending?.title);
  }, 120_000);

  it("saves a finished career on the device, and keeps it when a second one finishes", async () => {
    const older = entry("old-timer", 1);
    window.localStorage.setItem(HALL_KEY, JSON.stringify([older]));
    const done = playCareer(4, "smart", 34);
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(done));
    render(<GameShell />);
    fireEvent.click(screen.getByText("Continue career"));
    await screen.findByTestId("hall-line");
    expect(screen.getByTestId("hall-line").textContent).toMatch(/Legacy score/);
    const kept = readHall(window.localStorage.getItem(HALL_KEY));
    expect(kept.map((x) => x.name).sort()).toEqual(["Test Player", "old-timer"]);
    fireEvent.click(within(screen.getByTestId("hall-line")).getByText("Open"));
    const rows = screen.getAllByTestId("hall-row");
    expect(rows.length).toBe(2);
    expect(screen.getByTestId("hall-place-1")).toBeTruthy();
    // The career just finished opens on its road.
    expect(within(screen.getByTestId("hall-detail")).getAllByTestId("path-row").length).toBe(
      careerPath(done.history).length,
    );
    for (const b of screen.getAllByTestId("hall-pick")) fireEvent.click(b);
    expect(screen.getByTestId("hall-compare").textContent).toMatch(/Legacy score/);
  }, 120_000);
});

describe("6. cup draws and the giant-killing run", () => {
  /** A small club's season, stopped at the card before its cup tie against a big one. */
  const atTie = (): Game => {
    let hit: Game | null = null;
    for (let seed = 1; seed <= 40 && !hit; seed++)
      playCareer(seed, "low", 99, undefined, "open", "England", (s) => {
        if (!hit && s.phase === "cards" && !s.outcome && currentCard(s)?.id === "cup_giant")
          hit = copy(s);
      });
    if (!hit) throw new Error("no cup tie found");
    return hit;
  };

  it("the draw comes before the tie, and names the club it then plays", () => {
    const g = atTie();
    const before = g.cards[g.cardIndex - 1];
    expect(before?.id).toBe("cupdraw_giant");
    expect(before?.stage).toMatch(/draw/);
    const giant = cupSide(g, false);
    expect(before?.body).toContain(giant);
    expect(currentCard(g)?.body).toContain(giant);
  }, 240_000);

  it("winning the tie leads to the next draw, the next round and the quarter-final", () => {
    const g0 = atTie();
    const ids: string[] = [];
    /** Takes the first choice until it comes off, trying the dice again each time. */
    const win = (s: Game): Game => {
      for (let i = 0; i < 400; i++) {
        const t = choose(s, 0, seeded(1000 + i));
        const c = currentCard(t);
        // A draw has nothing to win; a tie is won when the cup run moves on.
        if (c?.kind !== "moment" || t.work.cup > s.work.cup) return t;
      }
      throw new Error("could not win the tie");
    };
    let g = win(g0);
    for (let i = 0; i < 40 && g.phase === "cards"; i++) {
      if (g.outcome) g = next(g, seeded(i));
      const c = currentCard(g);
      if (!c || g.phase !== "cards") break;
      if (!c.id.startsWith("cup")) {
        g = choose(g, 0, seeded(i));
        continue;
      }
      ids.push(c.id);
      expect(c.body).not.toMatch(/[{}]/);
      g = win(g);
      if (c.id === "cupr_qf") break;
    }
    expect(ids).toEqual(["cupdraw_r2", "cupr_r2", "cupdraw_qf", "cupr_qf"]);
    expect(g.flags["giantkiller"]).toBeTruthy();
    expect(g.memories.some((m) => /cup semi-final/.test(m.text))).toBe(true);
    // Three different clubs on the way.
    expect(new Set([cupSide(g0, false), cupSide(g0, false, 1), cupSide(g0, false, 2)]).size).toBe(
      3,
    );
  }, 240_000);

  it("every card in the run is written for keepers and outfield players alike", () => {
    for (const d of CUP_FOLLOW)
      for (const c of d.choices) {
        const text = `${d.body} ${c.label} ${c.win[0]} ${c.lose?.[0] ?? ""}`;
        expect(text, d.id).not.toMatch(/you score|shoot from|nutmeg/i);
      }
  });
});
