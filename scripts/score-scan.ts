// Finds outcomes whose words and score disagree: bun scripts/score-scan.ts <first seed> <last seed>
import { playCareer } from "../src/test/sim";
import { myClub } from "../src/game/core";
const from = Number(process.argv[2]), to = Number(process.argv[3]);
const bad: Record<string, { n: number; eg: string }> = {};
let seen = 0;
for (let seed = from; seed <= to; seed++) {
  playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
    const c = g.cards[g.cardIndex];
    if (g.phase !== "cards" || !g.outcome || !c || c.kind !== "moment") return;
    const f = c.fix !== undefined ? g.fixtures[c.fix] : undefined;
    const sc = f?.done ? [f.gf, f.ga] : c.score ? c.score : null;
    if (!sc) return;
    const told = /(\d+)-(\d+)/.exec(g.outcome.text);
    const pill = c.score;
    if (c.act && c.act.n < c.act.of) return;
    seen++;
    const club = myClub(g).club.name;
    const t = g.outcome.text;
    const esc = club.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const saysWin = new RegExp(`${esc} (win|go through|are through|have won|take it)|\\bA win\\b|[Yy]ou win\\b`).test(t);
    const saysLose = new RegExp(`${esc} (lose|are out|go out|are beaten)|\\bA defeat\\b`).test(t);
    const saysDraw = /\bA draw\b|ends? level|a point\b/.test(t);
    const pens = /pens/i.test(c.ft ?? "") || /penalt|shoot-out/i.test(t);
    const res = sc[0] > sc[1] ? "W" : sc[0] < sc[1] ? "L" : "D";
    let why = "";
    if (saysWin && !saysLose && res === "L") why = "words win, score lose";
    else if (saysWin && !saysLose && res === "D" && !pens) why = "words win, score draw";
    else if (saysLose && !saysWin && res === "W") why = "words lose, score win";
    else if (saysDraw && !saysWin && !saysLose && res !== "D") why = "words draw, score " + res;

    if (!why && told && !c.act && !/aggregate/.test(t)) { const a = Number(told[1]), b = Number(told[2]); if (!((a === sc[0] && b === sc[1]) || (a === sc[1] && b === sc[0])) && a + b <= 9 && /win |lose |draw/.test(t)) why = "score in words differs"; }
    if (!why) return;
    const k = `${why} | ${c.id}${c.act ? " act" : ""}`;
    bad[k] = bad[k] ?? { n: 0, eg: `[${sc.join("-")} ${c.ft ?? ""}] ${t.slice(0, 420)}` };
    bad[k].n++;
  });
}
console.log("outcomes checked", seen);
for (const [k, v] of Object.entries(bad).sort((a, b) => b[1].n - a[1].n)) console.log(v.n, k, "\n   ", v.eg);
