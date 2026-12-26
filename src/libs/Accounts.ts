import { roleOf } from '@/libs/Auth';
import { batch, query, run } from '@/libs/Database';
import { hashPassword } from '@/libs/Password';
import { listProfiles } from '@/libs/Profiles';
import type { Account, AccountWithProfile, UserRole } from '@/models/Schema';

type SqlRow = Record<string, unknown>;

/** Why a role change is refused. */
export type RoleBlock = 'self-role' | 'last-admin';

/** Why an account deletion is refused. */
export type DeleteBlock = 'self-delete' | 'last-admin';

/**
 * Converts a database value into text without unsafe stringification.
 * @param value - Column value read from the database.
 * @returns The text value, or an empty string for other types.
 */
function string(value: unknown) {
  return typeof value === 'string' ? value : '';
}

/**
 * Maps a `users` row into the account shape.
 * @param row - Row read from the database.
 * @returns The stored account.
 */
function toAccount(row: SqlRow): Account {
  return {
    id: string(row.id),
    name: string(row.name),
    email: string(row.email),
    role: roleOf(row.role),
    createdAt: new Date(string(row.created_at)),
  };
}

/**
 * Lists accounts with their profiles for the admin accounts desk.
 * @returns Every account in name order.
 */
export async function listAccounts(): Promise<AccountWithProfile[]> {
  const [rows, profiles] = await Promise.all([
    query('SELECT id, name, email, role, created_at FROM users ORDER BY lower(name)'),
    listProfiles(),
  ]);
  const byUser = new Map(profiles.map((profile) => [profile.userId, profile]));
  return rows.map((row) => {
    const account = toAccount(row);
    return { ...account, profile: byUser.get(account.id) ?? null };
  });
}

/**
 * Reads one account without its profile.
 * @param id - Account identifier.
 * @returns The account, or null when it no longer exists.
 */
export async function getAccount(id: string): Promise<Account | null> {
  const rows = await query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ? LIMIT 1',
    [id],
  );
  const [row] = rows;
  return row ? toAccount(row) : null;
}

/**
 * Finds an account by email address.
 * @param email - Email address to look up.
 * @returns The account, or null when the address is free.
 */
export async function findAccountByEmail(email: string): Promise<Account | null> {
  const rows = await query(
    'SELECT id, name, email, role, created_at FROM users WHERE email = ? LIMIT 1',
    [email.toLowerCase()],
  );
  const [row] = rows;
  return row ? toAccount(row) : null;
}

/**
 * Creates an account and its empty club profile in one transaction.
 * @param input - Identity, password, and role for the new account.
 * @returns The created account.
 */
export async function createAccount(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<Account> {
  const id = crypto.randomUUID();
  const email = input.email.toLowerCase();
  const createdAt = new Date().toISOString();
  const passwordHash = await hashPassword(input.password);
  await batch([
    {
      sql: 'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      args: [id, input.name, email, passwordHash, input.role, createdAt],
    },
    {
      sql: `INSERT INTO user_profiles (
        user_id, bio, class_name, section, phone, department, interests, avatar_url, created_at, updated_at
      ) VALUES (?, '', '', '', '', NULL, '[]', NULL, ?, ?)`,
      args: [id, createdAt, createdAt],
    },
  ]);
  return { id, name: input.name, email, role: input.role, createdAt: new Date(createdAt) };
}

/**
 * Changes an account role.
 * @param id - Account identifier.
 * @param role - Role to store.
 */
export async function setAccountRole(id: string, role: UserRole) {
  await run('UPDATE users SET role = ? WHERE id = ?', [role, id]);
}

/**
 * Changes the display name stored on an account.
 * @param id - Account identifier.
 * @param name - New display name.
 */
export async function updateAccountName(id: string, name: string) {
  await run('UPDATE users SET name = ? WHERE id = ?', [name, id]);
}

/**
 * Deletes an account and the rows that belong to it.
 * @param id - Account identifier.
 */
export async function deleteAccount(id: string) {
  await batch([
    { sql: 'UPDATE join_applications SET user_id = NULL WHERE user_id = ?', args: [id] },
    { sql: 'DELETE FROM sessions WHERE user_id = ?', args: [id] },
    { sql: 'DELETE FROM dashboards WHERE user_id = ?', args: [id] },
    { sql: 'DELETE FROM user_profiles WHERE user_id = ?', args: [id] },
    { sql: 'DELETE FROM users WHERE id = ?', args: [id] },
  ]);
}

/**
 * Counts accounts that still hold the admin role.
 * @returns The number of admins.
 */
export async function countAdmins() {
  const rows = await query("SELECT COUNT(*) AS total FROM users WHERE role = 'admin'");
  return Number(rows[0]?.total ?? 0);
}

/**
 * Checks whether a role change would lock the club out of administration.
 * @param input - Actor, target, roles, and the current admin count.
 * @returns The refusal reason, or null when the change is allowed.
 */
export function roleChangeBlocked(input: {
  actorId: string;
  targetId: string;
  currentRole: UserRole;
  nextRole: UserRole;
  adminCount: number;
}): RoleBlock | null {
  if (input.currentRole === input.nextRole) {
    return null;
  }
  if (input.targetId === input.actorId) {
    return 'self-role';
  }
  if (input.currentRole === 'admin' && input.adminCount <= 1) {
    return 'last-admin';
  }
  return null;
}

/**
 * Checks whether deleting an account would remove its owner or the last admin.
 * @param input - Actor, target, target role, and the current admin count.
 * @returns The refusal reason, or null when the deletion is allowed.
 */
export function deleteBlocked(input: {
  actorId: string;
  targetId: string;
  targetRole: UserRole;
  adminCount: number;
}): DeleteBlock | null {
  if (input.targetId === input.actorId) {
    return 'self-delete';
  }
  if (input.targetRole === 'admin' && input.adminCount <= 1) {
    return 'last-admin';
  }
  return null;
}
