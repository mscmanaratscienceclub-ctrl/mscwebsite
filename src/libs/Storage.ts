import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Env } from '@/libs/Env';

/** Bucket an uploaded image belongs to. */
export type ImageScope = 'public' | 'private';

const client = new S3Client({
  region: Env.AWS_REGION,
  endpoint: Env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true,
  credentials: {
    accessKeyId: Env.AWS_ACCESS_KEY_ID,
    secretAccessKey: Env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Chooses the bucket holding images of one scope.
 * @param scope - Media shown on the site or media behind a session.
 * @returns The bucket name.
 */
function bucketFor(scope: ImageScope) {
  return scope === 'public' ? Env.IMAGES_PUBLIC_BUCKET : Env.IMAGES_PRIVATE_BUCKET;
}

/**
 * Builds the address an image is read from once it is stored.
 * @param scope - Bucket holding the object.
 * @param key - Object key inside that bucket.
 * @returns A content-domain URL for public objects, and an app path that checks the session otherwise.
 */
export function imageUrl(scope: ImageScope, key: string) {
  if (scope === 'private') {
    return `/media/${key}`;
  }
  const endpoint = new URL(Env.AWS_ENDPOINT_URL_S3);
  return `${endpoint.protocol}//${Env.IMAGES_PUBLIC_BUCKET}.${Env.IMAGES_PUBLIC_DOMAIN}/${key}`;
}

/**
 * Stores an image object in the bucket matching its scope.
 * @param props - Scope, key, bytes, and content type of the object.
 */
export async function storeImage(props: {
  scope: ImageScope;
  key: string;
  body: Uint8Array;
  contentType: string;
}) {
  await client.send(
    new PutObjectCommand({
      Bucket: bucketFor(props.scope),
      Key: props.key,
      Body: props.body,
      ContentType: props.contentType,
      CacheControl:
        props.scope === 'public' ? 'public, max-age=31536000, immutable' : 'private, max-age=3600',
    }),
  );
}

/**
 * Reads an image from the private bucket.
 * @param key - Object key inside the private bucket.
 * @returns The bytes and content type, or null when the object is gone.
 */
export async function readPrivateImage(key: string) {
  try {
    const result = await client.send(
      new GetObjectCommand({ Bucket: Env.IMAGES_PRIVATE_BUCKET, Key: key }),
    );
    const body = await result.Body?.transformToByteArray();
    return body ? { body, contentType: result.ContentType ?? 'application/octet-stream' } : null;
  } catch {
    return null;
  }
}
