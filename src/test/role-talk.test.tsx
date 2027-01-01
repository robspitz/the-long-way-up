import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OffersScreen } from "@/components/game/Screens";
import { startCareer } from "@/game/challenges";
import { CLUBS } from "@/game/clubs";
import { seeded } from "@/game/core";
import { loadGame } from "@/game/engine";
import { answerCounter, negotiateRole, roleAsks, roleChance } from "@/game/roletalk";
import type { Game, Offer, PlayerSetup, Role } from "@/game/types";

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
const other = (() => {
  const c = CLUBS.find((x) => x.name === "Olympiacos");
  if (!c) throw new Error("fixture club missing");
  return c.id;
})();

function offer(id: string, clubId: string, kind: Offer["kind"], role: Role): Offer {
  return {
    id,
    clubId,
    kind,
    role,
    wage: 10_000,
    years: 3,
    reason: "They like you.",
    stance: kind === "transfer" ? "open" : "free",
    clause: null,
    fee: kind === "transfer" ? 1_000_000 : null,
  };
}
function world(role: Role = "Rotation"): Game {
  const g = startCareer(setup, 7, null, "paok");
  g.phase = "window";
  g.clubId = "paok";
  g.age = 25;
  g.role = "Starter";
  g.wage = 9_000;
  g.contractYears = 2;
  g.lastRating = 7;
  g.offers = [offer("renewal", "paok", "renewal", role), offer("o", other, "transfer", role)];
  return g;
}
const get = (g: Game, id = "o") => {
  const o = g.offers.find((x) => x.id === id);
  if (!o) throw new Error("offer missing");
  return o;
};

afterEach(() => cleanup());

