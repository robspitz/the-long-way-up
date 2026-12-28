import { clubInfo, getClub } from "./core";
import { POSITIONS } from "./data";
import type { Game } from "./types";

/** One sticker in the album: a season at a club, an honour, or the slot still to fill. */
export interface Sticker {
  no: string;
  kind: "club" | "intl" | "special" | "next";
  /** Empty for the honours. */
  clubId: string;
  /** The season, or the country for the honours. */
  season: string;
  /** Under the name: position and age, or what the honour is. */
  line: string;
  rating: number | null;
  /** Shiny: a trophy season, or playing for your country. */
  foil: boolean;
  /** Rarer than shiny: the Ballon d'Or shortlist. */
  gold: boolean;
  loan: boolean;
  /** Stuck in. The other state is the one everybody knows: need. */
  got: boolean;
  /** Spare copies in the swaps pile. */
  dupes: number;
  note: string | null;
  /** The album page it is stuck on: a country, or the honours page. */
  page: string;
  /** The number on his back that year. */
  shirt: number;
  /** A goalkeeper wears a goalkeeper's shirt. */
  gk: boolean;
  /** The back of the sticker: the season in numbers. */
  back: { k: string; v: string }[];
  /** For a gap: where it is, or how it is earned. */
  hint: string | null;
  /** The season it came in, as a place in the career, when that is known. */
  since: number;
}

export interface AlbumPage {
  name: string;
  stickers: Sticker[];
  got: number;
  total: number;
  pct: number;
}

export interface Album {
  stickers: Sticker[];
  /** One page a country, in the order he played in them, then the honours. */
  pages: AlbumPage[];
  got: number;
  need: number;
  /** Every slot there is to fill, not counting the season still being played. */
  total: number;
  /** How full the album is, 0 to 100. */
  pct: number;
  /** Spares left in the pile. */
  swaps: number;
  /** What the lad with the last sticker wants for it. */
  price: number;
  /** Who has the one that is missing. */
  holder: string;
  canSwap: boolean;
  swapped: boolean;
  /** Got, got, need: the album's running commentary. */
  lines: string[];
}

export const HONOURS = "Honours";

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

/** The numbers a position tends to be handed, first choice first. */
const NUMBERS: Record<string, number[]> = {
  GK: [1, 13, 12],
  CB: [5, 6, 4],
  FB: [2, 3],
  DM: [4, 6, 14],
  CM: [8, 6, 16],
  AM: [10, 8, 20],
  W: [7, 11, 17],
  ST: [9, 10, 19],
};
/** The shirt he wore: a kid or a loanee gets what is left on the peg, a regular gets a proper one. */
export function shirtNo(seed: string, position: string, clubId: string, age: number, loan: boolean) {
  const pool = NUMBERS[position] ?? [14];
  if (age <= 18 || loan) return 24 + (hash(`${seed}:${clubId}:kid`) % 22);
  return pool[hash(`${seed}:${clubId}:no`) % pool.length] ?? 14;
}

const two = (n: number) => String(n).padStart(2, "0");

/**
 * The sticker album, worked out from the career so far: one sticker a season, shiny when there was
 * a trophy, plus a shiny one for playing for your country. One sticker is always missing until
 * it is swapped for, because that is how sticker albums work.
 */
