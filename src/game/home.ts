import { clubInfo, isHome, myClub } from "./core";
import { faithOf, type Faith } from "./data";
import { SERVICE_ECHOES } from "./service";
import type { Card, CardDef, Game, Offer } from "./types";
import { MORE_HOME } from "./more/life";
import { partnerCtx, partnerWord } from "./partner";

/**
 * Home life: the one personal decision every season brings, the partner and children who
 * stay for the whole career, and what they think of a move. All of it is data; the engine
 * deals one conundrum a season and applies choices through Fx.
 */

export type HomeTheme = "partner" | "kids" | "family" | "identity" | "money" | "loyalty" | "mates";
export type Conundrum = CardDef & { theme: HomeTheme; echo?: boolean; urgent?: boolean };

const fam = (g: Game) => g.people.family;
const flag = (g: Game, k: string) => g.flags[k] ?? 0;
const ago = (g: Game, k: string, years: number) => flag(g, k) > 0 && flag(g, k) <= g.year - years;
const h = (g: Game, salt: number) => ((g.seed >>> 0) + salt * 7919) >>> 0;
const abroad = (g: Game) => !isHome(g, myClub(g).league.country);
const yearsWith = (g: Game) => (fam(g).partner ? g.year - fam(g).since : 0);

/* ------------------------------------------------------------ the partner */

export interface PartnerJob {
  job: string;
  work: string;
  /** Can be done from anywhere. */
  portable: boolean;
}
export const PARTNER_JOBS: PartnerJob[] = [
  { job: "a primary school teacher", work: "Year Four", portable: false },
  { job: "a paramedic", work: "the ambulance station", portable: false },
  { job: "a solicitor", work: "the firm", portable: false },
  { job: "a vet", work: "the practice", portable: false },
  { job: "an architect", work: "the practice", portable: false },
  { job: "a graphic designer", work: "the studio", portable: true },
  { job: "a software developer", work: "the stand-up call", portable: true },
  { job: "a hospital physio", work: "the ward", portable: false },
  { job: "the owner of a small bakery", work: "the bakery", portable: false },
  { job: "a translator", work: "a deadline", portable: true },
  { job: "an accountant", work: "year end", portable: true },
  { job: "a midwife", work: "the unit", portable: false },
];
const FOLKS = ["Norwich", "Swansea", "Aberdeen", "Hull", "Plymouth", "Carlisle", "Belfast"];

export const jobFor = (g: Game, name: string): string =>
  (PARTNER_JOBS[(h(g, 21) + name.length * 13) % PARTNER_JOBS.length] ?? PARTNER_JOBS[0]!).job;
export const partnerJob = (g: Game): PartnerJob =>
  PARTNER_JOBS.find((j) => j.job === fam(g).job) ?? PARTNER_JOBS[0]!;

/** How things are at home, in a word. */
export function bondLabel(bond: number): { label: string; tone: "pitch" | "amber" | "bad" } {
  if (bond >= 75) return { label: "Solid", tone: "pitch" };
  if (bond >= 55) return { label: "Fine", tone: "pitch" };
  if (bond >= 35) return { label: "Strained", tone: "amber" };
  return { label: "On thin ice", tone: "bad" };
}

/* --------------------------------------------------------------- the kids */

export const kidAge = (g: Game, i: number): number =>
  Math.max(0, g.year - (fam(g).born[i] ?? g.year));
export const eldestAge = (g: Game): number => (fam(g).kids.length ? kidAge(g, 0) : -1);
const eldestIs = (g: Game, lo: number, hi: number) => eldestAge(g) >= lo && eldestAge(g) <= hi;

/** The country a child was put into the local school in, if any. */
export const rootedIn = (g: Game): string =>
  g.notes["kid_rooted"] ? clubInfo(g.clubMeta, g.notes["kid_rooted"]).league.country : "";

/** What a child is up to at this age, for the family row. */
export function kidStage(age: number): string {
  if (age < 1) return "a baby";
  if (age < 4) return `${age}, into everything`;
  if (age < 11) return `${age}, at primary school`;
  if (age < 13) return `${age}, at big school`;
  if (age < 17) return `${age}, embarrassed by you`;
  return `${age}, taller than you`;
}

/* ------------------------------------------------------- faith and community */

/** Where he was brought up to belong, by faith. Only nations where it is taken seriously have one. */
const FLOCKS: Record<Faith, { flock: string; day: string; month?: string }> = {
  jewish: {
    flock: "the synagogue your family has always belonged to",
    day: "Yom Kippur, which this year lands squarely on a match day",
    month: "October",
  },
  muslim: {
    flock: "the mosque at the end of the road you grew up on",
    day: "Eid, which this year lands squarely on a match day",
  },
  hindu: {
    flock: "the mandir where {parent} has helped in the kitchen for twenty years",
    day: "Diwali, which this year lands squarely on a match day",
    month: "November",
  },
  buddhist: {
    flock: "the temple where your grandmother takes food for the monks every morning",
    day: "Makha Bucha, when the whole family walks round the temple by candlelight, and which this year lands on a match day",
    month: "February",
  },
  catholic: {
    flock: "the parish church your family has filled the same pew of for four generations",
    day: "the feast of the town's patron saint, with the procession your family has always walked in",
  },
  orthodox: {
    flock: "the church where you were christened, and your grandfather before you",
    day: "Easter, which your church keeps on its own date, and which this year lands on a match day",
    month: "April",
  },
  christian: {
    flock: "the church your grandmother has sung in since before you were born",
    day: "the thanksgiving service, where your grandmother's choir sings and the whole family is counted",
  },
};
/** The secular default: a place, not a faith. */
const CLUBS_OF_HOME = [
  {
    flock: "the miners' welfare club your grandad helped build",
    day: "its hundredth anniversary, with a brass band and a march through the town",
  },
  {
    flock: "the brass band {parent} has played cornet in for thirty years",
    day: "the regional final, the first the band has ever reached, and they are a cornet short of confident",
  },
  {
    flock: "the boxing club your uncle runs above the launderette",
    day: "its fiftieth anniversary show, with every lad who ever trained there asked back",
  },
  {
    flock: "the allotment society your grandad chaired until they made him stop",
    day: "the annual show, where the family has entered the same class of onion since 1974",
  },
];
/** The faith a story may draw on for this player; null for the secular default. */
export const faithIs = (g: Game, ...fs: Faith[]) => {
  const f = faithOf(g.player.nation);
  return f !== null && fs.includes(f);
};
/** Christmas at home is a family habit in secular and Christian countries, and nowhere else. */
export const keepsChristmas = (g: Game) => !faithIs(g, "muslim", "jewish", "hindu", "buddhist");
/** The month a holy day really falls in, where it has one. */
export function holyMonth(g: Game, body: string, title = ""): string | null {
  // Christmas is in December wherever the fixture list happens to have a gap.
  if (/Christmas|Boxing Day|Twenty-Fifth/.test(`${title} ${body}`)) return "December";
  if (/fast before Easter/.test(body)) return "February";
  if (!body.includes("{holyDay}")) return null;
  return flockOf(g).month ?? null;
}
const flockOf = (g: Game): { flock: string; day: string; month?: string } => {
  const f = faithOf(g.player.nation);
  return f ? FLOCKS[f] : (CLUBS_OF_HOME[h(g, 23) % CLUBS_OF_HOME.length] ?? CLUBS_OF_HOME[0]!);
};

const MATES = ["Gaz", "Kev", "Dan", "Liam", "Nath", "Jonno", "Sam", "Tommo"];

/** Tokens for the stories in this file. */
export function homeCtx(g: Game): Record<string, string> {
  const f = fam(g);
  const j = partnerJob(g);
  const fl = flockOf(g);
  return {
    ...partnerCtx(g),
    pjob: f.job || j.job,
    pwork: j.work,
    pfolks: FOLKS[h(g, 22) % FOLKS.length] ?? "Norwich",
    eldest: f.kids[0] ?? "the eldest",
    eldestAge: String(Math.max(0, eldestAge(g))),
    bestMate: MATES[h(g, 24) % MATES.length] ?? "Gaz",
    flock: fl.flock.replace("{parent}", f.parent),
    holyDay: fl.day,
    land: myClub(g).league.countryName,
    rootLand: g.notes["kid_rooted"]
      ? clubInfo(g.clubMeta, g.notes["kid_rooted"]).league.countryName
      : "the last place",
  };
}

/* ---------------------------------------------- what the partner makes of a move */

export interface PartnerView {
  mood: "for" | "against" | "mixed";
  line: string;
  /** What signing it does to things at home. */
  bond: number;
}

/** His girlfriend or wife (or boyfriend or husband) has a career and opinions too. */
export function partnerView(g: Game, o: Offer): PartnerView | null {
  const f = fam(g);
  if (!f.partner || !g.clubId || o.kind === "renewal") return null;
  const p = f.partner;
  const to = clubInfo(g.clubMeta, o.clubId).league;
  const here = myClub(g).league;
  const moving = to.country !== here.country;
  const goingHome = moving && isHome(g, to.country);
  const j = partnerJob(g);
  const school = f.kids.some((_, i) => kidAge(g, i) >= 4 && kidAge(g, i) <= 16);
  const rooted = rootedIn(g) === here.country && school;
  if (o.kind === "loan")
    return {
      mood: "mixed",
      line: `${p} says a loan is a long commute with a kit bag, and to ring every night.`,
      bond: -2,
    };
  let score = 0;
  let why = "";
  if (goingHome) {
    score += 3;
    why = `${p} had the removal firm's number ready before you finished the sentence. Home is home.`;
  } else if (moving) {
    score -= j.portable ? 0 : 2;
    if (flag(g, "pact_together")) score += 2;
    if (flag(g, "pact_football")) score -= 1;
    if (to.money) score += 1;
    why = j.portable
      ? `${p} can work from anywhere with a socket, and has already looked up the weather in ${to.countryName}.`
      : `${p} is ${j.job}, and ${j.work} does not come in a suitcase. ${to.countryName} means starting again.`;
    if (flag(g, "pact_together") && !j.portable)
      why = `${p} is ${j.job} and would be giving it up. But you said together or not at all, and ${p} remembers.`;
  } else {
    score += o.wage >= g.wage * 1.5 ? 1 : 0;
    why =
      o.wage >= g.wage * 1.5
        ? `${p} has done the sums on the wage and would like it noted that nobody is being asked to learn a language.`
        : `${p} says it's your decision, in the voice that means it is a joint one.`;
  }
  if (school && !goingHome) {
    score -= 1;
    if (rooted) score -= 2;
    why = rooted
      ? `${f.kids[0] ?? "The eldest"} is at school in ${here.countryName}, with friends, and a part in the play. ${p} would like that considered before the wage.`
      : moving
        ? `${p} asks what happens about school, which is not a question the agent had an answer to.`
        : why;
  }
  if (flag(g, "backed_partner") && !goingHome) {
    score -= 1;
    if (!school)
      why = `${p} took the big job because you said you'd make it work. This would unmake it.`;
  }
  const mood = score >= 1 ? "for" : score <= -2 ? "against" : "mixed";
  return { mood, line: why, bond: mood === "for" ? 4 : mood === "against" ? -12 : -3 };
}

