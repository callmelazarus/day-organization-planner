# Behavior Locks: week-linear-layout

Invariants that must hold once this design is implemented. A behavior lock
is broken if any future change makes its proof condition false.

## Lock 1: The layout choice is never persisted and never touches stored data

- **Invariant:** A fresh page load is Week mode with the circular dials
  (not the linear grid). Toggling the layout, or switching Day/Week, never
  reads or writes any segment storage key.
- **Proof condition:** A test mounts the app and asserts the dials row is
  shown and the grid is not; another snapshots localStorage after mount,
  toggles layout and mode repeatedly, and asserts the contents are
  unchanged.
- **Test pointer:** `src/clock/DayPlanner.test.tsx` ("page load shows the
  dials, not the linear grid" and "toggling the layout and switching modes
  never changes stored data").

## Lock 2: Linear-grid actions only touch the target weekday's bucket

- **Invariant:** Creating (drag), editing, deleting, or clearing from the
  linear grid affects only the weekday of the column/header acted on, and
  never single-day storage (`circular-clock-mvp:segments`). Per-day Clear
  always asks for confirmation first.
- **Proof condition:** Tests perform each action on one weekday and assert
  other weekdays' keys and the single-day key are unchanged; the Clear test
  asserts cancel clears nothing.
- **Test pointer:** `src/clock/DayPlanner.test.tsx` ("dragging in a day's
  column creates a segment in only that weekday's storage", "editing and
  deleting a block route to that block's weekday", and "a day header's
  Clear asks for confirmation and clears only that day").

## Lock 3: Linear layout hides Download image and the toolbar Clear

- **Invariant:** While the linear layout is on, "Download image" and the
  toolbar "Clear" are not rendered ("View all tasks" is); the dials layout
  still shows all three, and the layout toggle is only offered in Week
  mode.
- **Proof condition:** A test toggles the layout and asserts those buttons
  disappear and reappear; another asserts the toggle is absent in Day mode.
- **Test pointer:** `src/clock/DayPlanner.test.tsx` ("toggling the layout
  swaps the dials and weekday selector for the grid and hides Download
  image and Clear" and "the layout toggle is shown in Week mode but not in
  Day mode").
