import { toLocalDateKey } from '../lib/storage';

describe('toLocalDateKey', () => {
  it('formats dates as local YYYY-MM-DD keys', () => {
    expect(toLocalDateKey(new Date(2026, 5, 7))).toBe('2026-06-07');
  });
});
