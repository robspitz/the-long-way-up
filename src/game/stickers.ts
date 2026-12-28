import { getClub } from "./core";
import { POSITIONS } from "./data";
import type { Game } from "./types";

/** One sticker in the album: a season at a club, the international one, or the slot still to fill. */
export interface Sticker {
  no: string;
  kind: "club" | "intl" | "next";
  /** Empty for the international sticker. */
  clubId: string;
  season: string;
  /** Under the name: position and age, or caps. */
  line: string;
  rating: number | null;
  /** Shiny: a trophy season, or playing for your country. */
  foil: boolean;
  loan: boolean;
  /** Stuck in. The other state is the one everybody knows: need. */
  got: boolean;
  /** Spare copies in the swaps pile. */
  dupes: number;
  note: string | null;
}

export interface Album {
  stickers: Sticker[];
  got: number;
  need: number;
  /** Spares left in the pile. */
  swaps: number;
  /** What the lad with the last sticker wants for it. */
  price: number;
  canSwap: boolean;
  swapped: boolean;
  /** Got, got, need: the album's running commentary. */
  lines: string[];
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const HOLDERS = ["Gaz", "Big Dean", "a lad called Tez", "Our Kev's mate", "Wayne from 9C", "Spud"];
const WHERE = [
  "behind the bike sheds",
  "at the back of the bus",
  "outside the chippy",
  "under the desk in double maths",
];

const two = (n: number) => String(n).padStart(2, "0");

/**
 * The sticker album, worked out from the career so far: one sticker a season, shiny when there was
 * a trophy, plus a shiny one for playing for your country. One sticker is always missing until
 * it is swapped for, because that is how sticker albums work.
 */
export function album(g: Game): Album {
  const pos = POSITIONS.find((p) => p.id === g.player.position)?.name ?? g.player.position;
  const seed = `${g.seed}:${g.player.name}`;
  const over = g.ending !== null;
  const swapped = g.flags["swapped"] !== undefined;
  const hist = g.history;
  // The one nobody has: fixed for the career, so it never moves once it has gone missing.
  const needIdx = 2 + (hash(`${seed}:need`) % 3);
  const worst = hist.reduce((w, h, i) => (h.rating < (hist[w]?.rating ?? 99) ? i : w), 0);
  const stickers: Sticker[] = hist.map((h, i) => {
    const missing = i === needIdx && !swapped;
    return {
      no: two(i + 1),
      kind: "club",
      clubId: h.clubId,
      season: h.season,
      line: `${pos} · Age ${h.age}`,
      rating: h.apps > 0 ? h.rating : null,
      foil: h.trophies.length > 0,
      loan: h.loan,
      got: !missing,
      // The one that was swapped for never has a spare.
      dupes:
        i === needIdx
          ? 0
          : (hash(`${seed}:${i}:dupe`) % 4) + (i === worst && hist.length > 1 ? 4 : 0),
      note: h.trophies.length ? h.trophies.join(", ") : h.loan ? "On loan" : null,
    };
  });
  if (g.caps > 0)
    stickers.push({
      no: "INT",
      kind: "intl",
      clubId: "",
      season: g.player.nation,
      line: `${g.caps} cap${g.caps === 1 ? "" : "s"}`,
      rating: null,
      foil: true,
      loan: false,
      got: true,
      dupes: 0,
      note: "International",
    });
  if (!over)
    stickers.push({
      no: two(hist.length + 1),
      kind: "next",
      clubId: g.clubId,
      season: "This season",
      line: "Printed in May",
      rating: null,
      foil: false,
      loan: false,
      got: false,
      dupes: 0,
      note: null,
    });
  const pile = stickers.reduce((a, s) => a + s.dupes, 0);
  const missing = stickers.find((s) => s.kind === "club" && !s.got) ?? null;
  const asked = 5 + (hash(`${seed}:price`) % 4);
  // Once the boots are hung up the lad takes whatever is in the pile.
  const price = over ? Math.min(asked, Math.max(1, pile)) : asked;
  const paid = swapped ? Math.min(g.flags["swapPaid"] ?? asked, pile) : 0;
  const swaps = pile - paid;
  const got = stickers.filter((s) => s.got).length;
  const need = stickers.filter((s) => !s.got && s.kind !== "next").length;
  const holder = HOLDERS[hash(`${seed}:who`) % HOLDERS.length] ?? "Gaz";
  const lines: string[] = [];
  const most = [...stickers].sort((a, b) => b.dupes - a.dupes)[0];
  if (most && most.dupes >= 2)
    lines.push(
      `Got, got, got: ${most.dupes + 1} of you at ${getClub(most.clubId).name}, ${most.season}. It is always that one. Nobody will take them.`,
    );
  if (missing)
    lines.push(
      pile >= price
        ? `Need: No. ${missing.no}. ${holder} has it and wants ${price} swaps. He knows exactly what he is doing.`
        : `Need: No. ${missing.no}. ${holder} has it and wants ${price} swaps. You have ${pile}. Play on and open more packets.`,
    );
  else if (swapped)
    lines.push(
      `Swapped ${paid || price} of you for one of you, ${WHERE[hash(`${seed}:where`) % WHERE.length] ?? "behind the bike sheds"}. ${g.people.family.parent.replace(/^y/, "Y")} says it was 'a lot of money to spend on your own face'.`,
    );
  else if (hist.length)
    lines.push("Got the lot, so far. The missing one always turns up around the third season.");
  else lines.push("Empty. The first packet is printed when the first season ends.");
  if (stickers.some((s) => s.foil && s.got))
    lines.push(
      "The shinies are for trophy seasons and for your country. They are worth three ordinary ones, or one good marble.",
    );
  return { stickers, got, need, swaps, price, canSwap: !!missing && pile >= price, swapped, lines };
}
