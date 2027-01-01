import { card } from "./more/build";
import type { CardDef } from "./types";

/** The draw that comes before a cup tie: which tie it belongs to, by the tie's id. */
export const CUP_DRAWS: Record<string, CardDef> = {
  cup_giant: card(
    "cupdraw_giant",
    "The Draw",
    "The draw is on the television in the canteen, with the sound up. {club} are ball number [41|52|37]. A former player in a good coat rummages in the bowl for longer than seems necessary and pulls out {giant}. At home. The canteen makes a noise you have not heard it make before.",
    [
      [
        "Ring {parent}. There will be a question about tickets.",
        "{Parent} wants eleven. You have been allocated four. It is the hardest negotiation of your career so far, and you lose it.",
        { morale: 5, fans: 2 },
      ],
      [
        "Say it's just another game. Mean it.",
        "You say it to the local paper with a straight face, and are in the gym at seven the next morning, which is not what anybody does for just another game.",
        { confidence: 4, trust: 3 },
      ],
      [
        "Tell the lads you fancy it. Loudly.",
        "It goes round the dressing room and then, somehow, into their manager's press conference. He says he has 'heard the noises'. The lads think this is tremendous.",
        { confidence: 5, media: 5, fans: 3 },
      ],
    ],
  ),
  cup_banana: card(
    "cupdraw_minnow",
    "The Draw",
    "The draw is made on a Monday night. {club} get {minnow}, away: ball number [58|61|49], a ground with one stand and a clubhouse that does a carvery. The television people ring within the hour. They are not coming to watch you win.",
    [
      [
        "Watch their last three games. All of them.",
        "It takes an evening and a great deal of patience. Their left-back cannot turn. You write this down and underline it.",
        { trust: 4, confidence: 3 },
      ],
      [
        "Laugh. Then stop laughing.",
        "You laugh, and then {mgr} reads out the list of clubs your size who have lost there. It is a long list. He reads all of it.",
        { morale: 3, trust: 2 },
      ],
      [
        "Send their captain a message wishing them a good day out.",
        "He replies with a photograph of their pitch, which has a tractor on it. The local paper prints both messages. It is all very friendly, for now.",
        { fans: 2, media: 3 },
      ],
    ],
  ),
};

/** Winning the tie on the left puts the club in the draw on the right. */
export const CUP_NEXT: Record<string, string> = { cup_giant: "cupdraw_r2" };

