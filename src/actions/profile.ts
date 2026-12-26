'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { site } from '@/data/site';
import { updateAccountName } from '@/libs/Accounts';
import { requireRole } from '@/libs/Auth';
import { saveProfile } from '@/libs/Profiles';

const departments = new Set<string>(site.divisions.map((division) => division.name));

const profileInput = z.object({
  name: z.string().trim().min(2).max(80),
  className: z.string().trim().max(20).default(''),
  section: z.string().trim().max(10).default(''),
  phone: z
    .string()
    .trim()
    .max(30)
    .default('')
    .refine((value) => value === '' || /^[0-9+()\-\s]+$/u.test(value)),
  department: z
    .string()
    .trim()
    .max(60)
    .default('')
    .refine((value) => value === '' || departments.has(value)),
  bio: z.string().trim().max(600).default(''),
  interests: z.string().max(500).default(''),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .default('')
    .refine(
      (value) =>
        value === '' ||
        value.startsWith('/') ||
        value.startsWith('http://') ||
        value.startsWith('https://'),
    ),
});

/**
 * Turns the comma-separated interest field into a clean tag list.
 * @param value - Comma-separated interests from the form.
 * @returns Up to sixteen unique, lowercase interests.
 */
function parseInterests(value: string) {
  const interests: string[] = [];
  for (const raw of value.split(',')) {
    const interest = raw.trim().toLowerCase();
    if (interest && !interests.includes(interest) && interests.length < 16) {
      interests.push(interest);
    }
  }
  return interests;
}

/**
 * Saves the signed-in member's profile and display name.
 * @param formData - Editable profile fields, avatar, and interests.
 */
export async function updateProfile(formData: FormData) {
  const user = await requireRole('member', 'editor', 'admin');
  const parsed = profileInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/profile?error=invalid');
  }
  const input = parsed.data;
  await updateAccountName(user.id, input.name);
  await saveProfile(user.id, {
    bio: input.bio,
    className: input.className,
    section: input.section,
    phone: input.phone,
    department: input.department || null,
    interests: parseInterests(input.interests),
    avatarUrl: input.avatarUrl || null,
  });
  revalidatePath('/profile');
  revalidatePath('/member');
  revalidatePath('/admin/accounts');
  redirect('/profile?saved=1');
}
