import { describe, expect, it } from 'vitest';
import { defaultWidgets, makeWidget, preferredField, widgetsSchema } from '@/utils/Widgets';

const form = {
  id: 'form-1',
  fields: [
    { key: 'bio', label: 'Bio', type: 'textarea' },
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'track', label: 'Track', type: 'select' },
  ],
};

describe('Dashboard widgets', () => {
  describe(preferredField, () => {
    it('prefers a select field over free text', () => {
      expect(preferredField(form)).toStrictEqual({
        key: 'track',
        label: 'Track',
        type: 'select',
      });
    });

    it('falls back to the first non-textarea field', () => {
      const withoutSelect = {
        ...form,
        fields: form.fields.filter((field) => field.type !== 'select'),
      };
      expect(preferredField(withoutSelect)?.key).toBe('name');
    });

    it('returns undefined without a form', () => {
      expect(preferredField()).toBeUndefined();
    });
  });

  describe(defaultWidgets, () => {
    it('builds a unique six-widget starter layout', () => {
      const widgets = defaultWidgets([form]);
      expect(widgets).toHaveLength(6);
      expect(new Set(widgets.map((widget) => widget.id)).size).toBe(6);
      expect(widgetsSchema.safeParse(widgets).success).toBeTruthy();
    });

    it('binds form widgets to the newest form and preferred field', () => {
      const widgets = defaultWidgets([form]);
      const registrations = widgets.find((widget) => widget.type === 'registrations');
      const breakdown = widgets.find((widget) => widget.type === 'field-breakdown');
      expect(registrations?.formId).toBe(form.id);
      expect(breakdown?.formId).toBe(form.id);
      expect(breakdown?.fieldKey).toBe('track');
    });
  });

  describe(makeWidget, () => {
    it('applies registration defaults', () => {
      const widget = makeWidget('registrations', [form]);
      expect(widget).toMatchObject({
        type: 'registrations',
        period: '30d',
        chart: 'donut',
        wide: true,
        formId: form.id,
      });
      expect(widget.id).toMatch(/^registrations-/u);
    });

    it('leaves form fields off unbound widgets', () => {
      const widget = makeWidget('members-division', []);
      expect(widget.formId).toBeUndefined();
      expect(widget.fieldKey).toBeUndefined();
      expect(widget.wide).toBeFalsy();
      expect(widget.period).toBe('all');
    });
  });

  describe('widget layout schema', () => {
    it('rejects more than twelve widgets', () => {
      const widgets = Array.from({ length: 13 }, (_, index) => ({
        id: `widget-${index}`,
        type: 'content-overview' as const,
        period: 'all' as const,
        chart: 'bar' as const,
        wide: false,
      }));
      expect(widgetsSchema.safeParse(widgets).success).toBeFalsy();
    });

    it('rejects an unsupported widget type', () => {
      expect(
        widgetsSchema.safeParse([
          { id: 'bad', type: 'unknown', period: 'all', chart: 'bar', wide: false },
        ]).success,
      ).toBeFalsy();
    });
  });
});
