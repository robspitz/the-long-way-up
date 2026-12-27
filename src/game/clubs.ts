export interface League {
  id: string;
  name: string;
  country: string;
  countryName: string;
  /** Typical first-team overall at a mid-table club. */
  base: number;
  /** Weekly wage (GBP) of a regular starter at a mid-table club. */
  wage: number;
  games: number;
  size: number;
  spread: number;
  up: string | null;
  down: string | null;
  cup: string;
  money: boolean;
  /** Peak overall needed before a money league rings. */
  fame: number;
}

export interface Club {
  id: string;
  name: string;
  league: string;
  /** 1 = title contender, 4 = struggler (relative to its league). */
  tier: number;
  c1: string;
  c2: string;
  note: string;
}

const L = (
  id: string,
  name: string,
  country: string,
  countryName: string,
  base: number,
  wage: number,
  games: number,
  size: number,
  cup: string,
  extra: Partial<League> = {},
): League => ({
  id,
  name,
  country,
  countryName,
  base,
  wage,
  games,
  size,
  spread: 3,
  up: null,
  down: null,
  cup,
  money: false,
  fame: 0,
  ...extra,
});

export const LEAGUES: League[] = [
  L("pl", "Premier League", "ENG", "England", 80, 55000, 38, 20, "FA Cup", { down: "ch" }),
  L("ch", "Championship", "ENG", "England", 70, 14000, 46, 24, "FA Cup", { up: "pl", down: "l1" }),
  L("l1", "League One", "ENG", "England", 63, 3500, 46, 24, "EFL Trophy", { up: "ch", down: "l2" }),
  L("l2", "League Two", "ENG", "England", 57, 1800, 46, 24, "EFL Trophy", { up: "l1", down: "nl" }),
  L("nl", "National League", "ENG", "England", 52, 800, 46, 24, "FA Trophy", { up: "l2" }),
  L("spl", "Scottish Premiership", "SCO", "Scotland", 63, 5000, 38, 12, "Scottish Cup", { spread: 4 }),
  L("lal", "La Liga", "ESP", "Spain", 79, 42000, 38, 20, "Copa del Rey", { down: "seg" }),
  L("seg", "Segunda Division", "ESP", "Spain", 68, 5000, 42, 22, "Copa del Rey", { up: "lal" }),
  L("bun", "Bundesliga", "GER", "Germany", 78, 40000, 34, 18, "DFB-Pokal"),
  L("sa", "Serie A", "ITA", "Italy", 78, 36000, 38, 20, "Coppa Italia"),
  L("l1f", "Ligue 1", "FRA", "France", 76, 26000, 34, 18, "Coupe de France"),
  L("ere", "Eredivisie", "NED", "Netherlands", 72, 8000, 34, 18, "KNVB Cup"),
  L("pri", "Primeira Liga", "POR", "Portugal", 72, 7000, 34, 18, "Taca de Portugal"),
  L("spl2", "Saudi Pro League", "KSA", "Saudi Arabia", 72, 220000, 34, 18, "King's Cup", { money: true, fame: 78, spread: 2 }),
  L("mls", "MLS", "USA", "the United States", 69, 45000, 34, 15, "US Open Cup", { money: true, fame: 72, spread: 2 }),
  L("qsl", "Qatar Stars League", "QAT", "Qatar", 66, 80000, 22, 12, "Emir Cup", { money: true, fame: 75, spread: 2 }),
];

type Row = [string, number, string, string, string];

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const league = (id: string, rows: Row[]): Club[] =>
  rows.map(([name, tier, c1, c2, note]) => ({ id: slug(name), name, league: id, tier, c1, c2, note }));

