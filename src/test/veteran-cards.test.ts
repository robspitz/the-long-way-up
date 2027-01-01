import { describe, expect, it } from "vitest";
import { seeded } from "@/game/core";
import { currentCard, loadGame } from "@/game/engine";
import { EVENTS } from "@/game/events";
import { LIFE_EVENTS } from "@/game/life";
import { VETERAN_CARDS, VETERAN_EVENTS, VETERAN_LIFE } from "@/game/more/veteran";
import { SPACING } from "@/game/versions";
import type { CardDef, Game } from "@/game/types";
import cutSave from "./fixtures/journal-cut-save.json";
import { playCareer, playOn } from "./sim";

interface Shown {
  id: string;
  kind: string;
  season: number;
  age: number;
  text: string;
  pos: string;
  g: Game;
}
/** Everything one bot career is shown, in order. */
function watch(seed: number, nation?: string) {
  const shown: Shown[] = [];
  let last = "";
  const end = playCareer(seed, "smart", 99, undefined, "open", nation, (g) => {
    const c = g.phase === "cards" ? currentCard(g) : null;
    if (!c || g.outcome) return;
    const key = `${g.seasonNo}:${g.cardMode}:${g.cardIndex}:${c.id}`;
    if (key === last) return;
    last = key;
    const text = [c.title, c.body, ...c.choices.flatMap((x) => [x.label, x.win.text, x.lose?.text ?? ""])].join(" ");
    shown.push({ id: c.id, kind: c.kind, season: g.seasonNo, age: g.age, text, pos: g.player.position, g: c.id.startsWith("v_") ? structuredClone(g) : g });
  });
  return { shown, end };
}
const CAREERS = Array.from({ length: 16 }, (_, i) => watch(i + 1));
const VET = CAREERS.flatMap((c) => c.shown.filter((s) => s.id.startsWith("v_")));
const def = (id: string): CardDef => {
  const d = VETERAN_CARDS.find((x) => x.id === id);
  if (!d) throw new Error(id);
  return d;
};
/** A man of thirty-three, settled, at whatever club the bot career reached. */
const veteran = (): Game => {
  const s = VET.find((x) => x.age >= 31);
  if (!s) throw new Error("no veteran season");
  const g = structuredClone(s.g);
  g.age = 33;
  g.clubSeasons = 6;
  g.parentClubId = null;
  g.role = "Starter";
  g.meters.trust = 70;
  g.meters.fans = 70;
  g.meters.media = 70;
  return g;
};

