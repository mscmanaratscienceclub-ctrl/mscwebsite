'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireRole } from '@/libs/Auth';
import { createPost, deletePost, getPost, updatePost } from '@/libs/Store';
import { slugify } from '@/utils/Slug';

const postInput = z.object({
  title: z.string().trim().min(5).max(160),
  excerpt: z.string().trim().min(20).max(400),
  content: z.string().trim().min(40),
  status: z.enum(['draft', 'published']),
  coverImageUrl: z.string().trim().optional(),
  tags: z.string().optional(),
});

function parseTags(raw: string | undefined): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

async function createPostAction(formData: FormData) {
  const user = await requireRole('admin', 'editor');
  const parsed = postInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect('/admin/journal/new?error=invalid');
  }
  const input = parsed.data;
  await createPost({
    title: input.title,
    excerpt: input.excerpt,
    content: input.content,
    status: input.status,
    coverImageUrl: input.coverImageUrl ?? null,
    tags: parseTags(input.tags),
    slug: `${slugify(input.title)}-${Date.now().toString(36)}`,
    authorId: user.id,
    publishedAt: input.status === 'published' ? new Date() : null,
  });
  revalidatePath('/journal');
  revalidatePath('/');
  redirect('/admin/journal');
}

async function updatePostAction(id: string, formData: FormData) {
  await requireRole('admin', 'editor');
  const parsed = postInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/admin/journal/${id}?error=invalid`);
  }
  const input = parsed.data;
  const existing = await getPost(id);
  const publishedAt = input.status === 'published' ? (existing?.publishedAt ?? new Date()) : null;
  await updatePost(id, {
    title: input.title,
    excerpt: input.excerpt,
    content: input.content,
    status: input.status,
    coverImageUrl: input.coverImageUrl ?? null,
    tags: parseTags(input.tags),
    publishedAt,
  });
  revalidatePath('/journal');
  revalidatePath('/');
  redirect('/admin/journal');
}

async function deletePostAction(id: string) {
  await requireRole('admin', 'editor');
  await deletePost(id);
  revalidatePath('/journal');
  revalidatePath('/');
  redirect('/admin/journal');
}

export {
  createPostAction as createPost,
  updatePostAction as updatePost,
  deletePostAction as deletePost,
};
