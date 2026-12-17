import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactElement } from 'react';
import { ClockDial } from './ClockDial';
import { ConfirmModal } from './ConfirmModal';
import { CurrentTimeToggle } from './CurrentTimeToggle';
import { DayInfoBubbles } from './DayInfoBubbles';
import { LayoutToggle } from './LayoutToggle';
import { ModeToggle } from './ModeToggle';
import { NotesPanel } from './NotesPanel';
import { MonthCalendarPanel } from './MonthCalendarPanel';
import { MonthCalendarToggle } from './MonthCalendarToggle';
import { NotesToggle } from './NotesToggle';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from './theme';
import { SegmentPopup } from './SegmentPopup';
import { TaskListModal } from './TaskListModal';
import { TodoList } from './TodoList';
import { WeekDaySelector } from './WeekDaySelector';
import { WeekLinearGrid } from './WeekLinearGrid';
import { WeekTaskListModal } from './WeekTaskListModal';
import { getFractionalHour } from './currentTime';
import { downloadDialsSnapshot, downloadWeekSnapshot } from './exportSnapshot';
import { useCrossfadeTransition } from './useCrossfadeTransition';
import { useCurrentTime } from './useCurrentTime';
import { useNotes } from './useNotes';
import { useSegments } from './useSegments';
import { useTodos } from './useTodos';
import { useWeekSegments } from './useWeekSegments';
import { MOBILE_BREAKPOINT_PX, useIsMobile } from './useIsMobile';
import {
  WEEKDAYS,
  WEEKDAY_FULL_LABELS,
  getAdjacentWeekday,
  getTodayWeekday,
  getWeekDates,
} from './weekDays';
import type { WeekDay } from './weekDays';
import type { Mode, Segment } from './types';

const CURRENT_TIME_REFRESH_MS = 30000;

const DAYTIME_LABEL = '☀️ Day';
const NIGHTTIME_LABEL = '🌙 Night';

interface Anchor {
  x: number;
  y: number;
}

interface PendingCreate {
  day: WeekDay;
  startHour: number;
  endHour: number;
  anchor: Anchor;
}

interface PendingEdit {
  day: WeekDay;
  segment: Segment;
  anchor: Anchor;
}

function noopSegmentClick(): void {}
function noopCreateSegment(): void {}

function filterDaytime(segments: Segment[]): Segment[] {
  return segments.filter((segment) => segment.startHour >= 7 && segment.startHour < 18);
}

function filterNighttime(segments: Segment[]): Segment[] {
  return segments.filter((segment) => segment.startHour >= 18);
}

