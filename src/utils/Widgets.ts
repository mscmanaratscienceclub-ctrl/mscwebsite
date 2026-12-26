import { z } from 'zod';

export const widgetTypes = [
  'registrations',
  'field-breakdown',
  'members-division',
  'events-category',
  'events-month',
  'content-overview',
  'recent-activity',
] as const;

export type WidgetType = (typeof widgetTypes)[number];

export const widgetPeriods = ['7d', '30d', '90d', 'all'] as const;

export type WidgetPeriod = (typeof widgetPeriods)[number];

const chartKinds = ['bar', 'donut'] as const;

export type ChartKind = (typeof chartKinds)[number];

export type Widget = {
  id: string;
  type: WidgetType;
  period: WidgetPeriod;
  chart: ChartKind;
  formId?: string;
  fieldKey?: string;
  wide: boolean;
};

export const widgetsSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(64),
      type: z.enum(widgetTypes),
      period: z.enum(widgetPeriods),
      chart: z.enum(chartKinds),
      formId: z.string().max(64).optional(),
      fieldKey: z.string().max(64).optional(),
      wide: z.boolean(),
    }),
  )
  .max(12);

export const periodDays: Record<WidgetPeriod, number | null> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  all: null,
};

export const formBoundWidgets: WidgetType[] = ['registrations', 'field-breakdown'];

export const breakdownWidgets: WidgetType[] = [
  'field-breakdown',
  'members-division',
  'events-category',
];

type FormLike = { id: string; fields: { key: string; label: string; type: string }[] };

/**
 * Picks the most chart-worthy field of a form: options first, then short answers.
 * @param form Form whose fields should be inspected.
 * @returns The preferred field, or undefined when the form is missing or empty.
 */
export function preferredField(form?: FormLike) {
  const fields = form?.fields ?? [];
  return (
    fields.find((field) => field.type === 'select' || field.type === 'checkbox') ??
    fields.find((field) => field.type !== 'textarea') ??
    fields[0]
  );
}

/**
 * Builds the starter dashboard shown before an admin customizes their layout.
 * @param forms Available forms, newest first.
 * @returns The default widget layout.
 */
export function defaultWidgets(forms: FormLike[]): Widget[] {
  const [form] = forms;
  const field = preferredField(form);
  return [
    { id: 'overview', type: 'content-overview', period: '30d', chart: 'bar', wide: true },
    {
      id: 'registrations',
      type: 'registrations',
      period: '30d',
      chart: 'bar',
      formId: form?.id,
      wide: true,
    },
    {
      id: 'fields',
      type: 'field-breakdown',
      period: 'all',
      chart: 'donut',
      formId: form?.id,
      fieldKey: field?.key,
      wide: false,
    },
    { id: 'divisions', type: 'members-division', period: 'all', chart: 'donut', wide: false },
    { id: 'categories', type: 'events-category', period: 'all', chart: 'bar', wide: false },
    { id: 'activity', type: 'recent-activity', period: 'all', chart: 'bar', wide: false },
  ];
}

/**
 * Creates a widget of the given type with sensible defaults for the available forms.
 * @param type Widget kind to create.
 * @param forms Available forms, newest first.
 * @returns A new widget with a unique id.
 */
export function makeWidget(type: WidgetType, forms: FormLike[]): Widget {
  const [form] = forms;
  const field = preferredField(form);
  const base: Widget = {
    id: `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    period: type === 'registrations' ? '30d' : 'all',
    chart: type === 'events-category' ? 'bar' : 'donut',
    wide: type === 'content-overview' || type === 'registrations',
  };
  if (formBoundWidgets.includes(type)) {
    base.formId = form?.id;
  }
  if (type === 'field-breakdown') {
    base.fieldKey = field?.key;
  }
  return base;
}
