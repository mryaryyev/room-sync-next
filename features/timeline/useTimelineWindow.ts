import { useMemo } from 'react';
import { useNow } from '@/lib/useNow';
import { timelineWindow } from './timelineWindow';

/**
 * The timeline's range (see `timelineWindow`) plus a clock for the "now" line that ticks each
 * minute. The range object only changes when a new hour starts or another day is chosen, so the
 * bars are not recomputed every minute.
 */
export function useTimelineWindow(timeZone: string, day: number | null) {
  const now = useNow();
  const hour = Math.floor(now.getTime() / 3_600_000);
  const range = useMemo(
    () => timelineWindow(new Date(hour * 3_600_000), timeZone, day),
    [hour, timeZone, day],
  );
  return { ...range, now };
}
