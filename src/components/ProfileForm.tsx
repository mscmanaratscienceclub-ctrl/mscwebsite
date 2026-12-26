import { Button } from '@astryxdesign/core/Button';
import { getTranslations } from 'next-intl/server';
import { ImageUploader } from '@/components/ImageUploader';
import { TagInput } from '@/components/TagInput';
import { site } from '@/data/site';
import type { UserProfile } from '@/models/Schema';

/**
 * Editable club profile fields for the signed-in member.
 * @param props - Stored profile, identity, save action, and optional error flag.
 * @returns The profile form.
 */
export async function ProfileForm(props: {
  profile: UserProfile | null;
  name: string;
  email: string;
  action: (formData: FormData) => Promise<void>;
  error?: string;
}) {
  const t = await getTranslations('ProfileForm');

  return (
    <form className="panel-form" action={props.action}>
      {props.error && (
        <p className="notice error" role="alert">
          {t('error')}
        </p>
      )}
      <div className="profile-avatar-field">
        <span className="form-field-label">{t('avatar_label')}</span>
        <ImageUploader
          name="avatarUrl"
          shape="avatar"
          scope="private"
          label={t('avatar_label')}
          currentUrl={props.profile?.avatarUrl}
          currentAlt={props.name}
          removeLabel={t('avatar_remove')}
          uploadLabel={t('avatar_upload')}
          uploadingLabel={t('avatar_uploading')}
          errorPrefix={t('avatar_error')}
        />
        <span className="label-hint">{t('avatar_hint')}</span>
      </div>
      <label>
        {t('name_label')}
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          defaultValue={props.name}
          autoComplete="name"
          placeholder={t('name_placeholder')}
        />
      </label>
      <label>
        {t('email_label')}
        <input type="email" value={props.email} readOnly aria-describedby="profile-email-hint" />
        <span className="label-hint" id="profile-email-hint">
          {t('email_hint')}
        </span>
      </label>
      <div className="field-row">
        <label>
          {t('class_label')}
          <input
            name="className"
            maxLength={20}
            defaultValue={props.profile?.className ?? ''}
            placeholder={t('class_placeholder')}
          />
        </label>
        <label>
          {t('section_label')}
          <input
            name="section"
            maxLength={10}
            defaultValue={props.profile?.section ?? ''}
            placeholder={t('section_placeholder')}
          />
        </label>
      </div>
      <label>
        {t('phone_label')}
        <input
          name="phone"
          type="tel"
          maxLength={30}
          defaultValue={props.profile?.phone ?? ''}
          autoComplete="tel"
          inputMode="tel"
          placeholder={t('phone_placeholder')}
        />
      </label>
      <label>
        {t('department_label')}
        <select name="department" defaultValue={props.profile?.department ?? ''}>
          <option value="">{t('department_none')}</option>
          {site.divisions.map((division) => (
            <option key={division.name} value={division.name}>
              {division.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('bio_label')}
        <textarea
          name="bio"
          rows={4}
          maxLength={600}
          defaultValue={props.profile?.bio ?? ''}
          placeholder={t('bio_placeholder')}
        />
      </label>
      <TagInput
        name="interests"
        label={t('interests_label')}
        placeholder={t('interests_placeholder')}
        initialTags={props.profile?.interests ?? []}
        hint={t('interests_hint')}
        removeLabel={t('interests_remove')}
      />
      <div>
        <Button type="submit" label={t('save')} variant="primary" size="lg" />
      </div>
    </form>
  );
}
