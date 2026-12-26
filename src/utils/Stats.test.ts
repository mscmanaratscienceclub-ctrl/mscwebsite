import { describe, expect, it } from 'vitest';
import {
  countByDay,
  countByMonth,
  countNextMonths,
  countValues,
  startOfPeriod,
} from '@/utils/Stats';

describe('Stats', () => {
  const now = new Date(2026, 10, 21, 15, 30);

  describe(startOfPeriod, () => {
    it('returns midnight at the start of a seven day window', () => {
      expect(startOfPeriod('7d', now)).toStrictEqual(new Date(2026, 10, 15, 0, 0));
    });

    it('returns null for the all time period', () => {
      expect(startOfPeriod('all', now)).toBeNull();
    });
  });

  describe(countByDay, () => {
    it('zero fills days without submissions', () => {
      const buckets = countByDay([new Date(2026, 10, 21, 9, 0)], 3, now);
      expect(buckets.map((bucket) => bucket.value)).toStrictEqual([0, 0, 1]);
    });

    it('groups several submissions on the same day', () => {
      const dates = [new Date(2026, 10, 20, 8, 0), new Date(2026, 10, 20, 18, 0)];
      const buckets = countByDay(dates, 2, now);
      expect(buckets[0]?.value).toBe(2);
      expect(buckets[1]?.value).toBe(0);
    });
  });

  describe(countByMonth, () => {
    it('labels the january bucket with its year', () => {
      const buckets = countByMonth([new Date(2026, 0, 9)], 12, now);
      expect(buckets[0]?.label).toBe('Dec');
      expect(buckets[1]?.label).toBe('Jan 2026');
      expect(buckets[1]?.value).toBe(1);
      expect(buckets.at(-1)?.label).toBe('Nov');
    });
  });

  describe(countNextMonths, () => {
    it('starts the series with the current month', () => {
      const buckets = countNextMonths([new Date(2026, 11, 9)], 3, now);
      expect(buckets.map((bucket) => bucket.label)).toStrictEqual(['Nov', 'Dec', 'Jan 2027']);
      expect(buckets.map((bucket) => bucket.value)).toStrictEqual([0, 1, 0]);
    });
  });

  describe(countValues, () => {
    it('sorts values by descending count', () => {
      const buckets = countValues(['Class 9', 'Class 10', 'Class 9']);
      expect(buckets).toStrictEqual([
        { label: 'Class 9', value: 2 },
        { label: 'Class 10', value: 1 },
      ]);
    });

    it('folds the tail into a single other bucket', () => {
      const values = Array.from({ length: 10 }, (_, index) => `Value ${index}`);
      const buckets = countValues(values, 4);
      expect(buckets).toHaveLength(4);
      expect(buckets.at(-1)).toStrictEqual({ label: 'Other', value: 7 });
    });
  });
});
