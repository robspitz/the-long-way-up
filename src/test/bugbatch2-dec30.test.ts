import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { judgeGoal, type GoalStats } from "@/game/arcs";
import { isAbroadNow, seeded } from "@/game/core";
import {
  careerSummary,
  currentCard,
  legacyTitle,
  next,
  shareText,
  yearAt,
} from "@/game/engine";
import { CONUNDRUMS, needsHome, pickConundrum } from "@/game/home";
import { localManager } from "@/game/managers";
import { buildEpilogue, epilogueKind, type EpilogueIn } from "@/game/phase3";
import { shownWage, worthLine } from "@/game/shop";
import type { Card, Game, SeasonGoal } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const words = (c: Card) =>
  [c.title, c.body, ...c.choices.flatMap((ch) => [ch.label, ch.win.text, ch.lose?.text ?? ""])].join(
    " ",
  );
const last = (n: string) => n.split(" ").pop() ?? n;

/** Mid-season states with a choice just made, and one whole career, shared by the tests below. */
const mids: Game[] = [];
const reports: Game[] = [];
const abroadBad: string[] = [];
const wageBad: string[] = [];
const ghostBad: string[] = [];
const ends: Game[] = [];
const FAR = /miners' welfare|drive to the ground|Sunday at your mum's|Your family will be there|in a lay-by/;
for (let s = 1; s <= 10; s++) {
  let mgr = "";
  let season = -1;
  const sacked: string[] = [];
  const end = playCareer(s * 17 + 3, s % 2 ? "smart" : "low", 99, undefined, "open", undefined, (g) => {
    if (g.phase === "report" && g.report) {
      if (reports.length < 400) reports.push(clone(g));
      if (shownWage(g) !== g.report.wageWas) wageBad.push(`season ${g.seasonNo}`);
    } else if (shownWage(g) !== g.wage) wageBad.push(`not the report, season ${g.seasonNo}`);
    if (g.phase !== "cards" || g.cardMode !== "season") return;
    if (g.seasonNo !== season) {
      season = g.seasonNo;
      sacked.length = 0;
      mgr = g.manager;
    }
    // A change of manager in mid-season, at the same club: the old one is out of the story.
    if (g.manager !== mgr) {
      if (mgr) sacked.push(mgr);
      mgr = g.manager;
    }
    const c = currentCard(g);
    if (!c) return;
    if (isAbroadNow(g) && FAR.test(words(c))) abroadBad.push(`${c.id}, season ${g.seasonNo}`);
    if (!["slump_sack", "new_manager"].includes(c.id) && !g.jan)
      for (const old of sacked)
        if (words(c).includes(old)) ghostBad.push(`${old} in ${c.id}, season ${g.seasonNo}`);
    if (
      g.outcome &&
      mids.length < 60 &&
      g.clubId &&
      !g.parentClubId &&
      g.fixtures.filter((m) => m.done).length >= 12 &&
      g.cards.length - g.cardIndex >= 4
    )
      mids.push(clone(g));
  });
  ends.push(end);
}

/** Forces a collapse on a mid-season state and plays on to the sacking. */
function sackNow(): { before: Game; after: Game } | null {
  for (const m of mids) {
    const g = clone(m);
    for (const f of g.fixtures) if (f.done) Object.assign(f, { gf: 0, ga: 3 });
    g.role = "Bench";
    delete g.flags["slump"];
    const tail = g.cards[g.cards.length - 1];
    if (!tail || tail.act) continue;
    tail.body = `${g.manager} has kicked a physio's bag across the room. ${tail.body}`;
    const after = next(g, seeded(11));
    if (currentCard(after)?.id === "slump_sack") return { before: g, after };
  }
  return null;
}

