import { CLUBS } from "./clubs";
import type { League } from "./clubs";
import { clamp, clubInfo, getClub, getLeague } from "./core";
import type { ClubInfo } from "./core";
import type { CardDef, Euro, Game, Rng } from "./types";

/**
 * Continental football: who qualifies from each top flight, what the season
 * in it looks like, and how far the club gets.
 */
type Conf = "UEFA" | "CONMEBOL" | "AFC" | "CONCACAF" | "CAF" | "OFC";
interface Zone {
  conf: Conf;
  /** Finishing places that earn the first, second and third competition. */
  places: [number, number, number];
  /** Which competition the national cup winner goes into (0 = none). */
  cup: 0 | 1 | 2 | 3;
  /** Clubs from here start in the qualifying rounds, in July. */
  qual: boolean;
}

const COMPS: Record<Conf, [string, string | null, string | null]> = {
  UEFA: ["Champions League", "Europa League", "Conference League"],
  CONMEBOL: ["Copa Libertadores", "Copa Sudamericana", null],
  AFC: ["AFC Champions League Elite", "AFC Champions League Two", null],
  CONCACAF: ["CONCACAF Champions Cup", null, null],
  CAF: ["CAF Champions League", "CAF Confederation Cup", null],
  OFC: ["OFC Champions League", null, null],
};
/** How good the field is in each competition, on the same scale as club ratings. */
const LEVEL: Record<Conf, [number, number, number]> = {
  UEFA: [80, 75, 69],
  CONMEBOL: [73, 68, 68],
  AFC: [68, 61, 61],
  CONCACAF: [68, 68, 68],
  CAF: [64, 58, 58],
  OFC: [46, 46, 46],
};

const Z = (conf: Conf, a: number, b: number, c: number, cup: Zone["cup"], qual = false): Zone => ({
  conf,
  places: [a, b, c],
  cup,
  qual,
});

/**
 * Places by top flight, 2026/27. England's sixth place stands in for the
 * League Cup winners' Conference League spot: the game has no League Cup.
 * Leagues modelled with twelve clubs have their places scaled to fit.
 */
export const EURO_ZONES: Record<string, Zone> = {
  pl: Z("UEFA", 4, 1, 1, 2),
  lal: Z("UEFA", 4, 1, 1, 2),
  bun: Z("UEFA", 4, 1, 1, 2),
  sa: Z("UEFA", 4, 1, 1, 2),
  l1f: Z("UEFA", 4, 1, 1, 2),
  ere: Z("UEFA", 3, 1, 1, 2),
  pri: Z("UEFA", 2, 1, 1, 2),
  spl: Z("UEFA", 2, 1, 1, 2, true),
  bel: Z("UEFA", 2, 1, 1, 2),
  tur: Z("UEFA", 2, 1, 1, 2),
  gre: Z("UEFA", 2, 0, 2, 2, true),
  aut: Z("UEFA", 2, 0, 2, 2, true),
  sui: Z("UEFA", 2, 0, 2, 2, true),
  cze: Z("UEFA", 2, 0, 2, 2, true),
  den: Z("UEFA", 2, 0, 2, 2, true),
  nor: Z("UEFA", 2, 0, 2, 2, true),
  pol: Z("UEFA", 2, 0, 2, 2, true),
  swe: Z("UEFA", 1, 0, 2, 2, true),
  cro: Z("UEFA", 1, 0, 2, 2, true),
  isr: Z("UEFA", 1, 0, 2, 2, true),
  cyp: Z("UEFA", 1, 0, 2, 2, true),
  bra: Z("CONMEBOL", 4, 3, 0, 1),
  arg: Z("CONMEBOL", 3, 3, 0, 1),
  j1: Z("AFC", 2, 1, 0, 1),
  kor: Z("AFC", 2, 1, 0, 2),
  aus: Z("AFC", 1, 1, 0, 2),
  spl2: Z("AFC", 3, 1, 0, 1),
  qsl: Z("AFC", 2, 1, 0, 1),
  mls: Z("CONCACAF", 4, 0, 0, 1),
  mex: Z("CONCACAF", 4, 0, 0, 1),
  rsa: Z("CAF", 2, 1, 0, 2),
  mar: Z("CAF", 2, 1, 0, 2),
  nga: Z("CAF", 2, 1, 0, 2),
  chn: Z("AFC", 2, 1, 0, 1),
  ind: Z("AFC", 0, 1, 0, 2),
  uru: Z("CONMEBOL", 4, 4, 0, 1),
  ukr: Z("UEFA", 1, 0, 2, 2, true),
  srb: Z("UEFA", 1, 0, 2, 2, true),
  wal: Z("UEFA", 1, 0, 2, 3, true),
  irl: Z("UEFA", 1, 0, 2, 3, true),
  nzl: Z("OFC", 2, 0, 0, 0),
  // Russian clubs are shut out of European competition, so the league has no places here.
};

