'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createSession, destroySession, registerUser } from '@/libs/Auth';

const credentials = z.object({ email: z.email(), password: z.string().min(8) });

export async function signUp(formData: FormData) {
  const input = credentials
    .extend({ name: z.string().trim().min(2).max(80) })
    .parse(Object.fromEntries(formData));
  try {
    await registerUser(input.name, input.email.toLowerCase(), input.password);
  } catch {
    redirect('/sign-up?error=account-exists');
  }
  redirect('/member');
}

export async function signIn(formData: FormData) {
  const input = credentials.parse(Object.fromEntries(formData));
  const user = await createSession(input.email.toLowerCase(), input.password);
  if (!user) {
    redirect('/sign-in?error=invalid-credentials');
  }
  redirect(user.role === 'member' ? '/member' : '/admin');
}

export async function signOut() {
  await destroySession();
  redirect('/');
}
