/**
 * Writes a value as text: a date in the language given, the rest as it is.
 */
export function formatValue(value: unknown, locale: string): string {
  if (value instanceof Date) {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(value);
  }
  return String(value);
}
