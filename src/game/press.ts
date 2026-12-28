import { clubInfo, getClub } from "./core";
import { isRealManager } from "./managers";
import { isSummerLeague, MONTHS } from "./season";
import type { BackPage, Game, PressKind } from "./types";

/** A small, stable hash: the back pages never touch the career's dice. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const at = <T>(xs: readonly T[], n: number): T | undefined => xs[n % Math.max(1, xs.length)];

type Puns = { good: string[]; bad: string[] };

/** Puns on a first name. The sub-editor has been waiting years for this lad. */
const FIRST: [RegExp, Puns][] = [
  [
    /^rob(ert|bie|by)?$/,
    {
      good: ["DAYLIGHT ROB-BERY", "SMASH AND ROB", "ROB OF THE ROVERS", "ROB-USTLY DONE"],
      bad: ["ROB-BED AT THE DEATH", "ROB-BED BLIND", "ABSOLUTE ROB-BISH"],
    },
  ],
  [
    /^jack(ie|son)?$/,
    {
      good: ["JACK-POT", "JACK THE LAD", "JACK IN THE BOX"],
      bad: ["HIT THE ROAD, JACK", "JACK OF ALL TRADES, MASTER OF NONE"],
    },
  ],
  [/^harry$/, { good: ["HARRY-CANE SEASON", "WHEN HARRY MET GLORY"], bad: ["HARRY-ED ALL NIGHT"] }],
  [
    /^(tom|tommy|thomas)$/,
    { good: ["TOM TERRIFIC", "TOM-ORROW BELONGS TO HIM"], bad: ["TOM-FOOLERY", "DOUBTING THOMAS"] },
  ],
  [
    /^(ben|benny|benjamin)$/,
    {
      good: ["BIG BEN STRIKES", "BEN-EFIT OF THE DOUBT"],
      bad: ["BEN THERE, LOST THAT", "BEN AND GONE"],
    },
  ],
  [
    /^(sam|sammy|samuel)$/,
    { good: ["SAM-SATIONAL", "PLAY IT AGAIN, SAM"], bad: ["SAM OLD STORY"] },
  ],
  [
    /^max(well)?$/,
    { good: ["MAX-IMUM POINTS", "TO THE MAX"], bad: ["MAX-IMUM DAMAGE", "MAX-ED OUT"] },
  ],
  [
    /^(will|william|billy)$/,
    {
      good: ["WILL POWER", "WHERE THERE'S A WILL"],
      bad: ["AGAINST HIS WILL", "LAST WILL AND TESTAMENT"],
    },
  ],
  [
    /^(joe|joey|joseph)$/,
    { good: ["NOT JOE-KING", "G.I. JOE"], bad: ["SAY IT AIN'T SO, JOE", "AVERAGE JOE"] },
  ],
  [
    /^(dan|danny|daniel)$/,
    { good: ["DAN AND DUSTED", "FINE AND DAN-DY"], bad: ["DAN AND OUT", "OH DANNY BOY"] },
  ],
  [
    /^luke$/,
    { good: ["LUKE WHO'S HERE", "GOOD LUKE TO THE REST"], bad: ["OUT OF LUKE", "LUKE AWAY NOW"] },
  ],
  [/^josh(ua)?$/, { good: ["NOT JOSH-ING"], bad: ["ONLY JOSH-ING?"] }],
  [/^leo$/, { good: ["LEO THE LION", "LEO-NINE LIVES"], bad: ["LEO-VE IT OUT"] }],
  [/^adam$/, { good: ["UP AND ADAM"], bad: ["ADAM AND GRIEVE"] }],
  [/^charl(ie|es)$/, { good: ["GOOD-TIME CHARLIE"], bad: ["A PROPER CHARLIE"] }],
  [/^george$/, { good: ["BY GEORGE!", "GORGEOUS GEORGE"], bad: ["GEORGE AND THE DRAG-ON"] }],
  [/^(oli|olly|ollie|oliver)$/, { good: ["OLLIE-LUJAH", "MORE, PLEASE"], bad: ["OLLIE OOPS"] }],
  [
    /^(james|jamie)$/,
    { good: ["HOME, JAMES", "JAMMY JAMES"], bad: ["JAMES AND THE GIANT BLEACH"] },
  ],
  [/^(mike|mikey|michael)$/, { good: ["MIKE DROP"], bad: ["MIKE DROPPED"] }],
  [/^mark$/, { good: ["OFF THE MARK", "MARK OF A CHAMPION"], bad: ["WIDE OF THE MARK"] }],
  [/^paul$/, { good: ["PAUL POSITION"], bad: ["A-PAUL-ING"] }],
  [/^phil(ip)?$/, { good: ["PHIL YOUR BOOTS"], bad: ["PHIL-THY NIGHT"] }],
  [/^(john|jon|johnny)$/, { good: ["JOHNNY ON THE SPOT"], bad: ["DEAR JOHN"] }],
  [/^(david|dave|davey)$/, { good: ["DAVID 1 GOLIATH 0"], bad: ["DAVE-ASTATED"] }],
  [/^noah$/, { good: ["NOAH'S ARC"], bad: ["NOAH WAY"] }],
  [/^frank(ie)?$/, { good: ["FRANK-LY BRILLIANT"], bad: ["TO BE FRANK: AWFUL"] }],
  [/^ryan$/, { good: ["RYAN'S EXPRESS"], bad: ["CRYIN' RYAN"] }],
  [/^(ed|eddie|edward)$/, { good: ["ED AND SHOULDERS ABOVE"], bad: ["OFF WITH HIS ED"] }],
  [/^(al|alex|alexander)$/, { good: ["ALEX THE GREAT", "SMART ALEX"], bad: ["ALEX THE GRATE"] }],
  [/^chris(topher)?$/, { good: ["CHRIS-TMAS COMES EARLY"], bad: ["CHRIS-IS"] }],
  [/^matt(hew)?$/, { good: ["WELCOME MATT", "MATT FINISH"], bad: ["DOOR MATT", "CHECK-MATT"] }],
  [/^nick$/, { good: ["NICK OF TIME"], bad: ["NICKED"] }],
  [/^pat(rick)?$/, { good: ["PAT ON THE BACK"], bad: ["PAT-HETIC"] }],
  [/^ray$/, { good: ["RAY OF LIGHT"], bad: ["RAY OF GLOOM"] }],
];

