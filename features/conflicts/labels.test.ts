import { describe, expect, it } from 'vitest';
import { wordsFor } from '@/lib/testWords';
import { productLabel, reasonLabel, resolutionLabel } from './labels';

const ko = wordsFor('ko');
const tr = wordsFor('tr');

describe('conflict labels', () => {
  it('writes the API codes in desk words', () => {
    expect(productLabel('OVERNIGHT', ko)).toBe('숙박');
    expect(productLabel('HOURLY', tr)).toBe('Saatlik');
    expect(reasonLabel('NO_ROOM', ko)).toBe('객실 없음');
    expect(resolutionLabel('ASSIGNED', tr)).toBe('Odaya yerleşti');
    expect(resolutionLabel('CANCELLED', ko)).toBe('취소됨');
  });

  it('shows an unknown code as it comes instead of hiding it', () => {
    expect(reasonLabel('NEW_REASON', ko)).toBe('NEW_REASON');
    expect(resolutionLabel(null, ko)).toBe('해결됨');
  });
});