/** The top flight whose rules cover this league: itself, or the one above with the same cup. */
function topFlight(L: League): string | null {
  if (EURO_ZONES[L.id]) return L.id;
  for (const id of Object.keys(EURO_ZONES)) {
    const top = getLeague(id);
    if (top.country === L.country && top.cup === L.cup) return id;
  }
  return null;
}

const ORD = (n: number) =>
  `${n}${["th", "st", "nd", "rd"][n % 10 > 3 || (n > 10 && n < 14) ? 0 : n % 10]}`;

export interface Ticket {
  tier: 1 | 2 | 3;
  name: string;
  via: string;
  qual: boolean;
}

/**
 * What a finish earns for next season. The league place and the cup are both
 * looked at and the better one counts; a cup win from a lower division still
 * qualifies, as it does in real life.
 */
export function qualifies(
  L: League,
  place: number,
  cupWin: boolean,
  holder: Euro | null = null,
): Ticket | null {
  const topId = topFlight(L);
  if (!topId) return null;
  const z = EURO_ZONES[topId]!;
  const names = COMPS[z.conf];
  let tier = 0;
  let via = "";
  if (L.id === topId) {
    const [a, b, c] = z.places;
    if (place <= a) tier = 1;
    else if (place <= a + b) tier = 2;
    else if (place <= a + b + c) tier = 3;
    if (tier) via = place === 1 ? "champions" : `${ORD(place)} place`;
  }
  if (cupWin && z.cup && (tier === 0 || z.cup < tier)) {
    tier = z.cup;
    via = `${L.cup} winners`;
  }
  // Winning the thing gets you back into the top one, wherever you finished.
  if (holder && holder.tier <= 2 && tier !== 1) {
    tier = 1;
    via = `${holder.name} holders`;
  }
  while (tier > 1 && !names[tier - 1]) tier -= 1;
  if (!tier) return null;
  return {
    tier: tier as 1 | 2 | 3,
    name: names[tier - 1]!,
    via,
    qual: z.qual && !(holder && via.endsWith("holders")),
  };
}

const hash = (s: string) => {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return (h % 10000) / 10000;
};

/**
 * A club he has just joined was somewhere last season too. Big clubs are
 * usually in it; the same club in the same year always gets the same answer.
 */
function guess(g: Game, ci: ClubInfo): Ticket | null {
  const z = EURO_ZONES[ci.league.id];
  if (!z) return null;
  const u = hash(`${g.seed}:${ci.club.id}:${g.year}`);
  const big = z.places[0] >= 3;
  const names = COMPS[z.conf];
  let tier = 0;
  if (ci.tier === 1) tier = big ? (u < 0.68 ? 1 : u < 0.9 ? 2 : 0) : u < 0.35 ? 1 : u < 0.8 ? 3 : 0;
  else if (ci.tier === 2)
    tier = big ? (u < 0.1 ? 1 : u < 0.32 ? 2 : u < 0.45 ? 3 : 0) : u < 0.3 ? 3 : 0;
  else if (ci.tier === 3) tier = u < 0.06 ? 3 : 0;
  while (tier > 1 && !names[tier - 1]) tier -= 1;
  if (!tier) return null;
  return {
    tier: tier as 1 | 2 | 3,
    name: names[tier - 1]!,
    via: "last season's finish",
    qual: z.qual,
  };
}

