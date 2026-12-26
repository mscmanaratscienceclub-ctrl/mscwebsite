import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { memberRoster } from '@/data/members';
import { site } from '@/data/site';
import type { MemberRow } from '@/libs/Content';

export async function MemberForm(props: {
  member?: MemberRow;
  action: (formData: FormData) => Promise<void>;
  error?: string;
}) {
  const t = await getTranslations('MemberForm');
  return (
    <form className="panel-form" action={props.action}>
      {props.error && (
        <p className="notice error" role="alert">
          {t('error')}
        </p>
      )}
      <label>
        {t('name_label')}
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          defaultValue={props.member?.name}
          placeholder={t('name_placeholder')}
        />
      </label>
      <div className="field-row">
        <label>
          {t('position_label')}
          <input
            name="position"
            required
            minLength={2}
            maxLength={60}
            defaultValue={props.member?.position ?? 'Member'}
            placeholder={t('position_placeholder')}
          />
        </label>
        <label>
          {t('division_label')}
          <select name="division" defaultValue={props.member?.division ?? ''}>
            <option value="">{t('division_none')}</option>
            {site.divisions.map((division) => (
              <option key={division.name} value={division.name}>
                {division.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        {t('photo_label')}
        <input
          name="imageUrl"
          required
          defaultValue={props.member?.imageUrl}
          list="member-images"
          placeholder={t('photo_placeholder')}
        />
        <datalist id="member-images">
          {memberRoster.map((person) => (
            <option key={person.slug} value={person.imageUrl}>
              {person.name}
            </option>
          ))}
        </datalist>
      </label>
      {props.member && (
        <div className="member-preview">
          <Image
            src={props.member.imageUrl}
            alt={t('current_alt', { name: props.member.name })}
            width={96}
            height={120}
          />
          <p className="muted">{t('current_photo')}</p>
        </div>
      )}
      <label>
        {t('bio_label')} <span className="label-hint">{t('optional')}</span>
        <textarea
          name="bio"
          rows={3}
          maxLength={600}
          defaultValue={props.member?.bio ?? ''}
          placeholder={t('bio_placeholder')}
        />
      </label>
      <div className="field-row">
        <label>
          {t('order_label')}
          <input
            type="number"
            name="sortOrder"
            min={0}
            max={999}
            required
            defaultValue={props.member?.sortOrder ?? 100}
          />
          <span className="label-hint">{t('order_hint')}</span>
        </label>
        <label>
          {t('served_year_label')}
          <input
            type="number"
            name="servedYear"
            min={2000}
            max={2100}
            required
            defaultValue={props.member?.servedYear ?? new Date().getFullYear()}
          />
          <span className="label-hint">{t('served_year_hint')}</span>
        </label>
      </div>
      <button type="submit">{props.member ? t('save') : t('add')}</button>
    </form>
  );
}
