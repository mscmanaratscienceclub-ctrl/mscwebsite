import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getTranslations } from 'next-intl/server';
import { signOut } from '@/actions/auth';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';
import { requireRole } from '@/libs/Auth';
import { joinApplicationsForUser } from '@/libs/Content';
import { getProfile } from '@/libs/Profiles';

export const dynamic = 'force-dynamic';

export default async function MemberPage(props: { searchParams: Promise<{ joined?: string }> }) {
  const t = await getTranslations('AccountPage');
  const user = await requireRole('member', 'editor', 'admin');
  const params = await props.searchParams;
  const [applications, profile] = await Promise.all([
    joinApplicationsForUser(user.id),
    getProfile(user.id),
  ]);
  const [latest] = applications;
  const staff = user.role === 'admin' || user.role === 'editor';
  return (
    <PublicPage>
      <PageHeader
        art="engineering0"
        eyebrow={t('eyebrow')}
        title={t('title', { name: user.name.split(' ')[0] ?? user.name })}
        lede={t('lede')}
      />
      {params.joined === '1' && <output className="notice success">{t('joined')}</output>}
      <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={2}>{t('around_title')}</Heading>
            <Text color="secondary">{t('around_lede')}</Text>
            <HStack gap={2} wrap="wrap">
              <Button label={t('link_directory')} variant="ghost" href="/members" />
              <Button label={t('link_journal')} variant="ghost" href="/journal" />
              <Button label={t('link_join')} variant="ghost" href="/join" />
              <Button label={t('link_volunteer')} variant="ghost" href="/forms/volunteer" />
              {staff && <Button label={t('link_admin')} href="/admin" />}
            </HStack>
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={2}>{t('account_title')}</Heading>
            <HStack gap={3} vAlign="center">
              <Avatar name={user.name} src={profile?.avatarUrl ?? undefined} size="lg" />
              <VStack gap={1}>
                <Text weight="semibold">{user.name}</Text>
                <Text color="secondary">
                  {t('signed_as', { email: user.email, role: user.role })}
                </Text>
              </VStack>
            </HStack>
            {latest && (
              <Text color="secondary">
                {t('join_status', {
                  department: latest.department,
                  date: latest.createdAt.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  }),
                })}
              </Text>
            )}
            <HStack gap={2} wrap="wrap">
              <Button label={t('edit_profile')} href="/profile" />
              <form action={signOut}>
                <button type="submit" className="button button-ghost">
                  {t('sign_out')}
                </button>
              </form>
            </HStack>
          </VStack>
        </Card>
      </Grid>
    </PublicPage>
  );
}
