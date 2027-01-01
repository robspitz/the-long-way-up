import { clubInfo, getClub, getLeague } from "./core";
import { firstClubOf, finalClubOf, seasonsAt } from "./history";
import type { DreamId, Game, PlayerSetup, Position } from "./types";

export interface Dream {
  id: DreamId;
  name: string;
  blurb: string;
}

const ATTACK: Position[] = ["ST", "W", "AM"];

/** The number he is chasing, by the job he does. */
export function numbersTarget(pos: Position): { n: number; what: string; of: "goals" | "games" | "sheets" } {
  if (pos === "GK") return { n: 150, what: "clean sheets", of: "sheets" };
  if (ATTACK.includes(pos)) return { n: 300, what: "career goals", of: "goals" };
  return { n: 500, what: "career games", of: "games" };
}

export function dreamsFor(pos: Position): Dream[] {
  const t = numbersTarget(pos);
  return [
    { id: "worldcup", name: "Win the World Cup", blurb: "The big one. Four weeks every four years, and a nation with opinions." },
    { id: "ballon", name: "Win the Ballon d'Or", blurb: "Best on earth, for one year, in a suit that doesn't fit." },
    { id: "european", name: "Win the European Cup", blurb: "The one with the big ears, and the anthem that makes grown men stand up." },
    { id: "oneclub", name: "Be a one-club legend", blurb: "One badge, start to finish. A stand, if the paperwork clears." },
    { id: "home", name: "Finish where it started", blurb: "Go wherever it takes you, then come home to the first club for the last game." },
    { id: "numbers", name: `${t.n} ${t.what}`, blurb: "A number so round it goes on a plaque." },
    { id: "caps", name: "Fifty caps for my country", blurb: "Fifty anthems, fifty blazers, one very proud parent." },
  ];
}

export const dreamName = (p: PlayerSetup): string | null =>
  p.dream ? (dreamsFor(p.position).find((d) => d.id === p.dream)?.name ?? null) : null;

const first = (name: string) => name.trim().split(" ")[0] || "me";

/** What a sixteen-year-old writes, and seals. */
export function sealedLetter(p: PlayerSetup): string[] {
  const d = dreamsFor(p.position).find((x) => x.id === p.dream);
  if (!d) return [];
  const want: Record<DreamId, string> = {
    worldcup: "I am going to win the World Cup. Not just play in one. Win it.",
    ballon: "I am going to win the Ballon d'Or. I have looked up how to say it.",
    european: "I am going to win the European Cup. The proper one, with the ears.",
    oneclub: "I am going to play for one club, all the way through, and never leave.",
    home: "Wherever I end up, I am going to come back and finish at the club where I started.",
    numbers: `I am going to get to ${d.name}. I have done the maths and it is possible.`,
    caps: "I am going to play fifty times for my country. Fifty.",
  };
  return [
    `Dear ${first(p.name)},`,
    `I am sixteen and I am writing this on the back of a team sheet. ${want[d.id]}`,
    "If you are reading this, you have stopped playing. I hope your knees are all right. I hope you were nice to the kit man.",
    "Did we do it?",
    `${first(p.name)}, aged 16`,
  ];
}

export interface DreamVerdict {
  dream: string;
  /** kept: he did it. nearly: close enough to say so. other: something else happened instead. */
  grade: "kept" | "nearly" | "other";
  title: string;
  paras: string[];
  sign: string;
}

