import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { JoinForm } from '@/components/JoinForm';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';
import { site } from '@/data/site';
import { getSessionUser } from '@/libs/Auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('JoinPage');
  return { title: t('meta_title'), description: t('meta_description') };
}

/**
 * Join the club: applicant details, department questions, and optional account creation.
 * @param props - Route search params for success and error notices.
 * @returns The join application page.
 */
export default async function JoinPage(props: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const t = await getTranslations('JoinPage');
  const query = await props.searchParams;
  const user = await getSessionUser();
  const departments = site.divisions.map((division) => division.name);
  const steps = [
    { index: '01', title: t('step_1_title'), body: t('step_1_body') },
    { index: '02', title: t('step_2_title'), body: t('step_2_body') },
    { index: '03', title: t('step_3_title'), body: t('step_3_body') },
  ];
  let errorMessage = t('error_invalid');
  if (query.error === 'account-exists') {
    errorMessage = t('error_account_exists');
  } else if (query.error === 'account') {
    errorMessage = t('error_account');
  }

  return (
    <PublicPage>
      <PageHeader art="pack" eyebrow={t('eyebrow')} title={t('title')} lede={t('lede')} />
      {query.success === '1' ? (
        <Card padding={5} maxWidth={680} className="msc-form-card">
          <VStack gap={4}>
            <Heading level={2}>{t('success_title')}</Heading>
            <Text color="secondary">{user ? t('success_linked') : t('success_body')}</Text>
            <HStack gap={2} wrap="wrap">
              <Button label={t('success_events')} href="/events" />
              <Button label={t('success_journal')} href="/journal" variant="ghost" />
            </HStack>
          </VStack>
        </Card>
      ) : (
        <>
          {query.error && (
            <p className="notice error" role="alert">
              {errorMessage}
            </p>
          )}
          <Grid columns={{ minWidth: 320, max: 2 }} gap={6}>
            <Card padding={5} maxWidth={680} className="msc-form-card">
              <JoinForm
                signedIn={Boolean(user)}
                accountEmail={user?.email}
                defaultName={user?.name}
                departments={departments}
              />
            </Card>
            <Card padding={5}>
              <VStack gap={5}>
                <VStack gap={2}>
                  <Heading level={2}>{t('aside_title')}</Heading>
                  <Text color="secondary">{t('aside_lede')}</Text>
                </VStack>
                <VStack gap={4}>
                  {steps.map((step) => (
                    <HStack key={step.index} gap={3} vAlign="start">
                      <Text type="label" weight="semibold" color="accent">
                        {step.index}
                      </Text>
                      <VStack gap={1}>
                        <Text weight="semibold">{step.title}</Text>
                        <Text type="supporting" color="secondary">
                          {step.body}
                        </Text>
                      </VStack>
                    </HStack>
                  ))}
                </VStack>
                {!user && (
                  <VStack gap={2}>
                    <Text type="supporting" color="secondary">
                      {t('signin_prefix')}
                    </Text>
                    <Button label={t('signin_link')} href="/sign-in" variant="ghost" />
                  </VStack>
                )}
              </VStack>
            </Card>
          </Grid>
        </>
      )}
    </PublicPage>
  );
}
