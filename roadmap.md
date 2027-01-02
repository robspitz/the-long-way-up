# The Long Way Up - roadmap

Phases 1 and 2 and the first playtest fix batch are built: Quick and Full pace, three-step setup, club-colour theme, sticky main button, real league fixtures with scores and table movement, season verdicts, slower earned development, believable prices and followers, localised stories, visible agent negotiation, build freshness check.

Official crest is complete: inline SVG on home and game header, SVG/PNG favicons, 192/512 home-screen and maskable icons, Apple touch icon, 1200×630 sharing image, and legacy-image crest. Verified full normal/Quick and North West/Full careers through retirement and both image downloads on a phone-sized screen; 28 tests pass.

Phase 3 is complete: kid epilogue (with stand, street, academy and forgotten alternatives, crest and image download), administration / points deduction, transfer deadline day, Ballon d'Or. Verified on a phone-sized screen in both modes and both paces; 40 tests pass.

Israeli Premier League is in: 14 real clubs with real badges, top clubs at good-Championship level, Israeli clubs bidding (hardest for Israeli nationals, who count Israel as home), Israel adaptation and homecoming events, European qualifiers for the top three and cup winners. Front screen row is Stockport County, Manchester United, Altrincham, Rangers, Real Madrid, Barcelona, Maccabi Tel Aviv; never Celtic or Liverpool. 45 tests pass.

Fix batch 2 (22 playtest fixes) is complete: real 2026/27 divisions and promotion places for every league, 32 clubs added with badges, consistent reports and dates, release clause respected, role-matched offer wording, collapsible offers, Quick-pace tap-to-continue and big-game moment, readable pale themes, softer plateau (about 12% of bot careers reach 85+, about 1% reach 90), stats no longer pinned, more variants, epilogue fixes. 61 tests pass; verified with a full Quick career on a phone-sized screen.

Abroad variety is complete: 17 additional playable leagues with 202 real clubs and badges, including Belgium, Turkey, Greece, Austria, Switzerland, Scandinavia, Croatia, Czechia, Poland, Cyprus, Japan, Korea, Australia, Brazil and Argentina. Offers use per-league/country weighting and soft repeat penalties so Israel is one pathway among many; Croatian fixtures use two real smaller-club fillers. 63 tests pass.

Non-league pyramid is complete: 115 real clubs with badges added across the National League (now 24), National League North and South (24 each), the Northern Premier League (22) and its new West and East divisions (22 each); relegation splits by geography, National League South drops into an Isthmian League with real opponents; FA Cup qualifier and FA Trophy match moments, three part-time day-job stories, a guaranteed part-time first offer for a Non-League Kid, new local rivalries. 71 tests pass.

Fix batch 3 is complete: goalkeepers have their own traits, training, debut, scenes and report numbers (saves, conceded, errors), with penalty saves at about one in four; grammar and repeated-joke fixes; form moves with results; safer restart dialog; social posts as @handle then name. New: choices that come back years later, a season goal, three-part big matches, rival head-to-heads / transfer races / team-mates, rare events, injury comeback arc, contract standoff and pre-contract, loan-army exit, tournament squad and golden-generation stories, visible manager standing, fan chant, first flat and entourage, agent switches, a "go into business" afterlife and a one-page career story with image. 96 tests pass; checked on a phone-sized screen with a full Quick goalkeeper career.

Scrapbook is complete: newspaper back pages with pun headlines for promotions, titles, relegations, finals, derbies, deciders, Ballon d'Or and tournament wins (shown as they happen, kept in the scrapbook, best three on the story page, each downloadable); a sticker album with one sticker a season, shinies for trophy seasons and internationals, duplicates and a last-sticker swap, downloadable; real 2026/27 managers at 139 top clubs with invented successors and the odd return elsewhere. 106 tests pass; checked on a phone-sized screen.

Europe, savings and the shop are complete: league places and national cup wins in every top flight lead to a continental season the next year (nights as cards, the run in the report, the final playable); savings, wage and costs sit in a bar on every screen; a between-seasons shop sells houses, cars, watches, holidays, family gifts, charity, businesses and property, with running costs, rent and forced sales. 122 tests pass; checked on a phone-sized screen.

