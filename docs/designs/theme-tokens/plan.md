# Plan: theme-tokens

Each step declares its file scope up front; stop and ask if more is needed.
Verification gate for every step: `bash scripts/validate.sh`.

## Step 1: Define tokens

- **Scope:** `src/theme.css` (new), `src/main.tsx`
- **Do:** Create `theme.css` with the tokens listed in `design.md`; import
  it in `main.tsx` before `index.css`.
- **Verify:** build passes; tokens present in the built CSS.

## Step 2: Swap hardcoded colors for tokens

- **Scope:** `src/clock/{AvatarPickerModal,ConfirmModal,CurrentTimeToggle,DayInfoBubbles,DayPlanner,LayoutToggle,ModeToggle,LockInModal,NotesToggle,NotesPanel,SegmentPopup,TaskListModal,WeekDaySelector,WeekTaskListModal,WeekLinearGrid}.tsx`
  and any of their `*.test.tsx` that assert colors.
- **Do:** Replace exact-match values with `var(--token)`; keep one-offs.
  Update tests only where they assert raw color strings.
- **Verify:** `scripts/validate.sh` passes.

## Step 3: Guard test and visual check

- **Scope:** `src/theme.test.ts` (new), `docs/designs/theme-tokens/progress.md`
- **Do:** Test that every `var(--x)` used in the swapped components is
  defined in `theme.css`, and that `theme.css` token values equal the
  original dark values. Check in a browser that nothing changed.
- **Verify:** `scripts/validate.sh`; browser check noted in `progress.md`.
