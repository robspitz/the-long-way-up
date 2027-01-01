import { clamp, money, pick, rnd, roundMoney } from "./core";
import type { Fx, Game, Rng } from "./types";

/**
 * The shop, open all year (holidays wait for the summer): what there is to buy, what it costs to keep, what
 * it pays back, and what happens when the bills are bigger than the balance.
 * Prices are real-world prices, not weeks of wage: a watch costs what a watch
 * costs, and he buys what he can afford.
 */
export type ShopGroup =
  | "home"
  | "car"
  | "watch"
  | "holiday"
  | "partner"
  | "family"
  | "style"
  | "charity"
  | "invest"
  | "business"
  | "property";

export interface ShopItem {
  id: string;
  group: ShopGroup;
  name: string;
  blurb: string;
  price: number;
  /** Rung on a ladder (home, car, watch): buying a higher one trades the old one in. */
  tier?: number;
  /** Can be bought again: once each summer, or as many as he likes up to max. */
  repeat?: "summer" | "many";
  max?: number;
  /** Yearly running cost. */
  upkeep?: number;
  /** Yearly return as a fraction of the price, and the yearly chance it folds. */
  yield?: number;
  risk?: number;
  /** Counts towards a summer the papers add up. */
  flash?: boolean;
  minAge?: number;
  /** Somebody to buy it for: a partner, or a partner he has not yet married. */
  needs?: "partner" | "unwed";
  fx: Fx;
  /** What is said once the money has gone. */
  said: string[];
}

export const SHOP_GROUPS: { id: ShopGroup; name: string; note: string }[] = [
  {
    id: "home",
    name: "Somewhere to live",
    note: "Moving up trades the old place in at nine-tenths of what it cost.",
  },
  { id: "car", name: "Cars", note: "A car is worth half the moment it leaves the forecourt." },
  { id: "watch", name: "Watches", note: "No running costs. No use, either." },
  { id: "holiday", name: "Summer holiday", note: "One a summer." },
  { id: "partner", name: "The two of you", note: "Cheaper than an apology." },
  { id: "family", name: "Family", note: "They never ask. That is how you know." },
  { id: "style", name: "Bits and pieces", note: "No use at all. That is the point." },
  { id: "charity", name: "Giving it away", note: "Counts for more at the end than a car does." },
  { id: "invest", name: "A flutter", note: "Might pay. Might vanish. Your agent has a feeling." },
  { id: "business", name: "Business", note: "Pays most years. Can fold." },
  {
    id: "property",
    name: "Property",
    note: "Dull, steady rent. It keeps paying after the boots come off.",
  },
];

/** Trade-in or forced-sale value, as a fraction of the price paid. */
const RESALE: Partial<Record<ShopGroup, number>> = { home: 0.9, car: 0.5, watch: 0.6 };

