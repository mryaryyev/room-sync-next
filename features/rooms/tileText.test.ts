import { describe, expect, it } from 'vitest';
import { tileText } from './tileText';

const TZ = 'Asia/Seoul';
// 2026-12-05 12:00 in Seoul.
const NOON_SAT = '2026-12-05T03:00:00.000Z';
const EVENING_FRI = '2026-12-04T11:00:00.000Z'; // 20:00 in Seoul

describe('tileText', () => {
  it('shows a free room with the next check-in', () => {
    expect(tileText({ status: 'FOR_SALE', nextStartAt: EVENING_FRI }, TZ)).toEqual({
      date: '4 Ara Cum',
      text: 'Giriş 20:00',
    });
  });

  it('shows "Boş" for a free room with nothing ahead', () => {
    expect(tileText({ status: 'FOR_SALE', nextStartAt: null }, TZ)).toEqual({
      date: '',
      text: 'Boş',
    });
  });

  it('shows the checkout of a taken room, overnight or hourly', () => {
    expect(tileText({ status: 'OVERNIGHT', until: NOON_SAT }, TZ).text).toBe('Çıkış 12:00');
    expect(tileText({ status: 'HOURLY', until: NOON_SAT }, TZ).text).toBe('Çıkış 12:00');
    expect(tileText({ status: 'OVERNIGHT', until: NOON_SAT }, TZ).date).toBe('5 Ara Cmt');
  });

  it('says when cleaning ends and when a block reopens', () => {
    expect(tileText({ status: 'CLEANING', until: NOON_SAT }, TZ).text).toBe('Hazır 12:00');
    expect(tileText({ status: 'MAINTENANCE', until: NOON_SAT }, TZ).text).toBe('Açılış 12:00');
    expect(tileText({ status: 'STOP_SELL', until: NOON_SAT }, TZ).text).toBe('Açılış 12:00');
  });

  it('names a block that has no end', () => {
    expect(tileText({ status: 'STOP_SELL', until: null }, TZ)).toEqual({
      date: '',
      text: 'Satış kapalı',
    });
  });
});
