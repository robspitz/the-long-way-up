import { LATE_ARCS } from "./more/late";
import { CLUBS } from "./clubs";
import { CUP_FOLLOW } from "./cups";
import { clubInfo, getClub, isAbroadNow, isHome, isNW, myClub, overall } from "./core";
import { SURNAMES } from "./data";
import type { CardDef, Game, Position, SeasonGoal } from "./types";

/**
 * Stories with a long fuse: choices that come back years later, arcs that run over a season,
 * and the once-in-a-blue-moon afternoons. All of it is data; the engine deals the cards.
 */

const OUTFIELD: Position[] = ["CB", "FB", "DM", "CM", "AM", "W", "ST"];
const flag = (g: Game, k: string) => g.flags[k] ?? 0;
const ago = (g: Game, k: string, years: number) => flag(g, k) > 0 && flag(g, k) <= g.year - years;
const here = (g: Game, k: string) => g.notes[k] === g.clubId;
const seen = (g: Game, id: string) => (g.seen[id] ?? 0) > 0;

/* ------------------------------------------------------------ fixed names */

const FANS = [
  { intro: "A supporter called Big Trev", name: "Big Trev" },
  { intro: "A season-ticket holder called Stan, who is eighty-two,", name: "Stan" },
  { intro: "A lad known only as 'Sausage'", name: "Sausage" },
  { intro: "A man everybody calls the Colonel, who was never in the army,", name: "the Colonel" },
];
const YOUTH = ["Danny", "Kyle", "Reece", "Ollie", "Jamal", "Lewis", "Kai", "Rhys"];
const COUSINS = [
  "your cousin Darren",
  "your uncle Tony",
  "your brother-in-law Gaz",
  "your cousin Shaz",
];
const h = (g: Game, salt: number) =>
  ((g.seed >>> 0) + salt * 7919 + g.player.name.length * 31) >>> 0;

export const fanOf = (g: Game) =>
  FANS[h(g, 1) % FANS.length] ?? { intro: "A supporter", name: "he" };
export const clatOf = (g: Game) =>
  `${YOUTH[h(g, 2) % YOUTH.length] ?? "Danny"} ${SURNAMES[h(g, 3) % SURNAMES.length] ?? "Stubbs"}`;
export const cousinOf = (g: Game) => COUSINS[h(g, 4) % COUSINS.length] ?? "your cousin Darren";

/** The club abroad that comes calling in January when a contract is running down. */
export function suitorOf(g: Game): string {
  const ovr = overall(g);
  const pool = CLUBS.map((c) => clubInfo(g.clubMeta, c.id)).filter(
    (ci) =>
      ci.club.id !== g.clubId &&
      !ci.league.money &&
      !isHome(g, ci.league.country) &&
      ci.league.country !== "ISR" &&
      ci.rating >= ovr - 3 &&
      ci.rating <= ovr + 5,
  );
  return pool[h(g, 5 + g.seasonNo) % Math.max(1, pool.length)]?.club.id ?? "";
}

/** Tokens for the stories in this file. */
export function arcCtx(g: Game): Record<string, string> {
  const fan = fanOf(g);
  const fanClub = g.notes["fan_snub"] ?? g.notes["fan_friend"];
  const young = g.age < 17;
  const parent = g.people.family.parent;
  const suitor = g.notes["suitor"] || suitorOf(g);
  const sc = suitor ? clubInfo(g.clubMeta, suitor) : null;
  return {
    fan: fan.name,
    fanIntro: fan.intro,
    fanClub: fanClub ? getClub(fanClub).name : "your old club",
    fanYear: String(flag(g, "fan_snub") || flag(g, "fan_friend") || g.year),
    clat: clatOf(g),
    cousin: cousinOf(g),
    oldMgr: g.notes["mgr_row:mgr"] ?? "your old manager",
    oldMgrClub: g.notes["mgr_row"] ? getClub(g.notes["mgr_row"]).name : "your old club",
    owner: g.parentClubId ? getClub(g.parentClubId).name : myClub(g).club.name,
    loans: String(flag(g, "loanRun")),
    suitor: sc?.club.name ?? "a club abroad",
    suitorLand: sc?.league.countryName ?? "abroad",
    chant: g.chant?.text ?? "",
    feudYears: String(Math.max(2, g.year - flag(g, "rival_feud"))),
    stake: STAKE_LATER,
    mirror: young
      ? `the wing mirror of ${parent}'s Fiesta, from the passenger seat, with your kit bag on your knee`
      : "your wing mirror",
    car: young ? `${parent}'s car` : "the car",
    drive: young ? `get a lift off ${parent} for two hours` : "drive two hours",
  };
}

/** Filled in when the game comes round, from the table as it then stands. */
export const STAKE_LATER = "finish where the table says they deserve to";

/* ------------------------------------------------------- choices come back */

