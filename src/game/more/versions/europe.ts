import { OUTFIELD, addVersions } from "../../versions";
import { myClub } from "../../core";
import { bigClub, senior, smallClub, ver } from "./build";

/* July, and it already counts. */
addVersions("euro_q", [
  ver(
    "ferry",
    "[The Long Way Round|Two Flights And A Ferry|Qualifying, Eventually]",
    "The {comp} qualifying draw has sent {club} to play {foeQ}, and the only way to get there is two flights, a ferry and a minibus driven by the home side's centre-half. The kit is on a different ferry. The pitch is beside the harbour and the ball has already been in the sea twice in the warm-up. {mgr} has a dossier on the opposition that is one page long and mostly weather.",
    [
      [
        "Treat it like a cup tie in the rain. Win the first header.",
        "You win the first header, the second and an argument with a seagull. {club} go through, you {star}, and the centre-half drives you all back to the ferry and refuses to take money for the petrol.",
        { star: 1, euro: 1, fans: 7, trust: 5, confidence: 4 },
        {
          c: { cat: "phys", diff: 0, bonus: { "Brick Wall": 8, Engine: 8 } },
          l: [
            "The wind takes every long ball and gives it to them. {club} get through on a late deflection and embarrassment. The kit arrives as you are leaving.",
            { morale: -3, form: -3 },
          ],
        },
      ],
      [
        "Keep the ball on the floor. The wind can't head it.",
        "It is the only sensible thing anybody does all evening. Forty passes, a tap-in, and a night at sea on the way home that the squad will talk about for longer than the football.",
        { euro: 1, trust: 6, morale: 5 },
      ],
      [
        "Go and find the kit. Somebody has to, and it's your shirt.",
        "You meet the second ferry with the kit man and carry four bags up a harbour wall. {club} kick off in their own shirts with three minutes to spare. {mgr} makes you captain for the night out of sheer relief.",
        { trust: 8, fans: 4, fitness: -2, morale: 4 },
      ],
    ],
  ),
  ver(
    "first_ever",
    "[The First One|Passports|A Night The Town Waited For]",
    "European football is not a thing {club} get every year, and tonight they have it: a {comp} qualifier at home against {foeQ}. The town has been strange all week. The butcher has a flag in the window. A man has walked from the next county for charity. There is an anthem, a fourth official and a delegate in a blazer who has measured the goals and found one of them an inch short.",
    [
      [
        "Give them a night worth the wait.",
        "It is all a bit much for the first ten minutes and then it is just football, and you are good at football. You {star}. The butcher is on the pitch at the end. So is the delegate, holding his tape measure over his head.",
        { star: 1, euro: 1, fans: 12, media: 6, confidence: 5 },
        {
          c: { cat: "ovr", diff: 0, bonus: { Showman: 8, Leader: 6 } },
          l: [
            "It is all a bit much, and stays that way. {club} scramble through by a goal nobody can describe. The town does not mind in the least. You mind enough for everybody.",
            { fans: 3, confidence: -4 },
          ],
        },
      ],
      [
        "Calm everyone down. It is eleven against eleven.",
        "You say it in the tunnel, twice, and walk out last. {club} play like a side that has done this for years. A clean, dull win, and {mgr} tells the delegate the goal has always been that size.",
        { euro: 1, trust: 8, morale: 4 },
      ],
      [
        "Get your family in the programme photo. They waited too.",
        "{Parent} is in the team photograph, third from the left, holding the pennant upside down. It runs in the local paper across two pages. You have never played with a lighter heart, and it shows.",
        { morale: 12, fans: 5, form: 3 },
      ],
    ],
    { when: (g) => smallClub(g) || g.clubSeasons >= 2 },
  ),
  ver(
    "banana_skin",
    "[Part-Timers|On Paper|They Have A Postman]",
    "A {comp} qualifier, and {club} have drawn {foeQ}, whose left-back is a postman and whose ground holds fewer people than your canteen. Everybody has said the word 'formality'. The bookmakers have stopped taking bets. {mgr} has played the reserves in every position but yours, and has told you, as the senior man, that if this goes wrong it is going to be your face on the back page.",
    [
      [
        "Kill it early. No stories tonight.",
        "Two up in twenty minutes and you had a foot in both. The postman asks for your shirt at the end and you ask for his. {mgr} says 'professional', which he has never said about anything.",
        { assists: 1, euro: 1, trust: 8, form: 4 },
        {
          c: { cat: "ovr", diff: -3, bonus: { Professional: 10, Leader: 6 } },
          l: [
            "It is nil-nil at half-time and the postman has had the best chance. {club} get through with a penalty in the last ten minutes. Your face is on the back page anyway, looking at the sky.",
            { media: -4, confidence: -4, trust: -3 },
          ],
        },
      ],
      [
        "Talk the reserves through it. They're terrified.",
        "You spend ninety minutes pointing. The lad beside you has the game of his short life and the club has a new player by the end of the night. You had a quiet one yourself, and nobody could care less.",
        { euro: 1, trust: 7, morale: 5, legacy: 1 },
      ],
      [
        "Enjoy yourself. When did you last play with no pressure?",
        "You try three things you have not tried since school and two of them come off. The crowd, all four hundred, applaud the third anyway.",
        { euro: 1, morale: 8, fans: 4, form: 3 },
      ],
    ],
    { when: (g) => myClub(g).rating >= 70 },
  ),
]);

