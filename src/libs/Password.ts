import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const keyLength = 64;

/**
 * Derives the raw scrypt key for a password and salt.
 * @param password - Plain-text password supplied by the user.
 * @param salt - Per-account random salt.
 * @returns The derived key buffer.
 */
async function deriveKey(password: string, salt: string) {
  const key: unknown = await derive(password, salt, keyLength);
  if (!Buffer.isBuffer(key)) {
    throw new TypeError('scrypt returned an unexpected key');
  }
  return key;
}

/**
 * Derives a salted scrypt hash for storage next to the account row.
 * @param password - Plain-text password supplied by the user.
 * @returns The stored hash in `scrypt$<salt>$<hash>` form.
 */
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

/**
 * Checks a password against a stored hash in constant time.
 * @param password - Plain-text password supplied by the user.
 * @param stored - Hash previously produced by {@link hashPassword}.
 * @returns Whether the password matches.
 */
export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) {
    return false;
  }
  const expected = Buffer.from(hash, 'hex');
  const key = await deriveKey(password, salt);
  return expected.length === key.length && timingSafeEqual(expected, key);
}
