import { CLUBS } from "./clubs";
import {
  catAvg,
  clamp,
  clubInfo,
  compact,
  fresh,
  getClub,
  money,
  myClub,
  overall,
  pick,
  rnd,
  roundMoney,
} from "./core";
import { GIRLFRIEND_NAMES } from "./partner";
import { SURNAMES } from "./data";
import { comeback, localManager, realAt } from "./managers";
import type { AgentStyle, Game, MgrStyle, People, Report, Rng } from "./types";

/** Surnames for the man he is always compared with: a wide pool, nobody famous, never the same twice. */
export const RIVAL_SURNAMES = [
  "Hargreaves",
  "Okafor",
  "Pemberton",
  "Mullins",
  "Ashworth",
  "Baptiste",
  "Kowalski",
  "Tindall",
  "Whitlock",
  "Adeyemi",
  "Castellanos",
  "Proudfoot",
  "Lindqvist",
  "Brannigan",
  "Osei",
  "Fairclough",
  "Moretti",
  "Stubbs",
  "Ravensdale",
  "Duarte",
  "McAllister",
  "Entwistle",
  "Sorensen",
  "Garrity",
  "Holloway",
  "Achterberg",
  "Bellweather",
  "Cardozo",
  "Dalgleish",
  "Eze-Lambert",
  "Featherby",
  "Grimshaw",
  "Halvorsen",
  "Iwuchukwu",
  "Jankowski",
  "Kettlewell",
  "Lacroix",
  "Marchetti",
  "Nwosu",
  "Oyelaran",
  "Pilkington",
  "Quarshie",
  "Rosales",
  "Szabo",
  "Thackeray",
  "Underhill",
  "Vasquez-Hart",
  "Winterbottom",
  "Yeboah-Clarke",
  "Zielinski",
];
/** A rival's name: a surname none of his earlier rivals had, and not his own. */
export function rivalName(
  g: { notes?: Record<string, string>; player?: { name: string } },
  rng: Rng,
): string {
  const used = (g.notes?.["rivals"] ?? "").split("|").filter(Boolean);
  const own = g.player?.name.split(" ").pop() ?? "";
  const pool = RIVAL_SURNAMES.filter((n) => !used.includes(n) && n !== own);
  const surname = pick(rng, pool.length ? pool : RIVAL_SURNAMES);
  if (g.notes) g.notes["rivals"] = [...used, surname].join("|");
  return `${pick(rng, FIRST_NAMES)} ${surname}`;
}

export const FIRST_NAMES = [
  "Danny",
  "Kyle",
  "Jordan",
  "Callum",
  "Reece",
  "Tyrone",
  "Mateo",
  "Luca",
  "Jamal",
  "Connor",
  "Ollie",
  "Declan",
  "Nathan",
  "Yusuf",
  "Sean",
  "Lewis",
  "Andre",
  "Kai",
  "Rhys",
  "Gethin",
];
/** Who a new career's first partner is drawn from. */
export const PARTNER_NAMES = GIRLFRIEND_NAMES;
export const KID_NAMES = ["Alfie", "Mia", "Leo", "Ruby", "Teddy", "Isla", "Noah", "Elsie"];

export const MGR_STYLES: { id: MgrStyle; blurb: string; line: string }[] = [
  {
    id: "Hairdryer",
    blurb: "Shouts. Trust swings hard both ways.",
    line: "delivers his thoughts from a distance of about four inches, at a volume that sets off a car alarm",
  },
  {
    id: "Tactician",
    blurb: "Whiteboards. Rewards players who think.",
    line: "has drawn eleven magnets on a whiteboard and would like to know why you were not where your magnet was",
  },
  {
    id: "Man-Manager",
    blurb: "Arm round the shoulder. Good for morale.",
    line: "puts an arm round your shoulder, asks after your family by name, and only then mentions the second goal",
  },
  {
    id: "Pragmatist",
    blurb: "Trusts experience. Wary of teenagers.",
    line: "says he doesn't care how it looks as long as it's a clean sheet, and that he has never trusted a player under twenty-five",
  },
];
const AGENT_STYLES: AgentStyle[] = ["Shark", "Old School", "Family Friend"];
export const AGENT_BLURB: Record<AgentStyle, string> = {
  Shark: "Gets you more money. Occasionally loses you the deal.",
  "Old School": "Handshakes and long lunches. Steady.",
  "Family Friend": "Knows your family. Never walks away, never asks for much.",
};
const MENTOR_ROLES = [
  "the kit man who has washed every shirt you've ever worn",
  "the coach who ran your under-12s from the boot of an estate car",
  "your old PE teacher, who still calls you by your surname",
  "a retired centre-half who took you under a large and heavily strapped wing",
  "the scout who first wrote your name in a notebook",
];

