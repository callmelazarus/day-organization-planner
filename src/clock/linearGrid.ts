export const LINEAR_START_HOUR = 7;
export const LINEAR_END_HOUR = 24;
export const HOUR_HEIGHT_PX = 44;
export const SNAP_HOURS = 0.5;
const SNAP_HEIGHT_PX = HOUR_HEIGHT_PX * SNAP_HOURS;

function clampHour(hour: number): number {
  return Math.min(LINEAR_END_HOUR, Math.max(LINEAR_START_HOUR, hour));
}

export function hourToOffset(hour: number): number {
  return (clampHour(hour) - LINEAR_START_HOUR) * HOUR_HEIGHT_PX;
}

/** Pixel offset within a column -> nearest half-hour boundary, clamped to the grid. */
export function offsetToHour(offsetY: number): number {
  return clampHour(LINEAR_START_HOUR + Math.round(offsetY / SNAP_HEIGHT_PX) * SNAP_HOURS);
}

/** Pixel offset within a column -> the half-hour cell (its start hour) under the pointer. */
export function offsetToCell(offsetY: number): number {
  const cell = LINEAR_START_HOUR + Math.floor(offsetY / SNAP_HEIGHT_PX) * SNAP_HOURS;
  return Math.min(LINEAR_END_HOUR - SNAP_HOURS, Math.max(LINEAR_START_HOUR, cell));
}

/**
 * Range for a drag that started in half-hour cell `anchorHour` and currently sits at
 * half-hour boundary `currentHour`. Always spans at least the pressed cell.
 */
export function computeDragRange(
  anchorHour: number,
  currentHour: number
): { startHour: number; endHour: number } {
  const anchor = Math.min(LINEAR_END_HOUR - SNAP_HOURS, clampHour(anchorHour));
  const current = clampHour(currentHour);
  if (current > anchor) return { startHour: anchor, endHour: current };
  if (current < anchor) return { startHour: current, endHour: anchor + SNAP_HOURS };
  return { startHour: anchor, endHour: anchor + SNAP_HOURS };
}

export function blockGeometry(segment: { startHour: number; endHour: number }): {
  top: number;
  height: number;
} {
  const top = hourToOffset(segment.startHour);
  const bottom = hourToOffset(segment.endHour);
  return { top, height: bottom - top };
}
