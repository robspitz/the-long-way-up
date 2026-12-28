# The Long Game Career

Build Phase 1 of "The Long Way Up", a footballer career-mode game for Rob Spitz Labs. It is a free browser game, mobile-first, no sign-up, save in browser local storage. Dry British humour in the writing. Small footer: "Built by Rob Spitz Labs" linking to https://robspitz.com. Remove any Edit with Lovable badge.

CORE LOOP
You are a footballer. Create your player at 16, pick a first club from offers, then play season by season: summer decisions, match moments during the season, season report, repeat. There is NO retirement age and NO forced retirement timer: a career ends only when the player chooses to retire, or when age/injury/no contract offers finally force it (typically late 30s to mid 40s). A 41-year-old still playing non-league is a valid ending.

CREATION
Name, nationality (dropdown of major football nations plus England/Scotland/Wales/Ireland), position (GK, CB, FB, DM, CM, AM, Winger, Striker), strong foot, playstyle trait (pick 1 of: Pace Merchant, Playmaker, Poacher, Engine, Leader, Technician, Brick Wall), personality (Professional / Maverick / Quiet / Showman), background (Big Academy / Non-League Kid / Late Developer / Street Footballer). Personality and trait must gate or flavour event options.

CLUBS - REAL, INCLUDING ABROAD
Use real club names. Leagues: Premier League, Championship, League One, League Two, National League, Scottish Premiership, La Liga, Segunda Division, Bundesliga, Serie A, Ligue 1, Eredivisie, Primeira Liga. At least 12 real clubs per league with a strength tier, typical wage band and a one-line character note. No badge images needed - use coloured initial crests you design in CSS with each club's colours. Transfers and loans can be abroad at any stage; moving abroad triggers adaptation events (language, homesickness, lifestyle) and the Spain path gets extra warmth. Late-career money-league offers (Saudi, MLS, Qatar) appear from age 30+.

SEASON FLOW
1. Summer hub: age, club, league, overall, attributes, value, wage, contract years left, savings, meters (Morale, Fitness, Manager Trust, Fan Love, Media), career history table.
2. Summer decisions: stay, or take loan/transfer offers (each with projected role: Star / Starter / Rotation / Bench, wage, and a reason). Plus 2 narrative event cards with 2-3 choices each.
3. Match Moments: 3 key moments per season presented as decision cards with real stakes - e.g. derby day, cup tie, penalty in the 90th minute, manager throws you on with 10 minutes left, contract-year performance. Choices swing form, Manager Trust, Fan Love and season stats. Outcomes weighted by attributes, personality and trait.
4. Season report: story paragraph in dry British voice, apps/goals/assists (clean sheets for GK/defenders), average rating, attribute changes with reasons shown, value/wage/savings changes, league finish and any trophy/promotion/relegation, international call-up chance based on nationality and level.

SYSTEMS
Overall + 6 attributes appropriate to position. Growth from minutes, age curve, training choices, match moments. Decline after peak, faster if Fitness neglected. Injuries with rehab choice (rush back vs recover properly). Form/momentum meter within a season. Money accumulates; simple spending choices in events (family, lifestyle, charity) nudge meters. Contract expiry forces decisions; release clauses on big contracts. International career: call-ups, tournament summers every 2 years (World Cup / Euros etc by nationality) as special match moments.

ENDINGS AND LEGACY
Retire button always available from age 30. Forced ending when no club offers a contract and age/injury make it final, written with dignity and humour. Legacy screen: career summary, trophies, clubs, peak overall, total goals/apps, legacy title (One-Club Legend / Cult Hero / Journeyman / Nearly Man / World Beater / Non-League Romantic), and a shareable career card (styled summary card with a copy/share button). New career button.

DESIGN
Dark, premium, phone-first. Pitch-green and near-black palette with amber accents, bold condensed type for headlines, clean cards, animated meter bars, smooth transitions between screens, subtle crowd/pitch texture. It should look like a polished game, not a form. Respect prefers-reduced-motion. Everything in one app, no backend.

BALANCING
Starting overall 52-62 depending on background. Bench at a big club grows slower than starting lower down. Most careers should peak 78-88; 90+ should feel earned and rare. Wages realistic by league tier. Event library: at least 40 distinct events in Phase 1 with variants so seasons do not repeat obviously.

Build the complete playable Phase 1 now.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://the-long-game-career.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2d7f994a-2fd5-4775-9b34-69ee11557aad).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