export const SHOP: ShopItem[] = [
  {
    id: "home1",
    group: "home",
    tier: 1,
    name: "Two-up two-down near the ground",
    blurb: "A front door of your own, and a neighbour with opinions about your first touch.",
    price: 165000,
    upkeep: 3000,
    minAge: 18,
    fx: { morale: 6, legacy: 1, flag: "house" },
    said: [
      "The keys come in an envelope. You stand in the empty front room for ten minutes, then ring {Parent} to ask what a stopcock is.",
    ],
  },
  {
    id: "home2",
    group: "home",
    tier: 2,
    name: "Detached, with a drive",
    blurb: "Four bedrooms, a garage and a lawn you will pay somebody else to cut.",
    price: 520000,
    upkeep: 9000,
    minAge: 18,
    fx: { morale: 8, flag: "house" },
    said: [
      "There is a utility room. You don't know what goes in a utility room. The estate agent says 'utilities' and you both leave it there.",
    ],
  },
  {
    id: "home3",
    group: "home",
    tier: 3,
    name: "Footballer's mansion",
    blurb: "Electric gates, a cinema room, and a kitchen island you could land a helicopter on.",
    price: 2400000,
    upkeep: 45000,
    flash: true,
    minAge: 18,
    fx: { morale: 8, media: 6, fans: -2, followers: 0.06, flag: "house" },
    said: [
      "A magazine has asked to photograph you on the staircase. There are two staircases. Nobody can tell you why.",
    ],
  },
  {
    id: "home4",
    group: "home",
    tier: 4,
    name: "Country estate with a lake",
    blurb: "Forty acres, a boathouse, and a man called Clive who comes with the property.",
    price: 8500000,
    upkeep: 160000,
    flash: true,
    minAge: 18,
    fx: { morale: 9, media: 8, fans: -3, followers: 0.08, flag: "house" },
    said: [
      "You own a lake. You have walked round it once. Clive says the swans are 'technically the King's', and looks at you as if you'd asked.",
    ],
  },
  {
    id: "car1",
    group: "car",
    tier: 1,
    name: "Second-hand hatchback",
    blurb: "Three previous owners, a tape deck, and it starts most mornings.",
    price: 6500,
    upkeep: 1200,
    minAge: 17,
    fx: { morale: 4 },
    said: [
      "It smells of somebody else's dog. It is the best thing you have ever owned. You drive to training the long way round.",
    ],
  },
  {
    id: "car2",
    group: "car",
    tier: 2,
    name: "German saloon",
    blurb: "Sensible, grey and quicker than it looks. The kit man approves.",
    price: 48000,
    upkeep: 4000,
    minAge: 17,
    fx: { morale: 5, media: 2, flag: "cars" },
    said: [
      "The salesman calls the colour 'Nardo'. It is grey. You nod as though you'd have picked it anyway.",
    ],
  },
  {
    id: "car3",
    group: "car",
    tier: 3,
    name: "Supercar, in a colour",
    blurb: "Two seats, no boot, and a noise that sets off the neighbours' alarms.",
    price: 235000,
    upkeep: 18000,
    flash: true,
    minAge: 19,
    fx: { morale: 6, media: 8, fans: -3, confidence: 4, followers: 0.08, flag: "cars" },
    said: [
      "You can't get it over the speed bump at the training ground. Three team-mates lift the front while a fourth films it.",
    ],
  },
  {
    id: "car4",
    group: "car",
    tier: 4,
    name: "A garage of six",
    blurb: "One for each day of the week, and one you are frightened of.",
    price: 1400000,
    upkeep: 90000,
    flash: true,
    minAge: 21,
    fx: { morale: 6, media: 10, fans: -5, trust: -3, followers: 0.12, flag: "cars" },
    said: [
      "A man now comes on Thursdays just to turn the engines over. He has asked whether you'd like them driven. You said you'd think about it.",
    ],
  },
  {
    id: "watch1",
    group: "watch",
    tier: 1,
    name: "A decent watch",
    blurb: "Tells the time. Looks all right at a wedding.",
    price: 650,
    fx: { confidence: 2 },
    said: ["You check the time eleven times on the way home. It is correct every time."],
  },
  {
    id: "watch2",
    group: "watch",
    tier: 2,
    name: "The Swiss one",
    blurb: "It has a waiting list. Your agent knows a man.",
    price: 11000,
    fx: { confidence: 3, media: 1 },
    said: [
      "It is waterproof to three hundred metres. The deepest you have ever been is the plunge pool.",
    ],
  },
  {
    id: "watch3",
    group: "watch",
    tier: 3,
    name: "The one the captain's got",
    blurb: "Rose gold, the size of a tin of tuna. Insured separately.",
    price: 95000,
    flash: true,
    fx: { confidence: 4, media: 4, trust: -1, followers: 0.03 },
    said: [
      "The captain notices in the canteen and says nothing, which is how you know he's noticed.",
    ],
  },
  {
    id: "hol1",
    group: "holiday",
    repeat: "summer",
    name: "A week in Tenerife, all-inclusive",
    blurb: "Sun lounger, paperback, and a waiter who thinks you're a darts player.",
    price: 1900,
    fx: { morale: 7, fitness: 2 },
    said: [
      "You sleep for the first two days and are recognised once, by a man from Stoke, who wants to talk about a throw-in from 2019.",
      "Seven days, six paperbacks, one sunburnt ear. You come back feeling like a person.",
    ],
  },
  {
    id: "hol2",
    group: "holiday",
    repeat: "summer",
    name: "Dubai, with the lads",
    blurb: "A pool on the roof, a table with a minimum spend, and no sleep.",
    price: 16000,
    fx: { morale: 9, media: 4, fitness: -3, followers: 0.05 },
    said: [
      "There are forty photographs and you are holding a sparkler in most of them. {mgr} has seen all forty.",
      "The bill arrives in a leather folder. Everybody looks at you. That is what the wage is for, apparently.",
    ],
  },
  {
    id: "hol3",
    group: "holiday",
    repeat: "summer",
    name: "Private island and a yacht",
    blurb: "A fortnight where nobody can reach you, with a crew of nine.",
    price: 140000,
    flash: true,
    fx: { morale: 12, media: 8, fans: -3, fitness: -4, followers: 0.1 },
    said: [
      "A long lens finds you anyway, on day three, eating a sandwich on the top deck. The headline is about the sandwich.",
      "The captain of the yacht lets you steer for eleven seconds. It is the most nervous you have been all year.",
    ],
  },
  {
    id: "fam1",
    group: "family",
    repeat: "summer",
    name: "Season tickets and a minibus for the family",
    blurb: "Fourteen seats in a row, and someone to drive them all home.",
    price: 4500,
    fx: { morale: 5, fans: 2 },
    said: [
      "Fourteen of them, in a row, behind the dugout. Your nan has started giving the fourth official her views.",
    ],
  },
  {
    id: "fam2",
    group: "family",
    repeat: "summer",
    name: "A new kitchen for the house you grew up in",
    blurb: "They said the old one was fine. It was from 1994.",
    price: 14000,
    fx: { morale: 7 },
    said: [
      "{Parent} says it's too much, shows it to everyone on the street, and still keeps the good plates in the old cupboard in the garage.",
    ],
  },
  {
    id: "fam3",
    group: "family",
    name: "Pay off the family mortgage",
    blurb: "One transfer, and the house is theirs outright.",
    price: 135000,
    fx: {
      morale: 12,
      legacy: 1,
      flag: "home_paid",
      memory: "Paid off the mortgage on the house he grew up in.",
    },
    said: [
      "You do it without saying. {Parent} finds out from the bank, rings, and can't speak for a bit. Neither can you. It is a short call.",
    ],
  },
  {
    id: "char1",
    group: "charity",
    repeat: "summer",
    name: "New kit for the junior club back home",
    blurb: "Six age groups, home and away, with the sponsor you choose.",
    price: 3000,
    fx: { morale: 4, fans: 3 },
    said: [
      "The under-nines send a photograph. Nobody is looking at the camera. One of them is wearing the goalkeeper's shirt as a dress.",
    ],
  },
  {
    id: "char2",
    group: "charity",
    repeat: "summer",
    name: "A big cheque for the children's hospital",
    blurb: "Quietly, if they'll let you.",
    price: 250000,
    fx: { morale: 8, fans: 6, media: 5, legacy: 1 },
    said: [
      "You asked for no fuss. There is a plaque, a ribbon and a local news crew. A boy on the ward asks if you're any good. You say you're all right.",
    ],
  },
  {
    id: "char3",
    group: "charity",
    name: "Start a foundation and buy the old pitch",
    blurb: "The council were selling it for flats. Now it's got your name on the gate.",
    price: 400000,
    upkeep: 60000,
    fx: {
      morale: 9,
      fans: 9,
      legacy: 2,
      flag: "foundation",
      memory: "Bought the pitch he learned on and put a gate on it with his name.",
    },
    said: [
      "The gate has your name on it. The groundsman, who has been there since before you were born, has let you know the grass is still his.",
    ],
  },
  {
    id: "biz1",
    group: "business",
    name: "A share in a sports bar back home",
    blurb: "Your shirt in a frame, six screens, and a cousin behind the bar.",
    price: 90000,
    yield: 0.09,
    risk: 0.08,
    fx: { morale: 3 },
    said: ["Your photo is above the till. The cousin has put you down for a shift at new year."],
  },
  {
    id: "biz2",
    group: "business",
    name: "A stake in a chain of gyms",
    blurb: "Eleven sites, a protein shake with your face on it.",
    price: 350000,
    yield: 0.08,
    risk: 0.05,
    fx: { media: 2 },
    said: [
      "You are now on the side of a bus in a vest. The lads have found the bus route and send you its position hourly.",
    ],
  },
  {
    id: "biz3",
    group: "business",
    name: "A restaurant with your name over the door",
    blurb: "Small plates, big prices, a chef who shouts.",
    price: 900000,
    yield: 0.11,
    risk: 0.12,
    flash: true,
    fx: { media: 5, followers: 0.04 },
    said: [
      "Opening night. Everything arrives on a slate. A critic calls it 'ambitious', which the chef explains is not a compliment.",
    ],
  },
  {
    id: "prop1",
    group: "property",
    repeat: "many",
    max: 20,
    name: "A buy-to-let flat",
    blurb: "One bedroom, good tenant, boiler of uncertain age.",
    price: 180000,
    yield: 0.05,
    fx: {},
    said: [
      "You are a landlord. The first message from the tenant is about the boiler. So is the second.",
      "Another set of keys for the drawer. The letting agent now sends you a card every December.",
    ],
  },
  {
    id: "prop2",
    group: "property",
    repeat: "many",
    max: 5,
    name: "A whole block of flats",
    blurb: "Twelve flats, one lift, a managing agent who answers on the second ring.",
    price: 2200000,
    yield: 0.055,
    fx: { legacy: 1 },
    said: [
      "It has a name on the front, in steel letters. Not yours. You asked, and the planners said no.",
    ],
  },
  /* ---- the wider range: more rungs on every ladder, and things with no use at all ---- */
  {
    id: "home0",
    group: "home",
    tier: 0.5,
    name: "Studio flat above the chip shop",
    blurb: "One room, one window, and a permanent smell of vinegar. Yours.",
    price: 78000,
    upkeep: 1500,
    minAge: 18,
    fx: { morale: 4, flag: "house" },
    said: [
      "The bed folds into the wall. The man downstairs gives you scraps for nothing and tactical advice for longer than you would like.",
    ],
  },
  {
    id: "home1b",
    group: "home",
    tier: 1.5,
    name: "New-build flat by the canal",
    blurb: "Two bedrooms, a balcony big enough for one chair, and a gym nobody uses.",
    price: 290000,
    upkeep: 5000,
    minAge: 18,
    fx: { morale: 7, flag: "house" },
    said: [
      "The brochure said 'waterside living'. The water has a shopping trolley in it. You are very happy.",
    ],
  },
  {
    id: "home2b",
    group: "home",
    tier: 2.5,
    name: "Barn conversion in the next county",
    blurb: "Beams, a boot room, and a neighbour who has never heard of you. Bliss.",
    price: 1100000,
    upkeep: 20000,
    minAge: 18,
    fx: { morale: 9, flag: "house" },
    said: [
      "There is an owl. Nobody mentioned the owl. On the first night you ring the estate agent about it and he says the owl was there first.",
    ],
  },
  {
    id: "home3b",
    group: "home",
    tier: 3.5,
    name: "Penthouse with a concierge",
    blurb:
      "The top two floors, a lift that opens into the living room, and a man called Marek who knows everything.",
    price: 4600000,
    upkeep: 85000,
    flash: true,
    minAge: 18,
    fx: { morale: 8, media: 7, fans: -2, followers: 0.07, flag: "house" },
    said: [
      "Marek has your dry cleaning, your post and, somehow, your team sheet before you do. You tip him at new year out of something close to fear.",
    ],
  },
  {
    id: "home5",
    group: "home",
    tier: 5,
    name: "Georgian townhouse on a famous square",
    blurb:
      "Six floors, a blue plaque for somebody else, and a wine cellar you will fill with squash.",
    price: 15000000,
    upkeep: 260000,
    flash: true,
    minAge: 18,
    fx: { morale: 9, media: 9, fans: -3, followers: 0.09, flag: "house" },
    said: [
      "The neighbours are an embassy and a hedge fund. Neither has been round with a cake. The embassy did complain about your bins.",
    ],
  },
  {
    id: "car0",
    group: "car",
    tier: 0.5,
    name: "Your nan's old runabout",
    blurb: "Beige, 41,000 miles, and a tartan blanket that comes with it.",
    price: 1200,
    upkeep: 700,
    minAge: 17,
    fx: { morale: 3 },
    said: [
      "It tops out at sixty-two, downhill. There is a mint in the ashtray from before you were born. The lads have named it Doris.",
    ],
  },
  {
    id: "car1b",
    group: "car",
    tier: 1.5,
    name: "Nearly-new hot hatch",
    blurb: "Loud exhaust, louder paint, and an insurance quote the broker read out twice, to be sure.",
    price: 24000,
    upkeep: 2600,
    minAge: 17,
    fx: { morale: 5, confidence: 1 },
    said: [
      "You park it across two spaces at training, once. The kit man lets a tyre down, as is the custom, and you never do it again.",
    ],
  },
  {
    id: "car2b",
    group: "car",
    tier: 2.5,
    name: "Big black 4x4",
    blurb: "It has never seen mud. It has a fridge.",
    price: 105000,
    upkeep: 8000,
    minAge: 17,
    fx: { morale: 6, media: 2 },
    said: [
      "You can't see the bollards from up there. You find out which ones the hard way. The fridge holds four bottles of water and, for some reason, a satsuma.",
    ],
  },
  {
    id: "car3b",
    group: "car",
    tier: 3.5,
    name: "Italian hypercar, one of ninety",
    blurb: "You had to be interviewed to buy it. It does eleven miles to the gallon.",
    price: 620000,
    upkeep: 40000,
    flash: true,
    minAge: 20,
    fx: { morale: 7, media: 7, fans: -2, followers: 0.06 },
    said: [
      "It will not go over the speed bump at the training ground. You leave it at the gate and walk in. {mgr} watches from his window, and enjoys it.",
    ],
  },
  {
    id: "watch0",
    group: "watch",
    tier: 0.5,
    name: "Digital watch off the market",
    blurb: "Stopwatch, backlight, alarm you can't turn off.",
    price: 35,
    fx: { confidence: 1 },
    said: ["It beeps on the hour, every hour, including during the team talk."],
  },
  {
    id: "watch1b",
    group: "watch",
    tier: 1.5,
    name: "A proper dress watch",
    blurb: "Thin, quiet, and noticed only by the people you would want to notice.",
    price: 3200,
    fx: { confidence: 3 },
    said: [
      "The chairman's wife says 'oh, that's rather nice'. It is the first thing she has ever said to you.",
    ],
  },
  {
    id: "watch2b",
    group: "watch",
    tier: 2.5,
    name: "The Swiss one with the green dial",
    blurb: "There is a nickname for it on the internet. You have learned the nickname.",
    price: 32000,
    fx: { confidence: 3, media: 2, followers: 0.01 },
    said: [
      "A man at a petrol station offers you double for it on the spot. You are flattered, then alarmed, then you get back in the car.",
    ],
  },
  {
    id: "watch4",
    group: "watch",
    tier: 4,
    name: "One of twelve ever made",
    blurb: "It shows the phases of the moon. It lives in a bank.",
    price: 480000,
    flash: true,
    fx: { confidence: 4, media: 6, trust: -1, followers: 0.04 },
    said: [
      "You have worn it once, to a dinner, with a security man two tables away. He had the fish.",
    ],
  },
  {
    id: "hol0",
    group: "holiday",
    repeat: "summer",
    name: "A caravan on the coast",
    blurb: "A week of crazy golf, chips and horizontal rain.",
    price: 380,
    fx: { morale: 5, fitness: 1 },
    said: [
      "It rains for six days of the seven. You win a cuddly toy on the pier and read the same newspaper twice. Best week of the year.",
    ],
  },
  {
    id: "hol1b",
    group: "holiday",
    repeat: "summer",
    name: "A ski chalet with the family",
    blurb: "Fondue, a hot tub, and a clause in your contract that says you can't actually ski.",
    price: 9000,
    fx: { morale: 8, bond: 3 },
    said: [
      "You sit in the hot tub and watch everybody else fall over. The insurance people ring twice to make sure that is all you are doing.",
    ],
  },
  {
    id: "hol2b",
    group: "holiday",
    repeat: "summer",
    name: "Safari, with a guide and a tent with a bath in it",
    blurb: "Ten days of being the second most interesting animal for miles.",
    price: 38000,
    fx: { morale: 10, fitness: 1, followers: 0.03 },
    said: [
      "A lion walks past the jeep without looking up. It is the first time in years nobody has asked you for a photograph. You find you rather miss it.",
    ],
  },
  {
    id: "hol4",
    group: "holiday",
    repeat: "summer",
    name: "Round the world, first class",
    blurb: "Six countries, five weeks, and a man whose job is your luggage.",
    price: 320000,
    flash: true,
    fx: { morale: 12, media: 9, fans: -3, fitness: -5, followers: 0.12 },
    said: [
      "You are recognised in four of the six countries. In the other two you are asked whether you are somebody, and say no, and enjoy it enormously.",
    ],
  },
  {
    id: "date1",
    group: "partner",
    repeat: "summer",
    needs: "partner",
    name: "Dinner somewhere with tablecloths",
    blurb: "A babysitter, a taxi, and three hours of not talking about football.",
    price: 180,
    fx: { bond: 4, morale: 2 },
    said: [
      "You manage two and a half hours without mentioning the back four. The waiter mentions it instead, at the end, at length.",
    ],
  },
  {
    id: "date2",
    group: "partner",
    repeat: "summer",
    needs: "partner",
    name: "A weekend away, phone off",
    blurb: "A hotel with a spa, a walk, and no fixture list.",
    price: 1400,
    fx: { bond: 7, morale: 4 },
    said: [
      "The phone stays in the glove box until Sunday night. There are sixty-one messages. None of them, it turns out, mattered.",
    ],
  },
  {
    id: "date3",
    group: "partner",
    repeat: "summer",
    needs: "partner",
    name: "A surprise trip to Paris",
    blurb: "A car to the airport, a table by the window, and a secret you kept for nearly a day.",
    price: 6500,
    fx: { bond: 10, morale: 5, followers: 0.01 },
    said: [
      "You gave it away on the Thursday by packing a suit. It was still a surprise, you are assured, in every way that counts.",
    ],
  },
  {
    id: "ring",
    group: "partner",
    needs: "unwed",
    name: "The ring, and the question",
    blurb: "A jeweller, a small box, and four words you have practised in the car.",
    price: 9500,
    minAge: 20,
    fx: { partner: "marry", bond: 12, morale: 8 },
    said: [
      "You get down on one knee, which the physio would not have approved. The answer is yes. The answer was always going to be yes; it was the knee that was in doubt.",
    ],
  },
  {
    id: "fam0",
    group: "family",
    repeat: "summer",
    name: "A big birthday party for the folks",
    blurb: "A function room, a buffet, and a cake with the wrong age on it.",
    price: 2200,
    fx: { morale: 5 },
    said: [
      "{Parent} says you shouldn't have, dances until one, and tells a hundred and ten people which of your goals was actually offside.",
    ],
  },
  {
    id: "fam1b",
    group: "family",
    repeat: "summer",
    name: "Send your nan on a cruise",
    blurb: "Fourteen nights, a balcony cabin, and a captain's table she will take over.",
    price: 7500,
    fx: { morale: 6, legacy: 1 },
    said: [
      "She sends one postcard. It says the food is 'all right' and that she has told the whole ship about you. The ship holds three thousand.",
    ],
  },
  {
    id: "fam2b",
    group: "family",
    name: "A little car for the family",
    blurb: "Automatic, with heated seats. In the colour you were told, not the one you chose.",
    price: 16000,
    fx: { morale: 6 },
    said: [
      "It is washed every Sunday and driven only to the shops. The old one is kept 'just in case', on the drive, for the rest of time.",
    ],
  },
  {
    id: "fam2c",
    group: "family",
    name: "University fees for your cousin",
    blurb: "Three years of somebody else's reading list.",
    price: 30000,
    fx: { morale: 5, legacy: 1 },
    said: [
      "She is the first in the family to go. She is studying law, and has already told you that your image-rights deal is a disgrace.",
    ],
  },
  {
    id: "sty1",
    group: "style",
    name: "A suit that actually fits",
    blurb: "Made by a man with pins in his mouth, over three fittings.",
    price: 1800,
    fx: { confidence: 3 },
    said: [
      "For the first time at an awards night you do not look as though you have borrowed it. The tailor has asked you not to put your phone in the pocket, ever.",
    ],
  },
  {
    id: "sty2",
    group: "style",
    name: "A tattoo sleeve",
    blurb: "Nine sittings. A lion, a clock, a date, and a rose for your nan.",
    price: 2600,
    minAge: 18,
    fx: { confidence: 2, media: 2, followers: 0.02 },
    said: [
      "Your nan asks why the rose has a sword through it. You don't know. The lion, on reflection, looks worried.",
    ],
  },
  {
    id: "sty3",
    group: "style",
    name: "A dog",
    blurb: "Four legs, no interest in football, and thrilled to see you whatever the score.",
    price: 1500,
    upkeep: 1400,
    fx: { morale: 7 },
    said: [
      "It has eaten a shin pad and one of the good boots. It greets you after a five-nil defeat as though you had won the league. Worth every penny.",
    ],
  },
  {
    id: "sty4",
    group: "style",
    name: "A pool table for the spare room",
    blurb: "Full size. The room, it turns out, is not.",
    price: 3500,
    fx: { morale: 3 },
    said: [
      "Two of the six pockets can only be played with the short cue and the window open. The lads come round anyway.",
    ],
  },
  {
    id: "sty5",
    group: "style",
    name: "A private number plate",
    blurb: "Your initials and your squad number, more or less, if you squint.",
    price: 7000,
    minAge: 17,
    flash: true,
    fx: { confidence: 2, media: 2, fans: -1 },
    said: [
      "It is supposed to spell your name. From behind it spells something else. A lorry driver has pointed this out, with gestures.",
    ],
  },
  {
    id: "sty6",
    group: "style",
    name: "A hot tub for the garden",
    blurb: "Seats six. Lights up. The physio calls it 'hydrotherapy' so you can too.",
    price: 6500,
    upkeep: 500,
    minAge: 18,
    fx: { morale: 4, fitness: 1 },
    said: [
      "The neighbours have complained about the lights and then, a week later, asked whether they could have a go.",
    ],
  },
  {
    id: "sty7",
    group: "style",
    name: "A home cinema",
    blurb: "Twelve reclining seats and a screen the size of a penalty area.",
    price: 28000,
    minAge: 18,
    fx: { morale: 5 },
    said: [
      "You have watched one film in it. The rest of the time it shows your own highlights, which the family has started calling 'the news'.",
    ],
  },
  {
    id: "sty8",
    group: "style",
    name: "A koi pond",
    blurb: "Eleven fish, each named after a former team-mate.",
    price: 18000,
    upkeep: 1200,
    minAge: 18,
    fx: { morale: 4 },
    said: [
      "A heron has had the left-back. The others are fine. You sit by it after bad games and, somehow, it helps.",
    ],
  },
  {
    id: "sty9",
    group: "style",
    name: "A portrait in oils",
    blurb: "You, in full kit, six feet tall, by an artist who usually does horses.",
    price: 12000,
    flash: true,
    fx: { confidence: 3, media: 2 },
    said: [
      "It hangs on the stairs. The eyes follow you. Your legs, it has to be said, have been painted by a man who usually does horses.",
    ],
  },
  {
    id: "sty10",
    group: "style",
    name: "A box at the darts, for the lads",
    blurb: "Twelve seats, a free bar and a fancy-dress theme you will regret.",
    price: 4000,
    repeat: "summer",
    minAge: 18,
    fx: { morale: 5, trust: 1 },
    said: [
      "You went as a traffic cone. So, independently, did the centre-half. There is a photograph, and the club shop has asked about printing it.",
    ],
  },
  {
    id: "sty11",
    group: "style",
    name: "A racehorse, all four legs",
    blurb: "Trained in a village you can't find, by a man who calls you 'the owner'.",
    price: 85000,
    upkeep: 30000,
    flash: true,
    minAge: 18,
    fx: { morale: 5, media: 4, followers: 0.02 },
    said: [
      "It has run four times and finished, in order, eighth, ninth, eighth and 'pulled up'. The trainer says it is 'still learning'. It is seven.",
    ],
  },
  {
    id: "char0",
    group: "charity",
    repeat: "summer",
    name: "Boots for the kids who haven't got any",
    blurb: "Forty pairs, every size, left at the academy door with no name on.",
    price: 900,
    fx: { morale: 4, legacy: 1 },
    said: [
      "Nobody is told who it was. The kit man knows, because the kit man knows everything, and he has decided to like you.",
    ],
  },
  {
    id: "char1b",
    group: "charity",
    repeat: "summer",
    name: "Keep the food bank's van on the road for a year",
    blurb: "Fuel, insurance, tyres, and a driver called Maureen.",
    price: 12000,
    fx: { morale: 5, fans: 4, legacy: 1 },
    said: [
      "Maureen has asked whether you could do a Tuesday. You do a Tuesday. You are told you stack tins wrongly, and are shown how.",
    ],
  },
  {
    id: "char2b",
    group: "charity",
    name: "A sensory room at the children's hospital",
    blurb: "Lights, sounds, soft floors, and a small plaque you asked them not to put up.",
    price: 150000,
    fx: {
      morale: 7,
      fans: 6,
      legacy: 2,
      memory: "Paid for a room at the children's hospital and asked for no plaque.",
    },
    said: [
      "They put the plaque up anyway, very small, behind the door. A nurse sends you a photograph every new year of whoever is using it.",
    ],
  },
  {
    id: "inv1",
    group: "invest",
    repeat: "many",
    max: 10,
    name: "A dull fund your accountant likes",
    blurb: "It tracks something. Nobody has ever got excited about it, which is the idea.",
    price: 10000,
    yield: 0.05,
    risk: 0.01,
    fx: { morale: 1 },
    said: [
      "Your accountant looks at you with something close to pride. It lasts until he sees the car.",
    ],
  },
  {
    id: "inv2",
    group: "invest",
    name: "Fine wine, in a warehouse you'll never see",
    blurb: "Forty cases of something French. You are not allowed to drink it.",
    price: 60000,
    yield: 0.07,
    risk: 0.05,
    minAge: 18,
    fx: { confidence: 1 },
    said: [
      "A certificate arrives saying you own it. You have never seen a bottle. The man on the phone says that is 'very much how it works'.",
    ],
  },
  {
    id: "inv3",
    group: "invest",
    repeat: "many",
    max: 5,
    name: "The coin your team-mate swears by",
    blurb: "He has shown you a graph on his phone. The graph goes up.",
    price: 20000,
    yield: 0.3,
    risk: 0.35,
    minAge: 18,
    fx: { morale: 2 },
    said: [
      "He says it can't go down. He also said the left-back wouldn't cut inside. You have written the password on a piece of paper and lost the paper.",
    ],
  },
  {
    id: "inv4",
    group: "invest",
    name: "A stake in a start-up that delivers things",
    blurb: "Two founders, a beanbag and an app. They call you 'a strategic partner'.",
    price: 250000,
    yield: 0.16,
    risk: 0.2,
    minAge: 18,
    fx: { media: 2 },
    said: [
      "You are sent a hooded top with the logo on and invited to a 'town hall'. It is held in a car park. There is a food truck.",
    ],
  },
  {
    id: "inv5",
    group: "invest",
    name: "A share in a non-league club",
    blurb: "Two per cent, a seat on the board, and a say in the colour of the nets.",
    price: 120000,
    yield: 0.02,
    risk: 0.1,
    minAge: 21,
    fx: { fans: 3, legacy: 1 },
    said: [
      "Your first board meeting lasts three hours and is entirely about the tea urn. You vote for the new urn. It is carried, four to three.",
    ],
  },
];

