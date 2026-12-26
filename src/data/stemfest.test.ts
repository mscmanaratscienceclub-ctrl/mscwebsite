import { describe, expect, it } from 'vitest';
import { stemFestAlbums, stemFestPhotos, stemFestPreview } from '@/data/stemfest';

describe('STEM Fest photo archive', () => {
  it('keeps photograph ids and sources unique', () => {
    const ids = stemFestPhotos.map((photo) => photo.id);
    const sources = stemFestPhotos.map((photo) => photo.src);
    expect(new Set(ids).size).toBe(stemFestPhotos.length);
    expect(new Set(sources).size).toBe(stemFestPhotos.length);
  });

  it('assigns every photograph to a chapter with files', () => {
    const albumIds = new Set<string>(stemFestAlbums.map((album) => album.id));
    for (const photo of stemFestPhotos) {
      expect(albumIds.has(photo.album)).toBeTruthy();
    }
    for (const album of stemFestAlbums) {
      expect(album.files.length).toBeGreaterThan(0);
      expect(['red', 'blue', 'yellow', 'ink']).toContain(album.tone);
    }
  });

  it('uses encoded public Tigris URLs for both festival folders', () => {
    for (const photo of stemFestPhotos) {
      const url = new URL(photo.src);
      expect(url.origin).toBe('https://msc-public.t3.tigrisfiles.io');
      expect(url.pathname).toMatch(/^\/stemfest\/drive-download-[^/]+\/[^/]+\/[^/]+\.JPG$/u);
      expect(url.href).toBe(photo.src);
    }
  });

  it('previews real photographs from every chapter', () => {
    expect(stemFestPreview).toHaveLength(8);
    const ids = new Set(stemFestPhotos.map((photo) => photo.id));
    const albums = new Set(stemFestAlbums.map((album) => album.id));
    for (const photo of stemFestPreview) {
      expect(ids.has(photo.id)).toBeTruthy();
    }
    expect(new Set(stemFestPreview.map((photo) => photo.album)).size).toBe(albums.size);
  });
});
