import { useState } from 'react';
import type { MouseEvent, PointerEvent as ReactPointerEvent, ReactElement } from 'react';
import { formatHourRangeLabel } from './hourLabel';
import {
  HOUR_HEIGHT_PX,
  LINEAR_END_HOUR,
  LINEAR_START_HOUR,
  blockGeometry,
  computeDragRange,
  hourToOffset,
  offsetToCell,
  offsetToHour,
} from './linearGrid';
import type { Segment } from './types';
import { WEEKDAYS, WEEKDAY_FULL_LABELS, WEEKDAY_LABELS } from './weekDays';
import type { WeekDay } from './weekDays';

export interface WeekLinearGridProps {
  segmentsByDay: Record<WeekDay, Segment[]>;
  weekDates: Record<WeekDay, Date>;
  todayDay: WeekDay;
  currentHour: number | null;
  pendingRange: { day: WeekDay; startHour: number; endHour: number } | null;
  onCreateSegment: (
    day: WeekDay,
    startHour: number,
    endHour: number,
    anchor: { x: number; y: number }
  ) => void;
  onSegmentClick: (day: WeekDay, segment: Segment, event: MouseEvent<HTMLElement>) => void;
  onClearDay: (day: WeekDay) => void;
}

interface DragState {
  day: WeekDay;
  anchorHour: number;
  currentHour: number;
}

const GUTTER_PX = 52;
const GRID_HEIGHT_PX = (LINEAR_END_HOUR - LINEAR_START_HOUR) * HOUR_HEIGHT_PX;
const HOURS = Array.from({ length: LINEAR_END_HOUR - LINEAR_START_HOUR }, (_, i) => LINEAR_START_HOUR + i);

const ACCENT = 'var(--accent)';
const ACCENT_TEXT = 'var(--grid-today-text)';
const LINE = 'var(--grid-line)';
const LINE_SOFT = 'var(--grid-line-soft)';
const HEADER_BG = 'var(--grid-header-bg)';
const WEEKEND_HEADER_BG = 'var(--grid-weekend-bg)';
const TODAY_HEADER_BG = 'var(--grid-today-bg)';

