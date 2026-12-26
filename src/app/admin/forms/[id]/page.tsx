import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updateForm } from '@/actions/forms';
import { FormBuilder } from '@/components/FormBuilder';
import { requireRole } from '@/libs/Auth';
import { formById, submissionsForForm } from '@/libs/Content';

export default async function EditFormPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getTranslations('AdminFormsPage');
  await requireRole('admin');
  const { id } = await props.params;
  const query = await props.searchParams;
  const form = await formById(id);
  if (!form) {
    notFound();
  }
  const submissions = await submissionsForForm(id);
  const { fields } = form;
  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">
          <Link href="/admin/forms">{t('title')}</Link> / {t('crumb_edit')}
        </p>
        <h1>{form.name}</h1>
        <p>
          {t('public_link')}{' '}
          <Link className="text-link" href={`/forms/${form.slug}`}>
            /forms/{form.slug}
          </Link>
        </p>
      </header>
      <section className="admin-panel narrow">
        {query.error === 'fields' && (
          <p className="notice error" role="alert">
            {t('error_fields')}
          </p>
        )}
        {query.error === 'invalid' && (
          <p className="notice error" role="alert">
            {t('error_invalid')}
          </p>
        )}
        <form className="panel-form" action={updateForm.bind(null, id)}>
          <label>
            {t('name_label')}
            <input name="name" required minLength={3} maxLength={120} defaultValue={form.name} />
          </label>
          <label>
            {t('description_label')}
            <textarea
              name="description"
              required
              minLength={10}
              maxLength={600}
              rows={3}
              defaultValue={form.description}
            />
          </label>
          <label className="builder-required">
            <input
              type="checkbox"
              name="isOpen"
              value="true"
              defaultChecked={form.isOpen === 'true'}
            />
            {t('accepting')}
          </label>
          <FormBuilder initialFields={fields} />
          <button type="submit">{t('save')}</button>
        </form>
      </section>
      <section className="admin-panel">
        <div className="panel-head">
          <h2>{t('responses_title', { count: submissions.length })}</h2>
        </div>
        {submissions.length === 0 ? (
          <p className="muted">{t('responses_empty')}</p>
        ) : (
          <ul className="response-list">
            {submissions.map((item) => (
              <li key={item.id}>
                <details>
                  <summary>
                    <span>
                      {item.submittedAt.toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="muted">
                      {fields
                        .map((field) => item.answers[field.key])
                        .filter(Boolean)
                        .slice(0, 2)
                        .join(' · ')}
                    </span>
                  </summary>
                  <dl className="answer-list">
                    {fields.map((field) => (
                      <div key={field.key}>
                        <dt>{field.label}</dt>
                        <dd>{item.answers[field.key] ?? '—'}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
