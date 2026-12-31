import { describe, expect, it } from "vitest";
import { startCareer } from "@/game/challenges";
import { seeded } from "@/game/core";
import { acceptOffer, applyFx, buildCard, loadGame } from "@/game/engine";
import { EVENTS } from "@/game/events";
import { castOf, CONUNDRUMS, partnerView } from "@/game/home";
import { CURVEBALLS, FOLLOW_UPS, LIFE_EVENTS } from "@/game/life";
import { BOYFRIEND_NAMES, GIRLFRIEND_NAMES, isGay } from "@/game/partner";
import type { Card, CardDef, Game, PlayerSetup } from "@/game/types";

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

/** A career that has signed its first contract, so he has a club. */
function signed(seed: number): Game {
  const g = startCareer(setup, seed, null);
  return acceptOffer(g, g.offers[0]?.id ?? "", seeded(seed));
}

const words = (c: Card) =>
  [c.title, c.body, ...c.choices.flatMap((ch) => [ch.label, ch.win.text, ch.lose?.text ?? ""])].join(
    " ",
  );

function couple(seed: number, gay: boolean, wed = false): Game {
  const g = signed(seed);
  g.age = 27;
  g.year += 11;
  if (gay) applyFx(g, { flag: "out" }, seeded(seed));
  applyFx(g, { partner: "meet" }, seeded(seed));
  g.people.family.since = g.year - 4;
  if (wed) g.people.family.married = g.year - 1;
  return g;
}
const tell = (def: CardDef, g: Game) => words(buildCard(def, g, "event", "March", seeded(5), 50));
const ALL: CardDef[] = [...LIFE_EVENTS, ...CURVEBALLS, ...FOLLOW_UPS, ...CONUNDRUMS, ...EVENTS];
const byId = (id: string) => {
  const d = ALL.find((x) => x.id === id);
  if (!d) throw new Error(`no card ${id}`);
  return d;
};
/** Every story that mentions her; with a career, only the ones that career could be dealt. */
const about = (g?: Game) =>
  ALL.filter((d) => {
    const raw = JSON.stringify(d);
    return /\{partner\}|\{gf\}|\{pshe\}|\{pher\}/i.test(raw) && (!g || !d.when || d.when(g));
  });

