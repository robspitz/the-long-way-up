import { clubInfo } from "./core";
import type { Game } from "./types";

/**
 * Who really manages each top club in 2026/27: [name, the year he took the job, or 0 when unknown].
 * Taken from the published 2026/27 league tables of personnel. A club that is not listed, or whose
 * manager was vacant, interim or unclear, gets an invented manager like everybody else.
 * Real names only ever get generic manager behaviour: a style, a team talk, the sack.
 */
export const REAL_MANAGERS: Record<string, [string, number]> = {
  // Premier League
  arsenal: ["Mikel Arteta", 2019],
  "aston-villa": ["Unai Emery", 2022],
  bournemouth: ["Marco Rose", 2026],
  brentford: ["Keith Andrews", 2025],
  "brighton-hove-albion": ["Fabian Hürzeler", 2024],
  chelsea: ["Xabi Alonso", 2026],
  "coventry-city": ["Frank Lampard", 2024],
  "crystal-palace": ["Thomas Frank", 2026],
  everton: ["David Moyes", 2025],
  fulham: ["Álvaro Arbeloa", 2026],
  "hull-city": ["Sergej Jakirović", 2025],
  "leeds-united": ["Daniel Farke", 2023],
  liverpool: ["Andoni Iraola", 2026],
  "manchester-city": ["Enzo Maresca", 2026],
  "manchester-united": ["Mauricio Pochettino", 2026],
  "newcastle-united": ["Matthias Jaissle", 2026],
  "nottingham-forest": ["Oliver Glasner", 2026],
  sunderland: ["Régis Le Bris", 2024],
  "tottenham-hotspur": ["Roberto De Zerbi", 2026],
  // Championship
  "birmingham-city": ["Chris Davies", 2024],
  "blackburn-rovers": ["Mike Dodds", 2026],
  "bolton-wanderers": ["Steven Schumacher", 2025],
  "bristol-city": ["Louis Carey", 2026],
  burnley: ["Fabio Celestini", 2026],
  "cardiff-city": ["Brian Barry-Murphy", 2025],
  "charlton-athletic": ["Nathan Jones", 2024],
  "derby-county": ["John Eustace", 2025],
  "lincoln-city": ["Alan Sheehan", 2026],
  middlesbrough: ["Kim Hellberg", 2025],
  millwall: ["Alex Neil", 2024],
  "norwich-city": ["Jon Dahl Tomasson", 2026],
  portsmouth: ["John Mousinho", 2023],
  "preston-north-end": ["Graham Alexander", 2026],
  "queens-park-rangers": ["Julien Stéphan", 2025],
  "sheffield-united": ["Chris Wilder", 2025],
  southampton: ["Tonda Eckert", 2025],
  "stoke-city": ["Mark Robins", 2025],
  "swansea-city": ["Freyr Alexandersson", 2026],
  watford: ["Edward Iordănescu", 2026],
  "west-bromwich-albion": ["James Morrison", 2026],
  "west-ham-united": ["Scott Parker", 2026],
  "wolverhampton-wanderers": ["César Peixoto", 2026],
  wrexham: ["Phil Parkinson", 2021],
  // Scottish Premiership
  aberdeen: ["Mario Frick", 0],
  celtic: ["Martin O'Neill", 0],
  "dundee-united": ["Jim Goodwin", 0],
  falkirk: ["John McGlynn", 0],
  "heart-of-midlothian": ["Wouter Vrancken", 0],
  hibernian: ["Marink Reedijk", 0],
  kilmarnock: ["David Gray", 0],
  motherwell: ["Alfred Johansson", 0],
  rangers: ["Derek McInnes", 0],
  "st-johnstone": ["Simo Valakari", 0],
  "st-mirren": ["Craig McLeish", 0],
  // La Liga
  alaves: ["Quique Sánchez Flores", 0],
  "athletic-club": ["Edin Terzić", 0],
  "atletico-madrid": ["Diego Simeone", 0],
  barcelona: ["Hansi Flick", 0],
  "celta-vigo": ["Claudio Giráldez", 0],
  getafe: ["José Bordalás", 0],
  levante: ["Luís Castro", 0],
  malaga: ["Paco López", 0],
  osasuna: ["Jagoba Arrasate", 0],
  "racing-santander": ["José Alberto", 0],
  "rayo-vallecano": ["Beñat San José", 0],
  "real-betis": ["Manuel Pellegrini", 0],
  "real-madrid": ["José Mourinho", 0],
  "real-sociedad": ["Pellegrino Matarazzo", 0],
  sevilla: ["Luis García", 0],
  valencia: ["Javier Aguirre", 0],
  villarreal: ["Iñigo Pérez", 0],
  // Serie A
  "ac-milan": ["Ruben Amorim", 0],
  atalanta: ["Maurizio Sarri", 0],
  bologna: ["Raffaele Palladino", 0],
  cagliari: ["Fabio Pisacane", 0],
  fiorentina: ["Paolo Vanoli", 0],
  genoa: ["Daniele De Rossi", 0],
  inter: ["Cristian Chivu", 0],
  juventus: ["Luciano Spalletti", 0],
  lazio: ["Gennaro Gattuso", 0],
  lecce: ["Antonio Calabro", 0],
  napoli: ["Massimiliano Allegri", 0],
  parma: ["Alberto Gilardino", 0],
  roma: ["Gian Piero Gasperini", 0],
  torino: ["Ignazio Abate", 0],
  udinese: ["Paolo Zanetti", 0],
  // Bundesliga
  "1-fc-koln": ["René Wagner", 0],
  "bayer-leverkusen": ["Carles Martínez Novell", 0],
  "bayern-munich": ["Vincent Kompany", 0],
  "borussia-dortmund": ["Niko Kovač", 0],
  "borussia-monchengladbach": ["Alexander Blessin", 0],
  "eintracht-frankfurt": ["Adi Hütter", 0],
  "fc-augsburg": ["Manuel Baum", 0],
  "hamburger-sv": ["Merlin Polzin", 0],
  hoffenheim: ["Christian Ilzer", 0],
  "mainz-05": ["Urs Fischer", 0],
  "rb-leipzig": ["Martín Demichelis", 0],
  "sc-freiburg": ["Julian Schuster", 0],
  "schalke-04": ["Miron Muslić", 0],
  "union-berlin": ["Jess Thorup", 0],
  "vfb-stuttgart": ["Sebastian Hoeneß", 0],
  "werder-bremen": ["Daniel Thioune", 0],
  // Ligue 1
  auxerre: ["Will Still", 0],
  brest: ["Julien Lachuer", 0],
  "le-havre": ["Valérien Ismaël", 0],
  lens: ["Didier Digard", 0],
  lille: ["Davide Ancelotti", 0],
  lyon: ["Carlos Vicens", 0],
  marseille: ["Bruno Génésio", 0],
  monaco: ["Filipe Luís", 0],
  nice: ["Olivier Pantaloni", 0],
  "paris-saint-germain": ["Luis Enrique", 0],
  rennes: ["Walid Regragui", 0],
  strasbourg: ["Vítor Matos", 0],
  toulouse: ["Jens Berthel Askou", 0],
  // Eredivisie
  ajax: ["Míchel", 0],
  "az-alkmaar": ["Lee-Roy Echteld", 0],
  "fc-groningen": ["Dick Lukkien", 0],
  "fc-twente": ["John van den Brom", 0],
  "fc-utrecht": ["Mark Otten", 0],
  "fortuna-sittard": ["Danny Buijs", 0],
  "go-ahead-eagles": ["Joseph Oosting", 0],
  "nec-nijmegen": ["Dick Schreuder", 0],
  "pec-zwolle": ["Alex Pastoor", 0],
  "psv-eindhoven": ["Peter Bosz", 0],
  "sc-heerenveen": ["Robin Veldman", 0],
  "sparta-rotterdam": ["Rogier Meijer", 0],
  "willem-ii": ["Jurgen Streppel", 0],
  // Primeira Liga
  arouca: ["Vítor Severino", 0],
  benfica: ["Marco Silva", 0],
  braga: ["Franclim Carvalho", 0],
  "casa-pia": ["Filipe Coelho", 0],
  famalicao: ["Ricardo Silva", 0],
  "gil-vicente": ["Luís Pinto", 0],
  moreirense: ["Vasco Botelho da Costa", 0],
  porto: ["Francesco Farioli", 0],
  "rio-ave": ["Vasco Seabra", 0],
  "santa-clara": ["Petit", 0],
  "sporting-cp": ["Paulo Fonseca", 0],
};

