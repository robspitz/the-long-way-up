import type { CardDef, ChoiceDef, Fx, Gate } from "../types";

/** A choice, written short: label, what happens, what it changes, and optionally a check and a failure. */
export type C = [
  label: string,
  win: string,
  fx: Fx,
  opt?: { c?: ChoiceDef["check"]; l?: [string, Fx]; only?: Gate[] },
];

/** Builds a story from the short form, so a new one is a few lines of data. */
export function card(
  id: string,
  title: string,
  body: string,
  cs: C[],
  x: Partial<CardDef> = {},
): CardDef {
  return {
    id,
    title,
    body,
    ...x,
    choices: cs.map(([label, win, fx, o]) => ({
      label,
      win: [win, fx] as [string, Fx],
      ...(o?.c ? { check: o.c } : {}),
      ...(o?.l ? { lose: o.l } : {}),
      ...(o?.only ? { only: o.only } : {}),
    })),
  };
}
