import { getClub, seeded } from "./core";
import { SURNAMES } from "./data";
import { FIRST_NAMES } from "./people";
import { fanQuotes } from "./journal";
import type { Game } from "./types";

/** The players of his generation he would really have been up against: name, country, club, born. */
export const STARS: [string, string, string, number][] = [
  ["Lamine Yamal", "Spain", "Barcelona", 2007],
  ["Jude Bellingham", "England", "Real Madrid", 2003],
  ["Kylian Mbappé", "France", "Real Madrid", 1998],
  ["Erling Haaland", "Norway", "Manchester City", 2000],
  ["Vinícius Júnior", "Brazil", "Real Madrid", 2000],
  ["Jamal Musiala", "Germany", "Bayern Munich", 2003],
  ["Florian Wirtz", "Germany", "Liverpool", 2003],
  ["Pedri", "Spain", "Barcelona", 2002],
  ["Bukayo Saka", "England", "Arsenal", 2001],
  ["Cole Palmer", "England", "Chelsea", 2002],
  ["Désiré Doué", "France", "Paris Saint-Germain", 2005],
  ["Michael Olise", "France", "Bayern Munich", 2001],
  ["Khvicha Kvaratskhelia", "Georgia", "Paris Saint-Germain", 2001],
  ["João Neves", "Portugal", "Paris Saint-Germain", 2004],
  ["Declan Rice", "England", "Arsenal", 1999],
  ["Federico Valverde", "Uruguay", "Real Madrid", 1998],
  ["Arda Güler", "Turkey", "Real Madrid", 2005],
  ["Pau Cubarsí", "Spain", "Barcelona", 2007],
  ["Warren Zaïre-Emery", "France", "Paris Saint-Germain", 2006],
  ["Alexander Isak", "Sweden", "Liverpool", 1999],
  ["Phil Foden", "England", "Manchester City", 2000],
  ["Nico Williams", "Spain", "Athletic Club", 2002],
  ["Estêvão", "Brazil", "Chelsea", 2007],
  ["Kobbie Mainoo", "England", "Manchester United", 2005],
  ["Vitinha", "Portugal", "Paris Saint-Germain", 2000],
  ["Achraf Hakimi", "Morocco", "Paris Saint-Germain", 1998],
];

/** The real names still young enough to be in the room that year. */
export function starsIn(year: number): [string, string, string, number][] {
  return STARS.filter(([, , , born]) => year - born <= 34 && year - born >= 18);
}

export interface BallonRow {
  place: number;
  name: string;
  club: string;
  you: boolean;
}

/**
 * The top ten as it is read out, last place first. His own place and the winner come from
 * the saved result; the rest are dealt from the career's seed, so it reads the same every time.
 */
export function ballonStandings(g: Game): { rows: BallonRow[]; you: BallonRow; quotes: string[] } | null {
  const b = g.ballon;
  if (!b) return null;
  const r = seeded(((g.seed >>> 0) + b.year * 131) >>> 0);
  const you: BallonRow = { place: b.place, name: g.player.name, club: g.clubId ? getClub(g.clubId).name : "", you: true };
  const pool = starsIn(b.year)
    .filter(([n]) => n !== b.winner && n !== g.player.name)
    .map(([name, , club]) => ({ name, club, k: r() }))
    .sort((a, c) => a.k - c.k);
  while (pool.length < 10) {
    const name = `${FIRST_NAMES[Math.floor(r() * FIRST_NAMES.length)] ?? "A."} ${SURNAMES[Math.floor(r() * SURNAMES.length)] ?? "Other"}`;
    if (name !== b.winner && !pool.some((p) => p.name === name)) pool.push({ name, club: "", k: 1 });
  }
  const rows: BallonRow[] = [];
  let next = 0;
  for (let place = 1; place <= 10; place++) {
    if (place === b.place) rows.push(you);
    else if (place === 1) rows.push({ place, name: b.winner, club: b.winnerClub, you: false });
    else {
      const p = pool[next++];
      rows.push({ place, name: p?.name ?? "A. N. Other", club: p?.club ?? "", you: false });
    }
  }
  const mood = b.place === 1 ? "glory" : b.place <= 10 ? "good" : "fine";
  return { rows, you, quotes: fanQuotes(g.seed, 500 + b.year, mood, 2) };
}

/** A real name for the winner when it is not him: picked from the seed's own dice. */
export function realWinner(year: number, notClub: string, roll: number): { name: string; club: string } | null {
  const pool = starsIn(year).filter(([, , club]) => club !== notClub);
  const s = pool[Math.floor(roll * pool.length)];
  return s ? { name: s[0], club: s[2] } : null;
}

/** The last chapter before he goes: only for a career that earned a send-off. */
export function farewell(g: Game): { title: string; paras: string[] } | null {
  const h = g.history;
  const last = h[h.length - 1];
  if (!g.ending || g.ending.kind !== "retired" || !last) return null;
  const apps = h.reduce((a, r) => a + r.apps, 0);
  if (apps < 250 || h.length < 10) return null;
  const club = getClub(last.clubId).name;
  const here = h.filter((r) => r.clubId === last.clubId).length;
  const first = g.player.name.trim().split(" ")[0] ?? g.player.name;
  const kids = g.people.family.kids;
  const walk =
    kids.length > 0
      ? `${kids[0]} walked out with him, holding his hand and looking at the wrong camera.`
      : `${g.people.family.parent.replace(/^y/, "Y")} was in the directors' box in a coat bought for the occasion.`;
  return {
    title: "The Farewell",
    paras: [
      `The last home game. ${club} gave him a guard of honour, which both teams took seriously for about eleven seconds. ${walk}`,
      here >= 5
        ? `${here} seasons at ${club}, and ${apps} games in all. He was taken off with four minutes left so that the ground could stand up, and the ground stood up. The substitute waiting to come on cried first, which set everybody else off.`
        : `${apps} games, ${new Set(h.map((r) => r.clubId)).size} clubs, and it ended at ${club}. He was taken off with four minutes left so that the ground could stand up, and the ground, which had known him for ${here} season${here === 1 ? "" : "s"}, stood up anyway.`,
      g.chant
        ? `They sang it one more time: ${g.chant.text} He pretended to have something in his eye. Nobody believed him.`
        : `${first} did a lap afterwards in flip-flops, shook the hand of every steward, and left his boots in the centre circle. The groundsman moved them on Monday.`,
    ],
  };
}
