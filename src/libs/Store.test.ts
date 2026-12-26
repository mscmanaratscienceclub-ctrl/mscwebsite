import { describe, expect, it } from 'vitest';
import type { Widget } from '@/utils/Widgets';

// An in-memory database keeps the unit run isolated and leaves no files behind.
process.env.DATABASE_URL = 'memory:';

const store = await import('@/libs/Store');

describe('content store', () => {
  it('round-trips posts', async () => {
    const created = await store.createPost({
      title: 'First light',
      slug: 'first-light',
      excerpt: 'A short excerpt for the first post.',
      content: 'Body of the first post.',
      coverImageUrl: null,
      tags: ['science', 'club'],
      status: 'published',
      authorId: 'author-1',
      publishedAt: new Date('2026-01-02T00:00:00.000Z'),
    });
    const published = await store.listPublishedPosts();
    expect(published.map((post) => post.id)).toStrictEqual([created.id]);
    expect(published[0]?.tags).toStrictEqual(['science', 'club']);

    await store.updatePost(created.id, { status: 'draft', coverImageUrl: '/media/a.png' });
    await expect(store.listPublishedPosts()).resolves.toStrictEqual([]);
    const draft = await store.getPost(created.id);
    expect(draft?.coverImageUrl).toBe('/media/a.png');
    await expect(store.findPost('first-light')).resolves.toMatchObject({ id: created.id });
  });

  it('stores events with optional end dates', async () => {
    const created = await store.createEvent({
      title: 'Open lab',
      description: 'Drop-in afternoon.',
      location: 'IT lab',
      category: 'Workshop',
      startsAt: new Date('2026-02-01T09:00:00.000Z'),
      endsAt: null,
      status: 'published',
    });
    const events = await store.listEvents();
    expect(events.map((event) => event.id)).toStrictEqual([created.id]);
    expect(events[0]?.endsAt).toBeNull();
    await store.updateEvent(created.id, { status: 'draft' });
    await expect(store.listPublishedEvents()).resolves.toStrictEqual([]);
  });

  it('orders members by served year then position', async () => {
    await store.createMember({
      name: 'Older Member',
      slug: 'older-member',
      position: 'Member',
      division: 'Media',
      imageUrl: '/club-assets/older.webp',
      bio: null,
      sortOrder: 5,
      servedYear: 2024,
    });
    await store.createMember({
      name: 'Newer Member',
      slug: 'newer-member',
      position: 'Member',
      division: 'Academic',
      imageUrl: '/club-assets/newer.webp',
      bio: null,
      sortOrder: 1,
      servedYear: 2026,
    });
    const members = await store.listMembers();
    expect(members.map((member) => member.name)).toStrictEqual(['Newer Member', 'Older Member']);
  });

  it('keeps forms open state and joins submissions by form', async () => {
    const form = await store.createForm({
      name: 'Volunteer',
      slug: 'volunteer',
      description: 'Join the volunteer team.',
      fields: [{ key: 'name', label: 'Name', type: 'text', required: true }],
      isOpen: 'true',
    });
    expect(form.isOpen).toBe('true');
    await store.createSubmission(form.id, { name: 'Ayesha' });
    const submissions = await store.listSubmissions(form.id);
    expect(submissions[0]?.answers).toStrictEqual({ name: 'Ayesha' });

    await store.updateForm(form.id, { isOpen: 'false' });
    await expect(store.findForm('volunteer')).resolves.toMatchObject({ isOpen: 'false' });
    await store.deleteForm(form.id);
    await expect(store.listSubmissions(form.id)).resolves.toStrictEqual([]);
  });

  it('links join applications to accounts', async () => {
    const { ensureUser } = await import('@/libs/Auth');
    const account = await ensureUser({
      name: 'Mariam Applicant',
      email: 'mariam@example.com',
      password: 'password123',
      role: 'member',
    });
    const guest = await store.createJoinApplication({
      userId: null,
      name: 'Guest Student',
      className: '9',
      section: 'A',
      phone: '01700000000',
      department: 'Activity',
      reason: 'I want to help with club events.',
      plan: 'Join the activity team and run a build night.',
    });
    const linked = await store.createJoinApplication({
      userId: account.id,
      name: 'Mariam Applicant',
      className: '10',
      section: 'B',
      phone: '01800000000',
      department: 'IT',
      reason: 'I want to build tools for the club.',
      plan: 'Maintain the website and help with workshops.',
    });
    const applications = await store.listJoinApplications();
    expect(applications).toHaveLength(2);
    expect(applications.find((item) => item.id === guest.id)).toMatchObject({
      userId: null,
      accountEmail: null,
      department: 'Activity',
    });
    expect(applications.find((item) => item.id === linked.id)).toMatchObject({
      userId: account.id,
      accountEmail: 'mariam@example.com',
      department: 'IT',
    });
    const mine = await store.listJoinApplicationsForUser(account.id);
    expect(mine.map((item) => item.id)).toStrictEqual([linked.id]);
  });

  it('upserts dashboard widgets per user', async () => {
    await store.saveDashboard('user-1', []);
    const saved = await store.saveDashboard('user-1', [
      { id: 'w1', type: 'content-overview', period: '30d', chart: 'bar', wide: true },
    ] satisfies Widget[]);
    expect(saved.widgets).toHaveLength(1);
    await expect(store.getDashboard('user-1')).resolves.toMatchObject({ userId: 'user-1' });
    await store.deleteDashboard('user-1');
    await expect(store.getDashboard('user-1')).resolves.toBeNull();
  });
});
