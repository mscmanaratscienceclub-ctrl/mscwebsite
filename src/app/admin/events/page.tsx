import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { deleteEvent } from '@/actions/events';
import { EventsTable } from '@/components/EventsTable';
import { requireRole } from '@/libs/Auth';
import { adminSummary } from '@/libs/Content';

export default async function AdminEventsPage() {
  const t = await getTranslations('AdminEventsPage');
  await requireRole('admin', 'editor');
  const { events } = await adminSummary();
  return (
    <>
      <header className="admin-head">
        <h1>{t('title')}</h1>
        <p>
          {t.rich('lede', {
            link: (chunks) => (
              <Link className="text-link" href="/events">
                {chunks}
              </Link>
            ),
          })}
        </p>
        <Link className="button" href="/admin/events/new">
          {t('add')}
        </Link>
      </header>
      <EventsTable events={events} deleteAction={deleteEvent} />
    </>
  );
}
