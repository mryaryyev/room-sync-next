import { describe, expect, it } from 'vitest';
import type { RoomStatus } from '@/graphql/generated/graphql';
import { soonFree } from './soonFree';

const now = new Date('2026-12-04T06:00:00Z');
const room = (number: string, status: RoomStatus, until: string | null) => ({
  number,
  status,
  until,
});

describe('soonFree', () => {
  it('lists stays and cleanings ending within two hours, soonest first', () => {
    const rooms = [
      room('201', 'OVERNIGHT', '2026-12-04T07:30:00Z'),
      room('202', 'CLEANING', '2026-12-04T06:30:00Z'),
      room('203', 'HOURLY', '2026-12-04T08:00:00Z'), // exactly two hours: still in
    ];
    expect(soonFree(rooms, now).map((r) => r.number)).toEqual(['202', '201', '203']);
  });

  it('leaves out rooms freeing later, already past, free, or blocked by the owner', () => {
    const rooms = [
      room('204', 'OVERNIGHT', '2026-12-04T08:01:00Z'),
      room('205', 'CLEANING', '2026-12-04T05:59:00Z'),
      room('206', 'FOR_SALE', null),
      room('207', 'MAINTENANCE', '2026-12-04T06:30:00Z'),
      room('208', 'STOP_SELL', '2026-12-04T06:30:00Z'),
      room('209', 'HOURLY', null),
    ];
    expect(soonFree(rooms, now)).toEqual([]);
  });
});
