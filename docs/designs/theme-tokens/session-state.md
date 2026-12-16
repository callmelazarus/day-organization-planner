# Session State: theme-tokens

## Last updated

2026-12-15

## Where things stand

Token refactor committed (5395725). Light theme added on top, staged and uncommitted:
- `src/theme.css`: `:root[data-theme='light']` overrides every token (a test enforces full coverage).
- `src/clock/theme.ts`: saved choice (`circular-clock-mvp:theme`) wins, else follows the system; tracks live system changes until the user picks.
- `ThemeToggle` (🌙/☀️) is the last icon in the top-left row. `main.tsx` applies the theme before first paint.
- Dial/to-do/grid colors moved to tokens. Image export always renders dark (`resolveDialColorsForExport`).
`scripts/validate.sh` passes (457 tests). Browser check of the light look is pending.

## Next action

User checks both themes in the browser, then reviews the diff and commits.
Known gaps: no "back to system" option once the toggle is used; the timer bar, avatar art,
segment pastels and the export canvas are unthemed by design.
