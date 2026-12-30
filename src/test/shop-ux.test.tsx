import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MoneyScreen } from "@/components/game/Money";
import { seeded } from "@/game/core";
import { newGame } from "@/game/engine";
import type { Game } from "@/game/types";

function career(): Game {
  const g = newGame(
    {
      name: "Rob Spitz",
      nation: "England",
      position: "W",
      foot: "Right",
      trait: "Pace Merchant",
      personality: "Professional",
      background: "Street Footballer",
      mode: "open",
    },
    seeded(7),
  );
  g.phase = "hub";
  g.clubId = "altrincham";
  g.age = 25;
  g.wage = 10000;
  g.savings = 100000;
  g.owned = {};
  g.flags = {};
  g.receipt = null;
  return g;
}

function renderShop(onBuy = vi.fn()) {
  render(<MoneyScreen g={career()} onBack={() => {}} onBuy={onBuy} />);
  return onBuy;
}

afterEach(() => cleanup());

describe("shop quick buying and finding things", () => {
  it("puts three affordable quick picks first and collapses the rest", () => {
    renderShop();
    expect(screen.getAllByTestId("shop-highlight-item")).toHaveLength(3);
    expect(screen.getByTestId("shop-rest-toggle")).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("shop-rest-items")).not.toBeInTheDocument();
    expect(screen.getByTestId("shop-tools")).toHaveClass("sticky");
  });

  it("searches every item and opens matching out-of-reach results", () => {
    renderShop();
    fireEvent.change(screen.getByTestId("shop-search"), { target: { value: "mansion" } });
    expect(screen.getByTestId("shop-rest-toggle")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("shop-rest-items")).toHaveTextContent("Footballer's mansion");
    expect(screen.queryByTestId("shop-highlights")).not.toBeInTheDocument();
  });

  it("filters both affordable and collapsed items by category", () => {
    renderShop();
    fireEvent.click(screen.getByRole("button", { name: "Cars" }));
    expect(screen.getByTestId("shop-affordable")).toHaveTextContent("Second-hand hatchback");
    expect(screen.getByTestId("shop-affordable")).not.toHaveTextContent("A decent watch");
    expect(screen.getByTestId("shop-rest-toggle")).toHaveAttribute("aria-expanded", "false");
  });

  it("confirms the exact before and after savings before buying", () => {
    const onBuy = renderShop();
    fireEvent.click(screen.getByTestId("quick-buy-watch1"));
    expect(onBuy).not.toHaveBeenCalled();
    expect(screen.getByTestId("quick-buy-confirm")).toBeInTheDocument();
    expect(screen.getByTestId("confirm-before")).toHaveTextContent("£100,000");
    expect(screen.getByTestId("confirm-after")).toHaveTextContent("£99,350");
    fireEvent.click(screen.getByTestId("confirm-buy"));
    expect(onBuy).toHaveBeenCalledWith("watch1");
    expect(onBuy).toHaveBeenCalledTimes(1);
  });

  it("can cancel without spending anything", () => {
    const onBuy = renderShop();
    fireEvent.click(screen.getByTestId("quick-buy-watch1"));
    fireEvent.click(screen.getByRole("button", { name: "Keep my money" }));
    expect(onBuy).not.toHaveBeenCalled();
  });
});
