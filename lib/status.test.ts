import { describe, expect, it } from 'vitest';
import type { RoomStatus, SegmentKind } from '@/graphql/generated/graphql';
import { CLEANING_STYLE, STATUS_STYLES, segmentStyle, statusStyle } from './status';

// WCAG relative luminance and contrast ratio, to keep every label readable on its color.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const ALL_STATUSES: RoomStatus[] = [
  'FOR_SALE',
  'OVERNIGHT',
  'HOURLY',
  'CLEANING',
  'MAINTENANCE',
  'STOP_SELL',
];
const ALL_KINDS: SegmentKind[] = ['OVERNIGHT', 'HOURLY', 'MAINTENANCE', 'STOP_SELL'];

describe('status colors', () => {
  it('gives every status a label and a color', () => {
    expect(Object.keys(STATUS_STYLES).sort()).toEqual([...ALL_STATUSES].sort());
    for (const status of ALL_STATUSES) {
      expect(statusStyle(status).label).not.toBe('');
      expect(statusStyle(status).bg).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('never gives two statuses the same color', () => {
    const colors = ALL_STATUSES.map((s) => statusStyle(s).bg);
    expect(new Set(colors).size).toBe(colors.length);
  });

  it('keeps text readable on every color (WCAG AA, 4.5:1)', () => {
    for (const status of ALL_STATUSES) {
      const { bg, fg } = statusStyle(status);
      expect(contrast(bg, fg), status).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps the colored status word readable on its tile and on white (4.5:1)', () => {
    for (const status of ALL_STATUSES) {
      const { text, tint } = statusStyle(status);
      expect(contrast(text, tint), status).toBeGreaterThanOrEqual(4.5);
      expect(contrast(text, '#ffffff'), status).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('gives every status its own tile fill', () => {
    const tints = ALL_STATUSES.map((s) => statusStyle(s).tint);
    expect(new Set(tints).size).toBe(tints.length);
  });

  it('shows free rooms green and stop-sell red', () => {
    expect(statusStyle('FOR_SALE').bg).toBe('#2e7d32');
    expect(statusStyle('STOP_SELL').bg).toBe('#c62828');
  });

  it('draws a timeline bar in the color of the status it causes', () => {
    for (const kind of ALL_KINDS) expect(segmentStyle(kind)).toBe(statusStyle(kind));
    expect(CLEANING_STYLE).toBe(statusStyle('CLEANING'));
  });
});
