// How much a career repeats itself: bun scripts/repeat-scan.ts <first seed> <last seed> [top n]
// A card "repeats" when its id has already been shown in this career; a version repeats when the same
// title and body have; an outcome repeats when the same card, choice and result (or the same words) have.
import { playCareer } from "../src/test/sim";
import { currentCard } from "../src/game/engine";
import type { Game } from "../src/game/types";
const from = Number(process.argv[2]), to = Number(process.argv[3]), top = Number(process.argv[4] ?? 30);
const norm = (s: string) => s.replace(/\d+/g, "#").replace(/\s+/g, " ").trim();
const BY_SLOT = process.argv.includes("--slot");
let repSlot = 0;
let careers = 0, seasons = 0, cards = 0, repId = 0, repText = 0, outs = 0, repOutKey = 0, repOutText = 0, close = 0;
const per: Record<string, { shows: number; careers: number; repeats: number; max: number; texts: Set<string>; kind: string }> = {};
const byAge: Record<string, [number, number]> = {};
for (let seed = from; seed <= to; seed++) {
  const slot = new Map<string, number>(), ids = new Map<string, number>(), texts = new Set<string>(), okeys = new Set<string>(), otexts = new Set<string>(), lastSeason = new Map<string, number>();
  let lastKey = "", season = -1;
  playCareer(seed, "smart", 99, undefined, seed % 5 === 0 ? "northwest" : "open", undefined, (g: Game) => {
    if (g.seasonNo !== season) { season = g.seasonNo; seasons++; }
    const c = g.phase === "cards" ? currentCard(g) : null;
    if (!c) return;
    const key = `${g.seasonNo}:${g.cardMode}:${g.cardIndex}:${c.id}:${g.outcome ? 1 : 0}`;
    if (key === lastKey) return;
    lastKey = key;
    const band = g.age < 22 ? "16-21" : g.age < 28 ? "22-27" : g.age < 33 ? "28-32" : "33+";
    const b = (byAge[band] ??= [0, 0]);
    if (!g.outcome) {
      cards++; b[0]++;
      // A card met in another version is another situation: it is counted as its own card.
      const cid = BY_SLOT ? c.id : `${c.id}${c.v ? `~${c.v}` : ""}`;
      slot.set(c.id, (slot.get(c.id) ?? 0) + 1);
      if ((slot.get(c.id) ?? 0) > 1) repSlot++;
      const p = (per[cid] ??= { shows: 0, careers: 0, repeats: 0, max: 0, texts: new Set(), kind: c.kind });
      const n = (ids.get(cid) ?? 0) + 1;
      ids.set(cid, n);
      p.shows++; if (n === 1) p.careers++; else { p.repeats++; repId++; b[1]++; }
      p.max = Math.max(p.max, n);
      const ls = lastSeason.get(cid);
      if (ls !== undefined && ls !== g.seasonNo && g.seasonNo - ls < 4) close++;
      lastSeason.set(cid, g.seasonNo);
      const t = norm(`${c.title}|${c.body}`);
      p.texts.add(norm(c.body).slice(0, 60));
      if (texts.has(t)) repText++; else texts.add(t);
    } else {
      outs++;
      const t = norm(g.outcome.text);
      const i = c.choices.findIndex((x) => norm(x.win.text) === t || (x.lose && norm(x.lose.text) === t));
      const ch = c.choices[i];
      const k = `${c.id}${c.v ? `~${c.v}` : ""}:${ch ? norm(ch.label).slice(0, 40) : "?"}:${ch && norm(ch.win.text) === t ? "w" : "l"}`;
      if (okeys.has(k)) repOutKey++; else okeys.add(k);
      if (otexts.has(t)) repOutText++; else otexts.add(t);
    }
  });
  careers++;
}
const pct = (a: number, b: number) => Math.round((a / b) * 1000) / 10;
console.log(JSON.stringify({ careers, seasons, cards, cardsPerCareer: Math.round(cards / careers),
  repeatedCardPct: pct(repId, cards), sameSlotPct: pct(repSlot, cards), repeatedVersionPct: pct(repText, cards),
  outcomes: outs, repeatedOutcomePct: pct(repOutKey, outs), repeatedOutcomeWordsPct: pct(repOutText, outs),
  sameCardWithin4SeasonsPct: pct(close, cards),
  byAge: Object.fromEntries(Object.entries(byAge).map(([k, v]) => [k, pct(v[1], v[0])])) }, null, 1));
const rows = Object.entries(per).sort((a, b) => b[1].repeats - a[1].repeats).slice(0, top);
console.log("\nrank id | kind | repeats | shows per career that sees it | most in one career | different openings seen");
rows.forEach(([id, p], i) => console.log(`${i + 1}. ${id} | ${p.kind} | ${p.repeats} | ${(p.shows / p.careers).toFixed(1)} | ${p.max} | ${p.texts.size}`));
