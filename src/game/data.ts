import type { Background, Cat, Fx, Game, Personality, Position, Trait } from "./types";

export const POSITIONS: { id: Position; name: string; blurb: string; x: number; y: number }[] = [
  { id: "ST", name: "Striker", blurb: "Judged entirely on goals. No pressure.", x: 50, y: 12 },
  { id: "W", name: "Winger", blurb: "Beat a man, cross it, blame the striker.", x: 16, y: 24 },
  { id: "AM", name: "Attacking Mid", blurb: "The clever one. Does not track back.", x: 50, y: 32 },
  { id: "CM", name: "Central Mid", blurb: "Runs all day so others can look good.", x: 76, y: 46 },
  {
    id: "DM",
    name: "Defensive Mid",
    blurb: "Breaks things up. Occasionally legally.",
    x: 50,
    y: 58,
  },
  { id: "FB", name: "Full-Back", blurb: "A winger who was told to defend.", x: 16, y: 68 },
  { id: "CB", name: "Centre-Back", blurb: "Heads it. Kicks it. Shouts.", x: 62, y: 76 },
  { id: "GK", name: "Goalkeeper", blurb: "Different shirt, different breed.", x: 50, y: 91 },
];

export const POS_NAME: Record<Position, string> = {
  GK: "goalkeeper",
  CB: "centre-back",
  FB: "full-back",
  DM: "defensive midfielder",
  CM: "midfielder",
  AM: "number ten",
  W: "winger",
  ST: "striker",
};

export const ATTRS: Record<Position, [string, Cat][]> = {
  GK: [
    ["Reflexes", "phys"],
    ["Handling", "tech"],
    ["Positioning", "ment"],
    ["Distribution", "tech"],
    ["Command", "ment"],
    ["Composure", "ment"],
  ],
  CB: [
    ["Tackling", "tech"],
    ["Heading", "phys"],
    ["Positioning", "ment"],
    ["Strength", "phys"],
    ["Pace", "phys"],
    ["Composure", "ment"],
  ],
  FB: [
    ["Pace", "phys"],
    ["Tackling", "tech"],
    ["Crossing", "tech"],
    ["Stamina", "phys"],
    ["Positioning", "ment"],
    ["Dribbling", "tech"],
  ],
  DM: [
    ["Tackling", "tech"],
    ["Passing", "tech"],
    ["Positioning", "ment"],
    ["Stamina", "phys"],
    ["Strength", "phys"],
    ["Composure", "ment"],
  ],
  CM: [
    ["Passing", "tech"],
    ["Vision", "ment"],
    ["Stamina", "phys"],
    ["Tackling", "tech"],
    ["Shooting", "tech"],
    ["Composure", "ment"],
  ],
  AM: [
    ["Vision", "ment"],
    ["Passing", "tech"],
    ["Dribbling", "tech"],
    ["Shooting", "tech"],
    ["Composure", "ment"],
    ["Pace", "phys"],
  ],
  W: [
    ["Pace", "phys"],
    ["Dribbling", "tech"],
    ["Crossing", "tech"],
    ["Shooting", "tech"],
    ["Stamina", "phys"],
    ["Flair", "ment"],
  ],
  ST: [
    ["Shooting", "tech"],
    ["Pace", "phys"],
    ["Heading", "phys"],
    ["Composure", "ment"],
    ["Strength", "phys"],
    ["Movement", "ment"],
  ],
};

export const ATTR_WEIGHTS = [0.24, 0.22, 0.18, 0.16, 0.12, 0.08];

