// Counts four continuity faults over bot careers: bun scripts/consistency-scan.ts <first seed> <last seed> [examples]
// manager arriving twice, a sold team-mate playing on, "games left" against the fixture list, and the Europe dream line.
import { playCareer } from "../src/test/sim";
import { currentCard } from "../src/game/engine";
import { euroNow } from "../src/game/europe";
import { dreamSummerLine } from "../src/game/dream";
import { clubInfo } from "../src/game/core";
import type { Game } from "../src/game/types";
const from = Number(process.argv[2]), to = Number(process.argv[3]);
const hits: Record<string, string[]> = {};
const careersWith: Record<string, Set<number>> = {};
const events: Record<string, number> = {};
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const ARRIVALS = new Set(["new_manager", "new_gaffer", "slump_sack"]);
let careers = 0, seasons = 0;
for (let seed = from; seed <= to; seed++) {
  const hit = (k: string, s: string) => { (hits[k] ??= []).push(`seed ${seed}: ${s.slice(0, 300)}`); (careersWith[k] ??= new Set()).add(seed); };
  const ev = (k: string) => { events[k] = (events[k] ?? 0) + 1; };
  let euSeason = -1, lastKey = "", season = -1, seenMgr = new Set<string>(), sold: string[] = [], shown = 0, lastNews = "";
  playCareer(seed, "smart", 99, undefined, seed % 5 === 0 ? "northwest" : "open", undefined, (g: Game) => {
    if (g.seasonNo !== season) { season = g.seasonNo; seenMgr = new Set(); sold = []; shown = 0; seasons++; }
    if (g.seasonNo !== euSeason && g.clubId && g.phase !== "firstOffers") {
      // Every summer, as a man whose dream is the European Cup would read it.
      euSeason = g.seasonNo;
      const d = structuredClone(g);
      d.player.dream = "european";
      const line = dreamSummerLine(d) ?? "";
      const says = /in Europe this year|are in the /.test(line);
      // Once it is won there is no line about where the club stands.
      const open = /It says 'the European Cup'/.test(line);
      if (open) ev("dream-line");
      if (open && says) ev("dream-line-in-europe");
      if (open && says !== !!euroNow(g)) hit("europe-false", `${clubInfo(g.clubMeta, g.clubId).league.name}: ${line.slice(-140)}`);
    }
    const news = g.news.join(" ");
    if (news !== lastNews) {
      lastNews = news;
      if (/at least in Europe/.test(news)) {
        ev("europe-line");
        if (!euroNow(g)) hit("europe-false", `${clubInfo(g.clubMeta, g.clubId).league.name}: ${news.match(/.{0,40}at least in Europe.{0,40}/)?.[0]}`);
      }
    }
    const c = g.phase === "cards" && g.cardMode === "season" ? currentCard(g) : null;
    if (!c) return;
    const key = `${g.seasonNo}:${g.cardIndex}:${g.outcome ? 1 : 0}`;
    if (key === lastKey) return;
    lastKey = key;
    const text = g.outcome ? g.outcome.text : `${c.title} ${c.body} ${c.choices.map((x) => x.label).join(" ")}`;
    const people = [g.manager, g.people.rival.name, g.people.mentor.name, g.people.agent.name].join(" ");
    if (!g.outcome) {
      if (ARRIVALS.has(c.id)) {
        ev("manager-arrival");
        if (seenMgr.has(g.manager)) hit("manager-twice", `[${c.stage}] ${c.id} card ${g.cardIndex}: ${g.manager} arrives after already being the manager this season`);
      }
      const left = g.fixtures.filter((m) => !m.done).length;
      for (const m of text.matchAll(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+) (league )?(games?|matches) (left|to go|to play|remaining)\b/gi)) {
        const n = WORDS[m[1]!.toLowerCase()] ?? Number(m[1]);
        ev("games-left-line");
        if (n !== left) hit("games-left-wrong", `[${c.stage}] ${c.id}: says ${m[0]}, ${left} actually left`);
      }
      const gone = c.id === "jan_mate_sold" ? c.body.match(/The window has taken ([^.]+)\./)?.[1] : undefined;
      for (const s of sold) if (new RegExp(`\\b${s}\\b`).test(text) && !people.includes(s)) hit("sold-returns", `[${c.stage}] ${c.id}: ${s} was sold in January: ${text.match(new RegExp(`.{0,70}\\b${s}\\b.{0,50}`))?.[0]}`);
      if (gone) { ev("mate-sold"); sold.push(gone); }
    } else for (const s of sold) if (c.id !== "jan_mate_sold" && new RegExp(`\\b${s}\\b`).test(text) && !people.includes(s)) hit("sold-returns", `outcome ${c.id}: ${s}: ${text.match(new RegExp(`.{0,70}\\b${s}\\b.{0,50}`))?.[0]}`);
    // Anybody named as the manager before an arrival card has, as far as the reader knows, been there all along.
    if (!(ARRIVALS.has(c.id) && !g.outcome) && (shown > 0 || !ARRIVALS.has(c.id)) ) { if (text.includes(g.manager) || shown >= 0) seenMgr.add(g.manager); }
    shown++;
  });
  careers++;
}
const out: Record<string, unknown> = { careers, seasons, events };
for (const k of Object.keys(hits)) out[k] = { hits: hits[k]!.length, careers: careersWith[k]!.size, careersPct: Math.round((careersWith[k]!.size / careers) * 1000) / 10 };
console.log(JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(hits)) { console.log(`\n== ${k}`); for (const s of v.slice(0, Number(process.argv[4] ?? 8))) console.log("  " + s); }
