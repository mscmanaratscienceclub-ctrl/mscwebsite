import { Theme } from '@astryxdesign/core/theme';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import {
  Newsreader,
  Space_Grotesk,
  Instrument_Serif,
  Instrument_Sans,
  Geist_Mono,
} from 'next/font/google';
import '@/styles/global.css';
import '@/styles/admin.css';
import '@/styles/home.css';
import '@/styles/sky.css';
import '@/styles/pages.css';
import { MscLinkProvider } from '@/components/MscLinkProvider';
import { SiteFooter, SiteHeader } from '@/components/SiteShell';
import { mscTheme } from '@/themes/msc/msc';
import { getBaseUrl } from '@/utils/Helpers';

const obsSerif = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--obs-serif',
});
const obsSans = Instrument_Sans({ subsets: ['latin'], variable: '--obs-sans' });
const obsMono = Geist_Mono({ subsets: ['latin'], variable: '--obs-mono' });
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });
const serif = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  style: ['normal', 'italic'],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Shell');
  return {
    title: { default: t('meta_title'), template: `%s | ${t('meta_title')}` },
    description: t('meta_description'),
    metadataBase: new URL(getBaseUrl()),
  };
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const t = await getTranslations('Shell');
  const shell = (
    <html
      lang="en"
      data-theme="light"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${serif.variable} ${obsSerif.variable} ${obsSans.variable} ${obsMono.variable}`}
    >
      <body>
        <Theme theme={mscTheme} mode="light">
          <MscLinkProvider>
            <a className="skip-link" href="#main">
              {t('skip_link')}
            </a>
            <SiteHeader />
            <div id="main" tabIndex={-1}>
              {props.children}
            </div>
            <SiteFooter />
          </MscLinkProvider>
        </Theme>
      </body>
    </html>
  );
  return <NextIntlClientProvider>{shell}</NextIntlClientProvider>;
}
