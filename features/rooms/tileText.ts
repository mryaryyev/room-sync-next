import type { RoomStatus } from '@/graphql/generated/graphql';
import type { Words } from '@/lib/i18n';
import { formatDay, formatTime } from '@/lib/time';

export interface TileRoom {
  status: RoomStatus;
  /** End of the current status (checkout, cleaning, block). */
  until?: string | null;
  /** Start of the next stay, for a room that is free now. */
  nextStartAt?: string | null;
}

export interface TileText {
  /** Upper line, "12월 4일 (금)"; empty when there is no time to show. */
  date: string;
  /** Lower line, one pattern for every status: "입실 20:00", "퇴실 12:00" or a single word. */
  text: string;
}

// The word says what happens at the time shown: the room is taken, freed, ready or reopened.
const AT_KEY: Record<RoomStatus, string> = {
  FOR_SALE: 'tile.checkIn',
  OVERNIGHT: 'tile.checkOut',
  HOURLY: 'tile.checkOut',
  CLEANING: 'tile.ready',
  MAINTENANCE: 'tile.reopen',
  STOP_SELL: 'tile.reopen',
};

/** What a room tile says, always as date over "<event> <time>" in the property's time zone. */
export function tileText(room: TileRoom, timeZone: string, { t, intl }: Words): TileText {
  const at = room.status === 'FOR_SALE' ? room.nextStartAt : room.until;
  if (!at) {
    // Free with nothing ahead, or a status without an end: the status name alone.
    return {
      date: '',
      text: room.status === 'FOR_SALE' ? t('tile.empty') : t(`status.${room.status}`),
    };
  }
  return {
    date: formatDay(at, timeZone, intl),
    text: t(AT_KEY[room.status], { time: formatTime(at, timeZone) }),
  };
}
