import { getClub, sentences, valueOf } from "./core";
import { seasonHonour, trophyKind } from "./honours";
import { paperFor } from "./press";
import type { Game, Report, SeasonRecord } from "./types";

function h32(a: number, b: number): number {
  let h = (a ^ Math.imul(b + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return (h ^ (h >>> 15)) >>> 0;
}
const take = <T,>(arr: readonly T[], n: number): T => arr[n % arr.length] as T;

export type Mood = "glory" | "good" | "fine" | "poor" | "unseen";

const FANS = [
  "Dave, season-ticket holder",
  "Margaret, Block C",
  "a man in the away end",
  "Colin, who rings the radio phone-in",
  "the woman who does the half-time draw",
  "Big Tony, row F",
  "a nine-year-old with a felt-tip banner",
  "the bloke behind the dugout",
  "Sheila from the ticket office",
  "a man who has been coming since 1974",
];
const SAID: Record<Mood, string[]> = {
  glory: [
    "I've had the date tattooed. My wife is taking it well.",
    "I'd given up asking for this sort of season. I shall now ask for another.",
    "Best I've seen here, and I've seen some things, mostly bad.",
    "I cried in front of my son. He filmed it.",
    "He can have my seat. I'll stand.",
    "I rang in sick for three days. My boss was at the game.",
  ],
  good: [
    "First name on my team sheet. I don't pick the team, but still.",
    "Never hides, that lad. Even when he probably should.",
    "I've stopped shouting at him, which is the highest praise I've got.",
    "Does the simple things. You'd be amazed how few of them do.",
    "Worth the admission, and I say that as a man who gets in free.",
    "My mother likes him, and she's been dead four years.",
  ],
  fine: [
    "He's all right. I've said worse about better.",
    "Steady. You need steady. Nobody sings about it, but you need it.",
    "Had a good March. I'll give him March.",
    "I couldn't pick him out of a line-up, which for that position is a compliment.",
    "Runs about. Means well. We've had far worse.",
    "Ask me again at Christmas.",
  ],
  poor: [
    "I'm not angry. I'm from here. This is just my face.",
    "He'll come good. I said that about the last one as well.",
    "I've seen him play well. I was there. It was a Tuesday.",
    "Form is temporary. So is my patience.",
    "Tries hard, I'll give him that, and I'd rather not have to.",
    "My grandson says he's good on the computer game.",
  ],
  unseen: [
    "Is he the tall one? I thought he'd left.",
    "I'm told he trains well. I don't go to training.",
    "Give the lad a game. Or don't. But do one of them.",
    "I saw him warm up once. Very thorough.",
    "Nice lad. Signs everything. Plays nothing.",
    "I clapped him at the player-of-the-year do. I wasn't sure why.",
  ],
};

export function moodOf(r: { apps: number; rating: number; trophies: string[] }): Mood {
  if (r.apps < 8) return "unseen";
  if (r.trophies.length > 0 || r.rating >= 7.45) return "glory";
  if (r.rating >= 7.0) return "good";
  if (r.rating >= 6.7) return "fine";
  return "poor";
}

/** What the supporters said: the same words for the same season, every time it is read. */
export function fanQuotes(seed: number, key: number, mood: Mood, n: number): string[] {
  const out: string[] = [];
  for (let i = 0; out.length < n && i < n + 6; i++) {
    const h = h32(seed, key * 31 + i);
    const line = `"${take(SAID[mood], h >>> 3)}" - ${take(FANS, (h >>> 11) + i)}`;
    if (!out.some((o) => o.split('" - ')[0] === line.split('" - ')[0] || o.split('" - ')[1] === line.split('" - ')[1]))
      out.push(line);
  }
  return out;
}

const surname = (g: Game) => (g.player.name.trim().split(" ").pop() || g.player.name).toUpperCase();
const statsLine = (
  r: { apps: number; goals: number; assists: number; cs: number | null; rating: number; hats?: number },
  gk: boolean,
) =>
  [
    `${r.apps} game${r.apps === 1 ? "" : "s"}`,
    gk ? null : `${r.goals} goal${r.goals === 1 ? "" : "s"}`,
    gk ? null : `${r.assists} assist${r.assists === 1 ? "" : "s"}`,
    r.cs !== null ? `${r.cs} clean sheet${r.cs === 1 ? "" : "s"}` : null,
    !gk && r.hats ? `${r.hats} hat-trick${r.hats === 1 ? "" : "s"}` : null,
    r.apps > 0 ? `${r.rating.toFixed(2)} average` : null,
  ]
    .filter(Boolean)
    .join(" · ");

function headFor(
  g: Game,
  key: number,
  r: { apps: number; goals: number; rating: number; trophies: string[]; finish: string; clubId: string },
  honour: string | null,
  notes: string[],
): string {
  const s = surname(g);
  const club = getClub(r.clubId).name.toUpperCase();
  const h = h32(g.seed, key + 977);
  const clubPots = r.trophies.filter((t) => !["intl", "award"].includes(trophyKind(t)));
  const all = `${r.finish} ${notes.join(" ")}`;
  if (honour) return take([`${s} AND THE ${honour.toUpperCase()}`, `THE ${honour.toUpperCase()}: ${s} DOES THE LOT`, `${honour.toUpperCase()}! ${s} RUNS OUT OF SHELF`], h);
  if (clubPots.length) return take([`${s} GETS HIS HANDS ON IT`, `SILVER SERVICE: ${s} DELIVERS`, `${s} BRINGS IT HOME`], h);
  if (/Relegated/.test(all)) return take([`DOWN, AND ${s} WITH THEM`, `${club} GO DOWN. ${s} SAYS SORRY`, `THE DROP: ${s} FACES THE MUSIC`], h);
  if (/romoted/.test(all)) return take([`GOING UP: ${s} BOOKS THE BUS`, `UP! ${s} AND ${club} DO IT`, `${s} TAKES ${club} UP`], h);
  if (r.apps < 8) return take([`WHO IS ${s}? A SEASON IN A TRACKSUIT`, `${s} KEEPS THE BENCH WARM`, `${s}: SEEN AT TRAINING, SAY SOURCES`], h);
  if (r.rating >= 7.45) return take([`${s}: BEST IN THE BUILDING`, `SIMPLY ${s}`, `${s} CARRIES ${club}`], h);
  if (g.player.position !== "GK" && r.goals >= 20) return take([`${r.goals}-GOAL ${s} CAN'T STOP`, `${s} HITS ${r.goals}`], h);
  if (r.rating < 6.6) return take([`${s} HAS ONE OF THOSE YEARS`, `LONG SEASON FOR ${s}`, `${s}: 'I'VE PLAYED BETTER'`], h);
  return take([`${s}: ${r.apps} GAMES, NO FUSS`, `STEADY ${s} SEES IT THROUGH`, `${s} DOES HIS BIT`, `ANOTHER YEAR, ANOTHER ${s}`], h);
}

export interface FrontPage {
  paper: string;
  edition: string;
  price: string;
  head: string;
  deck: string;
  story: string;
  stats: string;
  quotes: string[];
  trophies: string[];
  honour: string | null;
}

/** The season report as tomorrow's front page. Everything on it comes from the report itself. */
export function frontPage(g: Game, r: Report): FrontPage {
  const key = g.history.length;
  const gk = g.player.position === "GK";
  const honour = r.honour ?? seasonHonour(r.trophies)?.name ?? null;
  const mood = moodOf(r);
  const club = getClub(r.clubId).name;
  return {
    paper: paperFor(r.clubId, false),
    edition: `End of season special · ${r.season}`,
    price: take(["80p", "£1.10", "Free with a pie", "90p", "£1.20"], h32(g.seed, 5)),
    head: headFor(g, key, r, honour, r.finishNotes),
    deck: `${club}: ${r.finish}${r.trophies.length ? ` · ${r.trophies.join(", ")}` : ""}`,
    story: r.story,
    stats: statsLine(r, gk),
    quotes: fanQuotes(g.seed, key, mood, 3),
    trophies: r.trophies,
    honour,
  };
}

export interface JournalEntry {
  season: string;
  age: number;
  clubId: string;
  club: string;
  league: string;
  loan: boolean;
  headline: string;
  story: string;
  stats: string;
  finish: string;
  choice: string | null;
  /** The best of the season's hat-tricks, in words. */
  hat: string | null;
  /** The wage he was actually paid that season, not what was agreed after it. */
  wage: number | null;
  quote: string;
  trophies: string[];
  honour: string | null;
}
export interface Journal {
  entries: JournalEntry[];
  totals: {
    seasons: number;
    apps: number;
    goals: number;
    assists: number;
    cs: number | null;
    trophies: number;
    earned: number;
    /** What is in the bank today: what is left of the wages after living, tax and spending. */
    savings: number;
    hatTricks: number;
    /** Some seasons were played before wages were written down. */
    earnedPartial: boolean;
    peakValue: number;
    peakOvr: number;
    peakAge: number | null;
    peakClub: string | null;
  };
}

const firstYear = (season: string) => parseInt(season.slice(0, 4), 10);

const WHOLE = /[.!?]["')’”]*$/;

/**
 * A season note saved by an earlier build can stop half-way through a sentence, most often at
 * the decimal point of the average rating ("31 appearances, a 7."). This puts it right from
 * the season's own numbers: the rating is finished where it was cut, any other unfinished
 * sentence is dropped, and a note with nothing whole left is removed so the entry is written
 * from the record. A note that is already whole comes back unchanged.
 */
export function mendNote(note: string, r: { rating: number; apps: number }): string | undefined {
  const t = note.trim();
  const cut = t.match(/(?:^|\s)(?:an?|of|at|averag\w+)\s(\d)\.$/);
  const rating = r.rating.toFixed(2);
  if (cut && r.apps > 0 && rating.startsWith(`${cut[1]}.`)) return `${t}${rating.slice(2)} average.`;
  if (!cut && WHOLE.test(t)) return t;
  const whole = sentences(t).slice(0, -1).join(" ").trim();
  return whole && WHOLE.test(whole) ? whole : undefined;
}

/** Repairs every past season's note in a save. Safe to run on every load. */
export function mendJournal(g: Game): void {
  for (const r of g.history ?? []) {
    if (typeof r.note !== "string") continue;
    const fixed = mendNote(r.note, r);
    if (fixed === undefined) delete r.note;
    else r.note = fixed;
  }
}

function storyFor(g: Game, r: SeasonRecord, i: number): string {
  if (r.note) return r.note;
  const club = getClub(r.clubId).name;
  const year = firstYear(r.season);
  const mem = g.memories.find((m) => m.kind === "moment" && (m.year === year || m.year === year + 1) && m.clubId === r.clubId);
  const lead =
    i === 0
      ? `The first season: ${r.apps} game${r.apps === 1 ? "" : "s"} for ${club}${r.loan ? ", on loan" : ""}.`
      : `${r.apps} game${r.apps === 1 ? "" : "s"} for ${club}${r.loan ? ", on loan" : ""}${r.janFrom ? `, after starting the year at ${getClub(r.janFrom).name}` : ""}.`;
  const end = r.trophies.length ? ` Medals: ${r.trophies.join(", ")}.` : "";
  return `${lead} ${r.finish}.${end}${mem ? ` Remembered for ${mem.text.replace(/\.$/, "")}.` : ""}`;
}

/** The career so far, season by season, newest first: built from what the save already holds. */
export function journal(g: Game): Journal {
  const gk = g.player.position === "GK";
  const entries: JournalEntry[] = g.history.map((r, i) => {
    const year = firstYear(r.season);
    const club = r.trophies.filter((t) => !["intl", "award"].includes(trophyKind(t)));
    const honour = r.honour ?? seasonHonour(club)?.name ?? null;
    const page = g.pages.filter((p) => p.seasonNo === i).sort((a, b) => b.weight - a.weight)[0];
    const life = g.memories.find((m) => m.kind === "life" && (m.year === year || m.year === year + 1));
    return {
      season: r.season,
      age: r.age,
      clubId: r.clubId,
      club: getClub(r.clubId).name,
      league: r.leagueName,
      loan: r.loan,
      headline: page?.head ?? headFor(g, i, r, honour, []),
      story: storyFor(g, r, i),
      stats: statsLine(r, gk),
      finish: r.finish,
      choice: r.choice ?? (life ? life.text : null),
      hat: r.hat ?? null,
      wage: r.wage ?? null,
      quote: fanQuotes(g.seed, i, moodOf(r), 1)[0] ?? "",
      trophies: r.trophies,
      honour,
    };
  });
  const h = g.history;
  let peakValue = 0;
  let peak: SeasonRecord | null = null;
  for (const r of h) {
    peakValue = Math.max(peakValue, r.value ?? valueOf(r.ovr, r.age + 1, r.rating));
    if (!peak || r.ovr > peak.ovr) peak = r;
  }
  const paid = h.filter((r) => r.wage !== undefined);
  return {
    entries: entries.reverse(),
    totals: {
      seasons: h.length,
      apps: h.reduce((a, r) => a + r.apps, 0),
      goals: h.reduce((a, r) => a + r.goals, 0),
      assists: h.reduce((a, r) => a + r.assists, 0),
      cs: h.some((r) => r.cs !== null) ? h.reduce((a, r) => a + (r.cs ?? 0), 0) : null,
      trophies: g.trophies.length,
      earned: paid.reduce((a, r) => a + (r.wage ?? 0) * 52, 0),
      savings: Math.round(g.savings),
      hatTricks: h.reduce((a, r) => a + (r.hats ?? 0), 0),
      earnedPartial: paid.length < h.length,
      peakValue,
      peakOvr: Math.round(g.peakOvr),
      peakAge: peak ? peak.age : null,
      peakClub: peak ? getClub(peak.clubId).name : null,
    },
  };
}
