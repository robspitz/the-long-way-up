import { myClub } from "./core";
import type { CardDef, Game } from "./types";
import { MORE_LIFE } from "./more/life";
import { VETERAN_LIFE } from "./more/veteran";
import { isGay } from "./partner";

const fam = (g: Game) => g.people.family;
const flag = (g: Game, k: string) => g.flags[k] ?? 0;
const yearsWith = (g: Game) => (fam(g).partner ? g.year - fam(g).since : 0);
const hasMemory = (g: Game) => g.memories.some((m) => m.good && m.kind === "moment");

/**
 * Events about the people who stay: the gaffer, the rival, the mentor, the agent, the family,
 * and what you do with the money. Tokens in braces are filled from the career.
 */
export const LIFE_EVENTS: CardDef[] = [
  {
    id: "gaffer_word",
    title: "A Word From The Gaffer",
    body: "{mgr} keeps you back after training. He {mgrLine}. This is, you gather, about Saturday.",
    choices: [
      {
        label: "Take it. He's the manager.",
        win: [
          "You nod in the right places. {mgr} runs out of steam, claps you on the shoulder and says 'good lad'. You have no idea what was agreed.",
          { trust: 6, morale: -2 },
        ],
      },
      {
        label: "Tell him, politely, that he's wrong.",
        check: { cat: "ment", diff: -3, bonus: { Leader: 12, Maverick: 4 } },
        win: [
          "There is a silence. Then {mgr} says 'go on, then', and listens. On Saturday the team plays your way for twenty minutes and scores twice.",
          { trust: 10, confidence: 6, form: 5, grow: "ment" },
        ],
        lose: [
          "It goes about as well as telling a {mgrStyle} he's wrong usually goes. You train with the under-21s for a week. {mgr} will remember this.",
          { trust: -12, morale: -5, flag: "mgr_row" },
        ],
      },
      {
        label: "Ask him to show you on the video.",
        only: ["Professional", "Technician", "Playmaker"],
        win: [
          "Forty minutes with a laptop. You were, in fairness, nowhere near your magnet. {mgr} seems almost moved that somebody asked.",
          { trust: 9, grow: "ment" },
        ],
      },
    ],
  },
  {
    id: "gaffer_grudge",
    title: "He Hasn't Forgotten",
    when: (g) => flag(g, "mgr_row") >= g.people.manager.since && flag(g, "mgr_row") < g.year,
    body: "It has been a year since you and {mgr} exchanged views. He has not mentioned it since. He has also not picked you for a single pre-season friendly, which is a way of mentioning it.",
    choices: [
      {
        label: "Knock on his door and clear the air.",
        check: { cat: "ment", bonus: { Leader: 8, Professional: 8 } },
        win: [
          "You say sorry for the tone, not the point. {mgr} says that's more or less what he'd have said at your age, and puts the kettle on. Filed, finally, under 'character'.",
          { trust: 14, morale: 5, unflag: "mgr_row" },
        ],
        lose: [
          "You apologise. He accepts, in the manner of a man accepting a parking ticket. It is a start, he says. It does not feel like one.",
          { trust: 3, morale: -3, unflag: "mgr_row" },
        ],
      },
      {
        label: "Say nothing. Be the best trainer at the club.",
        check: { cat: "phys", bonus: { Engine: 10, Professional: 6 } },
        win: [
          "First in, last out, for six weeks. {mgr} says nothing to you, and then names you in the team. That, from him, is a hug.",
          { trust: 10, fitness: 5, unflag: "mgr_row" },
        ],
        lose: [
          "You run yourself into the ground and he watches the whole thing with his arms folded. Still on the bench. Fitter, though.",
          { fitness: 5, morale: -4 },
        ],
      },
    ],
  },
  {
    id: "new_gaffer",
    title: "The New Man",
    // Only a man appointed in the summer just gone, and only before a ball is kicked: see `mgrSummer`.
    when: (g) => g.flags["mgrSummer"] === g.year && g.clubSeasons >= 1 && !g.parentClubId,
    body: "{mgr} has arrived at {club} with two assistants, a reputation as a {mgrStyle} and a laminated code of conduct. In his first meeting he looks round the room as if pricing it up. His eyes pass over you without stopping.",
    choices: [
      {
        label: "Make him notice you in training.",
        check: { cat: "phys", bonus: { Engine: 8, "Pace Merchant": 8 } },
        win: [
          "You win every running drill and one argument with a cone. By Friday he knows your name, and by Saturday he's using it.",
          { trust: 12, fitness: 3, confidence: 4 },
        ],
        lose: [
          "You try so hard to impress that you pull up after twenty minutes. He writes something down. It is not thought to be a compliment.",
          { trust: -4, fitness: -5 },
        ],
      },
      {
        label: "Introduce yourself properly. Shake his hand.",
        only: ["Leader", "Professional", "Showman"],
        win: [
          "You tell him who you are, where you play and that you've never missed a session. He says 'we'll see'. He does see.",
          { trust: 9, morale: 3 },
        ],
      },
      {
        label: "Keep your head down. Managers come and go.",
        win: [
          "You have seen off managers before. You do your work, say good morning, and wait to find out whether this one can count to eleven.",
          { morale: 2, trust: 2 },
        ],
      },
    ],
  },
  {
    id: "rival_podcast",
    title: "As Heard On A Podcast",
    when: (g) => !g.people.rival.retired && g.age >= 19,
    body: "{rivalP}, of {rivalClub}, has been on a podcast. Asked about coming through the same youth leagues as you, he said you were 'a good lad, worked hard', and that he was 'always that bit ahead, technically'. {mate} has sent you the clip eleven times.",
    choices: [
      {
        label: "Rise above it.",
        win: [
          "You say nothing. It costs you a great deal. {mentor} rings to say he's proud of you, which helps, and that {rivalP} was offside most of his childhood, which helps more.",
          { morale: 3, trust: 3, confidence: 2 },
        ],
      },
      {
        label: "Reply. One line. Devastating.",
        only: ["Showman", "Maverick"],
        win: [
          "You post a photo of an under-14s league table with his team second. It does numbers. The feud is now official and the papers are thrilled.",
          {
            media: 9,
            followers: 0.25,
            confidence: 5,
            flag: "rival_feud",
            post: "{handle}: a league table from 2024, no caption (61k likes)",
          },
        ],
      },
      {
        label: "Let your football answer.",
        check: { cat: "ovr", bonus: { Professional: 6 } },
        win: [
          "Next match: man of the match. In the interview you say you 'don't really listen to podcasts'. Everybody knows. It's perfect.",
          { form: 8, confidence: 8, fans: 4, rating: 0.05 },
        ],
        lose: [
          "You try so hard to make a point that you make several, all of them his. Four out of ten. He will have seen the ratings.",
          { form: -6, confidence: -6 },
        ],
      },
    ],
  },
  {
    id: "rival_awards",
    title: "The Awards Dinner",
    when: (g) => !g.people.rival.retired && g.age >= 21 && g.meters.media >= 30,
    body: "A black-tie do in a hotel ballroom. Your table is next to the fire exit. {rivalP} is two tables nearer the stage, naturally, and is coming over.",
    choices: [
      {
        label: "Buy him a drink. You were kids together.",
        win: [
          "It turns out you have more in common with {rivalP} than with anyone else in the room: the same coaches, the same bus, the same fear of the same centre-half. You swap numbers. He is still annoying.",
          { morale: 6, legacy: 1, flag: "rival_peace", unflag: "rival_feud" },
        ],
      },
      {
        label: "A firm handshake and nothing else.",
        win: [
          "You grip. He grips. A photographer captures it. The caption says 'old friends'. Neither of you rings to correct it.",
          { media: 4, confidence: 2 },
        ],
      },
      {
        label: "Ask how {rivalClub} are getting on, innocently.",
        only: ["Maverick", "Showman"],
        win: [
          "He knows exactly what you mean. So does his table. The laugh carries as far as the stage.",
          { confidence: 6, media: 5, flag: "rival_feud" },
        ],
      },
    ],
  },
  {
    id: "mentor_notes",
    title: "{mentor} Has Notes",
    when: (g) => !flag(g, "mentor_gone"),
    body: "{mentor} - {mentorRole} - has watched your last three games and rings to say so. He has Notes. He always has Notes. They are written, you happen to know, on the back of a betting slip.",
    choices: [
      {
        label: "Listen. He's usually right.",
        win: [
          "'You're watching the ball. Watch the man.' It is the same thing he told you at eleven. It is, infuriatingly, still true.",
          { grow: "ment", confidence: 4, flag: "mentor_listened" },
        ],
      },
      {
        label: "Say 'yes, {mentor}' and carry on as you were.",
        win: [
          "He knows you're not listening. He's known since you were eleven. He tells you anyway, and asks if you're eating.",
          { morale: 4 },
        ],
      },
      {
        label: "Go round and watch the games with him.",
        only: ["Quiet", "Professional"],
        win: [
          "Two hours, one pot of tea, a remote control with the pause button worn smooth. You learn more than in a month of analysis and are sent home with a cake.",
          { grow: "ment", morale: 5, trust: 3, flag: "mentor_listened" },
        ],
      },
    ],
  },
  {
    id: "mentor_leaving",
    title: "{mentor}'s Leaving Do",
    when: (g) => g.age >= 25 && !flag(g, "mentor_gone"),
    body: "After more years than anyone can count, {mentor} is finally packing it in. There's a do at the social club: a buffet, a card with a hundred signatures, and a slot for somebody to say a few words. They've asked you.",
    choices: [
      {
        label: "Give the speech.",
        check: { cat: "ment", bonus: { Leader: 10, Showman: 10 } },
        win: [
          "You tell the story about the estate car and the eleven boys in the boot. People cry. {mentor} tells you it was 'a bit long', which from him is a standing ovation.",
          { morale: 8, legacy: 2, fans: 3, flag: "mentor_gone" },
        ],
        lose: [
          "You dry up after a minute and say 'he knows what he means to me'. {mentor} says that'll do nicely, and he means it.",
          { morale: 4, legacy: 1, flag: "mentor_gone" },
        ],
      },
      {
        label: "Skip the speech. Buy him the trip instead.",
        win: [
          "A fortnight somewhere warm, for him and his wife ({cost}). He says you shouldn't have. He has been telling everyone about it since.",
          { moneyW: -3, morale: 6, legacy: 2, flag: "mentor_gone" },
        ],
      },
      {
        label: "Send a card. There's a game on.",
        win: [
          "You sign the card. He understands; he's the one who taught you that the game comes first. You think about it on the coach all the same.",
          { trust: 3, morale: -4, flag: "mentor_gone" },
        ],
      },
    ],
  },
  {
    id: "mentor_echo",
    title: "Watch The Man",
    when: (g) => flag(g, "mentor_listened") > 0 && g.age >= 28,
    body: "A seventeen-year-old at {club} asks how you always seem to know where the ball is going. You open your mouth and {mentor} comes out.",
    choices: [
      {
        label: "'You're watching the ball. Watch the man.'",
        win: [
          "He writes it down. Actually writes it down. You ring {mentor} to tell him, and he says he nicked it off a bloke in 1974.",
          { morale: 7, legacy: 2, trust: 4 },
        ],
      },
      {
        label: "Stay behind with him twice a week.",
        only: ["Leader", "Professional", "Quiet"],
        win: [
          "By spring he's in the first team and telling reporters about the old pro who helped him. You are thirty. You let 'old' go.",
          { legacy: 3, trust: 6, fitness: -2 },
        ],
      },
      {
        label: "Tell him he'll work it out.",
        win: ["He will, probably. Somebody told you once, though.", { morale: -1 }],
      },
    ],
  },
  {
    id: "agent_underpaid",
    title: "{agent} Has Been Thinking",
    when: (g) =>
      g.contractYears >= 2 && g.lastRating >= 7.05 && !g.parentClubId && g.role !== "Bench",
    body: "{agent} rings from a restaurant. He has seen what {club} are paying a player 'half as good as you' and is, he says, physically upset. He would like to go in and ask for more. You are on {cost} a week.",
    choices: [
      {
        label: "Send him in. Demand a rise.",
        check: {
          cat: "ovr",
          p: (g) =>
            0.35 +
            (g.lastRating - 6.8) * 0.5 +
            (g.people.agent.style === "Shark" ? 0.15 : 0) +
            g.meters.fans / 500,
        },
        win: [
          "{agent} emerges after three hours looking like a man who has eaten well. A new wage, backdated. He takes his percentage and, briefly, your hand.",
          { wagePct: 0.18, trust: -3, morale: 6 },
        ],
        lose: [
          "The chairman says no and then tells the local paper he said no. 'Greedy' is the word on the phone-in. {agent} says this is 'part of the process'.",
          { trust: -8, fans: -6, morale: -4 },
        ],
      },
      {
        label: "Ask for a release clause instead.",
        win: [
          "No more money, but a number in the contract. If a bigger club meets it, {club} can't say no. {agent} calls it 'a door'. The chairman calls it something else.",
          { clause: 1.25, trust: -2, fans: -2 },
        ],
      },
      {
        label: "Leave it. A deal's a deal.",
        win: [
          "{agent} sighs for a long time down the phone. Word gets round that you didn't ask. Supporters like that sort of thing more than they like most goals.",
          { fans: 6, trust: 5, legacy: 1, flag: "loyal" },
        ],
      },
    ],
  },
  {
    id: "agent_poached",
    title: "A Bigger Agency",
    when: (g) => g.age >= 20 && g.meters.media >= 35 && g.people.agent.style !== "Shark",
    body: "A man in a very thin tie buys you lunch. His agency represents 'talent across verticals'. He says {agent}, who has looked after you since you were sixteen, is 'a lovely guy' in the tone people use for a dog that has to be rehomed.",
    choices: [
      {
        label: "Sign with the big agency.",
        win: [
          "You ring {agent} yourself, which is the least you can do and feels like it. He wishes you well and means it. Your new agent's first message contains the word 'synergy'.",
          { agent: "new", morale: -5, media: 5, legacy: -1, flag: "left_agent" },
        ],
      },
      {
        label: "Stay with {agent}.",
        win: [
          "You tell {agent} about the lunch. He is quiet for a moment, then says he'll work twice as hard, and then asks what you had to eat.",
          { morale: 6, legacy: 1, flag: "loyal_agent" },
        ],
      },
    ],
  },
  {
    id: "agent_repays",
    title: "{agent} Comes Good",
    when: (g) => flag(g, "loyal_agent") > 0 && flag(g, "loyal_agent") < g.year && !g.sponsor,
    body: "{agent} has not forgotten that you stayed. He rings, almost shy, to say he's 'had a word with a man' and there is a deal on the table - a proper one, with a regional building society that likes 'dependable'.",
    choices: [
      {
        label: "Sign it. Good old {agent}.",
        win: [
          "You hold a passbook and smile. It is the least glamorous advert in football and it pays, reliably, on the first of the month - like {agent}.",
          { sponsor: 3, fans: 3, morale: 5, unflag: "loyal_agent" },
        ],
      },
      {
        label: "Thank him, but pass.",
        win: [
          "He takes it well. He takes everything well. That's rather the problem with him, and also the point.",
          { morale: 1, unflag: "loyal_agent" },
        ],
      },
    ],
  },
  {
    id: "sponsor_offer",
    title: "Brand Partnerships",
    when: (g) => g.meters.media >= 38 && !g.sponsor && g.age >= 19,
    body: "{agent} has two offers and reads them out with equal gravity. One is from [an energy drink the colour of antifreeze|an online bookmaker with a cartoon owl|a crypto exchange nobody can explain]. The other is from [a tyre-fitters|a family pie firm|a carpet warehouse] half a mile from the ground.",
    choices: [
      {
        label: "Take the big money.",
        win: [
          "You film an advert in which you kick a ball through a wall for no reason. The fee is extraordinary. Some supporters have Views.",
          { sponsor: 6, media: 7, fans: -4, followers: 0.2 },
        ],
      },
      {
        label: "Take the local one.",
        win: [
          "Your face goes on the side of three vans. The owner cries at the photoshoot. You get paid, modestly, and never buy a pie again.",
          { sponsor: 2, fans: 7, legacy: 1 },
        ],
      },
      {
        label: "Neither. You're a footballer.",
        win: [
          "{agent} writes 'purist' on a napkin and underlines it twice. {mgr}, somehow, hears about it and approves.",
          { trust: 4, morale: 2 },
        ],
      },
    ],
  },
  {
    id: "sponsor_shoot",
    title: "The Advert",
    when: (g) => g.sponsor !== null,
    body: "{sponsor} would like 'content'. A director in a scarf wants you to look at the product 'as if it has just told you a secret'. It is nine in the morning. There are forty people here.",
    choices: [
      {
        label: "Do it properly. Hit your marks.",
        win: [
          "Fourteen takes. You are, the director says, 'very natural for a sportsman', which you choose to accept.",
          { moneyW: 2, media: 3 },
        ],
      },
      {
        label: "Ham it up.",
        only: ["Showman", "Maverick"],
        win: [
          "You improvise a wink. The wink becomes the advert. The advert becomes a meme. {sponsor} extend the deal out of sheer fright.",
          {
            moneyW: 4,
            media: 9,
            followers: 0.35,
            post: "{handle}: 'The wink was in the script.' It was not in the script. (88k likes)",
          },
        ],
      },
      {
        label: "Get it done in an hour and go to training.",
        win: ["You look at the product. The product looks at you. Done by ten.", { trust: 3 }],
      },
    ],
  },
  {
    id: "socials_viral",
    title: "You Are Trending",
    when: (g) => g.followers >= 2000,
    body: "You wake to four hundred notifications. A clip of you [falling over a water bottle in the warm-up|arguing with a ball boy and losing|celebrating a goal that had been disallowed] has been set to music and seen by more people than have ever watched you play.",
    choices: [
      {
        label: "Lean into it. Post the clip yourself.",
        check: { cat: "ment", bonus: { Showman: 15, Maverick: 6 } },
        win: [
          "You repost it with a caption at your own expense. The internet decides you are 'actually sound'. The club shop sells out of your shirt for unrelated reasons.",
          {
            followers: 0.6,
            media: 8,
            fans: 5,
            post: "{handle}: 'Thinking of retiring.' (1.2m views, most of them the water bottle)",
          },
        ],
        lose: [
          "Your caption is misread by roughly a million people. {agent} drafts an apology for a joke nobody can now locate.",
          { followers: 0.2, media: 4, morale: -5 },
        ],
      },
      {
        label: "Give the phone to the club's media officer.",
        win: [
          "A calm woman with a lanyard posts a photo of you training, captioned 'focused'. It gets nine likes. Peace returns.",
          { trust: 4, morale: 2 },
        ],
      },
      {
        label: "Delete the app.",
        only: ["Quiet", "Professional"],
        win: [
          "You delete it, sleep nine hours and have your best week of training in a year. You reinstall it on Sunday. Everyone does.",
          { form: 5, confidence: 4, followers: -0.05 },
        ],
      },
    ],
  },
  {
    id: "want_away",
    title: "Not In His Plans",
    when: (g) =>
      (g.role === "Bench" || g.role === "Rotation") &&
      g.age >= 21 &&
      g.contractYears >= 2 &&
      !g.parentClubId &&
      !flag(g, "listed"),
    body: "You have started {cost}-a-week's worth of not very many games. {agent} says there are clubs who would play you, if {club} let it be known you were available. That would mean a transfer request, in writing, which {mgr} would take personally.",
    choices: [
      {
        label: "Hand in the transfer request.",
        win: [
          "One paragraph, typed by {agent}, signed by you. {mgr} reads it standing up. Next summer the phone should ring more; this season the dressing room goes a bit quiet when you walk in.",
          { flag: "listed", trust: -10, fans: -8, media: 5 },
        ],
      },
      {
        label: "Ask {mgr} what you need to do.",
        check: { cat: "ment", bonus: { Professional: 10, Leader: 6 } },
        win: [
          "He tells you: two specific things, both fair. You do them. He notices. This is how it's supposed to work and almost never does.",
          { trust: 10, confidence: 5, grow: "ment" },
        ],
        lose: [
          "He says 'just keep doing what you're doing', which is the thing that isn't working.",
          { morale: -5 },
        ],
      },
      {
        label: "Sit tight and take the money.",
        win: [
          "The wage arrives on the 28th regardless. You become very good at head tennis.",
          { morale: -4, fitness: -3 },
        ],
      },
    ],
  },
  {
    id: "buy_house",
    title: "Bricks And Mortar",
    when: (g) => g.wage >= 1500 && !flag(g, "house") && g.savings >= g.wage * 30 && g.age >= 20,
    body: "You are still renting a flat with a view of a retail park. {Parent} thinks it's time you bought somewhere. {agent} has sent two listings: a sensible four-bed near the training ground, and a new-build with a cinema room, a gym and gates.",
    choices: [
      {
        label: "The sensible house ({cost}).",
        win: [
          "A driveway. A boiler that works. A neighbour called Keith who doesn't follow football. You sleep better than you have in years.",
          { moneyW: -30, morale: 9, legacy: 1, flag: "house" },
        ],
      },
      {
        label: "The one with the gates ({cost}).",
        win: [
          "There are eleven bathrooms. A magazine photographs you in four of them. You watch one film in the cinema room and fall asleep.",
          { moneyW: -60, morale: 6, media: 8, fans: -3, flag: "house" },
        ],
      },
      {
        label: "Keep renting. Football's a short career.",
        win: [
          "You stay in the flat. The retail park gets a new sofa shop, which is something.",
          { morale: -2 },
        ],
      },
    ],
  },
  {
    id: "family_support",
    title: "The Boiler",
    when: (g) => g.wage >= 700 && !flag(g, "home_paid") && g.age >= 19,
    body: "{Parent} mentions - in passing, twice, in one phone call - that the boiler's making the noise again, and that the mortgage people have written. They are not asking. They would never ask. That's the trouble.",
    choices: [
      {
        label: "Pay off the mortgage ({cost}).",
        win: [
          "You do it without telling them, and they find out from the bank. There is a phone call during which nobody can speak. It's the best money you ever spend.",
          {
            moneyW: -26,
            morale: 12,
            legacy: 2,
            confidence: 4,
            flag: "home_paid",
            memory: "Paid off the mortgage on the house he grew up in.",
          },
        ],
      },
      {
        label: "Sort the boiler ({cost}).",
        win: [
          "A man comes on Thursday. {Parent} tells everyone at the hairdresser's that their son, the footballer, has put a new boiler in. You're a hero in three postcodes.",
          { moneyW: -2, morale: 6 },
        ],
      },
      {
        label: "Say things are tight just now.",
        win: [
          "They say of course, don't be daft, they're fine. You look at your car for a while afterwards.",
          { morale: -6 },
        ],
      },
    ],
  },
  {
    id: "invest_pitch",
    title: "An Opportunity",
    when: (g) => g.savings >= g.wage * 20 && g.wage >= 600 && g.invested === 0 && g.age >= 20,
    body: "{mate}'s cousin has an opportunity and a laptop. It is [a gin distillery in a railway arch|a chain of padel courts|a cryptocurrency with a dog on it|a restaurant where everything is served on slates]. 'You can't lose,' he says. People only say that about things you can lose.",
    choices: [
      {
        label: "Go in big ({cost}).",
        win: [
          "You sign something on the bonnet of a car. You'll find out at the end of the season whether you're an entrepreneur or an anecdote.",
          { invest: 20, morale: 3 },
        ],
      },
      {
        label: "A small punt ({cost}).",
        win: ["Enough to be interesting, not enough to be a documentary.", { invest: 6 }],
      },
      {
        label: "Give it to {agent}'s accountant instead ({cost}).",
        win: [
          "A woman called Judith puts it in something called a tracker. It is the dullest conversation of your life and you'll thank her at forty.",
          { invest: 12, safe: true, legacy: 1 },
        ],
      },
      {
        label: "No. Thank you. No.",
        win: [
          "{mate}'s cousin says you'll regret it. Statistically, he's the one who will.",
          { morale: 1 },
        ],
      },
    ],
  },
  {
    id: "cars",
    title: "The Showroom",
    when: (g) => g.wage >= 3000 && flag(g, "cars") < g.year - 3,
    body: "A dealership has rung to say they have 'something special' in. It is [matte black|a shade of orange visible from space|lower than your knees]. The salesman addresses you as 'champ'.",
    choices: [
      {
        label: "Buy it ({cost}).",
        win: [
          "It does two hundred miles an hour and you drive it at twenty-eight, to training, over speed bumps. A fan films you failing to get it out of a car park.",
          { moneyW: -15, media: 6, fans: -4, morale: 6, flag: "cars", followers: 0.1 },
        ],
      },
      {
        label: "Buy an estate. There's a dog to think of.",
        win: [
          "Boot space. Heated seats. {mgr} looks at it in the car park and nods, the way he never has at your football.",
          { moneyW: -7, trust: 3, legacy: 1, flag: "cars" },
        ],
      },
      {
        label: "Buy it, and have it wrapped in {club}'s colours.",
        only: ["Showman"],
        win: [
          "It's hideous. The supporters adore it. A child draws a picture of it and the club puts the picture in the programme.",
          { moneyW: -16, fans: 7, media: 8, flag: "cars", followers: 0.2 },
        ],
      },
    ],
  },
  {
    id: "foundation",
    title: "Giving Something Back",
    when: (g) => g.wage >= 4000 && !flag(g, "foundation") && g.age >= 23,
    body: "The pitch you learned on has a padlock on the gate and a sign from the council. The under-9s train in a car park now. Somebody's dad has written you a letter. It's a good letter.",
    choices: [
      {
        label: "Set up a foundation and buy the pitch ({cost}).",
        win: [
          "New turf, floodlights, a sign with your name on it that you asked them not to put up. The under-9s lose their first game there 11-0 and nobody minds.",
          {
            moneyW: -20,
            legacy: 4,
            fans: 8,
            morale: 8,
            flag: "foundation",
            memory: "Bought the pitch he learned on and gave it back to the kids.",
          },
        ],
      },
      {
        label: "Write a cheque, quietly ({cost}).",
        win: [
          "No press release. The padlock comes off. Somebody's dad works out who paid and sends you a second letter, shorter.",
          { moneyW: -5, legacy: 2, morale: 6 },
        ],
      },
      {
        label: "Turn up for a photo and a kickabout.",
        win: [
          "You sign some shirts and nutmeg a seven-year-old, who cries. The padlock stays on.",
          { media: 4, legacy: -1 },
        ],
      },
    ],
  },
  {
    id: "lifestyle",
    title: "A Few Days Off",
    when: (g) => g.wage >= 2000 && g.age >= 20,
    body: "An international break, a clear diary and a bank balance that has started to look at you expectantly. {mate} is going to [Dubai|Las Vegas|Mykonos]. {mentor} is creosoting a fence and could use a hand.",
    choices: [
      {
        label: "Go with {mate}. Live a little ({cost}).",
        win: [
          "There is a pool, a watch you don't remember buying, and a photograph that will need explaining. You come back happy and slightly beige.",
          { moneyW: -8, morale: 9, fitness: -6, media: 5 },
        ],
      },
      {
        label: "Help {mentor} with the fence.",
        win: [
          "Two days, one fence, a flask. He doesn't thank you; he gives you the good biscuits, which is more.",
          { morale: 5, fitness: 2, legacy: 1 },
        ],
      },
      {
        label: "Put the money in the pension and go to the gym.",
        only: ["Professional"],
        win: [
          "You are the only person in the building apart from a cleaner called Maureen, who thinks you're the physio.",
          { fitness: 6, trust: 3 },
        ],
      },
    ],
  },
  {
    id: "meet_partner",
    title: "Somebody",
    when: (g) => !fam(g).partner && g.age >= 19 && flag(g, "split") < g.year - 1,
    body: "At [a friend's barbecue|the physio's leaving do|a charity quiz your table came last in] you end up talking to a {pwoman} called {partner}, who has never heard of you, doesn't follow football and thinks 'holding midfielder' is a euphemism. It is the best conversation you've had in months.",
    choices: [
      {
        label: "Ask for {phers} number.",
        check: { cat: "ment", diff: 4, bonus: { Showman: 8, Leader: 6 } },
        win: [
          "{pShe} puts it in your phone under 'not a footballer'. You ring the next day, which {mate} says is too soon and is exactly right.",
          { partner: "meet", morale: 10, confidence: 4 },
        ],
        lose: [
          "You ask, badly. {pShe} laughs, not unkindly, and gives it to you anyway. You will never be allowed to forget how you asked.",
          { partner: "meet", morale: 8 },
        ],
      },
      {
        label: "Leave it. The season's long enough.",
        win: [
          "You go home and watch the highlights. Twice. {Parent} asks on Sunday whether you've met anyone and you say you've been busy.",
          { morale: -3, form: 2 },
        ],
      },
    ],
  },
  {
    id: "proposal",
    title: "A Question",
    when: (g) => !!fam(g).partner && !fam(g).married && yearsWith(g) >= 2,
    body: "You and your {gf} {partner} have been together long enough that {Parent} has started saying 'no pressure' in a voice with a great deal of pressure in it. There's a ring in your kit bag. It has been there for three away games.",
    choices: [
      {
        label: "Ask. Then a big wedding ({cost}).",
        win: [
          "{partner} says yes before you've finished. Two hundred guests, a band, and {mate}'s best-man speech, which the venue has asked not be repeated.",
          { partner: "marry", moneyW: -12, morale: 14, media: 6, followers: 0.15 },
        ],
      },
      {
        label: "Ask. Then a small do ({cost}).",
        win: [
          "Thirty people, a registry office and a pub. {mentor} wears a tie. {Parent} cries from the car park onwards. It's perfect.",
          { partner: "marry", moneyW: -3, morale: 14, legacy: 1 },
        ],
      },
      {
        label: "Not yet. After the season.",
        win: [
          "The ring goes back in the kit bag. {partner} has, of course, already found it, and says nothing, at some volume.",
          { morale: -5 },
        ],
      },
    ],
  },
  {
    id: "baby",
    title: "News",
    when: (g) =>
      !!fam(g).partner && !isGay(g) && yearsWith(g) >= 2 && fam(g).kids.length < 3 && g.age >= 22,
    body: "Your {gf} {partner} tells you on a Thursday, before training, that she is pregnant, and you put your boots on the wrong feet. You're going to be a dad{again}. The due date is, naturally, in the middle of the run-in.",
    choices: [
      {
        label: "Be at everything. Scans, classes, the lot.",
        win: [
          "{newKid} arrives on a quiet Tuesday, to everyone's relief including {mgr}'s. You have never been so tired or so pleased. You play on Saturday on ninety minutes' sleep and are oddly brilliant.",
          { kid: 1, morale: 16, trust: -2, fitness: -4, confidence: 5 },
        ],
      },
      {
        label: "Hire help. You'll do the nights you can.",
        win: [
          "{newKid} arrives. So does a maternity nurse called Brenda, who terrifies you both. You sleep. You feel slightly bad about sleeping.",
          { kid: 1, moneyW: -4, morale: 10 },
        ],
      },
    ],
  },
  {
    id: "adoption",
    title: "The Panel",
    when: (g) =>
      !!fam(g).partner && isGay(g) && yearsWith(g) >= 2 && fam(g).kids.length < 3 && g.age >= 24,
    body: "You and your {gf} {partner} have done eleven months of forms, two home visits and a course on Saturday mornings, which for once clashed with nothing. The adoption panel sits on a Thursday. The social worker has asked, kindly, whether a footballer's diary has room in it for a child{again}.",
    choices: [
      {
        label: "Be at everything. The panel, the introductions, the lot.",
        win: [
          "The panel says yes inside the hour. {newKid} comes home on a quiet Tuesday, looks the pair of you over and decides you'll do. You play on Saturday on ninety minutes' sleep and are oddly brilliant.",
          { kid: 1, morale: 16, trust: -2, fitness: -4, confidence: 5 },
        ],
      },
      {
        label: "Hire help. You'll do the nights you can.",
        win: [
          "The panel says yes. {newKid} comes home, and so does a nanny called Brenda, who terrifies you both. You sleep. You feel slightly bad about sleeping.",
          { kid: 1, moneyW: -4, morale: 10 },
        ],
      },
    ],
  },
  {
    id: "parent_stands",
    title: "Row F, Seat 12",
    // Only where the family can actually get to the ground.
    when: (g) => g.age <= 27 && myClub(g).league.country === (g.base || "ENG"),
    body: "{Parent} has not missed a home game since you were nine, and has views on all of them. This weekend is a big one, and the club has offered you two seats in the directors' box, with a meal.",
    choices: [
      {
        label: "Put them in the directors' box.",
        win: [
          "They sit next to the chairman and tell him where the team's going wrong. He rings you on Monday to say he agreed with most of it.",
          { morale: 7, trust: 2 },
        ],
      },
      {
        label: "Leave them in the usual seat. It's lucky.",
        win: [
          "Row F, seat 12, flask, same coat. You look up before kick-off and get the nod. You've never played well without the nod.",
          { morale: 5, confidence: 6, form: 4 },
        ],
      },
    ],
  },
  {
    id: "parent_stream",
    title: "The Usual Seat",
    when: (g) => g.age >= 31 && myClub(g).league.country === (g.base || "ENG"),
    body: "{Parent} can't manage the stairs to Row F any more and watches on a tablet you bought, held at arm's length, with the commentary off. They ring at full time, every week, and begin with 'well'.",
    choices: [
      {
        label: "Drive over after every home game.",
        win: [
          "Tea, the highlights and a full debrief. They're harder on you than any manager you've had. You wouldn't miss it.",
          { morale: 8, legacy: 1, fitness: -2 },
        ],
      },
      {
        label: "Get the club to sort a seat with a lift.",
        win: [
          "The club does it without being asked twice. First game back, {Parent} gets a round of applause from the regulars in the next block, and pretends to hate it.",
          { morale: 9, fans: 4 },
        ],
      },
    ],
  },
  {
    id: "partner_job",
    title: "{partner}'s Turn",
    when: (g) => !!fam(g).partner && yearsWith(g) >= 1,
    body: "Your {gf} {partner} has been offered a proper job - the sort that comes with a title and a lanyard - two hundred miles from {club}. For years the family calendar has been built round your fixtures. Nobody has said so. Somebody is about to.",
    choices: [
      {
        label: "Tell {pher} to take it. You'll make it work.",
        win: [
          "A lot of motorway. A lot of reheated dinners. {partner} is happier than you've seen {pher}, and it turns out that's worth about ten points a season.",
          { morale: 6, fitness: -4, legacy: 1, flag: "backed_partner" },
        ],
      },
      {
        label: "Ask {pher} to wait until your contract's up.",
        win: [
          "{pShe} waits. {pShe} says it's fine. It will come up again, at a time of {partner}'s choosing.",
          { morale: -5, form: 3, flag: "asked_to_wait" },
        ],
      },
    ],
  },
  {
    id: "kid_school",
    title: "The School Play",
    when: (g) => fam(g).kids.length >= 1 && g.age >= 27,
    body: "{kid} is third tree in the school play. It is at two o'clock on a Wednesday, which is also when {mgr} has called an extra session, because of Saturday.",
    choices: [
      {
        label: "Go to the play.",
        check: {
          cat: "ment",
          p: (g) => (g.people.manager.style === "Man-Manager" ? 0.9 : 0.45) + g.meters.trust / 400,
        },
        win: [
          "{mgr} says 'of course, go', and asks for a video. {kid} forgets the one line and waves at you instead. Best performance you've seen all year.",
          { morale: 12, trust: 2, legacy: 1 },
        ],
        lose: [
          "{mgr} says it's your decision in a voice that says it isn't. You go anyway. {kid} waves. You'd pay the fine twice.",
          { morale: 10, trust: -7, moneyW: -1, legacy: 1 },
        ],
      },
      {
        label: "Train. Ask {partner} to film it.",
        win: [
          "You watch it on a phone in the car park. The filming is mostly of the back of someone's head. {kid} asks why you weren't there and you don't have a good answer.",
          { trust: 4, morale: -8 },
        ],
      },
    ],
  },
  {
    id: "the_tattoo",
    title: "The Tattoo",
    when: hasMemory,
    body: "A man stops you outside the ground, rolls up his sleeve and shows you his forearm. It is a tattoo of you. Specifically, it is {memory}. The likeness is poor and the date is wrong.",
    choices: [
      {
        label: "Sign underneath it.",
        win: [
          "He says he's going to get the signature tattooed as well. You believe him. You are now, legally or not, part of this man.",
          { fans: 6, morale: 6, confidence: 3 },
        ],
      },
      {
        label: "Tell him the date's wrong.",
        only: ["Professional", "Technician"],
        win: [
          "He looks at it for a long time. 'It was a great day, though,' he says. It was. You sign it anyway.",
          { fans: 4, morale: 4 },
        ],
      },
      {
        label: "Invite him to the players' lounge.",
        win: [
          "He shows the tattoo to the whole squad, the chef and the chairman's wife. {mate} has asked for the artist's number.",
          { fans: 8, media: 3, legacy: 1 },
        ],
      },
    ],
  },
  {
    id: "he_stayed",
    title: "He Stayed",
    when: (g) => flag(g, "loyal") > 0 && flag(g, "loyal") < g.year && g.clubSeasons >= 3,
    body: "There is a new banner behind the goal at {club}. It is a bedsheet, and it says HE STAYED. It refers to you, and to the summer you could have gone and didn't. Somebody has spent a long time on the lettering.",
    choices: [
      {
        label: "Applaud it before kick-off.",
        win: [
          "You clap the banner. The banner's owners go berserk. For as long as you're at {club}, you won't buy a drink within a mile of the ground.",
          { fans: 10, morale: 6, confidence: 4, legacy: 1 },
        ],
      },
      {
        label: "Pretend you haven't seen it.",
        only: ["Quiet"],
        win: [
          "You have seen it. They know you've seen it. You played the whole second half facing it, rather well. No more needs saying.",
          { fans: 7, form: 5 },
        ],
      },
      {
        label: "Mention it to {agent}, for the next contract.",
        win: [
          "{agent} photographs the banner from four angles and puts it in a slideshow. The chairman is shown the slideshow.",
          { wagePct: 0.06, fans: -2 },
        ],
      },
    ],
  },
  {
    id: "debt_called",
    title: "{mate} Remembers",
    when: (g) => flag(g, "covered_mate") > 0 && flag(g, "covered_mate") < g.year,
    body: "The team-mate you covered for, back when he was turning up in yesterday's clothes, rings out of the blue. He's been sober since. He is ringing, he says, because step nine is making amends, and you're on the list.",
    choices: [
      {
        label: "Tell him there's nothing to make amends for.",
        win: [
          "He says there is, actually, and thanks you anyway. You talk for an hour. He's coaching kids now. He says you'd be good at it.",
          { morale: 9, legacy: 2, unflag: "covered_mate" },
        ],
      },
      {
        label: "Tell him you nearly didn't cover for him.",
        win: [
          "He says he knows. He says he'd have understood. You both go quiet, companionably, for a bit.",
          { morale: 6, legacy: 1, confidence: 3, unflag: "covered_mate" },
        ],
      },
    ],
  },
];

