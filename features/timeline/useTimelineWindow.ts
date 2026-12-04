import { useMemo } from 'react';
import { addLocalDays, startOfLocalDay } from '@/lib/time';
import { useNow } from '@/lib/useNow';

/**
 * Today and tomorrow in the property's zone, plus a clock for the "now" line that ticks each
 * minute. The window object only changes when the local date changes, so the timeline query
 * keeps the same variables (and cache entry) all day.
 */
export function useTimelineWindow(timeZone: string) {
  const now = useNow();

  const todayMs = startOfLocalDay(now, timeZone).getTime();
  const range = useMemo(() => {
    const today = new Date(todayMs);
    const tomorrow = addLocalDays(today, 1, timeZone);
    return { from: today, to: addLocalDays(today, 2, timeZone), days: [today, tomorrow] };
  }, [todayMs, timeZone]);

  return { ...range, now };
}
