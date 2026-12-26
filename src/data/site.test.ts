import { describe, expect, it } from 'vitest';
import { site, starterEvents, starterPosts, volunteerFields } from '@/data/site';
import { eventCategories, formFieldTypes } from '@/models/Schema';

describe('Site content', () => {
  describe('divisions', () => {
    it('keeps slugs, names, artwork and tones distinct', () => {
      const slugs = site.divisions.map((division) => division.slug);
      const names = site.divisions.map((division) => division.name);
      const artwork = site.divisions.map((division) => division.art);
      expect(new Set(slugs).size).toBe(site.divisions.length);
      expect(new Set(names).size).toBe(site.divisions.length);
      expect(new Set(artwork).size).toBe(site.divisions.length);
      for (const division of site.divisions) {
        expect(['red', 'blue', 'yellow']).toContain(division.tone);
      }
    });

    it('keeps the six expected teams', () => {
      expect(site.divisions.map((division) => division.slug)).toStrictEqual([
        'activity',
        'media',
        'academic',
        'it',
        'engineering',
        'creative',
      ]);
    });
  });

  describe('metrics', () => {
    it('keeps metric keys unique', () => {
      const keys = site.metrics.map((metric) => metric.key);
      expect(new Set(keys).size).toBe(keys.length);
      for (const metric of site.metrics) {
        expect(metric.value.trim()).not.toBe('');
      }
    });
  });

  describe('starter events', () => {
    it('seeds unique, valid published events', () => {
      const titles = starterEvents.map((event) => event.title);
      const categories = new Set<string>(eventCategories);
      expect(new Set(titles).size).toBe(titles.length);
      for (const event of starterEvents) {
        expect(event.status).toBe('published');
        expect(categories.has(event.category)).toBeTruthy();
        expect(Number.isNaN(event.startsAt.getTime())).toBeFalsy();
        expect(
          event.endsAt === null || event.endsAt.getTime() >= event.startsAt.getTime(),
        ).toBeTruthy();
      }
    });

    it('lists events in calendar order', () => {
      const starts = starterEvents.map((event) => event.startsAt.getTime());
      expect(starts).toStrictEqual(starts.toSorted((left, right) => left - right));
    });
  });

  describe('starter posts', () => {
    it('keeps slugs unique and routable', () => {
      const slugs = starterPosts.map((post) => post.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const post of starterPosts) {
        expect(post.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
      }
    });

    it('meets the editor validation lengths', () => {
      for (const post of starterPosts) {
        expect(post.title.length).toBeGreaterThanOrEqual(5);
        expect(post.excerpt.length).toBeGreaterThanOrEqual(20);
        expect(post.content.length).toBeGreaterThanOrEqual(40);
      }
    });
  });

  describe('volunteer form', () => {
    it('keeps field keys unique and supported', () => {
      const keys = volunteerFields.map((field) => field.key);
      const types = new Set<string>(formFieldTypes);
      expect(new Set(keys).size).toBe(keys.length);
      for (const field of volunteerFields) {
        expect(field.key).toMatch(/^[a-z][a-zA-Z0-9]*$/u);
        expect(field.label.trim()).not.toBe('');
        expect(types.has(field.type)).toBeTruthy();
      }
    });
  });
});
