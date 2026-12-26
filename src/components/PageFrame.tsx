import { Section } from '@astryxdesign/core/Section';
import { VStack } from '@astryxdesign/core/VStack';
import type { ReactNode } from 'react';

/**
 * Full-width band with the shared width, gutter, and vertical rhythm.
 * @param props - Band content, tone, rule, and anchor id.
 * @returns The full-bleed band.
 */
export function PageBand(props: {
  children: ReactNode;
  id?: string;
  hasRule?: boolean;
  tone?: 'red' | 'blue' | 'yellow';
}) {
  const classes = ['msc-band-wrap'];
  if (props.hasRule) {
    classes.push('msc-band-wrap--rule');
  }
  if (props.tone) {
    classes.push(`msc-band-wrap--${props.tone}`);
  }
  return (
    <Section variant="transparent" padding={0} id={props.id} className={classes.join(' ')}>
      <VStack gap={6} className="msc-band">
        {props.children}
      </VStack>
    </Section>
  );
}

/**
 * Public page frame shared by every non-homepage surface.
 * @param props - Page content.
 * @returns The public page frame.
 */
export function PublicPage(props: { children: ReactNode }) {
  return (
    <main className="sky-page">
      <Section variant="transparent" padding={0}>
        <VStack gap={8} className="msc-band">
          {props.children}
        </VStack>
      </Section>
    </main>
  );
}
