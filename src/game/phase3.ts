import { clamp, getClub, money, pick, rint, rnd } from "./core";
import { POS_NAME } from "./data";
import type { Card, CardDef, Choice, Epilogue, Fx, Game, Position, Rng } from "./types";

/* ------------------------------------------------------- administration */

/** Club crises: the club is in trouble and he has to decide whose problem that is. */
export const CRISES: CardDef[] = [
  {
    id: "administration",
    title: "The Administrators",
    body: "There is a man in a grey suit in the car park at {club}, counting the lawnmowers. The club has gone into administration: twelve points gone before lunch, this month's wages 'under review', and the kit man asking whether anyone has a spare key for the laundry. {agent} rang within the hour. Administrators, he says, can't refuse a sensible offer for a player, and he happens to have one. {mgr} is seeing the squad one at a time and asking each of them to look him in the eye.",
    choices: [
      {
        label: "Stay, and take the pay cut. Somebody has to.",
        win: [
          "You sign the form that cuts your wages by a third, in the canteen, with a borrowed pen. Word gets out by tea-time, as word does. On Saturday there is a bedsheet behind the goal with your name on it, spelled correctly at the second attempt. {club} are on minus twelve and you have never been more popular.",
          {
            deduct: 12,
            wagePct: -0.3,
            fans: 16,
            trust: 8,
            morale: -4,
            legacy: 3,
            flag: "stood",
            memory: "Took a pay cut to stay at {club} when the administrators came.",
          },
        ],
      },
      {
        label: "Stay, and defer your wages until somebody buys the club.",
        check: { cat: "ment", p: () => 0.55 },
        win: [
          "You play three months for nothing, which the supporters' trust rounds up to 'for the shirt'. In March a local man who made his money in conservatories buys the club and pays back every penny, with a handshake that goes on slightly too long.",
          {
            deduct: 12,
            fans: 14,
            trust: 6,
            morale: 4,
            legacy: 3,
            flag: "stood",
            memory: "Played three months unpaid to keep {club} alive.",
          },
        ],
        lose: [
          "You play three months for nothing. Then the takeover collapses, the buyer turning out not to own the conservatory firm either, and the money never comes. The supporters' trust has a whip-round and presents you with £212 and a card signed by four hundred people. You keep the card.",
          {
            deduct: 12,
            moneyW: -12,
            wageLinked: true,
            fans: 18,
            trust: 6,
            morale: -8,
            legacy: 3,
            flag: "stood",
            memory: "Played three months unpaid to keep {club} alive, and never saw the money.",
          },
        ],
      },
      {
        label: "Jump ship. {agent} has the engine running.",
        win: [
          "You are gone by Thursday. {agent} calls it 'protecting the asset'. The statement thanks {club}'s supporters for their understanding, which is optimistic. Somebody has already been at your name on the dressing-room door with a marker pen.",
          {
            jump: true,
            media: -8,
            morale: -3,
            legacy: -2,
            followers: -0.08,
            flag: "jumped",
            memory: "Left {club} the week the administrators arrived. They have not forgotten.",
          },
        ],
      },
    ],
  },
  {
    id: "points_deduction",
    title: "Minus Eight",
    body: "The league has found something in {club}'s accounts or, more accurately, has failed to find several things. Eight points deducted for breaching the financial rules, a transfer embargo, and a chairman who has stopped answering to his own name. Nobody's wages are late. Yet. {agent} has pointed out, in a careful voice, that two clubs asked about you in the summer and that neither of them is currently being investigated.",
    choices: [
      {
        label: "Stay and fight. Eight points is three wins.",
        win: [
          "You tell the local paper that eight points is three wins, and that you can count. It is on a T-shirt by Saturday. {mgr} pins the league table to the dressing-room wall upside down, on the grounds that it looks better that way.",
          {
            deduct: 8,
            fans: 12,
            trust: 6,
            confidence: 4,
            legacy: 2,
            flag: "stood",
            memory: "Stayed at {club} through the points deduction.",
          },
        ],
      },
      {
        label: "Stay, and say out loud that the board should go.",
        win: [
          "You say it on local radio, between the travel news and an advert for a carpet warehouse. The phone-in lasts three hours. The chairman lets it be known he is 'disappointed'; the away end lets it be known otherwise, to a tune. {mgr} tells you privately that you're right and publicly that you're fined.",
          {
            deduct: 8,
            fans: 18,
            trust: -8,
            media: 5,
            followers: 0.1,
            moneyW: -2,
            wageLinked: true,
            legacy: 2,
            flag: "stood",
            memory: "Told {club}'s board to go, on local radio, and then stayed.",
          },
        ],
      },
      {
        label: "Jump ship. {agent} has the engine running.",
        win: [
          "You are gone by Thursday, embargo or no embargo; it turns out the rules only stop players coming in. {agent} calls it 'a football decision'. {club}'s fans have another word for it, and have found room for it on a banner.",
          {
            jump: true,
            media: -8,
            morale: -3,
            legacy: -2,
            followers: -0.08,
            flag: "jumped",
            memory: "Left {club} the week the points were taken off. They have not forgotten.",
          },
        ],
      },
    ],
  },
];