export const noEuro = (g: Game, year: number): Euro => ({
  clubId: g.clubId,
  year,
  tier: 0,
  name: "",
  via: "",
  qual: false,
  reach: -1,
  conf: "UEFA",
});

export function ticketFor(g: Game, t: Ticket | null, year: number, L: League): Euro {
  if (!t) return noEuro(g, year);
  const top = topFlight(L);
  return { ...noEuro(g, year), ...t, conf: top ? EURO_ZONES[top]!.conf : "UEFA" };
}

/** The campaign his club is in this season, if any. */
export function euroNow(g: Game): Euro | null {
  const e = g.euro;
  return e && e.tier > 0 && e.clubId === g.clubId && e.year === g.year ? e : null;
}

/** Makes sure the record is about this club and this season: a new club gets its own. */
export function ensureEuro(g: Game): void {
  if (!g.clubId) return;
  if (g.euro && g.euro.clubId === g.clubId && g.euro.year === g.year) return;
  const ci = clubInfo(g.clubMeta, g.clubId);
  g.euro = ticketFor(g, guess(g, ci), g.year, ci.league);
}

const STEP = [-3, 4, 7, 9];
const level = (e: Euro) => LEVEL[e.conf as Conf]?.[e.tier - 1] ?? 75;

/**
 * How far the club gets before he has kicked a ball: 0 out in qualifying,
 * 1 out in the league phase, 2 last sixteen, 3 quarter-final, 4 semi-final,
 * 5 the final. The final itself is his to win or lose.
 */
export function rollReach(e: Euro, rating: number, rng: Rng): number {
  const lv = level(e);
  if (e.qual && rng() > clamp(0.45 + (rating - lv) / 16, 0.25, 0.85)) return 0;
  let reach = 1;
  for (const s of STEP) {
    if (rng() > clamp(0.5 + (rating - lv - s) / 16, 0.06, 0.88)) break;
    reach += 1;
  }
  return reach;
}

/** His chance in the final: the club's, nudged by how good he is for the level. */
export function finalChance(g: Game): number {
  const e = euroNow(g);
  if (!e) return 0.4;
  const ci = clubInfo(g.clubMeta, g.clubId);
  return clamp(0.38 + (ci.rating - level(e) - 6) / 20, 0.2, 0.6);
}

export const EURO_GAMES = [2, 8, 10, 12, 14, 15];
const ROUND = ["", "", "the last sixteen", "the quarter-finals", "the semi-finals", "the final"];

const FOES: Record<string, string[]> = {};
/** A side from somewhere else on the same continent, for the night in question. */
/** Who is still playing qualifiers in July: champions of small leagues, not the big names. */
const QUALIFIER_SIDES: Record<Conf, string[]> = {
  UEFA: [
    "Linfield",
    "Flora Tallinn",
    "KÍ Klaksvík",
    "Lincoln Red Imps",
    "FC Santa Coloma",
    "HJK Helsinki",
    "Žalgiris",
    "Ludogorets",
    "Sheriff Tiraspol",
    "Qarabağ",
    "Dinamo Tbilisi",
    "Shkëndija",
    "Larne",
    "Víkingur Reykjavík",
    "Pyunik",
    "Ballkani",
    "Dinamo Minsk",
    "Hamrun Spartans",
  ],
  CONMEBOL: [
    "Deportivo Táchira",
    "Always Ready",
    "Nacional Asunción",
    "Universitario",
    "Barcelona SC",
  ],
  AFC: ["Kitchee", "Bangkok United", "Selangor", "Lion City Sailors", "Hanoi FC"],
  CONCACAF: ["Saprissa", "Alajuelense", "Comunicaciones", "Cavalier", "Forge FC"],
  CAF: ["Simba", "Young Africans", "ASEC Mimosas", "Petro de Luanda", "Horoya", "Stade Malien"],
  OFC: ["Hekari United", "Rewa", "AS Pirae", "Ifira Black Bird", "Lupe ole Soaga"],
};

