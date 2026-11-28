# Plan: week-linear-layout

> **For agentic workers:** use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans. Each step declares its
> file scope up front — do not touch files outside it; if one is needed,
> stop and output the `SCOPE QUESTION` from `CLAUDE.md`. Work test-first.
> Never commit without the user's go-ahead (stage and stop).

**Goal:** In Week mode, a toggle swaps the circular dials for a 7-column
linear calendar (7am–midnight) with drag-to-create, per-day Clear, real
dates, and weekend styling.

**Architecture:** Pure helpers for time↔pixel math and week dates, a
presentational `WeekLinearGrid` (HTML/CSS grid), a `LayoutToggle` button,
and wiring in `DayPlanner` that reuses the existing week storage,
create/edit popup, confirm modal, and current-time state.

**Tech Stack:** TypeScript, React, Vitest + Testing Library (existing).

**Spec:** `design.md` and `mockup.html` in this folder (the mockup is the
visual reference for sizes, colors, and behavior).

## Global Constraints

- Hour range is 7am → midnight (`7` … `24`); `HOUR_HEIGHT_PX = 44`.
- Layout state is **not persisted**; page load = Week mode + circular dials.
- Storage keys and the `Segment` shape are unchanged
  (`circular-clock-mvp:week:<day>`); no new storage.
- In linear layout, "Download image" and the toolbar "Clear" are hidden;
  "View all tasks" stays. Dials layout behavior is unchanged.
- Layout toggle renders only in Week mode. Teal accent `#1f9e9e`
  / text `#e7fbf8`; weekend header `#34373a`; today header `#1b3a3a`.
- Inline styles, matching the existing components (no new CSS files).

## Review Focus

- Existing dial segments at half hours (e.g. 8.5–9.5) render at the right
  offset/height in the grid (Step 2 test).
- A segment ending at 24 (midnight) and one starting at 7 render inside
  the grid without overflow (Step 2 test).
- Drag upward (end before start) and drag past the grid edges produce a
  valid, clamped, ≥1-hour range (Step 1 test).
- Click on a block opens edit, not create, and doesn't start a drag
  (Step 2 test).
- Toggling layout or switching Day↔Week never writes to storage (Step 5
  test).

## Step 1: Pure helpers — week dates and grid math

- **Scope:** `src/clock/weekDays.ts`, `src/clock/weekDays.test.ts`,
  `src/clock/linearGrid.ts` (new), `src/clock/linearGrid.test.ts` (new)
- **Do:**
  - `weekDays.ts`: add
    `getWeekDates(now: Date = new Date()): Record<WeekDay, Date>` — the
    Sunday-to-Saturday week containing `now`. Test: for Wed 2026-01-07,
    sunday is Jan 4 and saturday is Jan 10; across a month boundary
    (Wed 2026-02-25 → sunday Feb 22, saturday Feb 28); on a Sunday and on a
    Saturday `now` is the first/last day.
  - `linearGrid.ts` (new): export `LINEAR_START_HOUR = 7`,
    `LINEAR_END_HOUR = 24`, `HOUR_HEIGHT_PX = 44`, and
    - `hourToOffset(hour: number): number` — `(hour - 7) * 44`.
    - `offsetToHour(offsetY: number): number` — pixel offset within a
      column → hour, rounded to the nearest whole hour, clamped to 7–24.
    - `computeDragRange(anchorHour: number, currentHour: number): { startHour: number; endHour: number }`
      — drag between two whole-hour boundaries; always ≥1 hour
      (`startHour < endHour`), works for upward drags, clamped to 7–24.
      Anchor is the **hour cell** pressed (floor of the pointer), so a
      plain click gives the 1-hour cell under the pointer.
    - `blockGeometry(segment: Pick<Segment,'startHour'|'endHour'>): { top: number; height: number }`
      — pixels from the grid top; segments are clipped to 7–24.
  - Tests: `offsetToHour(0)=7`, `(44)=8`, `(66)=9` (round), clamps at both
    ends; `computeDragRange(9,9)` → 9–10, `(9,12)` → 9–12, `(12,9)` → 9–13,
    `(23,24)` → 23–24; `blockGeometry` for 8.5–9.5 → top 66, height 44;
    for 23–24 → top 704, height 44; for a segment starting before 7 is
    clipped to top 0.
- **Verify:** `npx vitest run src/clock/weekDays.test.ts src/clock/linearGrid.test.ts`