export function newPeople(rng: Rng, year: number, ovr: number, mgrName: string): People {
  const rivalName = `${pick(rng, FIRST_NAMES)} ${pick(rng, RIVAL_SURNAMES)}`;
  return {
    manager: { name: mgrName, style: pick(rng, MGR_STYLES).id, since: year },
    rival: {
      name: rivalName,
      clubId: "",
      ovr: ovr + rnd(rng, -1, 4),
      potential: 70 + 18 * Math.pow(rng(), 1.3),
      trophies: 0,
      ahead: 0,
      seasons: 0,
      retired: false,
    },
    mentor: {
      name: `${pick(rng, ["Stan", "Reg", "Mick", "Les", "Frank", "Norman", "Derek", "Wilf"])} ${pick(rng, SURNAMES)}`,
      role: pick(rng, MENTOR_ROLES),
    },
    agent: {
      name: `${pick(rng, ["Barry", "Clive", "Dominic", "Ray", "Howard", "Vince", "Malcolm"])} ${pick(rng, SURNAMES)}`,
      style: pick(rng, AGENT_STYLES),
    },
    family: {
      parent: rng() < 0.6 ? "your mum" : "your dad",
      partner: null,
      crush: pick(rng, PARTNER_NAMES),
      since: 0,
      married: null,
      kids: [],
      divorced: false,
      bond: 70,
      job: "",
      born: [],
    },
  };
}

/**
 * Puts a new manager in the dugout. `since` is the year he took the job. Top clubs start with
 * their real manager; `replace` means the man in the job at this club has just gone.
 */
export function setManager(g: Game, rng: Rng, since: number, replace = false): void {
  const since0 = since;
  if (replace) g.flags[`gone:${g.clubId}`] = g.year;
  // Managers this career has already seen the back of do not walk back in.
  const gone = (g.notes["gaffers"] ?? "").split("|").filter(Boolean);
  if (replace && g.manager && !gone.includes(g.manager)) gone.push(g.manager);
  if (gone.length) g.notes["gaffers"] = gone.slice(-60).join("|");
  // Nor does the man he has just played for somewhere else turn up in the next dugout.
  const under = (g.notes["under"] ?? "").split("|").filter(Boolean);
  if (g.manager && !under.includes(g.manager)) under.push(g.manager);
  if (under.length) g.notes["under"] = under.slice(-6).join("|");
  let name = localManager(g.clubId ? myClub(g).league.country : "ENG", rng, [
    g.manager,
    ...gone,
    ...under,
  ]);
  const style = pick(rng, MGR_STYLES).id;
  const real = realAt(g, g.clubId);
  const came = real ? null : comeback(g, g.clubId);
  const back = came && !gone.includes(came) ? came : null;
  if (real && real[0] !== g.manager) {
    name = real[0];
    since = real[1] ? Math.min(real[1], g.year) : Math.min(since, 2026);
  } else if (back) {
    name = back;
    since = Math.min(since, g.year);
    g.notes[`back:${back}`] = g.clubId;
  }
  // The new man is never the old man: not the one just sacked, nor anyone already shown the door.
  const old = g.manager || g.people?.manager?.name || "";
  if (replace && (name === old || gone.includes(name))) {
    name = localManager(g.clubId ? myClub(g).league.country : "ENG", rng, [old, ...gone, ...under]);
    since = since0;
  }
  g.manager = name;
  g.people.manager = { name, style, since };
}

