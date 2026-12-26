import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { Env } from './src/libs/Env';

const withNextIntl = createNextIntlPlugin('./src/libs/I18n.ts');

const nextConfig: NextConfig = {
  allowedDevOrigins: Env.NEXT_PUBLIC_APP_URL ? [new URL(Env.NEXT_PUBLIC_APP_URL).hostname] : [],
  devIndicators: false,
  poweredByHeader: false,
  reactStrictMode: true,
  // PGlite resolves its wasm and data files relative to its own package at runtime.
  serverExternalPackages: ['@electric-sql/pglite'],
  images: {
    // Public uploads are read straight from the Tigris content domain for their bucket.
    remotePatterns: [{ protocol: 'https', hostname: '**.t3.tigrisfiles.io' }],
  },
};

export default withNextIntl(nextConfig);