export const CLUBS: Club[] = [
  ...league("pl", [
    ["Manchester City", 1, "#6CABDD", "#1C2C5B", "Spreadsheet-perfect football. Joy is optional."],
    ["Arsenal", 1, "#EF0107", "#FFFFFF", "Beautiful, anxious, permanently one signing away."],
    ["Liverpool", 1, "#C8102E", "#00B2A9", "Heavy metal football and a very loud history."],
    ["Chelsea", 2, "#034694", "#FFFFFF", "Forty-three players and a rumour of a plan."],
    ["Manchester United", 2, "#DA291C", "#000000", "A cathedral with a leaking roof."],
    ["Tottenham Hotspur", 2, "#132257", "#FFFFFF", "Lovely stadium. Do not ask about the cabinet."],
    ["Newcastle United", 2, "#241F20", "#FFFFFF", "A city that treats football as weather."],
    ["Aston Villa", 2, "#670E36", "#95BFE5", "Old money rediscovering ambition."],
    ["Brighton & Hove Albion", 3, "#0057B8", "#FFFFFF", "Will buy you for nothing and sell you for a hospital wing."],
    ["West Ham United", 3, "#7A263A", "#1BB1E7", "Bubbles, optimism, then February."],
    ["Everton", 3, "#003399", "#FFFFFF", "Suffering as a civic tradition."],
    ["Crystal Palace", 3, "#1B458F", "#C4122E", "South London noise and the occasional cup run."],
    ["Nottingham Forest", 3, "#DD0000", "#FFFFFF", "Two European Cups, mentioned hourly."],
    ["Brentford", 4, "#E30613", "#FFFFFF", "Set pieces and a very clever laptop."],
    ["Bournemouth", 4, "#DA291C", "#000000", "A small ground punching well above its postcode."],
    ["Wolverhampton Wanderers", 4, "#FDB913", "#231F20", "Old gold, new anxieties."],
  ]),
  ...league("ch", [
    ["Leeds United", 1, "#FFFFFF", "#1D428A", "Marching on together, usually sideways."],
    ["Leicester City", 1, "#003090", "#FDBE11", "Won the league once and never quite recovered."],
    ["Southampton", 1, "#D71920", "#FFFFFF", "An academy with a football club attached."],
    ["Sheffield United", 2, "#EE2737", "#000000", "Steel, chip butties and honest toil."],
    ["West Bromwich Albion", 2, "#122F67", "#FFFFFF", "The yo-yo, currently resting."],
    ["Middlesbrough", 2, "#E11B22", "#FFFFFF", "Smoggy, proud, perennially sixth."],
    ["Norwich City", 2, "#FFF200", "#00A650", "Very nice people. Very yellow."],
    ["Coventry City", 2, "#59CBE8", "#FFFFFF", "Have played home games in three different counties."],
    ["Sunderland", 2, "#EB172B", "#FFFFFF", "Forty thousand people and a documentary crew."],
    ["Stoke City", 3, "#E03A3E", "#FFFFFF", "Yes, it is windy. Yes, it is Tuesday."],
    ["Millwall", 3, "#001D5E", "#FFFFFF", "No one likes them. They have made peace with it."],
    ["Preston North End", 3, "#FFFFFF", "#000055", "Invincible in 1889. Mid-table since."],
    ["Queens Park Rangers", 3, "#1D5BA4", "#FFFFFF", "Hoops, a tight ground and tighter budgets."],
    ["Bristol City", 3, "#E21A23", "#FFFFFF", "The biggest city never to bother the top flight lately."],
    ["Hull City", 3, "#F5A12D", "#000000", "Tigers by name, cautious by nature."],
    ["Swansea City", 3, "#FFFFFF", "#121212", "Still passing it. Somebody stop them."],
    ["Portsmouth", 4, "#001489", "#FFFFFF", "A bell, a drum and a lot of history."],
    ["Plymouth Argyle", 4, "#00463B", "#FFFFFF", "Every away game is a six-hour coach trip."],
  ]),
  ...league("l1", [
    ["Bolton Wanderers", 1, "#FFFFFF", "#263C7E", "A big club in a motorway services."],
    ["Huddersfield Town", 1, "#0E63AD", "#FFFFFF", "Terriers with a Premier League hangover."],
    ["Rotherham United", 2, "#DD1E2F", "#FFFFFF", "Promoted, relegated, promoted. Repeat to fade."],
    ["Charlton Athletic", 2, "#D4021D", "#FFFFFF", "A lovely valley and a long memory."],
    ["Barnsley", 2, "#D71921", "#FFFFFF", "It's just like watching Brazil. It isn't."],
    ["Reading", 2, "#004494", "#FFFFFF", "Royals, technically."],
    ["Wigan Athletic", 2, "#1D59AF", "#FFFFFF", "Won the FA Cup and got relegated the same week."],
    ["Blackpool", 3, "#F68712", "#FFFFFF", "Tangerine, seaside, bracing."],
    ["Peterborough United", 3, "#005CA9", "#FFFFFF", "Will find a 30-goal striker in a car park."],
    ["Lincoln City", 3, "#D71920", "#000000", "Imps with ideas above their station."],
    ["Leyton Orient", 3, "#DC1E28", "#FFFFFF", "East London's other, quieter club."],
    ["Wycombe Wanderers", 3, "#0A2240", "#5EB6E4", "Will time-waste from the first minute. Respect."],
    ["Exeter City", 4, "#E41B17", "#000000", "Owned by the fans, funded by selling the left-back."],
    ["Shrewsbury Town", 4, "#00529F", "#FBB800", "Pleasant town. Unpleasant away end."],
    ["Burton Albion", 4, "#FDE100", "#000000", "Brewers by trade and temperament."],
    ["Northampton Town", 4, "#7A1337", "#FFFFFF", "Cobblers. That is the actual nickname."],
  ]),
  ...league("l2", [
    ["Bradford City", 1, "#7A1F31", "#FFB81C", "Twenty thousand at home in the fourth tier. Why not."],
    ["Notts County", 1, "#000000", "#FFFFFF", "The oldest league club, and it feels it."],
    ["Milton Keynes Dons", 1, "#FFFFFF", "#C8102E", "A lovely stadium next to an IKEA."],
    ["Doncaster Rovers", 2, "#D71920", "#FFFFFF", "Hoops, graft and a decent pie."],
    ["Port Vale", 2, "#FFFFFF", "#000000", "The other team in Stoke, which is in Burslem."],
    ["Gillingham", 2, "#0033A0", "#FFFFFF", "Kent's only league club, by default."],
    ["Walsall", 2, "#E21A23", "#FFFFFF", "You can see the ground from the M6. Many do."],
    ["Grimsby Town", 3, "#000000", "#FFFFFF", "Plays in Cleethorpes. Smells of fish. Proud of both."],
    ["Tranmere Rovers", 3, "#FFFFFF", "#0033A0", "Across the water from two clubs you've heard of."],
    ["Crewe Alexandra", 3, "#D4011D", "#FFFFFF", "Develops midfielders, sells midfielders."],
    ["AFC Wimbledon", 3, "#0A3A8D", "#F4C300", "Built by supporters out of pure spite. Admirable."],
    ["Colchester United", 3, "#0A3FA0", "#FFFFFF", "Once beat Leeds. Still on about it."],
    ["Accrington Stanley", 4, "#C8102E", "#FFFFFF", "Who are they? Exactly."],
    ["Harrogate Town", 4, "#FDD000", "#000000", "A spa town that accidentally got a league club."],
    ["Morecambe", 4, "#C8102E", "#FFFFFF", "Shrimps. Best pies in football, worst budget."],
    ["Newport County", 4, "#F5A300", "#000000", "The pitch doubles as a rugby field. And a lake."],
  ]),
  ...league("nl", [
    ["York City", 1, "#D4161D", "#12284B", "A cathedral city with a chairman on social media."],
    ["Oldham Athletic", 1, "#0A53A1", "#FFFFFF", "Founder members of the Premier League. Honest."],
    ["Southend United", 1, "#00397C", "#FFFFFF", "Seaside club that has seen the inside of a courtroom."],
    ["Hartlepool United", 2, "#0073B6", "#FFFFFF", "They hanged a monkey once. Long story."],
    ["Rochdale", 2, "#1B458F", "#000000", "Never won much. Never minded."],
    ["FC Halifax Town", 2, "#1C4587", "#FFFFFF", "The Shay: a ground with weather of its own."],
    ["Gateshead", 2, "#FFFFFF", "#000000", "An athletics track with a football pitch somewhere in it."],
    ["Yeovil Town", 3, "#1C8B3D", "#FFFFFF", "Giant-killers emeritus."],
    ["Altrincham", 3, "#D71920", "#FFFFFF", "Part-time for decades, quietly proud."],
    ["Aldershot Town", 3, "#D71920", "#0033A0", "An army town with an army of about 1,800."],
    ["Woking", 3, "#D71920", "#FFFFFF", "The Cards. Commuter-belt cup romantics."],
    ["Eastleigh", 3, "#003DA5", "#FFFFFF", "The Spitfires. Ambition on an industrial estate."],
    ["Solihull Moors", 3, "#F6C500", "#0033A0", "Two clubs merged and nobody complained."],
    ["Boston United", 4, "#F4A100", "#000000", "The Pilgrims. Flat land, direct football."],
    ["Wealdstone", 4, "#0033A0", "#FFFFFF", "Home of the Raider. You've seen the video."],
    ["Maidenhead United", 4, "#000000", "#FFFFFF", "Oldest ground in continuous use. The toilets agree."],
  ]),
  ...league("spl", [
    ["Celtic", 1, "#16973B", "#FFFFFF", "Half of Glasgow. Wins the league in a bad year."],
    ["Rangers", 1, "#1B458F", "#FFFFFF", "The other half of Glasgow. Disputes the above."],
    ["Heart of Midlothian", 2, "#9F1931", "#FFFFFF", "Edinburgh's maroon half, forever third."],
    ["Aberdeen", 2, "#E2001A", "#FFFFFF", "Once beat Real Madrid. The granite remembers."],
    ["Hibernian", 2, "#0B8B3F", "#FFFFFF", "Sunshine on Leith, drizzle everywhere else."],
    ["Motherwell", 3, "#F7B500", "#7A1B2B", "Claret, amber and a steady supply of free kicks."],
    ["Kilmarnock", 3, "#1C3F94", "#FFFFFF", "Famous pies and a plastic pitch."],
    ["Dundee United", 3, "#F36C21", "#000000", "Tangerine, and 200 yards from their rivals."],
    ["St Mirren", 3, "#000000", "#FFFFFF", "Paisley's finest. It's a short list."],
    ["Dundee", 4, "#0B1F4B", "#FFFFFF", "The dark blue end of the same street."],
    ["Ross County", 4, "#0B1F4B", "#D71920", "A Highland village with a top-flight club."],
    ["St Johnstone", 4, "#1C5BA2", "#FFFFFF", "Perth. Sensible. Won two cups in a year, once."],
  ]),
  ...league("lal", [
    ["Real Madrid", 1, "#FFFFFF", "#FEBE10", "Winning is the minimum. Winning beautifully is the brief."],
    ["Barcelona", 1, "#A50044", "#004D98", "More than a club, less than solvent."],
    ["Atletico Madrid", 1, "#CB3524", "#FFFFFF", "Suffering, elevated to a tactical system."],
    ["Athletic Club", 2, "#EE2523", "#FFFFFF", "Basque-only, cathedral-loud, endlessly proud."],
    ["Real Sociedad", 2, "#0067B1", "#FFFFFF", "San Sebastian: great football, better lunch."],
    ["Villarreal", 2, "#FFE667", "#005187", "A town of 50,000 that keeps reaching semi-finals."],
    ["Real Betis", 2, "#0BB363", "#FFFFFF", "Long live Betis, even when they lose. Especially then."],
    ["Sevilla", 2, "#FFFFFF", "#D4001F", "Collects Europa Leagues the way others collect stamps."],
    ["Valencia", 3, "#FFFFFF", "#EE3524", "A giant asleep under a half-built stadium."],
    ["Girona", 3, "#CD2534", "#FFFFFF", "Small, clever and surprisingly well connected."],
    ["Celta Vigo", 3, "#8AC3EE", "#FFFFFF", "Sky blue shirts under a reliably grey sky."],
    ["Osasuna", 3, "#D91A21", "#0A346F", "Pamplona. The bulls are the calm part."],
    ["Mallorca", 4, "#E20613", "#000000", "Football on a holiday island. There are worse jobs."],
    ["Rayo Vallecano", 4, "#FFFFFF", "#E53027", "A neighbourhood, a sash and a stand missing behind one goal."],
    ["Getafe", 4, "#005999", "#FFFFFF", "Will foul you until you agree to a draw."],
    ["Alaves", 4, "#0761AF", "#FFFFFF", "Vitoria's quiet achievers."],
  ]),
  ...league("seg", [
    ["Deportivo La Coruna", 1, "#0A4DA3", "#FFFFFF", "Champions of Spain in 2000. Galicia has not forgotten."],
    ["Racing Santander", 1, "#1F7A3A", "#FFFFFF", "Green, coastal and loud about it."],
    ["Levante", 1, "#B4053F", "#005CA9", "Valencia's other club, fine with that."],
    ["Granada", 1, "#C31632", "#FFFFFF", "A view of the Alhambra and a wobbly back four."],
    ["Cadiz", 2, "#FFE500", "#0045A6", "Carnival city. The fans sing whatever the score."],
    ["Real Zaragoza", 2, "#FFFFFF", "#0C3C8C", "A big club stuck in a long corridor."],
    ["Sporting Gijon", 2, "#D8111B", "#FFFFFF", "Asturian cider and a terrifying home end."],
    ["Malaga", 2, "#6CACE4", "#FFFFFF", "Sunshine, sea and a cautionary tale about owners."],
    ["Real Oviedo", 2, "#00529F", "#FFFFFF", "Saved by its own fans buying shares online."],
    ["Eibar", 2, "#7B1B38", "#004A9C", "A valley town whose ground holds a quarter of it."],
    ["Tenerife", 3, "#FFFFFF", "#0033A0", "Every away trip is a flight. Nobody minds."],
    ["Albacete", 3, "#FFFFFF", "#D71920", "The Mechanical Cheese. A real nickname."],
    ["Burgos", 3, "#FFFFFF", "#000000", "Cold nights, good black pudding."],
    ["Cordoba", 3, "#00A54F", "#FFFFFF", "Forty degrees in August. Training is at dawn."],
    ["Huesca", 4, "#1C2E6E", "#C8102E", "Small, mountainous, stubborn."],
    ["Mirandes", 4, "#E30613", "#000000", "Borrows half of La Liga's reserves every summer."],
  ]),
  ...league("bun", [
    ["Bayern Munich", 1, "#DC052D", "#FFFFFF", "Wins the league, then holds a crisis meeting anyway."],
    ["Borussia Dortmund", 1, "#FDE100", "#000000", "A yellow wall and a talent for finishing second."],
    ["Bayer Leverkusen", 1, "#E32221", "#000000", "A pharmaceutical company's very good football team."],
    ["RB Leipzig", 2, "#DD0741", "#001F47", "Efficient, modern and disliked on principle."],
    ["Eintracht Frankfurt", 2, "#E1000F", "#000000", "Chaos in Europe, bedlam in the stands."],
    ["VfB Stuttgart", 2, "#FFFFFF", "#E32219", "Swabian thrift, occasionally brilliant."],
    ["Borussia Monchengladbach", 3, "#000000", "#18A65A", "Great in the seventies. Hard to spell since."],
    ["SC Freiburg", 3, "#E2001A", "#000000", "Black Forest sensibleness on a budget."],
    ["Werder Bremen", 3, "#1D9053", "#FFFFFF", "Green, northern and fond of a 4-3."],
    ["Union Berlin", 3, "#EB1923", "#FFD700", "Fans built the stadium with their own hands."],
    ["VfL Wolfsburg", 3, "#65B32E", "#FFFFFF", "A car factory's works team, in essence."],
    ["Mainz 05", 3, "#C3141E", "#FFFFFF", "Carnival club. Produces famous managers."],
    ["FC Augsburg", 4, "#BA3733", "#46714D", "Survival specialists. No frills, no thrills."],
    ["FC St. Pauli", 4, "#6A4029", "#FFFFFF", "Skull and crossbones, punk rock, brown kit."],
    ["Hoffenheim", 4, "#1961B5", "#FFFFFF", "A village with a software billionaire."],
    ["1. FC Koln", 4, "#FFFFFF", "#ED1C24", "The mascot is a live goat. He has seen things."],
  ]),
  ...league("sa", [
    ["Inter", 1, "#0068A8", "#000000", "Milan's blue-and-black half. Dramatic even when winning."],
    ["Juventus", 1, "#000000", "#FFFFFF", "The Old Lady. Expects the title and your haircut tidy."],
    ["AC Milan", 1, "#FB090B", "#000000", "Seven European Cups and a wardrobe to match."],
    ["Napoli", 1, "#12A0D7", "#FFFFFF", "A city that worships football and one man in particular."],
    ["Roma", 2, "#8E1F2F", "#F0BC42", "Eternal city, eternal fourth-to-sixth."],
    ["Lazio", 2, "#87D8F7", "#FFFFFF", "Sky blue, an actual eagle, a difficult president."],
    ["Atalanta", 2, "#1E71B8", "#000000", "Bergamo's goal machine. Nobody knows how."],
    ["Fiorentina", 2, "#592C82", "#FFFFFF", "Purple, Florentine and tragically stylish."],
    ["Bologna", 3, "#1A2F48", "#A21C26", "Excellent food, increasingly excellent football."],
    ["Torino", 3, "#8A1E03", "#FFFFFF", "The city's other club, heavy with history."],
    ["Udinese", 3, "#000000", "#FFFFFF", "A scouting network with a team attached."],
    ["Genoa", 3, "#AD1919", "#00285E", "Italy's oldest club. Founded by Englishmen, naturally."],
    ["Cagliari", 4, "#A11E2E", "#002350", "Sardinia. Hard to get to, harder to leave."],
    ["Lecce", 4, "#FFDD00", "#D2202F", "The heel of Italy, digging in."],
    ["Hellas Verona", 4, "#FFE500", "#00308F", "Won the league in 1985. Still surprised."],
    ["Parma", 4, "#FFD200", "#1B4094", "Nineties royalty rebuilding after two bankruptcies."],
  ]),
  ...league("l1f", [
    ["Paris Saint-Germain", 1, "#004170", "#DA291C", "Unlimited money and one specific obsession."],
    ["Marseille", 1, "#2FAEE0", "#FFFFFF", "A volcano that plays football at weekends."],
    ["Monaco", 2, "#E51B22", "#FFFFFF", "Tax-free, crowd-free, talent-rich."],
    ["Lyon", 2, "#FFFFFF", "#DA001A", "Won seven in a row once. The accountants remember."],
    ["Lille", 2, "#E01E13", "#24216A", "Buys unknowns, sells superstars."],
    ["Nice", 2, "#000000", "#CC0000", "Riviera living with an oddly serious football club."],
    ["Lens", 3, "#EC1C24", "#FFF200", "A mining town where everyone is at the match."],
    ["Rennes", 3, "#E13327", "#000000", "Brittany's academy conveyor belt."],
    ["Strasbourg", 3, "#009FE3", "#FFFFFF", "Alsace, a big blue wall, a lot of sauerkraut."],
    ["Nantes", 3, "#FCD405", "#00A651", "The canaries. Proud past, patient present."],
    ["Toulouse", 3, "#5F2D82", "#FFFFFF", "A rugby city politely making room."],
    ["Brest", 4, "#E30613", "#FFFFFF", "The far end of France, punching up."],
    ["Reims", 4, "#D71920", "#FFFFFF", "Champagne country. Great in the fifties."],
    ["Montpellier", 4, "#F58113", "#132B56", "Won the league once, as a joke that worked."],
    ["Le Havre", 4, "#79BCE7", "#132B56", "France's oldest club, and its dampest."],
    ["Auxerre", 4, "#FFFFFF", "#0053A0", "A village that used to terrify Europe."],
  ]),
  ...league("ere", [
    ["Ajax", 1, "#D2122E", "#FFFFFF", "Invented modern football and would like credit."],
    ["PSV Eindhoven", 1, "#ED1C24", "#FFFFFF", "A light-bulb company's lasting contribution to sport."],
    ["Feyenoord", 1, "#E2001A", "#000000", "Rotterdam: no words, only deeds, mostly shouting."],
    ["AZ Alkmaar", 2, "#D71920", "#FFFFFF", "Cheese town. Analytics department bigger than the squad."],
    ["FC Twente", 2, "#E30613", "#FFFFFF", "Champions in 2010. Nearly bankrupt by 2015."],
    ["FC Utrecht", 2, "#E2001A", "#FFFFFF", "A cathedral city with a proper temper."],
    ["SC Heerenveen", 3, "#0B4DA2", "#FFFFFF", "Friesland. The shirt has lily pads on it."],
    ["NEC Nijmegen", 3, "#D71920", "#007A3D", "Friendly, steady, near the German border."],
    ["Go Ahead Eagles", 3, "#E2001A", "#FFD700", "Best name in football. Fight me."],
    ["Sparta Rotterdam", 3, "#D71920", "#FFFFFF", "Rotterdam's oldest. Plays in a castle."],
    ["FC Groningen", 3, "#007A3D", "#FFFFFF", "The far north. Launchpad for future superstars."],
    ["Fortuna Sittard", 4, "#FFD700", "#00843D", "Small club, loud province."],
    ["Heracles Almelo", 4, "#000000", "#FFFFFF", "Plastic pitch, iron will."],
    ["PEC Zwolle", 4, "#0B4DA2", "#FFFFFF", "Finger sandwiches at the directors' box, honestly."],
    ["Willem II", 4, "#D71920", "#0B1F6B", "Named after a king. Budget of a parish."],
  ]),
  ...league("pri", [
    ["Benfica", 1, "#E30613", "#FFFFFF", "Six million members and an actual eagle."],
    ["Porto", 1, "#00428C", "#FFFFFF", "Buys low, sells astronomically, wins anyway."],
    ["Sporting CP", 1, "#008057", "#FFFFFF", "Lisbon's green half and a famous production line."],
    ["Braga", 2, "#D71920", "#FFFFFF", "The stadium is carved into a quarry. Really."],
    ["Vitoria Guimaraes", 2, "#FFFFFF", "#000000", "Birthplace of Portugal, and it will tell you."],
    ["Famalicao", 3, "#0B3B8C", "#FFFFFF", "A small club with a big agent's phone number."],
    ["Boavista", 3, "#000000", "#FFFFFF", "Chequered shirts, chequered finances."],
    ["Rio Ave", 3, "#00843D", "#FFFFFF", "A fishing town with tidy football."],
    ["Gil Vicente", 3, "#D71920", "#0B3B8C", "Named after a playwright. Occasionally farcical."],
    ["Estoril", 3, "#FFD700", "#0B3B8C", "Casino coast. Training by the beach."],
    ["Moreirense", 4, "#00843D", "#FFFFFF", "A parish of 5,000 in the top flight."],
    ["Casa Pia", 4, "#000000", "#FFFFFF", "Lisbon's third club, on a good day."],
    ["Santa Clara", 4, "#D71920", "#FFFFFF", "In the Azores. The away trip is a holiday."],
    ["Arouca", 4, "#FFD700", "#0B3B8C", "A mountain village that refuses to go down."],
    ["Farense", 4, "#000000", "#FFFFFF", "Algarve sun and gallows humour."],
  ]),
  ...league("spl2", [
    ["Al-Hilal", 1, "#0055A5", "#FFFFFF", "The biggest club in Asia, and the wage bill to prove it."],
    ["Al-Nassr", 1, "#FCD116", "#0033A0", "Yellow, global and extremely well followed online."],
    ["Al-Ittihad", 2, "#FFD700", "#000000", "Jeddah's tigers. The atmosphere is real."],
    ["Al-Ahli", 2, "#00843D", "#FFFFFF", "Green, royal and newly ambitious."],
    ["Al-Ettifaq", 3, "#00843D", "#D71920", "A quieter project with a famous dugout."],
  ]),
  ...league("mls", [
    ["Inter Miami", 1, "#F7B5CD", "#231F20", "Pink shirts, celebrity owners, some football."],
    ["LAFC", 1, "#000000", "#C39E6D", "Black and gold and very Los Angeles about it."],
    ["LA Galaxy", 2, "#00245D", "#FFD200", "Invented the superstar retirement tour."],
    ["Seattle Sounders", 2, "#5D9741", "#005595", "Rain, coffee and a proper crowd."],
    ["New York City FC", 2, "#6CACE4", "#041E42", "Plays on a baseball field. Don't ask about the corners."],
    ["Atlanta United", 3, "#80000A", "#000000", "Seventy thousand people and a golden spike."],
  ]),
  ...league("qsl", [
    ["Al-Sadd", 1, "#000000", "#FFFFFF", "Qatar's serial champions. Air conditioning included."],
    ["Al-Duhail", 2, "#D71920", "#FFFFFF", "Well funded, lightly attended."],
    ["Al-Rayyan", 2, "#D71920", "#000000", "The one with actual supporters."],
    ["Al-Gharafa", 3, "#FFD700", "#0033A0", "A pleasant place to wind down, at speed."],
  ]),
];

