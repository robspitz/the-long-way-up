import { addVersions } from "../../versions";
import { regular, senior, ver } from "./build";

/* Left out in a bad run: the teamsheet is only one of the ways a player finds out. */
addVersions("slump_dropped", [
  ver(
    "named",
    "[Named|On The Radio|He Said It Out Loud]",
    "{slumpL} defeats in the last eight. After the latest, {mgr} was asked on the radio what was going wrong, and for once he answered: he said your name. Not unkindly, and not quietly. You heard it in the car park from somebody else's car. On Friday you are not in the team. {mate} says he only said what everybody thinks, and then realises what he has said.",
    [
      [
        "Go and see him. Tell him to say it to your face next time.",
        "He says it to your face, with examples, and adds that he should have done that first. You are out for two games. You come back a player he talks to rather than about.",
        { trust: 8, confidence: 4, missed: 0.05, grow: "ment" },
        {
          c: { cat: "ment", diff: 1, bonus: { Leader: 10, Professional: 6 } },
          l: [
            "He says it to your face, and then says some more. Somebody in the corridor hears all of it. It is on the same radio station by Monday, and you are out of the side for a month.",
            { trust: -8, media: -4, missed: 0.09 },
          ],
        },
      ],
      [
        "Ring the radio station. Give your side of it.",
        "You are on air for four minutes and are reasonable for all of them. The phone-in takes your side. {mgr} does not, but he picks you again within a fortnight, because the alternative was picking somebody the phone-in had never heard of.",
        { fans: 7, media: 6, trust: -6, missed: 0.04 },
        {
          c: { cat: "ment", diff: -1, bonus: { Showman: 10, Maverick: 6 } },
          l: [
            "You are on air for four minutes and reasonable for two. The other two are replayed every hour until the weekend. The club fines you and {mgr} does not need to say anything else at all.",
            { trust: -12, media: -5, moneyW: -2, wageLinked: true, missed: 0.1 },
          ],
        },
      ],
      [
        "Say nothing. Play for the reserves on Tuesday and be the best man there.",
        "Forty people, a dog and a flask. You are the best man there by a distance and you treat it as though it matters, which the reserves notice. So does the coach who writes the report. You are back in on the Saturday week.",
        { form: 6, trust: 6, missed: 0.04 },
      ],
    ],
  ),
  ver(
    "the_kid_gets_it",
    "[Your Shirt, His Debut|The Lad Gets A Go|Freshen It Up]",
    "{slumpL} defeats in the last eight, and {mgr} has decided to 'freshen it up', which is a phrase with your name inside it. Your place goes to a lad of eighteen from the academy. He found out at the same time you did, from the same sheet of paper, and he has not been able to look at you since. His boots are brand new. He has put them on the wrong feet twice.",
    [
      [
        "Sit him down. Tell him everything you know about Saturday's lot.",
        "You give him twenty minutes on the man he will be up against: which way he turns, what he says, when he tires. The lad has a fine debut. He gives the match ball to you, in front of everybody, and {mgr} watches him do it.",
        { trust: 9, morale: 5, fans: 4, missed: 0.05, legacy: 1 },
      ],
      [
        "Say well done and leave it there. It's his day, not yours.",
        "You shake his hand, mean it, and take your seat. He does well enough. You are back in within three games, and the two of you have an understanding that never needs to be discussed.",
        { trust: 5, morale: 2, missed: 0.06 },
      ],
      [
        "Make sure everybody sees how hard you train this week.",
        "You are first out and last in, every day, in {mgr}'s eyeline. It is not subtle. It works: the lad plays one game, you play the next, and the fitness coach asks if you are all right.",
        { trust: 6, form: 5, fitness: -3, missed: 0.03 },
        {
          c: { cat: "phys", diff: 0, bonus: { Engine: 10, Professional: 8 } },
          l: [
            "You are first out and last in, and on the Thursday you pull up in a sprint nobody asked you to do. The lad keeps the shirt for a month. He is quite good.",
            { fitness: -7, confidence: -4, missed: 0.1 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 24 },
  ),
  ver(
    "asked",
    "[What Would You Do|An Honest Answer|He Asks First]",
    "{slumpL} defeats in the last eight. {mgr} calls you in on Thursday and, instead of telling you anything, asks. If you were him, he says, and you were looking at the last month, would you pick you? He has the statistics on the desk, face down. He waits. It is the longest silence you have sat through since your driving test.",
    [
      [
        "Tell him the truth: no. Not this week.",
        "He turns the statistics over. They agree with you. He says that in twenty years he has asked that question of nine players and you are the second to answer it properly. You miss one game and are captain for the next.",
        { trust: 12, confidence: 3, missed: 0.03, legacy: 1 },
      ],
      [
        "Tell him yes. And tell him why.",
        "You make the case: the two goals that weren't your fault, the ground you cover, who you are playing next to. He listens to the end. Then he picks you, and tells you that you now have to be right.",
        { trust: 5, confidence: 6, form: 4 },
        {
          c: { cat: "ment", diff: 1, bonus: { Leader: 8, Showman: 6, Maverick: 6 } },
          l: [
            "You make the case. He turns the statistics over and slides them across. There is not much to say after that. You are out for three weeks and the silence comes with you.",
            { trust: -6, confidence: -7, missed: 0.08 },
          ],
        },
      ],
      [
        "Ask him who he'd put in instead.",
        "He opens his mouth and shuts it again. There is nobody. You both know there is nobody. He drops you for one game, on principle, and the principle loses.",
        { trust: 3, confidence: 5, missed: 0.03 },
      ],
    ],
    { when: (g) => senior(g) && g.age >= 18 },
  ),
]);

/* A manager goes in a bad run, and a new one walks in. */
addVersions("slump_sack", [
  ver(
    "goodbye",
    "[He Came To Say Goodbye|Ten Minutes In The Dressing Room|Carrier Bags]",
    "{slumpL} defeats in the last eight, and that was that. {sackedMgr} has come in one last time to collect his things, which go into two carrier bags, and to say goodbye, which he does standing up, in under a minute, looking at the floor. Nobody knows what to do with their hands. The new man, {mgr}, is in the building already; you can see his car from the window.",
    [
      [
        "Walk him to his car. Carry one of the bags.",
        "You carry the bag with the photographs in it. He tells you in the car park what he thinks of you as a player, which is more than he ever managed in the job. {mgr} watches it from an upstairs window and decides something about you.",
        { morale: 6, trust: 6, legacy: 1 },
      ],
      [
        "Say thank you in front of the room. Somebody should.",
        "You say it in two sentences. There is a round of applause that starts late and goes on slightly too long, as these things do. He nods once and goes. Four of the squad tell you afterwards they had wanted to and hadn't.",
        { morale: 5, fans: 3, trust: 3 },
        {
          c: { cat: "ment", diff: -2, bonus: { Leader: 10, Professional: 6 } },
          l: [
            "You say it in two sentences, and {mgr} is standing in the doorway for both of them. He introduces himself to the room. He does not introduce himself to you.",
            { trust: -5, morale: 3 },
          ],
        },
      ],
      [
        "Stay out of it. Tie your boots.",
        "You tie your boots while it happens. It is nobody's finest hour. {mgr} takes training at ten, and by eleven you have remembered that a new manager is the one time in football everybody starts level.",
        { form: 4, confidence: 3, trust: 2 },
      ],
    ],
  ),
  ver(
    "five_minutes_each",
    "[Five Minutes Each|One At A Time|The Interviews]",
    "{slumpL} defeats in the last eight. {sackedMgr} went on the Monday. On the Tuesday the new man, {mgr}, sets up a table and two chairs in the boot room and sees the whole squad one at a time, five minutes each, in alphabetical order. Nobody comes out saying what was asked. When it is your turn he has one question: what is wrong with this team?",
    [
      [
        "Tell him. All of it, including your own part.",
        "You use the whole five minutes and one of his. He writes down three things and underlines one, and the one is about you. From the Saturday he plays you where you said you should have been playing all along.",
        { trust: 10, form: 5, confidence: 4 },
        {
          c: { cat: "ment", diff: 0, bonus: { Leader: 10, Professional: 8 } },
          l: [
            "You tell him all of it. He thanks you and underlines nothing. You find out later that nine other players told him the problem was you.",
            { trust: -5, confidence: -6 },
          ],
        },
      ],
      [
        "Tell him nothing is wrong that a win wouldn't fix.",
        "It is what a footballer is supposed to say and he has heard it fourteen times already this morning. He moves on to the next name. You start on Saturday, with everyone else who said it.",
        { trust: 2, morale: 2 },
      ],
      [
        "Ask him what he thinks, having watched the videos.",
        "He was not expecting to be interviewed. He tells you, in some detail, and it is sharper than anything you have heard at {club} all season. You leave after eleven minutes with a job to do and the feeling that this one might know what he is doing.",
        { trust: 6, confidence: 6, grow: "ment" },
      ],
    ],
  ),
  ver(
    "they_asked_you",
    "[They Asked The Senior Players|A Show Of Hands|The Boardroom, Again]",
    "{slumpL} defeats in the last eight. Before the board did anything they asked four senior players up to the boardroom, and you were one of the four. The question was put politely. Nobody quite answered it, and that was taken as an answer. {sackedMgr} was gone by the morning and he knows who was in the room. So does the new man, {mgr}, who has just walked in.",
    [
      [
        "Tell {mgr} yourself, before he hears it from somebody else.",
        "You tell him on the first day, in the corridor. He says he has been sacked twice on the say-so of people who never told him to his face, and that you have just made a better start than most. He does not say it will save you next time.",
        { trust: 8, confidence: 3 },
      ],
      [
        "Ring the man who has just gone. Tell him what you did and didn't say.",
        "He lets it ring for a long time. Then he answers and says he would have done the same at your age, and worse at his. You talk for ten minutes. It is the only honest conversation the two of you ever had.",
        { morale: 6, legacy: 1 },
        {
          c: { cat: "ment", diff: -2, bonus: { Professional: 8, Leader: 6 } },
          l: [
            "He answers on the second ring and says one sentence, which you would rather not repeat, and he is entitled to every word of it.",
            { morale: -7, confidence: -3 },
          ],
        },
      ],
      [
        "Say nothing to anybody. It's done. Win on Saturday.",
        "You put your head down. So do the other three. {club} win on Saturday, as clubs tend to the week after, and the whole business is filed under things that happen in football.",
        { form: 5, trust: 3, morale: -2 },
      ],
    ],
    { when: (g) => g.age >= 27 && regular(g) && g.clubSeasons >= 2 },
  ),
]);

/* A manager appointed in the summer is met before a ball is kicked. */
addVersions("new_gaffer", [
  ver(
    "the_scales",
    "[The Scales|Day One, 8 a.m.|Weighed And Found Wanting]",
    "The new manager of {club} is {mgr}, a {mgrStyle}, and the first thing he has done is put a set of scales in the corridor. Everybody is weighed on the first morning back, in front of everybody else, and the numbers go on a whiteboard. You have had a good summer. The scales are about to tell the whole squad how good.",
    [
      [
        "Get on. Take it. Be under by the end of the month.",
        "The number gets a low whistle from {mate}. You say nothing, eat like a monk for four weeks and are the lightest you have been in years. {mgr} rubs your name off the board himself and does not put it back.",
        { fitness: 6, trust: 8, morale: -2 },
        {
          c: { cat: "phys", diff: 0, bonus: { Professional: 12, Engine: 8 } },
          l: [
            "The number gets a low whistle. You eat like a monk for four days and like a man who has been a monk for four days on the fifth. Your name is still on the board in September. He has underlined it.",
            { trust: -5, fitness: -3, confidence: -3 },
          ],
        },
      ],
      [
        "Point out that the scales are on a slope.",
        "They are on a slope. The corridor has always had a slope. The physio checks with a spirit level and the whole board is wiped. {mgr} looks at you for some time and says that he likes a player who reads the small print.",
        { trust: 5, morale: 7, fans: 2 },
        {
          c: { cat: "ment", diff: -1, bonus: { Maverick: 10, Showman: 8 } },
          l: [
            "They are on a slope. He has them moved to the flat, and weighs you again, alone, with the squad watching. It is worse on the flat.",
            { trust: -6, confidence: -4 },
          ],
        },
      ],
      [
        "Ask him what he weighs.",
        "There is a silence. Then he takes his shoes off and gets on. He is over too. His name goes on the board with everybody else's, and the squad decide on the spot that he will do.",
        { morale: 8, trust: 3 },
      ],
    ],
    { when: (g) => g.age >= 22 },
  ),
  ver(
    "new_position",
    "[A Thought He's Had|Somewhere Else On The Pitch|An Experiment]",
    "{mgr} has taken over at {club}. He is a {mgrStyle} and he has watched every game from last season, twice, with a notebook. On the second day he takes you to one side and says he has had a thought. The thought is that you have been playing in the wrong place for your whole career. He would like to try you somewhere else in the friendlies. He draws it on his hand.",
    [
      [
        "Try it. He might be the first person to be right about you.",
        "It is strange for three games, like writing with the other hand. In the fourth, something opens up that you have never seen from where you usually stand. You go back to your old position for the season, but you play it like a man who has looked at it from outside.",
        { trust: 8, grow: "ment", confidence: 4 },
        {
          c: { cat: "ment", diff: 0, bonus: { Professional: 8, Technician: 6, Playmaker: 6 } },
          l: [
            "It is strange for three games and stranger in the fourth. You are caught in the wrong place for two goals in a friendly against a pub. He crosses something out in the notebook, and you are back where you started, minus a month.",
            { trust: -3, confidence: -5, form: -3 },
          ],
        },
      ],
      [
        "Tell him, politely, where you play and why.",
        "You give him the reasons in order. He hears them out and says that is the first time a player has talked him out of an idea, and that he will not make a habit of it. The hand is washed. You start the season where you always have.",
        { trust: 5, confidence: 5 },
        {
          c: { cat: "ment", diff: 1, bonus: { Leader: 10, Maverick: 4 } },
          l: [
            "You give him the reasons. He says players always have reasons. You spend pre-season in your own position, in the second string, while somebody else tries his idea and makes it work.",
            { trust: -7, morale: -4 },
          ],
        },
      ],
      [
        "Ask who else he's had a thought about.",
        "Everybody, it turns out. The goalkeeper is to try playing further forward and {mate} is to try not talking. You are not being singled out; you are being managed. That is oddly restful, and you get on with it.",
        { morale: 6, trust: 4 },
      ],
    ],
    { when: (g) => g.player.position !== "GK" },
  ),
  ver(
    "the_names",
    "[Who Are The Problems|Off The Record|A Cup Of Tea]",
    "The new man at {club} is {mgr}: a {mgrStyle}, recently arrived, still finding the light switches. He has asked you in for a cup of tea because, he says, you have been here long enough to know where the bodies are buried. He would like to know who in the dressing room he can rely on. Then, stirring, he asks who he can't. He has a pen. He has not yet picked it up.",
    [
      [
        "Give him the first list. Not the second.",
        "You name six men he can build on and tell him he can find the rest out for himself, as you had to. He picks the pen up, writes the six and puts it down again. He says that is exactly what he would have said in your chair.",
        { trust: 9, morale: 3, legacy: 1 },
      ],
      [
        "Give him both. It's his job to know.",
        "He writes for some time. Two players are gone by the end of the window and the place is better for it, and nobody ever learns where he got his information. You know, though. You check the team sheet a little more carefully from then on.",
        { trust: 10, morale: -5, form: 3 },
        {
          c: { cat: "ment", diff: 0, bonus: { Professional: 6, Leader: 4 } },
          l: [
            "He writes for some time. By Friday everybody in the building knows who gave him the names, because he has told them: he wanted to see what you would all do about it. It is a long month.",
            { trust: 3, morale: -9, fans: -2 },
          ],
        },
      ],
      [
        "Tell him the only problem last year was the manager.",
        "He laughs, properly, for the first time since he arrived. Then he stops, and asks what the last man got wrong, and you tell him that instead. It is a far more useful conversation than the one he had planned.",
        { trust: 6, morale: 5, grow: "ment" },
      ],
    ],
    { when: (g) => g.clubSeasons >= 3 && g.age >= 24 },
  ),
]);
