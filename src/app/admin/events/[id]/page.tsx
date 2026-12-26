import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updateEvent } from '@/actions/events';
import { EventForm } from '@/components/EventForm';
import { requireRole } from '@/libs/Auth';
import { eventById } from '@/libs/Content';

export default async function EditEventPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getTranslations('AdminEventsPage');
  await requireRole('admin', 'editor');
  const { id } = await props.params;
  const query = await props.searchParams;
  const event = await eventById(id);
  if (!event) {
    notFound();
  }
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/events">{t('title')}</Link> / {t('crumb_edit')}
        </p>
        <h1>{event.title}</h1>
      </header>
      <section className="admin-panel narrow">
        <EventForm event={event} action={updateEvent.bind(null, id)} error={query.error} />
      </section>
    </>
  );
}
