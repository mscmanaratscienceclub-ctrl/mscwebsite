import { adminSummary } from '@/libs/Content';
import { listEvents, listMembers, listSubmissions } from '@/libs/Store';
import type { WidgetData } from '@/utils/Stats';
import {
  countByDay,
  countByMonth,
  countNextMonths,
  countValues,
  startOfPeriod,
} from '@/utils/Stats';
import type { Widget, WidgetType } from '@/utils/Widgets';
import { periodDays } from '@/utils/Widgets';

export type { WidgetData } from '@/utils/Stats';

type OverviewTile = { key: string; value: number; sub: number };

async function registrationData(widget: Widget, now: Date): Promise<WidgetData> {
  const rows = await listSubmissions(widget.formId);
  const start = startOfPeriod(widget.period, now);
  const inPeriod = start ? rows.filter((row) => row.submittedAt >= start) : rows;
  const days = periodDays[widget.period];
  const series =
    days === null
      ? countByMonth(
          rows.map((row) => row.submittedAt),
          12,
          now,
        )
      : countByDay(
          inPeriod.map((row) => row.submittedAt),
          days,
          now,
        );
  return { kind: 'trend', total: inPeriod.length, series };
}

async function fieldData(widget: Widget): Promise<WidgetData> {
  if (!widget.formId || !widget.fieldKey) {
    return { kind: 'breakdown', total: 0, slices: [] };
  }
  const rows = await listSubmissions(widget.formId);
  const values = rows
    .map((row) => row.answers[widget.fieldKey ?? ''])
    .filter((value): value is string => Boolean(value));
  return { kind: 'breakdown', total: values.length, slices: countValues(values) };
}

async function divisionData(): Promise<WidgetData> {
  const rows = await listMembers();
  const values = rows.map((row) => row.division ?? '');
  return { kind: 'breakdown', total: values.length, slices: countValues(values) };
}

async function categoryData(): Promise<WidgetData> {
  const rows = await listEvents();
  const values = rows.map((row) => row.category);
  return { kind: 'breakdown', total: values.length, slices: countValues(values) };
}

async function eventData(now: Date): Promise<WidgetData> {
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const to = new Date(now.getFullYear(), now.getMonth() + 6, 1);
  const rows = await listEvents();
  const inRange = rows.filter((row) => row.startsAt >= from && row.startsAt < to);
  const series = countNextMonths(
    inRange.map((row) => row.startsAt),
    6,
    now,
  );
  return { kind: 'trend', total: inRange.length, series };
}

async function overviewData(): Promise<WidgetData> {
  const summary = await adminSummary();
  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);
  const tiles: OverviewTile[] = [
    { key: 'members', value: summary.members.length, sub: 0 },
    {
      key: 'posts',
      value: summary.posts.length,
      sub: summary.posts.filter((post) => post.status === 'published').length,
    },
    {
      key: 'events',
      value: summary.events.length,
      sub: summary.events.filter((event) => event.status === 'published').length,
    },
    {
      key: 'forms',
      value: summary.forms.length,
      sub: summary.forms.filter((form) => form.isOpen === 'true').length,
    },
    {
      key: 'responses',
      value: summary.submissions.length,
      sub: summary.submissions.filter((item) => item.submittedAt >= monthAgo).length,
    },
  ];
  return { kind: 'overview', tiles };
}

async function activityData(): Promise<WidgetData> {
  const summary = await adminSummary();
  const items = summary.submissions.slice(0, 8).map((item) => ({
    id: item.id,
    formName: item.formName,
    formSlug: item.formSlug,
    submittedAt: item.submittedAt.toISOString(),
  }));
  return { kind: 'activity', items };
}

/**
 * Computes the display data for one dashboard widget.
 * @param widget Widget configuration to resolve.
 * @param now Reference instant for period boundaries.
 * @returns Serializable display data for the widget.
 */
export async function widgetData(widget: Widget, now = new Date()): Promise<WidgetData> {
  const handlers: Record<WidgetType, () => Promise<WidgetData>> = {
    registrations: async () => await registrationData(widget, now),
    'field-breakdown': async () => await fieldData(widget),
    'members-division': async () => await divisionData(),
    'events-category': async () => await categoryData(),
    'events-month': async () => await eventData(now),
    'content-overview': async () => await overviewData(),
    'recent-activity': async () => await activityData(),
  };
  return await handlers[widget.type]();
}