export function euroFoe(g: Game, salt: number, qualifier = false): string {
  if (qualifier) {
    const q = QUALIFIER_SIDES[(g.euro?.conf as Conf) ?? "UEFA"];
    return q[(g.seasonNo * 29 + g.year * 13 + g.player.name.length * 5 + salt) % q.length]!;
  }
  const e = g.euro;
  const conf = (e?.conf as Conf) ?? "UEFA";
  const mine = g.clubId ? clubInfo(g.clubMeta, g.clubId).league.country : "";
  const extra: Record<Conf, string[]> = {
    UEFA: [],
    CONMEBOL: ["Peñarol", "Colo-Colo", "Olimpia", "LDU Quito", "Atlético Nacional"],
    AFC: ["Persepolis", "Buriram United", "Shanghai Port", "Johor Darul Ta'zim"],
    CONCACAF: ["Saprissa", "Alajuelense", "Herediano", "Olimpia", "Comunicaciones"],
    CAF: ["Al Ahly", "Zamalek", "Espérance de Tunis", "TP Mazembe", "Simba", "Pyramids", "USM Alger"],
    OFC: ["Hienghène Sport", "Rewa", "AS Tiga Sport", "Solomon Warriors", "Hekari United"],
  };
  const lv = e && e.tier > 0 ? level(e) : 72;
  const key = `${conf}:${mine}:${lv}:${g.clubId}`;
  const pool = (FOES[key] ??= CLUBS.filter((c) => {
    if (c.id === g.clubId) return false;
    const z = EURO_ZONES[c.league];
    if (!z || z.conf !== conf) return false;
    const L = getLeague(c.league);
    if (L.country === mine) return false;
    return Math.abs(L.base + L.spread * (3 - c.tier) - lv) <= 7;
  }).map((c) => c.name));
  const all = [...pool, ...extra[conf]];
  if (!all.length) return "a side nobody had heard of until the draw";
  return all[(g.seasonNo * 53 + g.year * 7 + g.player.name.length * 3 + salt * 17) % all.length]!;
}

export function isContinental(name: string): boolean {
  return Object.values(COMPS).some((n) => n.includes(name));
}

/** The line in the season report, and what the run did for him. */
export function settleEuro(
  g: Game,
  e: Euro,
  played: boolean,
  rng: Rng,
): { note: string; won: boolean } {
  const club = getClub(g.clubId).name;
  let reach = e.reach < 0 ? 1 : e.reach;
  const pts = g.work.euro ?? 0;
  // A good night of his can carry them a round further than they had any right to go.
  if (pts > 0 && reach >= 1 && reach <= 3 && rng() < 0.08 + pts * 0.05) reach += 1;
  const won = reach === 5 && g.work.euroWon === true;
  const c = e.name;
  let note: string;
  if (reach === 0)
    note = `${club}'s ${c} ended in the qualifying rounds in August, on penalties, at midnight, two flights from home.`;
  else if (reach === 1)
    note = `In the ${c}, ${club} went out at the league phase: eight games, ${rng() < 0.5 ? "two" : "three"} wins, and one night the supporters will bring up for years.`;
  else if (reach < 5)
    note = `In the ${c}, ${club} reached ${ROUND[reach]} and went out to ${euroFoe(g, 5)}${reach === 4 ? ", ninety minutes from the final" : ""}.`;
  else
    note = won
      ? `${club} won the ${c}. This is not a typo.`
      : `${club} lost the ${c} final to ${euroFoe(g, 2)}. A runners-up medal is still a medal, a thing nobody has ever said and meant.`;
  if (played) {
    g.meters.media = clamp(g.meters.media + [0, 2, 4, 6, 8, 10][reach]! + (won ? 6 : 0), 0, 100);
    g.meters.fans = clamp(g.meters.fans + [0, 1, 3, 5, 6, 7][reach]! + (won ? 8 : 0), 0, 100);
    if (reach >= 3) {
      g.legacyPts += won ? 3 : reach >= 4 ? 2 : 1;
      if (!won && reach >= 4)
        g.memories.push({
          year: g.year + 1,
          text:
            reach === 5
              ? `the ${c} final that got away`
              : `the ${c} run to ${ROUND[reach]} with ${club}`,
          kind: "moment",
          clubId: g.clubId,
          good: reach < 5,
        });
    }
  }
  e.reach = reach;
  return { note, won };
}

