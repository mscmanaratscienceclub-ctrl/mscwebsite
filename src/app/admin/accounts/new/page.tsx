import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { createAccountAction } from '@/actions/accounts';
import { AccountForm } from '@/components/AccountForm';
import { requireRole } from '@/libs/Auth';

export default async function NewAccountPage(props: { searchParams: Promise<{ error?: string }> }) {
  const t = await getTranslations('AdminAccountsPage');
  await requireRole('admin');
  const params = await props.searchParams;

  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/accounts">{t('title')}</Link> / {t('crumb_new')}
        </p>
        <h1>{t('title_new')}</h1>
        <p>{t('lede_new')}</p>
      </header>
      <section className="admin-panel narrow">
        <AccountForm action={createAccountAction} error={params.error} />
      </section>
    </>
  );
}
