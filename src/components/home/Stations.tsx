import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { FestivalPhotos } from '@/components/home/FestivalPhotos';
import { site } from '@/data/site';
import { recapHeadline } from '@/data/stemfestRecap';
import { allMembers, publishedEvents, publishedPosts } from '@/libs/Content';

const { now } = Date;
const utc = Date.UTC;
const dateFormat = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', ...options });
function Sprite(props: { name: string }) {
  return (
    <div className="sprite" data-art={props.name} aria-hidden="true">
      <i />
      <i />
      <div className="sprite-shadow" />
      <div className="sprite-figure">
        {[0, 1].map((frame) => (
          <Image
            key={frame}
            alt=""
            unoptimized
            width={56}
            height={48}
            src={`/pixel/${props.name}${frame}.png`}
          />
        ))}
      </div>
    </div>
  );
}

function Month(props: { dates: Date[]; start: Date }) {
  const month = dateFormat(props.start, { month: 'long', year: 'numeric' });
  const year = Number(dateFormat(props.start, { year: 'numeric' }));
  const index = Number(dateFormat(props.start, { month: 'numeric' })) - 1;
  const count = new Date(utc(year, index + 1, 0)).getUTCDate();
  const offset = new Date(utc(year, index, 1)).getUTCDay();
  const days = new Set(
    props.dates
      .filter((d) => dateFormat(d, { month: 'long', year: 'numeric' }) === month)
      .map((d) => Number(dateFormat(d, { day: 'numeric' }))),
  );
  return (
    <aside className="sky-month">
      <span className="sky-label">{month}</span>
      <div>
        {Array.from({ length: 7 }, (_, i) => (
          <b key={i}>{dateFormat(new Date(utc(2025, 5, 1 + i)), { weekday: 'short' })}</b>
        ))}
        {Array.from({ length: offset + count }, (_, i) => {
          const day = i - offset + 1;
          return (
            <span key={i} data-event={days.has(day)}>
              {day > 0 ? day : null}
            </span>
          );
        })}
      </div>
    </aside>
  );
}
export async function Stations() {
  const [t, events, posts, members] = await Promise.all([
    getTranslations('LandingPage'),
    publishedEvents(),
    publishedPosts(),
    allMembers(),
  ]);
  const upcoming = events.filter((e) => e.startsAt.getTime() >= now());
  const board = (upcoming.length ? upcoming : events.toReversed()).slice(0, 4);
  return (
    <>
      <section id="about" className="sky-station">
        <Sprite name="about" />
        <article>
          <span className="sky-label">01 / {t('about_eyebrow')}</span>
          <h2>{t.rich('about_title', { mark: (text) => <em>{text}</em> })}</h2>
          <p>{t('about_body_one')}</p>

          <dl>
            {site.leadership.map(([name, role]) => (
              <div key={name}>
                <dt>{role}</dt>
                <dd>{name}</dd>
              </div>
            ))}
          </dl>
          <Link className="sky-link" href="/members">
            {t('members')} {members.length > 0 && `(${members.length})`} ↗
          </Link>
        </article>
      </section>
      <section id="divisions" className="sky-station">
        <article>
          <span className="sky-label">02 / {t('divisions_eyebrow')}</span>
          <h2>{t('divisions_title')}</h2>
          <div className="sky-teams">
            {site.divisions.map((division, index) => (
              <details key={division.slug} name="division" data-division={index}>
                <summary aria-controls={division.slug}>
                  <Sprite name={division.art} />
                  <span>{division.name}</span>
                </summary>
                <div id={division.slug}>
                  <p>{t(`division_${division.slug}_body`)}</p>
                  <strong>
                    {t('division_led_by')} {division.lead.name}
                  </strong>
                </div>
              </details>
            ))}
          </div>
        </article>
      </section>
      <section id="calendar" className="sky-station">
        <article>
          <span className="sky-label">03 / {t('events_eyebrow')}</span>
          <h2>{t(upcoming.length ? 'events_title' : 'past')}</h2>
          <div className="sky-schedule">
            <div>
              {board.map((event, index) => (
                <details name="event" key={event.id}>
                  <summary aria-controls={`event-${event.id}`}>
                    <time dateTime={event.startsAt.toISOString()}>
                      {dateFormat(event.startsAt, { month: 'short', day: '2-digit' })}
                    </time>
                    <span>
                      {index === 0 && upcoming.length > 0 && (
                        <small>{t('events_next_label')}</small>
                      )}
                      {event.title}
                    </span>
                  </summary>
                  <div id={`event-${event.id}`}>
                    <p>{event.description}</p>
                    {event.location} ·{' '}
                    {dateFormat(event.startsAt, { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </details>
              ))}
              {!board.length && t('events_empty')}
            </div>
            <Month dates={events.map((e) => e.startsAt)} start={board[0]?.startsAt ?? new Date()} />
          </div>
          <Link className="sky-link" href="/events">
            {t('events_cta')} ↗
          </Link>
        </article>
      </section>
      <section id="festival" className="sky-fest" aria-label={t('stemfest_title')}>
        <header>
          <span className="sky-label">04 / {t('stemfest_eyebrow')}</span>
          <h2>
            {t.rich('festival_display', {
              br: () => <br />,
              year: (year) => <span>{year}</span>,
            })}
          </h2>
        </header>
        <FestivalPhotos />
        <div>
          <dl aria-label={t('fest_stats')}>
            {(['entries', 'schools', 'volunteers'] as const).map((key) => (
              <div key={key}>
                <dt>{t(`recap.${key}`)}</dt>
                <dd>{recapHeadline[key].toLocaleString('en-GB')}</dd>
              </div>
            ))}
          </dl>
          <Link href="/stemfest" className="sky-button">
            {t('festival_link')} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
      <section id="journal" className="sky-station">
        <Sprite name="journal" />
        <article>
          <span className="sky-label">05 / {t('journal_eyebrow')}</span>
          <h2>{t('journal_title')}</h2>
          {posts.slice(0, 3).map((post) => (
            <Link className="sky-entry" key={post.id} href={`/journal/${post.slug}`}>
              <h3>{post.title} ↗</h3>
              <p>{post.excerpt}</p>
            </Link>
          ))}
          {!posts.length && <p>{t('journal_empty')}</p>}
          <Link href="/journal" className="sky-link">
            {t('journal_cta')} ↗
          </Link>
        </article>
      </section>
    </>
  );
}
