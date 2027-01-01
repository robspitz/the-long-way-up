import type { ChoiceDef, Fx, Game } from "../../types";
import type { Version } from "../../versions";
import type { C } from "../build";
import { isAbroadNow, myClub } from "../../core";

/** One more way a card can happen, in the short form: key, title (or none, to keep the card's), set-up, choices. */
export function ver(
  v: string,
  title: string | null,
  body: string,
  cs: C[],
  x: Partial<Pick<Version, "when" | "pos" | "departs">> = {},
): Version {
  return {
    v,
    ...(title ? { title } : {}),
    body,
    ...x,
    choices: cs.map(
      ([label, win, fx, o]): ChoiceDef => ({
        label,
        win: [win, fx] as [string, Fx],
        ...(o?.c ? { check: o.c } : {}),
        ...(o?.l ? { lose: o.l } : {}),
        ...(o?.only ? { only: o.only } : {}),
      }),
    ),
  };
}

export const young = (g: Game) => g.age <= 21;
export const prime = (g: Game) => g.age >= 22 && g.age <= 29;
export const senior = (g: Game) => g.age >= 28;
export const veteran = (g: Game) => g.age >= 31;
export const regular = (g: Game) => g.role === "Starter" || g.role === "Star";
export const fringe = (g: Game) => g.role === "Bench" || g.role === "Rotation";
export const bigClub = (g: Game) => myClub(g).rating >= 76;
export const smallClub = (g: Game) => myClub(g).rating <= 62;
export const abroad = (g: Game) => isAbroadNow(g);
export const atHome = (g: Game) => !isAbroadNow(g);
export const settledHere = (g: Game) => g.clubSeasons >= 3;
export const hasPartner = (g: Game) => !!g.people.family.partner;
export const hasKids = (g: Game) => g.people.family.kids.length > 0;
