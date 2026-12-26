import type { MetadataRoute } from 'next';
import { Env } from '@/libs/Env';

export default function sitemap(): MetadataRoute.Sitemap {
  const root = Env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  return [
    '',
    '/members',
    '/gallery',
    '/journal',
    '/stemfest',
    '/forms/volunteer',
    '/join',
    '/privacy',
    '/terms',
    '/sign-in',
    '/sign-up',
  ].map((path) => ({
    url: `${root}${path}`,
    lastModified: new Date(),
  }));
}