/** Chance, each season, that the club he is at hits the wall. Higher down the leagues. */
export function crisisChance(g: Game, leagueBase: number, moneyLeague: boolean): number {
  if (moneyLeague || g.seasonNo < 1 || g.age < 18 || g.parentClubId) return 0;
  // Rare on purpose: about one career in ten ever sees its club go to the wall.
  const p = leagueBase <= 52 ? 0.013 : leagueBase <= 63 ? 0.008 : leagueBase <= 70 ? 0.004 : 0.0015;
  return g.flags["crisis"] ? p * 0.2 : p;
}

/* --------------------------------------------------------- deadline day */

const DD_START = 18 * 60 + 5;
const DD_END = 23 * 60;
const DD_BASE = [0, 75, 130];

const clockText = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h > 12 ? h - 12 : h}:${m < 10 ? "0" : ""}${m}pm`;
};

export function ddClock(step: number, lost: number): { time: string; left: number } {
  const now = Math.min(DD_END - 4, DD_START + (DD_BASE[step] ?? 0) + lost);
  return { time: clockText(now), left: DD_END - now };
}

/** How likely the paperwork is to beat eleven o'clock, given the time already lost. */
export function ddSignChance(lost: number): number {
  return clamp(0.97 - Math.max(0, lost - 40) / 130, 0.1, 0.97);
}

export interface DeadlineIn {
  step: number;
  lost: number;
  club: string;
  cur: string;
  agent: string;
  fee: string;
  wage: string;
  hijack: string | null;
  hijackWage: string;
  /** The league and country each club plays in, so no offer arrives from nowhere. */
  where?: string;
  hijackWhere?: string;
  fitness: number;
  prone: number;
  /** His personality, when it is the sort that plays to a camera. */
  showy: string | null;
  english: boolean;
  /** The move crosses a border: nobody drives it. */
  cross?: boolean;
  handle: string;
}

const ch = (label: string, p: number | null, win: [string, Fx], lose?: [string, Fx]): Choice => ({
  label,
  tag: null,
  p: lose ? p : null,
  win: { text: win[0], fx: win[1] },
  lose: lose && p !== null ? { text: lose[0], fx: lose[1] } : null,
});

/** One step of deadline day: getting there, the medical, the paperwork. */
export function deadlineCard(d: DeadlineIn): Card {
  const clock = ddClock(d.step, d.lost);
  const agent = d.agent.split(" ")[0] ?? d.agent;
  const base = { kind: "deadline" as const, stage: `Deadline day · ${clock.time}`, clock };
  if (d.step === 0)
    return {
      ...base,
      id: "dd_travel",
      title: d.cross ? "The Last Flight" : "The Helicopter",
      body: `${agent} rings at five past six. ${d.club}${d.where ? `, of ${d.where},` : ""} and ${d.cur} have agreed a fee${d.fee}. The window shuts at eleven. The medical is in one place, the contract is in another, and the only person at ${d.cur} who understands the fax machine went home at five. "Don't pack," he says. "Move."`,
      choices: [
        ch(
          d.cross
            ? "Take the private jet the chairman's friend has offered."
            : "Take the helicopter the chairman's friend has offered.",
          0.68,
          [
            d.cross
              ? `You have never been on a private jet. There are six seats, a bowl of fruit nobody touches and a pilot who says he has 'done a few of these'. A car meets the steps and you are at ${d.club}'s training ground before the evening news, which is showing the plane. Your nan rings to ask if that was you.`
              : `You have never been in a helicopter. The pilot has, he says, 'done a few of these', and puts you down on ${d.club}'s training pitch inside the hour, flattening a mannequin wall. It is live on the television. Your nan rings to ask if that was you.`,
            { dd: 0, followers: 0.06 },
          ],
          [
            d.cross
              ? "Fog. The jet is diverted to an airport two hours from where you need to be 'as a precaution', and you stand at an empty taxi rank in the dark while a man at a desk looks for somebody who can stamp your passport."
              : `Fog. The pilot sets down in a field ${d.english ? "outside Stoke" : "a long way from anywhere"} 'as a precaution', and the two of you stand in it, in the dark, waiting for a taxi firm that keeps asking for a postcode. A cow watches.`,
            { dd: 80 },
          ],
        ),
        ch(
          d.cross ? "The last scheduled flight. It leaves in fifty minutes." : "Drive. Motorways are reliable.",
          0.52,
          [
            d.cross
              ? `You make the gate with four minutes to spare and sit in a middle seat with ${agent} texting clauses. A car is waiting at the other end. Half an hour behind the private jet, and nobody filmed it.`
              : `A clear run. You do the whole trip in the outside lane with ${agent} on speaker reading out clauses. Twenty minutes behind the helicopter, and nobody filmed it.`,
            { dd: 20 },
          ],
          [
            d.cross
              ? "Delayed. 'Awaiting an incoming aircraft', says the board, for an hour and a half. You sit at the gate under a television showing a reporter outside the ground you are meant to be in."
              : "Roadworks. Three lanes into one, a fifty limit and a lorry-load of onions on its side. You crawl past the same reporter doing the same piece to camera, twice.",
            { dd: 90 },
          ],
        ),
        ch(
          d.cross
            ? "A scheduled flight with a change. Slower, but it goes whatever the weather."
            : d.english
              ? "The train. Change at Crewe."
              : "The train. Two changes.",
          null,
          [
            d.cross
              ? "A window seat, a meal deal and forty minutes in a terminal where everything costs nine euros. The man opposite recognises you and asks, with real concern, whether you shouldn't be on a private jet. You land when the timetable says you will, which is the nicest thing anyone can say about it."
              : "A table seat and a meal deal. The man opposite recognises you and asks, with real concern, whether you shouldn't be in a helicopter. You arrive when the timetable says you will, which is the nicest thing anyone can say about it.",
          {
            dd: 40,
            post: d.cross
              ? `${d.handle}: a photo of a departure board and half a sandwich. 'On my way.'`
              : `${d.handle}: a photo of a train window and half a sandwich. 'On my way.'`,
          },
        ]),
      ],
    };
  if (d.step === 1) {
    const rush = clamp(0.45 + d.fitness / 250 - d.prone * 0.12, 0.2, 0.85);
    const choices = [
      ch("Do every test properly. It's your knee they're buying.", null, [
        "Bloods, scan, treadmill, the lot. The doctor warms to you somewhere around the cardiogram. 'Boring,' he says, handing over the form. 'Best thing I can write.' It is half an hour you may want back later.",
        { dd: 30 },
      ]),
      ch(
        "Rush it. Jog, cough, sign.",
        rush,
        [
          "Ten minutes. He listens to your chest, watches you touch your toes and signs the form against the wall. Medicine has rarely moved so fast.",
          { dd: 0 },
        ],
        [
          "He stops at the left knee. 'What's this?' It is, you explain, a knee. He wants a second scan and a second opinion, and the second opinion is at a wedding with his phone in a coat.",
          { dd: 60 },
        ],
      ),
    ];
    if (d.showy)
      choices.push({
        ...ch(
          "Do the treadmill in your suit, for the cameras.",
          0.5,
          [
            "It takes four minutes and is watched, by midnight, eleven million times. The doctor signs the form without looking up. He has seen worse; he has not seen it in brogues.",
            { dd: 10, followers: 0.15, media: 4 },
          ],
          [
            "You fall off it. Not badly; just thoroughly. The doctor insists on checking everything again, slowly, as a point of principle. It is a GIF by nine.",
            { dd: 45, followers: 0.2, confidence: -4 },
          ],
        ),
        tag: d.showy,
      });
    return {
      ...base,
      id: "dd_medical",
      title: "The Medical",
      body: `${d.club}'s doctor has been waiting since four and has the look of a man who was promised he'd be home for the football. There is a treadmill, a scanner and a form with nineteen pages. ${clock.left} minutes to the deadline.${d.prone > 0 ? " Your knee has chosen today to make a noise." : ""}`,
      choices,
    };
  }
  const p = ddSignChance(d.lost);
  const done: [string, Fx] = [
    `The fax goes through with minutes to spare. A man at the league office rings to confirm, sounding as surprised as anyone. You hold the shirt up just before midnight in an empty press room, for one photographer and a cleaner. Deal done: ${d.club}, ${d.wage} a week.`,
    { ddEnd: "done", morale: 6 },
  ];
  const late: [string, Fx] = [
    `The page reaches the league at 11:01. A man there, halfway through a sandwich, says he is very sorry. ${d.club} say they will 'revisit it in January'. You go back to ${d.cur} with a suit bag, to a dressing room that watched the whole thing on television.`,
    { ddEnd: "collapse" },
  ];
  const intro = `Everything is signed except the one page the league needs, which has to go by fax, because football. The machine at ${d.cur} is eating it a line at a time. ${clock.left} minutes.`;
  if (!d.hijack)
    return {
      ...base,
      id: "dd_fax",
      title: "The Fax Machine",
      body: `${intro} ${agent} is holding the paper tray shut with his elbow and speaking to it quietly.`,
      choices: [
        ch("Feed it again. Slowly. Don't breathe.", p, done, late),
        ch(
          "Photograph the page and email it. It's this century.",
          clamp(p - 0.2, 0.1, 0.8),
          [
            `Somebody at the league decides, for the first time in its history, that a photograph will do. Deal done, by email, like a normal business: ${d.club}, ${d.wage} a week. The fax machine finishes printing at ten past one.`,
            { ddEnd: "done", morale: 6 },
          ],
          [
            `The league replies at 11:04 to say that it requires a fax. It says so by fax. ${d.club} will 'revisit it in January', and you are still, technically and in every other way, a ${d.cur} player.`,
            { ddEnd: "collapse" },
          ],
        ),
      ],
    };
  return {
    ...base,
    id: "dd_hijack",
    title: "The Hijack",
    body: `${intro} Then ${agent}'s other phone goes. It's ${d.hijack}${d.hijackWhere ? `, who play in ${d.hijackWhere}` : ""}. They have heard, they have always admired you, and they will pay ${d.hijackWage} a week against ${d.club}'s ${d.wage}. Their fax machine, they add, works.`,
    choices: [
      ch(`Sign for ${d.club}. A deal's a deal.`, p, done, late),
      ch(
        `Take the call. Sign for ${d.hijack} instead.`,
        0.62,
        [
          `${agent} turns the car round in a petrol station. ${d.hijack}'s paperwork is done by email in nine minutes, like a normal business. ${d.club} put out a statement wishing you well, in a typeface that suggests otherwise.`,
          { ddEnd: "hijack", media: 4, followers: 0.1, legacy: -1 },
        ],
        [
          `${d.hijack}'s chairman wants 'one small change' to page six. Then another. At 10:58 both clubs are on hold and each thinks the other has you. At 11:01 neither does.`,
          { ddEnd: "collapse", media: -4 },
        ],
      ),
      ch(
        `Tell ${d.club} about the call. See what it's worth.`,
        clamp(p - 0.22, 0.1, 0.75),
        [
          `${d.club}'s chief executive goes quiet, then finds another twelve per cent. The fax, shamed, goes through first time. Deal done, on better money than you had at tea-time; ${d.hijack} are told thank you, but no.`,
          { ddEnd: "done", ddWage: 0.12, morale: 6 },
        ],
        [
          `They call your bluff, and then they call it again, and by the time anybody remembers the fax it is 11:03. No deal with anyone. ${agent} says it was 'the right play'. He says it to the windscreen.`,
          { ddEnd: "collapse" },
        ],
      ),
    ],
  };
}

