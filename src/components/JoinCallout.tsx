import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

/**
 * Solid red closing invitation, carrying the club's three-colour flag.
 * @param props - Callout copy and action.
 * @returns The invitation block.
 */
export function JoinCallout(props: {
  eyebrow: string;
  title: string;
  lede: string;
  label: string;
  href: string;
}) {
  return (
    <section className="msc-callout">
      <VStack gap={3} className="msc-callout__copy">
        <HStack gap={2} vAlign="center" className="msc-callout__eyebrow">
          <Text type="label" weight="semibold" color="inherit">
            {props.eyebrow}
          </Text>
        </HStack>
        <Heading level={2} color="inherit" textWrap="balance">
          {props.title}
        </Heading>
        <Text color="inherit" className="msc-callout__lede">
          {props.lede}
        </Text>
      </VStack>
      <Button label={props.label} variant="primary" size="lg" href={props.href} />
    </section>
  );
}