/** The letter opened at the end: what he wanted at sixteen against what actually happened. */
export function dreamVerdict(g: Game): DreamVerdict | null {
  const id = g.player.dream;
  if (!id) return null;
  const name = dreamName(g.player) ?? "";
  const h = g.history;
  const f = first(g.player.name);
  const apps = h.reduce((a, r) => a + r.apps, 0);
  const goals = h.reduce((a, r) => a + r.goals, 0);
  const sheets = h.reduce((a, r) => a + (r.cs ?? 0), 0);
  const has = (t: string) => g.trophies.some((x) => x.name === t);
  const clubs = [...new Set(h.flatMap((r) => (r.janFrom ? [r.janFrom, r.clubId] : [r.clubId])))];
  const perm = [
    ...new Set(
      h.flatMap((r) =>
        r.loan ? (r.janFrom && !r.janLoan ? [r.janFrom] : []) : r.janFrom && !r.janLoan ? [r.janFrom, r.clubId] : [r.clubId],
      ),
    ),
  ];
  const firstId = firstClubOf(h);
  const lastId = finalClubOf(h);
  const firstName = firstId ? getClub(firstId).name : "the first club";
  const longest = clubs
    .map((c) => ({ c, n: seasonsAt(h, c) }))
    .sort((a, b) => b.n - a.n)[0];
  const longName = longest ? getClub(longest.c).name : "a club";
  const seasons = h.length;
  const title = g.ending?.title ?? "a footballer";
  let grade: DreamVerdict["grade"] = "other";
  let body: string[] = [];
  if (id === "worldcup") {
    if (has("World Cup")) {
      grade = "kept";
      body = [
        `We did it. You held the World Cup, and it is smaller than it looks on television and heavier than anything you have ever lifted. ${g.caps} caps, and one of them was that one.`,
        "You were right at sixteen, which almost nobody is about anything.",
      ];
    } else if (g.caps >= 20) {
      grade = "nearly";
      body = [
        `We didn't win it. But you stood in the line for the anthem ${g.caps} times with a badge on your chest, and ${f}, at sixteen you had not even been picked for the county.`,
        "A World Cup is won by about twenty-three people every four years. Playing for your country is the part you could actually do, and you did it.",
      ];
    } else {
      body = [
        g.caps > 0
          ? `We didn't win the World Cup. You did win ${g.caps} cap${g.caps === 1 ? "" : "s"}, and there is a shirt in a frame to prove it.`
          : "We didn't win the World Cup. The country managed without us, badly, and you watched most of it from a sofa like everybody else.",
        `What you got instead was ${apps} games of professional football. Most people who write this letter get none.`,
      ];
    }
  } else if (id === "ballon") {
    const best = g.flags["ballonBest"];
    if (has("Ballon d'Or")) {
      grade = "kept";
      body = [
        "We did it. For one year there was nobody on earth better at this than you, and a room full of people in Paris stood up to say so.",
        "You still can't pronounce it. Nobody has ever minded.",
      ];
    } else if (best !== undefined && best <= 10) {
      grade = "nearly";
      body = [
        `We didn't win it. But one year you finished ${best === 2 ? "second" : best === 3 ? "third" : `${best}th`} in the whole world, and were in the room when the envelope was opened.`,
        "You wanted to be the best. You were, for a while, one of about ten people who could be argued about. That is the same dream with the corners knocked off.",
      ];
    } else {
      body = [
        "We didn't win the Ballon d'Or. Thirty people a year are even in the conversation, and it turned out to be a conversation held in another room.",
        `You were remembered as ${/^[AEIOU]/.test(title) ? "an" : "a"} ${title}, with a peak of ${Math.round(g.peakOvr)}. At sixteen you would have asked what that meant and then been quietly pleased.`,
      ];
    }
  } else if (id === "european") {
    const anyEuro = g.trophies.find((t) =>
      /Champions|Europa League|Conference League|Libertadores|Sudamericana|Confederation Cup|Champions Cup/.test(t.name),
    );
    if (has("Champions League")) {
      grade = "kept";
      body = [
        "We did it. You have held the European Cup by both of its ridiculous ears, and the anthem still makes you stand up in the kitchen.",
        "Sixteen-year-olds say this sort of thing all the time. You are the one it happened to.",
      ];
    } else if (anyEuro) {
      grade = "nearly";
      body = [
        `Not the one with the big ears. But you won the ${anyEuro.name}, on a night abroad, under lights, with a medal at the end of it.`,
        "You asked for a European trophy and the details have been adjusted. I would sign for that, and so, now, would you.",
      ];
    } else {
      body = [
        "We never won the European Cup. Most clubs never get near it, and most players never get near those clubs.",
        `What you did get was ${seasons} season${seasons === 1 ? "" : "s"}, ${clubs.length} club${clubs.length === 1 ? "" : "s"} and a great many Tuesday nights that mattered to the people who were there.`,
      ];
    }
  } else if (id === "oneclub") {
    if (perm.length <= 1 && seasons >= 8) {
      grade = "kept";
      body = [
        `We did it. ${seasons} seasons, ${apps} games, one badge. You never once had to learn a new route to work.`,
        `${longName} will put your name on something eventually. Be gracious about the font.`,
      ];
    } else if (longest && longest.n >= 8) {
      grade = "nearly";
      body = [
        `Not quite one club: ${clubs.length}, in the end. But ${longest.n} of the seasons were at ${longName}, and that is where they will say you were from.`,
        "You meant 'I want to belong somewhere'. You did.",
      ];
    } else {
      body = [
        `One club turned into ${clubs.length}. Football moves people about; it is most of what it does.`,
        `You were a good team-mate in ${clubs.length} dressing rooms instead of one, and there are kit men in several postcodes who still ask after you.`,
      ];
    }
  } else if (id === "home") {
    const back = h.findIndex((r) => r.clubId !== firstId) >= 0 && lastId === firstId;
    if (lastId && lastId === firstId && seasons >= 6) {
      grade = "kept";
      body = [
        back
          ? `We did it. You went away, saw what there was to see, and played your last game for ${firstName}, in the ground where you played your first.`
          : `We did it, by never leaving. The last game was for ${firstName}, like the first one, and every one in between.`,
        "The car park is the same. The man on the gate is the same man. He says you've put on weight.",
      ];
    } else if (firstId && seasonsAt(h, firstId) >= 5) {
      grade = "nearly";
      body = [
        `We didn't finish there. But you gave ${firstName} ${seasonsAt(h, firstId)} seasons, and they still read your name out when the results come in.`,
        "Going home is a place, and it is also the people who remember you. You have the second one.",
      ];
    } else {
      body = [
        `We never got back to ${firstName}. The timing was never right, which is what everyone says, and in your case it was true.`,
        `The last game was for ${lastId ? getClub(lastId).name : "somebody else"}, and they clapped you off. Home turned out to be wherever that happened.`,
      ];
    }
  } else if (id === "numbers") {
    const t = numbersTarget(g.player.position);
    const got = t.of === "goals" ? goals : t.of === "sheets" ? sheets : apps;
    if (got >= t.n) {
      grade = "kept";
      body = [
        `We did it: ${got} ${t.what}. You counted every one, and so did ${g.people.family.parent}.`,
        "The plaque has a spelling mistake on it. Leave it. It is better with the mistake.",
      ];
    } else if (got >= t.n * 0.7) {
      grade = "nearly";
      body = [
        `We finished on ${got}, not ${t.n}. Nobody but you will ever know the difference, and you will mention it at every wedding you go to.`,
        `${got} ${t.what} is a number most professionals would frame.`,
      ];
    } else {
      body = [
        `We got to ${got} ${t.what}, which is not ${t.n}. You did the maths at sixteen without allowing for injuries, managers or Tuesdays.`,
        `It is still ${got} more than the boy who wrote this had.`,
      ];
    }
  } else {
    if (g.caps >= 50) {
      grade = "kept";
      body = [
        `We did it: ${g.caps} caps. Fifty anthems and more, and you never did learn the second verse.`,
        `${g.people.family.parent.replace(/^y/, "Y")} has the fiftieth shirt. You have not been allowed to touch it.`,
      ];
    } else if (g.caps >= 10) {
      grade = "nearly";
      body = [
        `Not fifty: ${g.caps}. Each one was a phone call you took standing up.`,
        "You wanted your country to need you. For a while, it did.",
      ];
    } else {
      body = [
        g.caps > 0
          ? `We got ${g.caps} cap${g.caps === 1 ? "" : "s"}, not fifty. The shirt is in a frame and the frame is in the hall.`
          : "The call never came. The country had other plans, and most of them didn't work either.",
        `You played ${apps} games for clubs who wanted you there every week, which is its own sort of being picked.`,
      ];
    }
  }
  const close =
    grade === "kept"
      ? "So: yes. We did it. You can stop worrying now."
      : grade === "nearly"
        ? "So: nearly. And nearly, from where I was sitting at sixteen, is a very long way up."
        : `So: no. But you were a professional footballer for ${seasons} season${seasons === 1 ? "" : "s"}, and I would have taken that without reading the rest.`;
  return {
    dream: name,
    grade,
    title: grade === "kept" ? "Dream kept" : grade === "nearly" ? "Near enough" : "A different ending",
    paras: [`Dear ${f}, aged 16,`, `You asked: did we do it? You wrote '${name}'.`, ...body, close],
    sign: `${f}, aged ${g.age}`,
  };
}

