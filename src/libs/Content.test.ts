import { beforeEach, describe, expect, it, vi } from 'vitest';

const rows = vi.hoisted(() => ({
  posts: [
    {
      id: 'post-new',
      title: 'Newest post',
      slug: 'newest-post',
      excerpt: 'The newest published excerpt.',
      content: 'The newest published article body.',
      coverImageUrl: null,
      tags: [],
      status: 'published',
      authorId: 'author-1',
      publishedAt: new Date(2026, 0, 3),
      createdAt: new Date(2026, 0, 3),
      updatedAt: new Date(2026, 0, 3),
    },
    {
      id: 'post-old',
      title: 'Older post',
      slug: 'older-post',
      excerpt: 'An older published excerpt.',
      content: 'An older published article body.',
      coverImageUrl: null,
      tags: [],
      status: 'published',
      authorId: 'author-1',
      publishedAt: new Date(2026, 0, 1),
      createdAt: new Date(2026, 0, 1),
      updatedAt: new Date(2026, 0, 1),
    },
  ],
  events: [
    {
      id: 'event-upcoming',
      title: 'Tomorrow workshop',
      description: 'The next event on the calendar.',
      location: 'IT lab',
      category: 'Workshop',
      startsAt: new Date(2099, 0, 1),
      endsAt: null,
      status: 'published',
      createdAt: new Date(2026, 0, 1),
      updatedAt: new Date(2026, 0, 1),
    },
    {
      id: 'event-past',
      title: 'Past open night',
      description: 'An event that already happened.',
      location: 'Main hall',
      category: 'Showcase',
      startsAt: new Date(2020, 0, 1),
      endsAt: null,
      status: 'published',
      createdAt: new Date(2026, 0, 1),
      updatedAt: new Date(2026, 0, 1),
    },
  ],
  members: [
    {
      id: 'member-z',
      name: 'Zeta',
      slug: 'zeta',
      position: 'Member',
      division: 'Media',
      imageUrl: '/zeta.webp',
      bio: null,
      sortOrder: 1,
      servedYear: 2026,
      createdAt: new Date(2026, 0, 1),
    },
    {
      id: 'member-a',
      name: 'Alpha',
      slug: 'alpha',
      position: 'Member',
      division: 'Academic',
      imageUrl: '/alpha.webp',
      bio: null,
      sortOrder: 2,
      servedYear: 2026,
      createdAt: new Date(2026, 0, 1),
    },
  ],
  forms: [
    {
      id: 'form-1',
      name: 'Volunteer',
      slug: 'volunteer',
      description: 'Join us.',
      fields: [],
      isOpen: 'true',
      createdAt: new Date(2026, 0, 1),
    },
  ],
  submissions: [
    {
      id: 'submission-1',
      formId: 'form-1',
      answers: { name: 'Ayesha' },
      submittedAt: new Date(2026, 0, 1),
    },
  ],
}));

// The mock stands in for database queries; the factory shape matches `Content`'s call sites.
// eslint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@/libs/Store', () => ({
  listPosts: () => rows.posts,
  listPublishedPosts: () => rows.posts,
  findPost: (slug: string) => rows.posts.find((post) => post.slug === slug) ?? null,
  getPost: (id: string) => rows.posts.find((post) => post.id === id) ?? null,
  listEvents: () => rows.events,
  listPublishedEvents: () => rows.events,
  listMembers: () => rows.members,
  listForms: () => rows.forms,
  listSubmissions: () => rows.submissions,
  getForm: (id: string) => rows.forms.find((form) => form.id === id) ?? null,
  findForm: (slug: string) => rows.forms.find((form) => form.slug === slug) ?? null,
  getMember: (id: string) => rows.members.find((member) => member.id === id) ?? null,
}));

describe('Content queries', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('returns published posts', async () => {
    const content = await import('@/libs/Content');
    const posts = await content.publishedPosts();
    expect(posts.map((post) => post.id)).toStrictEqual(['post-new', 'post-old']);
  });

  it('finds posts by slug', async () => {
    const content = await import('@/libs/Content');
    const post = await content.postBySlug('older-post');
    expect(post?.id).toBe('post-old');
    await expect(content.postBySlug('missing')).resolves.toBeNull();
  });

  it('returns upcoming published events', async () => {
    const content = await import('@/libs/Content');
    const events = await content.upcomingEvents();
    expect(events.map((event) => event.id)).toStrictEqual(['event-upcoming']);
  });

  it('sorts and returns members', async () => {
    const content = await import('@/libs/Content');
    const members = await content.allMembers();
    expect(members.map((member) => member.name)).toStrictEqual(['Zeta', 'Alpha']);
    const member = await content.memberById('member-a');
    expect(member?.slug).toBe('alpha');
  });

  it('joins form metadata into submissions', async () => {
    const content = await import('@/libs/Content');
    const summary = await content.adminSummary();
    expect(summary.submissions[0]).toMatchObject({
      formName: 'Volunteer',
      formSlug: 'volunteer',
      answers: { name: 'Ayesha' },
    });
  });
});
