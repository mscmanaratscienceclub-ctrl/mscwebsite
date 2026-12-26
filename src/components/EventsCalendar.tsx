'use client';

import { HStack } from '@astryxdesign/core/HStack';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { EventList } from '@/components/EventList';
import type { EventRow } from '@/libs/Content';

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const weekdayLabels = () => {
  const format = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
  return Array.from({ length: 7 }, (_, index) => format.format(new Date(2024, 0, index + 1)));
};

/**
 * Month calendar with a day detail panel and an optional upcoming list.
 * @param props - Published events and whether to render the upcoming list.
 * @returns The calendar and optional upcoming list.
 */
export function EventsCalendar(props: { events: EventRow[]; hasUpcomingList?: boolean }) {
  const t = useTranslations('EventsPage');
  const now = new Date();
  const soonest = props.events.find((event) => event.startsAt >= now) ?? props.events[0];
  const anchor = soonest ? soonest.startsAt : now;
  const [year, setYear] = useState(anchor.getFullYear());
  const [month, setMonth] = useState(anchor.getMonth());
  const [selected, setSelected] = useState<string | null>(null);

  const byDay = new Map<string, EventRow[]>();
  for (const event of props.events) {
    const key = dayKey(event.startsAt);
    const list = byDay.get(key) ?? [];
    list.push(event);
    byDay.set(key, list);
  }

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
  const todayKey = dayKey(now);

  const shift = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
    setSelected(null);
  };

  const selectedEvents = selected ? (byDay.get(selected) ?? []) : [];
  const upcoming = props.events.filter((event) => event.startsAt >= now).slice(0, 6);

  const calendar = (
    <section className="msc-calendar" aria-label={t('calendar_aria')}>
      <HStack gap={2} vAlign="center" hAlign="between" className="msc-calendar__head">
        <h2 className="msc-calendar__title" aria-live="polite">
          {monthLabel}
        </h2>
        <HStack gap={1}>
          <button
            type="button"
            className="msc-calendar__nav"
            onClick={() => {
              shift(-1);
            }}
            aria-label={t('prev_month')}
          >
            ‹
          </button>
          <button
            type="button"
            className="msc-calendar__nav"
            onClick={() => {
              shift(1);
            }}
            aria-label={t('next_month')}
          >
            ›
          </button>
        </HStack>
      </HStack>
      <div className="msc-calendar__grid msc-calendar__weekdays" aria-hidden="true">
        {weekdayLabels().map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="msc-calendar__grid">
        {cells.map((day, index) => {
          if (day === null) {
            return <span key={`blank-${index}`} className="msc-calendar__blank" />;
          }
          const key = dayKey(new Date(year, month, day));
          const dayEvents = byDay.get(key) ?? [];
          const isSelected = selected === key;
          return (
            <button
              key={key}
              type="button"
              className={`msc-calendar__day${isSelected ? ' is-selected' : ''}${key === todayKey ? ' is-today' : ''}`}
              onClick={() => {
                setSelected(isSelected ? null : key);
              }}
              aria-pressed={isSelected}
              aria-label={`${day} ${monthLabel}${dayEvents.length ? `, ${t('day_event_count', { count: dayEvents.length })}` : ''}`}
            >
              <span>{day}</span>
              {dayEvents.length > 0 && (
                <span className="msc-calendar__dots">
                  {dayEvents.slice(0, 3).map((event) => (
                    <span key={event.id} className="msc-calendar__dot" />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {selected && (
        <section className="msc-calendar__detail">
          <h3>
            {new Date(`${selected}T00:00`).toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </h3>
          {selectedEvents.length === 0 ? (
            <p className="msc-calendar__muted">{t('day_empty')}</p>
          ) : (
            <ul className="msc-calendar__list">
              {selectedEvents.map((event) => (
                <li key={event.id}>
                  <span className="msc-calendar__dot" aria-hidden="true" />
                  <div>
                    <strong>{event.title}</strong>
                    <p>
                      {event.startsAt.toLocaleTimeString('en-GB', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · {event.location}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </section>
  );

  if (props.hasUpcomingList === false) {
    return calendar;
  }

  return (
    <section className="msc-events__grid">
      {calendar}
      <aside className="msc-events__aside" aria-label={t('upcoming_aria')}>
        <h2 className="msc-calendar__title">{t('upcoming_title')}</h2>
        <EventList events={upcoming} emptyLabel={t('upcoming_empty')} />
      </aside>
    </section>
  );
}
