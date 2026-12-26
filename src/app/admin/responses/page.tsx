import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { requireRole } from '@/libs/Auth';
import { adminSummary } from '@/libs/Content';

export default async function AdminResponsesPage() {
  const t = await getTranslations('AdminResponsesPage');
  await requireRole('admin', 'editor');
  const { submissions, forms } = await adminSummary();
  return (
    <>
      <header className="admin-head">
        <h1>{t('title')}</h1>
        <p>{t('lede')}</p>
      </header>
      {submissions.length === 0 ? (
        <div className="empty-state">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <ul className="response-list">
          {submissions.map((item) => {
            const form = forms.find((row) => row.id === item.formId);
            const { answers } = item;
            return (
              <li key={item.id}>
                <details>
                  <summary>
                    <span className="badge badge-open">{item.formName}</span>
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
                      {Object.values(answers).filter(Boolean).slice(0, 2).join(' · ')}
                    </span>
                  </summary>
                  <dl className="answer-list">
                    {Object.entries(answers).map(([key, value]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{value ?? '—'}</dd>
                      </div>
                    ))}
                  </dl>
                  {form && (
                    <Link className="text-link" href={`/admin/forms/${form.id}`}>
                      {t('open_settings')}
                    </Link>
                  )}
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
