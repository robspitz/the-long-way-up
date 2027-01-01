import { isAbroadNow, myClub } from "../core";
import type { Conundrum } from "../home";
import type { CardDef, Game } from "../types";
import { card } from "./build";

const fam = (g: Game) => g.people.family;
const kids = (g: Game) => fam(g).kids.length;
const partner = (g: Game) => !!fam(g).partner;
const old = (g: Game) => g.age >= 32;
const regular = (g: Game) => g.role === "Starter" || g.role === "Star";

/** More of real life: family, injuries, transfers, mentors, and the long goodbye. */
export const MORE_LIFE: CardDef[] = [
  /* ---- family ---- */
  card(
    "l_parent_coach",
    "The Touchline Expert",
    "{Parent} has watched every game you have ever played and has, since about your fourteenth birthday, sent you a text at full time with three things you did wrong. Today's arrived before you had your boots off.",
    [
      [
        "Ask for one thing you did right, as well.",
        "A long pause. Then: 'Your positioning for their corner. 62nd minute.' It is the first compliment in a decade and you screenshot it.",
        { morale: 6, confidence: 4 },
      ],
      [
        "Read all three. They're usually right.",
        "They are right. You fix the second one by the weekend. You don't tell {parent}, who notices anyway and sends a single full stop.",
        { form: 4, grow: "ment" },
      ],
    ],
  ),
  card(
    "l_sibling_trial",
    "Your Brother's Trial",
    "Your younger brother has a trial at {club}'s academy on Thursday. He is good. He is not as good as you were, and he knows it, and he knows you know it. He has asked you not to come.",
    [
      [
        "Don't go. Ring him after.",
        "He rings you first. He didn't get in. He says the coach told him he had 'a great attitude'. You tell him that's what they say, and then the two of you laugh about it for an hour.",
        { morale: 4, legacy: 1 },
      ],
      [
        "Have a quiet word with the academy first.",
        "The coach hears you out and says he'll look at him properly, and does. He gets a six-week extension on merit, and never finds out you asked.",
        { morale: 6 },
        {
          c: { cat: "ment", p: (g) => 0.3 + g.meters.trust / 200 },
          l: [
            "The coach says, kindly, that it doesn't work like that. Your brother finds out you asked. That takes longer to mend than the trial.",
            { morale: -6 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 19 && g.age <= 27 && g.clubSeasons >= 1 },
  ),
  card(
    "l_nan_scarf",
    "The Scarf",
    "Your nan has knitted you a scarf in {club}'s colours. It is nine feet long. She would like you to wear it in the team photograph on Friday. {mgr} has views about the team photograph.",
    [
      [
        "Wear it. Stand at the back.",
        "It is visible from space. The club puts the photograph on a calendar and the scarf sells, as a replica, eleven thousand times. Your nan gets a cut and a mention in the programme.",
        { fans: 8, morale: 8, media: 4 },
        {
          c: { cat: "ment", bonus: { Showman: 10, Maverick: 8, Leader: 4 } },
          l: [
            "{mgr} asks you, in front of the photographer, to remove 'the garment'. You do. Your nan is sent the photograph. She can tell.",
            { morale: -3, trust: 1 },
          ],
        },
      ],
      [
        "Wear it on the way in. Be photographed by the fans.",
        "Forty phones get the scarf. Your nan has all forty pictures by teatime, printed out, by a neighbour who understands the computer.",
        { fans: 4, morale: 6 },
      ],
    ],
  ),
  card(
    "l_wedding_clash",
    "Best Man",
    "{friend}, your oldest friend, is getting married on a Saturday in the season. You are best man. {club} are at home at three. The wedding is at two, a hundred and twenty miles away.",
    [
      [
        "Ask {mgr} for the day.",
        "He looks at the fixture, looks at you and says 'one game, and I want a slice of cake'. Your speech is a triumph. {club} win without you, which stings more than you expected.",
        { morale: 9, trust: -1, legacy: 1 },
        {
          c: { cat: "ment", p: (g) => 0.35 + g.meters.trust / 180 },
          l: [
            "He says no, and that's his job. You record the speech. It is played on a projector that fails halfway through. {friend} says it's fine. It is nearly fine.",
            { morale: -6 },
          ],
        },
      ],
      [
        "Play, then drive. Make the evening do.",
        "You come off at the whistle, shower in four minutes and arrive in time for the first dance, in a tracksuit. You give the speech at ten, and it is all the better for the day you've had.",
        { morale: 5, fitness: -2 },
      ],
    ],
    { when: (g) => g.age >= 23 && g.age <= 32 },
  ),
  card(
    "l_kid_sports_day",
    "The Parents' Race",
    "{kid}'s school sports day, and there is a parents' race. Sixty yards, on grass. Every other parent on the start line has just realised who you are. One of them, a man in a fleece, is doing stretches.",
    [
      [
        "Win it. By a street.",
        "You win by twenty yards and feel, immediately, like a bully. The man in the fleece pulls a hamstring. {kid} is delighted and then, later, embarrassed.",
        { morale: 4, confidence: 2 },
      ],
      [
        "Come a close second. Make it look good.",
        "You let the man in the fleece take it on the line. He will tell this story for the rest of his life. {kid} whispers, 'you let him', and you find that is the best bit.",
        { morale: 8, legacy: 1 },
      ],
      [
        "Pull out. The physio would have a fit.",
        "You say it's in your contract, which it is. {kid} looks at the grass. You make a note to read your contract less.",
        { morale: -4 },
      ],
    ],
    { when: (g) => kids(g) >= 1 && g.age >= 27 },
  ),
  card(
    "l_kid_other_team",
    "Betrayal",
    "{kid} has come home from school supporting another team. A big one. A successful one. There is a poster. It has gone up above the bed, over the one of you.",
    [
      [
        "Let it be. Buy the shirt, even.",
        "You buy the shirt and it nearly kills you. Within a year the poster of you is back up, next to the other one. You are told this is 'both'.",
        { morale: 5, bond: 3 },
      ],
      [
        "Take {kid} to work. Show them the real thing.",
        "A day at the training ground: the kit man, the canteen, a go on the pitch. The other poster is gone by Sunday. The kit man has, you gather, said something.",
        { morale: 8, fans: 2 },
        {
          c: { cat: "ment", p: () => 0.65 },
          l: [
            "A day at the training ground. {kid}'s verdict, on the way home: 'It's smaller than on telly.' The poster stays.",
            { morale: -2 },
          ],
        },
      ],
    ],
    { when: (g) => kids(g) >= 1 && g.age >= 28 },
  ),
  card(
    "l_parent_ill",
    "A Phone Call",
    "It is {parent}'s neighbour on the phone. {Parent} has had a fall. It isn't serious, they say, in the voice people use, but {parent} is in for a few days and has told everyone not to bother you because you've a game.",
    [
      [
        "Go. Tonight. The game will happen without you.",
        "{Parent} is furious that you came and does not let go of your hand for an hour. {mgr} says to take what you need. You are back by the weekend, and something in you has moved.",
        { morale: 6, trust: -1, legacy: 1 },
      ],
      [
        "Play the game. Drive straight after.",
        "You play in a fog and are in the car before the press have their questions ready. {Parent} has watched it on a nurse's phone and has three things you did wrong.",
        { morale: 2, form: -2 },
      ],
    ],
    { when: (g) => g.age >= 24 },
  ),
  card(
    "l_family_business",
    "The Family Firm",
    "Your [uncle's garage|cousin's café|grandad's old window-cleaning round] is in trouble. Nobody has asked you for anything. But the whole family has started mentioning, in passing, how well you are doing.",
    [
      [
        "Put the money in. As a loan, on paper ({cost}).",
        "A proper agreement, signed at the kitchen table, with your aunt as witness. It is paid back in four years, with interest nobody asked for and a free service on the car for life.",
        { moneyW: -3, wageLinked: true, morale: 6, legacy: 1 },
        {
          c: { cat: "ment", p: () => 0.7 },
          l: [
            "A proper agreement, signed at the kitchen table. The business goes anyway, eighteen months on. Nobody mentions the money again, in a way that means it is mentioned at every family gathering.",
            { moneyW: -3, wageLinked: true, morale: -4 },
          ],
        },
      ],
      [
        "Offer time, not money. Turn up and help.",
        "You spend two days of your week off behind a counter. Customers come to look at you and stay to buy things. It turns the corner. Your photograph is by the till.",
        { morale: 7, fans: 3 },
      ],
    ],
    { when: (g) => g.age >= 22 && g.wage >= 1500 },
  ),
  /* ---- injuries and the body ---- */
  card(
    "l_niggle",
    "Something Behind The Knee",
    "There is something behind your knee. It isn't an injury. It is a conversation your knee would like to have. It has been there for a fortnight and the big game is on Saturday.",
    [
      [
        "Tell the physio.",
        "He prods it, frowns, and gives you three days off and a rubber band. You miss nothing. He says most of what he treats in April is what nobody told him about in February.",
        { fitness: 5, trust: 2 },
      ],
      [
        "Say nothing. Strap it yourself.",
        "It holds. You play well. You have learned nothing useful and will do exactly the same next time.",
        { form: 4, prone: 1 },
        {
          c: { cat: "phys", p: (g) => 0.6 - g.prone * 0.06 },
          l: [
            "It goes on the half-hour, with a noise. The physio's first question is how long it has been sore. You consider lying.",
            { missed: 0.14, fitness: -8, prone: 1 },
          ],
        },
      ],
    ],
  ),
  card(
    "l_injection",
    "The Needle",
    "The club doctor can get you through Saturday with an injection. He can't promise what Saturday does to next month. {mgr} is not in the room, in the way managers are careful not to be in rooms.",
    [
      [
        "Have the injection. It's a big game.",
        "You feel nothing for ninety minutes and play as if you were nineteen. On Sunday you feel all of it at once. It was, you decide, on balance, worth it.",
        { form: 6, trust: 6, fitness: -6, prone: 1 },
        {
          c: { cat: "phys", p: (g) => 0.6 - g.prone * 0.05 },
          l: [
            "You feel nothing for sixty minutes, which is the problem, because something has been tearing for all sixty. Two months.",
            { missed: 0.2, fitness: -10, prone: 2, trust: 2 },
          ],
        },
      ],
      [
        "Say no. Miss the one game.",
        "{mgr} says he understands and almost does. You are back in ten days at full tilt. The doctor says, privately, that he'd have said the same.",
        { fitness: 4, trust: -2 },
      ],
    ],
    { when: (g) => g.age >= 22 && regular(g) },
  ),
  card(
    "l_sleep",
    "Four Hours A Night",
    "You have not slept properly in a month. [The new flat's neighbours have|A dripping tap nobody can find has|Nothing you can name has] seen to that. Your sprint numbers are down and the sports scientist has put a graph in front of you with a line that goes one way.",
    [
      [
        "Do what the sleep coach says. All of it.",
        "Blackout blinds, no phone after nine, a mattress that cost more than your first car. It is tedious and it works. The line goes the other way.",
        { fitness: 7, form: 4, morale: 3 },
      ],
      [
        "Coffee. More coffee.",
        "It works until the Thursday you fall asleep in the video session, visibly, on the front row, with your mouth open. There is footage. Of course there is.",
        { fitness: -4, trust: -3, morale: -1 },
      ],
    ],
  ),
  card(
    "l_weight",
    "The Scales",
    "First day back after the summer and the scales in the physio's room have a view. The fitness coach writes the number down without expression, which is the worst expression there is.",
    [
      [
        "Extra sessions before training. Every day.",
        "Six in the morning for a month, with the groundsman as your only witness. You start the season lighter than you finished the last one.",
        { fitness: 8, trust: 4, morale: -1 },
      ],
      [
        "It's muscle.",
        "The fitness coach writes that down as well. You do the hill runs with everyone else and are sick on the second day, which settles the argument.",
        { fitness: 2, trust: -2 },
      ],
    ],
    { summer: true, when: (g) => g.age >= 24 },
  ),
  card(
    "l_surgeon",
    "A Second Opinion",
    "The club's surgeon wants to operate: twelve weeks out, and it's fixed. A specialist {agent} has found says it can be managed with rest and strengthening: three weeks out, and it might come back.",
    [
      [
        "Have the operation. Do it once.",
        "Twelve weeks of daytime television and tiny weights. You come back stronger than you went in, and with a firm opinion about antiques programmes.",
        { missed: 0.25, fitness: 6, prone: -1, morale: -3 },
      ],
      [
        "Manage it. Three weeks.",
        "It is fine. You never quite forget it's there, but it's fine.",
        { missed: 0.07, prone: 1 },
        {
          c: { cat: "phys", p: (g) => 0.55 - g.prone * 0.05 },
          l: [
            "It is fine for nine weeks. Then you have the operation anyway, with nine weeks of extra damage to tidy up.",
            { missed: 0.34, fitness: -8, prone: 2, morale: -6 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 23 && g.prone >= 1 },
  ),
  card(
    "l_yoga",
    "The Mat",
    "The oldest player in the squad, who is thirty-six and moves like a man of twenty-six, has let slip how: [yoga, at six every morning|a man who sticks needles in him|a diet with no joy in it whatsoever]. He says there's room for one more.",
    [
      [
        "Join him. Swallow the pride.",
        "It is humiliating for a fortnight. After a month you can touch your toes. After a season you realise you have not pulled a muscle since you started.",
        { fitness: 6, prone: -1, grow: "phys" },
      ],
      [
        "You're fine as you are.",
        "You are fine as you are. For now. He nods, the way people nod when they have heard themselves say exactly that at your age.",
        { confidence: 1 },
      ],
    ],
    { when: (g) => g.age >= 26 },
  ),
  /* ---- transfers and the business ---- */
  card(
    "l_tapping_up",
    "A Coincidence",
    "You are having dinner with {partner} when the manager of a rather bigger club sits down at the next table, quite by chance. He sends over a bottle. He says, on his way out, that he's 'an admirer'.",
    [
      [
        "Send the bottle back. Tell {mgr} tomorrow.",
        "{mgr} laughs, says it's the third player this month, and picks up the phone to somebody in a temper. The chairman finds you a little more money. Loyalty has a price too.",
        { trust: 8, wagePct: 0.04 },
      ],
      [
        "Keep the bottle. Say nothing to anyone.",
        "Nothing comes of it. The bottle sits in a cupboard for a year, looking at you.",
        { morale: 1, flag: "tapped" },
        {
          c: { cat: "ment", p: () => 0.6 },
          l: [
            "A photograph of the two tables is in a Sunday paper. {mgr} doesn't laugh about this one.",
            { trust: -8, fans: -5, media: 5 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 21 && regular(g) && g.lastRating >= 7 && partner(g) },
  ),
  card(
    "l_medical",
    "The Medical",
    "You are on a bed in a private hospital, in a paper gown, having a medical for a move that would change everything. The doctor has been looking at one scan for rather a long time. He has gone to get a colleague.",
    [
      [
        "Tell them about the old injury before they find it.",
        "You tell them all of it. The colleague nods: it's on the scan, and they wanted to see whether you'd say. The move goes through with a clause nobody ever needs.",
        { confidence: 4, trust: 3 },
      ],
      [
        "Say nothing. Scans are scans.",
        "The colleague looks at it and shrugs. Passed. You put your own clothes back on with hands that are not quite steady.",
        { morale: 2 },
        {
          c: { cat: "phys", p: (g) => 0.75 - g.prone * 0.08 },
          l: [
            "The colleague looks at it and does not shrug. The terms come back a quarter lighter, take it or leave it. You take it.",
            { wagePct: -0.1, confidence: -4 },
          ],
        },
      ],
    ],
    { summer: true, when: (g) => g.clubSeasons === 0 && g.seasonNo >= 2 && g.prone >= 1 },
  ),
  card(
    "l_unveiling",
    "The Scarf Above The Head",
    "Your unveiling at {club}. A room of reporters, a shirt with your name on it, a scarf to hold above your head. The first question is whether this is a step up. The second is why you left the last place.",
    [
      [
        "Say something generous about the old club.",
        "You thank them, properly, by name. It is quoted back home and you are forgiven for leaving within the week. The new fans like a man with manners.",
        { fans: 6, media: 4, legacy: 1 },
      ],
      [
        "Kiss the badge. Promise them a trophy.",
        "The room loves it. The clip runs all summer. You have, you understand, just written a cheque.",
        { fans: 10, media: 8 },
        {
          c: { cat: "ovr", bonus: { Showman: 10 } },
          l: [
            "The room loves it. By October the clip is being run with a different sort of commentary.",
            { fans: -4, media: 6 },
          ],
        },
      ],
    ],
    { summer: true, when: (g) => g.clubSeasons === 0 && g.seasonNo >= 1 && !g.parentClubId },
  ),
  card(
    "l_shirt_number",
    "The Number",
    "At your new club the shirt number you have always worn belongs to {mate}, who has been here nine years and has it tattooed on his calf. The kit man has offered you [34|27|the one nobody has wanted since the incident].",
    [
      [
        "Take what you're given. Make it yours.",
        "You take the odd one. By the spring there are kids in the park with it on their backs, and {mate} has said, grudgingly, that it suits you.",
        { trust: 4, fans: 4 },
      ],
      [
        "Offer him a deal for it ({cost}).",
        "He names a figure and a watch. You pay both. The tattoo stays; he says it now commemorates 'a business transaction'.",
        { moneyW: -1, confidence: 4, trust: -1 },
      ],
    ],
    { summer: true, when: (g) => g.clubSeasons === 0 && g.seasonNo >= 1 },
  ),
  card(
    "l_bid_rejected",
    "Not For Sale",
    "A bigger club has bid for you and {club} have turned it down flat. You found out from the television. The chairman has since rung to say how much he values you, which is a thing chairmen say when they have just proved it in the wrong direction.",
    [
      [
        "Get your head down. If they want you, they'll be back.",
        "You play the rest of the season like a man with something to prove to two clubs. They are back in the summer with more.",
        { form: 6, trust: 6, fans: 5 },
      ],
      [
        "Ask what would have been in it for you.",
        "The chairman, to make a point, finds a new contract in his drawer. It is rather better than the old one. Neither of you mentions the bid again.",
        { wagePct: 0.12, trust: -2 },
        {
          c: { cat: "ovr", bonus: { Leader: 6, Showman: 6 } },
          l: [
            "The chairman says what's in it for you is your wages, and that the conversation is over. It is.",
            { trust: -5, morale: -4 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 20 && g.age <= 29 && regular(g) && g.lastRating >= 7.1 },
  ),
  card(
    "l_agent_dinner",
    "The Other Man's Wage",
    "A team-mate has left his payslip in the changing room. You weren't looking. You have, however, now seen it. He plays less than you, runs less than you, and is paid a third more than you.",
    [
      [
        "Forget it. That way madness lies.",
        "You manage to forget it for almost a whole afternoon. But you do, in time, actually forget it, and are the happier for it.",
        { morale: 2, confidence: 1 },
      ],
      [
        "Ring {agent}. With the number.",
        "{agent} says 'leave it with me' and for once does something with it. By the end of the month you are on the same.",
        { wagePct: 0.15, trust: -2 },
        {
          c: { cat: "ovr", bonus: { Leader: 6 } },
          l: [
            "{agent} raises it upstairs. Upstairs raises an eyebrow. Nothing changes except how you feel when that team-mate misplaces a pass.",
            { morale: -5 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 21 && regular(g) },
  ),
  /* ---- mentor and the young ---- */
  card(
    "l_mentor_retires",
    "His Last Game",
    "{mentor}, who showed you how to be a professional when you didn't know there was anything to know, is retiring. His last game is on Saturday. He has asked for no fuss, which you take to mean a modest amount.",
    [
      [
        "Organise the guard of honour.",
        "Both teams line up. He walks through it shaking his head and wiping his nose on his sleeve. He says afterwards he'll never forgive you. He has the photograph in his hall.",
        { morale: 8, trust: 3, legacy: 1 },
      ],
      [
        "Give him something that's only from you.",
        "You give him the first shirt you ever wore next to him, which you'd kept. He looks at it for a while. He says he remembers that game: you were dreadful.",
        { morale: 9, legacy: 1 },
      ],
    ],
    { when: (g) => g.age >= 24 && g.age <= 32 },
  ),
  card(
    "l_coaching_badge",
    "The Clipboard",
    "The club is running a coaching course on Monday evenings. {mentor} says anybody who thinks they might stay in the game ought to do it now, while their knees still let them demonstrate.",
    [
      [
        "Sign up. Mondays, for a year.",
        "It turns out that explaining a thing is harder than doing it. You are a better player by the end, and you have a certificate, and a whistle you are quite attached to.",
        { grow: "ment", legacy: 1, morale: 3, flag: "badges" },
      ],
      [
        "Not yet. You're a player.",
        "You are a player. Mondays remain your own. The whistle goes to {mate}, who takes to it alarmingly.",
        { morale: 1 },
      ],
    ],
    { when: (g) => g.age >= 27 && !g.flags["badges"] },
  ),
  /* ---- the long goodbye ---- */
  card(
    "l_one_year_deals",
    "One Year At A Time",
    "At your age the club offers twelve months at a time and calls it 'rolling'. The chairman says it's 'standard for a player of your experience'. You remember when experience was a compliment.",
    [
      [
        "Sign it. Prove them wrong again in twelve months.",
        "You sign with a flourish and play thirty-odd games. In twelve months they offer another. It becomes a ritual. You both rather enjoy it.",
        { trust: 5, morale: 3, form: 3 },
      ],
      [
        "Ask for a coaching role to follow, in writing.",
        "The chairman thinks about it for a week and says yes. There is a paragraph in the contract now about what comes after. It is a strange comfort.",
        { morale: 6, legacy: 1 },
        {
          c: { cat: "ment", bonus: { Leader: 10, Professional: 10 } },
          l: [
            "The chairman says they'll 'see how things go'. You know what that means, having said it yourself to people.",
            { morale: -3 },
          ],
        },
      ],
    ],
    { summer: true, when: (g) => g.age >= 33 && g.contractYears <= 1 },
  ),
  card(
    "l_pace_gone",
    "A Yard",
    "It happened in training. A kid went past you, and you turned to go with him, and the yard you have always had was not there. Nobody else noticed. You have thought about little else since.",
    [
      [
        "Play smarter. Start a yard earlier instead.",
        "You study the game the way you never had to. You are in the right place before the ball is, most weeks. A reporter writes that you've 'found a new level', and it's true, sideways.",
        { grow: "ment", confidence: 4, form: 3 },
        {
          c: { cat: "ment", bonus: { Professional: 10, Playmaker: 10, Quiet: 4 } },
          l: [
            "You start a yard earlier and are a yard out of position. It takes a season to learn, and the season is not kind.",
            { confidence: -4, form: -3 },
          ],
        },
      ],
      [
        "Train harder. Get it back.",
        "You do the sprints with the youngsters, every day. You don't get the yard back. You do get half of it, and the youngsters' respect, and a calf strain.",
        { fitness: 4, missed: 0.03, trust: 3 },
      ],
    ],
    { when: (g) => g.age >= 31 && g.player.position !== "GK" },
  ),
  card(
    "l_testimonial",
    "A Night In Your Honour",
    "Ten years at {club}. The supporters' trust wants to give you a testimonial: a game, a dinner, a brochure with adverts from every plumber in the town. The proceeds, by tradition, are yours.",
    [
      [
        "Have the game. Give the money to the youth section.",
        "Eleven thousand turn up on a wet Tuesday. Your old team-mates have all got slower and funnier. The youth section gets a minibus with your name on the side.",
        {
          fans: 14,
          morale: 10,
          legacy: 2,
          memory: "Gave his testimonial money to the club's youth section.",
        },
      ],
      [
        "Have the game. Keep the money. That's what it's for.",
        "Eleven thousand turn up on a wet Tuesday. It pays for an extension. You call the extension 'the East Stand'.",
        { fans: 8, morale: 8, savingsPct: 0.05, legacy: 1 },
      ],
    ],
    { when: (g) => g.clubSeasons >= 10 && !g.flags["testimonial"] },
  ),
  card(
    "l_last_contract",
    "The Chairman's Office",
    "The chairman has asked to see you. There are biscuits, and the good ones. He talks for some time about what you have meant to the club. You realise, about four minutes in, that this is not a contract meeting.",
    [
      [
        "Make it easy for him. 'Is this the summer, then?'",
        "He breathes out. It is. He offers an ambassador's role, a seat for life and a send-off on the last day. You shake on it. You drive home the long way.",
        { morale: 4, fans: 8, legacy: 1 },
      ],
      [
        "Tell him you've another year in you. Make him say it.",
        "He says it, eventually, with difficulty. But he also says: prove it by the new year. And you very nearly do.",
        { form: 5, trust: -2, confidence: 4 },
        {
          c: { cat: "ovr", bonus: { Professional: 8, Leader: 6 } },
          l: [
            "He says it, eventually, with difficulty. It turns out to have been easier to hear the first way.",
            { morale: -5 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 35 && g.clubSeasons >= 3 && g.role !== "Star" },
  ),
  card(
    "l_young_room_mate",
    "The Quiet One",
    "The club has put a seventeen-year-old in with you on away trips, on purpose. He doesn't say much. Last night at about one in the morning he asked, into the dark, whether it ever stops feeling like you're about to be found out.",
    [
      [
        "Tell him the truth: no. And that it's useful.",
        "You talk until three. He makes his debut a month later and looks for you first when he comes off. Years on he says that conversation was the making of him. You had mostly been trying to get to sleep.",
        { morale: 6, legacy: 1 },
      ],
      [
        "Tell him to get some sleep. It looks better in the morning.",
        "It does look better in the morning. Most things do. He asks {mate} instead, the next trip, and gets a worse answer.",
        { morale: 1 },
      ],
    ],
    { when: old },
  ),
  card(
    "l_media_work",
    "The Other Side Of The Glass",
    "A television company wants you in the studio for a midweek game: a suit, an earpiece and a touchscreen. It is a toe in the water, {agent} says, for 'afterwards'.",
    [
      [
        "Do it. Prepare properly.",
        "You watch four of each side's games and say two things nobody else had noticed. The producer asks if you're free in a fortnight. You have, it appears, a second trade.",
        { media: 8, legacy: 1, followers: 0.04, flag: "telly" },
        {
          c: { cat: "ment", bonus: { Playmaker: 8, Professional: 8, Showman: 6 } },
          l: [
            "The earpiece talks while you're talking. You stop, start again, and call the presenter by the wrong name. It is, the producer says, 'a learning curve'.",
            { media: 2, confidence: -3 },
          ],
        },
      ],
      [
        "Not while you're still playing.",
        "You'd only have to be rude about somebody you'll be marking on Saturday. The suit stays in its bag.",
        { trust: 2 },
      ],
    ],
    { when: (g) => g.age >= 30 && myClub(g).league.base >= 62 },
  ),
];

/** More of the one personal decision a season. */
export const MORE_HOME: Conundrum[] = [
  {
    ...card(
      "c_date_night",
      "Tuesday",
      "{partner} has pointed out, without heat, that the two of you have not been out together since the season started. There is a table booked for Tuesday. There is also, now, a reserve game on Tuesday that {mgr} would 'like you to get minutes in'.",
      [
        [
          "Keep the table. Tell {mgr} you'll do extra on Wednesday.",
          "You have three hours of being a person. {mgr} says nothing, and on Wednesday works you until you can't feel your legs, which seems fair to both of you.",
          { bond: 8, morale: 5, fitness: -1 },
        ],
        [
          "Play the game. Move the table to Thursday.",
          "{partner} says Thursday is fine. Thursday, the restaurant is shut. You eat chips in the car, and it is, somehow, the best evening of the month.",
          { bond: 3, form: 2 },
        ],
      ],
      { when: (g) => partner(g) },
    ),
    theme: "partner",
  },
  {
    ...card(
      "c_partner_promotion",
      "Head Office",
      "{partner} has been offered a promotion. It is a real one, the kind that doesn't come twice. It is also in a city two hours from the training ground. Nobody has said the word 'commute' yet.",
      [
        [
          "Tell {partner} to take it. You'll do the driving.",
          "You do the driving. You learn every service station by its sandwiches. {partner} is very good at the new job and happier than you've seen in years, and it turns out that goes round.",
          { bond: 12, fitness: -2, morale: 4 },
        ],
        [
          "Ask whether it could wait a season.",
          "{partner} says of course, and turns it down, and it is never mentioned again. Not once. You come to wish it had been.",
          { bond: -8, morale: -2 },
        ],
      ],
      { when: (g) => partner(g) && g.age >= 24 },
    ),
    theme: "partner",
  },
  {
    ...card(
      "c_in_public",
      "Table For Two",
      "You and {partner} can no longer eat out without it becoming an event. Tonight a man has pulled up a chair to discuss the back four, and his wife is photographing your starter.",
      [
        [
          "Be gracious. Five minutes, then ask for the evening back.",
          "He gets his five minutes and a photograph, and leaves happy. The restaurant moves you to a table at the back and, from then on, always does.",
          { fans: 4, bond: 3 },
        ],
        [
          "Let {partner} deal with him.",
          "{partner} asks him, very pleasantly, what he does for a living, and then offers some views on how he could do it better. He goes. You have never been so impressed.",
          { bond: 6, morale: 5 },
        ],
      ],
      { when: (g) => partner(g) && g.meters.fans >= 55 },
    ),
    theme: "partner",
  },
  {
    ...card(
      "c_kid_bedtime",
      "The Away Trip",
      "{eldest} has started crying when the team bag comes out of the cupboard. It was two nights away this week and it will be three the next. {partner} has stopped saying it's fine.",
      [
        [
          "Ring at bedtime, every night, whatever happens.",
          "You read the same book down the phone from eleven hotels. You know it by heart. So, eventually, does your room-mate, who does the voices.",
          { bond: 6, morale: 5 },
        ],
        [
          "Ask to travel on the day for the nearer games.",
          "{mgr} agrees to it for anything under two hours. You are home for bedtime four more nights a month. It costs you a little standing and it is worth all of it.",
          { bond: 8, trust: -2, morale: 6 },
          {
            c: { cat: "ment", p: (g) => 0.4 + g.meters.trust / 200 },
            l: [
              "{mgr} says the squad travels together. The bag goes on coming out of the cupboard. You start packing it after {eldest} is asleep.",
              { morale: -3, bond: 1 },
            ],
          },
        ],
      ],
      { when: (g) => kids(g) >= 1 },
    ),
    theme: "kids",
  },
  {
    ...card(
      "c_kid_bullied",
      "Something At School",
      "{eldest} has been quiet for a week. It comes out at bath time: some older children have been saying things. About you, about a bad game, about what their dads say you are.",
      [
        [
          "Go in. Talk to the teacher, quietly.",
          "The teacher is mortified and deals with it in a day. You also do the school assembly, at her suggestion, and take questions. The first one is whether you know anyone famous.",
          { bond: 5, morale: 5 },
        ],
        [
          "Tell {eldest} what you tell yourself.",
          "That people shout because they care, and that the ones who shout loudest have usually never tried. {eldest} thinks about it. On Monday {eldest} repeats it, word for word, to a much larger child. It works.",
          { bond: 8, morale: 6, confidence: 3 },
        ],
      ],
      { when: (g) => kids(g) >= 1 && g.age >= 28 },
    ),
    theme: "kids",
  },
  {
    ...card(
      "c_second_language",
      "Two Tongues",
      "{eldest} is growing up in {land} and now speaks the language better than you, and has started using it to say things to friends in front of you. You are fairly sure one of them was about your driving.",
      [
        [
          "Lessons. Proper ones. With {eldest} as the teacher.",
          "Half an hour a night at the kitchen table, being corrected by a child. It is good for the language and very good for the soul.",
          { settle: 15, bond: 6, morale: 4 },
        ],
        [
          "Let them have a language you don't.",
          "Every child should have somewhere their parents can't follow. You do, however, learn the word for 'driving'.",
          { bond: 3, settle: 3 },
        ],
      ],
      { when: (g) => kids(g) >= 1 && isAbroadNow(g) && g.clubSeasons >= 2 },
    ),
    theme: "kids",
  },
  {
    ...card(
      "c_old_house",
      "The House You Grew Up In",
      "{Parent} is thinking of selling the house. It is too big now, and the stairs are steep. Your bedroom is as you left it. {Parent} wants to know whether you would mind.",
      [
        [
          "Say you don't mind. Mean it by the end of the call.",
          "You go round one last time and take the door frame with the heights marked on it, which {parent} had already unscrewed and wrapped in a towel.",
          { morale: 4, legacy: 1 },
        ],
        [
          "Buy it. Keep it in the family ({cost}).",
          "You buy it and {parent} stays, with a stairlift that is described to visitors as 'for the shopping'. Your bedroom remains a museum.",
          { moneyW: -6, wageLinked: true, morale: 8, legacy: 1 },
        ],
      ],
      { when: (g) => g.age >= 26 && g.wage >= 4000 },
    ),
    theme: "family",
  },
  {
    ...card(
      "c_family_tickets",
      "Seventeen Tickets",
      "{club} have a big game, and the family want tickets. Seventeen, at last count, including a second cousin's boyfriend. Players get four.",
      [
        [
          "Buy the other thirteen yourself ({cost}).",
          "They take up most of a row and bring sandwiches. The second cousin's boyfriend supports the other lot, it emerges, at about the time they score.",
          { moneyW: -0.5, morale: 6 },
        ],
        [
          "Four tickets. Names out of a hat.",
          "The hat is supervised by your aunt, who is trusted by nobody. Her own name comes out first. There is an inquiry.",
          { morale: 2 },
        ],
      ],
      { when: (g) => g.age >= 18 },
    ),
    theme: "family",
  },
  {
    ...card(
      "c_sibling_wedding",
      "A Speech",
      "Your sister is getting married in the close season and has asked you to give a reading. Not a speech: a reading. A poem. In front of two hundred people. You have taken penalties in front of forty thousand and this is worse.",
      [
        [
          "Practise it. Out loud. In the car.",
          "You know it by heart by the day and deliver it without looking down. Your sister cries. Your team-mates, to whom the video is leaked, are unkind for a month.",
          { morale: 7, bond: 2 },
        ],
        [
          "Ask whether you could do the speech instead.",
          "She says no. You do the reading. You get through it, at speed. An uncle says it was 'very clear'.",
          { morale: 3 },
        ],
      ],
      { summer: true, when: (g) => g.age >= 22 },
    ),
    theme: "family",
  },
  {
    ...card(
      "c_reunion",
      "Ten Years On",
      "The school reunion. A function room, a buffet, and a hundred people who remember you being picked last for something. You are, by some distance, the one who 'made it'. The invitation has been on the fridge for a month.",
      [
        [
          "Go. Be normal.",
          "You stand at the bar and ask people about their jobs and mean it. The lad who was better than you at fourteen drives a van now and is happier than anyone you know. You talk till they close.",
          { morale: 7, legacy: 1 },
        ],
        [
          "Send a signed shirt for the raffle. Stay in.",
          "The shirt raises four hundred for the school. You see the photographs on Sunday and wish, rather, that you'd gone.",
          { morale: -1, fans: 2 },
        ],
      ],
      { summer: true, when: (g) => g.age >= 26 && g.age <= 30 },
    ),
    theme: "mates",
  },
  {
    ...card(
      "c_mate_stag",
      "Four Days In The Sun",
      "{bestMate}'s stag do: four days, somewhere hot, twenty lads, matching shirts. It is in the close season, technically. It is also nine days before pre-season testing.",
      [
        [
          "Go. Drink water. Be in bed by one.",
          "You are the designated adult. You carry three people home and are photographed doing none of the things the others are photographed doing. You pass the testing. {bestMate} doesn't remember the second day.",
          { morale: 7, fitness: -1 },
          {
            c: { cat: "ment", bonus: { Professional: 14, Quiet: 6 } },
            l: [
              "Bed by one lasts until the first evening. The testing, nine days later, is a conversation you'd rather not have had.",
              { morale: 6, fitness: -6, trust: -3 },
            ],
          },
        ],
        [
          "Go for the first night only.",
          "One night, one shirt, one song you will never be allowed to forget. You fly home on the Friday. It was exactly enough.",
          { morale: 5 },
        ],
      ],
      { summer: true, when: (g) => g.age >= 23 && g.age <= 33 },
    ),
    theme: "mates",
  },
  {
    ...card(
      "c_mate_job",
      "A Job For {bestMate}",
      "{bestMate} has been made redundant. He is too proud to ask, so his mum has asked for him: is there anything at the club? Stewarding, the shop, anything?",
      [
        [
          "Ask the club. Vouch for him.",
          "He starts in the ticket office on a Monday. Within a year he's running it. He never thanks you, as such. He does, every season, find you seventeen tickets.",
          { morale: 6, legacy: 1 },
          {
            c: { cat: "ment", p: (g) => 0.5 + g.meters.trust / 250 },
            l: [
              "The club has nothing. You tell his mum. She says thank you for asking, in a way that makes you feel you should have asked harder.",
              { morale: -2 },
            ],
          },
        ],
        [
          "Pay him to drive you. He needs a job; you need the sleep.",
          "He drives you to every away game for a season, on a proper wage, playing music you both liked at sixteen. Then he gets something better and gives you a month's notice, in writing.",
          { moneyW: -1, morale: 7, fitness: 2 },
        ],
      ],
      { when: (g) => g.age >= 22 && g.wage >= 2000 },
    ),
    theme: "mates",
  },
  {
    ...card(
      "c_group_chat",
      "The Group Chat",
      "The group chat you have had with your mates since school is forty messages deep into taking apart your performance on Saturday. They have a graphic. {bestMate} has done a voice note in the style of a commentator.",
      [
        [
          "Join in. Give yourself a four.",
          "You post your own player rating, with reasons. It is funnier than anything they've said. The chat moves on to {bestMate}'s haircut within the minute.",
          { morale: 6, confidence: 3 },
        ],
        [
          "Mute it for a week.",
          "A week of peace. When you come back there are six hundred messages and you have, in your absence, been voted treasurer of something.",
          { morale: 2 },
        ],
      ],
      {},
    ),
    theme: "mates",
  },
  {
    ...card(
      "c_home_town",
      "Freedom Of The Town",
      "The council of the town you grew up in would like to give you an honour. There is a scroll. In theory it lets you drive sheep down the high street. The ceremony is on a Thursday afternoon in the season.",
      [
        [
          "Go. Take {parent}.",
          "{Parent} wears the good coat and sits in the front row. The mayor gets your name right at the second attempt. There are no sheep, which is a pity.",
          { morale: 8, fans: 3, legacy: 1 },
        ],
        [
          "Ask them to give it to your old coach instead.",
          "The man who ran the under-nines for thirty years gets the scroll. He is speechless, for the first time in anyone's memory. You are in the back row, and that is the right place.",
          {
            morale: 9,
            legacy: 2,
            memory: "Asked his home town to honour his old junior coach instead of him.",
          },
        ],
      ],
      { when: (g) => g.age >= 25 && g.peakOvr >= 70 },
    ),
    theme: "identity",
  },
  {
    ...card(
      "c_accent",
      "How You Talk",
      "You have been away from home long enough that your voice has moved. Your family say you sound like [a newsreader|someone off the telly|you're putting it on]. The dressing room says you sound like where you're from. Nobody is satisfied.",
      [
        [
          "Lean back into it. It's yours.",
          "You stop sanding the edges off. An interviewer asks you to repeat a word. It becomes a small thing the fans do, affectionately, when you're taking a throw-in.",
          { fans: 4, morale: 4 },
        ],
        [
          "Let it settle wherever it settles.",
          "It settles somewhere in between, in a place that doesn't exist on any map. That's about right, you decide, for what you've become.",
          { morale: 3 },
        ],
      ],
      { when: (g) => g.seasonNo >= 5 },
    ),
    theme: "identity",
  },
  {
    ...card(
      "c_book_deal",
      "Chapter One",
      "A publisher wants your autobiography. You are, they concede, a little young for it. They have a ghost-writer, a title with a pun in it and a delivery date before the year is out.",
      [
        [
          "Not yet. There isn't a book in it yet.",
          "You tell them to come back when something has happened. The ghost-writer, who has done four of these this year, says it's the wisest thing a footballer has ever said to him.",
          { confidence: 3, legacy: 1 },
        ],
        [
          "Do it. Tell the truth, where you can.",
          "It is honest and quite funny and sells well in the shops near the ground. Two former team-mates stop speaking to you, both about the same chapter.",
          { savingsPct: 0.04, media: 6, trust: -2, followers: 0.03 },
        ],
      ],
      { when: (g) => g.age >= 24 && g.age <= 30 && g.meters.media >= 50 },
    ),
    theme: "money",
  },
  {
    ...card(
      "c_charity_ask",
      "Could You Just",
      "Now that people know who you are, the letters come: a hospice, a junior club, a school roof, a man who wants to row an ocean. All of them are good causes. There are forty this month.",
      [
        [
          "Pick one. Do it properly, for years.",
          "You choose the hospice, and you don't just sign things: you turn up, on Tuesdays, when there's no camera. The other thirty-nine get a kind letter.",
          { morale: 6, fans: 4, legacy: 2 },
        ],
        [
          "A signed shirt for every one of them.",
          "You sign forty shirts in an evening and your hand hurts. They raise, between them, a decent sum. It is a good deed with the corners rounded off.",
          { fans: 5, morale: 3 },
        ],
      ],
      { when: (g) => g.meters.fans >= 55 && g.age >= 21 },
    ),
    theme: "money",
  },
  {
    ...card(
      "c_loyalty_bonus",
      "The Local Lad",
      "A club from the town you grew up in, three divisions down, has written to you. They're in trouble. They don't want money. They want you to come and open the new changing rooms, and maybe be seen there now and again.",
      [
        [
          "Go. Put your name to it.",
          "You cut a ribbon and stay for the game, and then for the bar. You are president of the club within the year. It is the only title you've ever been given that you didn't have to run for.",
          { morale: 8, legacy: 2, fans: 2 },
        ],
        [
          "Go, and bring the squad for a friendly.",
          "{mgr} agrees to send a team in pre-season. Three thousand turn up to a ground that holds eight hundred. The gate money keeps them going for two years.",
          { morale: 9, fans: 5, legacy: 2 },
          {
            c: { cat: "ment", p: (g) => 0.4 + g.meters.trust / 200 },
            l: [
              "{mgr} says pre-season is full. You go on your own, and bring a bag of balls, and they're glad of it.",
              { morale: 6, legacy: 1 },
            ],
          },
        ],
      ],
      { when: (g) => g.age >= 23 && myClub(g).league.base >= 63 },
    ),
    theme: "loyalty",
  },
  {
    ...card(
      "c_old_coach",
      "The Man Who Drove The Minibus",
      "The man who coached you at nine, and drove you to every game in a minibus with one working door, is not well. His daughter has written. He has a scrapbook, she says. It has everything in it.",
      [
        [
          "Go and see him. Take a shirt, and an afternoon.",
          "He goes through the scrapbook page by page. He has cuttings you've never seen. He tells you that you were never the best in that team, just the one who kept coming. You stay until it's dark.",
          {
            morale: 9,
            legacy: 2,
            memory: "Spent an afternoon with his first coach and a scrapbook.",
          },
        ],
        [
          "Ring him. Tonight.",
          "He can't talk for long. He says he's seen every game. He says to keep your elbows in when you run, which he has been saying for twenty years.",
          { morale: 6, legacy: 1 },
        ],
      ],
      { when: (g) => g.age >= 24 },
    ),
    theme: "loyalty",
  },
];
