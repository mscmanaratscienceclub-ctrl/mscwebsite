import { AdminNav } from '@/components/AdminNav';
import { CommandPalette } from '@/components/CommandPalette';
import { requireRole } from '@/libs/Auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout(props: { children: React.ReactNode }) {
  const user = await requireRole('admin', 'editor');
  return (
    <main className="admin-shell">
      <AdminNav user={user} />
      <div className="admin-content">{props.children}</div>
      <CommandPalette role={user.role} />
    </main>
  );
}
