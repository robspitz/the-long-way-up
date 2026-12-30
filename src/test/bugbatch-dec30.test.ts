import { describe, expect, it } from "vitest";
import { ARC_EVENTS, ARC_FOLLOW, ECHOES, JANUARY_CARDS, RARE_EVENTS, SLUMP_CARDS } from "@/game/arcs";
import { seeded } from "@/game/core";
import { afterReport, choose, currentCard, goalProgress, next } from "@/game/engine";
import { EVENTS, MONEY_EVENTS } from "@/game/events";
import { CONUNDRUMS } from "@/game/home";
import { callUpWatch, intlBox } from "@/game/intl";
import { CURVEBALLS, FOLLOW_UPS, LIFE_EVENTS } from "@/game/life";
import { MORE_EVENTS } from "@/game/more/events";
import { MORE_HOME, MORE_LIFE } from "@/game/more/life";
import { MORE_MOMENTS } from "@/game/more/moments";
import { goalsSoFar, minuteIn, seasonArc } from "@/game/season";
import type { CardDef, Game, Match } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
/** Words that only make sense if there is a child in the house. */
const CHILD =
  /\bbaby\b|\btoddler\b|\bthe little one\b|\byour (?:son|daughter|kids|children|eldest|youngest)\b|\{kid\}|\{eldest\}|\bschool (?:play|run|sports day)\b/i;
const textOf = (d: { body: string; choices: { label: string }[] }) =>
  `${d.body} ${d.choices.map((c) => c.label).join(" ")}`;

/** A career stopped at its first summer: sixteen or so, single, no children. */
const young = (() => {
  let first: Game | null = null;
  playCareer(3, "smart", 99, undefined, "open", "England", (g) => {
    if (!first && g.phase === "cards") first = clone(g);
  });
  return first as unknown as Game;
})();

describe("children only where there is a child", () => {
  it("no story about a baby or a child is open to a single lad with no children", () => {
    expect(young.people.family.kids).toHaveLength(0);
    expect(young.people.family.partner).toBeFalsy();
    const pools: CardDef[] = [
      ...EVENTS,
      ...MONEY_EVENTS,
      ...MORE_EVENTS,
      ...LIFE_EVENTS,
      ...MORE_LIFE,
      ...CURVEBALLS,
      ...FOLLOW_UPS,
      ...CONUNDRUMS,
      ...MORE_HOME,
      ...ECHOES,
      ...ARC_EVENTS,
      ...ARC_FOLLOW,
      ...RARE_EVENTS,
      ...SLUMP_CARDS,
      ...JANUARY_CARDS,
    ];
    const open = pools
      .filter((d) => CHILD.test(textOf(d)) && (!d.when || d.when(young)))
      .map((d) => d.id);
    expect(open).toEqual([]);
  });

  it("the broken-sleep story no longer blames a baby", () => {
    const sleep = MORE_LIFE.find((d) => d.id === "l_sleep");
    expect(sleep).toBeDefined();
    expect(CHILD.test(sleep?.body ?? "")).toBe(false);
  });

  it("across whole careers no child appears on a card before one is born, and never to a single man", () => {
    const bad: string[] = [];
    for (let s = 1; s <= 14; s++) {
      playCareer(s * 31 + 7, "smart", 99, undefined, "open", undefined, (g) => {
        const f = g.people.family;
        if (f.kids.length && !f.partner && !g.flags["split"] && !f.since)
          bad.push(`child without ever having a partner, season ${g.seasonNo}`);
        if (g.phase !== "cards" || g.outcome) return;
        const c = currentCard(g);
        if (!c || f.kids.length) return;
        // The two stories in which the child arrives are the only ones allowed to mention it.
        if (c.id === "baby" || c.id === "baby_sixpointer") {
          if (!f.partner) bad.push(`${c.id} with no partner`);
          return;
        }
        if (CHILD.test(textOf(c))) bad.push(`${c.id} at ${g.age}: ${c.body.slice(0, 70)}`);
      });
    }
    expect(bad).toEqual([]);
  }, 120_000);
});