/** Big-match moments added in Phase 2: the ones that end up on bedsheets. */
export const BIG_MOMENTS: CardDef[] = [
  {
    id: "cup_final_pen",
    title: "The Cup Final Penalty",
    when: (g) => g.seasonNo % 4 === 2 && g.age >= 19 && g.role !== "Bench",
    body: "A cup final. A hundred and twenty minutes, no goals worth the name, and now this. {mgr} has a list and you're fifth on it. It comes down to you. The walk from the centre circle takes about a fortnight. Somewhere up there {parent} can't look.",
    choices: [
      {
        label: "Pick your corner and don't change your mind.",
        // Shoot-out penalties go in about three times in four; nerve helps.
        check: {
          cat: "ment",
          p: (g) =>
            0.74 +
            (["Professional", "Quiet", "Leader"].includes(g.player.personality) ? 0.05 : 0) +
            (g.meters.confidence - 50) / 500,
        },
        win: [
          "{pendeed}. You don't remember the next ten seconds. You remember {mate} landing on you, and the noise, and the cup being heavier than it looks.",
          {
            trophy: true,
            fans: 18,
            media: 12,
            form: 12,
            confidence: 12,
            morale: 12,
            followers: 0.5,
            rating: 0.1,
          },
        ],
        lose: [
          "It isn't a bad penalty. That's what people will say, kindly, for years. The keeper guessed. You stand there until {mate} comes and gets you.",
          { fans: -4, form: -12, confidence: -14, morale: -12, media: 8 },
        ],
      },
      {
        label: "Wait for the keeper to move.",
        check: {
          cat: "tech",
          p: (g) =>
            0.63 +
            (["Technician", "Poacher"].includes(g.player.trait) ? 0.07 : 0) +
            (g.meters.confidence - 50) / 500,
        },
        win: [
          "He goes early. You roll it the other way at the speed of a Sunday driver. It is the most insolent thing ever done in the name of {club}, and they will put it on a mug.",
          {
            trophy: true,
            fans: 22,
            media: 16,
            form: 12,
            confidence: 14,
            morale: 12,
            followers: 0.8,
            rating: 0.12,
          },
        ],
        lose: [
          "He doesn't move. You've committed to waiting, and so the two of you stand there, briefly, like men at a door. Then you pass it to him.",
          { fans: -8, form: -14, confidence: -16, morale: -14, media: 12, followers: 0.3 },
        ],
      },
    ],
  },
  {
    id: "survival_day",
    title: "Staying Up",
    when: (g) => myClub(g).tier >= 3 && g.age >= 18,
    body: "Last day of the season. {club} need to win and need somebody else not to. Eighty-eight minutes gone, level, and the ball drops to you at the edge of the box with the whole ground holding its breath. On the touchline {mgr} has given up shouting and is simply pointing.",
    choices: [
      {
        label: "Hit it. First time.",
        check: { cat: "tech", diff: -1, bonus: { Poacher: 10, Technician: 8, Maverick: 6 } },
        win: [
          "It goes in off the underside of the bar, which is the only way these should ever go in. There is a pitch invasion. A steward kisses you. {club} are staying up.",
          { star: 1, fans: 20, form: 12, confidence: 12, trust: 10, morale: 10, followers: 0.4 },
        ],
        lose: [
          "Row Z. Possibly Row AA. The final whistle goes on the other ground's result before your shot has landed.",
          { fans: -5, form: -10, confidence: -10, morale: -8 },
        ],
      },
      {
        label: "Take a touch. Find the runner.",
        check: { cat: "ment", bonus: { Playmaker: 12, Professional: 6, Quiet: 6 } },
        win: [
          "You wait half a second longer than anyone in the ground can stand, and slide it to {mate}, who cannot miss and doesn't. He gets the headlines. The people who know, know.",
          { assists: 1, fans: 12, form: 10, confidence: 8, trust: 12, morale: 10 },
        ],
        lose: [
          "The touch is heavy. The moment goes. So, a few minutes later, does the division.",
          { fans: -4, form: -8, confidence: -8, morale: -8 },
        ],
      },
    ],
  },
];

