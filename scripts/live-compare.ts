// Compares this code with the published version: copy this file into a checkout of the live commit and run
// `bun scripts/live-compare.ts dump` then `stats live` there, and `load` then `stats preview` here.
// dump/load: saves made by live at every phase must load here and play on to retirement.
// stats: taps per season, balance figures and the Daily Challenge start for the same seeds.
import { writeFileSync, readFileSync, readdirSync, mkdirSync } from "node:fs";
import { clubInfo, seeded, ROLE_RANK } from "@/game/core";
import * as E from "@/game/engine";
import { BACKGROUNDS, POSITIONS, PERSONALITIES, traitsFor } from "@/game/data";
import { NATIONS } from "@/game/data";
import { dailySpec, startDaily, dailyScore } from "@/game/daily";
import { legacyScore } from "@/game/hall";
import type { Game, Rng } from "@/game/types";
const { acceptOffer, afterReport, afterTournament, chooseAfter, chooseTraining, choose, currentCard, newGame, next, leaveJanuary, openWindow, retire, stay, loadGame } = E as any;
const mode = process.argv[2]; const tag = process.argv[3] ?? "x";
function drive(g0: Game, rng: Rng, retireAt: number, onStep?: (g: Game, n: number) => void): { g: Game; steps: number; cardSteps: number } {
  let g = g0; let guard = 0; let cardSteps = 0;
  const at = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)] as T;
  const score = (id: string, role: keyof typeof ROLE_RANK) => { const r = clubInfo(g.clubMeta, id).rating; return (ROLE_RANK[role] >= 2 ? 100 : ROLE_RANK[role] === 1 ? 50 : 0) + r; };
  while (g.phase !== "legacy" && guard++ < 6000) {
    onStep?.(g, guard);
    if (g.phase === "firstOffers") { const best = [...g.offers].sort((a, b) => score(b.clubId, b.role) - score(a.clubId, a.role))[0]; g = acceptOffer(g, best!.id, rng); }
    else if (g.phase === "hub") { if (g.age >= retireAt && g.age >= 30) g = retire(g); else g = openWindow(g); }
    else if (g.phase === "janNews") g = leaveJanuary(g);
    else if (g.phase === "window" && g.jan) { const live = g.offers.filter((o) => !o.gone); const forced = live.find((o) => o.forced); const best = [...live].sort((a, b) => score(b.clubId, b.role) - score(a.clubId, a.role))[0]; if (forced) g = acceptOffer(g, forced.id, rng); else if (best && score(best.clubId, best.role) > score(g.clubId, g.role) + 1) g = acceptOffer(g, best.id, rng, true); else g = stay(g, rng); }
    else if (g.phase === "window") { const best = [...g.offers].filter((o) => !o.gone).sort((a, b) => score(b.clubId, b.role) - score(a.clubId, a.role))[0]; const cur = score(g.clubId, g.role); if (g.contractYears <= 0) { if (!best) throw new Error("expired, no offers"); g = acceptOffer(g, best.id, rng, true); } else if (best && score(best.clubId, best.role) > cur + 1) g = acceptOffer(g, best.id, rng, true); else g = stay(g); }
    else if (g.phase === "training") { const t = g.meters.fitness < 55 ? "rest" : (["tech", "phys", "ment"][g.seasonNo % 3] ?? "tech"); g = chooseTraining(g, t, rng); }
    else if (g.phase === "cards") { cardSteps++; const c = currentCard(g); if (!c) throw new Error("no card"); if (!g.outcome) { let bi = 0, bp = -1; c.choices.forEach((ch: any, i: number) => { const p = ch.p ?? 0.6; if (p > bp) { bp = p; bi = i; } }); g = choose(g, bi, rng); } else g = next(g, rng); }
    else if (g.phase === "report") g = afterReport(g, rng);
    else if (g.phase === "after") g = chooseAfter(g, at(["pundit", "manager", "coach", "beach", "business"]));
    else if (g.phase === "tournamentResult") g = afterTournament(g, rng);
    else throw new Error("unknown phase " + g.phase);
  }
  if (g.phase !== "legacy") throw new Error("did not finish");
  return { g, steps: guard, cardSteps };
}
function fresh(seed: number, pace: "quick" | "full") {
  const rng = seeded(seed); const at = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)] as T;
  const position = at(POSITIONS).id;
  const g = newGame({ name: "Test Player", nation: at(["England", "Scotland", "Israel", "Spain", "Brazil", "Japan"]), position, foot: "Right", trait: at(traitsFor(position)).id, personality: at(PERSONALITIES).id, background: at(BACKGROUNDS).id, mode: "open", pace }, rng);
  return { g, rng };
}
if (mode === "stats") {
  const out: any = {};
  for (const pace of ["quick", "full"] as const) {
    let steps = 0, cards = 0, seasons = 0, peak = 0, troph = 0, goals = 0, dscore = 0, lscore = 0, n = 0, money = 0;
    for (let s = 1; s <= 120; s++) {
      const { g, rng } = fresh(s, pace);
      const r = drive(g, rng, 35);
      n++; steps += r.steps; cards += r.cardSteps; seasons += r.g.history.length;
      peak += Math.max(...r.g.history.map((h: any) => h.overall ?? 0));
      troph += r.g.history.reduce((a: number, h: any) => a + (h.trophies?.length ?? 0), 0);
      goals += r.g.history.reduce((a: number, h: any) => a + (h.goals ?? 0), 0);
      dscore += dailyScore(r.g); lscore += legacyScore(r.g); money += (r.g as any).savings ?? (r.g as any).money ?? 0;
    }
    out[pace] = { careers: n, tapsPerSeason: +(steps / seasons).toFixed(2), cardTapsPerSeason: +(cards / seasons).toFixed(2), seasonsPerCareer: +(seasons / n).toFixed(2), avgPeakOverall: +(peak / n).toFixed(2), trophiesPerCareer: +(troph / n).toFixed(2), goalsPerCareer: +(goals / n).toFixed(1), avgDailyScore: Math.round(dscore / n), avgLegacyScore: Math.round(lscore / n) };
  }
  out.daily = ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"].map((d) => { const sp = dailySpec(d); const g = startDaily("Test", d, true); return { d, seed: sp.seed, club: sp.startClub, setup: sp.setup, offers: g.offers.map((o: any) => `${o.clubId}:${o.wage}:${o.role}`), attrs: g.attrs }; });
  out.dailyPlayed = ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05", "2027-01-06"].map((d) => { const g = startDaily("Test", d, true); const r = drive(g, seeded(5), 33); return { d, score: dailyScore(r.g), seasons: r.g.history.length, trophies: r.g.history.reduce((a: number, h: any) => a + (h.trophies?.length ?? 0), 0) }; });
  out.nations = NATIONS.length; out.palestine = NATIONS.some((n: any) => /palestin/i.test(n.name));
  writeFileSync(`/tmp/cmp/stats-${tag}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
} else if (mode === "dump") {
  let k = 0; const seen: Record<string, number> = {};
  for (let s = 1; s <= 30; s++) {
    const { g, rng } = fresh(s, s % 2 ? "full" : "quick");
    drive(g, rng, 34, (st, n) => {
      const key = st.phase + (st.jan ? "-jan" : "") + (st.outcome ? "-outcome" : "");
      if ((n * 7 + s * 13) % 37 === 0 && (seen[key] ?? 0) < 14) { seen[key] = (seen[key] ?? 0) + 1; writeFileSync(`/tmp/live-saves/${String(k++).padStart(3, "0")}-${key}-age${st.age}.json`, JSON.stringify(st)); }
    });
  }
  console.log("dumped", k, seen);
} else if (mode === "load") {
  let ok = 0; const bad: string[] = []; const phases: Record<string, number> = {};
  for (const f of readdirSync("/tmp/live-saves")) {
    try {
      const g = loadGame(readFileSync(`/tmp/live-saves/${f}`, "utf8"));
      if (!g) throw new Error("did not load");
      const before = JSON.parse(readFileSync(`/tmp/live-saves/${f}`, "utf8"));
      for (const k of ["age", "clubId", "wage", "year", "phase"]) if ((g as any)[k] !== before[k]) throw new Error("changed on load: " + k);
      if (JSON.stringify(g.history.map((h: any) => [h.goals, h.apps, h.clubId])) !== JSON.stringify(before.history.map((h: any) => [h.goals, h.apps, h.clubId]))) throw new Error("history changed");
      const r = drive(g, seeded(99), 36);
      if (r.g.history.length < before.history.length) throw new Error("lost seasons");
      // The saved career renders its legacy bits without a dream.
      if (r.g.player.dream !== undefined) throw new Error("dream invented");
      ok++; const p = f.split("-").slice(1, -1).join("-"); phases[p] = (phases[p] ?? 0) + 1;
    } catch (e) { bad.push(`${f}: ${(e as Error).message}`); }
  }
  console.log("loaded and played to retirement:", ok, "failed:", bad.length, phases); bad.slice(0, 20).forEach((b) => console.log(b));
}
