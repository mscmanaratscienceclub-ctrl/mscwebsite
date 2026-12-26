import { NextResponse } from 'next/server';

/**
 * Passes requests through; authorization is enforced in server layouts and actions.
 * @returns The next response.
 */
export function proxy() {
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next|.*..*).*)'] };
