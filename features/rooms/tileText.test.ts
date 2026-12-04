import { describe, expect, it } from 'vitest';
import { wordsFor } from '@/lib/testWords';
import { tileText } from './tileText';

const TZ = 'Asia/Seoul';
const NOON_SAT = '2026-12-05T03:00:00.000Z'; // 12:00 in Seoul
const EVENING_FRI = '2026-12-04T11:00:00.000Z'; // 20:00 in Seoul
const ko = wordsFor('ko');
const en = wordsFor('en');

describe('tileText', () => {
  it('shows a free room with the next check-in', () => {
    expect(tileText({ status: 'FOR_SALE', nextStartAt: EVENING_FRI }, TZ, ko)).toEqual({
      date: '12월 4일 (금)',
      text: '입실 20:00',
    });
    expect(tileText({ status: 'FOR_SALE', nextStartAt: EVENING_FRI }, TZ, en)).toEqual({
      date: 'Fri, Dec 4',
      text: 'Check-in 20:00',
    });
  });

  it('shows a free room with nothing ahead as empty', () => {
    expect(tileText({ status: 'FOR_SALE', nextStartAt: null }, TZ, ko)).toEqual({
      date: '',
      text: '공실',
    });
  });

  it('shows the checkout of a taken room, overnight or hourly', () => {
    expect(tileText({ status: 'OVERNIGHT', until: NOON_SAT }, TZ, ko).text).toBe('퇴실 12:00');
    expect(tileText({ status: 'HOURLY', until: NOON_SAT }, TZ, en).text).toBe('Check-out 12:00');
    expect(tileText({ status: 'OVERNIGHT', until: NOON_SAT }, TZ, ko).date).toBe('12월 5일 (토)');
  });

  it('says when cleaning ends and when a block reopens', () => {
    expect(tileText({ status: 'CLEANING', until: NOON_SAT }, TZ, ko).text).toBe('청소완료 12:00');
    expect(tileText({ status: 'MAINTENANCE', until: NOON_SAT }, TZ, ko).text).toBe(
      '판매재개 12:00',
    );
    expect(tileText({ status: 'STOP_SELL', until: NOON_SAT }, TZ, en).text).toBe('Opens 12:00');
  });

  it('names a block that has no end', () => {
    expect(tileText({ status: 'STOP_SELL', until: null }, TZ, ko)).toEqual({
      date: '',
      text: '판매중지',
    });
  });
});
