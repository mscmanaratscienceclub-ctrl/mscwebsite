'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  countAdmins,
  createAccount,
  deleteAccount,
  deleteBlocked,
  findAccountByEmail,
  getAccount,
  roleChangeBlocked,
  setAccountRole,
} from '@/libs/Accounts';
import { requireRole } from '@/libs/Auth';

const newAccountInput = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  password: z.string().min(8).max(200),
  role: z.enum(['member', 'editor', 'admin']),
});

const roleInput = z.object({
  role: z.enum(['member', 'editor', 'admin']),
});

/**
 * Creates a staff or member account from the admin accounts desk.
 * @param formData - Identity, temporary password, and starting role.
 */
export async function createAccountAction(formData: FormData) {
  await requireRole('admin');
  const parsed = newAccountInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/admin/accounts/new?error=invalid');
  }
  if (await findAccountByEmail(parsed.data.email)) {
    redirect('/admin/accounts/new?error=exists');
  }
  await createAccount(parsed.data);
  revalidatePath('/admin/accounts');
  redirect('/admin/accounts?saved=1');
}

/**
 * Changes another account's role, refusing self-demotion and the last admin.
 * @param id - Account to update.
 * @param formData - The selected role.
 */
export async function changeAccountRole(id: string, formData: FormData) {
  const admin = await requireRole('admin');
  const parsed = roleInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/admin/accounts?error=invalid-role');
  }
  const target = await getAccount(id);
  if (!target) {
    redirect('/admin/accounts?error=missing');
  }
  const blocked = roleChangeBlocked({
    actorId: admin.id,
    targetId: target.id,
    currentRole: target.role,
    nextRole: parsed.data.role,
    adminCount: await countAdmins(),
  });
  if (blocked) {
    redirect(`/admin/accounts?error=${blocked}`);
  }
  await setAccountRole(target.id, parsed.data.role);
  revalidatePath('/admin/accounts');
  redirect('/admin/accounts?saved=1');
}

/**
 * Deletes an account and its profile, refusing self-deletion and the last admin.
 * @param id - Account to remove.
 */
export async function removeAccountAction(id: string) {
  const admin = await requireRole('admin');
  const target = await getAccount(id);
  if (!target) {
    redirect('/admin/accounts?error=missing');
  }
  const blocked = deleteBlocked({
    actorId: admin.id,
    targetId: target.id,
    targetRole: target.role,
    adminCount: await countAdmins(),
  });
  if (blocked) {
    redirect(`/admin/accounts?error=${blocked}`);
  }
  await deleteAccount(target.id);
  revalidatePath('/admin/accounts');
  redirect('/admin/accounts?deleted=1');
}
