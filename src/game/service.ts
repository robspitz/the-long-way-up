import { myClub, overall } from "./core";
import type { Conundrum } from "./home";
import type { CardDef, Game } from "./types";

/**
 * National service, reserve duty and a national side playing through a bad week at home.
 * Rare, and written plainly: no war is named or invented, and nobody is a hero for a choice.
 * All of it is data; the engine deals a card when `pickService` says one is due.
 */

const flag = (g: Game, k: string) => g.flags[k] ?? 0;
const ago = (g: Game, k: string, years: number) => flag(g, k) > 0 && flag(g, k) <= g.year - years;
const settled = (g: Game) => flag(g, "svc_served") > 0 || flag(g, "svc_exempt") > 0;

/** Countries on the passport list where a letter comes, and roughly what it asks. */
export const SERVICE_LANDS: Record<string, { term: string; alt: string }> = {
  Austria: { term: "six months in uniform", alt: "nine months of civilian service instead" },
  Switzerland: {
    term: "recruit school, and refresher courses for years after",
    alt: "civilian service, which is longer",
  },
  Greece: { term: "the best part of a year", alt: "a deferral while you are registered abroad" },
  Turkey: { term: "the standard term", alt: "the shortened, paid version" },
  Norway: { term: "a year, if the board selects you", alt: "a deferral for elite sport" },
  Sweden: { term: "most of a year, if you are selected", alt: "a deferral for elite sport" },
  Denmark: { term: "some months, if your number comes up", alt: "a deferral for elite sport" },
  Egypt: { term: "a year or more", alt: "a postponement while you are contracted abroad" },
};

export function serviceCtx(g: Game): Record<string, string> {
  const s = SERVICE_LANDS[g.player.nation];
  return {
    svcTerm: s?.term ?? "a year or so",
    svcAlt: s?.alt ?? "a deferral",
  };
}

const athleteOdds = (g: Game) => 0.5 + (overall(g) - 62) / 80 + g.meters.media / 500;

