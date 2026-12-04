import { describe, expect, it } from 'vitest';
import {
  addLocalDays,
  dayLabel,
  formatDuration,
  formatTime,
  localHour,
  startOfLocalDay,
  zoneOffsetMs,
} from './time';
import { wordsFor } from './testWords';

const ko = wordsFor('ko');
const tr = wordsFor('tr');
const en = wordsFor('en');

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

describe('desk wording', () => {
  const MIN = 60_000;

  it('writes a duration in minutes, hours and days, cut to whole minutes', () => {
    expect(formatDuration(45 * MIN + 59_000, tr)).toBe('45 dk');
    expect(formatDuration(3 * 60 * MIN, tr)).toBe('3 sa');
    expect(formatDuration(195 * MIN, tr)).toBe('3 sa 15 dk');
    expect(formatDuration(2 * 1440 * MIN, tr)).toBe('2 gün');
    expect(formatDuration((2 * 1440 + 5 * 60 + 30) * MIN, tr)).toBe('2 gün 5 sa');
  });

  it('writes the same duration in every language', () => {
    expect(formatDuration(195 * MIN, ko)).toBe('3시간 15분');
    expect(formatDuration(195 * MIN, en)).toBe('3 h 15 min');
    expect(formatDuration((2 * 1440 + 5 * 60) * MIN, ko)).toBe('2일 5시간');
  });

  it('never shows a negative duration (a status that just ended)', () => {
    expect(formatDuration(-5 * MIN, ko)).toBe('0분');
  });

  it('names today and tomorrow in the property zone', () => {
    // 21:15 on Dec 4 in Seoul.
    const now = new Date('2026-12-04T12:15:00Z');
    expect(dayLabel('2026-12-04T14:59:00Z', now, 'Asia/Seoul', ko)).toBe('오늘');
    expect(dayLabel('2026-12-04T15:00:00Z', now, 'Asia/Seoul', ko)).toBe('내일');
    expect(dayLabel('2026-12-04T15:00:00Z', now, 'Asia/Seoul', tr)).toBe('Yarın');
    expect(dayLabel('2026-12-06T15:00:00Z', now, 'Asia/Seoul', ko)).toBe('12월 7일 (월)');
    expect(dayLabel('2026-12-06T15:00:00Z', now, 'Asia/Seoul', tr)).toBe('7 Ara Pzt');
  });
});

describe('localHour', () => {
  it("reads the hour on the property's clock, midnight as 0", () => {
    expect(localHour('2026-12-04T15:00:00Z', 'Asia/Seoul')).toBe(0);
    expect(localHour('2026-12-04T21:30:00Z', 'Asia/Seoul')).toBe(6);
    expect(localHour('2026-12-04T09:00:00Z', 'Asia/Seoul')).toBe(18);
  });
});
