import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NationPicker } from "@/components/game/NationPicker";

const scrollTo = vi.fn();
const scrollIntoView = vi.fn();

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollTo", {
    configurable: true,
    value: scrollTo,
  });
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    value: scrollIntoView,
  });
});

afterEach(() => {
  cleanup();
  scrollTo.mockReset();
  scrollIntoView.mockReset();
});

function openPicker(onChange = vi.fn()) {
  render(
    <>
      <span id="nat-label">Nationality</span>
      <NationPicker value="England" onChange={onChange} labelledBy="nat-label" />
    </>,
  );
  fireEvent.click(screen.getByTestId("nation-trigger"));
  return { onChange, list: screen.getByRole("listbox", { name: "Nations" }) };
}

describe("nationality picker scrolling", () => {
  it("keeps letter jumps inside the vertically scrollable nations list", () => {
    const { list } = openPicker();

    expect(list).toHaveClass("overflow-y-auto", "overflow-x-hidden", "overscroll-y-contain");
    fireEvent.click(screen.getByRole("button", { name: "Jump to Z" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: expect.any(Number), behavior: "smooth" });
    expect(scrollIntoView).not.toHaveBeenCalled();
    // pan-y made a phone refuse any drag that began a touch sideways
    expect(list.className).not.toMatch(/touch-(pan|none)/);
  });

  it("keeps search and nation selection working", () => {
    const { onChange } = openPicker();
    fireEvent.change(screen.getByRole("textbox", { name: "Search nations" }), {
      target: { value: "Serbia" },
    });
    fireEvent.click(screen.getByRole("option", { name: "Serbia" }));

    expect(onChange).toHaveBeenCalledWith("Serbia");
    expect(screen.queryByRole("listbox", { name: "Nations" })).not.toBeInTheDocument();
  });
});

/** A finger drag as the page's scroll lock sees it: start, then one move of (dx, dy). */
function drag(from: Element, dx: number, dy: number) {
  const touch = (type: string, x: number, y: number) => {
    const e = new Event(type, { bubbles: true, cancelable: true });
    const t = [{ clientX: x, clientY: y }];
    Object.defineProperty(e, "touches", { value: t });
    Object.defineProperty(e, "changedTouches", { value: t });
    return e;
  };
  fireEvent(from, touch("touchstart", 200, 400));
  const move = touch("touchmove", 200 + dx, 400 + dy);
  fireEvent(from, move);
  return move;
}

describe("nationality picker touch scrolling, both directions", () => {
  // Rob, 31 Dec: could scroll down the nations but not back up. A thumb drag that starts a touch
  // sideways was cancelled by the dialog's scroll lock, which strands the list on a phone.
  it("has a live scroll lock outside the list (so the checks below can fail)", () => {
    openPicker();
    expect(drag(screen.getByText("Nationality", { selector: "h2" }), 24, 21).defaultPrevented).toBe(
      true,
    );
  });

  it.each([
    ["down the list, straight", 0, -60],
    ["back up the list, straight", 0, 60],
    ["down the list, thumb arcing right", 24, -21],
    ["down the list, thumb arcing left", -24, -21],
    ["back up the list, thumb arcing right", 24, 21],
    ["back up the list, thumb arcing left", -24, 21],
  ])("never cancels a drag %s", (_name, dx, dy) => {
    openPicker();
    expect(drag(screen.getByRole("option", { name: "Brazil" }), dx, dy).defaultPrevented).toBe(
      false,
    );
  });

  it("never cancels a sideways drag on the letter strip that starts a touch vertical", () => {
    openPicker();
    expect(drag(screen.getByRole("button", { name: "Jump to M" }), -8, 10).defaultPrevented).toBe(
      false,
    );
  });

  it("lists 196 nations and no Palestine", () => {
    openPicker();
    expect(screen.getAllByRole("option")).toHaveLength(196);
    expect(screen.queryByRole("option", { name: "Palestine" })).not.toBeInTheDocument();
  });
});

describe("nationality picker on a touch screen", () => {
  it("does not put the cursor in the search box on opening, so no keyboard covers the list", () => {
    const real = window.matchMedia;
    window.matchMedia = ((q: string) => ({
      ...real(q),
      matches: q.includes("pointer: coarse"),
    })) as typeof window.matchMedia;
    try {
      openPicker();
      expect(screen.getByRole("textbox", { name: "Search nations" })).not.toHaveFocus();
    } finally {
      window.matchMedia = real;
    }
  });

  it("still starts in the search box with a mouse and keyboard", () => {
    openPicker();
    expect(screen.getByRole("textbox", { name: "Search nations" })).toHaveFocus();
  });
});
