import { describe, expect, it } from 'vitest';
import { roleOf } from './Auth';

describe(roleOf, () => {
  it('keeps staff roles stored on the account', () => {
    expect(roleOf('admin')).toBe('admin');
    expect(roleOf('editor')).toBe('editor');
  });

  it('falls back to member for missing or unknown roles', () => {
    expect(roleOf()).toBe('member');
    expect(roleOf(null)).toBe('member');
    expect(roleOf('owner')).toBe('member');
  });
});