/** What qualifying sounds like in the report. */
export function ticketNote(t: Ticket, club: string): string {
  const tail = t.qual
    ? `the ${t.name} qualifying rounds, which begin in July, before anybody has finished their holiday`
    : `the ${t.name} next season`;
  if (t.via === "champions") return `As champions, ${club} go into ${tail}.`;
  if (/winners$|holders$/.test(t.via)) return `As ${t.via}, ${club} go into ${tail}.`;
  return `${t.via.replace(/^./, (c) => c.toUpperCase())} puts ${club} into ${tail}.`;
}

/* ------------------------------------------------------------------ cards */

/** July, for clubs that have to qualify. Israel has a telling of its own. */
export const EURO_QUALIFIER: CardDef = {
  id: "euro_q",
  title: "Qualifying Round",
  summer: true,
  body: "[It is July. The rest of football is on a beach and {club} are playing|Pre-season has not finished and already it counts: {club} have|The draw was made in a hotel in Switzerland by two men and a glass bowl, and it has given {club}|Nobody at {club} has unpacked from the tour, and here is] a {comp} qualifier [away, two flights and a coach from anywhere|at home, in front of a crowd that has waited all year for this|on a pitch with a running track round it and a goat behind one goal]. The other lot are {foeQ}, who started their season a month ago and look it. Lose and the whole adventure is over before the league fixtures are printed.",
  choices: [
    {
      label: "Take the game by the scruff of the neck.",
      check: { cat: "ovr", diff: 0 },
      win: [
        "You run it from the first whistle and then {star}. {club} are through to the next round, and the travelling fans, all sixty of them, are still in the ground an hour later.",
        { star: 1, euro: 1, fans: 8, media: 5, confidence: 5 },
      ],
      lose: [
        "You try to do everything and manage about half. {club} scrape through anyway, on a deflection in the 88th minute that nobody will be claiming.",
        { fans: 1, morale: -3 },
      ],
    },
    {
      label: "Keep it tight. Nothing daft. Take it home level.",
      win: [
        "A disciplined, joyless, entirely successful evening. {mgr} calls it 'a proper away performance', which is the highest praise he owns.",
        { trust: 7, morale: 3 },
      ],
    },
    {
      label: "Enjoy it. You never thought you'd play in this.",
      win: [
        "The anthem comes out of a tinny speaker, the pitch slopes and it is still one of the best nights you've had in a football shirt. You swap shirts with a plumber. He asks for yours first.",
        { morale: 12, fans: 4, confidence: 3 },
      ],
    },
  ],
};

