import { describe, expect, it } from "vitest";
import { CLUBS } from "@/game/clubs";
import { clubInfo, myClub, seeded } from "@/game/core";
import { cupSide, currentCard } from "@/game/engine";
import { euroFoe } from "@/game/europe";
import { gkWords } from "@/game/keeper";
import { REAL_MANAGERS, realUntil } from "@/game/managers";
import { newAgent } from "@/game/people";
import { makeFixtures, scoreIn, stakeAt, stateIn } from "@/game/season";
import type { Card, Game } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const start = (() => {
  let first: Game | null = null;
  playCareer(3, "smart", 99, undefined, "open", undefined, (g) => {
    if (!first && g.phase === "hub") first = clone(g);
  });
  return first as unknown as Game;
})();
const at = (clubId: string) => {
  const g = clone(start);
  g.clubId = clubId;
  return g;
};

describe("one match, one state", () => {
  it("reads the score a story states, whichever side is ahead", () => {
    expect(stateIn("It's 0-1. There are seventy-eight minutes left.")).toEqual([0, 1]);
    expect(stateIn("1-0, twenty minutes left")).toEqual([1, 0]);
    expect(stateIn("Half-time, 2-0 down")).toEqual([0, 2]);
    expect(stateIn("Eighty-eight minutes gone, 1-1")).toEqual([1, 1]);
    expect(stateIn("The rain has not stopped since Tuesday.")).toBeNull();
  });

  it("the pill, the words, the clean sheets and the confetti agree across whole careers", () => {
    const bad: string[] = [];
    const stakes = ["sixpointer", "survival_day", "run_in", "bm_decider_1"];
    const adult = ["podcast", "team_bus", "bonus_row", "old_friend", "sponsor_offer"];
    for (let s = 1; s <= 40; s++) {
      let prev: Card | null = null;
      playCareer(s * 13 + 5, "smart", 99, undefined, "open", s % 2 ? "Israel" : undefined, (g) => {
        if (g.phase !== "cards") {
          prev = null;
          return;
        }
        const c = currentCard(g);
        if (!c) return;
        const f = c.fix !== undefined ? g.fixtures[c.fix] : undefined;
        if (g.outcome && prev?.id === c.id) {
          const o = g.outcome;
          const gk = g.player.position === "GK";
          const cs = o.deltas.some((d) => d.label === "Clean sheets");
          const fin = f?.done ? [f.gf, f.ga] : c.score;
          const sc = scoreIn(o.text);
          if (gk && cs && fin && (fin[1] ?? 0) > 0)
            bad.push(`clean sheet after conceding: ${c.id}`);
          if (gk && cs && !fin && sc && Math.min(sc[0], sc[1]) > 0)
            bad.push(`clean sheet in a cup tie with goals: ${c.id}`);
          if (o.big && o.success === false) bad.push(`confetti after it went wrong: ${c.id}`);
          if (o.big && f?.done && f.gf < f.ga) bad.push(`confetti after a defeat: ${c.id}`);
          return;
        }
        if (g.outcome) return;
        prev = c;
        if (g.age < 18 && adult.includes(c.id)) bad.push(`${c.id} at ${g.age}`);
        if (
          /Yom Kippur/.test(c.body) &&
          c.stage.startsWith("Home") &&
          !/September|October/.test(c.stage)
        )
          bad.push(`Yom Kippur in ${c.stage}`);
        if (g.cardMode !== "season" || c.kind !== "moment") return;
        if (f?.done && !c.act) bad.push(`story about a game already over: ${c.id}`);
        const stated = scoreIn(c.body);
        const pill = c.score;
        if (
          stated &&
          pill &&
          !(pill[0] === stated[0] && pill[1] === stated[1]) &&
          !(pill[0] === stated[1] && pill[1] === stated[0])
        )
          bad.push(`pill ${pill} against text ${stated}: ${c.id}`);
        if (pill && pill[1] > 0 && /clean sheet|without conceding/i.test(c.body))
          bad.push(`clean sheet story at ${pill}: ${c.id}`);
        if (stakes.includes(c.id)) {
          // South America has a dozen continental places; Europe about six.
          const st = stakeAt(g, c.fix ?? c.at ?? 0, ["BRA", "ARG", "URU"].includes(myClub(g).league.country) ? 12 : 6);
          if (!st) bad.push(`${c.id} with nothing riding on it`);
          if (st && (c.id === "sixpointer" || c.id === "survival_day") && st.kind !== "down")
            bad.push(`${c.id} for a side ${st.kind}`);
        }
      });
    }
    expect([...new Set(bad)]).toEqual([]);
  }, 600_000);

  it("only says a game decides something when the table agrees", () => {
    const g = at("stockport-county");
    makeFixtures(g, seeded(2));
    const n = g.fixtures.length;
    const size = clubInfo(g.clubMeta, g.clubId).league.size;
    g.fixtures.forEach((m) => {
      m.done = true;
      m.pos = Math.round(size / 2);
    });
    expect(stakeAt(g, n - 1)).toBeNull();
    g.fixtures.forEach((m) => (m.pos = size));
    expect(stakeAt(g, n - 1)?.kind).toBe("down");
    g.fixtures.forEach((m) => (m.pos = 1));
    expect(stakeAt(g, n - 1)?.kind).toBe("up");
  });
});

