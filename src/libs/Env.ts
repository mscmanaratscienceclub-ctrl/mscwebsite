import { createEnv } from '@t3-oss/env-nextjs';
import * as z from 'zod';

export const Env = createEnv({
  server: {
    // Hosted Postgres (Supabase). `memory:` swaps in an embedded engine for tests.
    DATABASE_URL: z.string().min(1),
    AWS_ACCESS_KEY_ID: z.string().min(1),
    AWS_SECRET_ACCESS_KEY: z.string().min(1),
    AWS_ENDPOINT_URL_S3: z.url(),
    AWS_REGION: z.string().min(1).default('auto'),
    IMAGES_PUBLIC_BUCKET: z.string().min(1).default('msc-public'),
    IMAGES_PRIVATE_BUCKET: z.string().min(1).default('msc-private'),
    // Public buckets are served from their own content domain, not the API host.
    IMAGES_PUBLIC_DOMAIN: z.string().min(1).default('t3.tigrisfiles.io'),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.url().optional(),
  },
  shared: { NODE_ENV: z.enum(['test', 'development', 'production']).optional() },
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
    AWS_ENDPOINT_URL_S3: process.env.AWS_ENDPOINT_URL_S3,
    AWS_REGION: process.env.AWS_REGION,
    IMAGES_PUBLIC_BUCKET: process.env.IMAGES_PUBLIC_BUCKET,
    IMAGES_PRIVATE_BUCKET: process.env.IMAGES_PRIVATE_BUCKET,
    IMAGES_PUBLIC_DOMAIN: process.env.IMAGES_PUBLIC_DOMAIN,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NODE_ENV: process.env.NODE_ENV,
  },
});
