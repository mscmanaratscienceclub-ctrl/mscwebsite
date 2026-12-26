'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireRole } from '@/libs/Auth';
import {
  createMember as insertMember,
  deleteMember as removeMember,
  listMembers,
  updateMember as saveMember,
} from '@/libs/Store';
import { slugify } from '@/utils/Slug';

const memberInput = z.object({
  name: z.string().trim().min(2).max(80),
  position: z.string().trim().min(2).max(60),
  division: z.string().trim().max(60).optional(),
  imageUrl: z.string().trim().min(1).max(500),
  bio: z.string().trim().max(600).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  servedYear: z.coerce.number().int().min(2000).max(2100),
});

async function uniqueSlug(name: string, excludeId?: string) {
  const base = slugify(name) || 'member';
  const existing = await listMembers();
  const taken = new Set(existing.filter((row) => row.id !== excludeId).map((row) => row.slug));
  if (!taken.has(base)) {
    return base;
  }
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

const toValues = (input: z.infer<typeof memberInput>) => ({
  name: input.name,
  position: input.position,
  division: input.division?.length ? input.division : null,
  imageUrl: input.imageUrl,
  bio: input.bio?.length ? input.bio : null,
  sortOrder: input.sortOrder,
  servedYear: input.servedYear,
});

export async function createMember(formData: FormData) {
  await requireRole('admin');
  const parsed = memberInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/admin/members/new?error=invalid');
  }
  const slug = await uniqueSlug(parsed.data.name);
  await insertMember({ ...toValues(parsed.data), slug });
  revalidatePath('/members');
  redirect('/admin/members');
}

export async function updateMember(id: string, formData: FormData) {
  await requireRole('admin');
  const parsed = memberInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/admin/members/${id}?error=invalid`);
  }
  const slug = await uniqueSlug(parsed.data.name, id);
  await saveMember(id, { ...toValues(parsed.data), slug });
  revalidatePath('/members');
  redirect('/admin/members');
}

export async function deleteMember(id: string) {
  await requireRole('admin');
  await removeMember(id);
  revalidatePath('/members');
  redirect('/admin/members');
}