export const SERVICE_CARDS: CardDef[] = [
  {
    id: "svc_isr_home",
    title: "The Envelope",
    body: "You hold the passport and you live here now, and the envelope that every eighteen-year-old in Israel gets has found you too. A date, an address, a list of what to bring. Everybody in the dressing room has one of these stories; the kit man still has the dog tag on his keys. {club} have a fixture list. {Parent} rings, says 'well', and then says nothing for some time.",
    choices: [
      {
        label: "Apply for outstanding-athlete status.",
        check: { cat: "ovr", p: athleteOdds },
        win: [
          "The committee says yes. You serve at a base forty minutes from the training ground, mornings in uniform and afternoons in boots, and you learn to sleep on a bus. It is not what your cousins did. Nobody says so, and you notice them not saying it.",
          {
            missed: 0.15,
            fitness: -3,
            morale: 3,
            legacy: 1,
            flag: "svc_served",
            memory:
              "Did his national service as a registered athlete: uniform in the morning, training in the afternoon.",
          },
        ],
        lose: [
          "The committee has a quota, and a judoka and two swimmers ahead of you. You are posted like everybody else in your year, and see the training ground on alternate weekends. {mgr} keeps your peg. That is all he can do.",
          { missed: 0.6, fitness: -5, form: -5, legacy: 1, flag: "svc_served", queue: "svc_back" },
        ],
      },
      {
        label: "Serve like everybody else in your year.",
        win: [
          "You hand your boots to the kit man and get on the bus with a kit bag and forty strangers. For a long time you are nobody's left-sided anything. Some of it is boring and some of it is not, and you will not be telling the dressing room which was which.",
          {
            missed: 0.85,
            form: -8,
            trust: -3,
            legacy: 2,
            flag: "svc_served",
            queue: "svc_back",
            memory:
              "Did his national service in full, like everyone else in his year. Football waited.",
          },
        ],
      },
      {
        label: "Have the club's lawyers look for a way out.",
        check: { cat: "ment", p: () => 0.5 },
        win: [
          "There is a form for nearly everything, and a lawyer who knows which. You are exempt. It is entirely legal. At your next home game a man behind the dugout asks where you served, and waits for the answer. {Parent} says it's your life. {Parent} has said that twice now.",
          { fans: -6, media: -4, morale: -4, flag: "svc_exempt" },
        ],
        lose: [
          "The lawyer's form comes back with a stamp on it, and the stamp says no. You go six weeks later than everybody else, with a reputation that arrived before you did.",
          { missed: 0.6, fans: -4, form: -5, flag: "svc_served", queue: "svc_back" },
        ],
      },
    ],
  },
  {
    id: "svc_isr_away",
    title: "From The Consulate",
    body: "A letter arrives at {parent}'s, forwarded from the consulate, in two languages. You grew up in the North West, but the passport says Israel, and at your age the passport comes with a question. You may register as living abroad and put it off; or you may go, and do a shortened service, as people who come back do. {Parent} has left it on the kitchen table, next to your grandfather's photograph, which may or may not be an accident.",
    choices: [
      {
        label: "Go. Do the shortened service.",
        win: [
          "{club} are told, and are decent about it, in the manner of a club that has never had to be before. You are away for most of a season. You come back browner, quieter, and able to fold anything. {Parent} meets you at arrivals and doesn't let go of your arm until the car.",
          {
            missed: 0.7,
            form: -6,
            trust: -4,
            legacy: 2,
            flag: "svc_served",
            queue: "svc_back",
            memory: "Went back to do his national service when he could have stayed away.",
          },
        ],
      },
      {
        label: "Register as living abroad. Put it off, properly.",
        win: [
          "It is a form, a stamp and a queue. It is the sensible thing and everybody says so. {Parent} puts the letter in the drawer with the passports, where it will be easy to find, should the question come round again. It can.",
          { morale: -2, flag: "svc_deferred" },
        ],
      },
      {
        label: "Ask if the athlete programme would have you.",
        check: { cat: "ovr", p: (g) => athleteOdds(g) - 0.2 },
        win: [
          "It would. A season of flights, a base near a training ground, a club there that lends you a pitch. {club} get you back in pieces, between postings. It is nobody's idea of ideal, and it is done.",
          { missed: 0.3, fitness: -4, legacy: 1, flag: "svc_served" },
        ],
        lose: [
          "The programme is for players registered in the country, and you are not. The officer is kind about it and suggests the form for living abroad. You fill it in at the consulate, under a photograph of a beach.",
          { morale: -2, flag: "svc_deferred" },
        ],
      },
    ],
  },
  {
    id: "svc_reserve",
    title: "A Phone Call, Not A Letter",
    body: "It comes by phone, the way it does when it's serious: your old unit is being called up. You did your service years ago; this is the reserves, and it was always part of the arrangement. Things at home are bad. Nobody you know there is talking about football. {club} have a match on Saturday, and {mgr}, who has never managed anybody through this, asks what you need, and means it.",
    choices: [
      {
        label: "Go. Tell the club from the airport.",
        win: [
          "You are gone for some weeks. The club puts out two lines and asks for privacy, and mostly gets it. When you come back the kit man has left your boots exactly as they were. You train. Nobody asks, and you are grateful to every one of them.",
          {
            missed: 0.3,
            form: -6,
            morale: -5,
            legacy: 2,
            flag: "svc_reserve",
            memory:
              "Left in mid-season when his reserve unit was called. Came back some weeks later and did not discuss it.",
          },
        ],
      },
      {
        label: "Let the club ask for your release.",
        check: { cat: "ment", p: () => 0.6 },
        win: [
          "There is a procedure for people working abroad, and you are released. You play on Saturday. You look at your phone at half-time, which you have never done, and {mgr} pretends not to see. You play well, and it doesn't feel like anything.",
          { morale: -6, confidence: -3, flag: "svc_reserve" },
        ],
        lose: [
          "The answer is no; they are short of whatever it is you used to be. You go a week after the others. The club says it understands, and largely does.",
          { missed: 0.3, form: -6, morale: -5, legacy: 1, flag: "svc_reserve" },
        ],
      },
      {
        label: "Stay. Organise a match for the families ({cost}).",
        win: [
          "Nobody can make you get on a plane, and nobody tries. You ring round instead. Two clubs, a borrowed ground, everything to the families who have had to leave their homes. It raises a good deal. You are not sure it settles anything with yourself, and decide it wasn't supposed to.",
          { moneyW: -3, fans: 3, morale: -3, legacy: 1, flag: "svc_reserve" },
        ],
      },
    ],
  },
  {
    id: "svc_kor",
    title: "Before Twenty-Eight",
    body: "Every Korean footballer knows the number. The service has to be started before twenty-eight, and it lasts about a year and a half. The army has a football club of its own, in the league at home, and takes a few players a year; the rest do it the ordinary way. {agent} has a spreadsheet of what eighteen months costs you. {Parent} has no spreadsheet, and says only that everybody in the family did theirs.",
    choices: [
      {
        label: "Apply to the army's football club now.",
        check: { cat: "ovr", p: (g) => athleteOdds(g) + 0.15 },
        win: [
          "You are accepted. Basic training first, like everybody; then a shirt with no sponsor, a salary you could not buy boots with, and league football on Saturdays with a salute before kick-off. {club} keep your registration and send a card at New Year.",
          {
            missed: 0.85,
            fitness: 3,
            trust: -2,
            legacy: 1,
            flag: "svc_served",
            queue: "svc_back",
            memory:
              "Did his military service in the army's football club: eighteen months, one salute per match.",
          },
        ],
        lose: [
          "They take a handful a year and you are not in the handful. You enlist the ordinary way. For eighteen months the only football is on a parade ground on Sundays, in boots that are not football boots.",
          {
            missed: 0.85,
            fitness: -6,
            form: -10,
            legacy: 1,
            flag: "svc_served",
            queue: "svc_back",
          },
        ],
      },
      {
        label: "Put it off a year. There's still time.",
        win: [
          "There is still time; that is the trouble with it. {agent} deletes a row from the spreadsheet. The number does not move.",
          { form: 2, morale: -3, flag: "svc_deferred" },
        ],
      },
    ],
  },
  {
    id: "svc_kor_games",
    title: "The Other Way",
    body: "Every Korean footballer knows the number: service before twenty-eight, about a year and a half. And every one knows the other way. A gold medal at the Asian Games, which are this year, turns it into a few weeks of basic training and some coaching in the community. The squad is the under-23s plus a few older players. You'd miss weeks of the season for {club}, for a tournament where silver is worth nothing at all.",
    choices: [
      {
        label: "Ask {club} to release you for the Games.",
        check: { cat: "ovr", p: (g) => 0.3 + (overall(g) - 66) / 60 },
        win: [
          "Gold. You cry on the pitch, along with twenty other men who have just been handed eighteen months of their lives back, and the photograph goes round the world with the wrong caption. Three weeks of basic training in the winter. You are, the paperwork says, an art and sports personnel.",
          {
            missed: 0.18,
            morale: 14,
            confidence: 6,
            media: 5,
            legacy: 1,
            flag: "svc_exempt",
            memory:
              "Won Asian Games gold, and with it an exemption from eighteen months of military service.",
          },
        ],
        lose: [
          "Silver. It is in a drawer. The whole squad flew home in silence, each man doing the same sum. {mgr} says the door is open when you're back, and you both know how long that is.",
          { missed: 0.18, morale: -10, form: -4, flag: "svc_deferred" },
        ],
      },
      {
        label: "Apply to the army's football club instead.",
        win: [
          "You take the certain thing. Basic training, then a shirt with no sponsor and a salute before kick-off. You watch the Games final on a television in a mess hall, with the sound down.",
          {
            missed: 0.85,
            fitness: 3,
            trust: -2,
            legacy: 1,
            flag: "svc_served",
            queue: "svc_back",
            memory:
              "Did his military service in the army's football club rather than gamble on a medal.",
          },
        ],
      },
      {
        label: "Stay with {club}. Decide next year.",
        win: [
          "You play every week and tell yourself there is still time. There is. There is a little less of it.",
          { form: 3, morale: -3, flag: "svc_deferred" },
        ],
      },
    ],
  },
  {
    id: "svc_kor_last",
    title: "Twenty-Seven",
    body: "There is no more putting it off. You are at the age where the options close one at a time, and this is the last year the army's football club will look at an application. After that it is the ordinary way, whatever you are worth and whoever you play for. {club} knew this when they signed you. Their lawyers have nonetheless written to ask whether anything can be done. Nothing can.",
    choices: [
      {
        label: "Apply to the army's football club.",
        check: { cat: "ovr", p: (g) => athleteOdds(g) + 0.2 },
        win: [
          "Accepted. Eighteen months, a shirt with no sponsor, league football with a salute before kick-off. Your team-mates at {club} sign a ball. One of them has drawn something on it that will have to be explained to an officer.",
          {
            missed: 0.85,
            fitness: 3,
            legacy: 1,
            flag: "svc_served",
            queue: "svc_back",
            memory:
              "Did his military service in the army's football club: eighteen months, one salute per match.",
          },
        ],
        lose: [
          "Not this intake. You go in the ordinary way, at twenty-seven, with boys of nineteen who know exactly who you are and are too polite to say so until the second week.",
          {
            missed: 0.85,
            fitness: -6,
            form: -10,
            legacy: 1,
            flag: "svc_served",
            queue: "svc_back",
          },
        ],
      },
      {
        label: "Go the ordinary way. No favours.",
        win: [
          "You go in with boys of nineteen. They know who you are. By the second week you are the oldest man in the hut and the worst at folding. On Sundays you referee, because nobody will tackle you.",
          {
            missed: 0.85,
            fitness: -5,
            form: -10,
            morale: 2,
            legacy: 2,
            flag: "svc_served",
            queue: "svc_back",
            memory:
              "Did his military service the ordinary way, at twenty-seven, with no favours asked.",
          },
        ],
      },
    ],
  },
  {
    id: "svc_generic",
    title: "An Official Envelope",
    body: "You grew up in the North West, but the passport says {nation}, and {nation} sends its young men a letter. It has found you at {parent}'s, forwarded twice. It asks for {svcTerm}. There is also {svcAlt}. {club}'s secretary has never seen one of these and holds it up to the light. {Parent} did it, or {parent}'s brothers did, and would like you to know that nobody is telling you what to do.",
    choices: [
      {
        label: "Go and do it. Get it behind you.",
        win: [
          "You are away for a good part of the season. It is cold, early and mostly waiting. You come back with a haircut, a certificate and three friends you'd not otherwise have met, none of whom has ever heard of {club}.",
          {
            missed: 0.55,
            form: -5,
            trust: -3,
            legacy: 1,
            flag: "svc_served",
            queue: "svc_back",
            memory:
              "Went back to {nation} to do his national service, and came back with a haircut.",
          },
        ],
      },
      {
        label: "Take the other route the letter offers.",
        win: [
          "There are forms, a medical and a man at the embassy who has done this for footballers before and sighs like it. It is settled, legally and for good. {Parent} says that's that, then, and changes the subject to your cousin.",
          { morale: -2, moneyW: -1, flag: "svc_exempt" },
        ],
      },
      {
        label: "Ask for a sporting deferral.",
        check: { cat: "ovr", p: athleteOdds },
        win: [
          "The federation writes a letter saying you are a prospect of national importance, which you read four times. Deferred. The envelope will be back in a few years, by which time you may or may not still be a prospect.",
          { confidence: 3, flag: "svc_deferred" },
        ],
        lose: [
          "The federation has not heard of you, which stings rather more than the letter did. You go, later than planned and at shorter notice.",
          {
            missed: 0.55,
            form: -5,
            confidence: -3,
            legacy: 1,
            flag: "svc_served",
            queue: "svc_back",
          },
        ],
      },
    ],
  },
  {
    id: "nat_crisis",
    title: "The Match Goes Ahead",
    body: "{nation} play on Thursday. The news from home has been bad all week: the kind of bad where everyone you know there has rung everyone else, and football is on no front page at all. The match is going ahead. There will be a minute's silence. The federation has asked the senior players about black armbands; the governing body has sent a letter about what may and may not be worn on a shirt. A journalist would like to know what you think.",
    choices: [
      {
        label: "Armband, silence, play. Say nothing more.",
        win: [
          "The silence is the longest minute you have stood through. Somebody in the crowd coughs and apologises. Then the whistle, and for ninety minutes people at home have something else to look at, which you decide is the whole of what you are for this week.",
          {
            morale: 3,
            fans: 3,
            legacy: 1,
            flag: "nat_crisis",
            memory:
              "Played for {nation} in a black armband in a week when nobody at home was thinking about football.",
          },
        ],
      },
      {
        label: "Say something. Short, and about people.",
        check: { cat: "ment", p: () => 0.65 },
        win: [
          "You say you are thinking of everybody who is frightened tonight, and that it's only a football match, and that you hope it's a good one. It is quoted in full and accurately, which has never happened to you before.",
          { media: 5, fans: 4, legacy: 2, flag: "nat_crisis" },
        ],
        lose: [
          "You say four careful sentences. One of them is cut in half for a headline, and argued over for a week by people who did not read the other three. {Parent} says you said the right thing. {Parent} read all four.",
          { media: -5, morale: -4, legacy: 1, flag: "nat_crisis" },
        ],
      },
      {
        label: "Ask to sit this one out. Family first.",
        win: [
          "The manager says of course, before you have finished asking. A man on the radio says you should have played. You spend the ninety minutes on the phone to {parent}, with the match on in the background at both ends.",
          { morale: 4, fans: -2, flag: "nat_crisis" },
        ],
      },
    ],
  },
];

