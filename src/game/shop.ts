import { clamp, money, pick, rnd, roundMoney } from "./core";
import type { Fx, Game, Rng } from "./types";

/**
 * The shop, open all year (holidays wait for the summer): what there is to buy, what it costs to keep, what
 * it pays back, and what happens when the bills are bigger than the balance.
 * Prices are real-world prices, not weeks of wage: a watch costs what a watch
 * costs, and he buys what he can afford.
 */
export type ShopGroup =
  "home" | "car" | "watch" | "holiday" | "family" | "charity" | "business" | "property";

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
  { id: "family", name: "Family", note: "They never ask. That is how you know." },
  { id: "charity", name: "Giving it away", note: "Counts for more at the end than a car does." },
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
    said: ["Your photo is above the till. The cousin has put you down for a shift at Christmas."],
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
      "Another set of keys for the drawer. The letting agent now sends you a Christmas card.",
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

/** Yearly bills for what he owns. */
export const upkeepOf = (g: Game) => held(g).reduce((s, h) => s + (h.it.upkeep ?? 0) * h.n, 0);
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
  // The shops are open all year. Only a holiday has to wait for the break, and nothing sells to a retired man's save.
  if (!why && OVER.includes(g.phase)) why = "The career is over";
  if (!why && it.group === "holiday" && g.phase !== "hub") why = "Holidays wait for the summer break";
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
  let bills = upkeepOf(g);
  if (bills > 0 && g.savings >= bills) {
    g.savings -= bills;
    notes.push(`Running the house, the cars and the rest cost ${money(bills)} this year.`);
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
    const down = group === "home" ? ladder(group).find((x) => x.tier === cur.tier! - 1) : undefined;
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
    else if (it.group === "business") assets += Math.round(it.price * 0.7) * n;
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
