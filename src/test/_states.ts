import { writeFileSync } from "node:fs";
import { clubInfo, myClub, seeded } from "../game/core";
import { afterReport, choose, chooseTraining, currentCard, deadlineDay, next, step } from "../game/engine";
import type { Game } from "../game/types";
import { playCareer } from "./sim";

const copy = (g: Game) => JSON.parse(JSON.stringify(g)) as Game;
const out: Record<string, unknown> = {};

function atWindow(seed: number, want: (g: Game) => boolean): Game | null {
  let hit: Game | null = null;
  playCareer(seed, "smart", 99, (g) => {
    if (!hit && g.phase === "window" && want(g)) hit = copy(g);
  });
  return hit;
}

// Crisis
const w = atWindow(21, (s) => s.contractYears > 1 && s.age >= 20 && !s.parentClubId)!;
const tr: Game = { ...w, offers: [], phase: "training" };
out["admin"] = step(tr, (s, r) => chooseTraining(s, "tech", r, { crisis: "administration" }));
out["breach"] = step(tr, (s, r) => chooseTraining(s, "tech", r, { crisis: "points_deduction" }));

// Deadline day: find a done path and a collapse path
const want: Record<string, { state: Game; choices: number[] }> = {};
for (let seed = 1; seed < 60 && Object.keys(want).length < 3; seed++) {
  const g0 = atWindow(seed * 3, (s) =>
    s.offers.some((o) => o.kind === "transfer" && clubInfo(s.clubMeta, o.clubId).rating >= myClub(s).rating + 3),
  );
  if (!g0) continue;
  const offer = g0.offers.find(
    (o) => o.kind === "transfer" && clubInfo(g0.clubMeta, o.clubId).rating >= myClub(g0).rating + 3,
  )!;
  for (let v = 0; v < 9; v++) {
    const start = step({ ...g0, rngState: seed * 1000 + v }, (s, r) => deadlineDay(s, offer.id, r));
    if (!start.deadline?.hijack) continue;
    let g = start;
    const choices: number[] = [];
    let end: string | null = null;
    let guard = 0;
    while (g.phase === "cards" && guard++ < 12) {
      if (g.outcome) {
        end = g.deadline?.result ?? end;
        g = step(g, next);
      } else {
        const n = currentCard(g)!.choices.length;
        const i = (v + guard) % n;
        choices.push(i);
        g = step(g, (s, r) => choose(s, i, r));
      }
    }
    if (end && !want[end]) want[end] = { state: start, choices };
  }
}
out["dd"] = want;

// Ceremony
const rep = (() => {
  let hit: Game | null = null;
  playCareer(4, "smart", 99, (g) => {
    if (!hit && g.phase === "report" && g.age >= 26) hit = copy(g);
  });
  return hit!;
})();
for (const place of [1, 2, 14]) {
  const st: Game = {
    ...copy(rep),
    ballon: { year: rep.year + 1, place, winner: "Luca Moretti", winnerClub: "Juventus", shown: false },
  };
  out[`ballon${place}`] = st;
}

// Epilogues
const done = playCareer(11, "smart", 33);
const kid = copy(done);
kid.people.family.kids = ["Mia"];
kid.people.family.partner = "Sophie";
out["epKid"] = kid;
const none = copy(done);
none.people.family.kids = [];
out["epNone"] = none;
const small = playCareer(5, "low", 30);
small.people.family.kids = [];
out["epSmall"] = small;
console.log(Object.keys(want), "small seasons", small.history.length, "peak", Math.round(small.peakOvr), small.maxFans);
writeFileSync("/tmp/browser/phase3/states.json", JSON.stringify(out));
void seeded;
void afterReport;