describe("keepers", () => {
  it("never see outfield habits of speech", () => {
    expect(gkWords("a better boot deal")).toBe("a better glove deal");
    expect(gkWords("Not for the goals, the letter says.")).toBe(
      "Not for the saves, the letter says.",
    );
    const RE =
      /boot deal|wear their boots|number 10 shirt|Not for the goals|come on at sixty-eight|One cross, one header|nutmeg a|kept the boots/i;
    const hits: string[] = [];
    for (let s = 1; s <= 60; s++)
      playCareer(s * 7 + 2, "smart", 99, undefined, "open", "Israel", (g) => {
        if (g.player.position !== "GK") return;
        const c = g.phase === "cards" ? currentCard(g) : null;
        const texts = c
          ? [
              c.title,
              c.body,
              ...c.choices.flatMap((x) => [x.label, x.win.text, x.lose?.text ?? ""]),
            ]
          : [g.report?.story ?? "", g.report?.intlText ?? ""];
        for (const t of texts)
          if (typeof t === "string" && RE.test(t)) hits.push(`${c?.id}: ${t.slice(0, 90)}`);
      });
    expect([...new Set(hits)]).toEqual([]);
  }, 600_000);
});

describe("opponents, giants and managers", () => {
  it("draws cup opponents from the country the cup is played in", () => {
    for (const id of ["toulouse", "real-madrid", "maccabi-tel-aviv", "celtic", "ajax"]) {
      const g = at(id);
      const land = clubInfo(g.clubMeta, id).league.country;
      for (let y = 0; y < 12; y++) {
        g.seasonNo = y;
        for (const small of [true, false]) {
          const name = cupSide(g, small);
          const known = CLUBS.find((c) => c.name === name);
          if (known) expect(clubInfo(g.clubMeta, known.id).league.country).toBe(land);
        }
      }
    }
  });

  it("sends small-league champions, not big names, to July qualifiers", () => {
    const g = at("maccabi-tel-aviv");
    for (let y = 0; y < 20; y++) {
      g.seasonNo = y;
      const foe = euroFoe(g, 3, true);
      expect(CLUBS.some((c) => c.name === foe)).toBe(false);
    }
  });

  it("a giant in a small pond starts the season as a favourite", () => {
    for (const id of ["celtic", "paris-saint-germain", "maccabi-tel-aviv"]) {
      const g = at(id);
      if (clubInfo(g.clubMeta, id).tier !== 1) continue;
      for (let s = 1; s < 8; s++) {
        makeFixtures(g, seeded(s));
        expect(g.strength).toBeLessThanOrEqual(0.12);
      }
    }
  });

  it("real managers are still in their jobs when a career reaches the top", () => {
    for (const id of Object.keys(REAL_MANAGERS))
      expect(realUntil(start, id)).toBeGreaterThanOrEqual(2029);
  });

  it("a sacked agent's first name never comes back", () => {
    const g = clone(start);
    const firsts = new Set([g.people.agent.name.split(" ")[0]]);
    const rng = seeded(11);
    for (let i = 0; i < 8; i++) {
      newAgent(g, rng);
      const f = g.people.agent.name.split(" ")[0];
      expect(firsts.has(f)).toBe(false);
      firsts.add(f);
    }
  });
});

describe("January, injuries and wages", () => {
  it("every season from seventeen has a January decision, never a bid the club refuses, and pay arrives through the year", () => {
    let seasons = 0;
    let jan = 0;
    let blocked = 0;
    let paidEarly = 0;
    let late = 0;
    for (let s = 1; s <= 25; s++) {
      let yr = -1;
      let had = false;
      let age = 0;
      let saved = 0;
      let rose = false;
      const close = () => {
        if (yr < 0 || age < 17) return;
        seasons++;
        if (had) jan++;
        if (rose) paidEarly++;
      };
      playCareer(s * 3 + 1, "smart", 99, undefined, "open", undefined, (g) => {
        if (g.year !== yr && g.phase === "cards" && g.cardMode === "season") {
          close();
          yr = g.year;
          age = g.age;
          had = !!g.parentClubId;
          saved = g.savings;
          rose = false;
        }
        if (g.phase === "cards" && g.cardMode === "season") {
          const c = currentCard(g);
          if (c?.id.startsWith("jan_")) had = true;
          if (g.cardIndex > 2 && g.savings > saved) rose = true;
          if (c?.kind === "injury" && g.outcome) {
            const left = g.fixtures.filter((m) => !m.done).length;
            const out = g.outcome.deltas.find((d) => d.label === "Out for");
            const n = Number(/\d+/.exec(out?.amount ?? "")?.[0] ?? 0);
            if (n > left + 2) late++;
          }
        }
        if (g.phase === "window" && g.jan) {
          had = true;
          blocked += g.offers.filter((o) => o.stance === "blocked").length;
        }
      });
      close();
    }
    expect(jan / seasons).toBeGreaterThan(0.93);
    expect(blocked).toBe(0);
    expect(late).toBe(0);
    expect(paidEarly / seasons).toBeGreaterThan(0.9);
  }, 600_000);
});
