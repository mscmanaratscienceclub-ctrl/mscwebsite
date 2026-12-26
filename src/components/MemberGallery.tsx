'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { VStack } from '@astryxdesign/core/VStack';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import type { MemberRow } from '@/libs/Content';
import { initialsOf } from '@/utils/Initials';
import { sortMembersByServedYear } from '@/utils/Members';

/**
 * Searchable member directory with division filters.
 * @param props - Every member in the roster.
 * @returns The searchable roster.
 */
export function MemberGallery(props: { members: MemberRow[] }) {
  const t = useTranslations('MemberGallery');
  const [query, setQuery] = useState('');
  const [division, setDivision] = useState('all');
  const [year, setYear] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const divisions = [
    ...new Set(
      props.members
        .map((member) => member.division)
        .filter((value): value is string => Boolean(value)),
    ),
  ];
  const years = [
    ...new Set(
      props.members
        .map((member) => member.servedYear)
        .filter((value): value is number => value !== null),
    ),
  ].toSorted((left, right) => right - left);
  const needle = query.trim().toLowerCase();
  const visible = sortMembersByServedYear(props.members).filter(
    (member) =>
      (division === 'all' || member.division === division) &&
      (year === null || member.servedYear === year) &&
      (!needle ||
        member.name.toLowerCase().includes(needle) ||
        member.position.toLowerCase().includes(needle)),
  );
  const byYear = new Map<number | null, MemberRow[]>();
  for (const member of visible) {
    const members = byYear.get(member.servedYear) ?? [];
    members.push(member);
    byYear.set(member.servedYear, members);
  }
  const groups = [...byYear.entries()];
  return (
    <section className="msc-gallery" aria-label={t('aria')}>
      <div className="msc-gallery__controls">
        <label className="msc-gallery__search">
          <span className="visually-hidden">{t('search_label')}</span>
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder={t('search_placeholder')}
          />
        </label>
        {years.length > 0 && (
          <fieldset className="msc-gallery__filters" aria-label={t('filter_year')}>
            <button
              type="button"
              className={year === null ? 'chip active' : 'chip'}
              onClick={() => {
                setYear(null);
              }}
            >
              {t('year_all')}
            </button>
            {years.map((value) => (
              <button
                key={value}
                type="button"
                className={year === value ? 'chip active' : 'chip'}
                onClick={() => {
                  setYear(value);
                }}
              >
                {value}
              </button>
            ))}
          </fieldset>
        )}
        {divisions.length > 0 && (
          <fieldset className="msc-gallery__filters" aria-label={t('filters_aria')}>
            <button
              type="button"
              className={division === 'all' ? 'chip active' : 'chip'}
              onClick={() => {
                setDivision('all');
              }}
            >
              {t('all_divisions')}
            </button>
            {divisions.map((name) => (
              <button
                key={name}
                type="button"
                className={division === name ? 'chip active' : 'chip'}
                onClick={() => {
                  setDivision(name);
                }}
              >
                {name}
              </button>
            ))}
          </fieldset>
        )}
        <p className="msc-gallery__count" aria-live="polite">
          {t('count', { visible: visible.length, total: props.members.length })}
        </p>
      </div>
      {visible.length === 0 ? (
        <section className="msc-empty">
          <p className="msc-empty__body">{t('empty', { query })}</p>
          <Button
            label={t('clear')}
            variant="ghost"
            onClick={() => {
              setQuery('');
              setDivision('all');
              setYear(null);
            }}
          />
        </section>
      ) : (
        groups.map(([servedYear, members]) => (
          <section className="msc-gallery__year" key={servedYear ?? 'unspecified'}>
            {year === null && (
              <h2 className="msc-gallery__year-title">
                {servedYear === null
                  ? t('year_unspecified')
                  : t('year_heading', { year: servedYear })}
              </h2>
            )}
            <Grid columns={{ minWidth: 220, max: 4 }} gap={4}>
              {members.map((member) => (
                <Card key={member.id} padding={0} height="100%">
                  <span className="msc-member__photo">
                    {member.imageUrl && !failedImages.includes(member.id) ? (
                      <Image
                        src={member.imageUrl}
                        alt={t('portrait_alt', { name: member.name })}
                        width={400}
                        height={300}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        onError={() => {
                          setFailedImages((previous) => [...previous, member.id]);
                        }}
                      />
                    ) : (
                      <span className="msc-member__initials" aria-hidden="true">
                        {initialsOf(member.name)}
                      </span>
                    )}
                  </span>
                  <VStack gap={1} padding={4}>
                    <p className="msc-member__name">{member.name}</p>
                    <p className="msc-member__division">
                      {member.position === 'Member' ? member.division : member.position}
                    </p>
                    {member.bio && <p className="msc-member__bio">{member.bio}</p>}
                  </VStack>
                </Card>
              ))}
            </Grid>
          </section>
        ))
      )}
    </section>
  );
}