/** What supporters will call it afterwards, by moment. */
export const MEMORY_TEXT: Record<string, [string, string]> = {
  derby: ["the derby against {rival}", "the derby against {rival}, which is best not discussed"],
  cup_giant: ["the cup giant-killing", "the cup tie that got away"],
  fa_qualifier: ["the day they reached the first round proper", "the qualifier that got away"],
  fa_trophy: ["the Trophy run", "the Trophy tie on a Tuesday night"],
  cup_banana: ["the cup upset avoided", "the cup defeat at a ground with a slope"],
  pen90: ["the 90th-minute penalty", "the 90th-minute penalty miss"],
  pen90_gk: ["the 90th-minute penalty save", "the penalty that went under him"],
  sixpointer: ["the six-pointer", "the six-pointer that went wrong"],
  run_in: ["the run-in", "the collapse in the run-in"],
  final_day: ["the final-day winner", "the final day"],
  debut: ["the debut", "the debut nobody mentions"],
  back_again: [
    "the second debut for {club}",
    "the second debut for {club}, which went worse than the first",
  ],
  old_club: ["the goal against {old}", "the day {old} had the last laugh"],
  telly: ["the night it was live on the telly", "the night it was live on the telly, sadly"],
  cup_final_pen: ["the cup final penalty", "the cup final penalty miss"],
  survival_day: ["the goal that kept {club} up", "the day {club} went down"],
  t_opener: ["the tournament opener for {nation}", "the tournament opener for {nation}"],
  t_shootout: ["the shoot-out for {nation}", "the shoot-out miss for {nation}"],
  t_semi: ["the semi-final for {nation}", "the semi-final for {nation}"],
};

