import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { WeekLinearGrid } from './WeekLinearGrid';
import type { WeekLinearGridProps } from './WeekLinearGrid';
import { WEEKDAYS, getWeekDates } from './weekDays';
import type { WeekDay } from './weekDays';
import type { Segment } from './types';

function emptyWeek(): Record<WeekDay, Segment[]> {
  return Object.fromEntries(WEEKDAYS.map((d) => [d, []])) as unknown as Record<WeekDay, Segment[]>;
}

function seg(id: string, startHour: number, endHour: number, label: string): Segment {
  return { id, startHour, endHour, label, fill: 'hsl(0, 70%, 85%)', textColor: 'hsl(0, 70%, 30%)' };
}

function renderGrid(overrides: Partial<WeekLinearGridProps> = {}) {
  const props: WeekLinearGridProps = {
    segmentsByDay: emptyWeek(),
    weekDates: getWeekDates(new Date(2026, 0, 7)), // Wed Jan 7 2026 -> Jan 4..10
    todayDay: 'wednesday',
    currentHour: null,
    pendingRange: null,
    onCreateSegment: vi.fn(),
    onSegmentClick: vi.fn(),
    onClearDay: vi.fn(),
    ...overrides,
  };
  render(<WeekLinearGrid {...props} />);
  return props;
}

function pointer(el: Element, type: 'pointerdown' | 'pointermove' | 'pointerup', clientY: number): void {
  fireEvent(el, new MouseEvent(type, { bubbles: true, clientX: 50, clientY }));
}

function mockColumnTop(day: WeekDay): HTMLElement {
  const col = screen.getByTestId(`day-column-${day}`);
  col.getBoundingClientRect = () => ({ top: 0, left: 0, right: 100, bottom: 748, width: 100, height: 748, x: 0, y: 0, toJSON: () => ({}) });
  return col;
}

afterEach(cleanup);

