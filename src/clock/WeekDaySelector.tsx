import type { ReactElement } from 'react';
import { WEEKDAYS, WEEKDAY_LABELS, getWeekDates } from './weekDays';
import type { WeekDay } from './weekDays';

export interface WeekDaySelectorProps {
  selectedDay: WeekDay;
  todayDay: WeekDay;
  /** Calendar date of each weekday in the current week, shown on every button. Defaults to this week. */
  weekDates?: Record<WeekDay, Date>;
  onSelect: (day: WeekDay) => void;
}

function ordinal(dayOfMonth: number): string {
  const lastTwo = dayOfMonth % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${dayOfMonth}th`;
  const suffix = { 1: 'st', 2: 'nd', 3: 'rd' }[dayOfMonth % 10] ?? 'th';
  return `${dayOfMonth}${suffix}`;
}

export function WeekDaySelector({
  selectedDay,
  todayDay,
  weekDates = getWeekDates(),
  onSelect,
}: WeekDaySelectorProps): ReactElement {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
      {WEEKDAYS.map((day) => {
        const isSelected = day === selectedDay;
        return (
          <button
            key={day}
            type="button"
            onClick={() => onSelect(day)}
            aria-pressed={isSelected}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 999,
              padding: '6px 14px',
              fontSize: '0.85rem',
              fontWeight: 500,
              fontFamily: 'inherit',
              cursor: 'pointer',
              backgroundColor: isSelected ? 'var(--accent-fill)' : 'var(--surface)',
              color: isSelected ? 'var(--on-accent)' : 'var(--text-muted)',
            }}
          >
            {day === todayDay ? '• ' : null}
            {WEEKDAY_LABELS[day]} {ordinal(weekDates[day].getDate())}
            {day === todayDay ? ' •' : null}
          </button>
        );
      })}
    </div>
  );
}
