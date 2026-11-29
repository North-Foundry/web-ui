/**
 * Classes of the editor form.
 */
export const calendarEventEditorClasses = `
  grid
  gap-3

  mt-4
`;

/**
 * Classes of a label and its field.
 */
export const calendarEventEditorFieldClasses = `
  grid
  gap-1.5

  min-w-0
`;

/**
 * Classes of the start and end fields, side by side where they fit.
 */
export const calendarEventEditorRowClasses = `
  grid
  grid-cols-[repeat(auto-fit,minmax(--spacing(47.5),1fr))]
  gap-3
`;

/**
 * Classes of the time summary of the quick form.
 */
export const calendarEventEditorWhenClasses = 'text-sm text-muted-foreground';

/**
 * Classes of the range error.
 */
export const calendarEventEditorErrorClasses = 'text-[13px] text-destructive';

/**
 * Classes of the form's buttons.
 */
export const calendarEventEditorActionsClasses = `
  flex
  justify-end
  gap-2

  pt-1
`;
