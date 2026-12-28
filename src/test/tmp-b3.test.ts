import { describe, it, expect } from "vitest";
import { playCareer } from "./sim";
import { seeStory, careerSummary } from "@/game/engine";
import type { Game } from "@/game/types";

describe("tmp", () => {
  it("stats", () => {
    const N = 150;
    const c: Record<string, number> = {};
    const inc = (k: string, n = 1) => (c[k] = (c[k] ?? 0) + n);
    const bad: string[] = [];
    const peaks: number[] = [];
    const formMoves: number[] = [];
    for (let i = 0; i < N; i++) {
      const seenCards = new Set<string>();
      let lastForm = -1, lastDone = -1;
      const g = playCareer(i * 7 + 1, "smart", 99, undefined, i % 3 === 0 ? "northwest" : "open", undefined, (s: Game) => {
        if (s.phase === "cards") {
          const card = s.cards[s.cardIndex];
          if (card) {
            const key = `${s.seasonNo}:${s.cardIndex}:${card.id}`;
            if (!seenCards.has(key)) {
              seenCards.add(key);
              const txt = [card.title, card.body, card.stage, ...card.choices.flatMap((x) => [x.label, x.win.text, x.lose?.text ?? ""])].join(" | ");
              if (/\{(?!score\})\w+\}|\[[^\]]*\|/.test(txt) || (/\{score\}/.test(card.body) && s.cards[s.cardIndex] === card && (card.act?.n ?? 1) > 1)) bad.push(`${card.id}: ${txt.slice(0, 300)}`);
              if (card.rare) inc("rareCard:" + card.id);
              if (card.act?.n === 1) inc("big:" + card.act.id);
              if (card.id.startsWith("echo_")) inc("echo:" + card.id);
              if (["rehab","comeback","precontract","standoff","loan_army","chant_born","first_flat","entourage","agent_sack","agent_super","agent_family_after","rival_teammate","rival_h2h","training_fifty","t_squad","t_golden","pen_first","gk_howler","gk_corner","gk_assist","gk_record","gk_cross","gk_one_v_one"].includes(card.id)) inc("arc:" + card.id);
            }
            if (s.outcome && /\{\w+\}/.test(s.outcome.text)) bad.push(`OUT ${card.id}: ${s.outcome.text}`);
            const done = s.fixtures.filter((m) => m.done).length;
            if (lastDone >= 0 && done - lastDone >= 4 && s.cardMode === "season") formMoves.push(Math.abs(s.form - lastForm));
            lastForm = s.form; lastDone = done;
          }
        }
        if (s.phase === "report" && s.report) {
          if (/\{\w+\}/.test(JSON.stringify(s.report))) bad.push("REPORT " + s.report.story);
          if (s.report.goal) inc(s.report.goal.met ? "goalMet" : "goalMissed");
          if (s.player.position === "GK" && s.report.apps > 10) { inc("gkSeasons"); inc("gkSaves", s.report.gk?.saves ?? 0); inc("gkConc", s.report.gk?.conceded ?? 0); inc("gkErr", s.report.gk?.errors ?? 0); inc("gkApps", s.report.apps); inc("gkCs", s.report.cs ?? 0);}
        }
        if (s.phase === "hub" && /\{\w+\}/.test(s.news.join(" "))) bad.push("NEWS " + s.news.join(" "));
      });
      if (g.flags["crisis"]) inc("crisisCareers");
      if (g.flags["rares"]) inc("rareCareers");
      if (g.chant) inc("chantEnd");
      if (g.flags["chant_lost"]) inc("chantLost");
      if (g.flags["bosman"]) inc("bosman");
      if (g.flags["race_won"]) inc("raceWon");
      peaks.push(g.peakOvr);
      const st = seeStory(g);
      if (!st.story || /\{\w+\}|undefined|NaN/.test(JSON.stringify(st.story))) bad.push("STORY " + JSON.stringify(st.story));
      if (i < 3) console.log(JSON.stringify(st.story, null, 1), careerSummary(g).seasons);
    }
    peaks.sort((a, b) => a - b);
    console.log(c);
    console.log("peak median", peaks[Math.floor(N / 2)], "85+", peaks.filter((p) => p >= 85).length / N, "90+", peaks.filter((p) => p >= 90).length / N);
    console.log("form move avg", formMoves.reduce((a, b) => a + b, 0) / formMoves.length, "zero share", formMoves.filter((x) => x < 0.5).length / formMoves.length);
    console.log("BAD", bad.length, bad.slice(0, 12));
    expect(true).toBe(true);
  }, 600000);
});
