import { describe, expect, it } from 'vitest';
import { boxFor, lineWeight, pointFor, ticks } from './geometry';

// A 48 hour window: 1 hour = 100 / 48 %.
const from = new Date('2026-12-06T15:00:00Z'); // 00:00 in Seoul
const to = new Date('2026-12-08T15:00:00Z');
const H = 100 / 48;

describe('boxFor', () => {
  it('places a hold inside the window by its share of the span', () => {
    const box = boxFor('2026-12-07T05:00:00Z', '2026-12-07T07:00:00Z', from, to);
    expect(box?.left).toBeCloseTo(14 * H);
    expect(box?.width).toBeCloseTo(2 * H);
    expect(box).toMatchObject({ cutStart: false, cutEnd: false });
  });

  it('cuts a hold that started before the window at the left edge', () => {
    const box = boxFor('2026-12-06T12:00:00Z', '2026-12-06T18:00:00Z', from, to);
    expect(box?.left).toBe(0);
    expect(box?.width).toBeCloseTo(3 * H);
    expect(box?.cutStart).toBe(true);
  });

  it('cuts a hold that ends after the window at the right edge', () => {
    const box = boxFor('2026-12-08T13:00:00Z', '2026-12-09T03:00:00Z', from, to);
    expect(box?.left).toBeCloseTo(46 * H);
    expect(box!.left + box!.width).toBeCloseTo(100);
    expect(box?.cutEnd).toBe(true);
  });

  it('fills the whole row for a block longer than the window', () => {
    expect(boxFor('2026-12-01T00:00:00Z', '2026-12-31T00:00:00Z', from, to)).toEqual({
      left: 0,
      width: 100,
      cutStart: true,
      cutEnd: true,
    });
  });

  it('draws nothing for a hold outside the window or touching only its edge', () => {
    expect(boxFor('2026-12-05T00:00:00Z', '2026-12-06T15:00:00Z', from, to)).toBeNull();
    expect(boxFor('2026-12-08T15:00:00Z', '2026-12-09T00:00:00Z', from, to)).toBeNull();
  });

  it('draws nothing for an empty cleaning buffer (end = occupiedEnd)', () => {
    expect(boxFor('2026-12-07T05:00:00Z', '2026-12-07T05:00:00Z', from, to)).toBeNull();
  });

  it('accepts Date objects as well as ISO strings', () => {
    expect(
      boxFor(new Date('2026-12-07T05:00:00Z'), new Date('2026-12-07T07:00:00Z'), from, to),
    ).toEqual(boxFor('2026-12-07T05:00:00Z', '2026-12-07T07:00:00Z', from, to));
  });
});

describe('pointFor', () => {
  it('puts "now" at its share of the window', () => {
    expect(pointFor(new Date('2026-12-07T03:00:00Z'), from, to)).toBeCloseTo(12 * H);
  });

  it('hides "now" outside the window', () => {
    expect(pointFor(new Date('2026-12-06T14:59:00Z'), from, to)).toBeNull();
    expect(pointFor(to, from, to)).toBeNull();
  });
});

describe('ticks', () => {
  it('draws a line every 3 hours from the start: 16 lines over 48 hours', () => {
    const lines = ticks(from, to, 3);
    expect(lines).toHaveLength(16);
    expect(lines[0]).toEqual({ at: from, left: 0 });
    expect(lines[8]?.left).toBeCloseTo(50);
  });

  it('draws a line every hour: 48 lines over 48 hours', () => {
    expect(ticks(from, to, 1)).toHaveLength(48);
  });

  it('returns nothing for an empty window', () => {
    expect(ticks(from, from, 3)).toEqual([]);
  });
});

describe('lineWeight', () => {
  it('makes midnight the strongest line, then 6 / 12 / 18, then the other hours', () => {
    expect(lineWeight(0)).toBe('day');
    expect([6, 12, 18].map(lineWeight)).toEqual(['quarter', 'quarter', 'quarter']);
    expect([1, 5, 13, 23].map(lineWeight)).toEqual(['hour', 'hour', 'hour', 'hour']);
  });
});
