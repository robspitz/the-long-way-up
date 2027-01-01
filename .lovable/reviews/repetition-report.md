# Less repetition in long careers — preview only

Nothing published. This follows the five continuity fixes in preview `817a971`: that batch's complete run passed 518/518 tests in 46/46 files.

## Before (measured before changes)

300 full smart-bot careers, seeds 1–300, one in five North West. 7,669 seasons, 63,877 cards/outcomes, 213 cards per career.

- Repeated card IDs: **32.8%**.
- Repeated outcome words: **12.7%** (numbers normalised, so a changing date or wage is not freshness).
- Same title and body: **5.0%**.
- Same card/choice/result combination: **22.6%**.
- Same card less than four seasons apart: **10.6%**.

The measured baseline is close to Rob's approximate 34% for cards; the outcome-text baseline in this bot batch is 12.7%, not 17%.

## Thirty most repeated cards

Sorted by excess showings within a career, summed across the 300 careers. Average is per career that saw the card at least once.

| Card | Repeated showings | Average showings | Most in one career |
|---|---:|---:|---:|
| 1. contract_year | 1665 | 6.5 | 11 |
| 2. jan_quiet_settled | 1172 | 4.9 | 7 |
| 3. jan_mate_sold | 1164 | 4.9 | 6 |
| 4. jan_new_face | 1159 | 4.9 | 7 |
| 5. jan_rumour_rival | 1151 | 4.8 | 6 |
| 6. euro_ko_second | 804 | 4.4 | 13 |
| 7. final_day | 752 | 3.5 | 8 |
| 8. injury | 485 | 2.7 | 8 |
| 9. new_shirt | 435 | 2.5 | 6 |
| 10. slump_dropped | 325 | 2.3 | 7 |
| 11. derby | 325 | 2.3 | 10 |
| 12. euro_night_last | 317 | 2.4 | 7 |
| 13. new_gaffer | 310 | 2.2 | 6 |
| 14. euro_night_home | 297 | 2.4 | 6 |
| 15. euro_night_away | 286 | 2.4 | 6 |
| 16. po_semi | 281 | 2.2 | 10 |
| 17. new_shirt_b | 278 | 2.1 | 5 |
| 18. ballon | 267 | 7.7 | 16 |
| 19. bm_decider_1 | 264 | 2.1 | 6 |
| 20. bm_decider_2 | 264 | 2.1 | 6 |
| 21. bm_decider_3 | 264 | 2.1 | 6 |
| 22. new_shirt_c | 261 | 1.9 | 4 |
| 23. slump_sack | 260 | 2.1 | 6 |
| 24. bm_playoff_1 | 162 | 1.8 | 8 |
| 25. bm_playoff_2 | 162 | 1.8 | 8 |
| 26. bm_playoff_3 | 162 | 1.8 | 8 |
| 27. bm_derby_1 | 158 | 1.7 | 4 |
| 28. bm_derby_2 | 158 | 1.7 | 4 |
| 29. bm_derby_3 | 158 | 1.7 | 4 |
| 30. m_pitch_invader | 157 | 1.5 | 2 |

## Rewritten

All thirty have other situations now: **128 registered alternate situations**, plus more treatment-room and Ballon d'Or situations. The named priorities included `euro_q`, outside the measured top thirty.

