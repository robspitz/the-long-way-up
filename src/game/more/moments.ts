import type { CardDef, Game, Position } from "../types";
import { card } from "./build";

const OUT: Position[] = ["CB", "FB", "DM", "CM", "AM", "W", "ST"];
const FWD: Position[] = ["CM", "AM", "W", "ST"];
const DEF: Position[] = ["CB", "FB", "DM"];
const regular = (g: Game) => g.role === "Starter" || g.role === "Star";

/** More afternoons that turn on one decision. Each is written so the result follows from the words. */
export const MORE_MOMENTS: CardDef[] = [
  card(
    "m_free_kick",
    "Twenty-Two Yards",
    "A free kick, dead centre, twenty-two yards out. {mate} always takes them and has not scored one since the spring before last. He is standing over it. The ball is looking at you.",
    [
      [
        "Take it off him. Whip it over the wall.",
        "Up, over and down, off the underside of the bar. {club} win, and {mate} is the first to reach you, which is to his credit.",
        { star: 1, fans: 10, form: 8, confidence: 8 },
        {
          c: { cat: "tech", bonus: { Technician: 14, Playmaker: 6, Showman: 6 } },
          l: [
            "It clears the wall, the bar and a hot-dog stand. {mate} says nothing, very loudly. The game peters out and {club} are beaten by a late one.",
            { form: -5, trust: -4, confidence: -4 },
          ],
        },
      ],
      [
        "Dummy it. Let him hit it.",
        "You run over the ball, the wall jumps, and {mate} rolls it under them. It is the cleverest thing either of you does all year. {club} win.",
        { assists: 1, trust: 6, form: 5 },
        {
          c: { cat: "ment", bonus: { Playmaker: 10, Professional: 6 } },
          l: [
            "You run over it. The wall doesn't move. {mate} hits the wall. Then he hits it again with the rebound.",
            { form: -2 },
          ],
        },
      ],
    ],
    { pos: FWD },
  ),
  card(
    "m_last_ditch",
    "The Last Man",
    "Eighty-four minutes, {club} a goal up, and their striker is away. There is you, him, and forty yards of grass. If you bring him down it is a red card. If you don't, it is probably a goal.",
    [
      [
        "Stay on your feet. Run him wide.",
        "You shepherd him out towards the corner flag like a man seeing a wasp off a picnic. He runs out of pitch. {club} win.",
        { trust: 10, form: 8, fans: 6, rating: 0.08 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 12, Engine: 8, Professional: 6 } },
          l: [
            "He is quicker than you. They all are, now. He slots it and the game ends in a draw that feels like a defeat.",
            { form: -5, confidence: -4 },
          ],
        },
      ],
      [
        "Take him out. Take the red.",
        "You bring him down a yard outside the box and are walking before the card is out. Ten men hold on and {club} win. {mgr} fines you and shakes your hand in the same movement.",
        { trust: 6, fans: 8, missed: 0.03 },
        { only: ["Brick Wall", "Maverick", "Leader"] },
      ],
    ],
    { pos: DEF },
  ),
  card(
    "m_offside_trap",
    "The Line",
    "They have a striker who lives on the shoulder of the last man. The last man is you. {mgr} wants a high line. The full-back next to you has never held a line in his life.",
    [
      [
        "Hold it. Trust the flag.",
        "Seven times he goes, seven times the flag goes up. By the eighth he is arguing with his own bench. A clean sheet, a win, and a linesman with a sore arm.",
        { trust: 8, form: 8, rating: 0.08 },
        {
          c: { cat: "ment", bonus: { Leader: 10, Professional: 10, "Brick Wall": 6 } },
          l: [
            "Six times the flag goes up. The seventh time the full-back has gone to sleep and the flag stays down. {club} lose by that goal.",
            { form: -5, trust: -3 },
          ],
        },
      ],
      [
        "Drop five yards. Trust yourself.",
        "You play it your way, on your toes, and he gets no change. {mgr} mutters about the line and then looks at the score. {club} win.",
        { form: 6, confidence: 5, trust: -1 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 10, Engine: 6 } },
          l: [
            "Five yards deeper is five yards nearer your own goal. He needs one chance and that is one. A defeat.",
            { form: -5, trust: -5 },
          ],
        },
      ],
    ],
    { pos: ["CB", "FB"] },
  ),
  card(
    "m_captain_off",
    "The Armband",
    "The captain has gone off on a stretcher. On his way past he took the armband off and threw it, without looking, to you. There are fifty minutes left and it is nil-nil.",
    [
      [
        "Put it on. Start talking.",
        "You do not stop talking for fifty minutes. {club} win it late, and the captain, on crutches in the tunnel, says you can keep it till he's back.",
        { trust: 10, fans: 8, form: 6, confidence: 8 },
        {
          c: { cat: "ment", bonus: { Leader: 16, Professional: 6 } },
          l: [
            "You talk. Nobody much listens. {club} lose to a set piece and you spend the bus home wondering what he'd have said.",
            { confidence: -4, form: -3 },
          ],
        },
      ],
      [
        "Hand it to {mate}. He's been here longer.",
        "{mate} takes it as if he had been waiting years, which he has. It finishes goalless. Both of you played well and neither of you will say so.",
        { trust: 3, morale: 2 },
      ],
    ],
    { when: (g) => regular(g) && g.age >= 21 },
  ),
  card(
    "m_injured_keeper",
    "No Gloves",
    "Seventy-five minutes, all the substitutes used, and your goalkeeper has been carried off. Somebody has to go in goal. The physio is holding out the gloves like a man offering a parking ticket.",
    [
      [
        "Take them. How hard can it be?",
        "Harder than it looks, is how hard. But you catch a cross, punch another, and save a shot with your face. {club} hold on and win. You are in every round-up of the weekend.",
        {
          fans: 14,
          media: 10,
          form: 6,
          legacy: 1,
          memory: "Went in goal for the last fifteen minutes and kept a clean sheet.",
        },
        {
          c: { cat: "phys", diff: 4, bonus: { "Brick Wall": 10, Leader: 6 } },
          l: [
            "You dive the right way, a full second after the ball has gone in. Then again. {club} lose. The gloves are returned without comment.",
            { fans: 4, form: -3 },
          ],
        },
      ],
      [
        "Point at {mate}. He's taller.",
        "{mate} goes in. He is terrible. {club} draw. He does, however, get the headlines, and you find you'd have quite liked them.",
        { morale: -1 },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_time_wasting",
    "The Corner Flag",
    "Ninety minutes gone, {club} 1-0 up, five added. The ball has come to you near their corner flag. There is a full-back approaching with intent and a referee looking at his watch.",
    [
      [
        "Take it into the corner. Keep it there.",
        "You put your backside between him and the ball and stay there for a minute and a half. You win two throw-ins and a corner. It is ugly, it is effective, and {club} win.",
        { trust: 8, form: 5, fans: 4 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 10, Professional: 8, Engine: 4 } },
          l: [
            "He takes ball, man and flag. They go up the other end and it is 1-1. {mgr} is asking the fourth official about the minute and a half.",
            { form: -4, trust: -3 },
          ],
        },
      ],
      [
        "Go for the second. Kill it properly.",
        "You turn him and you're in, and you {star}. Two-nil. The away end, which had been about to tell you to take it to the corner, forgives you.",
        { star: 1, fans: 10, form: 8 },
        {
          c: { cat: "tech", diff: 2, bonus: { Maverick: 10, Showman: 8, Poacher: 8 } },
          l: [
            "You turn into trouble and lose it. Fifteen seconds later it is 1-1. {mgr} has gone the colour of the dugout.",
            { form: -6, trust: -8 },
          ],
        },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_big_screen",
    "The Replay",
    "The referee has been called to the screen. It was your challenge. From where you were standing it was a fair one. From the angle they are showing in slow motion, to the whole ground, it looks like an assault.",
    [
      [
        "Stand still. Say nothing. Look innocent.",
        "He watches it four times, looks at you, and gives a free kick and a yellow. You have never been so grateful for a yellow. {club} go on to win.",
        { trust: 4, form: 4 },
        {
          c: { cat: "ment", p: () => 0.55 },
          l: [
            "He watches it four times and reaches for his back pocket. Ten men lose it late.",
            { trust: -6, form: -5, missed: 0.06 },
          ],
        },
      ],
      [
        "Go and help their lad up. Be seen doing it.",
        "You help him up, check he's all right, and mean it. The referee, who is human, sees. Yellow. Their lad says 'nice try' in your ear.",
        { trust: 3, fans: 3, form: 3 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Quiet: 6, Leader: 6 } },
          l: [
            "Their lad stays down and adds a roll. Red. He winks at you on your way past.",
            { trust: -5, form: -5, missed: 0.06 },
          ],
        },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_fog",
    "The Fog",
    "A fog has come in off the [river|hills|sea] and from the centre circle you can see neither goal. The referee has decided to carry on. Somewhere to your left a crowd is cheering something, and nobody on the pitch knows what.",
    [
      [
        "Keep it simple. Short passes, shout a lot.",
        "Nobody tries anything they can't see the end of. {club} score, apparently. You are told afterwards it was {mate}. A win, by all accounts.",
        { form: 5, trust: 5 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Playmaker: 6, Quiet: 4 } },
          l: [
            "Simple turns out not to be simple when you cannot see who you are passing to. It was one of theirs. {club} lose, you are told.",
            { form: -4 },
          ],
        },
      ],
      [
        "Shoot from anywhere. Their keeper can't see either.",
        "You hit one from thirty-five yards into the grey. There is a pause, and then a noise. You {star}, and you are the only person in the ground who never saw it. {club} win.",
        { star: 1, fans: 10, media: 6, form: 6 },
        {
          c: { cat: "tech", diff: 3, bonus: { Maverick: 12, Showman: 8 } },
          l: [
            "You hit one into the grey. It is found on Monday, in the car park, by a man walking a dog.",
            { form: -2 },
          ],
        },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_hat_trick_ball",
    "Two Already",
    "You have two. There are twenty minutes left, {club} are 3-0 up, and the crowd has started asking for a third. {mate} is through on the right with you square of him and the keeper stranded.",
    [
      [
        "Scream for it.",
        "He rolls it across and you can't miss. A hat-trick. The match ball goes round the dressing room and comes back with eleven insults on it and one 'well done' from the kit man.",
        {
          star: 3,
          fans: 12,
          form: 10,
          confidence: 10,
          media: 6,
          memory: "A hat-trick, and a match ball signed with eleven insults.",
        },
        {
          c: { cat: "tech", bonus: { Poacher: 14, Showman: 6 } },
          l: [
            "He rolls it across. You've already started the celebration in your head. It comes off your shin and wide. Two will have to do. A win, all the same.",
            { star: 2, form: 3, confidence: -2 },
          ],
        },
      ],
      [
        "Let him have his. He hasn't scored since August.",
        "He scores, and runs to you, and that's the photograph in the paper. You finish on two. There are people in that dressing room who would have screamed for it, and they know you didn't.",
        { star: 2, assists: 0, trust: 8, morale: 6, legacy: 1 },
      ],
    ],
    { pos: FWD, when: (g) => g.role !== "Bench" },
  ),
  card(
    "m_own_goal",
    "The Wrong End",
    "Twenty minutes in, a cross, a touch, and the ball is in your own net. It came off you. The away end knows it came off you. It's 0-1 and there are seventy minutes left to do something about it.",
    [
      [
        "Put it out of your head. Play.",
        "You are the best player on the pitch for the next seventy minutes and {club} win 2-1. In the interview you say you were 'just evening things up'.",
        { form: 8, confidence: 8, fans: 6, trust: 6 },
        {
          c: { cat: "ment", bonus: { Professional: 12, Quiet: 8, Leader: 6 } },
          l: [
            "It does not go out of your head. It sits there for seventy minutes and brings a friend. {club} lose 2-0.",
            { form: -8, confidence: -8 },
          ],
        },
      ],
      [
        "Go looking for the goal that cancels it.",
        "You abandon your post and go up for everything. From the fourth corner you {star}. It finishes 1-1, and you have scored both.",
        { star: 1, form: 4, media: 4 },
        {
          c: { cat: "phys", diff: 2, bonus: { "Brick Wall": 8, Leader: 8, Engine: 6 } },
          l: [
            "You go up for everything and they break into the space you left. {club} lose 2-0, and both of them are, in their way, yours.",
            { form: -8, trust: -6 },
          ],
        },
      ],
    ],
    { pos: DEF },
  ),
  card(
    "m_rain",
    "Biblical",
    "It has rained for two days and the pitch is under water in three places. The ball stops dead in the puddles and skids like a stone everywhere else. {mgr}'s team talk was one word, and the word was 'percentages'.",
    [
      [
        "Play the conditions. Get it forward, win the second ball.",
        "It isn't football, quite. It is closer to rugby with opinions. You win every header and every scrap and {club} win by one goal that went in off somebody's backside.",
        { trust: 8, form: 6, grow: "phys" },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 10, Engine: 10 } },
          l: [
            "You slide in for a second ball and keep sliding, past the ball, past the man and into an advertising board. {club} are beaten.",
            { form: -4, fitness: -3 },
          ],
        },
      ],
      [
        "Play football anyway. On the dry bits.",
        "There are three dry bits and you find all of them. A one-two round a puddle, a finish, a win, and {mgr} conceding afterwards that there are 'percentages and percentages'.",
        { form: 8, confidence: 6, assists: 1 },
        {
          c: { cat: "tech", diff: 3, bonus: { Technician: 12, Playmaker: 8 } },
          l: [
            "Your pass stops in a puddle a yard from your own area. Their striker says thank you. A defeat.",
            { form: -6, trust: -6 },
          ],
        },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_sub_early",
    "Thirty-One Minutes",
    "The board has gone up and it is your number. It is the thirty-first minute. You are not injured. {club} are losing, the whole ground is watching you walk, and {mgr} is holding out a hand.",
    [
      [
        "Shake it. Sit down. Watch properly.",
        "You shake his hand and take a seat and clap the first good tackle. {club} get a draw. On Monday he explains, and it was tactical, and it was fair, and he says most players would have thrown a bottle.",
        { trust: 8, morale: -2 },
      ],
      [
        "Walk straight past him and down the tunnel.",
        "The cameras follow you all the way. It is the picture on every back page. He drops you for two games and then, because he needs you, doesn't mention it again.",
        { trust: -10, media: 8, fans: -3, confidence: -3 },
        { only: ["Maverick", "Showman"] },
      ],
    ],
    { pos: OUT, when: (g) => g.role !== "Bench" },
  ),
  card(
    "m_long_throw",
    "The Towel",
    "{club} have a throw-in level with the penalty area and a ball boy has, unprompted, brought you a towel. The whole ground has made a noise of anticipation. You have never taken a long throw in your life.",
    [
      [
        "Dry the ball. Launch it.",
        "It turns out you can. It flies flat to the near post, there is carnage, and {mate} bundles it in. {club} win. There are six more towels waiting at the next home game.",
        { assists: 1, fans: 8, form: 5 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 8, Engine: 6 } },
          l: [
            "It goes four yards, to their full-back, who looks as surprised as you are. The towel is quietly removed.",
            { confidence: -2 },
          ],
        },
      ],
      [
        "Throw it short. Keep the ball.",
        "A groan, then a neat triangle, then a cross and a goal. The groan is forgotten. {club} win.",
        { form: 4, trust: 3 },
        {
          c: { cat: "tech", bonus: { Playmaker: 10, Technician: 6 } },
          l: ["A groan. Then you lose it, and the groan becomes a different noise.", { form: -3 }],
        },
      ],
    ],
    { pos: ["CB", "FB", "DM", "CM"] },
  ),
  card(
    "m_keeper_up",
    "Everybody Up",
    "Ninety-four minutes, {club} a goal down, a corner. Your own goalkeeper has come up for it and is standing next to you in the six-yard box, enormous and delighted, like a dog that has been let on the sofa.",
    [
      [
        "Block for him. Clear his run.",
        "You take two defenders out of the way with a run to nowhere. He arrives like a wardrobe falling downstairs and heads it in. It finishes level. He will never, ever stop talking about it.",
        { assists: 0, trust: 6, morale: 8, form: 4 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 10, Engine: 6, Professional: 6 } },
          l: [
            "You make the run. He misses the ball and lands on you. They break, with no keeper, and it is a two-goal defeat.",
            { form: -3 },
          ],
        },
      ],
      [
        "Attack it yourself.",
        "You get there a whisker before him and you {star}. He says he had it. He did not have it. A draw.",
        { star: 1, fans: 8, form: 6 },
        {
          c: { cat: "phys", diff: 2, bonus: { "Brick Wall": 10, Poacher: 10 } },
          l: [
            "You and he go for the same ball and get each other. They walk it into the empty net at the other end. A defeat.",
            { form: -4, trust: -2 },
          ],
        },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_first_start",
    "Eleven Names",
    "The team sheet is up and for the first time this season your name is on the left-hand side, in the eleven. Your phone has not stopped. {Parent} has asked, twice, whether you have had breakfast.",
    [
      [
        "Do the simple things. Earn the second start.",
        "Nothing flash, nothing wrong. Seventy good minutes, a win, and a 'well played, son' from the centre-half, which is the one that counts.",
        { trust: 10, form: 6, confidence: 6 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Quiet: 8 } },
          l: [
            "You do the simple things, nervously, at half speed. Off at the hour, and {club} lose. {mgr} says it'll come. He doesn't say when.",
            { confidence: -5, trust: -2 },
          ],
        },
      ],
      [
        "This is the chance. Take the game on.",
        "You demand the ball from the first whistle and do something with it most times. A win, your name sung for the first time, and a headline with 'arrives' in it.",
        { fans: 10, form: 10, confidence: 8, rating: 0.1 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Showman: 8, Maverick: 8, Technician: 6 } },
          l: [
            "You try to do a season's work in an afternoon. It is a long afternoon, and a defeat.",
            { form: -6, confidence: -6 },
          ],
        },
      ],
    ],
    { pos: OUT, when: (g) => g.role === "Rotation" || g.role === "Bench" },
  ),
  card(
    "m_handshake",
    "The Handshake",
    "Their captain is a man you have history with: a tackle, two years ago, and some words. The teams are lining up. He is three hands away, then two.",
    [
      [
        "Shake it. Look him in the eye.",
        "A proper handshake, a nod. Whatever it was is over. You both play well, nobody is hurt, and {club} win, which is the only revenge that keeps.",
        { form: 6, trust: 4, morale: 3 },
      ],
      [
        "Walk past. Let him wonder.",
        "The cameras catch it. So does he. The first tackle between you registers on equipment. You come out of it better and so do {club}, with a win.",
        { fans: 6, media: 6, form: 6 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 12, Maverick: 6, Leader: 4 } },
          l: [
            "The cameras catch it. He catches you, in the ninth minute, and it is a long way back from there. A defeat.",
            { form: -6, fitness: -3 },
          ],
        },
      ],
    ],
    { pos: OUT, when: (g) => g.age >= 22 },
  ),
  card(
    "m_keepball",
    "Olé",
    "{club} are three up and passing it for fun. The crowd has started the olés. Their midfielder, who has had enough, has you lined up for something he'll be suspended for.",
    [
      [
        "One touch. Move it on. Don't give him the chance.",
        "It goes through you like electricity through a wire and he arrives a second late and kicks air. Twenty-eight passes. A win, and the easiest afternoon of the season.",
        { form: 5, trust: 4 },
      ],
      [
        "Put your foot on it. Invite him.",
        "You stand on the ball and look at him. He comes. You are gone. The crowd makes a noise people make at bullfights. A win, and a clip.",
        { fans: 10, media: 6, confidence: 8, followers: 0.03 },
        {
          c: { cat: "tech", bonus: { Maverick: 12, Showman: 12, Technician: 8 } },
          l: [
            "You stand on the ball and look at him. He comes, and takes ball, ankle and dignity. {club} win; you watch the end from the treatment table.",
            { fitness: -5, confidence: -3, missed: 0.04 },
          ],
        },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_wind",
    "The Gale",
    "The wind is blowing straight down the pitch, hard enough that the corner flags are horizontal and a goal kick has just come back. {club} have it behind them for forty-five minutes. The first forty-five.",
    [
      [
        "Shoot on sight. Use it while it's yours.",
        "From thirty yards, low, with the gale behind it, it is past the keeper before he has finished shouting at his wall. You {star}. {club} hang on into the wind second half and win.",
        { star: 1, fans: 8, form: 7 },
        {
          c: { cat: "tech", bonus: { Technician: 8, Maverick: 8, Poacher: 6 } },
          l: [
            "Everything you hit takes off and keeps going. The ball boys behind the goal have a busy half. Second half, into it, {club} lose.",
            { form: -4 },
          ],
        },
      ],
      [
        "Keep it on the floor. Wind doesn't blow under grass.",
        "You play as if it were a still day in June, all along the floor. The others follow. A win, and {mgr} telling the press it was the plan.",
        { form: 6, trust: 6 },
        {
          c: { cat: "ment", bonus: { Playmaker: 12, Professional: 8 } },
          l: [
            "You keep it on the floor. Everybody else hoofs it. You spend the afternoon looking up. A draw.",
            { form: 1 },
          ],
        },
      ],
    ],
    { pos: FWD },
  ),
  card(
    "m_old_mentor",
    "Across The Halfway Line",
    "The man marking you today taught you half of what you know. He is thirty-seven now and slower, and he has been telling you so, cheerfully, since the warm-up.",
    [
      [
        "No mercy. He'd be insulted.",
        "You run him for ninety minutes. He kicks you twice, in a friendly way. At the end he puts an arm round you and says 'about time'. {club} win.",
        { form: 8, confidence: 6, morale: 4 },
        {
          c: { cat: "phys", bonus: { Engine: 10, Poacher: 6, Technician: 6 } },
          l: [
            "He hasn't got the legs but he has got every trick there is. You get nothing all afternoon. He ruffles your hair at the end. A defeat.",
            { form: -4, confidence: -3 },
          ],
        },
      ],
      [
        "Go and play on the other side.",
        "You drift across and torment the other full-back instead. He notices, of course. At the end he says 'you soft so-and-so', and buys you a drink. A draw.",
        { morale: 5, trust: -1 },
      ],
    ],
    { pos: FWD, when: (g) => g.age >= 22 && g.age <= 30 },
  ),
  card(
    "m_pitch_invader",
    "A Visitor",
    "Play has stopped. A man in [nothing but a scarf|a full chicken costume|his work suit, with a briefcase] has come over the hoardings and is heading, with purpose, directly for you. The stewards are some way behind.",
    [
      [
        "Shake his hand. Walk him to the stewards.",
        "He wanted to tell you that you're his favourite. You walk him off with an arm round his shoulder to the biggest cheer of the day. The game restarts and {club} win it.",
        { fans: 10, media: 6, morale: 4 },
      ],
      [
        "Sidestep. He'll never catch you.",
        "You drop a shoulder and he goes past like a full-back, into the arms of four stewards. The clip is everywhere. You are asked about it for the rest of your life. {club} win.",
        { media: 8, followers: 0.05, confidence: 3 },
        {
          c: { cat: "phys", bonus: { Technician: 6, Maverick: 6, Showman: 6 } },
          l: [
            "You drop a shoulder. So does he. You both go over. The clip is everywhere.",
            { media: 6, confidence: -2 },
          ],
        },
      ],
    ],
  ),
  card(
    "m_two_footed",
    "The Other Foot",
    "It falls to you eight yards out, on your wrong side. You have a foot you trust and a foot that is mainly for standing on, and it has come to the second one.",
    [
      [
        "Hit it. It's still a foot.",
        "It isn't pretty and it isn't hard, but it goes exactly where the keeper isn't. You {star}. {club} win. You tell the press you've been working on it. You haven't.",
        { star: 1, confidence: 8, form: 6, grow: "tech" },
        {
          c: { cat: "tech", diff: 3, bonus: { Technician: 12, Poacher: 8 } },
          l: [
            "It is still a foot. It is not, however, that kind of foot. The ball goes out for a throw-in, which takes some doing from eight yards. A draw.",
            { confidence: -4 },
          ],
        },
      ],
      [
        "Take a touch. Get it onto the good one.",
        "The touch buys you nothing: the defender is on you. But the second touch is a square pass to {mate}, who can't miss. A win.",
        { assists: 1, form: 5 },
        {
          c: { cat: "ment", bonus: { Playmaker: 10, Professional: 6 } },
          l: [
            "The touch takes half a second. Half a second is what the defender needed. The chance has gone, and so, soon afterwards, have the points.",
            { form: -3 },
          ],
        },
      ],
    ],
    // A two-footed player has no wrong side to be caught on.
    { pos: FWD, when: (g) => g.player.foot !== "Both" },
  ),
  card(
    "m_ball_boy",
    "The Quick One",
    "{club} need a goal and have a throw-in. The ball boy, who is about eleven and clearly a student of the game, has thrown you a ball before their defence has turned round. The referee hasn't blown.",
    [
      [
        "Take it. Now.",
        "You throw, {mate} runs, and it's in before their centre-half has finished complaining. {club} win. The ball boy is given a signed shirt and, the following season, a place in the academy.",
        { assists: 1, fans: 8, form: 5 },
        {
          c: { cat: "ment", bonus: { Playmaker: 10, Maverick: 6, Engine: 4 } },
          l: [
            "You throw it to where {mate} would have been if he had been paying the same attention as the ball boy. A draw.",
            { form: -1 },
          ],
        },
      ],
      [
        "Wait. Let everyone get set.",
        "The moment passes. The ball boy gives you a look of real disappointment. It finishes level, and you think about that look on the way home.",
        { morale: -2 },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_cup_replay",
    "Extra Time",
    "A cup tie, a hundred and five minutes gone, and both sides out on their feet. You have cramp in both calves and one thing left in you. The ball is coming your way and so is a full-back with the same problem.",
    [
      [
        "Go again. One more run.",
        "You find it from somewhere. Past him, into the box, and you {star}. {club} win, and you are carried off at the end, not in triumph but because you can't walk.",
        { star: 1, fans: 12, form: 6, fitness: -6 },
        {
          c: { cat: "phys", diff: 2, bonus: { Engine: 16, Professional: 6 } },
          l: [
            "You go. The calves do not. You go down as if shot, {club} are out on penalties, and you watch them from a stretcher.",
            { fitness: -8, form: -3 },
          ],
        },
      ],
      [
        "Slow it down. Play for penalties.",
        "You kill the game by standing on it. Penalties. {club} win the shoot-out, and yours goes in off the post, with your eyes shut.",
        { trust: 4, form: 3, fitness: -3 },
        {
          c: { cat: "ment", p: () => 0.5 },
          l: [
            "Penalties. {club} lose the shoot-out, and yours is the one the keeper saves.",
            { confidence: -6, form: -3 },
          ],
        },
      ],
    ],
    { pos: OUT },
  ),
  card(
    "m_teammate_row",
    "Words",
    "{mate} has just had a go at you, in front of forty thousand or four hundred, depending, for not passing. He was right, as it happens. It is nil-nil and there are twenty minutes left.",
    [
      [
        "Next time, pass. Then tell him he was right.",
        "Next time you slide it across and he scores. He runs to you, pointing. You tell him he was right. He says he knows. {club} win.",
        { assists: 1, trust: 6, morale: 5, form: 5 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Playmaker: 10, Quiet: 6 } },
          l: [
            "Next time you pass. He misses. Neither of you says anything, which says plenty. A draw.",
            { morale: -2 },
          ],
        },
      ],
      [
        "Have a go back. Then score.",
        "You tell him where to go, in detail, and from the restart you beat two and you {star}. You run past him with a finger to your lips. He laughs. {club} win.",
        { star: 1, fans: 8, form: 8, trust: -2 },
        {
          c: { cat: "tech", diff: 2, bonus: { Maverick: 12, Showman: 8, Poacher: 6 } },
          l: [
            "You tell him where to go. The referee, who was standing nearer than you thought, assumes you meant him. A yellow, and a draw.",
            { trust: -4, form: -3 },
          ],
        },
      ],
    ],
    { pos: FWD },
  ),
];

/** More keeper-only afternoons. */
export const MORE_GK_MOMENTS: CardDef[] = [
  card(
    "gk_back_pass",
    "The Back Pass",
    "A back pass, a bobble, and their striker closing at speed. The ball is on your wrong foot and the crowd has made the noise crowds make when they have seen this film before.",
    [
      [
        "Put it in the stand. No shame in Row Z.",
        "Into the stand, and a small ironic cheer. Thirty seconds later {club} have the ball back and nobody remembers. A clean sheet and a win.",
        { trust: 5, form: 4 },
      ],
      [
        "Drag it back. Send him the wrong way.",
        "You roll it under your studs and he slides past, into the net, on his own. The ground exhales. You play it out as if nothing had happened. {club} win.",
        { fans: 10, confidence: 8, media: 5 },
        {
          c: { cat: "tech", diff: 3, bonus: { "Sweeper Keeper": 14, Maverick: 8 } },
          l: [
            "You roll it under your studs and he takes it off them. He walks it in. {club} lose by that goal, and it is on every blooper reel by the evening.",
            { confidence: -8, form: -6, media: 4 },
          ],
        },
      ],
    ],
    { pos: ["GK"] },
  ),
  card(
    "gk_one_on_one",
    "Just You",
    "Their striker is clean through from the halfway line. Nobody is going to catch him. It is him, you, and about four seconds.",
    [
      [
        "Stay big. Make him decide.",
        "You stay on your feet until the last possible moment and he blinks first. It hits your knee and goes over. {club} win 1-0, and it was that or nothing.",
        { fans: 10, trust: 8, form: 8, rating: 0.1 },
        {
          c: { cat: "ment", bonus: { "Shot-Stopper": 12, Professional: 6, Quiet: 6 } },
          l: [
            "You stay big. He is good: he waits, and waits, and rolls it under you. A defeat.",
            { form: -4 },
          ],
        },
      ],
      [
        "Come out. Meet him at the edge of the box.",
        "You are out and at his feet before he has looked up. Ball first, then him, then the referee waving play on. A clean sheet and a win.",
        { fans: 8, form: 8, confidence: 6 },
        {
          c: { cat: "phys", bonus: { "Sweeper Keeper": 14, "Brick Wall": 6 } },
          l: [
            "You arrive just after the ball has left. He goes round you and you bring him down. A red card and a defeat.",
            { form: -6, trust: -5, missed: 0.04 },
          ],
        },
      ],
    ],
    { pos: ["GK"] },
  ),
  card(
    "gk_wall",
    "The Wall",
    "A free kick, twenty yards, central. You have asked for five in the wall and got four and a man who is tying his lace. Their taker has scored three of these this season.",
    [
      [
        "Trust your position. Watch the ball, not the run-up.",
        "It comes over the wall exactly where you thought. Two hands, round the post. The wall congratulates itself. A clean sheet and a win.",
        { trust: 6, form: 8, confidence: 6 },
        {
          c: { cat: "ment", bonus: { "Shot-Stopper": 12, Professional: 8 } },
          l: [
            "It comes over the wall exactly where you thought and is still too good. Top corner. A defeat by the odd goal.",
            { form: -3 },
          ],
        },
      ],
      [
        "Take a step early. Gamble on his side.",
        "You go early and he goes where you went. You catch it. Catch it. He looks at you as if you had read his post.",
        { fans: 8, form: 8, confidence: 8 },
        {
          c: { cat: "ment", p: () => 0.45 },
          l: [
            "You go early. He sees you go, and rolls it into the space you have just left. A defeat, and a very long walk to fetch the ball.",
            { confidence: -6, form: -5 },
          ],
        },
      ],
    ],
    { pos: ["GK"] },
  ),
  card(
    "gk_crowd_behind",
    "The Home End",
    "Second half, and you are defending the end where their supporters stand. They have a song about you already. It has a verse about your mother and a chorus about your kicking.",
    [
      [
        "Enjoy it. Give them a wave.",
        "You wave. You applaud a particularly good verse. By the hour they are, despite themselves, rather fond of you, and you have saved everything. A clean sheet and a win.",
        { fans: 6, media: 6, confidence: 8, form: 6 },
        {
          c: { cat: "ment", bonus: { Showman: 14, Maverick: 8 } },
          l: [
            "You wave. Then you drop a cross. The wave is returned, two thousand times over. A defeat.",
            { confidence: -6, form: -5 },
          ],
        },
      ],
      [
        "Don't hear it. Do the job.",
        "You hear every word and show none of it. Nothing gets past you. At full time one of them shouts 'fair play, keeper'. A clean sheet and a win.",
        { form: 8, trust: 5 },
        {
          c: { cat: "ment", bonus: { Quiet: 12, Professional: 10 } },
          l: [
            "You don't hear it for eighty minutes. In the eighty-first you take your eye off a back pass. A draw that should have been a win.",
            { form: -3 },
          ],
        },
      ],
    ],
    { pos: ["GK"] },
  ),
  card(
    "gk_injured_play_on",
    "A Finger",
    "You have saved one with the end of a finger and the finger has not enjoyed it. It is pointing somewhere new. There are thirty minutes left, {club} are a goal up, and the substitute keeper is nineteen and the colour of milk.",
    [
      [
        "Tape it to the next one. Carry on.",
        "The physio tapes two fingers together and you play on, catching everything on your chest. {club} win. It is set properly on Monday by a man who says 'you did what?'",
        { trust: 10, fans: 8, fitness: -4, form: 6 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 8, Leader: 8, Professional: 6 } },
          l: [
            "You carry on. The first cross goes through your hands, because one of them isn't working. A draw, and three weeks out.",
            { fitness: -6, missed: 0.08, form: -3 },
          ],
        },
      ],
      [
        "Come off. Give the lad his chance.",
        "He comes on shaking and is beaten by nothing. He makes one save, a good one, and {club} win. He thanks you in the dressing room with his eyes, being unable to speak.",
        { trust: 4, morale: 5, legacy: 1, missed: 0.04 },
      ],
    ],
    { pos: ["GK"] },
  ),
  card(
    "gk_sweeper",
    "No Man's Land",
    "A ball over the top, bouncing between you and their winger, thirty-five yards from your goal. If you go and get there, you are a genius. If you go and don't, you are in a compilation.",
    [
      [
        "Go. Head it if you have to.",
        "You come out like a centre-half and head it forty yards, to enormous applause and your manager's visible alarm. A clean sheet and a win.",
        { fans: 8, confidence: 8, form: 6 },
        {
          c: { cat: "phys", bonus: { "Sweeper Keeper": 16, Maverick: 6 } },
          l: [
            "You go. He gets there first, knocks it past you, and passes it into an empty net from thirty yards. A defeat, and the compilation.",
            { confidence: -8, form: -6, media: 3 },
          ],
        },
      ],
      [
        "Stay. Make him beat you from there.",
        "You stay on your line and get set. He tries the lob and it lands on the roof of the net. {club} win.",
        { form: 5, trust: 4 },
        {
          c: { cat: "ment", bonus: { "Shot-Stopper": 10, Professional: 8, Quiet: 6 } },
          l: ["You stay. He tries the lob, and it is a very good lob. A draw.", { form: -3 }],
        },
      ],
    ],
    { pos: ["GK"] },
  ),
];

