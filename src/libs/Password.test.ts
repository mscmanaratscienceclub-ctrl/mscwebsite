import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './Password';

describe('password hashing', () => {
  it('accepts the password it hashed', async () => {
    const stored = await hashPassword('correct horse battery staple');
    await expect(verifyPassword('correct horse battery staple', stored)).resolves.toBeTruthy();
  });

  it('salts each hash differently', async () => {
    const first = await hashPassword('same-secret');
    const second = await hashPassword('same-secret');
    expect(first).not.toBe(second);
  });

  it('rejects a different password', async () => {
    const stored = await hashPassword('open-sesame');
    await expect(verifyPassword('open-sesamf', stored)).resolves.toBeFalsy();
  });

  it('rejects malformed stored hashes', async () => {
    await expect(verifyPassword('anything', 'not-a-hash')).resolves.toBeFalsy();
    await expect(verifyPassword('anything', 'scrypt$onlysalt')).resolves.toBeFalsy();
  });
});