/* A league-phase night at home is not the same night twice. */
addVersions("euro_night_home", [
  ver(
    "old_club",
    "[Old Friends|They Remember You|A Familiar Badge]",
    "{comp}, league phase, at home, and the draw has a sense of humour: {foe}. Their assistant manager once told a younger version of you that you would 'find your level'. He is in the away dugout tonight in a club coat. He has seen you. He has done the small wave of a man who does not remember what he said.",
    [
      [
        "Show him the level.",
        "You are unplayable, and you know exactly who you are being unplayable at. You {star}. He shakes your hand at the end and says he always knew. You let him have that one.",
        { star: 1, euro: 1, fans: 9, media: 6, confidence: 8 },
        {
          c: { cat: "ovr", diff: 1, bonus: { Maverick: 8, Showman: 6 } },
          l: [
            "You spend the night playing against one man in a coat instead of eleven on the grass. {foe} win it comfortably. He does the small wave again on his way to the coach.",
            { form: -5, confidence: -6, morale: -3 },
          ],
        },
      ],
      [
        "Forget him. Three points, and home.",
        "You do not look at the away dugout once. {club} win a tight one and you were part of all of it. It occurs to you on the drive home that this, in fact, is your level.",
        { euro: 1, trust: 7, form: 5, confidence: 4 },
      ],
      [
        "Go over before kick-off and shake his hand first.",
        "He is so wrong-footed that he apologises, for something, he isn't sure what. You play the whole game a stone lighter. A draw, and the better side didn't win, and that was you.",
        { morale: 8, confidence: 5, trust: 3 },
      ],
    ],
    { when: (g) => g.age >= 23 },
  ),
  ver(
    "ball_boy",
    "[The Mascot|Hand In Hand|Seven Years Old]",
    "{comp} at home to {foe}, and you are walking out holding the hand of a mascot who is seven and has been sick twice with nerves. Her name is on the back of a shirt that comes down to her shins. In the tunnel, with the anthem starting, she looks up and asks whether {foe} are good. They are standing right beside you. Several of them speak English.",
    [
      [
        "Tell her they're very good, and that you're better.",
        "Their captain laughs out loud and offers her a fist to bump. She bumps it. You then spend ninety minutes proving what you said, in front of her, and you {star}. She gets the match ball. It is bigger than her torso.",
        { star: 1, euro: 1, fans: 11, media: 6 },
        {
          c: { cat: "ovr", diff: 1, bonus: { Showman: 8, Leader: 6 } },
          l: [
            "Their captain laughs, and then {foe} show her the answer to her question for ninety minutes. You find her afterwards anyway and give her your shirt. She says it's all right, you tried. You will hear that sentence in your sleep.",
            { fans: 4, morale: -4, confidence: -3 },
          ],
        },
      ],
      [
        "Tell her it doesn't matter. She's the one they'll remember.",
        "She walks out as though she owns the ground. The photograph of the two of you is in the club shop by the weekend. A draw on the night, which nobody will remember; she was right, and so were you.",
        { fans: 8, morale: 7 },
      ],
      [
        "Ask her who she'd pick to take the first corner.",
        "She says {mate}, without hesitating, and gives reasons. You pass it on. He takes it, {club} score from it, and {mgr} is told after the game that his set-pieces were reorganised in the tunnel by a seven-year-old.",
        { euro: 1, assists: 1, morale: 6, trust: 3 },
      ],
    ],
    { pos: OUTFIELD },
  ),
]);

