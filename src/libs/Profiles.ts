import { query, run } from '@/libs/Database';
import type { ProfileDetails, UserProfile } from '@/models/Schema';

type SqlRow = Record<string, unknown>;

/** Profile fields the club needs before a member can be placed in a division. */
const requiredProfileFields = ['className', 'section', 'phone', 'department'] as const;

/**
 * Converts a database value into text without unsafe stringification.
 * @param value - Column value read from the database.
 * @returns The text value, or an empty string for other types.
 */
function string(value: unknown) {
  return typeof value === 'string' ? value : '';
}

/**
 * Reads the interest list stored as JSON.
 * @param value - Column value read from the database.
 * @returns The stored interests.
 */
function parseInterests(value: unknown): string[] {
  if (typeof value !== 'string') {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

/**
 * Maps a `user_profiles` row into the profile shape.
 * @param row - Row read from the database.
 * @returns The stored profile.
 */
function toProfile(row: SqlRow): UserProfile {
  return {
    userId: string(row.user_id),
    bio: string(row.bio),
    className: string(row.class_name),
    section: string(row.section),
    phone: string(row.phone),
    department: typeof row.department === 'string' ? row.department : null,
    interests: parseInterests(row.interests),
    avatarUrl: typeof row.avatar_url === 'string' ? row.avatar_url : null,
    createdAt: new Date(string(row.created_at)),
    updatedAt: new Date(string(row.updated_at)),
  };
}

/**
 * Reads the club profile stored for an account.
 * @param userId - Account identifier.
 * @returns The profile, or null when the account has none.
 */
export async function getProfile(userId: string): Promise<UserProfile | null> {
  const rows = await query('SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1', [userId]);
  const [row] = rows;
  return row ? toProfile(row) : null;
}

/**
 * Reads every stored profile for account oversight screens.
 * @returns All profiles.
 */
export async function listProfiles(): Promise<UserProfile[]> {
  const rows = await query('SELECT * FROM user_profiles');
  return rows.map(toProfile);
}

/**
 * Saves editable profile details, creating the row when an account has none.
 * @param userId - Account identifier.
 * @param details - Club details to store.
 * @returns The stored profile.
 * @throws {Error} When the profile cannot be read back after writing.
 */
export async function saveProfile(userId: string, details: ProfileDetails): Promise<UserProfile> {
  const updatedAt = new Date().toISOString();
  await run(
    `INSERT INTO user_profiles (
      user_id, bio, class_name, section, phone, department, interests, avatar_url, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (user_id) DO UPDATE SET
      bio = excluded.bio,
      class_name = excluded.class_name,
      section = excluded.section,
      phone = excluded.phone,
      department = excluded.department,
      interests = excluded.interests,
      avatar_url = excluded.avatar_url,
      updated_at = excluded.updated_at`,
    [
      userId,
      details.bio,
      details.className,
      details.section,
      details.phone,
      details.department,
      JSON.stringify(details.interests),
      details.avatarUrl,
      updatedAt,
      updatedAt,
    ],
  );
  const profile = await getProfile(userId);
  if (!profile) {
    throw new Error('Profile was not saved');
  }
  return profile;
}

/**
 * Reports whether a profile has the details needed to place a member.
 * @param profile - Profile to inspect.
 * @returns Whether every required detail is filled in.
 */
export function isProfileComplete(profile: UserProfile | null) {
  return profile !== null && requiredProfileFields.every((field) => Boolean(profile[field]));
}
