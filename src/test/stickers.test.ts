import { describe, expect, it } from "vitest";
import { clubInfo, getClub } from "@/game/core";
import { album, HONOURS, packet, shirtNo } from "@/game/stickers";
import type { Game } from "@/game/types";
import { kitOf } from "@/components/game/scrapImage";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const done = Array.from({ length: 10 }, (_, i) => playCareer(i + 1, "smart", 40));

describe("a collectable album", () => {
  it("has a page for every country he played in, and the honours page", () => {
    for (const g of done) {
      const a = album(g);
      const lands = new Set(g.history.map((h) => clubInfo(g.clubMeta, h.clubId).league.countryName));
      expect(a.pages.map((p) => p.name)).toEqual([...lands, HONOURS]);
      for (const p of a.pages)
        for (const s of p.stickers)
          if (s.kind === "club")
            expect(clubInfo(g.clubMeta, s.clubId).league.countryName).toBe(p.name);
    }
  });

  it("counts completion as stickers got out of every slot", () => {
    for (const g of done) {
      const a = album(g);
      expect(a.total).toBe(g.history.length + 4);
      expect(a.pct).toBe(Math.round((a.got / a.total) * 100));
      expect(a.got + a.need).toBe(a.total);
      expect(a.pages.reduce((n, p) => n + p.total, 0)).toBe(a.total);
    }
  });

  it("puts the season's numbers on the back: games, goals or clean sheets, rating", () => {
    for (const g of done) {
      const gk = g.player.position === "GK";
      album(g)
        .stickers.filter((s) => s.kind === "club")
        .forEach((s, i) => {
          const h = g.history[i]!;
          const row = (k: string) => s.back.find((r) => r.k === k)?.v;
          expect(row("Games")).toBe(String(h.apps));
          expect(row(gk ? "Clean sheets" : "Goals")).toMatch(new RegExp(`^${gk ? (h.cs ?? 0) : h.goals}`));
          if (h.apps > 0) expect(row("Rating")).toBe(h.rating.toFixed(1));
          expect(row(gk ? "Goals" : "Clean sheets")).toBeUndefined();
        });
    }
  });

  it("gives every missing sticker a hint saying how to get it", () => {
    for (const g of done) {
      const live = clone(g);
      live.ending = null;
      for (const s of album(live).stickers.filter((x) => !x.got)) {
        expect(s.hint ?? "").not.toBe("");
        expect(s.hint).not.toMatch(/\{|undefined/);
      }
    }
  });

  it("keeps the gold sticker for the Ballon d'Or shortlist", () => {
    const g = clone(done[0] as Game);
    g.ballon = null;
    g.memories = [];
    delete g.flags["ballonBest"];
    delete g.flags["ballonFirst"];
    const gold = album(g).stickers.find((s) => s.gold);
    expect(gold?.got).toBe(false);
    expect(gold?.hint).toMatch(/Ballon d'Or shortlist/);
    g.flags["ballonBest"] = 7;
    g.flags["ballonFirst"] = g.history.length - 1;
    const got = album(g).stickers.find((s) => s.gold);
    expect(got?.got).toBe(true);
    expect(got?.back.find((r) => r.k === "Best finish")?.v).toBe("7th");
    expect(album(g).stickers.filter((s) => s.gold).length).toBe(1);
    expect(packet(g).some((s) => s.gold)).toBe(true);
  });

  it("makes trophy seasons and internationals shiny, and nothing else", () => {
    for (const g of done)
      for (const s of album(g).stickers) {
        if (s.kind === "club")
          expect(s.foil).toBe((g.history[Number(s.no) - 1]?.trophies.length ?? 0) > 0);
        else if (s.kind !== "next") expect(s.foil || s.gold).toBe(true);
      }
  });

  it("opens a packet with the season's own sticker in it", () => {
    for (const g of done) {
      const p = packet(g);
      const last = g.history[g.history.length - 1]!;
      expect(p.find((s) => s.kind === "club")?.season).toBe(last.season);
    }
  });
});

describe("a sticker that looks like him", () => {
  it("wears a number that fits the position, and a squad number as a kid or on loan", () => {
    expect([9, 10, 19]).toContain(shirtNo("s", "ST", "arsenal", 24, false));
    expect(shirtNo("s", "GK", "arsenal", 24, false)).toBeLessThan(14);
    expect(shirtNo("s", "ST", "arsenal", 17, false)).toBeGreaterThanOrEqual(24);
    expect(shirtNo("s", "ST", "arsenal", 24, true)).toBeGreaterThanOrEqual(24);
    expect(shirtNo("s", "W", "arsenal", 24, false)).toBe(shirtNo("s", "W", "arsenal", 27, false));
  });

  it("wears the club's own colours outfield, and a keeper's shirt in goal", () => {
    for (const g of done) {
      const gk = g.player.position === "GK";
      for (const s of album(g).stickers.filter((x) => x.kind === "club")) {
        const c = getClub(s.clubId);
        if (gk) expect(kitOf(s)[0]).not.toBe(c.c1);
        else expect(kitOf(s)).toEqual([c.c1, c.c2]);
      }
    }
    const rm = { kind: "club" as const, clubId: "real-madrid", season: "2030/31" };
    expect(kitOf(rm)[0].toUpperCase()).toBe("#FFFFFF");
    expect(kitOf({ ...rm, gk: true })[0]).toBe("#2FA84F");
    const green = done.flatMap((g) => g.history.map((h) => h.clubId)).length;
    expect(green).toBeGreaterThan(0);
  });
});
