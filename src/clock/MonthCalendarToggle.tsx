import type { ReactElement } from 'react';

export interface MonthCalendarToggleProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function MonthCalendarToggle({ isOpen, onToggle }: MonthCalendarToggleProps): ReactElement {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls="calendar-panel"
      aria-label="Toggle calendar panel"
      title="Toggle calendar panel"
      style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        border: '1px solid var(--border)',
        backgroundColor: isOpen ? 'var(--accent-fill)' : 'var(--surface)',
        color: isOpen ? 'var(--on-accent)' : 'var(--icon-on-surface)',
        fontSize: '1.4rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
      }}
    >
      📅
    </button>
  );
}
