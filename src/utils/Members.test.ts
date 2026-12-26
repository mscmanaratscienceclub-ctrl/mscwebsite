import { describe, expect, it } from 'vitest';
import { currentLeadership, sortMembersByServedYear } from './Members';

describe('Members', () => {
  describe(currentLeadership, () => {
    it('keeps office holders from the newest served year only', () => {
      const members = [
        { name: 'Current lead', position: 'HOD', servedYear: 2026 },
        { name: 'Current member', position: 'Member', servedYear: 2026 },
        { name: 'Past lead', position: 'HOD', servedYear: 2025 },
      ];

      expect(currentLeadership(members).map((member) => member.name)).toStrictEqual([
        'Current lead',
      ]);
    });

    it('returns no leaders when years are missing', () => {
      const members = [{ name: 'Unassigned', position: 'HOD', servedYear: null }];

      expect(currentLeadership(members)).toStrictEqual([]);
    });
  });

  describe(sortMembersByServedYear, () => {
    it('orders the newest served year first', () => {
      const members = [
        { name: 'Older', sortOrder: 1, servedYear: 2025 },
        { name: 'Newest', sortOrder: 2, servedYear: 2026 },
      ];

      expect(sortMembersByServedYear(members).map((member) => member.name)).toStrictEqual([
        'Newest',
        'Older',
      ]);
    });

    it('keeps roster order within a year and places missing years last', () => {
      const members = [
        { name: 'Missing', sortOrder: 0, servedYear: null },
        { name: 'Second', sortOrder: 2, servedYear: 2026 },
        { name: 'First', sortOrder: 1, servedYear: 2026 },
      ];

      expect(sortMembersByServedYear(members).map((member) => member.name)).toStrictEqual([
        'First',
        'Second',
        'Missing',
      ]);
    });
  });
});
