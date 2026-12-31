import {
  clamp,
  clone,
  clubInfo,
  fresh,
  getClub,
  money,
  overall,
  ROLE_RANK,
  roundMoney,
} from "./core";
import type { Game, Offer, Rng, Role } from "./types";

/** What an offered role lets him ask for: one step up, or two from the bench. */
const ASKS: Record<Role, Role[]> = {
  Bench: ["Rotation", "Starter"],
  Rotation: ["Starter"],
  Starter: ["Star"],
  Star: [],
};
/** The agent goes in about the role twice at most. */
export const ROLE_PUSHES = 2;
/** How far above or below the club's level he must be for a role to look natural. */
const NEED: Record<Role, number> = { Bench: -12, Rotation: -7, Starter: -2, Star: 4 };
const COUNTER_CUT = 0.85;
const COUNTER_RISE = 1.1;
const WALK = 0.1;

/** The roles still open to ask for on this offer, if any. */
export function roleAsks(o: Offer): Role[] {
  if (o.gone || o.counter || (o.rolePush ?? 0) >= ROLE_PUSHES) return [];
  return ASKS[o.role];
}

/**
 * The agent's chance of talking a club up to a role: recent form, age, how he rates against
 * their squad, how big the club is, and how long a deal he is committing to.
 */
export function roleChance(g: Game, o: Offer, target: Role): number {
  const ci = clubInfo(g.clubMeta, o.clubId);
  const steps = ROLE_RANK[target] - ROLE_RANK[o.role];
  const form = g.lastRating > 0 ? clamp((g.lastRating - 6.8) * 0.18, -0.15, 0.18) : 0;
  const age =
    g.age <= 18 ? -0.12 : g.age <= 21 ? -0.04 : g.age <= 29 ? 0.06 : g.age <= 32 ? -0.03 : -0.14;
  const fit = clamp((overall(g) - ci.rating - NEED[target]) * 0.035, -0.3, 0.25);
  const level = clamp((70 - ci.rating) * 0.004, -0.1, 0.08);
  const length = clamp((o.years - 2) * 0.03, -0.05, 0.09);
  const style = g.people.agent.style;
  const agent = style === "Shark" ? 0.06 : style === "Family Friend" ? -0.05 : 0;
  return clamp(
    0.4 + form + age + fit + level + length + agent - (steps - 1) * 0.18 - (o.rolePush ?? 0) * 0.12,
    0.05,
    0.85,
  );
}

/**
 * Sends the agent in about the squad role. The club agrees, counters (the role for less
 * money, or more money and the same role), or says no; a second push can lose the offer.
 */
