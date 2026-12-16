import type { ReactElement } from 'react';
import type { Theme } from './theme';

export interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps): ReactElement {
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isLight}
      aria-label="Toggle light theme"
      title={isLight ? 'Switch to the dark theme' : 'Switch to the light theme'}
      data-theme-state={theme}
      style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        color: 'var(--icon-on-surface)',
        fontSize: '1.4rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
      }}
    >
      {isLight ? '☀️' : '🌙'}
    </button>
  );
}
