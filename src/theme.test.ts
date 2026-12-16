import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const SRC_DIR = join(__dirname);
const themeCss = readFileSync(join(SRC_DIR, 'theme.css'), 'utf8');

function rootTokens(): Record<string, string> {
  const rootBlock = themeCss.match(/:root\s*\{([^}]*)\}/)?.[1] ?? '';
  const tokens: Record<string, string> = {};
  for (const [, name, value] of rootBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    tokens[name] = value.trim();
  }
  return tokens;
}

describe('theme tokens', () => {
  test('the default (dark) values match the app look before theming', () => {
    const tokens = rootTokens();
    expect(tokens).toMatchObject({
      '--surface': '#1a1a1a',
      '--surface-inset': '#111',
      '--border': '#3a3a3a',
      '--accent': '#1f9e9e',
      '--on-accent': '#e7fbf8',
      '--text-muted': '#999',
      '--text-dim': '#777',
      '--text-soft': '#ccc',
      '--text-on-surface': '#fff',
      '--modal-bg': '#d9d9d9',
      '--modal-text': '#1a1a1a',
      '--btn-neutral-bg': '#9e9e9e',
      '--shadow-md': '0 8px 24px rgba(0, 0, 0, 0.4)',
      '--shadow-lg': '0 20px 60px rgba(0, 0, 0, 0.6)',
      '--scrim': 'rgba(0, 0, 0, 0.5)',
      '--scrim-strong': 'rgba(0, 0, 0, 0.75)',
      '--grid-line': '#333',
      '--grid-line-soft': '#2a2a2a',
      '--grid-header-bg': '#202426',
      '--grid-weekend-bg': '#34373a',
      '--grid-today-bg': '#1b3a3a',
    });
  });

  test('the light theme overrides every token, so nothing falls back to a dark value', () => {
    const lightBlock = themeCss.match(/:root\[data-theme='light'\]\s*\{([^}]*)\}/)?.[1] ?? '';
    const light = new Set([...lightBlock.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    // Accent is intentionally close in both themes but still overridden; every dark token needs a light one.
    expect(Object.keys(rootTokens()).filter((name) => !light.has(name))).toEqual([]);
  });

  test('every var(--token) used by a component is defined in theme.css', () => {
    const defined = new Set(Object.keys(rootTokens()));
    const clockDir = join(SRC_DIR, 'clock');
    const used = new Set<string>();
    for (const file of readdirSync(clockDir)) {
      if (!/\.tsx?$/.test(file) || /\.test\./.test(file)) continue;
      const source = readFileSync(join(clockDir, file), 'utf8');
      for (const [, name] of source.matchAll(/var\((--[\w-]+)/g)) used.add(name);
    }
    expect(used.size).toBeGreaterThan(0);
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
  });

  test('the swapped components no longer hardcode the tokenized colors', () => {
    const files = [
      'AvatarPickerModal', 'ConfirmModal', 'CurrentTimeToggle', 'DayInfoBubbles', 'LayoutToggle',
      'ModeToggle', 'LockInModal', 'NotesToggle', 'NotesPanel', 'SegmentPopup', 'TaskListModal',
      'WeekDaySelector', 'WeekTaskListModal', 'WeekLinearGrid',
    ];
    const banned = /#1a1a1a|#3a3a3a|#1f9e9e|#e7fbf8|#d9d9d9/i;
    const offenders = files.filter((name) =>
      banned.test(readFileSync(join(SRC_DIR, 'clock', `${name}.tsx`), 'utf8'))
    );
    expect(offenders).toEqual([]);
  });
});