export const TRAITS: { id: Trait; blurb: string; boosts: string[]; gk?: boolean }[] = [
  {
    id: "Pace Merchant",
    blurb: "Fast. Possibly only fast. But very fast.",
    boosts: ["Pace", "Stamina", "Reflexes"],
  },
  {
    id: "Playmaker",
    blurb: "Sees passes other people need a replay for.",
    boosts: ["Passing", "Vision", "Distribution"],
  },
  {
    id: "Poacher",
    blurb: "Does nothing for 89 minutes, then scores.",
    boosts: ["Shooting", "Movement", "Composure"],
  },
  {
    id: "Engine",
    blurb: "Lungs like a pair of industrial bellows.",
    boosts: ["Stamina", "Tackling", "Positioning"],
  },
  {
    id: "Leader",
    blurb: "Points a lot. People tend to go where pointed.",
    boosts: ["Composure", "Command", "Positioning"],
  },
  {
    id: "Technician",
    blurb: "First touch like a cushion. Hates the gym.",
    boosts: ["Dribbling", "Passing", "Handling", "Crossing"],
  },
  {
    id: "Brick Wall",
    blurb: "Things hit you and stop.",
    boosts: ["Strength", "Tackling", "Heading", "Reflexes"],
  },
  {
    id: "Shot-Stopper",
    blurb: "Gets a hand to things he has no business reaching.",
    boosts: ["Reflexes", "Positioning"],
    gk: true,
  },
  {
    id: "Sweeper Keeper",
    blurb: "Plays a high line. Sometimes the centre-halves find out afterwards.",
    boosts: ["Distribution", "Composure"],
    gk: true,
  },
  {
    id: "Penalty Specialist",
    blurb: "Keeps a notebook. Stares at takers until they blink.",
    boosts: ["Reflexes", "Composure"],
    gk: true,
  },
  {
    id: "Cross Claimer",
    blurb: "Comes for everything, shouting. Usually gets it.",
    boosts: ["Command", "Handling"],
    gk: true,
  },
];

/** The traits a position can have: goalkeepers get their own four, and nobody else gets those. */
export const traitsFor = (pos: Position) => TRAITS.filter((t) => !!t.gk === (pos === "GK"));

/** Outfield traits a goalkeeper's trait stands in for when an option is reserved for them. */
export const TRAIT_KIN: Partial<Record<Trait, Trait[]>> = {
  "Shot-Stopper": ["Brick Wall"],
  "Sweeper Keeper": ["Playmaker", "Technician"],
  "Penalty Specialist": ["Poacher"],
  "Cross Claimer": ["Leader"],
};
/** What a goalkeeper saved before keepers had traits of their own turns into. */
export const GK_TRAIT_FOR: Partial<Record<Trait, Trait>> = {
  "Pace Merchant": "Sweeper Keeper",
  Playmaker: "Sweeper Keeper",
  Technician: "Sweeper Keeper",
  Poacher: "Penalty Specialist",
  Engine: "Shot-Stopper",
  "Brick Wall": "Shot-Stopper",
  Leader: "Cross Claimer",
};

export const PERSONALITIES: { id: Personality; blurb: string }[] = [
  { id: "Professional", blurb: "Early nights, ice baths, a five-year plan." },
  { id: "Maverick", blurb: "Brilliant on your day. You choose the day." },
  { id: "Quiet", blurb: "Lets the football do the talking. It mumbles." },
  { id: "Showman", blurb: "Never knowingly under-celebrated." },
];

export const BACKGROUNDS: { id: Background; blurb: string; start: [number, number] }[] = [
  {
    id: "Big Academy",
    blurb: "Coached since age seven. Polished, pampered, starts highest.",
    start: [60, 62],
  },
  {
    id: "Street Footballer",
    blurb: "Learned on concrete. Gifted feet, loose relationship with instructions.",
    start: [56, 59],
  },
  {
    id: "Non-League Kid",
    blurb: "Men's football at 15. Tough, fit, kicked regularly.",
    start: [54, 57],
  },
  {
    id: "Late Developer",
    blurb: "Starts lowest, keeps improving longest. The tortoise option.",
    start: [52, 54],
  },
];

