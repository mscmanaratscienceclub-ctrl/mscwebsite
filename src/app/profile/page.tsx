import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { signOut } from '@/actions/auth';
import { updateProfile } from '@/actions/profile';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';
import { ProfileForm } from '@/components/ProfileForm';
import { requireRole } from '@/libs/Auth';
import { getProfile } from '@/libs/Profiles';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ProfilePage');
  return { title: t('meta_title'), description: t('meta_description') };
}

export default async function ProfilePage(props: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const t = await getTranslations('ProfilePage');
  const user = await requireRole('member', 'editor', 'admin');
  const [profile, params] = await Promise.all([getProfile(user.id), props.searchParams]);
  const roleLabels = {
    member: t('role_member'),
    editor: t('role_editor'),
    admin: t('role_admin'),
  } as const;
  const staff = user.role === 'admin' || user.role === 'editor';

  return (
    <PublicPage>
      <PageHeader art="it0" eyebrow={t('eyebrow')} title={t('title')} lede={t('lede')} />
      {params.saved && <output className="notice success">{t('saved')}</output>}
      <Grid columns={{ minWidth: 320, max: 2 }} gap={6} align="start">
        <Card padding={5} maxWidth={680} className="msc-form-card">
          <ProfileForm
            profile={profile}
            name={user.name}
            email={user.email}
            action={updateProfile}
            error={params.error}
          />
        </Card>
        <Card padding={5}>
          <VStack gap={5}>
            <HStack gap={3} vAlign="center">
              <Avatar name={user.name} src={profile?.avatarUrl ?? undefined} size="lg" />
              <VStack gap={1}>
                <Heading level={2}>{user.name}</Heading>
                <Text type="supporting" color="secondary">
                  {user.email}
                </Text>
              </VStack>
            </HStack>
            <VStack gap={1}>
              <Text type="label" color="secondary">
                {t('role_label')}
              </Text>
              <Text weight="semibold">{roleLabels[user.role]}</Text>
            </VStack>
            {profile?.department && (
              <VStack gap={1}>
                <Text type="label" color="secondary">
                  {t('division_label')}
                </Text>
                <Text weight="semibold">{profile.department}</Text>
              </VStack>
            )}
            <VStack gap={2}>
              <Button
                label={staff ? t('back_admin') : t('back_member')}
                href={staff ? '/admin' : '/member'}
              />
              <form action={signOut}>
                <Button type="submit" label={t('sign_out')} variant="ghost" />
              </form>
            </VStack>
          </VStack>
        </Card>
      </Grid>
    </PublicPage>
  );
}
