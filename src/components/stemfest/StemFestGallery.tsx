'use client';

import { HStack } from '@astryxdesign/core/HStack';
import { useLightbox } from '@astryxdesign/core/Lightbox';
import { Text } from '@astryxdesign/core/Text';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { stemFestAlbums } from '@/data/stemfest';
import type { StemFestAlbumId, StemFestPhoto } from '@/data/stemfest';

type AlbumFilter = 'all' | StemFestAlbumId;

/**
 * Filterable photobook of every STEM Fest frame, with a full-size lightbox.
 * @param props - Every photograph in the archive.
 * @returns The chapter filters and the contact sheet.
 */
export function StemFestGallery(props: { photos: StemFestPhoto[] }) {
  const t = useTranslations('StemFest');
  const albumLabels: Record<StemFestAlbumId, string> = {
    'project-displays': t('album_project_displays'),
    esports: t('album_esports'),
    committee: t('album_committee'),
    field: t('album_field'),
  };
  const [chapter, setChapter] = useState<AlbumFilter>('all');
  const visible =
    chapter === 'all' ? props.photos : props.photos.filter((photo) => photo.album === chapter);
  const lightbox = useLightbox({
    media: visible.map((photo, index) => ({
      src: photo.src,
      alt: t('photo_alt', { album: albumLabels[photo.album], number: index + 1 }),
      caption: t('caption', {
        album: albumLabels[photo.album],
        number: String(index + 1).padStart(2, '0'),
      }),
    })),
    hasZoom: true,
  });
  return (
    <section className="msc-gallery msc-fest-gallery" aria-label={t('gallery_aria')}>
      <HStack gap={3} vAlign="center" wrap="wrap" className="msc-gallery__controls">
        <fieldset className="msc-gallery__filters" aria-label={t('filters_aria')}>
          <button
            type="button"
            className={chapter === 'all' ? 'chip active' : 'chip'}
            onClick={() => {
              setChapter('all');
            }}
          >
            {t('all_chapters')}
          </button>
          {stemFestAlbums.map((album) => (
            <button
              key={album.id}
              type="button"
              className={chapter === album.id ? 'chip active' : 'chip'}
              onClick={() => {
                setChapter(album.id);
              }}
            >
              {albumLabels[album.id]}
            </button>
          ))}
        </fieldset>
        <Text className="msc-gallery__count" color="secondary" aria-live="polite">
          {t('count_of', { visible: visible.length, total: props.photos.length })}
        </Text>
      </HStack>
      <ul className="msc-fest-gallery__grid" key={chapter}>
        {visible.map((photo, index) => (
          <li key={photo.id} className="msc-fest-gallery__item">
            <button
              type="button"
              className="msc-fest-gallery__tile"
              aria-label={t('open_photo', {
                album: albumLabels[photo.album],
                number: index + 1,
              })}
              {...lightbox.getTriggerProps(index)}
            >
              <Image
                src={photo.src}
                alt=""
                fill
                priority={index === 0}
                sizes="(max-width: 64rem) 50vw, 33vw"
              />
              <span className="msc-fest-gallery__meta" aria-hidden="true">
                <span className="msc-fest-gallery__chapter">{albumLabels[photo.album]}</span>
                <span className="msc-fest-gallery__index">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {lightbox.element}
    </section>
  );
}
