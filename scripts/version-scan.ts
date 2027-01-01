// Every version of every card, as bot careers meet it: bun scripts/version-scan.ts <first seed> <last seed>
// Lists versions never dealt, unfilled tokens, and a sample of the "last time" lines.
import { playCareer } from "../src/test/sim";
import { currentCard } from "../src/game/engine";
import { VERSIONS } from "../src/game/versions";
import type { Game } from "../src/game/types";
const from = Number(process.argv[2]), to = Number(process.argv[3]);
const met: Record<string, number> = {}, leaks = new Set<string>(), recalls = new Map<string, string>(), gk = new Set<string>();
let lastKey = "";
for (let seed = from; seed <= to; seed++)
  playCareer(seed, "smart", 99, undefined, seed % 5 === 0 ? "northwest" : "open", undefined, (g: Game) => {
    const c = g.phase === "cards" ? currentCard(g) : null;
    if (!c) return;
    const key = `${seed}:${g.seasonNo}:${g.cardIndex}:${c.id}:${g.outcome ? 1 : 0}`;
    if (key === lastKey) return;
    lastKey = key;
    const text = g.outcome ? g.outcome.text : `${c.title} | ${c.body} | ${c.choices.map((x) => `${x.label} > ${x.win.text} > ${x.lose?.text ?? ""}`).join(" | ")}`;
    if (/\{\w+\}|\[[^\]]*\|/.test(text)) leaks.add(`${c.id}~${c.v ?? "a"}: ${text.match(/.{0,40}(\{\w+\}|\[[^\]]*\|).{0,30}/)?.[0]}`);
    if (g.outcome) return;
    if (c.v) { met[`${c.id}~${c.v}`] = (met[`${c.id}~${c.v}`] ?? 0) + 1; if (g.player.position === "GK") gk.add(`${c.id}~${c.v}`); }
    const m = /^(Your \w+ [^.]+\.( You [^.]+\.)?|Another [^.]+\. You have stopped counting\.)/.exec(c.body);
    if (m && /^(Your (second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)|Another)/.test(m[0])) { const k = `${c.id}:${m[0].replace(/\d{4}/, "YEAR").replace(/at .* in/, "at CLUB in")}`; if (!recalls.has(k)) recalls.set(k, `[${c.stage}] ${c.body.slice(0, 200)}`); }
  });
const all = Object.entries(VERSIONS).flatMap(([id, vs]) => vs.map((x) => `${id}~${x.v}`));
console.log("versions written:", all.length, "dealt:", all.filter((k) => met[k]).length);
console.log("never dealt:", all.filter((k) => !met[k]).join(", ") || "none");
console.log("dealt to keepers:", [...gk].length);
console.log(all.map((k) => `${k}=${met[k] ?? 0}`).join("  "));
console.log("\nunfilled:", leaks.size); for (const l of [...leaks].slice(0, 20)) console.log("  " + l);
console.log("\nlast-time lines:", recalls.size); for (const [, v] of [...recalls].slice(0, Number(process.argv[4] ?? 30))) console.log("  " + v);
