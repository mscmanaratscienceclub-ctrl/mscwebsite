'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireRole } from '@/libs/Auth';
import { createEvent, deleteEvent, updateEvent } from '@/libs/Store';
import { eventCategories } from '@/models/Schema';

const optionalDate = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? null : value),
  z.coerce.date().nullable(),
);

const eventInput = z
  .object({
    title: z.string().trim().min(5).max(160),
    description: z.string().trim().min(10).max(600),
    location: z.string().trim().min(2).max(120),
    category: z.enum(eventCategories),
    startsAt: z.coerce.date(),
    endsAt: optionalDate,
    status: z.enum(['draft', 'published']),
  })
  .refine((input) => input.endsAt === null || input.endsAt >= input.startsAt, {
    message: 'End must be after start',
    path: ['endsAt'],
  });

async function createEventAction(formData: FormData) {
  await requireRole('admin', 'editor');
  const parsed = eventInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/admin/events/new?error=invalid');
  }
  await createEvent(parsed.data);
  revalidatePath('/events');
  revalidatePath('/');
  redirect('/admin/events');
}

async function updateEventAction(id: string, formData: FormData) {
  await requireRole('admin', 'editor');
  const parsed = eventInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/admin/events/${id}?error=invalid`);
  }
  await updateEvent(id, parsed.data);
  revalidatePath('/events');
  revalidatePath('/');
  redirect('/admin/events');
}

async function deleteEventAction(id: string) {
  await requireRole('admin', 'editor');
  await deleteEvent(id);
  revalidatePath('/events');
  revalidatePath('/');
  redirect('/admin/events');
}

export {
  createEventAction as createEvent,
  updateEventAction as updateEvent,
  deleteEventAction as deleteEvent,
};
