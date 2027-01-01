export type Position = "GK" | "CB" | "FB" | "DM" | "CM" | "AM" | "W" | "ST";
export type Trait =
  | "Pace Merchant"
  | "Playmaker"
  | "Poacher"
  | "Engine"
  | "Leader"
  | "Technician"
  | "Brick Wall"
  | "Shot-Stopper"
  | "Sweeper Keeper"
  | "Penalty Specialist"
  | "Cross Claimer";
export type Personality = "Professional" | "Maverick" | "Quiet" | "Showman";
export type Background = "Big Academy" | "Non-League Kid" | "Late Developer" | "Street Footballer";
/** How he got to his first contract. Saves from before this existed count as "scouted". */
export type Origin = "scouted" | "released" | "trial" | "late" | "family";
/** The dream in the sealed letter. */
export type DreamId = "worldcup" | "ballon" | "european" | "oneclub" | "home" | "numbers" | "caps";
export type Role = "Star" | "Starter" | "Rotation" | "Bench";
export type Cat = "phys" | "tech" | "ment";
export type MeterKey = "morale" | "fitness" | "trust" | "fans" | "media" | "confidence";
export type MgrStyle = "Hairdryer" | "Tactician" | "Man-Manager" | "Pragmatist";
export type AgentStyle = "Shark" | "Old School" | "Family Friend";
export type Gate = Trait | Personality;
export type Rng = () => number;
export type Mode = "open" | "northwest";
/** Quick: one event and one match moment a season. Full: two and three. */
export type Pace = "quick" | "full";

export interface PlayerSetup {
  name: string;
  nation: string;
  position: Position;
  foot: "Right" | "Left" | "Both";
  trait: Trait;
  personality: Personality;
  background: Background;
  mode: Mode;
  pace?: Pace;
  origin?: Origin;
  /** What he set out to do, written in a letter at sixteen. Missing on older saves. */
  dream?: DreamId;
}

/** Effects a choice can have. All optional; omitted means no change. */
export interface Fx {
  morale?: number;
  fitness?: number;
  trust?: number;
  fans?: number;
  media?: number;
  form?: number;
  /** Money in weeks of wage (negative = spend). Small spends are priced as shopping, not wages. */
  moneyW?: number;
  /** A fine or fee that really is counted in weeks of wage. */
  wageLinked?: boolean;
  /** A decisive match contribution, resolved by position. */
  star?: number;
  assists?: number;
  rating?: number;
  grow?: Cat;
  settle?: number;
  cup?: number;
  /** Fraction of the season missed. */
  missed?: number;
  prone?: number;
  /** Counts towards tournament progress. */
  won?: number;
  confidence?: number;
  /** Fraction of savings gained (positive) or lost (negative). */
  savingsPct?: number;
  /** Weeks of wage moved out of savings into a punt that resolves at season's end. */
  invest?: number;
  /** A safer home for the money above. */
  safe?: boolean;
  /** Fractional change in social following. */
  followers?: number;
  /** Nudges how the career is remembered. */
  legacy?: number;
  /** Remember a choice: sets flags[flag] to the current year. */
  flag?: string;
  unflag?: string;
  /** A line for the memory book (already filled in by the time it is applied). */
  memory?: string;
  /** A daft social post. */
  post?: string;
  /** Follow-up event id for next summer. */
  queue?: string;
  partner?: "meet" | "marry" | "split";
  kid?: number;
  /** Sponsor income in weeks of wage a year; negative drops the sponsor. */
  sponsor?: number;
  agent?: "new" | "family" | "super";
  /** Years added to the contract. */
  extend?: number;
  /** Things at home get better or worse. */
  bond?: number;
  /** A song of his own from the home end, or the loss of it. */
  chant?: "earn" | "lose";
  /** A card that follows later in the same season, by id. */
  then?: string;
  /** Fractional wage change. */
  wagePct?: number;
  /** Sets a release clause at this multiple of market value. */
  clause?: number;
  /** A night that helps the club's continental run along. */
  euro?: number;
  /** He won the continental final. */
  euroWon?: boolean;
  /** The club wins the cup, whatever the dice say. */
  trophy?: boolean;
  /** The club wins the league cup final he is playing in. */
  lcup?: boolean;
  /** League points taken off the club this season. */
  deduct?: number;
  /** Leave the club today for whoever will have you. */
  jump?: boolean;
  /** Deadline day: minutes lost. */
  dd?: number;
  /** Deadline day: how it ends. */
  ddEnd?: "done" | "hijack" | "collapse";
  /** Deadline day: fractional change to the wage on the table. */
  ddWage?: number;
  /** The Ballon d'Or result is read out. */
  ballon?: boolean;
}

