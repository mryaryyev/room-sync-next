import { describe, expect, it } from 'vitest';
import { timelineWindow } from './timelineWindow';

const SEOUL = 'Asia/Seoul'; // UTC+9

describe('timelineWindow', () => {
  it('starts two full hours before now and shows 48 hours', () => {
    // 15:07 in Seoul
    const w = timelineWindow(new Date('2026-12-04T06:07:00Z'), SEOUL);
    expect(w.from).toEqual(new Date('2026-12-04T04:00:00Z')); // 13:00
    expect(w.to).toEqual(new Date('2026-12-06T04:00:00Z')); // 13:00 two days later
  });

  it('names every day it touches: three days from an afternoon start', () => {
    const w = timelineWindow(new Date('2026-12-04T06:07:00Z'), SEOUL);
    expect(w.days).toEqual([
      new Date('2026-12-03T15:00:00Z'), // 4 Dec 00:00
      new Date('2026-12-04T15:00:00Z'), // 5 Dec 00:00
      new Date('2026-12-05T15:00:00Z'), // 6 Dec 00:00
    ]);
  });

  it('fetches whole days, the same all day long', () => {
    const morning = timelineWindow(new Date('2026-12-04T00:30:00Z'), SEOUL); // 09:30
    const evening = timelineWindow(new Date('2026-12-04T13:59:00Z'), SEOUL); // 22:59
    expect(morning.fetchFrom).toEqual(new Date('2026-12-03T15:00:00Z'));
    expect(morning.fetchTo).toEqual(new Date('2026-12-06T15:00:00Z'));
    expect(evening.fetchFrom).toEqual(morning.fetchFrom);
    expect(evening.fetchTo).toEqual(morning.fetchTo);
    // The fetched days always cover what is drawn.
    expect(evening.to.getTime()).toBeLessThanOrEqual(evening.fetchTo.getTime());
  });

  it('starts on the day before when now is just after midnight', () => {
    const w = timelineWindow(new Date('2026-12-04T16:20:00Z'), SEOUL); // 5 Dec 01:20
    expect(w.from).toEqual(new Date('2026-12-04T14:00:00Z')); // 4 Dec 23:00
    expect(w.fetchFrom).toEqual(new Date('2026-12-03T15:00:00Z')); // 4 Dec 00:00
    expect(w.days[0]).toEqual(w.fetchFrom);
  });

  it('rounds to the hour on the local clock in a :30 zone', () => {
    // 15:07 in Kolkata (UTC+5:30)
    const w = timelineWindow(new Date('2026-12-04T09:37:00Z'), 'Asia/Kolkata');
    expect(w.from).toEqual(new Date('2026-12-04T07:30:00Z')); // 13:00 local
  });

  it("starts at the chosen day's midnight and still shows 48 hours", () => {
    const now = new Date('2026-12-04T06:07:00Z'); // 4 Dec 15:07
    const today = timelineWindow(now, SEOUL, 0);
    expect(today.from).toEqual(new Date('2026-12-03T15:00:00Z')); // 4 Dec 00:00
    expect(today.to).toEqual(new Date('2026-12-05T15:00:00Z')); // 6 Dec 00:00
    expect(today.days).toHaveLength(2);

    const yesterday = timelineWindow(now, SEOUL, -1);
    expect(yesterday.from).toEqual(new Date('2026-12-02T15:00:00Z')); // 3 Dec 00:00
    expect(yesterday.fetchFrom).toEqual(yesterday.from);
    expect(yesterday.to.getTime()).toBeLessThanOrEqual(yesterday.fetchTo.getTime());
  });
});
