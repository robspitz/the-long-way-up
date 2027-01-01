# Game screens

- Rows that must not squash use `cells-N` (styles.css), big titles `FitWords` (`fit.tsx`), the top bar `useSqueeze`; `scripts/layout-audit/check.py` measures every screen at 320-412px and large text. Why: media queries cannot see a phone's font size.
- An opening animation in front of an action goes through `useOpening` in `motion.ts`. Why: one place makes it skippable by a second tap, instant under reduced motion and in tests, and short.
- "Surprise me" rolls one seed in `Create`, fills the player from it (`surpriseFill`) and hands it to `onDone` as the career's dice. Why: each tap changes the first offers, and a seed code still wins.