function hourLabelText(hour: number): string {
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}${hour < 12 ? 'am' : 'pm'}`;
}

function isWeekend(day: WeekDay): boolean {
  return day === 'sunday' || day === 'saturday';
}

function headerBackground(day: WeekDay, todayDay: WeekDay): string {
  if (day === todayDay) return TODAY_HEADER_BG;
  return isWeekend(day) ? WEEKEND_HEADER_BG : HEADER_BG;
}

function columnBackground(day: WeekDay, todayDay: WeekDay): string {
  if (day === todayDay) return 'rgba(31, 158, 158, 0.05)';
  return isWeekend(day) ? 'var(--grid-weekend-tint)' : 'transparent';
}

export function WeekLinearGrid({
  segmentsByDay,
  weekDates,
  todayDay,
  currentHour,
  pendingRange,
  onCreateSegment,
  onSegmentClick,
  onClearDay,
}: WeekLinearGridProps): ReactElement {
  const [drag, setDrag] = useState<DragState | null>(null);

  function offsetFromPointer(event: ReactPointerEvent<HTMLElement>): number {
    return event.clientY - event.currentTarget.getBoundingClientRect().top;
  }

  function handlePointerDown(day: WeekDay, event: ReactPointerEvent<HTMLDivElement>): void {
    const offset = offsetFromPointer(event);
    const cell = offsetToCell(offset);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDrag({ day, anchorHour: cell, currentHour: cell });
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (!drag) return;
    setDrag({ ...drag, currentHour: offsetToHour(offsetFromPointer(event)) });
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>): void {
    if (!drag) return;
    const currentHour = offsetToHour(offsetFromPointer(event));
    const { startHour, endHour } = computeDragRange(drag.anchorHour, currentHour);
    const day = drag.day;
    setDrag(null);
    onCreateSegment(day, startHour, endHour, { x: event.clientX, y: event.clientY });
  }

  function previewFor(day: WeekDay): { startHour: number; endHour: number } | null {
    if (drag && drag.day === day) return computeDragRange(drag.anchorHour, drag.currentHour);
    if (!drag && pendingRange && pendingRange.day === day) return pendingRange;
    return null;
  }

  const showCurrentTime =
    currentHour !== null && currentHour >= LINEAR_START_HOUR && currentHour <= LINEAR_END_HOUR;

  return (
    <div
      data-testid="week-linear-grid"
      style={{
        width: '100%',
        maxWidth: 1280,
        overflowX: 'auto',
        border: `1px solid ${LINE}`,
        borderRadius: 12,
        backgroundColor: 'var(--surface)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `${GUTTER_PX}px repeat(7, minmax(128px, 1fr))`,
          minWidth: 980,
        }}
      >
        <div style={{ backgroundColor: HEADER_BG, borderBottom: `1px solid ${LINE}` }} />
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            data-testid={`day-header-${day}`}
            aria-current={day === todayDay ? 'date' : undefined}
            data-tone={day === todayDay ? 'today' : isWeekend(day) ? 'weekend' : 'weekday'}
            style={{
              backgroundColor: headerBackground(day, todayDay),
              borderBottom: `1px solid ${LINE}`,
              borderLeft: `1px solid ${LINE}`,
              padding: '8px 8px 8px 10px',
              display: 'flex',
              alignItems: 'baseline',
              gap: 8,
            }}
          >
            <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>{weekDates[day].getDate()}</span>
            <span style={{ color: day === todayDay ? ACCENT_TEXT : isWeekend(day) ? 'var(--grid-weekend-text)' : 'var(--text-muted)', fontSize: '0.85rem' }}>
              {WEEKDAY_LABELS[day]}
            </span>
            <button
              type="button"
              aria-label={`Clear ${WEEKDAY_FULL_LABELS[day]}'s tasks`}
              title={`Clear ${WEEKDAY_FULL_LABELS[day]}'s tasks`}
              onClick={() => onClearDay(day)}
              style={{
                marginLeft: 'auto',
                alignSelf: 'center',
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
                background: 'none',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '1px 8px',
                cursor: 'pointer',
              }}
            >
              Clear
            </button>
          </div>
        ))}

        <div>
          {HOURS.map((hour, index) => (
            <div
              key={hour}
              style={{
                height: HOUR_HEIGHT_PX,
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                textAlign: 'right',
                padding: '2px 6px 0 0',
                borderTop: index === 0 ? 'none' : `1px solid ${LINE_SOFT}`,
                boxSizing: 'border-box',
              }}
            >
              {hourLabelText(hour)}
            </div>
          ))}
        </div>

        {WEEKDAYS.map((day) => {
          const preview = previewFor(day);
          return (
            <div
              key={day}
              data-testid={`day-column-${day}`}
              onPointerDown={(event) => handlePointerDown(day, event)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => setDrag(null)}
              style={{
                position: 'relative',
                height: GRID_HEIGHT_PX,
                borderLeft: `1px solid ${LINE}`,
                cursor: 'crosshair',
                touchAction: 'none',
                backgroundColor: columnBackground(day, todayDay),
                backgroundImage: `linear-gradient(${LINE} 1px, transparent 1px), linear-gradient(${LINE_SOFT} 1px, transparent 1px)`,
                backgroundSize: `100% ${HOUR_HEIGHT_PX}px, 100% ${HOUR_HEIGHT_PX / 2}px`,
              }}
            >
              {segmentsByDay[day].map((segment) => {
                const { top, height } = blockGeometry(segment);
                if (height <= 0) return null;
                return (
                  <button
                    key={segment.id}
                    type="button"
                    aria-label={segment.label}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => onSegmentClick(day, segment, event)}
                    style={{
                      position: 'absolute',
                      left: 3,
                      right: 3,
                      top,
                      height: height - 2,
                      boxSizing: 'border-box',
                      borderRadius: 6,
                      padding: '3px 7px',
                      overflow: 'hidden',
                      textAlign: 'left',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      lineHeight: 1.25,
                      border: '1px solid rgba(0, 0, 0, 0.2)',
                      backgroundColor: segment.fill,
                      color: segment.textColor,
                      cursor: 'pointer',
                    }}
                  >
                    {segment.label}
                    <small style={{ display: 'block', opacity: 0.75, fontWeight: 400, fontSize: '0.65rem' }}>
                      {formatHourRangeLabel(segment.startHour, segment.endHour)}
                    </small>
                  </button>
                );
              })}

              {preview && (
                <div
                  data-testid="range-preview"
                  style={{
                    position: 'absolute',
                    left: 3,
                    right: 3,
                    top: hourToOffset(preview.startHour),
                    height: (preview.endHour - preview.startHour) * HOUR_HEIGHT_PX - 2,
                    boxSizing: 'border-box',
                    borderRadius: 6,
                    backgroundColor: 'rgba(31, 158, 158, 0.3)',
                    border: `1px dashed ${ACCENT}`,
                    pointerEvents: 'none',
                    fontSize: '0.7rem',
                    padding: '2px 7px',
                    color: ACCENT_TEXT,
                  }}
                >
                  {formatHourRangeLabel(preview.startHour, preview.endHour)}
                </div>
              )}

              {day === todayDay && showCurrentTime && (
                <div
                  data-testid="current-time-line"
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: hourToOffset(currentHour),
                    height: 2,
                    backgroundColor: '#ff5a5f',
                    zIndex: 2,
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
