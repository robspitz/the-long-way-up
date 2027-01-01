import { OUTFIELD, addVersions } from "../../versions";
import { myClub } from "../../core";
import { abroad, fringe, regular, settledHere, ver, young } from "./build";

/* The last year of a deal is a different year at nineteen, at thirty-three, on the bench and abroad. */
addVersions("contract_year", [
  ver(
    "young",
    "[The First Real One|Terms|Where Do I Sign]",
    "Your deal runs out in the summer and {club} have put a new one on the table: a proper one, with a wage that has a comma in it. {agent} says not to touch it yet. {Parent} has read it twice and underlined 'image rights' with a question mark. The chairman is in the directors' box today with a pen in his top pocket, and you are fairly sure he wants you to see the pen.",
    [
      [
        "Play as if the pen isn't there.",
        "You forget about it for ninety minutes, which turns out to be the whole trick. {club} win, you are the best player on the pitch, and on Monday the number on the table has gone up without anybody asking.",
        { form: 9, trust: 8, moneyW: 4, rating: 0.1 },
        {
          c: { cat: "ment", diff: 1, bonus: { Professional: 10, Quiet: 8 } },
          l: [
            "You think about the pen at every throw-in. You are hauled off on the hour and the chairman puts it away. The offer is still there on Monday. So is {agent}, explaining what 'leverage' used to mean.",
            { form: -5, confidence: -5 },
          ],
        },
      ],
      [
        "Tell {agent} the games matter more than the money. Get a promise about minutes.",
        "{agent} looks at you as if you have asked to be paid in vegetables, but he asks. {mgr} cannot promise anything and says so, and then starts you in six of the next seven.",
        { trust: 9, morale: 5, grow: "ment" },
      ],
      [
        "Let {parent} do the talking. Nobody has ever beaten {parHim} on price.",
        "{Parent} goes through it clause by clause with the club secretary for two hours and comes out with a boot allowance, a better bonus and the secretary's recipe for a fruit loaf. {agent} takes his percentage and is very quiet about it.",
        { moneyW: 6, morale: 6, media: 2 },
      ],
    ],
    { when: young },
  ),
  ver(
    "veteran",
    "[One More Year|The Rolling Deal|Appearance Money]",
    "The deal is up in the summer and {club} have been honest, which is worse than being rude. One more year, on less, with the rest paid per game. The sporting director says it 'protects both parties'. You know which party. {mgr} has named you today anyway, and the lad who wants your shirt is on the bench, warming up slightly too early.",
    [
      [
        "Take the per-game deal. Back your legs.",
        "You play like a man being paid by the appearance, which you will be. Ninety minutes, then ninety more on Tuesday. The lad on the bench sits down again. You sign on Thursday and the secretary has to reprint the page with the bonus on it.",
        { form: 8, trust: 6, fitness: -4, moneyW: 5, confidence: 6 },
        {
          c: { cat: "phys", diff: -1, bonus: { Engine: 10, Professional: 8 } },
          l: [
            "Your legs get you to the seventieth minute and then send an apology. The lad comes on and does well, the swine. The per-game deal is still on the table. It looks different from this angle.",
            { form: -5, fitness: -5, confidence: -5 },
          ],
        },
      ],
      [
        "Ask for the badges instead: a year playing, and the club pays for your coaching course.",
        "The sporting director had not thought of it and pretends he had. You take the under-sixteens on Monday nights from the spring. They are terrifyingly fast and think you are about sixty.",
        { trust: 7, morale: 7, legacy: 1, grow: "ment" },
      ],
      [
        "Say you'll talk in May. Then make May awkward for them.",
        "You say nothing for four months and play most of it. By May they would quite like an answer and you are in no hurry, which is the only time in a footballer's life the clock runs his way.",
        { form: 5, media: 5, trust: -3, confidence: 5 },
        {
          c: { cat: "ovr", diff: 0, bonus: { Maverick: 8, Showman: 6 } },
          l: [
            "You say nothing for four months. So do they. By May there is a younger man's photograph on the season-ticket advert and your answer is no longer being waited for.",
            { morale: -7, confidence: -5, trust: -3 },
          ],
        },
      ],
    ],
    { when: (g) => g.age >= 30 },
  ),
  ver(
    "clause",
    "[The Clause|A Number In Brackets|Buy-Out]",
    "One year left, and {agent} has an idea he describes as 'clean'. You sign again, today if they like, but there is a number in it: anybody who pays that number can talk to you and {club} cannot say no. The chairman has flown back from somewhere warm to tell you what he thinks of numbers. He is in the front row this afternoon in a coat that still has sand in the pockets.",
    [
      [
        "Insist on the clause. Then play like you're worth it.",
        "You are the best thing on the pitch by a distance and {club} win. The clause goes in at a figure the chairman calls 'insulting' and {agent} calls 'a floor'. Both are pleased. Neither will say so.",
        { form: 8, media: 9, moneyW: 6, trust: -4, confidence: 6 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Showman: 8, Maverick: 8 } },
          l: [
            "You have the sort of game that makes a release clause look optimistic. The chairman watches all of it. The number he agrees to on Monday is one no club will ever pay, and he knows it.",
            { form: -6, trust: -6, media: -3 },
          ],
        },
      ],
      [
        "Drop the clause. Ask for the armband and a longer deal instead.",
        "The chairman shakes your hand with both of his. You get the years, and the armband when the skipper isn't fit, and a line in the programme about loyalty that {agent} reads out in a funny voice.",
        { trust: 10, fans: 9, morale: 5, moneyW: 2 },
      ],
      [
        "Tell them both you are not discussing it on a matchday.",
        "It is the most professional thing anybody says all week. You play well, go home and turn your phone off. They agree something sensible between themselves by Wednesday, mainly to spite each other.",
        { form: 6, trust: 5, moneyW: 3 },
      ],
    ],
    { when: (g) => regular(g) && myClub(g).rating >= 70 },
  ),
  ver(
    "silence",
    "[Nobody Has Mentioned It|The Quiet Last Year|Out Of Contract, Apparently]",
    "Your deal is up in the summer and nobody at {club} has said a word about it. Not {mgr}, not the secretary, not the woman in the ticket office who knows everything. You found out when the retained list goes up from {mate}, who found out from the kit man. You are on the bench again today, and there is a scout from somewhere two rows behind it with a flask.",
    [
      [
        "Get on, and give the man with the flask something to write.",
        "Twenty-five minutes at the end and you use every one. You {star}. The scout leaves before the whistle, which the kit man says is what they do when they have seen enough, in the good way.",
        { star: 1, form: 9, media: 6, confidence: 8 },
        {
          c: { cat: "ovr", diff: 1, bonus: { Poacher: 8, Showman: 6, Engine: 6 } },
          l: [
            "You get eleven minutes and try to fit a season into them. Two fouls, one shot into the car park. The man with the flask turns out to be somebody's uncle.",
            { form: -4, confidence: -5 },
          ],
        },
      ],
      [
        "Ask {mgr} straight, on Monday: am I on the list or not?",
        "He says he doesn't know yet, and for once you believe a manager. Then he says what would put you on it. It is a short list and all of it is in your hands.",
        { trust: 7, morale: 5, grow: "ment" },
        {
          c: { cat: "ment", diff: 0, bonus: { Leader: 8, Professional: 6 } },
          l: [
            "He says these things are decided upstairs, looking at a point just above your head. You leave knowing exactly what you knew going in, except now he knows you are worried.",
            { trust: -4, morale: -6 },
          ],
        },
      ],
      [
        "Have {agent} line up a trial somewhere, quietly. Just in case.",
        "He finds two clubs who would have a look in the summer. Nothing is signed and nothing is promised, but you stop checking the noticeboard, and start playing like somebody with somewhere to go.",
        { confidence: 7, form: 4, trust: -2 },
      ],
    ],
    { when: fringe, pos: OUTFIELD },
  ),
  ver(
    "abroad",
    "[Lost In Translation|The Meeting Upstairs|Nine Pages, None In English]",
    "Your contract at {club} ends in the summer and the renewal is nine pages long in a language you order food in. The club's lawyer has explained it with a great deal of warmth and hand movement. {agent} has explained it differently. They cannot both be right about clause eleven. The president is watching today from a glass box, with the nine pages on the seat beside him.",
    [
      [
        "Pay for your own translator. Read every page.",
        "It costs {cost} and an afternoon. Clause eleven would have moved you to the second team at the club's discretion. It comes out. The lawyer congratulates you on your thoroughness through his teeth.",
        { moneyW: -3, trust: 3, confidence: 6, grow: "ment" },
      ],
      [
        "Let the football do the translating.",
        "You run the game from the first whistle and {club} win. The president comes down to the dressing room, which he has not done since the cup, and says one word of English three times. The word is 'stay'.",
        { form: 9, fans: 8, trust: 6, moneyW: 4 },
        {
          c: { cat: "ovr", diff: 1, bonus: { Technician: 8, Playmaker: 8, Engine: 6 } },
          l: [
            "It is one of those afternoons when the ball is also speaking another language. The president leaves the glass box at half-time. The nine pages are still on the seat.",
            { form: -5, morale: -4 },
          ],
        },
      ],
      [
        "Ask {mate} to read it. He has been here six years.",
        "He reads it in the car park in four minutes, laughs twice and crosses out a paragraph with a biro. 'They try that with everybody,' he says. You sign the version with the biro on it.",
        { morale: 6, trust: 4, moneyW: 2 },
      ],
    ],
    { when: abroad },
  ),
  ver(
    "two_of_us",
    "[One Budget, Two Names|Him Or Me|The Spreadsheet]",
    "You are out of contract in the summer. So is {mate}. It has got round, the way things get round, that there is money to keep one senior player and the board will decide in the spring. He plays in front of you, or behind you, depending on the week. He is also the man who lent you his car when yours was in the garage. You are both in the team today.",
    [
      [
        "Play your own game. May the better man get the envelope.",
        "You are excellent and so is he. {club} win by plenty. On Monday the board 'find' some money down the back of something and offer both of you terms, slightly worse than either would have got alone.",
        { form: 8, trust: 7, morale: 5, rating: 0.1 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Professional: 8, Leader: 6 } },
          l: [
            "He is excellent. You are fine. Nobody on a board has ever been moved by fine. He gets the first phone call, and he rings you straight after it, which is typical of him and no help at all.",
            { form: -4, confidence: -6 },
          ],
        },
      ],
      [
        "Make him look good. Every ball to him, all afternoon.",
        "He gets two and the match ball, and tells the radio it was all you. The supporters notice. So does {mgr}, who tells the board he is not choosing between you and would like to see them try.",
        { assists: 1, fans: 7, trust: 9, morale: 6 },
      ],
      [
        "Go and see the secretary together. One deal or none.",
        "She has been at {club} for thirty years and has never seen it done. She takes it upstairs out of curiosity. It comes back as two shorter contracts and a note from the chairman saying never to do that again.",
        { trust: 4, fans: 5, morale: 8, moneyW: 2 },
        {
          c: { cat: "ment", diff: 0, bonus: { Leader: 12, Maverick: 6 } },
          l: [
            "The board take it as a threat, because it is one. They call it. You both go into the summer with nothing signed and a story that will be funnier in ten years.",
            { trust: -7, morale: -4, media: 4 },
          ],
        },
      ],
    ],
    { when: settledHere, pos: OUTFIELD },
  ),
]);

