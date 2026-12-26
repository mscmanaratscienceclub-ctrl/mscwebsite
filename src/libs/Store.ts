import { z } from 'zod';
import { query, run } from '@/libs/Database';
import type { SqlValue } from '@/libs/Database';
import type {
  Dashboard,
  EventRow,
  FormRow,
  FormSubmission,
  JoinApplication,
  JoinApplicationWithAccount,
  MemberRow,
  Post,
} from '@/models/Schema';
import { parseFields } from '@/utils/FormFields';
import { widgetsSchema } from '@/utils/Widgets';

type SqlRow = Record<string, unknown>;
type Field = [string, SqlValue];

function string(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function number(value: unknown) {
  return typeof value === 'number' ? value : 0;
}

function date(value: unknown) {
  return typeof value === 'string' && value ? new Date(value) : null;
}

const answersSchema = z.record(z.string(), z.string());

function parseJson(value: unknown): unknown {
  if (typeof value !== 'string') {
    return null;
  }
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function parseTags(value: unknown): string[] {
  const tags = parseJson(value);
  return Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === 'string') : [];
}

const iso = (value: Date | null | undefined) => value?.toISOString() ?? null;

/**
 * Builds the SET clause and bound values for a partial update.
 * @param fields - Column/value pairs to assign.
 * @returns SQL fragment and its positional arguments.
 */
function assignments(fields: Field[]) {
  return {
    sql: fields.map(([column]) => `${column} = ?`).join(', '),
    args: fields.map(([, value]) => value),
  };
}

function toPost(row: SqlRow): Post {
  return {
    id: string(row.id),
    title: string(row.title),
    slug: string(row.slug),
    excerpt: string(row.excerpt),
    content: string(row.content),
    coverImageUrl: typeof row.cover_image_url === 'string' ? row.cover_image_url : null,
    tags: parseTags(row.tags),
    status: row.status === 'published' ? 'published' : 'draft',
    authorId: string(row.author_id),
    publishedAt: date(row.published_at),
    createdAt: new Date(string(row.created_at)),
    updatedAt: new Date(string(row.updated_at)),
  };
}

function toEvent(row: SqlRow): EventRow {
  return {
    id: string(row.id),
    title: string(row.title),
    description: string(row.description),
    location: string(row.location),
    category: string(row.category),
    startsAt: new Date(string(row.starts_at)),
    endsAt: date(row.ends_at),
    status: row.status === 'published' ? 'published' : 'draft',
    createdAt: new Date(string(row.created_at)),
    updatedAt: new Date(string(row.updated_at)),
  };
}

function toMember(row: SqlRow): MemberRow {
  return {
    id: string(row.id),
    name: string(row.name),
    slug: string(row.slug),
    position: string(row.position),
    division: typeof row.division === 'string' ? row.division : null,
    imageUrl: string(row.image_url),
    bio: typeof row.bio === 'string' ? row.bio : null,
    sortOrder: number(row.sort_order),
    servedYear: typeof row.served_year === 'number' ? row.served_year : null,
    createdAt: new Date(string(row.created_at)),
  };
}

function toForm(row: SqlRow): FormRow {
  return {
    id: string(row.id),
    name: string(row.name),
    slug: string(row.slug),
    description: string(row.description),
    fields: parseFields(string(row.fields)) ?? [],
    isOpen: String(number(row.is_open)) === '1' ? 'true' : 'false',
    createdAt: new Date(string(row.created_at)),
  };
}

function toSubmission(row: SqlRow): FormSubmission {
  return {
    id: string(row.id),
    formId: string(row.form_id),
    answers: answersSchema.safeParse(parseJson(row.answers)).data ?? {},
    submittedAt: new Date(string(row.submitted_at)),
  };
}

function toJoinApplication(row: SqlRow): JoinApplication {
  return {
    id: string(row.id),
    userId: typeof row.user_id === 'string' ? row.user_id : null,
    name: string(row.name),
    className: string(row.class_name),
    section: string(row.section),
    phone: string(row.phone),
    department: string(row.department),
    reason: string(row.reason),
    plan: string(row.plan),
    createdAt: new Date(string(row.created_at)),
  };
}

function toDashboard(row: SqlRow): Dashboard {
  return {
    userId: string(row.user_id),
    widgets: widgetsSchema.safeParse(parseJson(row.widgets)).data ?? [],
    updatedAt: new Date(string(row.updated_at)),
  };
}

export async function listPosts() {
  const rows = await query('SELECT * FROM posts ORDER BY created_at DESC');
  return rows.map(toPost);
}

export async function listPublishedPosts() {
  const rows = await query(
    `SELECT * FROM posts WHERE status = 'published' ORDER BY published_at DESC`,
  );
  return rows.map(toPost);
}

export async function findPost(slug: string) {
  const rows = await query('SELECT * FROM posts WHERE slug = ? LIMIT 1', [slug]);
  return rows[0] ? toPost(rows[0]) : null;
}

export async function getPost(id: string) {
  const rows = await query('SELECT * FROM posts WHERE id = ? LIMIT 1', [id]);
  return rows[0] ? toPost(rows[0]) : null;
}

export async function createPost(data: Omit<Post, 'id' | 'createdAt' | 'updatedAt'>) {
  const now = new Date();
  const id = crypto.randomUUID();
  await run(
    `INSERT INTO posts (
      id, title, slug, excerpt, content, cover_image_url, tags, status, author_id,
      published_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.title,
      data.slug,
      data.excerpt,
      data.content,
      data.coverImageUrl,
      JSON.stringify(data.tags),
      data.status,
      data.authorId,
      iso(data.publishedAt),
      now.toISOString(),
      now.toISOString(),
    ],
  );
  return { ...data, id, createdAt: now, updatedAt: now };
}

export async function updatePost(
  id: string,
  data: Partial<Omit<Post, 'id' | 'createdAt' | 'updatedAt'>>,
) {
  const fields: Field[] = [];
  if (data.title !== undefined) {
    fields.push(['title', data.title]);
  }
  if (data.slug !== undefined) {
    fields.push(['slug', data.slug]);
  }
  if (data.excerpt !== undefined) {
    fields.push(['excerpt', data.excerpt]);
  }
  if (data.content !== undefined) {
    fields.push(['content', data.content]);
  }
  if (data.coverImageUrl !== undefined) {
    fields.push(['cover_image_url', data.coverImageUrl]);
  }
  if (data.tags !== undefined) {
    fields.push(['tags', JSON.stringify(data.tags)]);
  }
  if (data.status !== undefined) {
    fields.push(['status', data.status]);
  }
  if (data.publishedAt !== undefined) {
    fields.push(['published_at', iso(data.publishedAt)]);
  }
  fields.push(['updated_at', new Date().toISOString()]);
  const update = assignments(fields);
  await run(`UPDATE posts SET ${update.sql} WHERE id = ?`, [...update.args, id]);
  return await getPost(id);
}

export async function deletePost(id: string) {
  await run('DELETE FROM posts WHERE id = ?', [id]);
}

export async function listEvents() {
  const rows = await query('SELECT * FROM events ORDER BY starts_at');
  return rows.map(toEvent);
}

export async function listPublishedEvents() {
  const rows = await query(`SELECT * FROM events WHERE status = 'published' ORDER BY starts_at`);
  return rows.map(toEvent);
}

export async function getEvent(id: string) {
  const rows = await query('SELECT * FROM events WHERE id = ? LIMIT 1', [id]);
  return rows[0] ? toEvent(rows[0]) : null;
}

export async function createEvent(data: Omit<EventRow, 'id' | 'createdAt' | 'updatedAt'>) {
  const now = new Date();
  const id = crypto.randomUUID();
  await run(
    `INSERT INTO events (
      id, title, description, location, category, starts_at, ends_at, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.title,
      data.description,
      data.location,
      data.category,
      data.startsAt.toISOString(),
      iso(data.endsAt),
      data.status,
      now.toISOString(),
      now.toISOString(),
    ],
  );
  return { ...data, id, createdAt: now, updatedAt: now };
}

export async function updateEvent(
  id: string,
  data: Partial<Omit<EventRow, 'id' | 'createdAt' | 'updatedAt'>>,
) {
  const fields: Field[] = [];
  if (data.title !== undefined) {
    fields.push(['title', data.title]);
  }
  if (data.description !== undefined) {
    fields.push(['description', data.description]);
  }
  if (data.location !== undefined) {
    fields.push(['location', data.location]);
  }
  if (data.category !== undefined) {
    fields.push(['category', data.category]);
  }
  if (data.startsAt !== undefined) {
    fields.push(['starts_at', data.startsAt.toISOString()]);
  }
  if (data.endsAt !== undefined) {
    fields.push(['ends_at', iso(data.endsAt)]);
  }
  if (data.status !== undefined) {
    fields.push(['status', data.status]);
  }
  fields.push(['updated_at', new Date().toISOString()]);
  const update = assignments(fields);
  await run(`UPDATE events SET ${update.sql} WHERE id = ?`, [...update.args, id]);
  return await getEvent(id);
}

export async function deleteEvent(id: string) {
  await run('DELETE FROM events WHERE id = ?', [id]);
}

export async function listMembers() {
  const rows = await query('SELECT * FROM members ORDER BY served_year DESC, sort_order, name');
  return rows.map(toMember);
}

export async function getMember(id: string) {
  const rows = await query('SELECT * FROM members WHERE id = ? LIMIT 1', [id]);
  return rows[0] ? toMember(rows[0]) : null;
}

export async function createMember(data: Omit<MemberRow, 'id' | 'createdAt'>) {
  const now = new Date();
  const id = crypto.randomUUID();
  await run(
    `INSERT INTO members (
      id, name, slug, position, division, image_url, bio, sort_order, served_year, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.name,
      data.slug,
      data.position,
      data.division,
      data.imageUrl,
      data.bio,
      data.sortOrder,
      data.servedYear,
      now.toISOString(),
    ],
  );
  return { ...data, id, createdAt: now };
}

export async function updateMember(id: string, data: Partial<Omit<MemberRow, 'id' | 'createdAt'>>) {
  const fields: Field[] = [];
  if (data.name !== undefined) {
    fields.push(['name', data.name]);
  }
  if (data.slug !== undefined) {
    fields.push(['slug', data.slug]);
  }
  if (data.position !== undefined) {
    fields.push(['position', data.position]);
  }
  if (data.division !== undefined) {
    fields.push(['division', data.division]);
  }
  if (data.imageUrl !== undefined) {
    fields.push(['image_url', data.imageUrl]);
  }
  if (data.bio !== undefined) {
    fields.push(['bio', data.bio]);
  }
  if (data.sortOrder !== undefined) {
    fields.push(['sort_order', data.sortOrder]);
  }
  if (data.servedYear !== undefined) {
    fields.push(['served_year', data.servedYear]);
  }
  const update = assignments(fields);
  await run(`UPDATE members SET ${update.sql} WHERE id = ?`, [...update.args, id]);
  return await getMember(id);
}

export async function deleteMember(id: string) {
  await run('DELETE FROM members WHERE id = ?', [id]);
}

export async function listForms() {
  const rows = await query('SELECT * FROM forms ORDER BY created_at DESC');
  return rows.map(toForm);
}

export async function getForm(id: string) {
  const rows = await query('SELECT * FROM forms WHERE id = ? LIMIT 1', [id]);
  return rows[0] ? toForm(rows[0]) : null;
}

export async function findForm(slug: string) {
  const rows = await query('SELECT * FROM forms WHERE slug = ? LIMIT 1', [slug]);
  return rows[0] ? toForm(rows[0]) : null;
}

export async function createForm(data: Omit<FormRow, 'id' | 'createdAt'>) {
  const now = new Date();
  const id = crypto.randomUUID();
  await run(
    `INSERT INTO forms (id, name, slug, description, fields, is_open, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.name,
      data.slug,
      data.description,
      JSON.stringify(data.fields),
      data.isOpen === 'true' ? 1 : 0,
      now.toISOString(),
    ],
  );
  return { ...data, id, createdAt: now };
}

export async function updateForm(id: string, data: Partial<Omit<FormRow, 'id' | 'createdAt'>>) {
  const fields: Field[] = [];
  if (data.name !== undefined) {
    fields.push(['name', data.name]);
  }
  if (data.slug !== undefined) {
    fields.push(['slug', data.slug]);
  }
  if (data.description !== undefined) {
    fields.push(['description', data.description]);
  }
  if (data.fields !== undefined) {
    fields.push(['fields', JSON.stringify(data.fields)]);
  }
  if (data.isOpen !== undefined) {
    fields.push(['is_open', data.isOpen === 'true' ? 1 : 0]);
  }
  const update = assignments(fields);
  await run(`UPDATE forms SET ${update.sql} WHERE id = ?`, [...update.args, id]);
  return await getForm(id);
}

export async function deleteForm(id: string) {
  await run('DELETE FROM form_submissions WHERE form_id = ?', [id]);
  await run('DELETE FROM forms WHERE id = ?', [id]);
}

export async function listSubmissions(formId?: string) {
  const rows = formId
    ? await query('SELECT * FROM form_submissions WHERE form_id = ? ORDER BY submitted_at DESC', [
        formId,
      ])
    : await query('SELECT * FROM form_submissions ORDER BY submitted_at DESC');
  return rows.map(toSubmission);
}

export async function createSubmission(formId: string, answers: Record<string, string>) {
  const id = crypto.randomUUID();
  const submittedAt = new Date();
  await run(
    'INSERT INTO form_submissions (id, form_id, answers, submitted_at) VALUES (?, ?, ?, ?)',
    [id, formId, JSON.stringify(answers), submittedAt.toISOString()],
  );
  return { id, formId, answers, submittedAt };
}

export async function createJoinApplication(data: Omit<JoinApplication, 'id' | 'createdAt'>) {
  const id = crypto.randomUUID();
  const createdAt = new Date();
  await run(
    `INSERT INTO join_applications (
      id, user_id, name, class_name, section, phone, department, reason, plan, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.userId,
      data.name,
      data.className,
      data.section,
      data.phone,
      data.department,
      data.reason,
      data.plan,
      createdAt.toISOString(),
    ],
  );
  return { ...data, id, createdAt };
}

export async function listJoinApplications(): Promise<JoinApplicationWithAccount[]> {
  const rows = await query(
    `SELECT join_applications.*, users.email AS account_email
     FROM join_applications
     LEFT JOIN users ON users.id = join_applications.user_id
     ORDER BY join_applications.created_at DESC`,
  );
  return rows.map((row) => ({
    ...toJoinApplication(row),
    accountEmail: typeof row.account_email === 'string' ? row.account_email : null,
  }));
}

export async function listJoinApplicationsForUser(userId: string) {
  const rows = await query(
    'SELECT * FROM join_applications WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
  );
  return rows.map(toJoinApplication);
}

export async function getDashboard(userId: string) {
  const rows = await query('SELECT * FROM dashboards WHERE user_id = ? LIMIT 1', [userId]);
  return rows[0] ? toDashboard(rows[0]) : null;
}

export async function saveDashboard(userId: string, widgets: Dashboard['widgets']) {
  const updatedAt = new Date();
  await run(
    `INSERT INTO dashboards (user_id, widgets, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET widgets = excluded.widgets, updated_at = excluded.updated_at`,
    [userId, JSON.stringify(widgets), updatedAt.toISOString()],
  );
  return { userId, widgets, updatedAt };
}

export async function deleteDashboard(userId: string) {
  await run('DELETE FROM dashboards WHERE user_id = ?', [userId]);
}
