// Three whole careers, read start to finish: a keeper, a non-league start and an elite path.
// bun scripts/three-careers.ts
import { playCareer } from "../src/test/sim";
import { careerSummary, currentCard } from "../src/game/engine";
import { journal } from "../src/game/journal";
import { dailyParts } from "../src/game/daily";
import { implausible } from "../src/game/dailyDay";
import { careerCode, readCareerCode } from "../src/game/backup";
import { myClub } from "../src/game/core";
import { NONLEAGUE_IDS } from "../src/game/nonleague";
import type { Game } from "../src/game/types";
const found: Record<string, number> = {};
for (let seed = 1; seed <= 300 && Object.keys(found).length < 3; seed++) {
  let first: Game | null = null; let elite = 0; let nl = false;
  const end = playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
    if (!first && g.phase === "cards") { first = g; nl = NONLEAGUE_IDS.includes(myClub(g).league.id); }
    if (g.phase === "report") { const ci = myClub(g); if (ci.tier === 1 && ci.league.up === null && ci.league.base >= 76) elite++; }
  });
  if (!found["keeper"] && end.player.position === "GK") found["keeper"] = seed;
  else if (!found["non-league start"] && nl && end.player.position !== "GK") found["non-league start"] = seed;
  else if (!found["elite path"] && elite >= 5 && end.player.position !== "GK") found["elite path"] = seed;
}
for (const [what, seed] of Object.entries(found)) {
  let steps = 0, cards = 0, single = 0, junk = 0, hats = 0, terms = 0, maxFan = 0, minMor = 100, maxMor = 0, finals = 0, focusSeen = 0;
  const issues: string[] = [];
  let end: Game;
  try {
    end = playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
      steps++;
      const c = g.phase === "cards" ? currentCard(g) : null;
      if (c && !g.outcome) { cards++; if (c.choices.length < 2) { single++; issues.push(`single choice: ${c.id}`); } if (/final/i.test(c.stage)) finals++; }
      const t = c ? `${c.title} ${c.body} ${g.outcome?.text ?? ""}` : g.phase === "report" ? (g.report?.story ?? "") : g.news.join(" ");
      if (/\{\w+\}|undefined|NaN/.test(t)) { junk++; issues.push(`junk text: ${t.slice(0, 80)}`); }
      if (g.phase === "report" && g.report) { hats += g.report.hats ?? 0; if (g.report.terms) terms++; maxFan = Math.max(maxFan, g.meters.fans); minMor = Math.min(minMor, g.meters.morale); maxMor = Math.max(maxMor, g.meters.morale); }
    });
  } catch (e) { console.log(what, "CRASHED", String(e)); continue; }
  const s = careerSummary(end);
  const j = journal(end);
  const code = await careerCode(end);
  const back = await readCareerCode(code);
  console.log(JSON.stringify({
    career: what, seed, position: end.player.position, ended: end.phase, endedAs: end.ending?.kind, age: end.age, seasons: s.seasons, clubs: s.clubs.length,
    apps: s.apps, goals: s.goals, cleanSheets: s.cs, trophies: s.trophies.length, caps: s.caps, peak: s.peak, steps, stories: cards, finalsPlayed: finals,
    hatTricks: hats, termsLetters: terms, fanLoveHigh: Math.round(maxFan), moraleRange: [Math.round(minMor), Math.round(maxMor)],
    journalPages: j.entries.length, journalCutOff: j.entries.filter((e) => !/[.!?]["')]?$/.test(e.story.trim())).length,
    dailyPlausible: implausible(dailyParts(end)) === null, backupRoundTrip: JSON.stringify(back.g) === JSON.stringify(JSON.parse(JSON.stringify(end))), backupChars: code.length,
    singleChoices: single, junkText: junk, issues: [...new Set(issues)].slice(0, 5),
  }));
}
