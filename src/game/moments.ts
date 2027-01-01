import { clubInfo, derbyRival, myClub } from "./core";
import { penSave } from "./keeper";
import type { CardDef, Position } from "./types";
import { MORE_MOMENTS, MORE_TOURNAMENT } from "./more/moments";

const OUTFIELD: Position[] = ["CB", "FB", "DM", "CM", "AM", "W", "ST"];
const FORWARD: Position[] = ["CM", "AM", "W", "ST"];
const BACK: Position[] = ["GK", "CB", "FB", "DM"];

export const MOMENTS: CardDef[] = [
  {
    id: "derby",
    title: "Derby Day",
    // Only against the actual old enemy: a long trip to the other end of the country is not a derby.
    when: (g) => derbyRival(g) !== null,
    body: "{rival} at home. Everybody you know has been unbearable all week. [Your barber refused to finish the cut until you promised a win.|A man at the petrol station shouted something anatomical.|Your neighbour has put a scarf on his dog.]",
    choices: [
      {
        label: "Play it cool. It's just another game.",
        check: { cat: "ment", bonus: { Professional: 10, Quiet: 8 } },
        win: [
          "You play as though it is a Tuesday in pre-season. Calm, tidy, a quiet eight out of ten. {club} win and you are home before the pubs turn.",
          { form: 8, trust: 8, fans: 5, rating: 0.08 },
        ],
        lose: [
          "It was not just another game. It went past you at some speed. The local paper gives you a five and calls it generous.",
          { form: -8, fans: -5, trust: -3 },
        ],
      },
      {
        label: "Go in hard, early. Let them know you're there.",
        check: { cat: "phys", bonus: { "Brick Wall": 12, Engine: 6, Leader: 6 } },
        win: [
          "A thunderous but technically legal challenge in the second minute. The crowd makes a noise usually reserved for goals. {rival} are never quite the same.",
          { fans: 12, form: 8, trust: 4, grow: "phys" },
        ],
        lose: [
          "The referee, a man with no feel for occasion, produces a red card after eleven minutes. You watch the defeat from a very quiet dressing room.",
          { fans: -6, trust: -12, form: -10, media: -4, missed: 0.06 },
        ],
      },
      {
        label: "Wind up the away end. Then back it up.",
        only: ["Showman", "Maverick"],
        check: { cat: "tech", diff: -2, bonus: { Showman: 6 } },
        win: [
          "You cup an ear at the away end during the warm-up, then {star} in front of it. Somewhere, a banner is being commissioned.",
          { fans: 15, media: 10, form: 10, star: 1 },
        ],
        lose: [
          "You cup an ear at the away end. They are still singing about it at full time, three-nil up.",
          { fans: -8, media: 6, form: -8, morale: -6 },
        ],
      },
    ],
  },
  {
    id: "cup_giant",
    title: "The Cup Tie",
    when: (g) => myClub(g).league.base < 66,
    body: "[Third round|Fourth round|A second-round tie nobody expected to matter], at home to {giant}. Their coach is worth more than your ground. The cameras are here, quietly hoping.",
    choices: [
      {
        label: "Treat it like a cup final. Leave nothing.",
        check: { cat: "phys", bonus: { Engine: 10, Professional: 6, Leader: 6 } },
        win: [
          "You run until your legs file a complaint. {club} win 1-0 and a pundit calls it 'the magic of the cup' as if he'd just thought of it.",
          { fans: 14, media: 12, form: 10, cup: 1, trust: 6, rating: 0.1 },
        ],
        lose: [
          "You leave nothing, and it turns out nothing was required: they score four. Their fans applaud you off, which is somehow worse.",
          { form: -4, fitness: -4, fans: 2 },
        ],
      },
      {
        label: "Try something outrageous. They'll never expect it.",
        check: { cat: "tech", diff: -4, bonus: { Technician: 10, Maverick: 8, Showman: 6 } },
        win: [
          "You {star} with something you have only ever attempted in the garden. It is replayed nineteen times before the adverts.",
          { media: 18, fans: 12, form: 12, star: 1, cup: 1, grow: "tech" },
        ],
        lose: [
          "The outrageous thing goes into the car park. {mgr} asks, quite calmly, what that was. You do not have an answer.",
          { trust: -8, form: -6, media: 3 },
        ],
      },
      {
        label: "Enjoy the day. Swap shirts with someone famous.",
        win: [
          "You lose 3-0 and get a Premier League shirt out of it. It doesn't fit and you will never wash it.",
          { morale: 8, fans: -3, trust: -3 },
        ],
      },
    ],
  },
  {
    id: "fa_qualifier",
    title: "The Fourth Qualifying Round",
    when: (g) => myClub(g).league.base <= 52 && myClub(g).league.country === "ENG",
    body: "FA Cup, fourth qualifying round. Win and {club} are in the hat for the first round proper, with the league clubs, the cameras and a cheque that would [pay for the floodlights|fix the clubhouse roof|cover the wage bill until March]. [The chairman has ironed a tie.|The tea hut has ordered double.|A man from the local paper has brought an actual photographer.]",
    choices: [
      {
        label: "Run yourself into the ground. It's the Cup.",
        check: { cat: "phys", bonus: { Engine: 10, Leader: 6, Professional: 6 } },
        win: [
          "You cover every blade, including some belonging to next door's garden. {club} win 2-1 and on Monday night you watch the draw on a phone propped against a ketchup bottle. {giant}, away.",
          { fans: 14, media: 10, form: 10, cup: 1, trust: 6, rating: 0.1 },
        ],
        lose: [
          "You run until you can't, and it finishes 0-1 to a deflection off somebody's shin. The chairman takes his tie off very slowly.",
          { form: -4, fitness: -5, fans: 3 },
        ],
      },
      {
        label: "Go looking for the goal that gets you on the telly.",
        check: { cat: "tech", diff: -3, bonus: { Poacher: 10, Maverick: 8, Showman: 6 } },
        win: [
          "You {star}, and for one evening you are a clip on the national highlights, described as 'the part-time {pos}'. Your boss lets you start late on Monday.",
          { media: 16, fans: 12, form: 12, star: 1, cup: 1 },
        ],
        lose: [
          "You shoot from everywhere. One of them is found in the car park of the bowls club. {club} go out, and the cheque goes with them.",
          { trust: -6, form: -6, fans: -3 },
        ],
      },
      {
        label: "Keep it tight, take it to a replay, split the gate.",
        only: ["Professional", "Quiet", "Brick Wall"],
        win: [
          "Nil-nil, a second gate and a Tuesday-night replay under lights that work on three sides. The treasurer shakes your hand twice.",
          { trust: 8, moneyW: 3, form: 4, cup: 1 },
        ],
      },
    ],
  },
  {
    id: "fa_trophy",
    title: "The Trophy Run",
    when: (g) => myClub(g).league.cup === "FA Trophy",
    body: "The FA Trophy, [third round|fourth round|quarter-final], away at {minnow}. It is a Tuesday, the coach leaves at [one|half twelve|noon], and [four of the lads couldn't get the afternoon off|the left-back is coming straight from a shift|the kit man is also the physio tonight]. Wembley is, technically, three wins away.",
    choices: [
      {
        label: "Take it seriously. It's the only Wembley on offer.",
        check: { cat: "ment", bonus: { Leader: 10, Professional: 8 } },
        win: [
          "You drag eleven tired men through it, 1-0, and somebody starts a song about Wembley on the coach home. It lasts as far as the services.",
          { fans: 10, form: 8, trust: 8, cup: 1, rating: 0.08 },
        ],
        lose: [
          "You take it seriously. Nobody else on either side does. Out on penalties in front of 214 people and a dog.",
          { form: -5, morale: -4 },
        ],
      },
      {
        label: "Try the thing you have been practising.",
        check: { cat: "tech", diff: -2, bonus: { Technician: 10, Maverick: 8 } },
        win: [
          "It comes off. You {star}, in front of almost nobody, and the one person filming it had his thumb over the lens. You know, though.",
          { form: 12, star: 1, cup: 1, confidence: 6, grow: "tech" },
        ],
        lose: [
          "It does not come off. It comes off the corner flag. {mgr} asks whether you practise that, and seems sorry to hear that you do.",
          { trust: -6, form: -5 },
        ],
      },
      {
        label: "Save your legs for Saturday.",
        win: [
          "You jog through it and {club} go out without much fuss. You are fresh for the league, and the treasurer will not look at you.",
          { fitness: 6, fans: -4, trust: -3 },
        ],
      },
    ],
  },
  {
    id: "cup_banana",
    title: "The Banana Skin",
    when: (g) => myClub(g).league.base >= 66,
    body: "Cup tie, away at {minnow}, [where the pitch has a slope you could ski down|whose away dressing room is a portable cabin|where the dugout is a bus shelter]. The cameras are here hoping you lose.",
    choices: [
      {
        label: "Be professional. Get through, get on the bus.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 10, Quiet: 5 } },
        win: [
          "An entirely forgettable 2-0. {mgr} says 'job done' eleven times in the post-match interview. That is the highest praise he has.",
          { trust: 8, form: 5, cup: 1 },
        ],
        lose: [
          "Their centre-half is a plumber. He marks you out of the game and then offers to look at your boiler. {club} go out on penalties.",
          { trust: -6, form: -8, media: -8, fans: -5 },
        ],
      },
      {
        label: "Demand the ball and run the game.",
        only: ["Playmaker", "Technician", "Leader"],
        check: { cat: "tech", diff: 4 },
        win: [
          "You see more of the ball than their goalkeeper, who sees quite a lot. Four-nil. One of their fans asks for your shirt and you give it to him.",
          { trust: 8, form: 10, fans: 6, assists: 1, cup: 1, rating: 0.1 },
        ],
        lose: [
          "You demand the ball. On that pitch it arrives at shin, knee and face height, in that order. You lose 1-0 to a goal off somebody's backside.",
          { form: -8, media: -8, trust: -4 },
        ],
      },
      {
        label: "Ask to be rested. The league matters more.",
        win: [
          "You watch from the stand in a big coat. {club} scrape through. A man behind you says you 'don't fancy it', loudly, twice.",
          { fitness: 6, trust: -5, fans: -4 },
        ],
      },
    ],
  },
  {
    id: "pen90",
    title: "Penalty, 90th Minute",
    pos: OUTFIELD,
    body: "All square, and the referee points to the spot. The regular taker is [off injured|suddenly fascinated by his bootlaces|pointing at you]. The ball is in your hands.",
    choices: [
      {
        label: "Pick a corner. Hit it properly.",
        // About three penalties in four go in, a few more for a man who practises them.
        check: {
          cat: "tech",
          p: (g) =>
            0.75 +
            (["Poacher", "Technician"].includes(g.player.trait) ? 0.05 : 0) +
            (g.player.personality === "Professional" ? 0.03 : 0) +
            (g.meters.confidence - 50) / 500,
        },
        win: [
          "Low, hard, side netting. The keeper goes the right way and it doesn't matter. You are underneath nine team-mates within four seconds.",
          { form: 12, fans: 10, trust: 8, star: 1, grow: "ment" },
        ],
        lose: [
          "Low, hard, post. The noise the ball makes will stay with you for some years. The keeper pats you on the head, which is worse.",
          { form: -12, fans: -6, morale: -8 },
        ],
      },
      {
        label: "Down the middle. He'll dive.",
        check: {
          cat: "ment",
          p: (g) =>
            0.62 +
            (["Maverick", "Showman"].includes(g.player.personality) ? 0.05 : 0) +
            (g.meters.confidence - 50) / 500,
        },
        win: [
          "He dives. You don't. The ball goes in at roughly walking pace and the stadium loses its mind. {mgr} has aged visibly.",
          { form: 12, fans: 14, media: 8, star: 1, grow: "ment" },
        ],
        lose: [
          "He does not dive. He simply stands there, like a man waiting for a bus, and catches it. You would like the ground to open. It declines.",
          { form: -14, fans: -8, media: -6, morale: -8 },
        ],
      },
      {
        label: "Hand it to someone else.",
        win: [
          "You give the ball to {mate}, who scores the winner, and is very gracious about it in a way you will remember for a long time.",
          { trust: -4, fans: -4, morale: -5 },
        ],
      },
    ],
  },
  {
    id: "pen90_gk",
    title: "Penalty Against, 90th Minute",
    pos: ["GK"],
    body: "{club} are one up and the referee has given them a penalty for [a handball only he saw|a dive of real artistic merit|reasons he will take to his grave]. Their taker hasn't missed all season.",
    choices: [
      {
        label: "Stay big. Stand up as long as you can.",
        check: { cat: "ment", p: (g) => penSave(g, g.player.personality === "Quiet" ? 0.03 : 0) },
        win: [
          "He waits for you to move. You don't. He panics and hits it straight at your shins. It counts.",
          { form: 12, fans: 12, trust: 10, star: 1, grow: "ment" },
        ],
        lose: [
          "You stand up beautifully. He rolls it into the corner you were not standing in. Nobody blames the keeper for a penalty.",
          { form: -2, morale: -2 },
        ],
      },
      {
        label: "You've done the homework. Go early, go left.",
        check: {
          cat: "phys",
          p: (g) => penSave(g, g.player.personality === "Professional" ? 0.04 : 0.01),
        },
        win: [
          "Left it is. Full stretch, fingertips, round the post. You are buried under ten outfield players, one of whom is crying.",
          { form: 14, fans: 12, trust: 8, star: 1, grow: "phys" },
        ],
        lose: [
          "He goes right. The homework, it turns out, was from last season.",
          { form: -2, morale: -2 },
        ],
      },
      {
        label: "Do the wobbly legs.",
        only: ["Showman", "Maverick"],
        check: { cat: "ment", p: (g) => penSave(g, -0.02) },
        win: [
          "You do the wobbly legs. He blazes it into the upper tier. You will be shown this clip at your own wedding.",
          { form: 12, fans: 16, media: 14, star: 1 },
        ],
        lose: [
          "You do the wobbly legs. He scores, then does them back at you. It has four million views by morning.",
          { form: -10, media: -8, fans: -6, trust: -6 },
        ],
      },
    ],
  },
  {
    id: "sub10",
    title: "Ten Minutes Left",
    when: (g) => g.role === "Bench" || g.role === "Rotation",
    body: "{mgr} turns to the bench, looks straight past two more obvious options, and points at you. 'Go on then. Do something.'",
    choices: [
      {
        label: "Keep it simple. Don't lose the ball.",
        check: { cat: "ment", diff: 5, bonus: { Professional: 8, Quiet: 8 } },
        win: [
          "Eleven passes, eleven completed, one sensible foul. {mgr} nods at you afterwards. In his language this is a sonnet.",
          { trust: 10, form: 6 },
        ],
        lose: [
          "Your first touch goes out for a throw-in. So does your second. The third is a back-pass that makes the keeper swear in two languages.",
          { trust: -8, form: -6, morale: -5 },
        ],
      },
      {
        label: "Try to win it on your own.",
        check: { cat: "tech", diff: -3, bonus: { Maverick: 10, Showman: 6, Poacher: 8 } },
        win: [
          "You take the ball off your own team-mate and {star}. Nobody mentions the first part afterwards.",
          { trust: 12, fans: 12, form: 12, media: 6, star: 1 },
        ],
        lose: [
          "You try to beat four men. You beat one, twice. {mgr} writes something down, which he never does.",
          { trust: -10, form: -6 },
        ],
      },
      {
        label: "Run at the tired full-back. Repeatedly.",
        only: ["Pace Merchant", "Engine"],
        check: { cat: "phys", diff: 5 },
        win: [
          "He has played eighty minutes; you have played none. It is not a fair contest and you do not make it one. Two crosses, one goal.",
          { trust: 12, fans: 8, form: 10, assists: 1, grow: "phys" },
        ],
        lose: [
          "He may be tired but he is also six foot three and from Rotherham. You bounce off him three times and then the whistle goes.",
          { trust: -4, form: -4 },
        ],
      },
    ],
  },
  {
    id: "contract_year",
    title: "Contract Year",
    when: (g) => g.contractYears === 1,
    body: "Your deal is up in the summer and everyone knows it. [Scouts are in the stand, doing a poor job of looking like fans.|Your agent has started texting during matches.|The chairman has begun calling you 'son'.]",
    choices: [
      {
        label: "Play for the team. The rest follows.",
        check: { cat: "ovr", diff: 3, bonus: { Professional: 10, Leader: 8, Engine: 5 } },
        win: [
          "You have your most consistent run of the season. The word 'reliable' appears in three match reports, which is footballing code for 'pay the man'.",
          { trust: 12, form: 10, fans: 6, rating: 0.12 },
        ],
        lose: [
          "You play for the team. The team, regrettably, is not very good, and nobody remembers who the tidy one was.",
          { form: -3, morale: -4 },
        ],
      },
      {
        label: "Play for the shop window.",
        check: { cat: "tech", bonus: { Showman: 10, Maverick: 6, Poacher: 6 } },
        win: [
          "You take every free kick, most of the throw-ins and one goal kick. It works: you {star} and your agent's phone melts.",
          { media: 14, form: 10, trust: -4, star: 1 },
        ],
        lose: [
          "You shoot from everywhere, including once from inside your own half. The scouts leave at half time.",
          { media: -6, trust: -10, form: -8 },
        ],
      },
      {
        label: "Tell the gaffer you want it sorted. Now.",
        check: { cat: "ment", diff: -2, bonus: { Leader: 10, Professional: 4 } },
        win: [
          "{mgr} respects the directness. He says he'll 'have a word upstairs', and for once that isn't a euphemism.",
          { trust: 8, morale: 10 },
        ],
        lose: [
          "{mgr} says contracts are 'above his pay grade' and drops you for a fortnight to underline the point.",
          { trust: -8, morale: -8, form: -5 },
        ],
      },
    ],
  },
  {
    id: "debut",
    title: "Debut",
    when: (g) => g.clubSeasons === 0 && g.history.length === 0,
    body: "Your first start for {club}. [The shirt is a size too big.|The kit man has spelled your name wrong.|The programme lists you in a different position.] Your stomach is doing things.",
    choices: [
      {
        label: "First touch simple. Grow into it.",
        check: { cat: "ment", diff: 5, bonus: { Professional: 8, Quiet: 8 } },
        win: [
          "A quiet first ten, a tidy first half, and by the hour you look like you've been here years. A man in row F announces you'll 'do'.",
          { trust: 10, fans: 8, form: 8 },
        ],
        lose: [
          "The first touch is simple. It is also straight to their striker. You spend the rest of the afternoon apologising with your eyebrows.",
          { trust: -6, fans: -4, form: -8 },
        ],
      },
      {
        label: "Announce yourself.",
        check: { cat: "ovr", diff: -3, bonus: { Showman: 10, Maverick: 6, "Pace Merchant": 5 } },
        win: [
          "Inside twenty minutes you {star}. The stadium announcer gets your name wrong, joyfully, at great volume.",
          { fans: 16, form: 12, media: 8, trust: 6, star: 1 },
        ],
        lose: [
          "You announce yourself with a forty-yard shot that hits a steward. He is fine. Your reputation needs a few weeks.",
          { fans: -5, form: -6, trust: -4 },
        ],
      },
      {
        label: "Organise everyone. Loudly.",
        only: ["Leader"],
        check: { cat: "ment", diff: 3 },
        win: [
          "Ninety minutes of pointing. By the end, players ten years older are going where you tell them. {mgr} looks thoughtful.",
          { trust: 14, form: 8, fans: 6 },
        ],
        lose: [
          "The club captain asks, during a break in play, exactly who you think you are. It is a fair question on day one.",
          { trust: -4, morale: -5 },
        ],
      },
    ],
  },
  {
    id: "new_shirt",
    title: "[New Shirt, Same Nerves|First Game In New Colours|Meet The New Lot]",
    when: (g) => g.clubSeasons === 0 && g.history.length > 0 && g.flags["returned"] !== g.year,
    body: "Your first game for {club}. [The home end is working out what to think of you.|Somebody has already made up a song, and it doesn't scan.|Your new team-mates still call you by your old club's name.] You've done this before, at {old}. It doesn't feel like it.",
    choices: [
      {
        label: "Do the simple things well. Let them come to you.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 8, Quiet: 6 } },
        win: [
          "Nothing flash, nothing wrong. By half-time the man behind the dugout has stopped asking who you are and started telling people.",
          { trust: 8, fans: 6, form: 6 },
        ],
        lose: [
          "You are so careful that you become invisible. The match report lists you among the substitutes. You started.",
          { fans: -3, form: -5 },
        ],
      },
      {
        label: "Give them something to remember from day one.",
        check: { cat: "ovr", diff: -2, bonus: { Showman: 10, Maverick: 6 } },
        win: [
          "Twenty-five minutes in, you {star}. The song is improved on the spot and now very nearly scans.",
          { fans: 14, form: 10, media: 6, star: 1 },
        ],
        lose: [
          "You try the thing that worked at {old}. It turns out to have been {old}'s thing, not yours.",
          { fans: -5, form: -6, trust: -3 },
        ],
      },
      {
        label: "Find the captain. Ask what he needs from you.",
        only: ["Leader", "Professional", "Engine"],
        win: [
          "He needs you to run, and to stop asking questions. You do both. {mgr} nods at something on his clipboard.",
          { trust: 12, form: 6 },
        ],
      },
    ],
  },
  {
    id: "new_shirt_b",
    title: "[The Number They Gave You|Somebody Else's Peg|Squad Photo, Back Row]",
    when: (g) => g.clubSeasons === 0 && g.history.length > 0 && g.flags["returned"] !== g.year,
    body: "First home game at {club}. [The shirt number belonged to a man they still talk about.|The kit man has spelt your name his own way.|The programme has printed last season's photo of you, in {old}'s colours.] {mgr} has put you straight in. The crowd would like to know why.",
    choices: [
      {
        label: "Win the first tackle. Everything else follows.",
        check: { cat: "phys", diff: 2, bonus: { "Brick Wall": 10, Engine: 8, Leader: 4 } },
        win: [
          "Ninety seconds in, you win a ball you had no right to. The stand makes the noise that means 'he'll do'. It is the best review you will get all year.",
          { fans: 10, trust: 8, form: 6 },
        ],
        lose: [
          "Ninety seconds in, you arrive slightly after the ball and slightly before the referee's whistle. A yellow card and a murmur.",
          { fans: -4, trust: -4, form: -4 },
        ],
      },
      {
        label: "Ask for the ball, every time, until they trust you with it.",
        check: { cat: "tech", bonus: { Playmaker: 10, Technician: 8, Showman: 4 } },
        win: [
          "By the hour they are giving it to you without looking. You {star}, and a man in the front row decides he was in favour of the signing all along.",
          { fans: 12, form: 10, star: 1, media: 4 },
        ],
        lose: [
          "You ask for it and lose it, twice, in the same spot. The third time nobody passes. That is a kind of feedback.",
          { fans: -5, form: -6 },
        ],
      },
      {
        label: "Keep your head down and learn everybody's name.",
        only: ["Quiet", "Professional"],
        win: [
          "A seven out of ten and four new first names. {mate} gives you a lift home and tells you which of the others to ignore.",
          { trust: 8, morale: 6, form: 4 },
        ],
      },
    ],
  },
  {
    id: "new_shirt_c",
    title: "[Away First|New Club, Old Ground|First Trip On The New Coach]",
    when: (g) => g.clubSeasons === 0 && g.history.length > 0 && g.flags["returned"] !== g.year,
    body: "Your first game for {club} is away from home, which nobody mentioned when you signed. [You don't know where to sit on the coach.|The card school has let you in, and is taking your money.|You are rooming with {mate}, who snores in a regional accent.] Nine hundred travelling supporters are waiting to see what was bought.",
    choices: [
      {
        label: "Go and applaud the away end before kick-off.",
        check: { cat: "ment", diff: 4, bonus: { Showman: 10, Leader: 6 } },
        win: [
          "They sing your name back at you, to a tune that needs work. You play like someone who has been here for years. A point, and a hand on the shoulder from {mgr}.",
          { fans: 12, form: 7, morale: 5 },
        ],
        lose: [
          "You applaud. They are still finding their seats. Then you give the ball away for the goal, and now they know exactly who you are.",
          { fans: -6, form: -6 },
        ],
      },
      {
        label: "Do the running nobody else fancies.",
        check: { cat: "phys", diff: 3, bonus: { Engine: 12, Professional: 6 } },
        win: [
          "You cover every yard of a pitch you have never seen before. The away end notices; away ends always do. A win, and a pat from the driver.",
          { fans: 9, trust: 9, form: 7, rating: 0.06 },
        ],
        lose: [
          "You run a great deal, mostly in the wrong direction, behind a winger who knows the slope. Beaten, and stiff on the coach home.",
          { form: -6, trust: -3, fitness: -2 },
        ],
      },
      {
        label: "Try something. They paid for something.",
        only: ["Maverick", "Showman", "Technician"],
        check: { cat: "tech", diff: -2 },
        win: [
          "From nowhere, you {star}. Nine hundred people who had never said your name out loud say it rather a lot.",
          { fans: 15, form: 10, star: 1, media: 5 },
        ],
        lose: [
          "It does not come off, in front of the only people who travelled. {mgr} mentions 'the basics' in his interview, without naming anybody.",
          { fans: -5, trust: -5, form: -5 },
        ],
      },
    ],
  },
  {
    id: "back_again",
    title: "[Second Debut|Same Peg, Different Man|Back Through The Same Door]",
    when: (g) => g.clubSeasons === 0 && g.flags["returned"] === g.year,
    body: "Your first game back at {club}. [The tea lady says you've got thin.|The man on the gate lets you in without a pass and says 'thought you'd be back'.|Your old seat in the dressing room has a new name on it; the owner has moved along without being asked.] Half the ground remembers you leaving. The other half remembers why.",
    choices: [
      {
        label: "Play as if you never went.",
        check: { cat: "ovr", diff: 2, bonus: { Professional: 8, Quiet: 6 } },
        win: [
          "Ten minutes in, it is as though no time has passed, except that you are better at it. The song comes back in the second half, word for word.",
          { fans: 14, form: 8, trust: 6, morale: 6 },
        ],
        lose: [
          "You go looking for the player they remember. He isn't there; he was younger. A quiet afternoon and a kind round of applause, which is worse.",
          { fans: -4, form: -6, confidence: -4 },
        ],
      },
      {
        label: "Give them a reason to forgive you.",
        check: { cat: "tech", diff: -1, bonus: { Showman: 10, Poacher: 8, Playmaker: 6 } },
        win: [
          "You {star}, in front of the end that sang the unkind song the day you left. All is forgiven by full time. Most of it, anyway.",
          { fans: 18, form: 10, media: 6, star: 1 },
        ],
        lose: [
          "You try too hard, which they can smell. Someone shouts that you should have stayed away. It's your uncle.",
          { fans: -6, form: -6 },
        ],
      },
      {
        label: "Find the supporters' bar afterwards and buy a round.",
        only: ["Leader", "Maverick", "Showman"],
        win: [
          "It costs a fortune and settles everything. By ten o'clock a man who called you a traitor on the internet is showing you photographs of his dog.",
          { fans: 12, morale: 8, moneyW: -1 },
        ],
      },
    ],
  },
  {
    id: "sixpointer",
    title: "The Six-Pointer",
    when: (g) => myClub(g).tier >= 3,
    body: "Late April. {club} are [two points above|level on points with|one place outside] the drop zone and today's opponents are right beside them. The chairman has been seen in the tunnel, which is never good.",
    choices: [
      {
        label: "Fight for everything. Ugly is fine.",
        check: { cat: "phys", diff: 3, bonus: { Engine: 10, "Brick Wall": 10, Leader: 5 } },
        win: [
          "It is a dreadful game of football and you are magnificent in it. One-nil, from a corner, off a shin. Nobody will ever watch it again and nobody needs to.",
          { fans: 12, trust: 10, form: 10, rating: 0.1, grow: "phys" },
        ],
        lose: [
          "You fight for everything and come away with roughly a third of it. A point apiece, which helps nobody, least of all the people who paid to watch.",
          { form: -4, fitness: -4 },
        ],
      },
      {
        label: "Be the one calm head out there.",
        check: { cat: "ment", bonus: { Professional: 10, Quiet: 8, Playmaker: 8 } },
        win: [
          "While twenty-one other people panic, you put your foot on the ball. It's contagious. {club} play their best half of the season and win 2-0.",
          { trust: 12, form: 10, fans: 8, assists: 1, grow: "ment" },
        ],
        lose: [
          "You put your foot on the ball. Their number eight takes it, and your dignity, and they score from it.",
          { trust: -8, fans: -8, form: -10 },
        ],
      },
      {
        label: "Tell the dressing room you'll win it for them.",
        only: ["Showman", "Leader", "Maverick"],
        check: { cat: "ovr", diff: -2 },
        win: [
          "You say it, and then - which is the unusual part - you do it. You {star}. The kit man hugs you. He does not hug.",
          { fans: 16, trust: 10, form: 12, media: 8, star: 1 },
        ],
        lose: [
          "You say it. Ninety goalless minutes later, {mate} asks if the offer still stands.",
          { trust: -6, morale: -8, form: -6 },
        ],
      },
    ],
  },
  {
    id: "run_in",
    title: "The Run-In",
    when: (g) => myClub(g).tier <= 2,
    body: "{LeftGames} left and {club} are still in it. The dressing room has gone quiet in the way dressing rooms do when people start doing sums.",
    choices: [
      {
        label: "Same routine. Same breakfast. Change nothing.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 12, Quiet: 6 } },
        win: [
          "Porridge, banana, win. Porridge, banana, win. You are extremely boring until the last day of the season and it is worth every minute.",
          { form: 12, trust: 8, rating: 0.12, cup: 1 },
        ],
        lose: [
          "Porridge, banana, nil-nil. The routine survives intact. The title challenge less so.",
          { form: -6, morale: -6 },
        ],
      },
      {
        label: "Demand the ball. This is what you're here for.",
        check: { cat: "tech", bonus: { Playmaker: 10, Technician: 8, Poacher: 8, Leader: 5 } },
        win: [
          "Every attack goes through you, and most of them go somewhere. You {star} in the big one. People in the stand are hugging strangers.",
          { form: 14, fans: 14, media: 10, star: 1, cup: 1, grow: "ment" },
        ],
        lose: [
          "You demand the ball and receive it, along with two defenders, every time. {club} blink first.",
          { form: -8, fans: -5, morale: -6 },
        ],
      },
      {
        label: "Organise a team night out to ease the tension.",
        only: ["Maverick", "Showman", "Leader"],
        check: { cat: "ment", diff: -3 },
        win: [
          "Go-karting, then a curry. {mate} cries laughing at something that wasn't that funny. On Saturday the team plays like it has remembered football is a game.",
          { morale: 12, form: 10, trust: 4, fans: 4, cup: 1 },
        ],
        lose: [
          "Go-karting. {mate} breaks a wrist on turn three. {mgr} would like a word, and several of the words are short.",
          { trust: -14, morale: -4, form: -6 },
        ],
      },
    ],
  },
  {
    id: "away_day",
    title: "Away Day",
    body: "A [wet Tuesday night|freezing Monday night|televised Friday night] away from home. The pitch is [heavy|sloped|mostly sand], the crowd is close enough to smell, and someone has thrown a [pie|shoe|surprisingly accurate bottle of pop] at you in the warm-up.",
    choices: [
      {
        label: "Roll your sleeves up.",
        check: { cat: "phys", diff: 2, bonus: { Engine: 10, "Brick Wall": 8, Professional: 5 } },
        win: [
          "You win headers you have no business winning. A 1-0 nobody enjoyed, and the coach home has chips. Perfect.",
          { trust: 10, form: 8, fans: 5, grow: "phys" },
        ],
        lose: [
          "You roll your sleeves up. It is very cold and this turns out to be the game's main talking point. Beaten 2-0.",
          { form: -6, fitness: -3 },
        ],
      },
      {
        label: "Rise above it. Play your football.",
        check: { cat: "tech", diff: -2, bonus: { Technician: 10, Playmaker: 8, Quiet: 5 } },
        win: [
          "On a pitch like a ploughed car park you somehow play carpet football. The home fans go quiet, then start applauding, against their will.",
          { form: 12, media: 8, trust: 6, assists: 1, grow: "tech" },
        ],
        lose: [
          "You try a drag-back in a puddle. The ball stays. You do not.",
          { form: -8, trust: -5 },
        ],
      },
      {
        label: "Give some back to the crowd.",
        only: ["Maverick", "Showman"],
        check: { cat: "ment", diff: -2 },
        win: [
          "You blow kisses at the home end all night and then {star}. The police ask you to leave by a side door, for everyone's sake.",
          { fans: 12, media: 12, form: 10, star: 1 },
        ],
        lose: [
          "You blow kisses at the home end. Their left-back, who lives locally, takes it personally for seventy minutes.",
          { form: -8, fitness: -5, media: -4 },
        ],
      },
    ],
  },
  {
    id: "one_on_one",
    title: "One-on-One",
    pos: FORWARD,
    body: "Through on goal. [The keeper is advancing.|A defender is breathing down your neck.|The keeper has stayed on his line, which is unsettling.] {mate} is screaming for a square pass. You have a full second to think, which is far too long.",
    choices: [
      {
        label: "Shoot.",
        check: { cat: "tech", bonus: { Poacher: 12, Maverick: 4 } },
        win: [
          "Across the keeper, in off the far post. You make it look like you meant every inch.",
          { form: 10, fans: 8, star: 1, grow: "tech" },
        ],
        lose: [
          "Straight at the keeper's legs. {mate} has his arms out like a man describing a very large fish.",
          { form: -8, morale: -4 },
        ],
      },
      {
        label: "Square it.",
        check: { cat: "ment", diff: 6, bonus: { Playmaker: 10, Professional: 6, Quiet: 6 } },
        win: [
          "You roll it across. {mate} taps in and points at you all the way back to the halfway line. {mgr} uses the word 'unselfish' in a press conference.",
          { trust: 10, form: 6, assists: 1 },
        ],
        lose: [
          "You square it a yard behind him. He looks at the ball, then at you, then at the sky.",
          { form: -6, trust: -3 },
        ],
      },
      {
        label: "Round the keeper. Obviously.",
        only: ["Technician", "Showman", "Pace Merchant"],
        check: { cat: "tech", diff: -3 },
        win: [
          "A drop of the shoulder and the keeper is sitting down, wondering where his afternoon went. You walk it in.",
          { form: 14, fans: 14, media: 8, star: 1 },
        ],
        lose: [
          "You round the keeper. You round him so thoroughly that you end up near the corner flag, with the ball and no ideas.",
          { form: -8, fans: -3, media: -3 },
        ],
      },
    ],
  },
  {
    id: "last_man",
    title: "Last Line",
    pos: BACK,
    body: "Their striker is through. You are all that is left. [He is quicker than you remembered.|He scored a hat-trick last week.|He has already started smiling.]",
    choices: [
      {
        label: "Commit. Win the ball.",
        check: { cat: "tech", bonus: { "Brick Wall": 12, Engine: 5 } },
        win: [
          "Perfectly timed. You take ball, man and a fair amount of turf, in that order, and the referee waves play on.",
          { form: 10, fans: 10, trust: 6, star: 1, grow: "tech" },
        ],
        lose: [
          "Perfectly timed, for a different striker on a different day. Penalty, and a card to go with it.",
          { form: -10, trust: -6, missed: 0.03 },
        ],
      },
      {
        label: "Hold your ground. Make him decide.",
        check: { cat: "ment", diff: 3, bonus: { Professional: 8, Quiet: 8, Leader: 6 } },
        win: [
          "You wait. He hesitates. In the gap between those two things, the danger simply evaporates. Nobody in the crowd notices, which is the mark of it.",
          { trust: 10, form: 8, star: 1, grow: "ment" },
        ],
        lose: ["You wait. He does not. One-nil.", { form: -6, morale: -4 }],
      },
      {
        label: "Take him out. Take the consequences.",
        check: { cat: "phys", diff: 8 },
        win: [
          "A 'professional foul', in the sense that you are a professional and it was a foul. Yellow card, free kick wasted. {mgr} winks.",
          { trust: 6, fans: 4, form: 3 },
        ],
        lose: [
          "Red card. As you walk off, their striker asks if you're all right, which is the most insulting part.",
          { trust: -8, form: -8, missed: 0.06 },
        ],
      },
    ],
  },
  {
    id: "half_time",
    title: "Half-Time, 2-0 Down",
    body: "{mgr} has [thrown a tray of sandwiches|gone worryingly quiet|kicked a physio's bag across the room]. Nobody is making eye contact.",
    choices: [
      {
        label: "Stand up and say something.",
        only: ["Leader", "Showman"],
        check: { cat: "ment", diff: 4 },
        win: [
          "You don't remember exactly what you said. Something about pride and something about the bus fare home. {club} draw 2-2 and it feels like a win.",
          { trust: 14, fans: 8, form: 10, morale: 6 },
        ],
        lose: [
          "You give a stirring speech. {club} concede within ninety seconds of the restart. The speech is not mentioned again.",
          { trust: -4, morale: -6 },
        ],
      },
      {
        label: "Head down. Do your own job better.",
        check: { cat: "ovr", diff: 2, bonus: { Professional: 10, Quiet: 10, Engine: 5 } },
        win: [
          "You are the best player on the pitch in the second half. {club} still lose, 2-1, but {mgr} singles you out, and he isn't a singling-out man.",
          { trust: 10, form: 8, rating: 0.08 },
        ],
        lose: [
          "You do your job exactly as badly as in the first half. Consistency, at least.",
          { form: -6, trust: -4 },
        ],
      },
      {
        label: "Tell the gaffer the tactics are the problem.",
        only: ["Maverick"],
        check: { cat: "ment", diff: -5 },
        win: [
          "A long silence. Then {mgr} changes the shape. {club} win 3-2. He never mentions it again and neither, if you are wise, will you.",
          { trust: 6, fans: 8, form: 12, media: 4 },
        ],
        lose: [
          "You are substituted before the second half begins, which you had not realised was allowed.",
          { trust: -18, form: -8, media: 4 },
        ],
      },
      {
        label: "Say nothing. Eat an orange.",
        win: ["The orange is fine. The second half is not. Three-nil.", { form: -4, morale: -3 }],
      },
    ],
  },
  {
    id: "pain",
    title: "Playing Through It",
    body: "Your [hamstring|ankle|groin|calf] has been muttering all week. There's a big game Saturday and {mgr} has asked how you feel, in the tone of a man who has already picked the team.",
    choices: [
      {
        label: "Declare yourself fit.",
        check: { cat: "phys", diff: 2, bonus: { Engine: 8, "Brick Wall": 6 } },
        win: [
          "It holds. You get through ninety minutes and {mgr} tells the press you're 'a warrior', which is not a medical term.",
          { trust: 10, form: 6, fitness: -4 },
        ],
        lose: [
          "It goes on the half hour, with a feeling like a snapped guitar string. Six weeks. The physio says 'I did say' with his whole face.",
          { trust: 2, fitness: -12, missed: 0.15, form: -8, prone: 1 },
        ],
      },
      {
        label: "Tell the truth and sit it out.",
        win: [
          "You miss the game. {club} [win|lose|draw] without you. {mgr} says he 'appreciates the honesty', through his teeth.",
          { fitness: 5, trust: -4, missed: 0.03 },
        ],
      },
      {
        label: "Take the injection.",
        only: ["Maverick", "Showman", "Leader", "Brick Wall"],
        win: [
          "You can't feel your leg below the knee, which makes for a carefree performance. The bill arrives on Sunday morning.",
          { trust: 8, form: 8, fitness: -10, prone: 1, rating: 0.05 },
        ],
      },
    ],
  },
  {
    id: "old_club",
    title: "The Return",
    // Only when the fixture list really sends him back there.
    when: (g) =>
      g.prevClubId !== null &&
      g.clubSeasons <= 1 &&
      clubInfo(g.clubMeta, g.prevClubId).league.id === myClub(g).league.id,
    body: "First game back at {old}. [The fans who used to sing your name have rewritten the words.|Your old kit man gives you a hug and then a warning.|Someone has left a single flat football in the away dressing room.]",
    choices: [
      {
        label: "If you score, you celebrate.",
        check: { cat: "tech", diff: -2, bonus: { Showman: 8, Maverick: 8, Poacher: 6 } },
        win: [
          "You {star}, and you slide the full length of the technical area on your knees. Your old neighbours will be cool with you for a decade.",
          { fans: 14, form: 12, media: 10, star: 1 },
        ],
        lose: [
          "You spend the whole game trying to score and the whole game not scoring. The home end enjoys both halves of that sentence.",
          { form: -8, morale: -6 },
        ],
      },
      {
        label: "Hands up. Muted. Respectful.",
        check: { cat: "ovr", bonus: { Professional: 8, Quiet: 8 } },
        win: [
          "You {star} and raise two apologetic palms. Both sets of fans applaud. It is the most civilised afternoon of your career.",
          { fans: 8, form: 10, media: 6, morale: 6, star: 1 },
        ],
        lose: [
          "A respectful, muted nil-nil in which you respectfully touched the ball about nine times.",
          { form: -4 },
        ],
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
  {
    id: "telly",
    title: "Live on the Telly",
    body: "{club}'s game has been moved to [Sunday at noon|Monday night|a quarter past eight on a Thursday] for television, for reasons nobody can explain. [Your nan has told the whole street.|A former pro in the gantry has already mispronounced your name twice.|The pundits have picked you as 'one to watch', the kiss of death.]",
    choices: [
      {
        label: "Do the simple things well.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 10, Quiet: 6 } },
        win: [
          "The co-commentator calls you 'a proper footballer' four times. Your nan records it and watches it back with the sound up.",
          { media: 8, trust: 8, form: 6, rating: 0.06 },
        ],
        lose: [
          "You do the simple things nervously. The camera, which adds ten pounds, also adds three misplaced passes.",
          { media: -6, form: -6 },
        ],
      },
      {
        label: "Try the thing you've been practising.",
        check: { cat: "tech", diff: -4, bonus: { Technician: 12, Maverick: 8 } },
        win: [
          "It comes off. It comes off so cleanly the director shows it from five angles, including one from a drone.",
          { media: 16, fans: 10, form: 12, star: 1, grow: "tech" },
        ],
        lose: [
          "It doesn't come off. It is shown from five angles, including one from a drone.",
          { media: -10, form: -8, trust: -4 },
        ],
      },
      {
        label: "Play to the cameras.",
        only: ["Showman"],
        check: { cat: "ovr", diff: -1 },
        win: [
          "You find the lens after every decent touch. The broadcaster makes you Player of the Match partly, you suspect, for the content.",
          { media: 20, fans: 8, form: 8, trust: -2 },
        ],
        lose: [
          "You find the lens. Unfortunately the ball finds their winger, repeatedly, in the space you were posing in.",
          { media: -4, trust: -10, form: -6 },
        ],
      },
    ],
  },
  {
    id: "instructions",
    title: "Tactical Instructions",
    body: "{mgr} wants you to [man-mark their playmaker out of the game|stay wide and hug the touchline all afternoon|sit deep and 'do a job']. It is not your game. It is barely football.",
    choices: [
      {
        label: "Do exactly as asked.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 12, Quiet: 6, Engine: 6 } },
        win: [
          "You touch the ball eleven times and are {mgr}'s man of the match. 'Discipline,' he says, misty-eyed.",
          { trust: 14, form: 4, grow: "ment" },
        ],
        lose: [
          "You do as asked, badly, in a role you hate. It shows.",
          { trust: -3, form: -6, morale: -5 },
        ],
      },
      {
        label: "Nod. Then play your own game.",
        check: { cat: "tech", diff: -2, bonus: { Maverick: 10, Technician: 5 } },
        win: [
          "You ignore every instruction and {star}. {mgr} tells the press it was 'exactly what we worked on'.",
          { fans: 10, form: 12, trust: -2, star: 1 },
        ],
        lose: [
          "You ignore every instruction. {club} lose and {mgr} has the video ready on Monday, with a laser pointer.",
          { trust: -14, form: -6 },
        ],
      },
      {
        label: "Suggest a tweak. Quietly, in private.",
        only: ["Leader", "Playmaker", "Professional"],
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
  {
    id: "red_mist",
    title: "Red Mist",
    body: "Their [centre-half|midfielder|winger] has been at your ankles for an hour and has just said something about your [mother|first touch|haircut]. The referee is looking the other way.",
    choices: [
      {
        label: "Walk away.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 14, Quiet: 10 } },
        win: [
          "You walk away. Ten minutes later he gets himself sent off out of sheer frustration. You wave, just the once.",
          { trust: 8, form: 6, grow: "ment" },
        ],
        lose: [
          "You walk away. Then, on reflection, you walk back. Three-match ban.",
          { trust: -10, form: -8, missed: 0.07, media: 4 },
        ],
      },
      {
        label: "Get him back - within the laws of the game.",
        check: { cat: "phys", bonus: { "Brick Wall": 12, Engine: 6 } },
        win: [
          "A shoulder-to-shoulder challenge of such perfect legality that the referee applauds. He is quiet after that.",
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
          "You won't repeat it, but it concerned his recent transfer fee. He doesn't complete another pass.",
          { form: 10, fans: 6, media: 6, morale: 6 },
        ],
        lose: [
          "You say something devastating. A pitch-side microphone picks it up. The FA would like a word.",
          { media: -10, trust: -8, missed: 0.05 },
        ],
      },
    ],
  },
  {
    id: "armband",
    title: "The Armband",
    when: (g) => g.age >= 23 && (g.role === "Star" || g.role === "Starter"),
    body: "The captain is [suspended|injured|at the birth of his child], and {mgr} throws you the armband with the words 'don't make it weird'.",
    choices: [
      {
        label: "Lead by example.",
        check: { cat: "ovr", diff: 2, bonus: { Leader: 14, Professional: 8, Engine: 5 } },
        win: [
          "You don't say much, but you are everywhere. At full time the actual captain texts 'don't get comfortable'. He's joking, mostly.",
          { trust: 12, fans: 10, form: 8, rating: 0.08, grow: "ment" },
        ],
        lose: ["You lead by example. The example is a 3-0 defeat.", { form: -6, morale: -4 }],
      },
      {
        label: "Have a word with the referee. Every time.",
        check: { cat: "ment", diff: -2, bonus: { Leader: 10, Showman: 6 } },
        win: [
          "By half time you and the referee are on first-name terms. {club} get a very soft penalty. Coincidence, obviously.",
          { trust: 8, form: 6, fans: 6 },
        ],
        lose: [
          "The referee books you for dissent in the ninth minute and stops listening altogether.",
          { trust: -6, form: -5 },
        ],
      },
      {
        label: "Give it to someone who wants it more.",
        only: ["Quiet", "Maverick"],
        win: [
          "You hand it to {mate} in the tunnel. He nearly cries. You get on with your football, undisturbed.",
          { morale: 5, trust: -4, form: 4 },
        ],
      },
    ],
  },
  {
    id: "scout",
    title: "Scout in the Stand",
    when: (g) => g.age <= 22,
    body: "Word in the dressing room is that a scout from [a much bigger club|the national set-up|a club abroad] is here to watch {mate}. You happen to be playing next to {mate}.",
    choices: [
      {
        label: "Play your normal game.",
        check: { cat: "ovr", diff: 3, bonus: { Professional: 8, Quiet: 10 } },
        win: [
          "{mate} has a shocker. You don't. The scout stays to the end and is seen writing down a name that takes longer to spell than his.",
          { media: 12, form: 8, trust: 4 },
        ],
        lose: [
          "You play your normal game on what turns out to be an abnormal day. The scout leaves after an hour for a train.",
          { form: -4 },
        ],
      },
      {
        label: "Make it impossible to watch anyone else.",
        check: { cat: "tech", diff: -3, bonus: { Showman: 10, Maverick: 6, "Pace Merchant": 6 } },
        win: [
          "You {star}, nutmeg a man for no tactical reason and applaud the crowd on the way off. The scout asks for a programme.",
          { media: 16, fans: 8, form: 10, star: 1 },
        ],
        lose: [
          "You try so hard to be noticed that you are - by {mgr}, who takes you off at half time.",
          { trust: -8, form: -6 },
        ],
      },
      {
        label: "Make {mate} look brilliant.",
        only: ["Playmaker", "Leader", "Engine"],
        check: { cat: "ment", diff: 4 },
        win: [
          "You feed him all afternoon. He gets his move in January and tells every journalist who will listen that it was down to you.",
          { trust: 8, morale: 8, media: 6, assists: 1, form: 6 },
        ],
        lose: [
          "You give him chance after chance. He misses them all. The scout is seen leaving with his head in his hands.",
          { form: -2, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "reserves",
    title: "Reserves, Tuesday Afternoon",
    when: (g) => g.role === "Bench" && g.age <= 21,
    body: "Forty-one spectators, two dogs, and {mgr} leaning on a railing with a coffee. This, apparently, is your chance.",
    choices: [
      {
        label: "Treat it like the first team.",
        check: { cat: "ovr", diff: 10, bonus: { Professional: 10, Engine: 6 } },
        win: [
          "You are a level above everyone on the pitch and it is obvious to both dogs. {mgr} finishes his coffee and says 'train with us Thursday'.",
          { trust: 14, form: 10, morale: 8, grow: "tech" },
        ],
        lose: [
          "You treat it like the first team, by which we mean you barely get a kick.",
          { trust: -5, morale: -6 },
        ],
      },
      {
        label: "Show them every trick you own.",
        check: { cat: "tech", diff: 6, bonus: { Technician: 10, Showman: 8, Maverick: 6 } },
        win: [
          "Three goals, one from the halfway line. A dog barks. {mgr} allows himself a small, private smile.",
          { trust: 10, form: 12, media: 4, morale: 8 },
        ],
        lose: [
          "A 34-year-old centre-half on his way back from a knee operation kicks you into the advertising hoardings. Twice. 'Welcome to football,' he says.",
          { fitness: -6, form: -5, morale: -4 },
        ],
      },
      {
        label: "Stay behind and ask the gaffer what he wants.",
        only: ["Professional", "Quiet", "Leader"],
        win: [
          "He talks for forty minutes. You understand perhaps half of it. But he knows your name now, and that isn't nothing.",
          { trust: 8, grow: "ment" },
        ],
      },
    ],
  },
  {
    id: "final_day",
    title: "Final Day",
    body: "Last game of the season. [Nothing in particular|Pride, allegedly|A bonus nobody can explain|One league place and the prize money that goes with it] rides on it. The away end has come in fancy dress; you are being heckled by a man dressed as a [traffic cone|banana|nun].",
    choices: [
      {
        label: "One last big effort.",
        check: { cat: "phys", diff: 2, bonus: { Engine: 10, Professional: 8 } },
        win: [
          "You find one more gear in legs that had been promised a beach. A win, a lap of appreciation, a toddler on your shoulders that isn't yours.",
          { fans: 10, form: 8, trust: 6, rating: 0.08 },
        ],
        lose: [
          "The legs have already gone on holiday. The rest of you joins them around the hour mark.",
          { form: -4, fitness: -3 },
        ],
      },
      {
        label: "Enjoy it. Try things.",
        check: { cat: "tech", diff: -1, bonus: { Technician: 10, Showman: 8, Maverick: 8 } },
        win: [
          "With the pressure off, you play like you're back in the park. You {star}. The man dressed as a nun applauds.",
          { fans: 12, form: 10, morale: 8, star: 1 },
        ],
        lose: [
          "You try things. {mgr}, who wanted three points and an early night, does not enjoy any of them.",
          { trust: -6, form: -4 },
        ],
      },
      {
        label: "Give your shirt to a kid and your boots to another.",
        win: [
          "You walk off in your socks. The kid with the boots is about four and they are bigger than his head. Someone takes a photo that ends up in the club shop.",
          { fans: 10, morale: 6 },
        ],
      },
    ],
  },
  {
    id: "young_lad",
    title: "The Young Lad",
    when: (g) => g.age >= 33,
    body: "You're up against a [19|20|18]-year-old who has been compared, by people who should know better, to you at that age. He is very fast. He has never paid a mortgage.",
    choices: [
      {
        label: "Use your head. Position, anticipation, a quiet word.",
        check: { cat: "ment", diff: 8, bonus: { Professional: 8, Leader: 8, Quiet: 6 } },
        win: [
          "You are always two yards from where he wants to be. By the hour he has stopped asking for the ball. You tell him he'll be a player one day. He will. Not today.",
          { trust: 10, fans: 10, form: 10, morale: 8, rating: 0.1 },
        ],
        lose: [
          "You read the game perfectly. Your legs, sadly, are on a different page, some way behind.",
          { form: -8, morale: -8 },
        ],
      },
      {
        label: "Race him.",
        check: { cat: "phys", diff: -8, bonus: { "Pace Merchant": 10, Engine: 6 } },
        win: [
          "For one glorious thirty-yard sprint it is fifteen years ago. You get there first. You then need a short lie down.",
          { fans: 14, form: 10, morale: 12, fitness: -5 },
        ],
        lose: [
          "You race him. A hamstring registers its objection around the fifteen-yard mark.",
          { form: -8, fitness: -10, missed: 0.1, morale: -6 },
        ],
      },
      {
        label: "Leave one on him early. Old school.",
        only: ["Brick Wall", "Maverick", "Leader"],
        check: { cat: "phys", diff: 6 },
        win: [
          "A firm, educational challenge in the third minute. He spends the rest of the game on the other wing, learning.",
          { fans: 8, form: 8, trust: 4 },
        ],
        lose: ["He skips over it and you tackle the linesman.", { form: -6, media: 4, trust: -4 }],
      },
    ],
  },
];

export const TOURNAMENT_MOMENTS: CardDef[] = [
  {
    id: "t_opener",
    title: "The Opening Game",
    body: "Your first match of the {tournament} with {nation}. The anthem is playing. [You know most of the words.|A camera is six inches from your face.|Your whole street is in the pub.] Sixty thousand in the ground, and most of two countries watching at home.",
    choices: [
      {
        label: "Breathe. It's still eleven against eleven.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8, Leader: 6 } },
        win: [
          "You play as if you were born in this stadium. {nation} win the opener and the country quietly starts to believe, which is the dangerous bit.",
          { won: 1, media: 12, fans: 6, morale: 8, grow: "ment" },
        ],
        lose: [
          "The occasion wins. You are replaced on the hour and spend the rest of the match under a towel.",
          { media: -6, morale: -8 },
        ],
      },
      {
        label: "This is your stage. Take it.",
        check: { cat: "tech", diff: -2, bonus: { Showman: 12, Maverick: 6, Poacher: 6 } },
        win: [
          "You {star}, and run to the corner where your family are losing their minds. Somebody back home names a baby after you. Possibly several people.",
          { won: 1, media: 20, fans: 10, morale: 12 },
        ],
        lose: [
          "You try to win the tournament in the first twenty minutes. The tournament has other plans.",
          { media: -8, morale: -6 },
        ],
      },
    ],
  },
  {
    id: "t_group",
    title: "[Win Or Go Home|The Last Group Game|Permutations]",
    body: "Last group game at the {tournament}. {nation} need a win; a draw sends you home [on goal difference|on goals scored|by a coin toss nobody understands]. The coach has drawn something on a flipchart that looks like a weather map.",
    choices: [
      {
        label: "Ignore the sums. Play the game in front of you.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 10, Quiet: 8 } },
        win: [
          "You play it like any other game and it turns into one. {nation} win and go through. A man with a calculator in the press box looks faintly disappointed.",
          { won: 1, media: 8, morale: 8, fans: 5 },
        ],
        lose: [
          "You ignore the sums. So does everybody else, including the part about needing to score. Nil-nil, and a quiet coach to the airport.",
          { morale: -8, media: -4 },
        ],
      },
      {
        label: "Take it on yourself. Somebody has to.",
        check: { cat: "ovr", diff: -2, bonus: { Leader: 10, Showman: 8, Poacher: 6 } },
        win: [
          "With twelve minutes left you {star}. At home, they will be showing it for years, usually in slow motion, often to people who have asked them not to.",
          { won: 1, media: 15, fans: 10, star: 1, grow: "ment" },
        ],
        lose: [
          "You take it on yourself and it gets heavy. A shot from forty yards with three better options. {nation} go home, and you are the photograph.",
          { morale: -10, media: -6, fans: -4 },
        ],
      },
    ],
  },
  {
    id: "t_bench",
    title: "[Dropped|A Word From The Coach|Bib Duty]",
    body: "The coach of {nation} has taken you aside at breakfast. You are on the bench for the biggest game of the {tournament}. He says it is 'tactical'. [He does not meet your eye.|He has brought a diagram.|He says it three times.]",
    choices: [
      {
        label: "Take it well. Be ready.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 12, Quiet: 6, Leader: 4 } },
        win: [
          "You warm up for forty minutes without sulking and come on at sixty-eight. In twenty-two minutes you change the game. He picks you for the next one and says nothing; neither do you.",
          { won: 1, media: 8, morale: 8, grow: "ment" },
        ],
        lose: [
          "You take it well, visibly, for the cameras. Then you come on and play like a man composing a speech. {nation} scrape through without much help from you.",
          { morale: -6, media: -3 },
        ],
      },
      {
        label: "Tell him, politely, that he's wrong.",
        only: ["Maverick", "Showman", "Leader"],
        check: { cat: "ment", diff: -2 },
        win: [
          "He listens, to everyone's surprise including his own, and starts you. You are the best player on the pitch for an hour and too tired to gloat.",
          { won: 1, media: 10, fans: 6, morale: 6 },
        ],
        lose: [
          "It is in the papers by lunchtime. You watch the whole match in a bib, next to the third-choice goalkeeper, who has opinions on everything.",
          { media: -8, morale: -8 },
        ],
      },
    ],
  },
  {
    id: "t_extra",
    title: "[Extra Time|Thirty More Minutes|Cramp]",
    body: "Knockout game at the {tournament}, level after ninety minutes. [Your calves have filed for separation.|Half the team is lying down having their legs shaken.|The physio is handing out bananas like a man at a marathon.] Thirty minutes more, then the thing nobody wants to mention.",
    choices: [
      {
        label: "Keep going. Somebody's legs will go first; not yours.",
        check: { cat: "phys", diff: 3, bonus: { Engine: 12, Professional: 6 } },
        win: [
          "In the 113th minute you are still running, and the man marking you isn't. One cross, one header, and {nation} are through. You are carried off, technically, as a casualty.",
          { won: 1, media: 10, fans: 8, assists: 1, fitness: -3 },
        ],
        lose: [
          "It is your legs that go first. You watch the winner from a seated position on the halfway line, holding your own hamstring.",
          { morale: -8, fitness: -5 },
        ],
      },
      {
        label: "Slow it down. Keep the ball. Wait for the mistake.",
        check: { cat: "tech", diff: 2, bonus: { Playmaker: 10, Technician: 10, Quiet: 4 } },
        win: [
          "You keep it for what feels like a week. They chase, they tire, and in the last minute they leave a gap you could drive a team bus through. {nation} go through.",
          { won: 1, media: 8, morale: 8, grow: "tech" },
        ],
        lose: [
          "You slow it down so thoroughly that it stops. It goes to penalties, and {nation} lose the way they usually do.",
          { morale: -8, media: -3 },
        ],
      },
    ],
  },
  {
    id: "t_shootout",
    title: "The Shoot-Out",
    body: "Knockout round, 1-1 after extra time. {nation} against penalties, the oldest enemy of all. The coach is walking down the line with a clipboard, and he stops at you.",
    choices: [
      {
        label: "'I'll take one. Put me first.'",
        check: { cat: "ment", diff: -1, bonus: { Leader: 12, Professional: 6, Showman: 6 } },
        win: [
          "You go first and do your job - {pendeed}. The rest follow your lead. {nation} go through and a nation exhales as one.",
          { won: 1, media: 16, fans: 10, morale: 12, grow: "ment" },
        ],
        lose: [
          "You go first. It doesn't go to plan, and it turns out to set the tone. You will see this in montages for the rest of your natural life.",
          { media: -12, morale: -14, fans: -4 },
        ],
      },
      {
        label: "'Fifth. Give me the big one.'",
        check: { cat: "ment", diff: -5, bonus: { Maverick: 10, Showman: 10, Poacher: 8 } },
        win: [
          "It all comes down to you. Of course it does. One breath - {pendeed} - and you are sprinting nowhere in particular with your arms out.",
          { won: 1.5, media: 24, fans: 14, morale: 16 },
        ],
        lose: [
          "It comes down to you, and it doesn't go your way. The walk back to the halfway line is the longest of your life.",
          { media: -16, morale: -18, fans: -6 },
        ],
      },
      {
        label: "Look at the floor until he's gone past.",
        win: [
          "Someone else steps up. {nation} [go through|go out] without you having to find out what you're made of. You do wonder, though.",
          { morale: -6, won: 0.4 },
        ],
      },
    ],
  },
  {
    id: "t_semi",
    title: "The Big One",
    body: "The latter stages of the {tournament}. {nation} haven't been here in [a generation|living memory|a long time]. The opposition are better on paper. Fortunately the match is being played on grass.",
    choices: [
      {
        label: "Work. Just work.",
        check: { cat: "phys", bonus: { Engine: 12, "Brick Wall": 10, Professional: 6 } },
        win: [
          "You cover every blade. In the 88th minute you are still closing people down, and one of them panics. That's the goal. That's the game.",
          { won: 1, media: 12, fans: 10, morale: 10, grow: "phys" },
        ],
        lose: [
          "You run yourself into the ground. They pass around the hole where you used to be.",
          { fitness: -6, morale: -6 },
        ],
      },
      {
        label: "Wait for the one moment. Then be ruthless.",
        check: { cat: "tech", bonus: { Poacher: 12, Technician: 8, Playmaker: 8, Quiet: 5 } },
        win: [
          "One moment arrives, in the 71st minute. You were ready. It is being painted on the side of a pub by Tuesday.",
          { won: 1.2, media: 20, fans: 12, morale: 14 },
        ],
        lose: [
          "The one moment arrives. You are half a yard late. That half a yard has its own Wikipedia entry now.",
          { media: -8, morale: -10 },
        ],
      },
    ],
  },
];

export const INJURIES: { name: string; weeks: string; missed: number; serious: boolean }[] = [
  { name: "a torn hamstring", weeks: "six to eight weeks", missed: 0.2, serious: false },
  { name: "ankle ligament damage", weeks: "two months", missed: 0.22, serious: false },
  { name: "a broken metatarsal", weeks: "ten weeks", missed: 0.26, serious: false },
  { name: "a groin strain that will not shift", weeks: "six weeks", missed: 0.16, serious: false },
  { name: "a dislocated shoulder", weeks: "eight weeks", missed: 0.2, serious: false },
  {
    name: "a ruptured cruciate ligament",
    weeks: "eight or nine months",
    missed: 0.7,
    serious: true,
  },
  {
    name: "a stress fracture in the back",
    weeks: "four to five months",
    missed: 0.45,
    serious: true,
  },
];

MOMENTS.push(...MORE_MOMENTS);
TOURNAMENT_MOMENTS.push(...MORE_TOURNAMENT);
