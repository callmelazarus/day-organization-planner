import type { ReactElement } from 'react';
import type { Mode } from './types';

export interface ModeToggleProps {
  mode: Mode;
  onToggle: () => void;
}

const ACTIVE_BG = 'var(--accent-fill)';
const ACTIVE_TEXT = 'var(--on-accent)';
const INACTIVE_TEXT = 'var(--text-muted)';

export function ModeToggle({ mode, onToggle }: ModeToggleProps): ReactElement {
  const isWeek = mode === 'week';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isWeek}
      aria-label="Toggle between single-day and week planning mode"
      onClick={onToggle}
      style={{
        display: 'inline-flex',
        border: '1px solid var(--border)',
        borderRadius: 999,
        backgroundColor: 'var(--surface)',
        padding: 3,
        cursor: 'pointer',
        fontFamily: 'inherit',
      }}
    >
      <span
        style={{
          padding: '7px 14px',
          borderRadius: 999,
          fontSize: '0.85rem',
          fontWeight: 500,
          backgroundColor: isWeek ? 'transparent' : ACTIVE_BG,
          color: isWeek ? INACTIVE_TEXT : ACTIVE_TEXT,
        }}
      >
        Day
      </span>
      <span
        style={{
          padding: '7px 14px',
          borderRadius: 999,
          fontSize: '0.85rem',
          fontWeight: 500,
          backgroundColor: isWeek ? ACTIVE_BG : 'transparent',
          color: isWeek ? ACTIVE_TEXT : INACTIVE_TEXT,
        }}
      >
        Week
      </span>
    </button>
  );
}
