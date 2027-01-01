import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FitWords } from "@/components/game/fit";
import { MoneyBar } from "@/components/game/Money";
import { SeasonStrip } from "@/components/game/Phase2";
import { useSqueeze } from "@/components/game/squeeze";
import { Dots, Meter } from "@/components/game/ui";
import { loadGame } from "@/game/engine";
import type { Game } from "@/game/types";

/** A saved career part-way through a League Two season, as on the phone in the bug report. */
function midSeason(): Game {
  const raw = readFileSync(resolve(__dirname, "fixtures/layout-season.json"), "utf8");
  const g = loadGame(raw);
  if (!g) throw new Error("fixture did not load");
  return g;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("layout that holds on small Android phones and large system text", () => {
  it("keeps the weekly change inside the savings column, and never cuts a money figure short", () => {
    render(<MoneyBar g={midSeason()} open={false} onToggle={() => {}} />);
    const bar = screen.getByTestId("money-bar");
    expect(bar).toHaveClass("flex", "flex-wrap");
    const savingsCell = screen.getByTestId("money-savings").parentElement!;
    const wageCell = screen.getByTestId("money-wage").parentElement!;
    const costsCell = screen.getByTestId("money-costs").closest(".min-w-max")!;
    expect(savingsCell).toContainElement(screen.getByTestId("money-weekly"));
    expect(wageCell).not.toContainElement(screen.getByTestId("money-weekly"));
    expect(new Set([savingsCell, wageCell, costsCell]).size).toBe(3);
    for (const cell of [savingsCell, wageCell, costsCell]) expect(cell).toHaveClass("min-w-max");
    for (const id of ["money-savings", "money-wage", "money-costs"]) {
      expect(screen.getByTestId(id)).not.toHaveClass("truncate");
      expect(screen.getByTestId(id)).toHaveClass("whitespace-nowrap");
    }
  });

  it("reads the league position as one phrase that cannot be split across lines", () => {
    render(<SeasonStrip g={midSeason()} />);
    const pos = screen.getByTestId("position");
    expect(pos.textContent).toMatch(/^\d+(st|nd|rd|th)of \d+/);
    expect(pos).toHaveClass("whitespace-nowrap");
    expect(pos).toHaveAttribute("data-oneline");
    // The row wraps as a whole instead: the position drops under the month, never into pieces.
    expect(pos.parentElement).toHaveClass("flex-wrap");
  });

  it("keeps each stat's label on one line beside its number", () => {
    render(<Meter compact label="Mgr Trust" value={64} />);
    const meter = screen.getByTestId("meter");
    const label = screen.getByText("Mgr Trust");
    expect(label).toHaveClass("whitespace-nowrap");
    expect(label.parentElement).toContainElement(screen.getByText("64"));
    // A column is never narrower than its label and number, so four across falls back to two.
    expect(meter).toHaveClass("min-w-max");
  });

  it("breaks a dotted line only at the dots", () => {
    const { container } = render(<Dots text="February · 29 of 46 played" />);
    const parts = [...container.querySelectorAll("span")];
    expect(parts).toHaveLength(2);
    for (const p of parts) expect(p).toHaveClass("inline-block");
    expect(container.textContent).toBe("February ·\u00a029 of 46 played");
  });

  it("tightens a row step by step until what is in it fits", () => {
    // 520px of content in a 300px row, and each step saves 100px: it takes three steps.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return 520 - Number(this.dataset["level"] ?? 0) * 100;
    });
    function Row() {
      const [ref, level] = useSqueeze<HTMLDivElement>(4, "a");
      return <div ref={ref} data-testid="row" data-level={level} />;
    }
    render(<Row />);
    expect(screen.getByTestId("row")).toHaveAttribute("data-level", "3");
  });

  it("leaves a row that fits exactly as it was", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(358);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(358);
    function Row() {
      const [ref, level] = useSqueeze<HTMLDivElement>(4, "a");
      return <div ref={ref} data-testid="row" data-level={level} />;
    }
    render(<Row />);
    expect(screen.getByTestId("row")).toHaveAttribute("data-level", "0");
  });

  it("shrinks a headline until its longest word fits, and no further than it needs", () => {
    // The word is ten times the type size wide; the column is 200px.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return Math.max(200, Math.round(parseFloat(this.style.fontSize || "40") * 10));
    });
    render(<FitWords text="Stellenbosch" testId="head" style={{ fontSize: "40px" }} />);
    const px = parseFloat(screen.getByTestId("head").style.fontSize);
    expect(px).toBeLessThanOrEqual(20);
    expect(px).toBeGreaterThan(18);
    expect(screen.getByTestId("head")).toHaveTextContent("Stellenbosch");
  });

  it("fits a headline again when the screen changes size", () => {
    let width = 400;
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => width);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return Math.max(width, Math.round(parseFloat(this.style.fontSize || "40") * 10));
    });
    render(<FitWords text="Stellenbosch" testId="head" style={{ fontSize: "40px" }} />);
    expect(screen.getByTestId("head").style.fontSize).toBe("40px");
    width = 200;
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    expect(parseFloat(screen.getByTestId("head").style.fontSize)).toBeLessThanOrEqual(20);
  });

  it("gives rows of boxes a wrap instead of a squash, and breaks over-long words", () => {
    const css = readFileSync(resolve(__dirname, "../styles.css"), "utf8");
    const cells = css.slice(css.indexOf("@utility cells-*"), css.indexOf("@utility label-caps"));
    expect(cells).toContain("flex-wrap: wrap");
    expect(cells).toContain("min-width: min-content");
    expect(css).toMatch(/body\s*\{[^}]*overflow-wrap:\s*break-word/);
  });
});
