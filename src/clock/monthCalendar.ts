import { WEEKDAYS } from './weekDays';
import type { WeekDay } from './weekDays';

export interface MonthCell {
  date: Date;
  /** False for the leading/trailing days that belong to the neighboring months. */
  inMonth: boolean;
}

/**
 * Whole Sunday-first weeks covering the given month (month is 0-based). Pass
 * `minWeeks` to pad with following days so every month is the same height.
 */
export function getMonthGrid(year: number, month: number, minWeeks = 0): MonthCell[] {
  const leading = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const trailing = (7 - ((leading + daysInMonth) % 7)) % 7;
  const totalCells = Math.max(leading + daysInMonth + trailing, minWeeks * 7);
  const cells: MonthCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const date = new Date(year, month, 1 - leading + i);
    cells.push({ date, inMonth: date.getMonth() === month && date.getFullYear() === year });
  }
  return cells;
}

/** The first day of the month `delta` months away from `base`. */
export function addMonths(base: Date, delta: number): Date {
  return new Date(base.getFullYear(), base.getMonth() + delta, 1);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfWeek(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay());
}

export function isSameWeek(a: Date, b: Date): boolean {
  return isSameDay(startOfWeek(a), startOfWeek(b));
}

/** The date in `date`'s Sunday-first week that falls on `day`. */
export function moveToWeekday(date: Date, day: WeekDay): Date {
  const sunday = startOfWeek(date);
  return new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + WEEKDAYS.indexOf(day));
}