/** Puns on a surname, by what it sounds like. X is the surname. */
const LAST: [RegExp, Puns][] = [
  [
    /(itz|its|itts)$/,
    {
      good: ["X AND PIECES", "PUTTING ON THE X", "X THE JACKPOT", "GREATEST X"],
      bad: ["X AND MISSES", "X ROCK BOTTOM", "X THE BUFFERS"],
    },
  ],
  [/son$/, { good: ["X OF A GUN", "FAVOURITE X"], bad: ["PRODIGAL X"] }],
  [
    /man$/,
    {
      good: ["X OF THE MATCH", "X ON A MISSION", "X OF THE MOMENT"],
      bad: ["X DOWN", "X OVERBOARD"],
    },
  ],
  [/^king/, { good: ["X OF THE CASTLE", "LONG LIVE THE X"], bad: ["THE X IS DEAD"] }],
  [/wood$/, { good: ["X YOU BELIEVE IT", "TOUCH X"], bad: ["X YOU BELIEVE IT?", "DEAD X"] }],
  [/^hill/, { good: ["KING OF THE X"], bad: ["OVER THE X", "DOWNX"] }],
  [/^bell/, { good: ["SAVED BY THE X", "X OF THE BALL"], bad: ["FOR WHOM THE X TOLLS"] }],
  [
    /^(w)?right/,
    {
      good: ["MR X", "X ON TIME", "THE X STUFF"],
      bad: ["NOT X ON THE NIGHT", "TWO WRONGS, ONE X"],
    },
  ],
  [/^white/, { good: ["X HOT", "X KNIGHT"], bad: ["XWASH", "X FLAG"] }],
  [/^brown/, { good: ["X SUGAR"], bad: ["XED OFF"] }],
  [/^green/, { good: ["X LIGHT", "X FOR GO"], bad: ["X AROUND THE GILLS"] }],
  [/^black/, { good: ["X MAGIC", "X IS BACK"], bad: ["X DAY", "XOUT"] }],
  [/^young/, { good: ["FOREVER X", "X AT HEART"], bad: ["X AND FOOLISH"] }],
  [/^cooke?$/, { good: ["COOKING ON GAS", "MASTERCOOK"], bad: ["GOOSE COOKED"] }],
  [/^he?art/, { good: ["X OF GOLD", "LIONX"], bad: ["XBREAK HOTEL"] }],
  [/^ward$/, { good: ["JUST RE-X"], bad: ["AWK-X"] }],
  [/^hall$/, { good: ["X OF FAME"], bad: ["X OF SHAME"] }],
  [/stone$/, { good: ["ROLLING X", "SET IN X"], bad: ["X COLD", "XWALLED"] }],
  [/field$/, { good: ["X OF DREAMS"], bad: ["LEFT X"] }],
  [/^baker$/, { good: ["X'S DOZEN"], bad: ["HALF-XD"] }],
  [/^price$/, { good: ["THE X IS RIGHT", "XLESS"], bad: ["PAYING THE X"] }],
  [/^fox$/, { good: ["FANTASTIC MR X", "X IN THE BOX"], bad: ["OUT-XED"] }],
  [/^mo(o)?re$/, { good: ["X, X, X", "ONE X TIME"], bad: ["NO X"] }],
  [/^gr[ae]y$/, { good: ["X MATTER"], bad: ["X DAY", "FIFTY SHADES OF X"] }],
  [/^rose$/, { good: ["X TO THE OCCASION", "COMING UP XS"], bad: ["NO BED OF XS"] }],
  [/^lee$/, { good: ["XTHAL WEAPON"], bad: ["XVE IT OUT"] }],
  [/^lev[iy]$/, { good: ["XTATION"], bad: ["HEAVY X"] }],
  [/^shaw$/, { good: ["X THING", "X-FOOTED"], bad: ["X LOSER", "NOT SO X"] }],
  [/^best$/, { good: ["SIMPLY THE X"], bad: ["SECOND X"] }],
  [/^west$/, { good: ["X IS BEST", "GO X"], bad: ["GONE X"] }],
  [/^day$/, { good: ["X OF DAYS", "MAKE MY X"], bad: ["X OF RECKONING"] }],
  [/^k?night$/, { good: ["X TO REMEMBER", "X IN SHINING ARMOUR"], bad: ["XMARE", "DARK X"] }],
  [/^law$/, { good: ["X AND ORDER"], bad: ["X UNTO HIMSELF"] }],
  [/^pow(er|ell)$/, { good: ["X PLAY"], bad: ["X CUT"] }],
  [/^love$/, { good: ["X IS IN THE AIR"], bad: ["TOUGH X", "X HURTS"] }],
  [/^gold/, { good: ["XEN BOY", "X RUSH"], bad: ["FOOL'S X"] }],
  [/^sharpe?$/, { good: ["X SHOOTER", "LOOK X"], bad: ["X PAIN"] }],
  [/^hunt$/, { good: ["THE X IS OVER"], bad: ["WITCH X"] }],
  [/^little$/, { good: ["X BIG MAN"], bad: ["TOO X, TOO LATE"] }],
  [/^long$/, { good: ["THE X WAY UP", "X LIVE THE KING"], bad: ["THE X GOODBYE", "X FACE"] }],
];