export interface Nation {
  name: string;
  conf: "UEFA" | "CONMEBOL" | "CAF" | "AFC" | "CONCACAF";
  /** Overall needed to be a realistic pick. */
  lvl: number;
  /** 1-5 tournament strength. */
  str: number;
  home: string[];
  friendly: string[];
}
const N = (
  name: string,
  conf: Nation["conf"],
  lvl: number,
  str: number,
  home: string[] = [],
  friendly: string[] = [],
): Nation => ({ name, conf, lvl, str, home, friendly });
const UK = ["ENG", "SCO"];

export const NATIONS: Nation[] = [
  N("Argentina", "CONMEBOL", 83, 5, ["ARG"], ["ESP"]),
  N("Australia", "AFC", 70, 2, ["AUS"], UK),
  N("Austria", "UEFA", 76, 3, ["AUT"], ["GER"]),
  N("Belgium", "UEFA", 79, 4, ["BEL"], ["FRA", "NED"]),
  N("Brazil", "CONMEBOL", 83, 5, ["BRA"], ["POR"]),
  N("Canada", "CONCACAF", 71, 2, [], ["USA", "ENG", "SCO"]),
  N("Colombia", "CONMEBOL", 77, 3, [], ["ESP"]),
  N("Croatia", "UEFA", 77, 4, ["CRO"]),
  N("Czechia", "UEFA", 74, 3, ["CZE"]),
  N("Denmark", "UEFA", 76, 3, ["DEN"]),
  N("Egypt", "CAF", 73, 3),
  N("England", "UEFA", 81, 5, UK),
  N("France", "UEFA", 83, 5, ["FRA"]),
  N("Germany", "UEFA", 82, 5, ["GER"]),
  N("Ghana", "CAF", 72, 2, [], UK),
  N("Greece", "UEFA", 73, 2, ["GRE"]),
  N("Ireland", "UEFA", 68, 2, UK),
  N("Israel", "UEFA", 70, 2, ["ISR"]),
  N("Italy", "UEFA", 81, 4, ["ITA"]),
  N("Ivory Coast", "CAF", 75, 3, [], ["FRA"]),
  N("Jamaica", "CONCACAF", 66, 1, [], UK),
  N("Japan", "AFC", 75, 3, ["JPN"]),
  N("Mexico", "CONCACAF", 73, 3, [], ["ESP"]),
  N("Morocco", "CAF", 77, 4, [], ["FRA", "ESP"]),
  N("Netherlands", "UEFA", 80, 4, ["NED"]),
  N("Nigeria", "CAF", 75, 3, [], UK),
  N("Northern Ireland", "UEFA", 65, 1, UK),
  N("Norway", "UEFA", 75, 3, ["NOR"]),
  N("Poland", "UEFA", 73, 3, ["POL"]),
  N("Portugal", "UEFA", 81, 4, ["POR"]),
  N("Scotland", "UEFA", 71, 2, UK),
  N("Senegal", "CAF", 76, 3, [], ["FRA"]),
  N("South Korea", "AFC", 74, 3, ["KOR"]),
  N("Spain", "UEFA", 83, 5, ["ESP"]),
  N("Sweden", "UEFA", 74, 3, ["SWE"]),
  N("Switzerland", "UEFA", 77, 3, ["SUI"], ["GER", "FRA", "ITA"]),
  N("Turkey", "UEFA", 76, 3, ["TUR"]),
  N("Ukraine", "UEFA", 75, 3),
  N("Uruguay", "CONMEBOL", 78, 4, [], ["ESP"]),
  N("USA", "CONCACAF", 74, 3, ["USA"], UK),
  N("Wales", "UEFA", 69, 2, UK),
];
export const NATION_BY_NAME: Record<string, Nation> = Object.fromEntries(
  NATIONS.map((n) => [n.name, n]),
);

// Careers saved before the rename still say "United States".
const usa = NATION_BY_NAME["USA"];
if (usa) NATION_BY_NAME["United States"] = usa;