export const EURO_NIGHTS: CardDef[] = [
  {
    id: "euro_night_away",
    title: "Away Night",
    body: "{comp}, league phase. {foe} away: [a four-hour flight, a coach with a police escort and a hotel where the lift plays the club song|a stadium built into the side of a hill, where the away end is a cage|ninety minutes of flares, whistling and a drum that never stops]. {mgr} has put you in the team and told you, twice, that a point here is a good point.",
    choices: [
      {
        label: "Play your own game. It's the same pitch, give or take.",
        check: { cat: "ment", diff: 1 },
        win: [
          "It takes twenty minutes for the noise to become just noise. After that you are the calmest person in the ground and then, late on, you {star}. {club} win away from home in the {comp}. The away end sings until the police ask them, nicely, to stop.",
          { star: 1, euro: 1, fans: 8, media: 6, confidence: 6 },
        ],
        lose: [
          "The noise does not become just noise. You spend the first half playing the occasion and the second half chasing it. {foe} win by the odd goal. On the flight home nobody puts the film on.",
          { rating: -0.2, confidence: -4, morale: -3 },
        ],
      },
      {
        label: "Do exactly what {mgr} said. A point is a good point.",
        win: [
          "Nil-nil, and you have never worked harder for nothing. {mgr} shakes every hand on the coach. The local paper gives you a six and the phrase 'did his job', which you decide to take as a compliment.",
          { trust: 7, fitness: -2, morale: 3 },
        ],
      },
      {
        label: "Take it all in. Who knows if you'll be back.",
        win: [
          "You walk the pitch an hour before kick-off, take a photo you'll never post and play the whole match with a grin you can't shift. A draw. {Parent} watched it in a pub with the sound up.",
          { morale: 10, fans: 3 },
        ],
      },
    ],
  },
  {
    id: "euro_night_home",
    title: "Under the Lights",
    body: "{comp}, league phase. {foe} are in town, with [a bench worth more than your ground|a manager who has won this twice|four thousand supporters who have drunk the place dry by lunchtime]. The floodlights look different on a night like this. The programme has sold out, which has not happened since [the cup run|the fire|anyone can remember].",
    choices: [
      {
        label: "Get at them early. They won't have had a night like this either.",
        check: { cat: "phys", diff: 1 },
        win: [
          "The first tackle of the night is yours and the whole ground hears it. {club} are in front inside ten minutes and you {star} before half-time. {foe} leave with nothing but a complaint about the pitch.",
          { star: 1, euro: 1, fans: 10, media: 7, confidence: 5 },
        ],
        lose: [
          "You get at them early. They pass round you, patiently, like men moving furniture. {foe} win it without sweating, and their captain swaps shirts with you out of what looks like kindness.",
          { rating: -0.2, morale: -4, fitness: -2 },
        ],
      },
      {
        label: "Respect them. Stay in it, and see what the last twenty bring.",
        check: { cat: "ment", diff: 0 },
        win: [
          "For seventy minutes it is a siege. Then they tire, or get bored, and {club} nick a goal you had a hand in. One-nil. It is the kind of win that gets a DVD.",
          { assists: 1, euro: 1, trust: 6, fans: 6 },
        ],
        lose: [
          "For seventy minutes it is a siege, and in the seventy-first the wall comes down. A narrow defeat, an honourable one. Nobody has ever enjoyed an honourable defeat.",
          { trust: 2, morale: -2 },
        ],
      },
    ],
  },
  {
    id: "euro_night_last",
    title: "Matchday Eight",
    body: "Last game of the {comp} league phase, and the table is so tight that [a win puts {club} through and a draw needs two other results and a calculator|nobody at the club is certain what {club} need, including the man employed to know|a goal either way moves {club} six places]. {foe} are the visitors. {mgr} has a tablet on the bench showing the other scores and has promised not to look at it.",
    choices: [
      {
        label: "Just win. Let somebody else do the sums.",
        check: { cat: "ovr", diff: 1 },
        win: [
          "You ignore the tablet, the radio and the man in the front row holding up fingers. With the clock running down you {star}. {club} are through, and it turns out a draw would have done.",
          { star: 1, euro: 2, fans: 9, media: 6 },
        ],
        lose: [
          "You ignore the tablet. The tablet does not ignore you: a goal in another country, in the 93rd minute, and {club} needed one more. It is explained to you three times in the dressing room and you still don't follow it.",
          { morale: -5, confidence: -2 },
        ],
      },
      {
        label: "Ask the bench what you need, every five minutes.",
        win: [
          "You become the team's unofficial mathematician. By the end {mgr} is holding up the tablet so you can read it from the pitch. {club} do just enough, which is the exact amount you were aiming for.",
          { euro: 1, trust: 4, morale: 3 },
        ],
      },
    ],
  },
];

