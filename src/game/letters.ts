import { clubInfo, getClub, money, myClub, ROLE_RANK } from "./core";
import { firstClubOf, seasonsAt } from "./history";
import type { Game, Offer } from "./types";

export type Lean = "more" | "same" | "less";
export interface OfferLetter {
  from: string;
  to: string;
  paras: string[];
  /** What the move trades: minutes on the pitch, money, and the size of the club. */
  trade: { what: "Minutes" | "Money" | "Prestige"; lean: Lean; line: string }[];
  sign: string;
}

const first = (name: string) => name.trim().split(" ")[0] || name;

const AGE_WORDS: Record<number, string> = { 15: "fifteen", 16: "sixteen", 17: "seventeen" };

/** His age as it is on the day the letter is written, never a stock number. */
export function ageLine(g: Game): string {
  if (g.age <= 17)
    return `You are ${AGE_WORDS[g.age] ?? g.age}, which is the right age to be told things by men in club coats`;
  if (g.age <= 21) return `At ${g.age} you have most of it in front of you`;
  if (g.age <= 27) return `At ${g.age} you are coming into the years that count`;
  if (g.age <= 31) return `At ${g.age} you are, our analysts say, 'at it'`;
  if (g.age <= 34) return `At ${g.age} you know things our younger players have not been told yet`;
  return `At ${g.age}, you are still here, and we have noticed that most people your age are not`;
}

function formLine(g: Game): string {
  const last = g.history[g.history.length - 1];
  if (!last) return "Our scout has watched you four times, twice in the rain, and filed the same report each time: 'yes'.";
  const gk = g.player.position === "GK";
  const apps = g.history.reduce((a, r) => a + r.apps, 0);
  const did = gk
    ? `${last.cs ?? 0} clean sheet${last.cs === 1 ? "" : "s"}`
    : last.goals >= 8
      ? `${last.goals} goals`
      : last.assists >= 6
        ? `${last.assists} assists`
        : `a ${last.rating.toFixed(2)} average`;
  const season =
    last.apps < 8
      ? `You played ${last.apps} time${last.apps === 1 ? "" : "s"} last season, which we think was somebody else's mistake.`
      : last.rating >= 7.2
        ? `Last season's ${last.apps} games and ${did} were noticed here, and not only here.`
        : last.rating >= 6.75
          ? `Last season was ${last.apps} games and ${did}: steady work, which is what we are short of.`
          : `Last season (${last.apps} games, ${did}) was not your best. We have watched the ones before it, too.`;
  return `${season} ${apps} senior game${apps === 1 ? "" : "s"} in all.`;
}

/** The offer, as the club would write it: who they are, why him, and what it would cost him. */
export function offerLetter(g: Game, o: Offer): OfferLetter {
  const ci = clubInfo(g.clubMeta, o.clubId);
  const club = ci.club.name;
  const start = g.clubId === "";
  const cur = start ? null : myClub(g);
  const renewal = o.kind === "renewal";
  const yrs = `${o.years} year${o.years === 1 ? "" : "s"}`;
  const terms =
    o.kind === "loan"
      ? `The terms: a loan, your wages as they are (${money(o.wage)} a week), and a place in the squad as ${o.role === "Bench" ? "cover" : `a ${o.role.toLowerCase()}`}.`
      : `The terms: ${money(o.wage)} a week for ${yrs}, as ${o.role === "Star" ? "the player the side is built around" : o.role === "Starter" ? "a first-team starter" : o.role === "Rotation" ? "a rotation player" : "a squad player, starting on the bench"}${o.fee ? `. We have put ${money(o.fee)} to ${cur?.club.name ?? "your club"}` : ""}${o.clause ? `, with a release clause of ${money(o.clause)}` : ""}.`;
  const firstId = firstClubOf(g.history);
  const been = seasonsAt(g.history, o.clubId);
  const open = o.home
    ? o.clubId === firstId
      ? `You will remember the car park. It has been resurfaced, badly. You started here at sixteen, and we would like you to finish here.`
      : `You gave us ${been} season${been === 1 ? "" : "s"}, and the place has not been the same shape since you left. Come back.`
    : renewal
      ? `You have been ours for ${g.clubSeasons} season${g.clubSeasons === 1 ? "" : "s"}, and the board would like that to continue before anybody else has the same idea.`
      : o.rival
        ? `We are aware of what this letter will do to your Sunday. We are writing it anyway.`
        : o.kind === "loan"
          ? `${cur?.club.name ?? "Your club"} tell us you are not getting a game. We have games.`
          : start
            ? `We run an academy and a first team, and the distance between them is shorter here than people think.`
            : `We have been watching you at ${cur?.club.name ?? "your club"} for some time, which your agent will tell you is his doing.`;
  const why = `${ageLine(g)}. ${formLine(g)}`;
  const trade: OfferLetter["trade"] = [];
  const myRank = start ? 1 : ROLE_RANK[g.role];
  const dRole = ROLE_RANK[o.role] - myRank;
  trade.push({
    what: "Minutes",
    lean: dRole > 0 ? "more" : dRole < 0 ? "less" : "same",
    line:
      o.role === "Bench"
        ? "You would start on the bench and have to take the shirt off somebody."
        : o.role === "Rotation"
          ? "In and out of the side: perhaps half the games."
          : o.role === "Starter"
            ? "A starter: your name goes on the sheet most weeks."
            : "The first name on the sheet, and the first one blamed.",
  });
  const ratio = start || g.wage <= 0 ? 1 : o.wage / g.wage;
  trade.push({
    what: "Money",
    lean: ratio >= 1.08 ? "more" : ratio <= 0.92 ? "less" : "same",
    line: start
      ? `${money(o.wage)} a week, which is youth terms.`
      : ratio >= 1.08
        ? `${money(o.wage)} a week against ${money(g.wage)} now: a rise of ${Math.round((ratio - 1) * 100)}%.`
        : ratio <= 0.92
          ? `${money(o.wage)} a week against ${money(g.wage)} now: a cut of ${Math.round((1 - ratio) * 100)}%.`
          : `${money(o.wage)} a week: about what you are on.`,
  });
  const gap = cur ? ci.rating - cur.rating : 0;
  trade.push({
    what: "Prestige",
    lean: renewal ? "same" : gap >= 2 ? "more" : gap <= -2 ? "less" : "same",
    line: renewal
      ? `The same badge, ${ci.league.name}.`
      : !cur
        ? `${ci.league.name}: ${["title contenders", "a top-half side", "mid-table", "strugglers"][ci.tier - 1] ?? "a club"}.`
        : gap >= 2
          ? `A bigger club: ${ci.league.name}, ${["title contenders", "a top-half side", "mid-table", "strugglers"][ci.tier - 1] ?? "a club"}.`
          : gap <= -2
            ? `A smaller club than ${cur.club.name}: ${ci.league.name}.`
            : `About the size of ${cur.club.name}: ${ci.league.name}.`,
  });
  const captain = o.home ? " The armband is yours if you want it; the lad wearing it has been told, and took it well." : "";
  return {
    from: club,
    to: g.player.name,
    paras: [`Dear ${first(g.player.name)},`, open, why, `${terms}${captain}`, o.reason],
    trade,
    sign: renewal
      ? `The Chairman, ${club}`
      : o.kind === "loan"
        ? `${first(g.people.agent.name)} has the paperwork. The Manager, ${club}`
        : `Sporting Director, ${getClub(o.clubId).name}`,
  };
}
