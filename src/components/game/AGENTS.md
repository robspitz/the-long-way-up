# Game screens

- Rows that must not squash use `cells-N` (styles.css), big titles `FitWords` (`fit.tsx`), the top bar `useSqueeze`; `scripts/layout-audit/check.py` measures every screen at 320-412px and large text. Why: media queries cannot see a phone's font size.
