import { describe, expect, it } from "vitest";
import { seeded } from "@/game/core";
import { currentCard, loadGame } from "@/game/engine";
import { MOMENTS } from "@/game/moments";
import { JANUARY_CARDS } from "@/game/arcs";
import {
  RECALL,
  SPACING,
  VERSIONS,
  lastTime,
  noteLastTime,
  recallLine,
  tooSoon,
  stampDealt,
  versioned,
} from "@/game/versions";
import type { CardDef, Game } from "@/game/types";
import cutSave from "./fixtures/journal-cut-save.json";
import { playCareer, playOn } from "./sim";

const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];

/** Everything one bot career is shown, in order. */
function watch(seed: number) {
  const shown: { id: string; v: string; season: number; body: string; year: number }[] = [];
  const outs: string[] = [];
  let last = "";
  const end = playCareer(seed, "smart", 99, undefined, seed % 5 === 0 ? "northwest" : "open", undefined, (g) => {
    const c = g.phase === "cards" ? currentCard(g) : null;
    if (!c) return;
    const key = `${g.seasonNo}:${g.cardMode}:${g.cardIndex}:${c.id}:${g.outcome ? 1 : 0}`;
    if (key === last) return;
    last = key;
    if (g.outcome) outs.push(g.outcome.text.replace(/\d+/g, "#"));
    else shown.push({ id: c.id, v: c.v ?? "a", season: g.seasonNo, body: c.body, year: g.year });
  });
  return { shown, outs, end };
}
const CAREERS = Array.from({ length: 24 }, (_, i) => watch(i + 1));
const midCareer = (): Game => {
  let got: Game | null = null;
  playCareer(3, "smart", 99, undefined, "open", undefined, (g) => {
    if (!got && g.seasonNo === 6 && g.phase === "cards") got = structuredClone(g);
  });
  if (!got) throw new Error("no sixth season");
  return got;
};
const def = (id: string): CardDef => {
  const d = [...MOMENTS, ...JANUARY_CARDS].find((x) => x.id === id);
  if (!d) throw new Error(id);
  return d;
};

