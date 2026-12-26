import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { EventsCalendar } from '@/components/EventsCalendar';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';
import { publishedEvents } from '@/libs/Content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('EventsPage');
  return { title: t('meta_title'), description: t('meta_description') };
}

export default async function EventsPage() {
  const t = await getTranslations('EventsPage');
  const events = await publishedEvents();
  return (
    <PublicPage>
      <PageHeader art="calendar" eyebrow={t('eyebrow')} title={t('title')} lede={t('lede')} />
      <EventsCalendar events={events} />
    </PublicPage>
  );
}