/* ----------------------------------------------------------- Ballon d'Or */

export interface BallonIn {
  leagueBase: number;
  moneyLeague: boolean;
  ovr: number;
  rating: number;
  share: number;
  apps: number;
  goals: number;
  /** League titles and European Cups this season. */
  majors: number;
  cups: number;
}

/** Only the very best, at the very top, on a very good year are in the room. */
export function ballonEligible(b: BallonIn): boolean {
  return (
    b.leagueBase >= 76 &&
    !b.moneyLeague &&
    b.ovr >= 84 &&
    b.rating >= 7.3 &&
    b.share >= 0.55 &&
    b.apps >= 24
  );
}

/** Finishing position on the 30-man list, or null when he is nowhere near it. */
export function ballonPlace(b: BallonIn, rng: Rng): number | null {
  if (!ballonEligible(b)) return null;
  const score =
    (b.ovr - 84) * 0.9 +
    (b.rating - 7.3) * 5 +
    b.majors * 1.8 +
    b.cups * 0.6 +
    (b.goals >= 25 ? 1.2 : b.goals >= 18 ? 0.6 : 0) +
    rnd(rng, -1, 1);
  if (score >= 8.5) return 1;
  if (score >= 7.2) return 2;
  if (score >= 6.2) return 3;
  if (score >= 2.5) return clamp(10 - Math.floor(((score - 2.5) / 3.7) * 7), 4, 10);
  if (score >= 0) return clamp(30 - Math.floor((score / 2.5) * 20), 11, 30);
  return null;
}

