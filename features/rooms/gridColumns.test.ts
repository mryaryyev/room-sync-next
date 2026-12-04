import { describe, expect, it } from 'vitest';
import { gridColumns } from './gridColumns';

describe('gridColumns', () => {
  it('fills the row when no type is left with a lone tile', () => {
    expect(gridColumns([15, 10, 5], 6)).toBe(6); // 6+6+3, 6+4, 5
    expect(gridColumns([12], 12)).toBe(12);
  });

  it('steps down to avoid a lone tile on a last row', () => {
    expect(gridColumns([15, 10, 5], 9)).toBe(8); // 9 would give Deluxe 9 + 1
    expect(gridColumns([15, 10, 5], 7)).toBe(6); // 7 would give Standard 7 + 7 + 1
  });

  it('never uses more columns than the largest type needs', () => {
    expect(gridColumns([5, 3], 12)).toBe(5);
  });

  it('accepts a lone tile when the screen is too narrow to avoid it', () => {
    expect(gridColumns([15, 10, 5], 2)).toBe(2); // phone: 7+1 rows of 2
    expect(gridColumns([15, 10, 5], 4)).toBe(4); // 3 still leaves 10 → 3+3+3+1
  });

  it('always gives at least one column', () => {
    expect(gridColumns([], 10)).toBe(1);
    expect(gridColumns([4], 0)).toBe(1);
  });
});
