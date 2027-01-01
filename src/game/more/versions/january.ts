import { OUTFIELD, addVersions } from "../../versions";
import { abroad, bigClub, hasKids, hasPartner, senior, settledHere, smallClub, ver, veteran } from "./build";

/* A window in which nobody rings is still a month of something. */
addVersions("jan_quiet_settled", [
  ver(
    "chairman",
    "[A Word Upstairs|The Boardroom|Biscuits]",
    "The window is open and nobody has rung about you, which at {club} counts as good news. The chairman has asked to see you anyway. There are biscuits, which there never are. He has had a bid for somebody else, he says, a good one, and before he answers it he would like to know what the dressing room would make of it. He pushes the plate towards you.",
    [
      [
        "Tell him the truth: sell, and the season goes with it.",
        "He listens, eats two of the biscuits himself and turns the bid down by tea-time. Nobody ever finds out who it was for. {mgr} does find out who was asked, and starts saying 'we' to you.",
        { trust: 9, morale: 4, legacy: 1 },
      ],
      [
        "Tell him that is the manager's question, not yours.",
        "He nods slowly, the way a man nods when he has been told off politely. {mgr} hears about it within the hour. He says nothing, but you are not on the list for the cross-country run on Thursday.",
        { trust: 7, confidence: 3 },
      ],
      [
        "Ask what's in it for you if you help him decide.",
        "He laughs for some time. Then he stops, and there is a loyalty bonus in your next pay packet that neither of you ever mentions.",
        { moneyW: 5, media: 2 },
        {
          c: { cat: "ment", diff: -1, bonus: { Maverick: 10, Showman: 6 } },
          l: [
            "He laughs for some time, and then he doesn't. The biscuits are removed. You have learned what the chairman thinks of you, and it took under a minute.",
            { trust: -7, morale: -3 },
          ],
        },
      ],
    ],
    { when: settledHere },
  ),
  ver(
    "boots",
    "[The Boot Deal|Free Stuff|A Man With A Holdall]",
    "No bids, no rumours. The only person who wants to talk to you this month is a man from a boot company with a holdall and a lanyard. He has heard you are 'a name at this level'. He will give you four pairs and a small fee to wear something in a colour {mgr} has already described, about somebody else's, as 'a cry for help'.",
    [
      [
        "Take the boots. A man has to eat.",
        "They are the colour of a highlighter pen and they are free. You score nothing in them for a month, and then a great deal. The boot man sends a fruit basket. {mgr} calls them 'those things' until the day you stop.",
        { moneyW: 5, media: 6, trust: -3 },
      ],
      [
        "Take them, then black them out with a marker pen.",
        "It takes an evening and two pens. The boot man is furious, the fee is withdrawn and the kit man shakes your hand, which he has not done for anybody since the play-off year.",
        { trust: 6, fans: 5, morale: 4 },
      ],
      [
        "Ask for the four pairs in youth-team sizes instead.",
        "He says nobody has ever asked that. Four of the under-eighteens train in better boots than the first team for the rest of the season, and one of them scores in the youth cup in them. His mum writes to the club.",
        { fans: 6, morale: 7, legacy: 1 },
      ],
    ],
    { when: smallClub, pos: OUTFIELD },
  ),
  ver(
    "window_watch",
    "[Yellow Ties|The Television Is On|Sources Close To Nobody]",
    "The window shuts tonight and {club} are not doing anything, so the canteen television is on and the whole squad is watching other people's business. A reporter is standing outside a training ground in a coat. {mate} has a sweepstake going. Your name comes up on the yellow strip at the bottom of the screen, between two clubs you have never spoken to, and stays there for about four seconds.",
    [
      [
        "Ring {agent}. Find out if four seconds means anything.",
        "It means a junior at one of them typed your name into a list. But {agent} rings them back to say so, and by the end of the call they have asked what you would cost in the summer.",
        { media: 5, confidence: 6, trust: -2 },
        {
          c: { cat: "ment", diff: 0, bonus: { Professional: 4, Maverick: 6 } },
          l: [
            "It means nothing. {agent} says so at some length, then asks whether you are unhappy, then tells {mgr} you might be. You spend February being asked if you are all right.",
            { trust: -5, morale: -3 },
          ],
        },
      ],
      [
        "Win the sweepstake instead.",
        "You had the goalkeeper going to Belgium at ten to eleven, and so it proves. The pot, and the respect of the canteen. Nobody mentions the yellow strip again except {mate}, who mentions it daily.",
        { morale: 8, moneyW: 1 },
      ],
      [
        "Turn it off. There is a game on Saturday.",
        "There is a groan, and then {mgr} appears in the doorway, having evidently been about to do the same thing. He gives you the look he normally saves for a clean sheet.",
        { trust: 8, form: 3 },
      ],
    ],
    { when: (g) => g.age >= 18 },
  ),
  ver(
    "family_stays",
    "[Nothing Doing|Unpacked|The School Run]",
    "The window is open and for the first time in years you do not care. {partner} has started a job. {kid} has a peg at nursery with a picture of a tractor on it. {agent} rings on the second of the month out of habit, and says a club two hundred miles away would 'do something silly'. He has already worked out his share of silly.",
    [
      [
        "Tell him no before he finishes the sentence.",
        "He finishes the sentence anyway, and then you say no again. {partner} is told about it a week later, over tea, as a thing that happened. It is the best month at home you can remember.",
        { morale: 9, form: 4, trust: 5 },
      ],
      [
        "Hear the number. It costs nothing to hear the number.",
        "The number is silly. You tell {partner}, who writes it on the back of the tractor picture and sticks it on the fridge. You both look at it for a week, and then it goes in the bin and nobody is sorry.",
        { morale: 4, confidence: 5, media: 3 },
        {
          c: { cat: "ment", diff: 1, bonus: { Professional: 8, Quiet: 6 } },
          l: [
            "The number is silly, and it gets into your head and sits there. You play the next three games like a man doing sums. {partner} says nothing, in a way you can hear from the next room.",
            { form: -5, morale: -5 },
          ],
        },
      ],
      [
        "Use it. Ask {club} to put two more years on the deal.",
        "{agent} is delighted to be allowed to do anything at all. The club will not go to two, but they go to one and throw in the nursery fees, which {partner} considers the first sensible thing football has ever done.",
        { moneyW: 5, morale: 5, trust: -2 },
      ],
    ],
    { when: (g) => hasPartner(g) && hasKids(g) },
  ),
  ver(
    "giant",
    "[The Window, From The Inside|Big Club January|Arrivals]",
    "At {club} a quiet January means only two signings. They arrive by helicopter and are photographed holding a shirt in front of a wall of sponsors. Neither plays where you play. But the squad is now thirty-one, the team bus seats twenty-six, and {mgr} has started a sentence with 'rotation'. Nobody is leaving. Somebody is going to be watching from a very good seat.",
    [
      [
        "Make yourself impossible to rotate.",
        "You train as though the helicopter is coming back for somebody. It isn't you. By March the two new men have started four games between them and you have started all of them.",
        { form: 7, trust: 7, fitness: -3 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Professional: 10, Engine: 8 } },
          l: [
            "You try to do in training what you normally save for Saturdays, and by Saturday there is nothing left. You are rotated, with a hand on the shoulder and a great deal of respect.",
            { form: -4, fitness: -5, confidence: -4 },
          ],
        },
      ],
      [
        "Take the new lads to dinner. Somebody should.",
        "One of them speaks four languages and the other one speaks none, and between you it works. They tell the club's own television channel you made them feel at home, and the supporters decide you are captain material.",
        { fans: 7, morale: 6, trust: 4 },
      ],
      [
        "Ask {mgr} which games you are resting, so you can plan.",
        "He is so surprised to be asked that he tells you. You miss two you would not have enjoyed and are fresh for the six that matter. It is the first time rotation has ever been a player's idea.",
        { fitness: 6, trust: 5, form: 3 },
      ],
    ],
    { when: bigClub },
  ),
]);

