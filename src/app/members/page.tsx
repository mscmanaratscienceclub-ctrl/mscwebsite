import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { JoinCallout } from '@/components/JoinCallout';
import { MemberGallery } from '@/components/MemberGallery';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';
import { SectionHeading } from '@/components/SectionHeading';
import { allMembers } from '@/libs/Content';
import { initialsOf } from '@/utils/Initials';
import { currentLeadership } from '@/utils/Members';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('MembersPage');
  return { title: t('meta_title'), description: t('meta_description') };
}

export default async function MembersPage() {
  const t = await getTranslations('MembersPage');
  const roster = await allMembers();
  const leadership = currentLeadership(roster);
  return (
    <PublicPage>
      <PageHeader art="astronaut" eyebrow={t('eyebrow')} title={t('title')} lede={t('lede')} />
      {roster.length === 0 ? (
        <section className="msc-empty">
          <p className="msc-empty__body">{t('empty')}</p>
        </section>
      ) : (
        <>
          {leadership.length > 0 && (
            <section aria-label={t('leadership_aria')}>
              <SectionHeading title={t('leadership_title')} />
              <Grid columns={{ minWidth: 200, max: 4 }} gap={4}>
                {leadership.map((member) => (
                  <Card key={member.id} padding={4}>
                    <VStack gap={2} hAlign="center">
                      {member.imageUrl ? (
                        <figure className="msc-leader__photo">
                          <Image
                            src={member.imageUrl}
                            alt={t('portrait_alt', { name: member.name })}
                            width={320}
                            height={320}
                            sizes="(max-width: 640px) 40vw, 20vw"
                          />
                        </figure>
                      ) : (
                        <figure className="msc-leader__photo">
                          <span className="msc-member__initials" aria-hidden="true">
                            {initialsOf(member.name)}
                          </span>
                        </figure>
                      )}
                      <p className="msc-member__name">{member.name}</p>
                      <p className="msc-leader__role">{member.position}</p>
                    </VStack>
                  </Card>
                ))}
              </Grid>
            </section>
          )}
          <MemberGallery members={roster} />
        </>
      )}
      <JoinCallout
        eyebrow={t('join_eyebrow')}
        title={t('join_title')}
        lede={t('join_lede')}
        label={t('join_cta')}
        href="/join"
      />
    </PublicPage>
  );
}