/** The giant-killing run: a small club that wins its tie is in the next draw, and the one after. */
export const CUP_FOLLOW: CardDef[] = [
  card(
    "cupdraw_r2",
    "Ball Number Nine",
    "{club} are in the next round, which means {club} are in the next draw, and this time the whole canteen watches it standing up. Ball number [9|14|22] comes out second: {giant2}, away. Their ground holds more people than your town does.",
    [
      [
        "Ask the club for the good coach. The one with tables.",
        "The chairman agrees before you have finished the sentence. There are tables, and a toilet that works, and somebody has brought a quiz.",
        { morale: 6, then: "cupr_r2" },
      ],
      [
        "Go down a day early and walk the pitch.",
        "It is enormous, flat and slightly damp, like a very expensive snooker table. You stand in the centre circle until a man with a fork asks you to move.",
        { confidence: 5, trust: 2, then: "cupr_r2" },
      ],
      [
        "Sort the family out with tickets, at face value.",
        "Nineteen relatives, four of whom you have never met. {Parent} has made a banner. You have asked not to see it before the day.",
        { fans: 3, morale: 3, then: "cupr_r2" },
      ],
    ],
  ),
  card(
    "cupr_r2",
    "Away At The Big Ground",
    "{giant2}, away, in the cup. Six thousand have come with {club} and been put in one corner, where they are making the noise of sixty. An hour gone and it is 0-0, which was in nobody's plan, least of all theirs.",
    [
      [
        "Stay in your shape. Wait for the one chance.",
        "The one chance comes with eight minutes left, from a corner nobody defends properly, and {club} win 1-0. The corner of the ground does not go home for some time.",
        {
          fans: 14,
          media: 12,
          trust: 6,
          form: 8,
          cup: 1,
          rating: 0.1,
          memory: "Knocked {giant2} out of the cup, away, with six thousand in one corner.",
          then: "cupdraw_qf",
        },
        {
          c: { cat: "ment", diff: -2, bonus: { Professional: 8, Leader: 8, Engine: 6 } },
          l: [
            "The one chance never comes. Theirs does, twice, late on, and {club} lose 2-0. Their supporters applaud you off. The six thousand sing all the way to the motorway.",
            { fans: 6, form: -2, morale: 2 },
          ],
        },
      ],
      [
        "Go at them. They have no idea what you are.",
        "They don't. With ten minutes left you {goal}, and {club} win 1-0. Their manager shakes every hand in your dressing room, which takes him a while and costs him a good deal.",
        {
          fans: 16,
          media: 16,
          form: 10,
          star: 1,
          cup: 1,
          confidence: 6,
          memory: "Knocked {giant2} out of the cup on their own ground.",
          then: "cupdraw_qf",
        },
        {
          c: { cat: "ovr", diff: -6, bonus: { Maverick: 8, Showman: 6, Technician: 6 } },
          l: [
            "They work it out in about ten minutes. {club} lose 3-0, and the six thousand sing through all three. You are asked for your shirt by a boy in theirs.",
            { fans: 4, form: -4, confidence: -3 },
          ],
        },
      ],
    ],
  ),
  card(
    "cupdraw_qf",
    "The Last Eight",
    "The quarter-final draw is made live at half past seven, and the chairman has put a screen up in the social club. There are eight balls left and seven of them are famous. {club} come out first: at home, to {giant3}, on a Sunday lunchtime, on television.",
    [
      [
        "Help carry the temporary seats in.",
        "The stand has been borrowed from a golf tournament and arrives on four lorries. You carry seats for an afternoon with the groundsman, who says it is the first time a footballer has been any use to him.",
        { fans: 6, fitness: -2, then: "cupr_qf" },
      ],
      [
        "Do every interview that's asked for. The club needs the money.",
        "There are eleven. In the ninth you are asked what your day job is, by a man who has not been told you are a full-time professional. You say 'this', politely.",
        { media: 8, moneyW: 2, then: "cupr_qf" },
      ],
      [
        "Turn the phone off for a week.",
        "You turn it off on the Monday. {Parent} drives over on the Wednesday to check you are alive, sees that you are, and stays for tea.",
        { confidence: 6, morale: 3, then: "cupr_qf" },
      ],
    ],
  ),
  card(
    "cupr_qf",
    "The Quarter-Final",
    "{giant3}, at home, in the quarter-final. There are television gantries where the tea hut was and a borrowed stand behind one goal. It is 0-0 at half-time, and they have just sent on the expensive one.",
    [
      [
        "Tell the dressing room it's there to be won. It is.",
        "It is. On seventy minutes you {goal}, and {club} win 1-0. The pitch invasion is led by a man of about eighty, at a walk. {club} are in the semi-final, and the town has run out of bunting.",
        {
          fans: 18,
          media: 18,
          trust: 8,
          form: 10,
          star: 1,
          cup: 2,
          rating: 0.15,
          moneyW: 6,
          legacy: 2,
          flag: "giantkiller",
          memory: "Took {club} to a cup semi-final by beating {giant3}.",
        },
        {
          c: { cat: "ovr", diff: -4, bonus: { Leader: 10, Professional: 6, Showman: 6 } },
          l: [
            "It is, but not by {club}. The expensive one does one expensive thing and {club} lose 1-0. Nobody leaves for twenty minutes. The chairman has had the gate receipts counted twice, to be sure.",
            { fans: 10, media: 6, moneyW: 3, legacy: 1 },
          ],
        },
      ],
      [
        "Sit in. Take them to penalties and trust your luck.",
        "It never gets that far. Seven minutes from time a clearance drops in their half, their goalkeeper comes for it and should not have, and {club} win 1-0. Nobody is sure who touched it last. Six people claim it.",
        {
          fans: 16,
          media: 16,
          trust: 8,
          form: 8,
          cup: 2,
          rating: 0.1,
          moneyW: 6,
          legacy: 2,
          flag: "giantkiller",
          memory: "Took {club} to a cup semi-final by beating {giant3}.",
        },
        {
          c: { cat: "ment", diff: -6, bonus: { Professional: 8, Engine: 6, Quiet: 6 } },
          l: [
            "It nearly does. They get the goal in the eighty-eighth minute, {club} lose 1-0, and their manager says in the tunnel that he has never been so glad to hear a whistle.",
            { fans: 10, media: 6, moneyW: 3, legacy: 1 },
          ],
        },
      ],
    ],
  ),
];

