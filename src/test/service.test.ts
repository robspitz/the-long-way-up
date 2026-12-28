import { describe, expect, it } from "vitest";
import { seeded } from "@/game/core";
import { choose, currentCard } from "@/game/engine";
import { pickConundrum } from "@/game/home";
import {
  pickService,
  SERVICE_CARDS,
  SERVICE_ECHOES,
  SERVICE_FOLLOW,
  SERVICE_LANDS,
} from "@/game/service";
import type { Card, Game } from "@/game/types";
import { playCareer } from "./sim";

const SVC = (id: string) => id.startsWith("svc_") || id === "nat_crisis";
const textOf = (c: Card) =>
  [c.title, c.body, ...c.choices.flatMap((x) => [x.label, x.win.text, x.lose?.text ?? ""])].join(
    " ",
  );

/** Every service card seen across some careers for one nationality. */
function seen(nation: string, n: number, from = 1) {
  const cards: { card: Card; g: Game }[] = [];
  let careers = 0;
  let withOne = 0;
  for (let seed = from; seed < from + n; seed++) {
    let had = false;
    const ids = new Set<string>();
    playCareer(seed, "smart", 99, undefined, "open", nation, (s) => {
      const c = currentCard(s);
      if (s.phase !== "cards" || !c || s.outcome || !SVC(c.id)) return;
      const key = `${c.id}:${s.seasonNo}`;
      if (ids.has(key)) return;
      ids.add(key);
      had = true;
      cards.push({ card: c, g: s });
    });
    careers++;
    if (had) withOne++;
  }
  return { cards, share: withOne / careers };
}