- Contract years: first proper terms, a veteran per-game deal, buy-out clause, silence about the retained list, translated terms, two players competing for one renewal budget, a mortgage, a kit-order clue.
- January: advice to the chairman, boot sponsor, deadline television, settled family, giant-club rotation; an older teacher, a young successor, an old friend, an appearance-clause loanee; vacant armband, lost room-mate, a move to a rival, a youngster's loan; a dentist photograph, rival-manager admiration, a parent hearing the rumour, a real rejected bid.
- Europe: ferries and missing kit, the town's qualifier, part-timers; familiar coach, mascot, broken lights; empty away ground, family trip, friendly supporters; settled table, pitch inspection, delayed kick-off; second legs protecting a lead, penalties, a giant in a small ground, a youthful favourite's side.
- Last day: a farewell, new kit launch, retiring referee, a child's half-time game.
- Derby: young debutant, ticket requests, an outsider learning what it means.
- Play-off semi: away after a goalless first leg, protecting a two-goal lead, turning round a one-goal defeat. The on-night and aggregate scores match each version.
- First games: wage in the paper, older player in a young squad, wrong printed name, replacing a favourite, local-language interview, late coach, old youth coach, thirty travelling fans.
- Dropped / sacking / new manager: publicly named, an academy lad gets the shirt, honest appraisal; goodbye, individual interviews, senior players consulted; scales, a positional experiment, a confidential names question.
- Three-act derby, decider, play-off final: three new situations per act for outfield players, three keeper-only situations per act; live score and clock still carry forward.
- Pitch visitor: dog, proposal, mascot through the wrong door.
- Injuries: injection, medical opinions, how to use the weeks, helping a young injured player.
- Ballon d'Or: different choices on later visits, not the same two seats every time.

## Spacing and memory

Ordinary cards are held back for four seasons; unseen cards come first. Forced occasions still happen when they must: finals, derbies, real contract expiry, a results collapse, or a role change leaving a small pool. Cards keep their IDs so the existing rules work.

A version is never dealt again while a suitable version is unseen. After that, the least-used and longest-ago version is selected deterministically, without another random roll.

Memory comes from a completed choice, not a card merely dealt. Examples: “Your second final. You lost the first one.” and “Your third contract year. The last was at Chester in 2031.” Won/lost is only said where the real match/trophy result supports it. Older saves do not invent a result; they begin collecting these memories from the next completed card.

## After: same 300 seeds

7,697 seasons, 63,885 cards/outcomes, 213 per career.

| Measure | Before | After | Target |
|---|---:|---:|---:|
| Repeated situation/version | 32.8% | **13.9%** | <20% |
| Repeated outcome words | 12.7% | **5.4%** | <8% |
| Same title/body | 5.0% | 2.6% | — |
| Same card/choice/result | 22.6% | 8.7% | — |
| Same situation inside four seasons | 10.6% | 0.7% | Forced occasions only |

**Measurement distinction:** after the rewrite, “card” means its situation/version, not just its internal slot ID. Slot IDs deliberately stay the same. Counting IDs alone is **32.6%** after (32.8% before), not under 20%. Players meet different situations in those slots, not renamed duplicates. Repeated outcome words are 5.4% independently of that distinction.

| Age | Repeated cards before | Repeated situations after |
|---|---:|---:|
| 16–21 | 4.0% | 0.2% |
| 22–27 | 22.7% | 3.2% |
| 28–32 | 41.9% | 17.2% |
| 33+ | 55.8% | 30.1% |

The oldest careers still repeat most. New-card writing is held at five examples for Rob's OK.

## Evidence / still open

| Item | Evidence | Still open |
|---|---|---|
| Rewrites | All 128 registered versions reached in 150 careers; zero unfilled tokens | Real-player writing judgement |
| Five earlier continuity fixes | 300 careers / 7,697 seasons: zero false Europe lines, duplicate manager arrivals, departed players returning, wrong games-left lines | None found |
| Spacing / memory / saves | New tests include exact counts and an old-save fixture played to retirement | Real Safari/device save-loss check separate |
| Narrow phone layout | 650 screen/size checks across every main screen at 320–412px, including 130–150% text: zero problems | Real Android/iPhone still needed |
| Full suite | Final complete run result in closing reply | — |
| Forty new cards | Five full examples below, not in the game yet | Rob's OK before the other 35 are written |
| Live | Published `60123df`, build `202612312252`, unchanged | Publish only when Rob approves |

### Caveats

The score scanner still flags pre-existing cup-strip cases for `cup_giant`, `fa_qualifier`, `cup_banana`; the same cases occur on `817a971`. No newly written version was flagged. Remaining wording-scan findings concern other people's parents, grammatical fragments and general country-season descriptions, not new-version contradictions.

The game is seeded the same for everyone on a given build. This release changes gameplay, not the Daily score formula, so preview and live runs can diverge: do not release partway through a Daily day.

## Five example new cards in full