export interface ChoiceDef {
  label: string;
  only?: Gate[];
  check?: {
    cat: Cat | "ovr";
    diff?: number;
    bonus?: Partial<Record<Gate, number>>;
    /** Overrides the attribute check with a chance worked out from the whole career. */
    p?: (g: Game) => number;
  };
  win: [string, Fx];
  lose?: [string, Fx];
}

export interface CardDef {
  id: string;
  title: string;
  body: string;
  when?: (g: Game) => boolean;
  pos?: Position[];
  /** Rare real-life curveball: the label it is remembered by. */
  curve?: string;
  /** Belongs to the summer, before a ball is kicked. */
  summer?: boolean;
  /** The team-mate in it leaves the club: he is in no story there afterwards. */
  departs?: boolean;
  /** Which version of the card this is, once one has been chosen: see `versions.ts`. */
  v?: string;
  choices: ChoiceDef[];
}

export interface Outcome {
  text: string;
  fx: Fx;
}
export interface Choice {
  label: string;
  tag: string | null;
  p: number | null;
  win: Outcome;
  lose: Outcome | null;
  /** What the choice touches, in plain words. */
  hint?: string;
}
export type CardKind =
  "event" | "moment" | "injury" | "tournament" | "life" | "crisis" | "deadline" | "ceremony";
export interface Card {
  id: string;
  kind: CardKind;
  stage: string;
  title: string;
  body: string;
  choices: Choice[];
  curve?: string;
  /** League games played before this card comes up. */
  at?: number;
  /** The league game this moment happens in. */
  fix?: number;
  minute?: number;
  /** Score when the moment arrives: [yours, theirs]. */
  score?: [number, number];
  /** Deadline day: the time, and minutes left before the window shuts. */
  clock?: { time: string; left: number };
  /** One part of a big match told in several: which part, of how many, and which match. */
  act?: { n: number; of: number; id: string };
  /** The opponent, when the game is not one of the league fixtures. */
  opp?: string;
  /** Set once the game is over: what the score strip says in place of a minute. */
  ft?: string;
  /** A once-in-a-blue-moon story. */
  rare?: boolean;
  /** The team-mate who leaves the club in this story. */
  gone?: string;
  /** Which version of the card this is, when it is not the original. */
  v?: string;
  /** This season's decision at home: what it is about, and who is in it. */
  personal?: { theme: string; who: { role: string; name: string }[] };
}

/** One league game of the season. */
export interface Match {
  /** Month, 0 = August. */
  m: number;
  /** Club id, or empty for a side that is in the division but not in the game. */
  opp: string;
  /** Opponent's name when it has no club id. */
  name?: string;
  home: boolean;
  gf: number;
  ga: number;
  /** Goals you scored in it. */
  mine: number;
  done: boolean;
  /** Whether he played in it: decided the moment the game is played, and never changed. */
  app?: boolean;
  /** League position after it. */
  pos: number;
  /** A match moment was decided here. */
  star?: boolean;
  note?: string;
}

export interface TableView {
  place: number;
  size: number;
  /** Automatic promotion places, play-off places and relegation places (0 = none). */
  up: number;
  playoff: number;
  down: number;
  /** Relegation play-off places, just above the drop. Missing on older saves. */
  rpo?: number;
}

export type OfferKind = "transfer" | "loan" | "free" | "renewal";
export type Stance = "open" | "clause" | "blocked" | "free";
export interface Offer {
  id: string;
  clubId: string;
  kind: OfferKind;
  role: Role;
  wage: number;
  years: number;
  reason: string;
  stance: Stance;
  clause: number | null;
  fee: number | null;
  haggled?: boolean;
  note?: string;
  /** The club walked away from the table. */
  gone?: boolean;
  /** His club has already said yes: the release clause was met. */
  forced?: boolean;
  /** The bid is from his club's rivals: only ever his own choice, and never forgiven. */
  rival?: boolean;
  /** What was said across the table, line by line. */
  talk?: string[];
  /** How many times the agent has gone back in about the squad role: two at most. */
  rolePush?: number;
  /** A counter-offer on the table, waiting for a yes or a no. */
  counter?: { role: Role; wage: number };
  /** His first club, or the one he served longest, asking him back late on. */
  home?: boolean;
}

