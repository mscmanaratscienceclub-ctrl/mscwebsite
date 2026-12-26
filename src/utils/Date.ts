const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Formats a date as the local `YYYY-MM-DDTHH:mm` value a datetime-local input expects.
 * @param date - The date to format, or null/undefined for an empty value.
 * @returns The local datetime-local string, or an empty string when no date is given.
 */
export function toDateTimeInput(date?: Date | null) {
  if (!date) {
    return '';
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
