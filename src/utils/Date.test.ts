import { describe, expect, it } from 'vitest';
import { toDateTimeInput } from './Date';

describe('Date', () => {
  describe(toDateTimeInput, () => {
    it('formats a date as a local datetime-local value', () => {
      expect(toDateTimeInput(new Date(2026, 11, 5, 18, 30))).toBe('2026-12-05T18:30');
    });

    it('pads single-digit months, days, hours, and minutes', () => {
      expect(toDateTimeInput(new Date(2027, 0, 9, 4, 5))).toBe('2027-01-09T04:05');
    });

    it('returns an empty string for null', () => {
      expect(toDateTimeInput(null)).toBe('');
    });

    it('returns an empty string for a missing date', () => {
      expect(toDateTimeInput()).toBe('');
    });
  });
});
