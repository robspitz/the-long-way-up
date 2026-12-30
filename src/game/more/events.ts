import { isAbroadNow, myClub } from "../core";
import type { CardDef, Game } from "../types";
import { card } from "./build";

const top = (g: Game) => myClub(g).league.base >= 68;
const low = (g: Game) => myClub(g).league.base < 60;
const senior = (g: Game) => g.age >= 27;
const young = (g: Game) => g.age <= 21;
const regular = (g: Game) => g.role === "Starter" || g.role === "Star";

/** The second helping of everyday events: dressing room, manager, fans, press, money, agent, rival. */
export const MORE_EVENTS: CardDef[] = [
  /* ---- dressing room ---- */
  card(
    "x_music",
    "The Speaker",
    "The dressing-room speaker has changed hands. {mate} has been playing the same forty minutes of [drum and bass|country and western|a podcast about cold water] since Monday, at a volume that has loosened a tile. Morale is suffering. So is the tile.",
    [
      [
        "Take the speaker. Become the DJ.",
        "You put on something everybody's mum likes. Within a week the whole squad is singing the chorus in the tunnel. {mate} sulks until you let him have Fridays.",
        { morale: 6, trust: 2 },
        {
          c: { cat: "ment", bonus: { Showman: 12, Leader: 8 } },
          l: [
            "Your playlist lasts one song. A boot is thrown, accurately. {mate} is back in charge by lunchtime and has turned it up.",
            { morale: -3 },
          ],
        },
      ],
      [
        "Buy headphones. Say nothing.",
        "You sit in a small private silence while the tile comes loose around you. {mgr} asks what you're listening to. Nothing, you say. He nods as if that were the correct answer.",
        { morale: 2, confidence: 2 },
      ],
    ],
  ),
  card(
    "x_fines",
    "The Fines Sheet",
    "The captain has asked you to run the fines this season: late for the bus, wrong socks, phone at the dinner table, the lot. It is an honour, of a sort, and a certain way to be disliked by Friday.",
    [
      [
        "Run it properly. No exceptions, including the captain.",
        "You fine the captain on day two, for flip-flops. There is a silence, and then he pays, and after that everybody does. The kitty funds the best night out the squad has had in years.",
        { trust: 5, morale: 6, legacy: 1 },
        {
          c: { cat: "ment", bonus: { Professional: 12, Leader: 10 } },
          l: [
            "You fine the captain on day two. He does not pay. Nobody pays after that either, and by October the sheet is being used to wedge a door.",
            { trust: -3, morale: -3 },
          ],
        },
      ],
      [
        "Run it as a comedy. Invent offences.",
        "'Excessive hair product.' 'Laughing at own joke.' 'Being {mate}.' The sheet is read out every Friday and is the best five minutes of the week.",
        { morale: 8, fans: 2 },
        { only: ["Showman", "Maverick"] },
      ],
      [
        "Pass it to someone who wants it.",
        "{mate} takes it on and turns out to be a tyrant. You are his first fine, for 'ducking responsibility'. Fair.",
        { morale: -1 },
      ],
    ],
  ),
  card(
    "x_new_signing",
    "The New Lad",
    "A new signing has arrived [with eleven suitcases and a personal chef|speaking none of the language and smiling at everything|having cost more than the main stand]. He has been given the peg next to yours. He plays in your position.",
    [
      [
        "Look after him. Show him where everything is.",
        "You show him the canteen, the physio's good side and which of the coaches to avoid before ten. He takes your shirt for three weeks and then gives it back, and says in front of everyone that he'd have been lost without you.",
        { trust: 6, morale: 4, legacy: 1 },
      ],
      [
        "Be polite. And train like a man possessed.",
        "You give him nothing in training and the benefit of the doubt everywhere else. By the end of the month {mgr} has a problem, which is the right kind of problem to give him.",
        { form: 6, trust: 4, fitness: -2 },
        {
          c: { cat: "phys", bonus: { Engine: 10, Professional: 8 } },
          l: [
            "You train so hard you tweak something on the Thursday. He starts on the Saturday and scores. You clap from the bench, with feeling.",
            { form: -4, fitness: -4 },
          ],
        },
      ],
    ],
  ),
  card(
    "x_kit_man",
    "The Kit Man's Birthday",
    "The kit man is sixty. He has washed this club's shirts for thirty-one years and has never once been thanked without a joke attached. The lads are having a whip-round. The envelope has reached you and it is thin.",
    [
      [
        "Top it up properly ({cost}).",
        "The squad sends him and his wife somewhere warm for a fortnight. He comes back brown, suspicious, and with your boots cleaner than they have ever been.",
        { moneyW: -1, morale: 6, trust: 3, legacy: 1 },
      ],
      [
        "Organise something he'd actually like.",
        "You find out he has never watched a game from the stand. You get him a seat in the directors' box, a pie and a programme. He complains about the view for ninety minutes and is seen wiping his eyes.",
        { morale: 8, fans: 3 },
        {
          c: { cat: "ment", bonus: { Quiet: 8, Professional: 8 } },
          l: [
            "You arrange a surprise party. He hates surprises and parties. He leaves after ten minutes to check the tumble dryer.",
            { morale: -1 },
          ],
        },
      ],
    ],
  ),
  card(
    "x_initiation",
    "The Song",
    "It is a new signing's first away trip and tradition demands a song, standing on a chair, at dinner. Tonight's victim is eighteen and has gone the colour of the tablecloth. He is looking at you.",
    [
      [
        "Stand up and sing it with him.",
        "You climb on the next chair and do the harmony, badly. The room joins in by the second verse. He is one of the lads by pudding, and never forgets who got on the chair.",
        { morale: 7, trust: 3, legacy: 1 },
      ],
      [
        "Heckle. It's character-building.",
        "He gets through it, just. The room cheers. He doesn't speak to you for a fortnight, and when he does it is to nutmeg you in training.",
        { morale: 2, trust: -1 },
      ],
    ],
    { when: (g) => g.clubSeasons >= 1 && g.age >= 20 },
  ),
  card(
    "x_training_scrap",
    "Handbags",
    "Thursday's small-sided game has turned. {mate} has gone through the back of you twice and, the second time, enjoyed it. The coaches have suddenly found the far touchline very interesting.",
    [
      [
        "Leave one on him. Fairly. Ish.",
        "Next tackle, you arrive a fraction early and with all of yourself. He gets up, looks at you, and offers a hand. You are best mates by the showers. {mgr} calls it 'a bit of edge'.",
        { trust: 4, form: 3, morale: 2 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 12, Engine: 6 } },
          l: [
            "You arrive late, he arrives later, and both of you miss Saturday with dead legs. {mgr} fines you each a week and makes you room together.",
            { moneyW: -1, wageLinked: true, trust: -5, fitness: -4 },
          ],
        },
      ],
      [
        "Nutmeg him. Say nothing.",
        "Through his legs, and gone. The whole pitch makes the noise. He chases you for forty yards and can't catch you, which is its own kind of answer.",
        { confidence: 6, morale: 4 },
        {
          c: { cat: "tech", bonus: { Technician: 10, Maverick: 10, Showman: 6 } },
          l: [
            "You try it. He closes his legs. You try to pretend you meant a pass.",
            { confidence: -3 },
          ],
        },
      ],
      [
        "Walk away. Tell him after, quietly.",
        "In the car park you tell him the next one costs him. He says fair enough. It turns out his dog died on Tuesday. You go for a coffee.",
        { trust: 3, morale: 3 },
      ],
    ],
  ),
  card(
    "x_room_mate",
    "Room 214",
    "Away trips mean sharing, and your room-mate {mate} [sleeps with the television on|rings his mum for an hour at midnight|irons everything, including socks, at six in the morning]. You have had four hours' sleep before each of the last three away games.",
    [
      [
        "Ask the club for a single room.",
        "The team manager sighs as if you had asked for a helicopter, and then finds one. You sleep nine hours and play like it.",
        { form: 5, fitness: 3, morale: -1 },
        {
          c: { cat: "ment", p: (g) => 0.35 + g.meters.trust / 200 },
          l: [
            "Single rooms are for the captain and the goalkeeper, you are told. {mate} hears you asked. The television is louder that night.",
            { morale: -3 },
          ],
        },
      ],
      [
        "Put up with it. Buy earplugs and a mask.",
        "You look like a man on a long-haul flight and sleep like one. {mate} takes a photograph, naturally, and it is on the group chat before breakfast.",
        { fitness: 2, morale: 2 },
      ],
    ],
  ),
  card(
    "x_captain_vote",
    "A Show Of Hands",
    "The captain has gone in the summer and {mgr}, who thinks of himself as a democrat, is letting the squad vote for a new one. Your name has been mentioned. So has {mate}'s, mostly by {mate}.",
    [
      [
        "Stand. Say why, in one minute.",
        "You say you'll be first in and last out, and that the fines will be fair. You win by four votes. The armband is too big, as they always are. You grow into it.",
        { trust: 8, fans: 6, legacy: 2, confidence: 6 },
        {
          c: { cat: "ment", bonus: { Leader: 16, Professional: 8 } },
          l: [
            "You get three votes, one of them your own. {mate} is captain. His first act is to move the pre-match meal by half an hour. You find you mind.",
            { confidence: -4, morale: -3 },
          ],
        },
      ],
      [
        "Back {mate}, loudly.",
        "He wins, and makes you vice-captain on the spot. You do most of the work and none of the coin tosses, which suits you fine.",
        { trust: 5, morale: 3 },
      ],
    ],
    { when: (g) => senior(g) && regular(g) && g.clubSeasons >= 2 },
  ),
  card(
    "x_secret_santa",
    "The Draw",
    "The squad is doing a gift draw and you have pulled out {mgr}. Budget: twenty. Last year somebody gave him a book on tactics, as a joke, and didn't play again until March.",
    [
      [
        "Play it safe. A decent bottle.",
        "He says 'very nice' and puts it in his drawer with the others. You start on Saturday.",
        { trust: 2 },
      ],
      [
        "Risk it. A framed photo of his worst touchline tantrum.",
        "A silence. Then he laughs, properly, for the first time since August, and hangs it in his office. It is still there when he leaves.",
        { trust: 8, morale: 6 },
        {
          c: { cat: "ment", bonus: { Showman: 12, Maverick: 8 } },
          l: [
            "A silence. It stays a silence. The photograph is not seen again, and for three weeks neither are you.",
            { trust: -7 },
          ],
        },
      ],
    ],
  ),
  card(
    "x_gym_record",
    "The Board",
    "There is a whiteboard in the gym with the squad's records on it. {mate} has held the [bleep test|plank|standing jump] record for four years and mentions it, on average, daily. The fitness coach has just told you that you were six seconds off it.",
    [
      [
        "Go for it. Friday, in front of everyone.",
        "The whole squad comes to watch. You beat it by two seconds and are sick in a bin. {mate} shakes your hand and books the gym for Monday.",
        { fitness: 5, confidence: 6, grow: "phys" },
        {
          c: { cat: "phys", bonus: { Engine: 14, "Brick Wall": 6 } },
          l: [
            "You go off too fast and blow up with a minute left. {mate} writes the gap on the board, with an exclamation mark.",
            { fitness: 2, confidence: -3 },
          ],
        },
      ],
      [
        "Leave him his record. Some things matter to people.",
        "You tell the fitness coach to keep it between you. {mate} goes on mentioning it daily and you find it, on the whole, restful.",
        { morale: 3, trust: 1 },
      ],
    ],
  ),
  /* ---- manager ---- */
  card(
    "x_video",
    "The Clip",
    "Monday video session. {mgr} has paused the footage on a still of you, [pointing|walking|apparently tying a lace] while the man you were marking scores. He has let the still sit there for some time.",
    [
      [
        "Hold your hand up. 'That's on me.'",
        "He nods and moves on to the next clip, which is {mate} doing something worse. Owning it took four seconds and bought you a month.",
        { trust: 6, morale: 1 },
      ],
      [
        "Explain what you were actually doing.",
        "You talk him through the shape, the runner and who should have passed him on. He rewinds, watches, and says 'he's right, you know'. The full-back does not thank you.",
        { trust: 5, confidence: 4 },
        {
          c: { cat: "ment", bonus: { Playmaker: 10, Professional: 8, Leader: 6 } },
          l: [
            "You explain. He lets you finish, and then plays it again, slowly, twice. The room has never been so quiet.",
            { trust: -5, confidence: -3 },
          ],
        },
      ],
    ],
    { when: (g) => g.role !== "Bench" && g.player.position !== "GK" },
  ),
  card(
    "x_position_change",
    "A Different Shirt",
    "{mgr} has had an idea. He has had it in the bath, he says, which is where the good ones come. He wants to try you in a different position for a month: [further forward|deeper|on the other side]. He is drawing it on a napkin.",
    [
      [
        "Go with it. Learn the job.",
        "You spend a month asking the coaches daft questions and watching videos of other people. It half works. You come out of it a better player in your own position, which may have been the idea all along.",
        { trust: 6, grow: "ment", form: 2 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Playmaker: 6 } },
          l: [
            "You spend a month in the wrong place at the wrong time. He abandons it without a word. The napkin goes in the bin.",
            { form: -5, confidence: -3, trust: 2 },
          ],
        },
      ],
      [
        "Tell him you'd rather be good at one thing.",
        "He looks hurt, as people do about bath ideas. He tries it with {mate} instead, and it is a disaster, and he is rather grateful.",
        { trust: -2, confidence: 2 },
      ],
    ],
    { when: (g) => g.player.position !== "GK" },
  ),
  card(
    "x_open_door",
    "The Open Door",
    "{mgr} says his door is always open. It is, literally, open. You have not started for three weeks and nobody has said why. Through the door you can see him eating a sandwich.",
    [
      [
        "Go in. Ask what you need to do.",
        "He puts the sandwich down. He gives you two things, both fair. You do them for a fortnight and are back in the side, and he tells the press you 'forced his hand'.",
        { trust: 7, form: 4 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Leader: 6 } },
          l: [
            "He says you're 'in his thoughts'. Nothing changes. But he knows your face now, which with this one is half the battle.",
            { trust: 2, morale: -2 },
          ],
        },
      ],
      [
        "Let your football do the talking, in training.",
        "You are unplayable on Tuesday and Thursday. On Friday the team is read out and you are in it. He never mentions the three weeks and neither do you.",
        { form: 6, trust: 4 },
        {
          c: { cat: "ovr", bonus: { Engine: 8, Technician: 6 } },
          l: [
            "You are very good on Tuesday. On Thursday you try too hard and kick {mate}. The three weeks become five.",
            { trust: -3, morale: -3 },
          ],
        },
      ],
    ],
    { when: (g) => g.role === "Rotation" || g.role === "Bench" },
  ),
  card(
    "x_gaffer_pressure",
    "Three Games",
    "The papers say {mgr} has three games to save his job. He has started wearing a tie. This morning he asked you, in the corridor, as if it were a casual thing, whether the lads are still with him.",
    [
      [
        "Tell him the truth: mostly.",
        "He takes it well. He changes two things the squad had been muttering about, and {club} win two of the three. He stays. He does not forget who told him.",
        { trust: 10, morale: 4 },
        {
          c: { cat: "ment", bonus: { Leader: 10, Quiet: 6 } },
          l: [
            "He takes it badly, and asks who. You don't say. He looks at you differently for the rest of his time here, which is three games.",
            { trust: -6 },
          ],
        },
      ],
      [
        "Tell him what he needs to hear.",
        "'Every one of them, gaffer.' He squares his shoulders. Whatever happens next, he walked into that dressing room standing up straight.",
        { trust: 5, morale: 1 },
      ],
    ],
  ),
  card(
    "x_day_off",
    "The Day Off",
    "{club} have won three in a row and the lads have sent you, as the one {mgr} likes, to ask for Monday off. He is in a good mood. He is, however, a man who has never once in his life had a day off himself.",
    [
      [
        "Ask straight. 'We've earned it.'",
        "He pretends to think. 'Tuesday as well,' he says, 'but if we lose Saturday you're all in at six.' You are carried back to the dressing room.",
        { morale: 9, trust: 2 },
        {
          c: { cat: "ment", bonus: { Leader: 10, Showman: 8 } },
          l: [
            "He says the day off is when you've won four. You report back. A boot is thrown, though not hard.",
            { morale: -2 },
          ],
        },
      ],
      [
        "Don't ask. Tell the lads he said no.",
        "They groan and train well on Monday, and {club} win again. You have, you realise, just done some management.",
        { form: 3, trust: 3, morale: -2 },
      ],
    ],
  ),
  card(
    "x_assistant",
    "The Number Two",
    "The assistant manager, who does the actual coaching, has been offered a job in charge of his own club. He has asked you, privately, whether he should take it, and whether you would come with him.",
    [
      [
        "Tell him to go. And that you're staying.",
        "He goes. He is very good at it. He rings you every summer for ten years to ask if you've changed your mind, and it becomes a sort of friendship.",
        { morale: 3, legacy: 1 },
      ],
      [
        "Tell {mgr} what he's about to lose.",
        "{mgr} goes upstairs and comes down with a pay rise for his number two, who stays, furious and grateful. Training remains good. You have made a complicated friend.",
        { trust: 6, form: 3 },
        {
          c: { cat: "ment", bonus: { Professional: 8, Leader: 8 } },
          l: [
            "{mgr} shrugs and lets him go. The new assistant believes in running. Just running.",
            { fitness: 2, morale: -4 },
          ],
        },
      ],
    ],
    { when: senior },
  ),
  /* ---- fans ---- */
  card(
    "x_fan_letter",
    "A Letter",
    "A letter has come to the ground, in careful handwriting. A supporter, eighty-four, who has not missed a home game since he was nine, is in hospital and will miss Saturday. His granddaughter asks, without much hope, if somebody could sign something.",
    [
      [
        "Go and see him. Take the shirt from Saturday.",
        "You sit by the bed for an hour and are told, in detail, about a centre-half from 1962 who was better than you. He is right, probably. The granddaughter sends a photograph of the shirt on the wall.",
        {
          fans: 10,
          morale: 8,
          legacy: 1,
          memory: "Sat with an old supporter in hospital and was told about the 1962 side.",
        },
      ],
      [
        "Get the whole squad to sign a ball. Send it today.",
        "It goes by courier with a note from the captain. A reply comes a fortnight later: he's home, and he thinks the midfield is too slow.",
        { fans: 6, morale: 3 },
      ],
    ],
  ),
  card(
    "x_boo_boys",
    "Section 114",
    "There is a corner of the home end that has decided it is your fault. Every loose touch gets a groan with your name on it. Today your [mum|dad|nan] was sitting four rows in front of them.",
    [
      [
        "Answer them on the pitch.",
        "Next home game you are everywhere. With ten minutes left Section 114 is singing your name, without irony, having forgotten it ever did anything else.",
        { fans: 12, confidence: 8, form: 5 },
        {
          c: { cat: "ovr", bonus: { Leader: 8, Engine: 6, Professional: 6 } },
          l: [
            "You try too hard and it gets worse. {mgr} takes you off at the hour, for your own sake, and the applause from 114 is the wrong kind.",
            { fans: -5, confidence: -6 },
          ],
        },
      ],
      [
        "Go to the supporters' club meeting. Take questions.",
        "A Thursday night, forty people, strong tea. You answer everything, including the one about your first touch. A man from 114 buys you a drink. It turns out he just wants to win, same as you.",
        { fans: 9, morale: 4, legacy: 1 },
        {
          c: { cat: "ment", bonus: { Leader: 8, Quiet: 4, Professional: 6 } },
          l: [
            "It goes on for three hours. Nobody is persuaded of anything, but they have had a good look at you, and the groans get a bit quieter.",
            { fans: 2 },
          ],
        },
      ],
    ],
    { when: (g) => g.meters.fans < 55 },
  ),
  card(
    "x_mascot",
    "The Mascot",
    "Today's match mascot is seven, is wearing a kit two sizes too big, and has chosen you to walk out with. In the tunnel she informs you that you are her second favourite, after {mate}, and that her dad says you don't track back.",
    [
      [
        "Promise her a goal. Or at least a tackle.",
        "You point at her in the stand after the best thing you do all day. She is in the paper on Monday, pointing back. Her dad has revised his opinion.",
        { fans: 8, morale: 6 },
        {
          c: { cat: "ovr", bonus: { Showman: 8 } },
          l: [
            "You do nothing worth pointing about. At full time she tells a steward you were 'all right'. From her, you gather, that is high praise.",
            { morale: 2 },
          ],
        },
      ],
      [
        "Give her your shirt at the end.",
        "It comes down past her knees. She wears it to school for a week and, you are later told, to bed. {mate} is now her second favourite.",
        { fans: 6, morale: 5 },
      ],
    ],
  ),
  card(
    "x_away_fans",
    "Four Hundred Miles",
    "A midweek away game at the other end of the country, a defeat, and two hundred and eleven of them came. The coach is waiting. They are still in the corner of the ground, singing at nobody.",
    [
      [
        "Go over. All of you. You'll make the others come.",
        "You drag the squad across the pitch and stand there and clap them, properly, for a full minute. Somebody's dad cries. The club refunds the tickets the next morning and says it was the players' idea.",
        { fans: 12, trust: 3, legacy: 1 },
        {
          c: { cat: "ment", bonus: { Leader: 12, Professional: 6 } },
          l: [
            "You go on your own. The rest are already on the bus. Two hundred and eleven people notice exactly who came and who didn't.",
            { fans: 8, trust: -2 },
          ],
        },
      ],
      [
        "Pay for their coach home ({cost}).",
        "You do it quietly through the supporters' liaison. It gets out anyway, because everything does. There is a flag with your face on it by the next away game. It isn't a good likeness.",
        { moneyW: -1, fans: 14, legacy: 1 },
      ],
    ],
  ),
  card(
    "x_chant_wrong",
    "The Song About You",
    "The fans have a song about you. It is to a good tune and it is catchy and it has, in the second line, your name pronounced wrong. It is on a T-shirt now.",
    [
      [
        "Leave it. It's theirs.",
        "You never correct it. Ten years on, your own mother is pronouncing it the song's way.",
        { fans: 6, morale: 2 },
      ],
      [
        "Post a video teaching them how to say it.",
        "It is funny, and you can laugh at yourself, and the clip does numbers. The song changes. The new version doesn't scan, and they sing it anyway, louder.",
        { fans: 8, media: 5, followers: 0.04 },
        {
          c: { cat: "ment", bonus: { Showman: 12 } },
          l: [
            "It comes across as a telling-off. The song continues, with the wrong name now sung slowly and deliberately.",
            { fans: -3, media: 3 },
          ],
        },
      ],
    ],
    { when: (g) => g.meters.fans >= 60 },
  ),
  card(
    "x_autograph_hunter",
    "The Man With The Folder",
    "There is a man outside the training ground every single morning with a folder of photographs for you to sign. Forty of them, today. He says they're for his nephew. His nephew, you have worked out, is an auction site.",
    [
      [
        "Sign one. Dedicate it, in big letters, 'To Kevin'.",
        "A dedicated photograph is worth nothing to anyone but Kevin. He looks at it for a long time. He is not there the next morning, or the one after.",
        { morale: 3, confidence: 2 },
      ],
      [
        "Sign the lot. It's his living, and it's a signature.",
        "He makes about a hundred and thirty out of you by the weekend. He also, when the papers come asking for dirt in a bad month, tells them you're a gentleman.",
        { fans: 3, media: 2 },
      ],
    ],
  ),
  /* ---- media and social ---- */
  card(
    "x_press_misquote",
    "What You Actually Said",
    "You gave a local reporter ten minutes after training. The headline reads as though you have demanded a transfer, criticised the pitch and insulted the chairman's wife. What you said was that you were 'happy enough'.",
    [
      [
        "Ring the reporter. Calmly.",
        "He is mortified, and twenty-three, and didn't write the headline. He runs the full transcript the next day. He is on your side for the rest of your career, and he ends up at a national.",
        { media: 6, trust: 3 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Quiet: 6 } },
          l: [
            "He says he stands by the story. You say something you shouldn't. That is the next day's headline.",
            { media: -4, trust: -3 },
          ],
        },
      ],
      [
        "Go and see the chairman before he reads it.",
        "You knock on his door with the paper in your hand. He has read it. He laughs, says his wife thought it was fair, and offers you a biscuit.",
        { trust: 5, morale: 2 },
      ],
    ],
  ),
  card(
    "x_podcast_guest",
    "Two Men And A Microphone",
    "A fans' podcast with a surprisingly large audience wants you on for an hour. They are funny, they know their football, and they have a segment called 'Defend Yourself' that has ended at least one career at this club.",
    [
      [
        "Go on. Be yourself.",
        "You are honest about the bad games and funny about the good ones. 'Defend Yourself' is about your penalty in the cup, and you don't. The clip goes everywhere. Section 114 has a new favourite.",
        { fans: 10, media: 8, followers: 0.06 },
        {
          c: { cat: "ment", bonus: { Showman: 10, Leader: 6, Quiet: -6 } },
          l: [
            "You give forty minutes of 'obviously' and 'at the end of the day'. They are kind about it. The episode is their least downloaded since the one about the car park.",
            { media: -2 },
          ],
        },
      ],
      [
        "Send {mate} instead.",
        "{mate} is a natural. {mate} now has a weekly slot, a sponsor and a catchphrase. You listen in the car, and it's good, which is annoying.",
        { morale: -1, trust: 1 },
      ],
    ],
  ),
  card(
    "x_viral_miss",
    "Fourteen Million Views",
    "Your miss on Saturday, [from two yards|into the car park|with the keeper on the floor], has been set to music. It has been set to several kinds of music. A fast-food chain has used it. Your nan has seen it.",
    [
      [
        "Post it yourself, first, with a joke.",
        "'Still in orbit.' The internet, which respects nothing except a person laughing at himself, moves on by Tuesday. A sponsor rings about a campaign.",
        { media: 8, confidence: 4, followers: 0.08 },
        {
          c: { cat: "ment", bonus: { Showman: 12, Maverick: 6 } },
          l: [
            "The joke doesn't land. It becomes the second thing they are laughing at.",
            { media: 2, confidence: -4 },
          ],
        },
      ],
      [
        "Phone off. Score on Saturday.",
        "You stay off everything for a week and bury one in the next game. Somebody sets that to music too, and it is a much better song.",
        { confidence: 6, form: 5 },
        {
          c: { cat: "ovr", bonus: { Professional: 8, Quiet: 8 } },
          l: [
            "The phone stays off. The goal doesn't come. But the internet has found a referee to laugh at by then, and lets you go.",
            { confidence: -2 },
          ],
        },
      ],
    ],
    { pos: ["CM", "AM", "W", "ST"] },
  ),
  card(
    "x_pundit_dig",
    "The Man On The Sofa",
    "A former player, now paid to have opinions on television, has spent four minutes of Saturday night on you. He used a pen on the screen. He drew a circle round you and then, for emphasis, another one.",
    [
      [
        "Say nothing. Keep the clip.",
        "You watch it once a week for a month. On the last day of the season you are in the team of the year and he says, on air, that he 'always rated him'.",
        { form: 5, confidence: 5 },
        {
          c: { cat: "ovr", bonus: { Professional: 10, Quiet: 8 } },
          l: [
            "You watch it once a week for a month, which turns out to be bad for a person.",
            { confidence: -5 },
          ],
        },
      ],
      [
        "Reply, politely, with his own career statistics.",
        "Eleven goals in nine seasons, and a red card you found on an old tape. The internet is delighted. He invites you on the show; you go; it is the best television either of you ever makes.",
        { media: 10, followers: 0.07, fans: 4 },
        {
          c: { cat: "ment", bonus: { Showman: 10, Maverick: 8 } },
          l: [
            "He replies with yours from this season. They are worse.",
            { media: 4, confidence: -4 },
          ],
        },
      ],
    ],
    { when: (g) => myClub(g).league.base >= 60 },
  ),
  card(
    "x_documentary",
    "Access All Areas",
    "A streaming company is making a documentary about {club}'s season. There are cameras in the dressing room, the canteen and, it is rumoured, the physio's. The director would like you to wear a microphone 'so people can see the real you'.",
    [
      [
        "Wear it. Forget it's there.",
        "You forget it's there. Episode three is mostly you. You come out of it as the heart of the place, and with a line about a corner flag that people shout at you in airports.",
        { media: 10, fans: 8, followers: 0.1 },
        {
          c: { cat: "ment", bonus: { Showman: 10, Leader: 8 } },
          l: [
            "You forget it's there. Episode three contains your full and frank views on {mate}'s first touch. Episode four contains {mate} finding out.",
            { media: 8, trust: -4, morale: -4 },
          ],
        },
      ],
      [
        "No microphone. Be seen, not heard.",
        "You appear in the background of eight episodes, carrying things and looking thoughtful. Reviewers call you 'an enigmatic presence'. It suits you.",
        { media: 3, confidence: 2 },
      ],
    ],
    { when: top },
  ),
  card(
    "x_local_radio",
    "The Phone-In",
    "It's after a bad defeat and you are driving home with the local radio phone-in on, which you know you shouldn't. A caller called Derek is on his third minute. He has your name, your wage, and a theory.",
    [
      [
        "Ring in. From the car.",
        "The presenter nearly falls off his chair. You tell Derek he's right about the second goal and wrong about the wage. Derek, live on air, asks if you'd sign his programme. The clip is played all week.",
        { fans: 10, media: 6 },
        {
          c: { cat: "ment", bonus: { Showman: 10, Leader: 8, Maverick: 6 } },
          l: [
            "You ring in. You are put on hold for nine minutes, and then the news comes on.",
            { morale: -2 },
          ],
        },
      ],
      [
        "Turn it off. Derek doesn't pick the team.",
        "You drive the rest of the way in silence. It's a nice road, as it happens. You'd never noticed.",
        { morale: 3, confidence: 2 },
      ],
    ],
  ),
  card(
    "x_boot_colour",
    "The Boots",
    "Your boot sponsor has sent this season's pair. They are [luminous pink|the yellow of a road sign|white, with your initials in gold]. {mgr} is on record as believing that boots should be black and that this is the last thing he and football agree about.",
    [
      [
        "Wear them. And play well enough to get away with it.",
        "You are man of the match in them. {mgr} says nothing. The kit man says the gaffer asked him, privately, whether they came in black.",
        { media: 4, confidence: 4, followers: 0.03 },
        {
          c: { cat: "ovr", bonus: { Showman: 8, Technician: 6 } },
          l: [
            "You have a stinker in them. They are visible from the back row, which is where {mgr} suggests you might watch the next one from.",
            { trust: -4, confidence: -3 },
          ],
        },
      ],
      [
        "Black them out with polish, like the old days.",
        "The sponsor is furious. {mgr} looks at your feet in the tunnel and gives one small nod. You start the next eleven games.",
        { trust: 6, media: -2 },
      ],
    ],
    { when: (g) => g.player.position !== "GK" && myClub(g).league.base >= 57 },
  ),
  /* ---- money ---- */
  card(
    "x_mate_loan",
    "A Favour",
    "{friend}, who you were at school with, needs [a deposit|to get a van back on the road|something he would rather not go into]. He has never asked you for anything. He is asking now, in a text four screens long, the last line of which is 'no worries if not'.",
    [
      [
        "Lend it. Don't mention it again ({cost}).",
        "He pays it back, a bit at a time, over three years, in cash, in envelopes, and is offended when you tell him to stop.",
        { moneyW: -1, morale: 5, legacy: 1 },
      ],
      [
        "Give it. Tell him it's a gift, so it can't go wrong ({cost}).",
        "He doesn't know what to say, so he says something rude, which is how you know it's all right. He is at every home game after that, in the same coat.",
        { moneyW: -1, morale: 6 },
      ],
      [
        "Say no, kindly.",
        "He says no worries. It is, slightly, a worry. You see less of him after that, and are never sure which of you is doing that.",
        { morale: -3 },
      ],
    ],
    { when: (g) => g.age >= 19 },
  ),
  card(
    "x_tax_letter",
    "A Brown Envelope",
    "A letter has arrived from the tax office. It is three pages long and uses the phrase 'our records indicate'. Your accountant, when you finally reach him, says 'ah'.",
    [
      [
        "Pay it. Then get a better accountant ({cost}).",
        "It hurts for a month. The new accountant is a woman called Brenda who looks at your receipts the way {mgr} looks at your first touch. You never get another envelope.",
        { moneyW: -2, wageLinked: true, morale: -2, confidence: 2 },
      ],
      [
        "Contest it. The old accountant says he has a scheme.",
        "The scheme has a name with 'Partners' in it. It works for two years.",
        { moneyW: 1, flag: "scheme" },
        {
          c: { cat: "ment", p: () => 0.4 },
          l: [
            "The scheme has a name with 'Partners' in it. The second letter is seven pages and is not from the tax office but from their solicitors.",
            { moneyW: -5, wageLinked: true, morale: -6, media: 3 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 22 && g.wage >= 3000 },
  ),
  card(
    "x_bonus_sheet",
    "Win Bonuses",
    "The squad's bonus sheet for the season is being negotiated, and as one of the senior lads you are in the room. The club has offered a decent sum for finishing high. The younger players, who are on less, want appearance money instead.",
    [
      [
        "Argue for the young ones. You've been them.",
        "The sheet goes the kids' way. It costs you a bit if the season goes well. Three of them come and thank you separately, each thinking he is the only one.",
        { trust: 5, morale: 5, legacy: 1, moneyW: -1 },
      ],
      [
        "Find a split. Something for everyone.",
        "An hour, a whiteboard, and you have both. The chief executive asks, on the way out, whether you've thought about what you'll do after football.",
        { trust: 6, morale: 4 },
        {
          c: { cat: "ment", bonus: { Leader: 10, Professional: 10, Playmaker: 4 } },
          l: [
            "An hour, a whiteboard, and nobody is happy. The club imposes its own sheet. You are blamed by both ends of the dressing room.",
            { morale: -4, trust: -2 },
          ],
        },
      ],
    ],
    { when: (g) => senior(g) && regular(g) },
  ),
  card(
    "x_car_dealer",
    "A Friend In The Trade",
    "A man who supplies cars to footballers has offered you [a sports car|a very large 4x4|something with doors that go upwards] for 'practically nothing a month'. All he asks is a photograph at the handover. The contract is nineteen pages.",
    [
      [
        "Read the nineteen pages.",
        "Page fourteen is where the money is. You hand the keys back and buy something sensible outright. He tells the next player you were 'difficult'.",
        { confidence: 3, morale: 1 },
      ],
      [
        "Sign. It's practically nothing.",
        "It is practically nothing for eleven months. In the twelfth there is a 'balloon payment', a phrase you had not previously met.",
        { moneyW: -4, wageLinked: true, media: 3, morale: -3 },
      ],
    ],
    { when: (g) => g.age >= 18 && g.age <= 25 && g.wage >= 1500 },
  ),
  card(
    "x_first_payslip",
    "The Payslip",
    "Your first proper payslip. You look at the top number and feel rich. You look at the bottom number and feel that somebody should be told. {Parent} has asked, as a matter of interest, what you intend to do about board.",
    [
      [
        "Hand over a third. It's what's done.",
        "{Parent} takes it without a word and, you find out years later, puts every penny of it in an account with your name on.",
        { morale: 5, legacy: 1 },
      ],
      [
        "Negotiate. You are, after all, a professional now.",
        "{Parent} listens to your opening offer and counters with the price of a flat. You settle on a third.",
        { morale: 3, confidence: 1 },
      ],
    ],
    { when: (g) => g.age <= 17 },
  ),
  /* ---- agent ---- */
  card(
    "x_agent_cut",
    "Fifteen Per Cent",
    "{agent} has sent over a new representation agreement. It is the same as the old one except for a single number, which has gone from ten to fifteen. He has put a sticky arrow where you sign.",
    [
      [
        "Ring him. Ten, or you walk.",
        "A long pause, a short laugh, and 'ten it is, you've been talking to somebody'. He respects you slightly more, and takes you slightly less for granted.",
        { confidence: 4, moneyW: 1 },
        {
          c: { cat: "ment", bonus: { Leader: 8, Professional: 8, Maverick: 6 } },
          l: [
            "He says twelve and a half is his final word and that he's got a kid at your old club who'd be glad of the attention. You sign at twelve and a half.",
            { confidence: -2 },
          ],
        },
      ],
      [
        "Sign it. He got you here.",
        "He sends a hamper. It contains a cheese you can't identify and a card that says 'onwards'.",
        { moneyW: -1, morale: 1 },
      ],
    ],
    { when: (g) => g.age >= 20 && g.wage >= 1000 },
  ),
  card(
    "x_agent_rumour",
    "A Source Close To The Player",
    "The papers have you 'unsettled' and 'attracting interest'. You are neither. The source close to the player, it does not take long to establish, is {agent}, who thinks a rumour does a new contract no harm.",
    [
      [
        "Tell him to stop. Now.",
        "He stops, with the air of a man whose art is not appreciated. You tell {mgr} yourself that there was nothing in it. {mgr} says he never reads them.",
        { trust: 5, media: -2 },
      ],
      [
        "Let it run. See what it shakes loose.",
        "By Friday the club has opened talks about improved terms. {agent} sends a single thumbs-up.",
        { wagePct: 0.08, trust: -3, fans: -3 },
        {
          c: { cat: "ovr", bonus: { Showman: 6 } },
          l: [
            "By Friday the supporters have decided you want out. Nobody opens talks about anything. The thumbs-up does not arrive.",
            { fans: -8, trust: -5 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 20 && regular(g) },
  ),
  card(
    "x_agent_holiday",
    "Out Of Office",
    "Your contract has a clause that has to be triggered by Friday. {agent} is on a boat. His phone goes to a message that begins 'I'm away from the desk', and there is, audibly, a seagull.",
    [
      [
        "Read the contract yourself. Do it yourself.",
        "It takes you an evening and a dictionary. You send the letter by recorded post. When {agent} gets back he says he 'had it in hand'. He did not.",
        { confidence: 6, grow: "ment" },
        {
          c: { cat: "ment", bonus: { Professional: 12 } },
          l: [
            "You send the letter to the wrong department. It is sorted out in the end, by the club secretary, who has been doing this since before you were born and is not impressed with either of you.",
            { morale: -2 },
          ],
        },
      ],
      [
        "Ring the boat until somebody answers.",
        "On the nineteenth call a deckhand picks up. {agent} does it from the harbour, in shorts, and bills you for the roaming.",
        { moneyW: -0.5, morale: 1 },
      ],
    ],
    { when: (g) => g.age >= 21 },
  ),
  card(
    "x_boot_room_offer",
    "A Word In Your Ear",
    "A man you don't know has stopped you in a hotel lobby. He represents 'a number of top players'. He says {agent} is 'a lovely fella, small-time'. He has a card, a tan, and a figure he says you ought to be on.",
    [
      [
        "Take the card. Tell {agent} about it.",
        "{agent} goes very quiet and then gets you a meeting upstairs within the week. Nothing sharpens an agent like another agent.",
        { trust: 1, wagePct: 0.05 },
      ],
      [
        "Tell him you're happy. Mean it.",
        "He shrugs and moves across the lobby to {mate}, who is not happy and has never been. {mate} has a new agent by the new year and a new club by the summer.",
        { morale: 3 },
      ],
    ],
    { when: (g) => g.age >= 21 && g.lastRating >= 6.9 },
  ),
  /* ---- rival ---- */
  card(
    "x_rival_award",
    "The Other Table",
    "The end-of-season awards dinner. {rivalP} is at the next table, collecting [young player of the year|players' player|goal of the season] for {rivalClub}. He has thanked his mum, his agent and God. He has now seen you.",
    [
      [
        "Go over. Shake his hand. Mean most of it.",
        "He is gracious, which is worse. You talk for ten minutes about a youth-team game neither of you has forgotten. You go home wanting it more than you have in years.",
        { form: 5, confidence: 3, morale: 2 },
      ],
      [
        "Raise a glass from where you are.",
        "He raises one back. The photograph of that is in every paper, under a headline with 'rivals' in it. Neither of you minds.",
        { media: 5, followers: 0.02 },
      ],
    ],
  ),
  card(
    "x_rival_interview",
    "What He Said",
    "{rivalP} has given an interview. Asked about the best players of his generation he listed five. You are not one of the five. Asked about you, specifically, he said you were 'a good pro'.",
    [
      [
        "Pin it up in your locker.",
        "'A good pro.' It is the first thing you see every morning for a season. It is your best one.",
        { form: 7, confidence: 5 },
        {
          c: { cat: "ovr", bonus: { Professional: 10, Engine: 6 } },
          l: [
            "You see it every morning. It starts, after a while, to sound about right, which is not what it was for.",
            { confidence: -4 },
          ],
        },
      ],
      [
        "Say something nice about him, in public. Kill him with it.",
        "You tell a reporter he's the best you've played against. It is true and it costs you nothing, and he has to ring you to say thanks, which costs him plenty.",
        { media: 5, morale: 4 },
      ],
    ],
  ),
  card(
    "x_rival_same_agent",
    "A Shared Interest",
    "{agent} has an announcement. He has signed a new client. He is very excited. The new client, he says, will 'open doors for both of you'. The new client is {rivalP}.",
    [
      [
        "Tell him to choose.",
        "He chooses you, after a pause that goes on a little longer than you would have liked.",
        { confidence: 4, trust: 1 },
        {
          c: { cat: "ovr", bonus: { Leader: 6, Showman: 6 } },
          l: [
            "He chooses {rivalP}, with real regret and a recommendation for a colleague. The colleague is fine. That is the word for him: fine.",
            { confidence: -5, agent: "new" },
          ],
        },
      ],
      [
        "Let it be. Use it.",
        "You now know {rivalP}'s wage to the pound. It is not as much more than yours as you'd feared. Somehow that helps.",
        { confidence: 3, morale: 1 },
      ],
    ],
    { when: (g) => g.age >= 22 },
  ),
  /* ---- odds and ends ---- */
  card(
    "x_charity_match",
    "For A Good Cause",
    "A charity match on Sunday: ex-players, a comedian, two actors and a man who won a singing contest. You are the only one still playing professionally. {mgr} has said you can go as long as you 'don't do anything stupid'.",
    [
      [
        "Play at half pace. Let the comedian score.",
        "You lay one on a plate for him from four yards and he misses, twice, and gets it at the third go. It is the happiest moment of his life. Forty thousand is raised.",
        { fans: 6, morale: 6, legacy: 1 },
      ],
      [
        "Play properly. You don't know another way.",
        "You help yourself to four goals and tackle a soap actor so hard his agent rings yours. The crowd loves it. The actor does not.",
        { fans: 4, media: 4 },
        {
          c: { cat: "phys", p: () => 0.75 },
          l: [
            "You get three and then, going for a fourth, turn your ankle on a charity pitch in front of a singing-contest winner. {mgr} uses the word 'stupid' eleven times.",
            { missed: 0.08, trust: -6 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 20 },
  ),
  card(
    "x_referee_chat",
    "The Man In Black",
    "You have been booked by the same referee in each of your last three meetings. He is in charge again on Saturday. You have just walked into the same café as him, and there is only one free table.",
    [
      [
        "Sit down. Talk about anything but football.",
        "He has a caravan and a daughter at university. You have a coffee. On Saturday you go through the back of someone in the fourth minute and get a talking-to and a small, private shake of the head.",
        { trust: 2, morale: 3 },
        {
          c: { cat: "ment", bonus: { Quiet: 8, Professional: 8, Leader: 4 } },
          l: [
            "You mention, lightly, the three bookings. He gets out a notebook. It is four on Saturday.",
            { morale: -2 },
          ],
        },
      ],
      [
        "Get your coffee to take away.",
        "You nod. He nods. On Saturday he books you in the eleventh minute, for consistency.",
        { morale: -1 },
      ],
    ],
  ),
  card(
    "x_youth_team_visit",
    "Back Where You Started",
    "The under-twelves coach at {club} has asked if you'd come and take a session. Twenty children, a bag of balls, and a set of parents on the touchline who have Views.",
    [
      [
        "Take it properly. Plan a session.",
        "You plan it on paper the night before. It goes well. One of the twenty asks how you get to be a footballer and you hear yourself say 'turn up', which is the truest thing you know.",
        { morale: 7, fans: 3, legacy: 1, grow: "ment" },
      ],
      [
        "Just play. Join in. Go in goal.",
        "You are megged by an eleven-year-old, who will dine out on it for the rest of his life. A parent has it on video. It gets more views than anything you have done in a real match.",
        { morale: 8, fans: 4, followers: 0.02 },
      ],
    ],
    { when: (g) => g.age >= 21 },
  ),
  card(
    "x_superstition",
    "The Left Sock",
    "You have put your left sock on first for nine games and {club} have not lost any of them. This morning, distracted, you put the right one on first. You have realised this in the tunnel.",
    [
      [
        "Go back and change them. The referee can wait.",
        "You do it in the tunnel, hopping. The captain watches without comment, having a thing about a lucky vest himself. {club} win. Obviously.",
        { confidence: 5, morale: 2 },
      ],
      [
        "It's a sock. Play.",
        "{club} lose. You know, as a rational adult, that it wasn't the sock. You put the left one on first for the rest of your career.",
        { confidence: -2 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Quiet: 6 } },
          l: [
            "{club} lose. You know, as a rational adult, that it wasn't the sock. You put the left one on first for the rest of your career.",
            { confidence: -4 },
          ],
        },
      ],
    ],
  ),
  card(
    "x_ground_staff",
    "The Groundsman",
    "The groundsman has asked to see you. He has been here since the old stand. He walks you to the edge of the six-yard box and points, without speaking, at a divot. It is, he believes, yours, from the warm-up.",
    [
      [
        "Apologise. Ask him how he keeps it like this.",
        "Forty minutes on drainage. You come away knowing which bits of the pitch hold up in the wet, and you use it for years. He nods at you after that, which is as near as he comes to friendship.",
        { trust: 2, grow: "ment", morale: 3 },
      ],
      [
        "Deny it. It was {mate}.",
        "He looks at your boots, then at the divot, then at you. He replaces it himself, slowly, in front of you. You have never felt smaller on a football pitch.",
        { morale: -3 },
      ],
    ],
  ),
  card(
    "x_low_pitch",
    "The Slope",
    "Saturday's away ground is famous for a pitch that drops six feet from one corner to the other, a dressing room with one working shower and a tea lady who decides who gets a biscuit. The lads are moaning already.",
    [
      [
        "Stop the moaning. It's the same for them.",
        "You say it once, at the front of the bus, and that is that. {club} kick down the slope second half and win. The tea lady gives you two biscuits and the others none.",
        { trust: 5, form: 4, morale: 3 },
        {
          c: { cat: "ment", bonus: { Leader: 12, "Brick Wall": 6 } },
          l: [
            "You say it. The moaning continues at a lower volume. {club} lose, uphill, in the last minute.",
            { morale: -3 },
          ],
        },
      ],
      [
        "Join in. It is a disgrace.",
        "A good moan, as a squad, is a kind of team-building. The shower runs cold. Somebody starts singing. You have had worse days.",
        { morale: 4 },
      ],
    ],
    { when: low },
  ),
  card(
    "x_wonderkid",
    "The Kid",
    "There is a sixteen-year-old training with the first team this week who is, frankly, better than he should be. He has just put you on your backside in front of everybody and then helped you up and called you 'sir'.",
    [
      [
        "Take him under your wing.",
        "You give him your number and tell him to ring if the agents start circling. He does. He goes on to play for his country, and in every interview he's asked who helped, he says the same name.",
        {
          morale: 6,
          legacy: 2,
          memory: "Looked after a sixteen-year-old who went on to play for his country.",
        },
      ],
      [
        "Put him on his backside next time.",
        "You do, fairly. He gets up grinning. It is the best thing anyone could have done for him and he says so, ten years later, in a book.",
        { confidence: 4, trust: 2 },
        {
          c: { cat: "phys", bonus: { "Brick Wall": 10, Engine: 6 } },
          l: [
            "You miss. He's gone. He says 'unlucky, sir' on the way back past.",
            { confidence: -4 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 26 },
  ),
  card(
    "x_first_interview",
    "Pitch-Side",
    "Your first live television interview, thirty seconds after the final whistle. There is a microphone, a light, and a man asking you to 'talk us through it'. Behind the camera {mate} is doing something with a water bottle.",
    [
      [
        "Keep it simple. Three clichés and out.",
        "'Obviously.' 'The lads.' 'Three points.' It is perfect. The press officer gives you a thumbs-up as if you had defused something.",
        { media: 3, trust: 2 },
      ],
      [
        "Say what you actually think.",
        "You say the first half was rubbish and the pitch was worse and you'd like a lie-down. It is the most honest interview of the season and they show it for a week.",
        { media: 8, fans: 5, followers: 0.04 },
        {
          c: { cat: "ment", bonus: { Showman: 10, Maverick: 8, Leader: 4 } },
          l: [
            "You say the referee was a disgrace. The letter from the authorities arrives on Wednesday.",
            { moneyW: -1, wageLinked: true, media: 4, trust: -3 },
          ],
        },
      ],
    ],
    { when: young },
  ),
];

const abroadNow = (g: Game) => isAbroadNow(g);

/** More of living somewhere that is not home. Nothing here assumes which country it is. */
export const MORE_ABROAD: CardDef[] = [
  card(
    "a_driving",
    "The Other Side Of The Road",
    "The club has given you a car. In {country} they drive [faster than you are used to|with the horn as a form of punctuation|as if the lines were a suggestion]. You have been to training four times and arrived shaking three of them.",
    [
      [
        "Learn it properly. Lessons, like a teenager.",
        "Your instructor is a retired bus driver who doesn't follow football. After six weeks you can do the big roundabout by the stadium without closing your eyes.",
        { settle: 10, confidence: 3 },
      ],
      [
        "Get a lift with {mate}.",
        "{mate} drives like everybody else here. But you learn the language from his radio and his opinions of other motorists, and both are extensive.",
        { settle: 6, morale: 2 },
      ],
    ],
    { when: (g) => abroadNow(g) && g.clubSeasons <= 1 },
  ),
  card(
    "a_food",
    "The Canteen",
    "The food at the training ground is, you are assured, excellent. It is also nothing you recognise. There is a thing on Thursdays that looks back at you. You have lost four pounds without trying.",
    [
      [
        "Eat what they eat. All of it.",
        "By the second month you have a favourite, by the third you are defending it to visitors from home. The canteen staff start saving you the end bits.",
        { settle: 12, fitness: 3, morale: 3 },
      ],
      [
        "Find the one shop that sells things from home.",
        "It is forty minutes away, and the prices are a scandal. You go every Sunday. So do six other players from four other countries, and it becomes the best part of the week.",
        { settle: 3, morale: 6 },
      ],
    ],
    { when: (g) => abroadNow(g) && g.clubSeasons <= 1 },
  ),
  card(
    "a_homesick",
    "A Sunday",
    "It's a Sunday afternoon in {country}. The shops are shut, the flat is quiet, and everybody you know is a flight away and, at this hour, having their dinner together. The phone is on the table.",
    [
      [
        "Ring home. Let them hear it in your voice.",
        "{Parent} hears it in the first two words. You talk for an hour about nothing. The following weekend there is a knock at the door and {parent} is standing there with a suitcase and a pie.",
        { morale: 9, settle: 4 },
      ],
      [
        "Go out. Sit in a café where nobody knows you.",
        "An old man at the next table teaches you a card game without either of you having a word in common. You go back every Sunday. He never finds out what you do.",
        { settle: 12, morale: 5 },
      ],
    ],
    { when: (g) => abroadNow(g) && g.clubSeasons <= 1 },
  ),
  card(
    "a_local_press",
    "Lost In Translation",
    "You gave an interview in the local language, to be polite. You meant to say you were proud to wear the shirt. What you said, the club's press officer gently explains, was closer to 'I am proud of my blouse'.",
    [
      [
        "Laugh. Do the next one in the language as well.",
        "The headline is the blouse. The supporters make a banner of it. But they have never loved a foreign player the way they love one who tries.",
        { fans: 12, settle: 10, media: 4 },
      ],
      [
        "Stick to English, with a translator, from now on.",
        "It is safe and correct and slightly distant. The translator improves all your answers. You suspect him of adding jokes.",
        { media: 2, settle: -2 },
      ],
    ],
    {
      when: (g) =>
        abroadNow(g) &&
        !["ENG", "SCO", "USA", "AUS", "NZL", "IRL", "WAL"].includes(myClub(g).league.country),
    },
  ),
  card(
    "a_visitors",
    "The Spare Room",
    "Word has got round at home that you live somewhere warm with a spare room. You have had visitors for seven of the last nine weekends. This Friday it is {friend}, his girlfriend, and two people you have never met.",
    [
      [
        "Have them. It's what the room is for.",
        "They are easy guests and bring teabags. You show them the town and see it properly yourself for the first time. One of the strangers turns out to be a physio, and looks at your calf for nothing.",
        { morale: 6, settle: 5, fitness: -1 },
      ],
      [
        "Say no to this one. You have a game.",
        "{friend} says no bother. You sleep for eleven hours on Friday night and play like it. The room stays tidy for a whole week.",
        { form: 4, fitness: 3, morale: -1 },
      ],
    ],
    { when: (g) => abroadNow(g) && g.clubSeasons >= 1 },
  ),
];
