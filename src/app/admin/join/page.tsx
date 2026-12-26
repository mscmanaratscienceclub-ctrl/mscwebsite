import { getTranslations } from 'next-intl/server';
import { requireRole } from '@/libs/Auth';
import { joinApplications } from '@/libs/Content';

export default async function AdminJoinPage() {
  const t = await getTranslations('AdminJoinPage');
  await requireRole('admin', 'editor');
  const applications = await joinApplications();
  return (
    <>
      <header className="admin-head">
        <h1>{t('title')}</h1>
        <p>{t('lede')}</p>
      </header>
      {applications.length === 0 ? (
        <div className="empty-state">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <ul className="response-list">
          {applications.map((item) => (
            <li key={item.id}>
              <details>
                <summary>
                  <span className="badge badge-open">{item.department}</span>
                  <strong>{item.name}</strong>
                  <span className="muted">
                    {t('class_section', { className: item.className, section: item.section })}
                  </span>
                  <span className="muted">{item.accountEmail ?? t('no_account')}</span>
                  <span>
                    {item.createdAt.toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </summary>
                <dl className="answer-list">
                  <div>
                    <dt>{t('department_label')}</dt>
                    <dd>{item.department}</dd>
                  </div>
                  <div>
                    <dt>{t('phone_label')}</dt>
                    <dd>{item.phone}</dd>
                  </div>
                  <div>
                    <dt>{t('reason_label')}</dt>
                    <dd>{item.reason}</dd>
                  </div>
                  <div>
                    <dt>{t('plan_label')}</dt>
                    <dd>{item.plan}</dd>
                  </div>
                  <div>
                    <dt>{t('account_label')}</dt>
                    <dd>{item.accountEmail ?? t('no_account')}</dd>
                  </div>
                </dl>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