/* ------------------------------------------------------------- conundrums */

const mgrSoft = (g: Game) =>
  (g.people.manager.style === "Man-Manager" ? 0.85 : 0.5) + g.meters.trust / 400;

export const CONUNDRUMS: Conundrum[] = [
  /* ---- young, single, still living at home ---- */
  {
    id: "c_college",
    theme: "family",
    title: "The Prospectus",
    when: (g) => g.age <= 17,
    body: "{Parent} has left a college prospectus on your bed, open at Sports Science, with a pen on it. Football might not work out, is the unspoken point, and has been spoken several times. The course is Tuesday and Thursday evenings, which is when the extra sessions are.",
    choices: [
      {
        label: "Sign up. Two evenings a week.",
        win: [
          "You are the only person in the class who gets asked for an autograph by the lecturer. {Parent} frames the first certificate and puts it next to the first programme, slightly higher.",
          { morale: 5, fitness: -3, legacy: 1, flag: "college" },
        ],
      },
      {
        label: "Say football needs everything, for now.",
        win: [
          "{Parent} says 'right', picks the prospectus up and puts it in the drawer with the takeaway menus, where it will be findable. You do the extra sessions. They help.",
          { form: 4, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "c_housekeeping",
    theme: "money",
    title: "Housekeeping",
    // Asked once: a standing order that is running is not set up a second time.
    when: (g) => g.age <= 19 && !fam(g).partner && !g.flags["paid_keep"],
    body: "Your first proper wages have landed and you are still in your old bedroom, under a duvet cover with a racing car on it. {Parent} has not mentioned money. {Parent} has, however, mentioned the price of the big shop twice in one evening.",
    choices: [
      {
        label: "Set up a standing order ({cost} now, and the same every year you live at home).",
        win: [
          "{Parent} says there was no need, and then tells everybody at work. Your tea is noticeably bigger from that week on.",
          { moneyW: -2, morale: 7, legacy: 1, flag: "paid_keep" },
        ],
      },
      {
        label: "Buy them something nice instead ({cost}).",
        win: [
          "A coffee machine with eleven buttons. {Parent} uses one of them, and thanks you every single morning in a way that makes you wish you'd done the standing order.",
          { moneyW: -1, morale: 3 },
        ],
      },
      {
        label: "Say nothing. They haven't asked.",
        win: [
          "They don't ask. You find the electricity bill left out on the kitchen table, face up, for four days.",
          { morale: -4 },
        ],
      },
    ],
  },
  /* ---- young and a long way from home: the family by phone and by aeroplane ---- */
  {
    id: "c_college_call",
    theme: "family",
    title: "The Prospectus, Held Up To A Camera",
    when: (g) => g.age <= 18 && abroad(g),
    body: "Sunday evening, the video call from home. {Parent} is holding a prospectus up to the camera, too close, so that all you can see is the word DISTANCE. It is a course you can do from {land}, by post and by laptop, two evenings a week. Football might not work out, is the unspoken point, and has been spoken on the last three calls.",
    choices: [
      {
        label: "Sign up. Two evenings a week, by laptop.",
        win: [
          "You do the coursework on away trips, on a coach, in a language the rest of the coach can't read. {Parent} frames the first certificate and holds that up to the camera as well, also too close.",
          { morale: 5, fitness: -2, legacy: 1, flag: "college" },
        ],
      },
      {
        label: "Say football needs everything, for now.",
        win: [
          "{Parent} says 'right' and puts the prospectus down just out of shot, where you can still see a corner of it for the rest of the call. You do the extra sessions. They help.",
          { form: 4, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "c_parent_visit",
    theme: "family",
    title: "A Fortnight's Visit",
    when: (g) => g.age <= 22 && abroad(g) && !fam(g).partner,
    body: "{Parent} is coming out to {land} for a fortnight. The flights are booked; you were informed, not consulted. Your flat has one bed, one fork and a fridge containing an energy drink and a lemon. There are two away games in that fortnight, and a manager who thinks families are a distraction.",
    choices: [
      {
        label: "Give up the bed. Take the sofa. Show them everything.",
        win: [
          "{Parent} rearranges the kitchen on day one, makes friends with the woman in the bakery by day three without a word in common, and watches you train through a fence. You sleep badly and play well.",
          { morale: 9, fitness: -3, settle: 8, flag: "parent_there" },
        ],
      },
      {
        label: "Book the hotel round the corner ({cost}).",
        win: [
          "A hotel with a breakfast {parent} describes to the whole family as 'continental, but they do try'. You get your sleep. They get a balcony. Everybody tells everybody it was the right idea.",
          { moneyW: -1, morale: 6, settle: 4 },
        ],
      },
      {
        label: "Say it's a bad fortnight. Suggest the summer.",
        win: [
          "{Parent} says 'of course, love' in the voice that means it isn't. The flights were not refundable. Nobody mentions that, several times.",
          { form: 3, morale: -5, flag: "parent_missed" },
        ],
      },
    ],
  },
  {
    id: "c_mates_friday",
    theme: "mates",
    title: "Friday Night",
    when: (g) => g.age <= 21,
    body: "It is {bestMate}'s birthday, and the group chat has been planning it since March. Everyone you grew up with will be in town on Friday. You have a game on Saturday at three, and a manager who can smell a late night through a wall.",
    choices: [
      {
        label: "Go for one. Lemonade. Home by ten.",
        check: { cat: "ment", diff: 0, bonus: { Leader: 8 } },
        win: [
          "You are home by ten, having been called boring by eleven separate people. {bestMate} rings on Sunday to say it meant a lot. You played well, too.",
          { morale: 6, form: 2, flag: "mate_kept" },
        ],
        lose: [
          "Home by ten turns into home by one, on lemonade, which nobody at the club believes. You are flat on Saturday and {mgr} says nothing, at length.",
          { morale: 4, form: -5, trust: -4, flag: "mate_kept" },
        ],
      },
      {
        label: "Stay in. Send a card with money in it.",
        win: [
          "The photographs arrive all night. You are in none of them. On Saturday you are the best player on the pitch, and there is nobody you especially want to tell.",
          { form: 5, morale: -5, flag: "mate_drift" },
        ],
      },
    ],
  },
  /* ---- family ---- */
  {
    id: "c_parent_sixty",
    theme: "family",
    title: "The Function Room",
    body: "{Parent} has a big birthday, and the family has booked the function room at the cricket club for the Saturday. It is also the Saturday of an away game four hours down the motorway. You could be back for the last hour, if the coach doesn't stop.",
    choices: [
      {
        label: "Ask {mgr} to let you drive back separately.",
        check: { cat: "ment", p: mgrSoft },
        win: [
          "{mgr} says family is family, provided you play like you have somewhere to be. You do. You arrive in your club tracksuit during the speeches and get a bigger cheer than the cake.",
          { morale: 9, form: 3, flag: "parent_there" },
        ],
        lose: [
          "{mgr} says the squad travels as a squad, and looks at you for a while. You drive back anyway. You make the last dance. It costs you a fortnight of being left off the team sheet 'for balance'.",
          { morale: 6, trust: -6, flag: "parent_there" },
        ],
      },
      {
        label: "Travel back with the team. Ring during the speeches.",
        win: [
          "You sing happy birthday down the phone from a service station near Stafford, with four team-mates joining in. {Parent} says it was lovely. Your auntie says nothing, loudly.",
          { trust: 3, morale: -5, flag: "parent_missed" },
        ],
      },
    ],
  },
  {
    id: "c_parent_op",
    theme: "family",
    title: "Tuesday, Ward Six",
    when: (g) => g.age >= 22,
    body: "{Parent} is having a new hip on Tuesday. It is routine, says everyone, in the voice people use for things that are routine for the surgeon. Tuesday is also the day before a cup tie, and the squad is in a hotel from the Monday.",
    choices: [
      {
        label: "Be at the hospital. Join the squad late.",
        win: [
          "You sit in a corridor for five hours with a machine coffee. {Parent} comes round, looks at you, and asks why you aren't at the hotel. Then holds your hand for some time.",
          { morale: 8, trust: -3, legacy: 1, flag: "parent_there" },
        ],
      },
      {
        label: "Go to the hotel. Ring the ward on the hour.",
        win: [
          "The ward sister starts answering with 'still fine, love'. It is fine. You play well. {Parent} says you did the right thing, and you nearly believe both of you.",
          { form: 3, morale: -6, flag: "parent_missed" },
        ],
      },
    ],
  },
  {
    id: "c_tickets",
    theme: "family",
    title: "Fourteen Tickets",
    when: (g) => g.age >= 18 && isHome(g, myClub(g).league.country),
    body: "It is the biggest home game of the season and the family group chat has woken up. Cousins you last saw at a wedding have 'always followed {club}'. The running total of people who assume you are sorting them a ticket is fourteen. Your allocation is four.",
    choices: [
      {
        label: "Buy the other ten yourself ({cost}).",
        win: [
          "They take up most of a row and start a chant with your first name in it, which does not scan. Your uncle is asked to sit down by a steward on three occasions.",
          { moneyW: -1, morale: 6, fans: 2 },
        ],
      },
      {
        label: "Four tickets. {Parent} decides who.",
        win: [
          "{Parent} decides, with the calm of a person who has waited years for this power. Two cousins are not speaking to you. {Parent} says they weren't really speaking to you before.",
          { morale: 2, confidence: 2 },
        ],
      },
    ],
  },
  {
    id: "c_nan_roof",
    theme: "money",
    title: "The Roof",
    when: (g) => g.age >= 21 && g.wage >= 1500,
    body: "Your nan's roof has gone, in the way roofs do, all at once and in the rain. There has been a family meeting. Nobody at it looked at you directly, which is how you know what was decided.",
    choices: [
      {
        label: "Pay for the lot ({cost}).",
        win: [
          "Your nan tells the roofers who is paying, and then tells them about a match you played when you were nine, in some detail. One of them asks for a photo. The roof is very good.",
          { moneyW: -6, morale: 8, legacy: 1, flag: "paid_roof" },
        ],
      },
      {
        label: "Pay your share, same as everyone ({cost}).",
        win: [
          "It is fair. Everybody says it is fair. Your uncle says it is fair in a tone that will come out again at new year.",
          { moneyW: -1, morale: -2 },
        ],
      },
    ],
  },
  {
    id: "c_christmas_abroad",
    theme: "family",
    title: "The Twenty-Fifth",
    when: (g) => abroad(g) && keepsChristmas(g),
    body: "In {land} the league stops for Christmas, more or less, and you have four clear days. {Parent} has not asked whether you are coming home. {Parent} has simply told you what time the turkey goes in. The club doctor would prefer you did not spend two of the four days in airports.",
    choices: [
      {
        label: "Fly home. Four days, two airports.",
        win: [
          "You sleep in your old room and are woken at seven by a relative with a selection box. You fly back heavier, tired and entirely restored.",
          { morale: 10, fitness: -4, flag: "home_xmas" },
        ],
      },
      {
        label: "Stay. Fly {parent} out instead ({cost}).",
        win: [
          "{Parent} inspects your flat, your fridge and {land}, in that order, and finds all three wanting. Christmas dinner is at ten at night in a restaurant. It is a triumph, and is never spoken of as one.",
          { moneyW: -1, morale: 7, settle: 6 },
        ],
      },
    ],
  },
  /* ---- mates ---- */
  {
    id: "c_mate_van",
    theme: "mates",
    title: "A Van",
    when: (g) => g.age >= 20 && !flag(g, "mate_lent") && !flag(g, "mate_refused"),
    body: "{bestMate}, who you have known since you were both seven, has a business plan. It is on the back of a betting slip and involves a van. He has not asked you for the money. He has explained, in detail, how much a van costs.",
    choices: [
      {
        label: "Lend him it. No paperwork ({cost}).",
        win: [
          "He goes quiet, which he never does, and then says he'll pay back every penny. The van has his name on the side by the end of the month, spelled correctly at the second attempt.",
          { moneyW: -5, morale: 5, flag: "mate_lent" },
        ],
      },
      {
        label: "Say you don't lend to friends. Buy him a pint.",
        win: [
          "He says fair enough, twice. The pint takes a long time to drink. He gets the van on finance from a man called Carl, and doesn't mention it again.",
          { morale: -4, flag: "mate_refused" },
        ],
      },
    ],
  },
  {
    id: "c_best_man",
    theme: "mates",
    title: "Best Man",
    when: (g) => g.age >= 23,
    body: "{bestMate} is getting married and has asked you to be best man. The wedding is in the close season; no problem. The stag do is four days in Benidorm, in the second week of pre-season, and he has already paid your deposit.",
    choices: [
      {
        label: "Go for one night. Fly back for training.",
        check: { cat: "phys", diff: 0 },
        win: [
          "One night, a speech nobody will remember, and the 6am flight. You do the bleep test with a wristband still on. Nobody notices. {bestMate} cried at the airport.",
          { morale: 8, fitness: -3 },
        ],
        lose: [
          "The 6am flight leaves without you. So does the 9am. {mgr} fines you and then asks, quietly, whether it was a good night. It was.",
          { morale: 6, trust: -6, moneyW: -1, wageLinked: true },
        ],
      },
      {
        label: "Skip the stag. Do the speech properly.",
        win: [
          "You miss Benidorm and are told about it for the rest of your life. The speech, though, takes the roof off. His nan asks for a copy.",
          { morale: 4, trust: 2, legacy: 1 },
        ],
      },
    ],
  },
  /* ---- loyalty ---- */
  {
    id: "c_kitman",
    theme: "loyalty",
    title: "Forty-One Years",
    when: (g) => g.age >= 20 && g.clubSeasons >= 1,
    body: "The kit man at {club} is retiring after forty-one years, and there is a do at the social club on Thursday. On the same Thursday, a sponsor would like you at a hotel in a suit, for a fee, to stand near a car.",
    choices: [
      {
        label: "The social club. He washed your first shirt.",
        win: [
          "He makes a speech of nine words and is given a carriage clock. You are the only first-teamer who stays for the raffle. He notices. They all notice.",
          { fans: 5, morale: 5, legacy: 1, flag: "kitman_do" },
        ],
      },
      {
        label: "The hotel. Send a signed shirt and a card.",
        win: [
          "You stand near the car. The fee is good. The shirt goes on the wall of the social club, next to a photograph of everybody who turned up.",
          { moneyW: 2, fans: -3, media: 3 },
        ],
      },
    ],
  },
  {
    id: "c_boyhood",
    theme: "loyalty",
    title: "The Other Dressing Room",
    when: (g) => g.age >= 18 && g.history.length >= 2 && g.history[0]?.clubId !== g.clubId,
    body: "Your first club are having a hard time of it and are holding a fundraising night: a curry, an auction and a man doing impressions. They have asked whether you'd come and say a few words. It is the night before a game, and two hours away.",
    choices: [
      {
        label: "Go. Say the few words. Drive back late.",
        win: [
          "You bid on your own old shirt by mistake and win it. The woman who did the teas when you were sixteen holds your face in both hands. You get in at one, and play fine.",
          { morale: 8, fitness: -3, legacy: 1, flag: "went_back" },
        ],
      },
      {
        label: "Send a signed shirt and a video message ({cost}).",
        win: [
          "The video is played between the curry and the impressions. The shirt raises a decent sum. Somebody says it's a shame you couldn't make it, and somebody else says you've a game, to be fair.",
          { moneyW: -1, morale: -2 },
        ],
      },
    ],
  },
  {
    id: "c_mate_released",
    theme: "loyalty",
    title: "A Quiet Word",
    when: (g) => g.age >= 24 && g.meters.trust >= 55,
    body: "{mgr} asks you to stay behind. He is deciding who to let go in the summer and wants your honest view of {mate}, who has been your room-mate for two seasons, is godfather to nobody yet but has hinted, and has not been good enough since about October.",
    choices: [
      {
        label: "Tell the truth: he's short of it.",
        win: [
          "{mgr} nods; he knew. {mate} is released in May, shakes your hand, and thanks you for always being straight with him. You have not been that straight with him.",
          { trust: 6, morale: -6 },
        ],
      },
      {
        label: "Back him. Say the dressing room needs him.",
        win: [
          "{mgr} looks at you for a while and writes nothing down. {mate} gets another year. He is still not very good, and he never finds out why he's still here.",
          { trust: -3, morale: 5, legacy: 1 },
        ],
      },
    ],
  },
  /* ---- identity and community ---- */
  {
    id: "c_faith",
    theme: "identity",
    title: "A Day That Isn't Saturday's",
    when: (g) => g.age >= 17,
    body: "You were brought up in and around {flock}. You go less than you did; you have never stopped going. This year it is {holyDay}. Your family will be there. {mgr} has said, carefully, that it is entirely your decision, and that the team sheet goes up on Thursday.",
    choices: [
      {
        label: "Be there. Tell {mgr} today, not Thursday.",
        check: { cat: "ment", p: (g) => mgrSoft(g) + 0.1 },
        win: [
          "{mgr} thanks you for the notice and says the shirt will be there next week. It is. An older man you've known since you were small shakes your hand for a long time and says nothing about football at all.",
          { morale: 9, confidence: 4, legacy: 1, flag: "faith_kept" },
        ],
        lose: [
          "{mgr} says he respects it, and plays someone else, who does well. You get your place back in a fortnight. You would do the same again, and you tell him so. He nods.",
          { morale: 7, trust: -3, legacy: 1, flag: "faith_kept" },
        ],
      },
      {
        label: "Go first thing, then drive to the ground.",
        win: [
          "You are there at the start and in the dressing room by one, having changed in a lay-by. Nobody is fully satisfied, including you. Everybody understands, including you.",
          { morale: 4, fitness: -2 },
        ],
      },
      {
        label: "Play. They'll understand.",
        win: [
          "They do understand; that is the difficulty. {Parent} saves you a plate. You play well and think about it at odd moments for a week.",
          { form: 3, morale: -4 },
        ],
      },
    ],
  },
  {
    id: "c_school_talk",
    theme: "identity",
    title: "Assembly",
    when: (g) => g.age >= 18,
    body: "Your old school has asked you to come and talk to Year Eleven about 'resilience'. Your old head of year, who once wrote that you would 'need a back-up plan and a firmer attitude', has signed the letter 'warmest regards'. It is on your one day off.",
    choices: [
      {
        label: "Go, and tell them the truth about it.",
        win: [
          "You tell them it was mostly luck, buses and {parent}. A lad at the back asks what you earn. You stay for an hour of photos. Your old head of year says he always knew, and you let him have it.",
          { morale: 6, fans: 3, legacy: 1, flag: "school_talk" },
        ],
      },
      {
        label: "Send boots for the trophy cabinet.",
        win: [
          "The boots go in the cabinet between a debating shield and a photograph of the 1994 netball team. You have a lie-in. It is a very good lie-in.",
          { fitness: 3 },
        ],
      },
    ],
  },
  {
    id: "c_changed",
    theme: "identity",
    title: "You've Changed",
    when: (g) => g.age >= 23 && (g.meters.media >= 55 || abroad(g)),
    body: "Back home for two days, you order something in the pub that is not a pint, and {bestMate} says 'listen to him'. It is a joke. Then someone does an impression of how you talk now, and it gets a bigger laugh than you'd like. You have, a bit. Changed.",
    choices: [
      {
        label: "Laugh loudest. Get the round in.",
        win: [
          "You get the round in, do the impression of yourself better than they did, and are forgiven for the watch. By eleven you sound exactly as you did at fifteen.",
          { morale: 6, moneyW: -0.2 },
        ],
      },
      {
        label: "Say it straight: yes, and that's allowed.",
        check: { cat: "ment", diff: 2 },
        win: [
          "There's a pause, and then {bestMate} says fair enough, he'd have changed an' all for that money. The conversation gets better after that. Realer.",
          { morale: 5, confidence: 5 },
        ],
        lose: [
          "It comes out sharper than you meant. The evening carries on around the hole it left. {bestMate} texts in the morning: 'Sound. Soz.' That is the entire matter closed.",
          { morale: -3, confidence: 3 },
        ],
      },
    ],
  },
  {
    id: "c_out_letter",
    theme: "identity",
    title: "A Letter, Forwarded",
    when: (g) => ago(g, "out", 1),
    body: "The club forwards your post in a carrier bag once a month. In it is a letter from a fifteen-year-old who plays centre-half for a Sunday side, who writes that he hasn't told anyone yet, that he has your poster up, and that he isn't asking for anything. The league, separately, would like you to front a campaign.",
    choices: [
      {
        label: "Write back, by hand. Leave the campaign.",
        win: [
          "It takes you four drafts, which is three more than any contract. You tell him there's no rush and no right way. A reply comes at new year, with a team photo and an arrow.",
          { morale: 9, legacy: 2, memory: "Answered a letter from a lad of fifteen, by hand." },
        ],
      },
      {
        label: "Do both. The letter first.",
        win: [
          "The campaign photo is on bus stops for a month and your mates draw things on it. The letter you keep to yourself. Both, you decide, were worth doing.",
          { morale: 7, media: 5, fans: 3, legacy: 2, followers: 0.08 },
        ],
      },
      {
        label: "Write back. Say no to being a poster.",
        win: [
          "You tell the league you're a footballer, not a campaign, and that both things can be true. They say they understand. The letter goes in the post that afternoon.",
          { morale: 7, confidence: 4, legacy: 1 },
        ],
      },
    ],
  },
  /* ---- money ---- */
  {
    id: "c_tax_scheme",
    theme: "money",
    title: "Perfectly Legal",
    when: (g) => g.age >= 24 && g.wage >= 12000 && !flag(g, "tax_scheme") && !flag(g, "tax_no"),
    body: "A man the dressing room calls 'the Wizard' has put half the squad into something involving film finance. It is, he says three times, perfectly legal. {agent} says everybody's in it. Your accountant, who has one suit, says he would rather you weren't.",
    choices: [
      {
        label: "Go in with the rest of them.",
        win: [
          "The paperwork runs to ninety pages and you sign where the stickers are. Your tax bill is delightful. The Wizard sends a hamper.",
          { savingsPct: 0.08, flag: "tax_scheme" },
        ],
      },
      {
        label: "Listen to the man with one suit.",
        win: [
          "You pay your tax like a plumber. The lads call you 'the Chancellor' for a month. Your accountant sends a card at new year, which he has never done before.",
          { morale: -2, legacy: 1, flag: "tax_no" },
        ],
      },
    ],
  },
  {
    id: "c_pension",
    theme: "money",
    title: "Thirty-Five",
    when: (g) => g.age >= 26 && g.wage >= 3000,
    body: "The players' union has sent a woman with a laptop to explain what happens at thirty-five. She has a graph. On the graph your income falls off the edge of a table. She asks, pleasantly, what the plan is. The lad next to you says 'punditry' and she writes nothing down.",
    choices: [
      {
        label: "Put a proper slice away each month ({cost}).",
        win: [
          "It is dull, and it is the most sensible thing you have done since you stopped heading medicine balls. She sends a statement every April. It is always a nice April.",
          { invest: 8, safe: true, legacy: 1 },
        ],
      },
      {
        label: "Later. You're still in your twenties, just.",
        win: [
          "You take the leaflet. It lives in the glovebox, under the parking tickets, for several years.",
          { morale: 2 },
        ],
      },
    ],
  },
  /* ---- the partner ---- */
  {
    id: "c_pact",
    theme: "partner",
    title: "If They Rang",
    when: (g) =>
      !!fam(g).partner &&
      yearsWith(g) >= 1 &&
      !abroad(g) &&
      g.age <= 31 &&
      !flag(g, "pact_together") &&
      !flag(g, "pact_football"),
    body: "{agent} has mentioned, the way agents mention things, that there are clubs abroad 'monitoring your situation'. Nothing has arrived. But {partner}, who is {pjob} and whose family are all in {pfolks}, puts the kettle on and asks the question before anyone else can: if they rang, what would we do?",
    choices: [
      {
        label: "'We go together, or we don't go.'",
        win: [
          "{partner} nods and says good, because that was going to be the answer either way. You both feel better. {agent}, when told, makes a noise like a tyre going down.",
          { bond: 12, morale: 5, flag: "pact_together" },
        ],
      },
      {
        label: "'It's a short career. Football first, for now.'",
        win: [
          "{partner} says that's honest, at least, and takes the tea into the other room. It's a short career. It was quite a long evening.",
          { bond: -10, form: 3, flag: "pact_football" },
        ],
      },
      {
        label: "'Nearer {pfolks}, if anything. Your turn.'",
        win: [
          "{partner} looks at you as though you've been replaced. Then rings {pfolks} to tell them, while pretending not to be telling them. {agent} is informed that Norway is off.",
          { bond: 16, morale: 4, legacy: 1, flag: "pact_together" },
        ],
      },
    ],
  },
  {
    id: "c_nearer",
    theme: "partner",
    title: "An Hour Up The Road",
    when: (g) => !!fam(g).partner && yearsWith(g) >= 2 && !abroad(g) && !flag(g, "moved_nearer"),
    body: "{partner} has found a house. It is an hour from the training ground and twenty minutes from {partner}'s sister, which is the point. It has a garden. You currently live nine minutes from work and have never once been late. {partner} has printed the floor plan.",
    choices: [
      {
        label: "Move. You'll do the hour.",
        win: [
          "You learn every inch of a dual carriageway and all of a podcast about the Tudors. {partner} sees family twice a week and is a different person by spring. A better one to come home to.",
          { bond: 14, fitness: -3, morale: 3, flag: "moved_nearer" },
        ],
      },
      {
        label: "Stay put. Promise every other weekend there.",
        check: { cat: "ment", diff: 0 },
        win: [
          "You keep the promise, mostly, fixtures permitting, and {partner}'s sister comes round to the idea of you. The floor plan stays on the fridge, as a reminder to all parties.",
          { bond: 2, form: 2 },
        ],
        lose: [
          "Every other weekend becomes every third, then 'after the international break'. The floor plan stays on the fridge. You have started to feel it looking at you.",
          { bond: -9, form: 2 },
        ],
      },
    ],
  },
  {
    id: "c_work_do",
    theme: "partner",
    title: "Plus One",
    when: (g) => !!fam(g).partner,
    body: "{partner} is up for an award at work; {pshe} is {pjob}, and by every account rather better at it than you are at football. The dinner is on a Friday. You have a game on Saturday and a curfew. {partner} has gone to nine of your awards nights and remembers the food at each.",
    choices: [
      {
        label: "Go. Water all night, home by eleven.",
        win: [
          "{partner} wins. You clap until your hands sting and are introduced to forty people as 'my other half, he's in sport'. It is the best you've felt in a suit.",
          { bond: 10, morale: 5, fitness: -1 },
        ],
      },
      {
        label: "Stay in. Send flowers to the table.",
        win: [
          "The flowers arrive during the starter. {partner} wins, and rings from the taxi. 'They were lovely,' {partner} says, of the flowers, and nothing else.",
          { bond: -7, form: 2 },
        ],
      },
    ],
  },
  {
    id: "c_photo",
    theme: "partner",
    title: "Page Seven",
    when: (g) => !!fam(g).partner && g.meters.media >= 60,
    body: "A newspaper has printed a photograph of you leaving a restaurant opening next to a {pwoman} from a reality programme. You were in fact next to {pher} for the four seconds it took to get through a door. The headline has a question mark in it. Somebody has left a copy on {partner}'s desk at work.",
    choices: [
      {
        label: "Turn up at {partner}'s work with lunch.",
        win: [
          "You stand in reception holding sandwiches until {partner} comes down. Everyone in the building finds a reason to walk past. It's mortifying, and it's the end of the matter.",
          { bond: 8, morale: 3, media: -2 },
        ],
      },
      {
        label: "Get {agent} to ring the paper.",
        win: [
          "{agent} rings the paper, which prints a second story about you denying the first. {partner} says it's fine, {pshe} knows it's nothing, {pshe} just didn't want to hear it from Linda in accounts.",
          { bond: -6, media: 4 },
        ],
      },
      {
        label: "Ignore it. It's nothing, so treat it as nothing.",
        win: [
          "It is nothing. It goes away by the weekend. {partner} agrees it was nothing, and mentions, once, that it's a strange sort of nothing to have to explain to your own mother.",
          { bond: -3 },
        ],
      },
    ],
  },
  {
    id: "c_brought_home",
    theme: "partner",
    title: "The Long Face",
    when: (g) => !!fam(g).partner && (g.meters.morale < 48 || g.form < 44),
    body: "It has not been going well, and you have been bringing it home. You've watched the same misplaced pass on your phone at the dinner table for three nights. {partner}, who has had a week of {phers} own, puts a fork down and says: 'I can't be the dressing room as well.'",
    choices: [
      {
        label: "Phone in a drawer. Ask about their week.",
        win: [
          "Their week, it turns out, was a great deal worse than yours and considerably more interesting. You listen. It is astonishing how much lighter the football feels by Sunday.",
          { bond: 10, morale: 6, confidence: 3 },
        ],
      },
      {
        label: "See the club's psychologist about it.",
        win: [
          "The psychologist is a calm man with a plant. He says you can't train your way out of everything. {partner} says that's the first sensible thing a football person has ever told you.",
          { bond: 5, confidence: 6, form: 3 },
        ],
      },
      {
        label: "Say it's your job, and it matters.",
        win: [
          "It is, and it does. {partner} says {pshe} knows. Tea is finished in a silence you could hang a coat on.",
          { bond: -9, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "c_in_laws",
    theme: "partner",
    title: "Boxing Day",
    when: (g) =>
      !!fam(g).partner &&
      yearsWith(g) >= 1 &&
      isHome(g, myClub(g).league.country) &&
      keepsChristmas(g),
    body: "Christmas is at {partner}'s parents in {pfolks} this year; it has been 'your side' three years running on account of the fixtures. You play on Boxing Day at three. {pfolks} is not near anywhere.",
    choices: [
      {
        label: "Go. Leave at five on Boxing Day morning.",
        win: [
          "You eat a careful Christmas dinner, watched by {partner}'s father, who thinks footballers are soft. You leave in the dark. He has put a flask on the roof of your car.",
          { bond: 10, fitness: -3, morale: 3 },
        ],
      },
      {
        label: "Send {partner}. Train alone on Christmas Day.",
        win: [
          "You have beans on toast in an empty house and are in bed by nine. You are man of the match on Boxing Day. Nobody you love was there to see it.",
          { bond: -7, form: 5 },
        ],
      },
    ],
  },
  {
    id: "c_the_talk",
    theme: "partner",
    urgent: true,
    title: "Can We Sit Down",
    when: (g) => !!fam(g).partner && fam(g).bond < 36 && fam(g).bond >= 18,
    body: "{partner} says 'can we sit down', which you both are. It's the moves, and the weekends, and being {pjob} in a town chosen by a fixture list. {partner} isn't angry. {partner} is tired, which is worse. 'I'm not asking you to stop. I'm asking whether I'm in the plan or just in the house.'",
    choices: [
      {
        label: "Make a real change: time, and help.",
        win: [
          "A counsellor on Wednesdays, your day off, non-negotiable. You are bad at it for a month and then less bad. {mgr} is told you're unavailable on Wednesdays and, to his credit, never asks why.",
          { bond: 22, trust: -2, morale: 5, flag: "worked_at_it" },
        ],
      },
      {
        label: "A fortnight away, just the two of you ({cost}).",
        check: { cat: "ment", diff: 2 },
        win: [
          "No phones, no football, one row about a map. On the last night {partner} says this is who {pshe} signed up for. You resolve to be him on a wet Tuesday as well.",
          { bond: 16, moneyW: -1.5, morale: 6 },
        ],
        lose: [
          "It is a lovely fortnight, and on the flight home you check the scores, and {partner} watches you do it. The tan lasts longer than the improvement.",
          { bond: 4, moneyW: -1.5 },
        ],
      },
      {
        label: "Say it'll be different after this season.",
        win: [
          "{partner} says you said that last season. You did. You can both hear the clock in the hall.",
          { bond: -8, form: 2 },
        ],
      },
    ],
  },
  {
    id: "c_last_chance",
    theme: "partner",
    urgent: true,
    title: "The Suitcase On The Landing",
    when: (g) => !!fam(g).partner && fam(g).bond < 18,
    body: "There is a suitcase on the landing. It isn't packed; it is just out. {partner} says {pshe}'s going to {phers} sister's for a while, to think, and that what happens after that is largely up to you. There is a match on Saturday. There is always a match on Saturday.",
    choices: [
      {
        label: "Miss the match. Drive to the sister's.",
        win: [
          "You tell {mgr} it's family, and he looks at your face and doesn't argue. You sit in a kitchen in {pfolks} for six hours saying things you should have said years ago. The suitcase comes home in your boot.",
          { bond: 30, trust: -6, form: -3, morale: 8, legacy: 1, flag: "worked_at_it" },
        ],
      },
      {
        label: "Play Saturday. Go on Sunday.",
        check: { cat: "ment", p: () => 0.45 },
        win: [
          "You play badly, drive up on Sunday, and are let in. It takes until midnight. {partner} says the fact you came at all was the bit that mattered, and that Saturday was noted.",
          { bond: 18, form: -4 },
        ],
        lose: [
          "By Sunday {partner} has done the thinking. It's civil. It's worse for being civil. You get the house; {partner} gets the dog, the good pans and, it's generally agreed, the better of it.",
          {
            partner: "split",
            morale: -16,
            form: -5,
            memory: "Came home to a suitcase on the landing, and went to the match anyway.",
          },
        ],
      },
    ],
  },
  /* ---- the kids ---- */
  {
    id: "c_nights",
    theme: "kids",
    title: "The Spare Room",
    when: (g) => fam(g).kids.length >= 1 && kidAge(g, fam(g).kids.length - 1) <= 1,
    body: "{kid} does not sleep. {kid} has views about three in the morning. The club's sleep consultant, a man with a clipboard, recommends you move into the spare room the two nights before every match. {partner} has heard about the man with the clipboard.",
    choices: [
      {
        label: "Do your share of the nights.",
        win: [
          "You know every creak on the landing and all of the shipping forecast. You play one game in four in a sort of dream. {partner} says nothing, and buys you the good coffee.",
          { bond: 10, fitness: -5, morale: 5 },
        ],
      },
      {
        label: "Spare room on match nights only.",
        win: [
          "It is a reasonable compromise, reasonably resented. You do every night that isn't a match night, and say so slightly too often.",
          { bond: -2, fitness: 2 },
        ],
      },
      {
        label: "Get a night nanny ({cost}).",
        win: [
          "She is called Pauline and she has {kid} sleeping through in nine days, by methods she won't discuss. You and {partner} look at each other across a quiet house like survivors.",
          { moneyW: -3, bond: 5, fitness: 3 },
        ],
      },
    ],
  },
  {
    id: "c_school_start",
    theme: "kids",
    title: "Reception",
    when: (g) =>
      eldestIs(g, 4, 5) && !abroad(g) && !flag(g, "kid_rooted") && !flag(g, "kid_portable"),
    body: "{eldest} starts school next September. There is the primary at the end of the road, where the children of the man who does your gutters go; and there is the private one near the training ground, where half the squad's kids are, with a blazer and a waiting list the club can make shorter.",
    choices: [
      {
        label: "The one at the end of the road.",
        win: [
          "{eldest} goes in without looking back, which nearly finishes you. By half-term you are on the PTA WhatsApp and have been volunteered for the tombola. Nobody there cares what you do on Saturdays.",
          { bond: 6, morale: 6, legacy: 1, flag: "kid_rooted" },
        ],
      },
      {
        label: "The one with the blazer ({cost}).",
        win: [
          "The blazer is enormous on purpose. {eldest} is in a class with the captain's twins, and comes home asking why you aren't the captain. It will, at least, move with you.",
          { moneyW: -4, morale: 3, flag: "kid_portable" },
        ],
      },
    ],
  },
  {
    id: "c_school_abroad",
    theme: "kids",
    title: "First Day, Second Language",
    when: (g) =>
      eldestIs(g, 4, 9) && abroad(g) && !flag(g, "kid_rooted") && !flag(g, "kid_portable"),
    body: "{eldest} needs a school in {land}. The international school teaches in English and is full of children who will be somewhere else in two years. The local school is round the corner, teaches in the language you still order coffee wrongly in, and assumes you are staying. Your contract does not say you are staying.",
    choices: [
      {
        label: "The local school. Do it properly.",
        win: [
          "By the new year {eldest} is correcting your grammar in front of waiters and has a best friend whose name you can't pronounce. You have, without quite deciding to, put down a root.",
          { bond: 6, settle: 12, morale: 5, flag: "kid_rooted" },
        ],
      },
      {
        label: "The international school ({cost}).",
        win: [
          "{eldest} makes friends from eleven countries and learns to say goodbye early. It is the sensible choice for a family that might be gone by the summer, and you all know why it's sensible.",
          { moneyW: -5, morale: 2, flag: "kid_portable" },
        ],
      },
    ],
  },
  {
    id: "c_birthday",
    theme: "kids",
    title: "Soft Play",
    when: (g) => eldestIs(g, 5, 10),
    body: "{eldest} is having a birthday party at a soft-play centre on an industrial estate, on a Saturday, at two. You have a home game at three. {eldest} has asked for one thing, which is that you be the one who carries the cake in.",
    choices: [
      {
        label: "Move the party to Sunday. Carry the cake.",
        win: [
          "Sunday costs double and half the class can't come. You carry the cake in. {eldest} tells everyone you're their dad, as though it were a job. It is the better of your two jobs.",
          { bond: 6, morale: 8, moneyW: -0.3 },
        ],
      },
      {
        label: "Record a video for the party. Have a blinder for them.",
        check: { cat: "ovr", diff: 0 },
        win: [
          "You {goal}, and do the daft celebration {eldest} invented in the garden. Twenty children watch it on a phone at the soft play and go berserk. {partner} sends one word: 'OK. Good.'",
          { form: 6, morale: 6, star: 1, post: "{handle}: 'That one was for a birthday.'" },
        ],
        lose: [
          "You have a stinker. The video is played to a room of children who would rather have had the cake. {eldest} says it's fine. Children are terrible liars.",
          { morale: -6, bond: -4 },
        ],
      },
    ],
  },
  {
    id: "c_academy",
    theme: "kids",
    title: "The Under-Nines",
    when: (g) => eldestIs(g, 8, 12) && !flag(g, "kid_academy") && !flag(g, "kid_sunday"),
    body: "{club}'s academy would like {eldest} to come in. {eldest} is decent; you can't tell whether {eldest} is good, because nobody will tell you the truth, on account of the surname. {eldest} currently plays for a Sunday side with all their friends, managed by a dad in a bobble hat.",
    choices: [
      {
        label: "Let them go to the academy.",
        win: [
          "Four nights a week, a tracksuit with initials, and a coach who says 'pathway'. {eldest} loves it. You stand on the touchline with your hood up and learn what {parent} went through.",
          { morale: 4, bond: -2, flag: "kid_academy" },
        ],
      },
      {
        label: "Sunday league, with their mates.",
        win: [
          "{eldest} stays with the bobble hat and loses 9-2 most weeks, cheerfully. The academy says the door stays open. It is the first time your surname has got anybody less football.",
          { morale: 5, bond: 4, legacy: 1, flag: "kid_sunday" },
        ],
      },
      {
        label: "Ask {eldest}. Properly, and listen.",
        check: { cat: "ment", diff: 4 },
        win: [
          "{eldest} thinks about it for a full day and says the academy, but only if you promise not to shout. You promise. It is the hardest promise of your career.",
          { morale: 6, bond: 5, flag: "kid_academy" },
        ],
        lose: [
          "{eldest} says 'whatever you think, Dad', which is what you used to say. You realise you've already answered for them, and choose the Sunday side so they needn't.",
          { morale: 2, bond: 3, flag: "kid_sunday" },
        ],
      },
    ],
  },
  {
    id: "c_teased",
    theme: "kids",
    title: "What They Said At School",
    when: (g) => eldestIs(g, 9, 15) && (g.form < 50 || g.lastRating < 6.7),
    body: "{eldest} comes home quiet. It turns out a boy in the year above has been doing an impression of your last three performances in the playground, with commentary. {eldest} didn't hit him. {eldest} wants it noted that they didn't hit him.",
    choices: [
      {
        label: "Tell {eldest} the boy has a point.",
        win: [
          "You say you've been rubbish, that it happens, and that being laughed at is roughly half the job. {eldest} looks at you as if you'd taken a mask off. Next week {eldest} does the impression for you. It's very good.",
          { bond: 5, morale: 6, confidence: 4 },
        ],
      },
      {
        label: "Have a word with the school.",
        win: [
          "The headteacher is charming and asks for a signed ball for the raffle. The boy is spoken to. {eldest} is now the child whose dad rang the school, which is worse than anything the boy said.",
          { morale: -3, bond: -3 },
        ],
      },
    ],
  },
  {
    id: "c_teen",
    theme: "kids",
    title: "Round The Corner",
    when: (g) => eldestIs(g, 13, 16),
    body: "{eldest} would like to be dropped off round the corner from school from now on. Not outside. Round the corner. It is not the car. It is you: the tracksuit, the waving, and a video of you celebrating, from years ago, that has resurfaced with a song on it.",
    choices: [
      {
        label: "Round the corner. No waving.",
        win: [
          "You drop {eldest} by the bins, as requested, and do not wave. A hand comes up, briefly, without the head turning. You drive to training more pleased than you'd admit to anyone.",
          { bond: 4, morale: 5 },
        ],
      },
      {
        label: "Lean in. Do the celebration at the gates.",
        check: { cat: "ment", diff: -2, bonus: { Showman: 14, Maverick: 8 } },
        win: [
          "You do it at the gates, in front of Year Ten, badly. {eldest} dies, visibly. By lunchtime it's the funniest thing that has happened at that school, and {eldest} is taking credit for you.",
          {
            morale: 8,
            followers: 0.06,
            post: "{handle}: 'School run. I have been asked not to post this.'",
          },
        ],
        lose: [
          "You do it at the gates. Nobody laughs. A teacher asks if you need help. {eldest} doesn't speak to you until Thursday, and then only about a lift.",
          { morale: -4, bond: -3 },
        ],
      },
    ],
  },
  {
    id: "c_grown",
    theme: "kids",
    title: "Not Football",
    when: (g) => eldestAge(g) >= 17 && !flag(g, "kid_grown"),
    body: "{eldest} has something to tell you and has clearly rehearsed it. {eldest} doesn't want to be a footballer, or a coach, or 'in the game'. {eldest} wants to do marine biology, in Plymouth, and has been afraid to say so for about a year, because of the surname.",
    choices: [
      {
        label: "Say thank God, and mean it.",
        win: [
          "You say one footballer in a family is plenty and ask what a marine biologist does. {eldest} tells you for ninety minutes plus stoppages. You understand perhaps a fifth. You've rarely been prouder.",
          { bond: 8, morale: 10, legacy: 1, flag: "kid_grown" },
        ],
      },
      {
        label: "Ask them to keep playing, just for fun.",
        win: [
          "{eldest} says they'll think about it, in the tone you use with agents. Plymouth it is. A five-a-side league down there gains a centre-half with a very good first touch and no interest whatever.",
          { morale: 4, flag: "kid_grown" },
        ],
      },
    ],
  },
  /* ---- echoes: what you decided, years on ---- */
  {
    id: "c_mate_back",
    theme: "mates",
    echo: true,
    title: "Three Vans",
    when: (g) => ago(g, "mate_lent", 3),
    body: "{bestMate} turns up at the training ground in a van with his name on it. There are, he says, now three vans. He has an envelope. It is the money, all of it, and he has added interest that he's worked out himself, on a calculator, wrongly, in your favour.",
    choices: [
      {
        label: "Take it. He needs you to.",
        win: [
          "You take the envelope and shake his hand like two men at a funeral. Then he asks if you want to see the inside of the van. You do, as it turns out.",
          { moneyW: 6, morale: 8, legacy: 1 },
        ],
      },
      {
        label: "Tell him to put it into a fourth van.",
        win: [
          "He argues for ten minutes and then goes quiet again, like the first time. The fourth van has a small logo on the back door. It's your squad number.",
          {
            morale: 10,
            legacy: 2,
            memory: "Lent {bestMate} the money for a van. There are four vans now.",
          },
        ],
      },
    ],
  },
  {
    id: "c_mate_carl",
    theme: "mates",
    echo: true,
    title: "A Man Called Carl",
    when: (g) => ago(g, "mate_refused", 3),
    body: "You hear it from somebody else: {bestMate}'s van has gone back, and the man called Carl would like the rest. {bestMate} hasn't rung you. He rang you about everything, once. You know roughly what it would take to make Carl go away.",
    choices: [
      {
        label: "Sort Carl out, quietly ({cost}).",
        win: [
          "Carl is paid by a solicitor and never learns where from. {bestMate} works it out in a day, turns up, and stands on your doorstep not knowing what to do with his hands. You put the kettle on.",
          { moneyW: -7, morale: 8, legacy: 2 },
        ],
      },
      {
        label: "Ring him. Just ring him.",
        win: [
          "He picks up on the second ring and says he thought you'd gone posh. You talk for two hours. He doesn't want money; he wanted you to ask. He starts on Monday, driving for somebody else.",
          { morale: 5, legacy: 1 },
        ],
      },
    ],
  },
  {
    id: "c_parent_noticed",
    theme: "family",
    echo: true,
    title: "What Was Noticed",
    when: (g) => ago(g, "parent_there", 2) || ago(g, "parent_missed", 2),
    body: "{Parent} is not a person who says things. But on a Sunday, drying up, {parent} mentions that day, years back, when it was family or football and you chose. {Parent} remembers what you did. {Parent} has always remembered. 'I never said,' says {parent}, 'but I noticed.'",
    choices: [
      {
        label: "Ask what they thought, really.",
        check: {
          cat: "ment",
          p: (g) => (flag(g, "parent_there") >= flag(g, "parent_missed") ? 0.95 : 0.1),
        },
        win: [
          "'I thought: that's how we brought him up.' Then {parent} hands you a tea towel, because the moment has gone on long enough, and there are pans.",
          { morale: 10, confidence: 4, legacy: 1 },
        ],
        lose: [
          "'I thought: well, it's his job.' A pause. 'Come more now, though. While I can still tell you where you're going wrong.' You get your diary out there and then.",
          { morale: -2, legacy: 1, flag: "parent_there" },
        ],
      },
      {
        label: "Pick up a tea towel. Say nothing.",
        win: [
          "You dry. {Parent} washes. Nothing else is said, and all of it is understood. This is how your family has always conducted its most important business.",
          { morale: 5 },
        ],
      },
    ],
  },
  {
    id: "c_tax_letter",
    theme: "money",
    echo: true,
    title: "A Brown Envelope",
    when: (g) => ago(g, "tax_scheme", 3) && !flag(g, "tax_settled"),
    body: "The film finance thing was, it turns out, perfectly legal in the opinion of the Wizard and nobody else. The letter is brown and has a reference number as long as a phone number. The Wizard's phone goes to a recording in Portuguese. Your accountant, in his one suit, has the decency not to say it.",
    choices: [
      {
        label: "Pay it. All of it. Sleep at night.",
        win: [
          "It hurts like a bad tackle and is over about as quickly. Your accountant frames nothing and says nothing, and you put him on a retainer for life.",
          { savingsPct: -0.16, morale: -4, legacy: 1, flag: "tax_settled" },
        ],
      },
      {
        label: "Fight it, with the rest of the squad.",
        check: { cat: "ment", p: () => 0.3 },
        win: [
          "Three years, four barristers and a tribunal in Croydon later, they knock most of it off. The legal fees eat a good part of the rest. You call it a win, to people who ask.",
          { savingsPct: -0.07, flag: "tax_settled" },
        ],
        lose: [
          "Three years, four barristers and a tribunal in Croydon later, you pay the lot, plus interest, plus the barristers. Your name is in the paper in a list. {Parent} cuts that one out as well.",
          { savingsPct: -0.24, media: -5, morale: -6, flag: "tax_settled" },
        ],
      },
    ],
  },
  {
    id: "c_uprooted",
    theme: "kids",
    echo: true,
    title: "The Friend Left Behind",
    when: (g) =>
      flag(g, "kid_rooted") > 0 &&
      fam(g).kids.length > 0 &&
      rootedIn(g) !== "" &&
      rootedIn(g) !== myClub(g).league.country &&
      !flag(g, "uprooted") &&
      eldestAge(g) <= 16,
    body: "{eldest} has stopped unpacking. The box marked 'bedroom' has been in the bedroom for a month, taped shut. The old school was in {rootLand}, and so was the best friend, and so, as far as {eldest} is concerned, was everything. Nobody asked {eldest} about the transfer. {eldest} has now pointed this out.",
    choices: [
      {
        label: "Fly the best friend out for half-term ({cost}).",
        win: [
          "The best friend arrives with a rucksack and no apparent awe of you whatsoever. By Wednesday the box is unpacked. By Friday they have both decided the new place is 'all right, actually'.",
          { moneyW: -1, bond: 6, morale: 6, flag: "uprooted" },
        ],
      },
      {
        label: "Sit on the floor and say sorry.",
        win: [
          "You say you should have asked. {eldest} says yes, you should. Then you open the box together and find the lamp is broken, and that helps, somehow; you've both got something else to be cross with.",
          { bond: 8, morale: 3, legacy: 1, flag: "uprooted" },
        ],
      },
      {
        label: "Say that's football. They'll adjust.",
        win: [
          "They do adjust. Children do. You notice, some months later, that {eldest} has stopped telling you things, and that you can't put a date on when.",
          { bond: -8, morale: -4, flag: "uprooted" },
        ],
      },
    ],
  },
  {
    id: "c_academy_after",
    theme: "kids",
    echo: true,
    title: "The Letter From The Academy",
    when: (g) => ago(g, "kid_academy", 3) && !flag(g, "kid_released") && eldestAge(g) <= 17,
    body: "The academy does its releases by letter, with a phone call first. The call comes to you, because of who you are, and the man is very sorry, and uses the word 'pathway' twice more. {eldest} is upstairs. {eldest} doesn't know yet. You were released once, or nearly; you know exactly which sentence not to say.",
    choices: [
      {
        label: "Tell them yourself. Tonight.",
        win: [
          "You don't say 'their loss' or 'you'll prove them wrong'. You say it's rotten, and that you're not going anywhere. {eldest} cries, then asks if the Sunday side still trains on Thursdays. They do.",
          { bond: 8, morale: -2, legacy: 1, flag: "kid_released" },
        ],
      },
      {
        label: "Ring round. Get a trial somewhere else.",
        win: [
          "Three clubs say yes before you've finished the sentence, because of the surname. {eldest} goes to one, and is fine, and never quite knows whether it was the feet or the name. Nor do you.",
          { morale: 2, bond: -3, flag: "kid_released" },
        ],
      },
    ],
  },
  {
    id: "c_faith_after",
    theme: "identity",
    echo: true,
    title: "The Juniors",
    when: (g) => ago(g, "faith_kept", 3) && !flag(g, "faith_juniors"),
    body: "The people you grew up among have started a junior football section, and they would like to name the under-tens' trophy after you. Not for the goals, the letter says. For the year you came, when you could have been elsewhere. There is a presentation evening. There is, inevitably, a buffet.",
    choices: [
      {
        label: "Go, and present it yourself.",
        win: [
          "The trophy is smaller than your hand and the under-tens captain nearly drops it. An older man you've known since you were small shakes your hand again, for exactly as long as last time.",
          {
            morale: 10,
            legacy: 2,
            flag: "faith_juniors",
            memory: "Has an under-tens trophy named after him, and not for the football.",
          },
        ],
      },
      {
        label: "Say yes, and pay for the kit ({cost}).",
        win: [
          "Forty children in matching shirts, with a sponsor's name you chose: {parent}'s. {Parent} is told on the night, in front of everybody, and takes it very badly, which is to say, perfectly.",
          { moneyW: -1, morale: 9, legacy: 2, flag: "faith_juniors" },
        ],
      },
    ],
  },
  {
    id: "c_pact_called",
    theme: "partner",
    echo: true,
    title: "What You Said In The Kitchen",
    when: (g) => !!fam(g).partner && ago(g, "pact_football", 2) && !flag(g, "pact_revisit"),
    body: "{partner} brings it up on a walk, where you can't leave. 'Football first, for now.' That was a while ago. {partner} would like to know how long 'for now' was meant to be, because {pfolks} isn't getting nearer and neither of you is getting younger.",
    choices: [
      {
        label: "'For now' is over. Say when, and mean it.",
        win: [
          "You name a date, out loud, in a field. {partner} repeats it back, to be sure. Then you walk on, and the dog, who has been waiting, is allowed to be the subject again.",
          { bond: 16, morale: 4, flag: "pact_revisit" },
        ],
      },
      {
        label: "Ask for two more years.",
        win: [
          "{partner} says 'two', and holds up two fingers, and you both know it's being written down somewhere you can't get at it.",
          { bond: -6, form: 2, flag: "pact_revisit" },
        ],
      },
    ],
  },
  /* ---- faith, only for players from countries where it is part of ordinary life ---- */
  {
    id: "c_ramadan",
    theme: "identity",
    title: "The Long Days",
    when: (g) => g.age >= 17 && faithIs(g, "muslim"),
    body: "Ramadan falls in the run-in this year. You have fasted every year since you were twelve and you are not about to stop for a fixture list. The sports scientist has a spreadsheet and a worried face. {mgr} has said he will be guided by you, and has moved nothing.",
    choices: [
      {
        label: "Fast as you always have. Tell them how it works.",
        check: { cat: "phys", diff: 2, bonus: { Professional: 10, Engine: 6 } },
        win: [
          "You sit down with the sports scientist and explain it: the meal before dawn, the dates at sunset, what you need and when. He rewrites the spreadsheet. You play every game and are, if anything, sharper. He asks if he can use it with the under-18s.",
          { morale: 9, confidence: 6, trust: 4, legacy: 1, flag: "ramadan_kept" },
        ],
        lose: [
          "You fast, and you play, and in the seventieth minute of the second evening game your legs send a formal complaint. {mgr} takes you off and says nothing about it. You would do the same again and you both know it.",
          { morale: 6, fitness: -4, legacy: 1, flag: "ramadan_kept" },
        ],
      },
      {
        label: "Ask the club to move training to the evening.",
        check: { cat: "ment", p: (g) => 0.45 + g.meters.trust / 250 },
        win: [
          "{mgr} moves it for the whole squad without a meeting. Half the lads are delighted, because it means a lie-in. At sunset the kit man appears with dates and water as though he had always done it.",
          { morale: 8, trust: 5, fans: 3, flag: "ramadan_kept" },
        ],
        lose: [
          "{mgr} says he can't move thirty people round one. You train at ten like everyone else and say nothing more about it. The physio leaves a bottle of water in your locker for sunset, unasked.",
          { morale: 2, trust: -3, flag: "ramadan_kept" },
        ],
      },
      {
        label: "Make up the match days later, as you are allowed to.",
        win: [
          "You talk it through with the imam back home, who has had this conversation with footballers before and has an answer ready. You fast the days you can and make up the rest in the winter. {Parent} is told a simplified version.",
          { morale: 4, form: 3 },
        ],
      },
    ],
  },
  {
    id: "c_iftar",
    theme: "identity",
    title: "Sunset In The Canteen",
    when: (g) => g.age >= 18 && faithIs(g, "muslim") && g.clubSeasons >= 1,
    body: "It is Ramadan, and {mate} has worked out that you eat alone in the canteen every evening after everyone has gone. He has asked, quite seriously, whether the lads could join you one night. He has also asked what they should bring, and whether a trifle counts.",
    choices: [
      {
        label: "Say yes. Cook for all of them.",
        win: [
          "Twenty-two footballers sit in silence waiting for the sun to go down, which is the longest any of them has ever gone without touching their phone. Then they eat everything. The trifle is a success. The club chef asks for {parent}'s recipe and is told no.",
          { morale: 10, trust: 4, fans: 4, legacy: 1, memory: "Cooked iftar for the whole squad." },
        ],
      },
      {
        label: "Thank him. Keep it as your own hour.",
        win: [
          "He understands. The next evening there is a plate of dates on your table and nobody near it. Nobody claims responsibility.",
          { morale: 5, confidence: 3 },
        ],
      },
    ],
  },
  {
    id: "c_shabbat",
    theme: "family",
    title: "Friday Night",
    when: (g) => g.age >= 17 && faithIs(g, "jewish"),
    body: "Friday night dinner at your grandmother's has had the same chair kept for you since you could sit in one. The club now travels on a Friday afternoon for every away game. She has not complained. She has started setting the place anyway and leaving it there, which is considerably louder.",
    choices: [
      {
        label: "Ask {mgr} if you can travel on the morning of the game.",
        check: { cat: "ment", p: (g) => 0.4 + g.meters.trust / 220 },
        win: [
          "{mgr} says that if you are in the hotel by ten he doesn't care how you get there. You sit in your chair, eat far too much and drive up at dawn. You play well on four hours' sleep and a great deal of chicken soup.",
          { morale: 10, bond: 4, legacy: 1, flag: "friday_kept" },
        ],
        lose: [
          "{mgr} says the bus leaves at two and everyone is on it. You ring her from the service station. She says it's fine, in the voice that means there will be a parcel of food waiting for you on Sunday, and there is.",
          { morale: -2, trust: -2 },
        ],
      },
      {
        label: "Go on the bus. Make it the home-game Fridays instead.",
        win: [
          "You are there every other week, which she calls 'when he can manage it'. The chair is kept. On the weeks you are away she rings the hotel to check that you have eaten.",
          { morale: 5, trust: 2 },
        ],
      },
    ],
  },
  {
    id: "c_diwali",
    theme: "family",
    title: "The Lights",
    when: (g) => g.age >= 17 && faithIs(g, "hindu"),
    body: "It is Diwali on Thursday and {parent} has been cooking since Sunday. There are, by {parHis} count, forty people coming. The club has an away game on the Friday night and the coach leaves on Thursday at four. {mgr} has asked what Diwali is, and then, to his credit, listened.",
    choices: [
      {
        label: "Be home for the lamps. Drive up through the night.",
        check: { cat: "phys", diff: 1, bonus: { Engine: 8, Professional: 6 } },
        win: [
          "You light the lamps with {parent}, eat until it is medically unwise and leave at eleven with a tin of sweets for the squad. The tin is empty before the team talk. You play the full ninety and {parent} watches the stream with thirty-nine guests.",
          { morale: 10, fans: 3, legacy: 1, flag: "diwali_kept" },
        ],
        lose: [
          "You are there for the lamps and on the motorway by midnight. You are also, by the hour mark on Friday, completely finished, and {mgr} can see it. Worth it, you decide, on the bus home, with the last of the sweets.",
          { morale: 7, form: -3, flag: "diwali_kept" },
        ],
      },
      {
        label: "Travel with the team. Take the sweets with you.",
        win: [
          "{Parent} packs four tins and a note for {mgr}. You video-call from the hotel while your uncle holds the phone at an angle that shows mostly ceiling. The kit man lights a tea light in the dressing room, on his own initiative, and nobody says anything daft.",
          { morale: 4, trust: 4 },
        ],
      },
    ],
  },
  {
    id: "c_temple",
    theme: "identity",
    title: "Before Dawn",
    when: (g) => g.age >= 17 && faithIs(g, "buddhist"),
    body: "The abbot of the temple by your family's house taught you to read, more or less, and has never asked you for anything. He has asked now: would you come home in the international break, give alms with your grandmother at dawn, and say a few words to the novices about discipline? The club has scheduled extra sessions for the players not called up.",
    choices: [
      {
        label: "Go. Ask {mgr} for the three days.",
        check: { cat: "ment", p: (g) => 0.45 + g.meters.trust / 250 },
        win: [
          "{mgr} gives you the three days and asks for nothing back. You stand barefoot in the road at half past five with your grandmother, who is prouder of this than of anything you have done with a ball. The novices ask whether you know anyone famous.",
          { morale: 10, confidence: 5, legacy: 1, flag: "temple_kept" },
        ],
        lose: [
          "{mgr} gives you two days, not three, and makes sure you know it is a favour. You go anyway. The abbot says that two days given with difficulty are worth more than three given easily, which you decide not to pass on.",
          { morale: 7, trust: -2, flag: "temple_kept" },
        ],
      },
      {
        label: "Stay and train. Send an offering, and ring him.",
        win: [
          "He says that training properly is also a kind of practice, and that he will expect you in the summer. Your grandmother takes the offering for you and tells the entire street whose it is.",
          { form: 4, morale: 2 },
        ],
      },
    ],
  },
  {
    id: "c_pilgrim",
    theme: "family",
    title: "A Promise Somebody Else Made",
    when: (g) => g.age >= 19 && faithIs(g, "catholic"),
    body: "When you were injured as a boy, your grandmother made a promise on your behalf: if the leg mended, you would walk to the shrine, as she did for {parent}. The leg mended. She has now mentioned, for the third Sunday running, that she is not getting any younger and that the shrine is not getting any nearer.",
    choices: [
      {
        label: "Walk it with her, on the first free weekend.",
        win: [
          "It takes two days at her pace, which is faster than you expected and she lets you know it. She lights the candle herself. You are photographed by a man who thinks you look like that footballer, and you agree that you do.",
          {
            morale: 10,
            fitness: -1,
            legacy: 1,
            memory:
              "Walked to the shrine with his grandmother, to keep a promise she had made for him.",
          },
        ],
      },
      {
        label: "Drive her there. A promise is a promise, roughly.",
        win: [
          "She says nothing the whole way, which is her way of saying that walking was specified. At the shrine she relents. On the way back she tells you which of your cousins has never done even this much.",
          { morale: 5, bond: 2 },
        ],
      },
    ],
  },
  {
    id: "c_great_fast",
    theme: "identity",
    title: "Forty Days",
    when: (g) => g.age >= 18 && faithIs(g, "orthodox"),
    body: "The fast before Easter starts on Monday: no meat, no dairy, for the best part of seven weeks, as your family has always kept it. The club nutritionist has printed a meal plan that is, by weight, mostly chicken and yoghurt. He is holding it out to you now.",
    choices: [
      {
        label: "Keep the fast. Help him write a plan that works with it.",
        check: { cat: "phys", diff: 1, bonus: { Professional: 10 } },
        win: [
          "He is a scientist and, it turns out, loves a problem. By the second week you are eating better than anyone in the building, and two of the lads have asked to go on 'whatever he's on'. You break the fast at midnight with your family and a great deal of lamb.",
          { morale: 9, fitness: 2, legacy: 1, flag: "fast_kept" },
        ],
        lose: [
          "The beans and the lentils do their best. By week five you are a yard short and everyone is too polite to say why. You finish it anyway. Easter night, with the candles and your whole family, is worth the yard.",
          { morale: 7, form: -3, flag: "fast_kept" },
        ],
      },
      {
        label: "Keep the first week and the last, as plenty do.",
        win: [
          "Your grandmother says that is how the weak have always done it, and then makes you the fasting food anyway, enough for a regiment. The nutritionist never finds out there was a question.",
          { morale: 4, form: 2 },
        ],
      },
    ],
  },
  {
    id: "c_sunday_service",
    theme: "identity",
    title: "A Few Words",
    when: (g) => g.age >= 18 && faithIs(g, "christian"),
    body: "The pastor of {parent}'s church has asked whether you would say a few words to the young people on Sunday morning. {Parent} has already said yes on your behalf and bought a hat. The club plays on Saturday evening, two hundred miles away, and recovery is at ten on Sunday.",
    choices: [
      {
        label: "Be there. Ask to do your recovery in the afternoon.",
        check: { cat: "ment", p: (g) => 0.5 + g.meters.trust / 250 },
        win: [
          "You drive through the night, speak for six minutes about turning up when nobody is watching, and are sung at by forty children. {Parent}'s hat is admired. The physio opens the building for you at three and doesn't mention it to anyone.",
          { morale: 10, fans: 4, legacy: 1, flag: "service_kept" },
        ],
        lose: [
          "{mgr} says recovery is at ten and it is not a suggestion. You record a video instead, which the pastor plays twice. {Parent} wears the hat anyway and says you looked tired.",
          { morale: 2, trust: -2 },
        ],
      },
      {
        label: "Go in the summer instead, and stay the whole day.",
        win: [
          "In June you give the whole Sunday: the service, the lunch, a football match in the car park in your good shoes. The pastor says this was better, and he may even mean it.",
          { morale: 6 },
        ],
      },
    ],
  },
];

const THEME_NAME: Record<string, string> = {
  family: "Family",
  partner: "You and yours",
  kids: "The kids",
  mates: "Old friends",
  money: "Money at home",
  identity: "Who you are",
  loyalty: "Loyalty",
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Who a personal decision is about, by name, for the top of its screen. */
export function castOf(g: Game, def: Conundrum): NonNullable<Card["personal"]> {
  const f = fam(g);
  const text = [
    def.body,
    ...def.choices.flatMap((c) => [c.label, c.win[0], c.lose?.[0] ?? ""]),
  ].join(" ");
  const who: { role: string; name: string }[] = [];
  if (f.partner && (text.includes("{partner}") || def.theme === "partner"))
    who.push({ role: `Your ${partnerWord(g)}`, name: f.partner });
  if (f.kids.length && (text.includes("{eldest}") || def.theme === "kids"))
    who.push({
      role: f.kids.length > 1 ? "Your eldest" : "Your child",
      name: `${f.kids[0] ?? ""}, ${Math.max(0, eldestAge(g))}`,
    });
  if (/\{[Pp]arent\}/.test(text) || def.theme === "family")
    who.push({ role: "Family", name: cap(f.parent) });
  if (text.includes("{bestMate}") || def.theme === "mates")
    who.push({ role: "Your best mate", name: homeCtx(g)["bestMate"] ?? "Gaz" });
  // Somebody at home always has a view.
  if (!who.length)
    who.push(
      f.partner
        ? { role: `Your ${partnerWord(g)}`, name: f.partner }
        : { role: "Family", name: cap(f.parent) },
    );
  return { theme: THEME_NAME[def.theme] ?? "Home", who };
}

/** This season's personal decision: something always comes up. */
const HOME_SCENE =
  /on your bed|old bedroom|your bedroom|racing car on it|the big shop|drying up|Sunday at \{parent\}'s|Sunday at your mum's|landlady|function room at the cricket club|and two hours away|tea is at five|seen the payslip|Your family will be there|drive to the ground|in a lay-by|saves you a plate|[Dd]rive over|drive up at dawn|Drive up through the night|comes round with a casserole|Sunday dinner|Your old school has asked you to come|\{flock\}/;
const homeCache = new WeakMap<CardDef, boolean>();
/** A story that only works with the family in the next room: not one for a player living abroad. */
export function needsHome(def: CardDef): boolean {
  let v = homeCache.get(def);
  if (v === undefined) {
    // The choices count as well: "drive over first thing" is no use from another country.
    v = HOME_SCENE.test(
      [def.body, ...def.choices.flatMap((c) => [c.label, c.win[0], c.lose?.[0] ?? ""])].join(" "),
    );
    homeCache.set(def, v);
  }
  return v;
}

const DRIVES =
  /\b[Yy]ou (drive|drove|are driving)\b|\b[Dd]rive (over|up|back|straight|to the|her there|him home|through the night|like the wind)|\bthen drive\b|\band drive\b|\bdrive (home|back|to training)\b|driving home|do the driving|drive there|on the drive home|your car\b|your wing mirror|parking space/;
const driveCache = new WeakMap<object, boolean>();
/** A story in which he is behind the wheel himself: not one for a sixteen-year-old (UK: 17). */
export function drivesHimself(def: Pick<CardDef, "body" | "choices">): boolean {
  let v = driveCache.get(def);
  if (v === undefined) {
    v = DRIVES.test(
      [def.body, ...def.choices.flatMap((c) => [c.label, c.win[0], c.lose?.[0] ?? ""])].join(" "),
    );
    driveCache.set(def, v);
  }
  return v;
}

export function pickConundrum(g: Game, rng: () => number): Conundrum | null {
  const away = abroad(g);
  const ok = [...CONUNDRUMS, ...SERVICE_ECHOES].filter(
    (d) =>
      (!d.when || d.when(g)) && !(away && needsHome(d)) && (g.age >= 17 || !drivesHimself(d)),
  );
  const urgent = ok.find((d) => d.urgent && (g.seen[d.id] ?? 0) < 2);
  if (urgent) return urgent;
  const seen = (d: Conundrum) => g.seen[d.id] ?? 0;
  const echoes = ok.filter((d) => d.echo && seen(d) === 0);
  if (echoes.length && rng() < 0.6) return echoes[Math.floor(rng() * echoes.length)] ?? null;
  const last = g.notes["homeTheme"];
  const plain = ok.filter((d) => !d.echo && !d.urgent);
  if (!plain.length) return null;
  const least = Math.min(...plain.map(seen));
  let pool = plain.filter((d) => seen(d) === least);
  // Not the same corner of his life two years running, if there is anything else going on.
  const other = pool.filter((d) => d.theme !== last);
  if (other.length) pool = other;
  return pool[Math.floor(rng() * pool.length)] ?? null;
}

CONUNDRUMS.push(...MORE_HOME);