addVersions("euro_night_away", [
  ver(
    "no_fans",
    "[Behind Closed Doors|An Empty Ground|You Can Hear Everything]",
    "{comp}, away to {foe}, and the ground is empty: a punishment for something their supporters did last season that nobody will quite describe. Forty thousand seats and a man with a leaf blower. You can hear both benches, the substitutes' opinions and a telephone ringing in an office somewhere. {mgr}'s instructions carry perfectly, which means {foe} can hear them as well.",
    [
      [
        "Talk. All night. Run the game with your mouth.",
        "With no crowd, the loudest team wins, and you are the loudest man on it. {club} take a point that should have been three. Their captain asks the referee, in good English, whether you ever stop.",
        { euro: 1, trust: 8, confidence: 5 },
        {
          c: { cat: "ment", diff: -1, bonus: { Leader: 12, "Cross Claimer": 8 } },
          l: [
            "You talk all night and the microphones pick up every word. {club} lose narrowly. The clip that goes round afterwards is eleven seconds long and {parent} has asked you not to send it to {parHim} again.",
            { media: -4, morale: -3 },
          ],
        },
      ],
      [
        "Play the silence. Pretend it's a training game.",
        "Some players need a crowd. You find out tonight that you are not one of them. It is the calmest ninety minutes of your life and very nearly the best. {club} win.",
        { euro: 1, form: 7, confidence: 6 },
        {
          c: { cat: "tech", diff: 0, bonus: { Quiet: 12, Technician: 8 } },
          l: [
            "It feels exactly like a training game, and you play it at training pace. {foe} do not. You can hear their goal go in, and the net, and the man with the leaf blower saying something.",
            { form: -5, trust: -3 },
          ],
        },
      ],
      [
        "Have {mgr} shout the wrong instructions on purpose.",
        "He thinks it is the stupidest idea he has ever heard and does it anyway. {foe} spend a half defending a plan {club} are not using. It ends level, and he is still laughing on the plane.",
        { euro: 1, trust: 5, morale: 8 },
      ],
    ],
  ),
  ver(
    "family_trip",
    "[They've All Come|Row Z, Away End|Forty-One Tickets]",
    "{comp}, away to {foe}, and it is the kind of city people save up for. So everybody has come: {parent}, two cousins, a neighbour, your old PE teacher. They are in the top tier behind a net, in matching scarves, and you could pick out {parent}'s voice in a hurricane. {mgr} has asked if you can 'park all that' for ninety minutes.",
    [
      [
        "Park it. They came to watch a footballer.",
        "You do not look up once. You are tidy, brave and there when it matters: you {star}. Then you look up, and the whole row is upside down with joy, and the PE teacher is crying into a flag.",
        { star: 1, euro: 1, fans: 8, morale: 10 },
        {
          c: { cat: "ment", diff: 1, bonus: { Professional: 10, Quiet: 6 } },
          l: [
            "You do not look up once, and you play as though you are trying not to look up. A defeat, narrow and flat. They tell you afterwards it was wonderful. {Parent} means it.",
            { morale: 3, form: -4 },
          ],
        },
      ],
      [
        "Wave. Once. Get it over with.",
        "The wave is seen by the top tier, the cameras and {foe}'s left-back, who mentions it to you at every throw-in. A point, a good one, and a photograph of forty-one people that takes a steward three goes to fit in.",
        { morale: 9, fans: 5, trust: -2, euro: 1 },
      ],
      [
        "Ask {mgr} for an hour with them the morning after.",
        "He gives you two. You walk them round the old town in your club tracksuit and are recognised by nobody at all. {Parent} buys a fridge magnet. It is, you think afterwards, what all of this is for.",
        { morale: 12, fitness: -1, legacy: 1 },
      ],
    ],
    { when: (g) => g.age >= 19 },
  ),
]);

