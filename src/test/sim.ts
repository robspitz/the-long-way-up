import { clubInfo, myClub, overall, seeded } from "@/game/core";
import {
  acceptOffer,
  afterReport,
  afterTournament,
  chooseAfter,
  chooseTraining,
  choose,
  currentCard,
  newGame,
  next,
  leaveJanuary,
  openWindow,
  retire,
  stay,
} from "@/game/engine";
import { BACKGROUNDS, POSITIONS, PERSONALITIES, traitsFor } from "@/game/data";
import { ROLE_RANK } from "@/game/core";
import type { Game, Mode, Rng } from "@/game/types";

/** The nations bot careers are drawn from: the original list, so balance figures stay comparable. */
export const SIM_NATIONS = [
  "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Colombia", "Croatia",
  "Czechia", "Denmark", "Egypt", "England", "France", "Germany", "Ghana", "Greece", "Ireland",
  "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Mexico", "Morocco", "Netherlands",
  "Nigeria", "Northern Ireland", "Norway", "Poland", "Portugal", "Scotland", "Senegal",
  "South Korea", "Spain", "Sweden", "Switzerland", "Turkey", "Ukraine", "Uruguay", "USA", "Wales",
];

export type Policy = "smart" | "bench" | "low";

/** Plays a whole career with a simple bot. Used for tests and balancing. */
export function playCareer(
  seed: number,
  policy: Policy = "smart",
  retireAt = 99,
  onSeason?: (g: Game) => void,
  mode: Mode = "open",
  nation?: string,
  onStep?: (g: Game) => void,
): Game {
  const rng: Rng = seeded(seed);
  const at = <T>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)] as T;
  const nat = nation ?? at(SIM_NATIONS);
  const position = at(POSITIONS).id;
  const g = newGame(
    {
      name: "Test Player",
      nation: nat,
      position,
      foot: "Right",
      trait: at(traitsFor(position)).id,
      personality: at(PERSONALITIES).id,
      background: at(BACKGROUNDS).id,
      mode,
    },
    rng,
  );
  return playOn(g, rng, policy, retireAt, onSeason, onStep);
}

/** Plays a career on from wherever it stands (a loaded save included) to its end. */
export function playOn(
  g0: Game,
  rng: Rng,
  policy: Policy = "smart",
  retireAt = 99,
  onSeason?: (g: Game) => void,
  onStep?: (g: Game) => void,
): Game {
  let g = g0;
  const at = <T>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)] as T;
  const score = (id: string, role: keyof typeof ROLE_RANK) => {
    const r = clubInfo(g.clubMeta, id).rating;
    if (policy === "bench") return r;
    if (policy === "low") return -r;
    return (ROLE_RANK[role] >= 2 ? 100 : ROLE_RANK[role] === 1 ? 50 : 0) + r;
  };
  let guard = 0;
  while (g.phase !== "legacy" && guard++ < 5000) {
    onStep?.(g);
    if (g.phase === "firstOffers") {
      const best = [...g.offers].sort(
        (a, b) => score(b.clubId, b.role) - score(a.clubId, a.role),
      )[0];
      if (!best) throw new Error("no first offers");
      g = acceptOffer(g, best.id, rng);
    } else if (g.phase === "hub") {
      if (g.age >= retireAt && g.age >= 30) g = retire(g);
      else g = openWindow(g);
    } else if (g.phase === "janNews") {
      g = leaveJanuary(g);
    } else if (g.phase === "window" && g.jan) {
      // January: a sold player goes; otherwise only a clearly better shirt is worth the upheaval.
      const live = g.offers.filter((o) => !o.gone);
      const forced = live.find((o) => o.forced);
      const best = [...live].sort((a, b) => score(b.clubId, b.role) - score(a.clubId, a.role))[0];
      if (forced) g = acceptOffer(g, forced.id, rng);
      else if (best && score(best.clubId, best.role) > score(g.clubId, g.role) + 1)
        g = acceptOffer(g, best.id, rng, true);
      else g = stay(g, rng);
    } else if (g.phase === "window") {
      onSeason?.(g);
      const best = [...g.offers].sort(
        (a, b) => score(b.clubId, b.role) - score(a.clubId, a.role),
      )[0];
      const cur = score(g.clubId, g.role);
      if (g.contractYears <= 0) {
        if (!best) throw new Error("expired with no offers should have ended");
        g = acceptOffer(g, best.id, rng, true);
      } else if (best && score(best.clubId, best.role) > cur + 1)
        g = acceptOffer(g, best.id, rng, true);
      else g = stay(g);
    } else if (g.phase === "training") {
      const t =
        g.meters.fitness < 55 ? "rest" : (["tech", "phys", "ment"][g.seasonNo % 3] ?? "tech");
      g = chooseTraining(g, t, rng);
    } else if (g.phase === "cards") {
      const c = currentCard(g);
      if (!c) throw new Error("no card");
      if (!g.outcome) {
        let bi = 0;
        let bp = -1;
        c.choices.forEach((ch, i) => {
          const p = ch.p ?? 0.6;
          if (p > bp) {
            bp = p;
            bi = i;
          }
        });
        g = choose(g, bi, rng);
      } else g = next(g, rng);
    } else if (g.phase === "report") {
      onSeason?.(g);
      g = afterReport(g, rng);
    } else if (g.phase === "after") {
      g = chooseAfter(g, at(["pundit", "manager", "coach", "beach", "business"]));
    } else if (g.phase === "tournamentResult") {
      onSeason?.(g);
      g = afterTournament(g, rng);
    }
  }
  return g;
}
export { myClub, overall };

export const playCareerAs = (nation: string, seed: number, onStep?: (g: Game) => void) =>
  playCareer(seed, "smart", 99, onStep, "open", nation);
