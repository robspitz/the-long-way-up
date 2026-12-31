import type { Game, Origin, PlayerSetup } from "./types";

/** How the career began, before the first contract. "Scouted" is the plain start. */
export const ORIGINS: { id: Origin; name: string; blurb: string; effect: string }[] = [
  {
    id: "scouted",
    name: "Spotted on a Sunday",
    blurb: "A man in a club coat stood behind the goal for three weeks, then asked for a word.",
    effect: "The ordinary start: nothing added, nothing taken away.",
  },
  {
    id: "released",
    name: "Released at fifteen",
    blurb: "An academy let you go, in an office, with a box of tissues on the desk.",
    effect: "Tougher in the head, short on confidence. The big academies are not ringing.",
  },
  {
    id: "trial",
    name: "Six-week trial",
    blurb: "Nobody scouted you. Letters were written. Two clubs wrote back.",
    effect: "Only two clubs to pick from and a one-year deal, but a manager who chose you.",
  },
  {
    id: "late",
    name: "Grew five inches in a summer",
    blurb: "Smallest in every team photograph until last year. Not any more.",
    effect: "Starts weaker in the legs, with more still to come later on.",
  },
  {
    id: "family",
    name: "Football family",
    blurb: "Your grandad played four hundred games. Every groundsman has a story about him.",
    effect: "The name opens doors and brings a crowd. It also brings expectations.",
  },
];

export const originOf = (p: Pick<PlayerSetup, "origin">): Origin => p.origin ?? "scouted";

const OPENING: Record<Origin, string> = {
  scouted:
    "A man in a club coat stood behind the goal at your Sunday games for three weeks running, writing in a notebook. On the fourth Sunday he asked {parent} for a word.",
  released:
    "At fifteen an academy sat you down in an office with a box of tissues on the desk and used the word 'released' eleven times. You still have the letter. You have read it more than once.",
  trial:
    "Nobody scouted you. {Parent} wrote letters, forty of them, and two clubs wrote back. You have spent six weeks on trial in borrowed training kit with somebody else's initials on it.",
  late: "Until last year you were the smallest in every team photograph. Then you grew five inches in one summer. None of your trousers came with you, and neither did some of your touch.",
  family:
    "Your grandad played four hundred games in the lower divisions, and every groundsman in the county has a story about him. The surname got you through the door. It will also be read out, slowly, by every opposition defender.",
};
const ROOTS: Record<PlayerSetup["background"], string> = {
  "Big Academy":
    "You have been coached since you were seven and have never once washed your own kit.",
  "Street Footballer":
    "You learned the game on a car park with a slope and one working floodlight, where the rule was next goal wins.",
  "Non-League Kid":
    "You have been kicked by grown men since you were fifteen, and have lately started kicking back.",
  "Late Developer":
    "Everybody who was better than you at twelve has stopped getting better. You have barely started.",
};
const FOOT: Record<PlayerSetup["foot"], string> = {
  Right: "Right-footed, like nearly everybody, which is why nobody ever mentions it.",
  Left: "Left-footed, which coaches talk about the way other people talk about a sea view.",
  Both: "Two-footed: {parent} made you use the wrong one against the garage door until the neighbours complained.",
};

/** The page before the first contract: how he got here, where from, and which foot. */
export function prologue(g: Game): string[] {
  const parent = g.people.family.parent;
  const fill = (s: string) =>
    s.replace(/\{parent\}/g, parent).replace(/\{Parent\}/g, parent.replace(/^y/, "Y"));
  return [
    fill(OPENING[originOf(g.player)]),
    fill(`${ROOTS[g.player.background]} ${FOOT[g.player.foot]}`),
  ];
}