const BY_ID: Record<string, ShopItem> = Object.fromEntries(SHOP.map((i) => [i.id, i]));
export const shopItem = (id: string): ShopItem | undefined => BY_ID[id];
const ladder = (group: ShopGroup) =>
  SHOP.filter((i) => i.group === group && i.tier).sort((a, b) => a.tier! - b.tier!);

/** Share of the wage left after tax, rent, food and the agent. */
export const KEEP = 0.45;

/** Which rung of a ladder he is on. Houses and cars bought in stories count too. */
export function tierOf(g: Game, group: ShopGroup): number {
  const own = g.owned[group] ?? 0;
  if (group === "home") return Math.max(own, g.flags["house"] ? 1 : 0);
  if (group === "car") return Math.max(own, g.flags["cars"] ? 2 : 0);
  return own;
}
const rung = (g: Game, group: ShopGroup) => ladder(group).find((i) => i.tier === tierOf(g, group));

/** How many of it he has. */
export function countOf(g: Game, it: ShopItem): number {
  if (it.tier) return tierOf(g, it.group) === it.tier ? 1 : 0;
  if (it.id === "fam3") return g.flags["home_paid"] ? 1 : 0;
  if (it.id === "char3") return g.flags["foundation"] ? 1 : 0;
  return g.owned[it.id] ?? 0;
}

