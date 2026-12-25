/**
 * An accent of a theme: a palette picked by `data-accent`.
 */
export interface ThemeAccent {
  /** Its `data-accent` value. */
  value: string;
  /** Its name in a menu. */
  name: string;
  /** The colour scheme it is drawn in, for a theme whose accents decide it. */
  scheme?: 'light' | 'dark';
}

/**
 * What an application needs to know to offer a theme. Its colours stay in the stylesheets: a
 * sample of them comes from `data-theme-sample`, in `theme-samples.css`.
 */
export interface Theme {
  /** Its `data-theme` value. */
  value: string;
  /** Its name in a menu. */
  name: string;
  /** The accents it offers, its default first. */
  accents?: readonly ThemeAccent[];
  /** False when the `dark` and `paper` classes change nothing. */
  schemes?: false;
  /** The colour scheme it is always drawn in, whatever the class. */
  scheme?: 'light' | 'dark';
  /** Loads its stylesheet. The default theme has none: it is part of `base.css`. */
  load?: () => Promise<unknown>;
}

/**
 * Resolves the accent picked for a theme: the theme's default when it does not have the picked
 * one, and nothing when it has no accents.
 */
export function accentFor(theme: Theme, picked: unknown): ThemeAccent | undefined {
  return theme.accents?.find(({ value }) => value === picked) ?? theme.accents?.[0];
}

/**
 * Tells the colour scheme on screen, since some themes and accents ignore the requested one.
 */
export function drawnScheme(
  theme: Theme,
  accent: ThemeAccent | undefined,
  requested: 'light' | 'dark',
): 'light' | 'dark' {
  return accent?.scheme ?? theme.scheme ?? requested;
}