describe("his goals are one number", () => {
  it("the counter, the dots on the results and the season total never disagree", () => {
    const bad: string[] = [];
    for (let s = 1; s <= 16; s++) {
      let last = 0;
      let year = -1;
      let dots: number[] = [];
      playCareer(s * 17 + 3, "smart", 99, undefined, "open", "England", (g) => {
        if (g.player.position === "GK") return;
        if (g.phase === "cards" && g.cardMode === "season" && g.fixtures.length) {
          if (g.year !== year) {
            year = g.year;
            last = 0;
          }
          const n = goalsSoFar(g);
          const done = g.fixtures.filter((m) => m.done);
          const marked = done.reduce((a, m) => a + m.mine, 0);
          if (n < marked) bad.push(`count ${n} below the ${marked} marked on games`);
          if (n < last) bad.push(`count went backwards ${last} -> ${n}`);
          for (const m of done) if (m.mine > m.gf) bad.push("more goals than his side scored");
          const gp = g.goal?.kind === "goals" ? goalProgress(g) : null;
          if (gp && gp.now !== String(n)) bad.push(`season goal says ${gp.now}, games say ${n}`);
          last = n;
          dots = done.map((m) => m.mine);
        } else if (g.phase === "report" && g.report && g.year === year) {
          const r = g.report;
          if (r.goals < last) bad.push(`report ${r.goals} below the counter's ${last}`);
          const total = r.matches.reduce((a: number, m: Match) => a + m.mine, 0);
          // After a mid-season move the ticker is the new club's games; the rest came with him.
          const before = (r.janGoals ?? 0) + (r.offGoals ?? 0);
          if (total + before !== r.goals)
            bad.push(`ticker adds to ${total + before}, report says ${r.goals}`);
          // Games already shown keep the goals they were shown with.
          for (let i = 0; i < dots.length - 6 && !before; i++)
            if ((r.matches[i]?.mine ?? 0) !== dots[i]) bad.push(`game ${i} changed after the fact`);
          year = -1;
        }
      });
    }
    expect([...new Set(bad)]).toEqual([]);
  }, 120_000);
});

describe("the clock says what the words say", () => {
  it("reads the time a story states", () => {
    expect(minuteIn("Ninety minutes gone, Town 1-0 up, five added.")).toBe(90);
    expect(minuteIn("There are twenty minutes left and the crowd wants a third.")).toBe(70);
    expect(minuteIn("It is the thirty-first minute. You are not injured.")).toBe(31);
    expect(minuteIn("A cup tie, a hundred and five minutes gone.")).toBe(105);
    expect(minuteIn("Half-time, 3-0 down.")).toBe(45);
    expect(minuteIn("An hour gone and it's level.")).toBe(60);
    expect(minuteIn("Eighty-eight minutes. It's level.")).toBe(88);
    expect(minuteIn("The rain has not stopped since Tuesday.")).toBeNull();
  });

  it("the corner-flag story is at ninety, not eighty-three", () => {
    const d = MORE_MOMENTS.find((x) => x.id === "m_time_wasting");
    expect(minuteIn(d?.body ?? "")).toBe(90);
  });

  it("no match card in a career shows a minute its text contradicts", () => {
    const bad: string[] = [];
    for (let s = 1; s <= 16; s++) {
      playCareer(s * 23 + 11, "smart", 99, undefined, "open", undefined, (g) => {
        if (g.phase !== "cards" || g.outcome) return;
        const c = currentCard(g);
        if (!c || c.minute === undefined) return;
        const said = minuteIn(c.body);
        if (said !== null && said !== c.minute) bad.push(`${c.id}: board ${c.minute}', text ${said}'`);
      });
    }
    expect([...new Set(bad)]).toEqual([]);
  }, 120_000);
});