const held = (g: Game) =>
  SHOP.flatMap((it) => {
    const n = it.repeat === "summer" ? 0 : countOf(g, it);
    return n > 0 ? [{ it, n }] : [];
  });

/** Whether he still lives with his family: no place of his own, nobody to move in with. */
const atHome = (g: Game) => tierOf(g, "home") === 0 && !g.people.family.partner && g.age <= 21;
/**
 * The standing order for his keep, a year: it runs every year he lives at home after the one
 * it was set up in (that first year was paid on the day), and stops for good when he moves out.
 */
export function keepOf(g: Game): number {
  const since = g.flags["paid_keep"];
  if (!since || since >= g.year || g.flags["keep_off"] || !atHome(g)) return 0;
  return roundMoney(120 * Math.sqrt(Math.max(100, g.wage) / 400));
}
/** Yearly bills for what he owns, and any standing order he has running. */
export const upkeepOf = (g: Game) =>
  held(g).reduce((s, h) => s + (h.it.upkeep ?? 0) * h.n, 0) + keepOf(g);
/** What rent and businesses bring in over a typical year. */
export const incomeOf = (g: Game) =>
  held(g).reduce((s, h) => s + Math.round(h.it.price * (h.it.yield ?? 0)) * h.n, 0);

export interface Budget {
  wage: number;
  /** Tax, rent, food and the agent, a week. */
  living: number;
  /** Running costs of what he owns, a week. */
  upkeep: number;
  /** Rent and business income, a week. */
  income: number;
  costs: number;
  /** What is left to save, a week. */
  left: number;
}
/**
 * The wage to show at the top of the screen. While the season's last games are still being
 * read out, it is the wage he played them on: a clause for going up or down shows afterwards.
 */