/** Works on any surname at all, which is both its strength and its weakness. */
const ANY: Puns = {
  good: [
    "X-SATIONAL",
    "X-TASTIC",
    "ABSOLUTELY X-ULOUS",
    "X AND DELIVER",
    "THE X SHOW",
    "X ALMIGHTY",
    "X'S YOUR UNCLE",
    "X-MANIA",
    "ANYTHING X CAN DO",
    "LICENCE TO X",
  ],
  bad: ["X-ASTROPHE", "X-MARE", "OH NO, X", "X HORROR SHOW", "A X TO FORGET", "WHAT A X-UP"],
};

/** Puns on the occasion. T is the town, N the nation, D the points deducted. */
const KIND: Record<PressKind, Puns> = {
  promotion: {
    good: ["THE LONG WAY UP", "GOING UP!", "UP, UP AND AWAY", "THE ONLY WAY IS UP", "T RISING"],
    bad: [],
  },
  title: { good: ["CHAMPIONS!", "TITLE DEED", "CROWN JEWELS", "T ON TOP OF THE WORLD"], bad: [] },
  relegation: {
    good: [],
    bad: ["DOWN AND OUT", "THE LONG WAY DOWN", "GOING, GOING, GONE", "TRAPDOOR", "T IN TEARS"],
  },
  cup: {
    good: ["CUP RUNNETH OVER", "CUP, CUP AND AWAY", "SILVER SERVICE", "POT LUCK"],
    bad: ["CUP OF WOE", "THE FINAL INSULT", "SO NEAR, SO FAR"],
  },
  europe: { good: ["KINGS OF EUROPE", "EURO STARS", "THIS IS NOT A TYPO"], bad: [] },
  derby: {
    good: ["BRAGGING RIGHTS", "KINGS OF T", "PAINT THE TOWN"],
    bad: ["DERBY DAY DISASTER", "TOWN AND OUT", "DON'T GO INTO WORK"],
  },
  decider: {
    good: ["THE GREAT ESCAPE", "JUDGMENT DAY", "DONE ON THE LAST DAY"],
    bad: ["LAST-DAY HEARTBREAK", "ONE GAME TOO MANY"],
  },
  pen: {
    good: ["SPOT ON", "ON THE SPOT", "TWELVE YARDS OF GLORY"],
    bad: ["SPOT OF BOTHER", "PENALTY PAIN", "TWELVE YARDS OF MISERY"],
  },
  moment: {
    good: ["TAKE A BOW", "WHAT A NIGHT", "THE LATE, LATE SHOW", "YOU BEAUTY"],
    bad: ["ONE TO FORGET", "OH DEAR", "HOWLER", "LOOK AWAY NOW"],
  },
  ballon: {
    good: ["GOLDEN BALLS", "BEST ON EARTH", "OR-SOME"],
    bad: ["BALLON D'OH", "ROBBED IN PARIS", "SO NEAR, SO OR"],
  },
  tournament: {
    good: ["WORLD AT HIS FEET", "N EXPECTS - AND GETS", "IT CAME HOME"],
    bad: [],
  },
  survival: { good: ["MINUS D AND STILL STANDING", "THE GREAT ESCAPE"], bad: [] },
};

