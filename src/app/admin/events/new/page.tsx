import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { createEvent } from '@/actions/events';
import { EventForm } from '@/components/EventForm';
import { requireRole } from '@/libs/Auth';

export default async function NewEventPage(props: { searchParams: Promise<{ error?: string }> }) {
  const t = await getTranslations('AdminEventsPage');
  await requireRole('admin', 'editor');
  const params = await props.searchParams;
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/events">{t('title')}</Link> / {t('crumb_new')}
        </p>
        <h1>{t('title_new')}</h1>
      </header>
      <section className="admin-panel narrow">
        <EventForm action={createEvent} error={params.error} />
      </section>
    </>
  );
}
