import type { RoomStatus } from '@/graphql/generated/graphql';

/** How far ahead the "free soon" row looks. */
export const SOON_HOURS = 2;

// Statuses that end in a sellable room: a stay checks out (then cleaning), or cleaning finishes.
// Maintenance and stop-sell are the owner's decision, so they are left out.
const FREEING: RoomStatus[] = ['OVERNIGHT', 'HOURLY', 'CLEANING'];

/** Rooms whose stay or cleaning ends within the next `hours`, soonest first. */
export function soonFree<R extends { status: RoomStatus; until?: string | null }>(
  rooms: R[],
  now: Date,
  hours = SOON_HOURS,
): R[] {
  const start = now.getTime();
  const end = start + hours * 3_600_000;
  return rooms
    .filter((room) => {
      if (!FREEING.includes(room.status) || !room.until) return false;
      const at = Date.parse(room.until);
      return at > start && at <= end;
    })
    .sort((a, b) => Date.parse(a.until!) - Date.parse(b.until!));
}