addVersions("euro_night_last", [
  ver(
    "dead_rubber",
    "[Already Through|Nothing On It|The Reserves' Night]",
    "The last night of the {comp} league phase, and for once the sums have been done early: {club}'s place is settled whatever happens against {foe}. {mgr} is resting seven. He has asked whether you would like to be one of them, which is the first time in your career a manager has asked rather than told.",
    [
      [
        "Play. You don't pass up a night like this.",
        "With nothing on it, you play with a freedom you had forgotten about. You {star}. The seven who rested watch it on a screen in the lounge, and two of them look as though they chose wrong.",
        { star: 1, euro: 1, fans: 7, form: 6, fitness: -3 },
        {
          c: { cat: "tech", diff: -1, bonus: { Showman: 8, Technician: 8 } },
          l: [
            "With nothing on it, it is hard to find a reason to sprint. You pick up a knock in the last five minutes of a match that did not matter. The physio does not say anything. He has a face that says it.",
            { fitness: -7, missed: 0.04, morale: -3 },
          ],
        },
      ],
      [
        "Rest. There are bigger nights coming.",
        "You watch from the lounge with a plate of pasta and your feet up. It is oddly stressful. But you are the freshest man at the club for the next month, and the next month is the one that counts.",
        { fitness: 8, form: 3 },
      ],
      [
        "Play the first half, and ask him to give the second to a kid.",
        "You come off at the break with the game safe and a lad of eighteen goes on in your place, in {comp}, with his whole family in the stand. He touches the ball eleven times and will remember all of them.",
        { trust: 7, morale: 6, fans: 4, legacy: 1 },
      ],
    ],
  ),
  ver(
    "weather",
    "[Pitch Inspection|Four O'Clock, And Counting|The Man With The Fork]",
    "The last {comp} league night, at home to {foe}, and it has rained since Sunday. There is a pitch inspection at four. If it is off, the game is played tomorrow at a neutral ground two hours away in front of nobody, and {club} need to win it. The referee is walking the centre circle with a fork. The groundsman has asked for volunteers. He is looking at you because you are nearest.",
    [
      [
        "Get a fork. It's your pitch.",
        "Nine players, two directors and the tea lady fork the penalty areas for an hour. The referee passes it with a shrug. You play ninety minutes with blisters on both hands and {club} win on a surface you personally drained.",
        { euro: 2, fans: 10, trust: 6, fitness: -3 },
      ],
      [
        "Tell the referee it's fine. You've played on worse.",
        "You bounce a ball in the wettest corner, twice, with great confidence. It bounces. He passes it. {foe}, who have not played on worse, spend the night falling over. {club} win.",
        { euro: 2, trust: 5, media: 4 },
        {
          c: { cat: "ment", diff: -2, bonus: { Showman: 8, Leader: 8 } },
          l: [
            "You bounce a ball in the wettest corner. It stops dead and sits there in front of you both. The game is off. {club} scrape the point they need the next afternoon, in a stadium with more stewards than supporters.",
            { euro: 1, morale: -4, fitness: -2 },
          ],
        },
      ],
      [
        "Stay out of it. Save your legs for whenever it's played.",
        "It goes ahead, forked by other people. You are the only dry man in the dressing room and the only one with any running left in the last ten minutes, when {club} get the goal they came for and you had a hand in it.",
        { euro: 1, assists: 1, form: 4, fans: -2 },
      ],
    ],
    { when: (g) => !bigClub(g) },
  ),
]);

