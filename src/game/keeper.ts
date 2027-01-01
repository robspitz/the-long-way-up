import { clamp, myClub, overall } from "./core";
import type { CardDef, Game } from "./types";
import { MORE_GK_MOMENTS } from "./more/moments";

/**
 * Goalkeepers live a different life. Stories written for outfield players are retold here
 * from between the posts; anything not listed reads the same for everybody.
 */

/** A penalty is saved about one time in four or five, whoever is in goal. */
export function penSave(g: Game, plus = 0): number {
  const t = g.player.trait;
  const edge = clamp((overall(g) - myClub(g).league.base) / 150, -0.04, 0.05);
  return clamp(
    0.22 +
      (t === "Penalty Specialist" ? 0.09 : t === "Shot-Stopper" ? 0.04 : 0) +
      (g.player.personality === "Professional" ? 0.02 : 0) +
      edge +
      plus,
    0.12,
    0.42,
  );
}
/** A shoot-out is five goes at it, so a keeper is the hero about half the time. */
export const shootoutSave = (g: Game, plus = 0) => clamp(0.3 + penSave(g) + plus, 0.3, 0.72);

/** Outfield stories that make no sense in gloves and have no keeper's version. */
export const GK_SKIP = ["sub10", "new_shirt_b", "pen90", "one_on_one"];

type Retelling = Partial<Pick<CardDef, "title" | "body" | "choices">>;

/** Small outfield habits of speech, put into gloves wherever they turn up. */
const GK_WORDS: [RegExp, string][] = [
  [/\bBoot Deal\b/g, "Glove Deal"],
  [/\bboot deal\b/g, "glove deal"],
  [/wear their boots/g, "wear their gloves"],
  [/Boots are boots/g, "Gloves are gloves"],
  [/Your boots are four years old/g, "Your gloves are four years old"],
  [/got him boots, a car/g, "got him gloves with his initials on, a car"],
  [/nutmeg a seven-year-old/g, "save a seven-year-old's penalty"],
  [
    /The number 10 shirt and the penalties\./g,
    "The number 1 shirt and a say in who plays in front of you.",
  ],
  [
    /who had both, has stopped passing to you in training/g,
    "who liked the old back four, has stopped passing back to you in training",
  ],
  [/Not for the goals/g, "Not for the saves"],
  [/Send boots for the trophy cabinet/g, "Send gloves for the trophy cabinet"],
  [/The boots go in the cabinet/g, "The gloves go in the cabinet"],
  [/Turn up with boots and/g, "Turn up with gloves and"],
  [/inside your boot, where/g, "inside your glove, where"],
  [
    /You are replaced on the hour and spend the rest of the match under a towel\./g,
    "You spend ninety minutes punching things you should have caught, and the evening under a towel.",
  ],
  [
    /A shot from forty yards with three better options\./g,
    "A dribble out of your own area with three better options.",
  ],
  [/has left your boots exactly as they were/g, "has left your gloves exactly as they were"],
];
export function gkWords(text: string): string {
  let t = text;
  for (const [re, to] of GK_WORDS) t = t.replace(re, to);
  return t;
}

/** Tournament football, from the only position that never gets brought on to change a game. */
export const GK_TOURNAMENT: Record<string, Retelling> = {
  t_bench: {
    title: "[Number Two|A Word From The Coach|Bib Duty]",
    body: "The coach of {nation} has taken you aside at breakfast. The other keeper starts the biggest game of the {tournament}. He says it is 'a feeling'. [He does not meet your eye.|He has brought a diagram, of a goal.|He says it three times.] Nobody brings a goalkeeper on to change a game. You will be watching this one in a bib.",
    choices: [
      {
        label: "Take it well. Warm him up properly.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 12, Quiet: 6, Leader: 4 } },
        win: [
          "You hit crosses at him for forty minutes and tell him which way their penalty taker goes. He goes that way, in the eighty-first minute, and saves it. He points at you on the bench. The coach starts you in the next one and says nothing; neither do you.",
          { won: 1, media: 8, morale: 8, grow: "ment" },
        ],
        lose: [
          "You take it well, visibly, for the cameras. {nation} scrape through without you, and the other keeper is man of the match. You clap. It is the hardest thing you do all summer.",
          { morale: -6, media: -3 },
        ],
      },
      {
        label: "Tell him, politely, that he's wrong.",
        only: ["Maverick", "Showman", "Leader", "Sweeper Keeper", "Shot-Stopper"],
        check: { cat: "ment", diff: -2 },
        win: [
          "He listens, to everyone's surprise including his own, and starts you. You make two saves you had no right to and are too tired to gloat.",
          { won: 1, media: 10, fans: 6, morale: 6 },
        ],
        lose: [
          "It is in the papers by lunchtime. You watch the whole match in a bib, next to the third-choice keeper, who has opinions on everything, most of them about you.",
          { media: -8, morale: -8 },
        ],
      },
    ],
  },
  t_extra: {
    body: "Knockout game at the {tournament}, level after ninety minutes. [The outfield players' calves have filed for separation.|Half the team is lying down having their legs shaken.|The physio is handing out bananas like a man at a marathon.] Thirty minutes more, and they are all too tired to defend. Everything that happens now happens in front of you.",
    choices: [
      {
        label: "Stay switched on. It only takes one.",
        check: { cat: "ment", diff: 3, bonus: { "Shot-Stopper": 12, Professional: 6, Quiet: 6 } },
        win: [
          "In the 113th minute their substitute, the only man on the pitch who can still run, is through. You have had nothing to do for half an hour, and you are there anyway, with a boot and then a hand. {nation} break and score. You are carried off, technically, as a casualty.",
          { won: 1, media: 10, fans: 8, fitness: -3 },
        ],
        lose: [
          "Half an hour with nothing to do, and then one thing. You see it late. You watch the celebrations from a seated position on your six-yard line.",
          { morale: -8, fitness: -5 },
        ],
      },
      {
        label: "Slow it down. Take a week over every goal kick.",
        check: {
          cat: "tech",
          diff: 2,
          bonus: { "Sweeper Keeper": 10, "Cross Claimer": 8, Quiet: 4 },
        },
        win: [
          "You catch everything and then lie on it. You are booked for it, cheerfully. They chase, they tire, and in the last minute they leave a gap you could drive a team bus through. {nation} go through.",
          { won: 1, media: 8, morale: 8, grow: "tech" },
        ],
        lose: [
          "You slow it down so thoroughly that it stops. It goes to penalties, and {nation} lose the way they usually do, which this time includes you.",
          { morale: -8, media: -3 },
        ],
      },
    ],
  },
  t_semi: {
    choices: [
      {
        label: "Organise. Shout until the back four can hear nothing else.",
        check: { cat: "ment", bonus: { "Cross Claimer": 12, Leader: 10, Professional: 6 } },
        win: [
          "You talk for ninety minutes. In the 88th their best player, who hasn't had a clear sight of goal all night, tries one from an angle out of sheer boredom. You catch it and throw it forty yards, and that's the goal. That's the game.",
          { won: 1, media: 12, fans: 10, morale: 10, grow: "ment" },
        ],
        lose: [
          "You shout yourself hoarse. They find the one gap you weren't shouting about.",
          { fitness: -4, morale: -6 },
        ],
      },
      {
        label: "Wait for the one save. Then make it.",
        check: { cat: "tech", bonus: { "Shot-Stopper": 12, "Penalty Specialist": 6, Quiet: 5 } },
        win: [
          "One moment arrives, in the 71st minute: point-blank, going in. You were ready. The save is being painted on the side of a pub by Tuesday.",
          { won: 1.2, media: 20, fans: 12, morale: 14 },
        ],
        lose: [
          "The one moment arrives. You get a hand to it, and a hand is not enough. That hand has its own Wikipedia entry now.",
          { media: -8, morale: -10 },
        ],
      },
    ],
  },
};