const ORD = ["th", "st", "nd", "rd"];
const nth = (n: number) => `${n}${ORD[n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? "th"}`;

export interface CeremonyIn {
  place: number;
  year: number;
  winner: string;
  winnerClub: string;
  club: string;
  parent: string;
  agent: string;
  mgr: string;
  mentor: string;
  handle: string;
  showy: string | null;
  /** How many of these evenings he has already sat through. */
  times: number;
  /** He has already had his night of being furious about it. */
  hadRow: boolean;
}

const AGAIN = [
  "The doorman at the Châtelet knows you now and asks after your knee.",
  "You have brought your own shoes this time, and a phone charger, and lower expectations.",
  "The seating plan has moved you two rows forward, which the agent is treating as a result.",
  "You recognise the canapés. They are the same canapés.",
  "This year there is a goody bag. It contains a candle, a phone case and a voucher for a watch you already own.",
  "The red carpet has a man on it whose whole job is to tell you where to look. You look there.",
  "Somebody two rows back has never been before and is filming the ceiling. You were him once.",
  "The taxi driver from the airport knew who you were and had a view on the voting, which he shared as far as the hotel.",
];
/** What there is to decide on a later visit: it is not the same two seats every year. */
const AGAIN_CHOICES: [string, string, string, string][] = [
  ["Sit near the front. You never know.", "", "Sit near the door. You do know.", " You are in a taxi before the orchestra has finished."],
  ["Learn the other nominees' names this year. All of them.", " You greet four of them correctly at the bar afterwards, which is four more than last time.", "Learn nothing. Nod at everybody.", " You nod at a waiter for some time before either of you realises."],
  ["Bring the whole family this year.", " Your table is the loudest in the room whatever is read out, and is asked, once, to be slightly less so.", "Go on your own. Early flight home.", " You are asleep on the plane before the winner has finished his third language."],
  ["Say yes to the red-carpet interview.", " Your answer about 'just being here' is subtitled in eleven countries.", "Walk past the cameras. Let the football speak.", " The football is not asked for a comment."],
];

