import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getTranslations } from 'next-intl/server';
import type { RecapBar, RecapClassAttendance, RecapDailySignup } from '@/data/stemfestRecap';
import {
  classAttendance,
  eventEntries,
  genderAttendance,
  recapHeadline,
  schoolReach,
  signupSeries,
} from '@/data/stemfestRecap';

const number = new Intl.NumberFormat('en-IN');

/**
 * Daily registration histogram with a peak marker and a hidden data list.
 * @param props - Daily signup counts and the chart's accessible name.
 * @returns The signup curve figure.
 */
function SignupCurve(props: { points: RecapDailySignup[]; ariaLabel: string }) {
  const max = Math.max(1, ...props.points.map((point) => point.value));
  const [first] = props.points;
  const last = props.points.at(-1);
  return (
    <figure className="msc-recap-plot">
      <figcaption className="visually-hidden">{props.ariaLabel}</figcaption>
      <ol className="msc-recap-plot__bars">
        {props.points.map((point) => (
          <li key={point.date}>
            <span
              aria-hidden="true"
              className={
                point.value === max
                  ? 'msc-recap-plot__bar msc-recap-plot__bar--peak'
                  : 'msc-recap-plot__bar'
              }
              style={{ height: `${Math.max(3, (point.value / max) * 100)}%` }}
              title={`${point.label}: ${point.value}`}
            />
            <span className="visually-hidden">
              {point.label}: {point.value}
            </span>
          </li>
        ))}
      </ol>
      <HStack gap={2} vAlign="center" hAlign="between" className="msc-recap-plot__axis">
        <Text type="supporting" color="secondary">
          {first?.label}
        </Text>
        <Text type="supporting" color="secondary">
          {last?.label}
        </Text>
      </HStack>
    </figure>
  );
}

/**
 * Horizontal ranking bars for entries per event.
 * @param props - Rows, the value scale, and the chart's accessible name.
 * @returns The ranking list.
 */