describe("national service", () => {
  it("never reaches a player whose country sends no letter", () => {
    for (const nation of ["England", "Brazil", "France", "Ukraine", "USA"]) {
      const { cards } = seen(nation, 12);
      expect(
        cards.filter((c) => c.card.id.startsWith("svc_")).map((c) => c.card.id),
        nation,
      ).toEqual([]);
    }
    expect(SERVICE_LANDS["Ukraine"]).toBeUndefined();
  }, 120_000);

  it("is written plainly: no stray tokens, no named enemy, nobody made a hero", () => {
    const all = [...SERVICE_CARDS, ...SERVICE_FOLLOW, ...SERVICE_ECHOES];
    for (const d of all) {
      const raw = JSON.stringify(d);
      expect(raw, d.id).not.toMatch(/\bhero|glor|enemy|brave|proud to fight|victory|martyr/i);
      expect(d.choices.length, d.id).toBeGreaterThanOrEqual(2);
    }
    const { cards } = seen("South Korea", 14);
    expect(cards.length).toBeGreaterThan(5);
    for (const { card } of cards) expect(textOf(card), card.id).not.toMatch(/\{|\}|undefined|NaN/);
  }, 120_000);

  it("finds most Korean players before twenty-eight, once, and settles it", () => {
    const { cards, share } = seen("South Korea", 20, 40);
    expect(share).toBeGreaterThan(0.7);
    for (const { card, g } of cards.filter((c) => c.card.id.startsWith("svc_kor")))
      expect(g.age).toBeLessThanOrEqual(29);
    // Once it is served or exempt, the letter never comes again.
    for (let seed = 40; seed < 52; seed++) {
      let settledAt = 0;
      playCareer(seed, "smart", 99, undefined, "open", "South Korea", (s) => {
        const c = currentCard(s);
        const done = (s.flags["svc_served"] ?? 0) > 0 || (s.flags["svc_exempt"] ?? 0) > 0;
        if (done && !settledAt) settledAt = s.seasonNo;
        if (settledAt && s.seasonNo > settledAt && s.phase === "cards" && c)
          expect(c.id.startsWith("svc_kor"), `seed ${seed}`).toBe(false);
      });
    }
  }, 120_000);

  it("offers the medal route only in an Asian Games year", () => {
    const g0 = seen("South Korea", 6, 3).cards[0]?.g;
    expect(g0).toBeTruthy();
    const base = { ...(g0 as Game), flags: {}, age: 24, parentClubId: null, caps: 0 };
    expect(pickService({ ...base, year: 2030 }, () => 0)?.id).toBe("svc_kor_games");
    expect(pickService({ ...base, year: 2031 }, () => 0)?.id).toBe("svc_kor");
    expect(pickService({ ...base, year: 2031, age: 27 }, () => 0.99)?.id).toBe("svc_kor_last");
    expect(pickService({ ...base, flags: { svc_exempt: 2030 }, year: 2031 }, () => 0)).toBeNull();
  }, 60_000);

  it("reaches an Israeli playing in Israel, rarely one who is not, and reserve duty only after service", () => {
    const g0 = seen("South Korea", 6, 3).cards[0]?.g as Game;
    const isr: Game = JSON.parse(JSON.stringify(g0));
    isr.player.nation = "Israel";
    isr.flags = {};
    isr.age = 20;
    isr.parentClubId = null;
    const abroadId = isr.clubId;
    isr.clubId = "maccabi-tel-aviv";
    expect(pickService(isr, () => 0.5)?.id).toBe("svc_isr_home");
    isr.clubId = abroadId;
    expect(pickService(isr, () => 0.5)).toBeNull();
    expect(pickService(isr, () => 0.01)?.id).toBe("svc_isr_away");
    // Deferred while abroad: quiet until he signs for a club at home.
    isr.flags = { svc_deferred: isr.year - 1 };
    expect(pickService(isr, () => 0.01)?.id ?? "").not.toMatch(/^svc_isr/);
    isr.clubId = "maccabi-tel-aviv";
    expect(pickService(isr, () => 0.01)?.id).toBe("svc_isr_home");
    // Reserve duty is for people who served.
    isr.age = 29;
    isr.flags = {};
    expect(pickService({ ...isr, clubId: abroadId, age: 29 }, () => 0.01)?.id ?? "").not.toBe(
      "svc_reserve",
    );
    isr.flags = { svc_served: isr.year - 6 };
    expect(pickService(isr, () => 0.01)?.id).toBe("svc_reserve");
    isr.flags = { svc_served: isr.year - 6, svc_reserve: isr.year - 1 };
    expect(pickService(isr, () => 0.01)?.id ?? "").not.toBe("svc_reserve");
  }, 60_000);

  it("serving costs games, is remembered, and brings him back next summer; and the choice echoes", () => {
    const hit = seen("South Korea", 20, 40).cards.find((c) => c.card.id === "svc_kor_last");
    expect(hit).toBeTruthy();
    const g = hit?.g as Game;
    const i = hit?.card.choices.findIndex((c) => /ordinary way/.test(c.label)) ?? -1;
    expect(i).toBeGreaterThanOrEqual(0);
    const after = choose(g, i, seeded(3));
    expect(after.flags["svc_served"]).toBe(g.year);
    expect(after.work.missed).toBeGreaterThan(0.8);
    expect(after.queue).toContain("svc_back");
    expect(after.memories.some((m) => /military service/.test(m.text))).toBe(true);
    // Four years on, the lads he served with get in touch.
    const later = { ...after, year: after.year + 5, seen: {}, flags: { svc_served: after.year } };
    expect(pickConundrum(later, () => 0)?.id).toBe("c_svc_reunion");
    const dodged = { ...after, year: after.year + 5, seen: {}, flags: { svc_exempt: after.year } };
    expect(pickConundrum(dodged, () => 0)?.id).toBe("c_svc_asked");
  }, 120_000);

  it("stays rare for everyone else: the letter, and the bad week at home", () => {
    let letters = 0;
    let crises = 0;
    let n = 0;
    for (const nation of ["Greece", "Austria", "Norway", "Turkey"]) {
      const { cards } = seen(nation, 12);
      n += 12;
      letters += new Set(cards.filter((c) => c.card.id === "svc_generic").map((c) => c.g.seed))
        .size;
      crises += cards.filter((c) => c.card.id === "nat_crisis").length;
    }
    expect(letters / n).toBeLessThan(0.5);
    expect(letters).toBeGreaterThan(0);
    expect(crises / n).toBeLessThan(0.35);
  }, 120_000);
});
