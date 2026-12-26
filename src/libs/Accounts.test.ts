import { describe, expect, it } from 'vitest';

// An in-memory database keeps the unit run isolated and leaves no files behind.
process.env.DATABASE_URL = 'memory:';

const accounts = await import('@/libs/Accounts');
const profiles = await import('@/libs/Profiles');

describe('accounts', () => {
  it('creates an account with an empty profile', async () => {
    const created = await accounts.createAccount({
      name: 'Tania Akter',
      email: 'tania@example.com',
      password: 'password123',
      role: 'editor',
    });
    await expect(accounts.getAccount(created.id)).resolves.toMatchObject({
      name: 'Tania Akter',
      email: 'tania@example.com',
      role: 'editor',
    });
    await expect(profiles.getProfile(created.id)).resolves.toMatchObject({
      userId: created.id,
      className: '',
      department: null,
    });
  });

  it('finds an account by lowercased email', async () => {
    await expect(accounts.findAccountByEmail('TANIA@EXAMPLE.COM')).resolves.toMatchObject({
      email: 'tania@example.com',
    });
  });

  it('lists accounts with their profiles', async () => {
    const [listed] = await accounts.listAccounts();
    expect(listed).toMatchObject({ email: 'tania@example.com', profile: { userId: listed?.id } });
  });

  it('deletes an account and its profile', async () => {
    const created = await accounts.createAccount({
      name: 'Temporary Lead',
      email: 'temporary@example.com',
      password: 'password123',
      role: 'member',
    });
    await accounts.deleteAccount(created.id);
    await expect(accounts.getAccount(created.id)).resolves.toBeNull();
    await expect(profiles.getProfile(created.id)).resolves.toBeNull();
  });

  it('counts remaining admins', async () => {
    await accounts.createAccount({
      name: 'Club Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });
    await expect(accounts.countAdmins()).resolves.toBe(1);
  });
});

describe('role changes', () => {
  it('refuses a self role change', () => {
    expect(
      accounts.roleChangeBlocked({
        actorId: 'admin-1',
        targetId: 'admin-1',
        currentRole: 'admin',
        nextRole: 'member',
        adminCount: 2,
      }),
    ).toBe('self-role');
  });

  it('refuses demoting the last admin', () => {
    expect(
      accounts.roleChangeBlocked({
        actorId: 'admin-1',
        targetId: 'admin-2',
        currentRole: 'admin',
        nextRole: 'editor',
        adminCount: 1,
      }),
    ).toBe('last-admin');
  });

  it('allows another admin to change a role', () => {
    expect(
      accounts.roleChangeBlocked({
        actorId: 'admin-1',
        targetId: 'admin-2',
        currentRole: 'admin',
        nextRole: 'editor',
        adminCount: 2,
      }),
    ).toBeNull();
  });

  it('allows a role to stay the same', () => {
    expect(
      accounts.roleChangeBlocked({
        actorId: 'admin-1',
        targetId: 'admin-1',
        currentRole: 'admin',
        nextRole: 'admin',
        adminCount: 1,
      }),
    ).toBeNull();
  });
});

describe('account deletion', () => {
  it('refuses deleting your own account', () => {
    expect(
      accounts.deleteBlocked({
        actorId: 'admin-1',
        targetId: 'admin-1',
        targetRole: 'admin',
        adminCount: 2,
      }),
    ).toBe('self-delete');
  });

  it('refuses deleting the last admin', () => {
    expect(
      accounts.deleteBlocked({
        actorId: 'admin-1',
        targetId: 'admin-2',
        targetRole: 'admin',
        adminCount: 1,
      }),
    ).toBe('last-admin');
  });

  it('allows an admin to delete a member', () => {
    expect(
      accounts.deleteBlocked({
        actorId: 'admin-1',
        targetId: 'member-1',
        targetRole: 'member',
        adminCount: 1,
      }),
    ).toBeNull();
  });
});