export const ECHOES: CardDef[] = [
  {
    id: "echo_fan_boo",
    title: "{fan} Has A Megaphone Now",
    when: (g) => ago(g, "fan_snub", 5) && here(g, "fan_snub"),
    body: "{club} have had a bad month and so have you. Tonight, when your name is read out, one voice starts the booing and the rest of the stand joins in. You know the voice. It's {fan}, who used to wait by the players' entrance, back in {fanYear}, and whom you walked past with your hood up. He has a megaphone now, and a following.",
    choices: [
      {
        label: "Find him afterwards. Say the thing you should have said then.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 8, Leader: 8, Quiet: 4 } },
        win: [
          "He is by the same door, which is the worst part. You say you were a kid and an idiot. He looks at you for a while and says all he ever wanted was a hello. Then he tells you about the 1981 cup run. You listen to all of it. On Saturday the megaphone starts your song.",
          {
            fans: 14,
            morale: 6,
            legacy: 1,
            unflag: "fan_snub",
            memory: "Said hello to {fan}, some years late.",
          },
        ],
        lose: [
          "He hears you out and says 'another time, then', which you recognise. The megaphone is back on Saturday. It has had new batteries.",
          { fans: -4, morale: -4 },
        ],
      },
      {
        label: "Answer on the pitch. Then cup an ear at him.",
        only: ["Showman", "Maverick"],
        check: { cat: "ovr", diff: -2 },
        win: [
          "Man of the match, and one long look at Row C with a hand behind your ear. He puts the megaphone down and applauds, slowly, like a man paying a bill. Honours even.",
          { fans: 8, form: 8, confidence: 6, media: 6 },
        ],
        lose: [
          "You cup an ear at him after doing nothing in particular. The megaphone has an answer for that, and it rhymes.",
          { fans: -8, confidence: -5, media: 4 },
        ],
      },
      {
        label: "Hood up. It worked last time.",
        win: [
          "It did not work last time, as it turns out. The song he's written about you has four verses now and the under-nines know it.",
          { fans: -8, morale: -4 },
        ],
      },
    ],
  },
  {
    id: "echo_fan_away",
    title: "Back At {fanClub}",
    when: (g) => ago(g, "fan_snub", 5) && !here(g, "fan_snub") && !seen(g, "echo_fan_boo"),
    body: "{club} are away at {fanClub} this weekend, your first time back. In the front row of the home end there is a bedsheet with TOO BUSY TO SAY HELLO, {fanYear} painted on it, and underneath it, holding one corner, is {fan}. He has waited a long time for this fixture. He's brought sandwiches.",
    choices: [
      {
        label: "Walk over before kick-off and shake his hand.",
        win: [
          "Eight thousand people watch you do it. He lets you wait a second, then takes the hand and says 'well, you've said it now'. The bedsheet is folded up and put under a seat. You get a decent reception for the rest of the afternoon, considering.",
          {
            fans: 4,
            morale: 6,
            legacy: 1,
            media: 4,
            unflag: "fan_snub",
            memory: "Shook {fan}'s hand in front of the home end at {fanClub}.",
          },
        ],
      },
      {
        label: "Play well. That's the only answer he's getting.",
        check: { cat: "ovr", bonus: { Professional: 6, Quiet: 6 } },
        win: [
          "You are the best player on the pitch, in front of a bedsheet. At full time he turns it round. On the back it says FAIR ENOUGH. He'd painted both sides, in case.",
          { form: 8, confidence: 8, media: 6 },
        ],
        lose: [
          "You try to ignore a bedsheet for ninety minutes. It cannot be done. The home end sings the date at you whenever you touch the ball.",
          { form: -6, confidence: -5 },
        ],
      },
    ],
  },
  {
    id: "echo_fan_sings",
    title: "Last One Singing",
    when: (g) => ago(g, "fan_friend", 5) && here(g, "fan_friend"),
    body: "A wet Tuesday, {club} three down at home, and the ground emptying before the hour. You have been poor. With ten minutes left there's one voice still going in the stand behind the dugout, singing your name to a tune nobody else has ever known. It's {fan}. He's been singing it since {fanYear}, and he has no intention of stopping for a scoreline.",
    choices: [
      {
        label: "Go over at the whistle. Give him the shirt.",
        win: [
          "He holds it up as if it might be evidence. He says he'll wear it Saturday. He says you were rubbish, mind. He says he's seen worse here, in 1981, and tells you about it, and you stand in the rain and let him.",
          {
            fans: 10,
            morale: 10,
            confidence: 6,
            legacy: 1,
            memory: "Gave {fan} the shirt on the night he was the last one singing.",
          },
        ],
      },
      {
        label: "Buy him a season ticket for life ({cost}).",
        win: [
          "The club puts a little brass plate on the seat. He polishes it with his sleeve before every game. He still tells you when you've been rubbish, only now from a seat with his name on.",
          { moneyW: -6, fans: 14, morale: 8, legacy: 2, memory: "Bought {fan} his seat for life." },
        ],
      },
      {
        label: "Play the last ten minutes for him.",
        check: { cat: "ovr", diff: -2, bonus: { Leader: 6, Engine: 6 } },
        win: [
          "{club} are still beaten, 3-2, but both of yours are your doing. Nobody else was there to see it, which he'll mention for years, to people who left early.",
          { form: 10, fans: 8, confidence: 8 },
        ],
        lose: [
          "It finishes 4-0. He sings through the fourth one as well.",
          { form: -3, morale: 3 },
        ],
      },
    ],
  },
  {
    id: "echo_fan_travels",
    title: "A Familiar Voice",
    when: (g) => ago(g, "fan_friend", 6) && !here(g, "fan_friend") && !seen(g, "echo_fan_sings"),
    body: "Away end, your new club, a ground you've never played at. During the warm-up somebody is singing a song you haven't heard since {fanClub}. It's {fan}. He is wearing the wrong scarf for this fixture and doesn't care. He says a man is allowed a second team if the first one sold his favourite player.",
    choices: [
      {
        label: "Get him a ticket for every away game, wherever you are.",
        win: [
          "He turns up at grounds he can't pronounce, in the same coat. Your new supporters adopt him within a month. He tells them all about the 1981 cup run.",
          {
            fans: 8,
            morale: 10,
            legacy: 1,
            memory: "{fan} followed him to every club after {fanClub}.",
          },
        ],
      },
      {
        label: "Wave. Then give him something to tell them about back home.",
        check: { cat: "ovr", bonus: { Showman: 6, Professional: 4 } },
        win: [
          "Your best game of the season, in front of an audience of one that mattered. He rings {fanClub}'s phone-in on the way home to tell them what they're missing.",
          { form: 8, confidence: 8, morale: 6 },
        ],
        lose: ["A quiet game. He says he's seen you worse, and names the date.", { morale: 3 }],
      },
    ],
  },
  {
    id: "echo_rival_feud",
    title: "The Joint Interview",
    when: (g) => ago(g, "rival_feud", 3) && !g.people.rival.retired,
    body: "A magazine wants you and {rivalP} on the cover together, back to back, arms folded: THE RIVALRY. It has been {feudYears} years since the business with the league table, and neither of you has let it go. His people have said yes, provided he stands on the left. {agent} thinks it is 'great for the brand'.",
    choices: [
      {
        label: "Do it. And say something decent about him, in print.",
        win: [
          "You say he made you better, because he did. He reads it and rings, which he has never done. You talk for an hour about a youth-team coach you both hated. The feud is off. The magazine is furious.",
          { morale: 6, legacy: 1, media: 4, flag: "rival_peace", unflag: "rival_feud" },
        ],
      },
      {
        label: "Do it. Stand on the left.",
        only: ["Showman", "Maverick"],
        win: [
          "You get there early and stand on the left. He stands on the left of you. The photograph is of two grown men edging sideways out of frame, and it sells out.",
          { media: 10, followers: 0.2, confidence: 4, flag: "rival_feud" },
        ],
      },
      {
        label: "Say no. You're not a double act.",
        win: [
          "They run it anyway, with a cardboard cut-out of you. His arms are folded. So are the cut-out's.",
          { media: -3, confidence: 2 },
        ],
      },
    ],
  },
  {
    id: "echo_rival_peace",
    title: "{rivalP} Rings",
    when: (g) => ago(g, "rival_peace", 3) && !g.people.rival.retired && g.age >= 24,
    body: "It has been a bad week: [dropped for the cup game|a mistake that made the highlights|a phone-in that lasted an hour and was mostly you]. The phone goes at eleven at night. It's {rivalP}. He says he's had that week, twice, and both times the only person who'd have understood it was you, and he didn't ring. So he's ringing.",
    choices: [
      {
        label: "Talk. Properly, for once.",
        win: [
          "Two hours. He tells you things about his own career he has never told a newspaper. You hang up feeling better than you have in a month. He is still annoying. It turns out that's allowed.",
          { morale: 12, confidence: 8, legacy: 1, memory: "The night {rivalP} rang." },
        ],
      },
      {
        label: "Ask whether his club need anyone.",
        win: [
          "A pause. Then he laughs, and says he'll have a word, and he does. Your agent's phone starts ringing in a way it hasn't for a while.",
          { flag: "listed", morale: 4 },
        ],
      },
      {
        label: "Tell him you're fine.",
        win: [
          "He says 'course you are' and that the offer stands. You look at the phone for some time afterwards.",
          { confidence: 2 },
        ],
      },
    ],
  },
  {
    id: "echo_gaffer",
    title: "{oldMgr} Is In The Gantry",
    when: (g) =>
      ago(g, "mgr_row", 4) && !!g.notes["mgr_row:mgr"] && g.notes["mgr_row:mgr"] !== g.manager,
    body: "Tonight's game is on television and the co-commentator is {oldMgr}, who managed you at {oldMgrClub} and with whom you once exchanged views. He has not forgotten. In the first ten minutes he says 'I had him as a young lad' twice, in the tone of a man who has seen the medical records.",
    choices: [
      {
        label: "Go up to the gantry afterwards and shake his hand.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 8, Leader: 6 } },
        win: [
          "He looks older up close. He says you were right about one thing and he was right about four, and that he'd pick you now. Next week on air he calls you 'one of mine'. You find you don't mind.",
          { morale: 8, media: 6, legacy: 1, unflag: "mgr_row" },
        ],
        lose: [
          "He shakes it, says 'still got opinions, have you?' and turns back to his sandwiches.",
          { morale: -3 },
        ],
      },
      {
        label: "Make him say something nice, live, against his will.",
        check: { cat: "ovr", diff: -2, bonus: { Showman: 8, Maverick: 8 } },
        win: [
          "By the hour he has run out of ways not to praise you. 'Fair play to the lad,' he says, like a man passing a kidney stone. {mate} has made it his ringtone.",
          { form: 10, confidence: 10, media: 8, fans: 4 },
        ],
        lose: [
          "You give the ball away for their goal and he says 'that's what I used to see in training'. Four hundred thousand people hear it.",
          { form: -6, confidence: -6, media: -4 },
        ],
      },
      {
        label: "Mute button. You've a game to play.",
        win: [
          "You don't hear a word of it. {Parent} does, and has written to the broadcaster.",
          { morale: 2 },
        ],
      },
    ],
  },
  {
    id: "echo_clattered",
    title: "{clat} Hasn't Forgotten",
    when: (g) => ago(g, "clattered", 4),
    body: "Saturday's opposition have a goalkeeper you know. It's {clat}, who was eighteen when you went through him in a five-a-side that was meant to be 'light', and who was out for two months. He is not eighteen now. He's their captain, he's put on a stone of muscle, and in the tunnel he looks at you and then, very deliberately, at your shins.",
    choices: [
      {
        label: "Apologise. It's been long enough.",
        win: [
          "You say you were out of order. He says yes, you were, and that he's thought about it at every corner since. Then he shakes your hand and tells you he'd have done the same. He wouldn't. It's good of him to say it.",
          { morale: 6, legacy: 1, confidence: 3, unflag: "clattered" },
        ],
      },
      {
        label: "Say nothing. Score past him.",
        check: { cat: "ovr", diff: -3, bonus: { Poacher: 8, Maverick: 6, Showman: 6 } },
        win: [
          "You {goal}, and he's the one picking it out. He says something as you jog back. You'll tell people it was 'well played'.",
          { form: 10, confidence: 8, star: 1 },
        ],
        lose: [
          "First corner, he comes for the ball, knee up, entirely legally, and collects you with it. The referee waves play on. From the floor you can see he's been waiting years to be this fair.",
          { fitness: -6, form: -6, missed: 0.04 },
        ],
      },
    ],
  },
  {
    id: "echo_spared",
    title: "{clat} Remembers",
    when: (g) => ago(g, "pulled_out", 4),
    body: "A letter, on headed paper, from a club in a higher division. It's from {clat}, the young keeper you pulled out of a fifty-fifty with in training years ago, when {mgr}'s predecessor called you soft for it. He is goalkeeping coach there now. He says he's never forgotten it, that most wouldn't have, and that his manager is looking for 'a player who thinks'.",
    choices: [
      {
        label: "Let him put your name forward.",
        win: [
          "He does, with a warmth that embarrasses you. Whether anything comes of it is for the summer. {agent} says he's never had a lead from a goalkeeping coach before and isn't sure of the etiquette.",
          { flag: "listed", morale: 6, confidence: 4 },
        ],
      },
      {
        label: "Write back. Say you're happy where you are.",
        win: [
          "He replies by return: 'Thought you'd say that.' He sends two tickets for {parent} anyway, good ones, on the halfway line.",
          { morale: 8, fans: 4, legacy: 1 },
        ],
      },
    ],
  },
];

/** The keeper's side of the stories above. */
export const ARC_GK: Record<string, Partial<Pick<CardDef, "title" | "body" | "choices">>> = {
  training_fifty: {
    body: "A through ball in a small-sided game, yours all day, and {clat} - eighteen, a striker, just up from the youth team and desperate - is coming for it at full pelt with his eyes shut. You can take the ball and him, or the ball and a bruise.",
    choices: [
      {
        label: "Come through everything. It's your box.",
        win: [
          "Ball, boy and a fair amount of turf. He's out for two months with the shoulder. {mgr} says 'that's a keeper's ball' and nobody argues, but the kit man won't look at you for a week.",
          { trust: 4, confidence: 4, morale: -3, flag: "clattered" },
        ],
      },
      {
        label: "Gather it and turn away. Take the knock.",
        win: [
          "He catches your ribs with a knee and is mortified. You're sore for a fortnight. {mgr} says you 'went soft on a kid'. The kid brings you a tea every morning until the bruise goes.",
          { fitness: -3, trust: -3, morale: 3, flag: "pulled_out" },
        ],
      },
    ],
  },
  echo_clattered: {
    body: "Saturday's opposition have a centre-forward you know. It's {clat}, who was eighteen when you came through him in a small-sided game and put him out for two months. He is not eighteen now. He's their captain, he's put on a stone of muscle, and in the tunnel he looks at you and then, very deliberately, at your ribs.",
    choices: [
      {
        label: "Apologise. It's been long enough.",
        win: [
          "You say you were out of order. He says yes, you were, and that he's thought about it every time he's run at a keeper since. Then he shakes your glove and says he'd have done the same. He wouldn't. It's good of him to say it.",
          { morale: 6, legacy: 1, confidence: 3, unflag: "clattered" },
        ],
      },
      {
        label: "Say nothing. Keep him out.",
        check: {
          cat: "ovr",
          diff: -3,
          bonus: { "Shot-Stopper": 8, "Cross Claimer": 8, Maverick: 4 },
        },
        win: [
          "He has four shots and a header. You have five answers. At the whistle he says something as he passes. You'll tell people it was 'well played'.",
          { form: 10, confidence: 8, star: 1 },
        ],
        lose: [
          "First corner, he goes for the ball, elbow up, entirely legally, and takes you with it. The referee waves play on. From the floor you can see he's been waiting years to be this fair.",
          { fitness: -6, form: -6, missed: 0.04 },
        ],
      },
    ],
  },
  echo_spared: {
    body: "A letter, on headed paper, from a club in a higher division. It's from {clat}, the young striker you didn't clean out in training years ago, when {mgr}'s predecessor called you soft for it. He retired early and is on the coaching staff there now. He says he's never forgotten it, and that his manager is looking for 'a goalkeeper who thinks'.",
  },
  comeback: {
    choices: [
      {
        label: "First cross, first catch. Get it over with.",
        check: { cat: "ment", diff: 3, bonus: { Professional: 8, "Cross Claimer": 10, Quiet: 4 } },
        win: [
          "They stand up when your name is read out, all of them, before you've done a thing. Then you come and take the first corner above everybody, land on the leg, and it holds. The noise for a catch is the loudest you've ever heard a catch get.",
          { fans: 14, confidence: 12, form: 8, morale: 12, trust: 6, star: 1 },
        ],
        lose: [
          "They stand up when your name is read out. You stay on your line for the first corner, and the second, and their centre-half scores from the third. It'll come. It isn't today.",
          { confidence: -6, form: -5, morale: 4, fans: 4 },
        ],
      },
      {
        label: "Dive on it. Full length, on the bad side, first chance you get.",
        check: { cat: "phys", diff: -3, bonus: { "Shot-Stopper": 10, Maverick: 6, Showman: 6 } },
        win: [
          "Low to the left, the side that went. You don't think; you're already there. The physio is on his feet before you are, and then sits down again and pretends he wasn't.",
          { fans: 16, confidence: 14, form: 10, morale: 12, star: 1 },
        ],
        lose: [
          "Low to the left. You get there, and it holds, but you were a fraction late thinking about it and the ball is in. The applause when you get up is for getting up.",
          { confidence: -4, form: -4, fans: 6, morale: 4 },
        ],
      },
    ],
  },
  rival_h2h: {
    body: "{rivalClub} today, which means {rivalP}, who has spent the week telling the papers he 'doesn't really think about' you. He is in the other goal, a hundred yards away, and every person in the ground will spend ninety minutes comparing the two of you save for save. So will he.",
    choices: [
      {
        label: "Keep a clean sheet. Let the scoreboard do the comparing.",
        check: { cat: "ovr", bonus: { Professional: 8, Quiet: 8, "Shot-Stopper": 6 } },
        win: [
          "He lets in one, through his legs. You let in none. At the whistle you jog the length of the pitch to shake his hand, which is the correct thing to do and also unbearable for him.",
          { form: 10, confidence: 12, fans: 8, trust: 6, star: 1, flag: "h2h_won" },
        ],
        lose: [
          "It finishes 0-1. He makes one save all afternoon and holds the pose for the photographers. Yours is the one that went in.",
          { form: -6, confidence: -8 },
        ],
      },
      {
        label: "Out-do him. Whatever he saves, save a better one.",
        check: { cat: "phys", diff: -2, bonus: { Showman: 10, Maverick: 6, "Shot-Stopper": 8 } },
        win: [
          "He tips one over. You tip one over and catch the corner. He comes out and sweeps; you come out and nutmeg their striker. By the end both sets of supporters are just watching the goalkeepers.",
          { form: 12, confidence: 12, media: 12, fans: 10, star: 1, flag: "h2h_won" },
        ],
        lose: [
          "You come thirty yards off your line to do something he hadn't. Their winger lobs you from the halfway line. He will have seen. He sees everything.",
          { form: -8, confidence: -8, media: 4, trust: -4 },
        ],
      },
    ],
  },
  rare_floodlights: {
    choices: [
      {
        label: "Stay in your goal. Somebody should be where they left them.",
        win: [
          "Eleven minutes in the pitch black with nine thousand phone torches pointing at you. You do keepy-uppies. You are not good at keepy-uppies. It is the most popular thing you have ever done.",
          {
            fans: 12,
            media: 8,
            morale: 8,
            memory: "Did keepy-uppies in goal while the floodlights were out.",
          },
        ],
      },
      {
        label: "Find the groundsman. Hold the torch.",
        win: [
          "The fuse box is under the main stand, behind the pies. You hold the torch in your teeth, in your gloves, while a man called Derek does something with a spoon. The lights come back. You get a cheer and a mild electric shock.",
          { fans: 8, trust: 6, morale: 6, memory: "Helped fix the floodlights. In gloves." },
        ],
      },
    ],
  },
};