/**
 * How near the European Cup is, said honestly: only a club that has actually qualified for this
 * season is "in Europe", and a club below its top division is told how far off those nights are.
 */
function europeLine(g: Game): string {
  const e = g.euro;
  const club = g.clubId ? getClub(g.clubId).name : "";
  if (e && e.tier > 0 && e.clubId === g.clubId && e.year === g.year)
    return (e as { conf?: string }).conf && (e as { conf?: string }).conf !== "UEFA"
      ? `${club} are in the ${e.name} this year: a continent's cup, though not the continent the letter meant.`
      : e.tier === 1
      ? `${club} are in the ${e.name} this year, which is the one it means.`
      : `${club} are at least in Europe this year: the ${e.name}, which is the right continent and the wrong cup.`;
  if (!g.clubId) return "First you need a club.";
  // How many promotions the club is from its country's top division.
  let L = clubInfo(g.clubMeta, g.clubId).league;
  let steps = 0;
  while (L.up && steps < 9) {
    L = getLeague(L.up);
    steps++;
  }
  if (steps === 0)
    return `${club} did not qualify for Europe this year. First you need a club that plays on those nights, or to make this one into it.`;
  const n = ["", "one promotion", "two promotions", "three promotions", "four promotions", "five promotions", "six promotions", "seven promotions"][steps] ?? `${steps} promotions`;
  return `${club} are ${n} from ${/^(the|La|Serie|Ligue|Liga|Primeira|Eredivisie|Bundesliga|Major)\b/i.test(L.name) ? L.name : `the ${L.name}`}, never mind Europe. The letter can wait; it has nothing else on.`;
}

