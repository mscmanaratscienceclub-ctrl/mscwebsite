import { describe, expect, it } from 'vitest';
import { getBaseUrl } from './Helpers';

describe('Helpers', () => {
  describe(getBaseUrl, () => {
    it('falls back to the local development URL', () => {
      expect(getBaseUrl()).toBe('http://localhost:3000');
    });
  });
});