/** More summers with the national side. Written so a keeper can be in them too. */
export const MORE_TOURNAMENT: CardDef[] = [
  card(
    "t_hotel",
    "Day Nineteen",
    "Nineteen days in the same hotel. The table-tennis table has been worn to a shine, the squad has seen every film on the system, and two senior players have stopped speaking over a card game. {nation} play in the last sixteen on Thursday.",
    [
      [
        "Organise something. Anything. A quiz.",
        "You run a quiz with a round about the manager's haircuts through the ages. The two senior players are put on the same team and win it. {nation} play on Thursday like men who have been let out.",
        { won: 1, morale: 8, trust: 4 },
        {
          c: { cat: "ment", bonus: { Leader: 10, Showman: 10 } },
          l: [
            "The quiz ends in a dispute about a capital city that requires the team doctor. {nation} play on Thursday like men who would rather be at home.",
            { morale: -3 },
          ],
        },
      ],
      [
        "Keep to your room. Stay out of it.",
        "You read four books and ring home twice a day. You are the freshest man in the squad on Thursday, if not the most popular.",
        { fitness: 4, form: 3, morale: -2 },
      ],
    ],
  ),
  card(
    "t_anthem",
    "The Anthem",
    "The anthem. The camera goes slowly along the line, as it does. You have [never been sure of the second verse|a voice that has cleared rooms|been told by your mother to sing up]. It is four players away.",
    [
      [
        "Sing it. Loudly. With your whole chest.",
        "You bellow it, flat, with your eyes shut. Back home it is played on every bulletin. A nation decides you'll do. {nation} win the game.",
        { won: 1, fans: 8, media: 6, confidence: 6 },
        {
          c: { cat: "ment", p: () => 0.7 },
          l: [
            "You bellow the second verse during the first. It is played on every bulletin. {nation} lose, though probably not because of that.",
            { media: 6, confidence: -3 },
          ],
        },
      ],
      [
        "Stand straight. Look into the middle distance.",
        "You look, the papers agree, 'focused'. You were mostly trying to remember the second verse. A draw, and through.",
        { won: 0, confidence: 2, form: 3 },
      ],
    ],
  ),
  card(
    "t_press_pack",
    "The Travelling Press",
    "The press that follows {nation} has decided, after one bad game, that the problem is you. There is a column. There is a graphic. A former international has said he 'wouldn't have you in the squad', and he was a left-back.",
    [
      [
        "Ask to do the press conference yourself.",
        "You sit there for forty minutes and answer everything, including the left-back. By the end they are laughing with you. The next column is called 'Sorry'. {nation} win the next one.",
        { won: 1, media: 10, confidence: 8, fans: 5 },
        {
          c: { cat: "ment", bonus: { Leader: 10, Showman: 10, Professional: 4 } },
          l: [
            "You sit there for forty minutes and one sentence gets away from you. One is all they need. {nation} lose the next one.",
            { media: 6, confidence: -6 },
          ],
        },
      ],
      [
        "Hand your phone to the kit man until it's over.",
        "He keeps it in a boot bag for three weeks. You play the next game with a clear head and no idea what anybody thinks. It is wonderful. A win.",
        { won: 1, form: 6, confidence: 4 },
        {
          c: { cat: "ovr", bonus: { Quiet: 10, Professional: 10 } },
          l: [
            "You hand the phone over. You can still read the hotel's newspapers. A defeat.",
            { confidence: -3 },
          ],
        },
      ],
    ],
  ),
  card(
    "t_roommate_dropped",
    "The Man In The Other Bed",
    "Your room-mate, a friend of ten years, has been told he is dropped for the quarter-final. You are in the team, and you have a fair idea you are in it instead of him. He is sitting on his bed, facing the wall.",
    [
      [
        "Say it straight. 'I'm sorry, and I'm going to play well for both of us.'",
        "He turns round. He says you'd better. On the day he is the first off the bench to reach you at the final whistle. {nation} win.",
        { won: 1, morale: 6, form: 6, legacy: 1 },
        {
          c: { cat: "ovr", bonus: { Leader: 6, Professional: 6 } },
          l: [
            "He turns round and says you'd better. You don't, quite. {nation} lose, and he says nothing at all, which he has earned.",
            { morale: -5 },
          ],
        },
      ],
      [
        "Leave him be. Go and sit in the lobby.",
        "You give him the room for the evening. When you get back he has ironed your shirt for tomorrow, which is how he says things. A draw, and penalties, and through.",
        { won: 1, morale: 4 },
      ],
    ],
  ),
  card(
    "t_group_decider",
    "The Sums",
    "The last group game, and the arithmetic is on a whiteboard: a win and {nation} go through; a draw and it depends on a game eight hundred miles away; a defeat and it's the airport. It's 0-0 at half-time and the other game is 1-1.",
    [
      [
        "Go for it. No sums.",
        "{nation} throw everything at them and get it with ten minutes left. A 1-0 win, no radio required. The whiteboard is signed by the squad and auctioned for charity.",
        { won: 1, fans: 10, form: 8 },
        {
          c: { cat: "ovr", bonus: { Leader: 8, Engine: 8, Maverick: 6 } },
          l: [
            "{nation} throw everything at them and are caught on the break. A 1-0 defeat. The whiteboard is wiped by a hotel cleaner who never knew what it was.",
            { form: -5, morale: -5 },
          ],
        },
      ],
      [
        "Keep it tight. Listen for the other score.",
        "It stays 0-0, and for eleven minutes the whole bench has one ear on a phone. The other game finishes level. A draw is enough. Nobody will ever claim it was pretty.",
        { won: 1, trust: 4, form: 3 },
        {
          c: { cat: "ment", p: () => 0.5 },
          l: [
            "It stays 0-0. In the ninety-third minute, eight hundred miles away, somebody you have never heard of scores. A draw, and out.",
            { morale: -8 },
          ],
        },
      ],
    ],
  ),
  card(
    "t_family_stand",
    "Row C",
    "{Parent} has flown out, on a ticket you bought, with a flag, a hat with a propeller on it, and eleven relatives. You can see the hat from the centre circle. Somebody in the squad has asked who that is.",
    [
      [
        "Point. 'That's mine.'",
        "You wave at the hat. The hat waves back, all eleven of it. The camera finds them, and by full time {Parent} has been interviewed by three countries. {nation} win.",
        { won: 1, fans: 8, morale: 10, media: 5 },
      ],
      [
        "Keep your head down. Play for them.",
        "You don't look up once. You play the best you have for {nation}. Afterwards {Parent} says you didn't wave, and that the hat cost twelve pounds. A win.",
        { won: 1, form: 8, morale: 4 },
        {
          c: { cat: "ovr", bonus: { Professional: 8, Quiet: 8 } },
          l: [
            "You don't look up once. You don't play well, either. Afterwards {Parent} says it doesn't matter, and plainly means it. A defeat.",
            { morale: 3, form: -3 },
          ],
        },
      ],
    ],
  ),
];
