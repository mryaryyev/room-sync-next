import { addLocalDays, startOfLocalDay, zoneOffsetMs } from '@/lib/time';

const HOUR_MS = 3_600_000;
/** Hours kept behind "now": enough to see a room that just emptied or is being cleaned. */
export const HOURS_BEHIND = 2;
export const HOURS_SHOWN = 48;
/** How far the day buttons go, in days from today, both ways. */
export const MAX_DAYS_AWAY = 7;

export interface TimelineWindow {
  /**
   * What is drawn, always 48 hours: from a little before "now" (moving each full hour), or from
   * the midnight of a chosen day.
   */
  from: Date;
  to: Date;
  /** Start of every local day the drawn range touches, for the day names. */
  days: Date[];
  /**
   * What is asked from the API: whole local days around the drawn range. It changes once a day,
   * not every hour, so the query keeps the same variables (and cache entry) while the view moves.
   */
  fetchFrom: Date;
  fetchTo: Date;
}

/** Start of the hour on the property's clock (also right for zones with a :30 offset). */
function startOfLocalHour(instant: Date, timeZone: string): Date {
  const offset = zoneOffsetMs(instant, timeZone);
  const local = instant.getTime() + offset;
  return new Date(Math.floor(local / HOUR_MS) * HOUR_MS - offset);
}

/**
 * `day` null: the live view around "now". A number: the 48 hours from that day's midnight, counted
 * from today (0 today, -1 yesterday, 1 tomorrow).
 */
export function timelineWindow(
  now: Date,
  timeZone: string,
  day: number | null = null,
): TimelineWindow {
  const from =
    day === null
      ? new Date(startOfLocalHour(now, timeZone).getTime() - HOURS_BEHIND * HOUR_MS)
      : addLocalDays(startOfLocalDay(now, timeZone), day, timeZone);
  const to = new Date(from.getTime() + HOURS_SHOWN * HOUR_MS);

  const days: Date[] = [];
  for (let d = startOfLocalDay(from, timeZone); d < to; d = addLocalDays(d, 1, timeZone)) {
    days.push(d);
  }

  // `from` lies inside the first day, so three whole days always cover 48 hours after it.
  const fetchFrom = days[0] ?? from;
  return { from, to, days, fetchFrom, fetchTo: addLocalDays(fetchFrom, 3, timeZone) };
}
