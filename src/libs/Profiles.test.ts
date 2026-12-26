import { describe, expect, it } from 'vitest';

// An in-memory database keeps the unit run isolated and leaves no files behind.
process.env.DATABASE_URL = 'memory:';

const auth = await import('@/libs/Auth');
const profiles = await import('@/libs/Profiles');

describe('profiles', () => {
  it('creates an empty profile with every account', async () => {
    const account = await auth.ensureUser({
      name: 'Nadia Rahman',
      email: 'nadia@example.com',
      password: 'password123',
      role: 'member',
    });
    await expect(profiles.getProfile(account.id)).resolves.toMatchObject({
      userId: account.id,
      bio: '',
      className: '',
      section: '',
      phone: '',
      department: null,
      interests: [],
      avatarUrl: null,
    });
  });

  it('stores club details and interests', async () => {
    const account = await auth.ensureUser({
      name: 'Rafi Chowdhury',
      email: 'rafi@example.com',
      password: 'password123',
      role: 'editor',
    });
    const saved = await profiles.saveProfile(account.id, {
      bio: 'Builds line-following robots.',
      className: '10',
      section: 'B',
      phone: '01700000000',
      department: 'Engineering',
      interests: ['robotics', 'design'],
      avatarUrl: '/media/rafi.png',
    });
    expect(profiles.isProfileComplete(saved)).toBeTruthy();
    await expect(profiles.getProfile(account.id)).resolves.toMatchObject({
      bio: 'Builds line-following robots.',
      className: '10',
      section: 'B',
      phone: '01700000000',
      department: 'Engineering',
      interests: ['robotics', 'design'],
      avatarUrl: '/media/rafi.png',
    });
  });

  it('reports a profile as incomplete until required details are filled', async () => {
    const account = await auth.ensureUser({
      name: 'Mira Hasan',
      email: 'mira@example.com',
      password: 'password123',
      role: 'member',
    });
    const profile = await profiles.getProfile(account.id);
    expect(profiles.isProfileComplete(profile)).toBeFalsy();
    await profiles.saveProfile(account.id, {
      bio: '',
      className: '9',
      section: '',
      phone: '',
      department: null,
      interests: [],
      avatarUrl: null,
    });
    const partial = await profiles.getProfile(account.id);
    expect(profiles.isProfileComplete(partial)).toBeFalsy();
  });

  it('lists stored profiles for account oversight', async () => {
    const listed = await profiles.listProfiles();
    expect(listed).toHaveLength(3);
    expect(listed.every((profile) => profile.userId.length > 0)).toBeTruthy();
  });
});
