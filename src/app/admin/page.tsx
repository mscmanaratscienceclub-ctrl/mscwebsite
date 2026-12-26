import { getTranslations } from 'next-intl/server';
import { DashboardGrid } from '@/components/DashboardGrid';
import { requireRole } from '@/libs/Auth';
import { widgetData } from '@/libs/Stats';
import type { WidgetData } from '@/libs/Stats';
import { getDashboard, listForms } from '@/libs/Store';
import { defaultWidgets } from '@/utils/Widgets';

export default async function AdminPage(props: {
  searchParams: Promise<{ edit?: string; add?: string }>;
}) {
  const t = await getTranslations('AdminDashboardPage');
  const user = await requireRole('admin', 'editor');
  const params = await props.searchParams;
  const [saved, formRows] = await Promise.all([getDashboard(user.id), listForms()]);
  const formOptions = formRows.map((form) => ({
    id: form.id,
    name: form.name,
    fields: form.fields,
  }));
  const widgets = saved?.widgets ?? defaultWidgets(formOptions);
  const entries = await Promise.all(
    widgets.map(async (widget) => [widget.id, await widgetData(widget)] as const),
  );
  const initialData: Record<string, WidgetData> = Object.fromEntries(entries);
  return (
    <>
      <header className="admin-head admin-head--dashboard">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1>{t('title')}</h1>
        <p>{t('lede', { name: user.name })}</p>
      </header>
      <DashboardGrid
        widgets={widgets}
        initialData={initialData}
        forms={formOptions}
        initialEdit={params.edit === '1'}
        initialAdd={params.add === '1'}
      />
    </>
  );
}
