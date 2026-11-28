export const LINEAR_START_HOUR = 7;
export const LINEAR_END_HOUR = 24;
export const HOUR_HEIGHT_PX = 44;

function clampHour(hour: number): number {
  return Math.min(LINEAR_END_HOUR, Math.max(LINEAR_START_HOUR, hour));
}

export function hourToOffset(hour: number): number {
  return (clampHour(hour) - LINEAR_START_HOUR) * HOUR_HEIGHT_PX;
}

/** Pixel offset within a column -> nearest whole-hour boundary, clamped to the grid. */
export function offsetToHour(offsetY: number): number {
  return clampHour(LINEAR_START_HOUR + Math.round(offsetY / HOUR_HEIGHT_PX));
}

/**
 * Range for a drag that started in hour cell `anchorHour` and currently sits at
 * hour boundary `currentHour`. Always spans at least the pressed cell.
 */
export function computeDragRange(
  anchorHour: number,
  currentHour: number
): { startHour: number; endHour: number } {
  const anchor = Math.min(LINEAR_END_HOUR - 1, clampHour(anchorHour));
  const current = clampHour(currentHour);
  if (current > anchor) return { startHour: anchor, endHour: current };
  if (current < anchor) return { startHour: current, endHour: anchor + 1 };
  return { startHour: anchor, endHour: anchor + 1 };
}

export function blockGeometry(segment: { startHour: number; endHour: number }): {
  top: number;
  height: number;
} {
  const top = hourToOffset(segment.startHour);
  const bottom = hourToOffset(segment.endHour);
  return { top, height: bottom - top };
}
