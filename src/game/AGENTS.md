# src/game

- Finished careers are kept as small entries in their own local storage key through `src/game/hall.ts` (`hallEntry`, `addToHall`), separate from the save slots. Why: a new career never wipes the Hall of Fame.
- Loyalty rewards (`loyalty.ts`), origins (`prologue.ts`) and offers added on top of a summer's ordinary ones (early renewals, rival bids) throw no dice from the career's stream; extra offers use their own generator. Why: existing seeds and balance stay as they were.
- "Is this club a rival" is `isRivalClub` in `core.ts`; forced moves filter on it. Why: one rule for who can never be sold where.
- Cup draws and the giant-killing run are cards in `src/game/cups.ts`, dealt by `insertFollow` and never carried into another season. Why: a cup run belongs to its season.
- Squad-role talks on an offer live in `src/game/roletalk.ts` (`roleChance`, `negotiateRole`, `answerCounter`); a counter waits on the offer until answered. Why: the odds on screen and the dice use one formula.
- Words for his partner come from `src/game/partner.ts` (`{gf}`, `{pshe}`, `{pher}`, `{phers}`, `{pwoman}`): girlfriend/wife by default, boyfriend/husband once a coming-out flag is set (`isGay`). Stories never write "partner" or "they" for that person; pregnancy cards gate on `!isGay`. Why: one place decides the wording.
- A derby with a name of its own is a row in `NAMED_DERBIES` in `abroad.ts`; `namedDerby` in `core.ts` gives the derby cards their title and scene, and a Full season never leaves that game out. Why: a famous derby is data, not a new story.
- Playable moments (prototype) are decided in `src/game/playable.ts` (`playableChoice`, `shotSpec`, `judge`) and enter a career only as the optional last argument of `choose`, which still throws the dice; the switch is a device setting under its own key, not a saved field. Why: played and skipped moments share one path for score and stats, seeds stay aligned, and the Daily Challenge cannot be played by hand.