describe("partner wording", () => {
  it("a new career's first partner is a girlfriend with a woman's name", () => {
    for (let s = 1; s <= 30; s++) {
      const g = startCareer(setup, s, null);
      expect(GIRLFRIEND_NAMES).toContain(g.people.family.crush);
      expect(isGay(g)).toBe(false);
    }
  });

  it("meeting somebody says a woman, she and her for a straight player", () => {
    const g = signed(3);
    g.age = 23;
    const t = tell(byId("meet_partner"), g);
    expect(t).toMatch(/a woman called/);
    expect(t).toMatch(/Ask for her number/);
    expect(t).toMatch(/\bShe (puts|laughs)/);
    expect(t).not.toMatch(/\b(him|boyfriend|a man called)\b/);
  });

  it("pregnancy and labour stories name the girlfriend or wife", () => {
    const g = couple(4, false);
    expect(tell(byId("baby"), g)).toMatch(/Your girlfriend \w+ tells you .* that she is pregnant/);
    const w = couple(4, false, true);
    expect(tell(byId("baby"), w)).toMatch(/Your wife \w+ tells you/);
    expect(tell(byId("baby_sixpointer"), w)).toMatch(/Your wife \w+ goes into labour/);
  });

  it("no story a straight player can get uses neutral or male words for her", () => {
    for (const wed of [false, true]) {
      const g = couple(6, false, wed);
      g.people.family.kids = ["Alfie"];
      g.people.family.born = [g.year - 3];
      const list = about().filter((d) => d.id !== "adoption");
      expect(list.length).toBeGreaterThanOrEqual(20);
      for (const d of list) {
        const t = tell(d, g);
        expect(t, d.id).not.toMatch(/\{\w+\}/);
        expect(t, d.id).not.toMatch(/\b[Yy]our partner\b|\bboyfriend\b|\bhusband\b/);
        const name = g.people.family.partner ?? "";
        // Nothing calls her "they" straight after her name.
        expect(t, d.id).not.toMatch(new RegExp(`${name}[^.]{0,40}\\b(they|their|them)\\b`));
      }
      const cast = castOf(g, CONUNDRUMS.find((c) => c.theme === "partner")!);
      expect(cast.who[0]?.role).toBe(wed ? "Your wife" : "Your girlfriend");
    }
  });

  it("source text keeps no gender-neutral partner wording", () => {
    for (const d of ALL) {
      const raw = JSON.stringify(d);
      expect(raw, d.id).not.toMatch(/[Yy]our partner|other half, (they|she)/);
      expect(raw, d.id).not.toMatch(/\{partner\}[^.{]{0,30}\b(they|they're|their|them)\b/);
    }
  });

  it("boyfriend, he and him only once the coming-out story has happened", () => {
    const g = signed(9);
    g.age = 24;
    const out = byId("coming_out");
    expect(out.when?.(g)).toBe(true);
    for (const flag of ["out", "out_private", "out_kept"]) {
      const h = JSON.parse(JSON.stringify(g)) as Game;
      applyFx(h, { flag }, seeded(1));
      expect(isGay(h)).toBe(true);
      expect(BOYFRIEND_NAMES).toContain(h.people.family.crush);
      const t = tell(byId("meet_partner"), h);
      expect(t).toMatch(/a man called/);
      expect(t).toMatch(/Ask for his number/);
      expect(t).not.toMatch(/\b(she|her|woman|girlfriend)\b/i);
    }
    const c = couple(9, true);
    expect(BOYFRIEND_NAMES).toContain(c.people.family.partner);
    expect(castOf(c, CONUNDRUMS.find((x) => x.theme === "partner")!).who[0]?.role).toBe(
      "Your boyfriend",
    );
    const m = couple(9, true, true);
    expect(castOf(m, CONUNDRUMS.find((x) => x.theme === "partner")!).who[0]?.role).toBe(
      "Your husband",
    );
    for (const d of about(m)) {
      const t = tell(d, m);
      expect(t, d.id).not.toMatch(/\b(girlfriend|wife \w+ (tells|goes)|pregnant|labour)\b/);
    }
    // No pregnancy for two men: the family grows through the adoption panel instead.
    expect(byId("baby").when?.(m)).toBe(false);
    expect(byId("baby_sixpointer").when?.(m)).toBe(false);
    expect(byId("adoption").when?.(m)).toBe(true);
    expect(byId("adoption").when?.(couple(9, false, true))).toBe(false);
    expect(tell(byId("adoption"), m)).toMatch(/your husband/);
  });

  it("coming-out stories are still in the game", () => {
    expect(byId("coming_out").choices.length).toBe(4);
    expect(byId("out_after")).toBeTruthy();
    expect(byId("c_out_letter")).toBeTruthy();
  });

  it("a split is followed by somebody of the same kind", () => {
    const g = couple(11, false);
    applyFx(g, { partner: "split" }, seeded(2));
    expect(GIRLFRIEND_NAMES).toContain(g.people.family.crush);
    const h = couple(11, true);
    applyFx(h, { partner: "split" }, seeded(2));
    expect(BOYFRIEND_NAMES).toContain(h.people.family.crush);
  });

  it("an old save with a neutral name loads, and she is his girlfriend", () => {
    const g = couple(13, false);
    g.people.family.partner = "Charlie";
    const back = loadGame(JSON.stringify(g));
    expect(back?.people.family.partner).toBe("Charlie");
    const t = tell(byId("baby"), back!);
    expect(t).toMatch(/Your girlfriend Charlie tells you/);
    const o = back!.offers[0];
    if (o) expect(partnerView(back!, o)?.line ?? "").not.toMatch(/\bthey\b/);
  });
});