/* A second leg is not always one goal down at home. */
addVersions("euro_ko_second", [
  ver(
    "ahead",
    "[Two Up From The First Leg|Don't Do Anything Silly|What We Have, We Hold]",
    "{comp} knockout round, second leg, away to {foe2}. {club} won the first one by two, and that is the problem: it is the most dangerous score there is. {mgr} has said 'game management' nine times since breakfast. Their ground is a bowl of noise, and they score after six minutes, and now the bowl believes.",
    [
      [
        "Slow everything down. Take a minute over every throw.",
        "You become the most hated man in the stadium, and it is a large stadium. Every restart takes a season. {foe2} run out of time with the tie still in {club}'s pocket, and a coin bounces off your shoulder on the way off.",
        { euro: 2, trust: 9, fans: 6, media: -2 },
        {
          c: { cat: "ment", diff: 1, bonus: { Professional: 10, "Brick Wall": 6 } },
          l: [
            "The referee books you on the half-hour for taking a throw like a man posting a letter. After that you have to hurry, and so does everybody. {foe2} get the second, and then extra time, and then the third.",
            { morale: -6, media: -3, trust: -3 },
          ],
        },
      ],
      [
        "Score one. It ends the argument.",
        "They have to come forward, and the space is behind them, and you are in it. You {star}. The bowl goes quiet in sections, like lights going off in a building.",
        { star: 1, euro: 2, fans: 10, media: 8, confidence: 6 },
        {
          c: { cat: "ovr", diff: 2, bonus: { "Pace Merchant": 8, Poacher: 8 } },
          l: [
            "You go looking for the goal and leave a door open behind you. {foe2} walk through it twice. Out, from two up. {mgr} says 'game management' once more, very quietly, on the coach.",
            { morale: -8, trust: -5, confidence: -5 },
          ],
        },
      ],
      [
        "Get the ball and keep it. Forty passes if that's what it takes.",
        "It takes more than forty. The whistling is continuous. But a side cannot score without the ball, and for an hour {foe2} barely see it. {club} go through on a night with one shot on target, and it was theirs.",
        { euro: 2, trust: 7, form: 5, fitness: -2 },
      ],
    ],
    { pos: OUTFIELD },
  ),
  ver(
    "pens",
    "[Spot Kicks|The Centre Circle|Five Names On A Piece Of Paper]",
    "Second leg of the {comp} knockout tie with {foe2}, and after two matches and extra time nobody has been able to separate the sides. Penalties. {mgr} is going round with a piece of paper and a pen that does not work. Two of the usual takers are suddenly stretching a hamstring. He gets to you and does not ask; he just raises his eyebrows.",
    [
      [
        "Take the fifth. The one it comes down to.",
        "It does come down to it. The walk is about a mile. You pick your side on the centre spot and do not change your mind: {pendeed}. {club} go through, and you are at the bottom of a pile of people for the first time since school.",
        { star: 1, euro: 2, fans: 12, media: 9, confidence: 8 },
        {
          c: { cat: "ment", diff: 0, bonus: { Professional: 8, Showman: 6 } },
          l: [
            "It does come down to it. You change your mind on the run-up, which is the one thing you had promised yourself you wouldn't. {foe2} go through. Every one of your team-mates comes to you before they go anywhere else.",
            { morale: -9, confidence: -7, fans: 2 },
          ],
        },
      ],
      [
        "Take the first. Set the tone and get it over with.",
        "No walk is short, but the first is the shortest. You put it where you always put it and jog back as if it were nothing. It settles four other men. {club} go through, and nobody remembers who took the first, which suits you.",
        { euro: 2, trust: 8, confidence: 5 },
      ],
      [
        "Tell him the truth: not tonight, your legs have gone.",
        "He nods and writes somebody else's name. It is the right call and it still takes you a week to feel right about it. {club} go through without you. You are first to the man who scored the winner.",
        { euro: 1, trust: 3, confidence: -3, morale: 2 },
      ],
    ],
    { pos: OUTFIELD },
  ),
  ver(
    "giant_at_home",
    "[Royalty In Town|They Brought Their Own Chef|The Away Dressing Room]",
    "{comp} knockout round, second leg, and {foe2} have come to {club} with a one-goal lead, two World Cup winners and their own chef. They have looked at the away dressing room and asked if there is another one. There is not. The kit man has turned their radiators up as far as they go. It is the biggest night the ground has had, and half the town is on a roof.",
    [
      [
        "Make it a night they hate every minute of.",
        "Long throws, a wet ball and a crowd six feet from the touchline. The World Cup winners do not enjoy it at all. You {star}, {club} take the tie on the night, and their chef is seen packing up before the whistle.",
        { star: 1, euro: 2, fans: 14, media: 9, confidence: 7 },
        {
          c: { cat: "phys", diff: 2, bonus: { "Brick Wall": 8, Engine: 8, Leader: 6 } },
          l: [
            "It is a night they hate for an hour. Then one of the World Cup winners does one thing, once, and that is the tie. He swaps shirts with you and says the dressing room was 'characterful'.",
            { fans: 5, morale: -4, fitness: -3 },
          ],
        },
      ],
      [
        "Play them at football. You'll never get another go.",
        "For forty-five minutes {club} pass it round a side worth more than the county. It cannot last and it doesn't, quite, but it ends level on the night and you walk off to a standing ovation for going out. You had not known that was possible.",
        { fans: 10, form: 6, confidence: 6, morale: 5 },
      ],
      [
        "Ask for a shirt before kick-off, while they still like you.",
        "Their captain thinks it is the funniest thing he has heard in a year and gives you it there and then, in the tunnel. You play in a good mood. So does he, unfortunately. {Parent} has the shirt on the wall by the weekend.",
        { morale: 8, fans: 3, media: 4 },
      ],
    ],
    { when: (g) => !bigClub(g) },
  ),
  ver(
    "favourites",
    "[Expected|A Formality, They Said|Three Up From The First Leg]",
    "{comp} knockout round, second leg, at home, and {club} are three up on {foe2} from the first. The ground is half full. The programme has a feature on the next round. {mgr} has picked a side with an average age of twenty and made you captain of it, with one instruction: get them all home without a story.",
    [
      [
        "Keep the kids calm. Talk to every one of them, all night.",
        "You are a father of ten for ninety minutes. It ends goalless, in the best sense. Three of them make their debuts, none of them makes a mistake that matters, and {mgr} thanks you in the tone of a man handing back a hire car undamaged.",
        { euro: 2, trust: 9, morale: 4, legacy: 1 },
      ],
      [
        "Let them play. It's how you learned.",
        "They are fearless and frequently in the wrong place, and it is wonderful to watch. {club} score two more. One of the goals is the first a lad of seventeen has scored for anybody, and he runs straight to you.",
        { euro: 2, assists: 1, fans: 7, morale: 7 },
        {
          c: { cat: "ment", diff: -2, bonus: { Leader: 10, Showman: 4 } },
          l: [
            "They are fearless and in the wrong place, and {foe2} score twice in ten minutes. You spend the last half-hour holding a three-goal lead together with your hands. {club} go through. You age a year.",
            { euro: 1, fitness: -5, trust: -3 },
          ],
        },
      ],
      [
        "Do it yourself. Settle it early and take the pressure off them.",
        "You {goal} inside a quarter of an hour, and after that it is a training session with a crowd. The youngsters get an hour of European football with no fear in it, which is not how any of the rest of you got yours.",
        { star: 1, euro: 2, fans: 6, form: 5 },
        {
          c: { cat: "ovr", diff: -2, bonus: { Poacher: 6, Leader: 6 } },
          l: [
            "You try to do it yourself and the kids stand and watch you try. Nothing comes of it. Nothing comes of anything. {club} go through on the first-leg score and the ground empties early.",
            { euro: 1, form: -3, trust: -2 },
          ],
        },
      ],
    ],
    { when: (g) => bigClub(g) && senior(g) },
  ),
]);