/** A bigger offer he said no to: kept for the what-if on the legacy card. */
export interface Passed {
  year: number;
  age: number;
  clubId: string;
  /** The club he chose, or stayed at, instead. */
  stayed: string;
  /** He went somewhere else rather than staying put. */
  moved?: boolean;
  wage: number;
  role: Role;
  /** How much bigger the club was, in squad rating. */
  gap: number;
}

export interface SeasonRecord {
  season: string;
  age: number;
  clubId: string;
  leagueName: string;
  loan: boolean;
  apps: number;
  goals: number;
  assists: number;
  cs: number | null;
  rating: number;
  ovr: number;
  finish: string;
  trophies: string[];
  /** Arrived in the January window, from this club. */
  janFrom?: string;
  /** How many of the season's appearances were for the club he left. */
  janApps?: number;
  /** How many of the season's goals were for the club he left. */
  janGoals?: number;
  /** The league the club he left plays in. */
  janLeague?: string;
  /** He was only on loan at the club he left. */
  janLoan?: boolean;
  /** The season's first month, the month of the move, and its last month. */
  janSpan?: [string, string, string];
  /** Clean sheets kept for the club he left in mid-season. */
  janCs?: number;
  /** The months he was there, when he joined a season already under way ("Aug–Dec"). */
  months?: string;
  /** Goalkeepers only. */
  saves?: number;
  conceded?: number;
  /** International caps and goals won in this season, any summer tournament included. */
  caps?: number;
  intlGoals?: number;
  /** For the journal: the wage at the season's end, his value, the choice he made and how it read. Missing on older saves. */
  wage?: number;
  value?: number;
  choice?: string;
  note?: string;
  /** Double, Treble or Quadruple, when one season brought more than one trophy. */
  honour?: string;
  /** League hat-tricks in the season, and the best of them in words. */
  hats?: number;
  hat?: string;
}

/** A cap that came with a presentation. */
export interface CapMark {
  n: number;
  title: string;
  text: string;
}

export interface AttrChange {
  name: string;
  from: number;
  to: number;
  reason: string;
}

export interface Report {
  season: string;
  clubId: string;
  leagueName: string;
  story: string;
  /** League goals scored for the club he left mid-season: the ticker starts its count from here. */
  janGoals?: number;
  /** Goals this season that sit on no league game: cup ties and the like. */
  offGoals?: number;
  apps: number;
  /** Games the club played in all competitions. Missing on older saves. */
  games?: number;
  goals: number;
  assists: number;
  cs: number | null;
  rating: number;
  ovrFrom: number;
  ovrTo: number;
  attrChanges: AttrChange[];
  valueFrom: number;
  valueTo: number;
  wageFrom: number;
  /** The wage on the last day of the season, before any clause for going up or down. */
  wageWas?: number;
  wageTo: number;
  /** New terms from the club at the season's end: shown as a letter of their own. */
  terms?: { from: number; to: number; why: string; kind: "promotion" | "relegation" | "improved" };
  /** League hat-tricks in the season, and the best of them in words. */
  hats?: number;
  hat?: string;
  wageNote: string | null;
  savingsFrom: number;
  savingsTo: number;
  finish: string;
  finishNotes: string[];
  trophies: string[];
  /** Double, Treble or Quadruple. */
  honour?: string;
  roleFrom: Role;
  roleTo: Role;
  intlText: string;
  intlCalled: boolean;
  intlChance: number;
  /** Caps and goals for the country this season. */
  intlCaps?: number;
  intlGoals?: number;
  intlMark?: CapMark;
  notes: string[];
  /** The season's personal decision, and what he did about it. */
  home?: { title: string; chose: string; who: string };
  rival: { name: string; clubId: string; ovr: number; line: string; ahead: boolean } | null;
  ticker: { month: string; w: number; d: number; l: number; note: string | null }[];
  followersFrom: number;
  followersTo: number;
  /** One-word judgement on the season, matched to what actually happened. */
  verdict: string;
  /** Why the attributes moved the way they did. */
  devNote: string;
  table: TableView | null;
  matches: Match[];
  /** Games already seen between the cards; the ticker starts after these. */
  seenTo: number;
  /** A goalkeeper's numbers. Missing for outfield players and on older saves. */
  gk?: { saves: number; conceded: number; errors: number };
  /** How the season's goal turned out. */
  goal?: { text: string; met: boolean; result: string };
  /** Back pages the season's ending made, by id. */
  pages?: string[];
}

