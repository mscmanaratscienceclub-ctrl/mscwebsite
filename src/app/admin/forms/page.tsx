import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { deleteForm, toggleForm } from '@/actions/forms';
import { DeleteButton } from '@/components/DeleteButton';
import { requireRole } from '@/libs/Auth';
import { adminSummary } from '@/libs/Content';

export default async function AdminFormsPage() {
  const t = await getTranslations('AdminFormsPage');
  await requireRole('admin');
  const { forms, submissions } = await adminSummary();
  const countFor = (formId: string) => submissions.filter((item) => item.formId === formId).length;
  return (
    <>
      <header className="admin-head">
        <h1>{t('title')}</h1>
        <p>{t('lede')}</p>
        <Link className="button" href="/admin/forms/new">
          {t('build')}
        </Link>
      </header>
      {forms.length === 0 ? (
        <div className="empty-state">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{t('th_form')}</th>
                <th scope="col">{t('th_fields')}</th>
                <th scope="col">{t('th_responses')}</th>
                <th scope="col">{t('th_status')}</th>
                <th scope="col">
                  <span className="visually-hidden">{t('th_actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {forms.map((form) => (
                <tr key={form.id}>
                  <td className="cell-title">
                    {form.name}
                    <span className="cell-slug">/forms/{form.slug}</span>
                  </td>
                  <td className="tabular">{form.fields.length}</td>
                  <td className="tabular">{countFor(form.id)}</td>
                  <td>
                    <form action={toggleForm.bind(null, form.id)}>
                      <button
                        type="submit"
                        aria-label={form.isOpen === 'true' ? t('open_toggle') : t('closed_toggle')}
                        className={
                          form.isOpen === 'true'
                            ? 'badge badge-open badge-button'
                            : 'badge badge-button'
                        }
                      >
                        {form.isOpen === 'true' ? t('open_toggle') : t('closed_toggle')}
                      </button>
                    </form>
                  </td>
                  <td>
                    <span className="cell-actions">
                      <Link
                        className="button button-ghost button-small"
                        href={`/forms/${form.slug}`}
                      >
                        {t('view')}
                      </Link>
                      <Link
                        className="button button-ghost button-small"
                        href={`/admin/forms/${form.id}`}
                      >
                        {t('edit')}
                      </Link>
                      <DeleteButton
                        action={deleteForm.bind(null, form.id)}
                        label={t('delete')}
                        confirm={t('confirm', { name: form.name, count: countFor(form.id) })}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