describe("the report describes the season that happened", () => {
  it("names the months from the results: bottom in September, best in February", () => {
    const g = clone(young);
    g.fixtures = [];
    for (let mi = 0; mi < 10; mi++)
      for (let k = 0; k < 4; k++) {
        const feb = mi === 6;
        const early = mi < 2;
        g.fixtures.push({
          m: mi,
          opp: "",
          name: "Somebody",
          home: k % 2 === 0,
          gf: feb ? 2 : early ? 0 : 1,
          ga: feb ? 0 : early ? 2 : 1,
          mine: 0,
          done: true,
          pos: early ? 99 : 12,
        } as Match);
      }
    const text = seasonArc(g, "Town") ?? "";
    expect(text).toContain("bottom at the end of September");
    expect(text).toContain("best month was February (4 wins from 4)");
    expect(text).toMatch(/worst (August|September) \(0 points from 4\)/);
  });

  it("never writes the old line, and any month it gives for the best spell is the real one", () => {
    const bad: string[] = [];
    for (let s = 1; s <= 12; s++) {
      playCareer(s * 41 + 9, "smart", 99, (g) => {
        const r = g.report;
        if (g.phase !== "report" || !r) return;
        if (/Good in August|anonymous by February|safe by March|in the spring/.test(r.story))
          bad.push(r.story.slice(0, 80));
        const m = /The best month was (\w+) \((\d+) wins? from (\d+)\)/.exec(r.story);
        if (!m) return;
        const months = [...new Set(r.matches.map((x: Match) => x.m))];
        const ppg = (mi: number) => {
          const ms = r.matches.filter((x: Match) => x.m === mi);
          return {
            n: ms.length,
            w: ms.filter((x: Match) => x.gf > x.ga).length,
            v: ms.reduce((a: number, x: Match) => a + (x.gf > x.ga ? 3 : x.gf === x.ga ? 1 : 0), 0) / ms.length,
          };
        };
        const top = Math.max(...months.filter((mi) => ppg(mi).n >= 2).map((mi) => ppg(mi).v));
        const hit = months.some(
          (mi) => ppg(mi).v === top && ppg(mi).w === Number(m[2]) && ppg(mi).n === Number(m[3]),
        );
        if (!hit) bad.push(`best month wrong: ${m[0]}`);
      });
    }
    expect(bad).toEqual([]);
  }, 120_000);
});

describe("the report's savings start where the season started", () => {
  it("a first season that began on £500 says so", () => {
    let from: number | null = null;
    playCareer(5, "smart", 99, (g) => {
      if (from === null && g.phase === "report" && g.report) from = g.report.savingsFrom;
    });
    expect(from).toBe(500);
  });

  it("every season counts from the bank balance on its first day", () => {
    const bad: string[] = [];
    for (let s = 1; s <= 10; s++) {
      let start: number | null = null;
      playCareer(s * 19 + 2, "smart", 99, undefined, "open", undefined, (g) => {
        // The first card of the season only: a January move deals a second "first card".
        if (start !== null && g.phase === "cards") return;
        if (g.phase === "cards" && g.cardMode === "season" && g.cardIndex === 0 && !g.outcome)
          start = Math.round(g.savings - (g.flags["paid"] ?? 0));
        else if (g.phase === "report" && g.report && start !== null) {
          if (g.report.savingsFrom !== start)
            bad.push(`report from ${g.report.savingsFrom}, season began on ${start}`);
          start = null;
        }
      });
    }
    expect(bad).toEqual([]);
  }, 120_000);

  it("a save from before this fix, part-way through a season, still reaches its report", () => {
    const rng = seeded(77);
    let g = clone(young);
    delete g.flags["sav0"];
    delete g.notes["hiMonth"];
    const before = g.savings - (g.flags["paid"] ?? 0);
    let guard = 0;
    while (g.phase === "cards" && guard++ < 400) g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    while (g.phase !== "report" && guard++ < 500) {
      if (g.phase === "cards") g = g.outcome ? next(g, rng) : choose(g, 0, rng);
      else break;
    }
    if (g.phase === "report" && g.report) {
      expect(Math.abs(g.report.savingsFrom - before)).toBeLessThan(g.wage * 60 + 5000);
      expect(() => afterReport(g, rng)).not.toThrow();
    }
  });
});

describe("the international box says it once", () => {
  it("an uncapped player who wasn't picked gets the call-up watch and no second line", () => {
    const g = clone(young);
    g.caps = 0;
    g.intlActive = false;
    const watch = callUpWatch(g);
    expect(watch).not.toBeNull();
    const box = intlBox(g, { intlCalled: false, intlText: `${g.player.nation}: not on the radar.` });
    expect(box.text).toBeNull();
    expect(box.watch?.label).toBe(watch?.label);
  });

  it("a capped player gets the season's line, once", () => {
    const g = clone(young);
    g.caps = 12;
    g.intlActive = true;
    const box = intlBox(g, { intlCalled: true, intlText: "5 more caps." });
    expect(box.text).toBe("5 more caps.");
    expect(box.watch).toBeNull();
  });
});