/** flagcdn.com country codes, for the small flag beside a nationality. */
export const FLAG: Record<string, string> = {
  England: "gb-eng",
  Scotland: "gb-sct",
  Wales: "gb-wls",
  Ireland: "ie",
  "Northern Ireland": "gb-nir",
  Israel: "il",
  Argentina: "ar",
  Australia: "au",
  Austria: "at",
  Belgium: "be",
  Brazil: "br",
  Canada: "ca",
  Colombia: "co",
  Croatia: "hr",
  Czechia: "cz",
  Denmark: "dk",
  Egypt: "eg",
  France: "fr",
  Germany: "de",
  Ghana: "gh",
  Greece: "gr",
  Italy: "it",
  "Ivory Coast": "ci",
  Jamaica: "jm",
  Japan: "jp",
  Mexico: "mx",
  Morocco: "ma",
  Netherlands: "nl",
  Nigeria: "ng",
  Norway: "no",
  Poland: "pl",
  Portugal: "pt",
  Senegal: "sn",
  "South Korea": "kr",
  Spain: "es",
  Sweden: "se",
  Switzerland: "ch",
  Turkey: "tr",
  Ukraine: "ua",
  Uruguay: "uy",
  USA: "us",
  "United States": "us",
};

/** National shirts: [shirt, trim]. */
export const NATION_KIT: Record<string, [string, string]> = {
  Argentina: ["#75AADB", "#FFFFFF"],
  Australia: ["#FFCD00", "#00843D"],
  Austria: ["#ED2939", "#FFFFFF"],
  Belgium: ["#E30613", "#000000"],
  Brazil: ["#FFDF00", "#009C3B"],
  Canada: ["#D80621", "#FFFFFF"],
  Colombia: ["#FCD116", "#003893"],
  Croatia: ["#FFFFFF", "#E30613"],
  Czechia: ["#D7141A", "#11457E"],
  Denmark: ["#C8102E", "#FFFFFF"],
  Egypt: ["#CE1126", "#000000"],
  England: ["#FFFFFF", "#1B2A5C"],
  France: ["#21304D", "#FFFFFF"],
  Germany: ["#FFFFFF", "#111111"],
  Ghana: ["#FFFFFF", "#111111"],
  Greece: ["#FFFFFF", "#0D5EAF"],
  Ireland: ["#169B62", "#FFFFFF"],
  Israel: ["#0038B8", "#FFFFFF"],
  Italy: ["#0066B2", "#FFFFFF"],
  "Ivory Coast": ["#F77F00", "#009E60"],
  Jamaica: ["#FED100", "#009B3A"],
  Japan: ["#1B2A6B", "#FFFFFF"],
  Mexico: ["#006847", "#FFFFFF"],
  Morocco: ["#C1272D", "#006233"],
  Netherlands: ["#F36C21", "#FFFFFF"],
  Nigeria: ["#008751", "#FFFFFF"],
  "Northern Ireland": ["#00A651", "#FFFFFF"],
  Norway: ["#BA0C2F", "#00205B"],
  Poland: ["#FFFFFF", "#DC143C"],
  Portugal: ["#C8102E", "#046A38"],
  Scotland: ["#0B1F4B", "#FFFFFF"],
  Senegal: ["#FFFFFF", "#00853F"],
  "South Korea": ["#CD2E3A", "#0047A0"],
  Spain: ["#C60B1E", "#FFC400"],
  Sweden: ["#FECC02", "#006AA7"],
  Switzerland: ["#D52B1E", "#FFFFFF"],
  Turkey: ["#E30A17", "#FFFFFF"],
  Ukraine: ["#FFD700", "#0057B7"],
  Uruguay: ["#7BAFD4", "#000000"],
  USA: ["#FFFFFF", "#0A3161"],
  Wales: ["#C8102E", "#00B140"],
};

