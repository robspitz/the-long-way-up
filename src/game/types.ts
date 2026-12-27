export type Position = "GK" | "CB" | "FB" | "DM" | "CM" | "AM" | "W" | "ST";
export type Trait =
  "Pace Merchant" | "Playmaker" | "Poacher" | "Engine" | "Leader" | "Technician" | "Brick Wall";
export type Personality = "Professional" | "Maverick" | "Quiet" | "Showman";
export type Background = "Big Academy" | "Non-League Kid" | "Late Developer" | "Street Footballer";
export type Role = "Star" | "Starter" | "Rotation" | "Bench";
export type Cat = "phys" | "tech" | "ment";
export type MeterKey = "morale" | "fitness" | "trust" | "fans" | "media";
export type Gate = Trait | Personality;
export type Rng = () => number;
export type Mode = "open" | "northwest";

export interface PlayerSetup {
  name: string;
  nation: string;
  position: Position;
  foot: "Right" | "Left" | "Both";
  trait: Trait;
  personality: Personality;
  background: Background;
  mode: Mode;
}

/** Effects a choice can have. All optional; omitted means no change. */
export interface Fx {
  morale?: number;
  fitness?: number;
  trust?: number;
  fans?: number;
  media?: number;
  form?: number;
  /** Money in weeks of wage (negative = spend). */
  moneyW?: number;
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
}

export interface ChoiceDef {
  label: string;
  only?: Gate[];
  check?: { cat: Cat | "ovr"; diff?: number; bonus?: Partial<Record<Gate, number>> };
  win: [string, Fx];
  lose?: [string, Fx];
}

export interface CardDef {
  id: string;
  title: string;
  body: string;
  when?: (g: Game) => boolean;
  pos?: Position[];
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
}
export type CardKind = "event" | "moment" | "injury" | "tournament";
export interface Card {
  id: string;
  kind: CardKind;
  stage: string;
  title: string;
  body: string;
  choices: Choice[];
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
  apps: number;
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
  wageTo: number;
  wageNote: string | null;
  savingsFrom: number;
  savingsTo: number;
  finish: string;
  finishNotes: string[];
  trophies: string[];
  roleFrom: Role;
  roleTo: Role;
  intlText: string;
  intlCalled: boolean;
  intlChance: number;
}

export interface OutcomeView {
  success: boolean | null;
  text: string;
  deltas: { label: string; amount: string; good: boolean }[];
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
}

export type Phase =
  | "firstOffers"
  | "hub"
  | "window"
  | "training"
  | "cards"
  | "report"
  | "tournamentResult"
  | "legacy";

export interface Ending {
  kind: "retired" | "forced";
  text: string;
  title: string;
  blurb: string;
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
  cardMode: "season" | "tournament";
  outcome: OutcomeView | null;
  work: SeasonWork;
  report: Report | null;
  tournament: { name: string; stage: string; text: string; won: number } | null;
  ending: Ending | null;
}