/** A later visit to Paris: he knows the drill, and so does the reader. */
function ceremonyAgain(c: CeremonyIn, fx: Fx): Card {
  const Parent = c.parent.replace(/^y/, "Y");
  const result =
    c.place === 1
      ? `Your name. ${c.times > 0 ? "It does not get old; you had wondered whether it might. " : ""}${Parent} cries at the same point as the presenter. You thank ${c.mentor}, properly this time, and get the physio's name right. The best footballer on earth, ${c.year} edition.`
      : c.place <= 3
        ? `${nth(c.place)}, behind ${c.winner} of ${c.winnerClub}. You have got better at the applause; it now looks almost voluntary. ${c.agent} says the voting 'needs looking at', which is what he says about everything that isn't his.`
        : c.place <= 10
          ? `${nth(c.place)} this year. ${c.winner} of ${c.winnerClub} takes it home. You are in the montage for slightly longer than last time, and ${c.parent} has counted the seconds.`
          : `${nth(c.place)} of thirty. ${c.winner} of ${c.winnerClub} wins. You clap, eat the bread rolls and are back at the hotel in time for the highlights of a game you weren't in.`;
  const pair = AGAIN_CHOICES[(c.times - 1) % AGAIN_CHOICES.length] ?? AGAIN_CHOICES[0]!;
  return {
    id: "ballon",
    kind: "ceremony",
    stage: `Ballon d'Or · Paris ${c.year}`,
    title: c.times === 1 ? "Paris Again" : `Paris, Visit ${c.times + 1}`,
    body: `The thirty-man shortlist again: your ${nth(c.times + 1)} time in the room. ${AGAIN[(c.times - 1) % AGAIN.length] ?? ""} The envelope is the same size as ever.`,
    choices: [
      ch(pair[0], null, [`${result}${pair[1]}`, fx]),
      ch(pair[2], null, [`${result}${pair[3]}`, fx]),
    ],
    ...(c.times > 1 ? { v: `again${(c.times - 1) % AGAIN.length}` } : {}),
  };
}

