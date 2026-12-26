import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/libs/Auth';
import { imageUrl, storeImage } from '@/libs/Storage';
import type { ImageScope } from '@/libs/Storage';

/** Maximum upload size accepted: 10 MB. */
const MAX_BYTES = 10 * 1024 * 1024;

/** Extension used for each accepted image type. */
const extensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

/**
 * Accepts a multipart file upload from a signed-in member or staff account and
 * stores it in the bucket for its scope: public art for the site, private media
 * behind a session. Defaults to the private bucket when no scope is sent.
 * @param request - Multipart request with a `file` field and an optional `scope`.
 * @returns JSON `{ url: string, id: string }` on success or `{ error: string }` on failure.
 */
export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
  }

  const extension = extensions[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: 'Unsupported file type. Use JPEG, PNG, WebP, or GIF.' },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File exceeds the 10 MB limit.' }, { status: 400 });
  }

  const scope: ImageScope = formData.get('scope') === 'public' ? 'public' : 'private';
  const key = `${crypto.randomUUID()}.${extension}`;
  await storeImage({
    scope,
    key,
    body: new Uint8Array(await file.arrayBuffer()),
    contentType: file.type,
  });

  return NextResponse.json({ url: imageUrl(scope, key), id: key });
}
