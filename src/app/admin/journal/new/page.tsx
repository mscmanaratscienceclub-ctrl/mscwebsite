import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { createPost } from '@/actions/posts';
import { PostForm } from '@/components/PostForm';
import { requireRole } from '@/libs/Auth';

export default async function NewPostPage(props: { searchParams: Promise<{ error?: string }> }) {
  const t = await getTranslations('AdminJournalPage');
  await requireRole('admin', 'editor');
  const params = await props.searchParams;
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/journal">{t('title')}</Link> / {t('crumb_new')}
        </p>
        <h1>{t('title_new')}</h1>
      </header>
      <section className="admin-panel narrow">
        <PostForm action={createPost} error={params.error} />
      </section>
    </>
  );
}
