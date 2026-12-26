import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updatePost } from '@/actions/posts';
import { PostForm } from '@/components/PostForm';
import { requireRole } from '@/libs/Auth';
import { postById } from '@/libs/Content';

export default async function EditPostPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getTranslations('AdminJournalPage');
  await requireRole('admin', 'editor');
  const { id } = await props.params;
  const query = await props.searchParams;
  const post = await postById(id);
  if (!post) {
    notFound();
  }
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/journal">{t('title')}</Link> / {t('crumb_edit')}
        </p>
        <h1>{post.title}</h1>
      </header>
      <section className="admin-panel narrow">
        <PostForm post={post} action={updatePost.bind(null, id)} error={query.error} />
      </section>
    </>
  );
}
