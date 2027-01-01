import { isAbroadNow, myClub } from "../core";
import { faithOf } from "../data";
import type { CardDef, Game, Position } from "../types";
import { card } from "./build";

const OUT: Position[] = ["CB", "FB", "DM", "CM", "AM", "W", "ST"];
const aged = (n: number) => (g: Game) => g.age >= n;
const regular = (g: Game) => g.role === "Starter" || g.role === "Star";
const fringe = (g: Game) => g.role === "Bench" || g.role === "Rotation";
/** A club with staff: a sports scientist, a press office, a coach with a table on it. */
const pro = (g: Game) => myClub(g).league.base >= 52;
const bigClub = (g: Game) => myClub(g).rating >= 76;
const smallClub = (g: Game) => myClub(g).rating <= 62;
const atHome = (g: Game) => !isAbroadNow(g);
const here = (n: number) => (g: Game) => g.clubSeasons >= n && !g.parentClubId;
const partner = (g: Game) => !!g.people.family.partner;
/** The eldest child's age, or -1: counted here so this file needs nothing from the home module. */
const eldestAge = (g: Game) => {
  const f = g.people.family;
  return f.kids.length ? Math.max(0, g.year - (f.born[0] ?? g.year)) : -1;
};
/** A night out with a glass in it is not written for a player whose faith keeps him from one. */
const drinks = (g: Game) => faithOf(g.player.nation) !== "muslim";
const partTime = (g: Game) => myClub(g).league.base <= 47 && myClub(g).league.country === "ENG";
const all =
  (...fs: ((g: Game) => boolean)[]) =>
  (g: Game) =>
    fs.every((f) => f(g));

