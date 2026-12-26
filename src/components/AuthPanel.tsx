import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { PublicPage } from '@/components/PageFrame';

/**
 * Shared authentication frame: one intro panel and one working panel.
 * @param props - Provider or form content for the working panel.
 * @returns The authentication frame.
 */
export async function AuthPanel(props: { children: ReactNode }) {
  const t = await getTranslations('AuthForm');
  return (
    <PublicPage>
      <Grid columns={{ minWidth: 340, max: 2 }} gap={0} className="msc-auth">
        <VStack gap={3} justify="center" className="msc-auth__intro">
          <Image unoptimized width={168} height={144} src="/pixel/engineering0.png" alt="" />
          <HStack gap={2} vAlign="center">
            <span className="msc-eyebrow__dot" aria-hidden="true" />
            <Text type="label" weight="semibold" color="secondary">
              {t('aside_eyebrow')}
            </Text>
          </HStack>
          <Heading level={2} textWrap="balance">
            {t('aside_title')}
          </Heading>
          <Text color="secondary">{t('aside_lede')}</Text>
        </VStack>
        <VStack gap={3} justify="center" className="msc-auth__card">
          {props.children}
        </VStack>
      </Grid>
    </PublicPage>
  );
}
