/**
 * Classes of the alert's description, in the column after the icon. In a destructive alert it keeps
 * the alert's colour, since many errors are a description alone.
 */
export const alertDescriptionClasses = `
  col-start-1

  text-muted-foreground

  group-has-[>svg]/alert:col-start-2
  group-data-[variant=destructive]/alert:text-destructive

  [[data-slot=alert-title]+&]:mt-0.5
  [&_a]:underline
  [&_a]:underline-offset-3
  [&_p:not(:last-child)]:mb-2
`;