export function shownWage(g: Game): number {
  if (g.phase !== "report" || !g.report) return g.wage;
  return g.report.wageWas ?? g.wage;
}

/** What he has to show for it, in one line. Nobody keeps medals he never won. */
export function worthLine(g: Game): string {
  const w = worthOf(g);
  if (w.income >= 100000)
    return "He need never work again, and mentions it less often than you'd think.";
  if (w.income > 0) return "The rent turns up every month, whatever the score was.";
  if (w.total >= 1000000) return "Comfortable, provided nobody mentions a restaurant.";
  if (w.total >= 50000) return "Enough for a deposit and a sit-down.";
  const won = g.history.some((r) => r.trophies.length > 0) || g.trophies.length > 0;
  return won
    ? "The medals are in a shoebox. The shoebox is paid for."
    : `The ${g.player.position === "GK" ? "gloves" : "boots"} are in a carrier bag. The carrier bag is paid for.`;
}

export function budgetOf(g: Game): Budget {
  const living = Math.round(g.wage * (1 - KEEP));
  const upkeep = Math.round(upkeepOf(g) / 52);
  const income = Math.round(incomeOf(g) / 52);
  return {
    wage: g.wage,
    living,
    upkeep,
    income,
    costs: living + upkeep,
    left: g.wage - living - upkeep + income,
  };
}

