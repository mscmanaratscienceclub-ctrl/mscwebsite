import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { batch, query, run } from '@/libs/Database';
import { Env } from '@/libs/Env';
import { hashPassword, verifyPassword } from '@/libs/Password';
import type { ProfileDetails, UserRole } from '@/models/Schema';

const sessionCookie = 'msc_session';
const sessionDays = 14;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

type StoredUser = SessionUser & { passwordHash: string };

export type RegistrationProfile = Partial<
  Pick<ProfileDetails, 'className' | 'section' | 'phone' | 'department'>
>;

/**
 * Builds the profile row inserted alongside an account.
 * @param userId - Account identifier.
 * @param createdAt - Account creation timestamp.
 * @param seed - Optional club details from the join application.
 * @returns A statement for the account transaction.
 */
function profileStatement(userId: string, createdAt: string, seed?: RegistrationProfile) {
  return {
    sql: `INSERT INTO user_profiles (
      user_id, bio, class_name, section, phone, department, interests, avatar_url, created_at, updated_at
    ) VALUES (?, '', ?, ?, ?, ?, '[]', NULL, ?, ?)
    ON CONFLICT (user_id) DO NOTHING`,
    args: [
      userId,
      seed?.className ?? '',
      seed?.section ?? '',
      seed?.phone ?? '',
      seed?.department ?? null,
      createdAt,
      createdAt,
    ],
  };
}

/**
 * Normalises a stored role value, keeping unknown roles at the lowest level.
 * @param value - Role text read from the database.
 * @returns A known user role.
 */
export function roleOf(value?: unknown): UserRole {
  return value === 'admin' || value === 'editor' ? value : 'member';
}

/**
 * Converts a database value into text without unsafe stringification.
 * @param value - Column value read from the database.
 * @returns The text value, or an empty string for other types.
 */
function string(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function toSessionUser(user: StoredUser): SessionUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

async function findUserByEmail(email: string) {
  const rows = await query(
    'SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
    [email.toLowerCase()],
  );
  const [row] = rows;
  if (!row) {
    return null;
  }
  return {
    id: string(row.id),
    name: string(row.name),
    email: string(row.email),
    passwordHash: string(row.password_hash),
    role: roleOf(row.role),
  } satisfies StoredUser;
}

/**
 * Stores a session row for a user and writes its cookie.
 * @param user - User the session belongs to.
 * @returns The signed-in user.
 */
async function startSession(user: StoredUser) {
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + sessionDays * 86_400_000);
  const id = randomBytes(32).toString('hex');
  await run('INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)', [
    id,
    user.id,
    createdAt.toISOString(),
    expiresAt.toISOString(),
  ]);
  const store = await cookies();
  store.set(sessionCookie, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: Env.NODE_ENV === 'production',
    maxAge: sessionDays * 24 * 60 * 60,
    path: '/',
  });
  return toSessionUser(user);
}

/**
 * Creates a local session for a valid email/password pair and stores its ID in a cookie.
 * @param email - Account email.
 * @param password - Account password.
 * @returns The signed-in user, or null when the credentials are rejected.
 */
export async function createSession(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return null;
  }
  return await startSession(user);
}

/**
 * Ends the current session and clears the session cookie.
 */
export async function destroySession() {
  const store = await cookies();
  const token = store.get(sessionCookie)?.value;
  if (token) {
    await run('DELETE FROM sessions WHERE id = ?', [token]);
  }
  store.delete(sessionCookie);
}

/**
 * Resolves the signed-in user from the session cookie.
 * @returns The current user, or null when signed out.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(sessionCookie)?.value;
  if (!token) {
    return null;
  }
  const rows = await query(
    `SELECT users.id, users.name, users.email, users.role
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.id = ? AND sessions.expires_at > ? LIMIT 1`,
    [token, new Date().toISOString()],
  );
  const [row] = rows;
  if (!row) {
    return null;
  }
  return {
    id: string(row.id),
    name: string(row.name),
    email: string(row.email),
    role: roleOf(row.role),
  };
}

/**
 * Requires a signed-in user with one of the given roles.
 * @param roles - Roles allowed to continue.
 * @returns The current user.
 */
export async function requireRole(...roles: UserRole[]) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/sign-in');
  }
  if (!roles.includes(user.role)) {
    redirect('/');
  }
  return user;
}

/**
 * Registers a member account and its club profile, then starts a session.
 * @param name - Display name.
 * @param email - Account email.
 * @param password - Account password.
 * @param profile - Optional club details collected with a join application.
 * @returns The created user.
 */
export async function registerUser(
  name: string,
  email: string,
  password: string,
  profile?: RegistrationProfile,
) {
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    passwordHash: await hashPassword(password),
    role: 'member',
  };
  const createdAt = new Date().toISOString();
  await batch([
    {
      sql: 'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      args: [user.id, user.name, user.email, user.passwordHash, user.role, createdAt],
    },
    profileStatement(user.id, createdAt, profile),
  ]);
  return await startSession(user);
}

/**
 * Creates an account or resets an existing one; used by the local setup route.
 * @param input - Account details to store.
 * @returns The stored account identity.
 */
export async function ensureUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}) {
  const email = input.email.toLowerCase();
  const passwordHash = await hashPassword(input.password);
  const createdAt = new Date().toISOString();
  const existing = await findUserByEmail(email);
  if (existing) {
    await batch([
      {
        sql: 'UPDATE users SET name = ?, password_hash = ?, role = ? WHERE id = ?',
        args: [input.name, passwordHash, input.role, existing.id],
      },
      profileStatement(existing.id, createdAt),
    ]);
    return { id: existing.id, name: input.name, email, role: input.role };
  }
  const id = crypto.randomUUID();
  await batch([
    {
      sql: 'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      args: [id, input.name, email, passwordHash, input.role, createdAt],
    },
    profileStatement(id, createdAt),
  ]);
  return { id, name: input.name, email, role: input.role };
}