/* ----------------------------------------------------------- arcs and life */

/** Stories that begin an arc, or are due once the career reaches a certain place. */
export const ARC_EVENTS: CardDef[] = [
  {
    id: "loan_army",
    title: "Loan Number {loans}",
    summer: true,
    when: (g) => flag(g, "loanRun") >= 3 && flag(g, "loanTalk") < g.year - 2,
    body: "{owner} have owned you for years and you could count your games for them on a mitten. Every August the loans manager rings - he has forty of you, on a spreadsheet - says they 'see a real pathway', and sends you somewhere with a different-coloured kit. This summer the new kit man at {owner} asked which agency had sent you.",
    choices: [
      {
        label: "Ring {owner}'s manager yourself. Play me or sell me.",
        check: { cat: "ment", diff: -2, bonus: { Leader: 10, Maverick: 8, Professional: 4 } },
        win: [
          "He takes the call, which is a surprise to both of you. He says he respects it. He also says 'sell', quite quickly. The spreadsheet will have one row fewer next summer, and it'll be for a fee with your name on it.",
          {
            confidence: 8,
            morale: 8,
            flag: "escape",
            memory: "Rang {owner} and asked to be sold rather than loaned again.",
          },
        ],
        lose: [
          "You get the loans manager's voicemail. He rings back in October to ask how it's going at a club you left in May.",
          { morale: -6, flag: "loanTalk" },
        ],
      },
      {
        label: "Make this loan the one that turns permanent.",
        win: [
          "You stop calling it a loan. You find a flat, learn the tea lady's name and tell the local paper you'd 'love to stay'. By the new year the chairman has started looking down the back of the sofa for a fee.",
          { fans: 10, trust: 8, morale: 6, flag: "escape" },
        ],
      },
      {
        label: "Stay patient. The pathway is real. Probably.",
        win: [
          "You say the right things. The loans manager says you have 'a great attitude', and writes it in a column.",
          { morale: -5, trust: 3, flag: "loanTalk" },
        ],
      },
    ],
  },
  {
    id: "standoff",
    title: "The Last Year Of The Deal",
    summer: true,
    when: (g) =>
      g.contractYears === 1 &&
      !g.parentClubId &&
      (g.role === "Starter" || g.role === "Star") &&
      g.age >= 21 &&
      g.age <= 32 &&
      !isNW(g) &&
      flag(g, "standoff") < g.year - 3,
    body: "Your contract at {club} has a year left, and on the first day of pre-season the chairman puts a new one on the table: three more years, a modest rise, and a pen with the club crest on it. {agent} reads it and says nothing, which is his way of saying a great deal. In twelve months you could walk away for nothing, and for nothing is when the signing-on fees get interesting.",
    choices: [
      {
        label: "Sign it. This is your club.",
        win: [
          "You sign before lunch. The chairman is so relieved he lets you keep the pen. The supporters' forum, which had a forty-page thread ready, has to delete it.",
          { extend: 3, wagePct: 0.12, fans: 10, trust: 6, morale: 6, legacy: 1, flag: "standoff" },
        ],
      },
      {
        label: "Tell them to make it worth signing.",
        check: { cat: "ovr", diff: 2, bonus: { Leader: 6, Professional: 4, Showman: 4 } },
        win: [
          "{agent} goes back in with a number and comes out with most of it. Three years, a proper rise, and a chairman who now calls you 'an asset' rather than 'son'.",
          { extend: 3, wagePct: 0.3, trust: -2, flag: "standoff" },
        ],
        lose: [
          "The chairman says the offer is the offer and withdraws it by Friday 'to focus on football'. So that's that, then. A year left, and everybody knows it.",
          { trust: -6, fans: -4, flag: "rundown", then: "precontract" },
        ],
      },
      {
        label: "Leave it unsigned. Run the contract down.",
        win: [
          "You say you'd 'rather concentrate on the season'. Everybody knows what that means. By September there is a banner, and it isn't a kind one, and from the first of January any club abroad can talk to you without asking.",
          { fans: -10, trust: -6, media: 8, flag: "rundown", then: "precontract" },
        ],
      },
    ],
  },
  {
    id: "training_fifty",
    title: "Fifty-Fifty",
    pos: OUTFIELD,
    when: (g) =>
      h(g, 10) % 3 !== 0 &&
      g.age <= 23 &&
      g.seasonNo >= 1 &&
      !flag(g, "clattered") &&
      !flag(g, "pulled_out"),
    body: "A five-a-side in training that was meant to be 'light'. The ball breaks loose in the area and it's between you and {clat}, eighteen, the third-choice keeper, who is coming out for it head first with his eyes shut because somebody has told him that's what brave is. {mgr} is watching.",
    choices: [
      {
        label: "Go through with it. He'll learn.",
        win: [
          "You get the ball and most of him. He's out for two months with the shoulder. {mgr} says 'that's how I want you on Saturday' and the kit man won't look at you for a week.",
          { trust: 5, confidence: 4, morale: -3, flag: "clattered" },
        ],
      },
      {
        label: "Pull out. It's a Tuesday.",
        win: [
          "You hurdle him and land in the cones. He gets up with the ball and a look of pure surprise. {mgr} calls you soft, loudly. The lad brings you a tea every morning for a month.",
          { trust: -4, morale: 3, flag: "pulled_out" },
        ],
      },
    ],
  },
  {
    id: "rival_teammate",
    title: "The New Signing",
    summer: true,
    when: (g) =>
      !g.people.rival.retired && g.people.rival.clubId === g.clubId && flag(g, "rv_mate") === 0,
    body: "{club} have made a signing, and the photograph on the club website is of {rivalP} holding the shirt up and squinting. Your position. Your dressing room. The peg next to yours, because the kit man has a sense of humour. {mgr} says there's 'room for both' in the voice of a man who has one shirt.",
    choices: [
      {
        label: "Fight him for the shirt. Every session, all year.",
        check: { cat: "ovr", bonus: { Professional: 8, Engine: 6, Leader: 4, "Shot-Stopper": 6 } },
        win: [
          "It's the best pre-season of your life, mainly out of spite. You start the first game and he starts on the bench, clapping, with a face like a dropped pie. It has made you both better and neither of you will ever say so.",
          { trust: 12, form: 8, confidence: 10, grow: "ment", flag: "rv_mate" },
        ],
        lose: [
          "He starts the first game. You clap from the bench with a face you can feel. He scores, or saves, or whatever it is he does, and points at the bench as he runs back. At you? At the bench in general? You'll never know.",
          { trust: -10, confidence: -8, morale: -6, flag: "rv_mate" },
        ],
      },
      {
        label: "Show him round. Somebody has to.",
        win: [
          "You tell him where to park and which physio to avoid. By October you're car-sharing. It turns out the only other person who knows what it's been like to be compared with him for fifteen years is him. The papers are devastated.",
          {
            morale: 10,
            legacy: 1,
            trust: 4,
            flag: "rival_peace",
            memory: "Ended up friends with {rivalP}, of all people.",
          },
        ],
      },
      {
        label: "Tell {mgr} it's him or you.",
        only: ["Maverick", "Showman"],
        check: { cat: "ment", diff: -6 },
        win: [
          "A long silence. Then {mgr} says 'fine', and by January {rivalP} is on loan somewhere with a long name. You've won. It doesn't feel like much.",
          { trust: -4, confidence: 8, media: 8, flag: "rival_feud" },
        ],
        lose: [
          "{mgr} says he'll think about it, and his thinking takes the form of your name on a list in the summer.",
          { trust: -16, morale: -6, flag: "listed" },
        ],
      },
    ],
  },
  {
    id: "chant_born",
    title: "They've Written You A Song",
    when: (g) =>
      !g.chant &&
      g.meters.fans >= 80 &&
      g.clubSeasons >= 3 &&
      !g.parentClubId &&
      g.memories.some((m) => m.good && m.kind === "moment" && m.clubId === g.clubId),
    body: "It starts in the corner where the drum is, away at [a ground with no roof|a ground where the away end is behind a pillar|somewhere it took five hours to get to], and by the second half the whole end has it. It's about you. It has your name in it, a rhyme that doesn't quite work, and a claim about your ability that isn't strictly true. {mate} says you've gone red.",
    choices: [
      {
        label: "Pretend you can't hear it. Play better.",
        check: { cat: "ovr", diff: 2, bonus: { Quiet: 10, Professional: 8 } },
        win: [
          "You don't look over once. You are also the best player on the pitch by a street. They sing it louder for being ignored, which is the correct way round.",
          { chant: "earn", fans: 10, form: 8, confidence: 8 },
        ],
        lose: [
          "You try so hard not to look that you run into the referee. They sing it anyway. It's yours now, like it or not.",
          { chant: "earn", fans: 6, form: -3 },
        ],
      },
      {
        label: "Conduct them.",
        only: ["Showman", "Maverick", "Leader", "Cross Claimer"],
        win: [
          "Both arms, from the centre circle, at full time. They take it up a key. There is footage, and in it you look like a man who has waited all his life for a choir.",
          { chant: "earn", fans: 14, media: 8, followers: 0.2, morale: 8 },
        ],
      },
      {
        label: "Clap them at the end, and thank the lad with the drum.",
        win: [
          "He's about fifteen and can't speak. His dad says he wrote it on the coach. You sign the drum. It will be the best thing either of you does all year.",
          { chant: "earn", fans: 12, morale: 10, legacy: 1 },
        ],
      },
    ],
  },
  {
    id: "first_flat",
    title: "A Place Of Your Own",
    // Asked once: a man who says "not yet" is not asked again every summer. Abroad he is in a club flat.
    when: (g) =>
      g.age >= 18 &&
      g.age <= 22 &&
      g.wage >= 350 &&
      !flag(g, "flat") &&
      (g.seen["first_flat"] ?? 0) === 0 &&
      !isAbroadNow(g),
    body: "You are still in [the club's digs, where the landlady counts the biscuits|your old bedroom, with the football-shaped lampshade|a spare room at {mate}'s, next to the boiler]. {Parent} says there's no rush. {agent} says a professional footballer ought to be able to boil his own egg. There's a one-bed going above [a chip shop|a bookmaker's|a dog groomer's] near the ground.",
    choices: [
      {
        label: "Take it. Buy a kettle and one of everything.",
        win: [
          "One fork, one plate, one chair, facing a television on a box. {Parent} comes round with a casserole and looks in every cupboard. You have never been so proud of a draining board.",
          {
            moneyW: -2,
            morale: 8,
            confidence: 4,
            flag: "flat",
            memory: "First flat: one fork, one chair, above a shop near the ground.",
          },
        ],
      },
      {
        label: "Get somewhere flash you can't quite afford.",
        only: ["Showman", "Maverick"],
        win: [
          "A balcony, a concierge and a fridge with a screen in it. You eat cereal for dinner for a year to pay for it. The view is of the training ground, so at least you're never late.",
          { moneyW: -6, morale: 6, media: 3, flag: "flat" },
        ],
      },
      {
        label: "Stay put a bit longer. Save the money.",
        win: [
          "Another year of somebody else's rules about the hot water. Your savings account, at least, is thriving.",
          { moneyW: 2, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "entourage",
    title: "The People Around You",
    when: (g) =>
      g.wage >= 15000 && g.age >= 22 && !flag(g, "entourage") && !flag(g, "no_entourage"),
    body: "You went on holiday with four friends and have come back, somehow, with eleven. There's a man who carries your phone, a man who says he's your barber, a cousin of {mate}'s who 'does content', and somebody called Tricky whose job nobody can describe, including Tricky. {mentor} met them all at once on Sunday and has asked which one you'd like him to start with.",
    choices: [
      {
        label: "Keep them. You've earned a bit of company.",
        win: [
          "There are now three cars in every car park and a group chat with a logo. It costs about what a house costs, per year. Nobody ever lets you open a door.",
          { moneyW: -10, wageLinked: true, morale: 6, media: 6, followers: 0.2, flag: "entourage" },
        ],
      },
      {
        label: "Keep the two you knew at school. Thank the rest.",
        win: [
          "The two you knew at school are the two who told you to get rid of the others. Tricky takes it well and leaves with a television. {mentor} says 'right, then', which is high praise.",
          { morale: 6, trust: 3, legacy: 1, flag: "no_entourage" },
        ],
      },
      {
        label: "Put them all on the payroll of your foundation and make them work.",
        only: ["Leader", "Professional", "Cross Claimer"],
        win: [
          "The man who carried your phone turns out to be good with eight-year-olds. The barber actually is a barber. Tricky runs the minibus. It is the best signing you ever make.",
          { moneyW: -4, morale: 8, fans: 6, legacy: 2, flag: "no_entourage" },
        ],
      },
    ],
  },
  {
    id: "agent_sack",
    title: "{agent} Isn't Picking Up",
    when: (g) =>
      // Half of all agents are like this. The other half pick up.
      h(g, 9) % 2 === 0 &&
      g.age >= 21 &&
      g.seasonNo >= 4 &&
      flag(g, "agentTalk") < g.year - 5 &&
      !flag(g, "agent_family"),
    body: "You have rung {agent} four times this week. You've had a text - 'In a meeting champ' - and a thumbs-up to a question that wasn't a yes-or-no question. {mate}'s agent has just got him boots, a car and a column. Yours got you a voucher for a carvery. At Sunday dinner {cousin} says, with his mouth full, that he's 'done a bit of negotiating' and would do it for five per cent and petrol.",
    choices: [
      {
        label: "Sack him. Get somebody hungry.",
        win: [
          "You do it by phone and he answers on the first ring, which says it all.",
          { agent: "new", morale: 3, flag: "agentTalk" },
        ],
      },
      {
        label: "One more chance. Tell him to prove it.",
        check: { cat: "ment", bonus: { Leader: 6, Professional: 6 } },
        win: [
          "He turns up in person, in a tie, with a folder. Inside a month there's a sponsorship from somebody who makes shin pads and a better table at the awards. He needed frightening, that's all.",
          { sponsor: 3, morale: 5, flag: "agentTalk" },
        ],
        lose: [
          "He says 'leave it with me', and you do, and that's where it stays.",
          { morale: -4, flag: "agentTalk" },
        ],
      },
      {
        label: "Give it to {cousin}. He's family.",
        win: [
          "{Parent} is delighted. He has business cards by Tuesday with a football on them and your surname spelt wrong.",
          { agent: "family", morale: 6, flag: "agent_family", queue: "agent_family_after" },
        ],
      },
    ],
  },
  {
    id: "agent_super",
    title: "A Very Big Agent",
    when: (g) =>
      overall(g) >= 80 &&
      g.meters.media >= 55 &&
      myClub(g).league.base >= 72 &&
      !flag(g, "super_agent") &&
      flag(g, "agentTalk") < g.year - 1,
    body: "A helicopter lands on the training pitch, which is not allowed, and out of it gets a man the newspapers only ever call by his first name. He represents [half of last year's Ballon d'Or shortlist|eleven internationals and a racehorse|the three most expensive players in the division]. He doesn't sit down. He says {agent} has 'done a lovely job getting you this far', in the tone of a man returning a hire car.",
    choices: [
      {
        label: "Sign with him. This is the big league.",
        win: [
          "By the end of the week there's a boot deal, a new clause in your contract and three clubs who have 'registered an interest' that they didn't know they had. The supporters notice the third thing.",
          {
            agent: "super",
            wagePct: 0.15,
            sponsor: 5,
            fans: -6,
            media: 8,
            flag: "super_agent",
            unflag: "loyal_agent",
          },
        ],
      },
      {
        label: "Stay with {agent}. He was there when it was a carvery voucher.",
        win: [
          "The helicopter leaves. {agent} rings that evening, having heard, and can't quite get the words out. He does not ring to say thank you often, so you let him take his time.",
          { morale: 8, legacy: 1, fans: 4, flag: "loyal_agent" },
        ],
      },
      {
        label: "Use it. Tell {club} he's been in touch.",
        check: { cat: "ment", diff: -2, bonus: { Maverick: 8, Showman: 6, Leader: 4 } },
        win: [
          "The chairman has seen the helicopter. Everybody saw the helicopter. A new deal appears with remarkable speed.",
          { wagePct: 0.2, extend: 1, trust: -3, flag: "super_agent" },
        ],
        lose: [
          "The chairman says if you want to go with 'that man' you can go to wherever he sends you. He seems to mean it.",
          { trust: -10, fans: -4, flag: "super_agent" },
        ],
      },
    ],
  },
];

/** Cards that follow from a choice: later the same season, or the summer after. */
export const ARC_FOLLOW: CardDef[] = [
  {
    id: "rehab",
    title: "The Long Way Back",
    body: "The operation went well. That's what surgeons say, and then they hand you to a physio called [Morag|Big Kev|Anneliese], who has a clipboard, a swimming pool and no interest in football. It's months. The lads are away on Saturdays and you are in a gym at eight in the morning, bending a knee four degrees further than yesterday while a radio plays hits of the eighties.",
    choices: [
      {
        label: "By the book. Every rep, every day, however dull.",
        win: [
          "You become the best in the building at standing on one leg with your eyes shut. It's the dullest winter of your life. The scan in the spring is the best-looking thing you've ever produced.",
          {
            fitness: 10,
            prone: -1,
            morale: -3,
            trust: 4,
            grow: "ment",
            flag: "rehab",
            then: "comeback",
          },
        ],
      },
      {
        label: "Pay for the specialist clinic abroad ({cost}).",
        win: [
          "Six weeks somewhere with altitude, cryotherapy and a nutritionist who weighs your rice. A tennis player you half recognise is on the next bike. You come back ahead of schedule and unable to enjoy a biscuit.",
          { moneyW: -10, fitness: 14, prone: -1, confidence: 4, flag: "rehab", then: "comeback" },
        ],
      },
      {
        label: "Push it. You've seen what they do with players who take too long.",
        check: { cat: "phys", diff: -4, bonus: { Engine: 6, "Brick Wall": 6, Maverick: 4 } },
        win: [
          "You're running three weeks early and the physio can't find anything wrong, though she looks very hard. {mgr} calls you 'a freak', fondly.",
          { fitness: 4, trust: 8, confidence: 6, prone: 1, flag: "rehab", then: "comeback" },
        ],
        lose: [
          "It swells up on a Thursday. Back in the pool, back four weeks, and a physio who doesn't say a word about it, in a way that says several.",
          {
            fitness: -8,
            prone: 2,
            morale: -8,
            confidence: -6,
            missed: 0.08,
            flag: "rehab",
            then: "comeback",
          },
        ],
      },
      {
        label: "Do the rehab, and the coaching course while you can't run.",
        only: ["Professional", "Leader", "Quiet", "Cross Claimer"],
        win: [
          "Mornings in the gym, afternoons with the under-fourteens and a clipboard of your own. You see the game from the side for the first time. When you come back you're slower for a month and cleverer for good.",
          { fitness: 6, grow: "ment", legacy: 1, morale: 4, flag: "rehab", then: "comeback" },
        ],
      },
    ],
  },
  {
    id: "comeback",
    title: "First Game Back",
    body: "Your name is on the teamsheet for the first time since the injury. The physio has strapped it so thoroughly you can hear it. In the tunnel {mate} says 'don't think about it', which guarantees you'll think about nothing else. Then the announcer reads out the team, and gets to you.",
    choices: [
      {
        label: "Go into the first tackle. Get it over with.",
        check: { cat: "ment", diff: 3, bonus: { Professional: 8, "Brick Wall": 8, Leader: 6 } },
        win: [
          "They stand up when your name is read out, all of them, before you've done a thing. Then, four minutes in, a fifty-fifty, on the bad side. You go through it and get up. The noise for a tackle is the loudest you've ever heard a tackle get.",
          { fans: 14, confidence: 12, form: 8, morale: 12, trust: 6 },
        ],
        lose: [
          "They stand up when your name is read out. You pull out of the first tackle, and the second, and everybody sees it and nobody blames you. It'll come. It isn't today.",
          { confidence: -6, form: -5, morale: 4, fans: 4 },
        ],
      },
      {
        label: "Play within yourself. Sixty minutes, no heroics.",
        win: [
          "An hour of five-yard passes and careful jogging. {mgr} takes you off to an ovation you haven't earned with football. You sit on the bench with an ice pack and find you can't speak.",
          { fans: 10, confidence: 6, morale: 10, form: 3 },
        ],
      },
      {
        label: "Announce it. Sprint for the first ball like nothing happened.",
        only: ["Maverick", "Showman", "Pace Merchant", "Engine"],
        check: { cat: "phys", diff: -3 },
        win: [
          "Flat out, first minute, and it holds, and you don't stop running until they substitute you. You {goal}. The physio is on his feet before anyone, then sits down again and pretends he wasn't.",
          { fans: 16, confidence: 14, form: 12, morale: 12, star: 1 },
        ],
        lose: [
          "Flat out, first minute. It holds. The hamstring on the other leg, which has been doing two jobs for eight months, does not.",
          { fans: 6, form: -6, fitness: -8, missed: 0.08, morale: -4 },
        ],
      },
    ],
  },
  {
    id: "precontract",
    title: "The First Of January",
    body: "It is January and your contract has six months to run, which means a club abroad can sign you now for the summer without paying {club} a penny. {agent} rings on New Year's Day from somewhere with a pool. {suitor}, in {suitorLand}, have sent a pre-contract: the wage is more, and the signing-on fee - the money {club} would have got - goes to you. The home end has been singing about your agent since October.",
    choices: [
      {
        label: "Sign the pre-contract. Six months, then {suitorLand}.",
        win: [
          "You sign it at a kitchen table and it's on the internet before the ink's dry. You play out the season at {club} to a silence that is sometimes worse than the booing. Freedom of contract. That's what it's called. It doesn't always feel like the word.",
          {
            fans: -14,
            trust: -8,
            media: 10,
            flag: "bosman",
            legacy: -1,
            memory: "Ran his contract down at {club} and signed for {suitor} for nothing.",
          },
        ],
      },
      {
        label: "Take it to the chairman. Match it and I stay.",
        check: { cat: "ovr", diff: 2, bonus: { Leader: 6, Professional: 6 } },
        win: [
          "He goes a colour you haven't seen before. Then he matches it, near enough. The banner comes down by Saturday, and a new one goes up that says HE STAYED (EVENTUALLY).",
          { extend: 3, wagePct: 0.35, fans: 8, trust: 2, unflag: "rundown" },
        ],
        lose: [
          "He says {club} will not be held to ransom, and uses the phrase in the programme. The offer from {suitor} is still on the table. So is everything else.",
          { fans: -6, trust: -6 },
        ],
      },
      {
        label: "Sign nothing. See who's there in the summer.",
        win: [
          "{agent} says this is 'brave', which is not the word he uses when he thinks something is a good idea. July will be interesting.",
          { media: 4, confidence: 3 },
        ],
      },
    ],
  },
  {
    id: "agent_family_after",
    title: "{cousin}, Agent To The Stars",
    body: "A year of being represented by {cousin}. He has: replied-all to an email from the league; turned up to a negotiation in your old club's training top; got you a boot deal with a firm that turns out to make wellingtons; and negotiated, with real skill, a clause that pays you a bonus if you're ever picked for a country you're not eligible for. He has also never once failed to pick up the phone.",
    choices: [
      {
        label: "Keep him. He's learning, and he's yours.",
        win: [
          "You get him on a course. He gets a certificate and frames it next to the wellington contract. You will never be the best-paid player at any club you play for, and nobody will ever sell you without telling you first.",
          { morale: 8, legacy: 1, wagePct: -0.04 },
        ],
      },
      {
        label: "Tell him at Sunday dinner, and find a professional.",
        win: [
          "He says he understands and passes the gravy with great dignity. {Parent} doesn't speak to you until the roast potatoes are gone.",
          { agent: "new", morale: -6, unflag: "agent_family" },
        ],
      },
      {
        label: "Keep him on for the family - and hire a lawyer to read everything.",
        only: ["Professional", "Leader", "Quiet", "Cross Claimer"],
        win: [
          "{cousin} does the lunches. A woman called Priya does the contracts. Between them you are, for the first time in your career, both well paid and well liked.",
          { morale: 6, wagePct: 0.08, moneyW: -2 },
        ],
      },
    ],
  },
];

/* --------------------------------------------------------------- the rival */

export const RIVAL_MOMENTS: CardDef[] = [
  {
    id: "rival_h2h",
    title: "{rivalP}, In The Flesh",
    when: (g) => {
      const r = g.people.rival;
      if (r.retired || !r.clubId || r.clubId === g.clubId) return false;
      return clubInfo(g.clubMeta, r.clubId).league.id === myClub(g).league.id;
    },
    body: "{rivalClub} today, which means {rivalP}, who has spent the week telling the papers he 'doesn't really think about' you. He plays where you play. You will spend ninety minutes within shouting distance of each other, and every person in the ground will be comparing. So will he.",
    choices: [
      {
        label: "Play your own game. Let the result do the talking.",
        check: { cat: "ovr", bonus: { Professional: 8, Quiet: 8, Engine: 4 } },
        win: [
          "You are quietly the better player for ninety minutes and {club} win. At the whistle you find him and shake his hand, which is the correct thing to do and also unbearable for him.",
          { form: 10, confidence: 12, fans: 8, trust: 6, rating: 0.08, flag: "h2h_won" },
        ],
        lose: [
          "He has one of those days. You have one of the other ones. He finds you at the whistle and is extremely gracious about it, the swine.",
          { form: -6, confidence: -8 },
        ],
      },
      {
        label: "Go at him. Directly, repeatedly, personally.",
        check: {
          cat: "tech",
          diff: -2,
          bonus: { Showman: 10, Maverick: 8, Technician: 6, "Pace Merchant": 6 },
        },
        win: [
          "You take the ball off him twice, go past him once, and {goal} with him two yards away, close enough to hear you breathe out. It's on every highlights package with his face in the background.",
          { form: 12, confidence: 14, media: 12, fans: 10, star: 1, flag: "h2h_won" },
        ],
        lose: [
          "You go looking for him and he lets you. He nutmegs you in the centre circle, in front of the cameras, and doesn't even look back.",
          { form: -8, confidence: -10, media: 4 },
        ],
      },
      {
        label: "Have a quiet word in the tunnel first.",
        only: ["Leader", "Maverick", "Cross Claimer"],
        check: { cat: "ment", diff: -1 },
        win: [
          "You ask after his mum, by name, very warmly. He's still working out what you meant by it at half-time. He doesn't complete a pass in the first twenty minutes.",
          { form: 8, confidence: 8, trust: 4, flag: "h2h_won" },
        ],
        lose: [
          "He asks after yours. By name. He's done his research. You are rattled for an hour.",
          { form: -6, confidence: -6 },
        ],
      },
    ],
  },
];

/* --------------------------------------------------------------- rare ones */

/** How often, per season, one of the rare ones turns up: about one career in three sees any. */
export const RARE_CHANCE = 0.02;

export const RARE_MOMENTS: CardDef[] = [
  {
    id: "rare_in_goal",
    title: "Gloves",
    pos: OUTFIELD,
    body: "Seventy-one minutes. {club}'s goalkeeper has just been sent off for [handling outside the area|a tackle better suited to a rugby pitch|telling the referee what he thought, in detail], all the substitutes have been used, and {mgr} is walking along the line of outfield players holding a pair of gloves. He stops at you. The shirt has somebody else's name on it and comes down to your knees.",
    choices: [
      {
        label: "Stay on the line and hope.",
        check: { cat: "phys", diff: -8, bonus: { "Brick Wall": 10, Quiet: 4 } },
        win: [
          "The free kick hits you. You weren't diving so much as flinching, but it hits you, and stays out. Then a corner, which you punch with both hands and your eyes shut. Nineteen minutes plus stoppages. Nothing goes in. You sleep in the gloves.",
          { fans: 22, media: 16, form: 8, trust: 12, confidence: 10, followers: 0.5, morale: 12 },
        ],
        lose: [
          "You get a hand to the first one. That's what the report says: 'got a hand to it'. Also to the second. The away end applauds you off anyway, for the shirt as much as anything.",
          { fans: 8, media: 8, morale: 4 },
        ],
      },
      {
        label: "Play it like a sweeper. You've seen it done.",
        check: {
          cat: "tech",
          diff: -6,
          bonus: { Playmaker: 8, Technician: 8, Maverick: 8, Showman: 6 },
        },
        win: [
          "You spend twenty minutes thirty yards off your line, heading things and shouting 'keeper's' at nobody. It is ludicrous and it works. In stoppage time you save a one-on-one with your face. There's a statue campaign by Monday, which is a joke, mostly.",
          { fans: 24, media: 20, form: 10, confidence: 12, followers: 0.5, morale: 12, legacy: 1 },
        ],
        lose: [
          "You come out to sweep and are lobbed from forty yards by a centre-half who has never scored in his life. He does a lap of honour. You can't even be cross.",
          { fans: 4, media: 12, morale: 2, form: -3 },
        ],
      },
    ],
  },
  {
    id: "rare_floodlights",
    title: "The Lights Go Out",
    body: "Sixty-three minutes of a night game and every floodlight in the ground goes off at once, with a noise like a giant sitting down. {crowd} people say 'ooh'. The referee can be heard asking whether anyone has a torch. Over the tannoy, a man who has clearly never used it before asks everyone to remain calm and asks Derek to come to the electrics cupboard.",
    choices: [
      {
        label: "Lead the singing. Somebody's got to.",
        only: ["Showman", "Leader", "Maverick", "Cross Claimer"],
        win: [
          "You get both ends doing the same song, by the light of nine thousand phones, with you conducting from the centre circle in silhouette. The lights come back after eleven minutes. Half the ground is disappointed.",
          {
            fans: 14,
            media: 12,
            morale: 10,
            followers: 0.4,
            memory: "Conducted both ends by phone-light the night the floodlights failed.",
          },
        ],
      },
      {
        label: "Keep warm. It'll restart, and when it does be the one who's ready.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 12, Quiet: 6, Engine: 4 } },
        win: [
          "You do shuttle runs in the dark while twenty-one others stand about telling each other stories. When the lights come back you are the only warm player on the pitch, and inside two minutes you {star}.",
          {
            form: 10,
            trust: 10,
            fans: 8,
            star: 1,
            memory: "Won the game the floodlights failed, two minutes after they came back.",
          },
        ],
        lose: [
          "You do shuttle runs in the dark and run into the linesman. Neither of you is hurt, and both of you are on the internet.",
          { media: 6, form: -2 },
        ],
      },
      {
        label: "Find Derek. Hold the torch.",
        win: [
          "The fuse box is under the main stand, behind the pies. You hold the torch in your teeth while Derek does something with a spoon. The lights come back. You get a cheer, a mild electric shock, and a pie.",
          {
            fans: 8,
            trust: 4,
            morale: 8,
            memory: "Helped fix the floodlights at half past eight on a Tuesday.",
          },
        ],
      },
    ],
  },
  {
    id: "rare_fan_pitch",
    title: "A Man On The Pitch",
    body: "The game has stopped. There is a man on the pitch in [a dressing gown|full kit, including shin pads|a suit, carrying a briefcase], running in wide circles with four stewards behind him in order of fitness. He's heading, with purpose, for you. He doesn't look angry. He looks like a man with something to say.",
    choices: [
      {
        label: "Hear him out.",
        win: [
          "He stops, gets his breath, and says he's supported {club} for forty years and just wanted to tell somebody they've been playing the wrong formation since March. Then he shakes your hand and gives himself up. He's right about the formation. You mention it to {mgr}, without saying where you got it.",
          {
            fans: 10,
            morale: 8,
            trust: 3,
            media: 6,
            memory: "Took tactical advice from a man in a dressing gown, mid-match.",
          },
        ],
      },
      {
        label: "Walk him off yourself, arm round the shoulder.",
        check: { cat: "ment", bonus: { Leader: 10, Professional: 6, Quiet: 4 } },
        win: [
          "You walk him to the touchline like a father giving away a bride. The stewards are grateful. The crowd gives you both a standing ovation. He gets a ban and a round of applause in the same letter.",
          { fans: 14, media: 10, morale: 6, legacy: 1 },
        ],
        lose: [
          "He doesn't want walking. He wants a selfie, and gets one, with you looking startled. It's the club's most-liked post of the year, which the club is not pleased about.",
          { media: 10, followers: 0.3, trust: -2 },
        ],
      },
      {
        label: "Dummy him. Just the once.",
        only: ["Showman", "Maverick", "Technician", "Sweeper Keeper"],
        win: [
          "A drop of the shoulder and he goes one way, with three stewards, while you go the other. The biggest cheer of the afternoon, by a distance. The referee books you. He's laughing while he does it.",
          {
            fans: 16,
            media: 14,
            followers: 0.5,
            morale: 8,
            memory: "Sold a dummy to a pitch invader and three stewards.",
          },
        ],
      },
    ],
  },
  {
    id: "rare_gk_scores",
    title: "From His Own Area",
    pos: ["GK"],
    body: "A gale blowing straight down the pitch, behind you. You've a free kick eight yards outside your own area and their goalkeeper has wandered up to his penalty spot to shout at a centre-half. [The ball is practically quivering.|{mate} says 'you won't'.|Somebody in the crowd shouts 'shoot', as a joke.]",
    choices: [
      {
        label: "Hit it as hard as you can and see.",
        check: { cat: "tech", diff: -8, bonus: { "Sweeper Keeper": 14, Maverick: 8, Showman: 8 } },
        win: [
          "It bounces once on the edge of their area and goes over him while he's still backpedalling, arms going like a man on ice. Ninety-odd yards. You don't celebrate; you just stand there with your hands on your head. A goalkeeper has scored. It will be the first question in every pub quiz in the town for forty years.",
          { fans: 24, media: 24, form: 10, confidence: 12, followers: 0.5, morale: 14, legacy: 1 },
        ],
        lose: [
          "It bounces once and their keeper, who has got back just in time, tips it over in a panic. So close that both benches applaud. He doesn't leave his line again all afternoon.",
          { fans: 8, media: 8, confidence: 4 },
        ],
      },
      {
        label: "Don't be daft. Find the full-back.",
        win: [
          "You find the full-back. Sensible. On the coach home {mate} shows you where their keeper was standing, and you look at it for most of the motorway.",
          { trust: 3, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "rare_walkout",
    title: "The Gaffer Has Left The Building",
    body: "Half-time, 3-0 down. {mgr} comes into the dressing room, looks at each of you in turn, says [nothing at all|'I can't watch this'|'I've a wife and a caravan and I don't need it'], picks up his coat and his car keys, and leaves. Not the room. The stadium. You hear the car. The assistant is staring at a whiteboard as if it might have instructions for this on it.",
    choices: [
      {
        label: "Stand up. Somebody has to do the team talk.",
        check: { cat: "ment", diff: -2, bonus: { Leader: 14, Showman: 6, "Cross Claimer": 10 } },
        win: [
          "You don't remember what you said. Something about the people who'd paid, and something about the caravan. {club} draw 3-3. The chairman rings you at midnight to ask, not entirely joking, whether you'd fancy doing it again on Saturday.",
          { fans: 18, trust: 6, form: 10, confidence: 12, media: 12, legacy: 1, grow: "ment" },
        ],
        lose: [
          "You give the team talk. It's a good one. {club} lose 5-0. Leadership takes many forms.",
          { fans: 4, morale: -4, media: 6 },
        ],
      },
      {
        label: "Say nothing. Go out and play for whoever's still here.",
        check: { cat: "ovr", bonus: { Professional: 8, Quiet: 10, Engine: 6 } },
        win: [
          "Eleven players, no manager, and for forty-five minutes nobody shouting at anybody. It's the best half of the season: three goals in half an hour to level it, and a fourth in stoppage time. {club} win 4-3. Several of you privately wonder what he's for.",
          { form: 10, fans: 10, confidence: 8, rating: 0.08 },
        ],
        lose: [
          "The second half is like the first, only without supervision. Six.",
          { form: -6, morale: -6 },
        ],
      },
      {
        label: "Ring him. Talk him back.",
        only: ["Professional", "Leader", "Quiet"],
        win: [
          "He's in the car park with the engine running and the radio on. You stand in the rain in your kit and talk to him through the window until he turns it off. He's back in the dugout for the second half and never mentions it. He picks you every week for the rest of his time there.",
          {
            trust: 20,
            morale: 6,
            legacy: 1,
            memory: "Talked the manager back in from the car park at half-time.",
          },
        ],
      },
    ],
  },
];

export const RARE_EVENTS: CardDef[] = [
  {
    id: "rare_snow",
    title: "Nine Games In Twenty-Two Days",
    when: (g) => ["ENG", "SCO"].includes(myClub(g).league.country),
    body: "It snowed for a month. Six home games were called off, two of them while you were already in your kit, and the league has now rearranged the lot: nine matches in twenty-two days, starting Tuesday. The groundsman has been seen crying on a tractor. {mgr} has a squad of nineteen, four of whom have flu.",
    choices: [
      {
        label: "Play all nine. You can sleep in May.",
        check: { cat: "phys", diff: -2, bonus: { Engine: 12, "Brick Wall": 6, Professional: 6 } },
        win: [
          "Tuesday, Thursday, Saturday, repeat. By the seventh you're playing from memory. You finish all nine. The physio presents you with a medal he has made out of a tin lid, and it's your favourite.",
          {
            trust: 14,
            fans: 12,
            fitness: -14,
            form: 6,
            legacy: 1,
            memory: "Played nine games in twenty-two days after the big freeze.",
          },
        ],
        lose: [
          "You manage six and a half. The half is the one where your calf goes, in a puddle, at Tuesday teatime.",
          { trust: 6, fitness: -16, missed: 0.08, fans: 6 },
        ],
      },
      {
        label: "Tell {mgr} which three you should sit out.",
        only: ["Professional", "Leader", "Quiet", "Cross Claimer"],
        win: [
          "You bring a list. He looks at it, crosses out one and agrees to the rest. You play six, well, and are the only man in the squad who can still climb stairs in April.",
          { trust: 6, fitness: -4, form: 6 },
        ],
      },
      {
        label: "Organise the squad to clear the pitch. Shovels at dawn.",
        win: [
          "Nineteen professionals, forty supporters and a head teacher with a snow-blower. The game goes ahead and {club} lose it, but there's a photograph in the local paper of you with a shovel that'll be in the boardroom for fifty years.",
          {
            fans: 16,
            morale: 8,
            fitness: -5,
            memory: "Dug the pitch out with the supporters so a game could go ahead.",
          },
        ],
      },
    ],
  },
  {
    id: "rare_testimonial",
    title: "The Testimonial",
    when: (g) => g.clubSeasons >= 8 && g.age >= 30 && !g.parentClubId && !g.flags["testimonial"],
    body: "{club} have given you a testimonial: a {club} XI against an 'All-Star Legends' side, proceeds to a cause of your choosing. So far the All-Stars are: [a man who was on a reality show|the chairman's dentist|a snooker player], two of your uncles, and {mentor}, who is seventy and has insisted on starting. {rivalP} has been invited. Kick-off is in an hour and the referee has brought the wrong ball.",
    choices: [
      {
        label: "Play a half for each side and let {mentor} take the penalty.",
        win: [
          "It finishes 9-9. {mentor} scores the last from the spot, after the keeper has been asked nicely to dive early. {Parent} does the lap of honour with you and waves like royalty. They raise enough for a minibus.",
          {
            fans: 16,
            morale: 14,
            legacy: 2,
            memory: "The testimonial that finished 9-9, with {mentor} scoring the last.",
          },
        ],
      },
      {
        label: "Take it seriously. It's still a game of football.",
        only: ["Professional", "Maverick"],
        win: [
          "You score five and slide-tackle a snooker player. It's widely felt that you've missed the spirit of the thing. You don't care. You won.",
          { fans: 4, media: 8, morale: 6, confidence: 6 },
        ],
      },
      {
        label: "Give the whole gate to the supporters' trust.",
        win: [
          "Every penny, announced over the tannoy by a chairman who clearly hadn't been told. The trust buys a share in the club with it. There's a seat with your name on now, and it isn't in the directors' box.",
          {
            fans: 20,
            legacy: 3,
            morale: 8,
            memory: "Gave his whole testimonial gate to the supporters' trust.",
          },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------- tournaments */

export const TOURNAMENT_EXTRA: CardDef[] = [
  {
    id: "t_squad",
    title: "[The Twenty-Six|The Squad Announcement|The List]",
    body: "The coach of {nation} names his squad for the {tournament} live on television, alphabetically, like a man reading out raffle numbers. You're in. {mate}, who you've roomed with on every trip for [four|six|eight] years, is not, and found out the same way you did. Your phone has a message from him that says only 'made up for you'.",
    choices: [
      {
        label: "Ring him. Now, before you ring anyone else.",
        win: [
          "He picks up on the first ring and is fine for about nine seconds. You stay on for an hour. He says to win it, so he can say he nearly went. You write his initials inside your boot, where nobody has to know.",
          { morale: 6, legacy: 1, confidence: 4, won: 0.3 },
        ],
      },
      {
        label: "Tell the coach he's got it wrong. In private.",
        check: { cat: "ment", diff: -4, bonus: { Leader: 10, Maverick: 6, "Cross Claimer": 8 } },
        win: [
          "He hears you out. Two days later somebody pulls a hamstring in training and the call-up goes to {mate}. The coach tells the press it was always the plan. He gives you a look that says you now owe him a tournament.",
          { morale: 10, trust: -2, won: 0.5, legacy: 1 },
        ],
        lose: [
          "He hears you out and says the squad is the squad. You start the first game on the bench, 'to freshen things up'.",
          { morale: -6, confidence: -5, won: -0.4 },
        ],
      },
      {
        label: "Say nothing. You've your own place to keep.",
        win: [
          "You post a photograph of your boarding pass. {mate} likes it. That's somehow the worst part.",
          { confidence: 3, morale: -4 },
        ],
      },
    ],
  },
  {
    id: "t_golden",
    title: "[The Golden Generation|Favourites|Expected]",
    when: (g) => (g.caps >= 15 ? true : false),
    body: "The papers have decided this is the best {nation} side in a lifetime and that anything short of the final is a national disgrace. There's a song in the charts. A cereal has your face on it. A former captain has said on the radio that 'this lot have got no excuses', and at the team hotel there are four hundred people at the gates at breakfast.",
    choices: [
      {
        label: "Shut it all out. No phone, no papers, no cereal.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 12, Quiet: 10 } },
        win: [
          "You give your phone to the kit man for a month. You read a book, an actual one. You play as though nobody is watching, when in fact a third of the country is. {nation} look like what everyone said they were.",
          { form: 12, confidence: 10, won: 1.2, fans: 6 },
        ],
        lose: [
          "You hand in your phone and then lie awake wondering what they're saying. They're saying what you'd think. The first game is played by eleven men carrying a piano.",
          { form: -6, confidence: -8, won: -0.4 },
        ],
      },
      {
        label: "Embrace it. Somebody has to enjoy being this good.",
        check: { cat: "ovr", diff: -2, bonus: { Showman: 12, Maverick: 8, Leader: 4 } },
        win: [
          "You sign every autograph at the gates and tell the press you'd be disappointed with anything less than winning it. The squad breathes out. It turns out somebody just had to say it first.",
          { form: 10, media: 14, confidence: 10, won: 1, followers: 0.4 },
        ],
        lose: [
          "You tell the press you'd be disappointed with anything less than winning it. The headline is in type normally used for wars. It's on the dressing-room wall of the first team you play, and they don't need a team talk.",
          { media: 6, form: -6, won: -0.6 },
        ],
      },
      {
        label: "Tell the young ones what it was like before anybody expected anything.",
        only: ["Leader", "Quiet", "Cross Claimer", "Professional"],
        win: [
          "You tell them about a qualifier in the rain in front of nine thousand, when the papers called you a disgrace for the opposite reason. They laugh. The piano gets a little lighter for everybody.",
          { morale: 8, won: 0.8, legacy: 1, trust: 4 },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------ small pieces */

/** What supporters call the moments in this file afterwards. */
export const ARC_MEMORY: Record<string, [string, string]> = {
  comeback: ["the first game back from the injury", "the first game back, which came too soon"],
  rival_h2h: ["the day he got the better of {rivalP}", "the day {rivalP} got the better of him"],
  rare_in_goal: [
    "the twenty minutes he spent in goal",
    "the twenty minutes he spent in goal, bless him",
  ],
  rare_gk_scores: [
    "the goal he scored from his own half, as a goalkeeper",
    "the free kick that so nearly went in from his own half",
  ],
  rare_walkout: [
    "the half-time team talk after the manager went home",
    "the day the manager went home at half-time",
  ],
  rare_floodlights: ["the night the floodlights failed", "the night the floodlights failed"],
  rare_fan_pitch: ["the man on the pitch", "the man on the pitch"],
};

/** A song of his own. Written once, by a lad with a drum. */
export function chantFor(g: Game): string {
  const parts = g.player.name.trim().split(/\s+/);
  const first = parts[0] ?? g.player.name;
  const sur = parts[parts.length - 1] ?? first;
  const gk = g.player.position === "GK";
  const opts = [
    `"${sur}, ${sur}, he's better than yours"`,
    `"We've got ${sur}, you've got a coach to catch"`,
    gk
      ? `"He's big, he's ours, he catches it for hours, ${first} ${sur}"`
      : `"He's here, he's there, he's had a decent game, ${first} ${sur}"`,
    `"Oh ${first} ${sur}, we'd walk to the away end for you"`,
    gk
      ? `"${sur}'s in goal, tra la la la la, and nothing's getting in"`
      : `"Give it to ${sur}, tra la la la la, and see what happens then"`,
  ];
  return opts[h(g, 6) % opts.length] ?? opts[0] ?? "";
}

/** How he stands with the manager, in words. */
export function mgrStanding(trust: number): {
  label: string;
  line: string;
  tone: "pitch" | "amber" | "bad";
} {
  if (trust >= 80)
    return {
      label: "One of his favourites",
      line: "First name on the teamsheet. He asks your opinion and sometimes takes it.",
      tone: "pitch",
    };
  if (trust >= 62)
    return {
      label: "Trusted",
      line: "He picks you when it matters and doesn't explain himself.",
      tone: "pitch",
    };
  if (trust >= 44)
    return {
      label: "In his plans",
      line: "On the teamsheet in pencil. He is still making his mind up.",
      tone: "amber",
    };
  if (trust >= 28)
    return {
      label: "Out of favour",
      line: "He nods at you in the corridor and picks somebody else.",
      tone: "bad",
    };
  return {
    label: "Frozen out",
    line: "You train with the kids at a different time. He has stopped using your name.",
    tone: "bad",
  };
}

/** One thing to aim at this season, picked to suit where he is. Chosen without the dice. */
export function pickGoal(g: Game): SeasonGoal {
  const L = myClub(g).league;
  const pos = g.player.position;
  const r = g.people.rival;
  const mine = Math.round(overall(g));
  const edge = overall(g) - L.base;
  const out: SeasonGoal[] = [];
  const starter = g.role === "Starter" || g.role === "Star";
  if (g.role === "Bench")
    out.push({ kind: "apps", target: 10, text: "Get off the bench: 10 appearances" });
  else if (g.role === "Rotation")
    out.push({
      kind: "apps",
      target: Math.round(L.games * 0.55),
      text: `Become a regular: ${Math.round(L.games * 0.55)} appearances`,
    });
  if (starter)
    out.push({ kind: "keep", target: 0, text: "Keep your place: still a starter in May" });
  if (!r.retired && r.clubId && Math.abs(r.ovr - mine) <= 4)
    out.push({ kind: "rival", target: 0, text: `Finish the season rated above ${r.name}` });
  if (g.meters.fans < 46 && g.clubSeasons >= 1)
    out.push({ kind: "fans", target: 60, text: "Win the fans back: Fan Love 60 by May" });
  if (starter) {
    const scale = Math.exp(Math.max(-8, Math.min(8, edge)) / 25) * (L.games / 46);
    if (pos === "ST") {
      const n = Math.max(9, Math.round(21 * scale));
      out.push({ kind: "goals", target: n, text: `Score ${n} goals` });
    } else if (pos === "W" || pos === "AM") {
      const n = Math.max(7, Math.round(12 * scale));
      out.push({ kind: "goals", target: n, text: `Score ${n} goals` });
      const a = Math.max(7, Math.round(11 * scale));
      out.push({ kind: "assists", target: a, text: `Make ${a} assists` });
    } else if (pos === "CM") {
      const a = Math.max(6, Math.round(9 * scale));
      out.push({ kind: "assists", target: a, text: `Make ${a} assists` });
    } else if (pos === "GK" || pos === "CB" || pos === "FB") {
      const n = Math.max(6, Math.round((pos === "GK" ? 15 : 13) * (L.games / 46)));
      out.push({ kind: "cs", target: n, text: `Keep ${n} clean sheets` });
    }
    out.push({ kind: "rating", target: 7.3, text: "Average 7.30 or better" });
  }
  if (!out.length)
    out.push({ kind: "apps", target: 10, text: "Get off the bench: 10 appearances" });
  const last = flag(g, "goalKind");
  const kinds: SeasonGoal["kind"][] = [
    "apps",
    "rival",
    "fans",
    "goals",
    "assists",
    "cs",
    "rating",
    "keep",
  ];
  const fresh = out.filter((o) => kinds.indexOf(o.kind) + 1 !== last);
  const pool = fresh.length ? fresh : out;
  const goal = pool[h(g, 11 + g.seasonNo) % pool.length] ?? out[0];
  if (!goal) throw new Error("no season goal");
  g.flags["goalKind"] = kinds.indexOf(goal.kind) + 1;
  return goal;
}

export interface GoalStats {
  apps: number;
  goals: number;
  assists: number;
  cs: number | null;
  rating: number;
  ovr: number;
  rivalOvr: number;
  fans: number;
  starter: boolean;
}
/** Was it done? And the number that says so. */
export function judgeGoal(goal: SeasonGoal, s: GoalStats): { met: boolean; result: string } {
  switch (goal.kind) {
    case "apps":
      return { met: s.apps >= goal.target, result: `${s.apps} appearances` };
    case "goals":
      return { met: s.goals >= goal.target, result: `${s.goals} goals` };
    case "assists":
      return { met: s.assists >= goal.target, result: `${s.assists} assists` };
    case "cs":
      return { met: (s.cs ?? 0) >= goal.target, result: `${s.cs ?? 0} clean sheets` };
    case "rating":
      return {
        met: s.rating >= goal.target,
        result: s.rating ? `${s.rating.toFixed(2)} average` : "no games",
      };
    case "fans":
      return { met: s.fans >= goal.target, result: `Fan Love ${Math.round(s.fans)}` };
    case "rival":
      return { met: s.ovr > s.rivalOvr, result: `rated ${s.ovr} to his ${s.rivalOvr}` };
    case "keep":
      return { met: s.starter, result: s.starter ? "still a starter" : "lost your place" };
  }
}

/** When results collapse, something gives: the manager goes, or the player is left out. */
export const SLUMP_CARDS: CardDef[] = [
  {
    id: "slump_sack",
    title: "[Mutual Consent|A Statement On The Website|The Car Park Is Empty]",
    body: "{slumpL} defeats in the last eight. {sackedMgr} was asked upstairs at nine and had cleared the desk by ten; the club's statement thanks him for his efforts in forty-one words. The new man is {mgr}, who has watched the videos and has not enjoyed them. Everybody starts again from nothing, including you.",
    choices: [
      {
        label: "Knock on his door first. Tell him what you can do.",
        check: { cat: "ment", bonus: { Leader: 10, Professional: 6, Showman: 4 } },
        win: [
          "He likes people who knock. You are in his first team, and he uses the phrase 'my kind of player' to a journalist, which is worth a fortnight of training.",
          { trust: 12, form: 4, morale: 4 },
        ],
        lose: [
          "He lets you finish, thanks you, and writes nothing down. You are in his first team anyway, but he watches you in the warm-up as if checking a rumour.",
          { trust: -4 },
        ],
      },
      {
        label: "Say nothing. Be first out to training.",
        check: { cat: "phys", diff: 4, bonus: { Professional: 10, Engine: 8, Quiet: 8 } },
        win: [
          "New managers notice who is out there before the cones are. By Friday he knows your name, and by Saturday so does his teamsheet.",
          { trust: 8, form: 5, fitness: 3 },
        ],
        lose: [
          "You are first out all week. He arrives late every day and never sees it. The teamsheet goes up without you on it, for one week.",
          { trust: -2, missed: 0.03 },
        ],
      },
      {
        label: "Ring the old gaffer. Say thank you.",
        win: [
          "He answers from a garden centre. He says you were never the problem, names three people who were, and tells you to look after yourself. It doesn't help on Saturday, but it's right.",
          { morale: 6, legacy: 1 },
        ],
      },
    ],
  },
  {
    id: "slump_dropped",
    title: "[Dropped|Not In The Eleven|The Teamsheet]",
    body: "{slumpL} defeats in the last eight, and somebody has to pay for it before the manager does. {mgr} reads the team out on Friday and your name isn't in it. He doesn't look at you while he does it. {mate} puts a hand on your shoulder, which is how you know everybody else noticed as well.",
    choices: [
      {
        label: "Train like it's a trial. Make him pick you.",
        check: { cat: "phys", bonus: { Professional: 10, Engine: 8, Leader: 4 } },
        win: [
          "You win every running drill and most of the arguments. One game on the bench, twenty minutes at the end of it, and you're back in the week after.",
          { trust: 10, form: 6, missed: 0.03 },
        ],
        lose: [
          "You train like a man with a point to make and pull something making it. A fortnight out becomes a month out of the side.",
          { trust: -2, fitness: -6, missed: 0.1 },
        ],
      },
      {
        label: "Ask him why. In his office, door shut.",
        check: { cat: "ment", diff: 2, bonus: { Leader: 8, Professional: 8, Quiet: 4 } },
        win: [
          "He tells you, with clips. It is not pleasant and none of it is wrong. You fix two of the three things by the next home game and get your shirt back.",
          { trust: 8, form: 4, missed: 0.04, grow: "ment" },
        ],
        lose: [
          "It starts as a question and ends as a row. He says the door works both ways. You find out how long three weeks on a bench can be.",
          { trust: -8, morale: -4, missed: 0.09 },
        ],
      },
      {
        label: "Sulk. Visibly, and in the direction of the press box.",
        only: ["Maverick", "Showman"],
        win: [
          "A back page, a fine, and a month in the stand. The supporters take your side, which is no help at all with the man who picks the team.",
          { trust: -12, fans: 4, media: 6, morale: -3, missed: 0.12 },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------ a quiet January */

/** When nobody rings in January, the window is still a decision: what to do about the silence. */
export const JANUARY_CARDS: CardDef[] = [
  {
    id: "jan_quiet_cold",
    title: "[The Window Opens|January|Thirty-One Days]",
    when: (g) => g.role === "Bench" || g.role === "Rotation",
    body: "The January window is open and your phone is not ringing. {mgr} has picked the same eleven for [three|four|five] weeks and you have watched most of it in a coat. {agent} says he can 'make some calls', which is what agents say when nobody has called them.",
    choices: [
      {
        label: "Knock on the manager's door. Ask where you stand.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Leader: 8, Quiet: 4 } },
        win: [
          "He tells you: closer than you think, and what's missing. It's the first straight answer you've had since August. You start the next cup game and he watches all of it.",
          { trust: 9, form: 5, morale: 5 },
        ],
        lose: [
          "He says 'my door is always open' while looking at the door. You leave knowing exactly what you knew going in.",
          { trust: -3, morale: -5 },
        ],
      },
      {
        label: "Let {agent} make his calls.",
        check: { cat: "ment", diff: -1, bonus: { Maverick: 6, Showman: 6 } },
        win: [
          "Nothing comes of it this month, but two clubs now have your name on a list for the summer, and {mgr}, who hears everything, plays you twice in a fortnight to see what they've seen.",
          { media: 6, trust: 3, form: 4 },
        ],
        lose: [
          "The calls get back to {mgr} before they get anywhere else. He mentions 'commitment' in a team meeting without looking at you, which is how everybody knows who he means.",
          { trust: -8, media: 4 },
        ],
      },
      {
        label: "Stay late. Every day until the window shuts.",
        win: [
          "Thirty-one days of extra sessions with the coach nobody else can stand. Nothing changes in January. Something has changed by March.",
          { form: 6, fitness: -3, grow: "tech" },
        ],
      },
    ],
  },
  {
    id: "jan_quiet_settled",
    title: "[The Window Opens|January|Deadline Month]",
    when: (g) => g.role === "Starter" || g.role === "Star",
    body: "The January window is open. [A paper has linked you with a club you've never spoken to|Somebody has photographed your agent in a hotel lobby, where he was having a sandwich|A man on the radio says he 'understands' you're unsettled, which is news to you], and now it's the only thing anyone asks about. {mgr} has asked, lightly, whether there's anything he should know.",
    choices: [
      {
        label: "Say it plainly: you're going nowhere in January.",
        win: [
          "You say it to the local paper in one sentence. The supporters have it on a banner by Saturday, slightly misquoted. {mgr} nods at you across the car park.",
          { trust: 8, fans: 7, media: -2 },
        ],
      },
      {
        label: "Say nothing. Let them wonder.",
        check: { cat: "ment", diff: 0, bonus: { Maverick: 8, Showman: 8, Quiet: 4 } },
        win: [
          "A month of 'no comment' and the club quietly opens talks about your contract, in case. {agent} sends you a single emoji.",
          { media: 8, moneyW: 4, trust: -2 },
        ],
        lose: [
          "A month of 'no comment'. The supporters fill the silence themselves, and not kindly. Somebody boos you for taking a throw-in.",
          { fans: -8, trust: -5, media: 6 },
        ],
      },
      {
        label: "Tell {agent} to find out what's really out there.",
        check: { cat: "ment", diff: -2, bonus: { Professional: 4, Maverick: 6 } },
        win: [
          "There is interest, real interest, for the summer. He writes a number on a napkin. You play the rest of the season like a man who has seen the napkin.",
          { form: 6, media: 5, confidence: 6 },
        ],
        lose: [
          "There's nothing out there, which {agent} reports as 'a lot of admiration'. {mgr} has heard about the asking, though.",
          { trust: -7, confidence: -5 },
        ],
      },
    ],
  },
  {
    id: "jan_new_face",
    title: "[The New Face|Competition|A Signing]",
    when: (g) => g.role === "Starter" || g.role === "Star",
    body: "{club} have signed somebody in your position, unveiled with a scarf and the phrase 'competition for places'. He is [younger than you and has a haircut that cost money|older than you and has played in two more countries|exactly your age and, the paper says, 'a different profile']. {mgr} says it changes nothing, in the tone of a man for whom it changes something.",
    choices: [
      {
        label: "Show him round. Then make him sit and watch.",
        check: { cat: "ovr", diff: 1, bonus: { Professional: 10, Leader: 8 } },
        win: [
          "You carry his boots to the right peg and then keep the shirt for three months. By March he is a very well-paid substitute and the two of you get on fine.",
          { trust: 8, form: 6, morale: 4 },
        ],
        lose: [
          "You show him round. He starts on Saturday. You spend ninety minutes in a coat, noticing the things he does that you don't.",
          { trust: -6, confidence: -6, form: -3 },
        ],
      },
      {
        label: "Ask {mgr} straight: is it him or me?",
        check: { cat: "ment", diff: 0, bonus: { Leader: 8, Maverick: 4 } },
        win: [
          "'Both,' he says, 'and I'd rather have the problem than not.' He means it. You play, the new man plays, and somebody else's season ends instead.",
          { trust: 6, confidence: 6 },
        ],
        lose: [
          "He says the best eleven will play, which is what managers say when they haven't decided. You leave less sure than you went in.",
          { trust: -4, confidence: -5 },
        ],
      },
      {
        label: "Say nothing. Stay an extra half-hour every day.",
        win: [
          "Nobody notices in the first week. The fitness coach notices in the third. Come the spring you are sharper than you have been in two years, and still in the team.",
          { form: 5, fitness: -2, grow: "phys" },
        ],
      },
    ],
  },
  {
    id: "jan_mate_sold",
    departs: true,
    title: "[The Empty Peg|One Out|Somebody Leaves]",
    when: (g) => g.role !== "Bench",
    body: "The window has taken {mate}. [A fee nobody could refuse|A loan with an option, which means he isn't coming back|A deal done so late that his boots are still here]. His peg is empty by Monday and the dressing room is quieter than a dressing room ought to be. {mgr} wants somebody to fill the gap, on the pitch and off it.",
    choices: [
      {
        label: "Take it on. Somebody has to run the group chat.",
        check: { cat: "ment", diff: 1, bonus: { Leader: 12, Professional: 6 } },
        win: [
          "You organise the fines, the music and the Thursday meal, badly at first. Results pick up. {mgr} starts talking to you about the team as if you were on the staff.",
          { trust: 9, morale: 6, fans: 3 },
        ],
        lose: [
          "You try. The fines system collapses inside a fortnight and the music is worse. It turns out he was doing a lot of things nobody saw.",
          { morale: -5, trust: -2 },
        ],
      },
      {
        label: "Ring him. See how the other half lives.",
        win: [
          "He says the training ground is nicer and he hasn't spoken to anyone in four days. You talk for an hour. You both feel better, and neither of you says so.",
          { morale: 5, confidence: 3 },
        ],
      },
      {
        label: "Keep your head down. People come and go.",
        win: [
          "You do your job. The dressing room finds its own level, as dressing rooms do, a little lower than before.",
          { form: 3, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "jan_rumour_rival",
    title: "[The Rumour|Linked|Sources Say]",
    when: (g) => g.role === "Starter" || g.role === "Star",
    body: "A website with a lot of adverts says {rival} are 'monitoring your situation'. You do not have a situation. {agent} says he hasn't spoken to them, and then, after a pause, that he hasn't spoken to them recently. It is on the phone-in by tea-time.",
    choices: [
      {
        label: "Laugh it off in the press room.",
        check: { cat: "ment", diff: -1, bonus: { Showman: 10, Maverick: 6, Quiet: -4 } },
        win: [
          "You say you'd sooner retire, and that you've seen their training ground. It is the back page for two days and a song by the weekend.",
          { fans: 10, media: 6 },
        ],
        lose: [
          "The joke comes out as a maybe. By the evening it reads as a come-and-get-me. You spend a week explaining what you meant.",
          { fans: -8, trust: -4, media: 6 },
        ],
      },
      {
        label: "Have {agent} kill it, properly, today.",
        win: [
          "A two-line statement. It is dull, it is final, and it works. {mgr} thanks you for not making it his problem.",
          { trust: 6, fans: 4, media: -3 },
        ],
      },
      {
        label: "Let it run. It does no harm to be wanted.",
        check: { cat: "ment", diff: 0, bonus: { Maverick: 8 } },
        win: [
          "It runs for a week and dies. In the meantime the club has remembered what you're worth. There is a conversation about your contract that would not otherwise have happened.",
          { media: 6, moneyW: 3 },
        ],
        lose: [
          "It runs for a week. Somebody behind the dugout calls you something on Saturday, and he isn't the only one who was thinking it.",
          { fans: -10, trust: -4 },
        ],
      },
    ],
  },
  {
    id: "jan_cold_loan_talk",
    title: "[A Word|The Corridor|Options]",
    when: (g) => g.role === "Bench" || g.role === "Rotation",
    body: "{mgr} stops you in the corridor, which is where the conversations happen that he would rather not have in his office. There might be a loan, he says. Nothing's agreed. He wants to know how you'd feel about it before anybody picks up a phone. [The kit man has stopped whistling to listen|Two of the youth team have slowed down to hear|The physio has found a reason to be standing nearby].",
    choices: [
      {
        label: "Tell him you want to stay and fight for it.",
        check: { cat: "ovr", diff: 2, bonus: { Professional: 8, Leader: 6 } },
        win: [
          "He looks at you for a while and says 'right, then'. You start two of the next four. It turns out he wanted to hear exactly that.",
          { trust: 10, form: 5, confidence: 5 },
        ],
        lose: [
          "He says he respects it. Nothing changes. You have told him what you want and he has told you, without saying it, what he thinks.",
          { trust: -2, morale: -6 },
        ],
      },
      {
        label: "Tell him you just want to play, wherever.",
        win: [
          "Nothing comes of it before the window shuts, but he has heard you. From then on you get the cup games and the last twenty minutes, which is more than you had.",
          { trust: 4, form: 4 },
        ],
      },
      {
        label: "Ask what you'd have to do to change his mind.",
        check: { cat: "ment", diff: 0, bonus: { Quiet: 6, Professional: 6 } },
        win: [
          "He gives you a list of three things, one of which you can fix by Friday. You fix all three by the spring.",
          { trust: 6, grow: "ment", form: 3 },
        ],
        lose: [
          "He says 'just keep doing what you're doing', which is what got you here.",
          { confidence: -5 },
        ],
      },
    ],
  },
];

// The giant-killing cup run is dealt the same way as any other follow-up.
ARC_FOLLOW.push(...CUP_FOLLOW);
ARC_FOLLOW.push(...LATE_ARCS);
