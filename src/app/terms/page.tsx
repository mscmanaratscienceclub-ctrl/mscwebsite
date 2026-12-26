import { getTranslations } from 'next-intl/server';
import { PolicyPage } from '@/components/PolicyPage';

export async function generateMetadata() {
  const t = await getTranslations('Shell');
  return { title: t('terms') };
}

export default function TermsPage() {
  return <PolicyPage policy="terms" />;
}