const SUFFIX =
  /\s+(county|united|city|town|athletic|rovers|wanderers|albion|argyle|orient|hotspur|north end|alexandra|forest|villa|fc|afc|cf|sc|olympic|celtic|spartans|linnets|cables|sports|borough|rangers|harriers|victoria|stanley|vale|wednesday|palace|dons)$/i;

/** The place a club is from, near enough for a masthead. */
export function townOf(clubId: string): string {
  const name = getClub(clubId).name;
  const t = name
    .replace(/^(fc|afc|cf|ac|as|sc|rc|sv|real|sporting|hapoel|maccabi|beitar|bnei)\s+/i, "")
    .replace(SUFFIX, "")
    .replace(/\s+of\s+.*$/i, "")
    .trim();
  return t || name;
}

const TITLES = [
  "Evening News",
  "Express",
  "Gazette",
  "Chronicle",
  "Echo",
  "Evening Post",
  "Mercury",
  "Herald",
  "Examiner",
  "Advertiser",
  "Observer",
  "Courier",
];

/** Every club has one local paper, and it never changes its name. */
export function paperFor(clubId: string, national: boolean): string {
  if (national) return "The Daily Back Page";
  return `${townOf(clubId)} ${at(TITLES, hash(clubId)) ?? "Gazette"}`;
}