const REAL_NAMES = new Set(Object.values(REAL_MANAGERS).map((m) => m[0]));
export const isRealManager = (name: string) => REAL_NAMES.has(name);

const START = 2026;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Nobody lasts for ever: the summer a club's real manager moves on, three to eleven years in, so a career that reaches the top still meets them. */
export const realUntil = (g: Game, clubId: string) => START + 3 + (hash(`${g.seed}:${clubId}`) % 9);

/** The real manager still in the job at a club, if there is one. */
export function realAt(g: Game, clubId: string): [string, number] | null {
  const r = REAL_MANAGERS[clubId];
  if (!r || g.flags[`gone:${clubId}`] !== undefined) return null;
  return g.year < realUntil(g, clubId) ? r : null;
}

/** Now and then a familiar face who has left his old job turns up at another good club. */
export function comeback(g: Game, clubId: string): string | null {
  if (g.year < START + 2 || g.year > START + 20) return null;
  if (clubInfo(g.clubMeta, clubId).rating < 62) return null;
  const n = hash(`${g.seed}:${clubId}:${g.year}:back`);
  if (n % 100 >= 40) return null;
  const free = Object.entries(REAL_MANAGERS)
    .filter(
      ([id, m]) =>
        id !== clubId &&
        !realAt(g, id) &&
        m[0] !== g.manager &&
        m[0] !== g.parentManager?.name &&
        g.notes[`back:${m[0]}`] === undefined,
    )
    .map(([, m]) => m[0]);
  return free.length ? (free[(n >>> 8) % free.length] ?? null) : null;
}