/**
 * A manager who has gone is gone from every scene still to come: stories already written for
 * the rest of the season are handed to the man now in the job.
 */
export function handOver(g: Game, old: string): void {
  const now = g.manager;
  if (!old || !now || old === now) return;
  const swap = (t: string) => t.split(old).join(now);
  for (let i = Math.max(0, g.cardIndex); i < g.cards.length; i++) {
    const c = g.cards[i];
    if (!c) continue;
    c.title = swap(c.title);
    c.body = swap(c.body);
    for (const ch of c.choices) {
      ch.label = swap(ch.label);
      ch.win.text = swap(ch.win.text);
      if (ch.lose) ch.lose.text = swap(ch.lose.text);
    }
  }
}

export const mgrBlurb = (style: MgrStyle) => MGR_STYLES.find((m) => m.id === style)?.blurb ?? "";

/** Swaps agents and says who has gone and who has arrived. */
export function newAgent(g: Game, rng: Rng): string {
  const old = g.people.agent.name;
  // A man who has been sacked does not come back under the same first name.
  const firsts = [
    "Jonty",
    "Piers",
    "Marco",
    "Seb",
    "Zak",
    "Rupert",
    "Dean",
    "Giles",
    "Nico",
    "Barney",
  ];
  const gone = (g.notes["agents"] ?? "").split("|").filter(Boolean);
  gone.push(old.split(" ")[0] ?? old);
  g.notes["agents"] = [...new Set(gone)].join("|");
  const first = pick(rng, firsts);
  const free = firsts.filter((f) => !gone.includes(f));
  g.people.agent = {
    name: `${gone.includes(first) ? (free[0] ?? `${first} Jr`) : first} ${pick(rng, SURNAMES)}`,
    style: "Shark",
  };
  return `${old} has been thanked for the years, by text, and took it better than you deserved. Your new agent is ${g.people.agent.name}, a Shark. ${AGENT_BLURB.Shark}`;
}

/** When the old comparison retires, the papers find a younger one. */
export function nextRival(g: Game, rng: Rng): string {
  const old = g.people.rival;
  const mine = overall(g);
  const age = 20 + Math.floor(rng() * 3);
  const surname = g.player.name.split(" ").pop() ?? g.player.name;
  g.people.rival = {
    name: (() => {
      // The man before him counts as used, whenever the save was made.
      const was = old.name.split(" ").pop() ?? "";
      const used = (g.notes["rivals"] ?? "").split("|").filter(Boolean);
      if (was && !used.includes(was)) g.notes["rivals"] = [...used, was].join("|");
      return rivalName(g, rng);
    })(),
    clubId: "",
    ovr: clamp(mine - rnd(rng, 3, 8), 55, 86),
    potential: 74 + 14 * Math.pow(rng(), 1.3),
    trophies: 0,
    ahead: 0,
    seasons: 0,
    retired: false,
    ageDiff: age - (g.age + 1),
    since: g.year + 1,
  };
  placeRival(g, rng);
  const r = g.people.rival;
  return `With ${old.name} retired, the papers needed someone new to measure you against and have found him: ${r.name}, ${age}, of ${getClub(r.clubId).name}, already being called 'the new ${surname}'. He is rated ${Math.round(r.ovr)}. You have been asked what advice you'd give him. You have several suggestions.`;
}

export function placeRival(g: Game, rng: Rng): boolean {
  const r = g.people.rival;
  const all = CLUBS.filter((c) => c.id !== g.clubId)
    .map((c) => clubInfo(g.clubMeta, c.id))
    .filter((ci) => !ci.league.money);
  const near = all.filter((ci) => Math.abs(ci.rating - r.ovr) <= 3.5);
  const pool = near.length
    ? near
    : [...all].sort((a, b) => Math.abs(a.rating - r.ovr) - Math.abs(b.rating - r.ovr)).slice(0, 4);
  const to = pick(rng, pool).club.id;
  const moved = to !== r.clubId;
  r.clubId = to;
  return moved;
}

