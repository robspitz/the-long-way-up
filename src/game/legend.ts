import { CLUBS } from "./clubs";
import { clubInfo, getClub, getLeague, money, valueOf } from "./core";
import { firstClubOf, finalClubOf, seasonsAt } from "./history";
import { careerHonours } from "./honours";
import type { Game, SeasonRecord } from "./types";

const uniq = <T,>(xs: T[]) => xs.filter((x, i) => xs.indexOf(x) === i);
const clubsOf = (h: SeasonRecord[]) => uniq(h.flatMap((r) => (r.janFrom ? [r.janFrom, r.clubId] : [r.clubId])));
const permOf = (h: SeasonRecord[]) =>
  uniq(
    h.flatMap((r) =>
      r.loan ? (r.janFrom && !r.janLoan ? [r.janFrom] : []) : r.janFrom && !r.janLoan ? [r.janFrom, r.clubId] : [r.clubId],
    ),
  );
const countryOf = (clubId: string): string => {
  const c = CLUBS.find((x) => x.id === clubId);
  return c ? getLeague(c.league).country : "";
};

/** The season he stopped being a prospect: the first with twenty games in it. */
export function breakthrough(g: Game): { age: number; clubId: string; season: string } | null {
  const r = g.history.find((x) => x.apps >= 20);
  return r ? { age: r.age, clubId: r.clubId, season: r.season } : null;
}

export function peakOf(g: Game): { ovr: number; age: number; clubId: string; value: number } | null {
  let best: SeasonRecord | null = null;
  let value = 0;
  for (const r of g.history) {
    if (!best || r.ovr > best.ovr) best = r;
    value = Math.max(value, r.value ?? valueOf(r.ovr, r.age + 1, r.rating));
  }
  return best ? { ovr: Math.max(best.ovr, Math.round(g.peakOvr)), age: best.age, clubId: best.clubId, value } : null;
}

export interface Badge {
  id: string;
  name: string;
  why: string;
}

/** What the career earned, each for a reason that can be read off the record. */
export function badges(g: Game): Badge[] {
  const h = g.history;
  const out: Badge[] = [];
  const add = (id: string, name: string, why: string) => out.push({ id, name, why });
  const has = (t: string) => g.trophies.filter((x) => x.name === t).length;
  const apps = h.reduce((a, r) => a + r.apps, 0);
  const goals = h.reduce((a, r) => a + r.goals, 0);
  const clubs = clubsOf(h);
  const perm = permOf(h);
  const lands = uniq(clubs.map(countryOf).filter(Boolean));
  const hons = careerHonours(h);
  const firstId = firstClubOf(h);
  if (has("Ballon d'Or")) add("ballon", "Ballon d'Or", `Best player in the world${has("Ballon d'Or") > 1 ? `, ${has("Ballon d'Or")} times` : ""}.`);
  if (has("World Cup")) add("worldcup", "World Champion", "Won the World Cup.");
  const quad = hons.find((x) => x.n >= 4);
  const treb = hons.find((x) => x.n === 3);
  const dbl = hons.find((x) => x.n === 2);
  if (quad) add("quad", "Quadruple Winner", `${quad.trophies.join(", ")} in ${quad.season}.`);
  if (treb) add("treble", "Treble Winner", `${treb.trophies.join(", ")} in ${treb.season}.`);
  if (dbl) add("double", "Double Winner", `${dbl.trophies.join(" and ")} in ${dbl.season}.`);
  if (has("Champions League")) add("euro", "European Champion", "Won the European Cup.");
  if (perm.length === 1 && h.length >= 8) add("oneclub", "One-Club", `${h.length} seasons, one badge.`);
  if (g.flags["homecoming"] !== undefined || (firstId && h.length >= 6 && finalClubOf(h) === firstId && h.some((r) => r.clubId !== firstId && !r.loan)))
    add("homecoming", "Homecoming", `Went back to ${firstId ? getClub(firstId).name : "where it started"}.`);
  if (lands.length >= 3) add("globe", "Globetrotter", `Played in ${lands.length} countries.`);
  if (g.flags["captain"] !== undefined) add("captain", "Captain", "Wore the armband.");
  if (g.caps >= 100) add("centurion", "Centurion", `${g.caps} caps.`);
  else if (g.caps >= 1) add("capped", "International", `${g.caps} cap${g.caps === 1 ? "" : "s"} for ${g.player.nation}.`);
  if (apps >= 500) add("500", "500 Club", `${apps} senior games.`);
  if (g.player.position !== "GK" && goals >= 100) add("100g", "Century of Goals", `${goals} career goals.`);
  const ups = h.filter((r) => /romoted/.test(r.finish)).length;
  if (ups >= 2) add("ups", "Promotion Specialist", `Promoted ${ups} times.`);
  if (g.flags["giantkiller"] !== undefined) add("giant", "Giant-Killer", "Took a small club deep into the cup.");
  if (g.flags["loyal"] !== undefined) add("loyal", "Stayed Put", "Turned down a bigger club to stay.");
  if (h.some((r) => r.age >= 38 && r.apps >= 10)) add("old", "Evergreen", "Still getting a game at 38.");
  if (g.trophies.length >= 8) add("serial", "Serial Winner", `${g.trophies.length} trophies.`);
  if (g.curveballs.some((c) => c.label)) add("life", "Life Happened", "Came through something bigger than football.");
  return out;
}

