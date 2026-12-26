import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';

function PixelFour() {
  return (
    <svg viewBox="0 0 16 18" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
      <path
        fillRule="evenodd"
        d="M7 0h6v10h3v4h-3v4H9v-4H0V8h1V6h2V4h2V2h2zM9 4v6H4V9h1V8h1V7h1V6h1V4z"
      />
      <path fill="#a3d8ff" d="M0 13h9v1H0zm13 0h3v1h-3zm-4 4h4v1H9z" />
    </svg>
  );
}

export default async function NotFoundPage() {
  const t = await getTranslations('NotFoundPage');
  return (
    <main className="lost-orbit">
      <div className="lost-orbit-art" aria-hidden="true">
        <PixelFour />
        <Image src="/pixel/astronaut.png" width={224} height={192} unoptimized alt="" />
        <PixelFour />
      </div>
      <h1>
        <span className="sr-only">{t('eyebrow')} — </span>
        {t('title')}
      </h1>
      <p>{t('lede')}</p>
      <Link className="sky-button" href="/">
        <span aria-hidden="true">←</span>
        {t('home')}
      </Link>
    </main>
  );
}
