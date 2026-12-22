/**
 * Classes added to the label inside a field, which follows the field's invalid and disabled
 * states. Wrapping a whole field, the label becomes a choice card: bordered, full width, and
 * highlighted in the primary colour once its control is checked.
 */
export const fieldLabelClasses = `
  group/field-label
  peer/field-label
  flex
  gap-2

  w-fit

  leading-snug

  group-data-[disabled=true]/field:opacity-50
  group-data-[invalid=true]/field:text-destructive
  has-[>[data-slot=field]]:w-full
  has-[>[data-slot=field]]:flex-col
  has-[>[data-slot=field]]:rounded-md
  has-[>[data-slot=field]]:border
  has-data-[state=checked]:border-primary
  has-data-[state=checked]:bg-primary/5

  *:data-[slot=field]:p-4

  dark:has-data-[state=checked]:bg-primary/10
`;
