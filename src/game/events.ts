import { isAbroadNow, isNW, myClub, settledNow } from "./core";
import { euroNow } from "./europe";
import type { CardDef, Game } from "./types";
import { MORE_ABROAD, MORE_EVENTS } from "./more/events";
import { VETERAN_EVENTS } from "./more/veteran";

const lowLeague = (g: Game) => myClub(g).league.base <= 58;
const rich = (g: Game) => g.wage >= 8000;
const inSpain = (g: Game) => myClub(g).league.country === "ESP" && isAbroadNow(g);
const inIsrael = (g: Game) => myClub(g).league.country === "ISR" && isAbroadNow(g);
const homeInIsrael = (g: Game) => myClub(g).league.country === "ISR" && !isAbroadNow(g);
/** His Israeli club earned European qualifiers last season, and he is still there. */
export const inEurope = (g: Game) =>
  myClub(g).league.country === "ISR" && euroNow(g)?.qual === true;
const inMoney = (g: Game) => myClub(g).league.money;

/** General career events. */
export const EVENTS: CardDef[] = [
  {
    id: "boots",
    title: "The Boot Deal",
    body: "A [regional sportswear firm|brand you have never heard of|company that mainly makes shin pads] wants you to wear their boots. They are [luminous orange|the colour of a highlighter|oddly heavy]. The money is real.",
    choices: [
      {
        label: "Sign it. Boots are boots.",
        win: [
          "You wear them. They give you blisters and a small but regular income.",
          { moneyW: 6, media: 4, fitness: -2 },
        ],
      },
      {
        label: "Stick with the old pair. They know your feet.",
        win: [
          "Your boots are four years old and held together by tape and belief. They carry on working.",
          { morale: 4, trust: 2 },
        ],
      },
      {
        label: "Negotiate a signature range.",
        only: ["Showman"],
        win: [
          "The '{first} 1' sells eleven pairs, nine of them to your family. You are delighted.",
          { moneyW: 4, media: 10, fans: 3 },
        ],
      },
    ],
  },
  {
    id: "interview",
    title: "The Local Paper",
    body: "A reporter from the local paper wants twenty minutes. [He has been covering {club} since 1987 and has seen your sort before.|She has a dictaphone and a look of deep suspicion.|He opens by asking if you're 'the new one'.]",
    choices: [
      {
        label: "Clichés. One game at a time.",
        win: [
          "'{first}: We Take Each Game As It Comes.' Page 46, opposite the small ads. Perfect.",
          { trust: 4, media: -1 },
        ],
      },
      {
        label: "Be honest about the team's problems.",
        check: { cat: "ment", diff: -2, bonus: { Leader: 12, Professional: 4 } },
        win: [
          "It reads as refreshingly candid. The fans like it. Even {mgr} admits you 'had a point, annoyingly'.",
          { fans: 8, media: 8, trust: 2 },
        ],
        lose: [
          "'{first} SLAMS TEAM-MATES.' You did not slam anyone. You said 'we could be tighter at set pieces'. It doesn't matter now.",
          { trust: -10, media: 6, morale: -4 },
        ],
      },
      {
        label: "Give him a headline.",
        only: ["Showman", "Maverick"],
        win: [
          "You predict {club} will win the lot. It is on the back page and, by Thursday, a mug.",
          { media: 12, fans: 6, trust: -4 },
        ],
      },
    ],
  },
  {
    id: "night_out",
    title: "Team Night Out",
    body: "{mate} is organising a night out. It is [a Wednesday|two days before a game|technically a 'team-bonding meal'], and he has used the phrase 'just a quiet one', which has never once been true.",
    choices: [
      {
        label: "Go. Stay for two. Leave.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 14, Quiet: 6 } },
        win: [
          "You go. You stay for two. You leave. It is the most disciplined thing you do all season.",
          { morale: 6, trust: 2 },
        ],
        lose: [
          "You stay for two. Then for two more. A photo of you with a traffic cone reaches {mgr} before you reach your bed.",
          { morale: 6, trust: -8, fitness: -4, media: 4 },
        ],
      },
      {
        label: "Stay in. Pasta, bed.",
        win: [
          "You are asleep by ten. In the morning the group chat has 340 unread messages and you don't understand any of them.",
          { fitness: 4, morale: -3, trust: 3 },
        ],
      },
      {
        label: "Go. Lead from the front.",
        only: ["Maverick", "Showman"],
        win: [
          "You are the last one standing, on a table, at karaoke. The lads would run through walls for you. {mgr} would like you to run, full stop.",
          { morale: 12, fans: 3, trust: -6, fitness: -6 },
        ],
      },
    ],
  },
  {
    id: "out_of_position",
    title: "A Favour",
    body: "Injury crisis. {mgr} asks if you'd 'do a job' at [left-back|centre-half|right wing-back|in goal for the reserves] for a few weeks. He frames it as a compliment to your football brain.",
    choices: [
      {
        label: "Of course, gaffer.",
        win: [
          "You are terrible at it, but willing, which {mgr} values rather more than he should.",
          { trust: 12, form: -4, morale: -3, grow: "ment" },
        ],
      },
      {
        label: "Politely decline. You know your game.",
        win: [
          "He says he understands. He plays a nineteen-year-old there instead and stares at you every time it goes wrong.",
          { trust: -8, morale: 2 },
        ],
      },
      {
        label: "Agree - and treat it as a challenge.",
        only: ["Professional", "Engine"],
        win: [
          "You watch four hours of video, ask the coaches good questions and are, by the third game, almost competent.",
          { trust: 14, grow: "ment" },
        ],
      },
    ],
  },
  {
    id: "school_visit",
    title: "Community Day",
    body: "The club wants a player for [a primary school assembly|a hospital visit|the opening of a refurbished leisure centre]. It's your day off. {mate} has already said he has 'a thing'.",
    choices: [
      {
        label: "Go, and mean it.",
        win: [
          "A seven-year-old tells you, sincerely, that you are his third-favourite player. You carry that around for a week.",
          { fans: 8, morale: 6, media: 3 },
        ],
      },
      {
        label: "Go. Check your phone throughout.",
        win: [
          "You are photographed checking your phone in front of a mural painted by children. It isn't a great photograph.",
          { fans: -3, media: -4 },
        ],
      },
      {
        label: "You also have 'a thing'.",
        win: [
          "The club sends the mascot instead. He gets a better reception than you would have.",
          { fans: -4, fitness: 2 },
        ],
      },
    ],
  },
  {
    id: "family_house",
    title: "The House You Grew Up In",
    when: (g) => g.savings > 20000 && g.age >= 19,
    body: "{Parent} mentions, for the third time this month and entirely in passing, that [the boiler's on its way out|the neighbours have had an extension|the stairs are getting a bit much].",
    choices: [
      {
        label: "Sort it properly ({cost}).",
        win: [
          "{ParHe} says you shouldn't have. {ParHe} has told the whole street by Sunday. Money well spent.",
          { moneyW: -30, morale: 14, fans: 2 },
        ],
      },
      {
        label: "Pay for the repairs ({cost}).",
        win: [
          "{ParHe} says it's 'plenty'. There is a very slight pause before 'plenty'.",
          { moneyW: -6, morale: 6 },
        ],
      },
      {
        label: "Change the subject.",
        win: [
          "You talk about the football instead. {ParHe} says 'that's nice, love' in a tone you will be thinking about at 3am.",
          { morale: -6 },
        ],
      },
    ],
  },
  {
    id: "flash_car",
    title: "The Car",
    when: (g) => g.wage >= 1500 && g.age >= 18,
    body: "{mate} has turned up at training in [a matt-black 4x4 the size of a bungalow|something Italian with doors that open upwards|a pickup truck, for reasons he can't explain]. The car park is beginning to look like a motor show. Yours is a [Corsa|Fiesta|borrowed Micra].",
    choices: [
      {
        label: "Buy something ridiculous ({cost}).",
        win: [
          "It does eleven miles to the gallon and can't get over the speed bump at the training ground. You love it.",
          { moneyW: -26, morale: 10, media: 5, trust: -3 },
        ],
      },
      {
        label: "Something sensible ({cost}).",
        win: [
          "A nearly-new estate. The lads call you 'Dad' for a month. The boot is tremendous.",
          { moneyW: -9, morale: 4, trust: 2 },
        ],
      },
      {
        label: "Keep the old one running.",
        win: [
          "It fails its MOT in the club car park, publicly. A fan site makes it a recurring character.",
          { fans: 6, morale: -2 },
        ],
      },
    ],
  },
  {
    id: "charity",
    title: "A Good Cause",
    when: rich,
    body: "A [food bank near the ground|children's hospice|grassroots club about to lose its pitch] has written to the players asking for help. Most of the dressing room hasn't opened the letter.",
    choices: [
      {
        label: "A serious donation, quietly ({cost}).",
        win: [
          "You tell nobody. It gets out anyway, months later, and is the nicest thing ever written about you.",
          { moneyW: -12, fans: 10, morale: 8 },
        ],
      },
      {
        label: "Donate and post about it ({cost}).",
        only: ["Showman"],
        win: [
          "The cause gets a lot of attention and so, incidentally, do you. Everybody is slightly better off.",
          { moneyW: -8, fans: 6, media: 10 },
        ],
      },
      {
        label: "Sign a shirt for the raffle.",
        win: ["It raises £40. The winner asks if he can swap it for {mate}'s.", { fans: 2 }],
      },
      {
        label: "Organise the whole squad to chip in.",
        only: ["Leader"],
        win: [
          "You go round the dressing room with a bucket and a stare. Nobody refuses. The total is embarrassing, in a good way.",
          { moneyW: -4, fans: 12, trust: 4, morale: 6 },
        ],
      },
    ],
  },
  {
    id: "old_posts",
    title: "The Old Posts",
    body: "Someone has dug up things you posted online at fourteen. [You called a famous striker 'a donkey'. He is now your team-mate.|You described {rival} as 'the greatest club in the world'.|There is a poem.]",
    choices: [
      {
        label: "Apologise. Briefly. Move on.",
        win: [
          "A two-line statement. It's over in a day. Your team-mates keep it going in the dressing room for considerably longer.",
          { media: -2, trust: 2 },
        ],
      },
      {
        label: "Lean into it.",
        only: ["Showman", "Maverick"],
        win: [
          "You repost the worst one with the caption 'stand by it'. The internet, for once, is on your side.",
          { media: 10, fans: 6 },
        ],
      },
      {
        label: "Delete everything and say nothing.",
        win: [
          "Deleting it makes it news for a further three days. A lesson there.",
          { media: -6, fans: -3 },
        ],
      },
    ],
  },
  {
    id: "new_signing",
    title: "The New Arrival",
    body: "{club} have signed a [Brazilian|Dutch|Croatian|highly rated teenage] {pos} for a fee the paper calls 'undisclosed' and the fans call 'a statement'. He plays exactly where you play.",
    choices: [
      {
        label: "Welcome him. Then outwork him.",
        check: { cat: "ovr", diff: 2, bonus: { Professional: 10, Engine: 8 } },
        win: [
          "You show him round, find him a flat, and by October he's watching you from the bench. He's still a lovely lad.",
          { trust: 10, morale: 6, form: 6 },
        ],
        lose: [
          "You show him round and find him a flat. He takes your place and sends a thank-you card. He really is annoyingly nice.",
          { trust: -6, morale: -8 },
        ],
      },
      {
        label: "Knock on the gaffer's door.",
        check: { cat: "ment", diff: -3, bonus: { Leader: 10 } },
        win: [
          "{mgr} says competition is healthy but that you're 'his man'. You choose to believe it.",
          { trust: 6, morale: 6 },
        ],
        lose: [
          "{mgr} says competition is healthy. He says it again, more slowly, when you start to reply.",
          { trust: -8, morale: -4 },
        ],
      },
      {
        label: "Leave a welcome present in training.",
        only: ["Brick Wall", "Maverick"],
        win: [
          "A robust introduction in the first small-sided game. He gets the message. So does the physio.",
          { trust: -4, fans: 4, morale: 6 },
        ],
      },
    ],
  },
  {
    id: "podcast",
    title: "The Podcast",
    body: "Two ex-pros with microphones and [a crisp sponsor|a mattress sponsor|a sponsor that sells car insurance to people who have never met a car] want you on their podcast. It is 'just banter'. It's always just banter.",
    choices: [
      {
        label: "Go on. Be yourself.",
        check: { cat: "ment", diff: 2, bonus: { Showman: 12, Maverick: -6, Professional: 6 } },
        win: [
          "You come across as funny and normal. A clip does numbers. {Parent} listens to all 94 minutes.",
          { media: 12, fans: 6 },
        ],
        lose: [
          "Forty minutes in, relaxed, you tell the story about {mgr} and the hotel minibar. It was supposed to stay in the dressing room.",
          { media: 8, trust: -12 },
        ],
      },
      {
        label: "Not for you.",
        win: [
          "They get {mate} instead. He tells the minibar story. You have never felt so wise.",
          { trust: 3, morale: 2 },
        ],
      },
    ],
  },
  {
    id: "nutritionist",
    title: "The Nutritionist",
    body: "The club has hired a nutritionist, who has seen your food diary and gone quiet. [The phrase 'beige' was used.|She has circled 'pastry' four times.|He asked whether crisps were 'a regular feature'.]",
    choices: [
      {
        label: "Do the whole plan. Even the beetroot.",
        win: [
          "Three weeks of misery, then you start feeling annoyingly excellent.",
          { fitness: 12, morale: -3 },
        ],
      },
      {
        label: "Meet halfway. Vegetables on weekdays.",
        win: [
          "A compromise both parties can live with. The nutritionist calls it 'a start'. You call it 'finished'.",
          { fitness: 5 },
        ],
      },
      {
        label: "Hire a private chef ({cost}).",
        win: [
          "He cooks, he shops, he hides the biscuits. Best money you've ever spent.",
          { moneyW: -10, fitness: 14, morale: 4 },
        ],
      },
      {
        label: "A pie never hurt anyone.",
        only: ["Maverick", "Brick Wall"],
        win: [
          "The pie did not hurt you. The pies, plural and cumulative, are another matter.",
          { morale: 6, fitness: -8, fans: 3 },
        ],
      },
    ],
  },
  {
    id: "agent",
    title: "The Other Agent",
    body: "A man in a [very shiny suit|quarter-zip and loafers with no socks|coat with a fur collar] buys you a coffee and explains that your current agent is 'small-time'. He has [a client at Real Madrid|a villa he keeps mentioning|three phones].",
    choices: [
      {
        label: "Stay loyal. Your agent's been there since day one.",
        win: [
          "Your agent, when told, sends a fruit basket. It's a small one. It is the thought.",
          { morale: 6, trust: 2 },
        ],
      },
      {
        label: "Sign with him.",
        check: { cat: "ment", diff: 0, bonus: { Professional: 6 } },
        win: [
          "Within a month you have a better boot deal and a watch you didn't ask for. Maybe he is good at this.",
          { moneyW: 10, media: 8 },
        ],
        lose: [
          "He takes fifteen per cent of everything and stops answering his phones, all three of them, around October.",
          { moneyW: -10, morale: -8 },
        ],
      },
      {
        label: "Hear him out, then use it to get better terms from your own.",
        only: ["Professional", "Leader"],
        win: [
          "Your agent discovers a sudden gift for returning calls. Commission down, effort up.",
          { moneyW: 5, morale: 4 },
        ],
      },
    ],
  },
  {
    id: "training_bustup",
    title: "Training Ground",
    body: "{mate} goes through the back of you in a five-a-side that was meant to be 'light'. [He doesn't apologise.|He says 'man's game'.|He laughs.] Everyone has stopped to watch.",
    choices: [
      {
        label: "Get up. Say nothing. Nutmeg him later.",
        check: { cat: "tech", diff: 4, bonus: { Technician: 10, Quiet: 8 } },
        win: [
          "You nutmeg him twice in the next drill. The coaches pretend not to enjoy it.",
          { trust: 6, morale: 8, fans: 2 },
        ],
        lose: [
          "You try to nutmeg him. He closes his legs, and goes through you again for good measure.",
          { morale: -6, fitness: -3 },
        ],
      },
      {
        label: "Square up.",
        win: [
          "A bit of pushing, a lot of pointing, four people holding back men who weren't going anywhere. {mgr} fines you both and privately approves.",
          { trust: -3, morale: 4, moneyW: -1, wageLinked: true, media: 3 },
        ],
      },
      {
        label: "Shake his hand. Be the adult.",
        only: ["Professional", "Leader"],
        win: [
          "He's so thrown that he apologises. By Friday he is carrying your bag as a joke that isn't entirely a joke.",
          { trust: 8, morale: 4 },
        ],
      },
    ],
  },
  {
    id: "investment",
    title: "An Opportunity",
    when: (g) => g.savings > 15000,
    body: "{mate}'s cousin has an investment opportunity: [a cocktail bar in Marbella|a cryptocurrency named after a dog|a racehorse, or more precisely a leg of one|a chain of vape shops]. 'Can't lose,' says {mate}, who has lost before.",
    choices: [
      {
        label: "In you go ({cost}).",
        check: { cat: "ment", diff: -12 },
        win: [
          "Against every law of nature, it pays out. You tell nobody, in case it changes its mind.",
          { moneyW: 30, morale: 8 },
        ],
        lose: [
          "It was not a can't-lose. The cousin is 'between phones'. {mate} is very sorry and also down forty grand.",
          { moneyW: -20, morale: -8 },
        ],
      },
      {
        label: "A polite no.",
        win: [
          "You say you'll 'look at the paperwork'. There is no paperwork. That was the test, and you passed it.",
          { morale: 2 },
        ],
      },
      {
        label: "Ring a proper financial adviser ({cost}).",
        only: ["Professional", "Quiet"],
        win: [
          "A grey man in a grey office puts your money somewhere grey. In twenty years you will want to kiss him.",
          { moneyW: -2, morale: 4, trust: 2 },
        ],
      },
    ],
  },
  {
    id: "old_friend",
    title: "An Old Friend",
    when: (g) => g.wage >= 800,
    body: "A lad you were at school with gets in touch. [His van's been repossessed.|He's opening a barber's and is a bit short.|He needs a deposit for a flat.] He was good to you when you had nothing. He was also the one who taught you to smoke.",
    choices: [
      {
        label: "Help him out ({cost}).",
        win: [
          "He pays back roughly a third and names his first child after you. On balance, a result.",
          { moneyW: -5, morale: 8 },
        ],
      },
      {
        label: "Buy him a pint and offer advice.",
        win: [
          "He takes the pint. He doesn't take the advice. You are not sure the friendship survived the round.",
          { morale: -4 },
        ],
      },
      {
        label: "Get him a job at the club.",
        only: ["Leader", "Showman"],
        win: [
          "He's on the ground staff within the month. The pitch has never looked better and he tells everyone you're soft.",
          { morale: 8, fans: 4 },
        ],
      },
    ],
  },
  {
    id: "documentary",
    title: "The Documentary",
    body: "A streaming service is filming a fly-on-the-wall series at {club}. There's a camera in the [dressing room|canteen|physio room], and a producer keeps asking you to 'just do that again, but walking in'.",
    choices: [
      {
        label: "Ignore them. Do your work.",
        win: [
          "You appear in the series for eleven seconds, eating a banana. Critics call you 'the only sane one'.",
          { trust: 4, media: 2 },
        ],
      },
      {
        label: "Give them something to film.",
        check: { cat: "ment", diff: 0, bonus: { Showman: 14, Maverick: 4 } },
        win: [
          "You're the breakout star of episode three. Strangers in airports quote your team talk back at you.",
          { media: 16, fans: 8 },
        ],
        lose: [
          "The edit isn't kind. You are, for the duration of one news cycle, 'the lad who cried about the bibs'.",
          { media: -8, morale: -6, trust: -3 },
        ],
      },
      {
        label: "Hide in the boot room till they leave.",
        only: ["Quiet"],
        win: [
          "The kit man makes tea. You learn more about {club} in an afternoon than in all your time here.",
          { morale: 6, fans: 3, trust: 2 },
        ],
      },
    ],
  },
  {
    id: "preseason_tour",
    summer: true,
    title: "Pre-Season Tour",
    body: "{club} are off on tour to [the Far East, playing in 90 per cent humidity for a sponsor|Austria, to run up mountains|a holiday camp in Devon, because of 'the budget'|America, where they'll call it 'soccer' at you]. Attendance is expected. Enthusiasm is optional.",
    choices: [
      {
        label: "Throw yourself into it.",
        win: [
          "First in every run. Last out of every ice bath. {mgr} notices, because noticing this sort of thing is his whole personality.",
          { fitness: 8, trust: 8 },
        ],
      },
      {
        label: "Do the minimum. It's July.",
        win: [
          "You jog at the back with the goalkeepers and the injured. You come home rested and marked absent.",
          { fitness: -2, trust: -6, morale: 4 },
        ],
      },
      {
        label: "Become the tour's social secretary.",
        only: ["Showman", "Maverick", "Leader"],
        win: [
          "Quiz night, a penalty shoot-out against the hotel staff, one incident with a golf buggy. Morale has never been higher.",
          { morale: 12, trust: 2, fitness: -3, fans: 3 },
        ],
      },
    ],
  },
  {
    id: "pundit",
    title: "The Pundit",
    body: "A former international, now a professional haver of opinions, has said on television that you're [not good enough for this level|'a luxury'|'living off one good month'|fortunate to be in the squad].",
    choices: [
      {
        label: "Say nothing. Answer on the pitch.",
        check: { cat: "ovr", diff: 2, bonus: { Professional: 10, Quiet: 10 } },
        win: [
          "You have a superb month. He says, on air, that he 'was the first to say there's a player in there'. He wasn't.",
          { form: 8, media: 8, morale: 8 },
        ],
        lose: [
          "You try to answer on the pitch. The pitch isn't listening. He does a segment with arrows.",
          { morale: -8, media: -5, form: -4 },
        ],
      },
      {
        label: "Reply online.",
        only: ["Maverick", "Showman"],
        win: [
          "You post his career stats with no caption. It's petty, it's beneath you, and it gets 80,000 likes.",
          { media: 12, fans: 6, trust: -3 },
        ],
      },
      {
        label: "Ring him up and ask what he'd work on.",
        only: ["Professional", "Leader", "Quiet"],
        win: [
          "He's so surprised that he gives forty minutes of genuinely good advice. He is far nicer about you from then on.",
          { media: 4, grow: "ment", morale: 4 },
        ],
      },
    ],
  },
  {
    id: "kit_launch",
    title: "Kit Launch",
    body: "You've been picked to model the new [away|third|'heritage'] kit. It is [salmon pink|inspired by the town's bus seats|described in the press release as 'graphite storm']. A photographer wants you to 'look moody near a wall'.",
    choices: [
      {
        label: "Look moody near the wall.",
        win: [
          "The photo ends up on the side of the club shop, ten feet tall. You look as if you've been asked a difficult question.",
          { media: 6, fans: 3 },
        ],
      },
      {
        label: "Have fun with it.",
        only: ["Showman"],
        win: [
          "You do the full shoot as a catalogue model from 1986. It goes viral and the kit sells out. Marketing sends flowers.",
          { media: 14, fans: 8 },
        ],
      },
      {
        label: "Ask if someone else can do it.",
        win: [
          "{mate} steps in. He looks moody near the wall for a living now, more or less.",
          { media: -2, morale: 2 },
        ],
      },
    ],
  },
  {
    id: "mentor_vet",
    title: "The Old Pro",
    when: (g) => g.age <= 21,
    body: "The club's oldest player - [thirty-six, two bad knees, six hundred games|a centre-half who has played for eleven clubs|a keeper who remembers muddy pitches] - sits down beside you at lunch. 'Want some advice, kid?'",
    choices: [
      {
        label: "Listen properly.",
        win: [
          "Sleep, stretch, save half of everything, and never trust a chairman in a tracksuit. You write it down, which he pretends not to like.",
          { grow: "ment", fitness: 4, morale: 4 },
        ],
      },
      {
        label: "Nod along, mostly looking at your phone.",
        win: [
          "He tails off. Much later you'll wish you had listened to the part about savings.",
          { morale: 1, trust: -2 },
        ],
      },
      {
        label: "Ask him to stay behind and train with you.",
        only: ["Professional", "Engine", "Technician"],
        win: [
          "An hour a day after everyone's gone home. He shows you things that aren't in any coaching manual. Several aren't strictly in the laws either.",
          { grow: "tech", trust: 6, fitness: 2 },
        ],
      },
    ],
  },
  {
    id: "mentor_kid",
    title: "The Kid",
    when: (g) => g.age >= 30,
    body: "[A seventeen|A sixteen|An eighteen]-year-old from the academy has started copying your warm-up. Today he asks, very formally, whether he may ask you a question.",
    choices: [
      {
        label: "Take him under your wing.",
        win: [
          "You teach him where to stand, when to foul and how to talk to referees. In five years he'll be worth forty million and still text you on your birthday.",
          { morale: 10, trust: 6, fans: 4 },
        ],
      },
      {
        label: "Tell him it's a tough game and nobody helped you.",
        win: [
          "Accurate, and not your finest moment. He nods and goes to ask {mate} instead.",
          { morale: -4, trust: -3 },
        ],
      },
      {
        label: "Race him. Loser carries the cones.",
        only: ["Maverick", "Showman", "Pace Merchant"],
        win: [
          "You lose, narrowly, and carry the cones with enormous dignity. The whole academy turns out to watch.",
          { morale: 8, fans: 5, fitness: 2 },
        ],
      },
    ],
  },
  {
    id: "digs",
    title: "Digs",
    when: (g) => g.age <= 18,
    body: "The club has put you with a landlady called [Maureen|Pat|Mrs Okonkwo|Brenda]. House rules: in by ten, no boots past the mat, and tea is at five whether you are hungry or not.",
    choices: [
      {
        label: "Follow the rules. Help with the washing up.",
        win: [
          "By the new year you're getting the big Yorkshire pudding. She comes to home games and shouts at the referee on your behalf.",
          { morale: 8, fitness: 5, fans: 2 },
        ],
      },
      {
        label: "Out the window after ten.",
        check: { cat: "phys", diff: 0, bonus: { Maverick: 6, "Pace Merchant": 6 } },
        win: [
          "Down the drainpipe, back by one, never caught. A valuable education in movement off the ball.",
          { morale: 10, fitness: -3 },
        ],
        lose: [
          "She's waiting in the kitchen, light off, in the chair. She doesn't shout. She rings the club in the morning.",
          { trust: -10, morale: -4 },
        ],
      },
      {
        label: "Ring home every night.",
        only: ["Quiet"],
        win: [
          "{Parent} doesn't say much, but has started reading the {club} match reports aloud to your nan. Twice.",
          { morale: 10 },
        ],
      },
    ],
  },
  {
    id: "driving_test",
    title: "The Driving Test",
    when: (g) => g.age === 17 || g.age === 18,
    body: "Your driving test is on the morning of [a home game|a reserve match|the team photo]. The examiner supports {rival}. He has already mentioned it.",
    choices: [
      {
        label: "Rearrange it. Football first.",
        win: [
          "You keep getting the bus. So does half the under-18s. It's good for the soul and bad for the legs.",
          { trust: 4, morale: -2 },
        ],
      },
      {
        label: "Take the test.",
        check: { cat: "ment", diff: 4 },
        win: [
          "Two minors. He shakes your hand and says he hopes you have 'an absolute stinker on Saturday'. A fair man.",
          { morale: 10 },
        ],
        lose: [
          "You mount the kerb outside a primary school. He says 'typical {club}' as he writes it down.",
          { morale: -6 },
        ],
      },
    ],
  },
  {
    id: "first_wage",
    title: "First Proper Wage",
    // Once, in the first season the money is real: not three years after it started arriving.
    when: (g) => g.age <= 21 && g.wage >= 600 && (g.flags["waged"] ?? g.year) >= g.year,
    body: "Your first proper pay packet lands. It is more than {parent} earns. [{ParHe} has seen the payslip and gone for a walk.|Your nan has hidden the payslip from {parHim}.|{ParHe} has asked what you plan to do with it, twice.]",
    choices: [
      {
        label: "Save most of it.",
        win: [
          "Boring. Sensible. In fifteen years you'll want to shake your younger self by the hand.",
          { moneyW: 4, morale: 2 },
        ],
      },
      {
        label: "Trainers. All of the trainers ({cost}).",
        win: [
          "Fourteen pairs. You have two feet. The delivery driver now knows your name.",
          { moneyW: -5, morale: 10, media: 2 },
        ],
      },
      {
        label: "Take the family out somewhere with tablecloths ({cost}).",
        win: [
          "Your nan sends the soup back. {Parent} insists on leaving the tip {parSelf}. Best night of the year.",
          { moneyW: -2, morale: 12 },
        ],
      },
    ],
  },
  {
    id: "badges",
    title: "Coaching Badges",
    when: (g) => g.age >= 29,
    body: "The PFA are running coaching courses. It's a room full of players your age all pretending they aren't thinking about the end. There is a flipchart. There are cones.",
    choices: [
      {
        label: "Sign up ({cost}).",
        win: [
          "You learn to say 'transition' eleven times a minute. You also start seeing the game differently, which is irritating and useful.",
          { moneyW: -1, grow: "ment", trust: 4 },
        ],
      },
      {
        label: "Not yet. You're still a player.",
        win: ["You are still a player. You say it twice more on the drive home.", { morale: 3 }],
      },
      {
        label: "Take the session yourself, uninvited.",
        only: ["Leader", "Showman"],
        win: [
          "The tutor lets you. It's chaos for ten minutes and then, oddly, rather good. He takes your number.",
          { grow: "ment", media: 4, morale: 6 },
        ],
      },
    ],
  },
  {
    id: "punditry",
    title: "The Sofa",
    when: (g) => g.age >= 31 && g.meters.media >= 35,
    body: "A broadcaster wants you on the sofa for [a midweek cup game|the international break|a Monday night show]. The fee is decent. You'll have to have opinions and wear a jacket.",
    choices: [
      {
        label: "Do it. Be measured.",
        win: [
          "You say 'for me' before every sentence and get asked back. A second career clears its throat somewhere.",
          { moneyW: 3, media: 8 },
        ],
      },
      {
        label: "Do it. Be honest.",
        only: ["Maverick", "Leader"],
        check: { cat: "ment", diff: 0 },
        win: [
          "You say a manager 'has lost the dressing room'. He is sacked on Thursday. You are now 'outspoken', which pays better.",
          { moneyW: 4, media: 14, fans: 4 },
        ],
        lose: [
          "You say a manager 'has lost the dressing room'. It is your manager. You hadn't meant to say it out loud.",
          { media: 10, trust: -14 },
        ],
      },
      {
        label: "Concentrate on playing.",
        win: [
          "They get {mate}. He's dreadful. You watch from home, shouting better opinions at the screen.",
          { trust: 3, fitness: 2 },
        ],
      },
    ],
  },
  {
    id: "aches",
    title: "Mornings",
    when: (g) => g.age >= 32,
    body: "Getting out of bed now makes a noise. [Your knees sound like someone walking on gravel.|Your back needs a twenty-minute negotiation.|You've started making a small 'oof' when you sit down.]",
    choices: [
      {
        label: "Yoga. Yes, really.",
        win: [
          "You're the only footballer in a class of retired teachers. Margaret, 71, is more flexible than you. You keep going.",
          { fitness: 12, morale: 3 },
        ],
      },
      {
        label: "Ice baths and a personal physio ({cost}).",
        win: [
          "Expensive, freezing and effective. You've bought yourself another season, possibly two.",
          { moneyW: -6, fitness: 16 },
        ],
      },
      {
        label: "Ignore it. Always worked before.",
        win: [
          "It has always worked before. 'Before' is doing a lot of lifting in that sentence.",
          { fitness: -8, morale: 2 },
        ],
      },
    ],
  },
  {
    id: "one_more_year",
    title: "The Question",
    when: (g) => g.age >= 34,
    body: "It comes up everywhere now. [A journalist asks it straight.|{Parent} asks it sideways.|The taxi driver asks it at a red light.] 'So - how long are you going to keep going?'",
    choices: [
      {
        label: "'As long as somebody will have me.'",
        win: [
          "It gets a laugh. It also happens to be the truth, and saying it aloud feels rather good.",
          { morale: 10, fans: 6 },
        ],
      },
      {
        label: "'One more year.'",
        win: [
          "You've said it for three years running. Nobody points this out, which is kind of them.",
          { morale: 2, media: 3 },
        ],
      },
      {
        label: "'Until the legs go. Then one more after that, to be sure.'",
        only: ["Maverick", "Showman", "Engine"],
        win: [
          "It's on a T-shirt within the week. You get a cut. A small one, but a cut.",
          { fans: 10, media: 6, moneyW: 1 },
        ],
      },
    ],
  },
  {
    id: "contract_talks",
    title: "The Meeting Upstairs",
    when: (g) => g.contractYears <= 1 && g.parentClubId === null,
    body: "The [chairman|sporting director|chief executive] wants 'a chat about the future'. There are [biscuits, which is a good sign|no biscuits|biscuits, but the cheap ones].",
    choices: [
      {
        label: "Say you're happy and want to stay.",
        win: [
          "He relaxes visibly. You may just have cost yourself a few quid. You've also made a friend upstairs.",
          { trust: 8, fans: 4, morale: 4 },
        ],
      },
      {
        label: "Mention, casually, that there's 'interest'.",
        check: { cat: "ovr", diff: 2, bonus: { Showman: 6, Leader: 4 } },
        win: [
          "There's no interest. He doesn't know that. The numbers on the table improve noticeably.",
          { moneyW: 8, media: 3, trust: -2 },
        ],
        lose: [
          "He asks who. You say you'd 'rather not say'. He takes a biscuit and eats it very slowly.",
          { trust: -8, morale: -4 },
        ],
      },
      {
        label: "Let your agent do the talking.",
        win: [
          "Your agent talks for an hour. You look out of the window. Nothing is decided and everybody shakes hands.",
          { morale: 1 },
        ],
      },
    ],
  },
  {
    id: "loan_blues",
    title: "On Loan",
    when: (g) => g.parentClubId !== null,
    body: "Nobody from {parent} has rung in [six weeks|two months|a while]. Your loan manager, {mgr}, calls you 'the loan lad'. The flat has [someone else's furniture|a view of a retail park|a boiler with opinions].",
    choices: [
      {
        label: "Treat this as your club. Because, this year, it is.",
        win: [
          "You stop checking {parent}'s results first. The fans here notice. They always notice.",
          { fans: 12, trust: 8, morale: 6 },
        ],
      },
      {
        label: "Ring {parent} and ask if they're watching.",
        win: [
          "They say 'of course' a little too quickly. A man in a club coat is at the next game. He leaves at half time.",
          { morale: -2, media: 2 },
        ],
      },
      {
        label: "Ask the coaches for extra sessions.",
        only: ["Professional", "Engine", "Quiet"],
        win: [
          "With nobody watching and nothing to prove, you get on and improve. It's almost peaceful.",
          { grow: "tech", trust: 6 },
        ],
      },
    ],
  },
  {
    id: "bench_door",
    title: "The Manager's Door",
    when: (g) => g.role === "Bench" || g.role === "Rotation",
    body: "You aren't playing enough. You know it, your agent knows it, and your nan has rung the local radio station about it. {mgr}'s office door is [ajar|shut|open, though he's on the phone].",
    choices: [
      {
        label: "Knock. Ask what you need to do.",
        check: { cat: "ment", diff: 4, bonus: { Professional: 10, Leader: 6 } },
        win: [
          "He gives you three things to work on. You do all three. He notices two. It's enough.",
          { trust: 12, morale: 6, grow: "ment" },
        ],
        lose: [
          "He says 'keep doing what you're doing', which is a sentence with no information in it at all.",
          { morale: -5 },
        ],
      },
      {
        label: "Knock. Tell him you should be playing.",
        check: { cat: "ovr", diff: -4, bonus: { Leader: 8, Maverick: 4 } },
        win: [
          "He likes a bit of fight. You start on Saturday, with the clear understanding that it had better go well.",
          { trust: 8, form: 6, morale: 8 },
        ],
        lose: [
          "He agrees entirely that you should be playing. 'Somewhere,' he adds.",
          { trust: -10, morale: -8 },
        ],
      },
      {
        label: "Keep your head down and wait.",
        win: [
          "You wait. You're very good at waiting by now. It ought to count as an attribute.",
          { morale: -4, trust: 2 },
        ],
      },
    ],
  },
  {
    id: "star_demands",
    title: "Main Man",
    when: (g) => g.role === "Star",
    body: "You are, by some distance, {club}'s best player, and everyone knows it. The club has asked - carefully - whether there's anything you 'need'.",
    choices: [
      {
        label: "A better left-back, please.",
        win: [
          "They can't afford one. They do appreciate being asked for something that isn't a car.",
          { trust: 6, fans: 4 },
        ],
      },
      {
        label: "The number 10 shirt and the penalties.",
        only: ["Showman", "Maverick", "Poacher"],
        win: [
          "Done and done. {mate}, who had both, has stopped passing to you in training.",
          { media: 8, fans: 6, morale: 8, trust: -4 },
        ],
      },
      {
        label: "Nothing. Just pay the staff on time.",
        only: ["Professional", "Leader", "Quiet"],
        win: [
          "It gets round the building within the hour. The tea lady now saves you the good biscuits.",
          { fans: 8, trust: 8, morale: 6 },
        ],
      },
      {
        label: "A pay rise would be a start.",
        win: [
          "They find a little. It comes with a long speech about 'the wage structure', delivered by a man in a £2,000 coat.",
          { moneyW: 6, trust: -3 },
        ],
      },
    ],
  },
  {
    id: "day_job",
    title: "The Day Job",
    when: lowLeague,
    body: "At this level, football doesn't always cover the rent. {mate}, who is also a [plasterer|PE teacher|delivery driver|scaffolder], says his firm is looking for someone. Mornings only.",
    choices: [
      {
        label: "Take it. Money's money.",
        win: [
          "You're up at five and training at seven in the evening. You are permanently tired and, for once, solvent.",
          { moneyW: 14, fitness: -8, morale: 2, fans: 4 },
        ],
      },
      {
        label: "No. Live like a pro, even if you aren't paid like one.",
        win: [
          "Beans on toast and a foam roller. If this doesn't work out, you're going to feel very silly.",
          { fitness: 8, moneyW: -3, trust: 4 },
        ],
      },
      {
        label: "Coach the under-11s for petrol money.",
        only: ["Leader", "Quiet", "Professional"],
        win: [
          "They don't listen to a word you say and they win the league. You're inordinately proud.",
          { moneyW: 2, morale: 10, fans: 6 },
        ],
      },
    ],
  },
  {
    id: "team_bus",
    title: "The Coach",
    when: lowLeague,
    body: "Away at [Gateshead|Torquay|Barrow|Dover]. Five hours each way on a coach whose [heating is either off or volcanic|toilet has been 'out of order' since 2019|driver, Clive, takes the scenic route as a matter of principle]. There's a card school at the back.",
    choices: [
      {
        label: "Join the card school.",
        check: { cat: "ment", diff: -2, bonus: { Maverick: 8, Poacher: 4 } },
        win: ["You clean up. The left-back owes you £60 and his hat.", { moneyW: 2, morale: 8 }],
        lose: [
          "You lose a week's wages to the reserve goalkeeper, who it turns out worked in a casino.",
          { moneyW: -1, morale: -3 },
        ],
      },
      {
        label: "Headphones in. Sleep.",
        win: [
          "You wake up in the car park with a stiff neck and no idea which town this is. Standard.",
          { fitness: 3 },
        ],
      },
      {
        label: "Sit at the front with Clive.",
        only: ["Quiet", "Leader"],
        win: [
          "Clive has driven this club for 31 years and has views on every manager. You learn more than you ever would at the back.",
          { morale: 6, fans: 3, grow: "ment" },
        ],
      },
    ],
  },
  {
    id: "holiday",
    summer: true,
    title: "Two Weeks Off",
    body: "A fortnight before pre-season. Your [cousins|mates|family] want [Dubai|a villa in Portugal|a caravan in Wales, 'like we used to']. Your body wants a dark room.",
    choices: [
      {
        label: "Go. Switch off completely.",
        win: [
          "You don't touch a ball for fourteen days. You come back four pounds heavier and substantially happier.",
          { morale: 12, fitness: -5 },
        ],
      },
      {
        label: "Go, and take your running shoes.",
        only: ["Professional", "Engine"],
        win: [
          "Six o'clock runs on the beach while everyone sleeps. You're a bore on holiday and a machine in pre-season.",
          { morale: 6, fitness: 6 },
        ],
      },
      {
        label: "Stay home and train.",
        win: [
          "The fittest you've ever been in July. Everyone at home is spending the summer communicating by text.",
          { fitness: 10, morale: -6 },
        ],
      },
      {
        label: "Upgrade everyone to somewhere with a butler ({cost}).",
        win: [
          "Nobody knows what to say to the butler. It's still the best holiday anyone can remember.",
          { moneyW: -8, morale: 16, fitness: -4 },
        ],
      },
    ],
  },
  {
    id: "boyhood_club",
    title: "The Old Ground",
    when: (g) => g.savings > 30000,
    body: "The [Sunday league side|junior club|youth team] where you started is in trouble. [The council wants the pitch for flats.|The clubhouse roof has come in.|They can't afford the league fees.] Your old coach rings. He doesn't ask. He just tells you about it.",
    choices: [
      {
        label: "Write the cheque ({cost}).",
        win: [
          "They name the tea hut after you. It is the only honour in your career you've actually cried at.",
          { moneyW: -10, wageLinked: true, morale: 14, fans: 8 },
        ],
      },
      {
        label: "Turn up with boots and run a session.",
        win: [
          "Sixty kids and a bucket collection. It raises less than a cheque would and matters rather more than you expected.",
          { morale: 10, fans: 6, fitness: -1 },
        ],
      },
      {
        label: "Wish him well.",
        win: [
          "He says he understands. They fold in the spring. You find out from a post online.",
          { morale: -10 },
        ],
      },
    ],
  },
  {
    id: "races",
    title: "A Day at the Races",
    when: (g) => g.wage >= 2000,
    body: "Squad day out at [Cheltenham|Chester|Aintree]. {mate} has 'a tip from a lad who knows a lad'. Everyone is in a suit a size too small.",
    choices: [
      {
        label: "A modest flutter.",
        check: { cat: "ment", diff: -4 },
        win: [
          "The horse comes in at 9-1. You're insufferable about it in the minibus.",
          { moneyW: 3, morale: 8 },
        ],
        lose: [
          "The horse is, as far as anyone can tell, still running.",
          { moneyW: -1, morale: 2 },
        ],
      },
      {
        label: "Go big on the tip.",
        only: ["Maverick", "Showman"],
        check: { cat: "ment", diff: -14 },
        win: [
          "It romps home. You buy the entire enclosure a drink and are carried to the minibus.",
          { moneyW: 20, morale: 14, media: 4 },
        ],
        lose: ["A lad who knows a lad, it emerges, knows nothing.", { moneyW: -10, morale: -6 }],
      },
      {
        label: "Soft drinks, watch the horses, home by six.",
        win: [
          "You have a perfectly pleasant day. You're the only one in training on Monday who can say so.",
          { trust: 4, fitness: 2 },
        ],
      },
    ],
  },
  {
    id: "haircut",
    title: "The Haircut",
    body: "The club barber - [a man called Deano who cuts hair in the laundry room|{mate}'s brother-in-law|someone flown in at alarming expense] - suggests 'something a bit different'.",
    choices: [
      {
        label: "Usual, please.",
        win: [
          "Short back and sides. It has never let you down, which is more than you can say for the back four.",
          { trust: 1 },
        ],
      },
      {
        label: "Go on, then.",
        win: [
          "It's [bleached|a mullet|shaved on one side only]. The away fans have a song about it by three o'clock. It's catchy.",
          { media: 8, fans: 4, morale: 3 },
        ],
      },
      {
        label: "Dye it in club colours for the derby.",
        only: ["Showman"],
        win: [
          "Either the best or the worst thing anyone's ever done here. The debate rages. Shirt sales with your name on are up 40 per cent.",
          { media: 14, fans: 12, trust: -3 },
        ],
      },
    ],
  },
  {
    id: "book",
    title: "The Long Journey",
    body: "Another [four-hour coach trip|delayed flight|night in a hotel by a ring road]. The lads are on [a console|their phones|a game involving flicking ears].",
    choices: [
      {
        label: "Join in.",
        win: [
          "You lose at the game, whatever the game is. But you're in the photo, and that matters more than you'd admit.",
          { morale: 6 },
        ],
      },
      {
        label: "Read a book. An actual book.",
        only: ["Quiet", "Professional"],
        win: [
          "You're now 'the Professor'. The lads take the mickey and then, one at a time, quietly ask what you're reading.",
          { morale: 6, grow: "ment" },
        ],
      },
      {
        label: "Watch clips of the opposition.",
        win: [
          "You spot that their left-back always shows inside. It comes in handy. {mgr} says he noticed it first.",
          { trust: 6, form: 4 },
        ],
      },
    ],
  },
  {
    id: "tax_scheme",
    title: "The Film Scheme",
    when: (g) => g.wage >= 15000,
    body: "A [very smooth|very tanned|very reassuring] accountant explains how investing in British films will bring your tax bill down to 'effectively nothing'. Half the dressing room is in. The films do not appear to exist.",
    choices: [
      {
        label: "Half the dressing room can't be wrong.",
        check: { cat: "ment", diff: -10 },
        win: [
          "Somehow it holds up. You're an executive producer on a film about a haunted canal. It's not good.",
          { moneyW: 20, morale: 4 },
        ],
        lose: [
          "Half the dressing room is wrong. The letter from the Revenue is eleven pages long and uses the word 'penalty' more often than a commentator.",
          { moneyW: -35, morale: -12 },
        ],
      },
      {
        label: "Just pay the tax.",
        win: [
          "It hurts every single January. It's the kind of hurt that lets you sleep.",
          { morale: 2, trust: 1 },
        ],
      },
    ],
  },
  {
    id: "bonus_row",
    title: "The Bonus Sheet",
    body: "The squad's win bonuses haven't been paid for [two months|three months|'a bit']. The chairman has been seen [in a new car|on a yacht, on social media|opening a second restaurant]. The lads look to see who'll say something.",
    choices: [
      {
        label: "Say something.",
        check: { cat: "ment", diff: 0, bonus: { Leader: 14, Professional: 4 } },
        win: [
          "You go up, polite and immovable. The money's in by Friday. The lads buy you a pint each, so you can't remember Saturday.",
          { trust: -2, morale: 10, fans: 4, moneyW: 2 },
        ],
        lose: [
          "You go up. You come down with nothing, and a new reputation upstairs as 'a barrack-room lawyer'.",
          { trust: -8, morale: -3 },
        ],
      },
      {
        label: "Let the captain deal with it.",
        win: [
          "The captain deals with it by not dealing with it. The bonuses arrive in May, minus what the club calls 'adjustments'.",
          { morale: -4 },
        ],
      },
      {
        label: "Tell the papers.",
        only: ["Maverick"],
        win: [
          "'CASH CRISIS AT {club}.' The bonuses are paid within 48 hours. The chairman no longer says hello.",
          { moneyW: 2, media: 8, trust: -10, fans: 6 },
        ],
      },
    ],
  },
  {
    id: "new_manager",
    title: "New Gaffer",
    when: (g) => g.clubSeasons >= 1 && g.people.manager.since < g.year && !g.parentClubId,
    body: "The old manager has left 'by mutual consent', meaning he was sacked in a car park. The new one - {mgr} - arrives with [a laptop and a philosophy|a hard stare and a bag of cones|six backroom staff and a book he's written]. Everyone starts from zero.",
    choices: [
      {
        label: "First in, last out. Make it easy for him.",
        win: [
          "By week two he's using you to demonstrate drills. The lads call you teacher's pet. You can live with that.",
          { trust: 14, fitness: 4 },
        ],
      },
      {
        label: "Carry on as you were. He'll see.",
        check: { cat: "ovr", diff: 2 },
        win: ["He sees. It takes him about a month, but he sees.", { trust: 6, morale: 3 }],
        lose: [
          "He doesn't see. He has, he says, 'his own ideas' in your position.",
          { trust: -10, morale: -6 },
        ],
      },
      {
        label: "Introduce yourself properly. Tell him what the squad needs.",
        only: ["Leader"],
        win: [
          "He makes notes. A week later two of your suggestions are 'his new ideas', and you're in the leadership group.",
          { trust: 16, morale: 6 },
        ],
      },
    ],
  },
  {
    id: "superfan",
    title: "The Superfan",
    body: "{fanIntro} hasn't missed a {club} game since [1974|decimalisation|before you were born]. He has decided you're his favourite. He's waiting by the players' entrance again.",
    choices: [
      {
        label: "Stop and chat. Every time.",
        win: [
          "He tells you the same story about the 1981 cup run each week. You now know it well enough to correct him. You don't.",
          { fans: 10, morale: 5, flag: "fan_friend" },
        ],
      },
      {
        label: "Get him tickets for the directors' box.",
        only: ["Showman", "Leader", "Professional"],
        win: [
          "He wears a tie. He shouts at the referee from the padded seats. The chairman is appalled and can't do a thing about it.",
          { fans: 14, morale: 8, moneyW: -1, flag: "fan_friend" },
        ],
      },
      {
        label: "Head down, hood up, into {car}.",
        win: [
          "He says 'another time, then' to {mirror}.",
          { fans: -6, morale: -3, flag: "fan_snub" },
        ],
      },
    ],
  },
  {
    id: "wedding",
    title: "The Big Day",
    when: (g) =>
      g.age >= 24 && g.age <= 33 && !!g.people.family.partner && !g.people.family.married,
    body: "Your {gf} {partner} would like to know whether you've 'thought any more about a date'. The only free weekend is [the international break|the week before pre-season|the one the fixture computer will inevitably ruin].",
    choices: [
      {
        label: "Do it properly ({cost}).",
        win: [
          "A marquee, a band, and {mate} giving a speech that should not have got past a lawyer. The best day of your life, including the cup final.",
          { partner: "marry", moneyW: -20, morale: 18, media: 4 },
        ],
      },
      {
        label: "Something small. Registry office, pub after.",
        win: [
          "Twenty people and a buffet. Your nan says it's the nicest wedding she's been to, and she has been to fourteen.",
          { partner: "marry", moneyW: -2, morale: 12 },
        ],
      },
      {
        label: "'After the season.'",
        win: [
          "It's the fourth season running you've said that. You're informed of this, calmly, which is the worrying part.",
          { morale: -8 },
        ],
      },
    ],
  },
];

