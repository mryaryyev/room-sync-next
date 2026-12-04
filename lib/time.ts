// Times are shown in the property's own time zone, not the browser's: a front desk in Seoul
// reads "14:00" the same way wherever the screen is opened. Only Intl is used, no date library.
// Words and date formats follow the screen language (`Words`); clock times are 24 h in every one.
import type { Words } from './i18n';

const HOUR_MS = 3_600_000;

/** Wall-clock parts of `instant` in `timeZone`. */
function partsIn(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

/** How far `timeZone`'s wall clock is ahead of UTC at `instant`, in ms (Seoul: +9 h). */
export function zoneOffsetMs(instant: Date, timeZone: string): number {
  const p = partsIn(instant, timeZone);
  const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return wallAsUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** The instant the local day containing `instant` starts (00:00 in `timeZone`). */
export function startOfLocalDay(instant: Date, timeZone: string): Date {
  const p = partsIn(instant, timeZone);
  const midnightAsUtc = Date.UTC(p.year, p.month - 1, p.day);
  // First guess with today's offset, then correct once in case the offset changes that night (DST).
  const guess = midnightAsUtc - zoneOffsetMs(instant, timeZone);
  return new Date(midnightAsUtc - zoneOffsetMs(new Date(guess), timeZone));
}

/** Start of the local day `days` after the one starting at `dayStart`. */
export function addLocalDays(dayStart: Date, days: number, timeZone: string): Date {
  // Aim at noon so a 23 or 25 hour day still lands inside the right date.
  return startOfLocalDay(new Date(dayStart.getTime() + (days * 24 + 12) * HOUR_MS), timeZone);
}

/** The hour (0–23) on the property's clock, for the short hour labels of the timeline. */
export function localHour(iso: string | Date, timeZone: string): number {
  return Number(
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(
      new Date(iso),
    ),
  );
}

/** "14:05" in the property's zone; the same digits in every language. */
export function formatTime(iso: string | Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(iso));
}

/** "12월 3일 14:05" / "3 Ara 14:05" in the property's zone. */
export function formatDateTime(iso: string | Date, timeZone: string, intl: string): string {
  return new Intl.DateTimeFormat(intl, {
    timeZone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(iso));
}

/** "12월 3일 (목)" / "3 Ara Per" / "Thu, Dec 3" in the property's zone. */
export function formatDay(iso: string | Date, timeZone: string, intl: string): string {
  return new Intl.DateTimeFormat(intl, {
    timeZone,
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  }).format(new Date(iso));
}

const MINUTE_MS = 60_000;

/** "45분" / "3 sa 15 dk" / "2 d 5 h": a length of time for the desk, cut to whole minutes. */
export function formatDuration(ms: number, { t }: Words): string {
  const minutes = Math.max(0, Math.floor(ms / MINUTE_MS));
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  if (d > 0) return h > 0 ? t('duration.dayHour', { d, h }) : t('duration.day', { d });
  if (h > 0) return m > 0 ? t('duration.hourMin', { h, m }) : t('duration.hour', { h });
  return t('duration.min', { m });
}

/** "오늘", "내일" or the date: the local day of `iso` as seen from `now`. */
export function dayLabel(iso: string | Date, now: Date, timeZone: string, words: Words): string {
  const day = startOfLocalDay(new Date(iso), timeZone).getTime();
  const today = startOfLocalDay(now, timeZone);
  if (day === today.getTime()) return words.t('day.today');
  if (day === addLocalDays(today, 1, timeZone).getTime()) return words.t('day.tomorrow');
  return formatDay(iso, timeZone, words.intl);
}
