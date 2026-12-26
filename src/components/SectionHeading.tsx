import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { ReactNode } from 'react';

/**
 * Section opener with one optional action, aligned for every public page.
 * @param props - Copy, colour tone, index, and the single section action.
 * @returns The section heading.
 */
export function SectionHeading(props: {
  eyebrow?: string;
  title: string;
  lede?: string;
  action?: ReactNode;
  tone?: 'red' | 'blue' | 'yellow' | 'ink';
  index?: string;
}) {
  const tone = props.tone ?? 'red';
  return (
    <header className="msc-section-head">
      <VStack gap={2} className="msc-section-head__copy">
        {props.eyebrow && (
          <HStack gap={2} vAlign="center">
            <span className={`msc-eyebrow__dot msc-eyebrow__dot--${tone}`} aria-hidden="true" />
            <Text type="label" weight="semibold" color="secondary">
              {props.eyebrow}
            </Text>
          </HStack>
        )}
        <Heading level={2} textWrap="balance">
          {props.title}
        </Heading>
        {props.lede && (
          <Text type="large" color="secondary">
            {props.lede}
          </Text>
        )}
      </VStack>
      <HStack gap={3} vAlign="center" className="msc-section-head__side">
        {props.index && (
          <Text
            type="label"
            color="secondary"
            className="msc-section-head__index"
            aria-hidden="true"
          >
            {props.index}
          </Text>
        )}
        {props.action}
      </HStack>
    </header>
  );
}
