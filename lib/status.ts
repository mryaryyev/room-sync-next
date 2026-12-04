import type { RoomStatus, SegmentKind } from '@/graphql/generated/graphql';

export interface StatusStyle {
  /** Background of the card or bar. */
  bg: string;
  /** Text on that background; every pair passes WCAG AA (4.5:1). */
  fg: string;
  /** The status written in color on its tint (and on white); also 4.5:1. */
  text: string;
  /** Light fill of a room tile in this status. */
  tint: string;
}

// One place for status colors (the names are in the translation files, `status.<STATUS>`): room cards and timeline bars read the same map, so "hourly" is
// the same purple everywhere. Record<RoomStatus, …> makes a new status in the schema a type error
// here until it gets a color.
export const STATUS_STYLES: Record<RoomStatus, StatusStyle> = {
  FOR_SALE: { bg: '#2e7d32', fg: '#ffffff', text: '#2e7d32', tint: '#e8f5e9' },
  OVERNIGHT: { bg: '#1565c0', fg: '#ffffff', text: '#1565c0', tint: '#e6f1fb' },
  HOURLY: { bg: '#6a1b9a', fg: '#ffffff', text: '#6a1b9a', tint: '#f3e9f8' },
  CLEANING: { bg: '#f9a825', fg: '#1a1a1a', text: '#7a4f00', tint: '#fdf1d6' },
  MAINTENANCE: { bg: '#546e7a', fg: '#ffffff', text: '#455a64', tint: '#eceff1' },
  STOP_SELL: {
    bg: '#c62828',
    fg: '#ffffff',
    text: '#c62828',
    tint: '#fdecec',
  },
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
