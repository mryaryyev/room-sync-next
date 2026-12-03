import type { RoomStatus, SegmentKind } from '@/graphql/generated/graphql';

export interface StatusStyle {
  label: string;
  /** Background of the card or bar. */
  bg: string;
  /** Text on that background; every pair passes WCAG AA (4.5:1). */
  fg: string;
}

// One place for status colors: room cards and timeline bars read the same map, so "hourly" is
// the same purple everywhere. Record<RoomStatus, …> makes a new status in the schema a type error
// here until it gets a color.
export const STATUS_STYLES: Record<RoomStatus, StatusStyle> = {
  FOR_SALE: { label: 'Satışta', bg: '#2e7d32', fg: '#ffffff' },
  OVERNIGHT: { label: 'Gecelik', bg: '#1565c0', fg: '#ffffff' },
  HOURLY: { label: 'Saatlik', bg: '#6a1b9a', fg: '#ffffff' },
  CLEANING: { label: 'Temizlik', bg: '#f9a825', fg: '#1a1a1a' },
  MAINTENANCE: { label: 'Bakım', bg: '#546e7a', fg: '#ffffff' },
  STOP_SELL: { label: 'Satış kapalı', bg: '#c62828', fg: '#ffffff' },
};

export function statusStyle(status: RoomStatus): StatusStyle {
  return STATUS_STYLES[status];
}

/** Timeline bars: a segment kind is drawn like the room status it causes. */
export function segmentStyle(kind: SegmentKind): StatusStyle {
  return STATUS_STYLES[kind];
}

/** The cleaning buffer after a stay (end → occupiedEnd). */
export const CLEANING_STYLE = STATUS_STYLES.CLEANING;
