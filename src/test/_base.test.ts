import { it } from "vitest";
import { playCareer } from "./sim";
it("baseline", () => {
  const peaks: number[] = [];
  let m100 = 0, late = 0, shortl = 0;
  for (let s = 1; s <= 240; s++) {
    let sl = false;
    const g = playCareer(s, "smart", 36, (x) => {
      if (x.phase === "report" && x.ballon) sl = true;
      if (x.phase === "report" && x.age >= 30) { late++; if (x.meters.fans >= 99 || x.meters.media >= 99 || x.meters.morale >= 99) m100++; }
    });
    if (sl) shortl++;
    peaks.push(Math.round(g.peakOvr));
  }
  peaks.sort((a, b) => a - b);
  const q = (p: number) => peaks[Math.floor(p * (peaks.length - 1))];
  console.log("PEAK q10,50,75,90,97,max", q(0.1), q(0.5), q(0.75), q(0.9), q(0.97), q(1));
  console.log(">=80", peaks.filter((p) => p >= 80).length / peaks.length, ">=85", peaks.filter((p) => p >= 85).length / peaks.length, ">=90", peaks.filter((p) => p >= 90).length / peaks.length);
  console.log("shortlist", shortl / 240, "pinned late seasons", m100 / late);
}, 300000);
