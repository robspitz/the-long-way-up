import { dreamSummerLine } from "./dream";
import { mendJournal } from "./journal";
import { playableChoice, type Played } from "./playable";
import { CLUBS, type League } from "./clubs";
import { CUP_DRAWS, CUP_NEXT } from "./cups";
import {
  handBack,
  isCaptain,
  longServing,
  loyaltySummer,
  renewalFloor,
  saleFactor,
} from "./loyalty";
import { originOf } from "./prologue";
import {
  capFirst,
  articles,
  attrDefs,
  catAvg,
  clamp,
  clone,
  clubInfo,
  compact,
  derbyRival,
  namedDerby,
  isRivalClub,
  fill,
  fresh,
  landOf,
  getClub,
  getLeague,
  isAbroadNow,
  isHome,
  isNW,
  marketValue,
  money,
  aRating,
  sentences,
  myClub,
  nationOf,
  overall,
  overallOf,
  pick,
  rint,
  rivalOf,
  rnd,
  rngFrom,
  roleFor,
  roundMoney,
  ROLE_RANK,
  seasonLabel,
  seeded,
  settledNow,
  valueOf,
  wageBand,
  wageFor,
  youthWage,
  type ClubInfo,
} from "./core";
import {
  ATTRS,
  BACKGROUNDS,
  CONTINENTAL,
  GK_TRAIT_FOR,
  MANAGERS,
  POS_NAME,
  SURNAMES,
  TRAINING,
  TRAIT_KIN,
  TRAITS,
  type TrainingDef,
} from "./data";
import {
  makeFixtures,
  midWindow,
  monthName,
  isSummerLeague,
  oppName,
  placeMoment,
  FILLERS,
  playTo,
  recentLosses,
  resolveMoment,
  scoreIn,
  stakeAt,
  type Stake,
  settle,
  spreadGoals,
  stateIn,
  carried,
  goalsSoFar,
  offGoals,
  markGames,
  gamesPlayed,
  sheetsSoFar,
  offSheets,
  minuteIn,
  seasonArc,
  topUpGoals,
  tableView,
  VERDICT_LABEL,
  verdictFor,
  type FixKind,
  type VerdictKey,
} from "./season";
import {
  AFTER_OPTIONS,
  BIG_MOMENTS,
  CURVEBALLS,
  FOLLOW_UPS,
  LIFE_EVENTS,
  MEMORY_TEXT,
} from "./life";
import { isRealManager, REAL_MANAGERS } from "./managers";
import {
  addPost,
  agePosts,
  AGENT_BLURB,
  FIRST_NAMES,
  followerTarget,
  cleanHandle,
  handleOf,
  KID_NAMES,
  MGR_STYLES,
  mgrBlurb,
  momentPost,
  newAgent,
  newPeople,
  placeRival,
  seasonPeople,
  setManager,
  handOver,
  parentWords,
} from "./people";
import {
  ballonPlace,
  buildEpilogue,
  ceremonyCards,
  CRISES,
  crisisChance,
  deadlineCard,
  feeText,
} from "./phase3";
import { NONLEAGUE_IDS, dropLeague } from "./nonleague";
import {
  CUP_FINAL_REACH,
  cupFinalChance,
  honourUnit,
  leagueCupOf,
  reachesLeagueCupFinal,
  seasonHonour,
} from "./honours";
import { cupFinal, leagueCupFinal } from "./cups";
import { realWinner } from "./ceremony";
import { GK_MEMORY, GK_MOMENTS, GK_OVERRIDES, GK_SKIP, GK_TOURNAMENT, gkWords } from "./keeper";
import {
  ARC_EVENTS,
  ARC_FOLLOW,
  ARC_GK,
  JANUARY_CARDS,
  STAKE_LATER,
  ARC_MEMORY,
  arcCtx,
  chantFor,
  cousinOf,
  ECHOES,
  judgeGoal,
  pickGoal,
  RARE_CHANCE,
  RARE_EVENTS,
  RARE_MOMENTS,
  RIVAL_MOMENTS,
  SLUMP_CARDS,
  suitorOf,
  TOURNAMENT_EXTRA,
} from "./arcs";
import { BIG_GK, BIG_MATCHES, PLAYOFF_SEMI, type BigMatch } from "./bigmatch";
import { freshest, noteLastTime, recallLine, stalest, stampDealt, tooSoon, versioned } from "./versions";
import "./more/versions";
import { VETERAN_CARDS, VETERAN_EVENTS, VETERAN_LIFE } from "./more/veteran";
import { injuryVersions } from "./more/versions/injury";
import { firstClubOf, seasonsAt } from "./history";
import { bestPages, makePage, paste, type PressIn } from "./press";
import { album } from "./stickers";
import { buildStory } from "./story";
import {
  ensureEuro,
  EURO_FINAL,
  EURO_ZONES,
  EURO_GAMES,
  EURO_KNOCKOUTS,
  EURO_NIGHTS,
  EURO_QUALIFIER,
  euroFoe,
  euroNow,
  isContinental,
  qualifies,
  rollReach,
  settleEuro,
  ticketFor,
  ticketNote,
} from "./europe";
import { KEEP, own, quote, settleYear, shopLine, spree, worthOf } from "./shop";
import {
  ABROAD_EVENTS,
  EVENTS,
  PART_TIME_EVENTS,
  ISRAEL_EVENTS,
  MONEY_EVENTS,
  NW_EVENTS,
  SPAIN_EVENTS,
  inEurope,
} from "./events";
import { INJURIES, MOMENTS, TOURNAMENT_MOMENTS } from "./moments";
import {
  holyMonth,
  homeCtx,
  jobFor,
  needsHome,
  drivesHimself,
  partnerJob,
  castOf,
  type Conundrum,
  partnerView,
  pickConundrum,
} from "./home";
import { BOYFRIEND_NAMES, partnerNames } from "./partner";
import { pickService, SERVICE_FOLLOW, serviceCtx } from "./service";
import { awardCaps, capsLine } from "./intl";
import type {
  Match,
  SeasonRecord,
  AttrChange,
  Card,
  CardDef,
  CardKind,
  ChoiceDef,
  Cat,
  Choice,
  Fx,
  Game,
  People,
  MeterKey,
  Offer,
  OfferKind,
  Pace,
  PlayerSetup,
  Rng,
  Role,
  SeasonWork,
  Stance,
  Trait,
} from "./types";

export const SAVE_KEY = "the-long-way-up:v1";
const START_YEAR = 2026;

const blankWork = (): SeasonWork => ({
  goals: 0,
  assists: 0,
  cs: 0,
  rating: 0,
  missed: 0,
  cup: 0,
  grow: [],
  highlight: null,
  lowlight: null,
  injury: null,
});

const METER_LABEL: Record<MeterKey, string> = {
  morale: "Morale",
  fitness: "Fitness",
  trust: "Manager Trust",
  fans: "Fan Love",
  media: "Media",
  confidence: "Confidence",
};
const METERS: MeterKey[] = ["morale", "fitness", "trust", "fans", "media", "confidence"];

/* ---------------------------------------------------------------- creation */

/** Keepers have keepers' traits and nobody else does: anything else is swapped for its nearest. */
function traitFor(pos: PlayerSetup["position"], trait: Trait): Trait {
  const def = TRAITS.find((t) => t.id === trait);
  if (pos === "GK") return def?.gk ? trait : (GK_TRAIT_FOR[trait] ?? "Shot-Stopper");
  if (!def?.gk) return trait;
  return (Object.keys(GK_TRAIT_FOR) as Trait[]).find((k) => GK_TRAIT_FOR[k] === trait) ?? "Engine";
}

export function newGame(p: PlayerSetup, rng: Rng, opts: { startClub?: string | null } = {}): Game {
  p = { ...p, trait: traitFor(p.position, p.trait) };
  const bg = BACKGROUNDS.find((b) => b.id === p.background);
  const trait = TRAITS.find((t) => t.id === p.trait);
  if (!bg || !trait) throw new Error("bad setup");
  const target = rnd(rng, bg.start[0], bg.start[1]);
  const bgCat: Cat | null =
    p.background === "Street Footballer"
      ? "tech"
      : p.background === "Non-League Kid"
        ? "phys"
        : p.background === "Late Developer"
          ? "ment"
          : null;
  let attrs = ATTRS[p.position].map(([name, cat]) => {
    let v = target + rnd(rng, -4, 4);
    if (trait.boosts.includes(name)) v += 4;
    if (bgCat === cat) v += 2;
    return v;
  });
  const shift = target - overallOf(attrs);
  attrs = attrs.map((v) => clamp(v + shift, 30, 85));
  let potential = 66 + 23 * Math.pow(rng(), 1.5);
  if (p.background === "Late Developer") potential += 2;
  if (p.background === "Street Footballer") potential += 1;
  if (rng() < 0.04) potential += 4;

  const g: Game = {
    v: 1,
    phase: "firstOffers",
    player: { ...p, name: p.name.trim() || "A. N. Other" },
    age: 16,
    year: START_YEAR,
    seasonNo: 0,
    attrs,
    potential,
    peakOvr: overallOf(attrs),
    clubId: "",
    parentClubId: null,
    parentFans: 40,
    clubSeasons: 0,
    prevClubId: null,
    role: "Bench",
    wage: 0,
    contractYears: 0,
    releaseClause: null,
    savings: 500,
    meters: {
      morale: 65,
      fitness: p.background === "Non-League Kid" ? 82 : 75,
      trust: p.background === "Street Footballer" ? 44 : 50,
      fans: 40,
      media: (p.background === "Big Academy" ? 28 : 18) + (p.personality === "Showman" ? 8 : 0),
      confidence: p.personality === "Showman" ? 60 : p.personality === "Quiet" ? 46 : 52,
    },
    form: 50,
    lastRating: 0,
    history: [],
    passed: [],
    trophies: [],
    caps: 0,
    intlGoals: 0,
    intlActive: false,
    clubMeta: {},
    settled: {},
    manager: "",
    prone: 0,
    maxFans: 40,
    recentEvents: [],
    recentMoments: [],
    news: [],
    offers: [],
    training: null,
    cards: [],
    cardIndex: 0,
    cardMode: "season",
    outcome: null,
    work: blankWork(),
    report: null,
    tournament: null,
    ending: null,
    people: newPeople(rng, START_YEAR, overallOf(attrs), pick(rng, MANAGERS)),
    streak: 0,
    followers: p.personality === "Showman" ? 900 : 180,
    posts: [],
    sponsor: null,
    invested: 0,
    investSafe: false,
    memories: [],
    flags: {},
    legacyPts: 0,
    curveballs: [],
    jan: null,
    queue: [],
    seed: 0,
    rngState: 0,
    challenge: null,
    pace: p.pace ?? "full",
    base: "ENG",
    fixtures: [],
    strength: 0.5,
    seen: {},
    parentManager: null,
    deduction: 0,
    deadline: null,
    ballon: null,
    epilogue: null,
    goal: null,
    chant: null,
    story: null,
    pages: [],
    notes: {},
    euro: null,
    owned: {},
    receipt: null,
  };
  g.manager = g.people.manager.name;
  g.offers = opts.startClub
    ? [mkOffer(g, opts.startClub, "free", rng, "youthLow")]
    : firstOffers(g, rng);
  applyOrigin(g);
  return g;
}

/** How he got here changes what he starts with. The plain start changes nothing, and no dice are thrown. */
function applyOrigin(g: Game): void {
  const o = originOf(g.player);
  if (o === "scouted") return;
  const defs = ATTRS[g.player.position];
  const bump = (cat: Cat, v: number) => {
    g.attrs = g.attrs.map((a, i) => (defs[i]?.[1] === cat ? clamp(a + v, 30, 85) : a));
  };
  if (o === "released") {
    bump("ment", 2);
    g.meters.confidence = clamp(g.meters.confidence - 6, 0, 100);
    g.meters.morale = clamp(g.meters.morale - 5, 0, 100);
    g.flags["released"] = g.year;
    // The big academies have already had their look.
    const keep = g.offers.filter((x) => clubInfo(g.clubMeta, x.clubId).league.base < 76);
    if (keep.length) g.offers = keep;
  } else if (o === "trial") {
    g.offers = g.offers.slice(0, 2);
  } else if (o === "late") {
    bump("phys", -2);
    g.potential += 2;
    g.meters.fitness = clamp(g.meters.fitness + 4, 0, 100);
  } else {
    g.meters.media = clamp(g.meters.media + 10, 0, 100);
    g.followers *= 3;
    g.meters.confidence = clamp(g.meters.confidence - 5, 0, 100);
  }
  g.peakOvr = overallOf(g.attrs);
}

/** The first contract, coloured by how he came to be offered it. */
function arriveOrigin(g: Game): void {
  const o = originOf(g.player);
  const club = getClub(g.clubId).name;
  if (o === "trial") {
    g.contractYears = 1;
    g.meters.trust = clamp(g.meters.trust + 8, 0, 100);
    g.news.push(
      `${club} have given you one year, off the back of the trial: ${g.manager} picked you himself, and has said so in front of people. Twelve months to make him right.`,
    );
  } else if (o === "released") {
    g.meters.morale = clamp(g.meters.morale + 6, 0, 100);
    g.news.push(
      "The letter from the academy that let you go is in the kit bag, folded small. Nobody else needs to know it is there.",
    );
  } else if (o === "family") {
    g.meters.fans = clamp(g.meters.fans + 5, 0, 100);
    g.meters.trust = clamp(g.meters.trust - 3, 0, 100);
    g.news.push(
      `The man on the gate at ${club} saw the surname and told you three stories about your grandad before letting you in. ${g.manager} would like it known that names do not pick his team.`,
    );
  } else if (o === "late")
    g.news.push(
      "The kit they gave you is the size you were measured for in March. It no longer reaches your wrists.",
    );
}

/* ------------------------------------------------------------------ offers */

let offerSeq = 0;
function contractYearsFor(age: number, rng: Rng): number {
  if (age <= 21) return rint(rng, 2, 4);
  if (age < 28) return rint(rng, 2, 4);
  if (age < 32) return rint(rng, 2, 3);
  if (age < 35) return rint(rng, 1, 2);
  return 1;
}

const REASONS = {
  academy: [
    "Elite facilities, a nutritionist, and forty other lads who also play in your position.",
    "They sign thirty of you a year and keep two. The canteen is excellent.",
    "A famous name on the tracksuit. Your name on the back of it, eventually, possibly.",
  ],
  youthMid: [
    "A proper club with a path to the first team, provided you don't mind a queue.",
    "Their academy manager saw you play once, in the rain, and has been going on about it.",
    "You'd train with the first team and play, now and then, when someone is suspended.",
  ],
  nonLeague: [
    "Tuesday and Thursday nights, Saturday afternoons, and forty quid in an envelope if they win.",
    "Proper men's football. The centre-half is a roofer and has already asked who you think you are.",
    "The manager also drives the minibus. He says you'll start, and he picks the team, so that is that.",
    "No academy, no nutritionist, no nonsense. A shirt, a peg and a pie after.",
  ],
  youthLow: [
    "The first team needs bodies. You'd be in the squad by September.",
    "Men's football, straight away. Nobody will go easy on you. That's rather the point.",
    "They can't offer much money. They can offer ninety minutes on a Saturday.",
  ],
  loan: [
    "They will actually play you, which would be a novelty.",
    "Their manager likes to give young players a go - partly on principle, mostly on budget.",
    "Their first choice has done his knee. Sympathies; also, opportunity.",
  ],
  money: [
    "The football is optional. The money is not.",
    "They want a name for the poster. You are, apparently, a name.",
    "A 'project', which is what people call a wage like this.",
  ],
  abroad: [
    "Their sporting director has a spreadsheet with your name highlighted in green.",
    "They've watched a lot of video of you. An unsettling amount.",
    "They like a {pos} who plays the way you do, whatever they imagine that is.",
  ],
  israel: [
    "European qualifiers every summer and a sporting director who sells to the big leagues. He has brought the brochure.",
    "They sell a player to Germany or Belgium most years and would like you to be next, once you've been useful.",
    "Sunshine, a full stadium and a shop window. Their words, in roughly that order.",
  ],
  homecoming: [
    "A club from home has rung. {Parent} already knows, somehow.",
    "They want the one who went abroad to come back and show everybody what he learnt.",
    "Home. Hebrew in the dressing room, your aunt in the stand, and nobody asking how to spell your surname.",
  ],
  upPlay: [
    "Their scout watched you all season and hasn't shut up since.",
    "A bigger club, and they want you in the team rather than the team photo.",
    "They have sold their {pos} and would like you to be the answer. No pressure.",
  ],
  upSquad: [
    "A bigger club with bigger expectations and a longer queue for your position.",
    "You'd play some weeks and watch others. They were honest about it, which is something.",
    "Their scout likes you. Their manager likes you 'as an option'.",
  ],
  upBenchYoung: [
    "They see you as one for the future. The future is mostly bench-shaped.",
    "A big club's waiting room. Lovely chairs. Bring a book.",
  ],
  upBench: [
    "They need cover at {pos}. 'Cover' was the word, and they used it several times.",
    "A big club and a small role. The training kit is very nice.",
  ],
  downStar: [
    "You'd be the best player they've had since the nineties.",
    "Guaranteed starter. The word 'talisman' was used, without irony.",
    "They would build the side round you. The chairman has drawn a diagram.",
  ],
  downPlay: [
    "Football every week, and a chairman who knows your name.",
    "A step down and a shirt with your number on it every Saturday.",
  ],
  downSquad: [
    "A smaller club that still can't promise you a shirt. You'd have to win one.",
    "Less glamour and no guarantees either. They were clear about the second part.",
  ],
  downBench: [
    "Even here you would start on the bench. Their manager said so, kindly.",
    "They need a squad player and thought of you. Take that how you like.",
  ],
  levelPlay: [
    "They need a {pos}. You are a {pos}. Negotiations were brief.",
    "Their manager remembers you having a good game against them. You don't, but still.",
    "Similar level, different motorway.",
  ],
  levelSquad: [
    "They need a {pos} for the squad. Not the team: the squad.",
    "Similar level, different motorway, and a place in the eighteen most weeks.",
  ],
  levelBench: [
    "Similar level, different bench.",
    "They need numbers at {pos}. You are, they feel, a number.",
  ],
  back: [
    "They'd like you back. Your old peg is still there, with somebody else's coat on it.",
    "You left, they sulked, time passed. They have rung.",
    "Back to the club that knows how you take your tea, and has opinions on why you left.",
  ],
  nw: [
    "Twenty minutes from {parent}'s. {ParHe} has already worked out the bus.",
    "You could get there on the tram, which settles it, really.",
    "Their chairman went to school with your uncle. This counts as scouting round here.",
    "Close enough to home that {parent} can watch, and tell you afterwards where you went wrong.",
  ],
  renewal: [
    "The club would like to keep you. The offer shows exactly how much.",
    "Familiar faces, same parking space, slightly different numbers.",
    "They value your experience, which is what people say just before the wage.",
  ],
  last: [
    "They need a body. You are, technically, still a body.",
    "The manager is a friend of a friend and owes somebody a favour.",
  ],
};

function mkOffer(
  g: Game,
  clubId: string,
  kind: OfferKind,
  rng: Rng,
  reasonKey?: keyof typeof REASONS,
): Offer {
  const ci = clubInfo(g.clubMeta, clubId);
  const ovr = overall(g);
  const role = roleFor(ovr - ci.rating + (kind === "loan" ? 1 : 0));
  let wage = wageFor(ci, role, ovr, g.age, g.meters.media);
  if (g.clubId && kind !== "loan")
    wage = roundMoney(
      wage *
        (g.people.agent.style === "Shark"
          ? 1.06
          : g.people.agent.style === "Family Friend"
            ? 0.96
            : 1),
    );
  // An offer never goes over what the club says it pays.
  wage = Math.min(wage, roundMoney(wageBand(ci)[1] * youthWage(g.age)));
  // A man who has stayed is paid to keep staying: the renewal is never the worst offer on the table.
  if (kind === "renewal") wage = roundMoney(Math.max(wage, g.wage * renewalFloor(g)));
  if (kind === "loan") wage = g.wage;
  const years = kind === "loan" ? 1 : contractYearsFor(g.age, rng);
  const value = marketValue(g);
  const big = wage >= 50000 && ROLE_RANK[role] >= 2 && !ci.league.money;
  const clause = kind !== "loan" && big ? roundMoney(value * 1.6) : null;

  let stance: Stance = "free";
  let fee: number | null = null;
  let key: keyof typeof REASONS;
  if (g.clubId && kind === "transfer") {
    const cur = myClub(g);
    if (g.releaseClause !== null && ci.rating >= cur.rating) {
      stance = "clause";
      fee = g.releaseClause;
    } else {
      fee = roundMoney(value * rnd(rng, 0.8, 1.3));
      stance =
        g.contractYears <= 1 ? "open" : ROLE_RANK[g.role] >= 2 && rng() < 0.45 ? "blocked" : "open";
      // Nobody pays more than the clause, and the club cannot refuse it.
      if (g.releaseClause !== null && fee >= g.releaseClause) {
        fee = g.releaseClause;
        stance = "clause";
      }
    }
  }
  if (reasonKey) key = reasonKey;
  else if (kind === "renewal") key = "renewal";
  else if (kind === "loan") key = "loan";
  else if (ci.league.money) key = "money";
  else if (!isHome(g, ci.league.country) && rng() < 0.6) key = "abroad";
  else if (g.clubId) {
    const d = ci.rating - myClub(g).rating;
    // What the club says has to match the shirt it is offering.
    const fit = role === "Bench" ? "Bench" : role === "Rotation" ? "Squad" : "Play";
    if (d >= 3)
      key = fit === "Bench" ? (g.age <= 22 ? "upBenchYoung" : "upBench") : (`up${fit}` as const);
    else if (d <= -3) key = role === "Star" ? "downStar" : (`down${fit}` as const);
    else key = `level${fit}` as const;
  } else key = "levelPlay";
  const wasHere = g.history.some((h) => h.clubId === clubId);
  if (!reasonKey && wasHere && (kind === "transfer" || kind === "free")) key = "back";
  if (!reasonKey && ci.league.country === "ISR" && kind !== "renewal" && kind !== "loan") {
    // Israeli clubs sell themselves as a way home, or as a shop window.
    if (g.player.nation === "Israel" && key !== "back") key = "homecoming";
    else if (key === "abroad") key = "israel";
  }
  if (
    !reasonKey &&
    isNW(g) &&
    kind !== "renewal" &&
    kind !== "loan" &&
    rng() < 0.4 &&
    key !== "back"
  )
    key = "nw";
  const reason = fill(
    pick(rng, REASONS[key]),
    { pos: POS_NAME[g.player.position], ...parentWords(g) },
    rng,
  );
  if (ci.league.country === "ISR" && kind !== "renewal") g.flags["isrOffer"] = g.seasonNo;
  offerSeq += 1;
  return {
    id: `o${g.seasonNo}-${offerSeq}-${clubId}`,
    clubId,
    kind,
    role,
    wage,
    years,
    reason,
    stance,
    clause,
    fee,
  };
}

function weightedPick<T>(rng: Rng, items: T[], w: (t: T) => number): T | null {
  const ws = items.map(w);
  const total = ws.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i] ?? 0;
    if (r <= 0) return items[i] ?? null;
  }
  return items[items.length - 1] ?? null;
}

function firstOffers(g: Game, rng: Rng): Offer[] {
  const ovr = overall(g);
  const nw = isNW(g);
  const all = CLUBS.map((c) => clubInfo(g.clubMeta, c.id)).filter(
    (ci) => !ci.league.money && (!nw || ci.club.nw),
  );
  const used = new Set<string>();
  const out: Offer[] = [];
  const add = (
    filter: (ci: ClubInfo) => boolean,
    key: keyof typeof REASONS,
    homeOnly: boolean,
    local = false,
  ) => {
    let pool = all.filter((ci) => filter(ci) && !used.has(ci.club.id) && (!local || ci.club.nw));
    const home = pool.filter((ci) => isHome(g, ci.league.country));
    if (homeOnly && home.length) pool = home;
    const ci = weightedPick(rng, pool, (c) => (isHome(g, c.league.country) ? 3 : 1));
    if (!ci) return false;
    used.add(ci.club.id);
    out.push(mkOffer(g, ci.club.id, "free", rng, local && rng() < 0.5 ? "nw" : key));
    return true;
  };
  const bgA = g.player.background;
  const academy =
    bgA === "Big Academy" || (bgA === "Street Footballer" && rng() < 0.5) || rng() < 0.2;
  // The North West start: one local club that would play you, and usually a second.
  add((ci) => ci.rating >= ovr - 9 && ci.rating <= ovr + 2, "youthLow", false, true);
  // A Non-League Kid always has a part-time club at the door, usually one down the road.
  if (bgA === "Non-League Kid") {
    const grind = (ci: ClubInfo) => NONLEAGUE_IDS.includes(ci.league.id) && ci.league.base <= 46;
    if (!add(grind, "nonLeague", true, true)) add(grind, "nonLeague", true);
  }
  if (nw || rng() < 0.75) {
    if (academy && rng() < 0.6)
      add((ci) => ci.league.base >= 76 && ci.tier <= 2, "academy", false, true);
    else add((ci) => ci.rating >= ovr + 2 && ci.rating <= ovr + 13, "youthMid", false, true);
  }
  if (academy && !out.some((o) => clubInfo(g.clubMeta, o.clubId).league.base >= 76))
    add((ci) => ci.league.base >= 76 && ci.tier <= 2, "academy", false);
  add((ci) => ci.rating >= ovr + 3 && ci.rating <= ovr + 11, "youthMid", true);
  add((ci) => ci.rating >= ovr - 3.5 && ci.rating <= ovr + 2, "youthLow", true);
  if (!nw)
    add(
      (ci) => !isHome(g, ci.league.country) && ci.rating >= ovr && ci.rating <= ovr + 14,
      "abroad",
      false,
    );
  if (out.length < 4) add((ci) => ci.rating <= ovr - 4, "youthLow", true);
  if (out.length < 3) add((ci) => ci.rating <= ovr + 4, "youthLow", false);
  if (out.length < 3) add((ci) => ci.rating <= ovr + 8, "youthLow", false);
  return out.slice(0, 5);
}

/** Israeli interest is a sometimes thing, not a second transfer window every summer. */
function israeliOfferAllowed(g: Game, ci: ClubInfo, kind: OfferKind): boolean {
  if (ci.league.country !== "ISR") return true;
  const israeli = g.player.nation === "Israel";
  const last = g.flags["isrOffer"] ?? -100;
  if (g.seasonNo - last < 2) return false;

  const cur = myClub(g);
  const strongerLeague = cur.league.base >= 74;
  const regular = ROLE_RANK[g.role] >= 2;
  const outOfFavour = !regular || (g.lastRating > 0 && g.lastRating < 6.4);
  const topClub = ci.club.id === "maccabi-tel-aviv" || ci.club.id === "maccabi-haifa";

  // An Israeli youngster can come home on loan to play, not to decorate a bench.
  if (kind === "loan") return israeli && g.age <= 23 && !regular;
  if (!strongerLeague) return true;
  // Mid-table Israeli clubs do not chase established stronger-league regulars.
  if (!israeli) return !regular || topClub;
  // Homecoming is for a late-career return or a player who has lost his place.
  if (regular && g.age < 30 && !outOfFavour) return false;
  return topClub || !regular;
}

/**
 * A club that has called one bid derisory cannot wave through a smaller one. Any open bid at
 * or below the best one turned down is turned down too; in the mid-season window, where the
 * club finally gives way, the bidder has to come back with more than was refused.
 */
export function fairBids(g: Game, offers: Offer[], giveWay = false): Offer[] {
  const same = g.notes["bidClub"] === g.clubId && g.year - (g.flags["bidYear"] ?? -9) <= 1;
  let refused = same ? (g.flags["bidNo"] ?? 0) : 0;
  const bids = offers.filter((o) => o.kind === "transfer" && o.fee !== null && !o.forced);
  for (const o of bids)
    if (o.stance === "blocked" && !giveWay) refused = Math.max(refused, o.fee ?? 0);
  for (const o of bids) {
    if (o.stance === "clause" || o.stance === "free") continue;
    if (giveWay) {
      if ((o.fee ?? 0) <= refused) o.fee = roundMoney(refused * 1.1 + 1);
    } else if (o.stance === "open" && (o.fee ?? 0) <= refused) o.stance = "blocked";
  }
  if (refused > 0) {
    g.flags["bidNo"] = refused;
    g.flags["bidYear"] = g.year;
    g.notes["bidClub"] = g.clubId;
  }
  return offers;
}

function generateOffers(g: Game, rng: Rng): Offer[] {
  const ovr = overall(g);
  const expired = g.contractYears <= 0;
  const cur = myClub(g);
  const out: Offer[] = [];
  const ageP = g.age <= 33 ? 1 : Math.max(0, 1 - (g.age - 33) * 0.1);
  const p =
    ageP *
    (g.meters.fitness < 30 ? 0.6 : 1) *
    (g.work.injury && g.work.missed > 0.4 && g.age >= 33 ? 0.5 : 1);

  if (expired && p > 0) {
    const role = roleFor(ovr - cur.rating);
    const asked =
      (role !== "Bench" || g.meters.trust >= 60 || g.meters.fans >= 75) &&
      rng() < Math.min(1, p + 0.15);
    // A long-serving man with anything left is always asked to stay.
    if (asked || (longServing(g) && (role !== "Bench" || g.meters.fans >= 60 || isCaptain(g))))
      out.push(mkOffer(g, g.clubId, "renewal", rng));
  }
  // Dice of their own for the offers below, so that nothing else in the summer moves.
  const side = rngFrom(((g.seed >>> 0) + g.seasonNo * 7919 + g.year * 97) >>> 0).rng;
  // A club does not let a servant run his contract down: it comes to him a year early.
  if (
    !expired &&
    g.contractYears === 1 &&
    !g.parentClubId &&
    g.clubSeasons >= 3 &&
    p > 0 &&
    (ROLE_RANK[g.role] >= 1 || g.meters.fans >= 65)
  ) {
    const o = mkOffer(g, g.clubId, "renewal", side);
    o.years = Math.max(2, o.years);
    o.note = `${cur.club.name} have come to you a year early, with a better number than the one you are on. They would rather not find out what you are worth to somebody else.`;
    out.push(o);
  }

  let n = expired
    ? 2 + (rng() < 0.5 ? 1 : 0)
    : 1 +
      (g.lastRating >= 7 ? 1 : 0) +
      (g.age <= 23 ? 1 : 0) +
      (rng() < 0.5 ? 1 : 0) +
      (g.meters.media > 70 ? 1 : 0) -
      (g.lastRating > 0 && g.lastRating < 6.4 ? 1 : 0);
  // Asking to be sold rather than loaned again puts his name about.
  const escaping = g.flags["escape"] === g.year - 1;
  if (g.flags["listed"] || escaping) {
    n += 2;
    delete g.flags["listed"];
  }
  n = clamp(n, 0, 4);
  if (g.age >= 36) n = Math.min(n, 2);

  const nw = isNW(g);
  const pool = CLUBS.filter((c) => c.id !== g.clubId && c.id !== g.parentClubId && (!nw || c.nw))
    .map((c) => clubInfo(g.clubMeta, c.id))
    .filter((ci) => {
      const diff = ovr - ci.rating;
      if (ci.league.money) return g.age >= 30 && g.peakOvr >= ci.league.fame && diff >= -6;
      const lower = (g.age <= 20 ? -13 : -8) - (nw ? 2 : 0);
      // An Israeli will go home to a club a level or two below where he is.
      const goingHome = ci.league.country === "ISR" && g.player.nation === "Israel";
      const upper = g.age >= 30 || expired ? 18 : nw || goingHome ? 12 : 7;
      return (
        diff >= lower && diff <= upper && israeliOfferAllowed(g, ci, expired ? "free" : "transfer")
      );
    });
  const leagueCounts = new Map<string, number>();
  for (const ci of pool) leagueCounts.set(ci.league.id, (leagueCounts.get(ci.league.id) ?? 0) + 1);
  const pickedLeagues = new Set<string>();
  const pickedCountries = new Set<string>();
  const weight = (ci: ClubInfo) => {
    const diff = ovr - ci.rating;
    let w = Math.exp(-Math.abs(diff + 1) / 5);
    if (isHome(g, ci.league.country)) w *= 1.8;
    if (ci.league.country === cur.league.country) w *= 1.4;
    if (ci.league.money) w *= 2.5;
    // Give each league a similar voice, rather than letting large divisions dominate.
    w /= Math.sqrt(leagueCounts.get(ci.league.id) ?? 1);
    const abroad = !isHome(g, ci.league.country) && ci.league.country !== cur.league.country;
    if (abroad) w *= 1.2;
    if (pickedLeagues.has(ci.league.id)) w *= 0.18;
    else if (pickedCountries.has(ci.league.country)) w *= 0.55;
    // Israeli clubs shop abroad, but only occasionally; homecomings get a lift.
    if (ci.league.country === "ISR") {
      const israeli = g.player.nation === "Israel";
      const homecoming =
        israeli &&
        (g.age >= 30 || ROLE_RANK[g.role] <= 1 || (g.lastRating > 0 && g.lastRating < 6.4));
      const topClub = ci.club.id === "maccabi-tel-aviv" || ci.club.id === "maccabi-haifa";
      w *= israeli ? (homecoming ? 1.1 : 0.75) : topClub ? 0.8 : 0.5;
    }
    if (ci.rating > cur.rating && g.lastRating > 0)
      w *= clamp(1 + (g.lastRating - 6.8) * 1.5, 0.3, 2.5);
    return w;
  };
  let rest = pool;
  for (let i = 0; i < n; i++) {
    const ci = weightedPick(rng, rest, weight);
    if (!ci) break;
    pickedLeagues.add(ci.league.id);
    pickedCountries.add(ci.league.country);
    rest = rest.filter(
      (x) =>
        x.club.id !== ci.club.id && (ci.league.country !== "ISR" || x.league.country !== "ISR"),
    );
    if (rng() < p) out.push(mkOffer(g, ci.club.id, expired ? "free" : "transfer", rng));
  }

  if (!expired && g.age <= 23 && ROLE_RANK[g.role] <= 1) {
    const loanPool = rest.filter(
      (ci) =>
        ci.rating < cur.rating - 2 &&
        ci.rating >= ovr - 5 &&
        ci.rating <= ovr + 3 &&
        !ci.league.money &&
        israeliOfferAllowed(g, ci, "loan"),
    );
    const count = rng() < 0.5 ? 2 : 1;
    let lp = loanPool;
    for (let i = 0; i < count; i++) {
      const ci = weightedPick(rng, lp, (c) => (isHome(g, c.league.country) ? 2 : 1));
      if (!ci) break;
      lp = lp.filter(
        (x) =>
          x.club.id !== ci.club.id && (ci.league.country !== "ISR" || x.league.country !== "ISR"),
      );
      out.push(mkOffer(g, ci.club.id, "loan", rng));
    }
  }

  if (expired && out.length === 0 && g.age < 34) {
    const lowest = [
      ...CLUBS.filter((c) => c.id !== g.clubId && (!nw || c.nw)).map((c) =>
        clubInfo(g.clubMeta, c.id),
      ),
    ]
      .filter(
        (ci) => !ci.league.money && ovr - ci.rating >= -8 && israeliOfferAllowed(g, ci, "free"),
      )
      .sort((a, b) => a.rating - b.rating);
    const pickFrom = lowest.slice(0, 6);
    const ci = pickFrom.length ? pick(rng, pickFrom) : null;
    if (ci) out.push(mkOffer(g, ci.club.id, "free", rng, "last"));
  }
  const have = (id: string) => out.some((o) => o.clubId === id);
  // Now and then the old enemy rings. Nobody can make him go there: it is only ever his choice.
  if (
    !expired &&
    !g.parentClubId &&
    g.age >= 19 &&
    ROLE_RANK[g.role] >= 2 &&
    ((g.seed >>> 0) + g.seasonNo * 7 + g.player.name.length) % 4 === 0
  ) {
    const foe = CLUBS.filter((c) => isRivalClub(g.clubId, c.id) && (!nw || c.nw))
      .map((c) => clubInfo(g.clubMeta, c.id))
      .filter(
        (ci) =>
          !ci.league.money &&
          ovr - ci.rating >= -8 &&
          ovr - ci.rating <= 12 &&
          israeliOfferAllowed(g, ci, "transfer"),
      )
      .sort((a, b) => b.rating - a.rating)[0];
    if (foe && !have(foe.club.id)) {
      const o = mkOffer(g, foe.club.id, "transfer", side);
      o.rival = true;
      o.stance = "open";
      // They pay over the odds for the trouble, but never over what the club says it pays.
      o.wage = Math.max(o.wage, Math.min(roundMoney(o.wage * 1.1), roundMoney(wageBand(foe)[1])));
      o.note = `${foe.club.name}: the one club ${cur.club.name} supporters would rather you never mentioned. ${cur.club.name} will not sell you there over your head. If you go, it is because you chose to, and it will not be forgiven.`;
      out.splice(Math.min(1, out.length), 0, o);
    }
  }
  // Late on, the club where it began (or the one he gave most to) asks him home.
  if (!g.parentClubId && g.age >= 31 && g.history.length >= 8 && !g.flags["homecoming"]) {
    const firstId = firstClubOf(g.history);
    const longest = [...new Set(g.history.map((h) => h.clubId))]
      .filter((id) => id !== g.clubId)
      .map((id) => ({ id, n: seasonsAt(g.history, id) }))
      .sort((a, b) => b.n - a.n)[0];
    const homeId =
      firstId && firstId !== g.clubId ? firstId : longest && longest.n >= 4 ? longest.id : null;
    const hc = homeId ? clubInfo(g.clubMeta, homeId) : null;
    if (
      hc &&
      homeId &&
      !have(homeId) &&
      !isRivalClub(g.clubId, homeId) &&
      (!nw || hc.club.nw) &&
      !hc.league.money &&
      ovr - hc.rating >= -3 &&
      israeliOfferAllowed(g, hc, expired ? "free" : "transfer") &&
      honourUnit(g.seed, g.year, 53) < 0.15
    ) {
      const o = mkOffer(g, homeId, expired ? "free" : "transfer", side, "back");
      o.home = true;
      if (o.stance === "blocked") o.stance = "open";
      if (ROLE_RANK[o.role] < 2) o.role = "Starter";
      o.note = `${hc.club.name}: ${homeId === firstId ? "where it started" : "the club you gave most to"}. They want you home, and they want you as captain.`;
      out.splice(Math.min(1, out.length), 0, o);
    }
  }
  // The loan club that wants to keep him.
  const prev = g.prevClubId;
  if (
    escaping &&
    !expired &&
    prev &&
    prev !== g.clubId &&
    !have(prev) &&
    (!nw || getClub(prev).nw)
  ) {
    const o = mkOffer(g, prev, "transfer", rng);
    o.note = "They had you on loan and want to make it permanent. You asked for this.";
    out.unshift(o);
  }
  // A pre-contract signed in January is waiting for him in July.
  const suitor = g.notes["suitor"];
  if (g.flags["bosman"] === g.year - 1 && suitor && suitor !== g.clubId && !have(suitor)) {
    const o = mkOffer(g, suitor, "free", rng);
    o.wage = roundMoney(o.wage * 1.3);
    o.years = Math.max(o.years, 3);
    o.note =
      "The pre-contract you signed in January. The signing-on fee is yours, not your old club's.";
    out.unshift(o);
  }
  delete g.notes["suitor"];
  // Now and then a club is choosing between him and the man he is always compared with.
  delete g.notes["race"];
  const rv = g.people.rival;
  const race = out.find(
    (o) =>
      o.kind === "transfer" &&
      !o.note &&
      o.clubId !== rv.clubId &&
      clubInfo(g.clubMeta, o.clubId).rating >= cur.rating + 2,
  );
  if (race && !rv.retired && rv.clubId && ((g.seed >>> 0) + g.seasonNo * 13) % 3 === 0) {
    race.note = `${rv.name} is their other choice for the shirt. Turn it down and he gets the move.`;
    g.notes["race"] = race.clubId;
  }
  // Staying is not a pay cut: the club reads the other offers too, and comes most of the way
  // to the best of them. Where it had made no offer and the interest is serious, it makes one.
  if (g.clubId && !g.parentClubId && p > 0 && ROLE_RANK[g.role] >= 1) {
    const best = out
      .filter(
        (o) =>
          (o.kind === "transfer" || o.kind === "free") &&
          !clubInfo(g.clubMeta, o.clubId).league.money,
      )
      .sort((x, y) => y.wage - x.wage)[0];
    if (best) {
      const keen = longServing(g) || isCaptain(g) ? 0.93 : 0.86;
      // A club can stretch past its usual top wage to keep a man, but not without limit.
      const ceiling = Math.max(g.wage, roundMoney(wageBand(cur)[1] * 1.15));
      const target = Math.min(roundMoney(best.wage * keen), ceiling);
      const said = `${cur.club.name} know what ${getClub(best.clubId).name} have put on the table, and have come most of the way to it to keep you.`;
      const ren = out.find((o) => o.kind === "renewal");
      if (ren) {
        if (target > ren.wage) {
          ren.wage = target;
          ren.note = said;
        }
      } else if (!expired && best.wage >= g.wage * 1.25 && target >= g.wage * 1.1) {
        const o = mkOffer(g, g.clubId, "renewal", side);
        o.wage = Math.max(o.wage, target);
        o.years = Math.max(2, o.years);
        o.note = said;
        out.unshift(o);
      }
    }
  }
  return out.slice(0, 5);
}

function arriveAt(g: Game, clubId: string, rng: Rng, how: "first" | "move" | "loan") {
  const ci = clubInfo(g.clubMeta, clubId);
  const c = ci.league.country;
  if (!isHome(g, c) && g.settled[c] === undefined) {
    const nat = nationOf(g);
    g.settled[c] = nat.friendly.includes(c) ? 65 : c === "ESP" ? 45 : c === "ISR" ? 36 : 30;
    g.news.push(
      c === "ESP"
        ? `You have moved to Spain. The sun is out, lunch is at three and nobody is in a hurry.`
        : c === "ISR"
          ? `You have moved to Israel. It is thirty-four degrees, everyone is shouting, and it turns out they are only saying hello.`
          : `You have moved to ${ci.league.countryName}. New country, new language, new and baffling breakfast.`,
    );
  }
  const old = g.people.manager;
  setManager(g, rng, g.year - rint(rng, 0, 3));
  const m = g.people.manager;
  if (how === "move")
    g.news.push(
      `${old.name} shook your hand on the way out and said ${pick(rng, ["you'd be missed, which from him is a speech", "'look after yourself', twice", "he'd be watching the scores", "nothing at all, but he carried your bag to the car"])}.`,
    );
  else if (how === "loan")
    g.news.push(`${old.name} says he will be watching the loan closely. He says this to everyone.`);
  g.news.push(
    `Your ${how === "first" ? "first" : "new"} manager is ${m.name}, a ${m.style} who ${isRealManager(m.name) && !REAL_MANAGERS[g.clubId]?.[1] ? "was here long before you and intends to be here long after" : `has had the job since ${m.since}`}. ${mgrBlurb(m.style)}`,
  );
}

/** Prints tomorrow's back page and pastes it in the scrapbook. */
function press(g: Game, p: PressIn): string {
  const page = makePage(g, p);
  paste(g, page);
  return page.id;
}

/** How often a big move goes down to the last hours of the window. */
export const DEADLINE_CHANCE = 0.55;

/** A step up of this size is a big move: the sort that ends in a helicopter. */
function isBigMove(g: Game, o: Offer): boolean {
  // Once a career: nobody has two of these in him.
  if (!g.clubId || o.kind !== "transfer" || g.flags[g.jan ? "deadline_jan" : "deadline"])
    return false;
  const to = clubInfo(g.clubMeta, o.clubId);
  // Nobody sends a helicopter for a move between non-league grounds.
  return to.rating >= myClub(g).rating + 3 && to.league.base >= 63;
}

export function acceptOffer(g0: Game, offerId: string, rng: Rng, request = false): Game {
  const g = clone(g0);
  const o = g.offers.find((x) => x.id === offerId);
  if (!o || o.gone) return g;
  if (isBigMove(g, o) && rng() < DEADLINE_CHANCE) beginDeadline(g, o, rng, request);
  else signOffer(g, o, rng, request);
  planned(g, rng);
  return g;
}

/** Starts deadline day for an offer, whatever the dice would have said. */
export function deadlineDay(g0: Game, offerId: string, rng: Rng, request = false): Game {
  const g = clone(g0);
  const o = g.offers.find((x) => x.id === offerId);
  if (!o || o.gone || !g.clubId || o.kind !== "transfer") return g;
  beginDeadline(g, o, rng, request);
  return g;
}

/** "the Betway Premiership in South Africa": where a club plays, for an offer out of the blue. */
const whereOf = (g: Game, clubId: string): string => {
  const ci = clubInfo(g.clubMeta, clubId);
  return `${inLeague(ci.league.name)} in ${landOf(ci)}`;
};

function ddCard(g: Game): Card {
  const dd = g.deadline;
  if (!dd) throw new Error("no deadline day");
  const pers = g.player.personality;
  return deadlineCard({
    step: dd.step,
    lost: dd.lost,
    club: getClub(dd.offer.clubId).name,
    cur: getClub(g.clubId).name,
    agent: g.people.agent.name,
    fee: feeText(dd.offer.fee),
    wage: money(dd.offer.wage),
    hijack: dd.hijack ? getClub(dd.hijack.clubId).name : null,
    hijackWage: dd.hijack ? money(dd.hijack.wage) : "",
    where: whereOf(g, dd.offer.clubId),
    ...(dd.hijack ? { hijackWhere: whereOf(g, dd.hijack.clubId) } : {}),
    fitness: g.meters.fitness,
    prone: g.prone,
    showy: pers === "Showman" || pers === "Maverick" ? pers : null,
    english: myClub(g).league.country === "ENG",
    cross: myClub(g).league.country !== clubInfo(g.clubMeta, dd.offer.clubId).league.country,
    handle: handleOf(g),
  });
}

function beginDeadline(g: Game, o: Offer, rng: Rng, request: boolean) {
  const target = clubInfo(g.clubMeta, o.clubId);
  const nw = isNW(g);
  const ovr = overall(g);
  const pool = CLUBS.filter((c) => c.id !== g.clubId && c.id !== o.clubId && (!nw || c.nw))
    .map((c) => clubInfo(g.clubMeta, c.id))
    .filter(
      (ci) =>
        !ci.league.money && Math.abs(ci.rating - target.rating) <= 3 && ovr - ci.rating >= -10,
    );
  let hijack: Offer | null = null;
  if (pool.length && rng() < 0.75) {
    const hj = pick(rng, pool);
    hijack = mkOffer(g, hj.club.id, "transfer", rng);
    hijack.stance = "open";
    hijack.wage = Math.min(
      roundMoney(Math.max(hijack.wage, o.wage) * 1.2),
      roundMoney(wageBand(hj)[1] * youthWage(g.age)),
    );
    // A hijack with less money is just a phone call.
    if (hijack.wage < o.wage * 1.05) hijack = null;
  }
  g.deadline = { offer: clone(o), hijack, lost: 0, step: 0, request, result: null };
  g.flags[g.jan ? "deadline_jan" : "deadline"] = g.year;
  g.offers = [];
  g.cards = [ddCard(g)];
  g.cardIndex = 0;
  g.cardMode = "deadline";
  g.outcome = null;
  g.phase = "cards";
}

/** The next step of deadline day or, once it is settled, what came of it. */
function advanceDeadline(g: Game, rng: Rng) {
  const dd = g.deadline;
  if (dd && dd.result === null && dd.step < 2) {
    dd.step += 1;
    g.cards.push(ddCard(g));
    g.cardIndex = g.cards.length - 1;
    return;
  }
  g.deadline = null;
  g.cardMode = "season";
  g.cards = [];
  g.cardIndex = 0;
  if (!dd) {
    g.phase = "training";
    if (g.jan) resumeJan(g, rng, false);
    return;
  }
  const wanted = getClub(dd.offer.clubId).name;
  const from = g.clubId;
  if (dd.result === "hijack" && dd.hijack) {
    signOffer(g, dd.hijack, rng, false);
    g.news.push(
      `${wanted} had a press conference booked for nine the next morning. They held it anyway, to announce a new catering partner.`,
    );
    g.memories.push({
      year: g.year,
      text: `Was on his way to sign for ${wanted} on deadline day when ${getClub(dd.hijack.clubId).name}, of ${whereOf(g, dd.hijack.clubId)}, rang. Signed for them instead.`,
      kind: "life",
      clubId: from,
      good: true,
    });
  } else if (dd.result === "collapse") {
    g.offers = [];
    g.flags["collapsed"] = g.year;
    g.meters.morale = clamp(g.meters.morale - 10, 0, 100);
    g.meters.trust = clamp(g.meters.trust - 6, 0, 100);
    g.meters.fans = clamp(g.meters.fans - 3, 0, 100);
    g.news = [
      articles(`The move to ${wanted} collapsed on deadline day. You are still a ${getClub(g.clubId).name} player. ${g.manager} says he 'never doubted your commitment', having watched you leave in a hurry.`),
    ];
    g.memories.push({
      year: g.year,
      text: `The move to ${wanted} that died in a fax machine at one minute past eleven.`,
      kind: "life",
      clubId: g.clubId,
      good: false,
    });
    g.phase = "training";
    if (g.jan) resumeJan(g, rng, false);
  } else {
    signOffer(g, dd.offer, rng, dd.request);
    if (dd.lost >= 80)
      g.memories.push({
        year: g.year,
        text: `Signed for ${wanted} with minutes of deadline day to spare.`,
        kind: "life",
        clubId: g.clubId,
        good: true,
      });
  }
}

/** Puts pen to paper: the move, loan or new deal actually happens. */
/** The biggest club he is saying no to this window, kept for the what-if at the end. */
function notePassed(g: Game, takenId: string | null) {
  if (!g.clubId || g.jan) return;
  const cur = myClub(g);
  const goingTo = takenId ? clubInfo(g.clubMeta, takenId).rating : cur.rating;
  const best = g.offers
    .filter((o) => !o.gone && o.clubId !== takenId && o.clubId !== g.clubId && o.kind !== "loan")
    .map((o) => ({ o, ci: clubInfo(g.clubMeta, o.clubId) }))
    .sort((a, b) => b.ci.rating - a.ci.rating)[0];
  if (!best) return;
  const gap = Math.round(best.ci.rating - Math.max(goingTo, cur.rating));
  if (gap < 2) return;
  g.passed = [
    ...(g.passed ?? []),
    {
      year: g.year,
      age: g.age,
      clubId: best.o.clubId,
      stayed: takenId ?? g.clubId,
      ...(takenId && takenId !== g.clubId ? { moved: true } : {}),
      wage: best.o.wage,
      role: best.o.role,
      gap,
    },
  ]
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 4);
}

function signOffer(g: Game, o: Offer, rng: Rng, request: boolean) {
  const first = g.clubId === "";
  notePassed(g, o.clubId);
  const oldClub = g.clubId;
  const view = partnerView(g, o);
  const jan = g.jan !== null;
  if (jan && o.kind !== "renewal") {
    syncGoals(g);
    // The games he played before the move, and the clean sheets in them, stay his.
    const appsBefore = appsCarried(g) + appsSoFar(g);
    const sheetsBefore = sheetsSoFar(g) - offSheets(g);
    g.notes["janFrom"] = oldClub;
    g.flags["janMove"] = g.year;
    g.flags["janApps"] = appsBefore;
    g.flags["janCs"] = sheetsBefore;
    // For the career history: every goal so far, the league and months he played them in.
    g.flags["janG"] = goalsSoFar(g);
    g.flags["janLoan"] = g.parentClubId !== null ? 1 : 0;
    if (oldClub) {
      g.notes["janLeague"] = clubInfo(g.clubMeta, oldClub).league.name;
      g.notes["janM0"] = monthName(g, 0);
      g.notes["janMid"] = midWindow(g);
    }
    // So do his goals: the ones marked on those games come with him as a number.
    // Goals from cup ties and the like are kept as their own number first, then every league one.
    g.flags["offG"] = offGoals(g);
    const played = g.fixtures.filter((m) => m.done);
    g.flags["janGoals"] =
      (g.flags["janMove"] === g.year ? (g.flags["janGoals"] ?? 0) : 0) +
      (g.player.position === "GK" ? 0 : played.reduce((a, m) => a + m.mine, 0));
  }
  const raceClub = g.notes["race"];
  delete g.notes["race"];
  if (o.kind === "renewal") {
    g.wage = o.wage;
    g.contractYears = o.years;
    g.releaseClause = o.clause;
    g.meters.fans = clamp(g.meters.fans + 5, 0, 100);
    g.meters.morale = clamp(g.meters.morale + 5, 0, 100);
    g.news = [
      `New deal signed at ${getClub(g.clubId).name}: ${o.years} year${o.years > 1 ? "s" : ""}. The pen was a nice one.`,
    ];
  } else if (o.kind === "loan") {
    g.news = [];
    g.flags["loanRun"] = (g.flags["loanRun"] ?? 0) + 1;
    g.parentClubId = g.clubId;
    g.parentFans = g.meters.fans;
    g.clubId = o.clubId;
    g.role = o.role;
    g.clubSeasons = 0;
    g.meters.trust = 55;
    g.meters.fans = 40;
    g.parentManager = clone(g.people.manager);
    arriveAt(g, o.clubId, rng, "loan");
    g.news.push(
      jan
        ? `Loan agreed: ${getClub(o.clubId).name} until the end of the season. You packed a kit bag in ${midWindow(g)}, which is the wrong month to be standing in a new car park.`
        : `Loan agreed: a season at ${getClub(o.clubId).name}. Your locker has been given to someone else 'temporarily'.`,
    );
  } else {
    g.news = [];
    delete g.flags["loanRun"];
    delete g.flags["rv_mate"];
    const before = g.history.filter((h) => h.clubId === o.clubId);
    const lastHere = before[before.length - 1];
    if (!first) g.prevClubId = g.clubId;
    g.parentClubId = null;
    g.clubId = o.clubId;
    g.role = o.role;
    g.wage = o.wage;
    g.contractYears = o.years;
    g.releaseClause = o.clause;
    g.clubSeasons = 0;
    g.meters.trust = 55;
    g.meters.fans = clamp(32 + g.meters.media / 8, 0, 100);
    g.meters.morale = clamp(g.meters.morale + 8, 0, 100);
    if (o.kind === "free" && !first) g.savings += o.wage * 8;
    if (request && o.stance === "blocked") {
      g.meters.media = clamp(g.meters.media - 10, 0, 100);
      g.meters.fans = clamp(g.meters.fans - 6, 0, 100);
    }
    arriveAt(g, o.clubId, rng, first ? "first" : "move");
    const armband = handBack(g, oldClub);
    if (armband) g.news.push(armband);
    if (o.home) {
      // Home, and handed the armband at the door.
      const homeName = getClub(o.clubId).name;
      g.flags["homecoming"] = g.year;
      g.notes["captain"] = o.clubId;
      g.flags["captain"] = g.flags["captain"] ?? g.year;
      g.meters.fans = clamp(g.meters.fans + 28, 0, 100);
      g.maxFans = Math.max(g.maxFans, g.meters.fans);
      g.news.push(
        `You are back at ${homeName}, as captain. The man on the gate let you in without looking up, as if you had been gone a fortnight.`,
      );
      g.memories.push({
        year: g.year,
        text: `Went home to ${homeName}, and was handed the armband at the door.`,
        kind: "life",
        clubId: o.clubId,
        good: true,
      });
    }
    if (!first && isRivalClub(oldClub, o.clubId)) {
      // Crossing the divide is allowed. It is not forgiven.
      const was = getClub(oldClub).name;
      const now = getClub(o.clubId).name;
      g.flags["judas"] = g.year;
      g.notes["judas"] = oldClub;
      g.legacyPts -= 2;
      g.meters.fans = clamp(g.meters.fans - 8, 0, 100);
      g.meters.media = clamp(g.meters.media + 8, 0, 100);
      g.followers = Math.round(g.followers * 0.9);
      if (g.chant && g.chant.clubId === oldClub) {
        g.chant = null;
        g.flags["chant_lost"] = g.year;
      }
      g.news.push(
        `You have signed for ${now}, which at ${was} is the one thing a man does not do. Your shirt has come out of the club shop window and somebody has been at the mural with a roller. The supporters of ${now} are not sure about you yet either.`,
      );
      g.memories.push({
        year: g.year,
        text: `Crossed the divide from ${was} to ${now}. Neither end has quite forgiven it.`,
        kind: "life",
        clubId: o.clubId,
        good: false,
      });
    }
    if (lastHere) {
      // Going back is not the same as arriving.
      const yrs = g.year - Number(lastHere.season.slice(0, 4)) - 1;
      const ago = yrs <= 1 ? "a year" : `${yrs} years`;
      g.flags["returned"] = g.year;
      g.meters.fans = clamp(g.meters.fans + 10, 0, 100);
      g.news.unshift(
        `Back at ${getClub(o.clubId).name}, ${ago} after you left${lastHere.loan ? " at the end of the loan" : ""}${o.fee ? `, for ${money(o.fee)}` : ""}. The kit man looked you up and down and said 'you've filled out'.`,
      );
      g.memories.push({
        year: g.year,
        text: `Went back to ${getClub(o.clubId).name}, ${ago} after leaving.`,
        kind: "life",
        clubId: o.clubId,
        good: true,
      });
    } else
      g.news.unshift(
        first
          ? `You have signed for ${getClub(o.clubId).name}. ${pick(rng, [
              `${parentWords(g).Parent} has bought four copies of the local paper.`,
              "Your uncle has told the man at the garage, the postman and a lady at a bus stop.",
              "Your nan has put the photograph in the window, facing out.",
              "Your old PE teacher has claimed full credit in the staff room.",
              `${parentWords(g).Parent} cried, then asked whether they'd be washing your kit or ${parentWords(g).parHe} would.`,
            ])}`
          : `${((): string => {
              keepKey(
                g,
                50,
                `Signed for ${getClub(o.clubId).name}${o.fee ? ` for ${money(o.fee)}` : " on a free"}`,
              );
              return "";
            })()}Signed for ${getClub(o.clubId).name}${o.fee ? ` for ${money(o.fee)}` : " on a free"}. ${fresh(
              g,
              "signed",
              [
                "You held the shirt up and squinted, as is tradition.",
                "The photograph was taken in front of a sponsor board by a man who kept saying 'thumbs up'.",
                "They gave you a scarf to hold above your head, in July.",
                "The announcement video had drone footage of a retail park. You watched it nine times.",
                "The chairman shook your hand for the camera for slightly longer than either of you wanted.",
              ],
              rng,
            )}`,
      );
    // Leaving badly costs a man his song.
    const badly =
      (request && o.stance === "blocked") ||
      g.flags["bosman"] === g.year - 1 ||
      g.flags["rundown"] === g.year - 1;
    if (g.chant && g.chant.clubId === oldClub && badly) {
      g.news.push(
        `They have changed the words to your song at ${getClub(oldClub).name}. The new version doesn't scan, but it gets its point across.`,
      );
      g.chant = null;
      g.flags["chant_lost"] = g.year;
    }
    const rv = g.people.rival;
    if (!first && !rv.retired && rv.clubId === o.clubId)
      g.news.push(
        `${rv.name} is already at ${getClub(o.clubId).name}. Same position. The kit man has given you the peg next to his, and thinks this is very funny.`,
      );
  }
  if (view) {
    const f = g.people.family;
    f.bond = clamp(f.bond + view.bond, 0, 100);
    if (view.mood === "against") {
      g.flags["moved_against"] = g.year;
      g.news.push(
        `${f.partner} has come with you, and has not yet said what it cost. It will keep.`,
      );
    } else if (view.mood === "for")
      g.news.push(
        `${f.partner} approved of the move before you did. This helps more than the wage.`,
      );
  }
  if (raceClub) settleRace(g, raceClub, o.clubId === raceClub && o.kind !== "loan");
  g.offers = [];
  if (first) {
    placeRival(g, rng);
    const pp = g.people;
    pp.rival.since = g.year;
    g.news.push(
      `${pp.rival.name}, the other sixteen-year-old ${POS_NAME[g.player.position]} everyone talked about in the youth leagues, has signed for ${getClub(pp.rival.clubId).name}. You will be compared with him for the next twenty years.`,
      `${pp.agent.name} is your agent (${pp.agent.style}. ${AGENT_BLURB[pp.agent.style]}) and ${pp.mentor.name}, ${pp.mentor.role}, has told you to ring him whenever.`,
    );
  }
  if (first) arriveOrigin(g);
  g.phase = first ? "hub" : "training";
  if (g.jan) resumeJan(g, rng, o.kind !== "renewal");
}

/** A club was choosing between him and his rival: one of them gets the move. */
function settleRace(g: Game, clubId: string, won: boolean): void {
  const rv = g.people.rival;
  const club = getClub(clubId).name;
  if (won) {
    g.news.push(
      `${club} had ${rv.name} on the same shortlist and chose you. He has congratulated you publicly and unfollowed you privately.`,
    );
    g.meters.confidence = clamp(g.meters.confidence + 5, 0, 100);
    g.flags["race_won"] = g.year;
  } else {
    rv.clubId = clubId;
    // One move a year is plenty, even for him.
    g.flags["rvMoved"] = g.year;
    g.notes["raceNews"] =
      `${rv.name} got the move to ${club} that you turned down last summer. He mentioned in his first interview that he was 'always their first choice'.`;
  }
}

/** Sends the agent back in for more money or a release clause. One go per offer. */
export function negotiate(g0: Game, offerId: string, what: "wage" | "clause", rng: Rng): Game {
  const g = clone(g0);
  const o = g.offers.find((x) => x.id === offerId);
  if (!o || o.haggled || o.gone || o.kind === "loan") return g;
  const a = g.people.agent;
  o.haggled = true;
  const club = getClub(o.clubId).name;
  const first = a.name.split(" ")[0] ?? a.name;
  const ask =
    what === "wage" ? `${money(roundMoney(o.wage * 1.3))} a week` : "a release clause, in writing";
  const asks: Record<string, string[]> = {
    Shark: [
      `My client has four other clubs on the phone. Three of them exist. We want ${ask}.`,
      `I'll save us both an afternoon. ${ask.replace(/^a /, "A ")}, or I start returning other people's calls.`,
      `You've seen what he did last season. So has everybody else. We want ${ask}.`,
      `I have a car outside with the engine running. It leaves when I hear something other than ${ask}.`,
    ],
    "Old School": [
      `Let's not insult each other before the soup arrives. The lad wants ${ask}.`,
      `I did a deal with your father in this very room. He was difficult as well. We'd like ${ask}.`,
      `I've written a figure on this napkin. It says ${ask}. Have a look and then we'll order.`,
      `Thirty years I've been doing this, and I've never once asked for too much. ${ask.replace(/^a /, "A ")}.`,
    ],
    "Family Friend": [
      `${parentWords(g).Parent.replace(/^Your/, "His")} thinks he's worth a bit more, and frankly so do I. Could you do ${ask}?`,
      `I'm not really an agent, I just don't want him done over. Is ${ask} mad?`,
      `I promised ${parentWords(g).parent.replace(/^your/, "his")} I'd ask, so I'm asking: ${ask}. Sorry. Is that all right?`,
      `We've talked it over at Sunday dinner, and the table feels it should be ${ask}.`,
    ],
  };
  o.talk = [
    `${first}: "${fresh(g, `ask:${a.style}`, asks[a.style] ?? [`We want ${ask}.`], rng)}"`,
    `${club}: "${fresh(
      g,
      "askReply",
      [
        "We were told he was just happy to be here.",
        "That is not the number we had written down.",
        "The chairman has gone very quiet. That is not a good sign, or possibly it is.",
        "Our finance director has left the room. He does that.",
        "We have a wage structure. It is laminated.",
        "I'll need to make a phone call, and it won't be a short one.",
        "You do know where we finished last season?",
      ],
      rng,
    )}"`,
  ];
  const p = clamp(
    0.48 +
      (a.style === "Shark" ? 0.15 : a.style === "Family Friend" ? -0.1 : 0.04) +
      g.meters.media / 400 +
      (ROLE_RANK[o.role] - 1) * 0.06 +
      (g.lastRating >= 7.2 ? 0.1 : 0),
    0.2,
    0.88,
  );
  if (rng() < p) {
    o.talk.push(
      `${first}: "${fresh(
        g,
        "askWon",
        [
          "Then we understand each other. I'll have the fish.",
          "He'll sign today. I'll need that in writing before pudding.",
          "Lovely. You won't regret it, and if you do, it's in the contract.",
          "There. That wasn't so hard, and I've only aged a year.",
          "I'll ring the lad. Try to look pleased when he gets here.",
        ],
        rng,
      )}"`,
    );
    if (what === "wage") {
      o.wage = roundMoney(o.wage * rnd(rng, 1.1, 1.22));
      o.note = `${a.name} got them up to ${money(o.wage)} a week, and has been insufferable about it since.`;
    } else {
      o.clause = roundMoney(marketValue(g) * 1.2);
      o.note = `${a.name} got a release clause written in: ${money(o.clause)}. A door, he calls it.`;
    }
    return g;
  }
  const walk = a.style === "Shark" ? 0.3 : a.style === "Old School" ? 0.12 : 0;
  const others = g.offers.filter((x) => !x.gone && x.id !== o.id).length;
  const safe = others > 0 || (g.clubId !== "" && g.contractYears > 0);
  if (safe && rng() < walk) {
    o.talk.push(
      `${club}: "${fresh(g, "askWalk", ["Then we wish him every success elsewhere. The door is behind you.", "In that case there is no offer. Mind the step on your way out.", "We'll leave it there. And we'll remember this, pleasantly."], rng)}"`,
    );
    o.gone = true;
    o.note = `${a.name} pushed too hard. ${getClub(o.clubId).name} have withdrawn the offer and, he reports, 'their sense of humour'.`;
  } else {
    o.talk.push(
      `${club}: "${fresh(g, "askNo", ["The offer is the offer. It is a good offer. Take your time.", "No. But the original offer still stands, and so do we.", "We can't, and we won't pretend we might. It's there if he wants it.", "That's a no, said with affection. The first offer hasn't moved."], rng)}"`,
    );
    o.note = `${a.name} asked. They said no, politely, and the offer stands as it was.`;
  }
  return g;
}

/** Buys something from the shop, at any point in a career. */
export function buyItem(g0: Game, id: string, rng: Rng): Game {
  const g = clone(g0);
  const q = quote(g, id);
  if (!q || !q.ok) return g;
  const it = q.item;
  const from = g.savings;
  g.savings -= q.cost;
  own(g, it);
  applyFx(g, it.fx, rng);
  g.maxFans = Math.max(g.maxFans, g.meters.fans);
  if (it.fx.memory)
    g.memories.push({
      year: g.year,
      text: it.fx.memory,
      kind: "life",
      clubId: g.clubId,
      good: true,
    });
  const press = spree(g, it, q.cost);
  if (press) g.news.push(press);
  g.receipt = {
    id: it.id,
    name: it.name,
    cost: q.cost,
    from,
    to: g.savings,
    said: shopLine(g, pick(rng, it.said)),
    ...(press ? { press } : {}),
  };
  return g;
}

export function openWindow(g0: Game): Game {
  const g = clone(g0);
  g.receipt = null;
  // A summer with nobody on the phone and a contract in hand goes straight to pre-season.
  const live = g.offers.some((o) => !o.gone);
  g.phase = g.seasonNo === 0 || (!live && g.contractYears > 0) ? "training" : "window";
  // The summer's plan is made first: deadline day is the end of the summer, not the start.
  delete g.notes["plan"];
  delete g.flags["preWin"];
  if (g.phase === "window" && live && !g.jan) {
    g.phase = "training";
    g.flags["preWin"] = 1;
  }
  return g;
}

export function setPace(g0: Game, pace: Pace): Game {
  const g = clone(g0);
  g.pace = pace;
  return g;
}

export function stay(g0: Game, rng?: Rng): Game {
  const g = clone(g0);
  if (g.contractYears <= 0 && !g.jan) return g;
  // A club that has already sold him is not a club he can simply stay at.
  if (g.jan && g.offers.some((o) => o.forced && !o.gone)) return g;
  const cur = myClub(g);
  const bigger = g.offers
    .filter((o) => o.kind === "transfer" && !o.gone)
    .map((o) => clubInfo(g.clubMeta, o.clubId))
    .filter((ci) => ci.rating >= cur.rating + 3)
    .sort((a, b) => b.rating - a.rating)[0];
  if (bigger) {
    g.flags["loyal"] = g.year;
    g.meters.fans = clamp(g.meters.fans + 5, 0, 100);
    g.maxFans = Math.max(g.maxFans, g.meters.fans);
    g.legacyPts += 1;
    g.memories.push({
      year: g.year,
      text: `Turned down ${bigger.club.name} to stay at ${cur.club.name}.`,
      kind: "life",
      clubId: g.clubId,
      good: true,
    });
  }
  if (!g.parentClubId) delete g.flags["loanRun"];
  notePassed(g, null);
  const raceClub = g.notes["race"];
  delete g.notes["race"];
  if (raceClub) settleRace(g, raceClub, false);
  g.offers = [];
  g.phase = "training";
  if (g.jan) resumeJan(g, rng ?? seeded(g.seed + g.seasonNo * 101), false);
  planned(g, rng ?? seeded(g.seed + g.seasonNo * 101));
  return g;
}

/* ----------------------------------------------------------- January */

/** The league game the January window opens after. */
function janAt(g: Game): number {
  const i = g.fixtures.findIndex((m) => monthName(g, m.m) === midWindow(g));
  return i > 0 ? i : Math.round(g.fixtures.length / 2);
}

/** Where the year has got to: 0 before the turn of the year (or in summer), 1 after it, 2 once the season is over. */
export function seasonHalf(g: Game): 0 | 1 | 2 {
  if (g.phase === "report" || g.phase === "tournamentResult") return 2;
  if (g.phase === "janNews") return 1;
  if (g.phase !== "cards") return 0;
  if (g.cardMode === "tournament" || g.cardMode === "ceremony") return 2;
  if (g.cardMode !== "season" || !g.fixtures.length) return 0;
  if (g.flags["jan"] === g.year) return 1;
  return (g.cards[g.cardIndex]?.at ?? 0) >= janAt(g) ? 1 : 0;
}
/** His age today: the birthday falls at the turn of the year, half-way through the season. */
export const ageNow = (g: Game): number => g.age + (seasonHalf(g) > 0 ? 1 : 0);
/** What is left on the contract today, which is less in January than it was in August. */
export function contractLeft(g: Game): string {
  const n = g.contractYears;
  if (n <= 0) return "Expired";
  const yrs = (k: number) => `${k} yr${k > 1 ? "s" : ""} left`;
  const half = seasonHalf(g);
  if (half === 0) return yrs(n);
  if (half === 2) return n === 1 ? "Ends this summer" : yrs(n - 1);
  return n === 1 ? "6 months left" : n === 2 ? "18 months left" : `${n - 1}½ yrs left`;
}

/** True when the season has reached the turn of the year and the window has not been. */
function januaryDue(g: Game): boolean {
  if (g.flags["jan"] === g.year || !g.fixtures.length || !g.clubId || g.age < 17) return false;
  const nx = g.cards[g.cardIndex + 1];
  // Never between the parts of one match.
  if (nx?.act && nx.act.n > 1) return false;
  return !nx || (nx.at ?? 0) >= janAt(g);
}

/** How often January brings a call, by how the season is going. */
export const JAN = { sold: 0.07, hot: 0.3, frozen: 0.75, quiet: 0.06 };

/** Who rings in January: buyers for a man in form, loans for a man in the cold. */
function januaryOffers(g: Game, rng: Rng): Offer[] {
  if (g.parentClubId) return [];
  if (g.work.missed > 0.3) return [];
  const cur = myClub(g);
  const ovr = overall(g);
  const nw = isNW(g);
  const out: Offer[] = [];
  // A mid-season move stays on the same calendar: nobody leaves a league in its winter break
  // for one that is half-way through its own season in the same months.
  const all = CLUBS.filter((c) => c.id !== g.clubId && (!nw || c.nw))
    .map((c) => clubInfo(g.clubMeta, c.id))
    .filter((ci) => !ci.league.money && isSummerLeague(ci.league) === isSummerLeague(cur.league));
  const near = (c: ClubInfo) => {
    const w = Math.exp(-Math.abs(ovr - c.rating + 1) / 5);
    return (
      w *
      (isHome(g, c.league.country) ? 1.8 : 1) *
      (c.league.country === cur.league.country ? 1.6 : 1)
    );
  };
  const up = all.filter(
    (ci) =>
      ci.rating >= cur.rating + 1 &&
      ci.rating <= cur.rating + 8 &&
      ovr - ci.rating >= -6 &&
      israeliOfferAllowed(g, ci, "transfer"),
  );
  const frozen =
    ROLE_RANK[g.role] === 0 ||
    (ROLE_RANK[g.role] === 1 && g.meters.trust < 40) ||
    g.meters.trust < 22;
  const hot = ROLE_RANK[g.role] >= 2 && g.form >= 60 && g.meters.fitness >= 45;
  const term = (o: Offer) => {
    // Half a season has gone: nobody signs in January until the summer.
    o.years = Math.max(2, o.years);
    return o;
  };
  // The clause is met: the club takes the money, and tells him afterwards.
  const broke = g.deduction > 0 || g.flags["crisis"] === g.year;
  // Being sold over his head is rare, rarer still for a man who has stayed, and never to the rivals.
  const buyers = up.filter((ci) => !isRivalClub(g.clubId, ci.club.id));
  if (
    g.releaseClause !== null &&
    buyers.length &&
    rng() < (broke ? 0.5 : JAN.sold) * saleFactor(g)
  ) {
    const ci = weightedPick(rng, buyers, near);
    if (ci) {
      const o = term(mkOffer(g, ci.club.id, "transfer", rng));
      o.stance = "clause";
      o.fee = g.releaseClause;
      o.forced = true;
      o.note = `${ci.club.name} have paid the release clause in full. ${cur.club.name} have banked it. Nobody asked you, which is what a release clause is.`;
      return [o];
    }
  }
  if (hot && up.length && rng() < JAN.hot) {
    let pool = up;
    const n = rng() < 0.3 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const ci = weightedPick(rng, pool, near);
      if (!ci) break;
      pool = pool.filter((x) => x.league.id !== ci.league.id);
      const o = term(mkOffer(g, ci.club.id, "transfer", rng));
      o.note = `${midWindow(g) === "January" ? "A January" : "An August"} bid: they need you now, not at the end of the season, and are paying for the hurry.`;
      o.wage = Math.min(roundMoney(o.wage * 1.08), roundMoney(wageBand(ci)[1] * youthWage(g.age)));
      out.push(o);
    }
  } else if (frozen && rng() < JAN.frozen) {
    let pool = all.filter(
      (ci) =>
        ci.rating <= cur.rating - 1 &&
        ci.rating >= ovr - 6 &&
        ci.rating <= ovr + 3 &&
        israeliOfferAllowed(g, ci, "loan"),
    );
    const n = rng() < 0.45 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const ci = weightedPick(rng, pool, (c) => (isHome(g, c.league.country) ? 2.5 : 1));
      if (!ci) break;
      pool = pool.filter((x) => x.club.id !== ci.club.id && x.league.id !== ci.league.id);
      const o = mkOffer(g, ci.club.id, "loan", rng);
      o.note = "Until May. They will play you, which is more than can be said for where you are.";
      out.push(o);
    }
    // Somebody may simply want to take him off the club's hands.
    const down = all.filter(
      (ci) =>
        ci.rating <= cur.rating - 2 &&
        ci.rating >= ovr - 5 &&
        ci.rating <= ovr + 4 &&
        israeliOfferAllowed(g, ci, "transfer"),
    );
    if (g.age >= 21 && down.length && rng() < 0.35) {
      const ci = weightedPick(rng, down, near);
      if (ci && !out.some((o) => o.clubId === ci.club.id)) {
        const o = term(mkOffer(g, ci.club.id, "transfer", rng));
        o.stance = "open";
        o.note = `${cur.club.name} will not stand in your way. They said so quickly.`;
        out.push(o);
      }
    }
  } else if (!hot && !frozen && rng() < JAN.quiet) {
    const level = all.filter(
      (ci) => Math.abs(ci.rating - cur.rating) <= 2 && israeliOfferAllowed(g, ci, "transfer"),
    );
    const ci = weightedPick(rng, level, near);
    if (ci) out.push(term(mkOffer(g, ci.club.id, "transfer", rng)));
  }
  return out;
}

/** Opens the January window if anybody has rung. The rest of the season waits. */
function openJanuary(g: Game, rng: Rng, force?: Offer[]): boolean {
  g.flags["jan"] = g.year;
  const at = janAt(g);
  playTo(g, Math.min(at, g.cards[g.cardIndex + 1]?.at ?? at), rng);
  syncGoals(g);
  const offers = force ?? januaryOffers(g, rng);
  // A bid the club would only turn down is not worth the phone call.
  // Whatever was turned down before, this bid is bigger: a club never accepts less than it refused.
  fairBids(g, offers, true);
  for (const o of offers)
    if (o.stance === "blocked") {
      o.stance = "open";
      o.note = `${myClub(g).club.name} said no twice and yes the third time. It is yours to decide.`;
    }
  if (!offers.length) {
    // Nobody rang. The window is still a decision.
    // Whichever of the quiet-window stories this career has heard least, and never last year's.
    const suitable = JANUARY_CARDS.filter(
      (d) => okFor(g, d) && (g.notes["janLast"] !== d.id || JANUARY_CARDS.length < 2),
    );
    const spaced = suitable.filter((d) => !tooSoon(g, d.id));
    // A role change can leave only two suitable January cards: the window itself still happens.
    const pool = spaced.length ? spaced : suitable;
    // The one with a version this career has not met, before any he has.
    const def = freshest(g, pool);
    if (def) g.notes["janLast"] = def.id;
    if (def && !g.parentClubId) {
      const card = buildCard(
        def,
        g,
        "event",
        `${midWindow(g)} · the window`,
        rng,
        myClub(g).league.base,
      );
      card.at = at;
      if (midWindow(g) !== "January") {
        card.title = card.title.replace(/January/g, "August");
        card.body = card.body.replace(/January/g, "August");
      }
      g.cards.splice(g.cardIndex + 1, 0, card);
      g.seen[def.id] = (g.seen[def.id] ?? 0) + 1;
    }
    return false;
  }
  g.jan = { cards: g.cards, index: g.cardIndex, at, total: g.fixtures.length };
  g.offers = offers;
  g.outcome = null;
  g.receipt = null;
  g.news = [];
  g.phase = "window";
  return true;
}

/** Opens January with the offers the dice would give, or with ones set up by hand. */
export function januaryWindow(g0: Game, rng: Rng, kind?: "sold" | "loan" | "bid"): Game {
  const g = clone(g0);
  if (!kind) {
    openJanuary(g, rng);
    return g;
  }
  const cur = myClub(g);
  const all = CLUBS.filter((c) => c.id !== g.clubId && (!isNW(g) || c.nw))
    .map((c) => clubInfo(g.clubMeta, c.id))
    .filter((ci) => !ci.league.money && ci.league.country === cur.league.country)
    // Nobody is sold to the rivals over his head.
    .filter((ci) => kind !== "sold" || !isRivalClub(g.clubId, ci.club.id));
  const want = (lo: number, hi: number) => {
    const fit = all.filter((ci) => ci.rating - cur.rating >= lo && ci.rating - cur.rating <= hi);
    return (fit.length ? fit : all)[Math.floor(rng() * (fit.length || all.length))];
  };
  const ci = kind === "loan" ? want(-9, -2) : want(2, 7);
  if (!ci) return g;
  const o = mkOffer(g, ci.club.id, kind === "loan" ? "loan" : "transfer", rng);
  if (kind !== "loan") o.years = Math.max(2, o.years);
  if (kind === "sold") {
    o.stance = "clause";
    o.fee = g.releaseClause ?? roundMoney(marketValue(g) * 1.2);
    o.forced = true;
    o.note = `${ci.club.name} have paid the release clause in full. ${cur.club.name} have banked it. Nobody asked you, which is what a release clause is.`;
  }
  openJanuary(g, rng, [o]);
  return g;
}

/** The window shuts: back to the season, at the old club or in what is left of it at the new. */
function resumeJan(g: Game, rng: Rng, moved: boolean): void {
  const hold = g.jan;
  g.jan = null;
  if (!hold) return;
  g.offers = [];
  g.outcome = null;
  const news = g.news;
  // What happened in the window is read before the football starts again.
  const tell = () => {
    if (!news.length || (g.phase !== "cards" && g.phase !== "report")) return;
    g.news = news;
    g.notes["janAfter"] = g.phase;
    g.phase = "janNews";
  };
  if (!moved) {
    g.cards = hold.cards;
    g.cardIndex = hold.index;
    g.cardMode = "season";
    g.phase = "cards";
    advance(g, rng);
    tell();
    return;
  }
  // Loose ends from the half-season at the old club go back in the pile.
  const rest = hold.cards.slice(hold.index + 1);
  const loose = rest
    .filter((c) => [...FOLLOW_UPS, ...ARC_FOLLOW, ...SERVICE_FOLLOW].some((d) => d.id === c.id))
    // The old club's cup run stays at the old club.
    .filter((c) => !c.id.startsWith("cup"))
    .map((c) => c.id);
  g.queue.unshift(...loose);
  // Dealt but never reached: it will be dealt again, and is counted once.
  for (const id of loose) if ((g.seen[id] ?? 0) > 0) g.seen[id] = (g.seen[id] ?? 1) - 1;
  g.curveballs = g.curveballs.filter((c) => c.label || c.year !== g.year);
  g.deduction = 0;
  if (rest.some((c) => c.id.startsWith("c_"))) delete g.flags["home"];
  const form = g.form;
  const conf = g.meters.confidence;
  buildSeason(g, rng, { from: hold.at / Math.max(1, hold.total) });
  // The games his new club played before he arrived are not his doing.
  g.form = form;
  g.meters.confidence = conf;
  if (!g.cards.length) simulateSeason(g, rng);
  tell();
}

/** Read the January news: back to the football. */
export function leaveJanuary(g0: Game): Game {
  const g = clone(g0);
  if (g.phase !== "janNews") return g;
  g.phase = g.notes["janAfter"] === "report" && g.report ? "report" : "cards";
  delete g.notes["janAfter"];
  g.news = [];
  return g;
}

/** Sold over his head, and he will not sign: sometimes the buyers lose patience first. */
export function refuseSale(g0: Game, rng: Rng): Game {
  const g = clone(g0);
  const o = g.offers.find((x) => x.forced && !x.gone);
  if (!g.jan || !o) return g;
  const buyer = getClub(o.clubId).name;
  const club = getClub(g.clubId).name;
  if (rng() < 0.4) {
    g.meters.trust = clamp(g.meters.trust - 16, 0, 100);
    g.meters.fans = clamp(g.meters.fans + 6, 0, 100);
    g.maxFans = Math.max(g.maxFans, g.meters.fans);
    g.meters.morale = clamp(g.meters.morale - 4, 0, 100);
    const down: Record<Role, Role> = {
      Star: "Starter",
      Starter: "Rotation",
      Rotation: "Bench",
      Bench: "Bench",
    };
    g.role = down[g.role];
    g.legacyPts += 1;
    g.news = [
      `You would not sign. ${buyer} waited until ten at night and then bought somebody else. ${club} have had to give the money back, and ${g.manager} has taken it personally: you are now a ${g.role}. The supporters, on the other hand, have made a banner.`,
    ];
    g.memories.push({
      year: g.year + 1,
      text: `Sold to ${buyer} in ${midWindow(g)} without being asked. Refused to go. Stayed at ${club}.`,
      kind: "life",
      clubId: g.clubId,
      good: true,
    });
    resumeJan(g, rng, false);
  } else {
    g.meters.morale = clamp(g.meters.morale - 8, 0, 100);
    signOffer(g, o, rng, false);
    g.news.unshift(
      `You said you would not go. ${club}'s chairman explained, kindly, about the under-21s, the car park you would be training in, and the eighteen months left on your deal. You signed for ${buyer} at five to eleven.`,
    );
    g.memories.push({
      year: g.year + 1,
      text: `Sold by ${club} to ${buyer} in ${midWindow(g)}, against his wishes, when the release clause was met.`,
      kind: "life",
      clubId: g.clubId,
      good: false,
    });
  }
  return g;
}

/* ------------------------------------------------------------------- cards */

function starPhrase(g: Game): string {
  const p = g.player.position;
  if (p === "GK") return "pull off the save of the season";
  if (p === "CB" || p === "FB") return "head in the winner from a corner";
  if (p === "DM" || p === "CM") return "arrive late in the box and score the winner";
  return "score the winner";
}

/** What is strange about each country, and what he will be a bore about afterwards. */
const LOCAL: Record<string, { custom: string[]; bore: string[] }> = {
  ESP: {
    custom: [
      "Dinner is at ten at night.",
      "Training's at a time you'd call 'the afternoon nap'.",
      "Nobody is in a hurry, about anything, ever.",
    ],
    bore: ["olive oil", "how late everyone eats"],
  },
  ITA: {
    custom: [
      "The pre-match meal has courses.",
      "Nobody will let you order a cappuccino after eleven.",
      "The tactics meeting lasts longer than the match.",
    ],
    bore: ["coffee", "pasta shapes"],
  },
  GER: {
    custom: [
      "Everything shuts on a Sunday, including, by law, the lawnmowers.",
      "The recycling has five bins and a rulebook.",
      "Training starts at nine, and nine means ten to.",
    ],
    bore: ["bread", "punctuality", "how the trains used to be"],
  },
  FRA: {
    custom: [
      "Lunch takes two hours and involves a cheese course.",
      "Everybody shakes everybody's hand every morning, including the kit man's.",
    ],
    bore: ["cheese", "proper bread"],
  },
  NED: {
    custom: [
      "Everyone cycles to training, including the chairman.",
      "Breakfast is bread with chocolate sprinkles and nobody is embarrassed.",
      "People tell you exactly what they thought of your game, as a courtesy.",
    ],
    bore: ["bicycles", "plain speaking"],
  },
  POR: {
    custom: [
      "Dinner is late, the coffee is tiny and the custard tarts are a problem.",
      "Training is at eight to dodge the heat.",
    ],
    bore: ["custard tarts", "grilled fish"],
  },
  SCO: {
    custom: ["It gets dark at half three.", "The pre-match meal can be, and often is, fried."],
    bore: ["tablet", "the scenery"],
  },
  ENG: {
    custom: ["It gets dark at four.", "The answer to everything is a cup of tea."],
    bore: ["gravy", "queueing"],
  },
  ISR: {
    custom: [
      "The weekend is Friday and Saturday, and Sunday is a Monday.",
      "Everybody has an opinion on your first touch, including the taxi driver, at length.",
      "Kick-off is at half eight at night because the afternoon is not survivable.",
    ],
    bore: ["hummus", "how good the weather was", "proper tomatoes"],
  },
  USA: {
    custom: ["The away trips involve a time zone.", "Everything comes with ice and a refill."],
    bore: ["brunch", "portion sizes"],
  },
  BEL: {
    custom: [
      "Half the dressing room speaks French, half speaks Dutch, and the team talk is in English out of diplomacy.",
      "Chips come with mayonnaise and nobody will hear a word against it.",
      "The away trips are all forty minutes, and everybody still complains.",
    ],
    bore: ["frites", "beer that comes in its own glass"],
  },
  TUR: {
    custom: [
      "Tea comes in a small glass, roughly every nine minutes.",
      "Four thousand people came to the airport to watch you arrive, and some of them had flares.",
      "Breakfast covers the whole table and takes most of the morning.",
    ],
    bore: ["Turkish breakfast", "the noise at the derby"],
  },
  GRE: {
    custom: [
      "Dinner starts at ten and the coffee is cold on purpose.",
      "The president of the club rings you personally after a defeat.",
      "Nobody has ever been on time and nobody minds.",
    ],
    bore: ["iced coffee", "proper feta"],
  },
  AUT: {
    custom: [
      "Pre-season is run up an actual mountain.",
      "Everything shuts on a Sunday, and the neighbours notice if you hoover.",
      "The winter break lasts two months, on account of the snow.",
    ],
    bore: ["schnitzel", "the mountains"],
  },
  SUI: {
    custom: [
      "The train leaves at 9.02 and it leaves at 9.02.",
      "A sandwich costs what a round used to.",
      "There are rules about when you may put the washing on, and a neighbour who knows them.",
    ],
    bore: ["the trains", "how clean everything was"],
  },
  SWE: {
    custom: [
      "The season runs from spring to autumn, and in June it doesn't get dark.",
      "Training stops at three for coffee and a cinnamon bun, and this is not optional.",
      "Half the league plays on plastic pitches.",
    ],
    bore: ["fika", "cinnamon buns"],
  },
  DEN: {
    custom: [
      "Everybody cycles to training, in all weathers, in good coats.",
      "Lunch is rye bread with something pickled on it.",
      "The winter break lasts until the pitches thaw.",
    ],
    bore: ["rye bread", "cycle lanes"],
  },
  NOR: {
    custom: [
      "The season runs from spring to autumn, and one away trip is inside the Arctic Circle.",
      "A pint costs about what you earned in the youth team.",
      "On Sundays everybody goes for a long walk uphill, on purpose.",
    ],
    bore: ["the fjords", "brown cheese"],
  },
  CRO: {
    custom: [
      "Coffee takes two hours and is the main event of the day.",
      "There are ten clubs in the league and you play each of them four times, so by spring the grudges are personal.",
      "Lunch is at the coast and the fish was swimming this morning.",
    ],
    bore: ["the coast", "how long a coffee ought to take"],
  },
  CZE: {
    custom: [
      "The beer is cheaper than the water, and better.",
      "Lunch is dumplings, and then a second kind of dumplings.",
      "The winter break is long, cold and spent on a training camp somewhere warmer.",
    ],
    bore: ["proper lager", "dumplings"],
  },
  POL: {
    custom: [
      "The away ends have choreography, drums and a man with a megaphone who never watches the game.",
      "Lunch is dumplings and somebody's grandmother made them.",
      "In January training moves indoors and nobody discusses the temperature.",
    ],
    bore: ["pierogi", "the tifos"],
  },
  CYP: {
    custom: [
      "Kick-off is in the evening because the afternoon is not possible.",
      "They drive on the left, which is the only familiar thing.",
      "Lunch is thirty small dishes and takes until dinner.",
    ],
    bore: ["halloumi", "winters in short sleeves"],
  },
  JPN: {
    custom: [
      "The fans clean the stand before they leave, and so, it turns out, does the away end.",
      "The train is on time to the second and everybody on it is silent.",
      "You bow to the supporters after every game, win or lose.",
    ],
    bore: ["the trains", "convenience-store sandwiches"],
  },
  KOR: {
    custom: [
      "The youngest player pours the drinks, and at this club that's you.",
      "Team dinner is barbecue, cooked at the table, with the manager watching how you use the tongs.",
      "Everything can be delivered, at any hour, to anywhere, including the training pitch.",
    ],
    bore: ["Korean barbecue", "how fast the internet was"],
  },
  AUS: {
    custom: [
      "The shortest away trip is a two-hour flight and one of them is in another country.",
      "The season runs through the summer and Christmas dinner is on a beach.",
      "Football is the fourth most popular sport, and people are very nice about it.",
    ],
    bore: ["flat whites", "the beach"],
  },
  BRA: {
    custom: [
      "There's a game every three days and a flight before each of them.",
      "Lunch is rice, beans and meat, in that order, every day, and you stop minding.",
      "Everybody at the club has a nickname and you are not allowed to pick your own.",
    ],
    bore: ["a\u00e7a\u00ed", "proper barbecue"],
  },
  ARG: {
    custom: [
      "Dinner is at eleven and it is steak.",
      "The fans sing for ninety minutes without stopping, including when you're four down.",
      "Everything stops for a gourd of herbal tea that is passed round and that you must not stir.",
    ],
    bore: ["steak", "mate, which he will insist on pronouncing properly"],
  },
  MEX: {
    custom: [
      "The season is two short seasons, each with its own champion, and nobody finds this strange.",
      "Half the away grounds are a mile and a half up, and the ball does not come down.",
      "Lunch is at three and lasts until it is time for dinner.",
    ],
    bore: ["proper tacos", "the altitude"],
  },
  RSA: {
    custom: [
      "The crowd plays a plastic horn for ninety minutes and you stop hearing it after a month.",
      "Kick-off is at three in the heat or at half past seven in the cold, with nothing in between.",
      "Every pre-match meal ends with a prayer and a song, and the singing is better than the football.",
    ],
    bore: ["a braai", "the sky"],
  },
  CHN: {
    custom: [
      "Away games are a three-hour flight and the squad sleeps through all of it.",
      "Lunch arrives on a turntable and it is rude to stop it.",
      "Everything is paid for with a phone, including the man who sells tea outside training.",
    ],
    bore: ["hot water with everything", "the high-speed trains"],
  },
  IND: {
    custom: [
      "Kick-off is at half past seven because nothing can be done outdoors before then.",
      "Cricket is on every screen in the hotel, including the one in the lift.",
      "The team bus has a police escort and still takes two hours.",
    ],
    bore: ["a proper curry", "the traffic"],
  },
  MAR: {
    custom: [
      "The supporters start singing two hours before kick-off and are still there when you leave.",
      "Mint tea is poured from a great height and you are expected to have a third glass.",
      "Training moves to the evening when the weather says so.",
    ],
    bore: ["mint tea", "the tifos"],
  },
  HON: {
    custom: [
      "Kick-off is at three in ninety-degree heat and nobody thinks to move it.",
      "The bus to the away game takes seven hours and stops for baleadas.",
      "The derby needs two police forces and a helicopter.",
    ],
    bore: ["baleadas", "the coffee"],
  },
  URU: {
    custom: [
      "Everybody carries a flask and a gourd, including the referee.",
      "Three million people, and every one of them was a better player than you at fifteen.",
      "Dinner is beef. Lunch was beef.",
    ],
    bore: ["the beef", "mate, which he carries in a leather case"],
  },
  SRB: {
    custom: [
      "Coffee is taken sitting down, for an hour, and anyone seen drinking one on the move is assumed to be foreign.",
      "Lunch is grilled meat, with a side of grilled meat, and a salad that is mostly cheese.",
      "Everybody you meet has an opinion on the derby and a cousin who nearly signed for one of them.",
    ],
    bore: ["the grilled meat", "how long a coffee ought to take"],
  },
  UKR: {
    custom: [
      "Away trips are by overnight train, four to a compartment.",
      "The canteen serves soup with every meal and it is always the right decision.",
      "Games stop and start when they have to, and nobody complains.",
    ],
    bore: ["borscht", "the night trains"],
  },
  RUS: {
    custom: [
      "The longest away trip crosses seven time zones.",
      "The league stops for three months in winter and everyone goes somewhere warm to train.",
      "There is a sauna at the training ground and the manager holds meetings in it.",
    ],
    bore: ["the sauna", "the distances"],
  },
  NGA: {
    custom: [
      "Away games are a ten-hour road trip and the bus has views on potholes.",
      "The home side has not lost here in years and the referee has noticed.",
      "Training is at seven in the morning, before the sun gets involved.",
    ],
    bore: ["jollof rice", "the heat"],
  },
  NZL: {
    custom: [
      "Half the squad has a day job and training is after work.",
      "Rugby is on in every bar and people are very kind about what you do.",
      "The wind decides which end you want.",
    ],
    bore: ["flat whites", "the scenery"],
  },
  WAL: {
    custom: [
      "Training is on Tuesday and Thursday nights because everyone has work.",
      "Most of the pitches are plastic and all of them are wet.",
      "The league splits in two after the new year and nobody can explain it twice the same way.",
    ],
    bore: ["Welsh cakes", "the road signs"],
  },
  IRL: {
    custom: [
      "The season runs through the summer and the big games are on a Friday night.",
      "Everybody knows everybody, and has an opinion on your cousin.",
      "It rains sideways and the crowd stays out in it.",
    ],
    bore: ["a proper breakfast roll", "Friday night football"],
  },
  KSA: {
    custom: [
      "Training is at ten at night because of the heat.",
      "The weekend falls on different days.",
      "Nobody knows what a brew is.",
    ],
    bore: ["air conditioning", "cardamom coffee"],
  },
  QAT: {
    custom: [
      "Training is at ten at night because of the heat.",
      "The weekend falls on different days.",
      "The stadium is air-conditioned and the car park is not.",
    ],
    bore: ["air conditioning", "cardamom coffee"],
  },
};
const LOCAL_OTHER = {
  custom: [
    "Nobody knows what a brew is.",
    "The supermarket is laid out by a different logic, and the milk is not where milk goes.",
    "Everybody is slightly more polite than you are used to, which is unsettling.",
  ],
  bore: ["the coffee", "how cheap the taxis were"],
};
/** The year something in the season happened: autumn belongs to the year the season began. */
/** The calendar year in which league game number `at` is played. */
export function yearAt(g: Game, at: number): number {
  if (!g.clubId || !g.fixtures.length || isSummerLeague(myClub(g).league)) return g.year;
  const i = clamp(at, 0, g.fixtures.length - 1);
  return (g.fixtures[i]?.m ?? 0) <= 4 ? g.year : g.year + 1;
}

function yearOf(g: Game, card: Card | null): number {
  if (!card || g.cardMode !== "season" || !g.fixtures.length) return g.year + 1;
  const i = clamp(card.fix ?? card.at ?? 0, 0, g.fixtures.length - 1);
  // A league played inside one calendar year never crosses into the next.
  if (isSummerLeague(myClub(g).league)) return g.year;
  return (g.fixtures[i]?.m ?? 0) <= 4 ? g.year : g.year + 1;
}

/** Club honours are dated by season, so nobody has to guess which summer "2031" means. */
export function trophyLabel(t: { year: number; name: string }): string {
  return /World Cup|Euros|Copa|Cup of Nations|Asian Cup|Gold Cup|Nations Cup|Ballon/.test(t.name)
    ? `${t.name} ${t.year}`
    : `${t.name} ${seasonLabel(t.year - 1)}`;
}

/** A real cup opponent from the other end of the pyramid, chosen without touching the dice. */
export function cupSide(g: Game, small: boolean, skip = 0): string {
  const me = myClub(g);
  const mine = me.league.base;
  const land = me.league.country;
  // A domestic cup is drawn from the country it is played in, and nowhere else.
  const pool = CLUBS.filter((c) => {
    if (c.id === g.clubId) return false;
    const o = clubInfo(g.clubMeta, c.id);
    if (o.league.country !== land) return false;
    return small
      ? o.league.base <= Math.min(mine - 6, land === "ENG" ? 52 : 99)
      : o.league.base >= mine + 8 || (o.league.id === me.league.id && o.tier === 1 && me.tier > 1);
  }).map((c) => c.name);
  if (small && !pool.length) {
    // Below the divisions with clubs to sign for there are still clubs to be embarrassed by.
    let L: League | undefined = me.league;
    while (L?.down && FILLERS[L.down]?.length) L = getLeague(L.down);
    if (L && L.id !== me.league.id) pool.push(...(FILLERS[L.id] ?? []));
    else if (me.league.down) pool.push(...(FILLERS[me.league.down] ?? []));
  }
  if (!small && !pool.length)
    pool.push(
      ...CLUBS.filter((c) => {
        if (c.id === g.clubId) return false;
        const o = clubInfo(g.clubMeta, c.id);
        return o.league.id === me.league.id && o.tier <= Math.max(1, me.tier - 1);
      }).map((c) => c.name),
    );
  // A second and third opponent in the same cup run are different clubs where there are any.
  const c =
    pool[(g.seasonNo * 37 + g.year * 11 + g.player.name.length + skip) % Math.max(1, pool.length)];
  return c ?? (small ? "a village side from four divisions down" : "the cup holders");
}

/** The surnames a team-mate can have: everybody but the ones who have left this club. */
function squadNames(g: Game): readonly string[] {
  const out = g.clubId ? departed(g) : [];
  if (!out.length) return SURNAMES;
  const left = SURNAMES.filter((n) => !out.includes(n));
  return left.length ? left : SURNAMES;
}

const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/** League games still to play where this card sits, in words: "Four games", "One game". */
export function leftGames(g: Game): string {
  const at = g.flags["dealAt"];
  const n =
    at !== undefined
      ? Math.max(0, g.fixtures.length - at)
      : g.fixtures.filter((m) => !m.done).length;
  return `${COUNT_WORDS[n] ?? n} game${n === 1 ? "" : "s"}`;
}

function ctxFor(g: Game, rng: Rng): Record<string, string> {
  const ci = myClub(g);
  const local = LOCAL[ci.league.country] ?? LOCAL_OTHER;
  return {
    custom: pick(rng, local.custom),
    unbearable: pick(rng, local.bore),
    club: ci.club.name,
    rival: (derbyRival(g) ?? rivalOf(g, g.clubId)).name,
    mgr: g.manager,
    // Nobody who has been sold turns up in the dressing room again.
    mate: pick(rng, squadNames(g)),
    LeftGames: leftGames(g),
    leftGames: leftGames(g).toLowerCase(),
    crowd: crowdWords(ci.rating),
    minnow: cupSide(g, true),
    giant: cupSide(g, false),
    giant2: cupSide(g, false, 1),
    giant3: cupSide(g, false, 2),
    finalOpp: cupSide(g, false),
    comp: g.euro?.name || "cup",
    cupName: ci.league.cup || "Cup",
    foe: euroFoe(g, 1),
    foeQ: euroFoe(g, 3, true),
    foe2: euroFoe(g, 2),
    old: g.prevClubId ? getClub(g.prevClubId).name : "your old club",
    from: g.prevClubId ? clubInfo(g.clubMeta, g.prevClubId).league.countryName : "England",
    parent: g.parentClubId ? getClub(g.parentClubId).name : ci.club.name,
    nation: g.player.nation,
    pos: POS_NAME[g.player.position],
    first: g.player.name.split(" ")[0] ?? g.player.name,
    country: ci.league.countryName,
    star: starPhrase(g),
    // The same, in a game that is not over yet.
    goal:
      g.player.position === "GK"
        ? "make the save that matters"
        : g.player.position === "CB" || g.player.position === "FB"
          ? "head one in from a corner"
          : g.player.position === "DM" || g.player.position === "CM"
            ? "arrive late in the box and score"
            : "score",
    pendeed:
      g.player.position === "GK"
        ? "a full-stretch save, strong wrist"
        : "bottom corner, keeper nowhere",
    tournament: g.tournament?.name ?? "tournament",
    cost: money(g.wage),
    ...arcCtx(g),
    ...peopleCtx(g, rng),
  };
}

function peopleCtx(g: Game, rng: Rng): Record<string, string> {
  const pp = g.people;
  const f = pp.family;
  const style = MGR_STYLES.find((m) => m.id === pp.manager.style);
  const mem = [...g.memories].reverse().find((m) => m.good && m.kind === "moment");
  return {
    mgrStyle: pp.manager.style,
    mgrLine: style?.line ?? "has views",
    rivalP: pp.rival.name,
    rivalClub: pp.rival.clubId ? getClub(pp.rival.clubId).name : "his club",
    mentor: pp.mentor.name,
    mentorRole: pp.mentor.role,
    agent: pp.agent.name,
    partner: f.partner ?? f.crush,
    kid: f.kids[f.kids.length - 1] ?? "the little one",
    newKid: KID_NAMES.find((k) => !f.kids.includes(k)) ?? "the baby",
    again: f.kids.length ? " again" : "",
    ...parentWords(g),
    friend: pick(rng, FIRST_NAMES),
    memory: mem?.text ?? "a goal nobody else remembers",
    handle: handleOf(g),
    sponsor: g.sponsor?.name ?? "The sponsor",
    age: String(g.age),
    ...homeCtx(g),
    ...serviceCtx(g),
  };
}

const wageBasis = (g: Game) => Math.max(g.wage, 400);
/** What something costs him. Houses and fines go by the wage; shopping does not. */
export function priceOf(g: Game, weeks: number, wageLinked = false): number {
  const w = wageBasis(g);
  const n = Math.abs(weeks);
  if (weeks > 0 || wageLinked || n >= 12) return roundMoney(weeks * w);
  const unit = n <= 5 ? 60 * Math.sqrt(w / 400) : 150 * Math.pow(w / 400, 0.65);
  return roundMoney(weeks * unit);
}

const HINTS: [keyof Fx, string][] = [
  ["trust", "Manager Trust"],
  ["fans", "Fan Love"],
  ["morale", "Morale"],
  ["confidence", "Confidence"],
  ["form", "Form"],
  ["fitness", "Fitness"],
  ["media", "Media"],
  ["moneyW", "Money"],
  ["invest", "Money"],
  ["savingsPct", "Money"],
  ["star", "Goals"],
  ["assists", "Assists"],
  ["grow", "Development"],
  ["settle", "Settling in"],
  ["missed", "Games missed"],
  ["followers", "Followers"],
  ["sponsor", "Sponsor"],
  ["wagePct", "Wage"],
  ["cup", "Cup run"],
  ["bond", "Home life"],
  ["partner", "Family"],
  ["kid", "Family"],
  ["legacy", "Legacy"],
  ["extend", "Contract"],
  ["chant", "Fan Love"],
  ["deduct", "League table"],
  ["jump", "Your club"],
];
/** What a choice touches, without giving the numbers away. */
function hintFor(win: Fx, lose: Fx | undefined, gk: boolean): string {
  const names: string[] = [];
  for (const [k, label] of HINTS) {
    if (win[k] === undefined && lose?.[k] === undefined) continue;
    const l = k === "star" && gk ? "Clean sheets" : label;
    if (!names.includes(l)) names.push(l);
  }
  return names.slice(0, 4).join(", ");
}

/** Which league game a match moment belongs in. Anything not listed can be any game. */
const MOMENT_FIX: Record<string, FixKind | "cup" | "none"> = {
  derby: "rival",
  cup_giant: "cup",
  cup_banana: "cup",
  fa_qualifier: "cup",
  fa_trophy: "cup",
  cup_final_pen: "cup",
  debut: "first",
  new_shirt: "first",
  away_day: "away",
  old_club: "old",
  final_day: "last",
  survival_day: "last",
  new_shirt_b: "first",
  new_shirt_c: "away",
  back_again: "first",
  reserves: "none",
  rival_h2h: "them",
  gk_record: "home",
};
const MOMENT_MIN: Record<string, number> = {
  // Stories about a whole afternoon start at kick-off, so nothing in them can contradict the clock.
  derby: 0,
  contract_year: 0,
  sixpointer: 0,
  run_in: 0,
  away_day: 0,
  pain: 0,
  old_club: 0,
  telly: 0,
  instructions: 0,
  armband: 0,
  scout: 0,
  final_day: 0,
  young_lad: 0,
  gk_record: 0,
  rival_h2h: 0,
  echo_fan_boo: 0,
  echo_fan_away: 0,
  echo_fan_travels: 0,
  echo_clattered: 0,
  pen_first: 57,
  red_mist: 62,
  gk_assist: 74,
  pen90: 90,
  pen90_gk: 90,
  survival_day: 88,
  sub10: 80,
  half_time: 45,
  gk_howler: 12,
  gk_corner: 90,
  gk_cross: 90,
  comeback: 4,
  rare_in_goal: 71,
  rare_floodlights: 63,
  rare_walkout: 45,
  debut: 0,
  new_shirt: 0,
  new_shirt_b: 0,
  new_shirt_c: 0,
  back_again: 0,
  cup_final_pen: 120,
};

/** Games the whole season turns on: the ones a Quick season saves its match moment for. */
const BIG_GAMES = [
  "derby",
  "cup_giant",
  "cup_banana",
  "fa_qualifier",
  "fa_trophy",
  "cup_final_pen",
  "sixpointer",
  "run_in",
  "final_day",
  "survival_day",
];
/** Stories that are set in the last weeks of the season. */
const LATE = ["sixpointer", "run_in"];
const FIRST_GAMES = ["new_shirt", "new_shirt_b", "new_shirt_c"];

/** A story as a goalkeeper lives it, where it differs. */
function gkTelling(id: string): Partial<Pick<CardDef, "title" | "body" | "choices">> | undefined {
  return GK_OVERRIDES[id] ?? ARC_GK[id] ?? BIG_GK[id] ?? GK_TOURNAMENT[id];
}
const memoryText = (g: Game, id: string): [string, string] | undefined =>
  (g.player.position === "GK" ? GK_MEMORY[id] : undefined) ?? MEMORY_TEXT[id] ?? ARC_MEMORY[id];

export function buildCard(
  def: CardDef,
  g: Game,
  kind: CardKind,
  stage: string,
  rng: Rng,
  level: number,
): Card {
  // A card met before is met in another version; a keeper's own telling belongs to the original.
  def = versioned(def, g);
  const original = (def.v ?? "a") === "a";
  stampDealt(g, def.id);
  const told = g.player.position === "GK" && original ? gkTelling(def.id) : undefined;
  if (told) def = { ...def, ...told };
  // A derby with a name of its own is called by it, and set in its own city.
  if (def.id === "derby" || def.id.startsWith("bm_derby")) {
    const nd = namedDerby(g);
    if (nd)
      def = {
        ...def,
        title: def.title.replace("Derby Day", nd.name),
        ...(def.id === "derby" && original ? { body: nd.body } : {}),
      };
  }
  if (g.player.position === "GK")
    def = {
      ...def,
      title: gkWords(def.title),
      body: gkWords(def.body),
      choices: def.choices.map((c) => ({
        ...c,
        label: gkWords(c.label),
        win: [gkWords(c.win[0]), c.win[1]] as typeof c.win,
        ...(c.lose ? { lose: [gkWords(c.lose[0]), c.lose[1]] as typeof c.lose } : {}),
      })),
    };
  const ctx = ctxFor(g, rng);
  // The man who leaves is nobody else in the story: not the manager's namesake, not a club's.
  for (let tries = 0; def.departs && tries < 8 && !safeMate(g, ctx["mate"] ?? ""); tries++)
    ctx["mate"] = pick(rng, squadNames(g));
  // A keeper's trait opens the doors its outfield cousin would.
  const gates: string[] = [
    g.player.trait,
    g.player.personality,
    ...(TRAIT_KIN[g.player.trait] ?? []),
  ];
  let defs = def.choices.filter((c) => !c.only || c.only.some((o) => gates.includes(o)));
  // Never a "choice" of one: the option that is out of character is still his to take, at
  // longer odds than it would be for the man it was written for.
  const offScript = new Set<(typeof defs)[number]>();
  if (defs.length < 2 && def.choices.length >= 2) {
    for (const c of def.choices) if (!defs.includes(c)) offScript.add(c);
    defs = def.choices.filter((c) => defs.includes(c) || offScript.has(c));
  }
  const affordable = defs.filter(
    (c) =>
      !(
        (c.win[1].moneyW !== undefined &&
          c.win[1].moneyW < 0 &&
          -priceOf(g, c.win[1].moneyW, c.win[1].wageLinked) > g.savings) ||
        (c.win[1].invest !== undefined && c.win[1].invest * wageBasis(g) > g.savings)
      ),
  );
  if (affordable.length >= 2) defs = affordable;
  if (defs.length > 3) {
    const gated = defs.filter((c) => c.only);
    const open = defs.filter((c) => !c.only);
    defs = [...open.slice(0, Math.max(2, 3 - gated.length)), ...gated].slice(0, 3);
  }
  const fillFx = (fx: Fx, cx: Record<string, string>): Fx => {
    const out = { ...fx };
    if (fx.memory) out.memory = fill(fx.memory, cx, rng);
    if (fx.post) out.post = fill(fx.post, cx, rng);
    return out;
  };
  const choices: Choice[] = defs.map((c) => {
    const mw = c.win[1].moneyW;
    const cctx = {
      ...ctx,
      cost:
        mw !== undefined
          ? money(Math.abs(priceOf(g, mw, c.win[1].wageLinked)))
          : c.win[1].invest
            ? money(roundMoney(c.win[1].invest * wageBasis(g)))
            : (ctx["cost"] ?? ""),
    };
    let p: number | null = null;
    if (c.check && c.lose) {
      let bonus = 0;
      for (const gate of gates) bonus += c.check.bonus?.[gate as keyof typeof c.check.bonus] ?? 0;
      const skill = catAvg(g, c.check.cat);
      p = c.check.p
        ? clamp(c.check.p(g), 0.08, 0.95)
        : clamp(
            0.5 +
              (skill - level + (c.check.diff ?? 0)) / 45 +
              bonus / 100 +
              (g.form - 50) / 300 +
              (g.meters.confidence - 50) / 400,
            0.15,
            0.92,
          );
      // Nothing on a football pitch is a certainty: the top end is squeezed.
      if (p > 0.75) p = 0.75 + (p - 0.75) * 0.6;
      if (offScript.has(c)) p = Math.max(0.12, p - 0.15);
    }
    const own: string[] = [g.player.trait, g.player.personality];
    const tag = offScript.has(c)
      ? null
      : c.only
      ? (c.only.find((o) => own.includes(o)) ??
        (c.only.some((o) => gates.includes(o)) ? g.player.trait : null))
      : null;
    const hint0 = def.curve ? "" : hintFor(c.win[1], c.lose?.[1], g.player.position === "GK");
    const hint = offScript.has(c) ? [hint0, "not like you"].filter(Boolean).join(" · ") : hint0;
    return {
      label: fill(c.label, cctx, rng),
      tag,
      ...(hint ? { hint } : {}),
      p,
      win: { text: fill(c.win[0], cctx, rng), fx: fillFx(c.win[1], cctx) },
      lose:
        c.lose && p !== null
          ? { text: fill(c.lose[0], cctx, rng), fx: fillFx(c.lose[1], cctx) }
          : null,
    };
  });
  // The bigger the prize, the longer the odds: the bold option is never the safe one as well.
  const prize = (fx: Fx) =>
    Math.max(0, fx.form ?? 0) +
    Math.max(0, fx.fans ?? 0) +
    Math.max(0, fx.media ?? 0) +
    Math.max(0, fx.trust ?? 0) +
    Math.max(0, fx.confidence ?? 0) +
    Math.max(0, fx.morale ?? 0) +
    (fx.star ?? 0) * 8 +
    (fx.assists ?? 0) * 5;
  const odds = choices
    .map((c, i) => ({ c, d: defs[i], up: prize(c.win.fx) }))
    .filter((x) => x.c.p !== null && x.d?.check && !x.d.check.p);
  if (odds.length >= 2) {
    const safe = odds.reduce((a, b) => (b.up < a.up ? b : a));
    for (const x of odds) {
      if (x === safe || x.up < safe.up + 4) continue;
      const cap = (safe.c.p ?? 0.5) - (x.up >= safe.up + 12 ? 0.12 : 0.07);
      if ((x.c.p ?? 0) > cap) x.c.p = Math.max(0.15, cap);
    }
  }
  return {
    id: def.id,
    kind,
    stage,
    title: fill(def.title, ctx, rng),
    // A card that has come round again says so, from what the save remembers of last time.
    body: [recallLine(g, def.id, ctx["club"] ?? ""), fill(def.body, ctx, rng)].filter(Boolean).join(" "),
    choices,
    ...(def.v && !original ? { v: def.v } : {}),
    ...(def.curve ? { curve: def.curve } : {}),
    ...(def.departs && ctx["mate"] ? { gone: ctx["mate"] } : {}),
  };
}

const ADULT = ["podcast", "team_bus", "bonus_row", "old_friend", "sponsor_offer"];

function drawDefs(
  pool: CardDef[],
  g: Game,
  recent: string[],
  n: number,
  rng: Rng,
  taken: Set<string>,
): CardDef[] {
  const away = isAbroadNow(g);
  const ok = pool.filter(
    (d) =>
      !taken.has(d.id) &&
      (!d.pos || d.pos.includes(g.player.position)) &&
      !(g.player.position === "GK" && GK_SKIP.includes(d.id)) &&
      okFor(g, d) &&
      // Drink, cards for money and sponsors of that kind wait until he is eighteen.
      !(g.age < 18 && ADULT.includes(d.id)) &&
      // Nobody's mum is in the next room when the next room is in another country.
      !(away && needsHome(d)),
  );
  let fresh = ok.filter((d) => !recent.includes(d.id));
  if (fresh.length < n) fresh = ok;
  // The same card is four seasons away at the least, while there is anything else to deal.
  fresh = fresh.filter((d) => !tooSoon(g, d.id));
  // A story told three times is not told a fourth while there is anything else to tell.
  const unworn = fresh.filter((d) => (g.seen[d.id] ?? 0) < 3);
  if (unworn.length >= n) fresh = unworn;
  const out: CardDef[] = [];
  let rest = fresh;
  while (out.length < n && rest.length) {
    // Stories he hasn't had yet come first, so nothing repeats until the pile runs out.
    const least = Math.min(...rest.map((x) => g.seen[x.id] ?? 0));
    const d = pick(
      rng,
      rest.filter((x) => (g.seen[x.id] ?? 0) === least),
    );
    out.push(d);
    taken.add(d.id);
    rest = rest.filter((x) => x.id !== d.id);
  }
  return out;
}

function injuryCard(g: Game, rng: Rng): Card {
  const serious = rng() < 0.15;
  const inj = pick(
    rng,
    INJURIES.filter((i) => i.serious === serious),
  );
  g.work.injury = inj.name;
  const p = clamp(
    0.55 + (g.meters.fitness > 70 ? 0.1 : 0) - g.prone * 0.08 - (serious ? 0.2 : 0),
    0.15,
    0.75,
  );
  const choices: Choice[] = [
    {
      label: "Rush back. The team needs you.",
      tag: null,
      p,
      win: {
        text: `You are back weeks ahead of schedule, heavily strapped and privately terrified. It holds. ${g.manager} calls you 'a quick healer', as if it were a personality trait.`,
        fx: { missed: inj.missed * 0.5, trust: 6, fitness: -6, form: -4, prone: 1 },
      },
      lose: {
        text: "You come back early and it goes again in your second game, in exactly the same place, with exactly the same noise. The physio does not say 'I told you so'. He doesn't need to.",
        fx: {
          missed: Math.min(0.85, inj.missed * 1.4),
          fitness: -16,
          form: -10,
          confidence: -6,
          prone: 2,
          morale: -8,
          trust: -2,
        },
      },
    },
    {
      label: "Recover properly. However long it takes.",
      tag: null,
      p: null,
      win: {
        text: "Weeks of swimming pools, resistance bands and daytime television. You come back when you're ready, and not a day before. Dull. Correct.",
        fx: { missed: inj.missed, fitness: -3, trust: -3, morale: -3, confidence: 2 },
      },
      lose: null,
    },
  ];
  // A bad one is not over when the plaster comes off.
  if (serious)
    for (const c of choices) {
      c.win.fx.then = "rehab";
      if (c.lose) c.lose.fx.then = "rehab";
    }
  if (!serious && g.wage >= 1500 && g.savings >= -priceOf(g, -8)) {
    choices.push({
      label: `See the specialist in ${pick(rng, ["Barcelona", "Munich", "Colorado"])}, at your own expense (${money(-priceOf(g, -8))}).`,
      tag: null,
      p: null,
      win: {
        text: "A very calm surgeon with a very expensive watch. You're back sooner than expected and moving better than before. Worth every penny, of which there were many.",
        fx: { moneyW: -8, missed: inj.missed * 0.7, fitness: 3 },
      },
      lose: null,
    });
  }
  // The treatment room is a different room each time: the same scan, another decision.
  const alts = injuryVersions(g, inj, p, {
    mgr: g.manager,
    mentor: g.people.mentor.name,
    agent: g.people.agent.name,
  });
  if ((g.seen["injury"] ?? 0) > 0 && !g.seen["injury~a"]) g.seen["injury~a"] = g.seen["injury"] ?? 1;
  const got = stalest(g, ["a", ...alts.map((x) => x.v)], (v) => `injury~${v}`) ?? "a";
  g.seen[`injury~${got}`] = (g.seen[`injury~${got}`] ?? 0) + 1;
  stampDealt(g, `injury~${got}`);
  stampDealt(g, "injury");
  const alt = alts.find((x) => x.v === got);
  const again = recallLine(g, "injury", myClub(g).club.name);
  const card: Card = alt
    ? {
        id: "injury",
        kind: "injury",
        stage: "Treatment Room",
        title: alt.title,
        body: [again, alt.body].filter(Boolean).join(" "),
        choices: alt.choices,
        v: alt.v,
      }
    : {
        id: "injury",
        kind: "injury",
        stage: "Treatment Room",
        title: "The Treatment Room",
        body: `${again ? `${again} ` : ""}You go down in ${pick(rng, ["training", "the warm-up, of all things", "the 70th minute of a game that was already won", "a challenge you didn't see coming"])} and you know before the physio gets there. The scan says ${inj.name}: ${inj.weeks}.`,
        choices,
      };
  // A bad one is not over when the plaster comes off.
  if (serious)
    for (const c of card.choices) {
      c.win.fx.then = "rehab";
      if (c.lose) c.lose.fx.then = "rehab";
    }
  return card;
}

/** Chance each summer of a first curveball: about a third of careers ever see one. */
export const CURVE_CHANCE = 0.018;

function textKey(c: Card): string {
  let h = 0;
  const t = `${c.title}|${c.body}`;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return `#${h}`;
}

/** This summer's plans: one for each kind of growth and something else, never last year's pick. */
export function trainingOptions(g: Game): TrainingDef[] {
  const ok = TRAINING.filter((t) => !t.when || t.when(g));
  const r = seeded((g.seed ^ Math.imul(g.seasonNo + 1, 2654435761)) >>> 0);
  const order = [...ok];
  for (let i = order.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    const x = order[i];
    const y = order[k];
    if (x && y) {
      order[i] = y;
      order[k] = x;
    }
  }
  const last = TRAINING[(g.flags["trained"] ?? 0) - 1]?.id;
  const fresh = order.filter((t) => t.id !== last);
  const out: TrainingDef[] = [];
  const add = (t?: TrainingDef) => {
    if (t && !out.includes(t) && out.length < 4) out.push(t);
  };
  for (const cat of ["tech", "phys", "ment"] as const) add(fresh.find((t) => t.cat === cat));
  if (g.meters.fitness < 55) add(ok.find((t) => t.id === "rest"));
  add(fresh.find((t) => t.cat === null));
  for (const t of fresh) add(t);
  return out;
}

const CAT_CODE: Record<string, number> = { tech: 1, phys: 2, ment: 3 };
/** What the same kind of summer is worth the first, second, third and fourth year running. */
const TRAIN_FADE = [1, 0.6, 0.3, 0.15];
const fadeOf = (run: number) => TRAIN_FADE[clamp(run, 1, TRAIN_FADE.length) - 1] ?? 1;

/** What a summer plan costs him out of his own pocket, if anything. */
export function planCost(g: Game, id: string): number {
  const fx = TRAINING.find((t) => t.id === id)?.fx;
  return fx?.moneyW && fx.moneyW < 0 ? Math.abs(priceOf(g, fx.moneyW, fx.wageLinked)) : 0;
}

export interface TrainingOutlook {
  /** Summers in a row spent on this kind of work, counting this one. 0 for a plan with no growth. */
  run: number;
  /** Share of the usual gain it will bring. */
  mult: number;
  /** Three different kinds of work in three summers. */
  rounded: boolean;
  /** Enough of the same thing that the body objects. */
  strain: boolean;
  note: string | null;
}

/**
 * How a summer plan would land. The same kind of work pays less every year it is repeated, and
 * from the third year it costs fitness and risks an injury; mixing all three is rewarded.
 */
export function trainingOutlook(g: Game, id: string): TrainingOutlook {
  const cat = TRAINING.find((t) => t.id === id)?.cat ?? null;
  if (!cat) return { run: 0, mult: 1, rounded: false, strain: false, note: null };
  const code = CAT_CODE[cat] ?? 0;
  const run = (g.flags["trainCat"] === code ? (g.flags["trainRun"] ?? 0) : 0) + 1;
  const a = g.flags["tr1"] ?? 0;
  const b = g.flags["tr2"] ?? 0;
  const rounded = a > 0 && b > 0 && a !== b && a !== code && b !== code;
  const strain = run >= 3;
  const mult = fadeOf(run);
  const pct = Math.round(mult * 100);
  // "Running" only when last summer really was spent on this; a summer off in between is said so.
  const lastCat = TRAINING[(g.flags["trained"] ?? 0) - 1]?.cat ?? null;
  const running = lastCat === cat;
  const nth = run === 3 ? "Third" : run === 4 ? "Fourth" : "Yet another";
  const note = strain
    ? `${running ? `${nth} summer running on this` : `${nth} summer of this in a few years`}: about ${pct}% of the usual gain, Fitness and Morale drop, and a real risk of breaking down.`
    : run === 2
      ? `${running ? "Second summer running on this" : "You did this the summer before last, and it has not worn off"}: about ${pct}% of the usual gain.`
      : rounded
        ? "A third different summer in a row: a small gain everywhere, and Confidence up."
        : null;
  return { run, mult, rounded, strain, note };
}

/** What the same one attribute is worth the first, second and third summer running. */
const FOCUS_FADE = [1, 0.6, 0.3];

export interface FocusOption {
  /** The attribute, by name. */
  name: string;
  /** What it reads today. */
  now: number;
  /** Summers in a row spent on it, counting this one. */
  run: number;
  /** Roughly what the summer adds to it, in points. */
  gain: string;
  note: string | null;
}

/**
 * The specific work a summer plan can be spent on: one attribute of the kind the plan trains.
 * It takes most of the plan's gain for itself and leaves the rest of that kind a little; the
 * plan's own fade and overtraining still apply, and the same attribute pays less each summer.
 */
export function focusOptions(g: Game, id: string): FocusOption[] {
  const plan = TRAINING.find((t) => t.id === id);
  if (!plan?.cat || id === "weakfoot") return [];
  const defs = attrDefs(g.player.position);
  const look = trainingOutlook(g, id);
  const ageT = g.age < 24 ? 1 : g.age < 30 ? 0.6 : 0.35;
  const over = overall(g) >= g.potential ? 0.4 : 1;
  const names = defs.map(([name], i) => ({ name, i })).filter((x) => defs[x.i]?.[1] === plan.cat);
  if (names.length < 2) return [];
  return names.map(({ name, i }) => {
    const run = (g.notes["focus"] === name ? (g.flags["focusRun"] ?? 0) : 0) + 1;
    const fade = FOCUS_FADE[Math.min(run, FOCUS_FADE.length) - 1] ?? 0.3;
    const others = g.attrs.filter((_, k) => defs[k]?.[1] !== plan.cat);
    const lead = (g.attrs[i] ?? 0) - (others.length ? others.reduce((x, y) => x + y, 0) / others.length : 0);
    const est = 0.9 * FOCUS_SHARE * ageT * over * look.mult * fade * clamp(1 - (lead - 5) / 10, 0.25, 1);
    return {
      name,
      now: Math.round(g.attrs[i] ?? 0),
      run,
      gain: est >= 1.25 ? "about +1 to +2" : est >= 0.6 ? "about +1" : "under +1",
      note:
        run >= 3
          ? "Third summer running on this one thing: very little left in it."
          : run === 2
            ? "Second summer running on this: it pays less."
            : lead > 8
              ? "Already well ahead of the rest of your game: it has less left to give."
              : null,
    };
  });
}
/** How much of a plan's gain the chosen attribute takes, and what is left for the others. */
const FOCUS_SHARE = 1.7;
const FOCUS_REST = 0.45;

export function chooseTraining(
  g0: Game,
  id: string,
  rng: Rng,
  opts: { crisis?: string; focus?: string } = {},
): Game {
  const g = clone(g0);
  const focus =
    opts.focus && focusOptions(g, id).some((f) => f.name === opts.focus) ? opts.focus : null;
  if (focus) g.notes["planFocus"] = focus;
  else delete g.notes["planFocus"];
  if (g.flags["preWin"]) {
    // Chosen before the window: it is kept, and done once his club for the season is settled.
    delete g.flags["preWin"];
    g.notes["plan"] = id;
    g.phase = "window";
    return g;
  }
  train(g, id, rng, opts);
  return g;
}

/** The plan he chose, already made before the window, starts as soon as the window is done. */
function planned(g: Game, rng: Rng): void {
  const id = g.notes["plan"];
  if (g.phase !== "training" || !id) return;
  delete g.notes["plan"];
  train(g, id, rng);
}

function train(g: Game, id: string, rng: Rng, opts: { crisis?: string } = {}): void {
  const plan = TRAINING.find((t) => t.id === id);
  const look = trainingOutlook(g, id);
  g.training = id;
  g.flags["trained"] = TRAINING.findIndex((t) => t.id === id) + 1;
  applyFx(g, plan?.fx ?? {}, rng);
  if (plan?.cat) {
    g.flags["trainCat"] = CAT_CODE[plan.cat] ?? 0;
    g.flags["trainRun"] = look.run;
    g.flags["tr2"] = g.flags["tr1"] ?? 0;
    g.flags["tr1"] = CAT_CODE[plan.cat] ?? 0;
  } else {
    // A summer off takes the edge off a habit; it does not wipe the slate.
    g.flags["trainRun"] = Math.max(0, (g.flags["trainRun"] ?? 0) - 1);
  }
  // The one thing he chose to work on, if he chose one: the same thing pays less each summer.
  const focus = g.notes["planFocus"];
  delete g.notes["planFocus"];
  if (focus && plan?.cat) {
    g.flags["focusRun"] = (g.notes["focus"] === focus ? (g.flags["focusRun"] ?? 0) : 0) + 1;
    g.notes["focus"] = focus;
    g.flags["focusOn"] = g.year;
  } else {
    delete g.flags["focusOn"];
    if (!plan?.cat) g.flags["focusRun"] = Math.max(0, (g.flags["focusRun"] ?? 0) - 1);
  }
  if (id === "weakfoot") {
    g.flags["weakFoot"] = (g.flags["weakFoot"] ?? 0) + 1;
    if ((g.flags["weakFoot"] ?? 0) >= 2 && g.player.foot !== "Both") {
      g.player = { ...g.player, foot: "Both" };
      g.news.push(
        "Two summers against the garage door have done it: you are, officially, two-footed. The scouting report has been amended in biro.",
      );
    }
  }
  g.flags["rounded"] = look.rounded ? g.year : 0;
  g.flags["strain"] = look.strain ? look.run : 0;
  if (look.rounded) g.meters.confidence = clamp(g.meters.confidence + 3, 0, 100);
  if (look.strain) {
    // Overtraining: the same muscles, or the same dark room, once too often.
    g.meters.fitness = clamp(g.meters.fitness - Math.min(12, 5 * (look.run - 2)), 0, 100);
    g.meters.morale = clamp(g.meters.morale - 4, 0, 100);
  }
  g.work = blankWork();
  g.form = clamp(
    40 + g.meters.morale * 0.2 - (settledNow(g) < 60 ? (60 - settledNow(g)) / 4 : 0),
    20,
    80,
  );
  // Second place in Paris is a long winter of proving a point.
  if (g.flags["robbed"] === g.year - 1) g.form = clamp(g.form + 8, 0, 100);
  g.report = null;
  g.streak = 0;
  delete g.flags["coldAt"];
  delete g.flags["fanAt"];
  delete g.flags["fanTenths"];
  delete g.flags["fanMoved"];
  g.deduction = 0;
  g.flags["wage0"] = g.wage;
  // What was in the bank when the season began: the report counts from here, not from May.
  g.flags["sav0"] = Math.round(g.savings);
  delete g.flags["janGoals"];
  delete g.flags["janK"];
  g.flags["offG"] = 0;
  g.flags["goalTo"] = 0;
  g.flags["offCs"] = 0;
  delete g.flags["janCs"];
  delete g.flags["janApps"];
  delete g.flags["late"];
  delete g.notes["poSemi"];
  delete g.notes["poFinal"];
  delete g.notes["hiMonth"];
  agePosts(g);
  g.flags["goalSeen"] = 0;
  g.flags["paid"] = 0;
  if (g.wage >= 600 && !g.flags["waged"]) g.flags["waged"] = g.year;
  g.goal = pickGoal(g);
  g.flags["goalsSet"] = (g.flags["goalsSet"] ?? 0) + 1;
  // No two seasons in the same months: a man whose last season ran to May cannot also have
  // played a spring-to-winter league from that March. He joins it at its mid-season window.
  const prev = g.history[g.history.length - 1];
  if (
    prev &&
    g.clubId &&
    prev.clubId !== g.clubId &&
    !opts.crisis &&
    isSummerLeague(myClub(g).league) &&
    !isSummerLeague(clubInfo(g.clubMeta, prev.clubId).league)
  ) {
    g.flags["late"] = g.year;
    const form = g.form;
    const conf = g.meters.confidence;
    const trust = g.meters.trust;
    buildSeason(g, rng, { ...opts, from: 0.5 });
    // The games his new club played before he arrived are not his doing.
    g.form = form;
    g.meters.confidence = conf;
    g.meters.trust = trust;
    return;
  }
  buildSeason(g, rng, opts);
}

/** Deals the season's cards and puts each one at its place among the league games. */
export function buildSeason(
  g: Game,
  rng: Rng,
  opts: { crisis?: string; lead?: Card; from?: number } = {},
) {
  const quick = g.pace === "quick";
  const fresh0 = !opts.lead && opts.from === undefined;
  // A year at home: it settles if left alone, and fame and bad form wear at it.
  const fm = g.people.family;
  if (fresh0 && fm.partner) {
    let d = fm.bond < 70 ? 2 : 0;
    if (g.meters.media >= 80) d -= 3;
    if (g.meters.morale < 35) d -= 3;
    if (isAbroadNow(g) && settledNow(g) < 50 && !partnerJob(g).portable) d -= 2;
    fm.bond = clamp(fm.bond + d, 0, 100);
    if (fm.bond >= 75) g.meters.morale = clamp(g.meters.morale + 2, 0, 100);
    else if (fm.bond < 35) {
      g.meters.morale = clamp(g.meters.morale - 4, 0, 100);
      g.meters.confidence = clamp(g.meters.confidence - 2, 0, 100);
    }
  }
  const nE = quick ? 1 : 2;
  const nM = quick ? 1 : 3;
  const ci = myClub(g);
  const L = ci.league;
  const level = L.base;
  const taken = new Set<string>();
  const evs: CardDef[] = [];
  // Countries with stories of their own.
  const localPool = L.country === "ESP" ? SPAIN_EVENTS : L.country === "ISR" ? ISRAEL_EVENTS : [];
  // A European summer is dealt first: it is the one card that cannot wait.
  ensureEuro(g);
  const eu = euroNow(g);
  if (eu) eu.reach = rollReach(eu, ci.rating, rng);
  const euro = ISRAEL_EVENTS.find((d) => d.id === "isr_europe");
  if (euro && inEurope(g)) {
    evs.push(euro);
    taken.add(euro.id);
  } else if (eu?.qual) evs.push(EURO_QUALIFIER);
  // Stories whose time has come: an arc starts when the career reaches the right place.
  const arcOk = ARC_EVENTS.filter(
    (d) => (g.seen[d.id] ?? 0) === 0 || d.id === "standoff" || d.id === "loan_army",
  );
  if (evs.length < nE) {
    const arc = drawDefs(arcOk, g, [], 1, rng, taken);
    const d = arc[0];
    if (d && rng() < 0.75) evs.push(d);
    else if (d) taken.delete(d.id);
  }
  // Once in a blue moon.
  let rare: CardDef | undefined;
  if (g.seasonNo >= 2 && (g.flags["rares"] ?? 0) < 2 && rng() < RARE_CHANCE) {
    const pool = drawDefs(
      [...RARE_MOMENTS, ...RARE_EVENTS].filter((d) => (g.seen[d.id] ?? 0) === 0),
      g,
      [],
      1,
      rng,
      taken,
    );
    rare = pool[0];
    if (rare) g.flags["rares"] = (g.flags["rares"] ?? 0) + 1;
  }
  const rareEvent = rare && RARE_EVENTS.includes(rare) ? rare : undefined;
  if (rareEvent) {
    if (evs.length >= nE) evs.pop();
    evs.push(rareEvent);
  }
  if (evs.length >= nE) {
    // The season's stories are already spoken for.
  } else if (isAbroadNow(g) && settledNow(g) < 80) {
    const spain = localPool.length ? drawDefs(localPool, g, g.recentEvents, 1, rng, taken) : [];
    if (spain.length && rng() < 0.7) evs.push(...spain);
    else evs.push(...drawDefs(ABROAD_EVENTS, g, g.recentEvents, 1, rng, taken));
    if (settledNow(g) < 50 && rng() < 0.5 && evs.length < nE)
      evs.push(...drawDefs(ABROAD_EVENTS, g, g.recentEvents, 1, rng, taken));
  } else if (localPool.length && isAbroadNow(g)) {
    if (rng() < 0.35) evs.push(...drawDefs(localPool, g, g.recentEvents, 1, rng, taken));
  } else if (L.country === "ISR") {
    // An Israeli back home gets the homecoming, not the culture shock.
    if (rng() < 0.6) evs.push(...drawDefs(ISRAEL_EVENTS, g, g.recentEvents, 1, rng, taken));
  }
  if (L.money && evs.length < nE && rng() < 0.6)
    evs.push(...drawDefs(MONEY_EVENTS, g, g.recentEvents, 1, rng, taken));
  // Part-time football has a day job attached, and it gets a say.
  if (L.base <= 47 && L.country === "ENG" && evs.length < nE && rng() < 0.55)
    evs.push(...drawDefs(PART_TIME_EVENTS, g, g.recentEvents, 1, rng, taken));
  if (isNW(g) && evs.length < nE && rng() < 0.65)
    evs.push(...drawDefs(NW_EVENTS, g, g.recentEvents, 1, rng, taken));
  if (evs.length < nE) {
    const newMan = LIFE_EVENTS.find((d) => d.id === "new_gaffer");
    if (newMan?.when?.(g) && !g.recentEvents.slice(-2).includes("new_gaffer")) {
      evs.push(newMan);
      taken.add(newMan.id);
    } else if (rng() < (quick ? 0.5 : 0.8)) {
      // Meeting somebody, and what follows, is not left to the luck of a bigger pile of stories.
      const due = LIFE_EVENTS.filter(
        (d) =>
          !taken.has(d.id) &&
          !g.recentEvents.includes(d.id) &&
          (g.seen[d.id] ?? 0) === 0 &&
          d.choices.some((c) => c.win[1].partner === "meet" || c.win[1].kid) &&
          okFor(g, d),
      );
      const first = due.length && rng() < 0.5 ? due[Math.floor(rng() * due.length)] : undefined;
      if (first) {
        evs.push(first);
        taken.add(first.id);
      } else evs.push(...drawDefs(LIFE_EVENTS, g, g.recentEvents, 1, rng, taken));
    }
  }
  // The stories written for a long career come before the general pile, while he has any left to meet.
  if (g.age >= 28 && evs.length < nE)
    evs.push(
      ...drawDefs(
        VETERAN_EVENTS.filter((d) => (g.seen[d.id] ?? 0) === 0),
        g,
        g.recentEvents,
        1,
        rng,
        taken,
      ),
    );
  evs.push(...drawDefs(EVENTS, g, g.recentEvents, Math.max(0, nE - evs.length), rng, taken));
  evs.length = Math.min(evs.length, nE);

  // Real life: last year's loose ends, and - rarely - a curveball.
  const life: CardDef[] = [];
  const due = g.queue.shift();
  const follow = due
    ? [...FOLLOW_UPS, ...ARC_FOLLOW, ...SERVICE_FOLLOW].find((d) => d.id === due)
    : undefined;
  // A first game back that didn't fit into last season is a match, not a letter.
  const dueMoment = follow?.id === "comeback" ? follow : undefined;
  if (follow && !dueMoment) life.push(follow);
  const seenCurves = g.curveballs.length;
  const pCurve =
    g.age < 19 || follow ? 0 : seenCurves === 0 ? CURVE_CHANCE : seenCurves === 1 ? 0.003 : 0;
  if (rng() < pCurve) {
    const pool = CURVEBALLS.filter(
      (d) => !g.curveballs.some((c) => c.id === d.id) && okFor(g, d),
    );
    if (pool.length) {
      const d = pick(rng, pool);
      g.curveballs.push({ id: d.id, label: "", year: g.year });
      life.push(d);
    }
  }

  // The letter that comes with some passports, and the weeks when home is in the news.
  const svc = fresh0 && !follow && !life.length ? pickService(g, rng) : null;
  if (svc) life.push(svc);

  // Old choices come back, years on, when he has stopped expecting them.
  if (!life.length) {
    const echo = ECHOES.find(
      (d) => (g.seen[d.id] ?? 0) === 0 && okFor(g, d) && !gkSkipsEcho(g, d.id),
    );
    if (echo && rng() < 0.6) life.push(echo);
  }

  // Now and then it is the club, not the player, that is in trouble.
  let crisis: CardDef | undefined;
  if (opts.crisis) crisis = CRISES.find((d) => d.id === opts.crisis);
  else if (!opts.lead && opts.from === undefined) {
    const pc = crisisChance(g, L.base, L.money);
    // Insolvency points are a British rule; elsewhere the league finds something in the accounts.
    const british = L.country === "ENG" || L.country === "SCO";
    // The giants of a big league do not run out of money in this game.
    if (pc > 0 && myClub(g).rating < 80 && rng() < pc)
      crisis = pick(
        rng,
        CRISES.filter((d) => british || d.id !== "administration"),
      );
  }
  if (crisis) g.flags["crisis"] = g.year;

  const forced: CardDef[] = [];
  const allMoments = [...MOMENTS, ...BIG_MOMENTS, ...GK_MOMENTS];
  const gk = g.player.position === "GK";
  const need = (id2: string) => {
    const d = [...allMoments, ...RIVAL_MOMENTS].find((m) => m.id === id2);
    if (
      d &&
      okFor(g, d) &&
      (!d.pos || d.pos.includes(g.player.position)) &&
      !(gk && GK_SKIP.includes(id2)) &&
      (["derby", "contract_year", "back_again", "debut", "pen_first"].includes(id2) || !tooSoon(g, id2)) &&
      !g.recentMoments.slice(-3).includes(id2)
    ) {
      forced.push(d);
      taken.add(id2);
    }
  };
  // A debut happens once. Later clubs get a first game, and not always a story about it.
  const debut = g.clubSeasons === 0 && g.history.length === 0;
  const firstGame = g.clubSeasons === 0 && rng() < 0.6;
  const nwDerby = isNW(g) && rng() < 0.5;
  if (debut) need("debut");
  else if (!quick) {
    if (g.clubSeasons === 0 && g.flags["returned"] === g.year) need("back_again");
    else if (firstGame) {
      // A first game at a new club is told a different way each time.
      const order = [...FIRST_GAMES].sort((x, y) => (g.seen[x] ?? 0) - (g.seen[y] ?? 0));
      for (const id2 of order) {
        if (forced.length) break;
        need(id2);
      }
    }
    if (nwDerby) need("derby");
    // A derby the whole country stops for is not left out of the season.
    else if (namedDerby(g)) need("derby");
    if (g.contractYears === 1 && !g.parentClubId) need("contract_year");
  }
  if (dueMoment) forced.unshift(dueMoment);
  if (rare && !rareEvent) forced.push(rare);
  // The man he is always compared with, in the same division: sooner or later they meet.
  if (!debut && forced.length < nM && RIVAL_MOMENTS[0]?.when?.(g) && rng() < 0.45)
    need("rival_h2h");
  // A young keeper's first penalty comes once, and early.
  if (gk && !debut && forced.length < nM && g.age <= 19 && !g.flags["pen_first"]) need("pen_first");
  // A Quick season has one match moment, so unless it is the debut it is a game that matters.
  const bigOnes = quick && !debut ? allMoments.filter((d) => BIG_GAMES.includes(d.id)) : [];
  const drawn = bigOnes.length ? drawDefs(bigOnes, g, g.recentMoments, nM, rng, taken) : [];
  let moms = [
    ...forced,
    ...drawn,
    ...drawDefs(
      allMoments,
      g,
      g.recentMoments,
      Math.max(0, nM - forced.length - drawn.length),
      rng,
      taken,
    ),
  ].slice(0, nM);
  // A man of twenty-eight has seen most of what a Saturday can do. In a Full season, one match
  // moment he has already had gives way to a story from the rest of the week that he has not.
  let vet: CardDef | undefined;
  if (!quick && !debut && g.age >= 28 && moms.length >= 3 && opts.from === undefined) {
    let at = -1;
    moms.forEach((d, i) => {
      if (!forced.includes(d) && (g.seen[d.id] ?? 0) > 0) at = i;
    });
    const unmet = at < 0 ? [] : VETERAN_CARDS.filter((d) => (g.seen[d.id] ?? 0) === 0);
    vet = unmet.length ? drawDefs(unmet, g, g.recentEvents, 1, rng, taken)[0] : undefined;
    if (vet) moms = moms.filter((_, i) => i !== at);
  }
  // Some games are too big for one decision: a derby, a decider or a final is told in three.
  let big: BigMatch | undefined;
  if (!debut && !dueMoment && !rare && (g.flags["bigmatch"] ?? 0) < g.year - 1) {
    // The same big match is not told again inside four seasons.
    const okB = BIG_MATCHES.filter((b) => b.when(g) && !tooSoon(g, b.id));
    if (okB.length && rng() < (quick ? 0.22 : 0.32)) {
      const least = Math.min(...okB.map((b) => g.seen[b.id] ?? 0));
      big = pick(
        rng,
        okB.filter((b) => (g.seen[b.id] ?? 0) === least),
      );
    }
  }
  if (big) {
    const clash: Record<BigMatch["where"], string[]> = {
      rival: ["derby"],
      last: ["final_day", "survival_day", "sixpointer", "run_in"],
      cup: ["cup_final_pen"],
    };
    const out = clash[big.where];
    moms = moms.filter((d) => !out.includes(d.id)).slice(0, nM - 1);
    g.flags["bigmatch"] = g.year;
    g.seen[big.id] = (g.seen[big.id] ?? 0) + 1;
    stampDealt(g, big.id);
  }

  // The season, in order: every card sits at its place among the league games.
  makeFixtures(g, rng);
  const total = g.fixtures.length;
  const used = new Set<number>();
  const monthAt = (i: number) => monthName(g, g.fixtures[clamp(i, 0, total - 1)]?.m ?? 0);
  interface Slot {
    def: CardDef;
    kind: CardKind;
    at: number;
    fix?: number;
    label?: string;
    act?: number;
    /** The month it is told under, when that is not the month of the game it sits beside. */
    month?: string;
  }
  const slots: Slot[] = [];
  if (crisis) slots.push({ def: crisis, kind: "crisis", at: 0 });
  const ePos = quick ? [0.3] : [0.12, 0.5];
  evs.forEach((d, i) =>
    slots.push({
      def: d,
      kind: "event",
      at: d.summer || d.id === "new_gaffer" ? 0 : Math.round((ePos[i] ?? 0.5) * total),
    }),
  );
  life.forEach((d, i) =>
    slots.push({ def: d, kind: "life", at: Math.round((0.4 + i * 0.04) * total) }),
  );
  // Every season brings one decision that has nothing to do with football.
  // A mid-season move re-deals what is left: a decision he had not reached yet is dealt again.
  const homeOwed =
    g.flags["home"] !== g.year || (opts.from !== undefined && g.flags["homeDone"] !== g.year);
  if (homeOwed) {
    let con = pickConundrum(g, rng);
    // A season joined half-way has no summer in it: the decision is one that fits what is left.
    for (let tries = 0; opts.from !== undefined && con?.summer && tries < 8; tries++)
      con = pickConundrum(g, rng);
    if (con) {
      g.flags["home"] = g.year;
      g.notes["homeTheme"] = con.theme;
      // A holy day is dated when it falls, not when the fixture list has a gap.
      const hm = holyMonth(g, con.body, con.title);
      const hi = hm ? g.fixtures.findIndex((m) => monthName(g, m.m) === hm) : -1;
      const homeFrom =
        opts.from !== undefined ? clamp(Math.round(opts.from * total) + 1, 0, total - 1) : 0;
      // A league with no games that month (one that stops for the winter) still has the day:
      // it is told after the last game, under its own month.
      const homeAt =
        hi >= 0 ? hi : hm ? total - 1 : Math.round((quick ? 0.42 : 0.34) * total);
      slots.push({
        def: con,
        kind: "life",
        at: Math.max(homeAt, homeFrom),
        label: "Home",
        ...(hm && (hi < 0 || hi < homeFrom) ? { month: hm } : {}),
      });
    }
  }
  if (vet)
    slots.push({
      def: vet,
      kind: VETERAN_LIFE.includes(vet) ? "life" : "event",
      at: Math.round(0.78 * total),
    });
  const fixOf = (d: CardDef) => MOMENT_FIX[d.id] ?? "any";
  const rank = (d: CardDef) => (fixOf(d) === "first" ? -1 : fixOf(d) === "last" ? 1 : 0);
  const mPos = quick ? [0.72] : [0.25, 0.62, 0.9];
  [...moms]
    .sort((a, b) => rank(a) - rank(b))
    .forEach((d, i) => {
      const k = fixOf(d);
      const target = Math.round(
        (LATE.includes(d.id) ? Math.max(0.9, mPos[i] ?? 0.9) : (mPos[i] ?? 0.9)) * total,
      );
      if (k === "cup" || k === "none") {
        const final = d.id === "cup_final_pen";
        // A cup tie starts with the draw: who, and where, before a ball is kicked.
        const draw = final ? undefined : CUP_DRAWS[d.id];
        if (draw && L.cup)
          slots.push({ def: draw, kind: "event", at: target, label: `${L.cup} draw` });
        slots.push({
          def: d,
          kind: "moment",
          at: final ? total - 1 : target,
          label: k === "none" ? "Reserves" : final ? `${L.cup} final` : L.cup,
        });
      } else {
        const fix = placeMoment(g, k, target, used);
        slots.push({ def: d, kind: "moment", at: fix, fix });
      }
    });
  // The continental season: a night in the autumn, and the biggest night the run reaches.
  if (eu && eu.reach >= 1) {
    const turn = g.seasonNo + g.year;
    // Whichever night and whichever knockout tie this career has had least, and longest ago.
    const night = freshest(g, EURO_NIGHTS) ?? EURO_NIGHTS[turn % EURO_NIGHTS.length]!;
    const later =
      eu.reach >= 5
        ? EURO_FINAL
        : eu.reach >= 2
          ? (freshest(g, EURO_KNOCKOUTS) ?? EURO_KNOCKOUTS[turn % EURO_KNOCKOUTS.length]!)
          : null;
    const round = ["", "", "last sixteen", "quarter-final", "semi-final", "final"][eu.reach] ?? "";
    if (!quick || !later)
      // The last league-phase night is played in January, not in the autumn.
      slots.push({
        def: night,
        kind: "event",
        at: Math.round((night.id === "euro_night_last" ? 0.52 : 0.2) * total),
        label: eu.name,
      });
    if (later)
      slots.push({
        def: later,
        kind: "event",
        at: eu.reach >= 5 ? total - 1 : Math.round((eu.reach >= 4 ? 0.88 : 0.72) * total),
        label: `${eu.name} ${round}`,
      });
  }
  if (big) {
    const b = big;
    if (b.where === "cup")
      b.acts.forEach((d, i) =>
        slots.push({ def: d, kind: "moment", at: total - 1, label: `${L.cup} final`, act: i + 1 }),
      );
    else {
      const fix = placeMoment(
        g,
        b.where === "rival" ? "rival" : "last",
        Math.round(0.7 * total),
        used,
      );
      b.acts.forEach((d, i) => slots.push({ def: d, kind: "moment", at: fix, fix, act: i + 1 }));
    }
  }
  const order: Record<CardKind, number> = {
    event: 0,
    life: 1,
    moment: 2,
    injury: 3,
    tournament: 4,
    crisis: -1,
    deadline: 5,
    ceremony: 6,
  };
  // Joining in January: only what is left of the season is his.
  const fromK = opts.from !== undefined ? clamp(Math.round(opts.from * total), 0, total) : 0;
  if (opts.from !== undefined) {
    g.flags["janK"] = fromK;
    const keep = slots.filter((s) => s.at >= fromK && (!s.def.summer || s.label === "Home"));
    slots.length = 0;
    slots.push(...keep);
  }
  // A manager appointed in the summer is met before anything else happens under him.
  const intro = (s: Slot) => (s.def.id === "new_gaffer" ? 0 : 1);
  slots.sort((a, b) => a.at - b.at || intro(a) - intro(b) || order[a.kind] - order[b.kind]);

  const injChance =
    0.07 +
    Math.max(0, g.age - 29) * 0.012 +
    (g.meters.fitness < 45 ? 0.08 : 0) +
    g.prone * 0.03 +
    // A third summer on the same work is how players break down in October.
    ((g.flags["strain"] ?? 0) >= 4 ? 0.2 : (g.flags["strain"] ?? 0) >= 3 ? 0.12 : 0);
  const injAt = rng() < injChance ? rint(rng, 1, Math.min(2, nM)) : -1;
  const cards: Card[] = opts.lead ? [opts.lead] : [];
  let mi = 0;
  // A manager who goes in mid-season is in charge until the day he goes: see `nowShowing`.
  delete g.notes["mgrNext"];
  let outgoing: People["manager"] | null = null;
  for (const sl of slots) {
    const month = sl.month ?? monthAt(sl.at);
    const f = sl.fix !== undefined ? g.fixtures[sl.fix] : undefined;
    const stage =
      sl.kind === "crisis"
        ? `Club crisis · ${month}`
        : sl.kind === "event"
          ? sl.def.summer || sl.def.id === "new_gaffer"
            ? sl.def.id === "isr_europe" || sl.def.id === "euro_q"
              ? `July · ${eu?.name ?? "European"} qualifier`
              : "Pre-season"
            : sl.label
              ? `${month} · ${sl.label}`
              : month
          : sl.kind === "life"
            ? `${sl.label ?? "Real life"} · ${month}`
            : f
              ? `${month} · ${f.home ? "Home" : "Away"} v ${oppName(f)}`
              : `${month} · ${sl.label ?? "Match"}`;
    const oldMgr = g.manager;
    if (sl.def.id === "new_manager") {
      outgoing = { ...g.people.manager };
      setManager(g, rng, yearAt(g, sl.at), true);
    }
    // "Games left" is counted from where this card sits, not from where the season is dealt.
    g.flags["dealAt"] = sl.fix ?? sl.at;
    // Same story, different telling: a card never comes up word for word twice in a career.
    const vdef = versioned(sl.def, g);
    let card = buildCard(vdef, g, sl.kind, stage, rng, level);
    for (let tries = 0; tries < 5 && g.seen[textKey(card)]; tries++)
      card = buildCard(vdef, g, sl.kind, stage, rng, level);
    g.seen[textKey(card)] = 1;
    if (sl.def.id === "new_manager") {
      const nm = g.people.manager;
      card.body = `${card.body.replace("The old manager has left", `${oldMgr} has left`)} ${nm.name} is a ${nm.style}. ${mgrBlurb(nm.style)}`;
    }
    card.at = sl.at;
    if (sl.def === rare) card.rare = true;
    if (sl.label === "Home") card.personal = castOf(g, sl.def as Conundrum);
    cards.push(card);
    if (sl.kind !== "moment") continue;
    if (sl.act && big) {
      card.act = { n: sl.act, of: big.acts.length, id: big.id };
      card.minute =
        minuteIn(card.body) ??
        (big.where === "cup" ? [12, 45, 80] : big.where === "last" ? [0, 60, 88] : [8, 60, 90])[
          sl.act - 1
        ] ??
        60;
      card.score = [0, 0];
      if (sl.fix !== undefined) card.fix = sl.fix;
      else card.opp = cupSide(g, false);
      if (sl.act === 1) g.flags["bmStars"] = 0;
      continue;
    }
    // The clock is whatever the story says it is; only a story that names no time gets one dealt.
    const dealt = MOMENT_MIN[sl.def.id] ?? rint(rng, 56, 87);
    card.minute = minuteIn(card.body) ?? dealt;
    const told = card.choices.some(
      (c) => scoreIn(c.win.text) !== null || (c.lose !== null && scoreIn(c.lose.text) !== null),
    );
    const x = rng();
    // "Half-time, 2-0 down" starts at 0-2, not 0-0.
    const stated = stateIn(`${card.title}. ${card.body}`);
    card.score =
      stated ?? (told || card.minute < 30 || x < 0.5 ? [0, 0] : x < 0.9 ? [1, 1] : [2, 2]);
    if (card.score[1] > 0 && /clean sheet|without conceding/i.test(card.body))
      card.score = [card.score[0], 0];
    if (sl.fix !== undefined) card.fix = sl.fix;
    mi += 1;
    if (mi === injAt) {
      const inj = injuryCard(g, rng);
      inj.at = Math.min(total, sl.at + 1);
      inj.stage = `Treatment room · ${month}`;
      cards.push(inj);
    }
  }

  // A draw belongs immediately before its tie, even when another moment shares its fixture index.
  for (const [tie, draw] of Object.entries(CUP_DRAWS)) {
    const ti = cards.findIndex((c) => c.id === tie);
    const di = cards.findIndex((c) => c.id === draw.id);
    if (di >= 0 && ti > di + 1) {
      const [d] = cards.splice(di, 1);
      if (d) cards.splice(ti - 1, 0, d);
    }
  }

  // The league cup final, in the years the club gets there: dealt with dice of its own.
  const lcName = leagueCupOf(L);
  if (
    lcName &&
    fresh0 &&
    g.age >= 17 &&
    total > 10 &&
    reachesLeagueCupFinal(g.seed, g.year, L, ci.tier)
  ) {
    const own = seeded(((g.seed >>> 0) + g.year * 389 + 17) >>> 0);
    const at = Math.round(0.6 * total);
    const fc = buildCard(
      leagueCupFinal(lcName),
      g,
      "moment",
      `${monthAt(at)} · ${lcName} final`,
      own,
      level,
    );
    fc.at = at;
    fc.minute = 80;
    fc.score = [0, 0];
    fc.opp = cupSide(g, false);
    // Never between the parts of one match: those share a place in the season.
    let i = cards.findIndex((c) => (c.at ?? 0) > at);
    if (i < 0) i = cards.length;
    if (i > 0 || !opts.lead) cards.splice(i, 0, fc);
    g.flags["lcupFinal"] = g.year;
  }

  delete g.flags["dealAt"];
  if (outgoing) {
    // The stories after the change are written for the new man; until it comes, the old one is
    // still the manager everywhere else.
    g.notes["mgrNext"] = JSON.stringify({ ...g.people.manager, club: g.clubId });
    g.people.manager = outgoing;
    g.manager = outgoing.name;
  }
  for (const c of cards) g.seen[c.id] = (g.seen[c.id] ?? 0) + 1;
  g.recentEvents = [...g.recentEvents, ...evs.map((d) => d.id)].slice(-22);
  g.recentMoments = [...g.recentMoments, ...moms.map((d) => d.id)].slice(-10);
  g.cards = cards;
  g.cardIndex = 0;
  g.cardMode = "season";
  g.outcome = null;
  g.phase = "cards";
  nowShowing(g);
  playTo(g, Math.max(fromK, cards[0]?.at ?? 0), rng);
  syncGoals(g);
}

/** An echo written for outfield players that has no keeper's telling is skipped for keepers. */
function gkSkipsEcho(g: Game, id: string): boolean {
  return g.player.position === "GK" && id === "echo_clattered" && !ARC_GK[id];
}

/** Deals a card that follows from a choice into what is left of the season. */
function insertFollow(g: Game, id: string, from: Card, rng: Rng): void {
  const def = ARC_FOLLOW.find((d) => d.id === id);
  const cupDraw = id.startsWith("cupdraw_");
  const cupTie = id.startsWith("cupr_");
  // A cup run belongs to its season: it is never carried over to the next one.
  if ((cupDraw || cupTie) && (!def || g.cardMode !== "season" || !g.fixtures.length)) return;
  if (!def || g.cardMode !== "season" || !g.fixtures.length) {
    if (def) g.queue.push(id);
    return;
  }
  const total = g.fixtures.length;
  const cur = from.at ?? 0;
  const level = myClub(g).league.base;
  const monthAt = (i: number) => monthName(g, g.fixtures[clamp(i, 0, total - 1)]?.m ?? 9);
  let card: Card;
  if (id === "comeback") {
    const taken = new Set(g.cards.map((c) => c.fix).filter((x): x is number => x !== undefined));
    const from0 = cur + Math.max(2, Math.round(Math.max(0.12, g.work.missed - 0.1) * total));
    let fix = -1;
    for (let i = from0; i < total; i++)
      if (!taken.has(i) && !g.fixtures[i]?.done) {
        fix = i;
        break;
      }
    if (fix < 0) {
      // No games left this season: it will be the first story of the next one.
      g.queue.unshift(id);
      return;
    }
    const f = g.fixtures[fix];
    card = buildCard(
      def,
      g,
      "moment",
      `${monthAt(fix)} · ${f?.home ? "Home" : "Away"} v ${f ? oppName(f) : "the opposition"}`,
      rng,
      level,
    );
    card.at = fix;
    card.fix = fix;
    card.minute = minuteIn(card.body) ?? MOMENT_MIN[id] ?? 4;
    card.score = [0, 0];
  } else if (cupDraw) {
    const at = clamp(cur + 1, 0, total);
    card = buildCard(def, g, "event", `${monthAt(at)} · ${myClub(g).league.cup} draw`, rng, level);
    card.at = at;
  } else if (cupTie) {
    const at = clamp(cur + Math.max(2, Math.round(0.08 * total)), 0, total);
    card = buildCard(def, g, "moment", `${monthAt(at)} · ${myClub(g).league.cup}`, rng, level);
    card.at = at;
    card.minute = minuteIn(card.body) ?? 60;
    card.score = stateIn(`${card.title}. ${card.body}`) ?? [0, 0];
    card.opp = cupSide(g, false, id === "cupr_qf" ? 2 : 1);
  } else {
    const at =
      id === "precontract"
        ? clamp(Math.max(cur + 1, Math.round(0.52 * total)), 0, total)
        : clamp(cur + Math.max(2, Math.round(0.12 * total)), 0, total);
    card = buildCard(
      def,
      g,
      "life",
      id === "rehab"
        ? `Rehab · ${monthAt(at)}`
        : // The pre-contract story is a January story wherever the fixture list has got to.
          `Real life · ${id === "precontract" ? "January" : monthAt(at)}`,
      rng,
      level,
    );
    card.at = at;
  }
  g.seen[id] = (g.seen[id] ?? 0) + 1;
  let j = g.cardIndex + 1;
  while (j < g.cards.length && (g.cards[j]?.at ?? 0) <= (card.at ?? 0)) j++;
  g.cards.splice(j, 0, card);
}

/** A crowd the size the ground could hold. */
export const crowdWords = (rating: number) =>
  rating >= 84
    ? "seventy thousand"
    : rating >= 78
      ? "forty thousand"
      : rating >= 70
        ? "twenty-five thousand"
        : rating >= 63
          ? "twelve thousand"
          : rating >= 57
            ? "five thousand"
            : rating >= 51
              ? "two thousand"
              : rating >= 45
                ? "nine hundred"
                : "three hundred";

const scoreWords = (g: Game, sc: [number, number], opp: string) =>
  sc[0] === sc[1]
    ? `${sc[0]}-${sc[1]}`
    : sc[0] > sc[1]
      ? `${sc[0]}-${sc[1]} to ${myClub(g).club.name}`
      : `${sc[1]}-${sc[0]} to ${opp}`;

/** What the next goal would mean, going by the score: never "changes everything" at 2-0 up. */
const swingWords = (sc: [number, number]) => {
  const d = sc[0] - sc[1];
  return d === 0
    ? "a goal either way would change everything"
    : d === 1
      ? "one goal for them would undo all of it"
      : d >= 2
        ? "it is nearly done, which is exactly when it stops being done"
        : d === -1
          ? "one goal would bring it level"
          : "it needs a goal now to mean anything at all";
};
/** "Stockport County 2-1 Bury": the home side is always named first. */
const scoreLine = (g: Game, sc: [number, number], opp: string, home: boolean) =>
  home
    ? `${myClub(g).club.name} ${sc[0]}-${sc[1]} ${opp}`
    : `${opp} ${sc[1]}-${sc[0]} ${myClub(g).club.name}`;

/** Remembers which month the day of the season fell in, so the report can say so truthfully. */
function noteHiMonth(g: Game, card: Card): void {
  const f = card.fix !== undefined ? g.fixtures[card.fix] : undefined;
  if (f) g.notes["hiMonth"] = monthName(g, f.m);
  else delete g.notes["hiMonth"];
}

/** One part of a big match: moves the score on, and at the end settles the game. */
function playAct(g: Game, card: Card, success: boolean | null, fx: Fx, rng: Rng): string {
  const act = card.act;
  if (!act) return "";
  const [a, b] = card.score ?? [0, 0];
  const sc: [number, number] =
    success === true ? [a + 1, b] : success === false ? [a, b + 1] : [a, b];
  const f = card.fix !== undefined ? g.fixtures[card.fix] : undefined;
  const opp = f ? oppName(f) : (card.opp ?? "the opposition");
  if (fx.star && g.player.position !== "GK")
    g.flags["bmStars"] = (g.flags["bmStars"] ?? 0) + fx.star;
  card.score = sc;
  if (act.n < act.of) {
    const nx = g.cards[g.cardIndex + 1];
    if (nx?.act) {
      nx.score = sc;
      nx.body = nx.body
        .replace("{score}", scoreWords(g, sc, opp))
        .replace("{swing}", swingWords(sc));
    }
    return ` It's ${scoreWords(g, sc, opp)}.`;
  }
  const big = BIG_MATCHES.find((x) => x.id === act.id);
  const club = myClub(g).club.name;
  let res: "W" | "D" | "L" = sc[0] > sc[1] ? "W" : sc[0] < sc[1] ? "L" : "D";
  let tail = ` Full time: ${scoreLine(g, sc, opp, f?.home ?? true)}.`;
  // A goal that only narrows the gap is not written up as a winner.
  if (success === true && sc[0] < sc[1])
    tail += " A consolation, and nobody celebrates one for long.";
  if (card.fix !== undefined) {
    settle(g, card.fix, sc[0], sc[1], g.flags["bmStars"] ?? 0);
    lastDayJustice(g, card.fix);
  } else if (res === "D") {
    // A final has to end somehow.
    res = rng() < 0.5 ? "W" : "L";
    tail = ` ${sc[0]}-${sc[1]} after extra time, and ${res === "W" ? `${club} win it 5-4 on penalties` : `${opp} win it 5-4 on penalties`}.`;
    card.ft = res === "W" ? "Won on pens" : "Lost on pens";
  }
  // The strip under the words says the game is over, not what minute the last part began in.
  if (!card.ft) card.ft = "Full time";
  if (act.id === "bm_playoff") {
    const hi = Math.max(sc[0], sc[1]);
    const lo = Math.min(sc[0], sc[1]);
    g.notes["poFinal"] =
      hi === lo
        ? `${res === "W" ? "beat" : "lost to"} ${opp} 5-4 on penalties after a ${hi}-${lo} draw`
        : res === "W"
          ? `beat ${opp} ${hi}-${lo}`
          : `lost ${hi}-${lo} to ${opp}`;
  }
  delete g.flags["bmStars"];
  const ctx = ctxFor(g, rng);
  if (res === "W") {
    g.meters.fans = clamp(g.meters.fans + 6, 0, 100);
    g.meters.morale = clamp(g.meters.morale + 5, 0, 100);
    g.work.highlight = card.title.split(":")[0] ?? card.title;
    noteHiMonth(g, card);
    if (act.id === "bm_playoff") g.flags["po_won"] = g.year;
    else if (card.fix === undefined) {
      g.work.cupWon = true;
      g.work.cup += 1;
    }
  } else if (res === "L") {
    g.meters.fans = clamp(g.meters.fans - 3, 0, 100);
    g.meters.morale = clamp(g.meters.morale - 5, 0, 100);
    if (success === false) g.work.lowlight = card.title.split(":")[0] ?? card.title;
  }
  g.maxFans = Math.max(g.maxFans, g.meters.fans);
  if (big && (res === "W" || (res === "L" && success === false)))
    g.memories.push({
      year: yearOf(g, card),
      text: fill(big.memory[res === "W" ? 0 : 1], ctx, rng),
      kind: "moment",
      clubId: g.clubId,
      good: res === "W",
    });
  if (big && big.id !== "bm_playoff" && (res === "W" || (res === "L" && success === false))) {
    const label =
      big.where === "rival"
        ? (namedDerby(g)?.name.replace(/^The /, "the ") ?? "the derby")
        : big.where === "last"
          ? "the last-day decider"
          : `the ${myClub(g).league.cup} final`;
    if (big.where === "cup" && res === "W") g.flags["cupPage"] = g.year;
    press(g, {
      kind: big.where === "rival" ? "derby" : big.where === "last" ? "decider" : "cup",
      good: res === "W",
      what:
        res === "W" ? `settling ${label} against ${opp}` : `his part in losing ${label} to ${opp}`,
      year: yearOf(g, card),
      month: card.fix !== undefined ? (g.fixtures[card.fix]?.m ?? 9) : 9,
      score: scoreLine(g, sc, opp, f?.home ?? true),
    });
  }
  return `${tail} ${big ? fill(big.end[res], ctx, rng) : ""}`.trimEnd();
}

/** Walks out on a club in crisis: a new club the same week, and the season dealt again there. */
function jumpShip(g: Game, card: Card, rng: Rng): string {
  const nw = isNW(g);
  const ovr = overall(g);
  const all = CLUBS.filter((c) => c.id !== g.clubId && (!nw || c.nw))
    .map((c) => clubInfo(g.clubMeta, c.id))
    .filter(
      (ci) =>
        !ci.league.money &&
        isSummerLeague(ci.league) === isSummerLeague(myClub(g).league) &&
        // Wherever he lands in a hurry, it is not at the rivals.
        !isRivalClub(g.clubId, ci.club.id),
    );
  const near = all.filter((ci) => ovr - ci.rating >= -4 && ovr - ci.rating <= 9);
  const ci = weightedPick(rng, near.length ? near : all, (c) => {
    const w = Math.exp(-Math.abs(ovr - c.rating - 1) / 5);
    return isHome(g, c.league.country) ? w * 1.8 : w;
  });
  if (!ci) return "";
  // Loose ends from the season that was dealt at the old club go back in the pile.
  const loose = g.cards.filter((c) => FOLLOW_UPS.some((d) => d.id === c.id)).map((c) => c.id);
  g.queue.unshift(...loose);
  g.curveballs = g.curveballs.filter((c) => c.label || c.year !== g.year);
  const o = mkOffer(g, ci.club.id, "free", rng);
  const sung = g.chant && g.chant.clubId === g.clubId;
  signOffer(g, o, rng, false);
  if (sung) {
    g.chant = null;
    g.flags["chant_lost"] = g.year;
  }
  g.deduction = 0;
  card.at = 0;
  // This year's decision at home follows him to the new club, unless he has already made it.
  if (g.flags["homeDone"] !== g.year) delete g.flags["home"];
  buildSeason(g, rng, { lead: card });
  return `${ci.club.name}, of ${whereOf(g, ci.club.id)}, took you the same afternoon: ${money(o.wage)} a week, ${o.years} year${o.years > 1 ? "s" : ""}, and nobody in a grey suit in the car park.`;
}

/** Above this, good news moves Morale less and less. */
export const MORALE_EASE = 55;

export function applyFx(g: Game, fx: Fx, rng: Rng): { label: string; amount: string; good: boolean }[] {
  const d: { label: string; amount: string; good: boolean }[] = [];
  const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  for (const k of METERS) {
    const v = fx[k];
    if (v) {
      // The last few points are the hardest: nobody is adored, or delighted, all the time.
      const cur = g.meters[k];
      // Good news lands softer the happier he already is; bad news always lands in full.
      const eased =
        v > 0 && k === "morale" && cur > MORALE_EASE
          ? Math.max(1, Math.round(v * Math.max(0.2, (100 - cur) / (100 - MORALE_EASE))))
          : v > 0 && k !== "fitness" && cur > 75
            ? Math.max(1, Math.round(v * Math.max(0.25, (100 - cur) / 25)))
            : v;
      g.meters[k] = clamp(cur + eased, 0, 100);
      d.push({ label: METER_LABEL[k], amount: sign(eased), good: v > 0 });
    }
  }
  g.maxFans = Math.max(g.maxFans, g.meters.fans);
  if (fx.form) {
    g.form = clamp(g.form + fx.form, 0, 100);
    d.push({ label: "Form", amount: sign(fx.form), good: fx.form > 0 });
  }
  if (fx.moneyW) {
    const amt = priceOf(g, fx.moneyW, fx.wageLinked);
    g.savings = Math.max(0, g.savings + amt);
    d.push({ label: "Savings", amount: (amt > 0 ? "+" : "") + money(amt), good: amt > 0 });
  }
  if (fx.star) {
    const pos = g.player.position;
    if (pos === "GK") {
      g.work.cs += fx.star;
      d.push({ label: "Clean sheets", amount: sign(fx.star), good: true });
    } else {
      g.work.goals += fx.star;
      d.push({ label: "Goals", amount: sign(fx.star), good: true });
    }
    g.work.rating += 0.06;
  }
  if (fx.assists) {
    g.work.assists += fx.assists;
    d.push({ label: "Assists", amount: sign(fx.assists), good: true });
  }
  if (fx.rating) g.work.rating += fx.rating;
  if (fx.grow) {
    g.work.grow.push({ cat: fx.grow, reason: "big moments" });
    d.push({
      label: fx.grow === "phys" ? "Physical" : fx.grow === "tech" ? "Technical" : "Mental",
      amount: "growth",
      good: true,
    });
  }
  if (fx.settle) {
    const c = myClub(g).league.country;
    g.settled[c] = clamp((g.settled[c] ?? 30) + fx.settle, 0, 100);
    d.push({ label: "Settled in", amount: sign(fx.settle), good: fx.settle > 0 });
  }
  if (fx.cup) g.work.cup += fx.cup;
  if (fx.euro) g.work.euro = (g.work.euro ?? 0) + fx.euro;
  if (fx.euroWon) g.work.euroWon = true;
  if (fx.missed) {
    g.work.missed = Math.min(0.9, g.work.missed + fx.missed);
    const out = Math.max(1, Math.round(fx.missed * (g.fixtures.length || 42)));
    d.push({
      label: "Out for",
      amount: `about ${out} game${out === 1 ? "" : "s"}`,
      good: false,
    });
  }
  if (fx.prone) g.prone = Math.max(0, g.prone + fx.prone);
  if (fx.won && g.tournament) g.tournament.won += fx.won;
  if (fx.savingsPct) {
    const amt = roundMoney(g.savings * fx.savingsPct);
    g.savings = Math.max(0, g.savings + amt);
    d.push({ label: "Savings", amount: (amt > 0 ? "+" : "") + money(amt), good: amt > 0 });
  }
  if (fx.invest) {
    const amt = Math.min(g.savings, roundMoney(fx.invest * wageBasis(g)));
    g.savings -= amt;
    g.invested += amt;
    g.investSafe = fx.safe === true;
    d.push({ label: "Invested", amount: money(amt), good: true });
  }
  if (fx.followers) {
    const before = g.followers;
    // Going viral helps most when you are still small for your standing.
    const room = g.followers > followerTarget(g) ? 0.25 : 1;
    const grown = Math.max(
      50,
      Math.round(g.followers * (1 + (fx.followers > 0 ? fx.followers * room : fx.followers))),
    );
    // Even the best night of a career cannot take him far past what his standing supports.
    g.followers =
      fx.followers > 0 ? Math.min(grown, Math.max(before, followerTarget(g) * 1.3)) : grown;
    d.push({
      label: "Followers",
      amount: `${fx.followers > 0 ? "+" : "-"}${compact(Math.abs(g.followers - before))}`,
      good: fx.followers > 0,
    });
  }
  if (fx.legacy) g.legacyPts += fx.legacy;
  if (fx.flag) {
    g.flags[fx.flag] = g.year;
    // Whoever he meets from here on is a boyfriend; the name comes from the seed, not the dice.
    if (/^out(_private|_kept)?$/.test(fx.flag) && !g.people.family.partner)
      g.people.family.crush =
        BOYFRIEND_NAMES[(g.seed >>> 0) % BOYFRIEND_NAMES.length] ?? "Tom";
    // Where it happened and who was in charge, for when it comes back.
    g.notes[fx.flag] = g.clubId;
    g.notes[`${fx.flag}:mgr`] = g.manager;
    if (fx.flag === "bosman") g.notes["suitor"] = suitorOf(g);
  }
  if (fx.unflag) delete g.flags[fx.unflag];
  if (fx.extend) {
    g.contractYears += fx.extend;
    d.push({
      label: "Contract",
      amount: `+${fx.extend} year${fx.extend === 1 ? "" : "s"}`,
      good: true,
    });
  }
  if (fx.chant === "earn" && !g.chant) {
    g.chant = { text: chantFor(g), clubId: g.clubId, year: g.year };
    g.legacyPts += 1;
    d.push({ label: "A song of your own", amount: g.chant.text, good: true });
  } else if (fx.chant === "lose") g.chant = null;
  if (fx.queue) g.queue.push(fx.queue);
  const f = g.people.family;
  if (fx.bond && f.partner) {
    f.bond = clamp(f.bond + fx.bond, 0, 100);
    d.push({ label: "Home life", amount: sign(fx.bond), good: fx.bond > 0 });
  }
  if (fx.partner === "meet") {
    f.partner = f.crush;
    f.since = g.year;
    f.bond = 70;
    f.job = jobFor(g, f.crush);
  } else if (fx.partner === "marry") {
    f.married = g.year;
    f.bond = clamp(f.bond + 8, 0, 100);
  } else if (fx.partner === "split") {
    f.bond = 70;
    f.job = "";
    const old = f.partner;
    f.partner = null;
    f.married = null;
    f.divorced = true;
    f.crush = pick(
      rng,
      partnerNames(g).filter((n) => n !== old),
    );
    g.flags["split"] = g.year;
  }
  if (fx.kid && (f.partner || f.kids.length)) {
    f.kids.push(KID_NAMES.find((k) => !f.kids.includes(k)) ?? "the baby");
    f.born.push(g.year);
    f.bond = clamp(f.bond + 4, 0, 100);
    d.push({ label: "Family", amount: "+1", good: true });
  }
  if (fx.sponsor) {
    if (fx.sponsor < 0) {
      if (g.sponsor) d.push({ label: "Sponsor", amount: "dropped", good: false });
      g.sponsor = null;
    } else {
      const name =
        fx.sponsor >= 5
          ? pick(rng, ["Voltage Energy", "BetOwl", "CoinBarn"])
          : fx.sponsor >= 3
            ? "Pennine Building Society"
            : pick(rng, ["Dave's Tyres", "Ashworth's Pies", "Carpet Kingdom"]);
      const yearly = roundMoney(fx.sponsor * wageBasis(g));
      g.sponsor = { name, yearly, years: 3 };
      d.push({ label: "Sponsor", amount: `${money(yearly)}/yr`, good: true });
    }
  }
  if (fx.wagePct) {
    g.wage = roundMoney(g.wage * (1 + fx.wagePct));
    d.push({
      label: "Wage",
      amount: `${fx.wagePct > 0 ? "+" : ""}${Math.round(fx.wagePct * 100)}%`,
      good: fx.wagePct > 0,
    });
  }
  if (fx.clause) {
    g.releaseClause = roundMoney(marketValue(g) * fx.clause);
    d.push({ label: "Release clause", amount: money(g.releaseClause), good: true });
  }
  if (fx.trophy) g.work.cupWon = true;
  if (fx.lcup) g.work.lcupWon = true;
  if (fx.deduct) {
    g.deduction = fx.deduct;
    // The best players are sold to keep the lights on.
    g.strength = clamp(g.strength + 0.08, 0, 1);
    d.push({ label: "League table", amount: `-${fx.deduct} points`, good: false });
  }
  const dd = g.deadline;
  if (dd) {
    if (fx.dd !== undefined) {
      dd.lost += fx.dd;
      d.push(
        fx.dd >= 30
          ? { label: "Clock", amount: `${fx.dd} minutes lost`, good: false }
          : {
              label: "Clock",
              amount: fx.dd ? `only ${fx.dd} minutes lost` : "no time lost",
              good: true,
            },
      );
    }
    if (fx.ddWage) {
      dd.offer.wage = roundMoney(dd.offer.wage * (1 + fx.ddWage));
      d.push({ label: "Wage offer", amount: `+${Math.round(fx.ddWage * 100)}%`, good: true });
    }
    if (fx.ddEnd) {
      dd.result = fx.ddEnd;
      d.push({
        label: "Transfer",
        amount: fx.ddEnd === "done" ? "done" : fx.ddEnd === "hijack" ? "hijacked" : "collapsed",
        good: fx.ddEnd !== "collapse",
      });
    }
  }
  return d;
}

/** One tag for each thing a result changed: two Confidence changes are shown as their sum. */
/**
 * The bars on a result are read off the bars themselves: every change the choice made is
 * shown, whatever part of the rules made it, and nothing is shown that did not happen.
 */
function trueDeltas(
  g: Game,
  deltas: { label: string; amount: string; good: boolean }[],
  bars0: Record<MeterKey, number>,
  form0: number,
): { label: string; amount: string; good: boolean }[] {
  const bars = new Set<string>([...METERS.map((k) => METER_LABEL[k]), "Form"]);
  const out: { label: string; amount: string; good: boolean }[] = [];
  const add = (label: string, now: number, was: number) => {
    const d = Math.round(now) - Math.round(was);
    if (d !== 0) out.push({ label, amount: d > 0 ? `+${d}` : `${d}`, good: d > 0 });
  };
  for (const k of METERS) add(METER_LABEL[k], g.meters[k], bars0[k]);
  add("Form", g.form, form0);
  return [...out, ...deltas.filter((d) => !bars.has(d.label))];
}

export function mergeDeltas<T extends { label: string; amount: string; good: boolean }>(
  ds: T[],
): T[] {
  const num = /^[+-]\d+(?:\.\d+)?$/;
  const out: T[] = [];
  for (const d of ds) {
    const same = out.find((x) => x.label === d.label);
    if (!same) {
      out.push({ ...d });
      continue;
    }
    // Tags that cannot be added up (a sum of money, a word) are left as they are.
    if (num.test(same.amount) && num.test(d.amount)) {
      const sum = Math.round((Number(same.amount) + Number(d.amount)) * 100) / 100;
      same.amount = sum > 0 ? `+${sum}` : `${sum}`;
      same.good = sum > 0;
    } else out.push({ ...d });
  }
  return out.filter((d) => d.amount !== "0");
}

export function currentCard(g: Game): Card | null {
  return g.cards[g.cardIndex] ?? null;
}

export function choose(g0: Game, idx: number, rng: Rng, hand?: Played): Game {
  const g = clone(g0);
  const card = currentCard(g);
  const ch = card?.choices[idx];
  if (!card || !ch || g.outcome) return g;
  // A moment played by hand: only where one is allowed, so never in the Daily Challenge.
  const byHand = hand && playableChoice(g, card, idx) ? hand : null;
  // Whatever the counter showed on this screen is banked before the choice can lower it.
  if (g.cardMode === "season") bankGoal(g);
  // One count of his goals: whatever this choice adds is on it before the next screen.
  const counting = g.cardMode === "season" && g.player.position !== "GK" && g.fixtures.length > 0;
  if (counting) g.flags["offG"] = offGoals(g);
  const goals0 = goalsSoFar(g);
  // What the bars read before the choice: the result shows exactly how far each one moved.
  const bars0 = { ...g.meters };
  const form0 = g.form;
  const work0 = g.work.goals;
  const sheets0 = g.work.cs;
  // The till receipt is for the visit it was printed on.
  g.receipt = null;
  const lastPage = g.pages[g.pages.length - 1]?.id;
  // The dice are thrown either way, so a career's later rolls are the same played or skipped.
  const rolled = ch.p === null || !ch.lose ? null : rng() < ch.p;
  const success = rolled !== null && byHand ? byHand.success : rolled;
  const out = success === false && ch.lose ? ch.lose : ch.win;
  const squared = !!byHand?.pass && success === true && !!out.fx.star && g.player.position !== "GK";
  if (squared) {
    // He squared it: the same goal on the board, a teammate's name on it, his on the assist.
    const { star, ...rest } = out.fx;
    out.fx = { ...rest, assists: (rest.assists ?? 0) + (star ?? 1), trust: (rest.trust ?? 0) + 3 };
  }
  if (byHand?.perfect && success === true)
    out.fx = { ...out.fx, confidence: (out.fx.confidence ?? 0) + 2 };
  // An injury only costs the games that were still to be played.
  if (card.kind === "injury" && out.fx.missed && g.fixtures.length) {
    const left = g.fixtures.filter((m) => !m.done).length / g.fixtures.length;
    out.fx.missed = Math.min(out.fx.missed, Math.max(0.02, left));
  }
  if (card.personal || card.stage.startsWith("Home ·")) g.flags["homeDone"] = g.year;
  if (card.personal)
    g.notes["homeTold"] = [
      card.title,
      ch.label,
      card.personal.who.map((w) => w.name.replace(/^Your /, "your ")).join(" and "),
    ].join("\n");
  const deltas = applyFx(g, out.fx, rng);
  {
    const last = !card.act || card.act.n === card.act.of;
    const final = /\bfinal\b/i.test(`${card.title} ${card.stage}`) && !/semi/i.test(card.stage);
    const w =
      card.kind !== "moment" && card.kind !== "tournament"
        ? card.personal
          ? 10
          : 0
        : final && last
          ? 60
          : card.id === "debut"
            ? 50
            : card.act && last
              ? 40
              : card.id === "po_semi"
                ? 40
                : success === true && out.fx.star
                  ? 20
                  : 0;
    if (w > 0) keepKey(g, w, `${card.title}: ${ch.label}`);
  }
  if (card.kind === "moment" && !card.act) {
    if (success === true && (out.fx.star || (out.fx.form ?? 0) >= 10)) {
      g.work.highlight = card.title;
      noteHiMonth(g, card);
    }
    if (success === false && (out.fx.form ?? 0) <= -8) g.work.lowlight = card.title;
  }
  // A keeper's bad afternoons are counted.
  if (
    g.player.position === "GK" &&
    card.kind === "moment" &&
    success === false &&
    (out.fx.form ?? 0) <= -6
  )
    g.work.errors = (g.work.errors ?? 0) + 1;
  let text = out.text;
  if (squared)
    text +=
      " You squared it rather than shot, mind: the goal goes down as a teammate's, the assist as yours, and the dressing room noticed.";
  if (out.fx.agent === "new") text += ` ${newAgent(g, rng)}`;
  else if (out.fx.agent === "family") {
    const c = cousinOf(g);
    g.people.agent = {
      name: c.replace(/^your (\w)/, (_, x: string) => x.toUpperCase()),
      style: "Family Friend",
    };
    text += ` Your agent is now ${c}. Family Friend, in the fullest sense. ${AGENT_BLURB["Family Friend"]}`;
  } else if (out.fx.agent === "super") {
    const old = g.people.agent.name;
    g.people.agent = {
      name: fresh(g, "superagent", ["Jorge", "Mino", "Pini", "Kia"], rng),
      style: "Shark",
    };
    text += ` ${old} found out from the newspaper. Your agent is now ${g.people.agent.name}: one name, like a footballer. ${AGENT_BLURB.Shark}`;
  }
  // A first is only a first once: any penalty a keeper has faced counts.
  if (g.player.position === "GK" && /penalty/i.test(`${card.title} ${card.body} ${out.text}`))
    g.flags["pen_first"] = g.flags["pen_first"] || g.year;
  if (out.fx.then) insertFollow(g, out.fx.then, card, rng);
  else {
    // A small club that wins its cup tie is in the next draw: once a season, the run goes on.
    const on = out.fx.cup ? CUP_NEXT[card.id] : undefined;
    if (on && g.flags["cupRun"] !== g.year) {
      g.flags["cupRun"] = g.year;
      insertFollow(g, on, card, rng);
    }
  }
  let bigMoment = false;
  if (out.fx.jump) {
    const landed = jumpShip(g, card, rng);
    if (landed) text += ` ${landed}`;
  }
  if (out.fx.ddEnd === "done" || out.fx.ddEnd === "hijack") bigMoment = true;
  const bd = g.ballon;
  if (out.fx.ballon && bd) {
    const won = bd.place === 1;
    if (won) {
      g.trophies.push({ year: bd.year, name: "Ballon d'Or" });
      bigMoment = true;
    }
    g.memories.push({
      year: bd.year,
      text: won
        ? "the Ballon d'Or: for one year, the best footballer on earth"
        : `finishing ${bd.place === 2 ? "second" : "third"} in the Ballon d'Or, behind ${bd.winner}, and being very dignified about it`,
      kind: "moment",
      clubId: g.clubId,
      good: true,
    });
  }
  if (g.cardMode === "season" && g.fixtures.length) {
    // The result of the game goes into the season as it was told.
    const nextUp = g.fixtures[Math.min(card.at ?? 0, g.fixtures.length - 1)];
    if (card.id === "po_semi") {
      // The semi-final ends as the words say it did: the score on the night, and full time.
      const sc = scoreIn(out.text);
      const hi = sc ? Math.max(sc[0], sc[1]) : 1;
      const lo = sc ? Math.min(sc[0], sc[1]) : 0;
      const wonIt = success !== false;
      card.score = wonIt ? [hi, lo] : [lo, hi];
      card.ft = "Full time";
      const agg = /(\d)-(\d) on aggregate/.exec(out.text);
      const other = card.opp ?? g.notes["poOpp"] ?? "the other lot";
      g.notes["poSemi"] = wonIt
        ? `beat ${other} ${agg ? `${agg[1]}-${agg[2]} on aggregate` : `${hi}-${lo}`}`
        : `lost ${agg ? `${agg[1]}-${agg[2]} on aggregate` : `${hi}-${lo}`} to ${other}`;
    }
    if (card.act) {
      text += playAct(g, card, success, out.fx, rng);
      if (
        card.act.n === card.act.of &&
        card.score &&
        card.score[0] > card.score[1] &&
        success !== false
      )
        bigMoment = true;
    } else if (card.kind === "moment" && card.fix !== undefined) {
      resolveMoment(g, card, success, out.text, out.fx);
      lastDayJustice(g, card.fix);
    } else if (card.kind === "moment" && card.opp && card.id !== "po_semi") {
      // A cup tie has no league game behind it, but its strip still ends on the score the
      // words gave it, at full time: worked out exactly as a league game's would be.
      if (/shoot-out|penalties/i.test(out.text)) card.ft = "After penalties";
      else {
        const at = g.fixtures.length;
        g.fixtures.push({
          opp: "",
          name: card.opp,
          home: true,
          gf: 0,
          ga: 0,
          mine: 0,
          done: false,
          pos: 0,
          m: 0,
        } as Match);
        resolveMoment(g, { ...card, fix: at }, success, out.text, out.fx);
        const told = g.fixtures.pop();
        if (told) card.score = [told.gf, told.ga];
        card.ft = "Full time";
      }
      if (nextUp) nextUp.note = card.title;
    } else if (card.kind === "moment" && nextUp) nextUp.note = card.title;
    else if (card.kind === "injury" && nextUp && g.work.injury)
      nextUp.note = `Injured: ${g.work.injury}`;
  }
  // What a card that comes round again will be able to say about this time.
  if (card.act) {
    if (card.act.n === card.act.of && card.score)
      noteLastTime(
        g,
        `${card.act.id}_1`,
        card.score[0] === card.score[1] ? null : card.score[0] > card.score[1],
        myClub(g).club.name,
      );
  } else {
    // Won or lost is only ever what the game itself ended as.
    const played = card.fix !== undefined ? g.fixtures[card.fix] : undefined;
    const won =
      card.id === "po_semi"
        ? success !== false
        : /final$/.test(card.id) || card.id === "cup_final_pen"
          ? !!(out.fx.trophy || out.fx.lcup || out.fx.euroWon)
          : played?.done && played.gf !== played.ga
            ? played.gf > played.ga
            : null;
    noteLastTime(g, card.id, won, myClub(g).club.name);
  }
  // One state for the pill, the words and the rewards: a clean sheet needs nothing conceded,
  // and nobody throws confetti over a goal against or a defeat.
  const fixNow = card.fix !== undefined ? g.fixtures[card.fix] : undefined;
  const against = card.act
    ? (card.score?.[1] ?? 0)
    : fixNow?.done
      ? fixNow.ga
      : (() => {
          const sc = scoreIn(out.text);
          return sc
            ? Math.min(sc[0], sc[1])
            : /shoot-out|penalties|extra time/i.test(`${card.title} ${out.text}`)
              ? 1
              : 0;
        })();
  if (g.player.position === "GK" && out.fx.star) {
    const i = deltas.findIndex((d) => d.label === "Clean sheets");
    if (card.act) {
      // A big match is one game: at most one clean sheet, and only at the final whistle.
      g.work.cs -= out.fx.star;
      if (i >= 0) deltas[i] = { label: "Big saves", amount: `+${out.fx.star}`, good: true };
    } else if (against > 0) {
      g.work.cs -= out.fx.star;
      if (i >= 0) deltas[i] = { label: "Big saves", amount: `+${out.fx.star}`, good: true };
    }
  }
  if (g.player.position === "GK" && card.act && card.act.n === card.act.of && against === 0) {
    g.work.cs += 1;
    deltas.push({ label: "Clean sheets", amount: "+1", good: true });
  }
  let post: string | null = out.fx.post ?? null;
  const counts = !card.act || card.act.n === card.act.of;
  if ((card.kind === "moment" || card.kind === "tournament") && success !== null && counts) {
    // Streaks and confidence: it comes off, and then everything comes off.
    g.streak = success ? Math.max(1, g.streak + 1) : Math.min(-1, g.streak - 1);
    // A cold streak is about goals (clean sheets, for a keeper), not only about choices: one
    // that has gone in since the bad run began ends the run.
    if (g.cardMode === "season") {
      const tally = g.player.position === "GK" ? sheetsSoFar(g) : goalsSoFar(g);
      if (success) delete g.flags["coldAt"];
      else if (g.streak === -1) g.flags["coldAt"] = tally;
      else if (tally > (g.flags["coldAt"] ?? tally)) {
        g.streak = -1;
        g.flags["coldAt"] = tally;
      }
    }
    const run = Math.min(4, Math.abs(g.streak));
    const swing = success ? 3 + run : -(4 + run);
    g.meters.confidence = clamp(g.meters.confidence + swing, 0, 100);
    deltas.push({
      label: "Confidence",
      amount: swing > 0 ? `+${swing}` : `${swing}`,
      good: swing > 0,
    });
    if (Math.abs(g.streak) >= 3) {
      const f = success ? 4 : -4;
      g.form = clamp(g.form + f, 0, 100);
      deltas.push({
        label: success ? "On a roll" : "Cold streak",
        amount: success
          ? `${Math.abs(g.streak)} in a row`
          : `${Math.abs(g.streak)} gone wrong, no ${g.player.position === "GK" ? "clean sheet" : "goal"} since`,
        good: success,
      });
    }
    // The big ones are remembered.
    const big = success
      ? !!out.fx.star || !!out.fx.trophy || (out.fx.form ?? 0) >= 10
      : (out.fx.form ?? 0) <= -10;
    const mt = memoryText(g, card.id);
    if (big && mt) {
      const text = fill(mt[success ? 0 : 1], ctxFor(g, rng), rng);
      g.memories.push({
        year: yearOf(g, card),
        text,
        kind: "moment",
        clubId: g.clubId,
        good: success,
      });
      const moments = g.memories.filter((m) => m.kind === "moment");
      if (moments.length > 10) {
        const drop = moments[0];
        g.memories = g.memories.filter((m) => m !== drop);
      }
      if (success) {
        bigMoment = true;
        g.meters.fans = clamp(g.meters.fans + 3, 0, 100);
        g.maxFans = Math.max(g.maxFans, g.meters.fans);
      }
      if (g.followers < followerTarget(g) * 1.1)
        g.followers = Math.round(g.followers * (success ? 1.1 : 1.05));
      post = post ?? momentPost(g, success, card.title, rng);
    }
  }
  if (out.fx.memory) {
    g.memories.push({
      year: g.cardMode === "season" ? yearOf(g, card) : g.year,
      text: out.fx.memory,
      kind: card.curve ? "curveball" : "life",
      clubId: g.clubId,
      good: true,
    });
    const cb = g.curveballs.find((c) => c.id === card.id);
    if (cb && card.curve) cb.label = card.curve;
  }
  if (post) addPost(g, post);
  if (success === false || (fixNow?.done && fixNow.gf < fixNow.ga)) bigMoment = false;
  if (counting && g.cardMode === "season") {
    // A goal with no league game to sit on is counted off the league; one told across several
    // parts moves onto its game when the game is settled. Either way the count moves at once.
    const short = goals0 + (g.work.goals - work0) - goalsSoFar(g);
    if (short !== 0) g.flags["offG"] = Math.max(0, offGoals(g) + short);
  }
  // A clean sheet kept in a game that is not a league fixture (a cup tie, a final) is counted
  // on its own; one kept in a league game is read off that game's score.
  if (g.cardMode === "season" && card.fix === undefined && g.work.cs !== sheets0)
    g.flags["offCs"] = Math.max(0, offSheets(g) + (g.work.cs - sheets0));
  // The counter he can see after a result is banked too: the final total never comes in below it.
  if (g.cardMode === "season") bankGoal(g);
  const newPage = g.pages[g.pages.length - 1]?.id;
  g.outcome = {
    success,
    text,
    deltas: mergeDeltas(trueDeltas(g, deltas, bars0, form0)),
    post,
    ...(bigMoment ? { big: true } : {}),
    ...(newPage && newPage !== lastPage ? { page: newPage } : {}),
  };
  return g;
}

export function next(g0: Game, rng: Rng): Game {
  const g = clone(g0);
  g.outcome = null;
  if (g.cardMode === "season" && januaryDue(g) && openJanuary(g, rng)) return g;
  advance(g, rng);
  planned(g, rng);
  return g;
}

/**
 * The moment the journal keeps for the season: the biggest thing that happened, not the last
 * thing he was asked. A final outranks a hat-trick, a hat-trick a debut or a move, and so on down.
 */
function keepKey(g: Game, weight: number, text: string): void {
  if (weight < (g.flags["keyW"] ?? 0)) return;
  g.flags["keyW"] = weight;
  g.notes["keyPick"] = text;
}

/** A story he is eligible for: its own rule, and no driving himself about before seventeen. */
const okFor = (g: Game, d: CardDef): boolean =>
  (!d.when || d.when(g)) && (g.age >= 17 || !drivesHimself(d));

/** The manager the season's stories have lined up to take over, until the day he does. */
function managerDue(g: Game): (People["manager"] & { club: string }) | null {
  const raw = g.notes["mgrNext"];
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as People["manager"] & { club: string };
    return p && p.name && p.club === g.clubId && !g.parentClubId ? p : null;
  } catch {
    return null;
  }
}

/** The team-mates who have left this club: they are in no story here again. */
export function departed(g: Game): string[] {
  return (g.notes["departed"] ?? "")
    .split("|")
    .filter((x) => x.startsWith(`${g.clubId}:`))
    .map((x) => x.slice(g.clubId.length + 1));
}

const wordRe = (name: string) => new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");

/**
 * What the card now on screen changes about who is at the club. A manager change dealt for
 * mid-season takes effect as its story is reached, not when the season is dealt; a team-mate
 * who is sold is written out of every story still to come. Throws no dice.
 */
function nowShowing(g: Game, seasonOver = false): void {
  const c = g.cards[g.cardIndex];
  const due = managerDue(g);
  if (g.notes["mgrNext"] && (!due || seasonOver || c?.id === "new_manager")) {
    if (due) {
      g.people.manager = { name: due.name, style: due.style, since: due.since };
      g.manager = due.name;
      g.flags["mgrMid"] = g.year;
    }
    delete g.notes["mgrNext"];
  }
  if (seasonOver || !c?.gone || !g.clubId) return;
  const gone = departed(g);
  if (gone.includes(c.gone)) return;
  const all = (g.notes["departed"] ?? "").split("|").filter(Boolean);
  all.push(`${g.clubId}:${c.gone}`);
  g.notes["departed"] = all.slice(-24).join("|");
  // Somebody else is in his place in anything already written for the rest of the season.
  const out = [...gone, c.gone];
  const from = Math.max(0, SURNAMES.indexOf(c.gone));
  let heir = c.gone;
  for (let k = 1; k <= SURNAMES.length && (out.includes(heir) || !safeMate(g, heir)); k++)
    heir = SURNAMES[(from + k * 17) % SURNAMES.length] ?? heir;
  if (heir === c.gone) return;
  const re = wordRe(c.gone);
  const swap = (t: string) => t.replace(re, heir);
  for (let i = g.cardIndex + 1; i < g.cards.length; i++) {
    const x = g.cards[i];
    if (!x) continue;
    x.title = swap(x.title);
    x.body = swap(x.body);
    for (const ch of x.choices) {
      ch.label = swap(ch.label);
      ch.win.text = swap(ch.win.text);
      if (ch.lose) ch.lose.text = swap(ch.lose.text);
    }
  }
}

/** A surname that is nobody else in the story: not a person he knows, not part of a club's name. */
function safeMate(g: Game, name: string): boolean {
  return (
    !JSON.stringify(g.people).includes(name) &&
    !g.player.name.includes(name) &&
    !CLUBS.some((c) => c.name.includes(name))
  );
}

/** On to the next card or, when there are none left, the end of whatever this was. */
function advance(g: Game, rng: Rng): void {
  if (g.cardIndex + 1 < g.cards.length) {
    g.cardIndex += 1;
    if (g.cardMode === "season") {
      playTo(g, g.cards[g.cardIndex]?.at ?? 0, rng);
      checkStakes(g, rng);
      payWeeks(g);
      slump(g, rng);
      nowShowing(g);
      bankGoal(g);
      crowd(g);
      settleMood(g);
    }
    return;
  }
  if (g.cardMode === "season") bankGoal(g);
  if (g.cardMode === "season" && cupFinalStep(g, rng)) {
    bankGoal(g);
    crowd(g);
    return;
  }
  if (g.cardMode === "season") crowd(g);
  if (g.cardMode === "season" && playoffStep(g, rng)) {
    // The last league games were played to find out who is in the play-offs: count them now.
    bankGoal(g);
    return;
  }
  if (g.cardMode === "tournament") finishTournament(g, rng);
  else if (g.cardMode === "deadline") advanceDeadline(g, rng);
  else if (g.cardMode === "ceremony") {
    g.cardMode = "season";
    g.cards = [];
    g.cardIndex = 0;
    summerOrTournament(g, rng);
  } else simulateSeason(g, rng);
}

/**
 * Ordinary weeks wear the shine off good news and take the sting out of bad: Morale drifts back
 * towards the middle between stories, so a lift has to be earned again.
 */
function settleMood(g: Game): void {
  const m = g.meters.morale;
  if (m > 55) g.meters.morale = m - (m - 55) * 0.1;
  else if (m < 42) g.meters.morale = m + (42 - m) * 0.05;
  // Nobody is adored for long on what he did in the autumn.
  const f = g.meters.fans;
  if (f > 76) g.meters.fans = f - (f - 76) * 0.09;
}

/** The most Fan Love can move in one season on the football alone, either way. */
export const CROWD_SWING = 20;
/** What a crowd expects of a position every game, in tenths: a striker is paid to score. */
const CROWD_ASK: Record<string, number> = { ST: 2.8, W: 1.9, AM: 1.7, CM: 1, DM: 0.7, FB: 0.7, CB: 0.7, GK: 1.2 };
/** Tenths of a point of Fan Love for each goal. */
const CROWD_GOAL = 9.5;

/**
 * Fan Love follows the football as it is played: his goals, clean sheets, the results he was on
 * the pitch for and the form he is in, set against what a crowd expects of his position. It
 * only reads games already settled (who played, who scored), counts each once, in tenths, and
 * is capped for the season.
 */
function crowd(g: Game): void {
  if (!g.clubId || !g.fixtures.length) return;
  syncGoals(g);
  const pos = g.player.position;
  const gk = pos === "GK";
  const back = pos === "CB" || pos === "FB" || pos === "DM";
  const ask = CROWD_ASK[pos] ?? 8;
  let i = g.flags["fanAt"] ?? 0;
  let tenths = g.flags["fanTenths"] ?? 0;
  const moved = g.flags["fanMoved"] ?? 0;
  for (; i < g.fixtures.length; i++) {
    const m = g.fixtures[i];
    if (!m?.done || m.app === undefined) break;
    if (!m.app) continue;
    let d = (m.gf > m.ga ? 0.5 : m.gf < m.ga ? -0.6 : 0) - ask;
    if (gk) d += m.ga === 0 ? 2.4 : m.ga >= 3 ? -0.8 : 0.6;
    else d += Math.min(3, m.mine) * CROWD_GOAL + (m.mine >= 3 ? 8 : 0);
    if (back) d += m.ga === 0 ? 1.4 : m.ga >= 3 ? -0.6 : 0;
    d += g.form >= 62 ? 0.2 : g.form <= 42 ? -0.5 : 0;
    // The last few points of adoration are the hardest to come by.
    const at = g.meters.fans + tenths / 10;
    if (d > 0 && at >= 82) d *= at >= 92 ? 0.3 : 0.65;
    tenths += d;
  }
  g.flags["fanAt"] = i;
  const whole = Math.trunc(tenths / 10);
  const step = clamp(whole, -CROWD_SWING - moved, CROWD_SWING - moved);
  g.flags["fanTenths"] = Math.round((tenths - whole * 10) * 100) / 100;
  if (step !== 0) {
    g.flags["fanMoved"] = moved + step;
    g.meters.fans = clamp(g.meters.fans + step, 0, 100);
    g.maxFans = Math.max(g.maxFans, g.meters.fans);
  }
}

/** The main cup final, in the years the club gets there: the only place the cup is won. */
function cupFinalStep(g: Game, rng: Rng): boolean {
  const year = g.year;
  if (g.flags["cupEnd"] === year) return false;
  g.flags["cupEnd"] = year;
  const total = g.fixtures.length;
  if (!g.clubId || total <= 10) return false;
  // A final already told this season (a three-part one, or the shoot-out) is the final.
  if (g.cards.some((c) => c.act?.id === "bm_final" || c.id === "cup_final_pen")) {
    g.flags["cupFinal"] = year;
    return false;
  }
  if (g.work.cupWon) return false;
  const ci = myClub(g);
  const L = ci.league;
  playTo(g, total, rng);
  const place = g.fixtures[total - 1]?.pos ?? 0;
  if (honourUnit(g.seed, year, 43) >= cupFinalChance(L, ci.tier, place, g.work.cup)) return false;
  // Dice of its own, so the rest of the career's rolls are what they would have been.
  const own = seeded(((g.seed >>> 0) + year * 521 + 29) >>> 0);
  const fc = buildCard(
    cupFinal(L.cup),
    g,
    "moment",
    `${monthName(g, 9)} · ${L.cup} final`,
    own,
    L.base,
  );
  fc.at = total;
  fc.minute = 75;
  fc.score = [0, 0];
  fc.opp = cupSide(g, false);
  g.seen[fc.id] = (g.seen[fc.id] ?? 0) + 1;
  g.flags["cupFinal"] = year;
  g.cards.push(fc);
  g.cardIndex += 1;
  g.outcome = null;
  return true;
}

/** Wages reach the bank as the season is played, not in one lump in May. */
function payWeeks(g: Game): void {
  const total = g.fixtures.length;
  if (!total) return;
  const played = g.fixtures.filter((m) => m.done).length;
  const due = Math.round(((g.wage * 52 * KEEP) / total) * played * 0.9);
  const paid = g.flags["paid"] ?? 0;
  if (due > paid) {
    g.savings += due - paid;
    g.flags["paid"] = due;
  }
}

/**
 * A last-day decider decides: win it and the table gives what the story promised, lose it and
 * it does not. Without this a "win that makes the play-offs" could still leave him seventh.
 */
function lastDayJustice(g: Game, fix: number): void {
  const [year, at, kind] = (g.notes["stake"] ?? "").split(":");
  const m = g.fixtures[fix];
  if (!m || !m.done || Number(year) !== g.year || Number(at) !== fix) return;
  if (fix !== g.fixtures.length - 1) return;
  delete g.notes["stake"];
  const L = myClub(g).league;
  const safe = L.size - L.downN - L.rpo;
  // The last place that still gets the prize, for each thing a game can be for.
  const line =
    kind === "title"
      ? 1
      : kind === "up"
        ? L.autoUp
        : kind === "playoff"
          ? L.autoUp + L.po
          : kind === "europe"
            ? euroPlaces(g)
            : safe;
  if (line < 1 || line >= L.size) return;
  if (m.gf > m.ga) m.pos = Math.min(m.pos, line);
  else if (m.gf < m.ga) m.pos = Math.max(m.pos, line + 1);
}

/** Stories about what a game decides, and what the table has to say for them to be told. */
/** Stories about a contract in its last year. They only make sense while it is. */
export const EXPIRY_CARDS = ["contract_year", "contract_talks", "standoff", "precontract"];
const STAKE_NEEDS: Record<string, Stake["kind"][]> = {
  sixpointer: ["down"],
  survival_day: ["down"],
  run_in: ["title", "up", "playoff", "europe"],
  bm_decider_1: ["title", "up", "playoff", "europe", "down"],
};
function euroPlaces(g: Game): number {
  const z = EURO_ZONES[myClub(g).league.id];
  return z ? z.places[0] + z.places[1] + z.places[2] : 0;
}
/**
 * The season is dealt in August, so a story about the drop or the run-in is checked against
 * the real table when its game comes round, and swapped for an ordinary one if nothing rides on it.
 */
function checkStakes(g: Game, rng: Rng): void {
  const card = g.cards[g.cardIndex];
  if (!card) return;
  // Two stories cannot be told about one game.
  if (card.kind === "moment" && !card.act && card.fix !== undefined && g.fixtures[card.fix]?.done)
    delete card.fix;
  // A big match is told in three parts and is only over when the third is.
  const bf = card.act && card.fix !== undefined ? g.fixtures[card.fix] : undefined;
  if (bf?.done) bf.done = false;
  const needs = STAKE_NEEDS[card.id];
  // A deal signed since the season was dealt: nobody talks about a contract that is not running out.
  const stale = EXPIRY_CARDS.includes(card.id) && g.contractYears > 1;
  if (!needs && !stale) return;
  if (stale && card.kind !== "moment") {
    const have = new Set(g.cards.map((c) => c.id));
    const pool = EVENTS.filter(
      (d) =>
        !have.has(d.id) &&
        !tooSoon(g, d.id) &&
        !EXPIRY_CARDS.includes(d.id) &&
        !d.summer &&
        !(g.age < 18 && ADULT.includes(d.id)) &&
        (!d.pos || d.pos.includes(g.player.position)) &&
        okFor(g, d),
    ).sort((x, y) => (g.seen[x.id] ?? 0) - (g.seen[y.id] ?? 0));
    const fresh0 = pool.filter((d) => (g.seen[d.id] ?? 0) === (g.seen[pool[0]?.id ?? ""] ?? 0));
    const def = fresh0[Math.floor(rng() * 1e6) % Math.max(1, fresh0.length)];
    if (!def) return;
    const swap = buildCard(def, g, "event", card.stage, rng, myClub(g).league.base);
    if (card.at !== undefined) swap.at = card.at;
    g.cards.splice(g.cardIndex, 1, swap);
    g.seen[def.id] = (g.seen[def.id] ?? 0) + 1;
    return;
  }
  const at = card.fix ?? Math.min(card.at ?? 0, g.fixtures.length - 1);
  const stake = needs ? stakeAt(g, at, euroPlaces(g)) : null;
  if (needs && stake && needs.includes(stake.kind)) {
    card.body = card.body.replace(STAKE_LATER, stake.text);
    // What the game is for is remembered, so the final table can keep the story's promise.
    if (card.fix !== undefined) g.notes["stake"] = `${g.year}:${card.fix}:${stake.kind}`;
    return;
  }
  const used = new Set(g.cards.map((c) => c.id));
  const gk = g.player.position === "GK";
  const pool = [...MOMENTS, ...(gk ? GK_MOMENTS : [])].filter(
    (d) =>
      !used.has(d.id) &&
      !tooSoon(g, d.id) &&
      !STAKE_NEEDS[d.id] &&
      !EXPIRY_CARDS.includes(d.id) &&
      !FIRST_GAMES.includes(d.id) &&
      !["debut", "cup_final_pen", "cup_giant", "cup_banana", "fa_qualifier", "fa_trophy"].includes(
        d.id,
      ) &&
      (!d.pos || d.pos.includes(g.player.position)) &&
      !(gk && GK_SKIP.includes(d.id)) &&
      okFor(g, d),
  );
  const last = card.act || card.id === "survival_day";
  const def =
    (last ? pool.find((d) => d.id === "final_day") : undefined) ??
    pool.filter((d) => MOMENT_FIX[d.id] === undefined || MOMENT_FIX[d.id] === "any")[
      Math.floor(rng() * 1e6) % Math.max(1, pool.length)
    ] ??
    pool[0];
  if (!def) {
    card.body = card.body.replace(STAKE_LATER, "finish a place higher than last year");
    return;
  }
  const swap = buildCard(def, g, "moment", card.stage, rng, myClub(g).league.base);
  if (card.at !== undefined) swap.at = card.at;
  swap.minute = minuteIn(swap.body) ?? MOMENT_MIN[def.id] ?? 70;
  swap.score = stateIn(`${swap.title}. ${swap.body}`) ?? [0, 0];
  if (card.fix !== undefined) swap.fix = card.fix;
  let n = 1;
  if (card.act) while (g.cards[g.cardIndex + n]?.act?.id === card.act.id) n++;
  g.cards.splice(g.cardIndex, n, swap);
  g.seen[def.id] = (g.seen[def.id] ?? 0) + 1;
}

/** The other side in the play-offs: a real club from the division, a different one each round. */
function playoffOpp(g: Game, round: number): string {
  const L = myClub(g).league;
  const names = [
    ...CLUBS.filter((c) => c.id !== g.clubId && clubInfo(g.clubMeta, c.id).league.id === L.id).map(
      (c) => c.name,
    ),
    ...(FILLERS[L.id] ?? []),
  ].filter((n, i, a) => a.indexOf(n) === i);
  if (!names.length) return "the side that finished above them";
  return names[(g.year * 7 + g.seasonNo * 3 + round * 5 + g.clubId.length) % names.length] ?? "";
}

/**
 * A finish in the play-off places is played, not reported: the semi-final as one decision and,
 * for the winners, the final in three parts. Returns true when there are cards still to play.
 */
function playoffStep(g: Game, rng: Rng): boolean {
  if (!g.clubId || !g.fixtures.length) return false;
  const L = myClub(g).league;
  const year = g.year;
  const total = g.fixtures.length;
  const add = (cards: Card[]) => {
    g.cards.push(...cards);
    g.cardIndex += 1;
    g.outcome = null;
  };
  const dress = (c: Card, opp: string, place: number) => {
    const sub = (t: string) =>
      t
        .replaceAll("{poOpp}", opp)
        .replaceAll("{poUp}", L.up ? inLeague(getLeague(L.up).name) : "the division above")
        .replaceAll("{poPlace}", ordinal(place))
        // Only the one that leads to the top division is worth what they say it is.
        .replaceAll(
          "{poRich}",
          L.up && getLeague(L.up).name === "Premier League"
            ? "They call it the richest game in football, usually while you are trying to tie your boots."
            : "Nobody has ever called it the richest game in football. Nobody in this tunnel is thinking about money.",
        );
    c.body = sub(c.body);
    for (const ch of c.choices) {
      ch.win.text = sub(ch.win.text);
      if (ch.lose) ch.lose.text = sub(ch.lose.text);
    }
    c.at = total;
    c.opp = opp;
    c.minute = 0;
    c.score = [0, 0];
    return c;
  };
  const final = () => {
    const big = BIG_MATCHES.find((b) => b.id === "bm_playoff");
    if (!big) return false;
    const opp = playoffOpp(g, 2);
    g.flags["po_final"] = year;
    g.notes["poOpp"] = opp;
    g.flags["bmStars"] = 0;
    add(
      big.acts.map((d, i) => {
        const c = dress(
          buildCard(d, g, "moment", `${monthName(g, 9)} · ${L.name} play-off final`, rng, L.base),
          opp,
          g.flags["po_place"] ?? 0,
        );
        c.act = { n: i + 1, of: big.acts.length, id: big.id };
        c.minute = minuteIn(c.body) ?? [12, 45, 80][i] ?? 80;
        c.score = [0, 0];
        return c;
      }),
    );
    return true;
  };
  if (g.flags["po"] === year) {
    if (g.flags["po_final"] === year) return false;
    return g.flags["po_semi"] === year ? final() : false;
  }
  if (!L.up || L.po <= 0) return false;
  playTo(g, total, rng);
  const place = g.fixtures[total - 1]?.pos ?? 0;
  if (place <= L.autoUp || place > L.autoUp + L.po) return false;
  g.flags["po"] = year;
  g.flags["po_place"] = place;
  delete g.notes["poSemi"];
  delete g.notes["poFinal"];
  delete g.flags["po_semi"];
  delete g.flags["po_won"];
  delete g.flags["po_final"];
  // A single play-off place goes straight to the deciding match.
  if (L.po < 2) return final();
  const opp = playoffOpp(g, 1);
  g.notes["poOpp"] = opp;
  add([
    dress(
      buildCard(
        PLAYOFF_SEMI,
        g,
        "moment",
        `${monthName(g, 9)} · ${L.name} play-off semi-final`,
        rng,
        L.base,
      ),
      opp,
      place,
    ),
  ]);
  return true;
}

/**
 * Results matter: six defeats in eight and something gives. The manager is sacked, or - if
 * the player is a regular who is part of the problem - he is the one left out.
 */
function slump(g: Game, rng: Rng): void {
  if (g.flags["slump"] === g.year || !g.clubId || g.parentClubId) return;
  const lost = recentLosses(g);
  if (lost < 6) return;
  const next = g.cards[g.cardIndex];
  // Never in the middle of a match told in parts.
  if (next?.act && next.act.n > 1) return;
  g.flags["slump"] = g.year;
  const regular = ROLE_RANK[g.role] >= 2;
  const newish = (g.people.manager.since ?? g.year) >= g.year;
  const dropped = regular && (newish || g.form < 46 || rng() < 0.35);
  const def = SLUMP_CARDS.find((d) => d.id === (dropped ? "slump_dropped" : "slump_sack"));
  if (!def) return;
  const oldMgr = g.manager;
  const played = g.fixtures.filter((m) => m.done).length;
  if (!dropped) {
    // A change that was coming later in the season has come early: one new man, not two.
    const due = managerDue(g);
    if (g.notes["mgrNext"]) {
      const i = g.cards.findIndex((c, k) => k >= g.cardIndex && c.id === "new_manager");
      if (i >= 0) g.cards.splice(i, 1);
      delete g.notes["mgrNext"];
    }
    // He started when he started: an April appointment is dated by April's year.
    setManager(g, rng, yearAt(g, Math.max(0, played - 1)), true);
    // Nothing written for the rest of the season still has the old man in it.
    handOver(g, oldMgr);
    if (due) handOver(g, due.name);
    g.flags["mgrMid"] = g.year;
    g.meters.trust = clamp(48 + (g.form - 50) / 5, 30, 62);
  } else g.meters.trust = clamp(g.meters.trust - 8, 0, 100);
  const month = monthName(g, g.fixtures[Math.max(0, played - 1)]?.m ?? 0);
  const card = buildCard(
    def,
    g,
    "event",
    `${dropped ? "Dropped" : `${oldMgr || "Manager"} sacked`} · ${month}`,
    rng,
    myClub(g).league.base,
  );
  const words = ["no", "one", "two", "three", "four", "five", "Six", "Seven", "Eight"];
  card.body = card.body
    .replace("{slumpL}", words[lost] ?? "Six")
    .replace("{sackedMgr}", oldMgr || "The manager");
  if (!dropped) {
    const nm = g.people.manager;
    card.body += ` ${nm.name} is a ${nm.style}. ${mgrBlurb(nm.style)}`;
  }
  card.at = played;
  g.seen[def.id] = (g.seen[def.id] ?? 0) + 1;
  g.cards.splice(g.cardIndex, 0, card);
}

/* ------------------------------------------------------------------ season */

const ROLE_SHARE: Record<Role, number> = { Star: 0.93, Starter: 0.82, Rotation: 0.48, Bench: 0.16 };
const GOAL_RATE: Record<string, number> = {
  ST: 0.42,
  W: 0.24,
  AM: 0.22,
  CM: 0.1,
  DM: 0.04,
  FB: 0.04,
  CB: 0.05,
  GK: 0,
};
const ASSIST_RATE: Record<string, number> = {
  ST: 0.13,
  W: 0.25,
  AM: 0.3,
  CM: 0.18,
  DM: 0.07,
  FB: 0.13,
  CB: 0.02,
  GK: 0.005,
};

const inLeague = (name: string) =>
  /^(League|La Liga|Liga|Ligue|Serie|MLS|Segunda|Primera)/.test(name) ? name : `the ${name}`;
const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? "th");
};

const GROW_WHY = {
  high: [
    "playing every week",
    "a full season of first-team football",
    "ninety minutes most Saturdays",
  ],
  mid: ["minutes here and there", "starts when somebody else was injured"],
  low: ["training-ground work, mostly", "reserve games and extra sessions"],
};

/** A season's growth and decline, with the reasons. Growth is slow, and has to be played for. */
function develop(
  g: Game,
  share: number,
  ci: ClubInfo,
  rating: number,
  rng: Rng,
): { changes: AttrChange[]; note: string } {
  const defs = attrDefs(g.player.position);
  const before = [...g.attrs];
  // Goalkeepers ripen late: the best years between the posts come around thirty.
  const gkLate = g.player.position === "GK" ? 3 : 0;
  const ovr = overall(g);
  const a = g.age - (g.player.background === "Late Developer" ? 2 : 0) - gkLate;
  // The gifted learn faster as well as further.
  const talent = clamp(0.8 + (g.potential - 66) / 45, 0.8, 1.35);
  // Sustained excellence moves the ceiling: a player who keeps doing it is better than the scouts said.
  const elite = share >= 0.6 && rating >= 7.42 && g.age <= 30 + gkLate;
  if (elite) g.potential = Math.min(93, g.potential + clamp((rating - 7.3) * 2, 0.3, 1.2));
  // Winning things and playing for his country is evidence too: a regular in a side that
  // lifts trophies, or an international, is better than the old scouting report said.
  const proven =
    !elite &&
    share >= 0.6 &&
    rating >= 7.0 &&
    g.age <= 30 + gkLate &&
    (g.work.cupWon || (g.fixtures[g.fixtures.length - 1]?.pos ?? 9) === 1 || g.caps >= 30);
  if (proven) g.potential = Math.min(88, g.potential + 0.5);
  const base = a < 28 ? Math.min(2.8, (2.8 * (28 - a)) / 12) * talent : elite ? 0.3 * talent : 0;
  const minutesF =
    0.2 +
    0.9 * share +
    (ci.rating >= ovr + 8 ? 0.1 : 0) +
    (g.player.background === "Non-League Kid" && share > 0.5 ? 0.05 : 0);
  const gap = ovr - ci.league.base;
  const levelF = gap > 12 ? 0.45 : gap > 8 ? 0.65 : gap > 5 ? 0.85 : 1;
  const perfF = rating > 0 ? clamp(1 + (rating - 6.9) * 0.5, 0.6, 1.15) : 0.7;
  // Breakthroughs are earned: a young player who plays most weeks and plays well.
  const breakthrough =
    g.age <= 24 && rating >= 7.45 && share >= 0.6 && (g.flags["breakthrough"] ?? 0) <= g.year - 4;
  if (breakthrough) {
    g.potential += rnd(rng, 1, 2);
    g.flags["breakthrough"] = g.year;
  }
  // And some years nothing happens at all.
  const plateau = !breakthrough && g.age >= 18 && g.age <= 26 && rng() < 0.13;
  const potF = clamp((g.potential - ovr) / 10, elite ? 0.2 : 0.05, 1);
  // A season of real quality is its own education, whatever the birth certificate says.
  const eliteG = elite
    ? clamp((rating - 7.25) * 1.1, 0, 0.5) * (g.age >= 21 && g.age <= 27 ? 1 : 0.5)
    : 0;
  const G =
    base * minutesF * levelF * potF * perfF * (breakthrough ? 1.35 : plateau ? 0.25 : 1) + eliteG;
  const fit = g.meters.fitness;
  const D = (a >= 29 ? Math.min(3.4, 0.4 * (a - 28)) : 0) * (fit < 40 ? 1.5 : fit > 75 ? 0.75 : 1);
  const over = ovr >= g.potential ? 0.4 : 1;
  const ageT = g.age < 24 ? 1 : g.age < 30 ? 0.6 : 0.35;
  const trainCat = TRAINING.find((t) => t.id === g.training)?.cat ?? null;
  // The same kind of summer pays less each year it is repeated; old saves count as a first year.
  const fade = trainCat ? fadeOf(g.flags["trainRun"] ?? 1) : 1;
  const rounded = !!trainCat && g.flags["rounded"] === g.year;
  // Specific work: one attribute takes most of the plan, the rest of its kind a little.
  const focusName = g.flags["focusOn"] === g.year ? (g.notes["focus"] ?? null) : null;
  const focusAt = focusName ? defs.findIndex(([name, cat]) => name === focusName && cat === trainCat) : -1;
  const focusFade = FOCUS_FADE[Math.min(g.flags["focusRun"] ?? 1, FOCUS_FADE.length) - 1] ?? 0.3;
  const half = g.training === "weakfoot" ? 0.5 : 1;
  const rest = (cat: string) => {
    const o = before.filter((_, k) => defs[k]?.[1] !== cat);
    return o.length ? o.reduce((x, y) => x + y, 0) / o.length : 0;
  };
  const comp = defs.map(() => ({ grow: 0, train: 0, mom: 0, dec: 0 }));
  defs.forEach(([, cat], i) => {
    const c = comp[i];
    if (!c) return;
    c.grow = G * rnd(rng, 0.7, 1.3);
    c.dec = -D * (cat === "phys" ? 1.5 : cat === "tech" ? 0.9 : 0.4) * rnd(rng, 0.7, 1.3);
    if (trainCat === cat) {
      // A strength already well ahead of the rest of his game has less left to give.
      const lead = (before[i] ?? 0) - rest(cat);
      c.train = 0.9 * half * ageT * over * fade * clamp(1 - (lead - 5) / 10, 0.25, 1);
      if (focusAt >= 0) c.train *= i === focusAt ? FOCUS_SHARE * focusFade : FOCUS_REST;
    }
    if (rounded) c.train += 0.1 * ageT * over;
  });
  for (const gr of g.work.grow) {
    const idxs = defs.map((d, i) => (d[1] === gr.cat ? i : -1)).filter((i) => i >= 0);
    if (!idxs.length) continue;
    const c = comp[pick(rng, idxs)];
    if (c) c.mom += 0.4 * over;
  }
  g.attrs = g.attrs.map((v, i) => {
    const c = comp[i];
    return c ? clamp(v + c.grow + c.train + c.mom + c.dec, 25, 99) : v;
  });
  // Nobody is the finished article at twenty, however well the year went.
  const early = overallOf(g.attrs) - 79.4;
  if (g.age <= 20 && early > 0)
    g.attrs = g.attrs.map((v, i) => Math.max(Math.min(v, before[i] ?? v), v - early));
  // Nobody becomes a different player in a single year, however well it went.
  const leap = overallOf(g.attrs) - overallOf(before) - 5.5;
  if (leap > 0) g.attrs = g.attrs.map((v, i) => Math.max(Math.min(v, before[i] ?? v), v - leap));
  const why = pick(rng, share >= 0.6 ? GROW_WHY.high : share >= 0.3 ? GROW_WHY.mid : GROW_WHY.low);
  const changes: AttrChange[] = [];
  defs.forEach(([name], i) => {
    const from = Math.round(before[i] ?? 0);
    const to = Math.round(g.attrs[i] ?? 0);
    const c = comp[i];
    if (from === to || !c) return;
    const parts: [number, string][] = [
      [c.grow, why],
      [c.train, focusAt === i ? `your summer's work on ${name}` : "your summer plan"],
      [c.mom, "big-match moments"],
      [
        Math.abs(c.dec),
        fit < 40 ? "age, hurried along by neglected fitness" : "age, which remains undefeated",
      ],
    ];
    const up = to > from;
    const cand = up ? parts.slice(0, 3) : parts.slice(3);
    cand.sort((x, y) => y[0] - x[0]);
    changes.push({ name, from, to, reason: cand[0]?.[1] ?? "" });
  });

  const bits: string[] = [];
  if (a < 28) {
    bits.push(
      share >= 0.6
        ? "You played most weeks, which is where players are made"
        : share >= 0.3
          ? "You played in patches, so you grew in patches"
          : "You barely played, and nobody improves much from the bench",
    );
    if (levelF < 1) bits.push("this league no longer stretches you");
    if (potF < 0.35 && !elite) bits.push("you are close to as good as you are going to get");
    if (elite) bits.push("a season that good raises what people think you can become");
    if (rating > 0 && perfF < 0.88) bits.push("a poor run of form held you back");
    else if (rating >= 7.3) bits.push("playing well made it stick");
  }
  if (proven) bits.push("medals and caps have made people think again about how good you can be");
  let note = bits.length ? `${bits.join("; ")}.` : "";
  if (plateau)
    note = `A flat year. Most players have one or two, and nobody can ever say why. ${note}`;
  if (breakthrough)
    note = `A breakthrough: the game slowed down for you this year, and your ceiling has risen with it. ${note}`;
  if (trainCat && fade < 1)
    note += ` The same summer work for the ${(g.flags["trainRun"] ?? 2) === 2 ? "second" : (g.flags["trainRun"] ?? 2) === 3 ? "third" : "umpteenth"} year running taught you ${fade <= 0.3 ? "very little" : "less than it did"}${(g.flags["strain"] ?? 0) ? ", and your body kept the receipt" : ""}.`;
  if (rounded) note += " Three different summers in a row have rounded your game off nicely.";
  if (a >= 29)
    note += ` At ${g.age} the ${gkLate ? "reflexes" : "legs"} give a little back every year; Fitness slows it down.`;
  return { changes, note: note.trim() };
}

/** How often he is picked, as things stand: the share of games a man in his place plays. */
function shareNow(g: Game): number {
  return (
    Math.min(
      0.97,
      ROLE_SHARE[g.role] * (0.82 + (g.meters.trust / 100) * 0.3) * (0.9 + g.meters.fitness / 1000),
    ) *
    (1 - Math.min(0.9, g.work.missed))
  );
}
/** League games he has played so far this season, at the club he is at now: counted, not reckoned. */
function appsSoFar(g: Game): number {
  if (!g.clubId || !g.fixtures.length) return 0;
  return gamesPlayed(g);
}
/** League games he played this season for a club he has since left in the mid-season window. */
const appsCarried = (g: Game): number =>
  g.flags["janMove"] === g.year ? (g.flags["janApps"] ?? 0) : 0;

/** How the season goal stands today: "3 of 7 clean sheets". Never goes backwards. */
export function goalProgress(
  g: Game,
): { now: string; of: string; done: boolean; label: string } | null {
  const p = goalNow(g);
  if (!p) return null;
  const k = g.goal?.kind;
  const label =
    k === "rival" ? `${p.now}, ${p.of}` : k === "keep" ? `today: ${p.now}` : `${p.now} of ${p.of}`;
  return { ...p, label };
}
function goalNow(g: Game): { now: string; of: string; done: boolean } | null {
  const goal = g.goal;
  if (!goal || !g.clubId) return null;
  const ci = myClub(g);
  const L = ci.league;
  const pos = g.player.position;
  const w = g.work;
  const total = g.fixtures.length;
  const played = g.fixtures.filter((m) => m.done).length;
  const frac = total ? played / total : 0;
  const lvlEdge = overall(g) - L.base;
  let share =
    ROLE_SHARE[g.role] * (0.82 + (g.meters.trust / 100) * 0.3) * (0.9 + g.meters.fitness / 1000);
  share = Math.min(0.97, share) * (1 - Math.min(0.9, w.missed));
  void share;
  void frac;
  // Games he has actually played, not a reckoning of them.
  const apps = appsCarried(g) + gamesPlayed(g);
  const tierAtk = [1.25, 1.1, 1, 0.88][ci.tier - 1] ?? 1;
  const prod = Math.exp(clamp(lvlEdge, -12, 12) / 25) * (0.75 + g.form / 200) * tierAtk;
  const seen = g.flags["goalSeen"] ?? 0;
  const count = (n: number, unit: string) => {
    const now = Math.max(seen, n);
    return { now: `${now}`, of: `${goal.target} ${unit}`, done: now >= goal.target };
  };
  switch (goal.kind) {
    case "apps":
      return count(apps, "appearances");
    case "goals":
      // Read off the games themselves, never worked out a second way.
      return count(goalsSoFar(g), "goals");
    case "assists":
      return count(Math.round(apps * (ASSIST_RATE[pos] ?? 0) * prod) + w.assists, "assists");
    case "cs":
      // Read off the games themselves: a defeat never adds one.
      return count(sheetsSoFar(g), "clean sheets");
    case "fans": {
      const f = Math.round(g.meters.fans);
      return { now: `${f}`, of: `${goal.target} Fan Love`, done: f >= goal.target };
    }
    case "rating": {
      if (!played || apps === 0) return { now: "no games yet", of: "7.30", done: false };
      const r = clamp(
        6.65 + lvlEdge / 14 + (g.form - 50) / 110 + (g.meters.confidence - 50) / 300 + w.rating,
        5.6,
        8.9,
      );
      return { now: r.toFixed(2), of: goal.target.toFixed(2), done: r >= goal.target };
    }
    case "rival": {
      const me = Math.round(overall(g));
      const him = Math.round(g.people.rival.ovr);
      return { now: `you ${me}`, of: `him ${him}`, done: me > him };
    }
    case "keep": {
      const ok = g.role === "Starter" || g.role === "Star";
      return { now: ok ? "a starter" : g.role, of: "today", done: ok };
    }
  }
}

/** How much of his side's scoring is his: the chance that any one of its goals was him. */
const GOAL_K = 0.9;
function goalShare(g: Game): number {
  const pos = g.player.position;
  if (pos === "GK" || !g.clubId) return 0;
  const ci = myClub(g);
  const lvlEdge = overall(g) - ci.league.base;
  const tierAtk = [1.25, 1.1, 1, 0.88][ci.tier - 1] ?? 1;
  const prod = Math.exp(clamp(lvlEdge, -12, 12) / 25) * (0.75 + g.form / 200) * tierAtk;
  return clamp((GOAL_RATE[pos] ?? 0) * prod * GOAL_K, 0, 0.75);
}

/**
 * Settles his part in the league games just played: whether he played, and which goals were
 * his. Every game is settled once, as it is played, so the counter, the dots on the results,
 * the clean sheets and the season's totals are read off the same games and never move later.
 */
function syncGoals(g: Game): void {
  if (!g.clubId || !g.fixtures.length) return;
  markGames(g, shareNow(g), goalShare(g));
  g.flags["goalTo"] = g.fixtures.filter((m) => m.done).length;
}

/** What the counter has shown is banked: the final total never comes in below it. */
function bankGoal(g: Game): void {
  syncGoals(g);
  const k = g.goal?.kind;
  if (k !== "apps" && k !== "goals" && k !== "assists" && k !== "cs") return;
  const p = goalProgress(g);
  if (p) g.flags["goalSeen"] = Math.max(g.flags["goalSeen"] ?? 0, Number(p.now) || 0);
}

function simulateSeason(g: Game, rng: Rng) {
  nowShowing(g, true);
  const ci = myClub(g);
  const L = ci.league;
  const pos = g.player.position;
  const w = g.work;
  const ovr0 = overall(g);
  const roleFrom = g.role;
  const season = seasonLabel(g.year);
  const valueFrom = marketValue(g);
  if (!g.fixtures.length) makeFixtures(g, rng);
  const seenTo = g.fixtures.filter((m) => m.done).length;
  playTo(g, g.fixtures.length, rng);
  // The last games are settled like every other: as they are played.
  syncGoals(g);
  // Hat-tricks are counted and named: the best of them is the best day of the year.
  const hats =
    g.player.position === "GK" ? [] : g.fixtures.filter((m) => m.done && m.app && m.mine >= 3);
  const hatBest = [...hats].sort(
    (a, b) =>
      Number(b.gf > b.ga) - Number(a.gf > a.ga) ||
      b.mine - a.mine ||
      Math.abs(a.gf - a.ga) - Math.abs(b.gf - b.ga),
  )[0];
  const hatLine = hatBest
    ? `${hatBest.mine >= 4 ? `${hatBest.mine} goals` : "a hat-trick"} in the ${hatBest.gf}-${hatBest.ga} ${
        hatBest.gf > hatBest.ga ? "win" : hatBest.gf < hatBest.ga ? "defeat" : "draw"
      } ${hatBest.home ? "at home to" : "away at"} ${oppName(hatBest)}`
    : null;
  if (hatBest && hatLine) {
    g.memories.push({
      year: yearAt(g, g.fixtures.indexOf(hatBest)),
      text: hatLine,
      kind: "moment",
      clubId: g.clubId,
      good: true,
    });
    keepKey(g, 55, `${hatLine.replace(/^a /, "A ")}, and the match ball`);
  }
  const wageNow = g.wage;
  // The report compares with the wage he started the season on.
  const wageFrom = g.flags["wage0"] || g.wage;
  // Wages have been arriving all year, so the year's change is counted from the season's first day.
  const savingsFrom = g.flags["sav0"] ?? Math.max(0, g.savings - (g.flags["paid"] ?? 0));
  const followersFrom = g.followers;

  let share =
    ROLE_SHARE[g.role] * (0.82 + (g.meters.trust / 100) * 0.3) * (0.9 + g.meters.fitness / 1000);
  share = Math.min(0.97, share) * (1 - Math.min(0.9, w.missed));
  const eu = euroNow(g);
  const games =
    L.games +
    rint(rng, 3, 7) +
    Math.min(4, w.cup * 2) +
    (eu ? (EURO_GAMES[clamp(eu.reach, 0, 5)] ?? 0) + (eu.qual ? 4 : 0) : 0);
  const banked = g.flags["goalSeen"] ?? 0;
  const bank = (kind: string, n: number) => (g.goal?.kind === kind ? Math.max(n, banked) : n);
  // League games are the ones he was marked as playing; the cups are reckoned on top.
  const lateFrac =
    g.flags["late"] === g.year ? 1 - (g.flags["janK"] ?? 0) / Math.max(1, g.fixtures.length) : 1;
  const apps = bank(
    "apps",
    Math.max(
      share > 0.05 ? 1 : 0,
      appsCarried(g) + gamesPlayed(g) + Math.round((games - L.games) * share * lateFrac),
    ),
  );
  const lvlEdge = ovr0 - L.base;
  const rating0 =
    apps === 0
      ? 0
      : Math.round(
          clamp(
            6.65 +
              lvlEdge / 14 +
              (g.form - 50) / 110 +
              (g.meters.confidence - 50) / 300 +
              w.rating +
              rnd(rng, -0.15, 0.15),
            5.6,
            8.9,
          ) * 100,
        ) / 100;
  const tierAtk = [1.25, 1.1, 1, 0.88][ci.tier - 1] ?? 1;
  const prod = Math.exp(clamp(lvlEdge, -12, 12) / 25) * (0.75 + g.form / 200) * tierAtk;
  // His goals are the ones on the games, and in the cups, already counted: nothing is added now.
  const goals = pos === "GK" ? w.goals : goalsSoFar(g);
  const assists = bank(
    "assists",
    Math.round(apps * (ASSIST_RATE[pos] ?? 0) * prod * rnd(rng, 0.8, 1.2)) + w.assists,
  );
  // Goals and assists count: a striker who scores a lot has had a good season, whatever else.
  const expOut = apps * ((GOAL_RATE[pos] ?? 0) + 0.6 * (ASSIST_RATE[pos] ?? 0));
  const adj =
    apps >= 8 && expOut >= 3 ? clamp(((goals + 0.6 * assists) / expOut - 1) * 0.3, -0.12, 0.35) : 0;
  const rating = rating0 === 0 ? 0 : Math.round(clamp(rating0 + adj, 5.6, 8.9) * 100) / 100;
  const keepsSheets = pos === "GK" || pos === "CB" || pos === "FB";
  // Clean sheets are games he played in that ended with nothing conceded: counted, never reckoned.
  const cs = keepsSheets ? Math.min(apps, sheetsSoFar(g)) : null;

  // League finish
  const n = L.size;
  // The table position comes from the results, so the games and the finish always agree.
  const place = g.fixtures[g.fixtures.length - 1]?.pos ?? Math.ceil(n / 2);
  const finishNotes: string[] = [];
  const trophies: string[] = [];
  const medal = apps >= 5;
  let finish = `${ordinal(place)} in ${inLeague(L.name)}`;
  let leagueMove: "up" | "down" | null = null;
  const clubName = ci.club.name;
  if (place === 1) {
    finish = `Champions of ${inLeague(L.name)}`;
    if (medal) trophies.push(`${L.name} title`);
  }
  if (L.up) {
    if (place <= L.autoUp) {
      leagueMove = "up";
      finishNotes.push(
        `Promoted to ${inLeague(getLeague(L.up).name)}. The open-top bus has been booked, and it's raining.`,
      );
    } else if (place <= L.autoUp + L.po) {
      // Higher seeds get no favours: that is the point of play-offs, and the cruelty.
      const playedPo = g.flags["po"] === g.year;
      const poOpp = g.notes["poOpp"] ?? "the other lot";
      // What actually happened in the play-offs, round by round.
      const semiNote = g.notes["poSemi"];
      const finalNote = g.notes["poFinal"];
      const rounds = [
        semiNote ? `Semi-final: ${semiNote}.` : "",
        finalNote ? `Final: ${finalNote}.` : "",
      ]
        .filter(Boolean)
        .join(" ");
      if (playedPo ? g.flags["po_won"] === g.year : rng() < (L.po === 1 ? 0.4 : 1 / L.po)) {
        leagueMove = "up";
        finish = `${ordinal(place)} in ${inLeague(L.name)}, promoted through the play-offs`;
        finishNotes.push(
          `${ordinal(place)}, and promoted through the play-offs to ${inLeague(getLeague(L.up).name)}, by the skin of everyone's teeth.${rounds ? ` ${rounds}` : ""}`,
        );
      } else if (playedPo && rounds)
        finishNotes.push(
          `${ordinal(place)} meant the play-offs. ${rounds} ${clubName} go again next year.`,
        );
      else if (playedPo)
        finishNotes.push(
          g.flags["po_final"] === g.year
            ? `${ordinal(place)} meant the play-offs, and the play-offs meant a final lost to ${poOpp}. ${clubName} go again next year.`
            : `${ordinal(place)} meant the play-offs, and the play-offs meant a semi-final lost to ${poOpp} over two legs. ${clubName} go again next year.`,
        );
      else
        finishNotes.push(
          `${ordinal(place)} meant the play-offs, and the play-offs meant ${pick(rng, ["a semi-final defeat on penalties", "a final lost to a goal in the 89th minute", "two legs, one bad night and a long drive home"])}. ${clubName} go again next year.`,
        );
    }
  }
  const downTo = dropLeague(ci.club, L);
  const inDrop = L.downN > 0 && place > n - L.downN;
  const inRpo = !inDrop && L.rpo > 0 && place > n - L.downN - L.rpo;
  if (inDrop || (inRpo && rng() < 0.35)) {
    if (downTo) {
      leagueMove = "down";
      finishNotes.push(
        `Relegated to ${inLeague(getLeague(downTo).name)}${inRpo ? ", through a relegation play-off lost over two grim legs" : ""}. ${fresh(
          g,
          "rel:note",
          [
            "The chairman's statement uses the word 'rebuild' four times.",
            "The club's statement thanks the supporters for their patience, which is brave of it.",
            "The season-ticket renewal letter goes out the same week, with the price unchanged and the word 'journey' in it.",
            "The manager's programme notes for the last home game were written before it was certain, and it shows.",
            "The groundsman says the pitch, at least, has never looked better.",
            "The local paper prints the final table upside down, as a kindness.",
          ],
          rng,
        )}`,
      );
    } else
      finishNotes.push(
        `${ordinal(place)} is a relegation place. Then a club above failed its licence, the divisions were shuffled over the summer and ${clubName} were reprieved. Nobody is boasting about it.`,
      );
  } else if (inRpo) {
    finishNotes.push(
      `${ordinal(place)} meant a relegation play-off, which ${clubName} survived. Nobody enjoyed it, including the winners.`,
    );
  }
  // The cup is won in a final he played in, and only there: no trophy turns up from a dice
  // roll in the report. (A season dealt before finals were always played keeps its old roll.)
  const cupRoll = rng();
  const finalsPlayed = g.flags["cupEnd"] === g.year;
  let cupWin = false;
  if (
    w.cupWon ||
    (!finalsPlayed && cupRoll < cupFinalChance(L, ci.tier, place, w.cup) / CUP_FINAL_REACH)
  ) {
    cupWin = true;
    if (medal) trophies.push(L.cup);
    finishNotes.push(
      `${ci.club.name} won the ${L.cup}.${medal ? "" : " You didn't play enough to get a medal, but you were in the photo."}`,
    );
  } else if (g.flags["cupFinal"] === g.year)
    finishNotes.push(
      `${ci.club.name} lost the ${L.cup} final. The open-top bus was booked, and then quietly un-booked.`,
    );
  // The league cup: won in the final he played in, and only there.
  const lcName = leagueCupOf(L);
  if (lcName && g.flags["lcupFinal"] === g.year) {
    if (w.lcupWon) {
      if (medal) trophies.push(lcName);
      finishNotes.push(
        `${ci.club.name} won the ${lcName}.${medal ? "" : " You didn't play enough to get a medal, but you were in the photo."}`,
      );
    } else finishNotes.push(`${ci.club.name} lost the ${lcName} final. Nobody kept the programme.`);
  }
  // This season's continental run, and the place earned for next season.
  let holder = null;
  if (eu) {
    const run = settleEuro(g, eu, medal, rng);
    finishNotes.push(run.note);
    if (run.won) {
      if (medal) trophies.push(eu.name);
      holder = eu;
    }
  }
  const ticket = qualifies(L, place, cupWin, holder);
  if (ticket) finishNotes.push(ticketNote(ticket, ci.club.name));
  g.euro = ticketFor(g, ticket, g.year + 1, L);
  if (g.deduction > 0) {
    const stood = g.flags["stood"] === g.year;
    const club = ci.club.name;
    if (leagueMove === "down") {
      finishNotes.push(
        `The ${g.deduction}-point deduction did for ${club} in the end. They would have had a chance without it.`,
      );
      if (stood) {
        g.legacyPts += 1;
        g.memories.push({
          year: g.year + 1,
          text: `Went down with ${club} rather than leave them to it.`,
          kind: "life",
          clubId: g.clubId,
          good: true,
        });
      }
    } else if (place === n) {
      finishNotes.push(
        `Starting ${g.deduction} points behind everybody else, ${club} never got off the bottom. They are still a football club, which at the start was not certain.`,
      );
      if (stood) g.legacyPts += 1;
    } else {
      finishNotes.push(
        `${club} finished ${ordinal(place)} having started the season ${g.deduction} points behind everybody else. Somebody has framed the final table.`,
      );
      if (stood) {
        g.legacyPts += 2;
        g.meters.fans = clamp(g.meters.fans + 10, 0, 100);
        g.memories.push({
          year: g.year + 1,
          text: `the season ${club} stayed up from minus ${g.deduction}`,
          kind: "moment",
          clubId: g.clubId,
          good: true,
        });
      }
    }
  }
  for (const t of trophies) g.trophies.push({ year: g.year + 1, name: t });
  // More than one in a season has a name, and the name goes in the book.
  const honour = seasonHonour(trophies);
  if (honour) {
    finishNotes.push(
      `That is the ${honour.name}: ${trophies.join(", ")}, all in one season. ${honour.n >= 3 ? "The kit man has asked for a bigger van." : "The trophy cabinet has been measured, and found wanting."}`,
    );
    g.memories.push({
      year: g.year + 1,
      text: `the ${honour.name} with ${ci.club.name}`,
      kind: "moment",
      clubId: g.clubId,
      good: true,
    });
  }
  if (leagueMove === "up" && L.up) g.clubMeta[g.clubId] = { league: L.up, tier: 4 };
  if (leagueMove === "down" && downTo)
    g.clubMeta[g.clubId] = { league: downTo, tier: Math.max(1, ci.tier - 2) };

  // Development
  const dev = develop(g, share, ci, rating, rng);
  const attrChanges = dev.changes;
  const ovr1 = overall(g);
  g.peakOvr = Math.max(g.peakOvr, ovr1);

  // Meters drift
  // A season costs fitness, and more with age, but one sensible summer can win it back.
  const fit0 = g.meters.fitness;
  const cost = 3 + Math.max(0, g.age - 30) * 0.6 + share * 3;
  g.meters.fitness = clamp(g.meters.fitness - cost, 0, 100);
  // A body left alone finds its own level over a summer: lower with every year past thirty.
  const level = clamp(68 - Math.max(0, g.age - 30) * 2.5 - g.prone * 4, 40, 68);
  if (g.meters.fitness < level) g.meters.fitness += (level - g.meters.fitness) * 0.45;
  if (g.meters.fitness < 58) {
    const why = [
      `${Math.round(share * 100)}% of the minutes`,
      ...(g.age > 30 ? [`being ${g.age}`] : []),
      ...(g.work.injury ? [`${g.work.injury}`] : []),
      ...(g.prone > 0 ? ["an old injury that never quite went away"] : []),
    ];
    dev.note =
      `${dev.note} Fitness is ${Math.round(g.meters.fitness)}${fit0 > g.meters.fitness ? `, down from ${Math.round(fit0)}` : ""}: ${why.join(", ")}. It costs you minutes and hurries the decline. 'Rest and recovery' as the summer plan wins most of it back.`.trim();
  }
  if (rating > 0) g.meters.trust = clamp(g.meters.trust + (rating - 6.8) * 12, 0, 100);
  if (rating > 0)
    g.meters.fans = clamp(
      // The season's results moved it as they happened; the report adds the verdict on the year.
      g.meters.fans + (rating - 6.8) * 5 + trophies.length * 4 + (leagueMove === "up" ? 5 : 0),
      0,
      100,
    );
  g.meters.media = clamp(
    g.meters.media + (rating - 6.8) * 6 + (L.base - 62) / 6 + trophies.length * 4,
    0,
    100,
  );
  // Morale settles to what the year deserved: a good one lifts it, a flat or wasted one does not.
  const moraleTo = clamp(
    52 +
      (rating > 0 ? (rating - 6.8) * 22 : -6) +
      trophies.length * 5 +
      (share < 0.3 ? -10 : 2) +
      (leagueMove === "up" ? 8 : leagueMove === "down" ? -10 : 0),
    20,
    92,
  );
  g.meters.morale = clamp(g.meters.morale + (moraleTo - g.meters.morale) * 0.45, 0, 100);
  g.maxFans = Math.max(g.maxFans, g.meters.fans);
  // Confidence follows the football: a good year lifts it, a year on the bench drains it.
  const confTarget =
    rating > 0
      ? clamp(50 + (rating - 6.8) * 42 + (share < 0.3 ? -8 : 0) + trophies.length * 4, 12, 94)
      : 34;
  g.meters.confidence = clamp(
    g.meters.confidence + (confTarget - g.meters.confidence) * 0.5,
    0,
    100,
  );
  const around = seasonPeople(g, { rating, share, place, n, leagueMove, trophies }, rng);
  if (trophies.length)
    addPost(g, `${handleOf(g)}: a photo of a medal on a hotel pillow, captioned '${trophies[0]}.'`);
  // Adoration fades a little every summer; it has to be earned again.
  for (const k of ["fans", "media", "morale", "trust"] as const) {
    const v = g.meters[k];
    const top = k === "fans" ? 72 : 84;
    if (v > top) g.meters[k] = Math.round(top + (v - top) * (k === "fans" ? 0.7 : 0.55));
  }
  const c = L.country;
  if (!isHome(g, c)) g.settled[c] = clamp((g.settled[c] ?? 30) + 10, 0, 100);

  // Role and wage
  let wageNote: string | null =
    wageNow < wageFrom
      ? "Your wage is down on last summer: that was agreed during the season, and is no verdict on the football."
      : wageNow > wageFrom
        ? "Your wage went up during the season, as agreed at the time."
        : null;
  let roleNote: string | null = null;
  const after = myClub(g);
  let roleTo = g.role;
  if (!g.parentClubId) {
    roleTo = roleFor(
      ovr1 - after.rating + (g.meters.trust - 50) / 10 + (rating > 0 ? (rating - 6.8) * 3 : -2),
    );
    if (ROLE_RANK[roleTo] < ROLE_RANK[roleFrom]) {
      // A man who has just had a good season does not lose his place for it.
      const earned =
        share >= 0.5 && (rating >= 7 || (pos !== "GK" && goals + assists >= 10 && rating >= 6.8));
      if (earned) roleTo = roleFrom;
      else
        roleNote =
          leagueMove === "up"
            ? `Role: ${roleTo}. The club has signed players for the higher division, and two of them play where you do.`
            : rating > 0 && rating < 6.7
              ? `Role: ${roleTo}. ${aRating(rating).replace(/^an? /, "A ")} average is why; ${g.manager} was polite about it.`
              : g.age >= 31
                ? `Role: ${roleTo}. Nothing personal: ${g.manager} wants younger legs for the long run of games.`
                : `Role: ${roleTo}. ${g.manager} trusts somebody else a little more at the moment, and has said so.`;
    }
    if (leagueMove === "up") {
      g.wage = roundMoney(g.wage * 1.4);
      wageNote = "Promotion clause triggered. Your agent has sent a thumbs-up emoji.";
    } else if (leagueMove === "down") {
      g.wage = roundMoney(g.wage * 0.75);
      wageNote = fresh(
        g,
        "rel:wage",
        [
          "Relegation clause triggered, which your agent once described as 'standard'.",
          "Relegation clause triggered. It was on page eleven, where nobody had looked.",
          "The relegation clause has done what it was written to do. Your agent has not rung.",
          "Down a division, down a quarter of the wage: the one part of the contract the club read carefully.",
        ],
        // Its own dice, so that the wording never changes how the season itself falls.
        seeded(g.seed + g.year * 7),
      );
    }
    // A relegated club improves nobody's terms: a rise after going down needs a new contract.
    if (leagueMove !== "down" && ROLE_RANK[roleTo] > ROLE_RANK[roleFrom]) {
      const better = wageFor(after, roleTo, ovr1, g.age + 1, g.meters.media);
      if (better > g.wage * 1.1) {
        g.wage = better;
        wageNote = "The club, sensing your agent circling, has improved your terms.";
      }
    }
    g.role = roleTo;
  }
  // New terms at the season's end are a letter of their own, not a footnote.
  const terms =
    g.wage !== wageNow
      ? {
          from: wageNow,
          to: g.wage,
          why: wageNote ?? "",
          kind: (leagueMove === "up" ? "promotion" : leagueMove === "down" ? "relegation" : "improved") as
            | "promotion"
            | "relegation"
            | "improved",
        }
      : null;
  if (terms) wageNote = null;
  if (roleNote) wageNote = wageNote ? `${wageNote} ${roleNote}` : roleNote;
  // Most of it was paid in already, week by week; this is the rest of the year.
  g.savings += Math.max(0, Math.round(wageNow * 52 * KEEP) - (g.flags["paid"] ?? 0));
  g.flags["paid"] = 0;
  const moneyNotes = settleYear(g, rng);

  // International
  const nat = nationOf(g);
  let intlText: string;
  let intlCalled = false;
  let intlChance = 0;
  let won: ReturnType<typeof awardCaps> | null = null;
  if (g.intlActive) {
    if (ovr1 < nat.lvl - 6 || (g.age >= 35 && ovr1 < nat.lvl)) {
      g.intlActive = false;
      intlText = `${nat.name} have stopped calling. Nobody announced anything. International retirement by mutual silence, on ${g.caps} caps.`;
    } else {
      // A regular plays most of the year's internationals; a veteran is picked for some of them.
      const add = g.age >= 33 ? rint(rng, 2, 6) : rint(rng, 4, 8);
      won = awardCaps(g, add);
      intlCalled = true;
      intlChance = 1;
      intlText = `${add} more caps for ${nat.name}${won.goals ? ` and ${won.goals} goal${won.goals === 1 ? "" : "s"}` : ""}, taking you to ${capsLine(g.caps, g.intlGoals)}. ${fresh(
        g,
        "caps",
        [
          "You know all the words to the anthem by now.",
          "The kit man has stopped asking your shirt size.",
          "You have a regular seat on the coach, and views about who sits near it.",
          "The hotel receptionist greets you by name, and asks after your knee.",
          "Somebody younger has started carrying the balls.",
        ],
        rng,
      )}`;
    }
  } else {
    const baseC = clamp((ovr1 - (nat.lvl - 4)) / 8, 0, 0.9) * (share > 0.4 ? 1 : 0.4);
    intlChance = baseC > 0 ? clamp(baseC + g.meters.media / 1000, 0, 0.95) : 0;
    if (g.age <= 36 && rng() < intlChance) {
      g.intlActive = true;
      intlCalled = true;
      const add = rint(rng, 1, 4);
      won = awardCaps(g, add);
      const got = won.goals ? ` and ${won.goals === 1 ? "a goal" : `${won.goals} goals`}` : "";
      intlText =
        g.caps === add
          ? `Called up by ${nat.name}: ${add} cap${add === 1 ? "" : "s"}${got} this season, ${g.player.position === "GK" ? "the first in a friendly, with the second half to himself" : "the first as a 78th-minute substitute in a friendly"}.`
          : `Back in the ${nat.name} squad. ${add} more cap${add === 1 ? "" : "s"}${got}, taking you to ${capsLine(g.caps, g.intlGoals)}.`;
    } else if (intlChance <= 0) {
      intlText = `${nat.name}: not on the radar. The manager has never heard of you, and at this level that's reasonable.`;
    } else {
      intlText = `${nat.name}: in the conversation, not in the squad. Chance this year was about ${Math.round(intlChance * 100)}%.`;
    }
  }

  // The Ballon d'Or: only for the very best, at the very top, in a very good year.
  g.ballon = null;
  const bPlace = ballonPlace(
    {
      leagueBase: L.base,
      moneyLeague: L.money,
      ovr: ovr1,
      rating,
      share,
      apps,
      goals,
      majors: trophies.filter((t) => MAJOR.test(t)).length,
      cups: trophies.filter((t) => !MAJOR.test(t)).length,
    },
    rng,
  );
  if (bPlace !== null) {
    const rv = g.people.rival;
    const rivalWins = bPlace !== 1 && !rv.retired && rv.ovr >= 85 && rv.clubId !== "";
    const elite = CLUBS.filter(
      (c) => c.id !== g.clubId && c.tier === 1 && getLeague(c.league).base >= 78,
    );
    // The album keeps the gold sticker: the first time he made the list, and the best he did.
    if (g.flags["ballonFirst"] === undefined) g.flags["ballonFirst"] = g.history.length;
    g.flags["ballonBest"] = Math.min(g.flags["ballonBest"] ?? 99, bPlace);
    g.ballon = {
      year: g.year + 1,
      place: bPlace,
      winner: rivalWins ? rv.name : `${pick(rng, FIRST_NAMES)} ${pick(rng, SURNAMES)}`,
      winnerClub: rivalWins
        ? getClub(rv.clubId).name
        : elite.length
          ? pick(rng, elite).name
          : "somewhere warm",
      shown: false,
    };
    // When it is not him or the man he is always compared with, it is one of the real ones.
    const star = rivalWins
      ? null
      : realWinner(g.year + 1, ci.club.name, honourUnit(g.seed, g.year, 7));
    if (star && bPlace !== 1) {
      g.ballon.winner = star.name;
      g.ballon.winnerClub = star.club;
    }
    around.notes.push(
      `You are on the thirty-man shortlist for the Ballon d'Or. ${g.people.family.parent.replace(/^y/, "Y")} has looked up how to pronounce it and bought a hat.`,
    );
  }

  around.notes.push(...moneyNotes);
  const raceNews = g.notes["raceNews"];
  if (raceNews) {
    around.notes.unshift(raceNews);
    delete g.notes["raceNews"];
  }
  // A goalkeeper is judged on what he kept out, what he let in and what he gave away.
  let gkStats: { saves: number; conceded: number; errors: number } | null = null;
  if (pos === "GK" && apps > 0) {
    const lg = g.fixtures.length || 1;
    const perGame = g.fixtures.reduce((a, m) => a + m.ga, 0) / lg;
    // What he let in is what went in while he was playing: the league games as they finished,
    // and the going rate for the cup ties on top.
    const mine = g.fixtures.filter((m) => m.done && m.app);
    const lgConceded = mine.reduce((a, m) => a + m.ga, 0);
    const conceded =
      mine.length > 0 && g.flags["janMove"] !== g.year
        ? // Every game that was not a clean sheet let at least one in.
          Math.max(
            apps - (cs ?? 0),
            lgConceded + Math.round(Math.max(0, apps - mine.length) * perGame),
          )
        : Math.max(apps - (cs ?? 0), Math.round(apps * perGame));
    const saves = Math.max(
      apps,
      Math.round(conceded * clamp(2.3 + (rating - 6.6) * 1.2, 1.5, 4.2)),
    );
    const errors =
      (w.errors ?? 0) + Math.round(apps * clamp(0.09 - (rating - 6.5) * 0.07, 0.01, 0.15));
    gkStats = { saves, conceded, errors };
  }
  // The season's one goal.
  let goalOut: { text: string; met: boolean; result: string } | null = null;
  if (g.goal) {
    const j = judgeGoal(g.goal, {
      apps,
      goals,
      assists,
      cs,
      rating,
      ovr: Math.round(ovr1),
      rivalOvr: Math.round(g.people.rival.ovr),
      fans: g.meters.fans,
      starter: ROLE_RANK[g.role] >= 2,
    });
    goalOut = { text: g.goal.text, ...j };
    if (j.met) {
      g.flags["goalsMet"] = (g.flags["goalsMet"] ?? 0) + 1;
      g.meters.confidence = clamp(g.meters.confidence + 2, 0, 100);
      g.meters.morale = clamp(g.meters.morale + 3, 0, 100);
    } else {
      g.meters.confidence = clamp(g.meters.confidence - 3, 0, 100);
      g.meters.morale = clamp(g.meters.morale - 2, 0, 100);
    }
    g.goal = null;
  }

  const valueTo = valueOf(ovr1, g.age + 1, rating);
  g.lastRating = rating;
  const verdict = verdictFor({
    apps,
    share,
    rating,
    goals,
    assists,
    pos,
    roleFrom,
    roleTo,
    dOvr: Math.round(ovr1) - Math.round(ovr0),
    trophies: trophies.length,
    age: g.age,
    wageUp: wageFrom > 0 ? g.wage / wageFrom - 1 : 0,
    hadBreak: (g.flags["broke"] ?? 0) > 0,
  });
  if (verdict === "breakthrough") g.flags["broke"] = g.year;
  const rec: SeasonRecord = {
    season,
    age: g.age,
    clubId: g.clubId,
    leagueName: L.name,
    loan: g.parentClubId !== null,
    apps,
    goals,
    assists,
    cs,
    rating,
    ovr: Math.round(ovr1),
    finish,
    trophies,
    wage: wageNow,
    value: valueTo,
    ...(hats.length && hatLine ? { hats: hats.length, hat: hatLine } : {}),
    ...(honour ? { honour: honour.name } : {}),
    ...(gkStats ? { saves: gkStats.saves, conceded: gkStats.conceded } : {}),
    ...(won ? { caps: won.caps, intlGoals: won.goals } : {}),
    ...(g.flags["late"] === g.year
      ? {
          months: `${monthName(g, g.fixtures[Math.min(g.fixtures.length - 1, g.flags["janK"] ?? 0)]?.m ?? 5).slice(0, 3)}–${monthName(g, 9).slice(0, 3)}`,
        }
      : {}),
    ...(g.flags["janMove"] === g.year && g.notes["janFrom"]
      ? {
          janFrom: g.notes["janFrom"],
          janApps: Math.min(apps, g.flags["janApps"] ?? 0),
          ...(cs !== null ? { janCs: Math.min(cs, g.flags["janCs"] ?? 0) } : {}),
          janGoals: Math.min(goals, g.flags["janG"] ?? 0),
          janLoan: g.flags["janLoan"] === 1,
          ...(g.notes["janLeague"] ? { janLeague: g.notes["janLeague"] } : {}),
          janSpan: [
            g.notes["janM0"] ?? monthName(g, 0),
            g.notes["janMid"] ?? midWindow(g),
            monthName(g, 9),
          ] as [string, string, string],
        }
      : {}),
  };
  delete g.notes["janFrom"];
  delete g.notes["janLeague"];
  delete g.notes["janM0"];
  delete g.notes["janMid"];
  delete g.flags["janG"];
  delete g.flags["janLoan"];
  g.history.push(rec);
  const pressIds: string[] = [];
  if (apps >= 8) {
    const may = { year: g.year + 1, month: 9 };
    if (place === 1)
      pressIds.push(
        press(g, { kind: "title", good: true, what: `winning the ${L.name} title`, ...may }),
      );
    else if (leagueMove === "up" && L.up)
      pressIds.push(
        press(g, {
          kind: "promotion",
          good: true,
          what: `promotion to ${inLeague(getLeague(L.up).name)}`,
          ...may,
        }),
      );
    if (leagueMove === "down")
      pressIds.push(
        press(g, {
          kind: "relegation",
          good: false,
          what: `relegation from ${inLeague(L.name)}`,
          ...may,
        }),
      );
    // Every pot gets its page, unless the final itself was already written up on the night.
    for (const pot of trophies.filter((t) => !t.endsWith(" title"))) {
      if (!isContinental(pot) && g.flags["cupPage"] === g.year) continue;
      pressIds.push(
        press(g, {
          kind: isContinental(pot) ? "europe" : "cup",
          good: true,
          what: `lifting the ${pot}`,
          ...may,
          national: isContinental(pot),
        }),
      );
    }
  }
  const told = (g.notes["homeTold"] ?? "").split("\n");
  delete g.notes["homeTold"];
  g.report = {
    ...(told[0] ? { home: { title: told[0], chose: told[1] ?? "", who: told[2] ?? "" } } : {}),
    pages: pressIds,
    season,
    clubId: g.clubId,
    leagueName: L.name,
    story: story(
      g,
      {
        apps,
        goals,
        assists,
        cs,
        rating,
        share,
        place,
        n,
        leagueMove,
        trophies,
        ovr0,
        ovr1,
        roleFrom,
        verdict,
        hats: hats.length,
        hat: hatBest && hatLine ? { line: hatLine, month: monthName(g, hatBest.m) } : null,
      },
      rng,
    ),
    apps,
    games,
    goals,
    assists,
    cs,
    rating,
    ovrFrom: Math.round(ovr0),
    ovrTo: Math.round(ovr1),
    attrChanges,
    valueFrom,
    valueTo,
    wageFrom,
    wageWas: wageNow,
    wageTo: g.wage,
    wageNote,
    ...(terms ? { terms } : {}),
    ...(hats.length && hatLine ? { hats: hats.length, hat: hatLine } : {}),
    savingsFrom,
    savingsTo: g.savings,
    finish,
    finishNotes,
    trophies,
    ...(honour ? { honour: honour.name } : {}),
    roleFrom,
    roleTo,
    intlText,
    intlCalled,
    intlChance,
    ...(won ? { intlCaps: won.caps, intlGoals: won.goals } : {}),
    ...(won?.mark ? { intlMark: won.mark } : {}),
    notes: around.notes,
    rival: around.rival,
    ticker: [],
    followersFrom,
    followersTo: g.followers,
    verdict: VERDICT_LABEL[verdict],
    devNote: dev.note,
    table: tableView(L, place),
    matches: clone(g.fixtures),
    ...(carried(g) ? { janGoals: carried(g) } : {}),
    ...(offGoals(g) ? { offGoals: offGoals(g) } : {}),
    seenTo,
    ...(gkStats ? { gk: gkStats } : {}),
    ...(goalOut ? { goal: goalOut } : {}),
  };
  // For the journal: how the season read, and the choice he made in it.
  const kept = g.history[g.history.length - 1];
  if (kept) {
    // Whole sentences only: the journal never stops half-way through one.
    const told = sentences(g.report.story);
    let note = told[0] ?? "";
    for (const x of told.slice(1, 3)) {
      if (`${note} ${x}`.length > 340) break;
      note = `${note} ${x}`;
    }
    kept.note = note.trim();
    const plan = TRAINING.find((t) => t.id === g.training)?.name;
    const key = g.notes["keyPick"];
    if (key && (g.flags["keyW"] ?? 0) > 10) kept.choice = key;
    else if (g.report.home) kept.choice = `${g.report.home.title}: ${g.report.home.chose}`;
    else if (key) kept.choice = key;
    else if (plan) kept.choice = `Summer plan: ${plan}`;
    delete g.notes["keyPick"];
    delete g.flags["keyW"];
  }
  // The academy lad who wants his number: only for a man who has been here a long time.
  if (
    g.age >= 33 &&
    g.clubSeasons >= 6 &&
    !g.parentClubId &&
    ROLE_RANK[g.role] >= 2 &&
    g.meters.fans >= 70 &&
    !g.flags["heir"] &&
    !g.queue.length
  ) {
    g.flags["heir"] = g.year;
    g.queue.push("heir_number");
  }
  g.phase = "report";
}

interface StoryIn {
  apps: number;
  goals: number;
  assists: number;
  cs: number | null;
  rating: number;
  share: number;
  place: number;
  n: number;
  leagueMove: "up" | "down" | null;
  trophies: string[];
  ovr0: number;
  ovr1: number;
  roleFrom: Role;
  verdict: VerdictKey;
  hats?: number;
  hat?: { line: string; month: string } | null;
}
function story(g: Game, s: StoryIn, rng: Rng): string {
  const club = getClub(g.clubId).name;
  const first = g.player.name.split(" ")[0] ?? g.player.name;
  const parts: string[] = [];
  const avg = `${aRating(s.rating)} average`;
  const v = s.verdict;
  if (v === "unused") {
    parts.push(
      `A season spent almost entirely in a tracksuit. ${first} did not play a single minute for ${club}, and became something of an expert on the bench's upholstery.`,
    );
  } else if (v === "fringe") {
    parts.push(
      pick(rng, [
        `${first} spent most of the year at ${club} warming up along a touchline, ${s.apps} appearances in all, several of them longer than five minutes.`,
        `A watching brief at ${club}: ${s.apps} appearances, a lot of bibs, and a thorough education in how cold a dugout gets.`,
      ]),
    );
  } else {
    const first75 = s.share >= 0.75;
    const lines: Record<string, string[]> = {
      outstanding: [
        `An outstanding year. ${first} was, by common consent and one fanzine poll, ${club}'s best player: ${avg} over ${s.apps} games.`,
        `${s.apps} games, ${avg}, and a growing suspicion around ${club} that they won't be able to keep him.`,
        `${first} was the best player at ${club} by a distance this year: ${s.apps} games, ${avg}, and a player-of-the-year trophy shaped, for some reason, like a ${g.player.position === "GK" ? "glove" : "boot"}.`,
        `The sort of season a player gets one or two of. ${s.apps} appearances for ${club}, ${avg}, and opposition managers mentioning him by name beforehand.`,
        `${club} supporters ran out of new ways to say it long before the end. ${s.apps} games, ${avg}, and a standing ovation for ${g.player.position === "GK" ? "catching a corner" : "being substituted"}.`,
      ],
      breakthrough: [
        first75
          ? `The year it clicked. ${first} went from a name on the teamsheet to the first name on it: ${s.apps} games for ${club}, ${avg}, and a manager who has stopped pretending he has other options.`
          : `The year it clicked. ${first} went from hoping for a game to expecting one: ${s.apps} appearances for ${club}, ${avg}, and a manager who has ${g.meters.trust >= 60 ? "started asking his opinion" : "stopped looking past him when he names the team"}.`,
        `A breakthrough season. ${s.apps} appearances, ${avg}, and the sort of year after which people at ${club} start sentences with 'I always said'.`,
        `This was the season ${first} stopped being a prospect. ${s.apps} games for ${club}, ${avg}, and his name spelt right in the programme at last.`,
      ],
      strong: [
        `A very good season by any honest measure: ${s.apps} games for ${club} and ${avg}. The fanzine put him on the cover, slightly out of focus.`,
        `${first} was one of ${club}'s best this year. ${s.apps} appearances, ${avg}, and a noticeably better table at the players' awards.`,
        `A season to be pleased with, and ${first} is trying not to look it. ${s.apps} games for ${club}, ${avg}.`,
        `${s.apps} appearances, ${avg}, and a run of form that had ${club}'s supporters learning a new song.`,
        `Good, and good often: ${s.apps} games for ${club}, ${avg}, and three man-of-the-match bottles of something fizzy he doesn't drink.`,
      ],
      solid: [
        `A solid season: ${s.apps} appearances for ${club} and ${avg}. Nobody wrote a song about it, but nobody wrote a letter either.`,
        `${first} was quietly good for ${club}, which is the hardest kind of good to get paid for. ${s.apps} appearances, ${avg}.`,
        `Dependable. ${s.apps} games for ${club}, ${avg}, and a manager who never had to think about him, which is a compliment.`,
        `${s.apps} appearances and ${avg}: a season that did exactly what it said on the teamsheet.`,
      ],
      mixed: [
        `A mixed bag. ${s.apps} games for ${club}, some of them good, a few of them best discussed in the past tense.`,
        `${first} had what managers call 'a learning season' and supporters call something shorter. ${s.apps} appearances, ${avg}.`,
        `Good one week, anonymous the next, and decent again once it no longer mattered. ${s.apps} games for ${club}, ${avg}.`,
        `${s.apps} appearances for ${club} and ${avg}: some days he looked the part, other days he looked for it.`,
      ],
      difficult: [
        `A difficult year. ${s.apps} appearances for ${club} and ${avg} that the local paper described, generously, as 'honest'.`,
        `Not one for the scrapbook. ${first} played ${s.apps} times and looked, for long stretches, like a man trying to remember where he'd parked.`,
        `It never got going. ${s.apps} games for ${club}, ${avg}, and a lot of long walks back to the halfway line.`,
        `${s.apps} appearances, ${avg}, and a phone-in caller who would like a word. A year to learn from and not to frame.`,
      ],
    };
    parts.push(fresh(g, `story:${v}`, lines[v] ?? lines["solid"] ?? [""], rng));
  }
  // How the year actually ran, read off the results: no month is named that the table didn't have.
  const arc = seasonArc(g, club);
  if (arc) parts.push(arc);
  const pos = g.player.position;
  if (s.apps > 0) {
    if ((pos === "ST" || pos === "W" || pos === "AM") && s.goals >= 15)
      parts.push(`${s.goals} goals, which at any level is a lot of goals.`);
    else if (pos === "ST" && s.goals <= 4 && s.share > 0.5)
      parts.push(`${s.goals} goals from a striker is a number best said quickly.`);
    else if (pos === "GK" && s.cs !== null && s.share >= 0.5)
      parts.push(
        s.cs >= 14
          ? `${s.cs} clean sheets, each one celebrated by the back four like a small birth.`
          : s.cs <= 5
            ? `${s.cs} clean sheets, which is a number a goalkeeper says quickly.`
            : `${s.cs} clean sheets, and a back four who have started buying him a drink.`,
      );
    else if (s.cs !== null && s.cs >= 14)
      parts.push(`${s.cs} clean sheets, each one celebrated by the back line like a small birth.`);
    else if (s.assists >= 10)
      parts.push(`${s.assists} assists; the strikers have been told to send a card.`);
  }
  if (g.work.injury)
    parts.push(
      fresh(
        g,
        "st:inj",
        [
          `There was the small matter of ${g.work.injury}, and a long acquaintance with the physio's radio station of choice.`,
          `${g.work.injury.replace(/^a /, "A ").replace(/^an /, "An ")} took a chunk out of the year, most of it spent on an exercise bike facing a wall.`,
          `He also learned more than he wanted to about ${g.work.injury.replace(/^an? /, "")}, from a surgeon who drew it for him on a napkin.`,
        ],
        rng,
      ),
    );
  const hiM = g.notes["hiMonth"];
  if (s.hat && !g.work.cupWon) {
    parts.push(
      `The best day of it came in ${s.hat.month}: ${s.hat.line}, and the match ball to prove it.${
        (s.hats ?? 1) > 1 ? ` It was one of ${s.hats} hat-tricks.` : ""
      }`,
    );
  } else if (g.work.highlight && hiM)
    parts.push(
      `The best day of it came in ${hiM}: "${g.work.highlight}", already improving in the retelling.`,
    );
  else if (g.work.highlight)
    parts.push(
      fresh(
        g,
        "st:hi",
        [
          `The high point was the day now filed under "${g.work.highlight}", which will be mentioned at family gatherings for years.`,
          `If the season is remembered for one afternoon it will be "${g.work.highlight}". He has the match ball, or says he has.`,
          `"${g.work.highlight}" was the day of the year, and the clip has been sent to him by everyone he has ever met.`,
          `The best of it was "${g.work.highlight}", already improving in the retelling.`,
        ],
        rng,
      ),
    );
  else if (g.work.lowlight && !s.hat)
    parts.push(
      fresh(
        g,
        "st:lo",
        [
          `The less said about "${g.work.lowlight}", the better - so naturally everyone talked about it.`,
          `"${g.work.lowlight}" is the day he would hand back. The phone-in went on for an hour.`,
          `There was also "${g.work.lowlight}", which a kind man would leave out.`,
        ],
        rng,
      ),
    );
  if (s.trophies.length)
    parts.push(
      fresh(
        g,
        "st:pot",
        [
          `And there is silverware: ${s.trophies.join(" and ")}. An actual medal, in an actual box.`,
          `And there is a medal: ${s.trophies.join(" and ")}. It's heavier than he expected and he keeps checking it's still in the bag.`,
          `Above all there is ${s.trophies.join(" and ")}, and a photograph in which everyone is shouting.`,
        ],
        rng,
      ),
    );
  else if (s.leagueMove === "up")
    parts.push(`${club} went up, and the town has not been entirely sober since.`);
  else if (s.leagueMove === "down")
    parts.push(
      fresh(
        g,
        "st:down",
        [
          `${club} went down, in the end, with a whimper and a goal-difference calculation.`,
          `${club} were relegated with two games to spare, which at least saved everyone the arithmetic.`,
          `${club} went down on the last afternoon, to a goal scored somewhere else entirely.`,
          `${club} were relegated, and the away end sang all the way through it, which made it worse.`,
          `${club} dropped a division. The table had been saying so since the clocks changed.`,
          `${club} went down. Nobody could say exactly when it became certain, only that it had been for a while.`,
        ],
        rng,
      ),
    );
  else if (s.place <= 3) parts.push(`${club} finished ${ordinal(s.place)}: close enough to hurt.`);
  else if (s.place >= s.n)
    parts.push(
      `${club} finished bottom, ${ordinal(s.place)} of ${s.n}, and stay where they are only because the rules this year say so. Nobody is calling it survival.`,
    );
  else if (s.place >= s.n - 3)
    parts.push(
      `${club} finished ${ordinal(s.place)}, surviving in the way one survives a long-haul flight.`,
    );
  else
    parts.push(
      fresh(
        g,
        "st:mid",
        [
          `${club} finished ${ordinal(s.place)}, which is to say they finished.`,
          myClub(g).league.up
            ? `${club} finished ${ordinal(s.place)}. They didn't go up, they didn't go down, and the chairman called it 'a platform'.`
            : `${club} finished ${ordinal(s.place)}. No trophy, no trouble, and the chairman called it 'a platform'.`,
          `${club} came ${ordinal(s.place)}, safe with weeks to spare and on the beach, in spirit, soon after.`,
          `${ordinal(s.place)} for ${club}: too good to go down, and never in danger of anything else.`,
          `${club} ended up ${ordinal(s.place)}, a season the supporters will struggle to describe and won't be asked to.`,
          `${club} finished ${ordinal(s.place)}. The end-of-season video is four minutes long and two of them are the credits.`,
        ],
        rng,
      ),
    );
  const d = Math.round(s.ovr1) - Math.round(s.ovr0);
  if (d >= 3) parts.push("He is plainly a better player than he was when it started.");
  else if (d <= -2)
    parts.push(
      pick(rng, ["The legs are beginning to file objections.", "Time, as ever, is unbeaten."]),
    );
  if (g.age >= 37 && s.apps > 0) parts.push(`He is ${g.age}. Somebody should probably tell him.`);
  return articles(parts.join(" "));
}

/* -------------------------------------------------------------- tournament */

export function afterReport(g0: Game, rng: Rng): Game {
  const g = clone(g0);
  const b = g.ballon;
  if (b && !b.shown) {
    // Paris first; the summer can wait.
    b.shown = true;
    const pers = g.player.personality;
    g.cards = ceremonyCards({
      place: b.place,
      year: b.year,
      winner: b.winner,
      winnerClub: b.winnerClub,
      club: getClub(g.clubId).name,
      parent: g.people.family.parent,
      agent: g.people.agent.name,
      mgr: g.manager,
      mentor: g.people.mentor.name,
      handle: handleOf(g),
      showy: pers === "Showman" || pers === "Maverick" ? pers : null,
      times: g.flags["ballons"] ?? 0,
      hadRow: (g.flags["robbedRow"] ?? 0) > 0,
    });
    g.flags["ballons"] = (g.flags["ballons"] ?? 0) + 1;
    if (b.place <= 3)
      press(g, {
        kind: "ballon",
        good: b.place === 1,
        what:
          b.place === 1
            ? "winning the Ballon d'Or in Paris"
            : `finishing ${ordinal(b.place)} in the Ballon d'Or vote, behind ${b.winner}`,
        year: b.year,
        month: 2,
        national: true,
      });
    if (g.cards.length > 1) g.flags["robbedRow"] = g.year;
    g.cardIndex = 0;
    g.cardMode = "ceremony";
    g.outcome = null;
    g.phase = "cards";
    return g;
  }
  summerOrTournament(g, rng);
  return g;
}

function summerOrTournament(g: Game, rng: Rng) {
  const endYear = g.year + 1;
  if (endYear % 2 === 0 && g.intlActive) {
    const nat = nationOf(g);
    const wc = endYear % 4 === 2;
    const name = `${endYear} ${wc ? "World Cup" : CONTINENTAL[nat.conf]}`;
    // A continental finals is easier to reach, most of all in the weaker confederations.
    const eff = wc ? nat.str : confStr(nat);
    const qualP = Math.min(
      1,
      ([0.02, 0.3, 0.55, 0.8, 0.95, 1][clamp(eff, 0, 5)] ?? 0.5) + (wc || nat.str === 0 ? 0 : 0.15),
    );
    if (rng() < qualP) {
      g.tournament = { name, stage: "", text: "", won: 0 };
      if (nat.str <= 3)
        g.news = [
          `${nat.name} have qualified for the ${name}${nat.str <= 2 ? ", through the play-offs, on a night that will be replayed at weddings" : ""}. You are in the squad.`,
        ];
      g.form = 55;
      // The first tournament starts with the opening game; after that, each one is its own story.
      const been = g.flags["tournaments"] ?? 0;
      g.flags["tournaments"] = been + 1;
      const opener = TOURNAMENT_MOMENTS[0];
      const others = drawDefs(
        [...TOURNAMENT_MOMENTS.slice(1), ...TOURNAMENT_EXTRA],
        g,
        [],
        been === 0 && opener ? 1 : 2,
        rng,
        new Set<string>(),
      );
      const defs = been === 0 && opener ? [opener, ...others] : others;
      g.cards = defs.map((d, i) => {
        const stage = `${name} · ${i + 1} of ${defs.length}`;
        const vd = versioned(d, g);
        let card = buildCard(vd, g, "tournament", stage, rng, nat.lvl - 2);
        for (let tries = 0; tries < 5 && g.seen[textKey(card)]; tries++)
          card = buildCard(vd, g, "tournament", stage, rng, nat.lvl - 2);
        g.seen[textKey(card)] = 1;
        g.seen[d.id] = (g.seen[d.id] ?? 0) + 1;
        return card;
      });
      g.cardIndex = 0;
      g.cardMode = "tournament";
      g.outcome = null;
      g.phase = "cards";
      return;
    }
    startSummer(g, rng);
    g.news.unshift(
      pick(rng, [
        `${nat.name} did not qualify for the ${name}, losing a play-off on penalties after a qualifying campaign that had briefly looked like a good idea. You watched the finals from a sun lounger, offering advice to a television.`,
        `${nat.name} missed out on the ${name} by a single point, a fact you will be reminded of by taxi drivers for some years. Still: caps are caps.`,
        `Qualification for the ${name} came down to the last night. ${nat.name} needed a win and got a draw. The whole country went to bed early.`,
      ]),
    );
    return;
  }
  startSummer(g, rng);
}

function finishTournament(g: Game, rng: Rng) {
  const nat = nationOf(g);
  const t = g.tournament;
  if (!t) return;
  const score =
    (/World Cup/.test(t.name) ? nat.str : confStr(nat)) * 0.9 + t.won * 0.7 + rng() * 3.2;
  const stage =
    score >= 8.2
      ? "Winners"
      : score >= 7.2
        ? "Runners-up"
        : score >= 6.2
          ? "Semi-finals"
          : score >= 5
            ? "Quarter-finals"
            : score >= 3.8
              ? "Last 16"
              : "Group stage";
  const texts: Record<string, string[]> = {
    Winners: [
      `${nat.name} have won the ${t.name}. You have a medal, a hangover and a place in a photograph that will hang in pubs for fifty years. There is talk of a stamp.`,
      `Champions. ${nat.name} have won the ${t.name}, and you were on the pitch at the end, crying on a man you have never liked. The bus home took six hours to go two miles.`,
    ],
    "Runners-up": [
      `${nat.name} lost the final. You collected your medal, took it straight off, and will spend the rest of your life being told how proud everyone was. They were, too.`,
      `Beaten in the final of the ${t.name}. You stood and watched the other lot lift it, because you were told that's what you do. The silver one is in a drawer.`,
    ],
    "Semi-finals": [
      `Out in the semi-finals. The country went through all five stages of grief in about ninety minutes and then, grudgingly, bought the commemorative mug.`,
      `${nat.name} went out in the semi-final, one game short. The plane home was met by more people than anyone expected, which made it slightly worse.`,
    ],
    "Quarter-finals": [
      `Out in the quarter-finals, which for ${nat.name} is somewhere between a triumph and a tradition.`,
      `The quarter-final was as far as it went. ${nat.name} were the better side for an hour, which will be mentioned for years by people who were not there.`,
    ],
    "Last 16": [
      `Out in the first knockout round. The flight home was quiet. Somebody's headphones were leaking and nobody had the energy to complain.`,
      `${nat.name} got out of the group and no further. A decent tournament, a bad evening, and a suitcase full of kit you will never wear again.`,
    ],
    "Group stage": [
      `Home after the group stage. Three games, one hotel, and a very thorough knowledge of its breakfast buffet.`,
      `Three games and out. ${nat.name} came home before most people had finished putting the flags up.`,
    ],
  };
  t.stage = stage;
  t.text = fresh(g, `tour:${stage}`, texts[stage] ?? [""], rng);
  const capsWon =
    stage === "Group stage"
      ? 3
      : stage === "Last 16"
        ? 4
        : stage === "Quarter-finals"
          ? 5
          : stage === "Semi-finals"
            ? 6
            : 7;
  const tw = awardCaps(g, capsWon);
  t.caps = tw.caps;
  t.goals = tw.goals;
  if (tw.mark) t.mark = tw.mark;
  // Tournament caps belong to the season that has just finished.
  const done = g.history[g.history.length - 1];
  if (done) {
    done.caps = (done.caps ?? 0) + tw.caps;
    done.intlGoals = (done.intlGoals ?? 0) + tw.goals;
  }
  t.text += ` ${capsLine(tw.caps, tw.goals)} at the tournament, taking you to ${capsLine(g.caps, g.intlGoals)}.`;
  if (stage === "Winners") {
    g.trophies.push({ year: g.year + 1, name: t.name.replace(/^\d+ /, "") });
    g.meters.media = clamp(g.meters.media + 20, 0, 100);
    g.meters.fans = clamp(g.meters.fans + 10, 0, 100);
    const last = g.history[g.history.length - 1];
    if (last) last.trophies.push(t.name.replace(/^\d+ /, ""));
    press(g, {
      kind: "tournament",
      good: true,
      what: `winning the ${t.name.replace(/^\d+ /, "")} with ${g.player.nation}`,
      year: g.year + 1,
      month: 11,
      national: true,
    });
  }
  g.meters.fitness = clamp(g.meters.fitness - 4, 0, 100);
  g.phase = "tournamentResult";
}

export function afterTournament(g0: Game, rng: Rng): Game {
  const g = clone(g0);
  startSummer(g, rng);
  return g;
}

/** A nation's strength measured against its own confederation: New Zealand are giants at home. */
const CONF_TOP: Record<string, number> = {
  UEFA: 5,
  CONMEBOL: 5,
  CAF: 4,
  AFC: 3,
  CONCACAF: 3,
  OFC: 2,
};
export function confStr(nat: { str: number; conf: string }): number {
  if (nat.str === 0) return 0;
  return clamp(nat.str + 5 - (CONF_TOP[nat.conf] ?? 5), 0, 5);
}

/* ------------------------------------------------------------------ summer */

function startSummer(g: Game, rng: Rng) {
  g.age += 1;
  g.year += 1;
  g.seasonNo += 1;
  g.clubSeasons += 1;
  g.news = [];
  g.tournament = g.phase === "tournamentResult" ? null : g.tournament;
  g.tournament = null;
  g.contractYears = Math.max(0, g.contractYears - 1);
  if (g.parentClubId) {
    const loanClub = getClub(g.clubId).name;
    g.prevClubId = g.clubId;
    g.clubId = g.parentClubId;
    g.parentClubId = null;
    const ci = myClub(g);
    g.role = roleFor(overall(g) - ci.rating + (g.lastRating > 0 ? (g.lastRating - 6.8) * 2 : 0));
    g.meters.trust = clamp(50 + (g.lastRating > 0 ? (g.lastRating - 6.8) * 20 : -5), 0, 100);
    g.meters.fans = g.parentFans;
    g.clubSeasons = 1;
    g.news.push(
      `Back at ${ci.club.name} after the loan at ${loanClub}. ${fresh(
        g,
        (g.flags["loanRun"] ?? 0) >= 3 ? "loanback3" : "loanback",
        (g.flags["loanRun"] ?? 0) >= 3
          ? [
              "The man on the gate asked for your name, then asked you to spell it.",
              "Your squad number has been given to a nineteen-year-old. So has your parking space, and he can't drive.",
              "The club website lists you under 'Out on loan'. You are standing in the car park.",
            ]
          : [
              "Your locker has someone else's name on it. They've said they'll sort it.",
              `The kit man has kept your ${g.player.position === "GK" ? "gloves" : "boots"}, he says, 'somewhere safe', and is still looking.`,
              "There is a new canteen, a new physio and a new code for the gate, which nobody has told you.",
            ],
        rng,
      )}`,
    );
    const pm = g.parentManager;
    g.parentManager = null;
    if (pm && rng() < 0.7) {
      g.people.manager = pm;
      g.manager = pm.name;
      g.news.push(`${pm.name} is still in charge and says he followed the loan 'with interest'.`);
    } else {
      setManager(g, rng, g.year, true);
      g.flags["mgrSummer"] = g.year;
      const nm = g.people.manager;
      g.news.push(
        `${pm ? `${pm.name} was sacked while you were away` : "The manager who sent you out has gone"}. The new man is ${nm.name}, a ${nm.style}. ${mgrBlurb(nm.style)}`,
      );
    }
  }
  // What staying has earned, before anybody else rings.
  g.news.push(...loyaltySummer(g));
  // The dream he sealed at sixteen: one line a summer on how it stands.
  const dreamLine = dreamSummerLine(g);
  if (dreamLine) g.news.push(dreamLine);
  g.offers = fairBids(g, generateOffers(g, rng));
  g.fixtures = [];
  g.training = null;
  g.cards = [];
  g.outcome = null;
  if (g.contractYears <= 0) {
    if (g.offers.length === 0) {
      endCareer(g, "forced");
      return;
    }
    g.news.push(
      `Your contract at ${getClub(g.clubId).name} has expired. You are, for the moment, a free agent with a kit bag.`,
    );
  } else if (g.offers.length === 0) {
    g.news.push(
      pick(rng, [
        "The phone did not ring this summer. You checked it was switched on. It was.",
        "No offers this summer. Your agent says the market is 'quiet', from a beach.",
      ]),
    );
  }
  const old = g.memories.filter((m) => m.kind === "moment" && m.year <= g.year - 2);
  if (old.length && rng() < 0.3) {
    const m = pick(rng, old);
    const club = getClub(m.clubId).name;
    const yrs = g.year - m.year;
    g.news.push(
      m.good
        ? `${yrs} years on, they still sing about ${m.text} at ${club}. Somebody has put it on a tea towel.`
        : `It is ${yrs} years since ${m.text}. A podcast has made an anniversary episode. You were not asked to contribute.`,
    );
    if (m.good && m.clubId === g.clubId) g.meters.fans = clamp(g.meters.fans + 2, 0, 100);
  }
  if (g.flags["robbed"] === g.year - 1)
    g.news.push(
      "You have watched the Ballon d'Or ceremony back four times. You are not angry. You have said so to several people.",
    );
  g.phase = "hub";
}

/* ------------------------------------------------------------------ ending */

export interface Summary {
  seasons: number;
  apps: number;
  goals: number;
  assists: number;
  cs: number;
  clubs: string[];
  permClubs: string[];
  peak: number;
  trophies: { year: number; name: string }[];
  caps: number;
  intlGoals: number;
  best: number;
  lastLeague: string;
}
export function careerSummary(g: Game): Summary {
  const h = g.history;
  const uniq = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) === i);
  // A club he left in January still counts as one of his clubs.
  const all = uniq(h.flatMap((r) => (r.janFrom ? [r.janFrom, r.clubId] : [r.clubId])));
  const perm = uniq(
    h.flatMap((r) =>
      r.loan ? (r.janFrom ? [r.janFrom] : []) : r.janFrom ? [r.janFrom, r.clubId] : [r.clubId],
    ),
  );
  if (!all.length && g.clubId) all.push(g.clubId);
  return {
    seasons: h.length,
    apps: h.reduce((a, r) => a + r.apps, 0),
    goals: h.reduce((a, r) => a + r.goals, 0),
    assists: h.reduce((a, r) => a + r.assists, 0),
    cs: h.reduce((a, r) => a + (r.cs ?? 0), 0),
    clubs: all,
    permClubs: perm,
    peak: Math.round(g.peakOvr),
    trophies: g.trophies,
    caps: g.caps,
    intlGoals: g.intlGoals ?? 0,
    best: h.reduce((a, r) => Math.max(a, r.rating), 0),
    lastLeague: h[h.length - 1]?.leagueName ?? "",
  };
}

const LOW = [
  "National League",
  "League Two",
  "National League North",
  "National League South",
  "Northern Premier League",
  "Northern Premier League West",
  "Northern Premier League East",
  "Isthmian League Premier Division",
];
const MAJOR =
  /^(Premier League|La Liga|Bundesliga|Serie A|Ligue 1) title$|^Champions League$|^World Cup$|^Euros$|^Copa America$|^Africa Cup of Nations$/;
const famous = (g: Game) => g.memories.filter((m) => m.kind === "moment" && m.good).length;

/** The moments supporters still bring up, best first. */
export function famousMoments(g: Game): string[] {
  const all = g.memories.filter((m) => m.kind === "moment");
  // The Ballon d'Or goes at the top of any list it is on.
  const gold = (m: { text: string }) => m.text.includes("Ballon d'Or");
  const ms = [...all.filter(gold), ...all.filter((m) => !gold(m))];
  return [...ms.filter((m) => m.good), ...ms.filter((m) => !m.good)]
    .slice(0, 4)
    .map((m) => capFirst(`${m.text} (${getClub(m.clubId).name}, ${m.year})`));
}
export function lifeMoments(g: Game): string[] {
  return g.memories.filter((m) => m.kind !== "moment").map((m) => capFirst(m.text));
}
export function curveballsSurvived(g: Game): string[] {
  return g.curveballs.filter((c) => c.label).map((c) => capFirst(`${c.label}, ${c.year}`));
}
export function legacyLine(g: Game): string | null {
  if (g.legacyPts >= 8)
    return "Remembered as a better man than a player - and he was a good player.";
  if (g.legacyPts >= 4) return "Well liked, which in football is rarer than a medal.";
  if (g.legacyPts <= -2) return "Remembered fondly, with one or two asterisks.";
  return null;
}

/** Cult status takes years of turning up, and supporters who still feel that way at the end. */
const CULT_APPS = 150;
const loved = (g: Game, apps: number) =>
  apps >= CULT_APPS && g.maxFans >= 75 && g.meters.fans >= 60;

export function legacyTitle(g: Game): { title: string; blurb: string } {
  const s = careerSummary(g);
  const low = g.history.filter((r) => LOW.includes(r.leagueName)).length;
  const majors = s.trophies.filter((t) => MAJOR.test(t.name)).length;
  const wc = s.trophies.some((t) => t.name === "World Cup");
  const golden = s.trophies.some((t) => t.name === "Ballon d'Or");
  if (isNW(g)) {
    if (s.peak >= 86 || majors >= 3 || golden)
      return {
        title: "King of the North West",
        blurb:
          "The world came calling and you let it ring. Everything you won, you won within an hour of home.",
      };
    if (s.permClubs.length === 1 && s.seasons >= 10)
      return {
        title: "One-Town Legend",
        blurb:
          "One club, one town, one chippy that named a meal deal after you. They will never take it off the menu.",
      };
    if (s.seasons >= 6 && low >= s.seasons * 0.5)
      return {
        title: "Northern Soul",
        blurb:
          "Wet pitches, short coach trips and a pie at every ground. You never left, and it never occurred to you to.",
      };
    if (s.clubs.length >= 5)
      return {
        title: "M60 Journeyman",
        blurb:
          "You played for half the clubs on the ring road and never once needed a removal van.",
      };
    if (loved(g, s.apps) && (g.maxFans >= 85 || famous(g) >= 4))
      return {
        title: "Local Hero",
        blurb:
          "Never the best player in the country. Comfortably the best-loved player in the postcode.",
      };
    // A whole career's worth of staying, not two seasons and a change of heart.
    if (s.seasons < 8)
      return {
        title: "Brief Encounter",
        blurb: `${s.apps} game${s.apps === 1 ? "" : "s"}, and then real life. He was a professional footballer, which is more than can be said for anyone who has ever shouted at one.`,
      };
    return {
      title: "Never Left",
      blurb:
        "London rang. Madrid rang. You were at your nan's. A whole career without once changing your accent.",
    };
  }
  if (golden || s.peak >= 88 || (s.peak >= 86 && majors >= 6) || (wc && s.peak >= 85))
    return {
      title: "World Beater",
      blurb:
        "One of the best of a generation. Children had the shirt. Adults, more worryingly, had the haircut.",
    };
  if (s.permClubs.length === 1 && s.seasons >= 10)
    return {
      title: "One-Club Legend",
      blurb: g.notes["statue"]
        ? "One club, one badge, a stand with your name on it and a statue outside that looks a bit like the chairman."
        : g.notes["stand"]
          ? "One club, one badge, and a stand with your name on it in letters four feet high."
          : "One club, one badge, and a stand that will probably be named after you once the paperwork clears.",
    };
  if (
    (s.seasons >= 6 && low >= s.seasons * 0.5) ||
    (s.lastLeague === "National League" && g.age >= 36)
  )
    return {
      title: "Non-League Romantic",
      blurb:
        "Muddy pitches, long coach trips and no regrets. You played because it was Saturday and that is what Saturday is for.",
    };
  // An empty cabinet means an empty cabinet: a man with medals is not a nearly man.
  if (s.peak >= 80 && majors === 0 && s.trophies.length === 0)
    return {
      title: "Nearly Man",
      blurb:
        "So much talent, so many semi-finals. The big cabinet is empty but beautifully dusted.",
    };
  if (loved(g, s.apps) && famous(g) >= 4 && g.maxFans >= 80)
    return {
      title: "Cult Hero",
      blurb:
        "Never the best player on the pitch. Always the one on the bedsheet behind the goal, in slightly wobbly lettering.",
    };
  if (s.clubs.length >= 6)
    return {
      title: "Journeyman",
      blurb: `Have ${g.player.position === "GK" ? "gloves" : "boots"}, will travel. You've had more clubs than a golf bag and a story about every one of them.`,
    };
  if (loved(g, s.apps) && (g.maxFans >= 85 || s.clubs.length <= 3))
    return {
      title: "Cult Hero",
      blurb: "Never the best player on the pitch. Always the one they sang about.",
    };
  // Too few games for any other verdict: no honour he did not earn.
  if (s.apps < CULT_APPS && s.clubs.length <= 3)
    return {
      title: "Brief Encounter",
      blurb: `${s.apps} game${s.apps === 1 ? "" : "s"}, and then real life. He was a professional footballer, which is more than can be said for anyone who has ever shouted at one.`,
    };
  return {
    title: "Journeyman",
    blurb: `Have ${g.player.position === "GK" ? "gloves" : "boots"}, will travel. A career of new dressing rooms, new nicknames and the same pre-match meal.`,
  };
}

function endCareer(g: Game, kind: "retired" | "forced") {
  const s = careerSummary(g);
  const club = g.clubId ? getClub(g.clubId).name : "nobody";
  const first = g.player.name.split(" ")[0] ?? g.player.name;
  let text: string;
  if (kind === "forced") {
    text =
      g.age >= 40
        ? `At ${g.age}, the phone finally stopped ringing. No club, no contract, and a body that has been sending polite letters of resignation for years. ${first} did not retire so much as get gently overtaken by the calendar - ${s.apps} games after it all began. He has kept the ${g.player.position === "GK" ? "gloves" : "boots"}. He says it's for five-a-side. Nobody believes him.`
        : g.age >= 34
          ? `The contract at ${club} ran out and, this time, nothing came in to replace it. At ${g.age}, ${first} waited by the phone until the season started without him, then went and mowed the lawn. ${s.apps} appearances. A proper career, ended the way most are: quietly, on a Tuesday.`
          : `Released by ${club} at ${g.age}, and no other club picked up the phone. It ends earlier than anyone would like. ${first} played ${s.apps} games of professional football, which is ${s.apps} more than almost everyone who ever dreamed of it.`;
  } else {
    text =
      g.age >= 40
        ? `${first} has retired at ${g.age}, on his own terms and several years after medical science expected. ${s.apps} games. The farewell statement thanked the fans, the physios and 'whoever invented ibuprofen'.`
        : g.age < 28
          ? `${first} has walked away from football at ${g.age}, which nobody saw coming and several people at ${club} are still trying to talk him out of. ${s.apps} games. He says he has other things to do, and he may even be right.`
          : `${first} has called time at ${g.age}, walking away from ${club} while he could still walk. ${s.apps} games, ${s.clubs.length} club${s.clubs.length === 1 ? "" : "s"}, and no testimonial yet, though he's left the date free.`;
  }
  const lt = legacyTitle(g);
  g.ending = { kind, text, title: lt.title, blurb: lt.blurb, after: null };
  g.phase = "after";
}

/** What he does with the rest of his life. */
export function chooseAfter(g0: Game, id: string): Game {
  const g = clone(g0);
  const opt = AFTER_OPTIONS.find((o) => o.id === id);
  if (!opt || !g.ending || g.phase !== "after") return g;
  const first = g.player.name.split(" ")[0] ?? g.player.name;
  const pp = g.people;
  const pers = g.player.personality;
  const kid = pp.family.kids[0];
  let text: string;
  if (id === "pundit") {
    text =
      pers === "Showman"
        ? `${first} is a natural on the television: loud jacket, louder opinions, and a catchphrase by the second week.`
        : pers === "Quiet"
          ? `${first} becomes a pundit of few words, most of them 'for me'. Viewers find it oddly restful.`
          : `${first} takes to the studio sofa and discovers he has firm views on zonal marking and no idea how the touchscreen works.`;
    text += pp.rival.retired
      ? ` The producers have seated him next to ${pp.rival.name}, on purpose. It is the best thing on the channel.`
      : ` He is scrupulously fair about ${pp.rival.name}, through gritted teeth.`;
  } else if (id === "manager") {
    text = `${first} goes into management and discovers, within a month, that he manages exactly like ${pp.manager.name}, the ${pp.manager.style}, which he swore he never would.`;
    text +=
      g.player.trait === "Leader" || pers === "Professional"
        ? " Promotion in his second season. A touchline ban in his third. He's loving it."
        : " Sacked in November, rehired elsewhere by January, as is the custom.";
  } else if (id === "coach") {
    text = `${first} takes the under-12s at ${g.flags["foundation"] ? "the pitch he bought back for them" : "his old club's academy"}. On his first cold morning he hears himself shout 'watch the man, not the ball'. ${pp.mentor.name} would be unbearable about it.`;
    text += " None of the children have heard of him. One of them is going to be very good.";
  } else if (id === "business") {
    text = g.flags["foundation"]
      ? `${first} turns the foundation into a proper going concern: three pitches, a minibus and a waiting list. He is in the office by eight, in a fleece with a logo on it, arguing with the council about floodlights.`
      : g.flags["entourage"]
        ? `${first} goes into business with the people who used to carry his phone. There is a clothing line, a vodka and a restaurant where everything arrives on a slate. One of the three is still trading, and it's the one he had least to do with.`
        : worthOf(g).total >= 400000
          ? `${first} buys a share in a gym, then a car wash, then the pub opposite the ground, where his photograph is behind the bar and he is not allowed to pull pints after the incident with the barrel.`
          : `${first} opens a sports shop two streets from the ground, with his name over the door in the club's colours. He sells more laces than boots. On match days the queue goes round the corner, mostly to talk.`;
    text +=
      pp.agent.style === "Family Friend"
        ? ` ${pp.agent.name} does the books, by hand, in a ledger.`
        : ` ${pp.mentor.name} comes in on Fridays to tell him what he's doing wrong.`;
  } else {
    text =
      worthOf(g).total >= 1500000
        ? `${first} buys a villa on a hill behind Marbella, turns his phone off and is not seen at a football ground for three years.`
        : `${first} moves into a one-bed flat above a bar called Legends on the Costa del Sol, where his photo is on the wall between a darts player and a snooker referee.`;
    text += kid
      ? ` ${kid} visits in the holidays and beats him at head tennis. Lunch is at three.`
      : " He watches the scores come in on a Saturday with a small beer. Lunch is at three.";
  }
  g.ending.after = { id, title: opt.title, text };
  g.phase = "legacy";
  return g;
}

/** Years later: what he left behind. Written once, then kept. */
export function seeEpilogue(g0: Game, rng: Rng): Game {
  const g = clone(g0);
  if (!g.ending || (g.phase !== "legacy" && g.phase !== "epilogue")) return g;
  if (!g.epilogue) {
    const s = careerSummary(g);
    const firstClub = firstClubOf(g.history) ?? g.clubId;
    const count = (id: string) => seasonsAt(g.history, id);
    const appsAt = (id: string) =>
      g.history.filter((r) => r.clubId === id).reduce((a, r) => a + r.apps, 0);
    const lastAt = (id: string) => g.history.map((r) => r.clubId).lastIndexOf(id);
    const mainClub =
      [...s.clubs].sort(
        (a, b) => count(b) - count(a) || appsAt(b) - appsAt(a) || lastAt(b) - lastAt(a),
      )[0] ?? firstClub;
    const song = g.memories.find((m) => m.good && m.kind === "moment" && m.clubId === firstClub);
    g.epilogue = buildEpilogue(
      g,
      {
        title: g.ending.title,
        firstClub,
        firstSeasons: count(firstClub),
        mainClub,
        mainSeasons: count(mainClub),
        seasons: s.seasons,
        apps: s.apps,
        goals: s.goals,
        peak: s.peak,
        majors: s.trophies.filter((t) => MAJOR.test(t.name)).length,
        trophies: s.trophies.length,
        famous: famous(g),
        song: song?.text ?? null,
        after: g.ending.after?.id ?? null,
      },
      rng,
    );
  }
  g.phase = "epilogue";
  return g;
}
export function leaveEpilogue(g0: Game): Game {
  const g = clone(g0);
  if (g.phase === "epilogue") g.phase = "legacy";
  return g;
}

/** The career as one page. Written once, then kept. */
export function seeStory(g0: Game): Game {
  const g = clone(g0);
  if (!g.ending || (g.phase !== "legacy" && g.phase !== "story")) return g;
  if (!g.story) {
    const s = careerSummary(g);
    g.story = buildStory(g, {
      title: g.ending.title,
      apps: s.apps,
      goals: s.goals,
      cs: s.cs,
      peak: s.peak,
      caps: s.caps,
      intlGoals: s.intlGoals,
      trophies: s.trophies.map(trophyLabel),
      clubs: s.clubs,
      startYear: START_YEAR,
      abroad: g.history.filter((h) => {
        const c = CLUBS.find((x) => x.id === h.clubId);
        return c ? !isHome(g, getLeague(c.league).country) : false;
      }).length,
    });
  }
  g.story.cuttings = bestPages(g.pages).map((p) => p.id);
  g.phase = "story";
  return g;
}

/** Hands over the swaps pile for the one sticker the album is missing. */
export function swapSticker(g0: Game): Game {
  const a = album(g0);
  if (!a.canSwap) return g0;
  const g = clone(g0);
  g.flags["swapped"] = g.year;
  g.flags["swapPaid"] = a.price;
  return g;
}
export function leaveStory(g0: Game): Game {
  const g = clone(g0);
  if (g.phase === "story") g.phase = "legacy";
  return g;
}

/** He can walk away any summer once he has played a season: from the summer screen or the offers. */
export function canRetire(g: Game): boolean {
  return g.seasonNo >= 1 && !g.jan && (g.phase === "hub" || g.phase === "window");
}
export function retire(g0: Game): Game {
  const g = clone(g0);
  if (!canRetire(g)) return g;
  g.offers = [];
  endCareer(g, "retired");
  return g;
}

export function shareText(g: Game, extra: string[] = []): string {
  const s = careerSummary(g);
  const moments = famousMoments(g);
  const curves = curveballsSurvived(g);
  const lines = [
    `THE LONG WAY UP`,
    `${g.player.name} - ${g.ending?.title ?? "Career"}`,
    `${g.player.nation} ${POS_NAME[g.player.position]}, retired at ${g.age}`,
    `Peak overall ${s.peak} | ${s.apps} apps | ${s.goals} goals | ${s.assists} assists`,
    `${s.clubs.length} club${s.clubs.length === 1 ? "" : "s"}: ${s.clubs.map((id) => getClub(id).name).join(", ")}`,
    s.trophies.length
      ? `Trophies (${s.trophies.length}): ${s.trophies.map(trophyLabel).join(", ")}`
      : `Trophies: none, but thanks for asking`,
    s.caps ? `${g.player.nation}: ${capsLine(s.caps, s.intlGoals)}` : ``,
    isNW(g) ? `Mode: Never Leave The North West` : ``,
    moments.length ? `Remembered for: ${moments.slice(0, 3).join("; ")}` : ``,
    curves.length ? `Life happened: ${curves.join("; ")}` : ``,
    g.ending?.after ? `Afterwards: ${g.ending.after.title}` : ``,
    g.epilogue ? `Years later: ${g.epilogue.title}` : ``,
    g.chant ? `They still sing: ${g.chant.text}` : ``,
    ...extra,
    `Built by Rob Spitz Labs - https://longwayup.robspitz.com`,
  ];
  return lines.filter(Boolean).join("\n");
}

/* -------------------------------------------------------------------- save */

export function loadGame(raw: string | null): Game | null {
  if (!raw) return null;
  try {
    const g = JSON.parse(raw) as Game;
    if (g && g.v === 1 && g.player && Array.isArray(g.attrs)) return migrate(g);
  } catch {
    /* corrupt save: start again */
  }
  return null;
}

/** Careers saved before Phase 2 get the new people and counters, quietly. */
function migrate(g: Game): Game {
  const d = g as unknown as Record<string, unknown>;
  const def = (k: string, v: unknown) => {
    if (d[k] === undefined) d[k] = v;
  };
  let h = 7;
  for (const ch of g.player.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  if (d["people"] === undefined) {
    const rng = seeded(h);
    g.people = newPeople(rng, g.year, overallOf(g.attrs), g.manager || pick(rng, MANAGERS));
    g.manager = g.people.manager.name;
    if (g.clubId) placeRival(g, rng);
  }
  const m = g.meters as unknown as Record<string, unknown>;
  if (m["confidence"] === undefined) m["confidence"] = 50;
  def("streak", 0);
  def("followers", 500);
  def("posts", []);
  def("sponsor", null);
  def("invested", 0);
  def("investSafe", false);
  def("memories", []);
  def("flags", {});
  def("legacyPts", 0);
  def("curveballs", []);
  def("jan", null);
  def("intlGoals", 0);
  {
    const fm = g.people.family as unknown as Record<string, unknown>;
    if (fm["bond"] === undefined) fm["bond"] = 70;
    if (fm["job"] === undefined)
      fm["job"] = g.people.family.partner ? jobFor(g, g.people.family.partner) : "";
    // Children born before anyone was counting are given sensible birthdays.
    if (fm["born"] === undefined) {
      const n = g.people.family.kids.length;
      fm["born"] = g.people.family.kids.map((_, i) => g.year - 1 - (n - 1 - i) * 2);
    }
  }
  def("queue", []);
  def("seed", h);
  def("rngState", (h ^ (g.seasonNo * 2654435761)) >>> 0);
  def("challenge", null);
  def("pace", "full");
  def("base", "ENG");
  def("fixtures", []);
  def("strength", 0.5);
  def("seen", {});
  def("parentManager", null);
  def("deduction", 0);
  def("deadline", null);
  def("ballon", null);
  def("epilogue", null);
  def("goal", null);
  def("chant", null);
  def("story", null);
  def("pages", []);
  def("notes", {});
  def("owned", {});
  def("receipt", null);
  def("passed", []);
  if (d["euro"] === undefined) {
    // Israeli clubs used to keep their European place in two flags.
    const old = g.flags["euro"];
    g.euro =
      old && g.flags["euroYear"] === g.year - 1 && g.clubId
        ? {
            clubId: g.clubId,
            year: g.year,
            tier: old === 1 ? 1 : 2,
            name: old === 1 ? "Champions League" : "Europa League",
            via: "last season's finish",
            qual: true,
            reach: -1,
            conf: "UEFA",
          }
        : null;
    delete g.flags["euro"];
    delete g.flags["euroYear"];
  }
  // Posts written before handles were tidied up still carry the old one.
  g.posts = g.posts.map((p) => cleanHandle(g, p));
  // Goalkeepers saved before keepers had traits of their own get the nearest one.
  g.player.trait = traitFor(g.player.position, g.player.trait);
  // Anyone already earning a proper wage has had his first pay packet.
  if (g.wage >= 600 && g.seasonNo > 0 && !g.flags["waged"]) g.flags["waged"] = g.year - 1;
  if (g.report) {
    const r = g.report as unknown as Record<string, unknown>;
    if (r["notes"] === undefined) r["notes"] = [];
    if (r["rival"] === undefined) r["rival"] = null;
    if (r["ticker"] === undefined) r["ticker"] = [];
    if (r["followersFrom"] === undefined) r["followersFrom"] = g.followers;
    if (r["followersTo"] === undefined) r["followersTo"] = g.followers;
    if (r["verdict"] === undefined) r["verdict"] = "";
    if (r["devNote"] === undefined) r["devNote"] = "";
    if (r["table"] === undefined) r["table"] = null;
    if (r["matches"] === undefined) r["matches"] = [];
    if (r["seenTo"] === undefined) r["seenTo"] = 0;
  }
  // A season under way when games began recording who played: the games already shown are
  // settled as they stand (no goal is added to one), and counting carries on from here.
  if (g.clubId && g.fixtures?.some((m) => m.done && m.app === undefined)) {
    markGames(g, shareNow(g), 0);
    if (g.flags["offCs"] === undefined) g.flags["offCs"] = 0;
  }
  // Journal notes an earlier build cut off in mid-sentence are finished from the season's numbers.
  mendJournal(g);
  // A run-in story dealt by an earlier build said "three games left" whatever the fixture list said.
  for (const c of g.cards ?? []) {
    if (c.id !== "run_in" || !g.fixtures?.length || !/^Three games left\b/.test(c.body)) continue;
    const n = Math.max(0, g.fixtures.length - (c.fix ?? c.at ?? g.fixtures.length - 3));
    c.body = c.body.replace(
      /^Three games left\b/,
      `${COUNT_WORDS[n] ?? n} game${n === 1 ? "" : "s"} left`,
    );
  }
  return g;
}

/** Runs one step of a career with the career's own saved random stream. */
/** One move that cannot lose the career: if the rule throws, the state comes back untouched with the error. */
export function safeStep(g: Game, fn: (s: Game, rng: Rng) => Game): { g: Game; error: unknown } {
  try {
    return { g: step(g, fn), error: null };
  } catch (error) {
    return { g, error: error ?? new Error("unknown") };
  }
}

export function step(g: Game, fn: (s: Game, rng: Rng) => Game): Game {
  const r = rngFrom(g.rngState);
  const n = fn(g, r.rng);
  // News is written in many places: "a" and "an" are settled once, on the way out.
  return { ...n, news: n.news.map(articles), rngState: r.state() };
}
