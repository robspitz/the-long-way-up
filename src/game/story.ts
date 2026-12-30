import { getClub, isNW, money } from "./core";
import { POS_NAME } from "./data";
import type { CareerStory, Game } from "./types";

export interface StoryIn {
  title: string;
  apps: number;
  goals: number;
  cs: number;
  peak: number;
  caps: number;
  intlGoals?: number;
  trophies: string[];
  /** Club ids in the order he played for them. */
  clubs: string[];
  startYear: number;
  /** Seasons spent outside home. */
  abroad: number;
}

const list = (xs: string[]) =>
  xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1] ?? ""}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The whole career on one page: where he went, what went right, what he'd change, who says what. */
export function buildStory(g: Game, s: StoryIn): CareerStory {
  const first = g.player.name.split(" ")[0] ?? g.player.name;
  const f = g.people.family;
  const parent = f.parent.replace(/^your/, "his");
  const Parent = cap(parent);
  const rv = g.people.rival;
  const gk = g.player.position === "GK";
  const flag = (k: string) => g.flags[k] ?? 0;
  const paras: CareerStory["paras"] = [];

  // The road
  const stints: { id: string; n: number; loan: boolean }[] = [];
  for (const h of g.history) {
    const last = stints[stints.length - 1];
    if (last && last.id === h.clubId && last.loan === h.loan) last.n += 1;
    else stints.push({ id: h.clubId, n: 1, loan: h.loan });
  }
  const road = stints
    .slice(0, 9)
    .map(
      (x) =>
        `${getClub(x.id).name} (${x.loan ? "loan" : x.n === 1 ? "one season" : `${x.n} seasons`})`,
    );
  const firstClub = stints[0] ? getClub(stints[0].id).name : "nobody in particular";
  const lastClub = stints.length ? getClub(stints[stints.length - 1]?.id ?? "").name : firstClub;
  const number = gk ? `${s.cs} clean sheets` : `${s.goals} goals`;
  paras.push({
    head: "The road",
    text: `${g.player.name} signed for ${firstClub} at sixteen, in ${s.startYear}, as a ${POS_NAME[g.player.position]} with a kit bag and ${parent} in the car park. He finished at ${g.age}, ${g.history.length} season${g.history.length === 1 ? "" : "s"} later${lastClub !== firstClub ? `, at ${lastClub}` : ", at the same club, which almost nobody does"}. The road went: ${stints.length > 9 ? `${road.join(", ")} and several more besides` : list(road)}. ${s.apps} games, ${number}, a peak rating of ${s.peak}. ${
      s.caps
        ? `For ${g.player.nation}: ${s.caps} cap${s.caps === 1 ? "" : "s"}${s.intlGoals ? ` and ${s.intlGoals} goal${s.intlGoals === 1 ? "" : "s"}` : ""}${s.caps >= 100 ? ", which puts him in a room with very few people in it" : s.caps >= 50 ? ", and a golden cap on the mantelpiece to show for it" : ""}. `
        : ""
    }${s.trophies.length ? `He won ${s.trophies.length === 1 ? "one thing" : `${s.trophies.length} things`}: ${list(s.trophies.slice(0, 5))}${s.trophies.length > 5 ? ", among others" : ""}.` : "He won nothing you could put on a shelf, which is true of most of the people who have ever played the game."}${isNW(g) ? " He never once played for a club outside the North West." : ""}`,
  });

  // The best of it
  const good = g.memories.filter((m) => m.kind === "moment" && m.good);
  const best = good.find((m) => m.text.includes("Ballon d'Or")) ?? good[0];
  const bestSeason = [...g.history].sort((a, b) => b.rating - a.rating)[0];
  paras.push({
    head: "The best of it",
    text: best
      ? `Ask anybody at ${getClub(best.clubId).name} and they'll tell you about ${best.text}, in ${best.year}. They'll tell it wrong - it improves a little every year - and ${first} has stopped correcting them.${good.length > 1 ? ` There was also ${good[good.length - 1]?.text ?? ""}, which he brings up himself.` : ""}${g.chant ? ` At ${getClub(g.chant.clubId).name} they still sing ${g.chant.text}, at weddings as well as matches.` : ""}`
      : bestSeason && bestSeason.rating > 0
        ? `There was no single afternoon. There was ${bestSeason.season} at ${getClub(bestSeason.clubId).name}: ${bestSeason.apps} games at ${bestSeason.rating.toFixed(2)}, a year in which he was simply good every week and nobody wrote a song about it. He would take that season over most people's highlights.`
        : `There was no single afternoon, and not many games. But he was a professional footballer, paid for it, with a peg and a number, and that is the best of it.`,
  });

  // The regret
  // A bad afternoon in a season that ended with a medal is not what he lies awake over.
  const medalYears = new Set(
    g.history.filter((h) => h.trophies.length > 0).flatMap((h) => {
      const y = parseInt(h.season, 10);
      return [y, y + 1];
    }),
  );
  const bad = g.memories.filter(
    (m) =>
      m.kind === "moment" &&
      !m.good &&
      !medalYears.has(m.year) &&
      !/\b(title|champions|promotion|promoted|won the|lifted)\b/i.test(m.text),
  );
  const lost = g.memories.find((m) => m.text.startsWith("Lost "));
  let regret: string;
  if (flag("bosman"))
    regret = `Running the contract down. The money was better and the move was legal, and the supporters he left have a long memory and a short song about it. He says he'd do the same again. He says it a little too quickly.`;
  else if (flag("fan_snub"))
    regret = `A man by the players' entrance in ${flag("fan_snub")}, and a hood pulled up. It would have cost thirty seconds. He has thought about it, on and off, for rather longer than that.`;
  else if (bad.length)
    regret = `${cap(bad[0]?.text ?? "one bad afternoon")}, in ${bad[0]?.year ?? g.year}. He can tell you the minute, the weather and what he should have done instead. Nobody else remembers it half as well as he does, which is no comfort at all.`;
  else if (flag("robbed"))
    regret = `Paris, and the envelope with somebody else's name in it. He's not angry. He has said so to several people.`;
  else if (flag("clattered"))
    regret = `A fifty-fifty in a five-a-side that was meant to be light, and a lad of eighteen who was out for two months. Nobody blamed him. He'd still like it back.`;
  else if (lost) regret = `${lost.text} The man who ran it is believed to be in Marbella.`;
  else if (flag("kid_missed") || (f.kids.length && flag("split")))
    regret = `The birthdays and the weddings. Too many of them were built round a fixture list, and you don't get those back with a medal.`;
  else if (!s.caps && s.peak >= 72)
    regret = `${g.player.nation} never rang. He was 'in the conversation' for the best part of a decade and has decided the conversation was the problem.`;
  else if (!s.trophies.length)
    regret = `No medals. He says it doesn't bother him, and then tells you exactly how close each one was, in order.`;
  else
    regret = `None he'll admit to. Pressed, he says he should have learned to head it properly at fourteen, and that the haircut in ${s.startYear + 4} was a mistake.`;
  paras.push({ head: "The regret", text: regret });

  // The rival
  const pct = rv.seasons ? rv.ahead / rv.seasons : 0.5;
  let said: string;
  if (flag("rival_peace"))
    said = `'People wanted us to hate each other, and for a while we obliged. He was the only one who knew what it was like. Better than me? Some years. I'm not telling you which.'`;
  else if (flag("rival_feud"))
    said = `'Good player.' A pause long enough to make a cup of tea in. 'Good player. Next question.'`;
  else if (pct >= 0.6)
    said = `'I spent my whole career being asked about him, and I'd like it noted that he was never once asked about me. He was that bit better. There. I've said it. Don't put it in.'`;
  else if (pct <= 0.4)
    said = `'A lad I came through with. Lovely fella, worked hard. I always felt I was that bit ahead, technically, and I think the record shows that. He'd tell you the same.' He would not.`;
  else
    said = `'We were level for twenty years and we'll both go to our graves saying we edged it. I'll say this: I knew where he was in every league table he was ever in. I expect he knew where I was.'`;
  paras.push({
    head: `What ${rv.name} says`,
    text: `${rv.name}${rv.clubId ? `, last of ${getClub(rv.clubId).name},` : ""} finished behind him in ${rv.ahead} of the ${rv.seasons} season${rv.seasons === 1 ? "" : "s"} anybody was counting.${flag("h2h_won") ? ` They met on the pitch, too, and ${first} had the better of it.` : ""} Asked about it now: ${said}`,
  });

  // Row F, seat 12
  const away = s.abroad;
  const ill = g.curveballs.some((c) => c.id === "parent_ill");
  let seat: string;
  if (ill && (g.seen["parent_after"] ?? 0) > 0)
    seat = `${Parent} kept the seat. There was one season the seat was empty more often than not, and the people in Row F kept a programme on it every week so that nobody else would sit there. Then the consultant said 'all clear', and it wasn't empty again.`;
  else if (ill)
    seat = `${Parent} kept the seat for as long as the stairs allowed. It's still paid for. ${first} renews it every summer and has never said why, and nobody at the club has ever asked.`;
  else if (away >= g.history.length * 0.5 && g.history.length >= 4)
    seat = `${Parent} gave up Row F, seat 12, the year ${first} went abroad, and watched on a tablet held at arm's length with the commentary off. The seat cushion came home in a carrier bag. It's on a kitchen chair now, and nobody else is allowed to sit on that either.`;
  else if (flag("home_paid"))
    seat = `${Parent} kept the seat: Row F, seat 12, every home game, in the same coat. The mortgage got paid off somewhere along the way and was never mentioned again. The seat is the thing they talk about.`;
  else
    seat = `${Parent} kept the seat: Row F, seat 12, renewed every summer by post, with a flask and views on all of it. ${g.history.length >= 15 ? "The club has put a small brass plate on it now. It was polished on the first day and has been polished every home game since." : "The steward on that block stopped asking for the ticket years ago."}`;
  paras.push({ head: "Row F, seat 12", text: seat });

  // What was left
  const things = [
    flag("flat") ? "a first flat above a shop" : "",
    flag("house") ? "a house with a drive" : "",
    flag("cars") ? "one extremely daft car" : "",
    flag("entourage") ? "eleven friends on the payroll" : "",
    flag("foundation") ? "a pitch with his name on the gate" : "",
  ].filter(Boolean);
  const met = flag("goalsMet");
  const set = flag("goalsSet");
  const after = g.ending?.after;
  const kid = f.kids[0];
  paras.push({
    head: "What was left",
    text: `${things.length ? `Along the way there was ${list(things)}. ` : ""}He finished with ${money(g.savings)} in the bank${g.savings < 20000 ? ", which is to say he finished" : g.savings >= 2000000 ? " and an accountant who sends a Christmas card" : ""}.${set ? ` Each summer he set himself one thing to do, and did it ${met} time${met === 1 ? "" : "s"} out of ${set}.` : ""}${after ? ` Afterwards: ${after.title.charAt(0).toLowerCase()}${after.title.slice(1)}.` : ""} ${f.partner ? `${f.partner} says he is easier to live with now there's no fixture list on the fridge${kid ? `, and ${kid} has started asking what he was like as a player` : ""}.` : kid ? `${kid} has started asking what he was like as a player.` : `He still wakes up on Saturdays at the time the coach used to leave.`} The short answer, as far as anyone can tell, is: ${g.ending?.title ?? "a footballer"}. ${s.title === "Journeyman" ? "There are worse things to have been." : "He'll take that."}`,
  });

  return { title: `${g.player.name}: the long way up`, paras };
}