/* A signing in his position is not always a younger man with a haircut. */
addVersions("jan_new_face", [
  ver(
    "old_head",
    "[The Old Head|Experience|A Medal In His Washbag]",
    "{club} have signed a man in your position who is thirty-five and has won things you have watched on television. He is here until May, 'for the dressing room'. He is not going to take your place; his knees have made that clear. But he watches you train with his head on one side, and on the second day he says, mildly, that you do one thing wrong and always have.",
    [
      [
        "Ask him what it is.",
        "It is where you stand before the ball arrives. Nobody has mentioned it in your whole career, because nobody else could see it. You spend a month unlearning it and the spring playing the best football of your life.",
        { form: 8, confidence: 6, grow: "ment" },
      ],
      [
        "Tell him you've got this far without it.",
        "He shrugs and says so did he, until he met the man who told him. He doesn't raise it again. You notice it yourself in March, on video, with nobody to ask.",
        { confidence: 3, morale: -3 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Maverick: 8, Showman: 6 } },
          l: [
            "He shrugs. {mgr}, who was standing closer than you thought, doesn't. You are asked in front of everybody whether there is anything else you already know.",
            { trust: -6, confidence: -4 },
          ],
        },
      ],
      [
        "Ask him everything else instead. What was it actually like?",
        "He tells you, over three weeks of lunches: the finals, the managers, the money, what he would do differently. The answer to the last one is 'nearly all of it'. You start saving more.",
        { morale: 6, legacy: 1, moneyW: 2, grow: "ment" },
      ],
    ],
    { when: (g) => g.age <= 27 },
  ),
  ver(
    "the_kid",
    "[The Kid|Seventeen|One For The Future]",
    "The signing in your position is seventeen and cost more than the training ground. He arrives with both his parents, a boot deal and no idea where anything is. {mgr} has asked you, specifically, to look after him. You are aware of what you are being asked to look after: your replacement, some time around the year after next.",
    [
      [
        "Look after him properly. Somebody did it for you.",
        "You show him where to park, who to avoid and how to talk to the kit man. He is going to be very good. When the television asks who has helped him most he says your name without thinking, and it is the nicest thing in the newspaper all year.",
        { fans: 6, trust: 8, morale: 6, legacy: 2 },
      ],
      [
        "Look after him, and kick him in training. Both are education.",
        "He gets up every time, which tells you what you wanted to know. By March he is kicking you back. {mgr} watches all of it from the touchline and says nothing, approvingly.",
        { trust: 6, form: 5, fitness: -2 },
        {
          c: { cat: "phys", diff: 0, bonus: { "Brick Wall": 10, Leader: 6 } },
          l: [
            "He does not get up from the third one. Two weeks out, and it is the most expensive ankle in the building. {mgr} explains the price to you with the door open.",
            { trust: -9, morale: -4, media: -3 },
          ],
        },
      ],
      [
        "Tell {mgr} you are a footballer, not a childminder.",
        "He gives the job to {mate}, who is thrilled. You keep your distance, your place and your dignity, and watch the two of them become inseparable.",
        { trust: -4, confidence: 4, form: 3 },
      ],
    ],
    { when: senior },
  ),
  ver(
    "friend",
    "[A Familiar Face|Of All People|You Two Know Each Other]",
    "You find out from the radio that {club} have signed somebody in your position, and from the car park that you know him. You were in the same youth team; he was better than you at fifteen and has never forgotten it. He is loud, he is generous and he has already told the local paper that the two of you 'go way back', with a story in it that is not true and makes him the hero.",
    [
      [
        "Let him have the story. Keep the shirt.",
        "You laugh along on the club's video and then play the best six weeks of your season. He is on the bench for all of them, telling everybody near him that he taught you that.",
        { form: 7, trust: 5, media: 4 },
        {
          c: { cat: "ovr", diff: 1, bonus: { Professional: 8, Quiet: 8 } },
          l: [
            "You laugh along. He starts on Saturday and scores, and the story gets a second chapter. You are in it, briefly, as the friend.",
            { confidence: -6, form: -3, trust: -3 },
          ],
        },
      ],
      [
        "Tell the real version. With dates.",
        "You tell it in the dressing room, quietly, with the name of the referee. There is a silence and then the loudest laugh of the season, and he laughs hardest. You are friends again by the end of the week, properly, for the first time since you were fifteen.",
        { morale: 8, fans: 3, trust: 3 },
      ],
      [
        "Ask {mgr} to play you both. You know where he'll be before he does.",
        "It works, the way it worked in the under-sixteens: you do the thinking and he does the shouting. {mgr} calls it 'an understanding' and takes the credit for it on the radio.",
        { assists: 1, trust: 7, form: 5 },
        {
          c: { cat: "tech", diff: 0, bonus: { Playmaker: 10, Leader: 6 } },
          l: [
            "It works in the first half. In the second you both go for the same ball, as you did at fifteen, and it ends the same way, with two of you on the floor and a goal at the other end.",
            { form: -5, trust: -4 },
          ],
        },
      ],
    ],
    { pos: OUTFIELD },
  ),
  ver(
    "loanee",
    "[On Loan From Somewhere Grand|The Loan|Borrowed]",
    "The new man in your position is on loan from a club three divisions up and has arrived in a car that is worth more than the stand. He is nineteen. He has been told he is here 'to play games', and there is a clause, everybody says, that {club} pay a fine every time he doesn't start. {mgr} will not confirm the clause. He has, however, stopped looking you in the eye.",
    [
      [
        "Make the club pay the fine. Every single week.",
        "You play so well that dropping you would have needed a press conference. {club} pay four fines in a row, cheerfully. The loan is cut short in March and the car goes home on a transporter.",
        { form: 8, trust: 6, fans: 6 },
        {
          c: { cat: "ovr", diff: 1, bonus: { Professional: 8, Engine: 8 } },
          l: [
            "You play well enough. Well enough does not cover a fine. He starts for a month, is no better than you, and everybody including him knows why he is in the team.",
            { morale: -6, confidence: -4, missed: 0.06 },
          ],
        },
      ],
      [
        "Ask the chairman, politely, whether the clause is real.",
        "It is real, and it is smaller than people say, and the chairman would much rather pay it than lose on a Saturday. He tells {mgr} so in front of you. It is an awkward corridor for about a week.",
        { trust: -2, confidence: 6, morale: 4 },
      ],
      [
        "Give the lad a lift in. His car won't get up the lane.",
        "It won't, either. You drive him in for a fortnight in yours and he tells you what the big club is really like: the food, the fear, the fourteen people who do what one kit man does here. You are both better for it, and you both play.",
        { morale: 7, trust: 4, grow: "ment" },
      ],
    ],
    { when: (g) => smallClub(g) && g.age >= 21 },
  ),
]);