/** Events for a player living abroad and not yet settled. */
export const ABROAD_EVENTS: CardDef[] = [
  {
    id: "language",
    title: "The Language",
    when: (g) =>
      isAbroadNow(g) &&
      settledNow(g) < 70 &&
      g.clubSeasons <= 1 &&
      !["ENG", "SCO", "USA", "ISR"].includes(myClub(g).league.country),
    body: "Three months in {country} and your vocabulary is [hello, thank you, offside and 'the bill'|numbers up to six and one swear word|what's on the menu at the place by the training ground]. The club has offered lessons.",
    choices: [
      {
        label: "Lessons, twice a week. Homework and all.",
        win: [
          "Your teacher is strict and seventy. Come spring you can order dinner, argue with a referee and be mildly funny. It changes everything.",
          { settle: 28, morale: 6, trust: 6, fans: 6 },
        ],
      },
      {
        label: "Pick it up in the dressing room.",
        win: [
          "You learn quickly. Nearly all of it is unrepeatable. Your landlady is horrified by what you take to be 'good morning'.",
          { settle: 12, morale: 4 },
        ],
      },
      {
        label: "Point, smile and speak English louder.",
        win: [
          "It works in restaurants. It works less well when {mgr} is explaining a pressing trap.",
          { settle: -4, trust: -6 },
        ],
      },
      {
        label: "Do the first press conference in the language.",
        only: ["Showman", "Leader", "Professional"],
        check: { cat: "ment", diff: 2 },
        win: [
          "Forty seconds of carefully rehearsed sentences. The room applauds. It leads the evening sports news.",
          { settle: 24, media: 12, fans: 12 },
        ],
        lose: [
          "You thank the fans for their support. The word you've used doesn't mean 'support'. It's the most-watched clip in the country.",
          { settle: 10, media: 10, fans: 4, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "homesick",
    title: "Sunday Evening",
    when: (g) => isAbroadNow(g) && settledNow(g) < 75,
    body: "Sundays are the hard bit. The flat is [lovely and silent|very white and very empty|full of furniture you didn't choose]. Back home they'll be [having a roast|at your nan's|down the pub watching the late kick-off].",
    choices: [
      {
        label: "Fly the family out ({cost}).",
        win: [
          "{Parent} rearranges the kitchen, then stands on the balcony saying 'not bad, this' for four days. You play your best game the following week.",
          { moneyW: -4, morale: 14, settle: 12, form: 4 },
        ],
      },
      {
        label: "Ring home. Every Sunday. Make it a rule.",
        win: [
          "The connection's bad and everyone talks at once. It's the best hour of your week.",
          { morale: 8, settle: 6 },
        ],
      },
      {
        label: "Get out of the flat. Walk the city.",
        win: [
          "You find a square, a café, an old man who recognises you and insists on paying. By the third Sunday it's your café.",
          { settle: 18, morale: 8, fans: 4 },
        ],
      },
      {
        label: "Fly home on your day off.",
        only: ["Maverick"],
        win: [
          "Four hours at home, eight hours travelling. {mgr} notices you're shattered on Tuesday, and puts two and two together.",
          { morale: 8, fitness: -6, trust: -6 },
        ],
      },
    ],
  },
  {
    id: "lifestyle",
    title: "Local Customs",
    when: (g) => isAbroadNow(g) && settledNow(g) < 85,
    body: "Things are different in {country}. {custom} You have options.",
    choices: [
      {
        label: "Go fully native.",
        win: [
          "Within a month you can't remember doing it any other way. You go home at new year and are unbearable about {unbearable}.",
          { settle: 22, morale: 6, fitness: 4 },
        ],
      },
      {
        label: "Find the expat pub.",
        win: [
          "There's always one. Full English, football on a dodgy stream, a man called Gary. Comforting. Not, strictly, the point.",
          { morale: 8, settle: -2, fitness: -3 },
        ],
      },
      {
        label: "Import the essentials ({cost}).",
        win: [
          "A suitcase of tea bags, brown sauce and proper crisps comes through customs. The lads try a crisp sandwich. Two are converted.",
          { moneyW: -1, morale: 8, settle: 8, fans: 2 },
        ],
      },
    ],
  },
  {
    id: "foreign_press",
    title: "The Press Here",
    when: (g) => isAbroadNow(g),
    body: "The sports papers in {country} are daily and merciless. Today's gives you [4 out of 10 and a nickname you've had translated twice to be sure|a full page headlined with a pun on your surname|a rating so low that it's a typographical symbol].",
    choices: [
      {
        label: "Stop reading them.",
        win: [
          "{mate} still reads them aloud to you every morning, doing voices. But it's the thought.",
          { morale: 4, settle: 4 },
        ],
      },
      {
        label: "Invite the journalist for a coffee.",
        only: ["Professional", "Leader", "Showman"],
        win: [
          "He's a decent bloke with four kids and a deadline. Your next rating is a 7. You played the same.",
          { media: 12, settle: 8 },
        ],
      },
      {
        label: "Pin it up in your locker.",
        win: [
          "Motivation - or possibly self-harm. Either way you have a very good fortnight.",
          { form: 8, morale: -2 },
        ],
      },
    ],
  },
  {
    id: "ultras",
    title: "The Ultras",
    when: (g) => isAbroadNow(g) && g.clubSeasons <= 2,
    body: "The leader of {club}'s ultras - [a huge man with a tiny dog|a dentist, it emerges|someone they call 'the Professor'] - wants to meet the new foreign signing. It's presented as an honour. It isn't presented as optional.",
    choices: [
      {
        label: "Go. Listen. Shake every hand.",
        win: [
          "You're handed a scarf and an eleven-minute history of the club's grievances. On Sunday there's a banner with your face on it. It's a kind likeness.",
          { fans: 16, settle: 12 },
        ],
      },
      {
        label: "Go, and sing the club song. Badly.",
        only: ["Showman", "Maverick", "Leader"],
        win: [
          "You get the words wrong and the tune wrong and it doesn't matter in the slightest. You are theirs now, for life.",
          { fans: 22, settle: 16, media: 6 },
        ],
      },
      {
        label: "Send your apologies.",
        win: [
          "Your apologies are received. The first misplaced pass on Sunday is received too, with interest.",
          { fans: -10 },
        ],
      },
    ],
  },
];

/** Spain gets extra warmth. */
export const SPAIN_EVENTS: CardDef[] = [
  {
    id: "spain_abuela",
    title: "Señora Carmen",
    when: inSpain,
    body: "Your downstairs neighbour is [eighty-one|seventy-nine|of an age nobody dares ask]. She speaks no English, doesn't care for football, and has decided you're too thin. A dish covered in foil has appeared outside your door.",
    choices: [
      {
        label: "Knock and say thank you, in your best Spanish.",
        win: [
          "Your best Spanish is terrible. She corrects every word, feeds you again, and from then on there's a dish outside every Sunday. She starts watching the matches 'just to see if you've eaten'.",
          { settle: 26, morale: 14, fitness: 3, fans: 4 },
        ],
      },
      {
        label: "Return the dish with flowers.",
        win: [
          "She tells the whole building. The man from the third floor now greets you like a nephew. You've never had so many neighbours.",
          { settle: 20, morale: 12 },
        ],
      },
      {
        label: "Invite her to a match.",
        only: ["Showman", "Leader", "Quiet"],
        win: [
          "She sits in the main stand in her good coat and tells the president he's a disgrace. After the match she informs you that you should have passed sooner. She's right.",
          { settle: 28, morale: 16, fans: 10, media: 6 },
        ],
      },
    ],
  },
  {
    id: "spain_fiesta",
    title: "Fiesta",
    when: inSpain,
    body: "The whole town has closed for [its annual fiesta|the week the bulls come through|a week-long party nobody can properly explain]. There are fireworks at noon. {mate} is at your door with a neckerchief and says you're coming.",
    choices: [
      {
        label: "Go. Obviously.",
        win: [
          "You're passed between families like a favourite cousin. Somebody's grandfather teaches you a dance. At four in the morning you realise, with some surprise, that you live here now.",
          { settle: 26, morale: 16, fans: 10, fitness: -3 },
        ],
      },
      {
        label: "Go for an hour. There's training tomorrow.",
        only: ["Professional"],
        win: [
          "You stay three hours, which by local standards is leaving early. {mgr} is there too, dancing. Training is moved to the afternoon.",
          { settle: 18, morale: 10, trust: 4 },
        ],
      },
      {
        label: "Watch from the balcony.",
        win: [
          "It's beautiful from up here. A child in the street spots you and waves until you wave back. You go down. Of course you go down.",
          { settle: 14, morale: 10 },
        ],
      },
    ],
  },
  {
    id: "spain_paella",
    title: "Sunday at Paco's",
    when: inSpain,
    body: "The kit man, Paco, has been at {club} for [thirty|forty|more than forty] years. He has invited you to Sunday lunch with his family. You've been told that lunch begins at three and ends when it ends.",
    choices: [
      {
        label: "Go, with wine and an empty stomach.",
        win: [
          "Eleven people, four generations and a pan the size of a satellite dish. Nobody lets you help. Paco's mother pinches your cheek and says something that makes everyone laugh. You have rarely been so happy to understand nothing.",
          { settle: 28, morale: 16, trust: 4 },
        ],
      },
      {
        label: "Go, and insist on making dessert.",
        only: ["Showman", "Maverick", "Leader"],
        win: [
          "Your trifle is examined in silence, as if it were an unexploded device. Then it's demolished. You're asked for the recipe, and back next Sunday.",
          { settle: 30, morale: 16, fans: 6 },
        ],
      },
      {
        label: "Say you're busy.",
        win: [
          "Paco says there's always next Sunday. There is. He asks again every week until you say yes.",
          { settle: 6, morale: 2 },
        ],
      },
    ],
  },
];

/** Israel: the language, Friday, Tel Aviv, the heat, and going home. */
/** Tiers six and below: football is the second job. */
export const PART_TIME_EVENTS: CardDef[] = [
  {
    id: "pt_shift",
    title: "The Shift",
    body: "Tuesday night, away, kick-off 7.45, coach at two. Your supervisor at the [warehouse|builders' merchant|call centre|depot] needs you until six and has said so [in writing|twice|while eating your crisps]. {mgr} needs to know by tonight.",
    choices: [
      {
        label: "Swap shifts. Owe somebody a weekend.",
        check: { cat: "ment", bonus: { Professional: 8, Leader: 6 } },
        win: [
          "{mate} covers you in exchange for two Sundays and your parking space. You make the coach with a sausage roll and four minutes to spare.",
          { trust: 8, form: 5, morale: 3, fitness: -3 },
        ],
        lose: [
          "Nobody will swap. You work until six, {drive} and arrive at half-time, in your work boots. You get eleven minutes.",
          { trust: -3, fitness: -6, form: -3 },
        ],
      },
      {
        label: "Ring in sick. It's football.",
        win: [
          "You have a remarkable recovery by 7.45. On Wednesday your supervisor leaves the non-league paper open on your desk at the match report.",
          { trust: 6, form: 6, moneyW: -2, media: 2 },
        ],
      },
      {
        label: "Work the shift. The rent is the rent.",
        win: [
          "You follow the game on a group chat between pallets. {club} lose 2-0. {mgr} says he understands, in the voice of a man who doesn't.",
          { moneyW: 4, trust: -6, morale: -3 },
        ],
      },
    ],
  },
  {
    id: "pt_envelope",
    title: "The Envelope",
    body: "Wages at {club} come in a brown envelope from the treasurer on a Thursday. This Thursday there is no envelope. There is the chairman, who says the [floodlight bill|new boiler|postponed bank holiday gate] has 'knocked things sideways' and asks whether the lads could wait a fortnight.",
    choices: [
      {
        label: "Wait. The club's skint, not crooked.",
        win: [
          "You wait. The envelope turns up three weeks later with a tenner extra and a note that says 'cheers'. The tea lady has heard, and you get the big mug from now on.",
          { fans: 8, trust: 6, moneyW: -2, legacy: 1 },
        ],
      },
      {
        label: "Speak for the dressing room. Politely. Firmly.",
        only: ["Leader", "Professional"],
        check: { cat: "ment", bonus: { Leader: 10 } },
        win: [
          "You ask for half now and half after the next home game. The chairman, who expected shouting, agrees so quickly he surprises himself.",
          { trust: 4, morale: 8, confidence: 5 },
        ],
        lose: [
          "It comes out more firmly than politely. You get your money. You also get left out on Saturday, 'tactically'.",
          { trust: -8, moneyW: 1 },
        ],
      },
      {
        label: "No pay, no play. You've got a day job for charity work.",
        win: [
          "The money appears by Friday, found down the back of a raffle. Nobody in the boardroom makes eye contact with you until spring.",
          { moneyW: 1, trust: -5, fans: -5 },
        ],
      },
    ],
  },
  {
    id: "pt_training",
    title: "Tuesdays and Thursdays",
    body: "Training is two nights a week on [a third of a 3G pitch, next to an under-nines session|a school field lit by one working floodlight|the car park, because the pitch is 'resting']. It finishes at nine. You were up at [five|half five|six] for work and you are up at the same time tomorrow.",
    choices: [
      {
        label: "Do extra on your own. Mornings, before work.",
        check: { cat: "phys", bonus: { Professional: 10, Engine: 8 } },
        win: [
          "Hill sprints in the dark at half past five, watched by one dog walker who assumes you are being chased. By the new year you are the fittest player in the division.",
          { fitness: 8, form: 6, grow: "phys", morale: -2 },
        ],
        lose: [
          "The hill sprints last nine days. Then you sleep through an alarm, a shift and most of a Thursday session.",
          { fitness: -5, moneyW: -1, trust: -3 },
        ],
      },
      {
        label: "Turn up, work hard, go home. That's the deal.",
        win: [
          "You never miss a session. {mgr} notices, because at this level somebody always misses a session.",
          { trust: 7, fitness: 3 },
        ],
      },
      {
        label: "Help the under-nines with their shooting while you wait.",
        only: ["Leader", "Quiet", "Showman", "Playmaker"],
        win: [
          "They beat you at crossbar challenge and tell everyone. Three of their dads now come on Saturdays. That is, proportionally, a surge in attendance.",
          { fans: 8, morale: 8 },
        ],
      },
    ],
  },
];

export const ISRAEL_EVENTS: CardDef[] = [
  {
    id: "isr_hebrew",
    title: "Right to Left",
    when: (g) => inIsrael(g) && settledNow(g) < 85,
    body: "Three months in and your Hebrew runs to [hello, thanks, 'what's happening' and offside|yes, no, 'slowly slowly' and one word you were told never to say to a referee|the numbers on the back of shirts]. The alphabet goes the other way and has no vowels to speak of. The club has found you a teacher.",
    choices: [
      {
        label: "Lessons, twice a week, with homework.",
        win: [
          "Your teacher is a retired sergeant-major called Tzipi. By spring you can order, argue and apologise, which is most of a conversation here. The dressing room stops switching to English for you, which is the real compliment.",
          { settle: 28, morale: 6, trust: 6, fans: 6 },
        ],
      },
      {
        label: "Learn it off {mate} in the dressing room.",
        win: [
          "You pick up a great deal very quickly, about half of it Arabic and almost none of it suitable. Your landlord laughs for a full minute at how you say good morning.",
          { settle: 14, morale: 6 },
        ],
      },
      {
        label: "Everyone speaks English anyway.",
        win: [
          "They do, and beautifully, right up to the moment {mgr} gets cross. Then nobody does, and you are the only one standing in the wrong place.",
          { settle: -2, trust: -6 },
        ],
      },
      {
        label: "Say a line in Hebrew on the pitch-side interview.",
        only: ["Showman", "Leader", "Professional"],
        check: { cat: "ment", diff: 2 },
        win: [
          "One rehearsed sentence about the fans, said correctly, guttural bits and all. The stadium roars. It is on every sports bulletin and your teacher takes the credit, rightly.",
          { settle: 24, media: 12, fans: 14 },
        ],
        lose: [
          "You mean to say the fans were wonderful. What you say is closer to 'the fans were a miracle of plumbing'. They adopt it as a chant by the weekend.",
          { settle: 12, media: 10, fans: 8, morale: -2 },
        ],
      },
    ],
  },
  {
    id: "isr_friday",
    title: "Friday Night",
    when: inIsrael,
    body: "By Friday afternoon the whole country has shut: [no buses, no shops, nobody on the motorway|the supermarket closed at two and you have half a lemon in|the streets have gone quiet in a way you didn't know streets could]. {mate} has rung to say his mother is expecting you for dinner. It was not a question.",
    choices: [
      {
        label: "Go, and take flowers.",
        win: [
          "There are nineteen people, four salads before the food starts, and a grandmother who has decided you're underfed. You are asked your wages, your intentions and your opinion of the left-back. You're sent home with three boxes of leftovers and a standing invitation.",
          { settle: 28, morale: 14, fitness: -2 },
        ],
      },
      {
        label: "Go, and offer to wash up.",
        only: ["Professional", "Quiet", "Leader"],
        win: [
          "You are physically removed from the sink. But it has been noted, discussed across the table and approved. His mother now rings {mate} to ask how you are, and only then how he is.",
          { settle: 30, morale: 14, trust: 4 },
        ],
      },
      {
        label: "Stay in. There's a match on Saturday night.",
        win: [
          "A quiet evening with the half lemon. On Saturday a foil-wrapped parcel is waiting in your locker, with a note that reads, in capitals, 'NEXT WEEK'.",
          { settle: 8, morale: 2, fitness: 2 },
        ],
      },
    ],
  },
  {
    id: "isr_telaviv",
    title: "The City That Doesn't",
    when: inIsrael,
    body: "Tel Aviv does not appear to go to bed. [It is midnight on a Tuesday and the cafes are full of people having breakfast.|At one in the morning there are grandparents on the promenade with ice creams.|The beach has floodlights and two men playing bat-and-ball at you, hard.] {mate} says the evening is just starting, and that the place they're going is 'only ten minutes'.",
    choices: [
      {
        label: "Go out. See what the fuss is about.",
        win: [
          "It was not ten minutes. Everybody there knows who you are, three of them tell you where you should be playing, and one buys you dinner at 2am. You sleep until noon and feel, for the first time, as if you live here.",
          { settle: 24, morale: 14, media: 6, fitness: -4 },
        ],
      },
      {
        label: "The beach at six in the morning instead.",
        only: ["Professional", "Quiet", "Engine"],
        win: [
          "A swim before training with the pensioners, who do it every day of the year and correct your stroke. One of them turns out to have played for {club} in 1971. He is at the gate on Saturday.",
          { settle: 22, morale: 12, fitness: 5 },
        ],
      },
      {
        label: "One coffee, on the boulevard, then home.",
        win: [
          "The coffee takes two hours because four separate people sit down to discuss the weekend's team with you. None of them is wrong. You get home late anyway.",
          { settle: 14, morale: 8, fans: 5 },
        ],
      },
    ],
  },
  {
    id: "isr_heat",
    title: "Thirty-Four at Kick-Off",
    when: (g) => inIsrael(g) && g.clubSeasons <= 2,
    body: "The match starts at half past eight because the afternoon would kill somebody. It is still thirty-four degrees and the air could be wrung out. You grew up training in sideways rain. Your shirt is soaked through in the warm-up.",
    choices: [
      {
        label: "Do what the locals do: slow down, keep the ball.",
        check: { cat: "tech", diff: 0 },
        win: [
          "You stop chasing and start passing. It turns out the game is the same shape at walking pace. {mgr} says you 'finally look like you play here'.",
          { settle: 14, trust: 8, form: 4 },
        ],
        lose: [
          "You slow down and so does your touch. By the hour your legs have gone and you are waved off to polite applause and a towel full of ice.",
          { settle: 6, fitness: -4, trust: -3 },
        ],
      },
      {
        label: "Run through it, the way you were brought up.",
        check: { cat: "phys", diff: 2, bonus: { Engine: 12 } },
        win: [
          "Ninety minutes at full tilt. The crowd has never seen anything like it and suspects you may be unwell. They sing your name anyway.",
          { fans: 14, settle: 10, fitness: -5, rating: 0.3 },
        ],
        lose: [
          "You last fifty-five minutes and are sick behind the dugout. The physio has seen it before: 'Every Englishman. Every August.'",
          { fitness: -8, morale: -4, settle: 4 },
        ],
      },
      {
        label: "Ask the fitness coach for the full hot-weather plan.",
        only: ["Professional"],
        win: [
          "Salt tablets, ice vests, four litres a day and a nap you are too old for. By October you are the fittest man at the club and deeply boring about electrolytes.",
          { fitness: 8, settle: 12, trust: 6 },
        ],
      },
    ],
  },
  {
    id: "isr_home",
    title: "Arrivals",
    when: (g) => homeInIsrael(g) && g.player.nation === "Israel" && g.clubSeasons <= 1,
    body: "You left as a boy with a kit bag and came back as {club}'s signing from {from}. [Your whole family is at the airport, with a banner, which is spelt wrong.|The man at passport control says 'about time' and stamps you in.|Your old youth coach is at the first training session, standing where he always stood.] Everyone would like to know what took you so long, and whether England was really that cold.",
    choices: [
      {
        label: "Tell them the truth: it was that cold.",
        win: [
          "You describe a Tuesday night away in February. Nobody believes the bit about the pies. {Parent} has cooked for forty, and for one evening it is as if you never left.",
          { morale: 16, fans: 8, confidence: 6 },
        ],
      },
      {
        label: "Play it down. Let the football do it.",
        only: ["Quiet", "Professional"],
        win: [
          "You say very little and train very well. Within a month the papers have stopped calling you 'the Englishman' and started calling you by your first name, which here is how you know.",
          { trust: 10, morale: 10, form: 4 },
        ],
      },
      {
        label: "Kiss the badge at the unveiling.",
        only: ["Showman", "Leader", "Maverick"],
        win: [
          "It was the badge you had on your bedroom wall, so nobody can say a word. The clip does the rounds for a week. Your aunt has it as her ringtone.",
          { fans: 16, media: 10, morale: 10 },
        ],
      },
      {
        label: "Admit you already miss the rain a bit.",
        win: [
          "This is received as a medical concern. Three people offer you soup. But {mate} spent a year in Belgium and knows exactly what you mean, and that is one friend made.",
          { morale: 8, trust: 4 },
        ],
      },
    ],
  },
  {
    id: "isr_europe",
    title: "Second Qualifying Round",
    when: inEurope,
    summer: true,
    body: "It is July. The rest of football is on a beach and {club} are playing a European qualifier [away, two flights and a coach from anywhere|at home, in front of a full house that has waited all year for this|in a neutral stadium with nine hundred people in it]. The other lot are [champions of somewhere small and proud|a team of part-timers with a very large centre-half|a famous old name on its way down]. Lose and Europe is over before August.",
    choices: [
      {
        label: "Take the game by the scruff of the neck.",
        check: { cat: "ovr", diff: 0 },
        win: [
          "You run it from the first whistle and then {star}. {club} are through to the next round, and the travelling fans, all sixty of them, are still in the ground an hour later.",
          { star: 1, fans: 12, media: 8, confidence: 6 },
        ],
        lose: [
          "You try to do everything and manage about half. {club} scrape through anyway, on a deflection in the 88th minute that nobody will be claiming.",
          { fans: 2, morale: -3 },
        ],
      },
      {
        label: "Keep it tight. Nothing daft. Take it home level.",
        win: [
          "A disciplined, joyless, entirely successful evening. {mgr} calls it 'a European performance', which is the highest praise he owns.",
          { trust: 8, morale: 4 },
        ],
      },
      {
        label: "Enjoy it. You never thought you'd play in this.",
        only: ["Showman", "Maverick", "Quiet"],
        win: [
          "The anthem plays out of a tinny speaker, the pitch slopes and it is still the best night you've had in a football shirt. You swap shirts with a plumber. He asks for yours first.",
          { morale: 16, fans: 6, confidence: 4 },
        ],
      },
    ],
  },
];

/** Late-career money leagues. */
export const MONEY_EVENTS: CardDef[] = [
  {
    id: "compound",
    title: "The Compound",
    when: inMoney,
    body: "You live in [a villa with nine bathrooms|an apartment on the 61st floor|a gated community with its own golf course]. The pool is heated, or chilled, depending. There is absolutely nothing to do.",
    choices: [
      {
        label: "Take up golf.",
        win: [
          "You are dreadful at golf. You have all the time in the world to become slightly less dreadful.",
          { morale: 8, fitness: -2 },
        ],
      },
      {
        label: "Train twice a day. Standards.",
        only: ["Professional", "Engine"],
        win: [
          "The local lads think you're mad. Three of them start joining in. You may accidentally be changing a culture.",
          { fitness: 10, trust: 8, fans: 6 },
        ],
      },
      {
        label: "Count the money again.",
        win: [
          "It's still there. It is very comforting. It's not quite the same thing as being happy, but you can see it from here.",
          { morale: 3 },
        ],
      },
    ],
  },
  {
    id: "money_motivation",
    title: "The Question of Why",
    when: inMoney,
    body: "A journalist from back home has flown out for a profile. Twenty minutes of small talk, then: 'Be honest. Is this just about the money?'",
    choices: [
      {
        label: "'It's a new challenge in a growing league.'",
        win: [
          "He writes it down without looking up. The headline is 'IT'S NOT ABOUT THE MONEY, SAYS MAN ON {cost} A WEEK'.",
          { media: -4 },
        ],
      },
      {
        label: "'Yes. Have you seen it?'",
        only: ["Maverick", "Showman", "Quiet"],
        win: [
          "Honest to the point of being disarming. The piece is oddly affectionate. Fans at home decide they can't really argue.",
          { media: 10, fans: 6, morale: 6 },
        ],
      },
      {
        label: "'I've got a family, and about four years of knees left.'",
        win: [
          "It's the truth, and it reads like the truth. Nobody who has ever had a mortgage holds it against you.",
          { media: 6, morale: 4 },
        ],
      },
    ],
  },
];

/** Flavour for a career spent entirely in the North West. */
export const NW_EVENTS: CardDef[] = [
  {
    id: "nw_london",
    title: "London Calling",
    when: (g) => isNW(g) && g.age >= 19,
    body: "A [London|south-coast|very wealthy London] club has rung your agent with an offer worth [double|nearly triple|a silly multiple of] your wage. Your agent has not stopped pacing. {Parent} has said {parHe} 'wouldn't dream of interfering', and then interfered for forty minutes.",
    choices: [
      {
        label: "Turn it down. You're not moving for a four-quid coffee.",
        win: [
          "You say no. Your agent has a little sit down. The fans find out by Thursday and you do not buy your own pint for a year.",
          { fans: 14, morale: 8, media: 4 },
        ],
      },
      {
        label: "Turn it down, and use it to get a rise here.",
        check: { cat: "ment", diff: 2, bonus: { Professional: 8, Leader: 6 } },
        win: [
          "The chairman, pale at the thought of the back page, finds some money down the back of the club sofa.",
          { moneyW: 12, fans: 6, trust: -2 },
        ],
        lose: [
          "The chairman calls your bluff, wishes you well in London and goes back to his sandwich. You are staying anyway, obviously, and now everybody knows it.",
          { morale: -6, trust: -4 },
        ],
      },
      {
        label: "Tell the papers you'd 'rather play in the car park here'.",
        only: ["Showman", "Maverick"],
        win: [
          "It is on a banner by the weekend. The London club's fans are upset, which is a bonus.",
          { fans: 18, media: 12, morale: 6 },
        ],
      },
    ],
  },
  {
    id: "nw_family",
    title: "Sunday Dinner",
    when: isNW,
    body: "Sunday at {parent}'s, as ever. [Your nan has views on the left-back.|Your uncle has brought a notebook of tactical suggestions.|{Parent} has the match on record and a finger on the pause button.] There is enough gravy to float a ferry.",
    choices: [
      {
        label: "Sit there and take it. Second helpings.",
        win: [
          "Your nan says you 'looked tired on Saturday' and gives you an extra Yorkshire. It is the best sports science you get all week.",
          { morale: 12, fitness: -2 },
        ],
      },
      {
        label: "Get everyone tickets for the next home game.",
        win: [
          "Fourteen of them, in a row, all shouting your name whenever you touch the ball, and several times when you don't.",
          { morale: 10, fans: 6, moneyW: -1 },
        ],
      },
      {
        label: "Help {parent} with the allotment first.",
        only: ["Quiet", "Professional", "Engine"],
        win: [
          "Two hours of digging in silence. {ParHe} says 'you did all right Saturday' while looking at a cabbage. You nearly cry.",
          { morale: 14, fitness: 3 },
        ],
      },
    ],
  },
  {
    id: "nw_derby_week",
    title: "Derby Week",
    when: isNW,
    body: "It's {rival} on Saturday. [The lad who delivers your post supports them and has stopped delivering your post.|Your cousin supports them and has changed his profile picture.|Half your old school supports them and the group chat is a war zone.]",
    choices: [
      {
        label: "Keep your head down all week.",
        win: [
          "You go to training, you go home, you put your phone in a drawer. By Saturday you are the calmest man in Lancashire.",
          { form: 6, trust: 4 },
        ],
      },
      {
        label: "Give as good as you get in the group chat.",
        check: { cat: "ment", diff: 0, bonus: { Maverick: 8, Showman: 8 } },
        win: [
          "You win the group chat on Tuesday and the match on Saturday. Your cousin has left the country, or at least the conversation.",
          { form: 8, fans: 10, morale: 8 },
        ],
        lose: [
          "Your best line gets screenshotted and pinned up in their dressing room. Their centre-half has it laminated.",
          { form: -6, media: 4, trust: -4 },
        ],
      },
      {
        label: "Take the squad round the supporters' club on Thursday.",
        only: ["Leader", "Showman"],
        win: [
          "Pie, peas and a quiz. An eighty-year-old woman grabs your arm and tells you what it would mean. You don't sleep much. You play like a man possessed.",
          { fans: 14, form: 8, morale: 6 },
        ],
      },
    ],
  },
  {
    id: "nw_mural",
    title: "The Mural",
    when: (g) => isNW(g) && g.meters.fans >= 60,
    body: "Someone has painted you on the gable end of [a chip shop|a tyre fitter's|the pub by the ground]. It is forty feet high. The likeness is [generous|uncanny from the nose down|closer to your uncle, if anything].",
    choices: [
      {
        label: "Go down and thank the artist.",
        win: [
          "He is seventeen and did it with his own money. You sign the wall and pay for the paint. The chip shop gives you a card for free chips for life, which you intend to test.",
          { fans: 12, morale: 10, moneyW: -1 },
        ],
      },
      {
        label: "Pretend you haven't seen it.",
        only: ["Quiet"],
        win: [
          "You drive the long way round for a month. Everyone finds this far more endearing than if you had posed in front of it.",
          { fans: 10, morale: 4 },
        ],
      },
      {
        label: "Pose in front of it, pointing.",
        win: [
          "The photo makes the front of the local paper under the headline 'WALL DONE'. Somebody had been waiting years to use that.",
          { fans: 8, media: 8 },
        ],
      },
    ],
  },
  {
    id: "nw_rain",
    title: "Weather",
    when: isNW,
    body: "It has rained for [eleven|sixteen|twenty-three] days. The training pitch is [a lake|a rumour|being described as 'heavy' by people who are lying]. A new signing from somewhere warm has asked, sincerely, when it stops.",
    choices: [
      {
        label: "Train in it. It's only water.",
        win: [
          "You were raised in this. By the end the new lad is blue and you are whistling.",
          { fitness: 6, trust: 6, morale: 2 },
        ],
      },
      {
        label: "Tell the new lad it clears up in July.",
        only: ["Maverick", "Showman", "Leader"],
        win: [
          "He believes you. The whole squad keeps it going for a fortnight. Team spirit has rarely been better.",
          { morale: 10, trust: 2 },
        ],
      },
      {
        label: "Buy the new lad a proper coat ({cost}).",
        win: [
          "A big one, with a hood. He wears it indoors until April and tells everyone back home that you saved his life.",
          { moneyW: -1, morale: 6, fans: 3, trust: 3 },
        ],
      },
    ],
  },
  {
    id: "nw_school",
    title: "The Old School",
    when: isNW,
    body: "Your old PE teacher, who once told you to 'forget football and learn a trade', has asked you to hand out the prizes at sports day. [He has not changed his tracksuit.|He still calls you by your surname.|He claims he 'always knew'.]",
    choices: [
      {
        label: "Do it graciously.",
        win: [
          "You hand out forty certificates and say something about hard work. A girl in Year 8 megs you in the staff-versus-pupils game. You are delighted for her.",
          { fans: 8, morale: 8 },
        ],
      },
      {
        label: "Do it, and bring up the 'learn a trade' thing in the speech.",
        only: ["Maverick", "Showman"],
        win: [
          "It gets the biggest laugh of the afternoon. He takes it well, considering, and buys you a pint with visible effort.",
          { fans: 10, media: 6, morale: 10 },
        ],
      },
      {
        label: "Send a signed shirt.",
        win: ["It is raffled to fix the minibus. The minibus is still not fixed.", { fans: 2 }],
      },
    ],
  },
  {
    id: "nw_abroad_agent",
    title: "The Brochure",
    when: (g) => isNW(g) && g.age >= 22,
    body: "Your agent has had a brochure printed. It has pictures of [a villa in Spain|a lake in Italy|a penthouse in Dubai] and a number with a lot of noughts. He slides it across the table of a motorway services near [Wigan|Bolton|Warrington].",
    choices: [
      {
        label: "Slide it back.",
        win: [
          "'I can see Winter Hill from my bedroom,' you say. He does not know what that means, and that is rather the point.",
          { morale: 8, fans: 8 },
        ],
      },
      {
        label: "Keep the brochure. You're still not going.",
        win: [
          "It goes in the drawer with the others. On bad days you look at the villa. Then it rains, and you feel better.",
          { morale: 2, media: 3 },
        ],
      },
      {
        label: "Ask if the club abroad would move to Stockport.",
        only: ["Maverick", "Showman", "Quiet"],
        win: [
          "Your agent laughs. You do not. He rings them and actually asks. They have not replied.",
          { morale: 10, media: 6, fans: 6 },
        ],
      },
    ],
  },
];

// The second helping, written in the short form.
EVENTS.push(...MORE_EVENTS);
EVENTS.push(...VETERAN_EVENTS);
ABROAD_EVENTS.push(...MORE_ABROAD);
