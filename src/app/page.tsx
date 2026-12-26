import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { Stations } from '@/components/home/Stations';
import { Valley } from '@/components/home/Valley';
import { site } from '@/data/site';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const t = await getTranslations('LandingPage');
  return (
    <main className="sky-home">
      <Valley>
        <h1>{t.rich('sky_title', { br: () => <br /> })}</h1>
        <p>{t('sky_lede')}</p>
        <div className="sky-actions">
          <Link href="/join" className="sky-button">
            {t('hero_join')} <span aria-hidden="true">↗</span>
          </Link>
          <a href="#divisions" className="sky-button secondary">
            {t('explore')} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </Valley>
      <div className="sky-metrics">
        {site.metrics.map((item) => (
          <div key={item.key}>
            <Image width={44} height={44} alt="" unoptimized src={`/pixel/${item.key}.png`} />
            <strong>{item.value}</strong> {t(item.key)}
          </div>
        ))}
      </div>
      <Stations />
    </main>
  );
}