export const MODES: { id: "open" | "northwest"; name: string; blurb: string }[] = [
  {
    id: "open",
    name: "The Long Way Up",
    blurb:
      "Go anywhere. Spain, Germany, Saudi Arabia, Gateshead. The whole world is your away day.",
  },
  {
    id: "northwest",
    name: "Never Leave The North West",
    blurb:
      "Every club for your whole career is in the North West. Your mum can always get to the match, and will.",
  },
];

export const PACES: { id: "quick" | "full"; name: string; blurb: string }[] = [
  {
    id: "quick",
    name: "Quick",
    blurb: "One event and one match moment a season. A whole career in a tea break.",
  },
  {
    id: "full",
    name: "Full",
    blurb: "Two events and three match moments a season. The long way, as advertised.",
  },
];

export const CONTINENTAL: Record<Nation["conf"], string> = {
  UEFA: "Euros",
  CONMEBOL: "Copa America",
  CAF: "Africa Cup of Nations",
  AFC: "Asian Cup",
  CONCACAF: "Gold Cup",
};

export const SURNAMES = [
  "Hargreaves",
  "Okafor",
  "Pemberton",
  "Dzanic",
  "Mullins",
  "Ashworth",
  "Baptiste",
  "Kowalski",
  "Tindall",
  "Navarro",
  "Whitlock",
  "Adeyemi",
  "Castellanos",
  "Proudfoot",
  "Lindqvist",
  "Brannigan",
  "Osei",
  "Fairclough",
  "Moretti",
  "Stubbs",
  "Ravensdale",
  "Duarte",
  "McAllister",
  "Yilmaz",
  "Entwistle",
  "Sorensen",
  "Garrity",
  "Mbeki",
  "Holloway",
  "Petrov",
];
export const MANAGERS = [
  "Big Ron Tibbs",
  "Graham Pickles",
  "Dougie McStay",
  "Alan Furlong",
  "Terry Whitmore",
  "Sven Halvorsen",
  "Marco Beltrami",
  "Julio Arrieta",
  "Dieter Kessler",
  "Phil Scargill",
  "Neville Cropper",
  "Jean-Marc Dufour",
  "Paulo Seixas",
  "Wim de Groot",
  "Keith Bostock",
  "Tony Mancuso",
  "Gary Ollerenshaw",
  "Rafael Ibarra",
  "Stuart Pring",
  "Hamish Calder",
  "Lars Bendtner",
  "Barry Thackeray",
  "Emilio Quintana",
  "Colin Shufflebottom",
];

export interface TrainingDef {
  id: string;
  name: string;
  blurb: string;
  /** Plain-words summary of what it changes. */
  effect: string;
  /** The attribute group it grows, if any. */
  cat: Cat | null;
  fx: Fx;
  when?: (g: Game) => boolean;
}