/* A team-mate goes in January, and it is not always a fee nobody could refuse. */
addVersions("jan_mate_sold", [
  ver(
    "captain",
    "[The Armband|Vacancy|Somebody Has To]",
    "{mate} has gone, on the last day, for money the club could not turn down and did not try to. He was the captain. The armband is in the kit room in a sandwich bag. {mgr} has not said who gets it and has let it be known that he is watching how people carry themselves, which has made the whole squad walk differently.",
    [
      [
        "Ask for it. Out loud, in his office.",
        "He says nobody has ever asked before; they have all waited to be told. He gives it to you on the Friday. It is too big and smells of another man's liniment, and you would not take it off for money.",
        { trust: 9, fans: 6, confidence: 7, legacy: 1 },
        {
          c: { cat: "ment", diff: 0, bonus: { Leader: 14, Professional: 6 } },
          l: [
            "He thanks you for asking and gives it to a man who did not. You have told the manager what you want, which is not nothing. It is also not an armband.",
            { confidence: -4, trust: 2 },
          ],
        },
      ],
      [
        "Say it should go to the one who's been here longest.",
        "It goes to him, a man who has never made a speech in his life and does not start now. But he knows who put his name forward, and from then on you are the one he looks at before he says anything.",
        { trust: 6, morale: 6, fans: 3 },
      ],
      [
        "Carry yourself exactly as you always have.",
        "Everybody else spends a fortnight shouting in the warm-up. You don't. {mgr} gives the armband to one of the shouters and tells you, privately, that you were the only one he wasn't worried about.",
        { trust: 5, form: 4 },
      ],
    ],
    { when: (g) => g.age >= 24 && g.role !== "Bench" },
  ),
  ver(
    "room_mate",
    "[The Other Bed|Single Occupancy|Twin Room]",
    "The window has taken {mate}, who has been your room-mate on every away trip since you arrived. He knew how you take your tea and that you cannot sleep with the television off. He went on a Tuesday, rang from the motorway and said it had all happened in an hour. There is an away game on Saturday and the club secretary would like to know who you are sharing with.",
    [
      [
        "Room with the youngest. He could do with it.",
        "He irons his tracksuit and is asleep by half past nine. You find yourself telling him things {mate} once told you, in {mate}'s voice. He plays well on the Saturday and so, for reasons you can't explain, do you.",
        { morale: 5, trust: 6, form: 4, legacy: 1 },
      ],
      [
        "Ask for a single. You've earned a single.",
        "You get it. It is very quiet. You watch a film about a submarine with the sound up and ring {mate} at midnight, and he answers on the first ring from a single room two hundred miles away.",
        { morale: 3, fitness: 3, confidence: 2 },
      ],
      [
        "Room with the new signing. He knows nobody at all.",
        "He snores, talks in his sleep in another language and turns out to be the funniest man at the club. By March the two of you have a card school, a nickname each and a corner of the coach.",
        { morale: 8, trust: 3 },
        {
          c: { cat: "ment", diff: -3, bonus: { Leader: 6, Showman: 6 } },
          l: [
            "He snores like a man sawing a wardrobe in half. You get three hours, play like it, and ask for the single on the way home.",
            { fitness: -4, form: -4 },
          ],
        },
      ],
    ],
  ),
  ver(
    "sold_to_rival",
    "[Of All Places|He's Gone Where?|Across The Road]",
    "{mate} has been sold, and not just anywhere: to {rival}. It went through at ten to eleven. He cleared his locker in the dark and left a note for the kit man. The supporters' forum has his address. Half the dressing room think he is a traitor and the other half think he has doubled his money, and several think both. He has texted you. It says 'don't be like that'.",
    [
      [
        "Text back. He was a mate before he was a transfer.",
        "You tell him good luck and that you'll kick him when the fixture comes round. He sends a thumbs-up. It gets out, as everything does, and somebody on the forum calls you a disgrace. Then the fixture comes round, and you do kick him, and that is forgotten.",
        { morale: 5, fans: -3, trust: 2 },
      ],
      [
        "Say nothing to him. Say plenty in the dressing room.",
        "You stand up on the Thursday and say the shirt is bigger than whoever has just taken it off. It is not original. It works anyway. {club} win the next three and the forum gives you a nickname you can repeat in front of {parent}.",
        { fans: 9, trust: 6, morale: 4 },
        {
          c: { cat: "ment", diff: 0, bonus: { Leader: 12, Showman: 6 } },
          l: [
            "You stand up and say the shirt is bigger than any one player. {mgr} points out, from the doorway, that it was the chairman who sold him. You sit down again.",
            { trust: -4, confidence: -4 },
          ],
        },
      ],
      [
        "Ask the chairman what he thought he was doing.",
        "He shows you the number. It is a very large number. You leave understanding the football club slightly better and liking it slightly less.",
        { morale: -3, confidence: 3, grow: "ment" },
      ],
    ],
    { when: (g) => g.role !== "Bench" },
  ),
  ver(
    "kid_out_on_loan",
    "[Out On Loan|A Month Somewhere Cold|Go And Play]",
    "{mate} has gone, though only down the divisions and only until May. He is nineteen, he cleans his own boots and he has been sent to a club where the pitch slopes and the away end is a hedge. He came to find you before he left, which you did not expect, to ask what it's like. You realise you are the oldest person he knows who has done it.",
    [
      [
        "Tell him the truth. It's horrible, and it's the making of you.",
        "You tell him about the digs, the elbows and the centre-half with a tattoo of his own face. He goes white, then laughs, then goes. He rings after his first game to say it was all true, and that he scored.",
        { morale: 7, trust: 4, legacy: 1 },
      ],
      [
        "Tell him it'll be fine. He's nervous enough.",
        "It is not fine, for a month. Then it is. He comes back in May a stone heavier, with a broken nose and an opinion, and tells {mgr} you said it would be fine. {mgr} finds this very funny.",
        { morale: 4, trust: 3 },
      ],
      [
        "Go and watch him, on your day off.",
        "You stand by the hedge in a hat. He is the best player on the pitch by the length of it and gets kicked for ninety minutes. He sees you at the end and pretends he hasn't, and then doesn't pretend. You buy the chips.",
        { morale: 8, fans: 4, fitness: -1, legacy: 1 },
      ],
    ],
    { when: veteran },
  ),
]);

