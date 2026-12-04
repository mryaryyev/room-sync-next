import { describe, expect, it } from 'vitest';
import { balancedColumns } from './balancedColumns';

describe('balancedColumns', () => {
  it('keeps one row when everything fits', () => {
    expect(balancedColumns(5, 12)).toBe(5);
    expect(balancedColumns(12, 12)).toBe(12);
  });

  it('spreads the rooms evenly over the rows they need', () => {
    expect(balancedColumns(15, 12)).toBe(8); // 8 + 7
    expect(balancedColumns(10, 8)).toBe(5); // 5 + 5
    expect(balancedColumns(15, 2)).toBe(2); // phone: 2 per row
    expect(balancedColumns(15, 3)).toBe(3); // 5 rows of 3
  });

  it('always gives at least one column', () => {
    expect(balancedColumns(0, 10)).toBe(1);
    expect(balancedColumns(4, 0)).toBe(1);
  });
});
