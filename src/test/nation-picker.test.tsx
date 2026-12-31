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

    expect(list).toHaveClass("touch-pan-y", "overflow-y-auto", "overflow-x-hidden");
    fireEvent.click(screen.getByRole("button", { name: "Jump to Z" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: expect.any(Number), behavior: "smooth" });
    expect(scrollIntoView).not.toHaveBeenCalled();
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
