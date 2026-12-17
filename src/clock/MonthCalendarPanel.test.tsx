import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MonthCalendarPanel } from './MonthCalendarPanel';
import { MonthCalendarToggle } from './MonthCalendarToggle';

const TODAY = new Date(2026, 11, 16); // Wed Dec 16, 2026

function setup(overrides: Partial<React.ComponentProps<typeof MonthCalendarPanel>> = {}) {
  const props = {
    isOpen: true,
    today: TODAY,
    selectedDate: TODAY,
    onOpen: vi.fn(),
    onClose: vi.fn(),
    ...overrides,
  };
  const view = render(<MonthCalendarPanel {...props} />);
  return { ...view, props };
}

function monthLabels(): string[] {
  return screen.getAllByRole('region').map((region) => region.getAttribute('aria-label') ?? '');
}

describe('MonthCalendarPanel', () => {
  afterEach(() => cleanup());

  test('shows the previous, current and next month with the current one in the middle', () => {
    setup();
    expect(monthLabels()).toEqual(['November 2026', 'December 2026', 'January 2027']);
  });

  test('the bottom arrow moves the window later and the top arrow moves it earlier', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Later months' }));
    expect(monthLabels()).toEqual(['December 2026', 'January 2027', 'February 2027']);

    fireEvent.click(screen.getByRole('button', { name: 'Earlier months' }));
    fireEvent.click(screen.getByRole('button', { name: 'Earlier months' }));
    expect(monthLabels()).toEqual(['October 2026', 'November 2026', 'December 2026']);
  });

  test('"Back to this month" appears only when off-center and recenters the window', () => {
    setup();
    expect(screen.queryByRole('button', { name: 'Back to this month' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Later months' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back to this month' }));

    expect(monthLabels()).toEqual(['November 2026', 'December 2026', 'January 2027']);
    expect(screen.queryByRole('button', { name: 'Back to this month' })).not.toBeInTheDocument();
  });

  test('the mouse wheel does not change the months (Lock 1)', () => {
    setup();
    const panel = screen.getByRole('complementary', { name: 'Calendar' });
    fireEvent.wheel(panel, { deltaY: 400 });
    fireEvent.wheel(screen.getAllByRole('region')[1], { deltaY: -400 });
    expect(monthLabels()).toEqual(['November 2026', 'December 2026', 'January 2027']);
  });

  test('reopening shows the current month in the middle again (Lock 2)', () => {
    const { rerender, props } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Later months' }));
    fireEvent.click(screen.getByRole('button', { name: 'Later months' }));

    rerender(<MonthCalendarPanel {...props} isOpen={false} />);
    rerender(<MonthCalendarPanel {...props} isOpen={true} />);

    expect(monthLabels()).toEqual(['November 2026', 'December 2026', 'January 2027']);
  });

  function dayCell(regionName: string, isoDate: string): Element {
    const cell = within(screen.getByRole('region', { name: regionName })).getByText(String(Number(isoDate.slice(-2))), {
      selector: `time[datetime="${isoDate}"]`,
    });
    return cell;
  }

  test('every month renders the same number of date cells so the layout never shifts', () => {
    setup({ today: new Date(2026, 1, 10), selectedDate: new Date(2026, 1, 10) }); // Feb 2026 needs only 4 rows
    const regions = screen.getAllByRole('region');
    expect(regions.map((region) => region.querySelectorAll('time').length)).toEqual([42, 42, 42]);

    fireEvent.click(screen.getByRole('button', { name: 'Later months' }));
    expect(screen.getAllByRole('region').map((region) => region.querySelectorAll('time').length)).toEqual([42, 42, 42]);
  });

  test('dates are plain text, not buttons', () => {
    setup();
    const december = screen.getByRole('region', { name: 'December 2026' });
    expect(within(december).queryAllByRole('button')).toHaveLength(0);
    expect(dayCell('December 2026', '2026-12-24').tagName).toBe('TIME');
  });

  test('marks today and the selected date', () => {
    setup({ selectedDate: new Date(2026, 11, 24) });
    expect(dayCell('December 2026', '2026-12-16')).toHaveAttribute('aria-current', 'date');
    expect(dayCell('December 2026', '2026-12-24')).toHaveAttribute('data-selected', 'true');
    expect(dayCell('December 2026', '2026-12-23')).toHaveAttribute('data-selected', 'false');
  });

  test('flags days from neighboring months so they can be dimmed', () => {
    setup();
    expect(dayCell('December 2026', '2026-11-29')).toHaveAttribute('data-in-month', 'false');
    expect(dayCell('December 2026', '2026-12-01')).toHaveAttribute('data-in-month', 'true');
  });

  test('the close button, outside presses and the peek tab behave like the notes panel', () => {
    const { props } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Close calendar' }));
    expect(props.onClose).toHaveBeenCalledTimes(1);

    fireEvent.pointerDown(document.body);
    expect(props.onClose).toHaveBeenCalledTimes(2);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Later months' }));
    expect(props.onClose).toHaveBeenCalledTimes(2);
  });

  test('pressing the toggle button does not count as an outside press', () => {
    const onClose = vi.fn();
    render(
      <>
        <button aria-controls="calendar-panel">toggle</button>
        <MonthCalendarPanel isOpen today={TODAY} selectedDate={TODAY} onOpen={() => {}} onClose={onClose} />
      </>
    );
    fireEvent.pointerDown(screen.getByRole('button', { name: 'toggle' }));
    expect(onClose).not.toHaveBeenCalled();
  });

  test('has a peek tab only while closed, and it opens the panel', () => {
    const { props, rerender } = setup({ isOpen: false });
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar panel' }));
    expect(props.onOpen).toHaveBeenCalled();

    rerender(<MonthCalendarPanel {...props} isOpen={true} />);
    expect(screen.queryByRole('button', { name: 'Open calendar panel' })).not.toBeInTheDocument();
  });

  test('is semi-transparent while closed, opaque on hover and while open (Lock 4)', () => {
    const { rerender, props } = setup({ isOpen: false });
    const panel = screen.getByRole('complementary', { name: 'Calendar' });
    const opacity = Number(getComputedStyle(panel).opacity);
    expect(opacity).toBeGreaterThan(0);
    expect(opacity).toBeLessThan(1);

    fireEvent.mouseEnter(panel);
    expect(getComputedStyle(panel).opacity).toBe('1');
    fireEvent.mouseLeave(panel);

    rerender(<MonthCalendarPanel {...props} isOpen={true} />);
    expect(getComputedStyle(screen.getByRole('complementary', { name: 'Calendar' })).opacity).toBe('1');
  });
});

describe('MonthCalendarToggle', () => {
  afterEach(() => cleanup());

  test('toggles and reflects whether the panel is open', () => {
    const onToggle = vi.fn();
    const { rerender } = render(<MonthCalendarToggle isOpen={false} onToggle={onToggle} />);
    const button = screen.getByRole('button', { name: 'Toggle calendar panel' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'calendar-panel');

    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(<MonthCalendarToggle isOpen={true} onToggle={onToggle} />);
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });
});