export function ceremonyCards(c: CeremonyIn): Card[] {
  const Parent = c.parent.replace(/^y/, "Y");
  const fx: Fx =
    c.place === 1
      ? { ballon: true, media: 15, fans: 8, confidence: 12, morale: 10, legacy: 5, followers: 0.5 }
      : c.place <= 3
        ? { ballon: true, media: 8, confidence: -3, morale: -4, followers: 0.15 }
        : c.place <= 10
          ? { media: 5, confidence: 4, morale: 4, followers: 0.08 }
          : { media: 2, morale: 3 };
  if (c.times > 0) return [ceremonyAgain(c, fx)];
  const result =
    c.place === 1
      ? `The envelope takes eleven seconds to open; you counted. Then your name, pronounced almost correctly, and a noise from ${c.parent} that the microphones pick up from the fourth row. The ball is heavier than it looks. You thank ${c.mgr}, ${c.mentor} and a physio whose name you get wrong. You are, officially and for one year, the best footballer on earth. ${c.club}'s chairman has already asked whether it can go in the club shop window.`
      : c.place <= 3
        ? `${c.winner} of ${c.winnerClub} wins. You finish ${nth(c.place)}. There are four cameras on you and you applaud like a man who has been told there are four cameras on him. He thanks God, his mother and his barber, in that order. You had the better season. You are just saying.`
        : c.place <= 10
          ? `You finish ${nth(c.place)}. ${c.winner} of ${c.winnerClub} wins it. Your name is read out in the montage, between a Brazilian and a man you have marked twice and never caught. ${Parent} keeps the menu.`
          : `You finish ${nth(c.place)} of thirty, which ${c.agent} is already calling 'top thirty in the world' on the phone to someone. ${c.winner} of ${c.winnerClub} wins it. Nobody films your table. The bread rolls are excellent.`;
  const speech =
    c.place === 1
      ? "You take the speech out, look at it, and say something else entirely."
      : "The speech stays in your inside pocket, where a dry cleaner will find it in March.";
  const first: Card = {
    id: "ballon",
    kind: "ceremony",
    stage: `Ballon d'Or · Paris ${c.year}`,
    title: "The Envelope",
    body: `The Théâtre du Châtelet, Paris. You are on the thirty-man shortlist for the Ballon d'Or, a phrase ${c.parent} pronounces differently every time. The suit was ${c.agent}'s idea. The shoes are killing you. Somewhere in the building there is an envelope, and for the next two hours everyone will pretend not to be thinking about it.`,
    choices: [
      ch("Write a speech on the hotel notepaper. Just in case.", null, [`${result} ${speech}`, fx]),
      ch("No speech. That is how you jinx it.", null, [
        c.place === 1
          ? `${result} You had nothing prepared, and it shows, and it is the best speech of the night.`
          : `${result} No speech needed, as it turns out. You knew that. You definitely knew that.`,
        fx,
      ]),
      ch(`Give your plus-one to ${c.parent}, not the sponsor.`, null, [
        `${result} ${Parent} has spent the evening telling a World Cup winner about your under-nines.`,
        { ...fx, morale: (fx.morale ?? 0) + 4 },
      ]),
    ],
  };
  if ((c.place !== 2 && c.place !== 3) || c.hadRow) return [first];
  const robbed: Card = {
    id: "ballon_robbed",
    kind: "ceremony",
    stage: `Ballon d'Or · Paris ${c.year} · 1am`,
    title: "Robbed",
    body: `One in the morning in the hotel bar. ${c.winner} is upstairs with the trophy. You are downstairs with ${c.agent}, who has found a statistic proving you should have won, and a journalist who would very much like you to say so.`,
    choices: [
      ch("Say he deserved it. Shake his hand at breakfast.", null, [
        "You say he deserved it, twice, on camera, in the voice you once used to thank an aunt for socks. Everyone agrees you were very dignified. You go to bed and look at a ceiling rose until four.",
        { media: 6, trust: 3, legacy: 1, morale: -2 },
      ]),
      ch("Tell the journalist exactly what you think.", null, [
        `You tell him. All of it: the goals, the head-to-head, the voting system, a federation you could not find on a map. It runs under the headline FURIOUS. ${c.club}'s fans have it on a banner by the weekend: OUR BALLON D'OR. You will play the next six months like a man settling an argument.`,
        {
          fans: 8,
          media: -6,
          followers: 0.25,
          confidence: 6,
          flag: "robbed",
          post: `${c.handle}: 'Congratulations to the winner. Football is about opinions. Mine is correct.'`,
        },
      ]),
    ],
  };
  if (c.showy)
    robbed.choices.push({
      ...ch("Like a post at 3am saying you were robbed. Then unlike it.", null, [
        "It is liked for eleven minutes and screenshotted for ever. Your agent wakes to forty missed calls and, for once, returns them. Nobody at the club mentions it. Everybody at the club has seen it.",
        {
          fans: 5,
          media: -3,
          followers: 0.4,
          flag: "robbed",
          post: `${c.handle} liked: 'ROBBED. Absolute joke of an award.' (since unliked)`,
        },
      ]),
      tag: c.showy,
    });
  return [first, robbed];
}

/* --------------------------------------------------------------- epilogue */

const SHIRT: Record<Position, number> = { GK: 1, CB: 5, FB: 3, DM: 6, CM: 8, AM: 10, W: 7, ST: 9 };
const DAUGHTERS = ["Mia", "Ruby", "Isla", "Elsie"];
const WORDS = [
  "",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];
const seasonsText = (n: number) => `${WORDS[n] ?? n} season${n === 1 ? "" : "s"}`;

export interface EpilogueIn {
  /** Legacy title he retired with. */
  title: string;
  firstClub: string;
  /** Seasons at the first club, and whether he ever came back to finish there. */
  firstSeasons: number;
  /** The club he gave the most seasons to. */
  mainClub: string;
  mainSeasons: number;
  seasons: number;
  apps: number;
  goals: number;
  peak: number;
  majors: number;
  trophies: number;
  /** Good moments supporters still talk about. */
  famous: number;
  /** One of them at the first club, if there is one. */
  song: string | null;
  after: string | null;
}