/** Phases after the last game, when there is nothing left to buy for. */
const OVER: string[] = ["after", "legacy", "epilogue", "story"];

export interface Quote {
  item: ShopItem;
  /** What leaves the account, after any trade-in. */
  cost: number;
  tradeIn: number;
  after: number;
  ok: boolean;
  /** Why not, when not. */
  why: string | null;
  owned: number;
  /** Buying it leaves less than three months of bills. */
  tight: boolean;
}

export function quote(g: Game, id: string): Quote | null {
  const it = BY_ID[id];
  if (!it) return null;
  const owned = countOf(g, it);
  let tradeIn = 0;
  let why: string | null = null;
  if (it.tier) {
    const cur = tierOf(g, it.group);
    const old = rung(g, it.group);
    if (cur === it.tier) why = "Yours";
    else if (cur > it.tier) why = "You have better";
    else if (old) tradeIn = roundMoney(old.price * (RESALE[it.group] ?? 0.5));
  } else if (it.repeat === "summer") {
    const key = it.group === "holiday" ? "shop_holiday" : `shop_${it.id}`;
    if (g.flags[key] === g.year)
      why = it.group === "holiday" ? "One holiday a summer" : "Done this year";
  } else if (it.repeat === "many") {
    if (owned >= (it.max ?? 99)) why = "That is plenty";
  } else if (owned > 0) why = "Yours";
  const cost = Math.max(0, it.price - tradeIn);
  if (!why && it.minAge && g.age < it.minAge) why = `Not until you're ${it.minAge}`;
  if (!why && it.needs && !g.people.family.partner) why = "Somebody to take, first";
  if (!why && it.needs === "unwed" && g.people.family.married) why = "Already said yes";
  // The shops are open all year. Only a holiday has to wait for the break, and nothing sells to a retired man's save.
  if (!why && OVER.includes(g.phase)) why = "The career is over";
  if (!why && it.group === "holiday" && g.phase !== "hub")
    why = "Holidays wait for the summer break";
  if (!why && cost > g.savings) why = `${money(cost - g.savings)} short`;
  const after = g.savings - cost;
  const b = budgetOf(g);
  return {
    item: it,
    cost,
    tradeIn,
    after,
    ok: why === null,
    why,
    owned,
    tight: why === null && after < (b.costs + Math.round((it.upkeep ?? 0) / 52)) * 13,
  };
}

