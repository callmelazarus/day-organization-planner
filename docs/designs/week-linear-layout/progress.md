# Progress: week-linear-layout

Running log of completed work, newest entry on top.

## 2026-11-28 — Steps 1–5 implemented (inline, test-first); staged for review

- Step 1: `getWeekDates` in `weekDays.ts`; new `linearGrid.ts` (constants,
  `offsetToHour`, `computeDragRange`, `blockGeometry`).
- Step 2: `WeekLinearGrid` (HTML/CSS grid, drag-to-create, per-day Clear,
  today/weekend styling, current-time line, preview). Also handles
  `pointercancel` (discards the drag).
- Step 3: `LayoutToggle` icon button.
- Step 4: `DayPlanner` wiring (`isLinear`, per-day routing for
  create/edit/delete, per-day Clear confirm, hidden Download image/Clear,
  disabled arrow shortcuts in linear layout).
- Step 5: behavior locks written.
- Rulings: (a) `computeDragRange(anchorCell, currentBoundary)` — plan's
  examples assumed this and are met; (b) blocks render 2px shorter than
  their slot for a visual gap, so rendered heights are 42px per hour
  (tests assert this); (c) the "never changes stored data" test snapshots
  after mount, since todos/notes write their own keys on mount.
- Verification: `scripts/validate.sh` — **PASS** (type check, lint,
  full test suite, build).
- Manual browser check (Step 6): **UNVERIFIED** — not yet done.
