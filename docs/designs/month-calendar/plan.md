# Plan: month-calendar

Each step declares its file scope up front; stop and ask if more is needed.
Verification gate for every step: `bash scripts/validate.sh`.

## Step 1: Month math helpers

- **Scope:** `src/clock/monthCalendar.ts` (new), `src/clock/monthCalendar.test.ts` (new)
- **Do:** Pure functions, tested first:
  - `getMonthGrid(year, month): { date: Date; inMonth: boolean }[]` — whole
    Sunday-first weeks (35 or 42 cells) covering the month.
  - `addMonths(base: Date, delta: number): Date` — first of the month.
  - `isSameDay(a, b)`, `isSameWeek(a, b)` (Sunday-based).
  - `moveToWeekday(date: Date, day: WeekDay): Date` — the date in `date`'s
    week that falls on `day`.
- **Verify:** tests cover leap February, Dec→Jan year rollover, 5- and
  6-row months, week boundaries.

## Step 2: Panel and toggle components

- **Scope:** `src/clock/MonthCalendarPanel.tsx`, `src/clock/MonthCalendarToggle.tsx`
  (new) and their `.test.tsx` files; `src/theme.css` (add `--calendar-week-tint`
  to the dark block and the light block); `src/theme.test.ts` only if needed.
- **Do:** `MonthCalendarPanel` props: `isOpen`, `today: Date`,
  `selectedDate: Date`, `onOpen`, `onClose`. Fixed to the
  right edge, `id="calendar-panel"`, same vertical gap, translate-in animation,
  peek tab, 0.55 collapsed opacity with hover, close on outside press (ignoring
  `[aria-controls="calendar-panel"]`). Internal month offset (0 = current),
  reset to 0 whenever the panel opens. ▲ / ▼ buttons and "Back to this month".
  No wheel handler. Toggle mirrors `NotesToggle` (`aria-expanded`).
- **Verify:** tests for Locks 1, 2 and 4 plus select/close behavior.

## Step 3: Wire into DayPlanner

- **Scope:** `src/clock/DayPlanner.tsx`, `src/clock/DayPlanner.test.tsx`
- **Do:** State `isCalendarOpen`. Render the toggle in the top-left row after
  the notes/layout buttons and before the theme toggle, and the panel. Dates
  are view-only: `selectedDate` is the selected weekday's date in circular
  Week mode, otherwise today.
- **Verify:** tests for Lock 3 and the highlight in circular Week and linear Week.

## Step 4: Browser check and docs

- **Scope:** `docs/designs/month-calendar/progress.md`, `session-state.md` (new)
- **Do:** Check both themes, narrow window, panel open together with notes.
  Record results; mark anything unchecked as unverified.
- **Verify:** `scripts/validate.sh`.
