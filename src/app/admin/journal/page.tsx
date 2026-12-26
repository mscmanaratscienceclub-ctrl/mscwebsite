import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { deletePost } from '@/actions/posts';
import { DeleteButton } from '@/components/DeleteButton';
import { requireRole } from '@/libs/Auth';
import { adminSummary } from '@/libs/Content';

export default async function AdminJournalPage() {
  const t = await getTranslations('AdminJournalPage');
  await requireRole('admin', 'editor');
  const { posts } = await adminSummary();
  return (
    <>
      <header className="admin-head">
        <h1>{t('title')}</h1>
        <p>
          {t.rich('lede', {
            link: (chunks) => (
              <Link className="text-link" href="/journal">
                {chunks}
              </Link>
            ),
          })}
        </p>
        <Link className="button" href="/admin/journal/new">
          {t('write')}
        </Link>
      </header>
      {posts.length === 0 ? (
        <div className="empty-state">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{t('th_title')}</th>
                <th scope="col">{t('th_tags')}</th>
                <th scope="col">{t('th_status')}</th>
                <th scope="col">{t('th_updated')}</th>
                <th scope="col">
                  <span className="visually-hidden">{t('th_actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className="cell-title">
                    {post.coverImageUrl && (
                      <span
                        className="cell-cover-dot"
                        title={t('has_cover')}
                        aria-label={t('has_cover')}
                      >
                        🖼
                      </span>
                    )}{' '}
                    {post.title}
                  </td>
                  <td className="cell-tags">
                    {post.tags.length > 0 ? (
                      <ul className="tag-list tag-list-inline">
                        {post.tags.map((tag) => (
                          <li key={tag} className="tag-chip tag-chip-sm">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td>
                    <span className={post.status === 'published' ? 'badge badge-open' : 'badge'}>
                      {post.status === 'published' ? t('status_published') : t('status_draft')}
                    </span>
                  </td>
                  <td>
                    {post.updatedAt.toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td>
                    <span className="cell-actions">
                      {post.status === 'published' && (
                        <Link
                          className="button button-ghost button-small"
                          href={`/journal/${post.slug}`}
                        >
                          {t('view')}
                        </Link>
                      )}
                      <Link
                        className="button button-ghost button-small"
                        href={`/admin/journal/${post.id}`}
                      >
                        {t('edit')}
                      </Link>
                      <DeleteButton
                        action={deletePost.bind(null, post.id)}
                        label={t('delete')}
                        confirm={t('confirm', { title: post.title })}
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
