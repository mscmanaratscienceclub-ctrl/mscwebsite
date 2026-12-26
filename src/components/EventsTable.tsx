'use client';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';
import { DeleteButton } from '@/components/DeleteButton';
import type { EventRow } from '@/libs/Content';
import { eventCategories } from '@/models/Schema';

const formatStart = (date: Date) =>
  date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export function EventsTable(props: {
  events: EventRow[];
  deleteAction: (id: string) => Promise<void>;
}) {
  const t = useTranslations('AdminEventsPage');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [category, setCategory] = useState('all');
  const [ascending, setAscending] = useState(true);

  const needle = query.trim().toLowerCase();
  const visible = props.events
    .filter(
      (event) =>
        (status === 'all' || event.status === status) &&
        (category === 'all' || event.category === category) &&
        (!needle ||
          event.title.toLowerCase().includes(needle) ||
          event.location.toLowerCase().includes(needle)),
    )
    .toSorted((a, b) =>
      ascending
        ? a.startsAt.getTime() - b.startsAt.getTime()
        : b.startsAt.getTime() - a.startsAt.getTime(),
    );

  const statusLabel = {
    all: t('filter_all'),
    published: t('status_published'),
    draft: t('status_draft'),
  };

  return (
    <div className="events-admin">
      <div className="gallery-controls">
        <label className="gallery-search">
          <span className="visually-hidden">{t('search_label')}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder={t('search_placeholder')}
          />
        </label>
        <fieldset className="gallery-filters" aria-label={t('status_filter_aria')}>
          {(['all', 'published', 'draft'] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={status === value ? 'chip active' : 'chip'}
              onClick={() => {
                setStatus(value);
              }}
            >
              {statusLabel[value]}
            </button>
          ))}
        </fieldset>
        <label className="events-category-filter">
          <span className="visually-hidden">{t('category_label')}</span>
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
            }}
          >
            <option value="all">{t('category_all')}</option>
            {eventCategories.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="chip"
          onClick={() => {
            setAscending((value) => !value);
          }}
        >
          {ascending ? t('sort_asc') : t('sort_desc')}
        </button>
      </div>
      {visible.length === 0 ? (
        <div className="empty-state">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{t('th_title')}</th>
                <th scope="col">{t('th_starts')}</th>
                <th scope="col">{t('th_location')}</th>
                <th scope="col">{t('th_status')}</th>
                <th scope="col">
                  <span className="visually-hidden">{t('th_actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((event) => (
                <tr key={event.id}>
                  <td className="cell-title">
                    {event.title}
                    <span className="cell-slug">{event.category}</span>
                  </td>
                  <td className="tabular">{formatStart(event.startsAt)}</td>
                  <td>{event.location}</td>
                  <td>
                    <span className={event.status === 'published' ? 'badge badge-open' : 'badge'}>
                      {event.status === 'published' ? t('status_published') : t('status_draft')}
                    </span>
                  </td>
                  <td>
                    <span className="cell-actions">
                      <Link
                        className="button button-ghost button-small"
                        href={`/admin/events/${event.id}`}
                      >
                        {t('edit')}
                      </Link>
                      <DeleteButton
                        action={async () => {
                          await props.deleteAction(event.id);
                        }}
                        label={t('delete')}
                        confirm={t('confirm', { title: event.title })}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
