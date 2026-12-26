import { getTranslations } from 'next-intl/server';
import type { EventRow } from '@/libs/Content';
import { eventCategories } from '@/models/Schema';
import { toDateTimeInput } from '@/utils/Date';

export async function EventForm(props: {
  event?: EventRow;
  action: (formData: FormData) => Promise<void>;
  error?: string;
}) {
  const t = await getTranslations('EventForm');
  return (
    <form className="panel-form" action={props.action}>
      {props.error && (
        <p className="notice error" role="alert">
          {t('error')}
        </p>
      )}
      <label>
        {t('title_label')}
        <input
          name="title"
          required
          minLength={5}
          maxLength={160}
          defaultValue={props.event?.title}
          placeholder={t('title_placeholder')}
        />
      </label>
      <label>
        {t('description_label')}
        <textarea
          name="description"
          required
          minLength={10}
          maxLength={600}
          rows={4}
          defaultValue={props.event?.description}
          placeholder={t('description_placeholder')}
        />
      </label>
      <div className="field-row">
        <label>
          {t('location_label')}
          <input
            name="location"
            required
            minLength={2}
            maxLength={120}
            defaultValue={props.event?.location}
            placeholder={t('location_placeholder')}
          />
        </label>
        <label>
          {t('category_label')}
          <select name="category" defaultValue={props.event?.category ?? 'General'}>
            {eventCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="field-row">
        <label>
          {t('starts_label')}
          <input
            type="datetime-local"
            name="startsAt"
            required
            defaultValue={toDateTimeInput(props.event?.startsAt)}
          />
        </label>
        <label>
          {t('ends_label')} <span className="label-hint">{t('optional')}</span>
          <input
            type="datetime-local"
            name="endsAt"
            defaultValue={toDateTimeInput(props.event?.endsAt)}
          />
        </label>
      </div>
      <label>
        {t('status_label')}
        <select name="status" defaultValue={props.event?.status ?? 'draft'}>
          <option value="draft">{t('status_draft')}</option>
          <option value="published">{t('status_published')}</option>
        </select>
      </label>
      <button type="submit">{props.event ? t('save') : t('create')}</button>
    </form>
  );
}
