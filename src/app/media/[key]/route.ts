import { NextResponse } from 'next/server';
import { getSessionUser } from '@/libs/Auth';
import { readPrivateImage } from '@/libs/Storage';

/** Shape of the object keys the uploader writes. */
const keyPattern = /^[0-9a-f-]{36}\.(?:jpg|png|webp|gif)$/u;

/**
 * Serves an image from the private bucket to a signed-in visitor.
 * @param _request - Incoming image request.
 * @param props - Route parameters with the object key.
 * @returns The image bytes, or a 401/404 when the visitor or object is missing.
 */
export async function GET(_request: Request, props: { params: Promise<{ key: string }> }) {
  const { key } = await props.params;
  if (!keyPattern.test(key)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const user = await getSessionUser();
  if (!user) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const image = await readPrivateImage(key);
  if (!image) {
    return new NextResponse('Not found', { status: 404 });
  }

  const bytes = new Uint8Array(image.body);
  return new NextResponse(bytes, {
    headers: {
      'Cache-Control': 'private, max-age=600',
      'Content-Length': String(bytes.byteLength),
      'Content-Type': image.contentType,
    },
  });
}