## 1. The Graph
*Match-week story. Age 30 and over, a regular starter.*

The club has a new sports scientist. He is twenty-six, he has a laptop with a sticker on it, and he would like five minutes. He turns the screen round. It is a graph of your top speed, every match, for four seasons. It is not a flat line. He has put a dotted line on the end of it, going where the rest is going, and it reaches the bottom of the page in about eighteen months. He says he thought you would want to know. He is not sure, now, that he was right.

1. **Ask him what slows the line down.**
   *Comes off:* Sleep, mostly. And not playing head tennis for an hour after training, which he has also got a graph of. You do what the laptop says for two months, feeling like a man on a diet, and the dotted line bends. He prints it out and puts it on the canteen wall. Somebody draws a moustache on it. (Fitness +6, Manager Trust +4, Morale −2)
   *Doesn't:* Sleep, mostly. You do what the laptop says for a fortnight and then there is a christening, a birthday and a night match, in that order. The line carries on. He is very nice about it, and that is the part you mind. (Confidence −5, Fitness −2)
2. **Tell him you stopped being quick at twenty-eight, and got good instead.**
   It is true, and you show him: the next Saturday you do not sprint once and are never out of position. He watches the whole game with the laptop shut. On Monday there is a new graph, of where you are standing when the ball arrives, and the line on that one goes up. (Confidence +7, Form +5, a little wiser)
3. **Race him. Car park, forty yards, now.**
   *Comes off:* He ran for his county and it is closer than it should be. You win by the length of a wing mirror, in front of the kit man, the physio and a delivery driver. The graph is not mentioned again. Your hamstring mentions it for a week. (Morale +8, Fan Love +3, Fitness −3)
   *Doesn't:* He ran for his county. You did not know that. Everybody else did, and that is why they had all come outside. (Morale −3, Confidence −4, Media +3)

---

## 2. Table For Sixteen
*A night off. Age 28 and over.*

It is fifteen years since your youth team, give or take, and somebody has got everybody into one room above a pub. Sixteen of you. One is a plumber, two are in logistics, which nobody can define, one sells conservatories and has brought a brochure. The centre-half everybody said would play for his country drives a taxi and is the happiest man in the room. You are the only one still playing. You notice that they have all decided, separately, not to ask you about it.

1. **Tell them what it is really like. They have earned the truth.**
   You tell them about the ice baths, the hotels and the Sunday you cried in a car park over a hamstring. There is a silence. Then the taxi driver says it sounds dreadful and he would swap with you tomorrow, and the whole table roars. It is the first time you have said any of it out loud. (Morale +9, a little wiser)
2. **Ask about them instead. All night.**
   You learn what logistics is. You learn the price of a conservatory. You learn that the winger who was quicker than you has three children and coaches the under-nines, and has named a drill after you, which is the one where nobody passes. You pay for nothing; they will not let you. (Morale +7, Fan Love +3)
3. **Put your card behind the bar and leave early. Training in the morning.**
   *Comes off:* You are home by ten. At eleven they send a photograph of the bill and another of all sixteen of them holding it up. You play well on the Saturday and the taxi driver is in the away end with a flag. (Form +5, Fitness +2, costs a night's bar bill)
   *Doesn't:* You are home by ten and awake until two, thinking about the conservatory man, who seemed fine. You play on Saturday like somebody who left a party early. (Form −4, Morale −3, costs a night's bar bill)

---

## 3. Your Seat
*Away day. Age 29 and over, at least three seasons at the club.*

You have sat in the same seat on the team coach since you arrived: fourth row, left, by the window, table. Nobody gave it to you. You just sat there until it was yours. This morning there is a boy in it. He is eighteen, he signed on Thursday, and he has his headphones on and his eyes shut. The whole coach has gone quiet. {mate} is filming. The driver is watching in his mirror and has not started the engine.

1. **Sit somewhere else. It is a seat.**
   You take the one behind him. The coach breathes out, slightly disappointed. Two hours up the motorway he wakes up, looks round, sees who is behind him, and works it out in stages, like a man watching his own car being towed. He has moved by the services. You tell him to stay where he is. He does not stay where he is. (Manager Trust +5, Morale +4, a bit more of a legend)
