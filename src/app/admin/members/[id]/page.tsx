import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updateMember } from '@/actions/members';
import { MemberForm } from '@/components/MemberForm';
import { requireRole } from '@/libs/Auth';
import { memberById } from '@/libs/Content';

export default async function EditMemberPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getTranslations('AdminMembersPage');
  await requireRole('admin');
  const { id } = await props.params;
  const query = await props.searchParams;
  const member = await memberById(id);
  if (!member) {
    notFound();
  }
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/members">{t('title')}</Link> / {t('crumb_edit')}
        </p>
        <h1>{member.name}</h1>
      </header>
      <section className="admin-panel narrow">
        <MemberForm member={member} action={updateMember.bind(null, id)} error={query.error} />
      </section>
    </>
  );
}
