import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PublicPage } from '@/components/PageFrame';
import { postBySlug } from '@/libs/Content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const t = await getTranslations('JournalPostPage');
  const { slug } = await props.params;
  const post = await postBySlug(slug);
  return {
    title: post?.title ?? t('fallback_title'),
    description: post?.excerpt,
    openGraph: post?.coverImageUrl
      ? { images: [{ url: post.coverImageUrl, width: 1200, height: 630, alt: post.title }] }
      : undefined,
  };
}

export default async function PostPage(props: { params: Promise<{ slug: string }> }) {
  const t = await getTranslations('JournalPostPage');
  const { slug } = await props.params;
  const post = await postBySlug(slug);
  if (!post || post.status !== 'published') {
    notFound();
  }
  return (
    <PublicPage>
      <article className="msc-article">
        <Link className="msc-article__back" href="/journal">
          {t('back')}
        </Link>
        <VStack gap={4}>
          <HStack gap={2} vAlign="center">
            <span className="msc-eyebrow__dot" aria-hidden="true" />
            <Text type="label" weight="semibold" color="secondary">
              {t('eyebrow')}
            </Text>
          </HStack>
          <Heading level={1} type="display-2" textWrap="balance">
            {post.title}
          </Heading>
          {post.tags.length > 0 && (
            <ul className="msc-tags" aria-label={t('tags_aria')}>
              {post.tags.map((tag) => (
                <li key={tag} className="msc-tag">
                  {tag}
                </li>
              ))}
            </ul>
          )}
          <VStack className="msc-lede">
            <Text type="large" color="secondary">
              {post.excerpt}
            </Text>
          </VStack>
          {post.publishedAt && (
            <Text type="supporting" color="secondary">
              {post.publishedAt.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          )}
          {post.coverImageUrl && (
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              width={1200}
              height={630}
              className="msc-article__cover"
              priority
              unoptimized
            />
          )}
          <VStack gap={4} className="msc-article__body">
            {post.content
              .split('\n')
              .filter(Boolean)
              .map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
          </VStack>
        </VStack>
      </article>
    </PublicPage>
  );
}