/** What sort of career it was, in two words: read off the record, not the dice. */
export function archetype(g: Game): { label: string; why: string } {
  const h = g.history;
  const clubs = clubsOf(h);
  const perm = permOf(h);
  const bt = breakthrough(g);
  const peak = Math.round(g.peakOvr);
  const apps = h.reduce((a, r) => a + r.apps, 0);
  const lands = uniq(clubs.map(countryOf).filter(Boolean));
  const firstId = firstClubOf(h);
  const majors = g.trophies.length;
  if (perm.length === 1 && h.length >= 10) return { label: "One-Club Legend", why: `${h.length} seasons at ${getClub(perm[0] ?? "").name}.` };
  if (g.trophies.some((t) => t.name === "Ballon d'Or") || peak >= 88) return { label: "Generational Talent", why: `Peaked at ${peak}.` };
  if (bt && bt.age <= 18 && peak >= 80) return { label: "Wonderkid Who Delivered", why: `A regular at ${bt.age}, and ${peak} at his best.` };
  if (bt && bt.age >= 24 && peak >= 70) return { label: "Late Bloomer", why: `Not a regular until ${bt.age}, then ${peak} at his best.` };
  if (majors >= 6) return { label: "Serial Winner", why: `${majors} trophies.` };
  if (firstId && h.length >= 8 && finalClubOf(h) === firstId && perm.length > 1) return { label: "Prodigal Son", why: `Left ${getClub(firstId).name}, and came back to finish there.` };
  if (lands.length >= 4) return { label: "Globetrotter", why: `${lands.length} countries, ${clubs.length} clubs.` };
  if (apps >= 150 && g.maxFans >= 75 && g.meters.fans >= 60) return { label: "Cult Hero", why: "Never the best. Always the one they sang about." };
  if (clubs.length >= 6) return { label: "Journeyman", why: `${clubs.length} clubs in ${h.length} seasons.` };
  if (!bt) return { label: "Squad Man", why: "Never had a twenty-game season, and never complained." };
  if (peak >= 80 && majors === 0) return { label: "Nearly Man", why: `${peak} at his best, and an empty cabinet.` };
  if (h.some((r) => r.age >= 37 && r.apps >= 10)) return { label: "Evergreen", why: "Still playing when his first manager had retired twice." };
  return { label: "Honest Pro", why: `${apps} games, and every one of them turned up for.` };
}

export interface ClubSpell {
  clubId: string;
  name: string;
  seasons: number;
  apps: number;
  goals: number;
  from: string;
  to: string;
  loan: boolean;
}

/** Club by club, in the order he played for them. */
export function clubSpells(g: Game): ClubSpell[] {
  const out: ClubSpell[] = [];
  const at = (id: string, season: string, apps: number, goals: number, loan: boolean) => {
    const last = out[out.length - 1];
    if (last && last.clubId === id) {
      if (last.to !== season) last.seasons += 1;
      last.apps += apps;
      last.goals += goals;
      last.to = season;
    } else out.push({ clubId: id, name: getClub(id).name, seasons: 1, apps, goals, from: season, to: season, loan });
  };
  for (const r of g.history) {
    const ja = Math.min(r.apps, r.janApps ?? 0);
    const jg = Math.min(r.goals, r.janGoals ?? 0);
    if (r.janFrom) at(r.janFrom, r.season, ja, jg, r.janLoan === true);
    at(r.clubId, r.season, r.apps - (r.janFrom ? ja : 0), r.goals - (r.janFrom ? jg : 0), r.loan);
  }
  return out;
}

/** The biggest door he did not walk through, and what the scouts reckon was behind it. */
export function whatIf(g: Game): { clubId: string; title: string; text: string } | null {
  const best = [...(g.passed ?? [])].sort((a, b) => b.gap - a.gap)[0];
  if (!best || best.gap < 2) return null;
  const club = getClub(best.clubId);
  const ci = clubInfo(g.clubMeta, best.clubId);
  const stayed = getClub(best.stayed).name;
  const after = g.history.filter((r) => r.age >= best.age);
  const appsAfter = after.reduce((a, r) => a + r.apps, 0);
  const potsAfter = after.reduce((a, r) => a + r.trophies.length, 0);
  const bench = best.role === "Bench" || best.role === "Rotation";
  const here = seasonsAt(g.history, best.stayed);
  const guess = bench
    ? `The model says: about ${Math.max(20, Math.round(appsAfter * 0.55))} games instead of the ${appsAfter} he went on to play, ${ci.tier === 1 ? "probably a medal or two from the bench" : "a better car"}, and ${money(best.wage)} a week to watch a good deal of football from a padded seat.`
    : `The model says: bigger nights, ${ci.tier <= 2 ? "a fair chance of a medal" : "a harder dressing room"}, ${money(best.wage)} a week, and nobody at ${stayed} singing his name.`;
  const kind =
    potsAfter > 0
      ? `He won ${potsAfter} ${potsAfter === 1 ? "trophy" : "trophies"} after saying no, which rather settles it.`
      : here >= 6
        ? `He gave ${stayed} ${here} seasons instead. Ask anyone there which they would rather he had done.`
        : "The model has never played football, and it shows.";
  const as =
    best.role === "Star"
      ? "the shirt the side is built around"
      : best.role === "Starter"
        ? "a place in the first eleven"
        : best.role === "Rotation"
          ? "a place in the squad"
          : "a place on the bench";
  return {
    clubId: best.clubId,
    title: `What if you'd joined ${club.name}?`,
    text: `In ${best.year}, aged ${best.age}, ${club.name} offered ${as}. He ${best.moved ? `signed for ${stayed}` : `stayed at ${stayed}`} instead. ${guess} ${kind}`,
  };
}