/** What happens to a man who has been doing this a long time: the dressing room, the club and the body. */
export const VETERAN_EVENTS: CardDef[] = [
  card(
    "v_graph",
    "The Graph",
    "The club has a new sports scientist. He is twenty-six, he has a laptop with a sticker on it, and he would like five minutes. He turns the screen round. It is a graph of your top speed, every match, for four seasons. It is not a flat line. He has put a dotted line on the end of it, going where the rest is going, and it reaches the bottom of the page in about eighteen months. He says he thought you would want to know. He is not sure, now, that he was right.",
    [
      [
        "Ask him what slows the line down.",
        "Sleep, mostly. And not playing head tennis for an hour after training, which he has also got a graph of. You do what the laptop says for two months, feeling like a man on a diet, and the dotted line bends. He prints it out and puts it on the canteen wall. Somebody draws a moustache on it.",
        { fitness: 6, trust: 4, morale: -2 },
        {
          c: { cat: "ment", bonus: { Professional: 14, Engine: 6 } },
          l: [
            "Sleep, mostly. You do what the laptop says for a fortnight and then there is a wedding, a birthday and a night match, in that order. The line carries on. He is very nice about it, and that is the part you mind.",
            { confidence: -5, fitness: -2 },
          ],
        },
      ],
      [
        "Tell him you stopped being quick at twenty-eight, and got good instead.",
        "It is true, and you show him: the next Saturday you do not sprint once and are never out of position. He watches the whole game with the laptop shut. On Monday there is a new graph, of where you are standing when the ball arrives, and the line on that one goes up.",
        { confidence: 7, form: 5, grow: "ment" },
      ],
      [
        "Race him. Car park, forty yards, now.",
        "He ran for his county and it is closer than it should be. You win by the length of a wing mirror, in front of the kit man, the physio and a delivery driver. The graph is not mentioned again. Your hamstring mentions it for a week.",
        { morale: 8, fans: 3, fitness: -3 },
        {
          c: { cat: "phys", bonus: { "Pace Merchant": 14, Maverick: 4 } },
          l: [
            "He ran for his county. You did not know that. Everybody else did, and that is why they had all come outside.",
            { morale: -3, confidence: -4, media: 3 },
          ],
        },
      ],
    ],
    { when: all(aged(30), regular, pro), pos: OUT },
  ),
  card(
    "v_table_sixteen",
    "Table For Sixteen",
    "It is a long time since your youth team, and somebody has got everybody into one room above a pub. Sixteen of you. One is a plumber, two are in logistics, which nobody can define, one sells conservatories and has brought a brochure. The centre-half everybody said would play for his country drives a taxi and is the happiest man in the room. You are the only one still playing. You notice that they have all decided, separately, not to ask you about it.",
    [
      [
        "Tell them what it is really like. They have earned the truth.",
        "You tell them about the ice baths, the hotels and the Sunday you cried in a car park over a hamstring. There is a silence. Then the taxi driver says it sounds dreadful and he would swap with you tomorrow, and the whole table roars. It is the first time you have said any of it out loud.",
        { morale: 9, grow: "ment" },
      ],
      [
        "Ask about them instead. All night.",
        "You learn what logistics is. You learn the price of a conservatory. You learn that the winger who was quicker than you has three children and coaches the under-nines, and has named a drill after you, which is the one where nobody passes. You pay for nothing; they will not let you.",
        { morale: 7, fans: 3 },
      ],
      [
        "Put your card behind the bar and leave early. Training in the morning.",
        "You are home by ten. At eleven they send a photograph of the bill and another of all sixteen of them holding it up. You play well on the Saturday and the taxi driver is in the away end with a flag.",
        { form: 5, fitness: 2, moneyW: -1 },
        {
          c: { cat: "ment", bonus: { Professional: 12, Quiet: 6 } },
          l: [
            "You are home by ten and awake until two, thinking about the conservatory man, who seemed fine. You play on Saturday like somebody who left a party early.",
            { form: -4, morale: -3, moneyW: -1 },
          ],
        },
      ],
    ],
    { when: all(aged(28), atHome, drinks) },
  ),
  card(
    "v_your_seat",
    "Your Seat",
    "You have sat in the same seat on the team coach since you arrived: fourth row, left, by the window, table. Nobody gave it to you. You just sat there until it was yours. This morning there is a boy in it. He is eighteen, he signed on Thursday, and he has his headphones on and his eyes shut. The whole coach has gone quiet. {mate} is filming. The driver is watching in his mirror and has not started the engine.",
    [
      [
        "Sit somewhere else. It is a seat.",
        "You take the one behind him. The coach breathes out, slightly disappointed. Two hours up the road he wakes up, looks round, sees who is behind him, and works it out in stages, like a man watching his own car being towed. He has moved by the services. You tell him to stay where he is. He does not stay where he is.",
        { trust: 5, morale: 4, legacy: 1 },
      ],
      [
        "Tap him on the shoulder. Explain how coaches work.",
        "You explain it kindly and he is out of the seat before you have finished, apologising to you, the table and the window. Then you make him sit opposite and deal him into the card school. By the return journey he has lost a little money and gained a nickname, and he is delighted with both.",
        { morale: 6, trust: 3 },
        {
          c: { cat: "ment", bonus: { Leader: 14, Professional: 6 } },
          l: [
            "You explain it kindly. He says, with his eyes still shut, that he did not see a name on it. He is not wrong. The coach makes the noise a crowd makes for a nutmeg, and {mate} has all of it on film.",
            { confidence: -5, media: 4, fans: 2 },
          ],
        },
      ],
      [
        "Sit next to him. Say nothing for a hundred and forty miles.",
        "He wakes up near the first junction and does not move again until the ground. It is the longest journey of his life and nobody helps him. At the other end you pick his bag up as well as your own and tell him fourth row is fine, but the window is yours. He has been early for everything ever since.",
        { morale: 7, trust: 4, fans: 2 },
      ],
    ],
    { when: all(aged(29), here(3), pro) },
  ),
  card(
    "v_life_after",
    "Life After",
    "A man from the players' union has come to give a talk called 'Life After Football'. It is in the canteen at two. Attendance is voluntary, so there are seven of you, and the other six are all under twenty-two and have been sent by {mgr} as a punishment. The man has slides. The first slide says that the average career ends at thirty-five and the average player is surprised. He looks round the room and stops, without meaning to, at you.",
    [
      [
        "Take the leaflet. Sign up for something.",
        "There is a course, two evenings a week, in a room above a bank. You pick the one with the least football in it. It is the first time since school that you have been the worst in a class, and you find you do not mind. You finish it. The certificate goes in a drawer, where it sits like a spare key.",
        { morale: 4, legacy: 1, grow: "ment" },
      ],
      [
        "Ask him what he did, when it ended.",
        "He played four hundred games in the lower divisions and then sold photocopiers for six years, badly. He tells you this with the slides off. He says nobody warns you that the phone stops, and that it is the quiet you have to plan for, not the money. The six youngsters have stopped looking at their own phones. It is the best talk anybody has given in that canteen.",
        { morale: 6, confidence: 3, grow: "ment" },
      ],
      [
        "Stand up and tell the six why they should be listening.",
        "You say you sat where they are sitting and laughed, and that you would like those years back to do it properly. Two of them take the leaflet. {mgr}, who had come to check on his punishment, stays by the door until you have finished and does not say a word.",
        { trust: 8, legacy: 1 },
        {
          c: { cat: "ment", bonus: { Leader: 14, Showman: 6 } },
          l: [
            "You say you sat where they are sitting. One of them asks, very politely, what year that was. He honestly wants to know. The man from the union changes the slide.",
            { confidence: -4, morale: -2 },
          ],
        },
      ],
    ],
    { when: all(aged(28), pro) },
  ),
  card(
    "v_studio",
    "Sitting In The Studio",
    "You are not playing tonight, so the television has asked you in. A chair, a desk with a mug on it, and a presenter with very good teeth. The other guest retired ten years ago and has been angry ever since. The match is one you have no stake in. At half-time the presenter turns to you, and the angry man says, before you can open your mouth, that players today would not have lasted five minutes in his day.",
    [
      [
        "Say what you actually saw in the first half.",
        "You forget the cameras and explain, with the pen and the screen, why the left-back keeps being caught: three steps, every time, the wrong way. It happens again four minutes into the second half, just as you drew it. The angry man says nothing for the rest of the evening. The producer would like your number.",
        { media: 9, fans: 4, confidence: 5 },
        {
          c: { cat: "ment", bonus: { Playmaker: 10, Professional: 8, Leader: 6 } },
          l: [
            "You explain why the left-back keeps being caught. He plays the second half as if he had been listening, and is man of the match. The angry man has the clip ready before the credits.",
            { media: -3, confidence: -4 },
          ],
        },
      ],
      [
        "Agree with him. Completely. About everything.",
        "You tell him he is right: you would not have lasted five minutes, the pitches were worse, the tackles were real and the pies were better. He has nothing to push against and is lost by the hour. Before the end he is defending the modern game on his own, against you.",
        { media: 6, morale: 6 },
      ],
      [
        "Say as little as you can and go home.",
        "Four sentences, all of them true, none of them interesting. Nobody clips any of it. {agent} says it was a missed opportunity; {mgr}, who watched every second with his arms folded, says on Monday that it was the first sensible thing he has seen on that programme.",
        { trust: 6, media: -2 },
      ],
    ],
    { when: all(aged(30), pro, (g) => g.meters.media >= 50) },
  ),
  card(
    "v_kit_cupboard",
    "The Cupboard",
    "The kit man is retiring. Thirty-one years, four hundred thousand socks. On his last Friday he asks you to come and look at something, and unlocks the cupboard nobody is allowed in. There is a shelf. On the shelf is one thing from every player he has liked: a shin pad, a captain's armband, half a boot. He would like something of yours. He says there is no hurry, and stands there.",
    [
      [
        "Give him the boots you are wearing.",
        "You take them off there and then and walk back to the dressing room in your socks, which he points out he will have to wash. He puts the boots on the shelf, moves them a quarter of an inch to the left, and locks the door. You train the next day in a stiff new pair and get a blister, and do not mind.",
        { morale: 8, legacy: 1, form: -2, memory: "Left his boots on the kit man's shelf, in the cupboard nobody is allowed in." },
      ],
      [
        "Ask who else is on the shelf.",
        "He goes along it like a man showing you his garden. That one cried when he left. That one never said thank you in nine years and got a shelf anyway, for the way he played. You are there an hour. At the end he says you have not given him anything yet, and you realise he has been choosing, all the time you have been talking.",
        { morale: 6, trust: 3, grow: "ment" },
      ],
      [
        "Tell him you are not finished yet. He can have something the day you are.",
        "He nods, and says that is what the good ones say. He leaves a gap on the shelf, about the width of a boot, with a strip of tape in front of it and your initials on the tape. The new kit man has been told not to touch it. You look in on it more often than you would admit.",
        { confidence: 7, form: 3 },
      ],
    ],
    { when: all(aged(29), here(3)) },
  ),
  card(
    "v_warmup",
    "The Warm-Up",
    "You used to arrive, put your boots on and go out. Now there is a mat, two bands, a foam roller and a sequence that takes forty minutes and looks, from a distance, like a man fighting a deckchair. This morning one of the first-years sits down to watch. He watches all of it. At the end he asks, with real interest, whether it hurts if you do not do it.",
    [
      [
        "Tell him the truth: it hurts whether you do it or not.",
        "He laughs, and then sees that you are not laughing. The next morning he is on the mat beside you, copying. By the end of the month there are five of them, a row of teenagers fighting deckchairs, and {mgr} has stopped asking where everybody is at half past nine.",
        { trust: 6, morale: 4, legacy: 1 },
      ],
      [
        "Skip it today. Prove a point.",
        "You go straight out, as you did at twenty, and for twenty minutes it is wonderful. You are quick, you are loose, you are insufferable. Then you are fine, and still fine the next day, and you spend a week wondering what else the physio has been making up.",
        { confidence: 6, morale: 5 },
        {
          c: { cat: "phys", bonus: { Engine: 12, "Brick Wall": 6 } },
          l: [
            "You go straight out, as you did at twenty. At twenty you had a different calf. The first-year helps you back in and has the decency to say nothing, which is worse.",
            { fitness: -6, confidence: -3, missed: 0.04 },
          ],
        },
      ],
      [
        "Hand him a band. He can start now and thank you in ten years.",
        "He does it badly and complains throughout. You correct his hips twice. He says it is boring, and you tell him that is how he will know it is working. He is still doing it, and still complaining, and has not missed a day's training since.",
        { trust: 4, fitness: 3 },
      ],
    ],
    { when: aged(30) },
  ),
  card(
    "v_pie",
    "The {first}",
    "The catering manager would like a word. Supporters have been asking, and the club has decided to name a pie after you. It will be on sale from the next home game. She has brought three for you to choose between: steak, which is what everybody expects; chicken and leek, which she says tests well with families; and one that is mostly potato, which is cheaper to make and which she is trying not to look at.",
    [
      [
        "Steak. You have a reputation.",
        "It outsells everything on the counter. There is a sign with your face on it, done by somebody's nephew, in which you look like a worried potato after all. At half-time in the next home game the queue goes back to the turnstiles and a man tells a steward it is the best signing the club has made in years.",
        { fans: 7, morale: 4, media: 2 },
      ],
      [
        "The potato one. You know what this club can afford.",
        "She looks at you as if you had offered to carry her shopping. It costs less than the others and they sell twice as many. The supporters decide that it is a statement about honest football. You did not mean anything by it, and keep that to yourself.",
        { fans: 8, trust: 3, legacy: 1 },
      ],
      [
        "Ask if you can try all three first. Properly. Twice.",
        "It takes an afternoon and you are no use to anybody at training the next day. You choose the chicken and leek, on merit, and defend the decision in the programme at some length. It sells poorly and you buy a good many yourself. You would do the same again.",
        { morale: 7, fitness: -3, fans: 2 },
      ],
    ],
    { when: all(aged(28), here(4), (g) => g.meters.fans >= 60) },
  ),
  card(
    "v_cones",
    "Cones",
    "You have started your coaching badges. Part of it is an hour a week with the under-elevens, on the far pitch, with an assessor holding a clipboard. You have set out a drill it took you two evenings to design. Fourteen children are looking at it. One of them, a small girl with her socks over her knees, puts her hand up and says it would work better if the cones were not there.",
    [
      [
        "Take the cones away. See what happens.",
        "What happens is a game, and a good one, and they sort out for themselves the thing your drill was supposed to teach. The assessor writes for a long time. Afterwards he says most people need ten years to learn to get out of the way, and asks who the girl was, because he would like her on the course.",
        { morale: 6, grow: "ment", legacy: 1 },
      ],
      [
        "Explain the drill again. Slower. With your hands.",
        "You explain it well, and they do it, and it works. It is tidy and joyless and everybody passes to the right person. The assessor gives you a tick. The girl does the drill perfectly and then asks if they can play a match now.",
        { confidence: 4, trust: 2 },
        {
          c: { cat: "ment", bonus: { Playmaker: 10, Professional: 8 } },
          l: [
            "You explain it again. Then a third time. By the fourth, three of them are sitting down and one is wearing a cone. The assessor writes one word and underlines it.",
            { confidence: -4, morale: -2 },
          ],
        },
      ],
      [
        "Ask her to run the session. You will be her assistant.",
        "She accepts at once and is merciless. You are sent to fetch a ball twice and told off for talking. It is the best session the assessor has watched all year, and he cannot work out whose name to put on the form. You tell him to put hers.",
        { morale: 8, fans: 2, media: 2 },
      ],
    ],
    { when: aged(29) },
  ),
  card(
    "v_quiz",
    "Before Your Time",
    "A long coach journey and {mate} has organised a quiz. The music round is going badly. You have just named a song, the band, the year and what you were doing when you first heard it, and there is a silence you recognise. The youngest player on the coach asks, carefully, as you would ask a grandparent about rationing, whether that was before phones.",
    [
      [
        "Play it to them. All of it. On the coach speaker.",
        "There are complaints for the first verse. By the second chorus a full-back is asking what it is called. By the end of the season it is what the dressing room plays after a win, and half of them believe they discovered it. You let them.",
        { morale: 8, trust: 2 },
        {
          c: { cat: "ment", bonus: { Showman: 14, Leader: 6 } },
          l: [
            "There are complaints for the first verse, and for the second, and somebody unplugs it during the third. You are given a nickname that is the name of a radio station your {parent} listens to.",
            { morale: -2, confidence: -3 },
          ],
        },
      ],
      [
        "Ask them to play you something of theirs, and try to like it.",
        "You listen to eleven minutes of it with your best face on. It is not for you. But the lad who chose it explains why he loves it, and he is so serious about it that you ask for another, and then he asks what you would recommend. You swap three songs a week from then on. His are still terrible.",
        { morale: 6, grow: "ment" },
      ],
      [
        "Resign from the music round. Take over the history round instead.",
        "You set twenty questions about the club, the ground and the game, none of them after the year you were born. The young ones get two. The coach driver gets nineteen and is carried off at the services. It is agreed that you will set every quiz from now on, and that nobody will enjoy it.",
        { trust: 4, morale: 4, fans: 2 },
      ],
    ],
    { when: all(aged(28), pro) },
  ),
  card(
    "v_grey",
    "The Grey One",
    "{mate} has found a grey hair on your head. He found it in the showers and he has told everybody before you have a towel. It is above the left ear. It has been measured. Somebody has given it a name. There is talk of a collection to have it framed when it falls out, and a sweepstake on the date of the second.",
    [
      [
        "Dye it. Tonight. Nobody need ever know.",
        "You do it in the bathroom at home with a box from the chemist. The colour on the box is called Natural Dark Brown. The colour on your head is not natural, and is closer to a conker. The grey hair was one hair. This is all of them. It lasts six weeks and you wear a hat for four.",
        { morale: 5, media: 5, fans: 3, confidence: -3 },
      ],
      [
        "Enter the sweepstake. Pick a date.",
        "You put a tenner on the first of next month and then, the night before, find the second one yourself, with tweezers and a torch. You present it at training in an envelope. There is an inquiry. You are paid out in full and {mate} describes it as the most professional thing he has ever seen.",
        { morale: 8, trust: 2 },
      ],
      [
        "Point out, quietly, who in that room has a hairline and who has not.",
        "You go round the room, by name, without raising your voice. It takes ninety seconds. When you have finished, four men are looking in the mirror and nobody is looking at you. The grey hair is not mentioned again.",
        { confidence: 7, trust: 2 },
        {
          c: { cat: "ment", bonus: { Maverick: 10, Leader: 8, Showman: 6 } },
          l: [
            "You go round the room, by name. You have forgotten that {mate} has kept every team photograph since you arrived, and he has your first one on his phone. It goes round. You had a lot of hair.",
            { morale: -2, confidence: -4 },
          ],
        },
      ],
    ],
    { when: aged(30) },
  ),
  card(
    "v_poster",
    "The Poster",
    "The new signing is nineteen and cost more than the training ground. On his first morning he crosses the dressing room, shakes your hand with both of his, and says in front of everybody that he had your poster on his wall. Then he says how old he was. Then, because nobody stops him, he says he used to be you in the playground, and that his older brother made him, because nobody else wanted to be.",
    [
      [
        "Ask him which poster. You want to know which haircut.",
        "He describes it. It is the haircut. He has a photograph of the bedroom on his phone and there you are, above a bunk bed, looking like a man who has been told a camera will steal his soul. It goes on the dressing-room wall by lunchtime. He is the most popular signing the club has made and you are, briefly, the least.",
        { morale: 7, fans: 3, media: 3 },
      ],
      [
        "Tell him he can be himself in the playground now. You will be watching.",
        "He goes red and says thank you. In his first training game he tries something you have never been able to do, and it comes off, and he looks round to see whether you saw. You did. You nod once. It is remarkable what a nod will do for a nineteen-year-old.",
        { trust: 6, legacy: 1, morale: 3 },
      ],
      [
        "Put him on his backside in the first small-sided game. Kindly.",
        "You win the ball fairly, all of it, and he leaves the ground for a moment. He gets up grinning, because now he can tell his brother. The two of you are the last off the pitch every day that week.",
        { confidence: 6, form: 4, trust: 2 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 12, Engine: 8, Leader: 4 } },
          l: [
            "You go to win the ball and it is not there. Nor is he. He is ten yards away, apologising over his shoulder, and means it.",
            { confidence: -6, form: -2 },
          ],
        },
      ],
    ],
    { when: all(aged(31), pro, (g) => g.meters.fans >= 50), pos: OUT },
  ),
  card(
    "v_fines",
    "The Fines Book",
    "{mgr} has given you the fines book. It is a school exercise book with a sock drawn on the cover, and it is the nearest thing the dressing room has to a constitution. Lateness, a fiver. Phone at the table, a fiver. Wearing the wrong tracksuit, at the treasurer's discretion. You are now the treasurer. Your first case is {mate}, who was eleven minutes late and says there was a horse on the road.",
    [
      [
        "Fine him. The book does not mention horses.",
        "He pays, under protest, and demands to see the book. There is in fact a ruling on livestock, from years before your time, in another man's handwriting: the fine stands, doubled if the animal is named. {mate} had said the horse was called Derek. The room has never respected an official more.",
        { trust: 5, morale: 6 },
      ],
      [
        "Let him off, if he can produce the horse.",
        "The next morning there is a horse in the car park. You do not ask how. It is not called Derek; it is a mare. You fine him for the false name and waive the lateness, and the groundsman is happy with what it leaves behind.",
        { morale: 9, fans: 2, media: 3 },
      ],
      [
        "Abolish fines. Everybody puts in a tenner a month for the end-of-season do instead.",
        "It is fairer, simpler and more grown-up, and everybody hates it. Nobody is late, because nobody can be caught, and the canteen is quieter for it. The kitty is the biggest the club has had, and the night out is a good one. They still vote the book back in for next season.",
        { trust: 3, morale: 2, moneyW: -1 },
        {
          c: { cat: "ment", bonus: { Leader: 12, Professional: 8 } },
          l: [
            "It is fairer, simpler and more grown-up, and it lasts nine days. There is a vote. You are fined, by your own successor, for bringing the office into disrepute.",
            { morale: -3, confidence: -2, moneyW: -1 },
          ],
        },
      ],
    ],
    { when: all(aged(28), here(2), (g) => g.meters.trust >= 50) },
  ),
  card(
    "v_referee",
    "The Last Season",
    "You are strapping an ankle in the corridor when the referee comes past with his bag. You have known him a long time. You have called him things. He has put your name in his book more than once and spelled it right every time. He stops and says this is his last season: the knees have gone. Then he says, not quite looking at you, that you were always one of the ones he did not mind.",
    [
      [
        "Shake his hand. Tell him he got most of them right.",
        "He says 'most' is the nicest thing a player has said to him since he started. He holds on to the hand a second too long. That afternoon he gives nothing either way and books you in the second half, for dissent, which you did not commit. You take it as he meant it.",
        { morale: 6, legacy: 1 },
      ],
      [
        "Ask him about the one he got wrong. He knows which.",
        "He knows which. He says he knew at the time, and again on the way home, and that his wife knows about it, and his dog. He has watched it back more often than you have. You find, standing in a corridor with one boot on, that you have been carrying it about for nothing.",
        { morale: 5, confidence: 5, grow: "ment" },
      ],
      [
        "Tell him he will miss it. Then ask what he will do instead.",
        "He is going to assess other referees, from the stand, with a flask. He says it as a man says he is going into a home. You tell him to come to a game as a supporter, just once, and shout at somebody. Later in the season you see him behind the dugout in a scarf, giving the fourth official the most dreadful time.",
        { morale: 7, fans: 2 },
      ],
    ],
    { when: aged(31) },
  ),
  card(
    "v_column",
    "In His Own Words",
    "The programme editor has asked you to write a column. Four hundred words, every home game, 'in your own voice'. Last season it was done by a player who sent in the same four hundred words eleven times and was not found out until March. She would like better. She would like, she says, to know what you actually think.",
    [
      [
        "Write what you actually think.",
        "Your first is about the away dressing room at a ground you do not name, and the smell. Your second is about what it is like to be substituted. People start reading the programme. The club sells out of it twice, and a man stops you in a supermarket to argue about the one on throw-ins.",
        { fans: 7, media: 6, morale: 3 },
        {
          c: { cat: "ment", bonus: { Maverick: 8, Showman: 8, Playmaker: 6 } },
          l: [
            "Your first is about the away dressing room at a ground you do not name, and the smell. Everybody works out the ground in an hour, and so does its chairman. {mgr} reads the second one before it goes in, with a pen.",
            { media: 4, trust: -5 },
          ],
        },
      ],
      [
        "Hand it over to the groundsman. Nobody has ever asked him.",
        "You put your name at the top and let him fill the rest. He has thirty years of opinions about drainage, and about centre-halves who warm up in the six-yard box, and he is very funny. The secret lasts until he describes you, in your own column, as 'heavy on the turf'.",
        { fans: 6, morale: 6 },
      ],
      [
        "Four hundred words is a lot. Ask for two hundred and a big photograph.",
        "She gives you a hundred and fifty. You write about the fixture, the opposition and the supporters, whom you thank. It is exactly what has been in that space for forty years, and nobody could object to a word of it. Nobody reads a word of it either.",
        { trust: 2, fitness: 1 },
      ],
    ],
    { when: all(aged(29), here(2)) },
  ),
  card(
    "v_gk_coach",
    "The New Goalkeeping Coach",
    "The club has a new goalkeeping coach. He is four years younger than you. He has a tablet, a bag of tennis balls and a word, 'set', which he uses about forty times an hour. He has watched every goal you have let in for two seasons. He would like to move your starting position a yard and a half forward. You have stood where you stand since you were fifteen.",
    [
      [
        "Try it his way. A month, properly.",
        "For a fortnight you feel like a man who has come downstairs in somebody else's house. Then a shot comes in from twenty yards that would have beaten you last year, and you are just there, without diving. He does not say anything. He writes it down and shows you what he has written, which is the word 'set'.",
        { form: 6, confidence: 5, grow: "tech" },
        {
          c: { cat: "tech", bonus: { "Sweeper Keeper": 14, Professional: 8 } },
          l: [
            "For a fortnight you feel like a man who has come downstairs in somebody else's house, and on the third Saturday you are lobbed from thirty-five yards by a full-back. You both look at the tablet. It has no suggestions.",
            { confidence: -6, form: -3 },
          ],
        },
      ],
      [
        "Ask him to stand in goal and show you.",
        "He played a hundred games three divisions below this one and he has not forgotten a thing about it. He is very good at standing in the right place, and he lets in six of your first eight shots, because standing is not all of it. You agree on three-quarters of a yard. He calls it a compromise and you call it a coincidence.",
        { trust: 4, morale: 5, confidence: 3 },
      ],
      [
        "Tell him where you stand is where you stand. He can have your kicking.",
        "He takes the kicking, and is right about it. You hit forty balls a day to a dustbin on the halfway line until you can land them in it. Your starting position stays where it has always been, and he brings it up, gently, about once a fortnight, like a man who wants to move a sofa.",
        { form: 3, grow: "tech", trust: -2 },
      ],
    ],
    { when: all(aged(30), pro), pos: ["GK"] },
  ),
  card(
    "v_yard",
    "Ten Yards",
    "{mgr} wants a word, and shuts the door to have it. He says nobody is saying you have lost a yard. He says it twice. What he is saying is that there are other places on a football pitch, some of them ten yards further back, where a player who can see things might have a second career. He has drawn it on the board. You are the circle. The circle has moved.",
    [
      [
        "Learn it. All of it. Ask for the videos.",
        "You watch forty hours of other men standing in the right place. Then you try it, and the game arrives at half the speed, as if somebody had given you the answers. You make fewer runs and more passes. {mgr} does not say he told you so, but he leaves the board up.",
        { form: 7, trust: 6, grow: "ment" },
        {
          c: { cat: "ment", bonus: { Playmaker: 14, Technician: 8, Professional: 6 } },
          l: [
            "You watch forty hours of other men standing in the right place, and then you stand in the wrong one, facing your own goal, with a midfielder arriving behind you. It is a different game back there, and it will take more than a month.",
            { form: -4, confidence: -4, trust: 2 },
          ],
        },
      ],
      [
        "Ask him who has been telling him you have lost a yard.",
        "Nobody has. He has a stopwatch. He shows you the stopwatch. You ask for a fortnight to prove it wrong, and you spend it doing sprints on your own at eight in the morning with the groundsman timing you on his phone. You get most of the yard back. He rubs the circle out himself.",
        { fitness: 5, confidence: 6 },
        {
          c: { cat: "phys", bonus: { "Pace Merchant": 14, Poacher: 6, Engine: 6 } },
          l: [
            "Nobody has. He has a stopwatch. You ask for a fortnight to prove it wrong, and on the ninth morning your hamstring gives its own opinion.",
            { fitness: -5, missed: 0.05, confidence: -3 },
          ],
        },
      ],
      [
        "Tell him you will play anywhere, and that includes where you play now.",
        "He looks at you for a while and then laughs, which he does not do often. You do both: further back when the game wants it, and up front when it does not. Neither of you is sure any more which one is your position. The opposition are not sure either.",
        { trust: 4, form: 3, morale: 3 },
      ],
    ],
    { when: all(aged(31), regular), pos: ["ST", "W"] },
  ),
  card(
    "v_high_line",
    "The Line",
    "The coaches have been on a course and come back with a high defensive line. It is drawn on the training pitch in blue paint, forty yards from goal, and you are to stand on it. Next to you will be a boy of twenty who can run like a rumour. Between you and your goalkeeper there is a field. You have spent your whole career arranging things so that you would never have to turn round and run.",
    [
      [
        "Make the line work with your mouth. Organise everybody.",
        "You do not run once. You talk: up, hold, drop, him, yours. The boy does the sprinting and you do the deciding, and after a month the two of you catch a forward offside five times in one half. He looks at the linesman as if he had been robbed. It is the most fun you have had without touching the ball.",
        { form: 7, trust: 6, confidence: 4 },
        {
          c: { cat: "ment", bonus: { Leader: 14, "Brick Wall": 8, Professional: 6 } },
          l: [
            "You talk: up, hold, drop. The boy is wearing his hood up in the rain and hears one word in three. There is a field between you and your goalkeeper, and on Saturday a winger runs the length of it.",
            { form: -5, confidence: -4 },
          ],
        },
      ],
      [
        "Go to {mgr}. Tell him what it will look like in the last ten minutes.",
        "You tell him, with a pen, where you will be when the ball goes over the top, and where the forward will be, and he can see there is some distance between the two. He keeps the line, and moves it eight yards back when you are on the pitch. He has named the adjustment after you, and not kindly, but you play every week.",
        { trust: 3, form: 3, morale: 2 },
      ],
      [
        "Race the boy every day after training until you can live with him.",
        "You cannot live with him. Nobody could. But after three weeks you are close enough to be a nuisance, and your first five yards are the best they have been in years. He says, on the last day, that he has started setting off early because you frighten him.",
        { fitness: 6, confidence: 5, morale: 3 },
        {
          c: { cat: "phys", bonus: { Engine: 12, "Pace Merchant": 10 } },
          l: [
            "You cannot live with him. Nobody could. On the eleventh afternoon something in your calf agrees, and says so loudly enough for him to hear it.",
            { fitness: -6, missed: 0.05 },
          ],
        },
      ],
    ],
    { when: all(aged(31), pro), pos: ["CB", "FB", "DM"] },
  ),
  card(
    "v_agent_lunch",
    "The Lunch",
    "{agent} has asked you to lunch, which has not happened in some time. There are tablecloths. He orders for both of you and talks for twenty minutes about a seventeen-year-old he has just signed, whom he calls 'a generational talent' twice and 'the boy' after that. Then he puts his fork down, says he has been thinking about your next chapter, and takes out a single sheet of paper. He has turned it face down.",
    [
      [
        "Turn it over.",
        "It is a list, in his own handwriting, of everybody in the game who has ever said a good word about you to him, and what they do now. It is two columns long. He says that is your next chapter, and that he has been keeping it since you were nineteen, and that nobody is to know he is sentimental. Then he lets you pay.",
        { morale: 8, confidence: 5, moneyW: -1 },
      ],
      [
        "Leave it where it is. Ask about the boy instead.",
        "He is delighted to be asked. The boy is quick, the boy is frightened of nothing, and the boy will not listen to a word anybody says. He wonders, since you mention it, whether the boy would listen to you. You give up an afternoon a month to it. The boy listens about half the time, and {agent} says that is a record.",
        { legacy: 1, trust: 2, grow: "ment" },
      ],
      [
        "Tell him the next chapter can wait until he has got you paid for this one.",
        "He turns the paper over himself. It is blank. He says he wanted to see whether you were still hungry or only wanted feeding. He is on the telephone to the club before the coffee comes, and he is very good at it when he is enjoying himself.",
        { wagePct: 0.05, confidence: 4 },
        {
          c: { cat: "ment", bonus: { Maverick: 8, Leader: 8, Showman: 6 } },
          l: [
            "He turns the paper over himself. It is blank. He says he wanted to see whether you were still hungry. He rings the club before the coffee comes, and the club, in no hurry, says it will get back to him.",
            { morale: -3, trust: -3 },
          ],
        },
      ],
    ],
    { when: aged(30) },
  ),
  card(
    "v_visitors",
    "Spare Room",
    "Since you moved to {country}, everybody you have ever met has discovered a wish to see it. This week it is {bestMate} and four others, one of whom you do not know. They have booked flights and nothing else. They land on Thursday. You have a game on Saturday, a spare room with one bed in it, and a message asking whether the sea is warm and whether you can get them in the players' lounge.",
    [
      [
        "Have them all. Floor, sofa, bath.",
        "There is a man asleep in your bath when you get up for training, and you step over two more on the way to the door. But they sing your name on Saturday in an accent the stadium has never heard, and the home end, after a short meeting, joins in. The one you did not know turns out to be the best of them.",
        { morale: 9, fans: 4, fitness: -3 },
      ],
      [
        "Book them a hotel and meet them after the game.",
        "You pay for three rooms and sleep in your own bed. They find the old town without you, and a bar, and by Saturday night they know more people in the city than you do. A waiter you have never met stops you in the street the following week to ask after {bestMate}.",
        { morale: 5, form: 3, moneyW: -2 },
      ],
      [
        "Tell them it is a bad week. It is always a bad week.",
        "They come anyway, stay somewhere cheap and do not tell you. You find out from a photograph of five men in the away end of your own ground, by mistake, holding a flag with your face on it upside down. You take them to dinner on the Sunday. Nobody mentions the message.",
        { form: 2, morale: -3, fans: 2 },
      ],
    ],
    { when: all(aged(28), (g) => isAbroadNow(g)) },
  ),
  card(
    "v_raffle",
    "The Raffle",
    "At a club this size the senior professional does a bit of everything, and tonight it is the supporters' club raffle. Sixty people, a buffet, a table of prizes with a bottle of sherry at the front. You are to draw the tickets. The first one out of the drum is pink, number 114. Nobody moves. You look at the strip of pink tickets the chairman sold you at the door, which is still in your hand.",
    [
      [
        "Own up. Hold it up. Draw again.",
        "There is a cheer, and a man at the back shouts 'fix'. You draw again and it is the chairman's wife, and there is a bigger cheer and the same man shouts it again. By the end of the night it is what they shout at everything, including the buffet. You win nothing, and they sing your name on the way out.",
        { fans: 7, morale: 5 },
      ],
      [
        "Claim the sherry. You bought the ticket.",
        "You take it with dignity and a small bow. Then you open it, find sixty plastic cups and go round the room yourself until it is gone. It is dreadful sherry. An old boy in a club tie tells you he has been coming for fifty years and it is the first time a player has poured.",
        { fans: 9, morale: 4, fitness: -1 },
      ],
      [
        "Put the ticket in your pocket and read out a different number.",
        "You say 141. A woman at the front has 141, and is thrilled, and takes the sherry home. You have got away with it completely. The chairman, who tore the tickets off the strip himself and can count, says nothing at all, and goes on saying nothing every time he sees you.",
        { morale: 2, confidence: 2 },
        {
          c: { cat: "ment", bonus: { Maverick: 12, Showman: 6 } },
          l: [
            "You say 141. Two people stand up. One of them is holding 141 and the other is the treasurer, holding the stubs. It is explained to the room, slowly, with you standing there.",
            { fans: -3, confidence: -4, media: 3 },
          ],
        },
      ],
    ],
    { when: all(aged(28), smallClub, here(2), drinks) },
  ),
  card(
    "v_advert",
    "Thirty Seconds",
    "The club has a new official partner, on the other side of the world, and the partner would like a player for its television advert. The young ones were busy. So it is you, in a studio, in the full kit, holding a bowl of noodles. There is a line to say to the camera. It is in a language you do not speak, it has been written on a card in letters you can read, and nobody present is able to tell you what it means.",
    [
      [
        "Say it exactly as written. Smile. Go home.",
        "You do it in two takes and they applaud. It is shown nine times a night in a country of a hundred million people, where you are now recognised in a way you are not at your own supermarket. A supporter who speaks the language writes in to say you have told the nation that the noodles are 'as reliable as my knees'.",
        { media: 7, followers: 0.08, moneyW: 1 },
      ],
      [
        "Insist on knowing what it means before you say it.",
        "It takes three hours and a telephone call to another continent. The line means 'I never miss'. You have missed, quite publicly, and you say you cannot say it. They rewrite it as 'I sometimes miss, but not lunch'. It becomes the most popular advert the company has ever made.",
        { media: 8, fans: 4, morale: 4 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Showman: 8 } },
          l: [
            "It takes three hours and a telephone call to another continent, and by then they have lost the studio. The advert is made the following week with the reserve goalkeeper, who says it as written and is given a car.",
            { media: -2, morale: -3 },
          ],
        },
      ],
      [
        "Eat the noodles. Properly. On camera.",
        "Nobody asked for that and the director cannot stop filming it. You finish the bowl, in the full kit, and look into the lens as a man looks at a sunset. They throw away the script and use eleven seconds of you eating. You are sent a crate every month from then on, and the kit man has most of them.",
        { media: 6, morale: 6, fitness: -1, followers: 0.05 },
      ],
    ],
    { when: all(aged(28), bigClub) },
  ),
  card(
    "v_bibs",
    "The Bibs",
    "The team for Saturday is not pinned up any more; you find out on Thursday from the colour of the bib you are thrown. Yours is orange. Orange is the other lot: four youth-team players, a man coming back from a knee, a trialist nobody has been introduced to, and you. {mgr} blows his whistle. The first team are laughing about something. You look at what you have got.",
    [
      [
        "Organise them. Beat the first team.",
        "You put the trialist where he cannot hurt anybody and tell the four boys to do exactly one thing each. Orange win three-one. {mgr} stops it early and makes the first team run. On Saturday you are still among the substitutes, but he looks along the bench at you twice before the hour, and the first team have stopped laughing on Thursdays.",
        { trust: 8, confidence: 6, morale: 3 },
        {
          c: { cat: "ment", bonus: { Leader: 14, Playmaker: 8, Professional: 4 } },
          l: [
            "You put the trialist where he cannot hurt anybody. He finds a way. Orange lose six-nil, and the first team ask, on the way in, whether you would mind doing it again next Thursday.",
            { confidence: -5, morale: -3 },
          ],
        },
      ],
      [
        "Spend the hour teaching the trialist, since nobody else will.",
        "His name is Joel and he has driven four hours for this. You talk him through every minute: where to stand, when to go, which of the coaches is watching. Orange lose. He plays well enough to be asked back. He finds you in the car park afterwards and cannot get the words out, so he shakes your hand for some time.",
        { morale: 7, legacy: 1 },
      ],
      [
        "Play as if orange were the first team and somebody had made a mistake.",
        "You are everywhere, and not polite about it. You go through a man who earns three times what you do, and he gets up slowly. {mgr} says nothing. The bib you are thrown the following Thursday is not orange, and the man who earns three times what you do is holding one and looking at it.",
        { form: 6, trust: 4, fitness: -2 },
        {
          c: { cat: "phys", bonus: { Engine: 10, "Brick Wall": 10, Maverick: 6 } },
          l: [
            "You are everywhere, and not polite about it, and after twenty minutes {mgr} stops the game to ask whether you would like to hurt anybody else he needs for Saturday.",
            { trust: -5, form: 2 },
          ],
        },
      ],
    ],
    { when: all(aged(29), fringe, pro), pos: OUT },
  ),
  card(
    "v_who",
    "Who's That",
    "Outside the ground a man pushes his son forward with a programme and a pen. The boy is about eight. He looks at you, and then at his father, and asks in a clear voice who you are. The father says your name. The boy says it back as a question. The father starts on your best season, with dates. The boy asks whether you know anybody good.",
    [
      [
        "Sign it 'to my biggest fan', and hand it to the father.",
        "The father reads it and goes the colour of the home shirt. Then he laughs until he has to hold the railing. He has it framed. You know this because he sends a photograph of it to the club, with a note saying the boy has since come round, and a second note saying he has not really.",
        { fans: 5, morale: 6 },
      ],
      [
        "Ask the boy who is good, and listen to the answer.",
        "It takes a quarter of an hour. He has a top five, with reasons, and he moves one of them down a place while he is talking. None of them is you. Two of them you have played against, and you tell him what they are like to stand next to, and his eyes go round. At the end he says you can be sixth.",
        { morale: 7, grow: "ment" },
      ],
      [
        "Borrow a ball off somebody and show him.",
        "There are forty people and a police horse outside the main stand, and you do the thing you could always do, with a ball belonging to a child you have never met. It comes off. The boy watches it as he might watch a card trick, says 'again', and you do it again. He wants the programme signed now. His father wants it more.",
        { fans: 8, confidence: 6, media: 3 },
        {
          c: { cat: "tech", bonus: { Technician: 14, Showman: 10, Maverick: 4 } },
          l: [
            "There are forty people and a police horse outside the main stand, and the ball goes under the horse. A constable gets it back for you. The boy says it is all right, and pats your arm.",
            { confidence: -5, media: 4, fans: 2 },
          ],
        },
      ],
    ],
    { when: aged(31) },
  ),
  card(
    "v_scan",
    "The Pictures",
    "Everybody has a scan once a year, and the doctor goes through yours with you on a screen. He is cheerful about it. He says the left knee is what he would expect in a man of fifty-five, and the right in a man of sixty. You ask whether that is bad. He says no, for a footballer it is excellent: he has seen far worse on younger men. He asks if you would like a copy.",
    [
      [
        "Ask what fifty-five-year-olds do to look after theirs.",
        "Swimming, he says, and not sitting down for too long, and a small exercise with a cushion that you are to do while the kettle boils. You do the exercise every day. You get to like swimming: nobody in the slow lane knows who you are and a woman in a flowered cap corrects your breathing. The knees make less noise on the stairs.",
        { fitness: 6, prone: -1, morale: 2 },
      ],
      [
        "Take the copy. Put it on the fridge.",
        "It stays there, between a takeaway menu and a postcard, and visitors take it for modern art. You look at it most mornings. It does not frighten you as you thought it would. Two old knees, still being picked. You train that month like a man who has read the small print and signed anyway.",
        { confidence: 6, form: 4 },
      ],
      [
        "Tell him you would rather not know, and ask him to tell {mgr} the same.",
        "He says that is quite a common request. He puts the pictures in a folder and the folder in a drawer, and the report that goes upstairs says 'fit to play', which is true. You feel a great deal better for not knowing, until about four o'clock in the morning.",
        { morale: 3, trust: 2, confidence: -2 },
      ],
    ],
    { when: all(aged(31), pro) },
  ),
  card(
    "v_replica",
    "Rail By The Door",
    "You are in the club shop, buying a scarf for a relative, when you see the rail by the door. It is the reduced rail. On it, between last season's training tops and a mug with the old badge, is a row of home shirts with your name and number already printed on the back. They are half price. There are a good many of them. A teenager on the till is watching to see what you will do.",
    [
      [
        "Buy the lot.",
        "It comes to a fair sum even at half price. The teenager rings it through without a word and asks if you would like a bag. You give them to the junior section, who did not want them either but are too young to say so. There is now a whole under-tens side with your name on, losing every week.",
        { morale: 4, fans: 6, moneyW: -2, legacy: 1 },
      ],
      [
        "Sign every one of them, on the rail, and leave.",
        "You borrow the teenager's pen. It takes ten minutes. By Saturday they are back on the full-price wall with a card saying 'signed', and by the Saturday after that they are gone. The shop manager rings to ask whether you would come in and stand near the mugs.",
        { fans: 7, media: 3, confidence: 4 },
      ],
      [
        "Ask the teenager who does sell.",
        "He tells you, and he is honest about it. It is the nineteen-year-old, then the goalkeeper, then 'no name', then you. He says that 'no name' has been up there for years and you should not take it to heart. You ask him what would move a few. He says goals, mostly. Or leaving.",
        { confidence: -3, form: 5, grow: "ment" },
      ],
    ],
    { when: all(aged(30), here(3), pro) },
  ),
  card(
    "v_speech",
    "Young Player Of The Year",
    "It is the club's awards dinner and you have been asked to present Young Player of the Year. There is a lectern, a microphone that squeals, and a card with a speech on it that the commercial department has written. It contains the word 'journey' three times. The winner is at table four in a suit he has plainly borrowed, looking at his plate. Three hundred people are waiting.",
    [
      [
        "Read the card. That is what cards are for.",
        "You read it clearly and leave out one of the journeys. The boy comes up, shakes your hand and forgets to take the trophy, and has to come back for it. It is over in four minutes and the pudding arrives on time. The commercial director says it was perfect, and it was.",
        { trust: 3, morale: 2 },
      ],
      [
        "Put the card down. Tell them about his first day.",
        "You tell them he arrived an hour early, sat in the wrong dressing room and was too shy to move, so that he changed with the under-sixteens for a week. Then you tell them what he did in the game that mattered. You do not look at the card once. His mother is crying before you have finished, and he is looking at you, not the plate.",
        { fans: 6, trust: 5, legacy: 1, morale: 4 },
        {
          c: { cat: "ment", bonus: { Showman: 12, Leader: 12 } },
          l: [
            "You tell them he arrived an hour early and sat in the wrong dressing room. It gets a laugh, and you go looking for another, and find the one about his driving test, which his mother had not heard. He collects the trophy without looking up.",
            { trust: -3, morale: -2, media: 2 },
          ],
        },
      ],
      [
        "Ask him to come up first, and give him the microphone.",
        "He looks at it as if it were a live fish. He thanks his mum, the kit man and the bus driver who waits for him on Tuesdays. Then he thanks you, by name, for something you said to him once in a corridor, which you do not remember saying. Three hundred people turn and look at you. You find something to do with the card.",
        { morale: 8, legacy: 1, confidence: 3 },
      ],
    ],
    { when: all(aged(29), here(2), pro) },
  ),
  card(
    "v_loan_lad",
    "On Loan",
    "A boy has arrived on loan from a very big club. He is nineteen and he has come in a car the chairman went outside to look at. He is paid more in a week than you are in two months, he has never washed his own kit, and on his first morning he asked where the ice baths were and was shown a wheelie bin. He is a lovely footballer. He has been put next to you in the dressing room. It was not an accident.",
    [
      [
        "Show him how it works here. Start with the wheelie bin.",
        "You get in it first, and that settles it. By the end of the week he is carrying the goals, and by the end of the month he has learned to put his own boots away. He plays as though somebody has taken the stabilisers off. When he goes back, he sends the kit man a hamper the size of a door.",
        { trust: 7, morale: 5, legacy: 1 },
        {
          c: { cat: "ment", bonus: { Leader: 14, Professional: 6 } },
          l: [
            "You get in it first. He films it. It has been seen by four hundred thousand people by teatime, most of them at his parent club, and he has still not carried a goal.",
            { media: 5, confidence: -3, trust: -2 },
          ],
        },
      ],
      [
        "Ask him what it is like up there. Honestly.",
        "He tells you about the pitches, the chefs and the man whose only job is the grass. Then he tells you that he has not played a proper game in a year and a half, and that he was sick in the car park before training this morning, because somebody might kick him. You had forgotten you ever felt like that. You tell him who will kick him, and when, and what to do about it.",
        { morale: 6, grow: "ment", trust: 3 },
      ],
      [
        "Leave him to it. He is here for four months and then he is gone.",
        "He works it out by himself, which takes longer, and you keep your peg and your peace. He scores a few and goes back a better player. At the end he shakes hands all round the dressing room, and when he gets to you he says he never did find out your name. You tell him. He says he will look out for it.",
        { form: 3, morale: -2 },
      ],
    ],
    { when: all(aged(28), (g) => myClub(g).rating <= 68, (g) => myClub(g).league.base >= 45, here(2)) },
  ),
  card(
    "v_tuesday",
    "Pitch Two",
    "Training is on Tuesday and Thursday nights at this level, on an all-weather pitch you share. Pitch one is yours until nine. Pitch two is the over-sixties walking football, who have a flask, a referee in the full black and a league table laminated on the fence. One of them has been watching you through the mesh all night. At the end he comes over. They are a man short on Sunday, he says, and you look as though you would get a game.",
    [
      [
        "Go on Sunday. See what it is.",
        "Running is a foul, and you give away nine free kicks in the first ten minutes. After that you stop, and find out what they know: nobody is ever in a hurry and nobody is ever out of position. You are the worst player on the pitch for a month. Your passing, on Saturdays, has never been better.",
        { form: 5, grow: "ment", morale: 5 },
      ],
      [
        "Tell him to ask again in thirty years.",
        "He says that is what he said, and it went like that. He gives you a cup of tea from the flask anyway. It turns out he played four hundred games in the old Third Division and has an opinion about your first touch, which he gives you through the fence on Thursdays, free, for the rest of the season.",
        { morale: 4, confidence: 3 },
      ],
      [
        "Offer to referee instead.",
        "Their referee is delighted to have a Sunday off and lends you the black. Nothing in your career has prepared you for it. Twelve men in their sixties and seventies tell you exactly what you are for an hour, with a vocabulary you had thought was dying out, and one of them is sent off and will not go. You apologise to every official you meet for a month.",
        { morale: 6, trust: 2, media: 2 },
      ],
    ],
    { when: all(aged(30), partTime) },
  ),
  card(
    "v_legends",
    "A Legends Match",
    "An invitation has come, on thick card, to play in a charity match for a 'Legends Eleven'. You read it twice. You are still playing; you trained this morning. You ring the organiser, who is apologetic. He says he had assumed. Then he says several of the legends have dropped out with hips, and that, to be frank, you would be doing him a favour, and that there is a dinner.",
    [
      [
        "Play. But play properly.",
        "You are the only man on the pitch who has trained this year, and it shows. By half-time you have run the game so thoroughly that your own captain, who is sixty-one, asks you to go and stand on the wing and think about what you have done. The charity does very well out of it, and three of the other side ask for your shirt.",
        { morale: 6, confidence: 5, fans: 3 },
      ],
      [
        "Play, at their speed, and listen in the dressing room.",
        "You jog about and give the ball to men you used to watch from behind a barrier. Afterwards they tell the stories: the real ones, not the ones they tell at dinners. You learn what three of them would do differently, and it is the same thing, and it is not about football. You drive home quietly. Nobody saw you sprint all day.",
        { morale: 7, grow: "ment", legacy: 1 },
      ],
      [
        "Decline, and send a cheque, and ask him to try again in ten years.",
        "He is gracious about it. He puts your name in the programme under 'with thanks', below a firm of solicitors. You spend the afternoon of the match at training, working hard, and rather pleased with yourself. Then {mate} shows you the photographs of the dinner.",
        { fitness: 3, confidence: 3, moneyW: -2 },
      ],
    ],
    { when: all(aged(32), (g) => g.history.length >= 12) },
  ),
  card(
    "v_rival_radio",
    "{rivalP}, On The Radio",
    "{rivalP} has retired, and somebody has given him a radio programme. It is on in the physio's room. A caller asks who was the best he ever played against. There is a pause. The physio has stopped what he was doing to your ankle. {rivalP} says he has been asked that before, and has always given the same answer, and that it is not the answer people expect.",
    [
      [
        "Turn it up.",
        "He names a full-back from a club neither of you played for, who kicked him once, at nineteen, and whom he has thought about ever since. Then he says that you were the one he measured himself against, every year, which is different, and worse. The physio says 'well'. You say nothing, and ask him to do the other ankle.",
        { confidence: 7, morale: 6, memory: "Heard his old rival say on the radio that he was the one he measured himself against." },
      ],
      [
        "Turn it off. You would rather not know.",
        "The physio turns it off and tells you anyway, the next morning, because he listened in the car. You were mentioned. It was not unkind. There was also a story about you that is not true, and that makes you sound better than the true one would, and you have decided to let it stand.",
        { morale: 4, media: 3 },
      ],
      [
        "Ring in.",
        "You are put through as 'a listener'. You ask him whether he remembers a certain afternoon, and he knows the voice by the third word and starts to laugh. You argue about it on the air for twenty minutes: who fouled whom, who got there first. The station repeats it at the weekend. He rings afterwards, off the air, and the two of you talk for an hour.",
        { media: 8, fans: 4, morale: 6 },
        {
          c: { cat: "ment", bonus: { Showman: 14, Maverick: 8 } },
          l: [
            "You are put through as 'a listener'. He knows the voice by the third word, and tells the country, warmly, that you are still playing and have rung a radio programme in the middle of the afternoon. {mgr} was also listening.",
            { media: 5, trust: -4 },
          ],
        },
      ],
    ],
    { when: all(aged(30), (g) => g.people.rival.retired) },
  ),
  card(
    "v_lift",
    "The Lift",
    "The new full-back is eighteen and has failed his driving test three times, on a different thing each time. He lives four streets from you. {mgr} has mentioned this, in passing, twice. So now there is a boy at the end of your road at ten past eight every morning with a bag, a banana and a telephone he would like to connect to your car. He has asked, politely, whether you always drive at this speed.",
    [
      [
        "Let him have the music. Ask for the passenger seat to be quiet in return.",
        "It is not music as you understand it, and he is not quiet. But he knows every word, and does the actions, and you arrive at training every morning having watched a free performance. You have begun, against your will, to know the words. You were caught at it once, at a red light, by the chairman.",
        { morale: 7, trust: 3 },
      ],
      [
        "Teach him to drive. Car park, after training.",
        "He is frightened of roundabouts and you find out why. But you have taught harder things to worse listeners, and after six weeks of cones and a borrowed pair of L-plates he passes, on the fourth go, with two minors. He drives you in the next morning. It is the longest twenty minutes you have spent in a car.",
        { trust: 6, legacy: 1, morale: 4 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Leader: 10, Quiet: 4 } },
          l: [
            "He is frightened of roundabouts and you find out why. The groundsman's shed will be rebuilt by the end of the month. You pay for it, and for a driving instructor, and are still at the end of your road at ten past eight.",
            { moneyW: -3, morale: -2, trust: 2 },
          ],
        },
      ],
      [
        "Use the twenty minutes. Talk him through Saturday, every morning.",
        "He gets it twice a day, there and back: who he will be marking, which foot, what the winger does when he is tired. He says it is like having a satnav that shouts. He has not been beaten down his side in a month, and {mgr} cannot think what has got into him.",
        { trust: 7, form: 2 },
      ],
    ],
    { when: all(aged(28), here(2), (g) => g.meters.trust >= 45) },
  ),
];

