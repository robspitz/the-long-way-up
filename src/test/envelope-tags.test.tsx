import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OffersScreen } from "@/components/game/Screens";
import { money } from "@/game/core";
import type { Game, Offer } from "@/game/types";

afterEach(cleanup);
function setup(stance: Offer["stance"], fee: number | null) {
  const g = JSON.parse(readFileSync("scripts/layout-audit/saves/phase-window.json", "utf8")) as Game;
  const original = g.offers.find((o) => o.clubId !== g.clubId);
  if (!original) throw new Error("Fixture needs another club's offer");
  const o: Offer = { ...original, stance, fee, talk: [], haggled: false, rolePush: 0 };
  delete o.counter;
  g.offers = [o];
  render(<OffersScreen g={g} onAccept={vi.fn()} onStay={vi.fn()} onRefuse={vi.fn()} onHaggle={vi.fn()} onRole={vi.fn()} onRetire={vi.fn()} />);
  return { o, front: screen.getByTestId("offer-head") };
}
describe("secondary facts on sealed offer fronts", () => {
  it.each([ ["blocked", "Club won't sell"], ["clause", "Release clause met"] ] as const)("shows only the applicable %s tag", (stance, text) => {
    const { front } = setup(stance, null);
    expect(within(front).getByTestId("envelope-stance").textContent).toBe(text);
    expect(within(front).queryByText(stance === "blocked" ? "Release clause met" : "Club won't sell")).toBeNull();
  });
  it("does not invent a tag for an ordinary offer", () => {
    const { front } = setup("open", null);
    expect(within(front).queryByTestId("envelope-stance")).toBeNull();
  });
  it("shows a positive fee separately from the main three terms", () => {
    const { front, o } = setup("clause", 1_250_000);
    expect(within(front).getByTestId("envelope-fee").textContent).toContain(money(1_250_000));
    const terms = within(front).getByTestId("envelope-terms");
    expect(terms.textContent).toContain(money(o.wage));
    expect(terms.textContent).toContain(o.role);
    expect(terms.textContent).toContain(`${o.years} yr`);
    expect(within(terms).queryByTestId("envelope-fee")).toBeNull();
  });
  it.each([null, 0, -1])("shows no fee for %s", (fee) => {
    const { front } = setup("open", fee);
    expect(within(front).queryByTestId("envelope-fee")).toBeNull();
  });
  it("shows opened terms, tag and fee once, with no sealed-front duplicate", () => {
    const { front } = setup("clause", 1_250_000);
    fireEvent.click(front);
    expect(screen.queryByTestId("envelope-terms")).toBeNull();
    expect(screen.getAllByTestId("offer-terms")).toHaveLength(1);
    expect(screen.getAllByText("Release clause met")).toHaveLength(1);
    expect(screen.getAllByText(money(1_250_000))).toHaveLength(1);
    expect(screen.getAllByTestId("offer-letter")).toHaveLength(1);
  });
});