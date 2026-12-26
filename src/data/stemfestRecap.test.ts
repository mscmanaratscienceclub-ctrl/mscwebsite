import { describe, expect, it } from 'vitest';
import {
  classAttendance,
  eventEntries,
  genderAttendance,
  recapHeadline,
  schoolReach,
  signupSeries,
} from '@/data/stemfestRecap';

describe('STEM Fest recap numbers', () => {
  it('reconciles the headline totals', () => {
    expect(eventEntries.reduce((sum, row) => sum + row.value, 0)).toBe(recapHeadline.entries);
    expect(classAttendance.reduce((sum, row) => sum + row.marked, 0)).toBe(recapHeadline.present);
    expect(classAttendance.reduce((sum, row) => sum + row.total, 0)).toBe(recapHeadline.forms);
    expect(signupSeries.reduce((sum, point) => sum + point.value, 0)).toBe(recapHeadline.forms);
  });

  it('covers the full registration window', () => {
    expect(signupSeries).toHaveLength(24);
    expect(signupSeries[0]?.date).toBe('2026-09-21');
    expect(signupSeries.at(-1)?.date).toBe('2026-10-14');
    expect(Math.max(...signupSeries.map((point) => point.value))).toBe(174);
  });

  it('splits the field between host and visiting schools', () => {
    expect(schoolReach.hostForms + schoolReach.visitingForms).toBe(recapHeadline.forms);
    expect(schoolReach.distinct).toBe(recapHeadline.schools);
  });

  it('reconciles check-ins by gender', () => {
    expect(genderAttendance.reduce((sum, row) => sum + row.marked, 0)).toBe(recapHeadline.present);
  });

  it('keeps every attendance rate within bounds', () => {
    for (const row of [...classAttendance, ...genderAttendance]) {
      expect(row.marked).toBeLessThanOrEqual(row.total);
      expect(row.rate).toBeGreaterThanOrEqual(0);
      expect(row.rate).toBeLessThanOrEqual(100);
    }
  });
});
