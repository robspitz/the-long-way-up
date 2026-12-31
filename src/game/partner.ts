import type { Game } from "./types";

/**
 * Who he goes home to, in words. A player's partner is his girlfriend (then wife) unless the
 * coming-out story has happened in this career, when it is his boyfriend (then husband).
 * Stories never write "partner" or "they" for that person: they use these tokens.
 */

export const GIRLFRIEND_NAMES = [
  "Sophie",
  "Emma",
  "Chloe",
  "Hannah",
  "Leah",
  "Megan",
  "Amy",
  "Katie",
  "Priya",
  "Noa",
  "Zara",
  "Jess",
];
export const BOYFRIEND_NAMES = [
  "Tom",
  "Dan",
  "Callum",
  "Ben",
  "Luke",
  "Joe",
  "Matt",
  "Chris",
  "Ravi",
  "Omar",
  "Nick",
  "Will",
];

/** The coming-out story has happened, whichever way he chose to handle it. */
export const isGay = (g: Game): boolean =>
  !!(g.flags["out"] || g.flags["out_private"] || g.flags["out_kept"]);

/** The names the next person he meets is drawn from. */
export const partnerNames = (g: Game): string[] => (isGay(g) ? BOYFRIEND_NAMES : GIRLFRIEND_NAMES);

/** "girlfriend", "wife", "boyfriend" or "husband". */
export function partnerWord(g: Game): string {
  const wed = g.people.family.married !== null;
  return isGay(g) ? (wed ? "husband" : "boyfriend") : wed ? "wife" : "girlfriend";
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Tokens: {gf} {Gf} {pshe} {pShe} {pher} (object) {phers} (possessive) {pwoman}. */
export function partnerCtx(g: Game): Record<string, string> {
  const m = isGay(g);
  const word = partnerWord(g);
  return {
    gf: word,
    Gf: cap(word),
    pshe: m ? "he" : "she",
    pShe: m ? "He" : "She",
    pher: m ? "him" : "her",
    phers: m ? "his" : "her",
    pwoman: m ? "man" : "woman",
  };
}
