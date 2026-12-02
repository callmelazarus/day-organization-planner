# Design: week-linear-layout

## Problem

Week mode shows one weekday at a time on the circular Day/Night dials, so
the user can't see the whole week at a glance. They want a paper-planner
style view: seven side-by-side columns of time, 7am to midnight, with
planned segments blocked out. See `mockup.html` (approved direction).

## Solution shape

A second *layout* for Week mode, toggled by a new icon button placed to the
right of the notes button in the fixed top-left toolbar. Week mode only;
Day mode is unchanged and the button is hidden there.

- **Layout toggle** (`circular` | `linear`): local UI state in `DayPlanner`,
  not persisted. Page load = Week mode + circular dials (my call; flip to
  linear default later if preferred). Switching modes or layouts never
  touches stored segments.
- **Linear grid** replaces only the dials row (and the weekday selector) when
  on. Title/toolbar buttons/pomodoro above and the to-do list below are
  untouched.
  - 7 columns (Sun–Sat) plus a shared hour gutter; hours 7am–midnight.
  - Header per column: date number + weekday name; today highlighted.
    Dates are the current week's real dates (reuse `dayInfo`/`weekDays`).
    Sat and Sun headers use a softer grey (and a faint column tint) to
    mark the weekend; today's highlight takes precedence.
  - Each column header has a small right-justified **Clear** button that
    clears just that day (reuses the existing confirm modal and
    `week.clearDay(day)`).
  - Segments render as absolutely positioned blocks (top/height from
    start/end hour), using the segment's existing pastel fill/text color,
    label, and time range. Click a block → existing edit popup.
  - **Drag-to-create** in a column: pointer y → hour, snapped to 30 minutes,
    live preview block while dragging, then the existing create popup.
    Data goes through the same `week.addSegment(day, start, end, label)`.
  - Red current-time line on today's column only, following the existing
    current-time toggle.
- **Data/storage**: unchanged. Same per-weekday buckets, same `Segment`
  shape. Segments before 7am are not representable (same as dials).
- **Toolbar in linear layout**: "Download image" is hidden (no linear
  export). "View all tasks" keeps the week-grouped modal. The toolbar
  "Clear" (selected-day scoped) is hidden since each column has its own.
- **Implementation**: plain HTML/CSS grid (matches the mockup), new
  `WeekLinearGrid` component plus small pure helpers (y↔hour mapping,
  block geometry) with unit tests. The weekday-selector keyboard shortcuts
  are inactive in linear layout.

## Approaches considered

- **A. Single SVG grid**: reuses the SVG export pipeline, but only worth it
  if linear export mattered; text wrapping is poor.
- **B. HTML/CSS grid (chosen)**: best text handling, simplest buttons and
  drag math, matches the mockup. Costs: no linear export for now.
- **C. HTML grid + image-capture library**: adds a dependency with font and
  color quirks; export isn't a priority.

## Non-goals

- Exporting the linear layout as an image (button is hidden in linear).
- Linear layout in Day mode; persisting the layout choice; times outside
  7am–midnight; dragging/resizing existing blocks.

## Open questions

- Layout default on page load (currently: circular dials).
- Exact icon for the layout toggle (mockup uses a three-column glyph).