describe("squad role negotiation", () => {
  it("lets each role ask only for the roles above it", () => {
    expect(roleAsks(offer("a", other, "transfer", "Bench"))).toEqual(["Rotation", "Starter"]);
    expect(roleAsks(offer("a", other, "transfer", "Rotation"))).toEqual(["Starter"]);
    expect(roleAsks(offer("a", other, "transfer", "Starter"))).toEqual(["Star"]);
    expect(roleAsks(offer("a", other, "transfer", "Star"))).toEqual([]);
  });

  it("weighs form, age, rating, club level and contract length", () => {
    const g = world();
    const o = get(g);
    const base = roleChance(g, o, "Starter");
    expect(roleChance({ ...g, lastRating: 7.8 }, o, "Starter")).toBeGreaterThan(base);
    expect(roleChance({ ...g, lastRating: 6.2 }, o, "Starter")).toBeLessThan(base);
    expect(roleChance({ ...g, age: 35 }, o, "Starter")).toBeLessThan(base);
    expect(roleChance({ ...g, age: 17 }, o, "Starter")).toBeLessThan(base);
    expect(roleChance({ ...g, attrs: g.attrs.map((a) => a + 6) }, o, "Starter")).toBeGreaterThan(
      base,
    );
    expect(roleChance(g, { ...o, years: 5 }, "Starter")).toBeGreaterThan(base);
    expect(roleChance(g, { ...o, years: 1 }, "Starter")).toBeLessThan(base);
    const big = CLUBS.find((c) => c.name === "Real Madrid");
    if (!big) throw new Error("fixture club missing");
    expect(roleChance(g, { ...o, clubId: big.id }, "Starter")).toBeLessThan(base);
    const bench = { ...o, role: "Bench" as Role };
    expect(roleChance(g, bench, "Starter")).toBeLessThan(roleChance(g, bench, "Rotation"));
    expect(roleChance(g, { ...o, rolePush: 1 }, "Starter")).toBeLessThan(base);
  });

  it("produces every outcome, and only the ones allowed", () => {
    const seen = { yes: 0, up: 0, wage: 0, no: 0, gone: 0 };
    for (let s = 1; s <= 600; s++) {
      const rng = seeded(s);
      const g0 = world();
      let g = negotiateRole(g0, "o", "Starter", rng);
      let o = get(g);
      // The first push never loses the offer.
      expect(o.gone).toBeFalsy();
      expect(o.rolePush).toBe(1);
      if (o.counter) {
        if (o.counter.role === "Starter") {
          seen.up++;
          expect(o.counter.wage).toBeLessThan(o.wage);
        } else {
          seen.wage++;
          expect(o.counter.role).toBe("Rotation");
          expect(o.counter.wage).toBeGreaterThan(o.wage);
        }
        // Nothing changes until he answers, and he cannot push while it is on the table.
        expect(o.role).toBe("Rotation");
        expect(o.wage).toBe(10_000);
        expect(roleAsks(o)).toEqual([]);
        const left = get(answerCounter(g, "o", false));
        expect([left.role, left.wage, left.counter]).toEqual(["Rotation", 10_000, undefined]);
        const want = o.counter;
        g = answerCounter(g, "o", true);
        o = get(g);
        expect([o.role, o.wage, o.counter]).toEqual([want.role, want.wage, undefined]);
      } else if (o.role === "Starter") {
        seen.yes++;
        expect(o.wage).toBe(10_000);
      } else {
        seen.no++;
        expect([o.role, o.wage]).toEqual(["Rotation", 10_000]);
      }
      // A second push is the last, and is the only one that can lose the offer.
      const next = roleAsks(o)[0];
      if (next) {
        g = negotiateRole(g, "o", next, rng);
        o = get(g);
        if (o.gone) seen.gone++;
        expect(o.rolePush).toBe(2);
        expect(roleAsks(o)).toEqual([]);
        const again = negotiateRole(g, "o", "Star", rng);
        expect(get(again)).toEqual(o);
      }
    }
    for (const n of Object.values(seen)) expect(n).toBeGreaterThan(0);
    // Withdrawal is rare.
    expect(seen.gone).toBeLessThan(600 * 0.15);
  });

  it("never withdraws a man's only way out, and refuses roles that are not on the list", () => {
    for (let s = 1; s <= 300; s++) {
      const rng = seeded(s);
      let g = world();
      g.contractYears = 0;
      g.offers = [offer("o", other, "free", "Bench")];
      expect(get(negotiateRole(g, "o", "Star", rng)).rolePush).toBeUndefined();
      g = negotiateRole(g, "o", "Starter", rng);
      if (get(g).counter) g = answerCounter(g, "o", false);
      const next = roleAsks(get(g))[0];
      if (next) g = negotiateRole(g, "o", next, rng);
      expect(get(g).gone).toBeFalsy();
    }
  });

  it("works on a renewal and leaves a wage haggle available", () => {
    let hits = 0;
    for (let s = 1; s <= 100; s++) {
      const g = negotiateRole(world(), "renewal", "Starter", seeded(s));
      const o = get(g, "renewal");
      expect(o.haggled).toBeFalsy();
      if (o.role === "Starter") hits++;
    }
    expect(hits).toBeGreaterThan(10);
  });

  it("an old save with offers that never heard of role talks still loads", () => {
    const g = world();
    const back = loadGame(JSON.stringify(g));
    expect(back?.offers.length).toBe(2);
    expect(roleAsks(get(back as Game))).toEqual(["Starter"]);
  });

  it("shows the role talks in the offer detail and in the renewal section", () => {
    const g = world("Bench");
    const onRole = vi.fn();
    render(
      <OffersScreen
        g={g}
        onAccept={vi.fn()}
        onStay={vi.fn()}
        onRefuse={vi.fn()}
        onHaggle={vi.fn()}
        onRole={onRole}
        onRetire={vi.fn()}
      />,
    );
    // Renewal section, inside the Stay card, once its envelope is opened.
    fireEvent.click(screen.getByTestId("renewal-envelope"));
    const renew = screen.getByTestId("renewal-section");
    expect(renew).toHaveTextContent("Offered: Bench");
    expect(renew).toHaveTextContent(/Ask for Rotation · \d+%/);
    expect(renew).toHaveTextContent(/Ask for Starter · \d+%/);
    expect(renew).not.toHaveTextContent("Ask for Star ·");
    // The other offer opens to the same controls.
    const head = screen.getByTestId("offer-head");
    if (head.getAttribute("aria-expanded") !== "true") fireEvent.click(head);
    const asks = screen.getAllByTestId("role-ask-Starter");
    expect(asks).toHaveLength(2);
    const last = asks[1];
    if (!last) throw new Error("no button");
    fireEvent.click(last);
    expect(onRole).toHaveBeenCalledWith(expect.objectContaining({ id: "o" }), { ask: "Starter" });
  });

  it("shows a counter with take and keep buttons, and the second-push warning", () => {
    const g = world();
    get(g, "renewal").counter = { role: "Starter", wage: 8_500 };
    get(g, "renewal").rolePush = 1;
    get(g).rolePush = 1;
    const onRole = vi.fn();
    render(
      <OffersScreen
        g={g}
        onAccept={vi.fn()}
        onStay={vi.fn()}
        onRefuse={vi.fn()}
        onHaggle={vi.fn()}
        onRole={onRole}
        onRetire={vi.fn()}
      />,
    );
    // Talks are under way on the renewal, so its letter is already open: no envelope to tap.
    expect(screen.queryByTestId("renewal-envelope")).not.toBeInTheDocument();
    const counter = screen.getByTestId("role-counter");
    expect(counter).toHaveTextContent("Starter, £8.5k a week");
    fireEvent.click(screen.getByRole("button", { name: "Take the counter" }));
    expect(onRole).toHaveBeenCalledWith(expect.objectContaining({ id: "renewal" }), { take: true });
    fireEvent.click(screen.getByRole("button", { name: "Keep the original" }));
    expect(onRole).toHaveBeenLastCalledWith(expect.anything(), { take: false });
    const head = screen.getByTestId("offer-head");
    if (head.getAttribute("aria-expanded") !== "true") fireEvent.click(head);
    expect(screen.getAllByTestId("role-talks")[1]).toHaveTextContent("second push");
  });
});
