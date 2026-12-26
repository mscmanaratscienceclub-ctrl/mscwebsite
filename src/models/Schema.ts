import type { Widget } from '@/utils/Widgets';

export const formFieldTypes = [
  'text',
  'email',
  'tel',
  'number',
  'date',
  'textarea',
  'select',
  'checkbox',
] as const;

export type FormField = {
  key: string;
  label: string;
  type: (typeof formFieldTypes)[number];
  required: boolean;
  options?: string[];
};

export const eventCategories = [
  'Workshop',
  'Showcase',
  'Fair',
  'Seminar',
  'Meeting',
  'General',
] as const;

export type UserRole = 'member' | 'editor' | 'admin';

export type UserProfile = {
  userId: string;
  bio: string;
  className: string;
  section: string;
  phone: string;
  department: string | null;
  interests: string[];
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ProfileDetails = Pick<
  UserProfile,
  'bio' | 'className' | 'section' | 'phone' | 'department' | 'interests' | 'avatarUrl'
>;

export type Account = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};

export type AccountWithProfile = Account & {
  profile: UserProfile | null;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  tags: string[];
  status: 'draft' | 'published';
  authorId: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type FormRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  fields: FormField[];
  isOpen: string;
  createdAt: Date;
};

export type FormSubmission = {
  id: string;
  formId: string;
  answers: Record<string, string>;
  submittedAt: Date;
};

export type JoinApplication = {
  id: string;
  userId: string | null;
  name: string;
  className: string;
  section: string;
  phone: string;
  department: string;
  reason: string;
  plan: string;
  createdAt: Date;
};

export type JoinApplicationWithAccount = JoinApplication & { accountEmail: string | null };

export type EventRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  startsAt: Date;
  endsAt: Date | null;
  status: 'draft' | 'published';
  createdAt: Date;
  updatedAt: Date;
};

export type MemberRow = {
  id: string;
  name: string;
  slug: string;
  position: string;
  division: string | null;
  imageUrl: string;
  bio: string | null;
  sortOrder: number;
  servedYear: number | null;
  createdAt: Date;
};

export type Dashboard = {
  userId: string;
  widgets: Widget[];
  updatedAt: Date;
};
