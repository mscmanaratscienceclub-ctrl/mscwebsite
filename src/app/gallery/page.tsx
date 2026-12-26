import { getTranslations } from 'next-intl/server';
import { GalleryWall } from '@/components/gallery/GalleryWall';
import { memberRoster } from '@/data/members';
import { allMembers } from '@/libs/Content';
import { Env } from '@/libs/Env';
import '@/styles/gallery.css';

const bundledPortraits = new Map(
  memberRoster.map(({ imageUrl }) => [
    imageUrl,
    `/club-assets/memberimage/${imageUrl.split('/').at(-1)}`,
  ]),
);

export async function generateMetadata() {
  const t = await getTranslations('GalleryPage');
  return { title: t('title'), description: t('description') };
}

export default async function GalleryPage() {
  const t = await getTranslations('GalleryPage');
  const members = await allMembers();
  const roster = !members.length && Env.DATABASE_URL === 'memory:' ? memberRoster : members;
  const photos = roster
    .filter((member) => member.imageUrl)
    .map((member) => ({
      id: member.slug,
      name: member.name,
      group: member.division ?? t('leadership'),
      src:
        Env.DATABASE_URL === 'memory:'
          ? (bundledPortraits.get(member.imageUrl) ?? member.imageUrl)
          : member.imageUrl,
    }));

  return (
    <main className="club-gallery">
      <h1>{t('title')}</h1>
      <GalleryWall photos={photos} />
    </main>
  );
}