/**
 * A handle the way footballers have them: whole words from the name, joined
 * with an underscore. Never a position code, never half a word.
 */
export function handleFor(name: string): string {
  const words = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['\u2019.]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (!words.length) return "@the_player";
  const first = words[0]!;
  const last = words[words.length - 1]!;
  if (words.length === 1) return `@${first}`;
  const both = `${first}_${last}`;
  if (both.length <= 18) return `@${both}`;
  // Too long for a handle: use one whole name rather than chopping either.
  return `@${last.length <= 18 ? last : first}`;
}

export const handleOf = (g: Game) => handleFor(g.player.name);

/** Swaps an old-style handle (@robspitz_st, position stuck on the end) in saved text for the current one. */
export const cleanHandle = (g: Game, text: string) =>
  text.replace(
    new RegExp(`@[a-z0-9]+_${g.player.position.toLowerCase()}(?![a-z0-9_])`, "g"),
    handleOf(g),
  );

export function addPost(g: Game, text: string): void {
  // The same words are never posted twice: likes aside, a repeat is dropped.
  const bare = (t: string) => t.replace(/ \([\d.,]+[km]? likes\)$/, "");
  if (g.posts.some((p) => bare(p) === bare(text))) return;
  g.posts = [text, ...g.posts].slice(0, 5);
  g.notes["postYear"] = String(g.year);
}
/** Old posts drop off the feed: nothing about being nineteen at a club he left years ago. */
export function agePosts(g: Game): void {
  const last = Number(g.notes["postYear"] ?? g.year);
  g.posts = g.year - last >= 2 ? [] : g.posts.slice(0, 2);
}

const likes = (g: Game, rng: Rng) => compact(Math.max(3, g.followers * rnd(rng, 0.04, 0.3)));

export function momentPost(g: Game, good: boolean, title: string, rng: Rng): string {
  const h = handleOf(g);
  const club = getClub(g.clubId).name;
  const text = good
    ? pick(rng, [
        `'Limbs.'`,
        `'Not bad for a ${g.age}-year-old.'`,
        `'${club}. That's the post.'`,
        `'Mum's rung. She says I should have passed.'`,
        `'Scenes. Absolute scenes. Back in training Monday.'`,
        `a photo of his own boots, captioned '${title}'`,
      ])
    : pick(rng, [
        `'We go again.'`,
        `a black square, deleted after four minutes`,
        `'Hold my hands up. Sorry to the fans who travelled.'`,
        `'Phone's going in a drawer for a week.'`,
        `'On me, that. Not the pitch, whatever the gaffer says.'`,
      ]);
  return `${h}: ${text} (${likes(g, rng)} likes)`;
}

interface SeasonInfo {
  rating: number;
  share: number;
  place: number;
  n: number;
  leagueMove: "up" | "down" | null;
  trophies: string[];
}

/** Everything that happens around the football: the gaffer's job, the rival, the money, the phone. */
export function seasonPeople(
  g: Game,
  s: SeasonInfo,
  rng: Rng,
): { notes: string[]; rival: Report["rival"] } {
  const notes: string[] = [];
  const m = g.people.manager;
  const meter = (k: keyof Game["meters"], d: number) => {
    g.meters[k] = clamp(g.meters[k] + d, 0, 100);
  };

  // The gaffer's way of doing things
  if (s.rating > 0) {
    if (m.style === "Hairdryer") {
      meter("trust", (s.rating - 6.8) * 6);
      meter("confidence", s.rating < 6.6 ? -4 : s.rating >= 7.2 ? 3 : 0);
    } else if (m.style === "Man-Manager") {
      meter("morale", 5);
      meter("confidence", 3);
    } else if (m.style === "Tactician") {
      meter("trust", clamp((catAvg(g, "ment") - myClub(g).league.base) / 3, -4, 4));
    } else {
      meter("trust", g.age >= 27 ? 4 : g.age <= 20 ? -4 : 0);
    }
  }

  // The gaffer's job
  if (!g.parentClubId) {
    const bottomHalf = s.place > s.n * 0.6;
    // A giant that finishes like an also-ran changes its manager.
    const flop = myClub(g).tier === 1 && s.place > Math.max(4, Math.round(s.n * 0.3));
    const pSack =
      s.leagueMove === "down"
        ? 0.6
        : flop && !s.trophies.length
          ? 0.85
          : s.leagueMove === "up" || s.trophies.length
            ? 0.03
            : // About one club in four changes its manager in an ordinary year.
              (bottomHalf ? 0.36 : 0.13) + (g.year - m.since >= 4 ? 0.08 : 0);
    // A man appointed during the season is given the summer, unless he took them down.
    const midSeason = g.flags["mgrMid"] === g.year;
    if (rng() < (midSeason ? (s.leagueMove === "down" ? 0.2 : 0.02) : pSack)) {
      const old = m.name;
      const left = s.leagueMove === "up" || s.trophies.length > 0;
      const years = Math.max(1, g.year + 1 - m.since);
      setManager(g, rng, g.year + 1, true);
      // A summer appointment: he is introduced once, in pre-season, and never again.
      g.flags["mgrSummer"] = g.year + 1;
      const nm = g.people.manager;
      const bye =
        g.meters.trust >= 60
          ? ` ${old} rang you himself before the statement went out, after ${years} year${years === 1 ? "" : "s"} in the job. He said to keep doing what you're doing. You will miss him.`
          : ` After ${years} year${years === 1 ? "" : "s"}, ${old} left without saying goodbye to you in particular.`;
      const fancied =
        rng() < clamp(0.55 + (s.rating > 0 ? (s.rating - 6.8) * 0.4 : -0.2), 0.15, 0.9);
      g.flags["sackings"] = (g.flags["sackings"] ?? 0) + 1;
      // A new man starts everybody from scratch: favourites and outcasts alike.
      const was = g.meters.trust;
      const reset =
        was >= 75
          ? " Everything you had built with the old man counts for nothing now; you are a name on a list again."
          : was <= 35
            ? " Whatever the old man thought of you went out of the door with him. A clean slate."
            : "";
      if (fancied) {
        g.meters.trust = clamp(56 + (s.rating > 0 ? (s.rating - 6.8) * 10 : 0), 50, 64);
        notes.push(
          `${old} has ${left ? "left for a bigger job, as successful men do" : "been sacked, with the club's 'sincere thanks'"}. ${bye} His replacement, appointed for ${nm.since}, is ${nm.name}, a ${nm.style}. ${mgrBlurb(nm.style)} He has asked the staff about you and nodded at the answers.${reset}`,
        );
      } else {
        g.meters.trust = clamp(38 + (s.rating > 0 ? (s.rating - 6.8) * 8 : -4), 26, 44);
        notes.push(
          `${old} has ${left ? "left for a bigger job" : "been sacked. He cleared his office in a carrier bag"}. ${bye} His replacement, appointed for ${nm.since}, is ${nm.name}, a ${nm.style}. ${mgrBlurb(nm.style)} He does not obviously fancy you, and called you by the wrong name twice in one meeting.${reset}`,
        );
      }
    }
  }

  // The rival
  let rival: Report["rival"] = null;
  const r = g.people.rival;
  const mine = Math.round(overall(g));
  if (r.retired && g.age < 37 && !g.parentClubId) {
    // The old comparison has gone; a new one is introduced, by name, the season after.
    notes.push(nextRival(g, rng));
  } else if (!r.retired) {
    const a = g.age + (r.ageDiff ?? 0);
    const gain =
      a < 28
        ? ((3.1 * (28 - a)) / 12) *
          clamp((r.potential - r.ovr) / 10, 0.05, 1.1) *
          rnd(rng, 0.6, 1.25)
        : 0;
    const dec = a >= 30 ? 0.4 * (a - 29) * rnd(rng, 0.7, 1.3) : 0;
    r.ovr = clamp(r.ovr + gain - dec, 40, 95);
    r.seasons += 1;
    const cur = r.clubId ? clubInfo(g.clubMeta, r.clubId) : null;
    let moved = false;
    const justMoved = g.flags["rvMoved"] !== undefined && g.year - g.flags["rvMoved"] <= 1;
    if (!justMoved && (!cur || Math.abs(cur.rating - r.ovr) > 5 || rng() < 0.12))
      moved = placeRival(g, rng);
    // Every so often the club that signs him is yours.
    if (
      moved &&
      !g.parentClubId &&
      g.clubSeasons >= 1 &&
      !g.flags["rv_mate"] &&
      Math.abs(myClub(g).rating - r.ovr) <= 4 &&
      rng() < 0.2
    )
      r.clubId = g.clubId;
    const ci = clubInfo(g.clubMeta, r.clubId);
    if (rng() < (ci.tier === 1 ? 0.14 : 0.03)) r.trophies += 1;
    const his = Math.round(r.ovr);
    const ahead = mine >= his;
    if (ahead) r.ahead += 1;
    const mate = r.clubId === g.clubId;
    const where = mate
      ? `${r.name} ${moved ? `has signed for ${ci.club.name}, your club, to play in your position` : `is still in your dressing room at ${ci.club.name}`}, ${his} overall`
      : `${r.name}${moved ? ` has moved to ${ci.club.name}` : ` is at ${ci.club.name}`}, ${his} overall`;
    let line: string;
    if (a >= 34 && (r.ovr < 62 || rng() < 0.3)) {
      r.retired = true;
      line = `${r.name} has retired at ${a}, and will now explain football on the television - to you, specifically, it will feel.`;
    } else if (mine - his >= 4)
      line = `${where}. You are ${mine}. ${fresh(
        g,
        "rv:far",
        [
          "He has stopped liking your posts.",
          "His agent has stopped mentioning you in interviews, which is its own kind of mention.",
          "He was asked about you on the radio and talked about the weather.",
          "He has started saying comparisons are 'for the media'.",
        ],
        rng,
      )}`;
    else if (mine === his)
      // Level is level: nobody is "narrowly ahead" on the same number.
      line = `${where}. So are you. ${fresh(
        g,
        "rv:level",
        [
          "Dead level, which satisfies nobody, least of all the two of you.",
          "The same number, to the point. The papers have printed it in a box.",
          "Level. He will have checked twice, and so have you.",
          "Nothing in it. Your families have agreed not to discuss it in the supermarket.",
        ],
        rng,
      )}`;
    else if (ahead)
      line = `${where}. You are ${mine}: ${fresh(
        g,
        "rv:nose",
        [
          "a nose in front. He will have noticed. He notices everything.",
          "just ahead. He knows the numbers as well as you do, and checks them as often.",
          "in front by a whisker, and he has hired a new fitness coach.",
          "ahead, narrowly. Neither of you would ever admit to looking.",
          "in front, just. His mum has stopped mentioning it to yours in the supermarket.",
          "ahead on points, as it were. He has changed agents twice since the table came out.",
        ],
        rng,
      )}`;
    else if (his - mine >= 4)
      line = `${where}. You are ${mine}. ${fresh(
        g,
        "rv:behind",
        [
          "In his documentary you are 'a lad I came through with'.",
          "He was asked about you last month and needed the surname repeating.",
          "His boot deal is worth more than your contract. Somebody has made a graphic.",
          "He sent a signed shirt to your old youth club. It is in a frame. You have seen the frame.",
          "He has a column in a Sunday paper now. You were mentioned once, in brackets.",
          "A computer game has him on the box. You are in it too, with the wrong hair.",
          "He liked one of your posts by accident at two in the morning, and then unliked it.",
          "Your old youth coach has started calling him 'the one that got away', in front of you.",
          "He was on a chat show and told the story about the minibus. In his version you were driving.",
        ],
        rng,
      )}`;
    else
      line = `${where} to your ${mine}. ${fresh(
        g,
        "rv:close",
        [
          `${g.people.family.parent === "your mum" ? "Your mum" : "Your dad"} says it isn't a competition. It is.`,
          "Level, near enough, for another year. It is exhausting for both of you.",
          "The papers have run the comparison table again. You have both pretended not to read it.",
          "You are one good month from going past him, and he knows it.",
          "A magazine put you side by side on the cover. You both look as if you were asked to smile at a tax return.",
          "You nodded at each other in a tunnel in March. It was the longest conversation in four years.",
        ],
        rng,
      )}`;
    rival = { name: r.name, clubId: r.clubId, ovr: his, line, ahead };
  }

  // Money that went for a walk
  if (g.invested > 0) {
    const stake = g.invested;
    const x = rng();
    const mult = g.investSafe
      ? x < 0.85
        ? rnd(rng, 1.04, 1.12)
        : rnd(rng, 0.9, 0.98)
      : x < 0.4
        ? rnd(rng, 1.3, 1.8)
        : x < 0.7
          ? rnd(rng, 0.35, 0.7)
          : 0;
    const back = roundMoney(stake * mult);
    g.savings += back;
    g.invested = 0;
    if (mult === 0) {
      notes.push(
        `The investment has gone. All ${money(stake)} of it. The man who ran it is believed to be in Marbella and is not answering his phone.`,
      );
      g.meters.morale = clamp(g.meters.morale - 6, 0, 100);
      g.memories.push({
        year: g.year + 1,
        text: `Lost ${money(stake)} on a sure thing.`,
        kind: "life",
        clubId: g.clubId,
        good: false,
      });
    } else if (mult < 1)
      notes.push(
        `The investment came back smaller: ${money(stake)} in, ${money(back)} out. 'Markets,' said the man, and shrugged down the phone.`,
      );
    else
      notes.push(
        `The investment paid off: ${money(stake)} became ${money(back)}. You have decided this makes you good with money. It does not.`,
      );
  }
  if (g.sponsor) {
    g.savings += g.sponsor.yearly;
    g.sponsor.years -= 1;
    notes.push(
      `${g.sponsor.name} paid you ${money(g.sponsor.yearly)} to hold their product near your face.`,
    );
    if (g.sponsor.years <= 0) {
      notes.push(`The ${g.sponsor.name} deal has run its course. You may keep the hoodie.`);
      g.sponsor = null;
    }
  }
  if (g.people.agent.style === "Family Friend") meter("morale", 2);
  if (g.people.family.partner) meter("morale", 2);

  // The phone
  g.followers = growFollowers(g);
  return { notes, rival };
}

/** What a player of this standing could expect to be followed by. */
export function followerTarget(g: Game): number {
  const base = myClub(g).league.base;
  const role = { Star: 0.5, Starter: 0.25, Rotation: 0, Bench: -0.3 }[g.role];
  const log =
    2.6 +
    (clamp(base - 42, 0, 40) / 38) * 2.3 +
    role +
    (g.meters.media / 100) * 0.6 +
    Math.max(0, overall(g) - 80) * 0.12 +
    Math.min(0.4, g.caps / 250);
  // Fifty million is the ceiling: beyond that he would be a brand, not a footballer.
  return Math.pow(10, Math.min(7.7, log));
}
/** A following grows towards what his standing supports, and never more than doubles-and-a-half in a year. */
function growFollowers(g: Game): number {
  const target = followerTarget(g);
  if (g.followers > target * 1.3) return Math.round(g.followers * 0.9);
  if (target <= g.followers) return Math.round(g.followers * 0.985);
  return Math.round(Math.min(g.followers * 2.5, g.followers + (target - g.followers) * 0.3));
}

/**
 * The words for the parent this career established (his mum or his dad), and nobody else: a
 * story never mentions a parent the player has not got.
 */
export function parentWords(g: Game): {
  parent: string;
  Parent: string;
  parHe: string;
  ParHe: string;
  parHim: string;
  parHis: string;
  parSelf: string;
} {
  const parent = g.people.family.parent;
  const mum = parent !== "your dad";
  return {
    parent,
    Parent: parent.replace(/^y/, "Y"),
    parHe: mum ? "she" : "he",
    ParHe: mum ? "She" : "He",
    parHim: mum ? "her" : "him",
    parHis: mum ? "her" : "his",
    parSelf: mum ? "herself" : "himself",
  };
}