/** The main cup final: the cup is only ever won here, with him on the pitch. */
export function cupFinal(cup: string): CardDef {
  return card(
    "cup_final",
    `The ${cup} Final`,
    `The ${cup} final. The suit didn't fit, the pitch is the size of a county and your whole street is in one block behind the goal. Seventy-five minutes gone, level, and both sides have started playing not to be the one who is blamed. Then the ball breaks loose in the middle and everybody looks at everybody else.`,
    [
      [
        "Go and win it. This is what the day is for.",
        `You do. With nine minutes left you {goal}, and {club} win 1-0. The cup is heavier than it looks and you aren't giving it to anybody for at least an hour.`,
        {
          trophy: true,
          star: 1,
          fans: 12,
          media: 8,
          form: 8,
          confidence: 8,
          morale: 8,
          memory: `Won the ${cup} with {club}.`,
        },
        {
          c: { cat: "ovr", diff: -2, bonus: { Leader: 8, Showman: 6, Maverick: 6 } },
          l: [
            `You go and win it, and for a moment it is on. Then it is the other way, three against two, and {club} lose 1-0. You collect the other medal and take it off before the steps are finished.`,
            { fans: 2, form: -3, morale: -5, confidence: -3 },
          ],
        },
      ],
      [
        "Keep your shape. Finals are lost, not won.",
        `It is lost, in the eighty-eighth minute, by their full-back, who will think about it for the rest of his life. {club} win 1-0. {mgr} tells the television it was patience, and is believed.`,
        {
          trophy: true,
          trust: 6,
          fans: 10,
          media: 6,
          confidence: 6,
          morale: 8,
          memory: `Won the ${cup} with {club}.`,
        },
        {
          c: { cat: "ment", diff: -1, bonus: { Professional: 8, Quiet: 6, Engine: 6 } },
          l: [
            `It is lost, in the eighty-eighth minute, by {club}, from a corner nobody picked up. They lose 1-0. You stay out and watch the other lot go up the steps, because that's what you do.`,
            { fans: 2, morale: -5, trust: 1 },
          ],
        },
      ],
    ],
  );
}

/** The league cup final: dealt only in a season the club gets there. */
export function leagueCupFinal(cup: string): CardDef {
  return card(
    "lcup_final",
    `The ${cup} Final`,
    `The ${cup} final, and the other half of the ground is a colour you have never liked. Eighty minutes gone and no goals. {mgr} is pointing at you and then at the pitch, which is either an instruction or a complaint.`,
    [
      [
        "Take the game by the scruff. Somebody has to.",
        `Somebody does, and it is you. Six minutes from time you {goal}, and {club} win 1-0. The cup has ribbons in the club colours and a lid nobody can find afterwards.`,
        {
          lcup: true,
          star: 1,
          fans: 12,
          media: 8,
          form: 8,
          confidence: 8,
          morale: 8,
          memory: `Won the ${cup} with {club}.`,
        },
        {
          c: { cat: "ovr", diff: -2, bonus: { Leader: 8, Showman: 6, Maverick: 6 } },
          l: [
            `You go looking for it and leave a gap behind you the size of a bus. They find the gap. {club} lose 1-0, and the runners-up medal goes in a coat pocket, where it will stay.`,
            { fans: 2, form: -3, morale: -5, confidence: -3 },
          ],
        },
      ],
      [
        "Sit tight and wait for the one mistake.",
        `The mistake comes in the eighty-ninth minute, and it is theirs: a back-pass with nothing on it. {club} win 1-0. {mgr} says afterwards that it was the plan, and nobody has the heart to argue.`,
        {
          lcup: true,
          trust: 6,
          fans: 10,
          media: 6,
          confidence: 6,
          morale: 8,
          memory: `Won the ${cup} with {club}.`,
        },
        {
          c: { cat: "ment", diff: -1, bonus: { Professional: 8, Quiet: 6, Engine: 6 } },
          l: [
            `The mistake comes in the eighty-ninth minute, and it is {club}'s. They lose 1-0. You applaud the other lot up the steps, which takes longer than the goal did.`,
            { fans: 2, morale: -5, trust: 1 },
          ],
        },
      ],
    ],
  );
}
