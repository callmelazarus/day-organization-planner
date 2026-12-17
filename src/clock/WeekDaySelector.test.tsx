import { describe, expect, test, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { WeekDaySelector } from './WeekDaySelector';
import { getWeekDates } from './weekDays';

describe('WeekDaySelector', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders all 7 weekday buttons in order', () => {
    render(<WeekDaySelector selectedDay="monday" todayDay="monday" onSelect={() => {}} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent?.replace('• ', '').replace(/ \d+(st|nd|rd|th)( •)?$/, ''))).toEqual([
      'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
    ]);
  });

  test('marks only the selected day as pressed', () => {
    render(<WeekDaySelector selectedDay="wednesday" todayDay="monday" onSelect={() => {}} />);

    expect(screen.getByRole('button', { name: /Wed/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /^(• )?Mon/ })).toHaveAttribute('aria-pressed', 'false');
  });

  // Week of Sunday Dec 13 – Saturday Dec 19, 2026
  const week = getWeekDates(new Date(2026, 11, 16));

  test('shows every weekday with its date', () => {
    render(<WeekDaySelector selectedDay="wednesday" todayDay="friday" weekDates={week} onSelect={() => {}} />);

    expect(screen.getAllByRole('button').map((b) => b.textContent?.replace('• ', '').replace(' •', ''))).toEqual([
      'Sun 13th', 'Mon 14th', 'Tue 15th', 'Wed 16th', 'Thu 17th', 'Fri 18th', 'Sat 19th',
    ]);
  });

  test("puts a • before and after today's date only, regardless of selection", () => {
    render(<WeekDaySelector selectedDay="wednesday" todayDay="friday" weekDates={week} onSelect={() => {}} />);

    expect(screen.getByRole('button', { name: /Fri/ })).toHaveTextContent('• Fri 18th •');
    expect(screen.getByRole('button', { name: /Mon/ })).toHaveTextContent(/^Mon 14th$/);
    expect(screen.getAllByRole('button', { name: /•/ })).toHaveLength(1);
  });

  test.each([
    [1, '1st'], [2, '2nd'], [3, '3rd'], [4, '4th'], [11, '11th'], [12, '12th'], [13, '13th'],
    [21, '21st'], [22, '22nd'], [23, '23rd'], [30, '30th'],
  ])('writes day %i of the month as %s', (dayOfMonth, expected) => {
    const dates = { ...week, monday: new Date(2026, 0, dayOfMonth) };
    render(<WeekDaySelector selectedDay="sunday" todayDay="sunday" weekDates={dates} onSelect={() => {}} />);

    expect(screen.getByRole('button', { name: /Mon/ })).toHaveTextContent(`Mon ${expected}`);
  });

  test('calls onSelect with the clicked weekday', () => {
    const handleSelect = vi.fn();
    render(<WeekDaySelector selectedDay="monday" todayDay="monday" onSelect={handleSelect} />);

    fireEvent.click(screen.getByRole('button', { name: /^(• )?Fri/ }));

    expect(handleSelect).toHaveBeenCalledWith('friday');
  });
});