export const GK_OVERRIDES: Record<string, Retelling> = {
  debut: {
    body: "Your first start in goal for {club}. [The gloves are new and squeak.|The kit man has given you last year's shirt with somebody else's sweat patches.|The programme has you down as an outfield player.] The back four are all older than you and have not yet decided whether to listen.",
    choices: [
      {
        label: "Take the first cross cleanly. Everything follows from that.",
        check: { cat: "tech", diff: 4, bonus: { "Cross Claimer": 12, Professional: 6, Quiet: 6 } },
        win: [
          "Fourth minute, a corner, bodies everywhere. You come, you shout a name that isn't anybody's, and you catch it above three heads. The centre-half pats you on the backside, which is how centre-halves say welcome.",
          { trust: 10, fans: 8, form: 8 },
        ],
        lose: [
          "You come for the first cross and arrive after it has gone. It is headed against the bar. The centre-half suggests, in two words, that you stay where you are in future.",
          { trust: -6, fans: -4, form: -8 },
        ],
      },
      {
        label: "Command the box. Shout at men twice your age.",
        check: { cat: "ment", diff: 1, bonus: { "Cross Claimer": 10, Showman: 8, Maverick: 4 } },
        win: [
          "By the half hour the back four are moving when you tell them to. A clean sheet on debut, and the captain says 'he's got a mouth on him' with approval.",
          { trust: 12, fans: 10, form: 10, star: 1 },
        ],
        lose: [
          "You shout 'keeper's' for a ball that was never yours. Their striker thanks you for the room. One-nil.",
          { fans: -5, form: -6, trust: -4 },
        ],
      },
      {
        label: "Face the penalty. Of course there's a penalty.",
        check: { cat: "phys", p: (g) => penSave(g) },
        win: [
          "Twenty minutes into your first game, a penalty. You go the right way and it hits you somewhere soft. The stadium announcer gets your name wrong, joyfully, at great volume.",
          { fans: 18, form: 14, media: 8, trust: 8, star: 1 },
        ],
        lose: [
          "You guess right and it goes in anyway, off your glove and the post. {mgr} says there was nothing you could have done. He says it twice, which is how you know.",
          { form: -3, confidence: -2 },
        ],
      },
    ],
  },
  new_shirt: {
    body: "Your first game in goal for {club}. [The home end behind you is working out what to think of you.|The last keeper was here nine years and they liked him.|Your new centre-halves still call you by your old club's name.] You've done this before, at {old}. It doesn't feel like it.",
    choices: [
      {
        label: "Catch everything. Nothing flash.",
        check: { cat: "tech", diff: 4, bonus: { Professional: 8, Quiet: 6, "Cross Claimer": 8 } },
        win: [
          "Six catches, two punches, no dramas. By half-time the man behind your goal has stopped asking who you are and started telling people.",
          { trust: 8, fans: 6, form: 6 },
        ],
        lose: [
          "You spill the first shot you face, straight back to the man who hit it. He is too surprised to score. The home end is not reassured.",
          { fans: -4, form: -5 },
        ],
      },
      {
        label: "Give them a save to remember you by.",
        check: { cat: "phys", diff: -2, bonus: { "Shot-Stopper": 12, Showman: 8, Maverick: 4 } },
        win: [
          "Top corner, all the way, and then your left hand from nowhere. The home end sings the old keeper's song at you by mistake and decides to keep it.",
          { fans: 14, form: 10, media: 6, star: 1 },
        ],
        lose: [
          "You dive spectacularly for one that was going two yards wide. The photographers love it. The centre-half asks whether that was for his benefit.",
          { fans: -3, form: -5, trust: -3 },
        ],
      },
      {
        label: "Find the centre-halves beforehand. Agree who says what.",
        only: ["Leader", "Professional", "Sweeper Keeper"],
        win: [
          "'Keeper's' means yours. 'Away' means theirs. It takes four minutes to agree and saves about a goal a month.",
          { trust: 12, form: 6 },
        ],
      },
    ],
  },
  new_shirt_c: {
    body: "Your first game for {club} is away from home, which nobody mentioned when you signed. [You don't know where to sit on the coach.|The card school has let you in, and is taking your money.|You are rooming with {mate}, who snores in a regional accent.] You will spend the second half in front of the home end, who have already looked you up.",
    choices: [
      {
        label: "Applaud the travelling fans before kick-off.",
        check: { cat: "ment", diff: 4, bonus: { Showman: 10, Leader: 6, "Cross Claimer": 4 } },
        win: [
          "They sing your name back at you, to a tune that needs work. You play like you've been here for years: a point, a clean sheet and a hand on the shoulder from {mgr}.",
          { fans: 12, form: 7, morale: 5, star: 1 },
        ],
        lose: [
          "You applaud. They are still finding their seats. Then you let one through your legs, and now they know exactly who you are.",
          { fans: -6, form: -6 },
        ],
      },
      {
        label: "Ignore the home end. All ninety minutes of it.",
        check: { cat: "ment", diff: 2, bonus: { Quiet: 10, Professional: 8 } },
        win: [
          "They have a song about your haircut and a second about your mother. You take every goal kick at the same unhurried pace. They run out of material by the hour.",
          { trust: 9, form: 7, confidence: 4 },
        ],
        lose: [
          "You ignore them successfully until a coin lands by your boot. You pick it up and show the referee, who adds on two minutes and books you for the delay.",
          { form: -5, trust: -3 },
        ],
      },
      {
        label: "Give them something back.",
        only: ["Maverick", "Showman"],
        check: { cat: "ment", diff: -2 },
        win: [
          "You cup an ear after every save. There are a lot of saves. By the end a few of them are applauding, the way you'd applaud a good villain.",
          { fans: 12, media: 8, form: 10, star: 1 },
        ],
        lose: [
          "You cup an ear. They score in the eighty-ninth minute and eleven thousand people cup one back.",
          { fans: -4, media: 4, form: -6 },
        ],
      },
    ],
  },
  back_again: {
    choices: [
      {
        label: "Play as if you never went.",
        check: { cat: "ovr", diff: 2, bonus: { Professional: 8, Quiet: 6 } },
        win: [
          "Ten minutes in, it is as though no time has passed, except that you are better at it. The song from behind the goal comes back in the second half, word for word.",
          { fans: 14, form: 8, trust: 6, morale: 6 },
        ],
        lose: [
          "You go looking for the keeper they remember. He isn't there; he was younger and came off his line quicker. A kind round of applause, which is worse.",
          { fans: -4, form: -6, confidence: -4 },
        ],
      },
      {
        label: "Give them a reason to forgive you.",
        check: { cat: "phys", diff: -1, bonus: { "Shot-Stopper": 10, Showman: 8 } },
        win: [
          "A one-on-one in front of the end that sang the unkind song the day you left. You stay up, stay big and smother it. All is forgiven by full time. Most of it, anyway.",
          { fans: 18, form: 10, media: 6, star: 1 },
        ],
        lose: [
          "You try too hard, which they can smell. You come for a cross on the edge of the area and get nowhere near. Someone shouts that you should have stayed away. It's your uncle.",
          { fans: -6, form: -6 },
        ],
      },
      {
        label: "Find the supporters' bar afterwards and buy a round.",
        only: ["Leader", "Maverick", "Showman", "Cross Claimer"],
        win: [
          "It costs a fortune and settles everything. By ten o'clock a man who called you a traitor on the internet is showing you photographs of his dog.",
          { fans: 12, morale: 8, moneyW: -1 },
        ],
      },
    ],
  },
  derby: {
    choices: [
      {
        label: "Play it cool. It's just another game.",
        check: { cat: "ment", bonus: { Professional: 10, Quiet: 8 } },
        win: [
          "You play as though it is a Tuesday in pre-season. Two catches, one tip over, a quiet eight out of ten. {club} win and you are home before the pubs turn.",
          { form: 8, trust: 8, fans: 5, rating: 0.08, star: 1 },
        ],
        lose: [
          "It was not just another game. The first shot went through you at some speed. The local paper gives you a five and calls it generous.",
          { form: -8, fans: -5, trust: -3 },
        ],
      },
      {
        label: "Come for everything. Let their striker know you're there.",
        check: { cat: "phys", bonus: { "Cross Claimer": 12, "Shot-Stopper": 4, Leader: 6 } },
        win: [
          "First corner: you come through two of theirs and one of yours and catch it with a noise like a slammed door. Their striker spends the rest of the game looking over his shoulder.",
          { fans: 12, form: 8, trust: 4, grow: "phys" },
        ],
        lose: [
          "You come for the first corner and collect their striker instead. The referee, a man with no feel for occasion, points to the spot.",
          { fans: -6, trust: -8, form: -10 },
        ],
      },
      {
        label: "Wind up the away end behind your goal. Then back it up.",
        only: ["Showman", "Maverick"],
        check: { cat: "phys", diff: -2, bonus: { Showman: 6 } },
        win: [
          "You take every goal kick in front of them as slowly as the law allows, then make the save of the game at their end and hold the pose. Somewhere, a banner is being commissioned.",
          { fans: 15, media: 10, form: 10, star: 1 },
        ],
        lose: [
          "You wave at the away end. They are still singing about it at full time, three-nil up, and you've picked the ball out of the net in front of them every time.",
          { fans: -8, media: 6, form: -8, morale: -6 },
        ],
      },
    ],
  },
  cup_giant: {
    choices: [
      {
        label: "Treat it like a cup final. Stop everything.",
        check: { cat: "phys", bonus: { "Shot-Stopper": 10, Professional: 6, Leader: 6 } },
        win: [
          "They have twenty-three shots. You save the nine that matter, one of them with your face. {club} win 1-0 and a pundit calls it 'the magic of the cup' as if he'd just thought of it.",
          { fans: 14, media: 12, form: 10, cup: 1, trust: 6, rating: 0.1, star: 1 },
        ],
        lose: [
          "You stop a great deal, and they score four anyway. Their fans applaud you off, which is somehow worse.",
          { form: -3, fitness: -3, fans: 3 },
        ],
      },
      {
        label: "Come out and sweep. They'll never expect it at this level.",
        check: { cat: "tech", diff: -4, bonus: { "Sweeper Keeper": 12, Maverick: 8, Showman: 6 } },
        win: [
          "Their forty-million-pound striker is put through three times and three times finds you already there, thirty yards out, passing it calmly to the left-back. It is replayed nineteen times before the adverts.",
          { media: 18, fans: 12, form: 12, star: 1, cup: 1, grow: "tech" },
        ],
        lose: [
          "You come out to sweep and meet their striker somewhere near the centre circle. He goes round you and walks it in. {mgr} asks, quite calmly, what that was.",
          { trust: -8, form: -6, media: 3 },
        ],
      },
      {
        label: "Enjoy the day. Swap gloves with someone famous.",
        win: [
          "You lose 3-0 and get an international's gloves out of it. They don't fit and you will never wash them.",
          { morale: 8, fans: -3, trust: -3 },
        ],
      },
    ],
  },
  fa_qualifier: {
    choices: [
      {
        label: "Keep them out. Whatever it takes.",
        check: { cat: "phys", bonus: { "Shot-Stopper": 10, Leader: 6, Professional: 6 } },
        win: [
          "You save one with your feet, one with your shoulder and one with a part of you that will need ice. {club} win 2-1 and on Monday night you watch the draw on a phone propped against a ketchup bottle. {giant}, away.",
          { fans: 14, media: 10, form: 10, cup: 1, trust: 6, rating: 0.1 },
        ],
        lose: [
          "You keep them out for eighty-eight minutes, and it finishes 0-1 to a deflection off somebody's shin. The chairman takes his tie off very slowly.",
          { form: -3, fitness: -4, fans: 3 },
        ],
      },
      {
        label: "Go looking for the save that gets you on the telly.",
        check: { cat: "phys", diff: -3, bonus: { "Shot-Stopper": 10, Maverick: 8, Showman: 6 } },
        win: [
          "A full-length tip onto the bar in the last minute, and for one evening you are a clip on the national highlights, described as 'the part-time goalkeeper'. Your boss lets you start late on Monday.",
          { media: 16, fans: 12, form: 12, star: 1, cup: 1 },
        ],
        lose: [
          "You dive for the cameras at one that was already past you. {club} go out, and the cheque goes with them.",
          { trust: -6, form: -6, fans: -3 },
        ],
      },
      {
        label: "Keep it tight, take it to a replay, split the gate.",
        only: ["Professional", "Quiet", "Shot-Stopper", "Cross Claimer"],
        win: [
          "Nil-nil, a second gate and a Tuesday-night replay under lights that work on three sides. The treasurer shakes your hand twice.",
          { trust: 8, moneyW: 3, form: 4, cup: 1, star: 1 },
        ],
      },
    ],
  },
  cup_banana: {
    choices: [
      {
        label: "Be professional. Get through, get on the bus.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 10, Quiet: 5 } },
        win: [
          "An entirely forgettable 2-0 in which you touch the ball four times, all of them goal kicks. {mgr} says 'job done' eleven times in the post-match interview.",
          { trust: 8, form: 5, cup: 1, star: 1 },
        ],
        lose: [
          "Their centre-forward is a plumber. He scores past you from a corner with his shoulder, then offers to look at your boiler. {club} go out.",
          { trust: -6, form: -8, media: -8, fans: -5 },
        ],
      },
      {
        label: "Deal with the long throws. All forty of them.",
        check: { cat: "phys", diff: 2, bonus: { "Cross Claimer": 12, Leader: 4 } },
        win: [
          "A man with forearms like fence posts throws it onto your six-yard line every ninety seconds. You punch every one of them into next week. Four-nil.",
          { trust: 8, form: 10, fans: 6, cup: 1, rating: 0.1, star: 1 },
        ],
        lose: [
          "On that pitch the ball arrives at shin, knee and face height, in that order, with a centre-half attached. You lose 1-0 to a goal off somebody's backside.",
          { form: -8, media: -8, trust: -4 },
        ],
      },
      {
        label: "Ask to be rested. The league matters more.",
        win: [
          "You watch from the stand in a big coat. The reserve keeper has the game of his life. A man behind you says you 'don't fancy it', loudly, twice.",
          { fitness: 6, trust: -5, fans: -4 },
        ],
      },
    ],
  },
  contract_year: {
    choices: [
      {
        label: "Play for the team. The rest follows.",
        check: { cat: "ovr", diff: 3, bonus: { Professional: 10, Leader: 8, "Cross Claimer": 5 } },
        win: [
          "You have your most consistent run of the season. The word 'reliable' appears in three match reports, which is footballing code for 'pay the man'.",
          { trust: 12, form: 10, fans: 6, rating: 0.12 },
        ],
        lose: [
          "You play for the team. The team, regrettably, lets them have fourteen shots a game, and nobody remembers how many you kept out.",
          { form: -3, morale: -4 },
        ],
      },
      {
        label: "Play for the shop window.",
        check: { cat: "phys", bonus: { Showman: 10, Maverick: 6, "Shot-Stopper": 8 } },
        win: [
          "Every save comes with a roll and a point at somebody. It works: three clean sheets in a month and your agent's phone melts.",
          { media: 14, form: 10, trust: -4, star: 1 },
        ],
        lose: [
          "You start taking the goal kicks short, the free kicks long and one penalty, which nobody asked you to. The scouts leave at half time.",
          { media: -6, trust: -10, form: -8 },
        ],
      },
      {
        label: "Tell the gaffer you want it sorted. Now.",
        check: {
          cat: "ment",
          diff: -2,
          bonus: { Leader: 10, Professional: 4, "Cross Claimer": 6 },
        },
        win: [
          "{mgr} respects the directness. He says he'll 'have a word upstairs', and for once that isn't a euphemism.",
          { trust: 8, morale: 10 },
        ],
        lose: [
          "{mgr} says contracts are 'above his pay grade' and plays the reserve keeper for a fortnight to underline the point.",
          { trust: -8, morale: -8, form: -5 },
        ],
      },
    ],
  },
  sixpointer: {
    choices: [
      {
        label: "Keep a clean sheet. Ugly is fine.",
        check: {
          cat: "phys",
          diff: 3,
          bonus: { "Shot-Stopper": 10, "Cross Claimer": 8, Leader: 5 },
        },
        win: [
          "It is a dreadful game of football and you are magnificent in it: nine crosses caught, one shot saved with a knee. One-nil, from a corner, off a shin. Nobody will ever watch it again.",
          { fans: 12, trust: 10, form: 10, rating: 0.1, grow: "phys", star: 1 },
        ],
        lose: [
          "You do everything right and are beaten by a shot that hits two people on the way. A point apiece, which helps nobody.",
          { form: -4, fitness: -2 },
        ],
      },
      {
        label: "Be the one calm head out there.",
        check: { cat: "ment", bonus: { Professional: 10, Quiet: 8, "Sweeper Keeper": 8 } },
        win: [
          "While twenty-one other people panic, you take a back-pass, put your foot on it and look up. It's contagious. {club} play their best half of the season and win 2-0.",
          { trust: 12, form: 10, fans: 8, grow: "ment", star: 1 },
        ],
        lose: [
          "You put your foot on a back-pass. Their number nine arrives slightly before the idea does. He doesn't even celebrate much.",
          { trust: -8, fans: -8, form: -10 },
        ],
      },
      {
        label: "Tell the dressing room nothing is getting past you.",
        only: ["Showman", "Leader", "Maverick", "Shot-Stopper"],
        check: { cat: "ovr", diff: -2 },
        win: [
          "You say it, and then - which is the unusual part - nothing does. The kit man hugs you. He does not hug.",
          { fans: 16, trust: 10, form: 12, media: 8, star: 1 },
        ],
        lose: [
          "You say it. Two things get past you. {mate} asks whether you'd meant nothing else.",
          { trust: -6, morale: -8, form: -6 },
        ],
      },
    ],
  },
  run_in: {
    choices: [
      {
        label: "Same routine. Same breakfast. Change nothing.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 12, Quiet: 6 } },
        win: [
          "Porridge, banana, clean sheet. Porridge, banana, clean sheet. You are extremely boring until the last day of the season and it is worth every minute.",
          { form: 12, trust: 8, rating: 0.12, cup: 1, star: 1 },
        ],
        lose: [
          "Porridge, banana, a shot that bounces in front of you and over your shoulder. The routine survives intact. The title challenge less so.",
          { form: -6, morale: -6 },
        ],
      },
      {
        label: "Start every attack yourself. This is what you're here for.",
        check: { cat: "tech", bonus: { "Sweeper Keeper": 12, Technician: 8, Leader: 5 } },
        win: [
          "Every move starts at your feet and most of them go somewhere. In the big one you play a fifty-yard pass onto the winger's chest and he scores. People in the stand are hugging strangers.",
          { form: 14, fans: 14, media: 10, assists: 1, cup: 1, grow: "ment" },
        ],
        lose: [
          "You play out from the back under pressure. Their front three were hoping you would. {club} blink first.",
          { form: -8, fans: -5, morale: -6 },
        ],
      },
      {
        label: "Organise a team night out to ease the tension.",
        only: ["Maverick", "Showman", "Leader", "Cross Claimer"],
        check: { cat: "ment", diff: -3 },
        win: [
          "Go-karting, then a curry. {mate} cries laughing at something that wasn't that funny. On Saturday the team plays like it has remembered football is a game.",
          { morale: 12, form: 10, trust: 4, fans: 4, cup: 1 },
        ],
        lose: [
          "Go-karting. You break a finger on turn three. {mgr} would like a word, and several of the words are short.",
          { trust: -14, morale: -4, form: -6, missed: 0.05 },
        ],
      },
    ],
  },
  away_day: {
    choices: [
      {
        label: "Roll your sleeves up. Catch what comes.",
        check: {
          cat: "phys",
          diff: 2,
          bonus: { "Cross Claimer": 10, "Shot-Stopper": 6, Professional: 5 },
        },
        win: [
          "They put it in the mixer forty times and forty times it ends up in your arms. A 1-0 nobody enjoyed, and the coach home has chips. Perfect.",
          { trust: 10, form: 8, fans: 5, grow: "phys", star: 1 },
        ],
        lose: [
          "The ball is like a bar of soap and so, by the hour, are you. Beaten 2-0, one of them through your hands.",
          { form: -6, fitness: -3 },
        ],
      },
      {
        label: "Rise above it. Play out from the back.",
        check: { cat: "tech", diff: -2, bonus: { "Sweeper Keeper": 10, Technician: 8, Quiet: 5 } },
        win: [
          "On a pitch like a ploughed car park you somehow find a full-back's feet every time. The home fans go quiet, then start applauding, against their will.",
          { form: 12, media: 8, trust: 6, assists: 1, grow: "tech" },
        ],
        lose: [
          "You try a Cruyff turn in a puddle on your own six-yard line. The ball stays. You do not.",
          { form: -8, trust: -5 },
        ],
      },
      {
        label: "Give some back to the crowd.",
        only: ["Maverick", "Showman"],
        check: { cat: "ment", diff: -2 },
        win: [
          "You blow kisses at the home end all night and keep a clean sheet in front of it. The police ask you to leave by a side door, for everyone's sake.",
          { fans: 12, media: 12, form: 10, star: 1 },
        ],
        lose: [
          "You blow kisses at the home end. Their centre-forward, who lives locally, takes it personally at every corner for seventy minutes.",
          { form: -8, fitness: -5, media: -4 },
        ],
      },
    ],
  },
  old_club: {
    choices: [
      {
        label: "If you save it, you celebrate.",
        check: { cat: "phys", diff: -2, bonus: { Showman: 8, Maverick: 8, "Shot-Stopper": 6 } },
        win: [
          "A penalty-box scramble, three blocks, and you come up with the ball and a fist in the air in front of the stand you used to wave to. Your old neighbours will be cool with you for a decade.",
          { fans: 14, form: 12, media: 10, star: 1 },
        ],
        lose: [
          "You spend the whole game wanting a save to make. The only shot on target goes in. The home end enjoys both halves of that sentence.",
          { form: -8, morale: -6 },
        ],
      },
      {
        label: "Hands up. Muted. Respectful.",
        check: { cat: "ovr", bonus: { Professional: 8, Quiet: 8 } },
        win: [
          "A clean sheet, and two apologetic palms raised to the end you used to stand in front of. Both sets of fans applaud. It is the most civilised afternoon of your career.",
          { fans: 8, form: 10, media: 6, morale: 6, star: 1 },
        ],
        lose: ["A respectful, muted afternoon in which you respectfully let in two.", { form: -4 }],
      },
      {
        label: "Just get through it.",
        win: [
          "You get through it. Nobody boos, nobody cheers. An old steward says 'all right, son?' and that, oddly, is what gets you.",
          { morale: 3, form: 1 },
        ],
      },
    ],
  },
  telly: {
    choices: [
      {
        label: "Do the simple things well.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 10, Quiet: 6 } },
        win: [
          "The co-commentator calls you 'a proper goalkeeper' four times. Your nan records it and watches it back with the sound up.",
          { media: 8, trust: 8, form: 6, rating: 0.06 },
        ],
        lose: [
          "You do the simple things nervously. The camera, which adds ten pounds, also adds a goal kick straight into touch and a dropped cross.",
          { media: -6, form: -6 },
        ],
      },
      {
        label: "Try the thing you've been practising.",
        check: { cat: "tech", diff: -4, bonus: { "Sweeper Keeper": 12, Maverick: 8 } },
        win: [
          "A drilled pass through their press, sixty yards, onto the striker's instep. He scores. The director shows it from five angles, including one from a drone.",
          { media: 16, fans: 10, form: 12, assists: 1, grow: "tech" },
        ],
        lose: [
          "The drilled pass through their press does not get through their press. It is shown from five angles, including one from a drone.",
          { media: -10, form: -8, trust: -4 },
        ],
      },
      {
        label: "Play to the cameras.",
        only: ["Showman"],
        check: { cat: "ovr", diff: -1 },
        win: [
          "You find the lens after every save. The broadcaster makes you Player of the Match partly, you suspect, for the content.",
          { media: 20, fans: 8, form: 8, trust: -2 },
        ],
        lose: [
          "You find the lens. Unfortunately the ball finds the corner you were posing in front of.",
          { media: -4, trust: -10, form: -6 },
        ],
      },
    ],
  },
  instructions: {
    body: "{mgr} wants you to [play as a sweeper, thirty yards off your line|pass out from the back every single time, 'even under pressure, especially under pressure'|hoof it, every time, to a striker who is five foot eight]. It is not your game. It is barely goalkeeping.",
    choices: [
      {
        label: "Do exactly as asked.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 12, Quiet: 6, "Sweeper Keeper": 6 } },
        win: [
          "You do it his way for ninety minutes without one argument and are {mgr}'s man of the match. 'Discipline,' he says, misty-eyed.",
          { trust: 14, form: 4, grow: "ment" },
        ],
        lose: [
          "You do as asked, badly, in a style you hate. It shows, mostly on the scoreboard.",
          { trust: -3, form: -6, morale: -5 },
        ],
      },
      {
        label: "Nod. Then keep goal your own way.",
        check: { cat: "phys", diff: -2, bonus: { Maverick: 10, "Shot-Stopper": 5 } },
        win: [
          "You ignore every instruction and keep a clean sheet. {mgr} tells the press it was 'exactly what we worked on'.",
          { fans: 10, form: 12, trust: -2, star: 1 },
        ],
        lose: [
          "You ignore every instruction. {club} lose and {mgr} has the video ready on Monday, with a laser pointer.",
          { trust: -14, form: -6 },
        ],
      },
      {
        label: "Suggest a tweak. Quietly, in private.",
        only: ["Leader", "Playmaker", "Professional", "Cross Claimer"],
        check: { cat: "ment", diff: 2 },
        win: [
          "He listens. He adopts roughly half of it and presents it back to you as his own idea. Everybody wins.",
          { trust: 10, form: 8, morale: 4 },
        ],
        lose: [
          "He listens, nods and says 'noted' - a word that has never once preceded good news.",
          { trust: -5 },
        ],
      },
    ],
  },
  red_mist: {
    body: "Their [centre-forward|centre-half, up for every corner|big lad off the bench] has stood on your toes at four set pieces running and has just said something about your [mother|kicking|haircut]. The referee is looking the other way.",
    choices: [
      {
        label: "Walk away.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 14, Quiet: 10 } },
        win: [
          "You walk away. Ten minutes later he gets himself sent off out of sheer frustration. You wave, just the once, with a very large glove.",
          { trust: 8, form: 6, grow: "ment" },
        ],
        lose: [
          "You walk away. Then, on reflection, you walk back. Three-match ban, and an outfield player in goal for the last twenty minutes.",
          { trust: -10, form: -8, missed: 0.07, media: 4 },
        ],
      },
      {
        label: "Get him back - within the laws of the game.",
        check: { cat: "phys", bonus: { "Cross Claimer": 12, "Shot-Stopper": 4 } },
        win: [
          "Next corner you come for the ball, knee up, entirely legally, and take him with it. The referee waves play on. He is quiet after that.",
          { fans: 10, form: 8, trust: 4 },
        ],
        lose: [
          "The laws of the game take a different view. Yellow card, and he's laughing.",
          { form: -6, morale: -4 },
        ],
      },
      {
        label: "Say something devastating.",
        only: ["Maverick", "Showman"],
        check: { cat: "ment", diff: -1 },
        win: [
          "You won't repeat it, but it concerned his goals-per-game. He doesn't have another shot on target.",
          { form: 10, fans: 6, media: 6, morale: 6 },
        ],
        lose: [
          "You say something devastating. A microphone behind the goal picks it up. The FA would like a word.",
          { media: -10, trust: -8, missed: 0.05 },
        ],
      },
    ],
  },
  scout: {
    choices: [
      {
        label: "Play your normal game.",
        check: { cat: "ovr", diff: 3, bonus: { Professional: 8, Quiet: 10 } },
        win: [
          "{mate} has a shocker, which gives you a great deal to do, and you do all of it. The scout stays to the end and is seen writing down a name that takes longer to spell than his.",
          { media: 12, form: 8, trust: 4 },
        ],
        lose: [
          "You play your normal game on what turns out to be an abnormal day. The scout leaves after an hour for a train.",
          { form: -4 },
        ],
      },
      {
        label: "Make it impossible to watch anyone else.",
        check: { cat: "phys", diff: -3, bonus: { Showman: 10, Maverick: 6, "Shot-Stopper": 8 } },
        win: [
          "Three saves you had no right to make, one of them with a leg while going the wrong way, and you applaud the crowd on the way off. The scout asks for a programme.",
          { media: 16, fans: 8, form: 10, star: 1 },
        ],
        lose: [
          "You try so hard to be noticed that you come for a ball on the touchline. You are noticed - by {mgr}, who has a word at half time.",
          { trust: -8, form: -6 },
        ],
      },
    ],
  },
  reserves: {
    choices: [
      {
        label: "Treat it like the first team.",
        check: { cat: "ovr", diff: 10, bonus: { Professional: 10, "Cross Claimer": 6 } },
        win: [
          "You organise a back four of teenagers and trialists as though it were a cup final and it is obvious to both dogs. {mgr} finishes his coffee and says 'train with us Thursday'.",
          { trust: 14, form: 10, morale: 8, grow: "ment" },
        ],
        lose: [
          "You treat it like the first team, by which we mean you have nothing to do for eighty minutes and then let one in.",
          { trust: -5, morale: -6 },
        ],
      },
      {
        label: "Show them every save you own.",
        check: { cat: "phys", diff: 6, bonus: { "Shot-Stopper": 10, Showman: 8, Maverick: 6 } },
        win: [
          "A penalty saved, a one-on-one smothered and a tip over from a shot that was still rising. A dog barks. {mgr} allows himself a small, private smile.",
          { trust: 10, form: 12, media: 4, morale: 8 },
        ],
        lose: [
          "A 34-year-old centre-forward on his way back from a knee operation lands on you at the first corner. And the second. 'Welcome to football,' he says.",
          { fitness: -6, form: -5, morale: -4 },
        ],
      },
      {
        label: "Stay behind and ask the gaffer what he wants.",
        only: ["Professional", "Quiet", "Leader", "Cross Claimer"],
        win: [
          "He talks for forty minutes, mostly about starting positions. You understand perhaps half of it. But he knows your name now, and that isn't nothing.",
          { trust: 8, grow: "ment" },
        ],
      },
    ],
  },
  final_day: {
    choices: [
      {
        label: "One last clean sheet.",
        check: { cat: "phys", diff: 2, bonus: { "Shot-Stopper": 10, Professional: 8 } },
        win: [
          "You find one more full-length dive in a body that had been promised a beach. A win, a lap of appreciation, a toddler on your shoulders that isn't yours.",
          { fans: 10, form: 8, trust: 6, rating: 0.08, star: 1 },
        ],
        lose: [
          "The reflexes have already gone on holiday. The rest of you joins them around the hour mark.",
          { form: -4, fitness: -3 },
        ],
      },
      {
        label: "Enjoy it. Take a free kick.",
        check: { cat: "tech", diff: -1, bonus: { "Sweeper Keeper": 10, Showman: 8, Maverick: 8 } },
        win: [
          "With the pressure off, you wander up for a free kick thirty yards out and hit the bar. The man dressed as a nun applauds. You are back on your line before anybody can punish you for it.",
          { fans: 12, form: 10, morale: 8 },
        ],
        lose: [
          "You wander up for a free kick. {mgr}, who wanted three points and an early night, watches the counter-attack go into your empty net.",
          { trust: -8, form: -4, media: 4 },
        ],
      },
      {
        label: "Give your shirt to a kid and your gloves to another.",
        win: [
          "You walk off bare-handed. The kid with the gloves is about four and they come up to his elbows. Someone takes a photo that ends up in the club shop.",
          { fans: 10, morale: 6 },
        ],
      },
    ],
  },
  young_lad: {
    body: "They have signed a [19|20|18]-year-old goalkeeper who has been compared, by people who should know better, to you at that age. He is six foot five and has never paid a mortgage. {mgr} says there is 'healthy competition for the shirt'.",
    choices: [
      {
        label: "Use your head. Positioning, anticipation, a quiet word.",
        check: { cat: "ment", diff: 8, bonus: { Professional: 8, Leader: 8, Quiet: 6 } },
        win: [
          "You are never out of position because you no longer need to be anywhere quickly. Three clean sheets in a row. You tell the lad he'll be a keeper one day. He will. Not today.",
          { trust: 10, fans: 10, form: 10, morale: 8, rating: 0.1, star: 1 },
        ],
        lose: [
          "You read the shot perfectly. Your knees, sadly, are on a different page, some way behind.",
          { form: -8, morale: -8 },
        ],
      },
      {
        label: "Out-train him. Every session.",
        check: { cat: "phys", diff: -8, bonus: { "Shot-Stopper": 10, Professional: 6 } },
        win: [
          "For one glorious fortnight it is fifteen years ago. You win every drill, including the ones nobody was scoring. You then need a short lie down.",
          { fans: 6, form: 10, morale: 12, fitness: -5, trust: 8 },
        ],
        lose: [
          "You out-train him until a hamstring registers its objection, diving low to your left on a Thursday.",
          { form: -8, fitness: -10, missed: 0.1, morale: -6 },
        ],
      },
      {
        label: "Teach him. Properly. Everything.",
        only: ["Leader", "Cross Claimer", "Professional", "Quiet"],
        win: [
          "You show him the angles, the shouting, the trick with the towel. He will take your place eventually, and he'll do it the right way, and he'll say where he learned it.",
          { trust: 8, morale: 6, legacy: 1, fans: 4 },
        ],
      },
    ],
  },
  cup_final_pen: {
    title: "The Cup Final Shoot-Out",
    body: "A cup final. A hundred and twenty minutes, no goals worth the name, and now this. Five each, and you. The goalkeeping coach has a water bottle with their takers' habits written on it in felt tip, some of which has run. Somewhere up there {parent} can't look.",
    choices: [
      {
        label: "Trust the bottle. Go where it says.",
        check: {
          cat: "ment",
          p: (g) => shootoutSave(g, g.player.personality === "Professional" ? 0.05 : 0),
        },
        win: [
          "The bottle says left for number four and left is where he puts it. You hold it. Actually hold it. Then {mate} scores and you don't remember the next ten seconds, only being at the bottom of something, and the cup being heavier than it looks.",
          {
            trophy: true,
            fans: 18,
            media: 12,
            form: 12,
            confidence: 12,
            morale: 12,
            followers: 0.5,
            rating: 0.1,
          },
        ],
        lose: [
          "The bottle is right twice and you get a hand to one of them. It isn't enough. People will say, kindly, for years, that keepers can't lose shoot-outs. You stand there until {mate} comes and gets you.",
          { fans: 2, form: -8, confidence: -8, morale: -12, media: 6 },
        ],
      },
      {
        label: "Forget the bottle. Stare at each one until he blinks.",
        check: {
          cat: "ment",
          p: (g) => shootoutSave(g, g.player.trait === "Penalty Specialist" ? 0.06 : -0.03),
        },
        win: [
          "You stand a yard off your line, arms out, saying nothing. Their third taker looks at you, looks at the ball, and puts it over the bar and most of the stand. Their fifth you save with your feet. It is the most insolent thing ever done in the name of {club}, and they will put it on a mug.",
          {
            trophy: true,
            fans: 22,
            media: 16,
            form: 12,
            confidence: 14,
            morale: 12,
            followers: 0.5,
            rating: 0.12,
          },
        ],
        lose: [
          "Nobody blinks. Five penalties, five corners, five times you go the other way. You've committed to the staring, so you do it to their keeper as well, while he saves two.",
          { fans: -4, form: -10, confidence: -12, morale: -12, media: 10, followers: 0.2 },
        ],
      },
      {
        label: "Tell {mgr} you want to take the fifth as well.",
        only: ["Showman", "Maverick", "Sweeper Keeper"],
        check: { cat: "tech", p: (g) => shootoutSave(g, -0.06) },
        win: [
          "You save their fourth, pick the ball up, walk the length of the pitch with it and put the winning penalty into the top corner. The other keeper applauds. There is a statue discussion.",
          {
            trophy: true,
            fans: 26,
            media: 22,
            form: 14,
            confidence: 16,
            morale: 14,
            followers: 0.5,
            rating: 0.15,
            legacy: 1,
          },
        ],
        lose: [
          "You save one. Then you take the fifth, and their keeper, who has been waiting his whole life for this, saves yours. He is very gracious about it.",
          { fans: -6, form: -12, confidence: -14, morale: -12, media: 14, followers: 0.3 },
        ],
      },
    ],
  },
  survival_day: {
    body: "Last day of the season. {club} need to win and need somebody else not to. Eighty-eight minutes gone, level, and a corner at the far end. On the touchline {mgr} has given up shouting and is simply pointing, at you, and then at their penalty area.",
    choices: [
      {
        label: "Go up for it.",
        check: { cat: "phys", diff: -6, bonus: { "Cross Claimer": 12, Maverick: 8, Showman: 6 } },
        win: [
          "You run a hundred yards in a shirt nobody is marking. The corner is poor. It hits your shoulder, then your ear, then the net. There is a pitch invasion. A steward kisses you. {club} are staying up, and the goalkeeper scored.",
          { fans: 24, form: 12, confidence: 14, trust: 10, morale: 12, followers: 0.5, media: 14 },
        ],
        lose: [
          "You go up. The corner is cleared, and you turn to see the ball, their winger and your empty goal all heading in the same direction. He takes his time over it.",
          { fans: -4, form: -10, confidence: -10, morale: -8, media: 6 },
        ],
      },
      {
        label: "Stay. Somebody has to mind the shop.",
        check: { cat: "ment", bonus: { Professional: 8, Quiet: 8, "Shot-Stopper": 8 } },
        win: [
          "The corner is cleared and they break, three against one, and the one is you. You stay on your feet until he has to decide, and then you take it off his toe. {mate} scores from the throw. The people who know, know.",
          { star: 1, fans: 14, form: 10, confidence: 10, trust: 12, morale: 10 },
        ],
        lose: [
          "You stay. Nothing happens at either end. The final whistle goes on the other ground's result, and you wonder for some years what would have happened if you'd gone.",
          { fans: -4, form: -6, confidence: -6, morale: -8 },
        ],
      },
    ],
  },
  parent_after: {
    choices: [
      {
        label: "Keep a clean sheet for them.",
        check: { cat: "ovr", bonus: { "Shot-Stopper": 8, Leader: 6, "Cross Claimer": 6 } },
        win: [
          "Nothing gets past you, and at the whistle you run the length of the touchline to Row F. {Parent} tells you afterwards that you shouldn't have, because of your knees.",
          { star: 1, morale: 14, fans: 6, confidence: 8 },
        ],
        lose: [
          "You try too hard and come for two crosses you had no business coming for. {Parent} says it was lovely just to be there, and that you should have stayed on your line for the second one.",
          { morale: 8, form: -3 },
        ],
      },
      {
        label: "Take them somewhere warm for a fortnight ({cost}).",
        win: [
          "A hotel with a lift and a sea view. They complain about the heat and show the waiter a photograph of you. Best fortnight in years.",
          { moneyW: -3, morale: 12, legacy: 1 },
        ],
      },
      {
        label: "Sunday tea, every week, from now on.",
        win: [
          "No fuss. A roast, the highlights and a full debrief. You don't miss one for the rest of your career.",
          { morale: 10, legacy: 1, confidence: 3 },
        ],
      },
    ],
  },
  t_shootout: {
    body: "Knockout round, 1-1 after extra time. {nation} against penalties, the oldest enemy of all. The coach is walking down the line with a clipboard, and when he gets to you he just puts a hand on your shoulder, which is worse.",
    choices: [
      {
        label: "Do the homework. You've watched every one of them.",
        check: {
          cat: "ment",
          p: (g) => shootoutSave(g, g.player.personality === "Professional" ? 0.05 : 0),
        },
        win: [
          "Their captain always goes to his right when it matters. It matters. You are there before the ball is, and by the time their fifth man blazes over, a country that had its hands over its eyes has taken them away.",
          { fans: 16, media: 18, form: 12, won: 2, followers: 0.5, star: 1 },
        ],
        lose: [
          "You go the right way four times out of five and touch none of them. The homework was correct. The penalties were better.",
          { form: -6, morale: -8, media: 4 },
        ],
      },
      {
        label: "Make them wait. Check the studs, the gloves, the grass.",
        check: {
          cat: "ment",
          p: (g) => shootoutSave(g, g.player.trait === "Penalty Specialist" ? 0.06 : -0.02),
        },
        win: [
          "You re-tie a boot that was already tied. You ask the referee about the spot. Their second taker has had eleven seconds to think about it and uses them badly. {nation} go through, and you are briefly a verb.",
          { fans: 14, media: 20, form: 12, won: 2, followers: 0.5, star: 1 },
        ],
        lose: [
          "The referee books you for time-wasting during a penalty shoot-out, which nobody in the ground knew was possible. Then they score all five.",
          { form: -8, morale: -8, media: 8 },
        ],
      },
      {
        label: "Ask to take one as well.",
        only: ["Showman", "Maverick", "Sweeper Keeper"],
        check: { cat: "tech", p: (g) => shootoutSave(g, -0.08) },
        win: [
          "You save their third, then score {nation}'s fourth, low and smug. Your goalkeeping coach has to sit down.",
          { fans: 20, media: 24, form: 14, won: 2, followers: 0.5, star: 1 },
        ],
        lose: [
          "You save none and hit the post with yours. The clip is played before every shoot-out for the next ten years, as a warning.",
          { form: -10, morale: -10, media: 10, fans: -4 },
        ],
      },
    ],
  },
  training_bustup: {
    body: "{mate} follows through on you in a five-a-side that was meant to be 'light', studs up, after you had the ball in both hands. [He doesn't apologise.|He says 'man's game'.|He laughs.] Everyone has stopped to watch.",
    choices: [
      {
        label: "Get up. Say nothing. Save everything he hits for a month.",
        check: { cat: "phys", diff: 4, bonus: { "Shot-Stopper": 10, Quiet: 8 } },
        win: [
          "He doesn't score past you in training again until the clocks change. The coaches pretend not to enjoy it.",
          { trust: 6, morale: 8, fans: 2 },
        ],
        lose: [
          "He chips you from the halfway line in the very next drill and does a lap of the cones.",
          { morale: -6, confidence: -3 },
        ],
      },
      {
        label: "Have a word. A proper one.",
        check: { cat: "ment", bonus: { Leader: 10, "Cross Claimer": 10, Professional: 4 } },
        win: [
          "You explain, from a distance of four inches, what a goalkeeper's hands are worth to a football club. He apologises. He also stops shooting from distance, which helps everyone.",
          { trust: 4, morale: 6, confidence: 4 },
        ],
        lose: [
          "It becomes a shoving match between a man in gloves and a man in a bib. {mgr} sends you both in and fines you a day's wages for 'looking daft'.",
          { trust: -6, morale: -4 },
        ],
      },
      {
        label: "Let it go. It's Tuesday.",
        win: [
          "You let it go. Your shin doesn't, for about a fortnight.",
          { fitness: -3, morale: -2 },
        ],
      },
    ],
  },
  out_of_position: {
    body: "Injury crisis. {mgr} asks if you'd 'do a job' [up front for the last ten minutes if we're chasing it|as a sweeper, more or less, starting thirty yards out|at centre-half in the reserves, 'for your feet'] for a few weeks. He frames it as a compliment to your football brain.",
  },
};