/** The headline: a pun on his name, or failing that on the occasion. Never one already used. */
export function headline(
  kind: PressKind,
  good: boolean,
  who: { name: string; town: string; nation: string; deduction?: number },
  used: string[],
  n: number,
): string {
  const parts = who.name.trim().split(/\s+/);
  const first = (parts[0] ?? "").toLowerCase();
  const sur = (parts.length > 1 ? (parts[parts.length - 1] ?? "") : "").replace(/[^\p{L}'-]/gu, "");
  const X = sur.toUpperCase();
  const side = good ? "good" : "bad";
  const named: string[] = [];
  for (const [re, p] of FIRST) if (re.test(first)) named.push(...p[side]);
  if (X)
    for (const [re, p] of LAST)
      if (re.test(sur.toLowerCase())) named.push(...p[side].map((s) => s.replace(/X/g, X)));
  const occasion = KIND[kind][side].map((s) =>
    s
      .replace(/\bT\b/g, who.town.toUpperCase())
      .replace(/\bN\b/g, who.nation.toUpperCase())
      .replace(/\bD\b/g, String(who.deduction ?? 0)),
  );
  const generic = X && X.length <= 9 ? ANY[side].map((s) => s.replace(/X/g, X)) : [];
  const unused = (xs: string[]) => xs.filter((s) => !used.includes(s));
  // His own puns first, about two times in three; the set-piece occasions keep their classics.
  const classic = kind === "promotion" || kind === "ballon" || kind === "relegation";
  const order =
    n % 3 === (classic ? 0 : 2) || (classic && n % 3 === 1)
      ? [occasion, named, generic]
      : [named, occasion, generic];
  for (const pool of order) {
    const free = unused(pool);
    const got = at(free, n >>> 3);
    if (got) return got;
  }
  return at([...occasion, ...generic, ...named], n >>> 3) ?? (good ? "TAKE A BOW" : "OH DEAR");
}

const WEIGHT: Record<PressKind, number> = {
  ballon: 10,
  tournament: 9,
  europe: 9,
  title: 8,
  promotion: 7,
  cup: 7,
  survival: 6,
  relegation: 5,
  derby: 5,
  decider: 5,
  pen: 4,
  moment: 3,
};

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const CAL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const QUOTE_GOOD = [
  "'I've seen him do that in training,' said M. 'I've also seen him not do it in training, so I had my eyes shut.'",
  "'He's a good lad,' said M, who had earlier described him as 'a work in progress'. 'I never doubted him. Don't check what I said in March.'",
  "'That's what we pay him for,' said M. 'Well. It's what we'd pay him for if we could afford to.'",
  "'I won't single anybody out,' said M, before singling him out for eleven minutes.",
  "M was asked whether it was the best moment of his time at the club. 'It's the only one,' he said. 'Let me have it.'",
];
const QUOTE_BAD = [
  "'We win together and we lose together,' said M, looking at one player in particular.",
  "'I'm not going to blame individuals,' said M. 'You all saw it. You've all got eyes.'",
  "'He'll learn from it,' said M. 'We all will. I've learned not to watch.'",
  "M kept the dressing-room door shut for forty minutes. Witnesses in the corridor report 'a long silence, then a tea urn'.",
  "'These things happen in football,' said M. 'They seem to happen to us on a schedule.'",
];
const TAIL_GOOD = [
  "P, in Row F, is understood to have bought every copy of this newspaper in the shop. We thank them for their custom.",
  "The club shop sold out of shirts with his name on by noon. It had four.",
  "Supporters stayed behind for some time afterwards, mainly because the car park only has one exit.",
  "A commemorative pull-out is planned, subject to somebody finding a photograph that is in focus.",
  "Player ratings: page 46. Our reporter has given him a 9, the first 9 this newspaper has awarded since decimalisation.",
];
const TAIL_BAD = [
  "P, in Row F, declined to comment, and asked our reporter if he'd ever kicked a ball in his life. He has not.",
  "Player ratings: page 46. Readers of a nervous disposition should go straight to the bowls results on page 47.",
  "The phone-in has been extended by an hour, on police advice.",
  "The club has asked supporters to 'stay behind the team'. Several were behind it at the time, shouting.",
  "A letter to this newspaper beginning 'Sir, I have followed this club for fifty years' is expected by first post.",
];

/** The rest of the back page abroad: no bowls, no whippets, nothing from Thirsk. */
const INSIDE_ABROAD = [
  "Handball: cup draw in full, p44",
  "Cycling: stage results, p47",
  "Basketball: league round-up, p45",
  "Chess: regional final adjourned again, p46",
  "Volleyball: derby postponed, p44",
  "Athletics: club records fall, p45",
  "Letters: 'The old ground had a soul', p12",
  "Youth football: weekend results, p43",
  "Motor sport: local man, 19, wins hill climb, p46",
  "Tennis: club championship reaches the semi-finals, p47",
];

const INSIDE = [
  "Bowls: results in full, p47",
  "Angling: big carp latest, p45",
  "Darts league: Dog & Duck go top, p44",
  "Crown green: veteran, 81, retains title, p46",
  "Sunday League round-up, p43",
  "Pigeon racing: weather hits Thirsk, p47",
  "Letters: 'Bring back the terraces', p12",
  "Whippets: stewards' inquiry, p45",
];

export interface PressIn {
  kind: PressKind;
  good: boolean;
  /** What happened, as a phrase that follows "after": "the winner in the derby". */
  what: string;
  year: number;
  /** Month of the season, 0 = August. */
  month: number;
  /** "Stockport County 2-1 Bury", when there was a game. */
  score?: string;
  /** Printed by a national paper rather than the local one. */
  national?: boolean;
}

/** Sets tomorrow's back page: headline, date, picture caption and the match report. */
export function makePage(g: Game, p: PressIn): BackPage {
  const clubId = g.clubId;
  const club = getClub(clubId).name;
  const town = townOf(clubId);
  const n = hash(`${g.seed}:${g.pages.length}:${p.year}:${p.kind}:${g.player.name}`);
  const head = headline(
    p.kind,
    p.good,
    { name: g.player.name, town, nation: g.player.nation, deduction: g.deduction },
    g.pages.map((x) => x.head),
    n,
  );
  // A league played inside one calendar year dates its pages from March to December of that year.
  const land = clubInfo(g.clubMeta, clubId).league;
  const summer = !p.national && isSummerLeague(land);
  const cal = summer ? Math.min(11, p.month + 2) : (p.month + 7) % 12;
  const year = summer ? g.year : p.year;
  const day = 1 + ((n >>> 5) % 27);
  const d = new Date(Date.UTC(year, cal, day));
  const date = `${DAYS[d.getUTCDay()] ?? "Saturday"} ${day} ${CAL[cal] ?? MONTHS[p.month] ?? "May"} ${year}`;
  const inside = land.country === "ENG" || land.country === "SCO" ? INSIDE : INSIDE_ABROAD;
  const sur = g.player.name.split(" ").slice(-1)[0] ?? g.player.name;
  // A real manager is never given invented quotes in print: the paper says "the manager".
  const mgr = isRealManager(g.people.manager.name) ? "the manager" : g.people.manager.name;
  const parent = g.people.family.parent.replace(/^your /, "His ");
  const fill = (s: string) =>
    s
      .replace(/^M\b/, mgr.charAt(0).toUpperCase() + mgr.slice(1))
      .replace(/\bM\b/g, mgr)
      .replace(/\bP\b/g, parent);
  const where = p.national ? "football" : town;
  const lead = p.good
    ? at(
        [
          `${g.player.name.toUpperCase()} was the toast of ${where} last night after ${p.what}.`,
          `THEY will be talking about this one in ${where} for years: ${g.player.name}, ${g.age}, and ${p.what}.`,
          `REMEMBER the name. ${g.player.name} wrote it into ${p.national ? "the record books" : `${club} folklore`} with ${p.what}.`,
        ],
        n >>> 7,
      )
    : at(
        [
          `${g.player.name.toUpperCase()} will not want to read this page. It concerns ${p.what}.`,
          `THERE is no kind way to put it. ${g.player.name}, ${g.age}, will be remembered this morning for ${p.what}.`,
          `IT was a long walk to the tunnel for ${g.player.name} last night, after ${p.what}.`,
        ],
        n >>> 7,
      );
  const paras = [
    lead ?? "",
    `${p.score ? `Final score: ${p.score}. ` : ""}${fill(at(p.good ? QUOTE_GOOD : QUOTE_BAD, n >>> 9) ?? "")}`,
    fill(at(p.good ? TAIL_GOOD : TAIL_BAD, n >>> 12) ?? ""),
  ].filter(Boolean);
  const caption = p.good
    ? at(
        [
          `${sur}, right, is mobbed. The man on the left is a steward.`,
          `${sur} celebrates. Our photographer was changing a lens at the time; this is a reconstruction.`,
          `MAN OF THE HOUR: ${sur} salutes the ${p.national ? "crowd" : "home end"}.`,
        ],
        n >>> 15,
      )
    : at(
        [
          `${sur}, head in hands. The hands were needed earlier.`,
          `LONG NIGHT: ${sur} studies the turf for clues.`,
          `${sur} leaves the field. The picture is blurred out of kindness.`,
        ],
        n >>> 15,
      );
  return {
    id: `${g.seasonNo}-${g.pages.length}-${n.toString(36)}`,
    seasonNo: g.seasonNo,
    year: p.year,
    date,
    paper: paperFor(clubId, !!p.national),
    head,
    kind: p.kind,
    good: p.good,
    clubId,
    ...(p.score ? { score: p.score } : {}),
    paras,
    caption: caption ?? "",
    inside: [at(inside, n >>> 18) ?? "", at(inside, (n >>> 18) + 3) ?? ""],
    weight: WEIGHT[p.kind] + (p.good ? 0.5 : 0),
  };
}

const KEEP = 36;
/** Pastes a page into the scrapbook. A full scrapbook loses its least important cutting. */
export function paste(g: Game, page: BackPage): void {
  // One page a season for each kind of news: nobody is relegated twice in one May.
  const once: PressKind[] = ["relegation", "promotion", "title", "survival", "ballon"];
  if (once.includes(page.kind) && g.pages.some((x) => x.seasonNo === page.seasonNo && x.kind === page.kind))
    return;
  g.pages.push(page);
  if (g.pages.length > KEEP) {
    const least = [...g.pages.slice(0, -1)].sort((a, b) => a.weight - b.weight)[0];
    g.pages = g.pages.filter((x) => x !== least);
  }
}

/** The cuttings worth framing: the biggest days first, and never two of the same kind. */
export function bestPages(pages: BackPage[], n = 3): BackPage[] {
  const out: BackPage[] = [];
  for (const p of [...pages].sort((a, b) => b.weight - a.weight || a.year - b.year)) {
    if (out.length >= n) break;
    if (!out.some((x) => x.kind === p.kind)) out.push(p);
  }
  for (const p of [...pages].sort((a, b) => b.weight - a.weight)) {
    if (out.length >= n) break;
    if (!out.includes(p)) out.push(p);
  }
  return out.sort((a, b) => a.year - b.year);
}