Personal stories and January are complete: every season deals one personal decision (partner, kids, family, identity, money, loyalty, mates; 43 stories, eight of them old choices coming back); the partner has a job, a view on every offer and a "home life" level that moves, form and fame wear down; children have ages and grow through school, the academy question and being a teenager; a January window brings bids for players in form, loans till May for players frozen out, a second deadline day, and a sale over the player's head when the release clause is met. 136 tests pass; checked on a phone-sized screen.

National service stories are complete: a rare call-up letter for Israeli players (athlete status, full service, exemption, deferral while abroad, reserve duty later), South Korean players (army football club, the Asian Games medal route, the age limit) and eight other conscription countries; a national-team match in a bad week at home (silence, armband, speaking or sitting out); serving costs games and is followed up the next summer, and both serving and not serving come back years later. No war or enemy is named. 143 tests pass; one story checked on a phone-sized screen.

Partner wording is complete: a straight player's partner is his girlfriend (wife once married) with she/her throughout, and the pregnancy and labour stories say so plainly; boyfriend and he/him appear only in a career where the coming-out story has happened, which is still written respectfully; a gay couple gets an adoption story instead of the pregnancy ones; the wedding story only comes up with an unmarried partner; three lines that said "your partner" for a single player now mention a parent, cousins or everyone at home. 362 tests pass; the pregnancy story and a personal moment checked on a phone-sized screen.

Serbian SuperLiga is built: the 2026/27 league (14 clubs, four down), real badges, the First League below with TSC, Napredak, Spartak Subotica and Javor-Matis, European places, Serbia as home for Serbian players, and Red Star v Partizan played every Full season as The Eternal Derby. The game uses 33 matches for all clubs rather than the real split's 31 for the top six and 33 for the bottom eight. Eight focused tests and a phone-sized check pass.
- [x] Published and verified live: build 202612311524 serves the Serbian league (SuperLiga, First League, the Eternal Derby).
- [x] Full regression suite passed after publish: 370 tests across 37 files; no fixes or republish needed.

Ideas for later (not started)

- Southern League and NPL Midlands clubs (Leamington, Rushall Olympic, Basford United, Bath City and others Rob named play there in 2026/27).
- More events and match moments, so Full-pace careers past 20 seasons repeat even less.
- A playable manager career after retirement; comparing results for the same seed code.

International caps are now visible everywhere: header badge and profile line once capped, caps and goals per season in the report and career history, presentations at milestone caps, tournament caps counted, totals on the legacy card and story, and a call-up progress hint for the uncapped. Not done: international goals for careers saved before this change start from zero.

Fix batch 4 is complete: a goal the story calls a winner wins the match (stray words like "loses its mind" no longer flip a result); "Surprise me" keeps chosen answers; whole-afternoon stories start at kick-off so text and clock agree. Abroad: every league has its real size and number of games (Croatia 10 clubs, 36 games), relegation and a division below it; bottom is never "surviving"; settling-in lines per country, Gulf lines only in the Gulf; no at-home family scenes abroad (a video-call and a visit instead); 56 clubs recoloured to match their badges. Results move form, confidence and manager trust; six defeats in eight brings a sacking or being dropped; a keeper's first penalty is a first only once; the season goal has a live counter; the shop lists what is affordable first with the purchase note on the item; rival lines never repeat back to back and rival surnames never repeat; play-offs are played (semi-final decision, three-part final); odds are squeezed at the top and bold options are riskier than safe ones; derbies only against genuine neighbours.

Fix batch 5 (Muse keeper playtest, 28 Dec evening) — done, not yet published.

Open from batch 5:
- [ ] The savings bar stays pinned while scrolling, so the season strip passes under it; waiting on Rob to say whether it should stop being pinned.
- [ ] Real managers for Maccabi Tel Aviv, Basel and Young Boys are not on file; waiting on names Rob trusts.

Fix batch 6 (Muse outfield playtest, 28 Dec evening) — done, not yet published: fixture lists always match the league's size and games (short divisions filled from the ones either side, nobody met more often than the format allows); summer leagues (Norway, Sweden, South Korea, Brazil, Argentina) run March to December with an August window; stakes scale with the size of the table and a last-day decider settles the final place; clubs carry their real country and a move inside the same country is not "abroad"; administration is British only and never at a giant; deadline day between countries is by plane; invented managers are named for their country; five quiet-window stories that never repeat two years running; white clubs get a white page, Slaven Belupo and Rosenborg recoloured, national stickers wear the national shirt; score follows the result text, home side first; crowd sizes fit the club; penalties about 75%; "Evens" only at 48-52% and "No gamble" on safe options; tied rival is level; every trophy gets a page, no duplicate pages, local filler abroad; legacy title, regret, mode name and social feed fixes; mid-season moves split the games between both clubs. 180 tests pass; checked on a phone-sized screen (Surprise me, a decider, Real Madrid colours).