/** Invented managers, named for the country they work in: [first names, surnames]. */
const LOCAL_NAMES: Record<string, [string[], string[]]> = {
  ESP: [
    ["Julio", "Rafael", "Emilio", "Paco", "Andoni", "Chema", "Manolo", "Gorka"],
    [
      "Arrieta",
      "Ibarra",
      "Quintana",
      "Larrazabal",
      "Robledo",
      "Villalonga",
      "Cascante",
      "Belmonte",
    ],
  ],
  ITA: [
    ["Marco", "Sandro", "Gianluca", "Ezio", "Renzo", "Fausto"],
    ["Beltrami", "Corradini", "Fumagalli", "Malvestiti", "Trevisan", "Scarpelli", "Bonacina"],
  ],
  GER: [
    ["Dieter", "Uwe", "Jochen", "Holger", "Rainer", "Volker"],
    ["Kessler", "Brandstetter", "Althaus", "Pfeiffer", "Wiesinger", "Rademacher", "Steinhauer"],
  ],
  FRA: [
    ["Jean-Marc", "Thierry", "Pascal", "Didier", "Yannick", "Bruno"],
    ["Dufour", "Lacombe", "Vasseur", "Delattre", "Peyrelade", "Morvan", "Castaing"],
  ],
  NED: [
    ["Wim", "Henk", "Joop", "Arjen", "Sjaak", "Gertjan"],
    ["de Groot", "van Dijken", "Hoekstra", "Veenstra", "Brouwers", "Schoonhoven"],
  ],
  POR: [
    ["Paulo", "Rui", "Nuno", "Jorge", "Vitor", "Armando"],
    ["Seixas", "Pacheco", "Barroso", "Figueira", "Sarmento", "Teles", "Lacerda"],
  ],
  NOR: [
    ["Sven", "Kjetil", "Stig", "Morten", "Tore", "Geir"],
    ["Halvorsen", "Nygaard", "Kristoffersen", "Aasen", "Bakkerud", "Myklebust"],
  ],
  SWE: [
    ["Lars", "Anders", "Magnus", "Jonas", "Mikael", "Stefan"],
    ["Lindqvist", "Dahlgren", "Engstrom", "Hedlund", "Sjoberg", "Wallin"],
  ],
  DEN: [
    ["Jesper", "Morten", "Henrik", "Flemming", "Kasper", "Brian"],
    ["Bendtsen", "Kjeldsen", "Overgaard", "Lauritzen", "Thorup", "Mikkelsen"],
  ],
  CRO: [
    ["Zoran", "Dario", "Ivica", "Goran", "Mladen", "Tomislav"],
    ["Babic", "Peric", "Vukovic", "Maric", "Horvat", "Pavlovic", "Knezevic"],
  ],
  CZE: [
    ["Pavel", "Jiri", "Zdenek", "Miroslav", "Lubos"],
    ["Dvoracek", "Novotny", "Kratochvil", "Hruska", "Vesely"],
  ],
  POL: [
    ["Marek", "Jacek", "Waldemar", "Tomasz", "Ryszard"],
    ["Wisniewski", "Kowalczyk", "Zielonka", "Grabowski", "Pietrzak"],
  ],
  TUR: [
    ["Erol", "Hakan", "Mustafa", "Tayfun", "Cengiz", "Bulent"],
    ["Yildirim", "Aksoy", "Ozkaya", "Sarioglu", "Tekin", "Altintas"],
  ],
  GRE: [
    ["Nikos", "Giorgos", "Takis", "Stelios", "Babis"],
    ["Papadakis", "Karagiannis", "Vlachos", "Mavridis", "Kontos", "Zafeiriou"],
  ],
  ISR: [
    ["Avi", "Yossi", "Eli", "Moti", "Shlomi", "Ronny"],
    ["Mizrahi", "Peretz", "Dahan", "Shitrit", "Azoulay", "Golan", "Biton"],
  ],
  JPN: [
    ["Takeshi", "Hiroshi", "Kenji", "Masato", "Yasuhiro"],
    ["Moriyama", "Kuroda", "Takeda", "Ishikawa", "Nakagawa", "Uchiyama"],
  ],
  // Family name first.
  KOR: [
    ["Kim", "Park", "Choi", "Hwang", "Jung"],
    ["Sang-ho", "Dong-won", "Jae-hyun", "Byung-soo", "Tae-wook"],
  ],
  USA: [
    ["Chad", "Brad", "Greg", "Todd", "Kyle"],
    ["Brennan", "Kowalski", "Vanderhoek", "Mahoney", "Castellano"],
  ],
  AUS: [
    ["Shane", "Craig", "Darren", "Brett", "Wayne"],
    ["McAllister", "Trimboli", "Hargreaves", "Petrakis", "O'Halloran"],
  ],
  RSA: [
    ["Sipho", "Thabo", "Pieter", "Lucky", "Mandla", "Gavin"],
    ["Mokoena", "Dlamini", "van Rooyen", "Khumalo", "Naidoo", "Mabuza"],
  ],
  CHN: [
    ["Wei", "Jian", "Lei", "Hao", "Bo"],
    ["Zhang", "Liu", "Chen", "Sun", "Guo", "Xie"],
  ],
  IND: [
    ["Rajesh", "Sunil", "Anil", "Derrick", "Pradeep", "Subrata"],
    ["Fernandes", "Banerjee", "Singh", "Menon", "D'Souza", "Chatterjee"],
  ],
  MAR: [
    ["Rachid", "Hassan", "Youssef", "Aziz", "Jamal"],
    ["Benali", "El Amrani", "Tazi", "Bouzidi", "Chafik", "Lahlou"],
  ],
  SRB: [
    ["Dragan", "Zoran", "Nenad", "Slavoljub", "Milan", "Vladan"],
    ["Jovanovic", "Petrovic", "Stojanovic", "Milosevic", "Lazarevic", "Zivkovic", "Tasic"],
  ],
  UKR: [
    ["Oleh", "Serhiy", "Vasyl", "Yuriy", "Andriy"],
    ["Kovalenko", "Bondarenko", "Shevchuk", "Melnyk", "Tkachenko", "Hrytsenko"],
  ],
  RUS: [
    ["Sergei", "Valery", "Yuri", "Dmitri", "Oleg"],
    ["Karpenko", "Sokolov", "Lebedev", "Morozov", "Vinogradov", "Zaitsev"],
  ],
  NGA: [
    ["Emeka", "Kunle", "Sunday", "Ifeanyi", "Garba", "Tunde"],
    ["Okonkwo", "Adeyemi", "Balogun", "Nwosu", "Lawal", "Eze"],
  ],
  SCO: [
    ["Dougie", "Hamish", "Shuggie", "Callum", "Fraser", "Gordon"],
    ["McStay", "Calder", "Strachan-Reid", "Dalziel", "Auchterlonie", "McGlashan", "Kirkwood"],
  ],
};
const KIN: Record<string, string> = {
  ARG: "ESP",
  MEX: "ESP",
  URU: "ESP",
  HON: "ESP",
  WAL: "ENG",
  IRL: "ENG",
  NZL: "AUS",
  BRA: "POR",
  AUT: "GER",
  SUI: "GER",
  BEL: "FRA",
  CYP: "GRE",
};
/** The Gulf hires from all over. */
const HIRED = ["ESP", "ITA", "POR", "FRA", "NED", "GER", "CRO"];
/** British dugouts keep the old list. */
const BRITISH = [
  "Big Ron Tibbs",
  "Graham Pickles",
  "Alan Furlong",
  "Terry Whitmore",
  "Phil Scargill",
  "Neville Cropper",
  "Keith Bostock",
  "Tony Mancuso",
  "Gary Ollerenshaw",
  "Stuart Pring",
  "Barry Thackeray",
  "Colin Shufflebottom",
];

