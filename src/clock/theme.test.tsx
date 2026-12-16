import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { THEME_STORAGE_KEY, applyTheme, resolveTheme, useTheme } from './theme';
import { ThemeToggle } from './ThemeToggle';

type Listener = () => void;

function mockSystemTheme(initial: 'light' | 'dark') {
  let isLight = initial === 'light';
  const listeners = new Set<Listener>();
  window.matchMedia = vi.fn().mockImplementation(() => ({
    get matches() {
      return isLight;
    },
    addEventListener: (_: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
  return {
    set(next: 'light' | 'dark') {
      isLight = next === 'light';
      listeners.forEach((listener) => listener());
    },
  };
}

describe('theme', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });
  afterEach(() => {
    cleanup();
  });

  test('defaults to dark when there is no saved choice and no system preference', () => {
    mockSystemTheme('dark');
    expect(resolveTheme()).toBe('dark');
  });

  test('follows a light system setting when nothing is saved', () => {
    mockSystemTheme('light');
    expect(resolveTheme()).toBe('light');
  });

  test('a saved choice wins over the system setting', () => {
    mockSystemTheme('light');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(resolveTheme()).toBe('dark');
  });

  test('ignores a corrupt saved value', () => {
    mockSystemTheme('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    expect(resolveTheme()).toBe('dark');
  });

  test('applyTheme sets data-theme on the root element', () => {
    applyTheme('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  test('toggling flips the theme, applies it and remembers it', () => {
    mockSystemTheme('dark');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');

    act(() => result.current.toggleTheme());

    expect(result.current.theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  test('follows live system changes until the user has chosen a theme', () => {
    const system = mockSystemTheme('dark');
    const { result } = renderHook(() => useTheme());

    act(() => system.set('light'));
    expect(result.current.theme).toBe('light');

    act(() => result.current.toggleTheme()); // user picks dark explicitly
    expect(result.current.theme).toBe('dark');

    act(() => system.set('light'));
    expect(result.current.theme).toBe('dark');
  });
});

describe('ThemeToggle', () => {
  afterEach(() => cleanup());

  test('calls onToggle and reflects the current theme', () => {
    const onToggle = vi.fn();
    const { rerender } = render(<ThemeToggle theme="dark" onToggle={onToggle} />);
    const button = screen.getByRole('button', { name: 'Toggle light theme' });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(<ThemeToggle theme="light" onToggle={onToggle} />);
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });
});
