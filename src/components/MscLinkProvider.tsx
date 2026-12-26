'use client';

import { LinkProvider } from '@astryxdesign/core/Link';
import NextLink from 'next/link';

/**
 * Routes every Astryx link through the Next.js router so clicking a club link
 * never reloads the page.
 *
 * @param props The anchor attributes supplied by the Astryx link provider.
 * @returns The Next.js link element.
 */
function RouterLink(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <NextLink {...props} href={props.href ?? '/'}>
      {props.children}
    </NextLink>
  );
}

/**
 * Provides Astryx with the app router link.
 *
 * @param props The wrapped application tree.
 * @returns The link provider element.
 */
export function MscLinkProvider(props: { children: React.ReactNode }) {
  return <LinkProvider component={RouterLink}>{props.children}</LinkProvider>;
}
