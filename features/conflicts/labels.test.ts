import { describe, expect, it } from 'vitest';
import { productLabel, reasonLabel, resolutionLabel } from './labels';

describe('conflict labels', () => {
  it('writes the API codes in desk words', () => {
    expect(productLabel('OVERNIGHT')).toBe('Gecelik');
    expect(reasonLabel('NO_ROOM')).toBe('Oda yok');
    expect(resolutionLabel('ASSIGNED')).toBe('Odaya yerleşti');
    expect(resolutionLabel('CANCELLED')).toBe('İptal edildi');
  });

  it('shows an unknown code as it comes instead of hiding it', () => {
    expect(reasonLabel('NEW_REASON')).toBe('NEW_REASON');
    expect(resolutionLabel(null)).toBe('Çözüldü');
  });
});
