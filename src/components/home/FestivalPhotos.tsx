'use client';

import { Lightbox } from '@astryxdesign/core/Lightbox';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { stemFestPreview } from '@/data/stemfest';

const frameNumber = (number: number) => String(number).padStart(2, '0');

export function FestivalPhotos() {
  const t = useTranslations('LandingPage');
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const touchStart = useRef<React.Touch | null>(null);
  const media = stemFestPreview.map(({ id, src }) => {
    const caption = t(`festival_photos.${id}`);
    return { src, alt: caption, caption };
  });
  const photo = media[index];
  if (!photo) {
    return null;
  }
  const move = (step: number) => {
    setIndex((current) => (current + step + media.length) % media.length);
  };
  return (
    <figure className="fest-album">
      <button
        className="fest-print"
        type="button"
        aria-haspopup="dialog"
        aria-label={t('festival_open', { caption: photo.caption })}
        onClick={() => {
          setOpen(true);
        }}
        onTouchStart={(event) => {
          touchStart.current = event.touches[0] ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          const end = event.changedTouches.item(0);
          if (start && end) {
            const distance = end.clientX - start.clientX;
            if (Math.abs(distance) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
              move(distance > 0 ? -1 : 1);
            }
          }
        }}
      >
        <Image
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          width={1200}
          height={800}
          unoptimized
        />
        <span aria-live="polite">
          {photo.caption}
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" />
          </svg>
        </span>
      </button>
      <figcaption>
        <button
          type="button"
          aria-label={t('festival_previous')}
          onClick={() => {
            move(-1);
          }}
        >
          ←
        </button>
        {frameNumber(index + 1)} / {frameNumber(media.length)}
        <button
          type="button"
          aria-label={t('festival_next')}
          onClick={() => {
            move(1);
          }}
        >
          →
        </button>
      </figcaption>
      <Lightbox
        media={media}
        index={index}
        onIndexChange={setIndex}
        isOpen={open}
        onOpenChange={setOpen}
        hasZoom
      />
    </figure>
  );
}