/** Takes the money and hands over the keys. Effects are applied by the engine through Fx. */
export function own(g: Game, it: ShopItem): void {
  if (it.tier) g.owned[it.group] = it.tier;
  else if (it.repeat === "summer")
    g.flags[it.group === "holiday" ? "shop_holiday" : `shop_${it.id}`] = g.year;
  else g.owned[it.id] = (g.owned[it.id] ?? 0) + 1;
  if (g.flags["shopYear"] !== g.year) {
    g.flags["shopYear"] = g.year;
    g.flags["shopFlash"] = 0;
  }
}

/**
 * A summer of showing off gets added up by the papers: once the flash
 * spending passes half a year's wage, it costs him with the fans and the manager.
 */
export function spree(g: Game, it: ShopItem, cost: number): string | null {
  if (!it.flash) return null;
  const before = g.flags["shopFlash"] ?? 0;
  const line = Math.max(40000, g.wage * 26);
  g.flags["shopFlash"] = before + cost;
  if (before >= line || before + cost < line) return null;
  g.meters.fans = clamp(g.meters.fans - 3, 0, 100);
  g.meters.trust = clamp(g.meters.trust - 2, 0, 100);
  g.meters.media = clamp(g.meters.media + 3, 0, 100);
  return `The papers have added up your ${g.phase === "hub" ? "summer" : "spending"}: ${money(before + cost)}, with a photograph of each item. The fans' forum has a thread called 'Priorities'. The manager has read it.`;
}

/** Fills a line of the shop's own with the names it needs. */
export function shopLine(g: Game, text: string): string {
  const parent = g.people.family.parent;
  return text
    .replace(/\{Parent\}/g, parent.replace(/^y/, "Y"))
    .replace(/\{mgr\}/g, g.manager || "The manager");
}

/**
 * The year's rent, takings and bills. When the bills are bigger than the
 * balance something has to go, for less than it cost, and the papers hear.
 */
