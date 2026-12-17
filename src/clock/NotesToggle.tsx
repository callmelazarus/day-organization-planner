import type { ReactElement } from 'react';

export interface NotesToggleProps {
  isOpen: boolean;
  onToggle: () => void;
}

const TOGGLE_COLOR = 'var(--accent-fill)';
const TOGGLE_TEXT_COLOR = 'var(--on-accent)';
const OFF_TEXT_COLOR = 'var(--icon-on-surface)';
const CLOSED_COLOR = 'var(--surface)';

export function NotesToggle({ isOpen, onToggle }: NotesToggleProps): ReactElement {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls="notes-panel"
      aria-label="Toggle notes panel"
      title="Toggle notes panel"
      style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        border: '1px solid var(--border)',
        backgroundColor: isOpen ? TOGGLE_COLOR : CLOSED_COLOR,
        color: isOpen ? TOGGLE_TEXT_COLOR : OFF_TEXT_COLOR,
        fontSize: '1.4rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
      }}
    >
      📝
    </button>
  );
}
