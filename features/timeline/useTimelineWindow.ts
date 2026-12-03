import { useEffect, useMemo, useState } from 'react';
import { addLocalDays, startOfLocalDay } from '@/lib/time';

/**
 * Today and tomorrow in the property's zone, plus a clock for the "now" line that ticks each
 * minute. The window object only changes when the local date changes, so the timeline query
 * keeps the same variables (and cache entry) all day.
 */
export function useTimelineWindow(timeZone: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const todayMs = startOfLocalDay(now, timeZone).getTime();
  const range = useMemo(() => {
    const today = new Date(todayMs);
    const tomorrow = addLocalDays(today, 1, timeZone);
    return { from: today, to: addLocalDays(today, 2, timeZone), days: [today, tomorrow] };
  }, [todayMs, timeZone]);

  return { ...range, now };
}
