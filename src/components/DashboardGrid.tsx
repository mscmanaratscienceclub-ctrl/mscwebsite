'use client';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { resetDashboard, saveDashboard } from '@/actions/dashboard';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { TrendChart } from '@/components/charts/TrendChart';
import type { WidgetData } from '@/libs/Stats';
import { widgetDataSchema } from '@/utils/Stats';
import type { ChartKind, Widget, WidgetType } from '@/utils/Widgets';
import {
  breakdownWidgets,
  defaultWidgets,
  formBoundWidgets,
  makeWidget,
  preferredField,
  widgetPeriods,
  widgetTypes,
} from '@/utils/Widgets';

type FormOption = {
  id: string;
  name: string;
  fields: { key: string; label: string; type: string }[];
};

const chartOptions: ChartKind[] = ['bar', 'donut'];

function OverviewTiles(props: { tiles: { key: string; value: number; sub: number }[] }) {
  const t = useTranslations('Dashboard');
  const labels: Record<string, string> = {
    members: t('tile_members'),
    posts: t('tile_posts'),
    events: t('tile_events'),
    forms: t('tile_forms'),
    responses: t('tile_responses'),
  };
  const subs: Record<string, string> = {
    members: t('tile_members_sub'),
    posts: t('tile_posts_sub', { count: props.tiles[1]?.sub ?? 0 }),
    events: t('tile_events_sub', { count: props.tiles[2]?.sub ?? 0 }),
    forms: t('tile_forms_sub', { count: props.tiles[3]?.sub ?? 0 }),
    responses: t('tile_responses_sub', { count: props.tiles[4]?.sub ?? 0 }),
  };
  return (
    <div className="overview-tiles">
      {props.tiles.map((tile, index) => (
        <div className="overview-tile" key={tile.key}>
          <span className="overview-tile__index">{String(index + 1).padStart(2, '0')}</span>
          <strong>{tile.value}</strong>
          <span className="overview-tile__label">{labels[tile.key]}</span>
          <em>{subs[tile.key]}</em>
        </div>
      ))}
    </div>
  );
}