const inTrouble = (g: Game) => myClub(g).tier >= 3;

/**
 * Rare, real-life curveballs. Most careers never see one. Handled straight: these are
 * things that happen to people, not punishments handed out by the game.
 */
export const CURVEBALLS: CardDef[] = [
  {
    id: "coming_out",
    curve: "Came out",
    title: "Something To Say",
    when: (g) =>
      !fam(g).partner && !fam(g).married && fam(g).kids.length === 0 && g.age >= 20 && g.age <= 34,
    body: "You have known for years that you're gay. So has {mentor}, who worked it out before you did and has never once made it a thing. Lately, the not-saying has started to weigh more than the saying would. Nobody is forcing your hand. It's your life and, for once, entirely your call.",
    choices: [
      {
        label: "Tell the dressing room. They're who you share a bus with.",
        check: {
          cat: "ment",
          p: (g) =>
            0.7 +
            g.meters.fans / 500 +
            (g.year - 2026) / 150 +
            (g.player.personality === "Showman" || g.player.trait === "Leader" ? 0.08 : 0),
        },
        win: [
          "You stand up after training and say it in one sentence, having rehearsed forty. There is a pause of about a second. Then {mate} asks whether this means you'll stop borrowing his moisturiser, the captain shakes your hand, and {mgr} says training is at ten tomorrow. It is the most ordinary afternoon of your life. You will remember all of it.",
          {
            morale: 16,
            confidence: 10,
            trust: 6,
            form: 6,
            legacy: 2,
            flag: "out",
            queue: "out_after",
            memory:
              "Told the dressing room he was gay. The dressing room asked what was for lunch.",
          },
        ],
        lose: [
          "Most of them are brilliant about it. One or two go quiet, in the way of men who've never had to think about anything before. The captain has a word; by Friday they've caught up. It isn't perfect. It is, you notice on the drive home, a great deal lighter.",
          {
            morale: 10,
            confidence: 6,
            trust: 3,
            legacy: 2,
            flag: "out",
            queue: "out_after",
            memory:
              "Told the dressing room he was gay. Most of them were brilliant. The rest caught up.",
          },
        ],
      },
      {
        label: "Tell everyone. One statement, your own words.",
        check: {
          cat: "ment",
          p: (g) =>
            0.5 +
            g.meters.fans / 300 +
            (g.year - 2026) / 100 +
            (myClub(g).league.base >= 70 ? 0.05 : 0) +
            (g.player.personality === "Showman" || g.player.trait === "Leader" ? 0.1 : 0),
        },
        win: [
          "You post four paragraphs at nine in the morning and turn your phone off. When you turn it back on there are eleven thousand messages. {club} have rainbow corner flags by Saturday, and the away end - to its own surprise - applauds you onto the pitch. A lad of fifteen writes to say he's stayed in his Sunday team because of you. You keep that one.",
          {
            morale: 18,
            confidence: 12,
            fans: 14,
            media: 16,
            followers: 0.6,
            legacy: 5,
            flag: "out",
            queue: "out_after",
            memory:
              "Came out publicly while still playing. Became a hero to a lot of people who needed one.",
            post: "{handle}: 'Nothing's changed. Still can't head it.' (212k likes)",
          },
        ],
        lose: [
          "The reaction is overwhelmingly kind, which the papers find less interesting than the dozen people who aren't. There's a week of phone-ins and one grim away end. {club} back you without blinking; {mgr} tells a press conference that the only thing he cares about is whether you can play on Saturday, and you can. The noise moves on, as noise does. The letters keep coming for years.",
          {
            morale: 11,
            confidence: 7,
            fans: 8,
            media: 18,
            followers: 0.5,
            legacy: 5,
            flag: "out",
            queue: "out_after",
            memory:
              "Came out publicly while still playing. There was some noise. There were far more letters.",
            post: "{handle}: 'Thank you. Properly. Back to work.' (164k likes)",
          },
        ],
      },
      {
        label: "Tell {mentor} properly, and {parent}. That's enough for now.",
        win: [
          "{mentor} says 'I know, son,' and puts the kettle on. {Parent} says they'd wondered, and asks if you're eating properly. You tell nobody else, and find that two people knowing is the difference between a secret and a private life.",
          {
            morale: 10,
            confidence: 5,
            legacy: 1,
            flag: "out_private",
            memory: "Told the people who mattered, and nobody else, which was his right.",
          },
        ],
      },
      {
        label: "Keep it to yourself. It's nobody's business.",
        win: [
          "You decide it's nobody's business, which is true. You're a footballer on a Saturday; the rest is yours. It may be a conversation for another year, or for never. Both are allowed.",
          { morale: 2, flag: "out_kept" },
        ],
      },
    ],
  },
  {
    id: "divorce",
    curve: "Divorce",
    title: "The Kitchen Table",
    when: (g) => fam(g).married !== null && g.year - (fam(g).married ?? g.year) >= 3,
    body: "{partner} says it calmly, at the kitchen table, on a Tuesday: this isn't working, and hasn't been for some time. Too many hotels, too many family occasions built round a fixture list. Nobody has done anything dreadful. That almost makes it harder.",
    choices: [
      {
        label: "Settle it fairly and quietly. Half is half.",
        win: [
          "One solicitor each, one meeting, a two-line statement asking for privacy that the papers mostly respect. Half of everything goes, and it's the right half. You move into a flat with a view of a retail park and start again. You stay on speaking terms, which you will come to think of as the best result of your career.",
          {
            partner: "split",
            savingsPct: -0.45,
            morale: -12,
            confidence: -5,
            legacy: 1,
            memory:
              "Divorced, quietly and fairly. It cost him half of everything and none of his dignity.",
          },
        ],
      },
      {
        label: "Let the lawyers fight it out.",
        check: { cat: "ment", diff: -4, bonus: { Professional: 6 } },
        win: [
          "Eight months, four barristers and an itemised argument about a sofa. You keep more of the money than you might have. You wouldn't describe it as winning.",
          {
            partner: "split",
            savingsPct: -0.28,
            morale: -15,
            media: 8,
            fans: -3,
            form: -5,
            memory: "A divorce that went the distance.",
          },
        ],
        lose: [
          "It ends up on the front pages, with a photograph of you carrying a lamp. The judge is unimpressed by everybody. You lose more than half, and most of a season's sleep.",
          {
            partner: "split",
            savingsPct: -0.6,
            morale: -18,
            media: 14,
            fans: -5,
            form: -8,
            confidence: -8,
            memory: "A divorce conducted largely on the front pages.",
          },
        ],
      },
      {
        label: "Ask for one more go. Counselling. A proper summer at home.",
        check: {
          cat: "ment",
          p: (g) =>
            0.3 +
            (g.flags["backed_partner"] ? 0.25 : 0) -
            (g.flags["asked_to_wait"] ? 0.1 : 0) +
            (g.player.personality === "Quiet" || g.player.personality === "Professional" ? 0.1 : 0),
        },
        win: [
          "You miss the pre-season tour and sit in a room with a box of tissues and a woman called Helen, saying things out loud for the first time in years. It is harder than any pre-season. It works. Slowly, and then properly.",
          {
            morale: 8,
            fitness: -6,
            trust: -4,
            legacy: 1,
            memory: "Nearly divorced. Went to counselling instead of Dubai. It worked.",
          },
        ],
        lose: [
          "You both try, properly, which is more than most manage. It ends anyway - but kindly, and without lawyers enjoying themselves. {partner} keeps the house. You keep the dog at weekends.",
          {
            partner: "split",
            savingsPct: -0.4,
            morale: -8,
            fitness: -4,
            memory: "Divorced, kindly, after really trying.",
          },
        ],
      },
    ],
  },
  {
    id: "night_out_police",
    curve: "The night out",
    title: "Three In The Morning",
    when: (g) => g.age >= 19 && g.age <= 32 && g.player.personality !== "Professional",
    body: "{mate}'s birthday. A taxi rank at three in the morning. Somebody says something about {rival}; somebody else films it. You remember a shove, a shop window and then a police officer who, it turns out, supports {club} and is very disappointed. You're released at dawn 'pending enquiries'. {agent} has rung nineteen times. The club would like a word before training.",
    choices: [
      {
        label: "Front up. Apologise, pay for the window, take the fine.",
        win: [
          "You write the statement yourself, with no lawyers in it. Two weeks' wages, a caution, and an afternoon sweeping up outside the shop while its owner tells you about his knee. {mgr} says 'right', and that's the end of it. People forgive most things if you don't make them drag it out of you.",
          {
            moneyW: -2,
            wageLinked: true,
            trust: -5,
            fans: -2,
            media: 6,
            morale: -5,
            memory:
              "Spent a night in a police cell over a shop window. Apologised, paid up, never did it again.",
          },
        ],
      },
      {
        label: "Say nothing. Let {agent} make it go away.",
        check: {
          cat: "ment",
          p: (g) => 0.42 + (g.people.agent.style === "Shark" ? 0.18 : 0) - g.meters.media / 400,
        },
        win: [
          "{agent} makes several phone calls in a voice you've never heard him use. The enquiries conclude. The window is replaced by an anonymous well-wisher. Outside the club, nobody ever knows the half of it. You know, though.",
          {
            moneyW: -4,
            wageLinked: true,
            trust: -3,
            morale: -3,
            memory: "Was once 'helping police with their enquiries'. The enquiries went nowhere.",
          },
        ],
        lose: [
          "The video comes out on a Sunday. It's worse with sound. The club's statement uses the phrase 'fallen below the standards'; your sponsor's uses the phrase 'with immediate effect'. This is going to take a while.",
          {
            media: 15,
            fans: -10,
            trust: -12,
            morale: -10,
            sponsor: -1,
            missed: 0.08,
            queue: "scandal_saga",
          },
        ],
      },
      {
        label: "Deny it. It wasn't you.",
        check: { cat: "ment", p: () => 0.2 },
        win: [
          "It's dark in the video, and the lad in it is wearing a hood. The story dies in a week. You are not proud of how relieved you are.",
          { trust: -2, morale: -4, legacy: -1 },
        ],
        lose: [
          "The video is in 4K, and you are wearing a training top with your initials on it. Denying it has turned one bad night into a second, longer story. The sponsor goes. {mgr} can't look at you.",
          {
            media: 18,
            fans: -14,
            trust: -16,
            morale: -12,
            sponsor: -1,
            missed: 0.12,
            legacy: -1,
            queue: "scandal_saga",
          },
        ],
      },
    ],
  },
  {
    id: "parent_ill",
    curve: "A parent's illness",
    title: "A Wednesday Phone Call",
    when: (g) => g.age >= 22,
    body: "{Parent} rings on a Wednesday, which they never do, and uses the word 'consultant'. They'd rather you didn't fuss. There will be tests, and then a few months of treatment, in a hospital two hours from {club}. The fixture list, you notice, does not care.",
    choices: [
      {
        label: "Ask {mgr} for time off.",
        check: {
          cat: "ment",
          p: (g) =>
            ({ "Man-Manager": 0.92, Tactician: 0.7, Pragmatist: 0.6, Hairdryer: 0.45 })[
              g.people.manager.style
            ],
        },
        win: [
          "{mgr} says 'go' before you've finished the sentence, and that your shirt will be there when you're back. You spend a month in a hospital car park, eating sandwiches from a machine. You wouldn't swap a minute of it.",
          {
            missed: 0.12,
            morale: 5,
            trust: 5,
            legacy: 1,
            queue: "parent_after",
            memory:
              "Missed a month of the season to sit in a hospital car park. Would do it again.",
          },
        ],
        lose: [
          "{mgr} says he understands, in the tone of a man who doesn't, and mentions Saturday. You go anyway. Some things aren't his decision.",
          {
            missed: 0.12,
            morale: 2,
            trust: -8,
            legacy: 1,
            queue: "parent_after",
            memory:
              "Missed a month of the season to sit in a hospital car park. Would do it again.",
          },
        ],
      },
      {
        label: "Play on. It's what they'd want.",
        win: [
          "It is what they want; they say so, repeatedly. You ring from every team hotel and play as though somebody has turned the sound down. Nobody at the club knows why until much later.",
          {
            form: -8,
            morale: -10,
            confidence: -5,
            trust: 3,
            queue: "parent_after",
            memory:
              "Played a whole season with a parent in hospital. Rang every night from the team hotel.",
          },
        ],
      },
      {
        label: "Pay for the best care there is, and drive over twice a week ({cost}).",
        win: [
          "A private room, a consultant who returns calls and a great deal of motorway. {Parent} complains that the food is too fancy. It's the first thing you've bought that felt like it was worth what you earn.",
          {
            moneyW: -10,
            morale: 2,
            fitness: -5,
            legacy: 1,
            queue: "parent_after",
            memory: "Spent a season on the motorway between the training ground and a hospital.",
          },
        ],
      },
    ],
  },
  {
    id: "baby_sixpointer",
    curve: "The baby and the six-pointer",
    title: "Four In The Morning",
    when: (g) =>
      !!fam(g).partner && !isGay(g) && fam(g).kids.length < 3 && inTrouble(g) && g.age >= 21,
    body: "Your {gf} {partner} goes into labour at four in the morning, three weeks early, on the day {club} play the match that decides whether they stay up. {mgr} has built the entire team talk around you. The hospital is forty minutes one way. The ground is forty minutes the other.",
    choices: [
      {
        label: "The hospital. It's a baby. It's a football match.",
        check: {
          cat: "ment",
          p: (g) => 0.5 + (g.people.manager.style === "Man-Manager" ? 0.2 : 0),
        },
        win: [
          "You ring {mgr} from the car. He says a word, then says 'go on, then'. {newKid} arrives at ten past three, just as {club} scrape the draw they needed without you. The away end sings the baby's name, which they have guessed wrong.",
          {
            kid: 1,
            morale: 18,
            fans: 6,
            trust: 2,
            confidence: 5,
            memory:
              "Missed a relegation six-pointer for the birth of {newKid}. Has never regretted it for a second.",
          },
        ],
        lose: [
          "{newKid} arrives at ten past three. {club} lose. {mgr} says nothing about it, quite loudly, for a month. You look at {newKid} and find you can live with that.",
          {
            kid: 1,
            morale: 15,
            trust: -9,
            fans: -3,
            memory:
              "Missed a relegation six-pointer for the birth of {newKid}. Has never regretted it for a second.",
          },
        ],
      },
      {
        label: "Play - she says go - and then drive like the wind.",
        check: { cat: "ovr", bonus: { Leader: 8, Engine: 6 } },
        win: [
          "{partner} says 'go and win, and then get here'. You {star}, come off on eighty minutes to a standing ovation, and are driven to the hospital by a steward with the hazards on. You arrive eleven minutes after {newKid} does. She says that's about what was expected.",
          {
            kid: 1,
            star: 1,
            fans: 16,
            morale: 12,
            form: 8,
            confidence: 8,
            followers: 0.3,
            memory:
              "Kept {club} up, then drove to the hospital to meet {newKid}. Eleven minutes late.",
          },
        ],
        lose: [
          "You play as you'd expect a man to play with his phone in his sock. Off at half-time, by mutual consent. You miss the birth by an hour and the result by ninety minutes. Both, in the end, turn out fine.",
          {
            kid: 1,
            form: -8,
            morale: 5,
            trust: -3,
            memory:
              "Played a relegation decider while {newKid} was being born. Neither went to plan. Both turned out fine.",
          },
        ],
      },
    ],
  },
  {
    id: "gambling",
    curve: "The gambling",
    title: "The Number",
    when: (g) => g.wage >= 800 && g.age >= 20,
    body: "It started with the horses on the team bus. Then an app, then two, then a man who takes bets by text. There is now a number, and you haven't said it out loud to anyone. You've started checking results during team talks. Yesterday you lied to {agent} about where your wages had gone.",
    choices: [
      {
        label: "Tell {agent}, and ring the players' union helpline.",
        win: [
          "{agent} doesn't shout. He drives over, takes your phone, and sits with you while you make the call. There is a payment plan ({cost}), a counsellor on Thursdays and a block on every app. It's the hardest phone call of your life and the best. You still go on Thursdays.",
          {
            moneyW: -12,
            morale: 3,
            confidence: -2,
            legacy: 2,
            flag: "got_help",
            memory:
              "Got into trouble with gambling, asked for help, and got out. Does the talk for the academy lads every August.",
          },
        ],
      },
      {
        label: "Tell no one. Win it back.",
        check: { cat: "ment", p: () => 0.18 },
        win: [
          "One accumulator, five results, and the number is gone. You know exactly how lucky that was. You delete everything that night, with shaking hands, and never tell a soul.",
          { morale: 2, confidence: -3 },
        ],
        lose: [
          "You don't win it back. Nobody ever wins it back. By the time {agent} finds out, the number has a comma in a different place. Then - late, but not too late - you make the phone call you should have made first.",
          {
            savingsPct: -0.5,
            morale: -14,
            confidence: -8,
            form: -6,
            legacy: 1,
            flag: "got_help",
            memory:
              "Lost half of everything trying to win back the other half. Then asked for help.",
          },
        ],
      },
      {
        label: "Borrow it from {mate} and call it quits.",
        win: [
          "{mate} lends you the money without asking why, which is worse than if he had. You pay him back by the new year. The apps are still on your phone. You both know this hasn't really been dealt with.",
          {
            moneyW: -6,
            morale: -6,
            trust: -2,
            memory: "Owed a team-mate a great deal of money, once, and paid it back.",
          },
        ],
      },
    ],
  },
  {
    id: "mate_trouble",
    curve: "A team-mate in trouble",
    title: "He's Fine, Gaffer",
    when: (g) => g.age >= 20,
    body: "{mate} has turned up to training in yesterday's clothes for the third time this month. He's your room-mate on away trips and the funniest man you know. This morning {mgr} asks you, directly and quietly, whether {mate} is alright. He isn't.",
    choices: [
      {
        label: "'He's fine, gaffer. Stomach bug.'",
        check: { cat: "ment", p: () => 0.5 },
        win: [
          "You cover for him, and then you drive him home and tell him it's the last time. Something about your face gets through. He rings a number that night. It could very easily have gone the other way.",
          {
            morale: 3,
            flag: "covered_mate",
            memory:
              "Covered for a team-mate who was struggling. He got better. It could have gone the other way.",
          },
        ],
        lose: [
          "You cover for him. A fortnight later he puts his car through a garden wall at four in the morning. Nobody's hurt. {mgr} looks at you across the dressing room and you both know what you told him.",
          {
            trust: -12,
            morale: -9,
            confidence: -4,
            memory: "Covered for a team-mate who needed help more than he needed an alibi.",
          },
        ],
      },
      {
        label: "Tell {mgr} the truth, quietly.",
        win: [
          "{mgr} listens, nods and says he'll sort it properly: the club doctor, time off, no fines. {mate} doesn't speak to you for six months. Then, in April, a text: 'Thanks. You were right. Don't let it go to your head.'",
          {
            trust: 6,
            morale: -4,
            legacy: 2,
            memory:
              "Told the truth about a team-mate's drinking. Lost a friend for six months and probably saved him.",
          },
        ],
      },
      {
        label: "Talk to {mate} yourself first.",
        only: ["Leader", "Quiet", "Professional"],
        check: { cat: "ment", bonus: { Leader: 15 } },
        win: [
          "A long drive, no radio. He cries; you pretend to check the mirrors. You go to the club doctor together the next morning, and you sit in the waiting room.",
          {
            trust: 5,
            morale: 4,
            legacy: 3,
            flag: "covered_mate",
            memory: "Sat in a waiting room with a team-mate who'd finally asked for help.",
          },
        ],
        lose: [
          "He tells you to mind your own business, with some force. But he's heard it now. People often need to hear it three times; you were the first.",
          { morale: -5, legacy: 1 },
        ],
      },
    ],
  },
  {
    id: "friend_funeral",
    curve: "A friend's funeral",
    title: "Friday",
    when: (g) => g.age >= 21,
    body: "{friend} has died. Your oldest friend - the one who was better than you at twelve and gave it up at fifteen, who came to every game he could and told you how badly you'd played. He was {age}. The funeral is on Friday. {club} play on Saturday.",
    choices: [
      {
        label: "Carry him on Friday. Play on Saturday.",
        check: { cat: "ment", bonus: { Leader: 6, Quiet: 6 } },
        win: [
          "You carry the coffin with five lads from the old estate. On Saturday you {star}, and point at the sky, and feel faintly ridiculous, and know exactly what {friend} would have said about it.",
          {
            star: 1,
            fans: 8,
            morale: -4,
            confidence: 4,
            memory: "Buried his oldest friend on a Friday and scored for him on the Saturday.",
          },
        ],
        lose: [
          "You go, and then you play, and you're not really there for either. {mgr} takes you off at half-time, kindly, and tells you to go home. Nobody blames you. You should have had the week.",
          {
            form: -6,
            morale: -9,
            trust: 2,
            memory:
              "Buried his oldest friend on a Friday and played on the Saturday. Shouldn't have. Nobody blamed him.",
          },
        ],
      },
      {
        label: "Take the week. Football can wait.",
        win: [
          "{mgr} doesn't argue. You spend the week in the pub you both grew up in, with people you haven't seen since school, telling the same four stories. It's the only place you want to be.",
          {
            missed: 0.04,
            morale: -3,
            legacy: 1,
            confidence: 2,
            memory:
              "Took a week off when his oldest friend died, and spent it in the pub they grew up in.",
          },
        ],
      },
    ],
  },
  {
    id: "dark_spell",
    curve: "The dark spell",
    title: "The Car Park",
    when: (g) => g.age >= 21,
    body: "Nothing has happened. That's the confusing part. The football's fine, the money's fine, and for two months you have sat in the car outside the training ground for twenty minutes every morning before you could make yourself go in. You've been telling people you're tired.",
    choices: [
      {
        label: "See the club psychologist.",
        win: [
          "Her office is next to the boot room and nobody looks up when you go in, which is the first surprise. She says several things you already knew and one you didn't. It isn't fixed in a week. But there's a week, in spring, when you realise you drove straight in.",
          {
            morale: 10,
            confidence: 8,
            form: 3,
            legacy: 1,
            flag: "talked",
            queue: "mind_after",
            memory: "Had a dark spell at {age}. Talked to someone. Recommends it.",
          },
        ],
      },
      {
        label: "Tell {mentor}.",
        win: [
          "{mentor} listens to all of it without interrupting, which is a first. Then he tells you about 1983, which he has never told anyone. He rings every Sunday after that, about nothing in particular, on purpose.",
          {
            morale: 10,
            confidence: 6,
            legacy: 1,
            flag: "talked",
            queue: "mind_after",
            memory:
              "Had a dark spell at {age}. Told an old friend, who turned out to know the way.",
          },
        ],
      },
      {
        label: "Say nothing. Crack on.",
        check: { cat: "ment", p: () => 0.3 },
        win: [
          "It lifts in the spring, more or less by itself, the way weather does. You know you were lucky. You make a private note of what you'd do next time.",
          { morale: 3 },
        ],
        lose: [
          "It doesn't lift. Your form goes, then your place. {mgr} drops you and then, instead of the usual speech, asks whether you're alright - properly asks - and it all comes out in his office. He rings the club doctor while you're still sitting there.",
          {
            form: -10,
            confidence: -10,
            morale: -4,
            trust: 4,
            flag: "talked",
            queue: "mind_after",
            memory:
              "Tried to tough out a dark spell on his own. It didn't work. Asking for help did.",
          },
        ],
      },
    ],
  },
];

