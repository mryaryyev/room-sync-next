import { describe, expect, it } from 'vitest';
import { bookingLabel } from './bookingLabel';

describe('bookingLabel', () => {
  it('drops the channel when the id already starts with it', () => {
    expect(bookingLabel({ channel: 'ota-b2', externalId: 'ota-b2-00021' })).toBe('ota-b2-00021');
  });

  it('keeps the channel when the id does not name it', () => {
    expect(bookingLabel({ channel: 'phone', externalId: 'R-17' })).toBe('phone · R-17');
  });
});
