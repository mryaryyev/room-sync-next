// Where things sit on the timeline, as percentages of the visible window [from, to).
// Plain math, no DOM: the component turns the numbers into `left` / `width` styles.

export interface Box {
  /** Distance from the window's start, 0–100. */
  left: number;
  /** 0–100; never reaches past the window. */
  width: number;
  /** The hold started before the window (drawn with a cut left edge). */
  cutStart: boolean;
  /** The hold ends after the window. */
  cutEnd: boolean;
}

const toMs = (t: string | Date) => (typeof t === 'string' ? Date.parse(t) : t.getTime());

/** The box for [start, end) clipped to the window, or null when nothing of it is visible. */
export function boxFor(start: string | Date, end: string | Date, from: Date, to: Date): Box | null {
  const windowStart = from.getTime();
  const span = to.getTime() - windowStart;
  if (span <= 0) return null;

  const s = toMs(start);
  const e = toMs(end);
  const visibleStart = Math.max(s, windowStart);
  const visibleEnd = Math.min(e, to.getTime());
  if (visibleEnd <= visibleStart) return null;

  return {
    left: ((visibleStart - windowStart) / span) * 100,
    width: ((visibleEnd - visibleStart) / span) * 100,
    cutStart: s < windowStart,
    cutEnd: e > to.getTime(),
  };
}

/** Position of a single moment (the "now" line), or null outside the window. */
export function pointFor(at: Date, from: Date, to: Date): number | null {
  const span = to.getTime() - from.getTime();
  if (span <= 0 || at < from || at >= to) return null;
  return ((at.getTime() - from.getTime()) / span) * 100;
}

export type LineWeight = 'day' | 'quarter' | 'hour';

/**
 * How strong an hour's grid line is: midnight splits the days, 6 / 12 / 18 split each day in
 * four, the other hours are faint so a block's start and end can be read without counting.
 */
export function lineWeight(hour: number): LineWeight {
  if (hour === 0) return 'day';
  return hour % 6 === 0 ? 'quarter' : 'hour';
}

/** Grid lines every `stepHours` from the window's start: their position and their moment. */
export function ticks(from: Date, to: Date, stepHours: number): { at: Date; left: number }[] {
  const step = stepHours * 3_600_000;
  const span = to.getTime() - from.getTime();
  if (span <= 0 || step <= 0) return [];
  const result: { at: Date; left: number }[] = [];
  for (let t = from.getTime(); t < to.getTime(); t += step) {
    result.push({ at: new Date(t), left: ((t - from.getTime()) / span) * 100 });
  }
  return result;
}
