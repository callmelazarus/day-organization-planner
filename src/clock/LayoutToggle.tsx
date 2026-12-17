import type { ReactElement } from 'react';

export interface LayoutToggleProps {
  isLinear: boolean;
  onToggle: () => void;
}

const TOGGLE_COLOR = 'var(--accent-fill)';
const TOGGLE_TEXT_COLOR = 'var(--on-accent)';
const OFF_TEXT_COLOR = 'var(--icon-on-surface)';
const OFF_COLOR = 'var(--surface)';

export function LayoutToggle({ isLinear, onToggle }: LayoutToggleProps): ReactElement {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isLinear}
      aria-label="Toggle linear week layout"
      title="Switch between the circular dials and the linear calendar layout"
      style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        border: '1px solid var(--border)',
        backgroundColor: isLinear ? TOGGLE_COLOR : OFF_COLOR,
        color: isLinear ? TOGGLE_TEXT_COLOR : OFF_TEXT_COLOR,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
      }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M5 4v16M12 4v16M19 4v16" />
        <path d="M3 9h4M10 9h4M17 9h4M3 15h4M10 15h4M17 15h4" />
      </svg>
    </button>
  );
}