describe("a sacked manager is gone from every scene", () => {
  const hit = sackNow();
  it("can be sacked in mid-season", () => {
    expect(mids.length).toBeGreaterThan(5);
    expect(hit).not.toBeNull();
  });

  it("names him on the sacking card and in its heading, in proper sentences", () => {
    if (!hit) return;
    const old = hit.before.manager;
    const card = currentCard(hit.after) as Card;
    expect(card.stage).toContain(`${old} sacked`);
    expect(card.body).toContain(old);
    expect(card.body).toContain(hit.after.manager);
    expect(card.body).not.toMatch(/\{\w+\}/);
    for (const sentence of card.body.split(/(?<=[.!?])\s+/)) expect(sentence).toMatch(/^['"]?[A-Z]/);
  });

  it("hands the rest of the season's stories to the new man", () => {
    if (!hit) return;
    const old = hit.before.manager;
    const now = hit.after.manager;
    expect(now).not.toBe(old);
    const rest = hit.after.cards.slice(hit.after.cardIndex + 1);
    expect(rest.length).toBeGreaterThan(0);
    for (const c of rest) expect(words(c), c.id).not.toContain(old);
    expect(words(rest[rest.length - 1] as Card)).toContain(`${now} has kicked a physio's bag`);
  });

  it("gives the replacement a different surname and the real year he started", () => {
    if (!hit) return;
    const g = hit.after;
    expect(last(g.manager)).not.toBe(last(hit.before.manager));
    const played = g.fixtures.filter((m) => m.done).length;
    expect(g.people.manager.since).toBe(yearAt(g, played - 1));
    expect(g.notes["gaffers"]).toContain(hit.before.manager);
  });

  it("dates a spring appointment by the year the spring is in", () => {
    const g = clone(mids[0] as Game);
    const spring = g.fixtures.findIndex((f) => f.m >= 7);
    const autumn = g.fixtures.findIndex((f) => f.m <= 3);
    if (spring >= 0 && autumn >= 0 && yearAt(g, spring) !== yearAt(g, autumn)) {
      expect(yearAt(g, autumn)).toBe(g.year);
      expect(yearAt(g, spring)).toBe(g.year + 1);
    }
  });

  it("never appoints a man with the sacked manager's surname", () => {
    for (let s = 1; s <= 300; s++) {
      expect(last(localManager("RSA", seeded(s), "Mandla Mabuza"))).not.toBe("Mabuza");
      expect(last(localManager("ESP", seeded(s), ["Paco Ibarra", "Julio Quintana"]))).not.toMatch(
        /^(Ibarra|Quintana)$/,
      );
    }
  });

  it("across whole careers no card names a manager who left earlier that season", () => {
    expect(ghostBad).toEqual([]);
  });
});

describe("share cards point at the game", () => {
  it("every share image and share text says longwayup.robspitz.com", () => {
    for (const f of ["legacyImage.ts", "scrapImage.ts", "dailyImage.ts", "Phase3.tsx", "Screens.tsx", "Daily.tsx"]) {
      const src = readFileSync(`src/components/game/${f}`, "utf8");
      const urls = src.match(/(?:[\w-]+\.)*robspitz\.com/g) ?? [];
      for (const u of urls) expect(u, f).toBe("longwayup.robspitz.com");
    }
    const g = ends[0] as Game;
    expect(shareText(g)).toContain("https://longwayup.robspitz.com");
    expect(shareText(g)).not.toMatch(/https:\/\/robspitz\.com/);
  });
});

describe("home stories fit where he lives", () => {
  it("the family-occasion story, and its drive to the ground, needs him living at home", () => {
    const faith = CONUNDRUMS.find((d) => d.id === "c_faith");
    expect(faith).toBeDefined();
    if (faith) expect(needsHome(faith)).toBe(true);
  });

  it("a player living abroad is never offered a story that needs the family round the corner", () => {
    const away = [...mids, ...reports].filter((g) => g.clubId && isAbroadNow(g)).slice(0, 12);
    for (const g of away)
      for (let s = 1; s <= 40; s++) {
        const d = pickConundrum(g, seeded(s));
        if (d) expect(needsHome(d), d.id).toBe(false);
      }
  });

  it("across whole careers no card abroad sends him round to the family", () => {
    expect(abroadBad).toEqual([]);
  });
});

describe("the wage on screen waits for the season to finish", () => {
  it("shows the wage he played the last games on until the report is done", () => {
    expect(reports.length).toBeGreaterThan(20);
    expect(wageBad).toEqual([]);
  });

  it("a relegation clause is in the report and not in the bar above it", () => {
    const down = reports.filter((g) => g.report && g.report.wageTo < (g.report.wageWas ?? 0));
    for (const g of down) {
      expect(shownWage(g)).toBeGreaterThan(g.wage);
      expect(shownWage(g)).toBe(g.report?.wageWas);
    }
    const g = clone(reports[0] as Game);
    if (g.report) {
      g.report.wageWas = g.wage + 1000;
      expect(shownWage(g)).toBe(g.wage + 1000);
      // A report saved before this build has no such figure and shows the wage as it is.
      delete g.report.wageWas;
      expect(shownWage(g)).toBe(g.wage);
      g.phase = "hub";
      g.report.wageWas = 1;
      expect(shownWage(g)).toBe(g.wage);
    }
  });
});

describe("legacy honours are earned", () => {
  const short = (() => {
    const g = clone(ends[0] as Game);
    g.history = g.history.slice(0, 2).map((r, i) => ({ ...r, apps: i ? 25 : 30, trophies: [] }));
    g.trophies = [];
    g.maxFans = 95;
    g.meters.fans = 39;
    return g;
  })();

  it("no Cult Hero after 55 games with Fan Love 39", () => {
    expect(careerSummary(short).apps).toBe(55);
    for (const mode of ["open", "northwest"] as const) {
      const g = clone(short);
      g.player.mode = mode;
      expect(legacyTitle(g).title).not.toMatch(/Cult Hero|Local Hero/);
    }
  });

  it("every Cult Hero or Local Hero played 150 games and was still loved at the end", () => {
    for (const g of ends) {
      if (!/Cult Hero|Local Hero/.test(legacyTitle(g).title)) continue;
      expect(careerSummary(g).apps).toBeGreaterThanOrEqual(150);
      expect(g.meters.fans).toBeGreaterThanOrEqual(60);
    }
  });

  it("no shoebox of medals without a medal", () => {
    const g = clone(short);
    g.savings = 900;
    if (!/shoebox|carrier bag/.test(worthLine(g))) return;
    expect(worthLine(g)).not.toMatch(/medal/i);
    g.trophies = [{ year: 2030, name: "FA Cup" }];
    expect(worthLine(g)).toMatch(/medals are in a shoebox/);
  });
});

describe("the epilogue agrees with the life after football", () => {
  it("a television pundit is not a man nobody recognises", () => {
    const g = clone(ends[0] as Game);
    g.people.family.kids = [];
    g.people.family.partner = null;
    g.people.family.married = null;
    g.maxFans = 50;
    g.legacyPts = 0;
    const base: EpilogueIn = {
      title: "Journeyman",
      firstClub: g.history[0]?.clubId ?? g.clubId,
      firstSeasons: 2,
      mainClub: g.history[0]?.clubId ?? g.clubId,
      mainSeasons: 2,
      seasons: 3,
      apps: 55,
      goals: 4,
      peak: 60,
      majors: 0,
      trophies: 0,
      famous: 0,
      song: null,
      after: "pundit",
    };
    expect(epilogueKind(g, base)).toBe("forgotten");
    const tv = buildEpilogue(g, base, seeded(5)).paras.join(" ");
    expect(tv).not.toMatch(/Did you used to be someone/);
    expect(tv).toMatch(/off the telly/);
    const quiet = buildEpilogue(g, { ...base, after: "beach" }, seeded(5)).paras.join(" ");
    expect(quiet).toMatch(/Did you used to be someone/);
  });
});

describe("the season goal reads as a sentence", () => {
  it("the result never repeats 'you' after the label", () => {
    const stats: GoalStats = {
      apps: 30, goals: 5, assists: 3, cs: 4, rating: 6.9, ovr: 57, rivalOvr: 59, fans: 50, starter: true,
    };
    const kinds = ["apps", "goals", "assists", "cs", "rating", "fans", "rival", "keep"] as const;
    for (const kind of kinds) {
      const r = judgeGoal({ kind, target: 10 } as SeasonGoal, stats).result;
      expect(r, kind).not.toMatch(/^you\b/i);
    }
    expect(judgeGoal({ kind: "rival", target: 0 } as SeasonGoal, stats).result).toBe(
      "rated 57 to his 59",
    );
    for (const g of reports)
      if (g.report?.goal) expect(g.report.goal.result).not.toMatch(/^you\b/i);
  });
});