/* A rumour is not always a website with a lot of adverts. */
addVersions("jan_rumour_rival", [
  ver(
    "photo",
    "[The Photograph|Seen In A Car Park|Spotted]",
    "There is a photograph. It shows you getting out of a car near {rival}'s ground, and it has been seen four hundred thousand times. You were going to the dentist. The dentist is next door to their club shop and has been for thirty years. {agent} says the dentist is 'a great story' and {mgr} has asked, without smiling, how your teeth are.",
    [
      [
        "Post the appointment card.",
        "You post it, with the time on it and a drawing of a tooth. It is seen a million times. The dentist gets eleven new patients and puts your shirt up in reception, which finally causes the trouble the photograph didn't.",
        { fans: 7, media: 7, followers: 0.05 },
      ],
      [
        "Ignore it. You do not explain dentistry to the internet.",
        "It lasts three days and is replaced by a different photograph of a different player outside a different building. {mgr} says that is how he would have handled it, which from him is practically a hug.",
        { trust: 6, morale: 2 },
        {
          c: { cat: "ment", diff: 1, bonus: { Quiet: 10, Professional: 8 } },
          l: [
            "It lasts three days online and three weeks on the terraces. Somebody sings something about fillings. You find that you are, after all, a man who explains dentistry to the internet, but too late.",
            { fans: -7, confidence: -3 },
          ],
        },
      ],
      [
        "Change dentist.",
        "The new one is nowhere near a football ground and is also, it turns out, not very good. You miss a day's training with your face numb. But nobody photographs you, and that was the point.",
        { fans: 3, fitness: -2, trust: 2 },
      ],
    ],
    { when: (g) => g.age >= 18 },
  ),
  ver(
    "their_manager",
    "[An Admirer|Kind Words|He Said What]",
    "The manager of {rival} has been asked about you in a press conference and has said, with a small smile, that you are 'the one player in that side we would take tomorrow'. He knows exactly what he is doing. It is on every back page. {mgr} has read all of them and has drawn a moustache on one.",
    [
      [
        "Thank him for the compliment. Then mention the league table.",
        "You say it is always nice to be admired by people who are looking up at you. Or down; you check first. Either way it is the quote of the week and the whole thing becomes his problem instead of yours.",
        { fans: 10, media: 7, trust: 3 },
        {
          c: { cat: "ment", diff: -1, bonus: { Showman: 12, Maverick: 6 } },
          l: [
            "You say you are flattered. That is the whole quote, because that is the only part they print. 'FLATTERED' is nine letters and fills a back page very nicely.",
            { fans: -8, trust: -4, media: 6 },
          ],
        },
      ],
      [
        "Let {mgr} answer it. It was aimed at him.",
        "He answers it on Friday, at length, with the moustache picture in his pocket. It is a masterpiece of saying nothing in four hundred words. He thanks you afterwards for leaving it alone.",
        { trust: 8, morale: 3 },
      ],
      [
        "Answer on the pitch. You play them soon enough.",
        "You put it on the wall by your peg and leave it there. When the fixture comes you are the best player on either side, and his smile in the technical area is a little smaller.",
        { form: 7, fans: 6, confidence: 6 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Professional: 6, Leader: 8 } },
          l: [
            "You put it on the wall by your peg. When the fixture comes you try to win it on your own, and he is proved right about you in the worst possible way: you are the one who stands out.",
            { form: -6, confidence: -5 },
          ],
        },
      ],
    ],
  ),
  ver(
    "family_hears",
    "[{Parent} Has Heard Something|The Phone Call|Is It True]",
    "The rumour reaches {parent} before it reaches you. {ParHe} has it from a neighbour, who has it from a taxi driver, who had a man in the back who works at {rival}: you are signing for them on Thursday. {Parent} has not slept. {ParHe} has told everybody {parHe} knows that you play for {club}, and wants to know what to tell people at the shop.",
    [
      [
        "Tell {parHim} it's rubbish, and to tell the shop so.",
        "{ParHe} tells the shop, the bus stop and the taxi driver, by name. The rumour is dead by the weekend, killed at source. No press officer in the country could have done it quicker.",
        { fans: 6, morale: 6, trust: 3 },
      ],
      [
        "Ask {parHim} what {parHe}'d say if it were true.",
        "There is a long pause on the line. Then {parHe} says {parHe}'d still come, and sit in the wrong end, and not enjoy it. You have never been offered anything bigger. You stay where you are.",
        { morale: 9, confidence: 4, legacy: 1 },
      ],
      [
        "Find out who the man in the taxi was.",
        "He is a groundsman. He heard it from a steward. The steward made it up to win an argument. You have spent two days on it and played a match in between with your mind on a taxi.",
        { form: -3, morale: 2 },
        {
          c: { cat: "ment", diff: 2, bonus: { Professional: 6 } },
          l: [
            "You ring round until somebody at {rival} hears that you have been ringing round, and draws the obvious conclusion. Now there is a real rumour, and you started it.",
            { fans: -7, trust: -5, media: 5 },
          ],
        },
      ],
    ],
    { when: (g) => !abroad(g) },
  ),
  ver(
    "the_bid",
    "[A Real One|Headed Notepaper|Rejected Out Of Hand]",
    "This one is not a rumour. {rival} have put in a bid, in writing, and {club} have turned it down in eleven minutes and leaked the fact in twelve. Nobody asked you. The statement says you are 'not for sale at any price', which is the first time anybody at the club has suggested you have a price at all. {agent} wants to know how you feel about being property.",
    [
      [
        "Feel fine about it. Go and train.",
        "You say it was never a question and mean it. The supporters sing about it for a month. The chairman, who enjoys being a man who turns down bids, stops to talk to you in the corridor for the first time.",
        { fans: 10, trust: 7, morale: 3 },
      ],
      [
        "Ask {club} what 'any price' is worth in wages.",
        "There is a meeting. It is civil. If you are worth turning that down for, {agent} says, you are worth more than you are on, and the chairman cannot find the hole in it. He tries for forty minutes.",
        { moneyW: 7, trust: -3, media: 3 },
        {
          c: { cat: "ment", diff: 0, bonus: { Maverick: 8, Professional: 4 } },
          l: [
            "There is a meeting. It is less civil. The chairman's view is that you have just been paid a compliment in public and have come back asking for a receipt.",
            { trust: -8, fans: -3, morale: -3 },
          ],
        },
      ],
      [
        "Ask to see the letter. You'd like to know what they wrote.",
        "It is two lines and a fax number. You had imagined more. You ask if you can keep it and the secretary gives you a photocopy, which ends up framed in {parent}'s hall next to a swimming certificate.",
        { morale: 6, confidence: 5 },
      ],
    ],
    { when: (g) => (g.role === "Star" || g.role === "Starter") && g.age >= 20 },
  ),
]);
