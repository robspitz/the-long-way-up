// Morale and Fan Love by age, and how Fan Love moves with goals: bun scripts/meters.ts <first seed> <last seed>
import { playCareer } from "../src/test/sim";
const from = Number(process.argv[2]), to = Number(process.argv[3]);
const byAge: Record<string, { n: number; mor: number; fan: number; f90: number; m85: number }> = {};
const byGoals: Record<string, { n: number; d: number; neg: number }> = {};
let seasons = 0, moved = 0, hat = 0;
const band = (a: number) => (a <= 18 ? "16-18" : a <= 21 ? "19-21" : a <= 24 ? "22-24" : a <= 30 ? "25-30" : a <= 34 ? "31-34" : "35+");
const gb = (n: number) => (n >= 30 ? "30+" : n >= 25 ? "25-29" : n >= 20 ? "20-24" : n >= 12 ? "12-19" : n >= 5 ? "5-11" : "0-4");
for (let seed = from; seed <= to; seed++) {
  playCareer(seed, "smart", 99, (g) => {
    if (g.phase !== "report" || !g.report) return;
    seasons++;
    const b = (byAge[band(g.age)] ??= { n: 0, mor: 0, fan: 0, f90: 0, m85: 0 });
    b.n++; b.mor += g.meters.morale; b.fan += g.meters.fans;
    if (g.meters.fans >= 90) b.f90++;
    if (g.meters.morale >= 85) b.m85++;
    const mv = g.flags["fanMoved"] ?? 0;
    if (mv !== 0) moved++;
    if (g.fixtures.some((m) => m.mine >= 3)) hat++;
    if (g.player.position !== "GK" && g.report.apps >= 20) {
      const x = (byGoals[gb(g.report.goals)] ??= { n: 0, d: 0, neg: 0 });
      x.n++; x.d += mv; if (mv < 0) x.neg++;
    }
  });
}
const out: Record<string, unknown> = { seasons, movedPct: +(100 * moved / seasons).toFixed(1), hatSeasons: hat };
for (const k of Object.keys(byAge).sort()) { const b = byAge[k]!; out[k] = { n: b.n, morale: +(b.mor / b.n).toFixed(1), fans: +(b.fan / b.n).toFixed(1), fans90pct: +(100 * b.f90 / b.n).toFixed(1), morale85pct: +(100 * b.m85 / b.n).toFixed(1) }; }
for (const k of Object.keys(byGoals)) { const x = byGoals[k]!; out["goals " + k] = { n: x.n, inSeasonFan: +(x.d / x.n).toFixed(1), fellPct: +(100 * x.neg / x.n).toFixed(1) }; }
console.log(JSON.stringify(out, null, 1));
