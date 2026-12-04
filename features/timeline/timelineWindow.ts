import { addLocalDays, startOfLocalDay, zoneOffsetMs } from '@/lib/time';

const HOUR_MS = 3_600_000;
/** Hours kept behind "now": enough to see a room that just emptied or is being cleaned. */
export const HOURS_BEHIND = 2;
export const HOURS_SHOWN = 48;

export interface TimelineWindow {
  /** What is drawn: from a little before "now" to 48 hours on, moving each full hour. */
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

export function timelineWindow(now: Date, timeZone: string): TimelineWindow {
  const from = new Date(startOfLocalHour(now, timeZone).getTime() - HOURS_BEHIND * HOUR_MS);
  const to = new Date(from.getTime() + HOURS_SHOWN * HOUR_MS);

  const days: Date[] = [];
  for (let day = startOfLocalDay(from, timeZone); day < to; day = addLocalDays(day, 1, timeZone)) {
    days.push(day);
  }

  // `from` lies inside the first day, so three whole days always cover 48 hours after it.
  const fetchFrom = days[0] ?? from;
  return { from, to, days, fetchFrom, fetchTo: addLocalDays(fetchFrom, 3, timeZone) };
}