describe("the forty late-career cards", () => {
  it("are forty different situations, each with a real choice", () => {
    expect(VETERAN_CARDS.length).toBe(40);
    expect(VETERAN_EVENTS.length + VETERAN_LIFE.length).toBe(40);
    expect(new Set(VETERAN_CARDS.map((d) => d.id)).size).toBe(40);
    expect(new Set(VETERAN_CARDS.map((d) => d.title)).size).toBe(40);
    expect(new Set(VETERAN_CARDS.map((d) => d.body)).size).toBe(40);
    const labels = VETERAN_CARDS.flatMap((d) => d.choices.map((c) => c.label));
    expect(new Set(labels).size).toBe(labels.length);
    const wins = VETERAN_CARDS.flatMap((d) => d.choices.map((c) => c.win[0]));
    expect(new Set(wins).size).toBe(wins.length);
    for (const d of VETERAN_CARDS) {
      expect(d.choices.length, d.id).toBe(3);
      // A choice that can fail says what failing looks like.
      for (const c of d.choices) expect(!!c.check, `${d.id}: ${c.label}`).toBe(!!c.lose);
    }
    for (const d of VETERAN_EVENTS) expect(EVENTS).toContain(d);
    for (const d of VETERAN_LIFE) expect(LIFE_EVENTS).toContain(d);
  });

  it("are for men of twenty-eight and over: none is open at twenty-seven, whatever else is true", () => {
    const g = veteran();
    g.age = 27;
    for (const d of VETERAN_CARDS) expect(d.when?.(g) ?? true, d.id).toBe(false);
    expect(VET.length).toBeGreaterThan(60);
    for (const s of VET) expect(s.age, s.id).toBeGreaterThanOrEqual(28);
    // Most of them turn up across a handful of careers, not the same few.
    expect(new Set(VET.map((s) => s.id)).size).toBeGreaterThanOrEqual(30);
  });

  it("leaves a career exactly as it was until he is twenty-eight", () => {
    const young = (seed: number) =>
      watch(seed)
        .shown.filter((s) => s.age < 28)
        .map((s) => `${s.season}:${s.id}`);
    const withCards = [3, 8].map(young);
    const held = [EVENTS, LIFE_EVENTS].map((pool) => {
      const mine = pool.filter((d) => d.id.startsWith("v_"));
      for (let i = pool.length - 1; i >= 0; i--) if (pool[i]?.id.startsWith("v_")) pool.splice(i, 1);
      return { pool, mine };
    });
    try {
      expect([3, 8].map(young)).toEqual(withCards);
    } finally {
      for (const { pool, mine } of held) pool.push(...mine);
    }
  });

  it("deals the same cards in the same order for the same seed", () => {
    const again = watch(5);
    expect(again.shown.map((s) => `${s.season}:${s.id}`)).toEqual(CAREERS[4]?.shown.map((s) => `${s.season}:${s.id}`));
  });

  it("never repeats one inside four seasons, and meets the unseen ones first", () => {
    for (const c of CAREERS) {
      const lastAt = new Map<string, number>();
      const met = new Set<string>();
      let repeats = 0;
      for (const s of c.shown.filter((x) => x.id.startsWith("v_"))) {
        const prev = lastAt.get(s.id);
        if (prev !== undefined) {
          repeats++;
          expect(s.season - prev, s.id).toBeGreaterThanOrEqual(SPACING);
        }
        lastAt.set(s.id, s.season);
        met.add(s.id);
      }
      // Nearly every showing in a career is a card it had not met.
      expect(repeats).toBeLessThanOrEqual(Math.max(1, Math.floor(met.size / 4)));
    }
  });

  it("keeps a Full season's football: two match moments are dealt beside the new story", () => {
    let seasons = 0;
    for (const seed of [2, 4, 10, 13, 14, 15]) {
      // Every card the season holds, first half and second: a January window splits the hand in two.
      const dealt = new Map<number, Map<string, string>>();
      const swapped = new Set<number>();
      playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
        if (g.phase !== "cards" || g.cardMode !== "season") return;
        const all = dealt.get(g.seasonNo) ?? new Map<string, string>();
        dealt.set(g.seasonNo, all);
        for (const c of [...g.cards, ...(g.jan?.cards ?? [])]) {
          all.set(`${c.id}@${c.at}`, c.kind);
          if (c.id.startsWith("v_") && c.at === Math.round(0.78 * g.fixtures.length)) swapped.add(g.seasonNo);
        }
      });
      for (const [season, all] of dealt) {
        const ids = [...all.keys()];
        const vets = new Set(ids.filter((k) => k.startsWith("v_")).map((k) => k.split("@")[0]));
        if (!vets.size) continue;
        seasons++;
        expect(vets.size).toBeLessThanOrEqual(3);
        // One story in place of one repeated moment, and only from a full hand of three.
        const moments = new Set(ids.filter((k) => all.get(k) === "moment").map((k) => k.split("@")[0])).size;
        if (swapped.has(season) && !ids.some((k) => k.startsWith("jan_"))) expect(moments, `seed ${seed} season ${season}`).toBeGreaterThanOrEqual(2);
      }
    }
    expect(seasons).toBeGreaterThan(20);
  });
});

