import { describe, expect, test } from 'vitest';
import {
  HOUR_HEIGHT_PX,
  LINEAR_END_HOUR,
  LINEAR_START_HOUR,
  blockGeometry,
  computeDragRange,
  offsetToHour,
} from './linearGrid';

describe('linearGrid', () => {
  test('constants match the 7am-midnight, 44px-per-hour layout', () => {
    expect(LINEAR_START_HOUR).toBe(7);
    expect(LINEAR_END_HOUR).toBe(24);
    expect(HOUR_HEIGHT_PX).toBe(44);
  });

  test('offsetToHour rounds to the nearest half-hour boundary', () => {
    expect(offsetToHour(0)).toBe(7);
    expect(offsetToHour(22)).toBe(7.5);
    expect(offsetToHour(44)).toBe(8);
    expect(offsetToHour(66)).toBe(8.5);
    expect(offsetToHour(54)).toBe(8); // 2.45 half-hour steps rounds down
    expect(offsetToHour(56)).toBe(8.5); // 2.55 half-hour steps rounds up
  });

  test('offsetToHour clamps to the grid', () => {
    expect(offsetToHour(-50)).toBe(7);
    expect(offsetToHour(99999)).toBe(24);
  });

  test('computeDragRange covers the pressed half-hour cell for a plain click', () => {
    expect(computeDragRange(9, 9)).toEqual({ startHour: 9, endHour: 9.5 });
    expect(computeDragRange(9.5, 9.5)).toEqual({ startHour: 9.5, endHour: 10 });
  });

  test('computeDragRange extends downward to the pointer boundary', () => {
    expect(computeDragRange(9, 12)).toEqual({ startHour: 9, endHour: 12 });
    expect(computeDragRange(9, 10.5)).toEqual({ startHour: 9, endHour: 10.5 });
  });

  test('computeDragRange handles upward drags, keeping the pressed cell included', () => {
    expect(computeDragRange(12, 9)).toEqual({ startHour: 9, endHour: 12.5 });
  });

  test('computeDragRange clamps at the grid edges and stays at least half an hour', () => {
    expect(computeDragRange(23.5, 24)).toEqual({ startHour: 23.5, endHour: 24 });
    expect(computeDragRange(23.5, 99)).toEqual({ startHour: 23.5, endHour: 24 });
    expect(computeDragRange(24, 24)).toEqual({ startHour: 23.5, endHour: 24 });
    expect(computeDragRange(7, 0)).toEqual({ startHour: 7, endHour: 7.5 });
  });

  test('blockGeometry positions a half-hour segment at the right offset', () => {
    expect(blockGeometry({ startHour: 8.5, endHour: 9.5 })).toEqual({ top: 66, height: 44 });
  });

  test('blockGeometry handles a segment ending at midnight', () => {
    expect(blockGeometry({ startHour: 23, endHour: 24 })).toEqual({ top: 704, height: 44 });
  });

  test('blockGeometry clips a segment starting before 7am', () => {
    expect(blockGeometry({ startHour: 5, endHour: 9 })).toEqual({ top: 0, height: 88 });
  });
});