export const CLUB_BY_ID: Record<string, Club> = Object.fromEntries(CLUBS.map((c) => [c.id, c]));
export const LEAGUE_BY_ID: Record<string, League> = Object.fromEntries(LEAGUES.map((l) => [l.id, l]));

const pairs: [string, string][] = [
  ["Arsenal", "Tottenham Hotspur"],
  ["Liverpool", "Everton"],
  ["Manchester United", "Manchester City"],
  ["Newcastle United", "Sunderland"],
  ["Aston Villa", "West Bromwich Albion"],
  ["Chelsea", "Queens Park Rangers"],
  ["West Ham United", "Millwall"],
  ["Brighton & Hove Albion", "Crystal Palace"],
  ["Portsmouth", "Southampton"],
  ["Leeds United", "Sheffield United"],
  ["Bristol City", "Plymouth Argyle"],
  ["Bolton Wanderers", "Wigan Athletic"],
  ["Barnsley", "Rotherham United"],
  ["Notts County", "Nottingham Forest"],
  ["Port Vale", "Crewe Alexandra"],
  ["York City", "Hartlepool United"],
  ["Celtic", "Rangers"],
  ["Heart of Midlothian", "Hibernian"],
  ["Dundee", "Dundee United"],
  ["Real Madrid", "Barcelona"],
  ["Sevilla", "Real Betis"],
  ["Athletic Club", "Real Sociedad"],
  ["Sporting Gijon", "Real Oviedo"],
  ["Bayern Munich", "Borussia Dortmund"],
  ["Inter", "AC Milan"],
  ["Roma", "Lazio"],
  ["Juventus", "Torino"],
  ["Paris Saint-Germain", "Marseille"],
  ["Ajax", "Feyenoord"],
  ["Benfica", "Porto"],
  ["Al-Hilal", "Al-Nassr"],
  ["LAFC", "LA Galaxy"],
];
export const RIVALS: Record<string, string> = {};
for (const [a, b] of pairs) {
  RIVALS[slug(a)] = slug(b);
  RIVALS[slug(b)] = slug(a);
}
