import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OffersScreen } from "@/components/game/Screens";
import { startCareer } from "@/game/challenges";
import { CLUBS } from "@/game/clubs";
import type { Game, Offer, PlayerSetup } from "@/game/types";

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

const otherClubId = (() => {
  const club = CLUBS.find((c) => c.name === "Olympiacos");
  if (!club) throw new Error("Olympiacos is needed for the renewal-screen fixture");
  return club.id;
})();

function offer(
  id: string,
  clubId: string,
  kind: Offer["kind"],
  wage: number,
  years: number,
): Offer {
  return {
    id,
    clubId,
    kind,
    role: "Starter",
    wage,
    years,
    reason: "The club would like to keep you.",
    stance: kind === "transfer" ? "open" : "free",
    clause: null,
    fee: kind === "transfer" ? 1_000_000 : null,
  };
}

function careerWindow(daily = false): Game {
  const g = startCareer(setup, 42, null, "paok");
  g.phase = "window";
  g.clubId = "paok";
  g.role = "Starter";
  g.wage = 14_000;
  g.contractYears = 1;
  g.offers = [
    offer("renewal", "paok", "renewal", 15_000, 4),
    offer("other", otherClubId, "transfer", 18_000, 3),
  ];
  if (daily) g.daily = { day: "2026-12-31", scored: true };
  return g;
}

function renderOffers(g: Game) {
  const onStay = vi.fn();
  const onAccept = vi.fn();
  render(
    <OffersScreen
      g={g}
      onAccept={onAccept}
      onStay={onStay}
      onRefuse={vi.fn()}
      onHaggle={vi.fn()}
      onRetire={vi.fn()}
    />,
  );
  return { onStay, onAccept };
}

afterEach(() => cleanup());

describe("Stay / Renew transfer-window card", () => {
  it("shows the current deal and new contract together, with no duplicate PAOK offer", () => {
    const g = careerWindow();
    const { onStay, onAccept } = renderOffers(g);

    expect(screen.getByTestId("stay-renew-options")).toBeVisible();
    expect(screen.getByTestId("current-deal")).toHaveTextContent("£14k/wk");
    expect(screen.getByTestId("current-deal")).toHaveTextContent("1 yr left");
    expect(screen.getByTestId("new-contract")).toHaveTextContent("£15k/wk");
    expect(screen.getByTestId("new-contract")).toHaveTextContent("4 yrs");

    const heads = screen.getAllByTestId("offer-head");
    expect(heads).toHaveLength(2);
    expect(heads.filter((head) => head.textContent?.includes("PAOK"))).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Stay put" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Stay on current deal" }));
    expect(onStay).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Sign new contract" }));
    expect(onAccept).toHaveBeenCalledWith(g.offers[0], false);
  });

  it("uses the same single Stay / Renew card in the Daily Challenge", () => {
    renderOffers(careerWindow(true));

    expect(screen.getByTestId("stay-renew-options")).toBeVisible();
    expect(screen.getByTestId("current-deal")).toHaveTextContent("£14k/wk");
    expect(screen.getByTestId("new-contract")).toHaveTextContent("£15k/wk");
    expect(screen.getAllByTestId("offer-head")).toHaveLength(2);
  });

  it("keeps an expired-contract renewal available without offering an invalid Stay action", () => {
    const g = careerWindow();
    g.contractYears = 0;
    renderOffers(g);

    expect(screen.queryByTestId("stay-renew-options")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Stay on current deal" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^PAOK Greek Super League/ }));
    expect(screen.getByRole("button", { name: "Sign the new deal" })).toBeVisible();
  });
});
