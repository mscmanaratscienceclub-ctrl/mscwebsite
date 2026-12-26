import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import Image from 'next/image';
import Link from 'next/link';

export type PostCardData = {
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  tags: string[];
};

/**
 * Equal-height journal card shared by the homepage and journal index.
 * @param props - Post data, read label, and tag label.
 * @returns The journal card.
 */
export function PostCard(props: { post: PostCardData; readLabel: string; tagsLabel: string }) {
  return (
    <Card height="100%" padding={0} elevation="low" className="msc-post">
      {props.post.coverImageUrl && (
        <Link
          href={`/journal/${props.post.slug}`}
          tabIndex={-1}
          aria-hidden
          className="msc-post__cover-link"
        >
          <Image
            src={props.post.coverImageUrl}
            alt=""
            width={640}
            height={360}
            className="msc-post__cover"
            unoptimized
          />
        </Link>
      )}
      <VStack gap={3} padding={4} className="msc-post__body">
        {props.post.publishedAt && (
          <Text type="label" className="msc-post__date">
            {props.post.publishedAt.toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
        )}
        {props.post.tags.length > 0 && (
          <ul className="msc-tags" aria-label={props.tagsLabel}>
            {props.post.tags.map((tag) => (
              <li key={tag} className="msc-tag">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <Heading level={3} className="msc-post__title">
          <Link href={`/journal/${props.post.slug}`}>{props.post.title}</Link>
        </Heading>
        <Text className="msc-post__excerpt" color="secondary">
          {props.post.excerpt}
        </Text>
        <Link className="msc-post__link" href={`/journal/${props.post.slug}`}>
          {props.readLabel}
        </Link>
      </VStack>
    </Card>
  );
}
