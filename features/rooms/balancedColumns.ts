/**
 * Columns for `count` tiles when at most `fit` fit in a row, spread so the rows differ by at most
 * one tile: 15 rooms with room for 12 → 2 rows of 8 + 7, not 12 + 3.
 */
export function balancedColumns(count: number, fit: number): number {
  if (count <= 0) return 1;
  const perRow = Math.max(1, Math.floor(fit));
  const rows = Math.ceil(count / perRow);
  return Math.ceil(count / rows);
}
