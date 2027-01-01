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
      onRole={vi.fn()}
      onRetire={vi.fn()}
    />,
  );
  // The new contract arrives as a sealed envelope inside the Stay card, named for the club.
  const envelope = screen.queryByTestId("renewal-envelope");
  if (envelope) {
    expect(envelope).toHaveTextContent(/^Sealed offer · privateRenew at /);
    expect(screen.queryByTestId("renewal-section")).not.toBeInTheDocument();
    fireEvent.click(envelope);
  }
  return { onStay, onAccept };
}

afterEach(() => cleanup());

describe("Stay / Renew transfer-window card", () => {
  it("puts the current deal and renewal inside one Stay card, with no PAOK offer row", () => {
    const g = careerWindow();
    const { onStay, onAccept } = renderOffers(g);

    expect(screen.getByTestId("stay-card")).toBeVisible();
    expect(screen.getByTestId("current-deal")).toHaveTextContent("£14k/wk");
    expect(screen.getByTestId("current-deal")).toHaveTextContent("1 yr left");
    expect(screen.getByTestId("renewal-section")).toHaveTextContent("Renew at PAOK - new contract");
    expect(screen.getByTestId("new-contract")).toHaveTextContent("£15k");
    expect(screen.getByTestId("new-contract")).toHaveTextContent("4 yrs");
    expect(screen.getByTestId("new-contract")).toHaveTextContent("Starter");

    const heads = screen.getAllByTestId("offer-head");
    expect(heads).toHaveLength(1);
    expect(heads.filter((head) => head.textContent?.includes("PAOK"))).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Stay put on current deal" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Stay put on current deal" }));
    expect(onStay).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Sign new contract" }));
    expect(onAccept).toHaveBeenCalledWith(g.offers[0], false);
  });

  it("uses the same single Stay / Renew card in the Daily Challenge", () => {
    renderOffers(careerWindow(true));

    expect(screen.getByTestId("stay-card")).toBeVisible();
    expect(screen.getByTestId("current-deal")).toHaveTextContent("£14k/wk");
    expect(screen.getByTestId("renewal-section")).toHaveTextContent("Renew at PAOK - new contract");
    expect(screen.getByTestId("new-contract")).toHaveTextContent("£15k");
    expect(screen.getAllByTestId("offer-head")).toHaveLength(1);
    expect(screen.queryByTestId("offer-head")).not.toHaveTextContent("PAOK");
  });

  it("removes every current-club offer row, not only renewals", () => {
    const g = careerWindow();
    g.offers.push(offer("current-transfer", "paok", "transfer", 20_000, 3));
    renderOffers(g);

    const heads = screen.getAllByTestId("offer-head");
    expect(heads).toHaveLength(1);
    expect(heads[0]).toHaveTextContent("Olympiacos");
    expect(heads[0]).not.toHaveTextContent("PAOK");
  });

  it("keeps an expired-contract renewal available without offering an invalid Stay action", () => {
    const g = careerWindow();
    g.contractYears = 0;
    renderOffers(g);

    expect(screen.getByTestId("stay-card")).toBeVisible();
    expect(screen.queryByTestId("current-deal")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Stay put on current deal" }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("renewal-section")).toHaveTextContent("Renew at PAOK - new contract");
    expect(screen.getByRole("button", { name: "Sign new contract" })).toBeVisible();
    expect(screen.getAllByTestId("offer-head")).toHaveLength(1);
    expect(screen.queryByTestId("offer-head")).not.toHaveTextContent("PAOK");
  });
});