addVersions("contract_year", [
  ver(
    "the_bank",
    "[Proof Of Employment|The Mortgage|After The Thirtieth Of June]",
    "You have found a house. The bank would like to lend you the money for it and has one question, which it has asked in writing: what will you be doing for a living after the thirtieth of June? Your contract at {club} ends on the thirtieth of June. The form has a box for 'employer's confirmation'. The club secretary has looked at the box and said she will need to ask upstairs. It is matchday, and upstairs is in the directors' box.",
    [
      [
        "Play well enough that upstairs fills the box in.",
        "You have the game of your season under the chairman's nose. On Monday the secretary has the form, signed, and attached to it with a paper clip is a new contract. The bank manager says he has never had one confirmed by a match report before.",
        { form: 9, trust: 7, moneyW: 4, morale: 6 },
        {
          c: { cat: "ovr", diff: 2, bonus: { Professional: 10, Engine: 6 } },
          l: [
            "You play like a man thinking about a survey and a damp course. The box stays empty for another month. The house goes to a dentist.",
            { form: -4, morale: -7 },
          ],
        },
      ],
      [
        "Ask the chairman straight out, at full time, in the car park.",
        "He is so taken aback to be asked about a mortgage that he answers as a person and not a chairman. He signs the bank's form on the bonnet of his car. The contract follows a week later, and is a year longer than {agent} had asked for.",
        { trust: 6, moneyW: 5, morale: 7 },
        {
          c: { cat: "ment", diff: 0, bonus: { Leader: 8, Maverick: 6, Showman: 4 } },
          l: [
            "He says it is not the time or the place, and he is right on both counts. {agent} rings that evening to ask what on earth you said, and the talks go back a month.",
            { trust: -6, morale: -4 },
          ],
        },
      ],
      [
        "Tell the bank the truth: you don't know. Nobody in football does.",
        "The bank takes a fortnight and says yes anyway, at a worse rate, because somebody in the office has a season ticket. You move in not knowing where you will be working. It makes you play like a man with a house to pay for, and that turns out to be the best way to get a contract.",
        { form: 6, confidence: 5, moneyW: -2, wageLinked: true },
      ],
    ],
    { when: (g) => g.age >= 23 && g.wage >= 600 },
  ),
  ver(
    "the_photo",
    "[Next Season's Squad Photo|The Kit Order|A List In The Laundry]",
    "Nobody has said anything about your contract, which is up in the summer. But the kit man has been given next season's shirt order to check, forty names and sizes on a sheet of paper, and he has left it on the ironing board where anybody could read it. Your name is on it. It has a pencil line through it. Then somebody has rubbed the line out, not very well. He is pretending to count socks.",
    [
      [
        "Ask him who held the pencil.",
        "He says he could not possibly say, and then says. It was the chairman who crossed you out and {mgr} who rubbed it out, on the same afternoon, after an argument people heard from the car park. You go out and play for the man with the rubber, and {club} win.",
        { trust: 9, form: 7, morale: 4 },
        {
          c: { cat: "ment", diff: 0, bonus: { Professional: 6, Leader: 6 } },
          l: [
            "He says he could not possibly say, and means it. You spend ninety minutes trying to work out from the touchline who it was, and playing like it.",
            { form: -5, confidence: -5 },
          ],
        },
      ],
      [
        "Pick the pencil up. Write your name in again, in pen.",
        "You write it in block capitals, with your size. The kit man sends the order off exactly as it is. Two months later a shirt arrives with your name on it and a contract has to be found to go with it. It is not how these things are meant to be done.",
        { morale: 8, fans: 3, moneyW: 3, media: 3 },
        {
          c: { cat: "ment", diff: -2, bonus: { Maverick: 12, Showman: 8 } },
          l: [
            "You write it in block capitals. The chairman sees the sheet before it goes, and recognises the handwriting from your autograph. There is a short meeting about club stationery.",
            { trust: -6, morale: 2 },
          ],
        },
      ],
      [
        "Pretend you never saw it. Go and do your job.",
        "You count some socks with him for a minute, say nothing and go out. It is a useful thing to know and a useless thing to think about. You put it away until May, and in May it is your name that is read out.",
        { form: 5, trust: 5, confidence: 3 },
      ],
    ],
  ),
]);
