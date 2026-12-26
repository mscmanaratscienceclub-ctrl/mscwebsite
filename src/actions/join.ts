'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { site } from '@/data/site';
import { getSessionUser, registerUser } from '@/libs/Auth';
import { createJoinApplication } from '@/libs/Store';

const departments = new Set<string>(site.divisions.map((division) => division.name));

const joinInput = z.object({
  name: z.string().trim().min(2).max(80),
  className: z.string().trim().min(1).max(20),
  section: z.string().trim().min(1).max(10),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(30)
    .regex(/^[0-9+()\-\s]+$/u),
  department: z
    .string()
    .trim()
    .refine((value) => departments.has(value)),
  reason: z.string().trim().min(10).max(1000),
  plan: z.string().trim().min(10).max(1000),
  withAccount: z.string().optional(),
  email: z.string().trim().optional(),
  password: z.string().optional(),
});

const accountInput = z.object({
  email: z.email(),
  password: z.string().min(8).max(200),
});

/**
 * Saves a join application and creates an account for it when requested.
 * @param formData - Applicant details, department answers, and optional account credentials.
 */
export async function submitJoinApplication(formData: FormData) {
  const parsed = joinInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/join?error=invalid');
  }
  const input = parsed.data;
  const user = await getSessionUser();
  let userId = user?.id ?? null;
  let createdAccount = false;

  if (!user && input.withAccount === 'yes') {
    const account = accountInput.safeParse({ email: input.email, password: input.password });
    if (!account.success) {
      redirect('/join?error=account');
    }
    try {
      const created = await registerUser(input.name, account.data.email, account.data.password, {
        className: input.className,
        section: input.section,
        phone: input.phone,
        department: input.department,
      });
      userId = created.id;
      createdAccount = true;
    } catch {
      redirect('/join?error=account-exists');
    }
  }

  await createJoinApplication({
    userId,
    name: input.name,
    className: input.className,
    section: input.section,
    phone: input.phone,
    department: input.department,
    reason: input.reason,
    plan: input.plan,
  });
  redirect(createdAccount ? '/member?joined=1' : '/join?success=1');
}