Open from batch 6:
- [ ] Caps are still counted once a season in the report (and after a tournament), not match by match; needs international fixtures inside the season.
- [ ] The season label still reads "2030/31" in summer leagues.
- [ ] Trust and confidence changes are shown per card but not summarised with a reason in the report.

## Rob's playtest, 28 Dec late (done)
- [x] Shop open all year; only holidays wait for the summer break
- [x] Personal moment: its own labelled screen, people named, noted in the season report; no longer lost after a mid-season move
- [x] Collectable sticker album: foil and gold, flip backs, silhouettes with hints, country pages, completion on the legacy card, shirt numbers, packet opening

Crash after the newspaper (29 Dec) — done
- [x] Cause: an open tab still running an unfinished build published mid-work on 28 Dec (play-off card missing); current code was sound.
- [x] A failed move keeps the career and shows a reload notice; open tabs check for a new build on focus, every few minutes and after a crash.
- [x] Regression tests: Continue after every back page, saves from five earlier builds, play-off follow-on.

## Release brief 29-30 Dec (done)
- [x] Big-match scores add up from half-time to full-time; no contract-expiring story after a renewal
- [x] Retire button on offers and summer screens; league and age on season rows
- [x] Religion stories only where taken seriously; all UN nations (no Palestine) with a searchable picker
- [x] Daily Challenge, leaderboard, streak, share image
- [x] Bigger shop; 13 new leagues with real badges; stories roughly doubled
- [x] Realism: managers change more often, veterans win fewer caps (wages, fees, ages and points checked and left)
- [x] Taps: saving deferred off the tap

Open from the release brief:
- [ ] Tap responsiveness is not measured on a real phone yet; check the published site's figures after a day of traffic.
- [ ] New nations have no kit colours of their own on the national sticker (fallback colours).

## Bug batch 30 Dec (done)
- [x] Child stories need a child; a child needs a partner; the broken-sleep story no longer blames a baby
- [x] Goals: one count read off the games (counter, dots, ticker, report), carried across a January move
- [x] Match clock follows the time the story states
- [x] Season write-up built from real months and positions; the best day carries its real month
- [x] Report savings start from the season's first day
- [x] International box says it once
- [x] Career history splits a season with a mid-season move or loan into one line per club, with months and each club's share of the numbers
- [x] Bug batch 2 (30 Dec): sacked manager gone from later scenes, share address, sacking text, home stories abroad, wage after the season, earned honours, epilogue, goal wording
- [x] Bug batch 3 (30 Dec): level results, goals counted when scored, new-career warning, relegation wage, deadline-day club details, summer plan before the window, varied relegation lines, one Confidence tag

## Start at your club (31 Dec 2026) — done
- [x] Searchable picker for every club, starting at sixteen with the chosen club's first offer
- [x] Ordinary random career offers and the Daily Challenge start remain unchanged
- [x] The existing new-career warning protects a live career before a club start replaces it
- [x] Daily leaderboard labelled Top 100, with gold, silver and bronze medals for the top three
- [x] Regression tests and phone-sized browser checks for the picker, warning, first offer and leaderboard

## Feature batch (31 Dec 2026) — done
- [x] Career path under the epilogue: every season with club, months, league, age, games, goals, trophies and split seasons
- [x] Prologue: five ways the career can start, each with its own effect, and the chosen foot named
- [x] One-club career: loyalty bonus, captaincy, testimonial, statue fund, stand, statue; early renewals on better money; forced sales rarer
- [x] Rivals: never a forced sale to them; a rival's bid is the player's choice, with backlash
- [x] Hall of Fame: finished careers kept on the device, ranked by legacy score, two compared side by side
- [x] Cup draws before cup ties, and a giant-killing run to the quarter-final

## Transfer window UX (31 Dec 2026)
- [x] Current club removed from the other-offers list for every offer type, in normal careers and Daily Challenge
- [x] One Stay card: current wage and years left, "Stay put on current deal", and "Renew at [Club] - new contract" with wage, years, role and "Sign new contract"
- [x] Four focused regression tests, including expired contracts and a non-renewal current-club offer
- [x] Phone-sized Daily Challenge browser check and screenshots prove there is no duplicate current-club row
- [x] Full regression suite and publish

