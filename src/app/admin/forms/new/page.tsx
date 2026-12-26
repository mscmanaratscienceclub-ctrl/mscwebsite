import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { createForm } from '@/actions/forms';
import { FormBuilder } from '@/components/FormBuilder';
import { requireRole } from '@/libs/Auth';

export default async function NewFormPage(props: { searchParams: Promise<{ error?: string }> }) {
  const t = await getTranslations('AdminFormsPage');
  await requireRole('admin');
  const params = await props.searchParams;
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/forms">{t('title')}</Link> / {t('crumb_new')}
        </p>
        <h1>{t('title_new')}</h1>
      </header>
      <section className="admin-panel narrow">
        {params.error === 'fields' && (
          <p className="notice error" role="alert">
            {t('error_fields')}
          </p>
        )}
        {params.error === 'invalid' && (
          <p className="notice error" role="alert">
            {t('error_invalid')}
          </p>
        )}
        <form className="panel-form" action={createForm}>
          <label>
            {t('name_label')}
            <input
              name="name"
              required
              minLength={3}
              maxLength={120}
              placeholder={t('name_placeholder')}
            />
          </label>
          <label>
            {t('description_label')}
            <textarea
              name="description"
              required
              minLength={10}
              maxLength={600}
              rows={3}
              placeholder={t('description_placeholder')}
            />
          </label>
          <FormBuilder initialFields={[]} />
          <button type="submit">{t('create')}</button>
        </form>
      </section>
    </>
  );
}