/**
 * The letter in the kit bag, once a summer: one line on how the dream stands, until it is done
 * or the boots are hung up. It throws no dice and changes nothing; it is only there to be read.
 */
export function dreamSummerLine(g: Game): string | null {
  const id = g.player.dream;
  if (!id || g.ending) return null;
  const h = g.history;
  const n = h.length;
  const has = (t: string) => g.trophies.some((x) => x.name === t);
  const apps = h.reduce((a, r) => a + r.apps, 0);
  const goals = h.reduce((a, r) => a + r.goals, 0);
  const sheets = h.reduce((a, r) => a + (r.cs ?? 0), 0);
  const bag = [
    "The letter is still in the bottom of the kit bag, under a shin pad.",
    "You found the letter again while looking for a stud key.",
    "The envelope in the kit bag has gone soft at the corners.",
    "The letter has now survived four kit bags and one flood in a boot room.",
  ][n % 4];
  const done = (line: string) => (g.flags["dreamDone"] ? null : ((g.flags["dreamDone"] = g.year), line));
  if (id === "worldcup")
    return has("World Cup")
      ? done(`${bag} It says you would win the World Cup. You have. You leave it sealed anyway: a deal is a deal.`)
      : g.caps > 0
        ? `${bag} It says 'win the World Cup'. ${g.caps} cap${g.caps === 1 ? "" : "s"} so far, and a tournament every fourth summer.`
        : `${bag} It says 'win the World Cup'. ${g.player.nation} have not rung yet. They will need to.`;
  if (id === "ballon")
    return has("Ballon d'Or")
      ? done(`${bag} It says 'Ballon d'Or'. There is one on the sideboard. You leave the letter sealed: a deal is a deal.`)
      : `${bag} It says 'Ballon d'Or'. You are rated ${Math.round(g.peakOvr)} at your best so far; the men who win it are nearer ninety.`;
  if (id === "european")
    return g.trophies.some((t) => /Champions League|European Cup/.test(t.name))
      ? done(`${bag} It says 'the one with the big ears'. You have held it. The letter stays sealed: a deal is a deal.`)
      : `${bag} It says 'the European Cup'. ${europeLine(g)}`;
  if (id === "oneclub") {
    const perm = new Set(h.filter((r) => !r.loan).map((r) => r.clubId));
    return perm.size <= 1
      ? `${bag} It says 'one club'. ${n} season${n === 1 ? "" : "s"} in, it is still true.`
      : `${bag} It says 'one club'. It has been ${perm.size}. Sixteen-year-olds do not know what a transfer window is.`;
  }
  if (id === "home") {
    const firstId = firstClubOf(h);
    return !firstId
      ? `${bag} It says 'finish where it started'. It has only just started.`
      : g.clubId === firstId
        ? `${bag} It says 'finish where it started'. You are still where it started, which makes it easy so far.`
        : `${bag} It says 'finish at ${getClub(firstId).name}'. They still send a Christmas card.`;
  }
  if (id === "numbers") {
    const t = numbersTarget(g.player.position);
    const now = t.of === "goals" ? goals : t.of === "sheets" ? sheets : apps;
    return now >= t.n
      ? done(`${bag} It says '${t.n} ${t.what}'. You passed it. The letter stays sealed: a deal is a deal.`)
      : `${bag} It says '${t.n} ${t.what}'. You are on ${now}: ${t.n - now} to go.`;
  }
  return g.caps >= 50
    ? done(`${bag} It says 'fifty caps'. You have ${g.caps}. The letter stays sealed: a deal is a deal.`)
    : `${bag} It says 'fifty caps'. You have ${g.caps}: ${50 - g.caps} to go.`;
}
