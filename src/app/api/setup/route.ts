import { NextResponse } from 'next/server';
import { memberRoster } from '@/data/members';
import { starterEvents, starterPosts, volunteerFields } from '@/data/site';
import { ensureUser } from '@/libs/Auth';
import { Env } from '@/libs/Env';
import {
  createEvent,
  createForm,
  createMember,
  createPost,
  findForm,
  findPost,
  listEvents,
  listMembers,
  listSubmissions,
} from '@/libs/Store';

/**
 * Development-only initializer that seeds the admin account and starter content.
 * @returns JSON with the seeded admin credentials and the number of new members.
 */
export async function POST() {
  if (Env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available' }, { status: 404 });
  }
  const email = 'admin@msc.local';
  const password = 'change-me-now';
  const admin = await ensureUser({ name: 'MSC Administrator', email, password, role: 'admin' });

  if (!(await findForm('volunteer'))) {
    await createForm({
      name: 'STEM Fest volunteer application',
      slug: 'volunteer',
      description:
        'Join the volunteer team behind MSC STEM Fest. Tell us a little about yourself and why you would like to help.',
      fields: volunteerFields,
      isOpen: 'true',
    });
  }
  await Promise.all(
    starterPosts.map(async (item) => {
      if (!(await findPost(item.slug))) {
        await createPost({
          ...item,
          authorId: admin.id,
          status: 'published',
          publishedAt: new Date(),
          coverImageUrl: null,
          tags: [],
        });
      }
    }),
  );
  const existingEvents = await listEvents();
  await Promise.all(
    starterEvents.map(async (item) => {
      if (!existingEvents.some((event) => event.title === item.title)) {
        await createEvent({ ...item, endsAt: item.endsAt ?? null });
      }
    }),
  );
  const existingMembers = await listMembers();
  const existingSlugs = new Set(existingMembers.map((member) => member.slug));
  const missingMembers = memberRoster.filter((person) => !existingSlugs.has(person.slug));
  await Promise.all(
    missingMembers.map(async (person) => {
      await createMember({ ...person, bio: null, servedYear: person.servedYear });
    }),
  );
  const seededMembers = missingMembers.length;
  const submissions = await listSubmissions();
  return NextResponse.json({
    data: {
      admin: email,
      password,
      seededMembers,
      submissions: submissions.length,
      seeded: true,
    },
  });
}