addVersions("euro_night_home", [
  ver("changed_lights", "[The Generator|One End Goes Dark|Light And Shade]", "{comp}, at home to {foe}. Twenty minutes before kick-off half the floodlights go out. The electrician is on a ladder, the delegate is looking at his watch and the groundsman has a generator that has not been used since the cup run. Both sides are warming up in the same half, trying not to look at one another.", [
    ["Keep your own warm-up going. Let the electrician do his job.", "The lights come back and you are the one man whose legs haven't cooled. {club} start at a pace {foe} aren't ready for, and you {star}. The electrician gets a louder cheer than either side.", { star: 1, euro: 1, form: 6, fans: 8 }, { c: { cat: "phys", diff: 0 }, l: ["The lights come back, twenty minutes late, and you have warmed up twice. By the hour you have nothing left. {foe} win a game that should have been shorter, in your opinion.", { fitness: -4, form: -4 }] }],
    ["Have a word with their players. It is not every night you get this close.", "One of them used to play with your mentor. You talk until the lights come back, and play the match as if the two sides had met properly, which is oddly calming. A draw and a good performance.", { morale: 7, trust: 4, euro: 1 }],
    ["Get the crowd singing. The dark is making everybody nervous.", "You go to the edge of the stand and start the one chant you know. It carries round the ground while the electrician works. When the lights come back it is louder still, and {club} play like it.", { fans: 9, morale: 6, trust: 3, euro: 1 }],
  ]),
]);
addVersions("euro_night_away", [
  ver("brother_club", "[The Welcome|Scarves Everywhere|Friends, Apparently]", "{comp}, away to {foe}. It turns out the two sets of supporters have been friends since a coach broke down twenty years ago and everybody went to the same pub. There are half-and-half scarves. The home end sings your club's name before kick-off. The referee has taken a photograph with both captains. None of this will help if you lose.", [
    ["Treat it like any away game. Win it and say sorry afterwards.", "You play hard, clean football in a ground that keeps applauding both sides. {club} win it with your part in the only goal, and the home end claps you off. It is unsettling, but pleasant.", { euro: 1, form: 6, trust: 6, fans: 5 }, { c: { cat: "ovr", diff: 1 }, l: ["You play hard and the rest play friendly. {foe} get two before anybody has remembered the table. The home end applauds you off anyway, which feels worse now.", { form: -4, morale: -3 }] }],
    ["Enjoy a night with no hatred in it.", "It is a draw played at a good pace, with no bookings and a shirt swap that lasts longer than the team talks. You would quite like all football to be this, until you remember the derby.", { morale: 10, euro: 1, fans: 4 }],
    ["Find the man whose coach broke down. He must be here.", "He is here, with the same scarf and a son who wasn't born then. You shake his hand on the pitch before kick-off. He asks if you could make it nil-nil, for old times. You do not promise, and it is nil-nil anyway.", { morale: 7, fans: 7, trust: 2 }],
  ]),
]);
addVersions("euro_night_last", [
  ver("different_clock", "[Simultaneous Kick-Off|Two Clocks|The Delay]", "Last game of the {comp} league phase, against {foe}. Every match is meant to start together, but one has been delayed by twelve minutes and nobody has explained what that means for everybody else's last twelve. {club} need a result. {mgr} has put the kit man on radio duty and told the players to pretend the other grounds do not exist.", [
    ["Pretend. Play this game and leave the arithmetic outside.", "You do exactly that. A late contribution, a win, and twelve minutes in the dressing room waiting for the news in towels. It is the most you have ever celebrated without a shirt on.", { euro: 2, fans: 8, form: 6, morale: 4 }, { c: { cat: "ment", diff: 1 }, l: ["You pretend until the ninetieth minute. Then you ask the bench, lose your man, and watch the goal that makes the other twelve minutes irrelevant.", { morale: -5, confidence: -4 }] }],
    ["Ask for the news at every stoppage. Information isn't a weakness.", "You keep the team on the right side of the changing sums. {club} do enough. The kit man gets the last score right and is given an imaginary assistant-manager job on the coach.", { euro: 1, trust: 7, confidence: 4 }],
    ["Tell {mgr} to put the radio away. He is making everyone worse.", "He puts it away, reluctantly. The noise from the crowd still tells you something, but not enough to think about. {club} get the point they need without ever knowing whether they needed it.", { euro: 1, trust: -2, morale: 6, form: 4 }],
  ]),
]);