/** Stories only a goalkeeper gets. */
export const GK_MOMENTS: CardDef[] = [
  {
    id: "gk_howler",
    title: "The Howler",
    pos: ["GK"],
    body: "Twelve minutes gone and it has happened. [A back-pass has bobbled over your foot|A shot from forty yards has gone through your hands|You have thrown the ball out, directly to their striker], in front of the home end, on a day the cameras came. It's 0-1. There are seventy-eight minutes left and every one of them contains you.",
    choices: [
      {
        label: "Forget it. Next ball.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, "Shot-Stopper": 6 } },
        win: [
          "You put it in a box and sit on the lid. Then: a one-on-one saved, a free kick tipped onto the post and, in the ninetieth minute, a penalty turned round the corner. {club} win 2-1. The paper leads with the howler and ends with the word 'redemption'.",
          { form: 12, fans: 14, trust: 10, confidence: 10, media: 8, grow: "ment" },
        ],
        lose: [
          "You tell yourself to forget it. You are still telling yourself when the second one goes in at your near post. The crowd is kind about it, which is unbearable.",
          { form: -10, confidence: -10, fans: -4 },
        ],
      },
      {
        label: "Hand up to the fans. Then earn it back.",
        check: {
          cat: "phys",
          bonus: { Showman: 8, Leader: 8, "Cross Claimer": 6, "Shot-Stopper": 6 },
        },
        win: [
          "You raise a glove to the home end. They groan, then clap. In the second half you make the save of the season from a header two yards out and they sing your name with a rude word in it, affectionately. 1-1, and it feels like a win.",
          { form: 8, fans: 16, trust: 6, confidence: 8 },
        ],
        lose: [
          "You raise a glove to the home end. Somebody raises something back. You spend the afternoon trying to make up for it and come for a cross you were never getting.",
          { form: -8, fans: -6, confidence: -6, trust: -4 },
        ],
      },
      {
        label: "Blame the pitch. Loudly, with gestures.",
        only: ["Maverick", "Showman"],
        win: [
          "You stamp on a divot that isn't there. The groundsman, who has done this job for thirty years, watches you do it. Your tea is not made for you on Monday, or ever again.",
          { fans: -4, trust: -4, media: 6, morale: 2 },
        ],
      },
    ],
  },
  {
    id: "gk_corner",
    title: "Up For The Corner",
    pos: ["GK"],
    when: (g) => g.age >= 18,
    body: "Ninety-three minutes. {club} are a goal down and have a corner. {mgr} is windmilling both arms at you. [The bench is on its feet.|The fourth official has already shown the board.|Their keeper is laughing.] It's a hundred yards, and you haven't headed a ball since school.",
    choices: [
      {
        label: "Go. Attack the near post like you mean it.",
        check: { cat: "phys", diff: -8, bonus: { "Cross Claimer": 14, Maverick: 6, Showman: 6 } },
        win: [
          "Nobody marks the keeper. Nobody ever does. You meet it with your forehead, more or less, and it goes in off the underside of the bar. You run the full hundred yards back with nine men hanging off you, because nobody has told you where goalkeepers celebrate.",
          { fans: 24, media: 20, form: 12, confidence: 12, followers: 0.5, morale: 12 },
        ],
        lose: [
          "You get a touch. It goes out for a goal kick, which their keeper takes quickly, to a winger with sixty yards of grass and no goalkeeper in front of him. You are still running when it goes in.",
          { form: -4, media: 6, fans: 2 },
        ],
      },
      {
        label: "Go, but be a nuisance. Stand on their keeper.",
        check: { cat: "ment", diff: -2, bonus: { Leader: 8, "Cross Claimer": 8, Professional: 4 } },
        win: [
          "You stand in front of their goalkeeper and do to him everything that has ever been done to you. He flaps. {mate} bundles it in off a knee. You don't get the goal, the assist or the credit, and you are the reason it happened.",
          { fans: 12, trust: 10, form: 8, assists: 1 },
        ],
        lose: [
          "You stand on their keeper. The referee blows before the corner is taken and wags a finger at you like a supply teacher.",
          { form: -2, trust: -2 },
        ],
      },
      {
        label: "Stay. It's a goal down, not two.",
        win: [
          "You stay. The corner is cleared, the whistle goes, and {mgr} looks at you for a long moment before going down the tunnel. He doesn't say anything. He didn't need you in goal for that.",
          { trust: -6, fans: -3, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "gk_assist",
    title: "Quick Out",
    pos: ["GK"],
    body: "You've just caught their corner and nine of them are still in your box, arguing with the referee. Sixty yards away {mate} has his arm up and nobody within twenty yards of him. [The crowd hasn't noticed yet.|{mgr} is shouting 'calm it down'.|Your centre-half is shouting 'calm it down'.]",
    choices: [
      {
        label: "Throw it. Flat and hard, into his stride.",
        check: { cat: "tech", diff: 2, bonus: { "Sweeper Keeper": 14, Technician: 8, Quiet: 4 } },
        win: [
          "It leaves your hand like a skimmed stone and lands on his instep at full sprint. Two touches and it's in. The goal is his. The clip, with a little circle drawn round you, is yours.",
          { assists: 1, form: 10, fans: 10, media: 8, trust: 8, grow: "tech" },
        ],
        lose: [
          "It's a foot behind him. He checks, the moment goes, and nine of them jog back past you, one of them saying 'nice idea'.",
          { form: -3 },
        ],
      },
      {
        label: "Kick it. Drop-volley, over the top.",
        check: { cat: "tech", diff: -4, bonus: { "Sweeper Keeper": 10, Maverick: 8, Showman: 6 } },
        win: [
          "Seventy yards, one bounce, and {mate} doesn't have to break stride. The commentator says 'quarterback' three times. You are fine with that.",
          { assists: 1, form: 12, fans: 12, media: 12, confidence: 6 },
        ],
        lose: [
          "You slice it into the dugout. {mgr} catches it, which gets the biggest cheer of the afternoon.",
          { form: -5, trust: -4, media: 3 },
        ],
      },
      {
        label: "Fall on it. Take thirty seconds off the clock.",
        only: ["Professional", "Quiet", "Shot-Stopper", "Cross Claimer"],
        win: [
          "You lie on the ball as if it had confided in you. The away end howls. {mgr} gives you a thumb. A point is a point.",
          { trust: 8, form: 4, fans: -2 },
        ],
      },
    ],
  },
  {
    id: "gk_record",
    title: "The Clean-Sheet Record",
    pos: ["GK"],
    when: (g) => (g.role === "Starter" || g.role === "Star") && g.age >= 20,
    body: "Somebody in the club office has worked out that you've gone [five|six|seven] games without conceding, and that one more equals a club record set in [1971|1958|1989] by a man with a moustache and no gloves. It's in the programme. The back four have started knocking on wood, which is a problem, because the dressing room is mostly plastic.",
    choices: [
      {
        label: "Don't think about it. It's ninety minutes like any other.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 10 } },
        win: [
          "You have two saves to make and make them as though they were paperwork. At the whistle the centre-halves lift you up, badly. The man with the moustache's grandson is in the directors' box and shakes your hand.",
          { star: 1, form: 10, fans: 12, trust: 8, media: 8, confidence: 8, legacy: 1 },
        ],
        lose: [
          "You don't think about it for eighty-six minutes. Then a cross hits your own full-back on the shin and trickles in. He apologises for a week. The record stays in 1971, where it was happy.",
          { form: -4, morale: -4 },
        ],
      },
      {
        label: "Organise the life out of them. Nobody shoots today.",
        check: { cat: "ment", bonus: { "Cross Claimer": 12, Leader: 10, "Sweeper Keeper": 4 } },
        win: [
          "You talk for ninety minutes without drawing breath. They don't have a shot on target. Your voice has gone by full time, and the record, and the back four have clubbed together for a throat lozenge.",
          { star: 1, form: 10, fans: 10, trust: 12, grow: "ment", legacy: 1 },
        ],
        lose: [
          "You shout so much that the back four stop hearing it. Their striker hears 'leave it' perfectly well, and doesn't.",
          { form: -6, trust: -3 },
        ],
      },
      {
        label: "Mention it in the interview beforehand. Tempt fate properly.",
        only: ["Showman", "Maverick"],
        check: { cat: "phys", diff: -3 },
        win: [
          "You tell the radio you fancy a record. Then you save a penalty to get it. Fate, it turns out, respects confidence.",
          { star: 1, form: 12, fans: 14, media: 14, confidence: 10, legacy: 1 },
        ],
        lose: [
          "You tell the radio you fancy a record. They score after four minutes. The radio plays the clip of you saying it, then the goal, then the clip again.",
          { form: -8, media: -6, confidence: -6 },
        ],
      },
    ],
  },
  {
    id: "gk_cross",
    title: "Keeper's!",
    pos: ["GK"],
    body: "A free kick, wide on the right, last minute, {club} a goal up. Their centre-halves have both come up; one of them is six foot six and has an elbow for every occasion. The ball is going to drop on your penalty spot, and so is everybody else.",
    choices: [
      {
        label: "Come and catch it.",
        check: { cat: "tech", diff: -1, bonus: { "Cross Claimer": 14, Leader: 6 } },
        win: [
          "You shout it so loudly that two of your own defenders duck. Up, through the elbow, and down with the ball held against your chest like something rescued. The whistle goes while you're still lying on it.",
          { star: 1, form: 10, fans: 10, trust: 10, grow: "ment" },
        ],
        lose: [
          "You come. You get there. You drop it, onto the one foot in the area that knew what to do. A point where there were three.",
          { form: -10, trust: -6, fans: -5, confidence: -6 },
        ],
      },
      {
        label: "Punch it. Into the car park if possible.",
        check: {
          cat: "phys",
          diff: 4,
          bonus: { "Cross Claimer": 8, "Shot-Stopper": 6, "Brick Wall": 6 },
        },
        win: [
          "Two fists, one ball, and a centre-half who will be feeling his ear on the coach home. It lands near the halfway line. Ugly, and three points.",
          { form: 8, trust: 8, fans: 6 },
        ],
        lose: [
          "You punch the six-foot-six one squarely on the back of the head. The ball continues, unpunched, into the net. He doesn't even notice.",
          { form: -8, trust: -5 },
        ],
      },
      {
        label: "Stay on your line. Back your reactions.",
        check: { cat: "phys", diff: -3, bonus: { "Shot-Stopper": 14, Quiet: 4 } },
        win: [
          "The header comes from five yards, downwards, the way they're taught. You get a wrist to it and then the rest of yourself. Nobody can explain it afterwards, including you.",
          { star: 1, form: 12, fans: 12, media: 6, grow: "phys" },
        ],
        lose: [
          "The header comes from five yards. There is no reaction to back from five yards.",
          { form: -6, fans: -3 },
        ],
      },
    ],
  },
  {
    id: "gk_one_v_one",
    title: "One Against One",
    pos: ["GK"],
    body: "The offside trap has not so much failed as never been set. Their striker is through, alone, with the whole half to think in. [He scored a hat-trick last week.|He has already started smiling.|You played with him in the youth team and he knows which way you go.]",
    choices: [
      {
        label: "Stay big. Stay up. Make him decide.",
        check: { cat: "ment", diff: 2, bonus: { "Shot-Stopper": 12, Professional: 6, Quiet: 6 } },
        win: [
          "You come out to the edge of the six-yard box and stop, arms wide, like a man refusing to let somebody into a wedding. He waits for you to go down. You don't. He hits your knee.",
          { star: 1, form: 10, fans: 10, trust: 8, grow: "ment" },
        ],
        lose: [
          "You stay up beautifully. He slides it under you anyway. One-nil.",
          { form: -5, morale: -3 },
        ],
      },
      {
        label: "Sprint out and take it off his toe.",
        check: {
          cat: "phys",
          diff: -2,
          bonus: { "Sweeper Keeper": 14, "Pace Merchant": 6, Maverick: 4 },
        },
        win: [
          "You meet him twenty-five yards out, slide, and come away with the ball and most of the turf. The referee has a long look and waves play on. Your centre-halves find you later and say thank you with their eyebrows.",
          { star: 1, form: 12, fans: 12, trust: 6, grow: "phys" },
        ],
        lose: [
          "You meet him twenty-five yards out and arrive slightly after the ball. Red card. {mate} goes in goal in a shirt that comes down to his knees.",
          { form: -10, trust: -8, missed: 0.06 },
        ],
      },
      {
        label: "Do the star jump.",
        only: ["Showman", "Maverick"],
        check: { cat: "phys", diff: -1 },
        win: [
          "Arms, legs, everything, all at once. It hits you in the chest and you have no idea how. The photograph is on the back pages and in it you look like a man falling off a roof.",
          { star: 1, form: 10, fans: 14, media: 12 },
        ],
        lose: [
          "You do the star jump. He passes it through the middle of the star.",
          { form: -6, media: 4 },
        ],
      },
    ],
  },
  {
    id: "pen_first",
    title: "The First Penalty You Ever Faced",
    pos: ["GK"],
    when: (g) => g.age <= 19 && !g.flags["pen_first"],
    body: "Your first penalty as a professional. Their taker is [thirty-four and has scored a hundred of these|the division's top scorer|somebody's dad]. {mentor} told you once that a keeper can't lose a penalty, only win one. He was eating a sandwich at the time, but it has stayed with you.",
    choices: [
      {
        label: "Pick a side and go with everything.",
        check: { cat: "phys", p: (g) => penSave(g) },
        win: [
          "Right. It was right. It stings your palms and goes round the post and for about four seconds you are the only person in the ground who isn't making a noise.",
          {
            star: 1,
            form: 12,
            fans: 12,
            trust: 8,
            confidence: 10,
            flag: "pen_first",
            grow: "phys",
          },
        ],
        lose: [
          "You go left. So does he, eventually, after you have gone. {mentor} says afterwards that you looked the part, which is the main thing at your age.",
          { form: -2, flag: "pen_first" },
        ],
      },
      {
        label: "Stand still. Somebody has to put one down the middle eventually.",
        check: { cat: "ment", p: (g) => penSave(g, -0.04) },
        win: [
          "He puts it down the middle. You catch it, because you were there, and look at it in your hands as if it had been delivered to the wrong address.",
          { star: 1, form: 12, fans: 14, media: 8, confidence: 10, flag: "pen_first" },
        ],
        lose: [
          "He does not put it down the middle. You stand there like a man waiting for a lift while it goes into the corner.",
          { form: -4, fans: -2, flag: "pen_first" },
        ],
      },
    ],
  },
];

/** What supporters call the keeper's moments afterwards. */
export const GK_MEMORY: Record<string, [string, string]> = {
  gk_howler: ["the howler, and what he did about it", "the howler"],
  gk_corner: [
    "the day the goalkeeper went up for a corner and scored",
    "the corner he went up for",
  ],
  gk_assist: ["the throw that made the goal", "the throw"],
  gk_record: ["the clean-sheet record", "the record that got away"],
  gk_cross: ["the catch in the last minute", "the cross he dropped"],
  gk_one_v_one: ["the one-on-one", "the one-on-one"],
  pen_first: ["his first penalty save", "his first penalty"],
  final_day: ["the final-day clean sheet", "the final day"],
  old_club: ["the clean sheet against {old}", "the day {old} had the last laugh"],
  survival_day: ["the day he kept {club} up", "the day {club} went down"],
  cup_final_pen: ["the cup final shoot-out", "the cup final shoot-out that got away"],
  debut: ["the debut in goal", "the debut nobody mentions"],
};

GK_MOMENTS.push(...MORE_GK_MOMENTS);
