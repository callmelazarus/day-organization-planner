import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LayoutToggle } from './LayoutToggle';

afterEach(cleanup);

describe('LayoutToggle', () => {
  test('reflects the linear layout state through aria-pressed', () => {
    const { rerender } = render(<LayoutToggle isLinear={false} onToggle={() => {}} />);
    expect(screen.getByRole('button', { name: 'Toggle linear week layout' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    rerender(<LayoutToggle isLinear onToggle={() => {}} />);
    expect(screen.getByRole('button', { name: 'Toggle linear week layout' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('calls onToggle once per click', () => {
    const onToggle = vi.fn();
    render(<LayoutToggle isLinear={false} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle linear week layout' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
