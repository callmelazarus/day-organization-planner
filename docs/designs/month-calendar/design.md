# Design: month-calendar

## Problem

The planner shows the current week but gives no sense of the surrounding
month. The user wants to see the current, previous and next month at a glance
and move through months easily.

## Solution shape

A **right-side drawer**, the mirror image of the Notes panel (`mockup.html`,
option D, was chosen from four options).

- **Toggle button:** a 📅 round icon in the top-left button row, after the
  notes and layout buttons and before the theme toggle.
  `aria-controls="calendar-panel"`.
- **Peek tab:** while closed, a narrow tab on the right edge, semi-transparent
  (same 0.55 opacity and hover-to-opaque behavior as the notes tab). Clicking
  it opens the drawer.
- **Drawer contents:** three month grids stacked vertically (previous, current,
  next). On open the **current month is in the middle**. A ▲ button at the top
  and a ▼ button at the bottom of the drawer move the three-month window one
  month earlier / later. A "Back to this month" link appears whenever the
  window is not centered on the current month. **Scrolling is by those two
  buttons only** — the mouse wheel does not change months.
- **Grids:** Sunday-first weeks. Today has an outline. The selected date is
  filled. The rest of the selected date's week is tinted. Days from adjacent
  months that fill the first/last row are dimmed.
- **Closing:** toggle button, the ✕ in the drawer, the peek tab, or a press
  outside the drawer (same rule as Notes). Reopening resets to the current
  month in the middle.
- **View-only dates:** the dates are not clickable. Today is outlined; in
  circular Week mode the selected weekday's date is filled and its week is
  tinted (it follows the weekday buttons and arrow keys); in linear Week and
  Day mode the highlight stays on today. Weeks are recurring weekday templates,
  so the calendar never selects or creates plans.
- **Theming:** only existing theme tokens plus one new token for the week
  tint (`--calendar-week-tint`, dark and light values).

## Approaches considered

- **A. Left drawer** — collides with the notes panel; both can't be open.
- **B. Month strip under the buttons** — always visible, but pushes the dials
  down ~170px and doesn't fit phones.
- **C. Popover with one month** — smallest, but never shows three months.
- **D. Right drawer (chosen)** — shows all three months, costs no page space
  when closed, follows the notes pattern, and leaves left/right for the two
  panels.

## Non-goals

- Clickable dates, per-date plans or storage changes. Weeks stay recurring templates.
- Task-indicator dots on dates (the mockup's dots were fake data).
- Mouse-wheel / touch-scroll month navigation.
- A keyboard shortcut, month/year jump pickers, or week-number columns.

## Open questions

None.
