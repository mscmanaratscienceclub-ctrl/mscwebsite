'use client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { signOut } from '@/actions/auth';

type CommandGroup = 'navigate' | 'create' | 'dashboard' | 'site' | 'session' | 'recent';

type Command = {
  id: string;
  group: CommandGroup;
  label: string;
  keywords: string;
  href?: string;
  run?: () => void;
};

const RECENTS_KEY = 'msc-palette-recents';

function readRecents(): string[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(RECENTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string').slice(0, 4)
      : [];
  } catch {
    return [];
  }
}

export function CommandPalette(props: { role: 'member' | 'editor' | 'admin' }) {
  const t = useTranslations('CommandPalette');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [recents, setRecents] = useState<string[]>(readRecents);

  const isAdmin = props.role === 'admin';
  const allCommands: Command[] = [
    {
      id: 'dashboard',
      group: 'navigate',
      label: t('cmd_dashboard'),
      keywords: 'home stats overview widgets',
      href: '/admin',
    },
    {
      id: 'members',
      group: 'navigate',
      label: t('cmd_members'),
      keywords: 'roster people team',
      href: '/admin/members',
    },
    {
      id: 'accounts',
      group: 'navigate',
      label: t('cmd_accounts'),
      keywords: 'users roles people admin',
      href: '/admin/accounts',
    },
    {
      id: 'profile',
      group: 'navigate',
      label: t('cmd_profile'),
      keywords: 'account avatar details settings',
      href: '/profile',
    },
    {
      id: 'journal',
      group: 'navigate',
      label: t('cmd_journal'),
      keywords: 'posts articles blog',
      href: '/admin/journal',
    },
    {
      id: 'events',
      group: 'navigate',
      label: t('cmd_events'),
      keywords: 'calendar schedule',
      href: '/admin/events',
    },
    {
      id: 'forms',
      group: 'navigate',
      label: t('cmd_forms'),
      keywords: 'builder volunteer',
      href: '/admin/forms',
    },
    {
      id: 'responses',
      group: 'navigate',
      label: t('cmd_responses'),
      keywords: 'submissions answers registrations',
      href: '/admin/responses',
    },
    {
      id: 'new-post',
      group: 'create',
      label: t('cmd_new_post'),
      keywords: 'write article journal',
      href: '/admin/journal/new',
    },
    {
      id: 'new-event',
      group: 'create',
      label: t('cmd_new_event'),
      keywords: 'calendar schedule workshop',
      href: '/admin/events/new',
    },
    {
      id: 'new-form',
      group: 'create',
      label: t('cmd_new_form'),
      keywords: 'builder volunteer collection',
      href: '/admin/forms/new',
    },
    {
      id: 'new-member',
      group: 'create',
      label: t('cmd_new_member'),
      keywords: 'roster person team',
      href: '/admin/members/new',
    },
    {
      id: 'new-account',
      group: 'create',
      label: t('cmd_new_account'),
      keywords: 'user invite member editor admin',
      href: '/admin/accounts/new',
    },
    {
      id: 'customize',
      group: 'dashboard',
      label: t('cmd_customize'),
      keywords: 'edit layout widgets arrange',
      href: '/admin?edit=1',
    },
    {
      id: 'add-widget',
      group: 'dashboard',
      label: t('cmd_add_widget'),
      keywords: 'stats chart graph new',
      href: '/admin?add=1',
    },
    {
      id: 'home',
      group: 'site',
      label: t('cmd_home'),
      keywords: 'landing public website',
      href: '/',
    },
    {
      id: 'public-members',
      group: 'site',
      label: t('cmd_public_members'),
      keywords: 'showcase roster public',
      href: '/members',
    },
    {
      id: 'public-events',
      group: 'site',
      label: t('cmd_public_events'),
      keywords: 'calendar public',
      href: '/events',
    },
    {
      id: 'public-journal',
      group: 'site',
      label: t('cmd_public_journal'),
      keywords: 'posts public',
      href: '/journal',
    },
    {
      id: 'sign-out',
      group: 'session',
      label: t('cmd_signout'),
      keywords: 'logout leave exit',
      run: () => {
        void signOut();
      },
    },
  ];
  const commands = allCommands.filter((command) => {
    if (isAdmin) {
      return true;
    }
    return !['members', 'accounts', 'forms', 'new-form', 'new-member', 'new-account'].includes(
      command.id,
    );
  });

  const groupLabels: Record<CommandGroup, string> = {
    navigate: t('group_navigate'),
    create: t('group_create'),
    dashboard: t('group_dashboard'),
    site: t('group_site'),
    session: t('group_session'),
    recent: t('group_recent'),
  };

  const needle = query.trim().toLowerCase();
  const matches = needle
    ? commands
        .filter(
          (command) =>
            command.label.toLowerCase().includes(needle) || command.keywords.includes(needle),
        )
        .toSorted((a, b) => {
          const aStarts = a.label.toLowerCase().startsWith(needle) ? 0 : 1;
          const bStarts = b.label.toLowerCase().startsWith(needle) ? 0 : 1;
          return aStarts - bStarts;
        })
    : commands;
  const recentCommands = needle
    ? []
    : recents
        .map((id) => commands.find((command) => command.id === id))
        .filter((command): command is Command => Boolean(command))
        .map((command): Command => ({ ...command, group: 'recent' }));
  const visible = [...recentCommands, ...matches];
  const cursor = Math.min(active, Math.max(0, visible.length - 1));

  const close = () => {
    setOpen(false);
    setQuery('');
    setActive(0);
  };

  const show = () => {
    setOpen(true);
    setQuery('');
    setActive(0);
  };

  const execute = (command: Command) => {
    const nextRecents = [command.id, ...recents.filter((id) => id !== command.id)].slice(0, 4);
    setRecents(nextRecents);
    try {
      window.localStorage.setItem(RECENTS_KEY, JSON.stringify(nextRecents));
    } catch {
      // Storage can be unavailable in private browsing; recents stay in memory.
    }
    close();
    if (command.href) {
      router.push(command.href);
    } else {
      command.run?.();
    }
  };

  const moveCursor = (next: number) => {
    setActive(next);
    document.querySelector(`#palette-item-${next}`)?.scrollIntoView({ block: 'nearest' });
  };

  const handleShortcut = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === 'k') {
      event.preventDefault();
      if (open) {
        close();
      } else {
        show();
      }
      return true;
    }
    const { target } = event;
    const editable =
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);
    if (!open && !editable && !event.ctrlKey && !event.metaKey && !event.altKey && key === 'k') {
      event.preventDefault();
      show();
      return true;
    }
    return false;
  };

  const handlePaletteKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveCursor(Math.min(cursor + 1, visible.length - 1));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveCursor(Math.max(cursor - 1, 0));
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const command = visible[cursor];
      if (command) {
        execute(command);
      }
    }
  };

  const attachKeys = (node: HTMLDivElement | null) => {
    const onKey = (event: KeyboardEvent) => {
      if (handleShortcut(event)) {
        return;
      }
      if (!open) {
        return;
      }
      handlePaletteKey(event);
    };
    if (node) {
      window.addEventListener('keydown', onKey);
      window.addEventListener('msc:palette', show);
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('msc:palette', show);
    };
  };

  return (
    <div ref={attachKeys}>
      {open && (
        <div className="palette-scrim">
          <button type="button" className="scrim-dismiss" aria-label={t('aria')} onClick={close} />
          <dialog open className="palette-panel" aria-label={t('aria')}>
            <input
              className="palette-input"
              autoFocus
              value={query}
              placeholder={t('placeholder')}
              aria-label={t('placeholder')}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
            />
            <ul className="palette-list">
              {visible.length === 0 && <li className="palette-empty">{t('no_results')}</li>}
              {visible.map((command, index) => (
                <li key={`${command.group}-${command.id}`}>
                  <button
                    type="button"
                    id={`palette-item-${index}`}
                    className={index === cursor ? 'palette-item active' : 'palette-item'}
                    aria-current={index === cursor ? 'true' : undefined}
                    onMouseEnter={() => {
                      setActive(index);
                    }}
                    onClick={() => {
                      execute(command);
                    }}
                  >
                    <span className="palette-label">{command.label}</span>
                    <span className="palette-group">{groupLabels[command.group]}</span>
                  </button>
                </li>
              ))}
            </ul>
            <footer className="palette-foot">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> {t('hint_navigate')}
              </span>
              <span>
                <kbd>↵</kbd> {t('hint_run')}
              </span>
              <span>
                <kbd>esc</kbd> {t('hint_close')}
              </span>
            </footer>
          </dialog>
        </div>
      )}
    </div>
  );
}
