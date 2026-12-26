import { getTranslations } from 'next-intl/server';
import { ImageUploader } from '@/components/ImageUploader';
import { TagInput } from '@/components/TagInput';

export async function PostForm(props: {
  post?: {
    title: string;
    excerpt: string;
    content: string;
    status: 'draft' | 'published';
    coverImageUrl?: string | null;
    tags?: string[] | null;
  };
  action: (formData: FormData) => Promise<void>;
  error?: string;
}) {
  const t = await getTranslations('PostForm');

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
          defaultValue={props.post?.title}
          placeholder={t('title_placeholder')}
        />
      </label>

      <label>
        {t('excerpt_label')}
        <textarea
          name="excerpt"
          required
          minLength={20}
          maxLength={400}
          rows={3}
          defaultValue={props.post?.excerpt}
          placeholder={t('excerpt_placeholder')}
        />
      </label>

      <label>
        {t('content_label')}
        <textarea
          name="content"
          required
          minLength={40}
          rows={12}
          defaultValue={props.post?.content}
          placeholder={t('content_placeholder')}
        />
      </label>

      <div className="form-field">
        <span className="form-field-label">{t('cover_label')}</span>
        <ImageUploader
          name="coverImageUrl"
          scope="public"
          label={t('cover_label')}
          currentUrl={props.post?.coverImageUrl}
          currentAlt={props.post?.title}
          removeLabel={t('cover_remove')}
          uploadLabel={t('cover_upload')}
          uploadingLabel={t('cover_uploading')}
          errorPrefix={t('cover_error_prefix')}
        />
      </div>

      <TagInput
        name="tags"
        label={t('tags_label')}
        placeholder={t('tags_placeholder')}
        initialTags={props.post?.tags ?? []}
        hint={t('tags_hint')}
        removeLabel={t('tags_remove')}
      />

      <label>
        {t('status_label')}
        <select name="status" defaultValue={props.post?.status ?? 'draft'}>
          <option value="draft">{t('status_draft')}</option>
          <option value="published">{t('status_published')}</option>
        </select>
      </label>

      <button type="submit">{props.post ? t('save') : t('create')}</button>
    </form>
  );
}