export const EURO_KNOCKOUTS: CardDef[] = [
  {
    id: "euro_ko_second",
    title: "Second Leg",
    body: "{comp} knockout round, second leg, at home. {club} lost the first one by a goal to {foe2}, in a match remembered mainly for [a penalty nobody saw|a red card for their kit man|the fog]. The ground is full an hour before kick-off. Somebody has made a banner with your name on it, spelled nearly right.",
    choices: [
      {
        label: "Be the one who turns the tie.",
        check: { cat: "ovr", diff: 2 },
        win: [
          "Level on aggregate by half-time. Then, with ten minutes left and the whole place standing, you {star}. {club} go through. Grown adults are crying into scarves. One of them is the chairman.",
          { star: 1, euro: 2, fans: 12, media: 9, confidence: 7 },
        ],
        lose: [
          "You try to turn the tie on your own, which is not how ties turn. {foe2} score on the break and go through. The banner is still up at full time. That is somehow the worst part.",
          { rating: -0.2, morale: -6, fans: 1 },
        ],
      },
      {
        label: "Patience. One goal is all it needs, and there are ninety minutes to find it.",
        check: { cat: "ment", diff: 1 },
        win: [
          "It arrives in the 84th minute, scruffy and perfect, from a move you started. Extra time, then penalties, then bedlam. {club} are through. You will never be able to describe the noise.",
          { assists: 1, euro: 2, fans: 9, trust: 5, fitness: -3 },
        ],
        lose: [
          "The one goal never comes. Nil-nil on the night, out by the goal from the first leg. {mgr} says the lads 'left everything out there', and for once it is simply true.",
          { morale: -4, fitness: -3, trust: 2 },
        ],
      },
    ],
  },
  {
    id: "euro_ko_extra",
    title: "Extra Time",
    body: "{comp} knockout round. Level with {foe2} after two legs and ninety more minutes, and now extra time, in [rain that is coming in sideways|a heat nobody packed for|a silence that sounds like {crowd} people holding their breath]. Your legs went some time ago. {mgr} is asking who still has something left.",
    choices: [
      {
        label: "Say you're fine. You are not fine.",
        check: { cat: "phys", diff: 2 },
        win: [
          "You find a run from somewhere, a place you will pay for all week. In the 118th minute you {star}. {club} are through, and you are carried off the pitch, partly in celebration and partly because you can't walk.",
          { star: 1, euro: 2, fans: 11, media: 8, fitness: -6 },
        ],
        lose: [
          "You say you're fine. In the 110th minute your calf disagrees, in front of everyone. {club} go out on penalties, which you watch from the bench with an ice pack and a blanket.",
          { fitness: -8, morale: -5, missed: 0.04 },
        ],
      },
      {
        label: "Tell the truth. Somebody fresher should have it.",
        win: [
          "{mgr} looks at you for a second longer than is comfortable, then nods. The lad who comes on wins the corner that wins the tie. Nobody writes about the substitution. {mgr} mentions it, once, in the car park.",
          { trust: 8, euro: 1, fitness: 2 },
        ],
      },
    ],
  },
];

export const EURO_FINAL: CardDef = {
  id: "euro_final",
  title: "The Final",
  body: "The {comp} final. {club} against {foe2}, in a stadium neither of you has played in, in a city that has doubled its prices for the week. {Parent} is up in the stand in a scarf bought outside for three times its worth. Level with twenty minutes to go. [Nobody in the ground is sitting down|The noise has become one long note|Even the photographers have stopped pretending to be neutral].",
  choices: [
    {
      label: "Ask for the ball. Every time.",
      check: { cat: "ovr", p: (g) => finalChance(g) + 0.04 },
      win: [
        "You want it every time, and in the 86th minute you get it where it matters and {star}. It finishes 2-1. {club} are champions of the lot of them. You are handed a medal by a man you recognise from the news, and a trophy that is much heavier than it looks.",
        { star: 1, euroWon: true, fans: 16, media: 14, confidence: 10, legacy: 2 },
      ],
      lose: [
        "You want it every time. In the 88th minute it is taken off you, forty yards from your own goal, and that is the final: 2-1 to {foe2}. The medal is silver. You take it off before the bottom of the steps, and the cameras catch that too.",
        { rating: -0.3, morale: -9, confidence: -5, media: 4 },
      ],
    },
    {
      label: "Do your job. Finals are won by people doing their jobs.",
      check: { cat: "ment", p: (g) => finalChance(g) },
      win: [
        "You do your job, and so does everybody else, and in extra time that turns out to be enough: 1-0, after a hundred and twenty minutes. {club} win the {comp}. The photograph that goes round the world has you at the edge of it, mid-shout, which {Parent} frames anyway.",
        { euroWon: true, trust: 8, fans: 12, media: 9, confidence: 6, legacy: 1 },
      ],
      lose: [
        "You do your job. {foe2} do theirs slightly better, once, from a corner. 1-0 to them. Runners-up. On the plane home somebody says 'we'll be back', and nobody has the heart to answer.",
        { morale: -7, trust: 3 },
      ],
    },
  ],
};

export const EURO_CARD_IDS = new Set(
  [EURO_QUALIFIER, ...EURO_NIGHTS, ...EURO_KNOCKOUTS, EURO_FINAL].map((d) => d.id),
);
