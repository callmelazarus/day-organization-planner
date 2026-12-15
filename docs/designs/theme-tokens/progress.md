# Progress: theme-tokens

Running log of completed work, newest entry on top.

## 2026-12-14 — Steps 1–3 implemented on branch `theme-tokens`

- `src/theme.css` defines the tokens (dark values) and is imported in
  `main.tsx`; 15 components now use `var(--token)` for the tokenized colors.
- `src/theme.test.ts` guards token values, that every used `var(--x)` is
  defined, and that swapped files no longer hardcode the tokenized colors.
- `WeekLinearGrid` headers gained a `data-tone` attribute because jsdom
  drops `var()` values from inline styles; its test asserts on that.
- Left alone on purpose: `TodoList`, dial SVG strokes, segment pastels,
  avatar art, timer bar, export canvas, one-off values.
- Verification: `scripts/validate.sh` — **PASS** (447 tests, build ok).
- Visual check in a browser (should look identical to before):
  **UNVERIFIED**.
