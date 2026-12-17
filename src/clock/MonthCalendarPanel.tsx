import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import { addMonths, getMonthGrid, isSameDay, isSameWeek } from './monthCalendar';

export interface MonthCalendarPanelProps {
  isOpen: boolean;
  today: Date;
  selectedDate: Date;
  onOpen: () => void;
  onClose: () => void;
}

const PEEK_WIDTH_PX = 44;
const PANEL_VERTICAL_GAP_PX = 84;
const COLLAPSED_OPACITY = 0.55;
const TOGGLE_SELECTOR = '[aria-controls="calendar-panel"]';
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
// Every month renders six week rows so the layout doesn't shift when scrolling.
const MONTH_ROWS = 6;
const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const ARROW_BUTTON: CSSProperties = {
  flex: 'none',
  height: 28,
  border: '1px solid var(--border)',
  borderRadius: 8,
  backgroundColor: 'var(--surface-inset)',
  color: 'var(--text-soft)',
  cursor: 'pointer',
  padding: 0,
  fontFamily: 'inherit',
};

function dayCellStyle(isToday: boolean, isSelected: boolean, isInSelectedWeek: boolean, inMonth: boolean): CSSProperties {
  return {
    padding: '5px 0',
    borderRadius: isSelected || isToday || !isInSelectedWeek ? 8 : 0,
    fontFamily: 'inherit',
    fontSize: '0.8rem',
    fontWeight: isSelected || isToday ? 700 : 400,
    backgroundColor: isSelected
      ? 'var(--accent-fill)'
      : isInSelectedWeek
        ? 'var(--calendar-week-tint)'
        : 'transparent',
    color: isSelected ? 'var(--on-accent)' : inMonth ? 'var(--text-on-surface)' : 'var(--text-dim)',
    outline: isToday ? '1.5px solid var(--accent)' : 'none',
    outlineOffset: -2,
  };
}

export function MonthCalendarPanel({
  isOpen,
  today,
  selectedDate,
  onOpen,
  onClose,
}: MonthCalendarPanelProps): ReactElement {
  const [monthOffset, setMonthOffset] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const panelRef = useRef<HTMLElement>(null);

  // Every time the drawer opens, show the current month in the middle again.
  useEffect(() => {
    if (isOpen) setMonthOffset(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent): void {
      const target = event.target as Element | null;
      if (panelRef.current?.contains(target)) return;
      // The toggle button handles its own click; closing here too would reopen it.
      if (target?.closest(TOGGLE_SELECTOR)) return;
      onClose();
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen, onClose]);

  const tabIndex = isOpen ? 0 : -1;
  const months = [-1, 0, 1].map((delta) => addMonths(today, monthOffset + delta));

  return (
    <aside
      ref={panelRef}
      id="calendar-panel"
      aria-label="Calendar"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'fixed',
        top: '50%',
        right: 0,
        // Fit the content; only scroll internally when the window is too short.
        maxHeight: `calc(100vh - ${PANEL_VERTICAL_GAP_PX * 2}px)`,
        zIndex: 5,
        width: '22vw',
        minWidth: 270,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        padding: 16,
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRight: 'none',
        borderRadius: '14px 0 0 14px',
        boxShadow: '-4px 4px 24px rgba(0, 0, 0, 0.25)',
        transform: `translate(${isOpen ? '0' : `calc(100% - ${PEEK_WIDTH_PX}px)`}, -50%)`,
        opacity: isOpen || isHovered ? 1 : COLLAPSED_OPACITY,
        transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          flex: 1,
          minHeight: 0,
          visibility: isOpen ? 'visible' : 'hidden',
          transition: isOpen ? 'none' : 'visibility 0s 0.35s',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: 'var(--accent)' }}>Calendar</h2>
          {monthOffset !== 0 && (
            <button
              type="button"
              onClick={() => setMonthOffset(0)}
              tabIndex={tabIndex}
              style={{
                marginRight: 'auto',
                marginLeft: 12,
                border: 'none',
                background: 'transparent',
                color: 'var(--accent)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '0.8rem',
                padding: 0,
              }}
            >
              Back to this month
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            tabIndex={tabIndex}
            style={{ marginLeft: 'auto', border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
          >
            ✕
          </button>
        </div>
        <button
          type="button"
          onClick={() => setMonthOffset((offset) => offset - 1)}
          aria-label="Earlier months"
          tabIndex={tabIndex}
          style={ARROW_BUTTON}
        >
          ▲
        </button>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {months.map((month) => (
            <section
              key={`${month.getFullYear()}-${month.getMonth()}`}
              aria-label={`${MONTH_NAMES[month.getMonth()]} ${month.getFullYear()}`}
              style={{ flex: 'none' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontWeight: 600 }}>
                <span>{MONTH_NAMES[month.getMonth()]}</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{month.getFullYear()}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, textAlign: 'center' }}>
                {WEEKDAY_INITIALS.map((initial, index) => (
                  <div key={index} aria-hidden="true" style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                    {initial}
                  </div>
                ))}
                {getMonthGrid(month.getFullYear(), month.getMonth(), MONTH_ROWS).map(({ date, inMonth }) => {
                  const isToday = isSameDay(date, today);
                  const isSelected = isSameDay(date, selectedDate);
                  return (
                    <time
                      key={date.getTime()}
                      dateTime={`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`}
                      aria-current={isToday ? 'date' : undefined}
                      data-selected={isSelected}
                      data-in-month={inMonth}
                      style={dayCellStyle(isToday, isSelected, isSameWeek(date, selectedDate), inMonth)}
                    >
                      {date.getDate()}
                    </time>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMonthOffset((offset) => offset + 1)}
          aria-label="Later months"
          tabIndex={tabIndex}
          style={ARROW_BUTTON}
        >
          ▼
        </button>
      </div>
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open calendar panel"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: PEEK_WIDTH_PX,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            border: 'none',
            borderRadius: '14px 0 0 14px',
            background: 'linear-gradient(270deg, transparent, var(--calendar-week-tint))',
            color: 'var(--text-dim)',
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              writingMode: 'vertical-rl',
              fontSize: '0.75rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
            }}
          >
            Calendar
          </span>
        </button>
      )}
    </aside>
  );
}
