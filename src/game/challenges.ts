import { rngFrom } from "./core";
import { careerSummary, newGame } from "./engine";
import type { Game, Mode, PlayerSetup } from "./types";

export interface Challenge {
  id: string;
  code: string;
  name: string;
  blurb: string;
  goal: string;
  mode?: Mode;
  startClub?: string;
  done: (g: Game) => boolean;
}

const has = (g: Game, re: RegExp) => g.trophies.some((t) => re.test(t.name));

export const CHALLENGES: Challenge[] = [
  {
    id: "hatters",
    code: "HAT",
    name: "Edgeley To Everything",
    blurb: "Start at Stockport County. Never leave the North West. Win the lot.",
    goal: "Win a Premier League title and a cup without ever leaving the North West.",
    mode: "northwest",
    startClub: "stockport-county",
    done: (g) => has(g, /^Premier League title$/) && has(g, /Cup|Trophy/),
  },
  {
    id: "furniture",
    code: "ONE",
    name: "Part Of The Furniture",
    blurb: "One club, start to finish. They'll name a car park after you.",
    goal: "Play 15 seasons and never sign for a second club (loans count against you).",
    done: (g) => {
      const s = careerSummary(g);
      return s.clubs.length === 1 && s.seasons >= 15;
    },
  },
  {
    id: "suitcase",
    code: "BAG",
    name: "Have Boots, Will Travel",
    blurb: "A career measured in removal vans.",
    goal: "Play for at least 8 clubs.",
    done: (g) => careerSummary(g).clubs.length >= 8,
  },
  {
    id: "ibuprofen",
    code: "OLD",
    name: "Ibuprofen",
    blurb: "Keep going. Then keep going after that.",
    goal: "Make a league appearance at the age of 40 or older.",
    done: (g) => g.history.some((h) => h.age >= 40 && h.apps > 0),
  },
  {
    id: "altrincham",
    code: "ALT",
    name: "Moss Lane To Wembley",
    blurb: "Start in non-league at Altrincham. Finish with a cap for your country.",
    goal: "Start at Altrincham and win at least one international cap.",
    startClub: "altrincham",
    done: (g) => g.caps >= 1,
  },
  {
    id: "lunch",
    code: "SOL",
    name: "Lunch At Three",
    blurb: "Go to Spain. Stay for the weather. Leave with the league.",
    goal: "Win La Liga.",
    done: (g) => has(g, /^La Liga title$/),
  },
];

export const challengeById = (id: string | null) =>
  id ? (CHALLENGES.find((c) => c.id === id) ?? null) : null;

/** A code two people can type in to play the same career: same start, same dice. */
export function seedCode(g: Pick<Game, "seed" | "challenge">): string {
  const ch = challengeById(g.challenge);
  return `${ch?.code ?? "LWU"}-${g.seed.toString(36).toUpperCase().padStart(6, "0")}`;
}

export function parseCode(raw: string): { challenge: string | null; seed: number } | null {
  const m = /^([A-Z]{3})-([0-9A-Z]{1,7})$/.exec(raw.trim().toUpperCase());
  if (!m) return null;
  const seed = parseInt(m[2] ?? "", 36);
  if (!Number.isFinite(seed) || seed < 0 || seed > 0xffffffff) return null;
  if (m[1] === "LWU") return { challenge: null, seed };
  const ch = CHALLENGES.find((c) => c.code === m[1]);
  return ch ? { challenge: ch.id, seed } : null;
}

export function startCareer(
  p: PlayerSetup,
  seed: number,
  challengeId: string | null,
  startClub: string | null = null,
): Game {
  const ch = challengeById(challengeId);
  const r = rngFrom(seed);
  const g = newGame({ ...p, mode: ch?.mode ?? p.mode }, r.rng, {
    // A challenge's own start still wins; an ordinary career still gets its original random offers.
    startClub: ch?.startClub ?? startClub,
  });
  g.seed = seed >>> 0;
  g.challenge = ch?.id ?? null;
  g.rngState = r.state();
  return g;
}

export function challengeResult(g: Game): { name: string; goal: string; done: boolean } | null {
  const ch = challengeById(g.challenge);
  return ch ? { name: ch.name, goal: ch.goal, done: ch.done(g) } : null;
}