describe("no contradictions", () => {
  it("fills every name, and never writes a literal mum, dad or partner", () => {
    for (const s of VET) {
      expect(s.text, s.id).not.toMatch(/[{}]|undefined|NaN/);
    }
    for (const d of VETERAN_CARDS) {
      const raw = [d.body, ...d.choices.flatMap((c) => [c.label, c.win[0], c.lose?.[0] ?? ""])].join(" ");
      // Whoever raised him is {parent}; whoever he lives with is {gf}.
      expect(raw, d.id).not.toMatch(/\byour (mum|dad|wife|girlfriend|husband|boyfriend)\b/i);
      // No month, no score and no league position is stated that the season could contradict.
      expect(raw, d.id).not.toMatch(/\b(January|February|April|May|June|July|August|September|October|November|December)\b/);
      expect(raw, d.id).not.toMatch(/\b\d-\d\b|top of the (league|table)|bottom of the (league|table)|promotion|relegat/i);
      expect(raw, d.id).not.toMatch(/\{club\} (win|lose|draw)|you score\b/i);
    }
  });

  it("gives keepers only what a keeper could be in, and outfield players no gloves", () => {
    for (const id of ["v_graph", "v_poster", "v_bibs", "v_yard", "v_high_line"]) expect(def(id).pos, id).not.toContain("GK");
    expect(def("v_gk_coach").pos).toEqual(["GK"]);
    for (const s of VET) {
      const d = def(s.id);
      if (d.pos) expect(d.pos, `${s.id} for a ${s.pos}`).toContain(s.pos as never);
    }
  });

  it("reads the family, the club and the career from the save", () => {
    const g = veteran();
    const f = g.people.family;
    f.partner = null;
    expect(def("v_brochure").when?.(g)).toBe(false);
    f.kids = [];
    f.born = [];
    expect(def("v_school_gate").when?.(g)).toBe(false);
    expect(def("v_linesman").when?.(g)).toBe(false);
    f.kids = ["Ava"];
    f.born = [g.year - 8];
    expect(def("v_school_gate").when?.(g)).toBe(true);
    expect(def("v_linesman").when?.(g)).toBe(true);
    f.born = [g.year - 2];
    expect(def("v_school_gate").when?.(g)).toBe(false);

    g.people.rival.retired = false;
    expect(def("v_rival_radio").when?.(g)).toBe(false);
    g.people.rival.retired = true;
    expect(def("v_rival_radio").when?.(g)).toBe(true);

    g.trophies = [];
    expect(def("v_carrier_bag").when?.(g)).toBe(false);
    g.trophies = [{ year: g.year - 3, name: "League" }, { year: g.year - 1, name: "Cup" }];
    expect(def("v_carrier_bag").when?.(g)).toBe(true);

    // Nobody has a seat on the coach, a column or a pie at a club he joined this summer.
    g.clubSeasons = 0;
    for (const id of ["v_your_seat", "v_kit_cupboard", "v_pie", "v_column", "v_replica", "v_fines"])
      expect(def(id).when?.(g), id).toBe(false);
    g.clubSeasons = 6;
    g.role = "Bench";
    expect(def("v_graph").when?.(g)).toBe(false);
    g.meters.trust = 30;
    expect(def("v_fines").when?.(g)).toBe(false);
  });

  it("keeps a night with a glass in it from a player whose faith keeps him from one", () => {
    const g = veteran();
    g.player.nation = "Algeria";
    for (const id of ["v_table_sixteen", "v_raffle", "v_stag", "v_half_nine"]) expect(def(id).when?.(g), id).toBe(false);
  });
});

describe("old saves", () => {
  it("loads a career saved before these cards existed, and deals them from twenty-eight", () => {
    const g = loadGame(JSON.stringify((cutSave as unknown as { save: Game }).save));
    expect(g).not.toBeNull();
    if (!g) return;
    expect(Object.keys(g.seen).some((k) => k.startsWith("v_"))).toBe(false);
    const met: { id: string; age: number }[] = [];
    let last = "";
    const end = playOn(g, seeded(41), "smart", 99, undefined, (s) => {
      const c = s.phase === "cards" ? currentCard(s) : null;
      if (!c || !c.id.startsWith("v_") || last === `${s.seasonNo}:${c.id}`) return;
      last = `${s.seasonNo}:${c.id}`;
      met.push({ id: c.id, age: s.age });
    });
    expect(end.phase).toBe("legacy");
    for (const m of met) expect(m.age, m.id).toBeGreaterThanOrEqual(28);
    if (end.age >= 32) expect(met.length).toBeGreaterThan(0);
  });
});
