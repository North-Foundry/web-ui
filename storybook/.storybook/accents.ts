/** An accent a theme offers: its `data-accent` value and its name in the toolbar. */
export interface Accent {
  value: string;
  title: string;
}

/**
 * The accents of each theme that has any, its default first. The toolbar's Accent menu and the
 * decorator that sets `data-accent` both read this list.
 */
const accents: Record<string, Accent[]> = {
  minidisc: [
    { value: 'silver', title: 'Silver' },
    { value: 'titanium', title: 'Titanium' },
    { value: 'ice-blue', title: 'Ice Blue' },
  ],
  'pocket-89': [
    { value: 'green', title: 'Green' },
    { value: 'grey', title: 'Grey' },
    { value: 'teal', title: 'Teal' },
  ],
};

/**
 * Lists the accents of a theme, or none when it has no palette of its own to pick from.
 */
export function accentsOf(theme: unknown): Accent[] {
  return accents[String(theme)] ?? [];
}

/**
 * Resolves the picked accent for a theme: the theme's default when it does not have the picked
 * one, and nothing when it has no accents.
 */
export function accentFor(theme: unknown, picked: unknown): string | undefined {
  const available = accentsOf(theme);
  const accent = available.find(({ value }) => value === picked) ?? available[0];
  return accent?.value;
}
