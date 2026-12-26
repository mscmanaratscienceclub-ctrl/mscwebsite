'use client';

import { Lightbox } from '@astryxdesign/core/Lightbox';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { initialsOf } from '@/utils/Initials';

type WallPhoto = {
  id: string;
  src: string;
  name: string;
  group: string;
};

const photoHash = (photo: WallPhoto) => `#photo-${encodeURIComponent(photo.id)}`;
const twoDigits = (value: number) => String(value).padStart(2, '0');

function GalleryIcon(props: { name: 'deck' | 'grid' | 'arrow' | 'expand' | 'filter' }) {
  const paths = {
    arrow: 'M3 12h18m-8-8 8 8-8 8',
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    deck: 'M7 4h10v16H7z M4 6 1 7l2 12 2-.5 M20 6l3 1-2 12-2-.5',
    expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    filter: 'M3 7h4m4 0h10M3 17h10m4 0h4 M7 5h4v4H7z M13 15h4v4h-4z',
  };
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[props.name]} />
    </svg>
  );
}

function Portrait(props: { photo: WallPhoto; grid: boolean }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="print-image">
      {broken ? (
        initialsOf(props.photo.name)
      ) : (
        <Image
          src={props.photo.src}
          alt=""
          fill
          draggable={false}
          sizes={props.grid ? '(max-width: 640px) 45vw, 260px' : '(max-width: 640px) 66vw, 400px'}
          onError={() => {
            setBroken(true);
          }}
        />
      )}
      <GalleryIcon name="expand" />
    </span>
  );
}

export function GalleryWall(props: { photos: WallPhoto[] }) {
  const t = useTranslations('GalleryWall');
  const [group, setGroup] = useState('');
  const [grid, setGrid] = useState(false);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const groups = [...new Set(props.photos.map((photo) => photo.group))];
  const visible = group ? props.photos.filter((photo) => photo.group === group) : props.photos;
  const total = visible.length;
  const current = visible[index];

  useEffect(() => {
    const syncHash = () => {
      const next = props.photos.findIndex((photo) => photoHash(photo) === window.location.hash);
      if (next !== -1) {
        setGroup('');
        setIndex(next);
      }
      setOpen(next !== -1);
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
    };
  }, [props.photos]);

  const move = (delta: number) => {
    setIndex((i) => (i + delta + total) % total);
  };

  const moveWithKey = useEffectEvent(move);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        open ||
        grid ||
        total < 2 ||
        event.target instanceof HTMLSelectElement ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      ) {
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        moveWithKey(event.key === 'ArrowRight' ? 1 : -1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [open, grid, total]);

  const view = (next: number) => {
    const photo = visible[next];
    if (!photo) {
      return;
    }
    setIndex(next);
    setOpen(true);
    window.history.replaceState(null, '', photoHash(photo));
  };

  return (
    <section className="photo-wall" aria-label={t('aria')}>
      <header className="photo-tools">
        <label>
          <GalleryIcon name="filter" />
          <select
            aria-label={t('filters_aria')}
            value={group}
            onChange={(event) => {
              setGroup(event.target.value);
              setIndex(0);
            }}
          >
            <option value="">{t('all_groups')}</option>
            {groups.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div>
          {(['deck', 'grid'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={grid === (mode === 'grid')}
              onClick={() => {
                setGrid(mode === 'grid');
              }}
            >
              <GalleryIcon name={mode} />
              {t(mode)}
            </button>
          ))}
        </div>
      </header>
      {current ? (
        <>
          <div
            className={grid ? 'photo-grid' : 'photo-deck'}
            onPointerDown={(event) => {
              if (grid || !event.isPrimary || event.button !== 0) {
                return;
              }
              start.current = event.clientX;
              swiped.current = false;
              if (event.target instanceof Element) {
                event.target.setPointerCapture(event.pointerId);
              }
            }}
            onPointerCancel={() => {
              start.current = null;
            }}
            onPointerUp={(event) => {
              if (start.current === null || !event.isPrimary) {
                return;
              }
              const distance = event.clientX - start.current;
              start.current = null;
              if (Math.abs(distance) > 35) {
                swiped.current = true;
                move(distance < 0 ? 1 : -1);
              }
            }}
          >
            {visible.map((photo, i) => {
              // Shortest signed distance around the carousel, including across the first/last seam.
              const half = Math.floor(total / 2);
              const offset = ((i - index + half + total) % total) - half;
              const depth = Math.abs(offset);
              if (!grid && depth > 3) {
                return null;
              }
              const canOpen = grid || offset === 0;
              return (
                <button
                  key={photo.id}
                  className="photo-print"
                  type="button"
                  aria-label={t(canOpen ? 'open' : 'select', { name: photo.name })}
                  aria-haspopup={canOpen ? 'dialog' : undefined}
                  tabIndex={canOpen ? 0 : -1}
                  data-depth={depth}
                  style={
                    grid
                      ? undefined
                      : {
                          transform: `translateX(${offset * 74}%) translateY(${depth * depth * 3}%) rotate(${offset * 8}deg) scale(${1 - depth * 0.085})`,
                          zIndex: 4 - depth,
                        }
                  }
                  onClick={(event) => {
                    if (!grid && swiped.current && event.detail) {
                      return;
                    }
                    if (canOpen) {
                      view(i);
                    } else {
                      setIndex(i);
                    }
                  }}
                >
                  <Portrait photo={photo} grid={grid} />
                  <span className="print-text">
                    <strong>{photo.name}</strong>
                    <small>{photo.group}</small>
                  </span>
                </button>
              );
            })}
          </div>
          {grid ? (
            <p aria-live="polite">{t('count', { count: total })}</p>
          ) : (
            <div className="photo-pager">
              <button
                type="button"
                disabled={total < 2}
                onClick={() => {
                  move(-1);
                }}
                aria-label={t('previous')}
              >
                <GalleryIcon name="arrow" />
              </button>
              <output aria-label={t('position', { name: current.name, index: index + 1, total })}>
                {twoDigits(index + 1)} <span>/</span> {twoDigits(total)}
              </output>
              <button
                type="button"
                disabled={total < 2}
                onClick={() => {
                  move(1);
                }}
                aria-label={t('next')}
              >
                <GalleryIcon name="arrow" />
              </button>
            </div>
          )}
          <Lightbox
            isOpen={open}
            index={index}
            onIndexChange={view}
            onOpenChange={(next) => {
              setOpen(next);
              if (!next) {
                window.history.replaceState(
                  null,
                  '',
                  window.location.pathname + window.location.search,
                );
              }
            }}
            hasZoom
            media={visible.map((photo) => ({
              src: photo.src,
              alt: t('photo_alt', { name: photo.name }),
              caption: t('caption', { name: photo.name, group: photo.group }),
            }))}
          />
        </>
      ) : (
        <p>{t('empty')}</p>
      )}
    </section>
  );
}
