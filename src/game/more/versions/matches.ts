import { OUTFIELD, addVersions } from "../../versions";
import { eldestAge } from "../../home";
import { abroad, senior, ver } from "./build";

/* The last day, when nothing much rides on it, is still somebody's big day. */
addVersions("final_day", [
  ver(
    "send_off",
    "[His Last Game|The Guard Of Honour|Testimonial Weather]",
    "Last game of the season, and {mate}'s last game of any. Fourteen years, the same knees, three managers who tried to get rid of him and failed. There is a guard of honour he has asked not to have and is going to get anyway. His children are the mascots. {mgr} has told the squad there is one job today, and the league table isn't it.",
    [
      [
        "Get him a goal. Whatever it takes.",
        "You spend eighty minutes trying to lay one on for a man who has scored four in fourteen years. In the end you win a penalty and hand him the ball. He scores, just. {club} win. He does not so much celebrate as lie down.",
        { assists: 1, fans: 10, morale: 9, trust: 5 },
        {
          c: { cat: "tech", diff: 0, bonus: { Playmaker: 10, Leader: 6 } },
          l: [
            "You spend eighty minutes trying to lay one on for him, and he misses all of them, by more each time. He thanks you afterwards for the worst afternoon of his career. He is only half joking.",
            { morale: 4, form: -3 },
          ],
        },
      ],
      [
        "Play it straight. He'd hate a fuss.",
        "{club} win a proper game of football, and he plays all of it, and at the whistle he walks off before anybody can organise anything. He shakes your hand last. 'Thanks for not being daft,' he says.",
        { form: 6, trust: 6, morale: 5, rating: 0.06 },
      ],
      [
        "Say a few words at the end. Somebody has to, and the chairman will.",
        "You take the microphone off the chairman before he can start. You say four sentences and one joke about the knees. Grown men are in bits. {mate} tells you he will never forgive you, and hugs you for about a minute.",
        { fans: 9, morale: 8, legacy: 1 },
        {
          c: { cat: "ment", diff: -2, bonus: { Leader: 10, Showman: 10 } },
          l: [
            "You take the microphone. It doesn't work, and then it does, very loudly, halfway through a sentence you had not planned to finish. The chairman takes it back.",
            { morale: 3, media: -2 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 22 && g.clubSeasons >= 1, pos: OUTFIELD, departs: true },
  ),
  ver(
    "new_kit",
    "[Next Season's Kit|The Launch|Modelled By]",
    "Last game of the season, and the club has decided to wear next year's kit for it, because the shop wants the orders in by June. It came out of the bag an hour ago. There is a sash. There are, on close inspection, two sashes. {mate} has refused to come out of the toilet. You have been chosen for the photographs, and the man from the manufacturer would like you to say the word 'heritage' on camera.",
    [
      [
        "Say 'heritage'. Then play well enough that it sells.",
        "You say it with a straight face, which is the hardest thing you do all day. Then you run the game, {club} win, and a picture of you in two sashes is on the front of the brochure by Monday. The shop sells out. You will never understand people.",
        { fans: 8, media: 7, form: 7, moneyW: 2 },
        {
          c: { cat: "ovr", diff: 0, bonus: { Showman: 10, Professional: 6 } },
          l: [
            "You say it. Then you have the sort of game that ends up on the brochure anyway, as the photograph they had to use. It is of you on the floor. The sashes have never looked worse.",
            { media: -4, form: -4, fans: -2 },
          ],
        },
      ],
      [
        "Tell the camera what you actually think.",
        "You say it looks like a prize at a village fete. The clip is seen by more people than have ever watched {club} play. The manufacturer complains, the supporters print the quote on a banner and the kit is quietly changed by August.",
        { fans: 11, media: 8, trust: -4 },
        {
          c: { cat: "ment", diff: -2, bonus: { Maverick: 12, Showman: 8 } },
          l: [
            "You say it looks like a prize at a village fete. The commercial manager, who designed it with her own hands, is standing behind the cameraman.",
            { trust: -8, media: 4, moneyW: -2, wageLinked: true },
          ],
        },
      ],
      [
        "Swap it with a kid in last year's. Play in the old one.",
        "A boy by the tunnel gets the first new shirt off the production line and you get his, which is two sizes small and has his name on it. You play ninety minutes as an eleven-year-old called Callum. The referee allows it because it is the last day and he wants to go home.",
        { fans: 10, morale: 7 },
      ],
    ],
  ),
  ver(
    "the_ref",
    "[His Last Whistle|Thirty Years In Black|The Referee Retires]",
    "Last game of the season, and the referee's last game of all. Thirty years, eleven hundred matches, and he has booked every man in both dressing rooms at least once. The league has asked the two sides to form a guard of honour for him. He is known to hate fuss, dissent and players who say 'ref' more than twice in a sentence. He booked you in your second season for something you still maintain you did not say.",
    [
      [
        "Ask him, before kick-off, what you actually said.",
        "He remembers it word for word, with the minute and the weather. You did say it. You shake his hand, play the cleanest game of your career and are named in his report under 'conduct', a heading he has not used since the nineties.",
        { morale: 7, trust: 5, form: 5, legacy: 1 },
      ],
      [
        "Give him a quiet last afternoon. Not one word.",
        "Twenty-two men decide, without discussing it, to let him have ninety minutes of peace. No dissent, no diving, nobody down with cramp. {club} win a game with four fouls in it. He says afterwards it was the strangest match he ever took, and that he hated it.",
        { form: 7, trust: 6, fans: 4, rating: 0.06 },
        {
          c: { cat: "ment", diff: 1, bonus: { Professional: 10, Quiet: 10 } },
          l: [
            "It lasts until the twelfth minute, when he gives a throw-in the wrong way and you hear your own voice. He books you, with enormous satisfaction. It is the last yellow card he ever shows and he asks you to sign it.",
            { form: -3, media: 4, morale: 2 },
          ],
        },
      ],
      [
        "Get yourself booked. He'd want to go out doing what he loves.",
        "You kick the ball away at a free kick, slowly, looking at him. He understands at once. He takes his time over the card and writes your name as though signing a cheque. Both benches applaud. He retires with his book full.",
        { fans: 9, morale: 8, media: 5, trust: -3 },
      ],
    ],
    { when: (g) => g.history.length >= 3 },
  ),
  ver(
    "kids_day",
    "[Under-Eights At Half-Time|Family Day|The Whole Club Is Here]",
    "Last game of the season, and the club has called it Family Day. There is a bouncy castle behind the away end and the under-eights are playing at half-time. {eldest} is one of them, in a kit with the sleeves rolled four times, and has told everybody at school that you will be watching. The manager would like you in the dressing room at half-time, where managers like players to be.",
    [
      [
        "Ask {mgr}. He has children. Probably.",
        "He has three. He lets you stand in the tunnel mouth for six minutes in your socks. {eldest} touches the ball once, in the wrong direction, and looks straight at you. You would swap your whole season for it.",
        { morale: 12, trust: 2, legacy: 1 },
      ],
      [
        "Be in the dressing room. Score one for the school playground instead.",
        "You miss the under-eights and make up for it the only way you know: you {star}, and run the length of the touchline to where the small kits are sitting. {eldest} tells school about that instead. It goes down better.",
        { star: 1, fans: 9, morale: 8, form: 6 },
        {
          c: { cat: "ovr", diff: 0, bonus: { Showman: 8, Poacher: 8 } },
          l: [
            "You miss the under-eights, and then you miss everything else as well. On the way home {eldest} says it doesn't matter, in a voice you recognise, because it is yours.",
            { morale: -6, form: -3 },
          ],
        },
      ],
      [
        "Get the whole team out to watch. Manager's talk can wait.",
        "Eleven professionals stand on the touchline and cheer a match with no positions in it. It ends about fourteen-all. {mgr} gives his team talk to an empty room and tells the paper it was his idea.",
        { fans: 10, morale: 8, trust: -2 },
        {
          c: { cat: "ment", diff: -1, bonus: { Leader: 12, Showman: 6 } },
          l: [
            "Four of them come with you. Seven stay and listen to {mgr}, who notices the arithmetic. {eldest} scores. You are substituted on the hour for what the manager calls tactical reasons.",
            { morale: 5, trust: -7 },
          ],
        },
      ],
    ],
    { when: (g) => eldestAge(g) >= 5 && eldestAge(g) <= 9, pos: OUTFIELD },
  ),
]);

/* A derby is the same fixture and never the same week. */
addVersions("derby", [
  ver(
    "the_lad",
    "[His First One|Looking After The Kid|Derby Nerves, Not Yours]",
    "{rival}, and by now you have done this often enough to sleep the night before. The lad starting beside you has not. He is nineteen, he was born four streets from the ground and he has been sick twice. Forty of his family are in the same stand. {mgr} catches your eye in the tunnel and tips his head at him, which is the whole team talk.",
    [
      [
        "Stay in his ear for ninety minutes.",
        "You tell him where to stand, when to go and, twice, when to calm down. He is magnificent. {club} win, and in the interviews he says he just did what you told him. It is the best game you have ever had without really touching the ball.",
        { trust: 10, fans: 6, morale: 6, legacy: 1 },
        {
          c: { cat: "ment", diff: 0, bonus: { Leader: 12, Professional: 6 } },
          l: [
            "You are so busy playing his game that nobody is playing yours. {rival} find the gap where you should have been. {club} are beaten. He was fine. That is the worst of it.",
            { form: -6, fans: -4, trust: -2 },
          ],
        },
      ],
      [
        "Give him one thing to do, and leave him to it.",
        "'Win your first header,' you say. 'After that it's just football.' He wins it by a yard and takes the man with him. From then on he doesn't need you, which was the idea.",
        { trust: 6, form: 6, fans: 5 },
      ],
      [
        "Take their hard man out of his way early.",
        "There is a centre-half who has been promising things in the paper all week. You introduce yourself in the fourth minute, inside the laws and only just. He spends the afternoon looking for you instead of the lad.",
        { fans: 10, form: 5, fitness: -2, grow: "phys" },
        {
          c: { cat: "phys", diff: -1, bonus: { "Brick Wall": 12, Engine: 6 } },
          l: [
            "You introduce yourself in the fourth minute and the referee introduces himself in the fifth. A red card. The lad plays the rest of his first derby with ten men, and plays it well, which you watch on a monitor.",
            { trust: -10, fans: -5, form: -8, missed: 0.06 },
          ],
        },
      ],
    ],
    { when: senior, pos: OUTFIELD },
  ),
  ver(
    "tickets",
    "[Forty-One Ticket Requests|Everybody You've Ever Met|The Allocation]",
    "{rival} on Saturday, and your phone has not stopped. A cousin, a plumber, a man you sat next to at school for one term. You get six tickets. You have been asked for forty-one. One of the forty-one is {parent}, who has never once asked and has asked now, on behalf of a neighbour. It is Thursday, and you have not thought about the match itself for one full minute.",
    [
      [
        "Turn the phone off until Sunday.",
        "You give the six to {parent} to do what {parHe} likes with, and put the phone in a drawer. You play the derby with a clear head and {club} win it. There are thirty-five people not speaking to you, and you can name all of them.",
        { form: 8, trust: 6, morale: -2, fans: 5 },
      ],
      [
        "Buy the other thirty-five yourself.",
        "It costs {cost} and an hour at the ticket office window, where the woman behind the glass tells you that you are an idiot, fondly. Thirty-five people you barely know watch {club} win a derby, and every one of them will tell people they know you.",
        { moneyW: -4, fans: 8, morale: 6, form: 4 },
      ],
      [
        "Use it. Forty-one people are coming to watch you.",
        "You go out knowing exactly where every one of them is sitting. You play for the plumber, the cousin and the boy from school, and you {star}. The neighbour, it turns out, supports {rival}.",
        { star: 1, fans: 12, form: 9, confidence: 6 },
        {
          c: { cat: "ment", diff: 1, bonus: { Showman: 10, Maverick: 6 } },
          l: [
            "You go out knowing where every one of them is sitting, and you can feel all forty-one watching. It is the longest afternoon of your season. A draw, and you were not in it.",
            { form: -6, confidence: -5 },
          ],
        },
      ],
    ],
    { when: (g) => !abroad(g) && g.age >= 18 },
  ),
  ver(
    "not_from_here",
    "[Somebody Else's War|Explained To You Slowly|What It Means]",
    "{rival}. You have been told what it means by the kit man, a taxi driver and a child, at length, with dates. You are not from here and it is not your argument. But the laundry lady has asked you to 'do it for her late husband', and a man outside the ground this morning kissed the badge on your tracksuit before you could stop him. {mgr} says the ones from outside either get it in the first ten minutes or never do.",
    [
      [
        "Get it. First tackle, first minute.",
        "You go through the back of the first thing in their colours, legally enough, and the noise tells you that you have got it. By the end you are arguing with their bench like a man who was born here. {club} win. The laundry lady gives you a cake.",
        { fans: 13, form: 8, trust: 5 },
        {
          c: { cat: "phys", diff: 0, bonus: { Engine: 8, "Brick Wall": 8, Leader: 6 } },
          l: [
            "You go through the back of the first thing in their colours and are booked in ninety seconds. After that you cannot tackle, and a derby is no place for a man who cannot tackle. {club} are beaten. No cake.",
            { fans: -6, form: -7, trust: -4 },
          ],
        },
      ],
      [
        "Stay out of the war. Play the football.",
        "While twenty-one men kick each other you pass it round them. It is not what the crowd came for and it wins the match. They decide afterwards that it is, in fact, what they came for.",
        { form: 9, trust: 7, fans: 6, rating: 0.08 },
        {
          c: { cat: "tech", diff: 1, bonus: { Technician: 10, Playmaker: 8, Quiet: 6 } },
          l: [
            "You try to pass round a derby. Somebody stands on your foot in the third minute to explain why that isn't done. You spend the rest of it on the edge of things, being looked at.",
            { form: -5, fans: -5 },
          ],
        },
      ],
      [
        "Ask the laundry lady about her husband.",
        "He stood behind the same goal for fifty years and never saw them lose to that lot at home, she says, which you are fairly sure isn't true. You find the spot before kick-off and look at it for a second. Then you play as if it is your argument after all.",
        { morale: 7, fans: 8, form: 5, legacy: 1 },
      ],
    ],
    { when: (g) => g.clubSeasons <= 1 && g.age >= 20 },
  ),
]);

/* The play-off semi-final: the second leg, whatever the first one did. */
addVersions("po_semi", [
  ver(
    "away_leg",
    "[The Second Leg, Away|Ninety Minutes In Their Place|Nil-Nil From The First]",
    "{club} finished {poPlace} and that means the play-offs: {poOpp}, over two legs. The first, at home, finished goalless and was as bad as that sounds. The second is tonight at their place, where the away end is a corner and the coach was kept waiting at the gates for forty minutes by a man who could not find a key. {mgr} has said one goal does it. He has not said whose.",
    [
      [
        "Silence them early. Get the first goal.",
        "{club} go at them from the whistle, as if the key had been found in your kit bag. The goal comes on nineteen minutes and after that the home end turns on its own players. It finishes 1-0, 1-0 on aggregate, and the man with the key is nowhere to be seen.",
        { form: 8, fans: 9, confidence: 6, flag: "po_semi" },
        {
          c: { cat: "phys", diff: -6, bonus: { Engine: 10, "Pace Merchant": 6, Leader: 6 } },
          l: [
            "{club} go at them from the whistle and leave the back door open. {poOpp} score on the break before anybody has settled, and then sit on it. Beaten 1-0 on the night, 1-0 on aggregate, with the coach waiting at the gates again.",
            { form: -6, morale: -7 },
          ],
        },
      ],
      [
        "Wait. They have to come out eventually.",
        "For seventy minutes nothing happens, on purpose. Then they push a full-back on, and the space is where you said it would be. {club} win it 1-0 with eight minutes left: 1-0 on aggregate, and the corner of the ground that is yours makes the noise of a much bigger corner.",
        { form: 6, trust: 8, confidence: 4, flag: "po_semi" },
        {
          c: { cat: "ment", diff: -5, bonus: { Professional: 10, Quiet: 8 } },
          l: [
            "For seventy minutes nothing happens, on purpose. Then it goes to extra time, and legs go, and {poOpp} get the one that matters. Beaten 1-0 on the night, 1-0 on aggregate. Nobody speaks until the motorway.",
            { form: -5, fitness: -4, morale: -6 },
          ],
        },
      ],
      [
        "Go round the away dressing room. Shake every hand before you go out.",
        "It takes four minutes and nobody laughs. {club} walk out together and play like it, and win 2-0, 2-0 on aggregate. {mgr} asks afterwards where you got that from. You got it from a film.",
        { form: 7, fans: 6, trust: 8, flag: "po_semi" },
        {
          c: { cat: "ment", diff: -6, bonus: { Leader: 12, Showman: 6 } },
          l: [
            "It takes four minutes, and two of them look at the floor. {poOpp} win 1-0 on the night, 1-0 on aggregate, with a goal that comes from nothing. The handshakes afterwards are shorter.",
            { form: -5, morale: -7 },
          ],
        },
      ],
    ],
  ),
  ver(
    "two_up",
    "[Two Up From The First Leg|Half-Time In The Tie|Don't Mention It]",
    "{club} finished {poPlace}, and so: the play-offs, and {poOpp}. The first leg, away, was won by two clear goals, which nobody had planned for. Tonight is the second, at home. The club shop has been told not to print anything. The chairman has been told not to say anything. {mgr} has told the squad that the most dangerous lead in football is the one you spend four days thinking about.",
    [
      [
        "Play as if it is nil-nil. Go and win this one too.",
        "{club} start as though they are behind. It is 1-0 by the half-hour and the ground relaxes for the first time since Sunday. It ends 1-0, 3-0 on aggregate, and the club shop starts printing at twenty to ten.",
        { form: 8, fans: 8, trust: 6, confidence: 5, flag: "po_semi" },
        {
          c: { cat: "ovr", diff: -5, bonus: { Professional: 10, Leader: 8 } },
          l: [
            "{club} start as though they are behind and are soon playing as though they are. {poOpp} score early, then again, then in the last minute with the whole ground watching through its fingers. Beaten 3-0 on the night, 3-2 on aggregate. The club shop had printed nothing. It is no comfort.",
            { form: -7, morale: -9, confidence: -5 },
          ],
        },
      ],
      [
        "Sit in. Make them break down a locked door.",
        "It is not pretty and it was never meant to be. {poOpp} have the ball for an hour and a shot on target for none of it. Goalless on the night: 0-0, and 2-0 on aggregate. {mgr} calls it 'mature', and for once means it as praise.",
        { form: 5, trust: 9, fitness: -2, flag: "po_semi" },
        {
          c: { cat: "ment", diff: -5, bonus: { "Brick Wall": 10, Professional: 8, Quiet: 6 } },
          l: [
            "You sit in, and deeper, and deeper still, until you are defending your own goal line from the centre circle. {poOpp} win 3-0 on the night, 3-2 on aggregate. Every goal looked like the last one.",
            { form: -6, morale: -8, trust: -3 },
          ],
        },
      ],
      [
        "Have a word with the chairman about the open-top bus.",
        "You find him by the boardroom door and tell him, kindly, to cancel whatever he has booked. He has booked a great deal. He cancels it. {club} win 1-0, 3-0 on aggregate, and he rebooks the lot at twice the price.",
        { form: 6, trust: 5, morale: 5, flag: "po_semi" },
        {
          c: { cat: "ment", diff: -7, bonus: { Leader: 8, Maverick: 8 } },
          l: [
            "He tells you it is all in hand. There is a brass band in the car park at six. {poOpp} hear it from their coach. They win 3-0 on the night, 3-2 on aggregate, and the band goes home without getting out of the van.",
            { form: -6, morale: -8 },
          ],
        },
      ],
    ],
  ),
  ver(
    "one_down",
    "[One Down From The First Leg|It Needs Turning Round|A Goal Behind]",
    "{club} finished {poPlace}: the play-offs, against {poOpp}. The first leg, away, was lost by a single goal that went in off a knee. So it needs turning round tonight, at home, under lights, in front of everybody. {mgr} has put the first-leg goal on a loop in the dressing room with the sound off. Nobody has asked him to stop it. Nobody is looking at it either.",
    [
      [
        "Get the first one before they've sat down.",
        "You are at them before the away end has finished its song. Level in the tie inside ten minutes, and the ground does the rest. {club} win 2-0 on the night, 2-1 on aggregate, and somebody finally turns the loop off.",
        { form: 9, fans: 10, confidence: 6, flag: "po_semi" },
        {
          c: { cat: "phys", diff: -6, bonus: { Engine: 10, "Pace Merchant": 8 } },
          l: [
            "You are at them before the away end has finished its song, and the goal will not come. By the hour {club} have run themselves flat. It ends 0-0 on the night. Beaten 1-0 on aggregate, by a goal that went in off a knee.",
            { form: -6, fitness: -4, morale: -7 },
          ],
        },
      ],
      [
        "Don't chase it. Ninety minutes is a long time to find one goal.",
        "It comes on seventy-one minutes, and the second, with them on their knees, seven minutes later. {club} win 2-0 on the night, 2-1 on aggregate. {mgr} says he never doubted it. He has bitten through a pen.",
        { form: 7, trust: 8, confidence: 5, flag: "po_semi" },
        {
          c: { cat: "ment", diff: -5, bonus: { Professional: 10, Quiet: 8 } },
          l: [
            "It does not come. Ninety minutes, it turns out, is not a long time at all. Goalless on the night, 0-0, and beaten 1-0 on aggregate by the knee.",
            { form: -5, morale: -7 },
          ],
        },
      ],
      [
        "Turn the television off. Say what tonight is about instead.",
        "You pull the plug out of the wall. Then you say it is about the people who will still be here when every one of you has gone. {club} win 2-0, 2-1 on aggregate. The plug is still out the following August.",
        { form: 8, fans: 8, trust: 7, flag: "po_semi" },
        {
          c: { cat: "ment", diff: -6, bonus: { Leader: 12, Showman: 8 } },
          l: [
            "You pull the plug out of the wall and {mgr} puts it back in. It is his dressing room. {club} draw 0-0 on the night and are beaten 1-0 on aggregate, and he watches the knee once more before he goes home.",
            { form: -5, morale: -7, trust: -4 },
          ],
        },
      ],
    ],
  ),
]);

/* A first game for a new club, again: the fourth move is not the first. */
addVersions("new_shirt", [
  ver(
    "the_wage",
    "[What They're Paying You|The Number In The Paper|Per Week, Allegedly]",
    "Your first game for {club}, and the paper has printed what it says you earn a week. It is not far out. It has divided the figure by your goals, your games and your weight. A man behind the dugout has a sign with the number on it and a question mark. {mgr} says to ignore all of it, and has mentioned the number twice while saying so.",
    [
      [
        "Earn the first week of it.",
        "You do the unglamorous things for an hour, loudly, where people can see. Then you {star}. The man puts the sign down. The paper does its sums again on Monday and they come out rather better.",
        { star: 1, fans: 12, form: 8, media: 6 },
        {
          c: { cat: "ovr", diff: 0, bonus: { Showman: 8, Professional: 6 } },
          l: [
            "You try to be worth all of it in one afternoon, which nobody is. The sign stays up. The paper finds something new to divide the number by.",
            { fans: -5, confidence: -5, form: -4 },
          ],
        },
      ],
      [
        "Ask the man with the sign what he'd have paid.",
        "You ask him at a throw-in. He says half. You tell him he is not wrong. He is laughing too hard to hold the sign up, and by the end of the game he is singing the song.",
        { fans: 10, morale: 6, media: 4 },
        {
          c: { cat: "ment", diff: -2, bonus: { Showman: 10, Maverick: 8 } },
          l: [
            "You ask him at a throw-in. He tells you, in detail, while play goes on without you. {mgr} also has views about the conversation.",
            { trust: -6, fans: -3 },
          ],
        },
      ],
      [
        "Give it six weeks before you read anything.",
        "You have done this before and know how it goes: overpaid in the first month, a bargain by the third. You play tidily, go home and read nothing. The third month comes sooner than you think.",
        { trust: 7, form: 5, confidence: 4 },
      ],
    ],
    { when: (g) => g.age >= 21 && g.wage >= 2500 },
  ),
  ver(
    "old_hand",
    "[Another First Day|You Know How This Goes|New Peg, Same Routine]",
    "Your first game for {club}. By now you have had enough first games to know the drill: learn the kit man's name, sit wherever nobody sits, do not touch the music. The squad are polite in the way people are polite to a supply teacher. Half of them were at school when you made your debut and one of them has said so.",
    [
      [
        "Say nothing. Let them see how you play.",
        "You talk with the ball for ninety minutes. It is not spectacular; it is correct, over and over. At the end the captain moves his bag so you can sit down, which at a football club is a ceremony.",
        { trust: 9, form: 7, rating: 0.08 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Professional: 10, Quiet: 8 } },
          l: [
            "You let them see how you play, and today you play like a man who has had a lot of first games. The one who mentioned school is quicker than you. He is gracious about it, and that stings more.",
            { confidence: -5, form: -4 },
          ],
        },
      ],
      [
        "Touch the music.",
        "There is a silence like a dropped tray. Then the thing you have put on turns out to be the only song everybody in the room knows, and the supply teacher is in. {club} win, with you in the middle of the huddle.",
        { morale: 9, trust: 4, fans: 4 },
        {
          c: { cat: "ment", diff: -1, bonus: { Showman: 12, Maverick: 8, Leader: 4 } },
          l: [
            "There is a silence like a dropped tray. It continues. The kit man turns it off himself. You have a perfectly good game and spend the coach journey on your own.",
            { morale: -5, trust: -3 },
          ],
        },
      ],
      [
        "Find the youngest one. Tell him you were worse at his age.",
        "It is true, as well. He has the game of his season beside you and tells everybody why. By Monday three of them have asked what it was like at {old}, and you are no longer the supply teacher.",
        { trust: 7, morale: 6, legacy: 1 },
      ],
    ],
    { when: (g) => g.age >= 29 && g.history.length >= 6 },
  ),
]);

addVersions("new_shirt_b", [
  ver(
    "replaced_a_favourite",
    "[His Replacement|Big Boots|They Liked The Last One]",
    "First home game at {club}, and you are here because somebody else is not. They sold a favourite to pay for you. His face is still on the side of the ticket office and his song is being sung, at you, by people who want you to know the words. {mgr} says it will stop the minute you do something. He does not say what.",
    [
      [
        "Do something.",
        "On the half-hour you {star}, and the song stops halfway through a line. There is a pause while {crowd} people reconsider. The new one they start up is rude, affectionate and yours.",
        { star: 1, fans: 14, form: 9, confidence: 7 },
        {
          c: { cat: "ovr", diff: -1, bonus: { Showman: 8, Poacher: 8 } },
          l: [
            "You try to do in one afternoon what he did in six years. The song gets louder. Somebody has brought a cardboard cut-out of him, and it gets a better reception than you do.",
            { fans: -6, confidence: -6, form: -4 },
          ],
        },
      ],
      [
        "Applaud the song. He was a good player.",
        "You clap it, and mean it, and that is so far from what they expected that the singing loses its way. A man in the front row shouts 'fair enough'. It is not love, yet, but it is a start.",
        { fans: 8, trust: 5, morale: 4 },
      ],
      [
        "Be nothing like him. Play your game, not his.",
        "He dribbled. You pass. It takes the ground an hour to notice that {club} have had the ball all afternoon and another ten minutes to work out why. A win, and a different sort of applause.",
        { form: 8, trust: 8, fans: 4 },
        {
          c: { cat: "tech", diff: 1, bonus: { Playmaker: 10, Technician: 8, Quiet: 4 } },
          l: [
            "He dribbled. You pass. They wanted dribbling. By the hour every sideways ball is getting a groan, and you start to hear them before you have played it.",
            { fans: -5, confidence: -5 },
          ],
        },
      ],
    ],
    { when: (g) => g.role === "Starter" || g.role === "Star" },
  ),
]);

addVersions("new_shirt_c", [
  ver(
    "late_coach",
    "[Forty Minutes To Kick-Off|The Hard Shoulder|Changed On The Coach]",
    "Your first game for {club} is away, and the coach has been stood on the hard shoulder for an hour with steam coming out of it. The kit is in the hold. Kick-off is not moving. {mgr} is on the phone to the league in a voice you have not heard him use before. You arrive forty minutes late, in three taxis and the physio's car, and get changed in a corridor. You have not yet been introduced to two of the men you are about to play with.",
    [
      [
        "No warm-up needed. You've been tense since the motorway.",
        "You go straight out and play on adrenalin and irritation. It suits you. You {star}, and the travelling supporters, who have been in the ground for two hours wondering where their team was, forgive everything.",
        { star: 1, fans: 12, form: 8, confidence: 5 },
        {
          c: { cat: "phys", diff: 0, bonus: { Engine: 10, Maverick: 6 } },
          l: [
            "You go straight out cold and feel a hamstring say hello inside ten minutes. You get through it at three-quarter pace, a passenger on your own debut, which after the morning you have had seems about right.",
            { fitness: -6, form: -5 },
          ],
        },
      ],
      [
        "Introduce yourself to the two you don't know. In the corridor, now.",
        "One is the left-back and one, it turns out, is the chairman's son-in-law, who has no business being there. The left-back and you have an understanding by half-time. {club} take a point nobody expected from a day like that.",
        { trust: 7, morale: 5, form: 5 },
      ],
      [
        "Carry the kit in. Every bag. Somebody has to.",
        "You and the kit man do it in two trips while the others find their boots. He has been at the club for twenty-six years and tells you that no new signing has ever carried a bag. You never have to buy him a drink. He never lets you.",
        { trust: 8, fans: 3, fitness: -2, morale: 4 },
      ],
    ],
    { when: (g) => g.age >= 18 },
  ),
]);

/* A cup final is not always level with fifteen minutes to go. */
addVersions("cup_final", [
  ver(
    "ten_men",
    "The {cupName} Final",
    "The {cupName} final. Seventy-five minutes gone, level, and {club} are down to ten: {mate} has just gone for a second yellow, for a tackle he will describe for the rest of his life as 'nothing'. He has walked the whole length of the touchline to get off. The other lot have made two changes and can smell it. {mgr} is holding up fingers, and nobody can agree how many.",
    [
      [
        "Do his job as well as your own. It's fifteen minutes.",
        "You cover the gap he left and most of the pitch either side of it. With six minutes left you {goal}, and {club} win 1-0 with ten men. {mate} is the first on the pitch, in a tracksuit top and flip-flops, and the cup goes up the steps with eleven after all.",
        { trophy: true, star: 1, fans: 13, media: 9, form: 8, confidence: 9, morale: 8, fitness: -3, memory: "Won the {cupName} with {club}, with ten men." },
        {
          c: { cat: "phys", diff: -2, bonus: { Engine: 10, Leader: 8, "Brick Wall": 6 } },
          l: [
            "You cover the gap he left until your legs stop taking instructions. The goal comes through the space where you would have been. {club} lose 1-0. {mate} is waiting at the end of the tunnel and cannot look at anybody.",
            { fans: 3, morale: -6, fitness: -4 },
          ],
        },
      ],
      [
        "Slow it to a walk. One break is all ten men ever get.",
        "You take a minute over every throw and two over every free kick. The one break comes with three minutes left and {club} take it. They win 1-0. Nobody will ever watch this final again on purpose, and nobody connected with {club} could care less.",
        { trophy: true, trust: 7, fans: 10, media: 5, confidence: 6, morale: 8, memory: "Won the {cupName} with {club}, with ten men." },
        {
          c: { cat: "ment", diff: -1, bonus: { Professional: 8, Quiet: 6, "Brick Wall": 6 } },
          l: [
            "You take a minute over every throw, and the referee adds every one of them on at the end. In the last of them {club} lose 1-0. You collect the other medal with ten men and one in a tracksuit.",
            { fans: 2, morale: -6, trust: 1 },
          ],
        },
      ],
    ],
  ),
  ver(
    "the_bench",
    "The {cupName} Final",
    "The {cupName} final. You were picked, and then at eleven this morning {mgr} knocked on your hotel door and changed his mind: he is going with another shape, and you are the one it costs. He said it to your face, and that is the only thing to be said for it. So you have watched the biggest game of the season from the bench in a tracksuit. Seventy-five minutes gone, level, and he turns round and looks at you.",
    [
      [
        "Get on and play as if this morning never happened.",
        "You strip off without a word. With four minutes left you {goal}, and {club} win 1-0. He is the first man to reach you at the whistle. You let him hug you. You will have the other conversation on Monday.",
        { trophy: true, star: 1, fans: 13, media: 9, form: 8, confidence: 9, trust: 4, memory: "Came off the bench to win the {cupName} with {club}." },
        {
          c: { cat: "ovr", diff: -2, bonus: { Professional: 10, Poacher: 6, Leader: 6 } },
          l: [
            "You strip off without a word and try to win it with your first touch, to make a point. The point is made the other way, on the break, with you out of position. {club} lose 1-0.",
            { morale: -7, trust: -4, confidence: -4 },
          ],
        },
      ],
      [
        "Get on and play angry. He's earned a bit of that.",
        "You are a nuisance to everybody, including your own full-back. But a final that has been asleep for an hour wakes up. {club} force a corner, then another, and the third one is bundled in by a man you had just been shouting at. {club} win 1-0. You do not look at the bench until you have the medal.",
        { trophy: true, assists: 1, fans: 11, media: 7, confidence: 6, trust: -2, memory: "Came off the bench to win the {cupName} with {club}." },
        {
          c: { cat: "phys", diff: -1, bonus: { Maverick: 10, "Brick Wall": 6, Engine: 6 } },
          l: [
            "You are a nuisance to everybody, including the referee, who books you inside four minutes. After that you are playing with one hand tied. {club} lose 1-0, and the argument about this morning can no longer be won.",
            { morale: -6, trust: -6, media: -2 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 19, pos: ["CB", "FB", "DM", "CM", "AM", "W", "ST"] },
  ),
]);

addVersions("new_shirt", [
  ver("wrong_name", "[The Other Name|A Shirt In A Hurry|First Day Paperwork]", "Your first game for {club}. The shirt has arrived from the printer with a letter missing, the programme has your nationality wrong and the announcer has just introduced somebody with a name very like yours. {mgr} says none of that matters once the whistle goes. He then calls you the announcer's name.", [
    ["Make the wrong name a good one.", "You are excellent for ninety minutes. {club} win, and the announcer has to read the name three more times. At full time you tell him, quietly, how it is pronounced. He tries again over the empty ground.", { form: 8, trust: 6, fans: 7 }, { c: { cat: "ovr", diff: 1 }, l: ["You are not excellent, and for once it is quite useful that the name in the programme is not yours. The kit man apologises afterwards for the shirt. It was the least of it.", { form: -5, confidence: -4 }] }],
    ["Get the shirt fixed before kick-off. You have waited long enough for it.", "The kit man does it with a marker, as professionally as a man can. You play a tidy debut with one blacked-out letter. He keeps the shirt and gets a proper one framed for you by Monday.", { trust: 5, morale: 6, fans: 4 }],
    ["Have the wrong name printed on twenty shirts. Give them to the kids.", "They go before the warm-up has finished. By the hour the wrong name is a chant, and you have a club nickname before you have had a proper payslip. You decide to keep it.", { fans: 10, media: 6, morale: 4 }],
  ]),
]);
addVersions("new_shirt_b", [
  ver("young_side", "[The Adult In The Room|Average Age, Nineteen|First Home Game]", "Your first home game for {club}, and this is younger than you expected: four academy players, a goalkeeper on loan and you. The team photo makes you look like a teacher on a trip. {mgr} has said you are here to give the side 'a bit of substance', a phrase you are trying not to take personally.", [
    ["Give them substance. Talk them through every minute.", "You tell four young men where to stand and five when to move. They do it, and {club} win a game nobody expected them to. The programme calls you 'an old head'. You are not sure how you feel about the word old.", { trust: 9, fans: 6, form: 6, legacy: 1 }, { c: { cat: "ment", diff: 1, bonus: { Leader: 10 } }, l: ["You talk through every minute and most of them do not listen. One tries a backheel in his own box. You spend the afternoon pointing at a mess and are included in the match report as part of it.", { trust: -4, form: -5 }] }],
    ["Play like one of them. They didn't come to watch a teacher.", "You forget the photo and run at everything. They run with you. It is loose, exhausting and the crowd loves it. You {star} and somebody in the front row calls you 'the new lad'.", { star: 1, fans: 12, form: 8, fitness: -3 }, { c: { cat: "phys", diff: -1 }, l: ["You run with them for half an hour and then they keep going. You do not. The photo was more accurate than you wanted.", { fitness: -5, form: -4, confidence: -4 }] }],
    ["Pick one to work with. Get one partnership right first.", "You choose the lad beside you and keep the game between the two of you simple. He has his best match and tells the paper exactly why. The other three ask to sit with you on the next coach.", { trust: 7, form: 5, morale: 5 }],
  ], { when: (g) => g.age >= 27 }),
  ver("home_language", "[The Interview|Learning The Words|New In Town]", "First home game at {club}. The local television has asked you to say three sentences in the local language before kick-off. You have learned them from {mate}, who is a man with a history of jokes. The cameraman is waiting. {mgr} is looking at his watch. You are no longer sure the second sentence means what you were told it means.", [
    ["Say all three. Trust {mate}.", "The first is your name, the second is that you are very happy to be here, and the third is that {mate} is the best-looking man in the league. The reporter laughs, the crowd hears it and your first home game starts with everybody on your side.", { fans: 9, morale: 7, media: 5 }],
    ["Say the first. Smile at the rest.", "The reporter supplies the other two, in better grammar. You play a quiet, useful game, and the supporters appreciate a man who tries. {mate} is disappointed enough that you know what you avoided.", { fans: 5, trust: 5, form: 4 }],
    ["Learn one new sentence from the reporter, on camera.", "You ask how to say 'I will do the running'. You say it twice and then do it all afternoon. It is on a banner by the next home game, spelled correctly, which is the advantage of asking a journalist.", { fans: 10, trust: 7, form: 6 }, { c: { cat: "ment", diff: 1 }, l: ["You ask, forget it halfway through and say something else. The clip is popular for reasons not yet explained to you. You play fine. Nobody asks about the football.", { media: 4, confidence: -3 }] }],
  ], { when: abroad }),
]);
addVersions("new_shirt_c", [
  ver("old_coach", "[An Old Teacher|Across The Technical Areas|He Remembers]", "Your first away game for {club}. Their coach stops you in the tunnel: he took you for a season in the youth team, and he remembers every minute of it. He tells their captain that you always turn one way under pressure, and says it loudly enough for you to hear. He was right then. You have had a career since then.", [
    ["Turn the other way. Make him update the lesson.", "He tells them to show you the usual side. You take the other, twice, and {club} score from the second. He smiles in the technical area, against his professional interest. You were his pupil, after all.", { form: 8, trust: 6, fans: 7 }, { c: { cat: "tech", diff: 1 }, l: ["You turn the other way, unnaturally, and straight into his captain. The old teacher has the exact smile you remember from training when you had done something he warned you about.", { form: -5, confidence: -5 }] }],
    ["Turn the same way, quicker. Knowing isn't stopping.", "They all know, and none of them gets there in time. You {star}. At full time he shakes your hand and says you were always going to be trouble, which is not what he said at fifteen.", { star: 1, form: 8, fans: 10 }, { c: { cat: "phys", diff: -1 }, l: ["They all know, and knowing helps quite a lot. You spend the match seeing the same shoulder in front of you. He is very kind at full time. You preferred the shouting at fifteen.", { confidence: -6, form: -4 }] }],
    ["Have a proper conversation before the whistle. Ask how he is.", "He has grandchildren now and a bad hip. You talk until the referee separates you. The game is just a game after that, and you play it well. He tells the local paper he coached you, and you are glad he did.", { morale: 7, trust: 5, form: 5 }],
  ], { when: (g) => g.age >= 24 }),
  ver("loan_crowd", "[Nobody Knows You Yet|First Trip|An Away End Of Thirty]", "Your first game for {club} is away. There are thirty travelling supporters and every one knows every player but you. They can be heard individually. One asks whether you are on loan. Another corrects him. A third has printed your old club's statistics and brought them on the coach. You have never been assessed by so few people so carefully.", [
    ["Get over there in the warm-up. Introduce yourself.", "You shake the first man's hand and the rest happens on its own. By kick-off the thirty are singing a song with your name in it and no rhyme. You have a good debut in front of people you now know by sight.", { fans: 8, morale: 7, form: 4 }],
    ["Let them assess. Give them proper numbers.", "A tidy ninety minutes, no mistakes and a part in {club}'s goal. The man with the statistics puts his paper away. On the coach home somebody buys you a tea and says you will do.", { trust: 8, form: 7, fans: 6 }, { c: { cat: "ovr", diff: 1 }, l: ["A tidy half-hour, then one mistake and the man waves the paper. There is nowhere in this ground the thirty cannot be heard. You learn exactly what your old statistics were.", { fans: -4, form: -5, confidence: -4 }] }],
    ["Give them your shirt afterwards, whatever happens.", "There is an argument about which of the thirty gets it. You sign it for all of them and it goes into a supporters' club raffle. You haven't earned their love yet, but you have made it easier.", { fans: 7, morale: 5 }],
  ]),
]);
addVersions("m_pitch_invader", [
  ver("a_dog", "[Four Legs|Somebody's Labrador|The Visitor]", "Play has stopped for a dog. It has a tennis ball in its mouth and is regarding the entire pitch as the best afternoon it has ever had. The stewards are trying to catch it in a way that suggests none owns a dog. It has come to you and sat down. You are either its owner or its next best hope.", [
    ["Throw the tennis ball towards the tunnel.", "It goes exactly where the dog would like it to, and so does the dog. The game restarts with you getting the biggest cheer of the afternoon. {club} win. Somebody brings the dog back at full time for a photograph.", { fans: 10, morale: 6, media: 5 }],
    ["Walk it off. Slowly, as if you meant to have a dog on the pitch.", "It walks with you, looking proud. The owner meets you at the tunnel with a lead and no useful explanation. You get back to the pitch calmer than when you left it, and {club} win.", { trust: 5, morale: 7, fans: 7 }],
    ["Ask the owner to call it. It isn't your dog.", "The owner calls it. Its name is the same as your manager's, which the stadium microphone catches very clearly. You have to explain why you were laughing when play restarts, and {mgr} isn't laughing yet.", { media: 6, morale: 4, trust: -2 }],
  ]),
  ver("proposal", "[One Knee|The Engagement|Somebody Has A Ring]", "A man has come onto the pitch, walked to the touchline and got down on one knee towards a woman in the front row. Play is stopped. The stewards have stopped too, uncertain of the club's policy on romance. The woman is looking at him with a face that could mean several things. You are nearest and the stadium camera is on you.", [
    ["Stand back. Let her answer in her own time.", "She says yes, eventually, and the whole ground hears it. You applaud first and restart the game when they have both been removed, together. {club} win, and you are invited to a wedding you will not be attending.", { fans: 8, morale: 5, trust: 3 }],
    ["Get the man off the pitch. He has chosen an inconvenient time.", "You help him up before there is an answer and escort him to the stewards. She follows, which is probably a yes. {mgr} approves. Half the ground does not, and lets you know at every throw-in.", { trust: 7, fans: -4, media: 5 }],
    ["Give him your shirt. A wedding present, in advance.", "He accepts it without getting up, which is quite a feat. She says yes. The photograph is used in their local paper and then yours, and you play the rest of the match in the spare shirt with no name on it.", { fans: 10, media: 7, morale: 6 }],
  ]),
  ver("wrong_mascot", "[The Wrong Costume|A Bear, Apparently|Working On Saturday]", "A man in a bear costume has come through a gate onto the pitch and appears not to know there is a match on. He is carrying balloons. The sponsor has booked him for a party in the hospitality suite and somebody gave him the wrong door. He cannot see out very well, which has put him directly in your path.", [
    ["Guide the bear back to the gate.", "You take the paw and walk him off. He says thank you from somewhere inside the head, which is warmer than you expected. The restart brings {club} a goal and the bear is photographed applauding it from the suite.", { fans: 9, morale: 5, form: 3 }],
    ["Take the balloons. Give them to the kids by the tunnel.", "The bear gives you the lot, gratefully. You distribute them in a minute and the stewards handle the bear. {club} win under a small cloud of sponsor-coloured balloons nobody can quite get rid of.", { fans: 10, media: 5, morale: 5 }],
    ["Leave it to the stewards. You are playing football.", "You run a short drill with {mate} while four adults direct a bear through a gate. You restart sharper than the other lot, and {club} win a game later remembered entirely for the bear.", { trust: 6, form: 5 }],
  ]),
]);
