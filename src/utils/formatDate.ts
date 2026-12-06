/**
 * Formats an ISO calendar date ("2026-04-30") for display, e.g. "April 30, 2026" in English.
 * Parsed and formatted in UTC so the day never shifts with the visitor's time zone.
 */
export function formatDate(isoDate: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
