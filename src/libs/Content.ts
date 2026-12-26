import {
  getEvent,
  getForm,
  getMember,
  getPost,
  findForm,
  findPost,
  listEvents,
  listForms,
  listJoinApplications,
  listJoinApplicationsForUser,
  listMembers,
  listPosts,
  listPublishedEvents,
  listPublishedPosts,
  listSubmissions,
} from '@/libs/Store';

export type { EventRow, MemberRow } from '@/models/Schema';

export async function publishedPosts() {
  return await listPublishedPosts();
}

export async function postBySlug(slug: string) {
  return await findPost(slug);
}

export async function postById(id: string) {
  return await getPost(id);
}

export async function publishedEvents() {
  return await listPublishedEvents();
}

export async function upcomingEvents(limit = 4) {
  const now = new Date();
  const events = await listPublishedEvents();
  return events.filter((event) => event.startsAt >= now).slice(0, limit);
}

export async function eventById(id: string) {
  return await getEvent(id);
}

export async function publicForm(slug: string) {
  return await findForm(slug);
}

export async function formById(id: string) {
  return await getForm(id);
}

export async function allMembers() {
  return await listMembers();
}

export async function memberById(id: string) {
  return await getMember(id);
}

export async function submissionsForForm(formId: string) {
  return await listSubmissions(formId);
}

export async function joinApplications() {
  return await listJoinApplications();
}

export async function joinApplicationsForUser(userId: string) {
  return await listJoinApplicationsForUser(userId);
}

export async function adminSummary() {
  const [postRows, formRows, submissionRows, memberRows, eventRows] = await Promise.all([
    listPosts(),
    listForms(),
    listSubmissions(),
    listMembers(),
    listEvents(),
  ]);
  const formLookup = new Map(formRows.map((form) => [form.id, form]));
  return {
    posts: postRows,
    forms: formRows,
    submissions: submissionRows.map((submission) => {
      const form = formLookup.get(submission.formId);
      return {
        ...submission,
        formName: form?.name ?? '',
        formSlug: form?.slug ?? '',
      };
    }),
    members: memberRows,
    events: eventRows,
  };
}
