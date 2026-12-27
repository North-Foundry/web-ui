/**
 * Classes of the details body: the date line, then the description, fields and link.
 */
export const calendarEventDetailsClasses = `
  grid
  gap-4

  mt-2
`

/**
 * Classes of the date line with its icon.
 */
export const calendarEventDetailsDateClasses = `
  flex
  items-start
  gap-2

  text-control
  text-muted-foreground

  [&_svg]:mt-0.5
`

/**
 * Classes of the description, which keeps the entry's line breaks.
 */
export const calendarEventDetailsDescriptionClasses = 'whitespace-pre-wrap wrap-anywhere'

/**
 * Classes of a label and value row of the field list.
 */
export const calendarEventDetailsFieldClasses = `
  grid
  grid-cols-[minmax(--spacing(22.5),1fr)_2fr]
  gap-2

  py-1.5

  border-t
  border-rule

  text-control

  *:[dd]:whitespace-pre-wrap
  *:[dd]:wrap-anywhere
  *:[dt]:text-muted-foreground
`

/**
 * Classes of the entry's external link.
 */
export const calendarEventDetailsLinkClasses = `
  inline-flex
  items-center
  gap-1.75
  justify-self-start

  text-signal
  underline
  underline-offset-3
`
