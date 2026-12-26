import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { changeAccountRole, removeAccountAction } from '@/actions/accounts';
import { DeleteButton } from '@/components/DeleteButton';
import { countAdmins, listAccounts } from '@/libs/Accounts';
import { requireRole } from '@/libs/Auth';
import { isProfileComplete } from '@/libs/Profiles';

export default async function AdminAccountsPage(props: {
  searchParams: Promise<{ error?: string; saved?: string; deleted?: string }>;
}) {
  const t = await getTranslations('AdminAccountsPage');
  const admin = await requireRole('admin');
  const [accounts, adminCount, params] = await Promise.all([
    listAccounts(),
    countAdmins(),
    props.searchParams,
  ]);
  const roleLabels = {
    member: t('role_member'),
    editor: t('role_editor'),
    admin: t('role_admin'),
  } as const;
  const errorMessages: Record<string, string> = {
    'self-role': t('error_self_role'),
    'last-admin': t('error_last_admin'),
    'self-delete': t('error_self_delete'),
    'invalid-role': t('error_invalid_role'),
    missing: t('error_missing'),
  };
  const errorMessage = params.error ? errorMessages[params.error] : null;
  let notice = errorMessage;
  if (!notice && params.saved) {
    notice = t('saved');
  }
  if (!notice && params.deleted) {
    notice = t('deleted');
  }

  return (
    <>
      <header className="admin-head">
        <h1>{t('title')}</h1>
        <p>{t('lede')}</p>
        <Link className="button" href="/admin/accounts/new">
          {t('add')}
        </Link>
      </header>
      {notice && (
        <output className={errorMessage ? 'notice error' : 'notice success'}>{notice}</output>
      )}
      {accounts.length === 0 ? (
        <div className="empty-state">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{t('th_account')}</th>
                <th scope="col">{t('th_role')}</th>
                <th scope="col">{t('th_profile')}</th>
                <th scope="col">{t('th_joined')}</th>
                <th scope="col">
                  <span className="visually-hidden">{t('th_actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => {
                const self = account.id === admin.id;
                const lastAdmin = account.role === 'admin' && adminCount <= 1;
                const complete = isProfileComplete(account.profile);
                return (
                  <tr key={account.id}>
                    <td>
                      <strong>{account.name}</strong>
                      <div className="muted">{account.email}</div>
                    </td>
                    <td>
                      {self ? (
                        <>
                          <strong>{roleLabels[account.role]}</strong>
                          <div className="muted">{t('self_role_note')}</div>
                        </>
                      ) : (
                        <form
                          className="role-form"
                          action={changeAccountRole.bind(null, account.id)}
                        >
                          <select
                            name="role"
                            defaultValue={account.role}
                            aria-label={t('role_select', { name: account.name })}
                          >
                            <option value="member">{t('role_member')}</option>
                            <option value="editor">{t('role_editor')}</option>
                            <option value="admin">{t('role_admin')}</option>
                          </select>
                          <button type="submit" className="button button-ghost button-small">
                            {t('save_role')}
                          </button>
                        </form>
                      )}
                    </td>
                    <td>
                      <span className={complete ? 'badge badge-open' : 'badge'}>
                        {complete ? t('profile_complete') : t('profile_incomplete')}
                      </span>
                      {account.profile?.department && (
                        <div className="muted">{account.profile.department}</div>
                      )}
                    </td>
                    <td className="muted tabular">
                      {account.createdAt.toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td>
                      {self || lastAdmin ? (
                        <span className="muted">{t('delete_locked')}</span>
                      ) : (
                        <DeleteButton
                          action={removeAccountAction.bind(null, account.id)}
                          label={t('delete')}
                          confirm={t('confirm_delete', { name: account.name })}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