function ActivityFeed(props: { items: { id: string; formName: string; submittedAt: string }[] }) {
  const t = useTranslations('Dashboard');
  if (props.items.length === 0) {
    return <p className="muted widget-message">{t('activity_empty')}</p>;
  }
  return (
    <ul className="activity-list widget-activity">
      {props.items.map((entry) => (
        <li key={entry.id}>
          <Link className="activity-form" href="/admin/responses">
            {entry.formName}
          </Link>
          <span className="activity-date">
            {new Date(entry.submittedAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}

function TrendBody(props: { widget: Widget; data: Extract<WidgetData, { kind: 'trend' }> }) {
  const t = useTranslations('Dashboard');
  const totalLabel =
    props.widget.type === 'registrations'
      ? t('total_responses', { count: props.data.total })
      : t('total_events', { count: props.data.total });
  const ariaLabel =
    props.widget.type === 'registrations' ? t('type_registrations') : t('type_events_month');
  const hasActivity = props.data.series.some((item) => item.value > 0);
  return (
    <div className="trend-body">
      <p className="big-number">
        {props.data.total}
        <span>{totalLabel}</span>
      </p>
      {props.data.series.length > 0 && hasActivity ? (
        <TrendChart data={props.data.series} ariaLabel={ariaLabel} />
      ) : (
        <div className="trend-empty">
          <span className="trend-empty__baseline" aria-hidden="true" />
          <p>{props.data.series.length > 0 ? t('no_activity') : t('empty_data')}</p>
        </div>
      )}
    </div>
  );
}

function BreakdownBody(props: {
  widget: Widget;
  data: Extract<WidgetData, { kind: 'breakdown' }>;
}) {
  const t = useTranslations('Dashboard');
  const slices = props.data.slices.map((slice) => ({
    ...slice,
    label: slice.label === 'Other' ? t('slice_other') : slice.label || t('no_division'),
  }));
  if (slices.length === 0) {
    return <p className="muted widget-message">{t('empty_data')}</p>;
  }
  const centerLabels: Record<string, string> = {
    'field-breakdown': t('center_answers'),
    'members-division': t('center_members'),
    'events-category': t('center_events'),
  };
  const ariaLabels: Record<string, string> = {
    'field-breakdown': t('type_field_breakdown'),
    'members-division': t('type_members_division'),
    'events-category': t('type_events_category'),
  };
  const ariaLabel = ariaLabels[props.widget.type] ?? t('type_field_breakdown');
  if (props.widget.chart === 'donut') {
    return (
      <DonutChart
        data={slices}
        ariaLabel={ariaLabel}
        centerLabel={centerLabels[props.widget.type] ?? t('center_answers')}
      />
    );
  }
  return <BarChart data={slices} ariaLabel={ariaLabel} />;
}

function WidgetBody(props: {
  widget: Widget;
  data: WidgetData | undefined;
  loading: boolean;
  failed: boolean;
}) {
  const t = useTranslations('Dashboard');
  if (props.loading) {
    return (
      <div className="widget-skeleton" aria-label={t('loading')}>
        <span />
        <span />
        <span />
      </div>
    );
  }
  if (props.failed) {
    return <p className="muted widget-message">{t('load_error')}</p>;
  }
  const item = props.data;
  if (!item) {
    return <p className="muted widget-message">{t('empty_data')}</p>;
  }
  if (item.kind === 'overview') {
    return <OverviewTiles tiles={item.tiles} />;
  }
  if (item.kind === 'activity') {
    return <ActivityFeed items={item.items} />;
  }
  if (item.kind === 'trend') {
    return <TrendBody widget={props.widget} data={item} />;
  }
  return <BreakdownBody widget={props.widget} data={item} />;
}

function WidgetControls(props: {
  widget: Widget;
  forms: FormOption[];
  onUpdate: (id: string, patch: Partial<Widget>) => void;
  onFormChange: (widget: Widget, formId: string) => void;
}) {
  const t = useTranslations('Dashboard');
  const { widget } = props;
  const formBound = formBoundWidgets.includes(widget.type);
  const breakdown = breakdownWidgets.includes(widget.type);
  const showPeriod = widget.type === 'registrations';
  if (!formBound && !breakdown && !showPeriod) {
    return null;
  }
  const activeForm = props.forms.find((form) => form.id === widget.formId);
  const periodLabels = {
    '7d': t('period_7d'),
    '30d': t('period_30d'),
    '90d': t('period_90d'),
    all: t('period_all'),
  };
  return (
    <div className="widget-controls">
      {formBound && (
        <label className="widget-control">
          <span>{t('control_form')}</span>
          <select
            value={widget.formId ?? ''}
            onChange={(event) => {
              props.onFormChange(widget, event.target.value);
            }}
          >
            {widget.type === 'registrations' && <option value="">{t('form_all')}</option>}
            {props.forms.map((form) => (
              <option key={form.id} value={form.id}>
                {form.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {widget.type === 'field-breakdown' && activeForm && (
        <label className="widget-control">
          <span>{t('control_field')}</span>
          <select
            value={widget.fieldKey ?? ''}
            onChange={(event) => {
              props.onUpdate(widget.id, { fieldKey: event.target.value });
            }}
          >
            {activeForm.fields.map((field) => (
              <option key={field.key} value={field.key}>
                {field.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {showPeriod && (
        <label className="widget-control">
          <span>{t('control_period')}</span>
          <select
            value={widget.period}
            onChange={(event) => {
              const period = widgetPeriods.find((candidate) => candidate === event.target.value);
              if (period) {
                props.onUpdate(widget.id, { period });
              }
            }}
          >
            {widgetPeriods.map((period) => (
              <option key={period} value={period}>
                {periodLabels[period]}
              </option>
            ))}
          </select>
        </label>
      )}
      {breakdown && (
        <div className="widget-control">
          <span>{t('control_chart')}</span>
          <div className="chart-toggle">
            {chartOptions.map((kind) => (
              <button
                key={kind}
                type="button"
                className={widget.chart === kind ? 'chart-toggle-btn active' : 'chart-toggle-btn'}
                aria-pressed={widget.chart === kind}
                onClick={() => {
                  props.onUpdate(widget.id, { chart: kind });
                }}
              >
                {kind === 'bar' ? t('chart_bar') : t('chart_donut')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WidgetPicker(props: { onClose: () => void; onAdd: (type: WidgetType) => void }) {
  const t = useTranslations('Dashboard');
  const typeLabels: Record<WidgetType, string> = {
    registrations: t('type_registrations'),
    'field-breakdown': t('type_field_breakdown'),
    'members-division': t('type_members_division'),
    'events-category': t('type_events_category'),
    'events-month': t('type_events_month'),
    'content-overview': t('type_content_overview'),
    'recent-activity': t('type_recent_activity'),
  };
  const typeDescriptions: Record<WidgetType, string> = {
    registrations: t('desc_registrations'),
    'field-breakdown': t('desc_field_breakdown'),
    'members-division': t('desc_members_division'),
    'events-category': t('desc_events_category'),
    'events-month': t('desc_events_month'),
    'content-overview': t('desc_content_overview'),
    'recent-activity': t('desc_recent_activity'),
  };
  const attachEscape = (node: HTMLElement | null) => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        props.onClose();
      }
    };
    if (node) {
      window.addEventListener('keydown', onKey);
    }
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  };
  return (
    <div className="picker-scrim">
      <button
        type="button"
        className="scrim-dismiss"
        aria-label={t('picker_close')}
        onClick={() => {
          props.onClose();
        }}
      />
      <section className="picker-panel" aria-label={t('picker_title')} ref={attachEscape}>
        <div className="picker-head">
          <h2>{t('picker_title')}</h2>
          <button
            type="button"
            className="widget-tool"
            autoFocus
            aria-label={t('picker_close')}
            onClick={() => {
              props.onClose();
            }}
          >
            ✕
          </button>
        </div>
        <ul className="picker-list">
          {widgetTypes.map((type) => (
            <li key={type}>
              <button
                type="button"
                className="picker-item"
                onClick={() => {
                  props.onAdd(type);
                }}
              >
                <strong>{typeLabels[type]}</strong>
                <span>{typeDescriptions[type]}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function DashboardGrid(props: {
  widgets: Widget[];
  initialData: Record<string, WidgetData>;
  forms: FormOption[];
  initialEdit: boolean;
  initialAdd: boolean;
}) {
  const t = useTranslations('Dashboard');
  const [widgets, setWidgets] = useState(props.widgets);
  const [data, setData] = useState(props.initialData);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const [edit, setEdit] = useState(props.initialEdit);
  const [pickerOpen, setPickerOpen] = useState(props.initialAdd);
  const [dragId, setDragId] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{ widget: Widget; index: number } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [, startTransition] = useTransition();

  const typeLabels: Record<WidgetType, string> = {
    registrations: t('type_registrations'),
    'field-breakdown': t('type_field_breakdown'),
    'members-division': t('type_members_division'),
    'events-category': t('type_events_category'),
    'events-month': t('type_events_month'),
    'content-overview': t('type_content_overview'),
    'recent-activity': t('type_recent_activity'),
  };

  const persist = (next: Widget[]) => {
    setWidgets(next);
    startTransition(async () => {
      await saveDashboard(next);
    });
  };

  const refresh = async (widget: Widget) => {
    setLoading((prev) => ({ ...prev, [widget.id]: true }));
    setFailed((prev) => ({ ...prev, [widget.id]: false }));
    const params = new URLSearchParams({ type: widget.type, period: widget.period });
    if (widget.formId) {
      params.set('formId', widget.formId);
    }
    if (widget.fieldKey) {
      params.set('fieldKey', widget.fieldKey);
    }
    try {
      const response = await fetch(`/api/admin/stats?${params.toString()}`);
      const body: unknown = await response.json();
      const parsed = widgetDataSchema.safeParse(
        body && typeof body === 'object' && 'data' in body ? body.data : undefined,
      );
      if (!response.ok || !parsed.success) {
        setFailed((prev) => ({ ...prev, [widget.id]: true }));
        return;
      }
      setData((prev) => ({ ...prev, [widget.id]: parsed.data }));
    } catch {
      setFailed((prev) => ({ ...prev, [widget.id]: true }));
    } finally {
      setLoading((prev) => ({ ...prev, [widget.id]: false }));
    }
  };

  const updateWidget = (id: string, patch: Partial<Widget>) => {
    const next = widgets.map((widget) => (widget.id === id ? { ...widget, ...patch } : widget));
    const updated = next.find((widget) => widget.id === id);
    persist(next);
    if (updated && ('period' in patch || 'formId' in patch || 'fieldKey' in patch)) {
      void refresh(updated);
    }
  };

  const changeForm = (widget: Widget, formId: string) => {
    const form = props.forms.find((item) => item.id === formId);
    const patch: Partial<Widget> = { formId: formId || undefined };
    if (widget.type === 'field-breakdown') {
      patch.fieldKey = preferredField(form)?.key;
    }
    updateWidget(widget.id, patch);
  };

  const addWidget = (type: WidgetType) => {
    const widget = makeWidget(type, props.forms);
    persist([...widgets, widget]);
    setPickerOpen(false);
    void refresh(widget);
  };

  const removeWidget = (id: string) => {
    const index = widgets.findIndex((widget) => widget.id === id);
    const widget = widgets[index];
    if (!widget) {
      return;
    }
    setRemoved({ widget, index });
    persist(widgets.filter((item) => item.id !== id));
  };

  const undoRemove = () => {
    if (!removed) {
      return;
    }
    const next = [...widgets];
    next.splice(Math.min(removed.index, next.length), 0, removed.widget);
    setRemoved(null);
    persist(next);
  };

  const resetLayout = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    setRemoved(null);
    startTransition(async () => {
      await resetDashboard();
      const fresh = defaultWidgets(props.forms);
      setWidgets(fresh);
      setData({});
      for (const widget of fresh) {
        void refresh(widget);
      }
    });
  };

  const handleDragOver = (event: React.DragEvent, overId: string) => {
    event.preventDefault();
    if (!dragId || dragId === overId) {
      return;
    }
    setWidgets((prev) => {
      const from = prev.findIndex((widget) => widget.id === dragId);
      const to = prev.findIndex((widget) => widget.id === overId);
      if (from === -1 || to === -1) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      if (moved) {
        next.splice(to, 0, moved);
      }
      return next;
    });
  };

  const moveWidget = (id: string, delta: number) => {
    const from = widgets.findIndex((widget) => widget.id === id);
    const to = from + delta;
    if (from === -1 || to < 0 || to >= widgets.length) {
      return;
    }
    const next = [...widgets];
    const [moved] = next.splice(from, 1);
    if (moved) {
      next.splice(to, 0, moved);
    }
    persist(next);
  };

  return (
    <div className="dashboard">
      <div className="dash-toolbar">
        <div className="dash-toolbar-actions">
          <button
            type="button"
            className={edit ? 'button' : 'button button-ghost'}
            onClick={() => {
              setEdit(!edit);
              setConfirmReset(false);
            }}
          >
            {edit ? t('done') : t('customize')}
          </button>
          <button
            type="button"
            className="button button-ghost"
            onClick={() => {
              setPickerOpen(true);
            }}
          >
            {t('add_widget')}
          </button>
          {edit && (
            <button type="button" className="button button-ghost" onClick={resetLayout}>
              {confirmReset ? t('reset_confirm') : t('reset')}
            </button>
          )}
          {removed && (
            <button type="button" className="undo-chip" onClick={undoRemove}>
              {t('undo', { name: typeLabels[removed.widget.type] })}
            </button>
          )}
        </div>
        <p className="dash-hint">
          {t('palette_hint')} <kbd>K</kbd>
        </p>
      </div>
      {widgets.length === 0 ? (
        <div className="dash-empty">
          <p>{t('empty_dashboard')}</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setPickerOpen(true);
            }}
          >
            {t('add_widget')}
          </button>
        </div>
      ) : (
        <div className={edit ? 'dash-grid editing' : 'dash-grid'}>
          {widgets.map((widget, index) => {
            const activeForm = props.forms.find((form) => form.id === widget.formId);
            return (
              // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- pointer drag-to-reorder card; keyboard users reorder with arrow keys on the drag handle
              <section
                key={widget.id}
                className={widget.wide ? 'widget wide' : 'widget'}
                data-widget={widget.type}
                style={{ animationDelay: `${index * 70}ms` }}
                draggable={edit}
                onDragStart={(event) => {
                  setDragId(widget.id);
                  event.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(event) => {
                  handleDragOver(event, widget.id);
                }}
                onDragEnd={() => {
                  setDragId(null);
                  persist(widgets);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                }}
                aria-label={typeLabels[widget.type]}
              >
                <header className="widget-head">
                  <div className="widget-heading">
                    {edit && (
                      <button
                        type="button"
                        className="drag-handle"
                        title={t('drag_hint')}
                        aria-label={t('drag_hint')}
                        onKeyDown={(event) => {
                          if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                            event.preventDefault();
                            moveWidget(widget.id, -1);
                          } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                            event.preventDefault();
                            moveWidget(widget.id, 1);
                          }
                        }}
                      >
                        ⠿
                      </button>
                    )}
                    <div>
                      <h2 className="widget-title">{typeLabels[widget.type]}</h2>
                      {activeForm && formBoundWidgets.includes(widget.type) && (
                        <p className="widget-sub">{activeForm.name}</p>
                      )}
                    </div>
                  </div>
                  {edit && (
                    <div className="widget-tools">
                      <button
                        type="button"
                        className="widget-tool"
                        aria-pressed={widget.wide}
                        title={widget.wide ? t('make_half') : t('make_wide')}
                        onClick={() => {
                          updateWidget(widget.id, { wide: !widget.wide });
                        }}
                      >
                        {widget.wide ? '▭' : '▭▭'}
                      </button>
                      <button
                        type="button"
                        className="widget-tool danger"
                        title={t('remove')}
                        aria-label={t('remove')}
                        onClick={() => {
                          removeWidget(widget.id);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </header>
                <WidgetControls
                  widget={widget}
                  forms={props.forms}
                  onUpdate={updateWidget}
                  onFormChange={changeForm}
                />
                <div className="widget-body">
                  <WidgetBody
                    widget={widget}
                    data={data[widget.id]}
                    loading={Boolean(loading[widget.id])}
                    failed={Boolean(failed[widget.id])}
                  />
                </div>
              </section>
            );
          })}
        </div>
      )}
      {pickerOpen && (
        <WidgetPicker
          onClose={() => {
            setPickerOpen(false);
          }}
          onAdd={addWidget}
        />
      )}
    </div>
  );
}