const BIG_TITLES = [
  "World Beater",
  "One-Club Legend",
  "King of the North West",
  "One-Town Legend",
  "Local Hero",
];

export function epilogueKind(g: Game, e: EpilogueIn): Epilogue["kind"] {
  const f = g.people.family;
  // A family, not only a child already born: the epilogue is years away.
  if (f.kids.length > 0 || f.partner !== null || f.married !== null) return "kid";
  const small =
    e.seasons < 6 ||
    (e.peak < 70 && e.trophies === 0 && e.famous === 0 && g.maxFans < 75 && g.legacyPts < 3);
  if (small) return "forgotten";
  const big =
    BIG_TITLES.includes(e.title) ||
    g.maxFans >= 88 ||
    e.majors >= 1 ||
    g.legacyPts >= 6 ||
    e.famous >= 3;
  if (big) return e.mainSeasons >= 6 ? "stand" : "street";
  return "academy";
}

/** The last page: what was left behind, years after the boots went in the loft. */
export function buildEpilogue(g: Game, e: EpilogueIn, rng: Rng): Epilogue {
  const kind = epilogueKind(g, e);
  const f = g.people.family;
  const surname = g.player.name.trim().split(/\s+/).slice(-1)[0] ?? g.player.name;
  const pos = POS_NAME[g.player.position].toLowerCase();
  const num = SHIRT[g.player.position];
  const gk = g.player.position === "GK";
  const years =
    kind === "kid"
      ? f.kids.length
        ? rint(rng, 9, 14)
        : rint(rng, 18, 21)
      : kind === "forgotten"
        ? rint(rng, 12, 20)
        : rint(rng, 8, 15);
  const year = g.year + years;
  const age = g.age + years;
  const first = getClub(e.firstClub).name;
  const main = getClub(e.mainClub).name;
  let title: string;
  let paras: string[];
  let clubId = e.firstClub;

  if (kind === "kid") {
    const kid = f.kids[0] ?? pick(rng, ["Alfie", "Mia", "Leo", "Ruby", "Noah", "Isla"]);
    const girl = DAUGHTERS.includes(kid);
    const he = girl ? "she" : "he";
    const He = girl ? "She" : "He";
    const him = girl ? "her" : "him";
    const his = girl ? "her" : "his";
    const beside = f.partner
      ? `with ${f.partner}`
      : f.divorced
        ? "on your own, with a flask"
        : "with a flask and a programme";
    const here =
      e.firstSeasons <= 2
        ? `You left this place at ${16 + e.firstSeasons}, for a bigger club and a better car, and it was years before they forgave you. Evidently they have.`
        : `You played ${seasonsText(e.firstSeasons)} on that pitch and never once saw it from up here.`;
    title = "Same Name On The Back";
    paras = [
      `${year}. A wet Tuesday, a slow news day. ${first} announce a signing in four lines on the website: ${kid} ${surname}, seventeen, ${pos}. Your position. Your first club. The statement uses the word 'pathway' twice and does not mention you. It doesn't need to; the comments underneath do nothing else.`,
      `You told ${him} not to do it for you. ${He} said ${he} wasn't, which is word for word what you told ${f.parent} at sixteen. You weren't believed either.`,
      `${He} gets ${his} first minutes in a cup tie, in the rain, with the game already gone. You are in the main stand ${beside}, two rows behind ${f.parent}'s seat. ${here}`,
      `Then the far end starts up. It's the old song${e.song ? `, the one they made up after ${e.song}` : ", the one with your name in it"}, and for a moment you assume they are being kind to an old man in the directors' seats. They aren't. Same tune, same surname. It takes you a second to work out who it's for, and another to realise it is for both of you.`,
      `${He} looks up at the stand, once, exactly as ${he} has been told never to. You don't wave. You are busy with something in your eye. It is a famously dusty stand.`,
      `Then ${he} gives the ball away with ${his} first touch. Of course ${he} does. So did you.`,
    ];
  } else if (kind === "stand") {
    clubId = e.mainClub;
    title = `The ${surname} Stand`;
    const old = pick(rng, ["Railway End", "Popular Side", "Town End", "Main Stand"]);
    paras = [
      `${year}. ${main} have renamed the ${old}. There was a vote. You beat a local brewery and 'Standy McStandface' by a comfortable margin, and a former chairman by an uncomfortable one.`,
      `The unveiling is at half past eleven on a Saturday. There is a ribbon, a pair of ceremonial scissors that do not cut, and a mayor who calls you ${g.people.rival.name}. An old boy in the front row tells you, kindly, that you were never as good as the lad who played ${pos} before you. That is how you know it's real.`,
      e.trophies > 0
        ? "The lettering is four feet high. They have listed the trophies underneath in a smaller font, which is exactly how you would have wanted it and precisely what you asked them not to do."
        : "The lettering is four feet high. There is nothing underneath it; there were no trophies to list, as it happens. Just the name. They voted for it anyway.",
      `Afterwards, when everyone has gone to the bar, you climb to the back row and sit in it. ${seasonsText(e.mainSeasons).replace(/^./, (c) => c.toUpperCase())} out there on the grass and you never knew what you looked like from here. Small, mostly. Further away than it felt.`,
      `By next season nobody will say your name and mean you. They'll mean a place. 'Meet you in the ${surname}.' 'We're in the ${surname}, row K.' Round here that is what forever looks like. You turn into a direction.`,
    ];
  } else if (kind === "street") {
    clubId = e.mainClub;
    title = `${surname} Close`;
    paras = [
      `${year}. The council has named a street after you. It was going to be an Avenue; the budget made it a Close. Eleven houses and a turning circle, near the garages where you first kicked a ball against a door until somebody's dad came out.`,
      `The ceremony is attended by a councillor, a photographer from the free paper, ${f.parent}'s old neighbour and a dog. The councillor reads your career out from a sheet and gets ${main} right and the goals wrong. You don't correct him. ${e.majors > 0 ? "The medals are in a drawer anyway." : "It's a nice round number, the one he's picked."}`,
      "The sign went up slightly crooked and the man who put it up says it will settle. It won't. You find you like it better that way.",
      "A boy of about nine is kicking a ball against the wall under it. He has no idea whose name that is. He strikes it well, though: laces, head over it, no fuss.",
      "You stand and watch until his mum looks out of the window. Then you go, before anyone has to explain you.",
    ];
  } else if (kind === "academy") {
    clubId = e.mainClub;
    title = `Number ${num}`;
    const yours =
      e.after === "coach"
        ? ", one of yours, from the cold mornings and the cones"
        : g.flags["foundation"]
          ? ", off the pitch you bought back for them"
          : "";
    paras = [
      `${year}. ${main} give a debut to a seventeen-year-old ${pos} from the academy${yours}. Nobody outside the ground notices. It is that sort of Tuesday.`,
      `He was offered 34, as is traditional. He asked for ${num}. It had never been retired; nobody retires shirts at ${main}, they just go quiet about them. The kit man, who is older than the main stand, looked at him for a while, and then went and found one.`,
      `Asked why on local radio, the lad says his dad used to go on about someone who wore it. He gets your name slightly wrong. ${e.after === "pundit" ? "You are in the studio next door, and you" : "You hear it in the car, and you"} don't correct him.`,
      `${gk ? "He keeps a clean sheet in his fourth game and taps the number on his chest." : "He scores in his fourth game and points at the number on his back."} He thinks he invented that. You text the club secretary, the only person there whose number you still have: 'Tell him to keep his shape.' She sends back a thumbs-up, which is as close as ${main} gets to a statue.`,
      "It turns out you don't need a son to leave something behind. A shirt will do, if somebody asks for it.",
    ];
  } else {
    title = "On This Day";
    const line = gk
      ? "a save nobody else remembers"
      : e.goals > 0
        ? "a goal nobody else remembers"
        : "a tackle nobody else remembers";
    // A face that is on television every weekend is not a face nobody can place.
    const known = e.after === "pundit";
    paras = [
      known
        ? `${year}. You are ${age}. A man at a petrol station looks at you over the pasties for slightly too long and says, 'You're him off the telly.' You say yes. He asks whether you ever played at all yourself. You say a bit. He nods, satisfied, and pays for his diesel.`
        : `${year}. You are ${age}. A man at a petrol station looks at you over the pasties for slightly too long and says, 'Did you used to be someone?' You say no. He nods, relieved, and pays for his diesel.`,
      `There is no stand. There is no street. ${first}'s website lists you under Former Players, between a goalkeeper from the fifties and a man with a similar name who was better.`,
      `Your career was ${e.apps} game${e.apps === 1 ? "" : "s"}${gk || e.goals === 0 ? "" : ` and ${e.goals} goal${e.goals === 1 ? "" : "s"}`}. It fits on one row of a spreadsheet kept by a retired geography teacher, who has every figure right and who once wrote to you to check a substitute appearance. You wrote back. It is the only fan mail you kept.`,
      `And then, one wet Saturday, in the programme at ${first}, in the On This Day column, in eight-point type: your name, and ${line}. Spelled correctly.`,
      "You buy two copies. One for the drawer. One, you tell the woman on the stall, for a friend.",
    ];
  }
  return { kind, year, age, title, paras, clubId };
}

export const feeText = (fee: number | null) => (fee ? ` of ${money(fee)}` : "");