function RankRows(props: { rows: RecapBar[]; ariaLabel: string }) {
  const max = Math.max(1, ...props.rows.map((row) => row.value));
  return (
    <ul className="msc-recap-rows" aria-label={props.ariaLabel}>
      {props.rows.map((row) => (
        <li key={row.label} className="msc-recap-row">
          <span className="msc-recap-row__label" title={row.label}>
            {row.label}
          </span>
          <span className="msc-recap-row__track">
            <span
              className="msc-recap-row__fill"
              style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }}
            />
          </span>
          <span className="msc-recap-row__value">{number.format(row.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Attendance bars with a threshold tone per class.
 * @param props - Class rows and the chart's accessible name.
 * @returns The attendance list.
 */
function TurnoutRows(props: { rows: RecapClassAttendance[]; ariaLabel: string }) {
  return (
    <ul className="msc-recap-rows" aria-label={props.ariaLabel}>
      {props.rows.map((row) => (
        <li key={row.label} className="msc-recap-row">
          <span className="msc-recap-row__label">{row.label}</span>
          <span className="msc-recap-row__track">
            <span
              className={
                row.rate >= 72
                  ? 'msc-recap-row__fill msc-recap-row__fill--blue'
                  : 'msc-recap-row__fill msc-recap-row__fill--red'
              }
              style={{ width: `${row.rate}%` }}
            />
          </span>
          <span className="msc-recap-row__value" title={`${row.marked}/${row.total}`}>
            {row.rate}%
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Share bar for host-versus-visiting entries.
 * @param props - Segment values, labels and the figure's accessible name.
 * @returns The stacked share figure.
 */
function SchoolShare(props: { ariaLabel: string; hostLabel: string; visitingLabel: string }) {
  const segments = [
    {
      key: 'host',
      label: props.hostLabel,
      value: schoolReach.hostForms,
      tone: 'red',
    },
    {
      key: 'visiting',
      label: props.visitingLabel,
      value: schoolReach.visitingForms,
      tone: 'blue',
    },
  ];
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  return (
    <figure className="msc-recap-share">
      <figcaption className="visually-hidden">{props.ariaLabel}</figcaption>
      <span className="msc-recap-share__bar" aria-hidden="true">
        {segments.map((segment) => (
          <span
            key={segment.key}
            className={`msc-recap-share__fill msc-recap-share__fill--${segment.tone}`}
            style={{ flexGrow: segment.value }}
          />
        ))}
      </span>
      <ul className="msc-recap-share__legend">
        {segments.map((segment) => (
          <li key={segment.key}>
            <span
              className={`msc-recap-share__dot msc-recap-share__dot--${segment.tone}`}
              aria-hidden="true"
            />
            <Text type="supporting">{segment.label}</Text>
            <Text type="supporting" color="secondary" className="msc-recap-share__value">
              {number.format(segment.value)} · {Math.round((segment.value / total) * 100)}%
            </Text>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/**
 * Recap band: a written account of the festival, then six infographics.
 * @returns The recap section that opens the STEM Fest page.
 */
export async function StemFestRecap() {
  const t = await getTranslations('StemFestPage');
  const genderLabels = {
    female: t('gender_female'),
    male: t('gender_male'),
  };
  const genderRows = genderAttendance.map((row) => ({
    label: genderLabels[row.key],
    marked: row.marked,
    total: row.total,
    rate: row.rate,
  }));
  return (
    <section className="msc-recap">
      <article className="msc-recap__article" aria-label={t('article_aria')}>
        <header className="msc-recap__article-meta">
          <Text type="label" weight="semibold">
            {t('article_byline')}
          </Text>
          <span className="msc-recap__meta-rule" aria-hidden="true" />
          <Text type="label" color="secondary">
            {t('article_dateline')}
          </Text>
        </header>
        <VStack gap={4} className="msc-recap__article-body">
          <Text className="msc-recap__lead">{t('article_p1')}</Text>
          <Text>{t('article_p2')}</Text>
          <Heading level={2} className="msc-recap__subhead">
            {t('article_subhead_1')}
          </Heading>
          <Text>{t('article_p3')}</Text>
          <blockquote className="msc-recap__quote">
            <Text type="large">{t('article_quote')}</Text>
          </blockquote>
          <Heading level={2} className="msc-recap__subhead">
            {t('article_subhead_2')}
          </Heading>
          <Text>{t('article_p4')}</Text>
          <Text>{t('article_p5')}</Text>
          <Heading level={2} className="msc-recap__subhead">
            {t('article_subhead_3')}
          </Heading>
          <Text>{t('article_p6')}</Text>
          <Text>{t('article_p7')}</Text>
        </VStack>
      </article>
      <section className="msc-recap__charts" aria-label={t('charts_aria')}>
        <header className="msc-recap__charts-head">
          <HStack gap={2} vAlign="center">
            <span className="msc-eyebrow__dot" aria-hidden="true" />
            <Text type="label" weight="semibold" color="secondary">
              {t('charts_kicker')}
            </Text>
          </HStack>
          <Heading level={2} textWrap="balance">
            {t('charts_title')}
          </Heading>
          <Text type="large" color="secondary">
            {t('charts_lede')}
          </Text>
        </header>
        <Grid columns={{ minWidth: 300, max: 2 }} gap={3} className="msc-recap__grid">
          <VStack gap={3} className="msc-recap-card msc-recap-card--wide">
            <HStack gap={3} vAlign="start" hAlign="between">
              <VStack gap={1}>
                <Heading level={3}>{t('signup_title')}</Heading>
                <Text type="supporting" color="secondary">
                  {t('signup_lede')}
                </Text>
              </VStack>
              <span className="msc-recap-card__index" aria-hidden="true">
                01
              </span>
            </HStack>
            <SignupCurve points={signupSeries} ariaLabel={t('signup_aria')} />
            <Text type="supporting" color="secondary" className="msc-recap-card__note">
              {t('signup_note')}
            </Text>
          </VStack>
          <VStack gap={3} className="msc-recap-card">
            <HStack gap={3} vAlign="start" hAlign="between">
              <VStack gap={1}>
                <Heading level={3}>{t('events_title')}</Heading>
                <Text type="supporting" color="secondary">
                  {t('events_lede')}
                </Text>
              </VStack>
              <span className="msc-recap-card__index" aria-hidden="true">
                02
              </span>
            </HStack>
            <RankRows rows={eventEntries} ariaLabel={t('events_aria')} />
            <Text type="supporting" color="secondary" className="msc-recap-card__note">
              {t('events_note')}
            </Text>
          </VStack>
          <VStack gap={3} className="msc-recap-card">
            <HStack gap={3} vAlign="start" hAlign="between">
              <VStack gap={1}>
                <Heading level={3}>{t('turnout_title')}</Heading>
                <Text type="supporting" color="secondary">
                  {t('turnout_lede')}
                </Text>
              </VStack>
              <span className="msc-recap-card__index" aria-hidden="true">
                03
              </span>
            </HStack>
            <TurnoutRows rows={classAttendance} ariaLabel={t('turnout_aria')} />
            <Text type="supporting" color="secondary" className="msc-recap-card__note">
              {t('turnout_note')}
            </Text>
          </VStack>
          <VStack gap={3} className="msc-recap-card">
            <HStack gap={3} vAlign="start" hAlign="between">
              <VStack gap={1}>
                <Heading level={3}>{t('schools_title')}</Heading>
                <Text type="supporting" color="secondary">
                  {t('schools_lede')}
                </Text>
              </VStack>
              <span className="msc-recap-card__index" aria-hidden="true">
                04
              </span>
            </HStack>
            <SchoolShare
              ariaLabel={t('schools_aria')}
              hostLabel={t('schools_host')}
              visitingLabel={t('schools_visiting')}
            />
            <HStack gap={3} vAlign="end" className="msc-recap__school-figure">
              <Text className="msc-recap__figure">{number.format(schoolReach.distinct)}</Text>
              <Text type="supporting" color="secondary">
                {t('schools_unit')}
              </Text>
            </HStack>
            <Text type="supporting" color="secondary" className="msc-recap-card__note">
              {t('schools_note', {
                count: schoolReach.singleEntrantSchools,
                share: schoolReach.topThreeShare,
              })}
            </Text>
          </VStack>
          <VStack gap={3} className="msc-recap-card">
            <HStack gap={3} vAlign="start" hAlign="between">
              <VStack gap={1}>
                <Heading level={3}>{t('gender_title')}</Heading>
                <Text type="supporting" color="secondary">
                  {t('gender_lede')}
                </Text>
              </VStack>
              <span className="msc-recap-card__index" aria-hidden="true">
                05
              </span>
            </HStack>
            <TurnoutRows rows={genderRows} ariaLabel={t('gender_aria')} />
            <Text type="supporting" color="secondary" className="msc-recap-card__note">
              {t('gender_note')}
            </Text>
          </VStack>
          <VStack gap={3} className="msc-recap-card msc-recap-card--wide">
            <HStack gap={3} vAlign="start" hAlign="between">
              <VStack gap={1}>
                <Heading level={3}>{t('crew_title')}</Heading>
                <Text type="supporting" color="secondary">
                  {t('crew_lede')}
                </Text>
              </VStack>
              <span className="msc-recap-card__index" aria-hidden="true">
                06
              </span>
            </HStack>
            <ul className="msc-recap__crew" aria-label={t('crew_aria')}>
              <li>
                <Text className="msc-recap__figure">{number.format(recapHeadline.volunteers)}</Text>
                <Text type="label" weight="semibold">
                  {t('crew_volunteers')}
                </Text>
                <Text type="supporting" color="secondary">
                  {t('crew_volunteers_note')}
                </Text>
              </li>
              <li>
                <Text className="msc-recap__figure">
                  {number.format(recapHeadline.ambassadors)}
                </Text>
                <Text type="label" weight="semibold">
                  {t('crew_ambassadors')}
                </Text>
                <Text type="supporting" color="secondary">
                  {t('crew_ambassadors_note', { count: recapHeadline.ambassadorSchools })}
                </Text>
              </li>
              <li>
                <Text className="msc-recap__figure">{number.format(recapHeadline.referrers)}</Text>
                <Text type="label" weight="semibold">
                  {t('crew_referrers')}
                </Text>
                <Text type="supporting" color="secondary">
                  {t('crew_referrers_note', { count: recapHeadline.referredEntries })}
                </Text>
              </li>
            </ul>
          </VStack>
        </Grid>
      </section>
    </section>
  );
}
