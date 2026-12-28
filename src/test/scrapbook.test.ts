import { describe, expect, it } from "vitest";
import { getClub, seeded } from "@/game/core";
import { MANAGERS } from "@/game/data";
import { seeStory, swapSticker } from "@/game/engine";
import { isRealManager, REAL_MANAGERS, realAt, realUntil } from "@/game/managers";
import { setManager } from "@/game/people";
import { headline } from "@/game/press";
import { album } from "@/game/stickers";
import type { Game } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const careers = (n: number, from = 1) => Array.from({ length: n }, (_, i) => playCareer(from + i));

describe("real managers", () => {
  const start = (() => {
    let first: Game | null = null;
    playCareer(3, "smart", 99, undefined, "open", undefined, (g) => {
      if (!first && g.phase === "hub") first = clone(g);
    });
    return first as unknown as Game;
  })();
  const at = (clubId: string, year = 2026, replace = false) => {
    const g = clone(start);
    g.clubId = clubId;
    g.year = year;
    setManager(g, seeded(9), year, replace);
    return g;
  };

  it("every listed club exists, and no invented manager shares a real name", () => {
    for (const id of Object.keys(REAL_MANAGERS)) expect(() => getClub(id)).not.toThrow();
    for (const m of MANAGERS) expect(isRealManager(m)).toBe(false);
  });

  it("top clubs start the career with their real 2026/27 manager", () => {
    expect(at("arsenal").people.manager.name).toBe("Mikel Arteta");
    expect(at("arsenal").people.manager.since).toBe(2019);
    expect(at("manchester-united").manager).toBe("Mauricio Pochettino");
    expect(at("real-madrid").manager).toBe("José Mourinho");
    expect(at("barcelona").manager).toBe("Hansi Flick");
  });

  it("lower and non-league clubs, and clubs with no clear manager, get an invented one", () => {
    for (const id of ["stockport-county", "bury", "chorley", "altrincham", "ipswich-town"])
      expect(isRealManager(at(id).manager)).toBe(false);
  });

  it("a real manager who goes is replaced by an invented one, and never comes back there", () => {
    const g = at("arsenal");
    setManager(g, seeded(4), 2026, true);
    expect(g.manager).not.toBe("Mikel Arteta");
    expect(realAt(g, "arsenal")).toBeNull();
    const again = clone(g);
    setManager(again, seeded(5), 2027, true);
    expect(again.manager).not.toBe("Mikel Arteta");
  });

  it("real managers have all moved on within eleven years, with some resurfacing elsewhere", () => {
    for (const id of Object.keys(REAL_MANAGERS)) {
      expect(realUntil(start, id)).toBeGreaterThan(2026);
      expect(realUntil(start, id)).toBeLessThanOrEqual(2037);
      const late = at(id, 2038);
      expect(late.manager).not.toBe(REAL_MANAGERS[id]?.[0]);
    }
    let back = 0;
    let total = 0;
    for (const id of Object.keys(REAL_MANAGERS))
      for (let y = 2038; y < 2044; y++) {
        total++;
        if (isRealManager(at(id, y).manager)) back++;
      }
    expect(back).toBeGreaterThan(0);
    expect(back / total).toBeLessThan(0.6);
  });
});

describe("sticker album", () => {
  const done = careers(12, 40);

  it("prints one sticker a season, shiny for trophy seasons and for internationals", () => {
    for (const g of done) {
      const a = album(g);
      const club = a.stickers.filter((s) => s.kind === "club");
      expect(club.length).toBe(g.history.length);
      club.forEach((s, i) => {
        const h = g.history[i];
        expect(s.clubId).toBe(h?.clubId);
        expect(s.season).toBe(h?.season);
        expect(s.foil).toBe((h?.trophies.length ?? 0) > 0);
      });
      const intl = a.stickers.find((s) => s.kind === "intl");
      expect(!!intl).toBe(g.caps > 0);
      if (intl) expect(intl.foil).toBe(true);
    }
  });

  it("is always one short until the swap is done, and the swap costs duplicates", () => {
    const g = done.find((x) => x.history.length >= 6) as Game;
    const a = album(g);
    expect(a.stickers.filter((s) => s.kind === "club" && !s.got).length).toBe(1);
    expect(a.canSwap).toBe(true);
    expect(a.lines.join(" ")).toMatch(/Need: No\./);
    const after = album(swapSticker(g));
    expect(after.stickers.some((s) => s.kind === "club" && !s.got)).toBe(false);
    expect(after.swapped).toBe(true);
    expect(after.swaps).toBe(a.swaps - a.price);
    expect(after.stickers.filter((s) => s.kind === "club").every((s) => s.got)).toBe(true);
  });

  it("cannot be swapped for with an empty swaps pile", () => {
    const g = clone(done[0] as Game);
    g.ending = null;
    g.history = g.history.slice(0, 3);
    const a = album(g);
    if (a.swaps < a.price) {
      expect(a.canSwap).toBe(false);
      expect(swapSticker(g)).toBe(g);
    }
    expect(a.stickers[a.stickers.length - 1]?.kind).toBe("next");
  });
});

describe("newspaper back pages", () => {
  it("writes the puns Rob asked for", () => {
    const who = { name: "Rob Spitz", town: "Stockport", nation: "England", deduction: 0 };
    const all = new Set<string>();
    for (let n = 0; n < 60; n++) {
      all.add(headline("moment", true, who, [], n));
      all.add(headline("pen", false, who, [], n));
      all.add(headline("promotion", true, who, [], n));
    }
    expect(all).toContain("SPITZ AND PIECES");
    expect(all).toContain("ROB-BED AT THE DEATH");
    expect(all).toContain("THE LONG WAY UP");
  });

  it("prints a page for promotions, titles and relegations, and keeps the best for the story", () => {
    const done = careers(16, 100);
    let pages = 0;
    for (const g of done) {
      pages += g.pages.length;
      expect(g.pages.length).toBeLessThanOrEqual(36);
      for (const p of g.pages) {
        expect(p.head.length).toBeGreaterThan(3);
        expect(p.head).toBe(p.head.toUpperCase());
        expect(p.paras.join(" ")).not.toMatch(/\{|undefined|(?<![\p{L}\d])[MP](?!\p{L})/u);
        expect(p.date).toMatch(/\d{4}$/);
      }
      const heads = g.pages.map((p) => p.head);
      expect(new Set(heads).size).toBeGreaterThanOrEqual(Math.ceil(heads.length * 0.7));
      const s = seeStory(g);
      const ids = new Set(g.pages.map((p) => p.id));
      for (const id of s.story?.cuttings ?? []) expect(ids.has(id)).toBe(true);
      if (g.pages.length) expect(s.story?.cuttings?.length).toBeGreaterThan(0);
    }
    expect(pages / done.length).toBeGreaterThan(1.5);
    const up = done.flatMap((g) => g.pages).filter((p) => p.kind === "promotion");
    expect(up.length).toBeGreaterThan(0);
  }, 60_000);
});
