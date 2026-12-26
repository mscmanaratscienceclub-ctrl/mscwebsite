import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';
import { PostCard } from '@/components/PostCard';
import { publishedPosts } from '@/libs/Content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('JournalPage');
  return { title: t('meta_title'), description: t('meta_description') };
}

export default async function JournalPage() {
  const t = await getTranslations('JournalPage');
  const posts = await publishedPosts();
  return (
    <PublicPage>
      <PageHeader art="journal0" eyebrow={t('eyebrow')} title={t('title')} lede={t('lede')} />
      {posts.length === 0 ? (
        <section className="msc-empty">
          <p className="msc-empty__body">{t('empty')}</p>
          <Button label={t('events_cta')} variant="ghost" href="/events" />
        </section>
      ) : (
        <Grid columns={{ minWidth: 260, max: 3 }} gap={5}>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              readLabel={t('read_article')}
              tagsLabel={t('tags_aria')}
            />
          ))}
        </Grid>
      )}
    </PublicPage>
  );
}
