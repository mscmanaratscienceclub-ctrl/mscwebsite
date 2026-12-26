import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { deleteMember } from '@/actions/members';
import { DeleteButton } from '@/components/DeleteButton';
import { requireRole } from '@/libs/Auth';
import { allMembers } from '@/libs/Content';

export default async function AdminMembersPage() {
  const t = await getTranslations('AdminMembersPage');
  await requireRole('admin');
  const roster = await allMembers();
  return (
    <>
      <header className="admin-head">
        <h1>{t('title')}</h1>
        <p>
          {t.rich('lede', {
            link: (chunks) => (
              <Link className="text-link" href="/members">
                {chunks}
              </Link>
            ),
          })}
        </p>
        <Link className="button" href="/admin/members/new">
          {t('add')}
        </Link>
      </header>
      {roster.length === 0 ? (
        <div className="empty-state">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{t('th_member')}</th>
                <th scope="col">{t('th_position')}</th>
                <th scope="col">{t('th_division')}</th>
                <th scope="col">{t('th_order')}</th>
                <th scope="col">{t('th_year')}</th>
                <th scope="col">
                  <span className="visually-hidden">{t('th_actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {roster.map((member) => (
                <tr key={member.id}>
                  <td>
                    <span className="cell-member">
                      <Image src={member.imageUrl} alt="" width={40} height={50} />
                      {member.name}
                    </span>
                  </td>
                  <td>{member.position}</td>
                  <td>{member.division ?? '—'}</td>
                  <td className="tabular">{member.sortOrder}</td>
                  <td className="tabular">{member.servedYear ?? '—'}</td>
                  <td>
                    <span className="cell-actions">
                      <Link
                        className="button button-ghost button-small"
                        href={`/admin/members/${member.id}`}
                      >
                        {t('edit')}
                      </Link>
                      <DeleteButton
                        action={deleteMember.bind(null, member.id)}
                        label={t('delete')}
                        confirm={t('confirm', { name: member.name })}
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