export function negotiateRole(g0: Game, offerId: string, target: Role, rng: Rng): Game {
  const g = clone(g0);
  const o = g.offers.find((x) => x.id === offerId);
  if (!o || !roleAsks(o).includes(target)) return g;
  const a = g.people.agent;
  const first = a.name.split(" ")[0] ?? a.name;
  const club = getClub(o.clubId).name;
  const p = roleChance(g, o, target);
  const second = (o.rolePush ?? 0) >= 1;
  o.rolePush = (o.rolePush ?? 0) + 1;
  const asks: Record<string, string[]> = {
    Shark: [
      `It says ${o.role} here. I assume that's a typing error. We'll have ${target}.`,
      `He doesn't do ${o.role}. He does ${target}, or he does it somewhere else.`,
      `I've crossed out ${o.role} and written ${target}. Initial it and we can all go home.`,
    ],
    "Old School": [
      `A player needs to know where he stands, and ${o.role} is more of a lean. Call it ${target}.`,
      `In my day a handshake meant a shirt. Put ${target} in the contract and I'll shake.`,
      `He's not coming to watch. Write ${target} down and I'll stop mentioning it.`,
    ],
    "Family Friend": [
      `He'd be ever so much happier as ${target}. Is that the sort of thing one can ask?`,
      `His nan has asked whether ${o.role} means he plays. I said I'd find out. Could it be ${target}?`,
      `I've been told to say ${target} and not to apologise. Sorry. ${target}, please.`,
    ],
  };
  o.talk = [
    `${first}: "${fresh(g, `roleAsk:${a.style}`, asks[a.style] ?? [`We want ${target}.`], rng)}"`,
  ];
  const say = (key: string, lines: string[]) =>
    o.talk?.push(`${club}: "${fresh(g, key, lines, rng)}"`);

  if (rng() < p) {
    say("roleYes", [
      `Fine. ${target}. The manager has been told, and has taken it as well as he takes anything.`,
      `${target} it is. He will have to play like one, mind. That part is not negotiable.`,
      `Agreed. We have written ${target} down. In pen.`,
      `All right. ${target}. We were going to get there eventually; you have saved us a season.`,
    ]);
    o.role = target;
    o.note = `${a.name} got the role moved up to ${target}. The wage stays at ${money(o.wage)} a week.`;
    return g;
  }
  const others = g.offers.filter((x) => !x.gone && x.id !== o.id).length;
  const safe = !o.forced && (others > 0 || (g.clubId !== "" && g.contractYears > 0));
  if (second && safe && rng() < WALK) {
    say("roleWalk", [
      "We have now been asked twice. There is no offer to discuss. Good afternoon.",
      "The manager picks the team, and he has just picked somebody else. The offer is withdrawn.",
      "Twice is once too many. We'll leave it there, and so will you.",
    ]);
    o.gone = true;
    o.note = `${a.name} pushed the role twice. ${club} have withdrawn the offer, and he would like it noted that he 'nearly had them'.`;
    return g;
  }
  if (rng() < 0.4) {
    const up = rng() < 0.5;
    o.counter = up
      ? { role: target, wage: roundMoney(o.wage * COUNTER_CUT) }
      : { role: o.role, wage: roundMoney(o.wage * COUNTER_RISE) };
    if (up)
      say("roleCounterUp", [
        `${target} we can do. Not at that money. ${money(o.counter.wage)} a week and the shirt is his.`,
        `He can be ${target}, or he can be on that wage. ${money(o.counter.wage)} a week buys the first one.`,
        `We'll call him ${target} if he'll call it ${money(o.counter.wage)} a week. Everybody gives a little.`,
      ]);
    else
      say("roleCounterWage", [
        `The role is the manager's business. The wage is ours: ${money(o.counter.wage)} a week, still as ${o.role}.`,
        `We can't promise him the shirt. We can promise him ${money(o.counter.wage)} a week while he waits for it.`,
        `${o.role} stays ${o.role}. But we'd go to ${money(o.counter.wage)} a week, by way of an apology.`,
      ]);
    o.note = up
      ? `${club} have countered: ${target}, on ${money(o.counter.wage)} a week instead of ${money(o.wage)}. Take it or keep the original offer.`
      : `${club} have countered: still ${o.role}, but ${money(o.counter.wage)} a week instead of ${money(o.wage)}. Take it or keep the original offer.`;
    return g;
  }
  say("roleNo", [
    `No. ${o.role} is what the manager sees, and he has seen quite a lot of him.`,
    `We don't hand out ${target} in a meeting room. The offer stands as written.`,
    `He can earn ${target} on the pitch like everybody else. Nothing has changed.`,
    `That is a no. A friendly one. He is ${o.role} until he isn't.`,
  ]);
  o.note = `${a.name} asked for ${target}. They said no, and the offer stands: ${o.role} on ${money(o.wage)} a week.`;
  return g;
}

/** Takes or turns down a counter-offer. Turning it down leaves the original as it was. */
export function answerCounter(g0: Game, offerId: string, take: boolean): Game {
  const g = clone(g0);
  const o = g.offers.find((x) => x.id === offerId);
  if (!o || o.gone || !o.counter) return g;
  const c = o.counter;
  delete o.counter;
  if (take) {
    o.role = c.role;
    o.wage = c.wage;
    o.note = `Counter accepted: ${c.role} on ${money(c.wage)} a week.`;
  } else {
    o.note = `Counter turned down. The original offer stands: ${o.role} on ${money(o.wage)} a week.`;
  }
  return g;
}