/** An invented manager whose name fits the country the club plays in. */
export function localManager(
  country: string,
  rng: () => number,
  not?: string | readonly string[],
): string {
  const barred = (typeof not === "string" ? [not] : (not ?? [])).filter(Boolean);
  const last = (n: string) => n.trim().split(" ").pop() ?? n;
  // Never the man who has just gone, and never somebody who could be taken for his brother.
  const clash = (n: string) => barred.some((b) => b === n || last(b) === last(n));
  const at = <T>(xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)] as T;
  for (let i = 0; i < 6; i++) {
    let name: string;
    if (country === "ENG") name = at(BRITISH);
    else {
      const land = country === "KSA" || country === "QAT" ? at(HIRED) : (KIN[country] ?? country);
      const pool = LOCAL_NAMES[land];
      name = pool ? `${at(pool[0])} ${at(pool[1])}` : at(BRITISH);
    }
    if (!clash(name)) return name;
  }
  // A club that has been through the whole list still gets somebody new, without another throw.
  const left = BRITISH.find((n) => !clash(n));
  if (left) return left;
  for (const f of SPARE_FIRST)
    for (const l of SPARE_LAST) if (!clash(`${f} ${l}`)) return `${f} ${l}`;
  return `${SPARE_FIRST[barred.length % SPARE_FIRST.length]} ${SPARE_LAST[0]} Jr`;
}
const SPARE_FIRST = ["Dennis", "Malcolm", "Clive", "Derek", "Trevor", "Roy"];
const SPARE_LAST = [
  "Hargreaves",
  "Entwistle",
  "Ramsbottom",
  "Birtwistle",
  "Clegg",
  "Openshaw",
  "Garside",
  "Fazackerley",
];
