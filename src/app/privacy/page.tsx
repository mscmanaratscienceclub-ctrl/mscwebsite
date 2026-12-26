import { getTranslations } from 'next-intl/server';
import { PolicyPage } from '@/components/PolicyPage';

export async function generateMetadata() {
  const t = await getTranslations('Shell');
  return { title: t('privacy') };
}

export default function PrivacyPage() {
  return <PolicyPage policy="privacy" />;
}
