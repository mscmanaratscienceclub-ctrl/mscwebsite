/**
 * Builds up to two initials from a person's name.
 * @param name - The full name.
 * @returns The uppercase initials.
 */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}
