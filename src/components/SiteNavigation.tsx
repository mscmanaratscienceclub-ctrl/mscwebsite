'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';

const destinations = [
  ['/#divisions', 'nav_divisions', 'about0'],
  ['/events', 'nav_events', 'calendar'],
  ['/stemfest', 'nav_stemfest', 'trophy'],
  ['/journal', 'nav_journal', 'journal0'],
  ['/members', 'nav_members', 'metric_members'],
  ['/gallery', 'nav_gallery', 'media0'],
] as const;

export function SiteNavigation(props: { accountHref: string; accountLabel: string }) {
  const t = useTranslations('Shell');
  const path = usePathname();
  const menu = useRef<HTMLElement>(null);
  const close = () => {
    menu.current?.hidePopover();
  };
  const links = (
    <>
      {destinations.map(([href, label, art]) => (
        <Link
          key={href}
          href={href}
          onClick={close}
          aria-current={path === href || path.startsWith(`${href}/`) ? 'page' : undefined}
        >
          <Image src={`/pixel/${art}.png`} alt="" width={28} height={24} unoptimized />
          {t(label)}
        </Link>
      ))}
      <Link
        href={props.accountHref}
        onClick={close}
        className="msc-account"
        aria-current={path === props.accountHref ? 'page' : undefined}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        >
          <circle cx="12" cy="7" r="4" />
          <path d="M4 22v-2c0-8 16-8 16 0v2" />
        </svg>
        {props.accountLabel}
      </Link>
      <Link
        href="/join"
        onClick={close}
        className="msc-sky-join"
        aria-current={path === '/join' ? 'page' : undefined}
      >
        {t('footer_join')} <span aria-hidden="true">↗</span>
      </Link>
    </>
  );
  return (
    <>
      <nav className="club-nav" aria-label={t('menu')}>
        {links}
      </nav>
      <button type="button" className="club-toggle" popoverTarget="club-menu">
        <span className="msc-menu__icon" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {t('menu')}
      </button>
      <nav id="club-menu" ref={menu} popover="auto" aria-label={t('menu')}>
        {links}
      </nav>
    </>
  );
}