## Step 2: `WeekLinearGrid` component

- **Scope:** `src/clock/WeekLinearGrid.tsx` (new),
  `src/clock/WeekLinearGrid.test.tsx` (new)
- **Interfaces:**
  - Consumes: `WEEKDAYS`, `WEEKDAY_LABELS`, `WEEKDAY_FULL_LABELS`
    (`weekDays.ts`), `Segment` (`types.ts`), `formatHourRangeLabel`
    (`hourLabel.ts`), helpers from Step 1.
  - Produces:
    ```ts
    interface WeekLinearGridProps {
      segmentsByDay: Record<WeekDay, Segment[]>;
      weekDates: Record<WeekDay, Date>;
      todayDay: WeekDay;
      currentHour: number | null;
      pendingRange: { day: WeekDay; startHour: number; endHour: number } | null;
      onCreateSegment: (day: WeekDay, startHour: number, endHour: number,
                        anchor: { x: number; y: number }) => void;
      onSegmentClick: (day: WeekDay, segment: Segment,
                       event: MouseEvent<HTMLElement>) => void;
      onClearDay: (day: WeekDay) => void;
    }
    export function WeekLinearGrid(props: WeekLinearGridProps): ReactElement;
    ```
- **Do:** Build the grid per `mockup.html`: hour gutter (labels `7am` …
  `11pm`), a header per day (date number from `weekDates`, short weekday
  name, right-justified `Clear` button with
  `aria-label="Clear <Full day>'s tasks"`), columns with hour/half-hour
  lines, blocks (segment fill/textColor, label, time range via
  `formatHourRangeLabel`, rendered as `<button>` with `aria-label` = the
  label so existing test queries work), drag preview (live while dragging
  and for `pendingRange`), today header/column highlight, weekend
  (sunday/saturday) header/column styling (today wins), current-time line
  on today's column only when `currentHour` is non-null and within 7–24.
  Drag uses pointer events with pointer capture on the column; pointerdown
  on a block does not start a drag (it calls `onSegmentClick`). On
  pointerup call `onCreateSegment` with the `computeDragRange` result and
  `{x: clientX, y: clientY}`. Wrapper scrolls horizontally
  (`overflowX: auto`) with the grid `minWidth: 980`. Root has
  `data-testid="week-linear-grid"`; columns `data-testid="day-column-<day>"`.
- **Tests (jsdom; mock `getBoundingClientRect` to `top: 0`):**
  - renders 7 headers with the dates passed in (e.g. "4" … "10") and the
    "Sun"…"Sat" names; today's header has `aria-current="date"`.
  - renders a block per segment in the right column, positioned with
    `top`/`height` from `blockGeometry` (incl. an 8.5–9.5 half-hour block
    and a 23–24 block).
  - clicking a block calls `onSegmentClick(day, segment, …)` and does not
    call `onCreateSegment`.
  - pointerdown → pointermove → pointerup in Tuesday's column from y=88 to
    y=176 calls `onCreateSegment('tuesday', 9, 11, {x, y})`; dragging
    upward (176→88) gives the same range; a plain click at y=100 gives 9–10.
  - clicking a header Clear button calls `onClearDay('<day>')` for that day
    only.
  - current-time line appears only in today's column, and not when
    `currentHour` is null.
  - weekend headers differ in background from weekday headers; today's
    header keeps the today color even when today is a weekend day.
- **Verify:** `npx vitest run src/clock/WeekLinearGrid.test.tsx`

## Step 3: `LayoutToggle` button

- **Scope:** `src/clock/LayoutToggle.tsx` (new),
  `src/clock/LayoutToggle.test.tsx` (new)
- **Interfaces:** Produces
  `LayoutToggle({ isLinear, onToggle }: { isLinear: boolean; onToggle: () => void }): ReactElement`
- **Do:** Same size/shape language as `NotesToggle`/`CurrentTimeToggle`
  (48×48 round, `#1f9e9e`). `aria-pressed={isLinear}`,
  `aria-label="Toggle linear week layout"`,
  `title="Switch between the circular dials and the linear calendar layout"`,
  three-column glyph (inline SVG from `mockup.html`). Dimmed (`opacity
  0.75`) when off, like `CurrentTimeToggle`.
- **Tests:** renders as a button with `aria-pressed` reflecting `isLinear`;
  click calls `onToggle` once.
