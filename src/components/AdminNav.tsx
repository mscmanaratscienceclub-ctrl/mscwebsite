'use client';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links = [
  { href: '/admin', exact: true, adminOnly: false },
  { href: '/admin/members', exact: false, adminOnly: true },
  { href: '/admin/accounts', exact: false, adminOnly: true },
  { href: '/admin/journal', exact: false, adminOnly: false },
  { href: '/admin/events', exact: false, adminOnly: false },
  { href: '/admin/forms', exact: false, adminOnly: true },
  { href: '/admin/responses', exact: false, adminOnly: false },
  { href: '/admin/join', exact: false, adminOnly: false },
  { href: '/profile', exact: true, adminOnly: false },
] as const;

function initials(name: string) {
  return name
    .split(/\s+/u)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function AdminNav(props: { user: { name: string; role: 'member' | 'editor' | 'admin' } }) {
  const t = useTranslations('AdminNav');
  const shell = useTranslations('AdminShell');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const labels = {
    '/admin': t('overview'),
    '/admin/members': t('members'),
    '/admin/accounts': t('accounts'),
    '/admin/journal': t('journal'),
    '/admin/events': t('events'),
    '/admin/forms': t('forms'),
    '/admin/responses': t('responses'),
    '/admin/join': t('join'),
    '/profile': t('profile'),
  } as const;
  return (
    <>
      <header className={open ? 'admin-dock is-open' : 'admin-dock'}>
        <Link
          className="admin-dock__brand"
          href="/admin"
          onClick={() => {
            setOpen(false);
          }}
        >
          <span className="admin-dock__mark" aria-hidden="true">
            {shell('short_name')}
          </span>
          <span className="admin-dock__copy">
            <span className="admin-dock__kicker">{shell('eyebrow')}</span>
            <span className="admin-dock__club">{shell('club')}</span>
          </span>
        </Link>
        <button
          type="button"
          className="admin-dock__toggle"
          aria-expanded={open}
          aria-controls="admin-dock-nav"
          onClick={() => {
            setOpen(!open);
          }}
        >
          <span className="admin-dock__toggle-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {t('menu')}
        </button>
        <nav id="admin-dock-nav" className="admin-dock__nav" aria-label={t('aria')}>
          {links
            .filter((link) => !link.adminOnly || props.user.role === 'admin')
            .map((link) => {
              const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? 'admin-nav-link active' : 'admin-nav-link'}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  {labels[link.href]}
                </Link>
              );
            })}
          <button
            type="button"
            className="admin-dock__command"
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new CustomEvent('msc:palette'));
            }}
          >
            <span>{t('command')}</span>
            <kbd>K</kbd>
          </button>
        </nav>
      </header>
      <aside className="admin-account" aria-label={t('account')}>
        <Link
          className="admin-account__identity"
          href="/profile"
          title={t('profile')}
          aria-label={t('edit_profile', { name: props.user.name })}
        >
          <span className="admin-account__avatar" aria-hidden="true">
            {initials(props.user.name)}
          </span>
          <span className="admin-account__copy">
            <strong>{props.user.name}</strong>
            <span>{props.user.role}</span>
          </span>
        </Link>
        <Link className="admin-account__back" href="/">
          {shell('back')}
        </Link>
      </aside>
    </>
  );
}
