/** A last row holding a single tile (9 + 1) reads as a mistake rather than a layout. */
const hasLoneTile = (count: number, columns: number) => count > columns && count % columns === 1;

/**
 * One column count shared by every room type, when at most `fit` tiles fit in a row: as many as
 * fit, but stepping down a little when that would leave some type with a lone tile on its last
 * row (15 and 10 rooms with room for 9 → 8: 8 + 7 and 8 + 2, not 9 + 6 and 9 + 1).
 * On a narrow screen there is no room to step down, so a lone tile is accepted there.
 */
export function gridColumns(counts: number[], fit: number): number {
  const most = Math.max(1, ...counts);
  const max = Math.min(most, Math.max(1, Math.floor(fit)));
  const lowest = Math.max(2, Math.ceil(max * 0.6));
  for (let columns = max; columns >= lowest; columns--) {
    if (!counts.some((count) => hasLoneTile(count, columns))) return columns;
  }
  return max;
}
