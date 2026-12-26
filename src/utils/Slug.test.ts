import { describe, expect, it } from 'vitest';
import { slugify } from './Slug';

describe('Slug', () => {
  describe(slugify, () => {
    it('lowercases and hyphenates words', () => {
      expect(slugify('STEM Fest Volunteer')).toBe('stem-fest-volunteer');
    });

    it('strips punctuation and collapses gaps', () => {
      expect(slugify('  Robotics & Space -- Club!  ')).toBe('robotics-space-club');
    });

    it('trims leading and trailing hyphens', () => {
      expect(slugify('-leading and trailing-')).toBe('leading-and-trailing');
    });

    it('returns an empty string for symbol-only input', () => {
      expect(slugify('!!! ???')).toBe('');
    });
  });
});
