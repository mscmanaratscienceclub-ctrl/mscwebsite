import { z } from 'zod';
import type { WidgetPeriod } from '@/utils/Widgets';
import { periodDays } from '@/utils/Widgets';

export type Bucket = { label: string; value: number };

export const widgetDataSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('trend'),
    total: z.number(),
    series: z.array(z.object({ label: z.string(), value: z.number() })),
  }),
  z.object({
    kind: z.literal('breakdown'),
    total: z.number(),
    slices: z.array(z.object({ label: z.string(), value: z.number() })),
  }),
  z.object({
    kind: z.literal('overview'),
    tiles: z.array(z.object({ key: z.string(), value: z.number(), sub: z.number() })),
  }),
  z.object({
    kind: z.literal('activity'),
    items: z.array(
      z.object({
        id: z.string(),
        formName: z.string(),
        formSlug: z.string(),
        submittedAt: z.string(),
      }),
    ),
  }),
]);

export type WidgetData = z.infer<typeof widgetDataSchema>;

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

const monthKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}`;

/**
 * Returns the inclusive lower bound of a reporting period, or null for all time.
 * @param period Reporting window selected on the widget.
 * @param now Reference instant, usually the current time.
 * @returns Midnight at the start of the window, or null.
 */
export function startOfPeriod(period: WidgetPeriod, now: Date) {
  const days = periodDays[period];
  if (days === null) {
    return null;
  }
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start;
}

/**
 * Counts dates into one bucket per day, ending today, with zero-filled gaps.
 * @param dates Submission or event timestamps to tally.
 * @param days Number of daily buckets to produce.
 * @param now Reference instant for the final bucket.
 * @returns Daily buckets ordered oldest to newest.
 */
export function countByDay(dates: Date[], days: number, now: Date): Bucket[] {
  const counts = new Map<string, number>();
  for (const date of dates) {
    const key = dayKey(date);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const buckets: Bucket[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - offset);
    buckets.push({
      label: day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      value: counts.get(dayKey(day)) ?? 0,
    });
  }
  return buckets;
}

function monthBuckets(counts: Map<string, number>, months: number, start: Date): Bucket[] {
  const buckets: Bucket[] = [];
  for (let offset = 0; offset < months; offset += 1) {
    const month = new Date(start.getFullYear(), start.getMonth() + offset, 1);
    const label = month.toLocaleDateString('en-GB', { month: 'short' });
    buckets.push({
      label: month.getMonth() === 0 ? `${label} ${month.getFullYear()}` : label,
      value: counts.get(monthKey(month)) ?? 0,
    });
  }
  return buckets;
}

/**
 * Counts dates into one bucket per calendar month, ending with the current month.
 * @param dates Submission or event timestamps to tally.
 * @param months Number of monthly buckets to produce.
 * @param now Reference instant for the final bucket.
 * @returns Monthly buckets ordered oldest to newest.
 */
export function countByMonth(dates: Date[], months: number, now: Date): Bucket[] {
  const counts = new Map<string, number>();
  for (const date of dates) {
    const key = monthKey(date);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return monthBuckets(
    counts,
    months,
    new Date(now.getFullYear(), now.getMonth() - (months - 1), 1),
  );
}

/**
 * Counts dates into one bucket per calendar month, starting with the current month.
 * @param dates Submission or event timestamps to tally.
 * @param months Number of monthly buckets to produce.
 * @param now Reference instant for the first bucket.
 * @returns Monthly buckets ordered current month first.
 */
export function countNextMonths(dates: Date[], months: number, now: Date): Bucket[] {
  const counts = new Map<string, number>();
  for (const date of dates) {
    const key = monthKey(date);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return monthBuckets(counts, months, new Date(now.getFullYear(), now.getMonth(), 1));
}

/**
 * Tallies string values, keeps the top entries, and folds the rest into one bucket.
 * @param values Raw answer or category strings.
 * @param limit Maximum number of buckets, including the folded tail.
 * @returns Buckets sorted by descending count.
 */
export function countValues(values: string[], limit = 8): Bucket[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  const sorted = [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .toSorted((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  if (sorted.length <= limit) {
    return sorted;
  }
  const head = sorted.slice(0, limit - 1);
  const rest = sorted.slice(limit - 1).reduce((total, item) => total + item.value, 0);
  return [...head, { label: 'Other', value: rest }];
}
