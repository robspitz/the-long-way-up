// Reads every word a bot career is shown and flags copy bugs: bun scripts/copy-scan.ts <first seed> <last seed>
import { playCareer } from "../src/test/sim";
import { currentCard, ageNow } from "../src/game/engine";
import { offerLetter } from "../src/game/letters";
import { journal } from "../src/game/journal";
import type { Game } from "../src/game/types";
const from = Number(process.argv[2]), to = Number(process.argv[3]);
const hits: Record<string, Set<string>> = {};
const count: Record<string, number> = {};
const hit = (k: string, s: string) => { (hits[k] ??= new Set()).add(s.slice(0, 260)); count[k] = (count[k] ?? 0) + 1; };
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const SEASONAL: [RegExp, string[]][] = [
  [/\bChristmas|Boxing Day|\bNew Year's (Eve|Day)\b/, ["December", "January"]],
  [/\bBonfire Night\b/, ["November"]],
  [/\bHalloween\b/, ["October", "November"]],
  [/\bEaster\b/, ["March", "April"]],
];
const DRIVE = /\b[Yy]ou (drive|drove|are driving)\b|\bthen drive\b|drive (home|back|over|up)\b|driving home|your car\b/;
let careers = 0, crashes = 0, steps = 0;
const seenCard = new Set<string>();
for (let seed = from; seed <= to; seed++) {
  let lastKey = "";
  try {
    const end = playCareer(seed, "smart", 99, undefined, seed % 5 === 0 ? "northwest" : "open", undefined, (g: Game) => {
      steps++;
      const mum = g.people.family.parent !== "your dad";
      const texts: [string, string][] = [];
      const c = g.phase === "cards" ? currentCard(g) : null;
      if (c) {
        const key = `${g.seasonNo}:${g.cardIndex}:${g.outcome ? 1 : 0}`;
        if (key !== lastKey) {
          lastKey = key;
          if (!g.outcome) {
            texts.push(["card", `${c.stage} | ${c.title} | ${c.body} | ${c.choices.map((x) => x.label).join(" / ")}`]);
            if (c.choices.length < 2 && !seenCard.has(c.id)) { seenCard.add(c.id); hit("single-choice", `${c.id}: ${c.title} -> ${c.choices[0]?.label}`); }
            const mon = MONTHS.filter((m) => c.stage.includes(m));
            if (mon.length) {
              for (const m of MONTHS) if (!mon.includes(m) && new RegExp(`\\b(this|in|It is|It's|a) ${m}\\b`).test(c.body)) hit("month", `[${c.stage}] ${c.id}: ${c.body}`);
              for (const [re, ok] of SEASONAL) if (re.test(`${c.title} ${c.body}`) && !ok.some((m) => mon.includes(m))) hit("seasonal", `[${c.stage}] ${c.id}: ${c.title}. ${c.body}`);
            }
          } else texts.push(["outcome", `${g.outcome.text}`]);
        }
      }
      if (g.phase === "report" && g.report) texts.push(["report", `${g.report.story} ${(g.report.finishNotes ?? []).join(" ")} ${g.news.join(" ")}`]);
      if (g.phase === "window" || g.phase === "firstOffers") {
        for (const o of g.offers) { try { const l = offerLetter(g, o); texts.push(["letter", JSON.stringify(l)]); } catch (e) { hit("letter-crash", String(e)); } }
        texts.push(["news", g.news.join(" ")]);
      }
      for (const [k, t] of texts) {
        if (/\{\w+\}/.test(t)) hit("unfilled", `${k}: ${t.match(/.{0,60}\{\w+\}.{0,40}/)?.[0]}`);
        const art = t.match(/\b[Aa] [AEIOaeio]\w+|\b[Aa]n [BCDFGJKLMNPQRSTVWXYZbcdfgjklmnpqrstvwxyz][a-z]\w+/g);
        if (art) for (const a of art) { const cx = t.slice(Math.max(0, t.indexOf(a) - 50), t.indexOf(a) + 40); if (!/^[Aa] (one|once|Euro|euro|one-)/.test(a) && !/^[Aa]n (FA|MP|SOS|NHS|MRI|RAC|LED|HGV|X|SUV|MBE)/.test(a)) hit("a/an", `${k}: ${cx}`); }
        if (mum && /\b(your|his) (dad|father)\b/i.test(t)) hit("dad-but-mum", `${k}: ${t.match(/.{0,80}\b(your|his) (dad|father)\b.{0,40}/i)?.[0]}`);
        if (!mum && /\b(your|his) (mum|mother)\b/i.test(t) && !/song|verse|about your mother/.test(t)) hit("mum-but-dad", `${k}: ${t.match(/.{0,80}\b(your|his) (mum|mother)\b.{0,40}/i)?.[0]}`);
        if (g.age < 17 && DRIVE.test(t)) hit("drives-at-16", `${k} age ${g.age}/${ageNow(g)}: ${t.match(new RegExp(`.{0,80}(${DRIVE.source}).{0,40}`))?.[0]}`);
        if (/undefined|NaN|\[object/.test(t)) hit("junk", `${k}: ${t.match(/.{0,60}(undefined|NaN|\[object).{0,40}/)?.[0]}`);
      }
    });
    careers++;
    try { journal(end); } catch (e) { hit("journal-crash", String(e)); }
    if (end.phase !== "legacy") hit("dead-end", `seed ${seed} stuck in ${end.phase}`);
  } catch (e) { crashes++; hit("crash", `seed ${seed}: ${String(e)}`); }
}
console.log(JSON.stringify({ careers, crashes, steps, count }, null, 1));
for (const [k, v] of Object.entries(hits)) { console.log(`\n== ${k} (${v.size} distinct)`); for (const s of [...v].slice(0, Number(process.argv[4] ?? 12))) console.log("  " + s); }
