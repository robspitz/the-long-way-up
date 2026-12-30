import { derbyRival, myClub } from "./core";
import { penSave } from "./keeper";
import type { CardDef, Game } from "./types";

/**
 * The games a season turns on are told in three parts, and the score moves between them:
 * a part that comes off is a goal for his side, one that doesn't is a goal against.
 * "{score}" is filled in when the part is reached.
 */
export interface BigMatch {
  id: string;
  when: (g: Game) => boolean;
  /** Which game it is: the derby, the last league game, or a cup final away from the league. */
  where: "rival" | "last" | "cup";
  acts: [CardDef, CardDef, CardDef];
  /** How it is remembered: won, lost. */
  memory: [string, string];
  /** The last line of the report, by result. */
  end: { W: string; D: string; L: string };
}

type Telling = Partial<Pick<CardDef, "title" | "body" | "choices">>;

export const BIG_MATCHES: BigMatch[] = [
  {
    id: "bm_derby",
    where: "rival",
    when: (g) => derbyRival(g) !== null && g.role !== "Bench",
    memory: ["the derby against {rival}", "the derby against {rival}, which is best not discussed"],
    end: {
      W: "The town is yours for a year. Your barber won't take any money.",
      D: "Honours even, which satisfies nobody and will be argued about until the next one.",
      L: "You will be reminded of it at petrol stations until at least the return fixture.",
    },
    acts: [
      {
        id: "bm_derby_1",
        title: "Derby Day: The First Whistle",
        body: "{rival}, at home, and everybody you know has been unbearable all week. The first twenty minutes of a derby aren't football; they're an argument conducted at a sprint. The first loose ball is rolling between you and their captain, and {crowd} people have already decided what kind of afternoon it is going to be on the strength of it.",
        choices: [
          {
            label: "Win it. Whatever it costs.",
            check: { cat: "phys", bonus: { "Brick Wall": 10, Engine: 8, Leader: 6 } },
            win: [
              "You get there first by the width of a stud and come out with the ball and a noise from the stand usually kept for goals. {club} pour forward off the back of it and score inside a minute.",
              { fans: 6, form: 2, trust: 3 },
            ],
            lose: [
              "He gets there first. You get there second, and late, and are booked. From the free kick they score. The away end, which has been saving it up all week, lets it out.",
              { fans: -3, form: -2 },
            ],
          },
          {
            label: "Let the noise go past you. Play the pass.",
            check: {
              cat: "ment",
              bonus: { Professional: 10, Quiet: 10, Playmaker: 8, Technician: 6 },
            },
            win: [
              "While everyone else is still arguing, you take a touch and slide {mate} through. One-nil. Somebody near the dugout says 'cool as you like', which in a derby is practically a medical opinion.",
              { assists: 1, form: 2, trust: 4 },
            ],
            lose: [
              "You take a touch. In a derby nobody gets a touch. Their number eight goes off with the ball and, shortly afterwards, they have the lead.",
              { form: -2, trust: -2 },
            ],
          },
        ],
      },
      {
        id: "bm_derby_2",
        title: "Derby Day: The Hour",
        body: "An hour gone and it's {score}. The game has turned ugly in the way these do: [their centre-half has kicked everyone at least once|two bookings each and a linesman who has stopped making eye contact|a ball boy has been spoken to by the referee]. It is there for whoever wants it most, which is a thing people say, and today it happens to be true.",
        choices: [
          {
            label: "Drag the game your way. Demand it.",
            check: { cat: "ovr", bonus: { Leader: 10, Showman: 6, Engine: 6 } },
            win: [
              "For ten minutes you're everywhere, pointing and shouting and winning things, and {club} score from the pressure. You {goal}, more or less with your shin. Nobody will ask which part.",
              { star: 1, fans: 8, form: 3 },
            ],
            lose: [
              "You try to do everybody's job and leave your own undone. They score through the space where you should have been.",
              { form: -2, trust: -4 },
            ],
          },
          {
            label: "Keep your head while they lose theirs.",
            check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8 } },
            win: [
              "Their captain swings at you off the ball and you simply aren't there. He goes off. You help him up first, which he'll hate for years. Against ten, {club} score.",
              { trust: 6, form: 2, fans: 4 },
            ],
            lose: [
              "You keep your head for fifty-nine minutes. In the sixtieth somebody says something about your mother and you give away the free kick they score from.",
              { form: -2, trust: -4 },
            ],
          },
        ],
      },
      {
        id: "bm_derby_3",
        title: "Derby Day: The Last Minute",
        body: "Ninety minutes on the clock and it's {score}. Four added. Nobody in the ground has sat down since half-time. The ball comes to you [on the edge of their box|thirty yards out with the whole end behind it|from a clearance nobody meant], and for one second it's very quiet inside your head.",
        choices: [
          {
            label: "Take it on. This is what they'll remember.",
            check: {
              cat: "tech",
              diff: -2,
              bonus: { Poacher: 10, Showman: 8, Maverick: 8, Technician: 6 },
            },
            win: [
              "You hit it early and true and it's past their keeper before he's finished deciding. You run to the corner where your family sits and are flattened by ten men and a substitute goalkeeper.",
              { star: 1, fans: 14, form: 10, media: 10, confidence: 8 },
            ],
            lose: [
              "You hit it early. It hits a defender, and they break, four against two, and the two are both slower than the four.",
              { fans: -5, form: -8, confidence: -6 },
            ],
          },
          {
            label: "Find the man. Let somebody else be the hero.",
            check: { cat: "ment", diff: 3, bonus: { Playmaker: 10, Professional: 8, Quiet: 6 } },
            win: [
              "You hold it half a second longer than anybody can bear and roll it square. {mate} can't miss, and doesn't. He gets the headlines. The people who know, know.",
              { assists: 1, fans: 10, form: 8, trust: 8 },
            ],
            lose: [
              "You roll it square to where {mate} was a moment ago. Their full-back says thank you, and seventy yards later so does their striker.",
              { fans: -4, form: -7, trust: -3 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "bm_decider",
    where: "last",
    when: (g) => g.role !== "Bench" && g.age >= 18,
    memory: ["the last day of the season", "the last day of the season, when it all went wrong"],
    end: {
      W: "It was enough. Whatever happened elsewhere, {club} did their part, and you did yours.",
      D: "A point. Everybody then stood on the pitch for four minutes, looking at one man with a radio.",
      L: "Not enough. The radios in the crowd went quiet one by one.",
    },
    acts: [
      {
        id: "bm_decider_1",
        title: "The Decider: Kick-Off",
        body: "The last game of the season, and it decides whether {club} {stake}. The ground was full an hour before kick-off. Half the crowd has a radio to its ear for the other result. {mgr}'s team talk was four words long and two of them were your name.",
        choices: [
          {
            label: "Start fast. Score first and make the other ground nervous.",
            check: { cat: "phys", bonus: { Engine: 10, "Pace Merchant": 8, Leader: 4 } },
            win: [
              "{club} are at them from the whistle and you're at the front of it. A corner, a scramble, a goal after nine minutes. The roar goes round the ground and, by radio, round another one as well.",
              { fans: 6, form: 2, trust: 3 },
            ],
            lose: [
              "You start so fast you leave the back door open. One long ball and they lead. Every radio in the ground is lowered at once.",
              { form: -2, trust: -3 },
            ],
          },
          {
            label: "Stay calm. Ninety minutes is a long time.",
            check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, Playmaker: 6 } },
            win: [
              "You take the sting out of it, pass by pass, until the opposition remember they've nothing to play for. On the half hour {club} score the simplest goal of the season.",
              { form: 2, trust: 5 },
            ],
            lose: [
              "You are calm. The other ten aren't. A back-pass nobody wanted ends up in your net.",
              { form: -2 },
            ],
          },
        ],
      },
      {
        id: "bm_decider_2",
        title: "The Decider: The Other Result",
        body: "The hour mark, {score}. Then a noise goes round the ground that has nothing to do with this game: the other result has changed. [Nobody on the pitch knows which way.|The bench knows and is trying to tell you with its hands.|A man in the front row is holding up fingers, and nobody knows what they mean.] Twenty-one players have stopped concentrating.",
        choices: [
          {
            label: "Ignore it. The only game you can win is this one.",
            check: { cat: "ment", bonus: { Professional: 12, Quiet: 8, Leader: 6 } },
            win: [
              "While everyone else is looking at the bench, you play on. You're the only one moving when the ball is played through. You {goal}.",
              { star: 1, form: 3, fans: 6, trust: 4 },
            ],
            lose: [
              "You tell yourself to ignore it, and look at the bench to check you're ignoring the right thing. Their winger doesn't look at anything except your goal.",
              { form: -2 },
            ],
          },
          {
            label: "Run to the bench and find out. Then tell everyone.",
            check: { cat: "ment", diff: -3, bonus: { Leader: 12, Showman: 6, Maverick: 4 } },
            win: [
              "You get it from the kit man in three words, sprint back and shout it down the spine of the team. Eleven players now know exactly what's needed, and inside five minutes they've got it.",
              { trust: 6, form: 2, fans: 4 },
            ],
            lose: [
              "The kit man has a different score from the physio. You're still arguing about it by the dugout when they take a quick throw-in.",
              { trust: -5, form: -2 },
            ],
          },
        ],
      },
      {
        id: "bm_decider_3",
        title: "The Decider: The Last Chance",
        body: "Eighty-eight minutes. It's {score}, and {swing}. Nobody can feel their legs. {mgr} has stopped shouting and is simply pointing. The ball drops out of a crowd of players towards you, and the whole ground breathes in.",
        choices: [
          {
            label: "Hit it. First time.",
            check: { cat: "tech", diff: -1, bonus: { Poacher: 10, Technician: 8, Maverick: 6 } },
            win: [
              "It goes in off the underside of the bar, which is the only way these should ever go in. There's a pitch invasion with two minutes still to play. A steward kisses you.",
              { star: 1, fans: 16, form: 10, confidence: 10, trust: 8, followers: 0.4 },
            ],
            lose: [
              "Row Z. Possibly Row AA. They take the goal kick quickly while you're still looking at where it went, and their substitute runs through an empty half.",
              { fans: -5, form: -9, confidence: -8 },
            ],
          },
          {
            label: "Take a touch. Make sure.",
            check: { cat: "ment", bonus: { Playmaker: 10, Professional: 8, Quiet: 6 } },
            win: [
              "One touch to kill it, with three men throwing themselves at you, and a pass so simple it looks like an insult. {mate} rolls it in. You're underneath him before he's turned round.",
              { assists: 1, fans: 12, form: 8, confidence: 8, trust: 10 },
            ],
            lose: [
              "The touch is heavy. The moment goes, the ball goes the other way, and the season goes with it, in about eleven seconds.",
              { fans: -4, form: -8, confidence: -8 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "bm_final",
    where: "cup",
    when: (g) =>
      g.seasonNo % 5 === 3 &&
      g.age >= 19 &&
      g.role !== "Bench" &&
      (myClub(g).tier <= 2 || myClub(g).league.cup !== "FA Cup"),
    memory: ["the cup final", "the cup final that got away"],
    end: {
      W: "The cup is heavier than it looks. You're not giving it to anybody for at least an hour.",
      D: "",
      L: "You collect the other medal, take it off before the steps are finished, and stand and watch, because that's what you do.",
    },
    acts: [
      {
        id: "bm_final_1",
        title: "The Final: The Walk Out",
        body: "A cup final. {club} against {finalOpp}, who are favourites. The suit didn't fit, the pitch is enormous, and your whole street is in one block behind the goal. {Parent} is up there somewhere in a hat. The first twenty minutes of a final go at twice the speed of anything you've played in, and then the ball comes to you.",
        choices: [
          {
            label: "Get a touch. Any touch. Settle.",
            check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8 } },
            win: [
              "A simple pass, then another. By the quarter hour your heart rate is back in double figures and {club} are playing. They score on twenty-two minutes, from a move you started.",
              { form: 2, trust: 4, confidence: 4 },
            ],
            lose: [
              "The first touch bounces off your shin and into the path of a man who cost more than your stadium. He doesn't need a second.",
              { form: -2, confidence: -5 },
            ],
          },
          {
            label: "Run at them. They're favourites; let them feel like it's a game.",
            check: {
              cat: "phys",
              diff: -2,
              bonus: { Engine: 8, "Pace Merchant": 10, Maverick: 6, Showman: 6 },
            },
            win: [
              "You go straight through the middle of them from the kick-off and win a free kick thirty yards out. {mate} puts it in the top corner. The favourites look at each other.",
              { fans: 6, form: 3, media: 4 },
            ],
            lose: [
              "You run at them and into them. The counter-attack takes nine seconds, and you watch all nine of them from the floor.",
              { form: -2, fitness: -2 },
            ],
          },
        ],
      },
      {
        id: "bm_final_2",
        title: "The Final: Half-Time",
        body: "Half-time in the final, {score}. The dressing room is the size of a ballroom and smells of other, more famous teams. {mgr} is [drawing something nobody can follow|saying 'same again' whatever the score is|looking at you]. There are forty-five minutes of your life left that you will be asked about for ever.",
        choices: [
          {
            label: "Say something. The room needs it.",
            only: ["Leader", "Showman", "Maverick", "Cross Claimer"],
            check: { cat: "ment", diff: 2 },
            win: [
              "You don't remember what you said. Something about the street behind the goal. {club} come out and score inside five minutes of the restart.",
              { trust: 6, fans: 4, form: 2 },
            ],
            lose: [
              "You give a speech. They score within ninety seconds of the restart. The speech isn't mentioned again.",
              { trust: -2, form: -1 },
            ],
          },
          {
            label: "Change one thing about your own game.",
            check: {
              cat: "ovr",
              bonus: { Professional: 10, Quiet: 8, Technician: 6, Playmaker: 6 },
            },
            win: [
              "You've noticed their left side goes to sleep at set pieces. Second half, first corner: you're where nobody is. You {goal}, in a cup final.",
              { star: 1, form: 4, fans: 8, media: 6 },
            ],
            lose: [
              "You change one thing. It was the one thing that had been working. They score down your side.",
              { form: -3, trust: -3 },
            ],
          },
          {
            label: "Drink your tea. Do the same again.",
            check: { cat: "ment", diff: 4 },
            win: [
              "Same again. It turns out the same was good enough: a second goal for {club}, made on the training ground and scored exactly as drawn.",
              { form: 2, trust: 5 },
            ],
            lose: ["Same again. So, unfortunately, do they.", { form: -2 }],
          },
        ],
      },
      {
        id: "bm_final_3",
        title: "The Final: The Last Ten",
        body: "Ten minutes left in the cup final and it's {score}. Everybody has cramp. The fourth official is fiddling with his board. A ball breaks to you on the edge of things, and you can see, over the keeper's shoulder, the exact block where {parent} is sitting with both hands over their face.",
        choices: [
          {
            label: "Shoot. You'll never get another one of these.",
            check: {
              cat: "tech",
              diff: -2,
              bonus: { Poacher: 10, Technician: 8, Showman: 6, Maverick: 6 },
            },
            win: [
              "Low, early, across him. The net moves before the noise arrives. You don't remember the next ten seconds; you remember {mate} landing on you, and the sky.",
              { star: 1, fans: 16, media: 14, form: 10, confidence: 12, followers: 0.5 },
            ],
            lose: [
              "It isn't a bad shot. That's what people will say, kindly, for years. Their keeper holds it, throws it long, and the favourites do what favourites do.",
              { fans: -3, form: -9, confidence: -10, media: 6 },
            ],
          },
          {
            label: "Keep the ball. Make them come and get it.",
            check: {
              cat: "ment",
              diff: 2,
              bonus: { Professional: 10, Playmaker: 8, Quiet: 6, Engine: 4 },
            },
            win: [
              "You take it into the corner and stand on it, and when three of them come you slide it to the man they've left. He walks it in. It is the most sensible thing ever done in a cup final.",
              { assists: 1, fans: 12, form: 8, trust: 10, confidence: 8 },
            ],
            lose: [
              "You take it into the corner. You lose it in the corner. It's a long way back from the corner, and they cover it faster than you do.",
              { fans: -3, form: -8, confidence: -6 },
            ],
          },
        ],
      },
    ],
  },
];

/** The same nine parts, from between the posts. */
export const BIG_GK: Record<string, Telling> = {
  bm_derby_1: {
    body: "{rival}, at home, and everybody you know has been unbearable all week. The first twenty minutes of a derby aren't football; they're an argument conducted at a sprint. Their first attack ends with a cross hung up on your six-yard line and their centre-forward arriving with his elbows out, and {crowd} people are about to decide what kind of afternoon it is.",
    choices: [
      {
        label: "Come and take it. Through everybody.",
        check: { cat: "phys", bonus: { "Cross Claimer": 12, "Shot-Stopper": 4, Leader: 6 } },
        win: [
          "You come through two of theirs and one of yours and catch it with a noise like a slammed door. You throw it out before you've landed, and {club} score from the break inside a minute.",
          { fans: 6, form: 2, trust: 3 },
        ],
        lose: [
          "You come, you get a glove to it, and their centre-forward gets his forehead to the rest. The away end, which has been saving it up all week, lets it out.",
          { fans: -3, form: -2 },
        ],
      },
      {
        label: "Stay on your line. Trust your hands.",
        check: { cat: "ment", bonus: { Professional: 10, Quiet: 10, "Shot-Stopper": 10 } },
        win: [
          "The header is point-blank and downwards. You get a wrist to it, then the rest of yourself. {club} go straight up the other end and score, and you are the reason, and nobody will say so until the pub.",
          { form: 2, trust: 4 },
        ],
        lose: [
          "The header is point-blank. There is nothing to trust from four yards. One-nil to them.",
          { form: -2 },
        ],
      },
    ],
  },
  bm_derby_2: {
    choices: [
      {
        label: "Organise them. Loudly, by name.",
        check: { cat: "ment", bonus: { "Cross Claimer": 10, Leader: 10, Professional: 6 } },
        win: [
          "For ten minutes you don't stop shouting, and for ten minutes nothing gets near you. Released from worrying about their own goal, {club} go and get one at the other end.",
          { trust: 6, form: 2, fans: 4 },
        ],
        lose: [
          "You shout so much that nobody hears the one that mattered. 'Leave it,' you said. He didn't. They score.",
          { form: -2, trust: -4 },
        ],
      },
      {
        label: "Start something. Throw it long, quickly, before they're set.",
        check: {
          cat: "tech",
          diff: -2,
          bonus: { "Sweeper Keeper": 12, Technician: 6, Maverick: 6 },
        },
        win: [
          "You catch a corner and it's out of your hand before you've landed, sixty yards, into {mate}'s stride. He scores. The clip, with a little circle drawn round you, will do the rounds for years.",
          { assists: 1, fans: 8, form: 3 },
        ],
        lose: [
          "The throw is a yard short. Their midfielder says thank you and shoots while you're still walking back to your line.",
          { form: -3, trust: -4 },
        ],
      },
    ],
  },
  bm_derby_3: {
    body: "Ninety minutes on the clock and it's {score}. Four added. Nobody in the ground has sat down since half-time. Then their winger is through, on his own, with the whole half to think in, and it has gone very quiet inside your head.",
    choices: [
      {
        label: "Stay big. Stay up. Make him decide.",
        check: { cat: "ment", diff: 1, bonus: { "Shot-Stopper": 12, Professional: 6, Quiet: 6 } },
        win: [
          "You stand there with your arms out like a man refusing to let somebody into a wedding. He waits for you to go down. You don't. He hits your knee, and {club} go the length of the pitch with the rebound and score. You don't see it. You hear it.",
          { star: 1, fans: 14, form: 10, media: 8, confidence: 8 },
        ],
        lose: [
          "You stay up beautifully. He slides it under you and keeps running, all the way to the away end.",
          { fans: -4, form: -7, confidence: -5 },
        ],
      },
      {
        label: "Go out and meet him.",
        check: { cat: "phys", diff: -2, bonus: { "Sweeper Keeper": 12, Maverick: 6, Showman: 6 } },
        win: [
          "You meet him twenty-five yards out and come away with the ball and most of the turf. You're up before he is, and the pass you play starts the move {club} score from. There is a banner by Tuesday.",
          { assists: 1, fans: 14, form: 10, media: 10, confidence: 8 },
        ],
        lose: [
          "You meet him twenty-five yards out, a fraction after the ball. He goes round you, and from there it's a tap-in and a long walk back.",
          { fans: -5, form: -8, confidence: -6 },
        ],
      },
    ],
  },
  bm_decider_1: {
    choices: [
      {
        label: "Set the tone. First ball into the box is yours.",
        check: { cat: "phys", bonus: { "Cross Claimer": 12, Leader: 6, "Shot-Stopper": 4 } },
        win: [
          "You take the first cross above everybody and the whole back four grows two inches. {club} settle, and score after nine minutes. The roar goes round the ground and, by radio, round another one as well.",
          { fans: 6, form: 2, trust: 3 },
        ],
        lose: [
          "You come for the first cross and it's a foot too far. One header and they lead. Every radio in the ground is lowered at once.",
          { form: -2, trust: -3 },
        ],
      },
      {
        label: "Stay calm. Ninety minutes is a long time.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, "Sweeper Keeper": 6 } },
        win: [
          "Every back-pass comes to you and every one goes somewhere sensible, until the opposition remember they've nothing to play for. On the half hour {club} score the simplest goal of the season.",
          { form: 2, trust: 5 },
        ],
        lose: [
          "You are calm. The back-pass that bobbles over your foot is not. It goes in at about walking pace, and you chase it all the way.",
          { form: -3, confidence: -4 },
        ],
      },
    ],
  },
  bm_decider_2: {
    choices: [
      {
        label: "Ignore it. The only game you can win is this one.",
        check: { cat: "ment", bonus: { Professional: 12, Quiet: 8, "Shot-Stopper": 6 } },
        win: [
          "While everyone else is looking at the bench, their striker is through. You are the only one who's noticed. You save it with your feet, and from the clearance {club} score.",
          { star: 1, form: 3, fans: 6, trust: 4 },
        ],
        lose: [
          "You tell yourself to ignore it, and look at the bench to check you're ignoring the right thing. Their winger doesn't look at anything except your near post.",
          { form: -2 },
        ],
      },
      {
        label: "Find out the score from the crowd behind your goal. Then tell everyone.",
        check: { cat: "ment", diff: -3, bonus: { Leader: 12, "Cross Claimer": 10, Showman: 6 } },
        win: [
          "A man in the front row tells you in three words. You shout it up the pitch from your own area. Eleven players now know exactly what's needed, and inside five minutes they've got it.",
          { trust: 6, form: 2, fans: 4 },
        ],
        lose: [
          "A man in the front row tells you one score and his wife tells you another. You're still facing the wrong way when they take a quick free kick.",
          { trust: -5, form: -2 },
        ],
      },
    ],
  },
  bm_decider_3: {
    body: "Eighty-eight minutes. It's {score}, and {swing}. Nobody can feel their legs. {club} have a corner at the far end, and on the touchline {mgr} has stopped shouting and is simply pointing: at you, and then at their penalty area.",
    choices: [
      {
        label: "Go up for it.",
        check: { cat: "phys", diff: -5, bonus: { "Cross Claimer": 12, Maverick: 8, Showman: 6 } },
        win: [
          "You run a hundred yards in a shirt nobody is marking. The corner hits your shoulder, then your ear, then the net. There's a pitch invasion with two minutes still to play. A steward kisses you. The goalkeeper scored.",
          { fans: 20, form: 10, confidence: 12, trust: 8, followers: 0.5, media: 14 },
        ],
        lose: [
          "You go up. The corner is cleared, and you turn to see the ball, their winger and your empty goal all heading in the same direction.",
          { fans: -4, form: -9, confidence: -8, media: 6 },
        ],
      },
      {
        label: "Stay. Somebody has to mind the shop.",
        check: { cat: "ment", bonus: { Professional: 8, Quiet: 8, "Shot-Stopper": 10 } },
        win: [
          "The corner is cleared and they break, three against one, and the one is you. You take it off his toe and throw it, all in one go, to {mate} on the halfway line. He doesn't stop running until it's in.",
          { assists: 1, fans: 12, form: 8, confidence: 8, trust: 10 },
        ],
        lose: [
          "You stay. They break anyway, three against one, and the third one is the one you couldn't cover.",
          { fans: -4, form: -8, confidence: -8 },
        ],
      },
    ],
  },
  bm_final_1: {
    choices: [
      {
        label: "Get a touch. Any touch. Settle.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, "Cross Claimer": 6 } },
        win: [
          "A back-pass, a catch, a goal kick that goes where you meant it. By the quarter hour your heart rate is back in double figures. {club} score on twenty-two minutes, from a move that started in your hands.",
          { form: 2, trust: 4, confidence: 4 },
        ],
        lose: [
          "Your first touch of a cup final is to pick the ball out of the net. A man who cost more than your stadium put it there, from the first shot you've faced.",
          { form: -2, confidence: -5 },
        ],
      },
      {
        label: "Make a save early. Let the favourites know it won't be easy.",
        check: { cat: "phys", diff: -2, bonus: { "Shot-Stopper": 12, Showman: 6, Maverick: 6 } },
        win: [
          "Fourth minute, top corner, all the way, and then your left hand. The favourites look at each other. {club} break from the corner and score.",
          { fans: 6, form: 3, media: 4 },
        ],
        lose: [
          "Fourth minute, top corner. You get there. It goes in off your glove and the bar, and you lie there a moment, looking at the roof.",
          { form: -2 },
        ],
      },
    ],
  },
  bm_final_2: {
    choices: [
      {
        label: "Say something. The room needs it.",
        only: ["Leader", "Showman", "Maverick", "Cross Claimer"],
        check: { cat: "ment", diff: 2 },
        win: [
          "You don't remember what you said. Something about the street behind the goal. {club} come out and score inside five minutes of the restart.",
          { trust: 6, fans: 4, form: 2 },
        ],
        lose: [
          "You give a speech. They score within ninety seconds of the restart. The speech isn't mentioned again.",
          { trust: -2, form: -1 },
        ],
      },
      {
        label: "Tell the back four what you've seen.",
        check: {
          cat: "ovr",
          bonus: { Professional: 10, Quiet: 8, "Cross Claimer": 8, "Sweeper Keeper": 6 },
        },
        win: [
          "Their striker always checks back onto his right. You tell the centre-halves, twice, with diagrams on a towel. He doesn't have another shot. Freed from him, {club} score at the other end.",
          { star: 1, form: 4, fans: 6, trust: 6 },
        ],
        lose: [
          "You tell the back four he always checks back onto his right. He goes left. He has, it turns out, also been watching videos.",
          { form: -3, trust: -3 },
        ],
      },
      {
        label: "Drink your tea. Do the same again.",
        check: { cat: "ment", diff: 4 },
        win: [
          "Same again. It turns out the same was good enough: a second goal for {club}, made on the training ground and scored exactly as drawn.",
          { form: 2, trust: 5 },
        ],
        lose: ["Same again. So, unfortunately, do they.", { form: -2 }],
      },
    ],
  },
  bm_final_3: {
    body: "Ten minutes left in the cup final and it's {score}. Everybody has cramp. Then the referee points to the spot, at your end, for [a handball only he saw|a dive of real artistic merit|reasons he will take to his grave]. Over the taker's shoulder you can see the exact block where {parent} is sitting with both hands over their face.",
    choices: [
      {
        label: "You've done the homework. Go where the bottle says.",
        check: { cat: "ment", p: (g) => penSave(g, 0.05) },
        win: [
          "The bottle says left and left is where he puts it. You hold it. Actually hold it. Then you throw it, quickly, because nobody on their side has moved, and {club} go the length of the pitch and score. You don't remember the next ten seconds.",
          { star: 1, fans: 18, media: 16, form: 10, confidence: 12, followers: 0.5 },
        ],
        lose: [
          "You go the right way. That's what people will say, kindly, for years. It's in the side netting before you land.",
          { form: -4, confidence: -4, media: 4 },
        ],
      },
      {
        label: "Stand still and stare at him.",
        check: {
          cat: "ment",
          p: (g) => penSave(g, g.player.trait === "Penalty Specialist" ? 0.06 : 0),
        },
        win: [
          "You stand a yard off your line with your arms out and say nothing. He looks at you, looks at the ball, and puts it over the bar and most of the stand. {club} score from the goal kick, more or less. They will put your stare on a mug.",
          { star: 1, fans: 20, media: 18, form: 10, confidence: 12, followers: 0.5 },
        ],
        lose: [
          "He doesn't blink. He rolls it into the corner while you stand there like a man waiting for a lift.",
          { form: -5, confidence: -5, media: 6 },
        ],
      },
    ],
  },
};

/**
 * The play-offs, played rather than reported: a semi-final over two legs told in one decision,
 * and then - for the side that gets through - the final in three parts. Written so that every
 * line is true for a goalkeeper as well.
 */
export const PLAYOFF_SEMI: CardDef = {
  id: "po_semi",
  title: "[The Play-Off Semi-Final|Two Legs In May|One More Week]",
  body: "{club} finished {poPlace}, which means the play-offs: {poOpp}, home and away, four days apart. Everything from August until now has been a qualifying round for this. The first leg finished one each. The second is tonight, the ground is full an hour before kick-off, and {mgr} has said his piece and left the room so that the players can say theirs.",
  choices: [
    {
      label: "Keep it simple. Do your own job, properly, for ninety minutes.",
      check: { cat: "ment", diff: -4, bonus: { Professional: 10, Quiet: 8, "Brick Wall": 4 } },
      win: [
        "It is not a classic. It is a night of everybody doing their job and nobody doing anybody else's, and {club} win it 1-0 with a scrappy one on the hour. 2-1 on aggregate. The pitch invasion is led by a man in his sixties.",
        { form: 6, trust: 6, fans: 6, confidence: 4, flag: "po_semi" },
      ],
      lose: [
        "You do your job. Two of the others don't, on the same corner, in the eighty-eighth minute. {poOpp} win 1-0 on the night and 2-1 on aggregate, and the season ends on a Thursday with the kit still wet.",
        { form: -6, morale: -6 },
      ],
    },
    {
      label: "Take the game to them from the first whistle.",
      check: { cat: "phys", diff: -7, bonus: { Engine: 10, Leader: 8, "Pace Merchant": 6 } },
      win: [
        "{club} are at them from the kick-off and never let them settle. It is 2-0 by half-time and it stays 2-0. 3-1 on aggregate, and the manager of {poOpp} shakes your hand first.",
        { form: 8, fans: 10, trust: 4, confidence: 6, flag: "po_semi" },
      ],
      lose: [
        "{club} are at them from the kick-off, and out on their feet by the hour. {poOpp} score twice late on against legs that have nothing left. Beaten 2-0, 3-1 on aggregate.",
        { form: -6, fitness: -4, morale: -6 },
      ],
    },
    {
      label: "Stand up in the dressing room. Say what it means.",
      only: ["Leader", "Showman", "Maverick", "Cross Claimer"],
      check: { cat: "ment", diff: -6 },
      win: [
        "You say something about the people who travelled to all twenty-three away games. Nobody speaks for a moment, and then everybody does. {club} win 2-1 on the night, 3-2 on aggregate, and three of them tell the television it was down to you.",
        { form: 8, fans: 8, trust: 8, media: 6, flag: "po_semi" },
      ],
      lose: [
        "You say something about the people who travelled. It is a good speech. {poOpp} have not heard it, and win 2-0 on the night, 3-1 on aggregate. Nobody mentions the speech again, which is kind.",
        { form: -6, morale: -8, trust: -2 },
      ],
    },
  ],
};

BIG_MATCHES.push({
  id: "bm_playoff",
  where: "cup",
  // Dealt by the engine when the table says so, never by chance.
  when: () => false,
  memory: [
    "the play-off final, and going up through it",
    "the play-off final, which is the worst way there is to lose a football match",
  ],
  end: {
    W: "Promoted, through the play-offs, which everybody agrees is the best way to do it once it's over. Somebody has the trophy and somebody else has {mgr} on their shoulders.",
    D: "",
    L: "Forty-odd games, and it comes down to this, and this is how it comes down. The other end is a wall of noise. You stay on the pitch and watch them go up the steps, because that's what you do.",
  },
  acts: [
    {
      id: "bm_playoff_1",
      title: "The Play-Off Final: The Walk Out",
      body: "The play-off final: {club} against {poOpp}, at the national stadium, for a place in {poUp}. {poRich} Half the town is behind one goal. The first twenty minutes of a final are played at a speed nobody can keep up, by people who have forgotten how to breathe.",
      choices: [
        {
          label: "Get a touch. Any touch. Settle.",
          check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8 } },
          win: [
            "Something simple, then something else simple. By the quarter hour your heart has come back down and {club} are playing. They score on twenty-four minutes, from a move that started with you.",
            { form: 2, trust: 4, confidence: 4 },
          ],
          lose: [
            "Your first involvement is a loose one, and {poOpp} are a side who have been waiting all season for a loose one. They don't need a second invitation.",
            { form: -2, confidence: -5 },
          ],
        },
        {
          label: "Make the first tackle count. Let them know.",
          check: { cat: "phys", diff: -1, bonus: { "Brick Wall": 10, Engine: 8, Leader: 6 } },
          win: [
            "You win the first fifty-fifty of the afternoon so cleanly that your own end gets up for it. {club} take the game by the collar and score from the corner that follows.",
            { fans: 6, form: 3 },
          ],
          lose: [
            "You win the first fifty-fifty and the referee disagrees. From the free kick, with half your side still arguing, {poOpp} score.",
            { form: -2, trust: -2 },
          ],
        },
      ],
    },
    {
      id: "bm_playoff_2",
      title: "The Play-Off Final: Half-Time",
      body: "Half-time, and it's {score}. The dressing room is the size of a ballroom. {mgr} is [saying 'same again', whatever the score is|drawing something nobody can follow|looking round the room for somebody to say it for him]. Forty-five minutes from {poUp}, or from doing all this again next August.",
      choices: [
        {
          label: "Say it. The room needs somebody to.",
          only: ["Leader", "Showman", "Maverick", "Cross Claimer"],
          check: { cat: "ment", diff: 2 },
          win: [
            "You don't remember exactly what you said; something about the coach home, and which kind of coach home it was going to be. {club} score within five minutes of the restart.",
            { trust: 6, fans: 4, form: 2 },
          ],
          lose: [
            "You say it. It comes out as a list of things people did wrong, with names. {club} go back out arguing and concede before they've stopped.",
            { trust: -5, form: -2 },
          ],
        },
        {
          label: "Say nothing. Drink the water. Go again.",
          check: { cat: "phys", diff: 1, bonus: { Professional: 8, Engine: 8, Quiet: 8 } },
          win: [
            "The second half is yours on legs alone. On the hour {poOpp} are a yard slower than they were, and {club} find the gap and score through it.",
            { form: 3, fitness: -3, trust: 3 },
          ],
          lose: [
            "The pitch is a great deal bigger than the one at home, and around the hour your legs find out. {poOpp} score down the side you had been looking after.",
            { form: -2, fitness: -4 },
          ],
        },
      ],
    },
    {
      id: "bm_playoff_3",
      title: "The Play-Off Final: The Last Ten Minutes",
      body: "Eighty minutes gone and it's {score}. Nobody in either end has sat down for a long time. Everything is cramp and shouting. The next thing that happens will be the thing the whole season is remembered for, and it is coming your way.",
      choices: [
        {
          label: "Demand the ball. Be the one who decides it.",
          check: {
            cat: "ovr",
            diff: -3,
            bonus: { Leader: 8, Showman: 8, Maverick: 8, Poacher: 6 },
          },
          win: [
            "Everything {club} do for ten minutes goes through you, and in the eighty-seventh it tells: one more attack, one more goal, and a noise from behind it that you'll be able to hear for years.",
            { fans: 14, form: 10, media: 10, confidence: 8 },
          ],
          lose: [
            "You want it too much. You're caught in possession on halfway, and {poOpp} go the other way with numbers and score.",
            { fans: -4, form: -8, confidence: -6 },
          ],
        },
        {
          label: "Keep your shape. Let them make the mistake.",
          check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, "Brick Wall": 6 } },
          win: [
            "You hold your ground while everybody else loses theirs. It's {poOpp} who blink, in the eighty-ninth, and {club} break on them and score. You were forty yards from the goal and it was still yours.",
            { fans: 8, form: 8, trust: 8 },
          ],
          lose: [
            "You keep your shape. The man next to you doesn't, and {poOpp} score through the space between you. You'll both see it every time you close your eyes until August.",
            { fans: -3, form: -7, trust: -2 },
          ],
        },
      ],
    },
  ],
});

/** The play-off final from between the posts: a keeper is never asked to win a tackle or score. */
Object.assign(BIG_GK, {
  bm_playoff_1: {
    choices: [
      {
        label: "Get your hands on the ball early. Any way you can.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, "Shot-Stopper": 6 } },
        win: [
          "A back-pass, a catch, a throw. Nothing anybody will remember. By the quarter hour your heart has come back down, and {club} score on twenty-four minutes from a move that began with you rolling it out.",
          { form: 2, trust: 4, confidence: 4 },
        ],
        lose: [
          "Your first touch of the afternoon is a punch that goes straight up in the air, and {poOpp} are a side who have been waiting all season for exactly that. They don't need a second invitation.",
          { form: -2, confidence: -5 },
        ],
      },
      {
        label: "Come for the first cross. Let them know whose box it is.",
        check: { cat: "phys", diff: -1, bonus: { "Cross Claimer": 12, Leader: 6, "Brick Wall": 6 } },
        win: [
          "You take the first cross of the afternoon above everybody, so cleanly that your own end gets up for it. {club} break from your throw, win a corner and score from it.",
          { fans: 6, form: 3 },
        ],
        lose: [
          "You come for the first cross of the afternoon and arrive a moment after their centre-forward. {poOpp} score, and you spend the celebration looking at your gloves.",
          { form: -2, trust: -2 },
        ],
      },
    ],
  },
  bm_playoff_2: {
    choices: [
      {
        label: "Say it. The room needs somebody to.",
        only: ["Leader", "Showman", "Maverick", "Cross Claimer"],
        check: { cat: "ment", diff: 2 },
        win: [
          "You don't remember exactly what you said; something about the coach home, and which kind of coach home it was going to be. {club} score within five minutes of the restart.",
          { trust: 6, fans: 4, form: 2 },
        ],
        lose: [
          "You say it. It comes out as a list of things the back four did wrong, with names. {club} go back out arguing and concede before they've stopped.",
          { trust: -5, form: -2 },
        ],
      },
      {
        label: "Say nothing. Drink the water. Watch their striker's runs again in your head.",
        check: { cat: "ment", diff: 1, bonus: { Professional: 8, Quiet: 8, "Shot-Stopper": 8 } },
        win: [
          "You have worked him out. On the hour he goes through, shapes to go round you, and finds you already there. {club} go up the other end from your throw and score.",
          { form: 3, trust: 3 },
        ],
        lose: [
          "You have worked him out, you think. On the hour he goes through and does the other thing. {poOpp} score.",
          { form: -2, confidence: -3 },
        ],
      },
    ],
  },
  bm_playoff_3: {
    body: "Eighty minutes gone and it's {score}. Nobody in either end has sat down for a long time. Everything is cramp and shouting. The next thing that happens will be the thing the whole season is remembered for, and it is coming straight at your goal.",
    choices: [
      {
        label: "Come off your line and take charge of it.",
        check: { cat: "ovr", diff: -3, bonus: { "Cross Claimer": 8, Leader: 8, Showman: 6 } },
        win: [
          "You come through a crowd for a corner in the eighty-seventh, hold it, and throw it forty yards before anybody has turned round. One attack, one goal for {club}, and a noise from behind you that you'll be able to hear for years.",
          { fans: 14, form: 10, media: 10, confidence: 8 },
        ],
        lose: [
          "You come for a corner you were never going to reach. {poOpp} head it into the goal you have just left.",
          { fans: -4, form: -8, confidence: -6 },
        ],
      },
      {
        label: "Stay on your line. Make them beat you.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, "Shot-Stopper": 8 } },
        win: [
          "You stay where you are while everybody else loses their heads. The shot, in the eighty-ninth, is low and to your left, and you are down to it. {club} break from the rebound and score. You were a hundred yards from the goal and it was still yours.",
          { fans: 8, form: 8, trust: 8 },
        ],
        lose: [
          "You stay on your line. The shot takes a deflection off your own centre-half and goes in off the post. {poOpp} score, and you'll both see it every time you close your eyes until August.",
          { fans: -3, form: -7, trust: -2 },
        ],
      },
    ],
  },
});
