import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { createMember } from '@/actions/members';
import { MemberForm } from '@/components/MemberForm';
import { requireRole } from '@/libs/Auth';

export default async function NewMemberPage(props: { searchParams: Promise<{ error?: string }> }) {
  const t = await getTranslations('AdminMembersPage');
  await requireRole('admin');
  const params = await props.searchParams;
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/members">{t('title')}</Link> / {t('crumb_new')}
        </p>
        <h1>{t('title_new')}</h1>
      </header>
      <section className="admin-panel narrow">
        <MemberForm action={createMember} error={params.error} />
      </section>
    </>
  );
}