export interface OutcomeView {
  success: boolean | null;
  text: string;
  deltas: { label: string; amount: string; good: boolean }[];
  post?: string | null;
  /** A moment worth confetti. */
  big?: boolean;
  /** The back page it made, by id. */
  page?: string;
}

export interface SeasonWork {
  goals: number;
  assists: number;
  cs: number;
  rating: number;
  missed: number;
  cup: number;
  grow: { cat: Cat; reason: string }[];
  highlight: string | null;
  lowlight: string | null;
  injury: string | null;
  cupWon?: boolean;
  lcupWon?: boolean;
  euro?: number;
  euroWon?: boolean;
  /** Mistakes that ended up in the net. */
  errors?: number;
}

export type Phase =
  | "firstOffers"
  | "hub"
  | "window"
  | "janNews"
  | "training"
  | "cards"
  | "report"
  | "tournamentResult"
  | "after"
  | "legacy"
  | "epilogue"
  | "story";

export interface Ending {
  kind: "retired" | "forced";
  text: string;
  title: string;
  blurb: string;
  after?: { id: string; title: string; text: string } | null;
}

/** A big move being finished against the clock. */
export interface Deadline {
  offer: Offer;
  /** The club trying to steal the deal. */
  hijack: Offer | null;
  /** Minutes lost so far. */
  lost: number;
  step: number;
  request: boolean;
  result: "done" | "hijack" | "collapse" | null;
}

export interface Ballon {
  year: number;
  /** Finishing position, 1 to 30. */
  place: number;
  winner: string;
  winnerClub: string;
  shown: boolean;
}

export type EpilogueKind = "kid" | "academy" | "stand" | "street" | "forgotten";
/** The last screen: years later. */
export interface Epilogue {
  kind: EpilogueKind;
  year: number;
  age: number;
  title: string;
  paras: string[];
  clubId: string;
}

/** The one thing he set out to do this season. */
export interface SeasonGoal {
  kind: "apps" | "rival" | "fans" | "goals" | "assists" | "cs" | "rating" | "keep";
  text: string;
  target: number;
}

/** The career told as one page. */
export interface CareerStory {
  title: string;
  /** Ids of the back pages that made the story. */
  cuttings?: string[];
  paras: { head: string; text: string }[];
}

export type PressKind =
  | "promotion"
  | "title"
  | "relegation"
  | "cup"
  | "europe"
  | "derby"
  | "decider"
  | "pen"
  | "moment"
  | "ballon"
  | "tournament"
  | "survival";

/** One newspaper back page, kept in the scrapbook. */
export interface BackPage {
  id: string;
  seasonNo: number;
  year: number;
  date: string;
  paper: string;
  head: string;
  kind: PressKind;
  good: boolean;
  clubId: string;
  score?: string;
  paras: string[];
  caption: string;
  inside: string[];
  /** How big a day it was: decides what is kept and what makes the story page. */
  weight: number;
}

export interface Memory {
  year: number;
  text: string;
  kind: "moment" | "curveball" | "life";
  clubId: string;
  good: boolean;
}

export interface People {
  manager: { name: string; style: MgrStyle; since: number };
  rival: {
    name: string;
    clubId: string;
    ovr: number;
    potential: number;
    trophies: number;
    ahead: number;
    seasons: number;
    retired: boolean;
    /** Years older (+) or younger (-) than you. */
    ageDiff?: number;
    /** The year he became the comparison. */
    since?: number;
  };
  mentor: { name: string; role: string };
  agent: { name: string; style: AgentStyle };
  family: {
    parent: string;
    partner: string | null;
    /** The name of whoever turns up next. */
    crush: string;
    since: number;
    married: number | null;
    kids: string[];
    divorced: boolean;
    /** How things are at home, 0-100. Moves, form and fame wear it down. */
    bond: number;
    /** What the partner does for a living. */
    job: string;
    /** The year each child was born, in the order of kids. */
    born: number[];
  };
}

