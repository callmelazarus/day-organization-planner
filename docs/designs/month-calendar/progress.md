# Progress: month-calendar

| Step | Status | Evidence |
|---|---|---|
| 1. Month math helpers | Done | `monthCalendar.test.ts` (9 tests) |
| 2. Panel and toggle | Done | `MonthCalendarPanel.test.tsx` (13 tests); Locks 1, 2, 4 |
| 3. Wire into DayPlanner | Done | `DayPlanner.test.tsx` "month calendar" block (5 tests); Lock 3 |
| 4. Browser check | **UNVERIFIED** | not yet looked at in a browser |

`scripts/validate.sh` passes (496 tests).

## Notes

- The notes panel closes on any press outside itself, so pressing the calendar
  button closes Notes (and vice versa). The two drawers can't be open together.
  Changing that would mean editing `NotesPanel.tsx`.