## Squad role negotiation (31 Dec 2026)
- [x] Rules in `src/game/roletalk.ts`, UI in offer detail and renewal section, tests in `src/test/role-talk.test.tsx`
- [x] Phone check in the Daily Challenge
- [x] Full regression suite and publish

## New career name check (31 Dec 2026)
- [x] Warnings use the last saved career name on the device, with a generic no-save fallback; no universal Rob Spitz name
- [x] Fresh creation keeps an empty name, grey "e.g. Rob Spitz" placeholder and disabled Next; an existing save can prefill its own editable name
- [x] Three regression tests and phone-sized browser checks cover fresh and existing devices
- [x] Full regression suite and publish

## Partner wording (31 Dec 2026)
- [x] Girlfriend/she/her by default, boyfriend/he/him only after the coming-out story; pregnancy stories name the girlfriend; neutral wording removed
- [x] Regression tests, full suite and publish

## Playable moments prototype (31 Dec 2026)
- [x] Switch on the front screen, off by default, remembered on the device; practice shot and save beside it
- [x] Play it / Let the text decide on finals, penalties, deciders, cup ties and late chances; shoot or square it; keeper dive version
- [x] One path for score, goals, assists and story; never in the Daily Challenge
- [x] 17 regression tests and a phone-sized check
- [x] 370 existing regression tests passed; all 17 prototype tests passed after correcting the timer-test flush
- [x] Published and checked the live phone view: off by default, practice shot resolves, switch remembers on
- [ ] Rob to decide: keep, change or drop. Known prototype limits: any risky choice on a big moment is played as a shot (or a dive), whatever its wording; a squared goal keeps the story's own text with a line added.

## Playable moments: pixel-scene rebuild (31 Dec 2026)
- [x] Timing bar replaced by a pixel-art match scene (`PitchScene.ts`): run on goal, penalty, two-on-one pass, goalkeeper version, celebrations
- [x] Rules unchanged (off by default, skip costs nothing, never in the Daily Challenge, counted once); 25 prototype tests pass
- [x] Phone check with pictures of the run-up and the goal celebration
- [x] Published and checked on the live site (build 202612311748): shot, penalty, pass and save all play as the pixel scene
- [ ] Rob to decide: keep, change or drop

## Presentation layer update (1 Jan 2027) - PREVIEW ONLY, not published
- [x] Multi-cup seasons: league cup final where one is played, Double/Treble/Quadruple in report, honours, legacy and share card
- [x] Dream letter: picked at creation, sealed, verdict letter at retirement; skipped for saves without one
- [x] Career journal tab in the scrapbook, and a button on the between-seasons screen
- [x] Sealed-envelope offers with personalised letters; wage and role talks inside; late-career homecoming offer as captain
- [x] Season report as a newspaper front page
- [x] Legacy card: archetype, breakthrough, peak, badges, club by club, what-if, four share card styles
- [x] Ballon d'Or countdown with real names; shirt-number heir story; farewell chapter
- [x] 26 new regression tests; phone-sized checks and screenshots
- [x] Full regression suite clean (443 tests)
- [ ] Rob to review the preview and decide on publishing

## Android layout fix (1 Jan 2027) - PREVIEW ONLY, not published
- [x] Top bar, money strip, league position and stat bars hold at 320-360px and with large text
- [x] Every main screen measured at 320-412px, normal and large text (scripts/layout-audit)
- [x] Regression tests for the layout rules
- [ ] Rob to confirm on the Android phone that reported it, then decide on publishing

## Pre-publish fixes (1 Jan 2027) - PREVIEW ONLY, not published
- [x] Renewal/stay offer always open (wage, years, role); sealed envelopes only for new clubs
- [x] Dream pick skippable ("No dream"); retirement shows no letter for a career without one
- [x] Treble at elite clubs tuned to about 2% of elite seasons, quadruple about 1 in 1,000 (scripts/treble-rate.ts)
- [x] Full regression suite clean: 448/448 tests, 42/42 files (full run 15:07 UTC)
- [x] Final browser audit: 44 screens × 10 phone-size/font combinations = 440 checks, 0 problems; screenshots at 360px normal/large text and 390px
- [ ] Rob to decide on publishing (likely after midnight UK)

