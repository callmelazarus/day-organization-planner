import { describe, expect, test } from 'vitest';
import { addMonths, getMonthGrid, isSameDay, isSameWeek, moveToWeekday } from './monthCalendar';

describe('getMonthGrid', () => {
  test('covers whole Sunday-first weeks and flags days outside the month', () => {
    // December 2026 starts on a Tuesday and ends on a Thursday.
    const grid = getMonthGrid(2026, 11);
    expect(grid).toHaveLength(35);
    expect(grid[0].date).toEqual(new Date(2026, 10, 29)); // Sun Nov 29
    expect(grid[0].inMonth).toBe(false);
    expect(grid[2].date).toEqual(new Date(2026, 11, 1));
    expect(grid[2].inMonth).toBe(true);
    expect(grid[34].date).toEqual(new Date(2027, 0, 2)); // Sat Jan 2
    expect(grid[34].inMonth).toBe(false);
    expect(grid.filter((cell) => cell.inMonth)).toHaveLength(31);
  });

  test('uses six rows when the month needs them', () => {
    // May 2026 starts on a Friday and has 31 days.
    expect(getMonthGrid(2026, 4)).toHaveLength(42);
  });

  test('handles a leap-year February that fits exactly four rows', () => {
    // February 2026 starts on Sunday and has 28 days.
    const grid = getMonthGrid(2026, 1);
    expect(grid).toHaveLength(28);
    expect(grid.every((cell) => cell.inMonth)).toBe(true);
    expect(getMonthGrid(2028, 1).filter((cell) => cell.inMonth)).toHaveLength(29);
  });
});

describe('getMonthGrid with minWeeks', () => {
  test('pads short months with following days so every month has the same size', () => {
    for (const [year, month] of [[2026, 1], [2026, 11], [2026, 4]]) {
      expect(getMonthGrid(year, month, 6)).toHaveLength(42);
    }
    const padded = getMonthGrid(2026, 1, 6); // Feb 2026 is exactly four rows
    expect(padded[28].date).toEqual(new Date(2026, 2, 1));
    expect(padded[28].inMonth).toBe(false);
  });

  test('never trims a month that already needs more rows', () => {
    expect(getMonthGrid(2026, 4, 5)).toHaveLength(42);
  });
});

describe('addMonths', () => {
  test('returns the first of the target month and rolls over years', () => {
    expect(addMonths(new Date(2026, 11, 16), 1)).toEqual(new Date(2027, 0, 1));
    expect(addMonths(new Date(2026, 0, 31), -1)).toEqual(new Date(2025, 11, 1));
    expect(addMonths(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 1));
    expect(addMonths(new Date(2026, 5, 10), 0)).toEqual(new Date(2026, 5, 1));
  });
});

describe('isSameDay', () => {
  test('ignores the time of day', () => {
    expect(isSameDay(new Date(2026, 11, 16, 1), new Date(2026, 11, 16, 23))).toBe(true);
    expect(isSameDay(new Date(2026, 11, 16), new Date(2026, 11, 17))).toBe(false);
  });
});

describe('isSameWeek', () => {
  test('weeks run Sunday to Saturday', () => {
    const wed = new Date(2026, 11, 16);
    expect(isSameWeek(wed, new Date(2026, 11, 13))).toBe(true); // Sunday
    expect(isSameWeek(wed, new Date(2026, 11, 19))).toBe(true); // Saturday
    expect(isSameWeek(wed, new Date(2026, 11, 20))).toBe(false); // next Sunday
    expect(isSameWeek(wed, new Date(2026, 11, 12))).toBe(false); // previous Saturday
  });

  test('works across a month boundary', () => {
    expect(isSameWeek(new Date(2026, 11, 30), new Date(2027, 0, 2))).toBe(true);
  });
});

describe('moveToWeekday', () => {
  test("returns the date in the given date's week that falls on the weekday", () => {
    const wed = new Date(2026, 11, 16);
    expect(moveToWeekday(wed, 'sunday')).toEqual(new Date(2026, 11, 13));
    expect(moveToWeekday(wed, 'saturday')).toEqual(new Date(2026, 11, 19));
    expect(moveToWeekday(wed, 'wednesday')).toEqual(wed);
  });

  test('crosses month boundaries', () => {
    expect(moveToWeekday(new Date(2026, 11, 30), 'saturday')).toEqual(new Date(2027, 0, 2));
  });
});