/** The club's continental season: what it is in, how it got there, how far it goes. */
export interface Euro {
  clubId: string;
  /** The year the season starts. */
  year: number;
  /** 1 is the top competition; 0 means the club did not qualify. */
  tier: 0 | 1 | 2 | 3;
  name: string;
  via: string;
  /** Starts in the qualifying rounds. */
  qual: boolean;
  /** Round reached: see rollReach. -1 until the season is dealt. */
  reach: number;
  conf: string;
}

/** The last thing bought, with the balance either side of it. */
export interface Receipt {
  id: string;
  name: string;
  cost: number;
  from: number;
  to: number;
  said: string;
  /** What the papers made of it, if they noticed. */
  press?: string;
}

export interface Game {
  v: 1;
  phase: Phase;
  player: PlayerSetup;
  age: number;
  year: number;
  seasonNo: number;
  attrs: number[];
  potential: number;
  peakOvr: number;
  clubId: string;
  parentClubId: string | null;
  parentFans: number;
  clubSeasons: number;
  prevClubId: string | null;
  role: Role;
  wage: number;
  contractYears: number;
  releaseClause: number | null;
  savings: number;
  meters: Record<MeterKey, number>;
  form: number;
  lastRating: number;
  history: SeasonRecord[];
  trophies: { year: number; name: string }[];
  caps: number;
  /** Goals scored for the country. */
  intlGoals: number;
  intlActive: boolean;
  clubMeta: Record<string, { league: string; tier: number }>;
  settled: Record<string, number>;
  manager: string;
  prone: number;
  maxFans: number;
  recentEvents: string[];
  recentMoments: string[];
  news: string[];
  offers: Offer[];
  training: string | null;
  cards: Card[];
  cardIndex: number;
  /** The January window is open: the rest of the season waits here. */
  jan: { cards: Card[]; index: number; at: number; total: number } | null;
  cardMode: "season" | "tournament" | "deadline" | "ceremony";
  outcome: OutcomeView | null;
  work: SeasonWork;
  report: Report | null;
  tournament: {
    name: string;
    stage: string;
    text: string;
    won: number;
    caps?: number;
    goals?: number;
    mark?: CapMark;
  } | null;
  ending: Ending | null;
  people: People;
  /** Consecutive match moments that came off (positive) or did not (negative). */
  streak: number;
  followers: number;
  posts: string[];
  sponsor: { name: string; yearly: number; years: number } | null;
  invested: number;
  investSafe: boolean;
  memories: Memory[];
  flags: Record<string, number>;
  legacyPts: number;
  curveballs: { id: string; label: string; year: number }[];
  queue: string[];
  seed: number;
  rngState: number;
  challenge: string | null;
  /** Set on a Daily Challenge run: the UK date it belongs to, and whether it is the scored attempt. */
  daily?: { day: string; scored: boolean };
  pace: Pace;
  /** The country you grew up playing in; it counts as home whatever the passport says. */
  base: string;
  fixtures: Match[];
  /** How good the team is this season: 0 = champions, 1 = bottom. */
  strength: number;
  /** How often each event and moment has come up. */
  seen: Record<string, number>;
  /** The manager waiting at your parent club while you are out on loan. */
  parentManager: People["manager"] | null;
  /** League points the club has had taken off this season. */
  deduction: number;
  deadline: Deadline | null;
  ballon: Ballon | null;
  epilogue: Epilogue | null;
  goal: SeasonGoal | null;
  /** What the home end sings about him, and where. */
  chant: { text: string; clubId: string; year: number } | null;
  story: CareerStory | null;
  /** The scrapbook of newspaper back pages. */
  pages: BackPage[];
  /** Names and places that go with a flag: where it happened, who was there. */
  notes: Record<string, string>;
  euro: Euro | null;
  /** What he owns: ladder rungs by group, counts by item id. */
  owned: Record<string, number>;
  receipt: Receipt | null;
  /** Bigger offers turned down. Missing on older saves. */
  passed?: Passed[];
}