## Better than live (1 Jan 2027, evening) - PREVIEW ONLY, not published
- [x] Animated envelopes and letters: offers, dream letter (sealed and reopened), Ballon d'Or winner; skippable, reduced-motion safe
- [x] Surprise me: every tap shows a new player and rolls new first-club offers; works without typing a name
- [x] Preview compared with the live site and the live code (scripts/live-compare.ts): pace, creation, offers, Daily, Start at your club, shop, live-made saves, standing rules
- [x] Creation by hand back to live's four taps (dream skippable from the third screen)
- [ ] Rob to decide on publishing (after midnight UK: a Daily played to the same decisions can score higher under the new cups)

Review fixes (1 Jan, preview only, not published): wage, role and length on the front of every sealed envelope; one newspaper a season with other pages as scrapbook cuttings; the main cup won only in a played final (`cupFinalStep`); Fan Love moving in-season; cold streak counting goals; two-footed players spared the weak-foot moment; real age in offer letters; stated results as the one source for score and table; the standing order charged yearly while he lives at home. Publish only when Rob says, after midnight UK.

Final pre-publish batch (1 Jan) is built in preview, not published: Fan Love counts ordinary games and Morale has to be earned, result chips show what really changed, one-parent and driving-age rules, hat-tricks named in reports and journal, improved terms as their own letter, club counter-offers, big and quick envelope openings with club seals and sound, career backup code and save warning, stricter Daily score check, specific summer training, no single-option choices.
- [ ] Rob to check on a real Android phone and a real iPhone (layout and save backup are only checked in a simulated phone here).
- [ ] Publish only when Rob says, after midnight UK.

Playtest fixes on top of the final batch (1 Jan, late; preview only, not published): honest Europe dream line, a new manager introduced once, sold team-mates stay gone, real games-left count, old journal entries repaired on load (scripts/consistency-scan.ts measures the first four).

## Less repetition in long careers (1 Jan evening, preview only)
- [x] Measured over 300 careers before changing anything (repeated cards 32.8%, repeated outcome text 12.7%).
- [x] 128 new situations across the most repeated cards (including keeper versions), varied award nights and treatment-room choices, four-season spacing and "last time" lines; regression tests.
- [x] Complete regression run: 529/529 tests, 47/47 files, finished 1 Jan 21:42 UTC.
- [x] 40 new cards for ages 28 and over written and dealt (Rob approved 1 Jan 22:33): `src/game/more/veteran.ts`, tests in `src/test/veteran-cards.test.ts`.
- [x] Complete regression run with the 40 cards in: 548/548 tests, 49/49 files passed in ONE complete run (16m59s), finished 1 Jan 23:26 UTC. Includes old-save loading, age gates, spacing, seeded order, manager handover and the newspaper-to-play-off transition. Nothing published.

## Envelope front tags (1 Jan 21:36, queued after repetition; preview only)
- [x] Applicable Club won't sell / Release clause met tags and positive transfer fees on envelope fronts, secondary to wage, role and years; renewal stays open and opened details are not duplicated.
- [x] Eight focused regression tests passed; 18 phone width/text checks passed (320/360/390px, normal/130/150%), screenshots captured; build OK.
- [x] Complete suite including the eight new tests: 537/537 tests, 48/48 files passed in one run (17m29s), finished 1 Jan 22:00 UTC. Nothing published.

## Home-page INP (2 Jan, preview only)
- [x] Confirmed real-visitor INP p75: 320ms on `/`, 66,406 collapsed readings, 26 Dec–2 Jan. Good threshold: 200ms.
- [x] Continue acknowledges its tap before opening the career; duplicate taps ignored and cancelled opening cannot navigate later.
- [x] Closed club picker no longer creates every club option while rendering the title. Real clubs and badges unchanged.
- [x] 84/84 affected tests passed across 7/7 files in one run (31.41s), including old saves, duplicate/cancelled opening, phone Back and club selection; build OK.
- [x] Slowed-browser checks (4× CPU) passed at 1280, 390 and 320px: nine choices/results, return to title, resume saved progress, cancelled opening, no horizontal clipping or page errors. Continue response: baseline 296ms → 32–40ms; return to title: measured 568ms before closed-list fix → 160–184ms after. These are local interaction checks, not new production p75 readings.
- [ ] Published INP improvement needs an explicitly approved publish and fresh visitor readings. Nothing published by this request.