describe("versions of a card", () => {
  it("gives every one of the most repeated cards at least four different situations", () => {
    const named = [
      "euro_ko_second", "contract_year", "final_day", "jan_rumour_rival", "jan_new_face",
      "jan_mate_sold", "jan_quiet_settled", "euro_q", "derby", "po_semi", "slump_dropped",
      "new_shirt", "new_shirt_b", "new_shirt_c", "euro_night_home", "euro_night_away", "euro_night_last",
      "new_gaffer", "slump_sack", "m_pitch_invader",
      "bm_decider_1", "bm_decider_2", "bm_decider_3", "bm_playoff_1", "bm_playoff_2", "bm_playoff_3",
      "bm_derby_1", "bm_derby_2", "bm_derby_3",
    ];
    for (const id of named) {
      const vs = VERSIONS[id] ?? [];
      expect(vs.length + 1, id).toBeGreaterThanOrEqual(4);
      // Different situations, not the same sentences reworded: no two share a set-up or a choice.
      const labels = vs.flatMap((x) => x.choices.map((c) => c.label));
      expect(new Set(labels).size, id).toBe(labels.length);
      expect(new Set(vs.map((x) => x.body)).size, id).toBe(vs.length);
      for (const x of vs) expect(x.choices.length, `${id}~${x.v}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("never deals a version twice until every suitable version has been met", () => {
    const g = midCareer();
    for (const k of Object.keys(g.seen)) if (k.includes("jan_mate_sold")) delete g.seen[k];
    g.age = 32;
    g.role = "Starter";
    const d = def("jan_mate_sold");
    const suitable = 1 + (VERSIONS[d.id] ?? []).filter((x) => !x.when || x.when(g)).length;
    expect(suitable).toBeGreaterThanOrEqual(4);
    const got: string[] = [];
    for (let i = 0; i < suitable + 1; i++) {
      got.push(versioned(d, g).v ?? "a");
      g.seasonNo += 1;
    }
    expect(new Set(got.slice(0, suitable)).size).toBe(suitable);
    // When it has to come back, it is the one met longest ago.
    expect(got[suitable]).toBe(got[0]);
  });

  it("keeps the card's id, so the rules keyed on it still apply, and marks what it dealt", () => {
    const g = midCareer();
    const d = def("contract_year");
    const one = versioned(d, g);
    expect(one.id).toBe("contract_year");
    expect(g.seen[`contract_year~${one.v}`]).toBeGreaterThanOrEqual(1);
    // Chosen once: building the card again does not choose again.
    expect(versioned(one, g)).toBe(one);
  });

  it("deals only versions suitable for the player's position", () => {
    const g = midCareer();
    g.player.position = "GK";
    g.age = 33;
    const d: CardDef = { id: "bm_derby_1", title: "Derby", body: "An original keeper's story.", choices: def("derby").choices };
    const met = new Set<string>();
    for (let i = 0; i < 4; i++) {
      const got = versioned(d, g);
      met.add(got.v ?? "a");
      if (got.v !== "a") expect(got.v).toMatch(/^gk_/);
      g.seasonNo += 4;
    }
    expect(met.size).toBe(4);
  });

});

describe("spacing", () => {
  it("holds a card back for four seasons after it is dealt", () => {
    const g = midCareer();
    stampDealt(g, "some_card");
    expect(tooSoon(g, "some_card")).toBe(true);
    g.seasonNo += SPACING - 1;
    expect(tooSoon(g, "some_card")).toBe(true);
    g.seasonNo += 1;
    expect(tooSoon(g, "some_card")).toBe(false);
    expect(tooSoon(g, "never_dealt")).toBe(false);
  });

  it("keeps repeats under the targets across whole careers", () => {
    let cards = 0, repeats = 0, close = 0, outs = 0, outRepeats = 0;
    for (const { shown, outs: texts } of CAREERS) {
      const seen = new Map<string, number>();
      for (const c of shown) {
        const key = `${c.id}~${c.v}`;
        cards++;
        const was = seen.get(key);
        if (was !== undefined) {
          repeats++;
          if (was !== c.season && c.season - was < SPACING) close++;
        }
        seen.set(key, c.season);
      }
      const told = new Set<string>();
      for (const t of texts) {
        outs++;
        if (told.has(t)) outRepeats++;
        else told.add(t);
      }
    }
    // Targets: repeated cards under 20% (was about a third), repeated outcome text under 8%.
    expect(repeats / cards).toBeLessThan(0.2);
    expect(outRepeats / outs).toBeLessThan(0.08);
    // The same card inside four seasons is only ever one the season forced (was about 11%).
    expect(close / cards).toBeLessThan(0.03);
  });

  it("deals the same cards to the same seed, so a Daily Challenge is the same for everyone", () => {
    const again = watch(7);
    expect(again.shown.map((c) => `${c.id}~${c.v}`)).toEqual(CAREERS[6]?.shown.map((c) => `${c.id}~${c.v}`));
  });
});

describe("a card that comes back remembers last time", () => {
  it("says which final it is and how the last one went, from what was noted", () => {
    const g = midCareer();
    for (const k of Object.keys(g.notes)) if (k.startsWith("last:")) delete g.notes[k];
    delete g.seen["cup_final"];
    expect(recallLine(g, "cup_final", "Chester")).toBeNull();
    noteLastTime(g, "cup_final", false, "Chester");
    g.year += 2;
    expect(recallLine(g, "cup_final", "Chester")).toBe("Your second final. You lost the first one.");
    // Every kind of final is a final.
    expect(recallLine(g, "lcup_final", "Chester")).toBe("Your second final. You lost the first one.");
    const then = g.year;
    noteLastTime(g, "bm_final_1", true, "Chester");
    g.year += 3;
    expect(recallLine(g, "cup_final", "Wrexham")).toBe(`Your third final. You won the last one, at Chester in ${then}.`);
    expect(recallLine(g, "cup_final", "Chester")).toBe(`Your third final. You won the last one, in ${then}.`);
  });

  it("states no result for a card that is not won or lost, and none it does not know", () => {
    const g = midCareer();
    for (const k of Object.keys(g.notes)) if (k.startsWith("last:")) delete g.notes[k];
    for (const k of Object.keys(g.seen)) if (k.includes("contract_year")) delete g.seen[k];
    g.seen["contract_year"] = 1;
    noteLastTime(g, "contract_year", true, "Chester");
    const then = g.year;
    g.year += 1;
    expect(recallLine(g, "contract_year", "Chester")).toBe(`Your second contract year. The last was in ${then}.`);
    // A save from before this was kept has no note: nothing is claimed about a time it cannot vouch for.
    delete g.notes["last:contract_year"];
    g.seen["contract_year"] = 2;
    expect(lastTime(g, "contract_year")).toBeNull();
    expect(recallLine(g, "contract_year", "Chester")).toBeNull();
    // Nothing is said about a card that has no such memory.
    expect(recallLine(g, "podcast", "Chester")).toBeNull();
  });

  it("counts correctly through whole careers, and a stated result is the one that happened", () => {
    let lines = 0;
    for (const { shown } of CAREERS) {
      const n = new Map<string, number>();
      const when = new Map<string, number>();
      for (const c of shown) {
        const r = RECALL[c.id];
        if (!r) continue;
        const before = n.get(r.key) ?? 0;
        const m = /^Your (\w+) /.exec(c.body);
        // Two in one season (a league cup final, then the cup final): the second says nothing.
        const sameSeason = when.get(r.key) === c.season;
        when.set(r.key, c.season);
        if (sameSeason) {
          n.set(r.key, before + 1);
          continue;
        }
        if (before > 0 && before < 12) {
          expect(m?.[1], `${c.id}: ${c.body.slice(0, 80)}`).toBe(NTH[before + 1]);
          lines++;
        } else if (before === 0) expect(/^Your (second|third|fourth) /.test(c.body), c.body.slice(0, 80)).toBe(false);
        n.set(r.key, before + 1);
      }
    }
    expect(lines).toBeGreaterThan(100);
  });
});

describe("old saves", () => {
  it("loads a career saved before versions existed and plays it to the end", () => {
    const g = loadGame(JSON.stringify((cutSave as unknown as { save: Game }).save));
    expect(g).not.toBeNull();
    if (!g) return;
    const before = g.history.length;
    expect(Object.keys(g.seen).some((k) => k.includes("~") || k.startsWith("@"))).toBe(false);
    const met = new Set<string>();
    const end = playOn(g, seeded(99), "smart", 99, undefined, (s) => {
      const c = s.phase === "cards" ? currentCard(s) : null;
      if (c?.v) met.add(`${c.id}~${c.v}`);
    });
    expect(end.phase).toBe("legacy");
    expect(end.history.length).toBeGreaterThan(before);
    // The career it had already met counts as having met the original of each card.
    expect(met.size).toBeGreaterThan(3);
  });
});