export function album(g: Game): Album {
  const posId = g.player.position;
  const gk = posId === "GK";
  const pos = POSITIONS.find((p) => p.id === posId)?.name ?? posId;
  const seed = `${g.seed}:${g.player.name}`;
  const over = g.ending !== null;
  const swapped = g.flags["swapped"] !== undefined;
  const hist = g.history;
  const nation = g.player.nation;
  const holder = HOLDERS[hash(`${seed}:who`) % HOLDERS.length] ?? "Gaz";
  const asked = 5 + (hash(`${seed}:price`) % 4);
  const landOf = (clubId: string) => clubInfo(g.clubMeta, clubId).league.countryName;
  // The one nobody has: fixed for the career, so it never moves once it has gone missing.
  const needIdx = 2 + (hash(`${seed}:need`) % 3);
  const worst = hist.reduce((w, h, i) => (h.rating < (hist[w]?.rating ?? 99) ? i : w), 0);
  const stickers: Sticker[] = hist.map((h, i) => {
    const missing = i === needIdx && !swapped;
    const shirt = shirtNo(seed, posId, h.clubId, h.age, h.loan);
    return {
      no: two(i + 1),
      kind: "club",
      clubId: h.clubId,
      season: h.season,
      line: `${pos} · Age ${h.age}`,
      rating: h.apps > 0 ? h.rating : null,
      foil: h.trophies.length > 0,
      gold: false,
      loan: h.loan,
      got: !missing,
      // The one that was swapped for never has a spare.
      dupes:
        i === needIdx
          ? 0
          : (hash(`${seed}:${i}:dupe`) % 4) + (i === worst && hist.length > 1 ? 4 : 0),
      note: h.trophies.length ? h.trophies.join(", ") : h.loan ? "On loan" : null,
      page: landOf(h.clubId),
      shirt,
      gk,
      back: [
        { k: "Club", v: `${getClub(h.clubId).name}${h.loan ? " (loan)" : ""}` },
        { k: "Shirt", v: `No. ${shirt}` },
        { k: "Games", v: String(h.apps) },
        gk
          ? { k: "Clean sheets", v: String(h.cs ?? 0) }
          : { k: "Goals", v: `${h.goals}${h.assists ? ` (+${h.assists} made)` : ""}` },
        { k: "Rating", v: h.apps > 0 ? h.rating.toFixed(1) : "No games" },
        { k: "Finished", v: h.finish },
        ...(h.trophies.length ? [{ k: "Won", v: h.trophies.join(", ") }] : []),
      ],
      hint: missing
        ? `${holder} has it and wants ${asked} of your spares. Swap for it on this page.`
        : null,
      since: i,
    };
  });

  // The honours: shinies that have to be earned, and one gold that almost nobody gets.
  let run = 0;
  let firstCap = -1;
  let fifty = -1;
  hist.forEach((h, i) => {
    run += h.caps ?? 0;
    if (firstCap < 0 && run > 0) firstCap = i;
    if (fifty < 0 && run >= 50) fifty = i;
  });
  const intlGoals = hist.reduce((n, h) => n + (h.intlGoals ?? 0), 0);
  const been = g.flags["tournaments"] ?? 0;
  const bestOld = g.memories.some((m) => /Ballon d'Or/.test(m.text));
  const best = g.flags["ballonBest"] ?? (g.ballon ? g.ballon.place : bestOld ? 3 : 0);
  const honour = (
    no: string,
    kind: Sticker["kind"],
    got: boolean,
    line: string,
    note: string,
    back: Sticker["back"],
    hint: string,
    since: number,
    gold = false,
  ): Sticker => ({
    no,
    kind,
    clubId: "",
    season: nation,
    line,
    rating: null,
    foil: !gold,
    gold,
    loan: false,
    got,
    dupes: 0,
    note,
    page: HONOURS,
    shirt: (NUMBERS[posId] ?? [14])[0] ?? 14,
    gk,
    back,
    hint: got ? null : hint,
    since: got ? since : -1,
  });
  const ord = (n: number) =>
    `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
  const honours: Sticker[] = [];
  // The international sticker only goes in the album once there is a cap to print on it.
  if (g.caps > 0)
    honours.push(
      honour(
        "INT",
        "intl",
        true,
        `${g.caps} cap${g.caps === 1 ? "" : "s"}`,
        "International",
        [
          { k: "Country", v: nation },
          { k: "Caps", v: String(g.caps) },
          ...(gk ? [] : [{ k: "Goals", v: String(intlGoals) }]),
          { k: "Tournaments", v: String(been) },
        ],
        "",
        firstCap,
      ),
    );
  else
    honours.push(
      honour(
        "INT",
        "special",
        false,
        "First cap",
        "International",
        [],
        `Play for ${nation}. One cap is enough, and the manager has to have heard of you.`,
        -1,
      ),
    );
  honours.push(
    honour(
      "T1",
      "special",
      been > 0,
      "Tournament squad",
      "Went to a tournament",
      [
        { k: "Country", v: nation },
        { k: "Tournaments", v: String(been) },
      ],
      `Go to a World Cup or a continental championship with ${nation}.`,
      -1,
    ),
    honour(
      "C50",
      "special",
      g.caps >= 50,
      "50 caps",
      "Fifty for your country",
      [
        { k: "Country", v: nation },
        { k: "Caps", v: String(g.caps) },
      ],
      `Win fifty caps for ${nation}. You have ${g.caps}.`,
      fifty,
    ),
    honour(
      "00",
      "special",
      best > 0,
      "Ballon d'Or shortlist",
      "The gold one",
      [
        { k: "Best finish", v: best > 0 ? ord(best) : "" },
        { k: "Rarity", v: "One in a hundred careers" },
      ],
      "Make the Ballon d'Or shortlist: a giant club, a very good year, and a medal to show for it.",
      g.flags["ballonFirst"] ?? -1,
      true,
    ),
  );
  stickers.push(...honours);
  if (!over)
    stickers.push({
      no: two(hist.length + 1),
      kind: "next",
      clubId: g.clubId,
      season: "This season",
      line: "Printed in May",
      rating: null,
      foil: false,
      gold: false,
      loan: false,
      got: false,
      dupes: 0,
      note: null,
      page: g.clubId ? landOf(g.clubId) : HONOURS,
      shirt: g.clubId ? shirtNo(seed, posId, g.clubId, g.age, g.parentClubId !== null) : 0,
      gk,
      back: [],
      hint: g.clubId
        ? `Finish this season at ${getClub(g.clubId).name}. The packet is printed when it ends.`
        : "Sign for somebody first.",
      since: -1,
    });
  const pile = stickers.reduce((a, s) => a + s.dupes, 0);
  const missing = stickers.find((s) => s.kind === "club" && !s.got) ?? null;
  // Once the boots are hung up the lad takes whatever is in the pile.
  const price = over ? Math.min(asked, Math.max(1, pile)) : asked;
  const paid = swapped ? Math.min(g.flags["swapPaid"] ?? asked, pile) : 0;
  const swaps = pile - paid;
  const slots = stickers.filter((s) => s.kind !== "next");
  const got = slots.filter((s) => s.got).length;
  const need = slots.length - got;
  const names = [...new Set(stickers.filter((s) => s.page !== HONOURS).map((s) => s.page))];
  const pages: AlbumPage[] = [...names, HONOURS].map((name) => {
    const on = stickers.filter((s) => s.page === name);
    const count = on.filter((s) => s.kind !== "next");
    const have = count.filter((s) => s.got).length;
    return {
      name,
      stickers: on,
      got: have,
      total: count.length,
      pct: count.length ? Math.round((have / count.length) * 100) : 0,
    };
  });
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
  if (stickers.some((s) => s.gold && s.got))
    lines.push("The gold one is not for swapping. It has been put in a plastic sleeve, and then another.");
  return {
    stickers,
    pages,
    got,
    need,
    total: slots.length,
    pct: slots.length ? Math.round((got / slots.length) * 100) : 0,
    swaps,
    price,
    holder,
    canSwap: !!missing && pile >= price,
    swapped,
    lines,
  };
}

/** What was in the packet the last season printed: the season's sticker and any honour it earned. */
export function packet(g: Game): Sticker[] {
  const last = g.history.length - 1;
  if (last < 0) return [];
  return album(g).stickers.filter((s) => s.since === last && (s.got || s.kind === "club"));
}
