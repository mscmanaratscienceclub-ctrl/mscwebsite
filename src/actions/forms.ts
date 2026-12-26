'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireRole } from '@/libs/Auth';
import {
  createForm,
  createSubmission,
  deleteForm,
  findForm,
  getForm,
  updateForm,
} from '@/libs/Store';
import { parseFields } from '@/utils/FormFields';
import { slugify } from '@/utils/Slug';

const formInput = z.object({
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(600),
  fields: z.string().min(2),
});

async function createFormAction(formData: FormData) {
  await requireRole('admin');
  const parsed = formInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/admin/forms/new?error=invalid');
  }
  const fields = parseFields(parsed.data.fields);
  if (!fields) {
    redirect('/admin/forms/new?error=fields');
  }
  await createForm({
    name: parsed.data.name,
    slug: `${slugify(parsed.data.name)}-${Date.now().toString(36)}`,
    description: parsed.data.description,
    fields,
    isOpen: 'true',
  });
  revalidatePath('/admin/forms');
  redirect('/admin/forms');
}

async function updateFormAction(id: string, formData: FormData) {
  await requireRole('admin');
  const parsed = formInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/admin/forms/${id}?error=invalid`);
  }
  const fields = parseFields(parsed.data.fields);
  if (!fields) {
    redirect(`/admin/forms/${id}?error=fields`);
  }
  const isOpen = formData.get('isOpen') === 'true' ? 'true' : 'false';
  const existing = await getForm(id);
  await updateForm(id, {
    name: parsed.data.name,
    description: parsed.data.description,
    fields,
    isOpen,
  });
  if (existing) {
    revalidatePath(`/forms/${existing.slug}`);
  }
  revalidatePath('/admin/forms');
  redirect('/admin/forms');
}

async function toggleFormAction(id: string) {
  await requireRole('admin');
  const existing = await getForm(id);
  if (!existing) {
    redirect('/admin/forms');
  }
  await updateForm(id, { isOpen: existing.isOpen === 'true' ? 'false' : 'true' });
  revalidatePath(`/forms/${existing.slug}`);
  revalidatePath('/admin/forms');
  redirect('/admin/forms');
}

async function deleteFormAction(id: string) {
  await requireRole('admin');
  const existing = await getForm(id);
  await deleteForm(id);
  if (existing) {
    revalidatePath(`/forms/${existing.slug}`);
  }
  revalidatePath('/admin/forms');
  redirect('/admin/forms');
}

export async function submitForm(slug: string, formData: FormData) {
  const form = await findForm(slug);
  if (!form || form.isOpen !== 'true') {
    redirect(`/forms/${slug}?error=closed`);
  }
  const answers: Record<string, string> = {};
  for (const field of form.fields) {
    const raw = formData.get(field.key);
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (field.required && !value) {
      redirect(`/forms/${slug}?error=missing&field=${field.key}`);
    }
    if (value && field.type === 'email' && !z.email().safeParse(value).success) {
      redirect(`/forms/${slug}?error=invalid&field=${field.key}`);
    }
    if (field.type === 'checkbox') {
      answers[field.key] = value ? 'Yes' : 'No';
    } else if (value) {
      answers[field.key] = value;
    }
  }
  await createSubmission(form.id, answers);
  redirect(`/forms/${slug}?success=1`);
}

export {
  createFormAction as createForm,
  updateFormAction as updateForm,
  toggleFormAction as toggleForm,
  deleteFormAction as deleteForm,
};