/** What comes after: next summer, when he is back. */
export const SERVICE_FOLLOW: CardDef[] = [
  {
    id: "svc_back",
    title: "Back",
    body: "You are back, with a kit bag that is not a football kit bag. Your touch has gone somewhere and your bed is made with corners. The lads have a nickname ready, which is how you know you were missed. {mentor} looks you over and says you've come back older, and that it isn't a criticism.",
    choices: [
      {
        label: "Extra sessions until the touch returns.",
        win: [
          "An hour after training, every day, against a wall. It comes back in the fourth week, all at once, like a word you had forgotten. {mgr} says nothing and puts you on the bench, which from him is a welcome.",
          { fitness: 6, form: 6, trust: 4 },
        ],
      },
      {
        label: "Take the fortnight {mentor} says to take.",
        win: [
          "You sleep, mostly. You see {parent}. You don't explain anything to anybody, and find that nobody needed you to. When you go back in, the ball is a football again.",
          { morale: 8, confidence: 5, fitness: 2 },
        ],
      },
    ],
  },
];

/** Years on: the choice is still there, in other people's questions and other people's faces. */
export const SERVICE_ECHOES: Conundrum[] = [
  {
    id: "c_svc_reunion",
    theme: "loyalty",
    echo: true,
    title: "Four Tickets, Please",
    when: (g) => ago(g, "svc_served", 4),
    body: "A message from a number you don't have saved. It is the lads you served with; four of them are coming to the match, and have paid for their own tickets, behind the goal, on principle. They would like to know if you're still rubbish at folding. You have not seen any of them since the day you handed your kit in.",
    choices: [
      {
        label: "Leave them where they are. Pint afterwards.",
        win: [
          "They sing a song about you that is not about football and cannot be printed. Afterwards, in a pub, nobody mentions anything that happened, at great length, for four hours. One of them has brought his little girl, who is wearing your shirt.",
          { morale: 10, legacy: 1 },
        ],
      },
      {
        label: "Move them to the directors' box.",
        win: [
          "They hate it. There is a dress code and a small sandwich. One of them is asked to leave for standing on a chair, and the other three leave with him, on principle. You find them in the pub. It turns out fine.",
          { morale: 6, fans: 2 },
        ],
      },
    ],
  },
  {
    id: "c_svc_asked",
    theme: "identity",
    echo: true,
    title: "A Question At A Wedding",
    when: (g) => (ago(g, "svc_exempt", 3) || ago(g, "svc_deferred", 4)) && !flag(g, "svc_served"),
    body: "A cousin's wedding, back in {nation}. At the family table an uncle you have met twice asks, pleasantly, and loud enough, where you did your service. The table goes quiet in the way tables do. You didn't; you were a footballer, abroad, with a form. {Parent} looks at a bread roll.",
    choices: [
      {
        label: "Say so, plainly: you didn't, and why.",
        check: { cat: "ment", diff: 2 },
        win: [
          "You say you were young and chose the football, that it was legal, and that you still think about it. The uncle considers this, and says at least you've an answer. Then he asks about the offside rule, which is his real grievance.",
          { morale: 5, confidence: 5, legacy: 1 },
        ],
        lose: [
          "It comes out as a list of reasons, and you hear it as he must. He nods a good deal. {Parent} drives you to the airport in the morning and says that he's always been like that, and that it is still a fair question.",
          { morale: -4, confidence: 2 },
        ],
      },
      {
        label: "Say 'it's complicated', and ask about the band.",
        win: [
          "The band is his son-in-law's, so that takes care of twenty minutes. The question stays on the table with the bread, where everyone can see it, and nobody picks it up again.",
          { morale: -2 },
        ],
      },
    ],
  },
];

