# Behavior Locks: month-calendar

## Lock 1: Months change only through the arrow buttons

- **Invariant:** The visible months change only via the ▲ / ▼ buttons and the
  "Back to this month" link. Scrolling or wheel events never change them.
- **Proof condition:** A wheel event on the drawer leaves the months unchanged.
- **Test pointer:** `src/clock/MonthCalendarPanel.test.tsx`

## Lock 2: Opens centered on the current month

- **Invariant:** Every time the drawer opens, the middle month is the current
  month, with the previous month above and the next below.
- **Proof condition:** After scrolling and closing, reopening shows the
  current month in the middle.
- **Test pointer:** `src/clock/MonthCalendarPanel.test.tsx`

## Lock 3: The calendar never changes stored plans

- **Invariant:** Using the calendar changes no localStorage plan data.
- **Proof condition:** Opening and scrolling leaves the
  `circular-clock-mvp:*` plan keys unchanged.
- **Test pointer:** `src/clock/DayPlanner.test.tsx`

## Lock 4: Collapsed tab never fully blocks the page

- **Invariant:** The closed peek tab is semi-transparent (opacity < 1) until
  hovered, matching the notes tab.
- **Proof condition:** Computed opacity is between 0 and 1 while closed.
- **Test pointer:** `src/clock/MonthCalendarPanel.test.tsx`