/** What comes next, a summer later. Looked up by id; never drawn at random. */
export const FOLLOW_UPS: CardDef[] = [
  {
    id: "out_after",
    title: "A Year On",
    body: "A year on. [The one away end that sang about it got itself a stadium ban, a sentence you enjoyed reading.|The club shop has sold out of rainbow laces twice.|A boy in the under-14s has told his coach, citing you.] A charity that works with young players has asked whether you'd be their patron. {agent} points out, gently, that you're also allowed to just be a footballer.",
    choices: [
      {
        label: "Say yes. Be the name on the letterhead.",
        win: [
          "You give a speech at a dinner and are much better at it than you expected. Afterwards a man of sixty, who played in the seventies, shakes your hand for a very long time and can't quite say why.",
          { legacy: 3, fans: 5, media: 4, morale: 5 },
        ],
      },
      {
        label: "Do it quietly. Visits, no cameras.",
        win: [
          "One Thursday a month, in a youth club with a tea urn. Nobody posts about it. The kids mostly want to know how much you earn.",
          { legacy: 3, morale: 7 },
        ],
      },
      {
        label: "Not this year. Just football.",
        win: [
          "You say no, kindly. Being ordinary was rather the point. You have your best run of form in two seasons.",
          { form: 5, morale: 4, confidence: 4 },
        ],
      },
    ],
  },
  {
    id: "scandal_saga",
    title: "The Saga",
    body: "It did not go away. There's a court date, a club disciplinary and a newspaper serialising the memories of everyone who was at the taxi rank. {club} are 'considering their position'. {mentor} has rung to say only: 'Whatever you do next, do it properly.'",
    choices: [
      {
        label: "Plead guilty. Do the hours. Mean the apology.",
        win: [
          "A hundred hours at a community centre, painting a hall and coaching the under-10s. You keep going after the hours are done. The club keeps you. The shop owner comes to a game. It never fully leaves your first paragraph, but it stops being the headline.",
          {
            moneyW: -6,
            trust: 7,
            fans: 6,
            morale: 4,
            legacy: 1,
            memory:
              "The court case. Did the community service, and kept going back after it ended.",
          },
        ],
      },
      {
        label: "Fight it in court.",
        check: { cat: "ment", p: () => 0.35 },
        win: [
          "Your barrister establishes, at length, that the video shows less than everyone thinks. Not guilty. The club reinstates you. The internet does not, entirely.",
          {
            moneyW: -8,
            media: 8,
            trust: 2,
            memory: "Cleared in court. The video is still out there.",
          },
        ],
        lose: [
          "Guilty, a fine, and a judge with opinions about role models. {club} suspend you for two months and rewrite your contract with a smaller number in it. It is a long road back and you walk all of it.",
          {
            missed: 0.3,
            wagePct: -0.2,
            trust: -14,
            fans: -10,
            morale: -12,
            confidence: -8,
            memory: "The trial, the suspension, and a long road back.",
          },
        ],
      },
      {
        label: "Do the tell-all interview.",
        only: ["Showman", "Maverick"],
        win: [
          "A sofa, soft lighting, a fee. You come across as sorry and slightly pleased with yourself, which is accurate. The money is useful. {mentor} doesn't ring for a while.",
          {
            moneyW: 6,
            media: 15,
            fans: -6,
            legacy: -2,
            followers: 0.4,
            memory: "The scandal, and then the television interview about the scandal.",
          },
        ],
      },
    ],
  },
  {
    id: "parent_after",
    title: "Back In Row F",
    body: "The consultant uses the words 'all clear' and {parent} asks whether that means they can go to the match on Saturday. It does. They are thinner, and slower on the stairs, and have new views about your positioning.",
    choices: [
      {
        label: "Score one for them.",
        check: { cat: "ovr", bonus: { Poacher: 8, Leader: 6 } },
        win: [
          "You {star} and run the length of the touchline to Row F. {Parent} tells you afterwards that you shouldn't have, because of your hamstrings.",
          { star: 1, morale: 14, fans: 6, confidence: 8 },
        ],
        lose: [
          "You try too hard and hit the corner flag twice. {Parent} says it was lovely just to be there, and that you were offside for the second one.",
          { morale: 8, form: -3 },
        ],
      },
      {
        label: "Take them somewhere warm for a fortnight ({cost}).",
        win: [
          "A hotel with a lift and a sea view. They complain about the heat and show the waiter a photograph of you. Best fortnight in years.",
          { moneyW: -3, morale: 12, legacy: 1 },
        ],
      },
      {
        label: "Sunday tea, every week, from now on.",
        win: [
          "No fuss. A roast, the highlights and a full debrief. You don't miss one for the rest of your career.",
          { morale: 10, legacy: 1, confidence: 3 },
        ],
      },
    ],
  },
  {
    id: "mind_after",
    title: "Speaking Up",
    body: "You are, mostly, better. The players' union is putting together a campaign and has asked whether you'd talk about last year, on camera. The lad who asked says there's no pressure, and means it. {mgr} says he'll back you either way.",
    choices: [
      {
        label: "Do the interview.",
        win: [
          "Eleven minutes, one take. You talk about the car park. The next day three players you barely know ring you, one after another, and say 'me too', more or less.",
          {
            legacy: 3,
            fans: 6,
            media: 6,
            morale: 5,
            memory: "Talked publicly about his mental health. Three players rang him the next day.",
          },
        ],
      },
      {
        label: "Help privately. Be the one the young lads can ring.",
        win: [
          "No cameras. Your number goes on a list at the academy. It's rung four times in the first year. You answer every one.",
          { legacy: 2, morale: 6, trust: 3 },
        ],
      },
      {
        label: "Keep it private. It's yours.",
        win: [
          "You say no, and the lad says 'course'. Getting better was the job. You don't owe anyone the footage.",
          { morale: 4, form: 3 },
        ],
      },
    ],
  },
];

export const AFTER_OPTIONS: { id: string; title: string; blurb: string }[] = [
  {
    id: "pundit",
    title: "Pundit",
    blurb: "A sofa, a touchscreen you can't work, and strong views about zonal marking.",
  },
  {
    id: "manager",
    title: "Manager",
    blurb: "A tracksuit with your initials on it and a chairman with your number.",
  },
  {
    id: "coach",
    title: "Academy coach",
    blurb: "Cones, cold mornings and thirty eleven-year-olds who've never heard of you.",
  },
  {
    id: "business",
    title: "Go into business",
    blurb:
      "Your name over a door, a ledger, and a great many opinions from people who used to cheer.",
  },
  {
    id: "beach",
    title: "Disappear to a beach in Spain",
    blurb: "No phone. A bar with the football on. Lunch at three.",
  },
];

LIFE_EVENTS.push(...MORE_LIFE);
LIFE_EVENTS.push(...VETERAN_LIFE);