/** Is a card due this season? Rare everywhere, likeliest where the letter really comes. */
export function pickService(g: Game, rng: () => number): CardDef | null {
  if (g.age < 18 || g.parentClubId) return null;
  const by = (id: string) => SERVICE_CARDS.find((d) => d.id === id) ?? null;
  const n = g.player.nation;
  const done = settled(g);
  if (n === "Israel") {
    const there = myClub(g).league.country === "ISR";
    if (!done && there && g.age <= 28 && rng() < 0.6) return by("svc_isr_home");
    if (!done && !there && !flag(g, "svc_deferred") && g.age <= 22 && rng() < 0.07)
      return by("svc_isr_away");
    if (
      ago(g, "svc_served", 3) &&
      !flag(g, "svc_reserve") &&
      g.age >= 23 &&
      g.age <= 35 &&
      rng() < 0.03
    )
      return by("svc_reserve");
  } else if (n === "South Korea" && !done) {
    if (g.age >= 27 && g.age <= 29) return by("svc_kor_last");
    if (g.age >= 23 && g.age <= 26 && !flag(g, "svc_deferred") && rng() < 0.3)
      return by(g.year % 4 === 2 ? "svc_kor_games" : "svc_kor");
  } else if (SERVICE_LANDS[n] && !done && !flag(g, "svc_deferred") && g.age <= 24 && rng() < 0.05)
    return by("svc_generic");
  if (g.intlActive && g.caps >= 5 && !flag(g, "nat_crisis") && rng() < 0.012)
    return by("nat_crisis");
  return null;
}
