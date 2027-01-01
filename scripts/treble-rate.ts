// Treble rate at elite clubs: bun scripts/treble-rate.ts <first seed> <last seed>
import { playCareer } from "../src/test/sim";
import { myClub } from "../src/game/core";
import { seasonHonour, trophyKind } from "../src/game/honours";
const from = Number(process.argv[2]), to = Number(process.argv[3]);
const policy = (process.argv[4] ?? "smart") as "smart";
let all = 0, elite = 0, eD = 0, eT = 0, eQ = 0, aT = 0, aQ = 0, aD = 0, careersT = 0;
const kinds: Record<string, number> = {};
const combos: Record<string, number> = {};
for (let seed = from; seed <= to; seed++) {
  let had = false;
  playCareer(seed, policy, 99, (g) => {
    if (g.phase !== "report" || !g.report) return;
    const ci = myClub(g);
    const club = g.report.trophies.filter((t) => !["intl", "award"].includes(trophyKind(t)));
    const h = seasonHonour(club);
    const isElite = ci.tier === 1 && ci.league.up === null && ci.league.base >= 76;
    all++;
    if (isElite) { const key = [...new Set(club.map(trophyKind))].sort().join("+") || "none"; combos[key] = (combos[key] ?? 0) + 1; if (g.work.cupWon) combos["cupWonFlag"] = (combos["cupWonFlag"] ?? 0) + 1; if (g.flags["lcupFinal"] === g.year) combos["lcFinal"] = (combos["lcFinal"] ?? 0) + 1; if (g.euro) combos["inEuro:" + g.euro.name] = (combos["inEuro:" + g.euro.name] ?? 0) + 1; elite++; for (const t of club) kinds[trophyKind(t)] = (kinds[trophyKind(t)] ?? 0) + 1; }
    if (h) {
      if (h.n === 2) { aD++; if (isElite) eD++; }
      if (h.n === 3) { aT++; had = true; if (isElite) eT++; }
      if (h.n >= 4) { aQ++; had = true; if (isElite) eQ++; }
    }
  });
  if (had) careersT++;
}
console.log(JSON.stringify({ n: to - from + 1, all, elite, eD, eT, eQ, aD, aT, aQ, careersT, kinds, combos }));