describe('WeekLinearGrid', () => {
  test('renders a header per day with the real date and short weekday name', () => {
    renderGrid();
    const sunday = screen.getByTestId('day-header-sunday');
    expect(within(sunday).getByText('4')).toBeInTheDocument();
    expect(within(sunday).getByText('Sun')).toBeInTheDocument();
    const saturday = screen.getByTestId('day-header-saturday');
    expect(within(saturday).getByText('10')).toBeInTheDocument();
    expect(within(saturday).getByText('Sat')).toBeInTheDocument();
  });

  test("marks today's header with aria-current", () => {
    renderGrid();
    expect(screen.getByTestId('day-header-wednesday')).toHaveAttribute('aria-current', 'date');
    expect(screen.getByTestId('day-header-thursday')).not.toHaveAttribute('aria-current');
  });

  test('shows hour labels from 7am to 11pm in the gutter', () => {
    renderGrid();
    expect(screen.getByText('7am')).toBeInTheDocument();
    expect(screen.getByText('12pm')).toBeInTheDocument();
    expect(screen.getByText('11pm')).toBeInTheDocument();
  });

  test("renders each segment in its day's column at the right position (2px visual gap), including half-hour and midnight-ending blocks", () => {
    const byDay = emptyWeek();
    byDay.tuesday = [seg('1', 8.5, 9.5, 'Gym'), seg('2', 23, 24, 'Late')];
    renderGrid({ segmentsByDay: byDay });

    const tuesday = screen.getByTestId('day-column-tuesday');
    const gym = within(tuesday).getByRole('button', { name: 'Gym' });
    expect(gym).toHaveStyle({ top: '66px', height: '42px' });
    expect(within(tuesday).getByRole('button', { name: 'Late' })).toHaveStyle({ top: '704px', height: '42px' });
    expect(within(screen.getByTestId('day-column-monday')).queryByRole('button', { name: 'Gym' })).toBeNull();
  });

  test('clicking a block reports the day and segment, and does not start a create', () => {
    const byDay = emptyWeek();
    const gym = seg('1', 9, 10, 'Gym');
    byDay.tuesday = [gym];
    const props = renderGrid({ segmentsByDay: byDay });
    mockColumnTop('tuesday');

    const block = screen.getByRole('button', { name: 'Gym' });
    pointer(block, 'pointerdown', 100);
    pointer(block, 'pointerup', 100);
    fireEvent.click(block);

    expect(props.onSegmentClick).toHaveBeenCalledWith('tuesday', gym, expect.anything());
    expect(props.onCreateSegment).not.toHaveBeenCalled();
  });

  test('dragging down a column creates a snapped range and reports the pointer position', () => {
    const props = renderGrid();
    const col = mockColumnTop('tuesday');

    pointer(col, 'pointerdown', 88); // hour cell 9
    pointer(col, 'pointermove', 176); // boundary 11
    pointer(col, 'pointerup', 176);

    expect(props.onCreateSegment).toHaveBeenCalledWith('tuesday', 9, 11, { x: 50, y: 176 });
  });

  test('dragging upward gives a range that still includes the pressed hour', () => {
    const props = renderGrid();
    const col = mockColumnTop('tuesday');

    pointer(col, 'pointerdown', 176 + 5); // offset 181 -> the 11:00-11:30 cell
    pointer(col, 'pointermove', 88);
    pointer(col, 'pointerup', 88);

    expect(props.onCreateSegment).toHaveBeenCalledWith('tuesday', 9, 11.5, { x: 50, y: 88 });
  });

  test('a plain click creates the half-hour cell under the pointer', () => {
    const props = renderGrid();
    const col = mockColumnTop('tuesday');

    pointer(col, 'pointerdown', 100); // 100/22 = 4.5 -> the 9:00-9:30 cell
    pointer(col, 'pointerup', 100);

    expect(props.onCreateSegment).toHaveBeenCalledWith('tuesday', 9, 9.5, { x: 50, y: 100 });
  });

  test('dragging by half-hour steps creates a 30-minute-granular range', () => {
    const props = renderGrid();
    const col = mockColumnTop('tuesday');

    pointer(col, 'pointerdown', 88); // 9:00 cell
    pointer(col, 'pointermove', 143); // 143/22 = 6.5 steps -> rounds to the 10:30 boundary
    pointer(col, 'pointerup', 143);

    expect(props.onCreateSegment).toHaveBeenCalledWith('tuesday', 9, 10.5, { x: 50, y: 143 });
  });

  test('a cancelled pointer interaction discards the drag without creating a segment', () => {
    const props = renderGrid();
    const col = mockColumnTop('tuesday');

    pointer(col, 'pointerdown', 88);
    pointer(col, 'pointermove', 176);
    fireEvent(col, new MouseEvent('pointercancel', { bubbles: true, clientX: 50, clientY: 176 }));

    expect(within(col).queryByTestId('range-preview')).toBeNull();
    pointer(col, 'pointerup', 176);
    expect(props.onCreateSegment).not.toHaveBeenCalled();
  });

  test('moving the pointer without pressing does not create anything', () => {
    const props = renderGrid();
    const col = mockColumnTop('tuesday');
    pointer(col, 'pointermove', 100);
    pointer(col, 'pointerup', 100);
    expect(props.onCreateSegment).not.toHaveBeenCalled();
  });

  test('shows a preview for a pending range in the matching day only', () => {
    renderGrid({ pendingRange: { day: 'friday', startHour: 9, endHour: 11 } });
    expect(within(screen.getByTestId('day-column-friday')).getByTestId('range-preview')).toHaveStyle({
      top: '88px',
      height: '86px',
    });
    expect(within(screen.getByTestId('day-column-monday')).queryByTestId('range-preview')).toBeNull();
  });

  test("each header's Clear button clears only that day", () => {
    const props = renderGrid();
    fireEvent.click(screen.getByRole('button', { name: "Clear Tuesday's tasks" }));
    expect(props.onClearDay).toHaveBeenCalledTimes(1);
    expect(props.onClearDay).toHaveBeenCalledWith('tuesday');
  });

  test("shows the current-time line only in today's column, and not when currentHour is null", () => {
    const { unmount } = (() => {
      renderGrid({ currentHour: 10.5 });
      return { unmount: cleanup };
    })();
    const lines = screen.getAllByTestId('current-time-line');
    expect(lines).toHaveLength(1);
    expect(within(screen.getByTestId('day-column-wednesday')).getByTestId('current-time-line')).toHaveStyle({
      top: '154px',
    });
    unmount();

    renderGrid({ currentHour: null });
    expect(screen.queryByTestId('current-time-line')).toBeNull();
  });

  test('weekend headers are styled differently from weekday headers, and today wins over weekend', () => {
    renderGrid({ todayDay: 'saturday' });
    const weekday = getComputedStyle(screen.getByTestId('day-header-monday')).backgroundColor;
    const sunday = getComputedStyle(screen.getByTestId('day-header-sunday')).backgroundColor;
    const saturdayToday = getComputedStyle(screen.getByTestId('day-header-saturday')).backgroundColor;
    expect(sunday).not.toBe(weekday);
    expect(saturdayToday).not.toBe(sunday);
    expect(saturdayToday).not.toBe(weekday);

    cleanup();
    renderGrid({ todayDay: 'wednesday' });
    expect(getComputedStyle(screen.getByTestId('day-header-saturday')).backgroundColor).toBe(sunday);
  });
});