/** The same years, at home. */
export const VETERAN_LIFE: CardDef[] = [
  card(
    "v_school_gate",
    "The School Gate",
    "You have a morning off, so you are doing the school run. {eldest} has given you instructions: no club tracksuit, no stopping to talk, and on no account are you to get out of the car. You have parked. Thirty parents are standing at the gate and one of them, a man in cycling shorts, has seen you and is coming over with his telephone already in his hand.",
    [
      [
        "Get out. Walk {eldest} to the gate like any other parent.",
        "You are there ten minutes. You talk to the man in the cycling shorts about his son's left foot, and to a grandmother about parking. Nobody asks for anything. {eldest} does not look round going in. But at tea you are told that it was 'fine', and that you could do Thursdays, if you wore a different coat.",
        { morale: 7, bond: 4 },
      ],
      [
        "Stay in the car. You promised.",
        "You keep your word, and sink down in the seat, and the man in the cycling shorts taps on the window anyway. You lower it two inches. He pushes a sock through for you to sign. {eldest} watches all of it from the gate, and that evening you are thanked, gravely, for trying.",
        { morale: 4, bond: 2, fans: 2 },
      ],
      [
        "Offer to take assembly. The headteacher has been asking for a year.",
        "You talk for ten minutes about losing, which is the only thing you know that they do not. Two hundred children listen and ask forty questions, thirty of them about how much you earn. {eldest} sits through it with a coat over the head. It is a week before you are spoken to, and then a boy in the year above says it was good.",
        { fans: 5, morale: 5, bond: 3, legacy: 1 },
        {
          c: { cat: "ment", bonus: { Showman: 12, Leader: 10 } },
          l: [
            "You talk for ten minutes about losing. A child in the front row asks why you lose so much, then. There is a video. {eldest} has asked to move schools, and has filled in the form.",
            { morale: -3, bond: -2, media: 3 },
          ],
        },
      ],
    ],
    { when: all(aged(28), (g) => eldestAge(g) >= 6 && eldestAge(g) <= 12) },
  ),
  card(
    "v_linesman",
    "Running The Line",
    "{eldest}'s team plays on Sunday mornings, on a pitch with a slope and a dog on it. The coach, a man called Terry with a clipboard and a bad back, has nobody to run the line. He holds the flag out to you. There are twenty parents on the far side. You know that every one of them will have a view on offside, and on you.",
    [
      [
        "Take the flag. Do it properly.",
        "You give nine offsides, all correct, three of them against {eldest}'s own team. A father in a quilted jacket tells you that you do not know the game. You have played it for a living since before he learned to drive. You say nothing and keep your flag up. Terry says you can have it every week.",
        { morale: 6, bond: 3, grow: "ment" },
      ],
      [
        "Take the flag, and keep it down. They are nine.",
        "It finishes eleven-nine, and nobody is offside all morning. Both teams are delighted and so is the dog. The father in the quilted jacket says it was the best refereeing he has seen at this level. {eldest} scores two and tells everybody in the car that one of them was a mile off, and that you knew.",
        { morale: 8, bond: 4 },
      ],
      [
        "Give the flag to the father in the quilted jacket.",
        "He takes it like a man who has waited all his life. He gives everything, both ways, including a throw-in on the next pitch, and is surrounded inside ten minutes. You stand with the other parents and shout none of the things you are thinking. Terry looks across at you, once, and you look at the dog.",
        { morale: 5, confidence: 2 },
      ],
    ],
    { when: all(aged(28), (g) => eldestAge(g) >= 7 && eldestAge(g) <= 14) },
  ),
  card(
    "v_brochure",
    "The Brochure",
    "There is an estate agent's brochure on the kitchen table. It was not there this morning. It is for a house near {pfolks}, where your {gf} is from, with a garden and a school at the end of the road. It is nowhere near any football ground you could play at. {pShe} has not said anything about it. {pShe} is making tea, with {pher} back to you, and taking some time over it.",
    [
      [
        "Ask {pher} when, not whether.",
        "{pShe} turns round with two mugs and sits down. {pShe} has a year in mind, and it is not unreasonable, and it is nearer than you would have said. You talk until the tea is cold. Nothing is decided, but there is now a date on a piece of paper in the drawer with the takeaway menus, and the house feels as if a window had been opened.",
        { bond: 8, morale: 5, grow: "ment" },
      ],
      [
        "Go and see it. This weekend.",
        "It is a long way and the garden is smaller than the photograph. But {pshe} walks round it as you walk round a pitch before a game. The whole of {phers} family come over, and somebody's uncle asks whether you would turn out for the village side. You do not buy it. You keep the brochure in the glove box.",
        { bond: 6, morale: 6, fitness: -1 },
      ],
      [
        "Move the brochure to the pile by the door and say nothing.",
        "{pShe} sees you do it and says nothing either. The tea is very good. The brochure stays in the pile for a month, under a catalogue and a parking fine, and then one day it is back on the table, open, with a different house ringed in pen.",
        { form: 2, bond: -5 },
      ],
    ],
    { when: all(aged(30), partner, atHome) },
  ),
  card(
    "v_loft",
    "The Loft",
    "{Parent} is clearing the loft and has rung to ask what you want kept. There are four boxes. {ParHe} has kept every programme you have ever been named in, including the ones where you were an unused substitute, and including one, {parHe} says, where they spelled your name wrong, which {parHe} has kept twice. There is also a bin bag of boots, going back to a size four.",
    [
      [
        "Keep all of it. You will come and fetch it.",
        "It fills the car. You go through the boxes on your own living-room floor until two in the morning. You had forgotten most of it: grounds that have been knocked down, team-mates who have gone grey, a manager's notes about your attitude. The size fours go on a shelf. You do not tell anybody that they are there.",
        { morale: 8, confidence: 4, memory: "Fetched every programme he was ever named in from the loft, and the boots, down to a size four." },
      ],
      [
        "Ask {parHim} to choose ten. {ParHe} will know which.",
        "{ParHe} takes a week over it and rings twice to ask whether a cup replay counts. The ten that come are not the ones you would have chosen. There is no final in them, and no famous ground. They are the ten games {parHe} enjoyed the most, and six of them were in the rain.",
        { morale: 7, legacy: 1 },
      ],
      [
        "Tell {parHim} to keep the misspelt one and give the rest to the club.",
        "The club is delighted and puts it all in a glass case by the ticket office, with a card. Supporters stop to look on their way in. {Parent} goes to see it, alone, on a weekday, and is found by a steward explaining to a school party which of the boots you cried in.",
        { fans: 6, morale: 4, legacy: 1 },
      ],
    ],
    { when: all(aged(28), atHome) },
  ),
  card(
    "v_stag",
    "The Stag",
    "{bestMate} is getting married, and the stag weekend has been arranged for the one weekend in the year you have no game. It is four days, in a city famous for it, with fourteen men, matching shirts and an itinerary that begins at the airport at six in the morning. There is a nickname printed on the back of yours. You train on the Tuesday after. {mgr} knows nothing about any of it.",
    [
      [
        "Go. All four days. Drink water and keep your shirt on.",
        "You are the only sober man in a city of stag parties, and you find you are useful. You carry two of them home, talk a doorman round, and find the groom's shoe. Nobody has had a better weekend, and you remember all of it, which is more than they do. You train on Tuesday as if you had been at a health farm.",
        { morale: 8, form: 2 },
        {
          c: { cat: "ment", bonus: { Professional: 16, Quiet: 6 } },
          l: [
            "You drink water until about four o'clock on the first afternoon. There are photographs. You train on Tuesday like a man who has been moved by crane, and {mgr} has seen the shirt.",
            { fitness: -5, trust: -4, morale: 4 },
          ],
        },
      ],
      [
        "Go for one night. The Saturday. Home on the first flight.",
        "You arrive as they are getting up and leave as they are going to bed. In between there is go-karting, in which you are lapped by an accountant. {bestMate} says one night of you is worth four of the others, and then is sick in a fountain. You are in bed by Sunday lunchtime, with all of your dignity and most of your hearing.",
        { morale: 6, fitness: -1 },
      ],
      [
        "Stay at home. Pay for the dinner on the Saturday instead.",
        "You put your card behind it from three hundred miles away, and they send a film of fourteen men raising a glass to an empty chair with your shirt on it. It is the most expensive meal you have never eaten. At the wedding {bestMate} gives you ten minutes of the speech, and none of it is kind.",
        { fitness: 2, form: 3, morale: -2, moneyW: -3 },
      ],
    ],
    { when: all(aged(28), atHome, drinks) },
  ),
  card(
    "v_neighbour",
    "Number Nine",
    "Somebody has moved in next door. She is about seventy, she has a small fierce dog, and she has come round to introduce herself with a plant. She asks what you do. You say you play football. She says that must be nice, and asks what you do for a living. She has not been joking. She would like to know whether you are in on weekdays, because of parcels.",
    [
      [
        "Tell her you work shifts. Take in the parcels.",
        "You take in a good many. She has no television and no idea, and it is the most restful thing in your life. She brings soup when she hears you have been 'poorly', which is what she calls a hamstring. Then her grandson visits, sees you over the fence and drops a wheelbarrow. She says he has always been highly strung.",
        { morale: 8, fitness: 2 },
      ],
      [
        "Show her. Get her a ticket for Saturday.",
        "She comes in a hat, with the dog in a bag, which the stewards decide not to see. She watches the whole game without a word. Afterwards she says she had no idea it was so rough, that the man in black was very rude to you, and that number four on the other side wants watching. She is right about number four.",
        { morale: 6, fans: 3, confidence: 3 },
      ],
      [
        "Ask what she did for a living.",
        "She was a surgeon for thirty-eight years. Knees, mostly. She looks at you as you walk back to your own door and calls out that it is the left one, is it not, and that whoever did it made a reasonable job. She has opinions about your physio from then on, and sends them by note, through the letterbox, and they are better than his.",
        { fitness: 4, prone: -1, morale: 4 },
      ],
    ],
    { when: aged(29) },
  ),
  card(
    "v_half_nine",
    "Half Past Nine",
    "It is a Saturday night after a home game and the young ones are going into town. They have asked you to come, as they always ask, out of politeness. You have a cup of tea, a documentary about canals and a bed you have been thinking about since half-time. You notice that you are not tempted, even slightly, and that this is new. {mate} is at the door with his coat on, asking one last time.",
    [
      [
        "Go to bed. Enjoy it.",
        "You are asleep by ten and awake at six, feeling better than you have in months, and you go for a walk because you can. At training on Monday the young ones look like a field hospital and you are first in every run. One of them asks what you are on. You say canals.",
        { fitness: 5, form: 3 },
      ],
      [
        "Go. One drink. Prove you still can.",
        "It is one drink and then it is the one where they make you dance. You are very good for about forty seconds. Somebody films the forty seconds. You are home by midnight, which they consider early and you consider heroic, and the film is what the dressing room watches on Monday instead of the match.",
        { morale: 8, fans: 3, fitness: -2, media: 3 },
        {
          c: { cat: "phys", bonus: { Showman: 14, Maverick: 8 } },
          l: [
            "It is one drink and then it is the one where they make you dance. Something goes in your back during the chorus. You are carried to a taxi by two teenagers, and one of them puts your seat belt on for you.",
            { fitness: -5, confidence: -3, morale: 3 },
          ],
        },
      ],
      [
        "Ask them round to yours instead. Tea, toast, canals.",
        "You expect nobody. Six of them come, and stay until one, eating all the bread in the house and arguing about lock gates. Two of them fall asleep on the floor. They said at the door that it was only to be polite. It is every other Saturday now, and somebody has started bringing a cake.",
        { morale: 7, trust: 3, legacy: 1 },
      ],
    ],
    { when: all(aged(30), drinks) },
  ),
  card(
    "v_carrier_bag",
    "The Carrier Bag",
    "Somebody from the club museum has been in touch: could they borrow a medal for a display? You say of course. Then you cannot find one. You look in the drawers and the wardrobe and the boot of the car. They turn up in the cupboard under the stairs, every one you have ever won, in a supermarket carrier bag, with a tennis racket and the instructions for a boiler you no longer own.",
    [
      [
        "Lend the museum the lot. Bag and all.",
        "The curator opens the bag as if it might go off. She asks whether she may display the bag as well, and you say yes, and it gets a card of its own. It is the most popular thing in the room. Children are brought to look at it. She sends you a proper box for afterwards, lined with felt, and you keep the boiler instructions in that.",
        { fans: 6, media: 4, morale: 4 },
      ],
      [
        "Get them out. Put them somewhere you will see them.",
        "You clear a shelf in the hall and lay them out in a row. For a week you straighten them every time you go past. Then you stop noticing. But a man comes to read the meter, and stands in front of the shelf for a full minute with his torch off, and then asks, with respect, whether he can come back with his lad.",
        { confidence: 7, morale: 5 },
      ],
      [
        "Put the bag back. Under the stairs is where they live.",
        "You lend the museum one, the smallest, and put the rest back beside the tennis racket. You have never been able to explain it to anybody. They were for winning, not for having. You tie the handles of the bag this time, though, which you had not done before.",
        { form: 4, morale: 2, grow: "ment" },
      ],
    ],
    { when: all(aged(30), (g) => g.trophies.length >= 2) },
  ),
];

/** All forty, for the season that has a match moment to spare. */
export const VETERAN_CARDS: CardDef[] = [...VETERAN_EVENTS, ...VETERAN_LIFE];