export function DayPlanner(): ReactElement {
  const { theme, toggleTheme } = useTheme();
  const singleDay = useSegments();
  const week = useWeekSegments();
  const { todos, addTodo, deleteTodo, toggleStar, toggleDone, moveTodoUp, clearTodos } =
    useTodos();
  const { notes, setNotes } = useNotes();

  const [mode, setMode] = useState<Mode>('week');
  const [isLinear, setIsLinear] = useState(false);
  const [clearTargetDay, setClearTargetDay] = useState<WeekDay | null>(null);
  const [selectedDay, setSelectedDay] = useState<WeekDay>(() => getTodayWeekday());
  const [pendingCreate, setPendingCreate] = useState<PendingCreate | null>(null);
  const [pendingEdit, setPendingEdit] = useState<PendingEdit | null>(null);
  const [isTaskListOpen, setIsTaskListOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [isCurrentTimeOn, setIsCurrentTimeOn] = useState(true);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const dialsRowRef = useRef<HTMLDivElement>(null);
  const weekExportRefs = useRef<Record<WeekDay, HTMLDivElement | null>>({
    sunday: null,
    monday: null,
    tuesday: null,
    wednesday: null,
    thursday: null,
    friday: null,
    saturday: null,
  });
  const isMobile = useIsMobile(MOBILE_BREAKPOINT_PX);
  const now = useCurrentTime(CURRENT_TIME_REFRESH_MS);
  const currentHour = isCurrentTimeOn ? getFractionalHour(now) : null;
  const { isFaded, run } = useCrossfadeTransition();

  const isLinearWeek = mode === 'week' && isLinear;
  const isCircularWeek = mode === 'week' && !isLinear;
  // The calendar is view-only: it highlights today, or the selected weekday's date in circular Week mode.
  const highlightedDate = isCircularWeek ? getWeekDates(now)[selectedDay] : now;

  const activeSegments = mode === 'single' ? singleDay.segments : week.byDay[selectedDay];
  const daytimeSegments = filterDaytime(activeSegments);
  const nighttimeSegments = filterNighttime(activeSegments);

  const daytimePendingRange =
    pendingCreate && pendingCreate.startHour >= 7 && pendingCreate.startHour < 18
      ? { startHour: pendingCreate.startHour, endHour: pendingCreate.endHour }
      : null;
  const nighttimePendingRange =
    pendingCreate && pendingCreate.startHour >= 18
      ? { startHour: pendingCreate.startHour, endHour: pendingCreate.endHour }
      : null;

  function addActiveSegment(day: WeekDay, startHour: number, endHour: number, label: string): void {
    if (mode === 'single') singleDay.addSegment(startHour, endHour, label);
    else week.addSegment(day, startHour, endHour, label);
  }

  function updateActiveSegment(day: WeekDay, id: string, label: string): void {
    if (mode === 'single') singleDay.updateSegment(id, label);
    else week.updateSegment(day, id, label);
  }

  function deleteActiveSegment(day: WeekDay, id: string): void {
    if (mode === 'single') singleDay.deleteSegment(id);
    else week.deleteSegment(day, id);
  }

  function clearActiveSegments(): void {
    if (mode === 'single') singleDay.clearSegments();
    else week.clearDay(selectedDay);
  }

  function handleCreateSegment(startHour: number, endHour: number, anchor: Anchor): void {
    setPendingEdit(null);
    setPendingCreate({ day: selectedDay, startHour, endHour, anchor });
  }

  function handleSegmentClick(segment: Segment, event: MouseEvent<SVGElement>): void {
    setPendingCreate(null);
    setPendingEdit({ day: selectedDay, segment, anchor: { x: event.clientX, y: event.clientY } });
  }

  function handleLinearCreate(day: WeekDay, startHour: number, endHour: number, anchor: Anchor): void {
    setPendingEdit(null);
    setPendingCreate({ day, startHour, endHour, anchor });
  }

  function handleLinearSegmentClick(day: WeekDay, segment: Segment, event: MouseEvent<HTMLElement>): void {
    setPendingCreate(null);
    setPendingEdit({ day, segment, anchor: { x: event.clientX, y: event.clientY } });
  }

  function handleClear(): void {
    setIsClearConfirmOpen(true);
  }

  function handleToggleMode(): void {
    if (isFaded) return;
    const nextMode: Mode = mode === 'single' ? 'week' : 'single';
    run(() => {
      setMode(nextMode);
      if (nextMode === 'week') setSelectedDay(getTodayWeekday());
    });
  }

  function handleToggleLinearView(): void {
    if (isFaded) return;
    run(() => {
      if (mode === 'single') {
        setMode('week');
        setSelectedDay(getTodayWeekday());
        setIsLinear(true);
      } else {
        setIsLinear((prev) => !prev);
      }
    });
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      const hasShortcutModifier = (event.metaKey || event.ctrlKey) && event.shiftKey;
      if (!hasShortcutModifier) return;

      if (event.key.toLowerCase() === 'd') {
        event.preventDefault();
        handleToggleMode();
        return;
      }

      if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        handleToggleLinearView();
        return;
      }

      if (mode !== 'week' || isLinear) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleSelectDay(getAdjacentWeekday(selectedDay, 'next'));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleSelectDay(getAdjacentWeekday(selectedDay, 'previous'));
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handleToggleMode/handleToggleLinearView/handleSelectDay are plain functions redefined each render; mode/isLinear/isFaded/selectedDay are their only reactive inputs
  }, [mode, isLinear, isFaded, selectedDay]);

  function handleSelectDay(day: WeekDay): void {
    if (isFaded) return;
    if (day === selectedDay) return;
    run(() => setSelectedDay(day));
  }

  function handleDownload(): void {
    if (mode === 'single') {
      const svgs = dialsRowRef.current?.querySelectorAll('svg');
      if (!svgs || svgs.length < 2) return;
      downloadDialsSnapshot(Array.from(svgs), [DAYTIME_LABEL, NIGHTTIME_LABEL]).catch((error) => {
        console.error('Failed to export image', error);
      });
      return;
    }

    const rows = WEEKDAYS.map((day) => {
      const container = weekExportRefs.current[day];
      const svgs = container?.querySelectorAll('svg');
      return {
        heading: WEEKDAY_FULL_LABELS[day].toUpperCase(),
        svgs: svgs ? Array.from(svgs) : [],
        dialLabels: [DAYTIME_LABEL, NIGHTTIME_LABEL],
      };
    }).filter((row) => row.svgs.length === 2);

    if (rows.length === 0) return;

    downloadWeekSnapshot(rows).catch((error) => {
      console.error('Failed to export image', error);
    });
  }

  const clearConfirmMessage =
    mode === 'single' ? 'Clear all tasks?' : `Clear ${WEEKDAY_FULL_LABELS[selectedDay]}'s tasks?`;

  const downloadTooltip =
    mode === 'single'
      ? 'Downloads this single day as an image'
      : 'Downloads all 7 days as one stacked image';
  const viewAllTasksTooltip =
    mode === 'single' ? "Shows this single day's tasks" : "Shows all 7 days' tasks grouped by weekday";
  const clearTooltip =
    mode === 'single' ? "Clears this single day's tasks" : "Clears only the selected day's tasks";

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div
        style={{
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 5,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <ModeToggle mode={mode} onToggle={handleToggleMode} />
        <CurrentTimeToggle
          isOn={isCurrentTimeOn}
          onToggle={() => setIsCurrentTimeOn((prev) => !prev)}
        />
        <NotesToggle isOpen={isNotesOpen} onToggle={() => setIsNotesOpen((prev) => !prev)} />
        {mode === 'week' && (
          <LayoutToggle isLinear={isLinear} onToggle={() => setIsLinear((prev) => !prev)} />
        )}
        <MonthCalendarToggle isOpen={isCalendarOpen} onToggle={() => setIsCalendarOpen((prev) => !prev)} />
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>
      <MonthCalendarPanel
        isOpen={isCalendarOpen}
        today={now}
        selectedDate={highlightedDate}
        onOpen={() => setIsCalendarOpen(true)}
        onClose={() => setIsCalendarOpen(false)}
      />
      <NotesPanel
        isOpen={isNotesOpen}
        notes={notes}
        onChange={setNotes}
        onOpen={() => setIsNotesOpen(true)}
        onClose={() => setIsNotesOpen(false)}
      />

      <div style={{ opacity: isFaded ? 0 : 1, transition: 'opacity 160ms ease' }}>
        {isLinearWeek ? null : mode === 'week' ? (
          <WeekDaySelector
            selectedDay={selectedDay}
            todayDay={getTodayWeekday()}
            weekDates={getWeekDates(now)}
            onSelect={handleSelectDay}
          />
        ) : (
          <DayInfoBubbles now={now} />
        )}
      </div>

      {isLinearWeek && (
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            opacity: isFaded ? 0 : 1,
            transition: 'opacity 160ms ease',
          }}
        >
          <WeekLinearGrid
            segmentsByDay={week.byDay}
            weekDates={getWeekDates(now)}
            todayDay={getTodayWeekday(now)}
            currentHour={currentHour}
            pendingRange={
              pendingCreate
                ? {
                    day: pendingCreate.day,
                    startHour: pendingCreate.startHour,
                    endHour: pendingCreate.endHour,
                  }
                : null
            }
            onCreateSegment={handleLinearCreate}
            onSegmentClick={handleLinearSegmentClick}
            onClearDay={setClearTargetDay}
          />
        </div>
      )}

      {!isLinearWeek && (
      <div
        ref={dialsRowRef}
        data-testid="dials-row"
        style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          gap: isMobile ? 24 : 40,
          justifyContent: 'center',
          opacity: isFaded ? 0 : 1,
          transition: 'opacity 160ms ease',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <ClockDial
            dial="daytime"
            segments={daytimeSegments}
            onSegmentClick={handleSegmentClick}
            onCreateSegment={handleCreateSegment}
            pendingRange={daytimePendingRange}
            currentHour={currentHour}
          />
          <span style={{ fontSize: 20 }}>{DAYTIME_LABEL}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <ClockDial
            dial="nighttime"
            segments={nighttimeSegments}
            onSegmentClick={handleSegmentClick}
            onCreateSegment={handleCreateSegment}
            pendingRange={nighttimePendingRange}
            currentHour={currentHour}
          />
          <span style={{ fontSize: 20 }}>{NIGHTTIME_LABEL}</span>
        </div>
      </div>
      )}

      {mode === 'week' && !isLinear && (
        <div style={{ position: 'fixed', left: -10000, top: -10000 }} aria-hidden="true">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              ref={(el) => {
                weekExportRefs.current[day] = el;
              }}
            >
              <ClockDial
                dial="daytime"
                segments={filterDaytime(week.byDay[day])}
                onSegmentClick={noopSegmentClick}
                onCreateSegment={noopCreateSegment}
                currentHour={currentHour}
              />
              <ClockDial
                dial="nighttime"
                segments={filterNighttime(week.byDay[day])}
                onSegmentClick={noopSegmentClick}
                onCreateSegment={noopCreateSegment}
                currentHour={currentHour}
              />
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12 }}>
        {!isLinearWeek && (
          <button type="button" onClick={handleDownload} title={downloadTooltip} style={{ color: 'var(--text-muted)' }}>
            Download image
          </button>
        )}
        <button
          type="button"
          onClick={() => setIsTaskListOpen(true)}
          title={viewAllTasksTooltip}
          style={{ color: 'var(--text-muted)' }}
        >
          View all tasks
        </button>
        {!isLinearWeek && (
          <button type="button" onClick={handleClear} title={clearTooltip} style={{ color: 'var(--text-muted)' }}>
            Clear
          </button>
        )}
      </div>

      <TodoList
        todos={todos}
        onAdd={addTodo}
        onDelete={deleteTodo}
        onToggleStar={toggleStar}
        onToggleDone={toggleDone}
        onMoveUp={moveTodoUp}
        onClearAll={clearTodos}
      />

      <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
        Tip: press ⌘+Shift+D (or Ctrl+Shift+D) to switch between day and week mode, ⌘+Shift+F to toggle the linear week view
        {mode === 'week' && !isLinear && ', and ⌘+Shift+← / → (or Ctrl+Shift+← / →) to move between days'}
      </span>

      {isTaskListOpen && mode === 'single' && (
        <TaskListModal segments={singleDay.segments} onClose={() => setIsTaskListOpen(false)} />
      )}
      {isTaskListOpen && mode === 'week' && (
        <WeekTaskListModal segmentsByDay={week.byDay} onClose={() => setIsTaskListOpen(false)} />
      )}

      {isClearConfirmOpen && (
        <ConfirmModal
          message={clearConfirmMessage}
          confirmLabel="Clear"
          onConfirm={() => {
            clearActiveSegments();
            setIsClearConfirmOpen(false);
          }}
          onCancel={() => setIsClearConfirmOpen(false)}
        />
      )}

      {clearTargetDay && (
        <ConfirmModal
          message={`Clear ${WEEKDAY_FULL_LABELS[clearTargetDay]}'s tasks?`}
          confirmLabel="Clear"
          onConfirm={() => {
            week.clearDay(clearTargetDay);
            setClearTargetDay(null);
          }}
          onCancel={() => setClearTargetDay(null)}
        />
      )}

      {pendingCreate && (
        <SegmentPopup
          key={`${pendingCreate.startHour}-${pendingCreate.endHour}`}
          x={pendingCreate.anchor.x}
          y={pendingCreate.anchor.y}
          onSubmit={(label) => {
            addActiveSegment(pendingCreate.day, pendingCreate.startHour, pendingCreate.endHour, label);
            setPendingCreate(null);
          }}
          onCancel={() => setPendingCreate(null)}
        />
      )}

      {pendingEdit && (
        <SegmentPopup
          key={pendingEdit.segment.id}
          x={pendingEdit.anchor.x}
          y={pendingEdit.anchor.y}
          initialLabel={pendingEdit.segment.label}
          onSubmit={(label) => {
            updateActiveSegment(pendingEdit.day, pendingEdit.segment.id, label);
            setPendingEdit(null);
          }}
          onDelete={() => {
            deleteActiveSegment(pendingEdit.day, pendingEdit.segment.id);
            setPendingEdit(null);
          }}
          onCancel={() => setPendingEdit(null)}
        />
      )}
    </div>
  );
}
