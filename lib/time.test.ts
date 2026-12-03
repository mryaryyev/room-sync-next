import { describe, expect, it } from 'vitest';
import { addLocalDays, formatTime, startOfLocalDay, zoneOffsetMs } from './time';

describe('property time zone', () => {
  it('knows Seoul is 9 hours ahead of UTC', () => {
    expect(zoneOffsetMs(new Date('2026-12-07T00:00:00Z'), 'Asia/Seoul')).toBe(9 * 3_600_000);
  });

  it('finds the start of the local day, not the UTC day', () => {
    // 23:30 UTC on the 6th is already 08:30 on the 7th in Seoul.
    expect(startOfLocalDay(new Date('2026-12-06T23:30:00Z'), 'Asia/Seoul').toISOString()).toBe(
      '2026-12-06T15:00:00.000Z',
    );
  });

  it('steps one local day at a time', () => {
    const today = new Date('2026-12-06T15:00:00Z');
    expect(addLocalDays(today, 1, 'Asia/Seoul').toISOString()).toBe('2026-12-07T15:00:00.000Z');
    expect(addLocalDays(today, 2, 'Asia/Seoul').toISOString()).toBe('2026-12-08T15:00:00.000Z');
  });

  it('handles a 23 hour day (clocks move forward in Berlin on 2026-03-29)', () => {
    const day = startOfLocalDay(new Date('2026-03-29T10:00:00Z'), 'Europe/Berlin');
    expect(day.toISOString()).toBe('2026-03-28T23:00:00.000Z');
    expect(addLocalDays(day, 1, 'Europe/Berlin').toISOString()).toBe('2026-03-29T22:00:00.000Z');
  });

  it('shows clock times in the property zone', () => {
    expect(formatTime('2026-12-07T05:00:00Z', 'Asia/Seoul')).toBe('14:00');
  });
});