- **Verify:** `npx vitest run src/clock/LayoutToggle.test.tsx`

## Step 4: Wire into `DayPlanner`

- **Scope:** `src/clock/DayPlanner.tsx`, `src/clock/DayPlanner.test.tsx`
- **Do:**
  - Add `const [isLinear, setIsLinear] = useState(false)` and
    `const isLinearWeek = mode === 'week' && isLinear`.
  - Toolbar: render `<LayoutToggle>` right after `<NotesToggle>` only when
    `mode === 'week'`.
  - Week mode + linear: render `<WeekLinearGrid>` in place of the
    `WeekDaySelector` **and** the dials row; keep the crossfade wrapper.
    `weekDates` from `getWeekDates(now)`; `todayDay` from
    `getTodayWeekday(now)`; `currentHour` as for the dials.
  - Day routing: add `day: WeekDay` to `PendingCreate`/`PendingEdit` (set
    from the grid callbacks; for dial interactions set it to
    `selectedDay`). `addActiveSegment`/`updateActiveSegment`/
    `deleteActiveSegment` use the pending item's `day` in week mode. The
    grid's `pendingRange` is `{day, startHour, endHour}` from
    `pendingCreate`.
  - Per-day Clear: new state `clearTargetDay: WeekDay | null`. Header Clear
    sets it and opens the existing `ConfirmModal` with message
    `Clear <Full day>'s tasks?`; confirm calls `week.clearDay(clearTargetDay)`.
    The existing toolbar Clear/`clearActiveSegments` path is unchanged for
    the dials layout.
  - Hide "Download image" and the toolbar "Clear" when `isLinearWeek`;
    don't render the hidden export dials when `isLinearWeek`; arrow-key
    day navigation and the tip's "← / →" text only apply when
    `mode === 'week' && !isLinear`.
- **Tests (extend `DayPlanner.test.tsx`; week mode is the default, fake
  timers + Monday 2026-01-05 as in existing tests):**
  - the layout toggle is shown in Week mode and not in Day mode.
  - page load shows the dials (`data-testid="dials-row"`), no
    `week-linear-grid`.
  - clicking the toggle shows the grid, hides the dials row and the
    weekday selector, hides "Download image" and the toolbar "Clear", and
    keeps "View all tasks"; clicking again restores them.
  - a segment saved in `circular-clock-mvp:week:tuesday` appears in
    Tuesday's column; dragging in Wednesday's column and saving a label
    writes only `circular-clock-mvp:week:wednesday` (not
    `…:segments`, not other days).
  - clicking a block edits that day's segment (update + delete route to
    that day's bucket, `…:segments` stays null).
  - header Clear shows `Clear Tuesday's tasks?`; confirming clears only
    Tuesday; cancelling clears nothing.
  - toggling the layout and switching Day↔Week never changes
    localStorage contents.
  - Ctrl/⌘+Shift+←/→ does nothing visible in linear layout (selected day
    state untouched after returning to dials).
- **Verify:** `npx vitest run src/clock/DayPlanner.test.tsx`

## Step 5: Behavior locks and docs

- **Scope:** `docs/designs/week-linear-layout/behavior-locks.md`,
  `docs/designs/week-linear-layout/progress.md`,
  `docs/designs/week-linear-layout/session-state.md`
- **Do:** Fill `behavior-locks.md` in the existing format with:
  (1) layout choice never reads/writes storage and a fresh load is Week +
  dials; (2) linear drag/edit/clear only touches the target weekday's
  bucket; (3) in linear layout Download image and toolbar Clear are not
  rendered (dials layout still has them). Each with a proof condition and
  a test pointer to the Step 4 tests. Update `progress.md` and
  `session-state.md`.
- **Verify:** every test pointer names an existing test title
  (`grep` each title in `src/clock/*.test.tsx`).

## Step 6: Full validation and manual check

- **Scope:** `docs/designs/week-linear-layout/progress.md` (notes only)
- **Do:** Run the full gate. Then check in the browser (`run` skill):
  toggle on/off in Week mode; drag a block in two different days and a
  half-hour-bearing existing segment; per-day Clear + confirm; weekend
  shading; today highlight and current-time line; layout icon absent in
  Day mode; narrow viewport scrolls horizontally; to-do list and pomodoro
  unchanged. Stage the changes and stop for the user's review.
- **Verify:** `bash scripts/validate.sh` passes in full (show output);
  manual check notes recorded in `progress.md`.