/** Summer plans. Four are on offer each year, and never the same four twice running. */
export const TRAINING: TrainingDef[] = [
  {
    id: "tech",
    name: "Extra ball work",
    blurb: "Stay behind with a bag of balls and a grudge.",
    effect: "Technical attributes grow",
    cat: "tech",
    fx: {},
    when: (g) => g.player.position !== "GK",
  },
  {
    id: "phys",
    name: "Gym and running",
    blurb: "Hills, weights and a man with a whistle.",
    effect: "Physical attributes grow, Fitness up",
    cat: "phys",
    fx: { fitness: 8 },
  },
  {
    id: "ment",
    name: "Video analysis",
    blurb: "A dark room, a laptop, your own mistakes in slow motion.",
    effect: "Mental attributes grow, Manager Trust up",
    cat: "ment",
    fx: { trust: 5 },
  },
  {
    id: "rest",
    name: "Rest and recovery",
    blurb: "Physio, sleep, vegetables.",
    effect: "Big Fitness boost, Morale up, no growth bonus",
    cat: null,
    fx: { fitness: 18, morale: 5 },
  },
  {
    id: "fun",
    name: "Enjoy the summer",
    blurb: "Ibiza, a wedding, Ibiza again.",
    effect: "Morale soars, Fitness drops, Media up",
    cat: null,
    fx: { morale: 14, fitness: -10, media: 4 },
  },
  {
    id: "setpieces",
    name: "Set pieces with {mentor}",
    blurb: "Forty free-kicks a morning at a wall made of wheelie bins.",
    effect: "Technical attributes grow, Confidence up",
    cat: "tech",
    fx: { confidence: 5 },
    when: (g) => g.player.position !== "GK",
  },
  {
    id: "sprint",
    name: "A sprint coach in a car park",
    blurb: "He has a stopwatch, a clipboard and no interest in football.",
    effect: "Physical attributes grow, Fitness up a little",
    cat: "phys",
    fx: { fitness: 4, moneyW: -1 },
  },
  {
    id: "yoga",
    name: "Yoga, reluctantly",
    blurb: "A church hall, a mat, and a hamstring that has never been asked nicely before.",
    effect: "Fitness up, fewer injuries, no growth bonus",
    cat: null,
    fx: { fitness: 12, morale: 2, prone: -1 },
  },
  {
    id: "mates",
    name: "Five-a-side with your old mates",
    blurb: "Tuesday nights on the cage pitch. Nobody passes. Everybody shouts.",
    effect: "Morale and Fan Love up, Fitness down a touch",
    cat: null,
    fx: { morale: 10, fans: 3, fitness: -3 },
  },
  {
    id: "academy",
    name: "Summer school with the under-18s coach",
    blurb: "Extra sessions while everyone else is on a sun lounger.",
    effect: "Technical attributes grow, Manager Trust up",
    cat: "tech",
    fx: { trust: 4 },
    when: (g) => g.age <= 19,
  },
  {
    id: "badges",
    name: "Start your coaching badges",
    blurb: "Cones, a bib, and a class of twelve-year-olds who have never heard of you.",
    effect: "Mental attributes grow, Manager Trust up",
    cat: "ment",
    fx: { trust: 3 },
    when: (g) => g.age >= 27,
  },
  {
    id: "captains",
    name: "Sit in on the captains' meetings",
    blurb: "A lot of nodding. You learn what the gaffer says when the door is shut.",
    effect: "Mental attributes grow, Confidence up",
    cat: "ment",
    fx: { confidence: 3, trust: 2 },
    when: (g) => g.age >= 21 && g.age <= 30,
  },
  // Goalkeepers train with goalkeepers. New plans go at the end: saves remember plans by position.
  {
    id: "gk_handling",
    name: "Handling with {mentor}",
    blurb: "Two hundred catches a morning, wet ball, no gloves on Fridays.",
    effect: "Technical attributes grow (Handling, Distribution)",
    cat: "tech",
    fx: {},
    when: (g) => g.player.position === "GK",
  },
  {
    id: "gk_distribution",
    name: "Distribution work",
    blurb:
      "Sixty-yard passes at a traffic cone, which makes fewer runs than your winger but holds its position.",
    effect: "Technical attributes grow, Confidence up",
    cat: "tech",
    fx: { confidence: 4 },
    when: (g) => g.player.position === "GK",
  },
  {
    id: "gk_shots",
    name: "Shot-stopping with the keeper coach",
    blurb: "He fires them from eight yards and says 'again' in the voice of a man who slept well.",
    effect: "Physical attributes grow (Reflexes), Fitness up a little",
    cat: "phys",
    fx: { fitness: 4 },
    when: (g) => g.player.position === "GK",
  },
  {
    id: "gk_crosses",
    name: "Claiming crosses",
    blurb:
      "A bag of balls, a wide man, and three academy centre-halves paid in sandwiches to get in your way.",
    effect: "Mental attributes grow (Command, Positioning), Manager Trust up",
    cat: "ment",
    fx: { trust: 3 },
    when: (g) => g.player.position === "GK",
  },
];