2. **Tap him on the shoulder. Explain how coaches work.**
   *Comes off:* You explain it kindly and he is out of the seat before you have finished, apologising to you, the table and the window. Then you make him sit opposite and deal him into the card school. By the return journey he has lost eleven pounds and has a nickname, and he is delighted with both. (Morale +6, Manager Trust +3)
   *Doesn't:* You explain it kindly. He says, with his eyes still shut, that he did not see a name on it. He is not wrong. The coach makes the noise a crowd makes for a nutmeg, and {mate} has all of it on film. (Confidence −5, Media +4, Fan Love +2)
3. **Sit next to him. Say nothing for a hundred and forty miles.**
   He wakes up near the first junction and does not move again until the ground. It is the longest journey of his life and nobody helps him. At the other end you pick his bag up as well as your own and tell him fourth row is fine, but the window is yours. He has been early for everything ever since. (Morale +7, Manager Trust +4, Fan Love +2)

---

## 4. Life After
*A meeting. Age 28 and over.*

A man from the players' union has come to give a talk called 'Life After Football'. It is in the canteen at two. Attendance is voluntary, so there are seven of you, and the other six are all under twenty-two and have been sent by {mgr} as a punishment. The man has slides. The first slide says that the average career ends at thirty-five and the average player is surprised. He looks round the room and stops, without meaning to, at you.

1. **Take the leaflet. Sign up for something.**
   There is a course, two evenings a week, in a room above a bank. You pick the one with the least football in it. It is the first time since school that you have been the worst in a class, and you find you do not mind. You finish it. The certificate goes in a drawer, where it sits like a spare key. (Morale +4, a bit more of a legend, a little wiser)
2. **Ask him what he did, when it ended.**
   He played four hundred games in the lower divisions and then sold photocopiers for six years, badly. He tells you this with the slides off. He says nobody warns you that the phone stops, and that it is the quiet you have to plan for, not the money. The six youngsters have stopped looking at their own phones. It is the best talk anybody has given in that canteen. (Morale +6, Confidence +3, a little wiser)
3. **Stand up and tell the six why they should be listening.**
   *Comes off:* You say you sat where they are sitting and laughed, and that you would like those years back to do it properly. Two of them take the leaflet. {mgr}, who had come to check on his punishment, stays by the door until you have finished and does not say a word. (Manager Trust +8, a bit more of a legend)
   *Doesn't:* You say you sat where they are sitting. One of them asks, very politely, what year that was. He honestly wants to know. The man from the union changes the slide. (Confidence −4, Morale −2)

---

## 5. Sitting In The Studio
*A night off. Age 30 and over, well enough known to be asked.*

You are not playing tonight, so the television has asked you in. A chair, a desk with a mug on it, and a presenter with very good teeth. The other guest retired ten years ago and has been angry ever since. The match is one you have no stake in. At half-time the presenter turns to you, and the angry man says, before you can open your mouth, that players today would not have lasted five minutes in his day.

1. **Say what you actually saw in the first half.**
   *Comes off:* You forget the cameras and explain, with the pen and the screen, why the left-back keeps being caught: three steps, every time, the wrong way. It happens again four minutes into the second half, just as you drew it. The angry man says nothing for the rest of the evening. The producer would like your number. (Media +9, Fan Love +4, Confidence +5)
   *Doesn't:* You explain why the left-back keeps being caught. He plays the second half as if he had been listening, and is man of the match. The angry man has the clip ready before the credits. (Media −3, Confidence −4)
2. **Agree with him. Completely. About everything.**
   You tell him he is right: you would not have lasted five minutes, the pitches were worse, the tackles were real and the pies were better. He has nothing to push against and is lost by the hour. Before the end he is defending the modern game on his own, against you. (Media +6, Morale +6)
3. **Say as little as you can and go home.**
   Four sentences, all of them true, none of them interesting. Nobody clips any of it. {agent} says it was a missed opportunity; {mgr}, who watched every second with his arms folded, says on Monday that it was the first sensible thing he has seen on that programme. (Manager Trust +6, Media −2)
