import type { RoomStatus } from '@/graphql/generated/graphql';
import { formatDay, formatTime } from '@/lib/time';

export interface TileRoom {
  status: RoomStatus;
  /** End of the current status (checkout, cleaning, block). */
  until?: string | null;
  /** Start of the next stay, for a room that is free now. */
  nextStartAt?: string | null;
}

export interface TileText {
  /** Upper line, "4 Ara Per"; empty when there is no time to show. */
  date: string;
  /** Lower line, one pattern for every status: "Giriş 20:00", "Çıkış 12:00" or a single word. */
  text: string;
}

// The word says what happens at the time shown: the room is taken, freed, ready or reopened.
const UNTIL_WORD: Record<RoomStatus, string> = {
  FOR_SALE: 'Giriş',
  OVERNIGHT: 'Çıkış',
  HOURLY: 'Çıkış',
  CLEANING: 'Hazır',
  MAINTENANCE: 'Açılış',
  STOP_SELL: 'Açılış',
};

// Without a time: free with nothing ahead, or a block with no end.
const NO_TIME: Record<RoomStatus, string> = {
  FOR_SALE: 'Boş',
  OVERNIGHT: 'Dolu',
  HOURLY: 'Dolu',
  CLEANING: 'Temizlik',
  MAINTENANCE: 'Bakım',
  STOP_SELL: 'Satış kapalı',
};

/** What a room tile says, always as date over "<event> <time>" in the property's time zone. */
export function tileText(room: TileRoom, timeZone: string): TileText {
  const at = room.status === 'FOR_SALE' ? room.nextStartAt : room.until;
  if (!at) return { date: '', text: NO_TIME[room.status] };
  return {
    date: formatDay(at, timeZone),
    text: `${UNTIL_WORD[room.status]} ${formatTime(at, timeZone)}`,
  };
}