export function settleYear(g: Game, rng: Rng): string[] {
  const notes: string[] = [];
  let rent = 0;
  for (const { it, n } of held(g)) {
    if (!it.yield) continue;
    if (it.group === "property") {
      rent += Math.round(it.price * it.yield) * n;
      continue;
    }
    if (rng() < (it.risk ?? 0)) {
      delete g.owned[it.id];
      g.meters.morale = clamp(g.meters.morale - 5, 0, 100);
      notes.push(
        `${it.name.replace(/^A /, "The ").replace(/^The share/, "The share")} has gone under, and the ${money(it.price)} with it. ${pick(rng, ["The liquidator's letter spells your name wrong.", "The fixtures and fittings are on an auction site. Your framed shirt has two bids.", "The accountant uses the phrase 'a learning experience' and still sends an invoice."])}`,
      );
      g.memories.push({
        year: g.year + 1,
        text: `Lost ${money(it.price)} when the business folded.`,
        kind: "life",
        clubId: g.clubId,
        good: false,
      });
      continue;
    }
    const got = roundMoney(it.price * it.yield * rnd(rng, 0.3, 1.7));
    g.savings += got;
    notes.push(`${it.name.replace(/^A /, "The ")} paid you ${money(got)} this year.`);
  }
  if (rent > 0) {
    g.savings += rent;
    notes.push(`Rent came in: ${money(rent)}, less one boiler.`);
  }
  // A standing order runs until it is stopped, and is stopped once: when he moves out.
  if (g.flags["paid_keep"] && !g.flags["keep_off"] && !atHome(g)) {
    g.flags["keep_off"] = g.year;
    notes.push(
      "You have moved out, so the standing order for your keep has been cancelled. Nobody at home mentioned it, which is how you know it was noticed.",
    );
  }
  const keep = keepOf(g);
  let bills = upkeepOf(g);
  if (bills > 0 && g.savings >= bills) {
    g.savings -= bills;
    if (keep > 0) notes.push(`The standing order for your keep came to ${money(keep)} this year.`);
    if (bills > keep)
      notes.push(
        `Running the house, the cars and the rest cost ${money(bills - keep)} this year.`,
      );
    return notes;
  }
  if (bills <= 0) return notes;
  // Not enough in the account: things are sold, cheaply, until the bills are covered.
  const sold: string[] = [];
  const order: ShopGroup[] = ["car", "watch", "home"];
  for (let i = 0; i < 8 && g.savings < bills; i++) {
    const group = order.find((gr) => tierOf(g, gr) > 0);
    if (!group) break;
    const cur = rung(g, group);
    if (!cur) break;
    const rungs = ladder(group);
    const down = group === "home" ? rungs[rungs.indexOf(cur) - 1] : undefined;
    const back = roundMoney(
      (cur.price - (down?.price ?? 0)) * (RESALE[group] ?? 0.5) * (group === "home" ? 0.9 : 0.8),
    );
    g.savings += back;
    g.owned[group] = down?.tier ?? 0;
    if (group === "home" && !down) delete g.flags["house"];
    if (group === "car") delete g.flags["cars"];
    sold.push(`${cur.name.toLowerCase()} (${money(back)})`);
    bills = upkeepOf(g);
  }
  if (g.savings < bills && g.flags["foundation"]) {
    delete g.flags["foundation"];
    g.meters.fans = clamp(g.meters.fans - 6, 0, 100);
    sold.push("the foundation, which has closed its gate");
    bills = upkeepOf(g);
  }
  const paid = Math.min(g.savings, bills);
  g.savings -= paid;
  if (sold.length) {
    g.meters.morale = clamp(g.meters.morale - 7, 0, 100);
    g.meters.media = clamp(g.meters.media + 5, 0, 100);
    notes.push(
      `The bills came to more than the balance. Sold, in a hurry and for less than it cost: ${sold.join("; ")}. A newspaper has run the removal van on page five.`,
    );
    g.memories.push({
      year: g.year + 1,
      text: "Had to sell up to pay the bills.",
      kind: "life",
      clubId: g.clubId,
      good: false,
    });
  } else if (paid < bills)
    notes.push(
      `The bills came to ${money(bills)} and the account had ${money(paid)}. The rest is owed, and the letters have started using red ink.`,
    );
  return notes;
}

export interface Worth {
  savings: number;
  /** What the houses, flats and businesses would fetch. */
  assets: number;
  /** What comes in every year without kicking a ball. */
  income: number;
  total: number;
}
export function worthOf(g: Game): Worth {
  let assets = 0;
  for (const { it, n } of held(g)) {
    if (it.group === "home" || it.group === "property") assets += it.price * n;
    else if (it.group === "business" || it.group === "invest")
      assets += Math.round(it.price * 0.7) * n;
    else if (it.group === "car" || it.group === "watch")
      assets += Math.round(it.price * (RESALE[it.group] ?? 0.5) * 0.8) * n;
  }
  const income = incomeOf(g);
  return { savings: g.savings, assets, income, total: g.savings + assets + g.invested };
}

/** What he owns, in the words the life panel uses. */
export function ownedList(g: Game): string[] {
  const out: string[] = [];
  const home = rung(g, "home");
  if (home) out.push(home.name);
  else if (g.flags["flat"]) out.push("First flat");
  const car = rung(g, "car");
  if (car) out.push(car.name);
  const watch = rung(g, "watch");
  if (watch) out.push(watch.name);
  for (const { it, n } of held(g)) {
    if (it.tier || it.id === "fam3" || it.id === "char3") continue;
    out.push(n > 1 ? `${n} × ${it.name.replace(/^A /, "").replace(/^whole /, "")}` : it.name);
  }
  return out;
}

const FX_NAMES: [keyof Fx, string][] = [
  ["morale", "Morale"],
  ["confidence", "Confidence"],
  ["fans", "Fan Love"],
  ["media", "Media"],
  ["trust", "Manager Trust"],
  ["fitness", "Fitness"],
  ["legacy", "Legacy"],
];
/** What buying it does, in a line. */
export function effectsOf(it: ShopItem): string {
  const parts: string[] = [];
  for (const [k, name] of FX_NAMES) {
    const v = it.fx[k];
    if (typeof v === "number" && v !== 0) parts.push(`${name} ${v > 0 ? "+" : ""}${v}`);
  }
  if (it.fx.followers) parts.push("More followers");
  if (it.yield)
    parts.push(
      `${it.group === "property" ? "Rent" : "Pays about"} ${money(Math.round(it.price * it.yield))}/yr${it.risk ? `, ${Math.round(it.risk * 100)}% a year it folds` : ""}`,
    );
  if (it.upkeep) parts.push(`Costs ${money(it.upkeep)}/yr to run`);
  return parts.join(" · ");
}
