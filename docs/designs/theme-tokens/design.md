# Design: theme-tokens

## Problem

Colors are hardcoded as hex/rgba strings inside ~20 components (about 66
distinct values), so the look can't be changed in one place and a light
theme isn't feasible. This is step one of a light theme and also makes the
UI cheaper to restyle (by people or AI).

## Solution shape

Pure, behavior-preserving refactor: **no visible change**.

- New `src/theme.css` (imported from `src/main.tsx`) defines named CSS
  custom properties on `:root` holding today's dark values.
- Components replace repeated hardcoded colors with `var(--token)` in their
  inline styles and local color constants.
- Tokens (dark values): `--surface #1a1a1a`, `--surface-inset #111`,
  `--border #3a3a3a`, `--accent #1f9e9e`, `--on-accent #e7fbf8`,
  `--text-muted #999`, `--text-dim #777`, `--text-soft #ccc`,
  `--text-on-surface #fff`, `--modal-bg #d9d9d9`, `--modal-text #1a1a1a`,
  `--btn-neutral-bg #9e9e9e`, `--scrim rgba(0,0,0,.5)`,
  `--scrim-strong rgba(0,0,0,.75)`, `--shadow-md`, `--shadow-lg`,
  plus linear-grid tokens (`--grid-line`, `--grid-line-soft`,
  `--grid-header-bg`, `--grid-weekend-bg`, `--grid-today-bg`).
- Only values that are an exact match become tokens; one-offs stay put.

## Approaches considered

- **A. CSS custom properties (chosen):** a light theme later is a second
  value set under `[data-theme="light"]` / `prefers-color-scheme`; switching
  needs no React re-render.
- **B. TS theme object + React context:** typed, but a theme switch
  re-renders everything and every component must read the context.
- **C. Light override stylesheet over inline colors:** cheapest now, most
  fragile.

## Non-goals

- The light theme itself and any theme toggle (next design).
- Segment pastel fills, avatar pixel art, dial SVG strokes, timer bar
  gradient, the export canvas colors (`exportSnapshot.ts`) — left as is.
- Todo-list button colors and one-off values (revisit with the light theme).

## Open questions

- How themes switch (system / manual toggle / both): decided in the light
  theme design, not here.
