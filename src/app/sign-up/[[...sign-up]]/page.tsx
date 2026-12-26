import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AuthForm } from '@/components/AuthForm';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('SignUpPage');
  return { title: t('meta_title'), description: t('meta_description') };
}

export default async function SignUpPage(props: { searchParams: Promise<{ error?: string }> }) {
  const params = await props.searchParams;
  return <AuthForm mode="signup" error={params.error} />;
}
