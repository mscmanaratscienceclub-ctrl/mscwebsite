import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { PublicPage } from '@/components/PageFrame';
import { PageHeader } from '@/components/PageHeader';

const sections = {
  privacy: ['information', 'use', 'photos', 'storage', 'cookies', 'requests'],
  terms: ['accounts', 'conduct', 'events', 'content', 'availability', 'changes'],
};

export async function PolicyPage(props: { policy: keyof typeof sections }) {
  const t = await getTranslations('PolicyPage');
  const shell = await getTranslations('Shell');
  const other = props.policy === 'privacy' ? 'terms' : 'privacy';
  const topics = sections[props.policy].map((id) => ({
    id,
    title: t(`${id}.title`),
    text: t(`${id}.text`),
  }));
  return (
    <PublicPage>
      <PageHeader
        art={props.policy === 'privacy' ? 'it0' : 'journal0'}
        eyebrow={t('updated')}
        title={shell(props.policy)}
        lede={t(`${props.policy}_intro`)}
      />
      <article className="policy">
        <nav aria-label={t('contents')}>
          <span className="sky-label">{t('contents')}</span>
          <ol>
            {topics.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div>
          {topics.map(({ id, title, text }) => (
            <section key={id} id={id}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
          <p>
            {t('contact')} <a href={`mailto:${shell('email')}`}>{shell('email')}</a>
          </p>
          <Link href={`/${other}`}>{shell(other)} ↗</Link>
        </div>
      </article>
    </PublicPage>
  );
}
