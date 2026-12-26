import type { AcceptableValue } from 'reka-ui'

/**
 * Any value a combobox option can hold: a primitive or an object, never `null`.
 */
export type ComboboxOption = NonNullable<AcceptableValue>

/**
 * Reads a string or number from an option, either as the name of one of its properties or as a
 * function of the whole option.
 */
export type ComboboxAccessor<T, R> = (keyof T & string) | ((option: T) => R)

/**
 * Fetches the options that match `query`. It receives an `AbortSignal` that fires when a newer
 * query or the closing of the list makes this request obsolete.
 */
export type ComboboxSearch<T> = (
  query: string,
  context: { signal: AbortSignal }
) => Promise<readonly T[]>

/**
 * Where a remote search stands: `idle` before the query is long enough, then `loading`,
 * `success` or `error`.
 */
export type ComboboxSearchStatus = 'idle' | 'loading' | 'success' | 'error'

/**
 * Reads `accessor` from `option`, falling back to `fallback` when no accessor is given.
 */
export function readOption<T, R>(
  option: T,
  accessor: ComboboxAccessor<T, R> | undefined,
  fallback: (option: T) => R
): R {
  if (accessor === undefined) {
    return fallback(option)
  }
  else if (typeof accessor === 'function') {
    return accessor(option)
  }
  else {
    return (option as Record<string, string | number | null | undefined>)[accessor] as R
  }
}

/**
 * The text an option shows by default: the primitive itself, or an object's `label`, `name` or
 * `value`.
 */
export function defaultOptionLabel(option: unknown): string {
  if (typeof option === 'object' && option !== null) {
    const record = option as Record<string, string | number | null | undefined>
    return String(record.label ?? record.name ?? record.value ?? '')
  }
  return String(option)
}

/**
 * The identity of an option by default: the primitive itself, or an object's `value` or `id`.
 */
export function defaultOptionKey(option: unknown): string | number {
  if (typeof option === 'object' && option !== null) {
    const record = option as Record<string, string | number | null | undefined>
    return (record.value ?? record.id ?? defaultOptionLabel(option))
  }
  return option as string | number
}

/**
 * Classes of the floating panel that holds the search field and the list. It is exactly as wide
 * as the trigger, so it reads as the trigger dropping open, and like the select it casts the
 * theme's float shadow.
 */
export const comboboxContentClasses = `
  relative
  z-50
  flex
  flex-col
  overflow-hidden

  w-(--reka-combobox-trigger-width)
  max-h-(--reka-combobox-content-available-height)

  rounded
  border

  bg-popover

  text-popover-foreground

  shadow-float

  data-[state=open]:animate-in
  data-[state=open]:fade-in-0
  data-[state=open]:zoom-in-95
  data-[state=closed]:animate-out
  data-[state=closed]:fade-out-0
  data-[state=closed]:zoom-out-95
  data-[side=bottom]:slide-in-from-top-2
  data-[side=top]:slide-in-from-bottom-2
`

/**
 * Classes of the row that holds the search icon, the field and the loading spinner.
 */
export const comboboxSearchClasses = `
  flex
  shrink-0
  items-center
  gap-2

  h-control
  px-2

  border-b

  [&_svg]:pointer-events-none
  [&_svg]:size-4
  [&_svg]:shrink-0
  [&_svg]:text-muted-foreground
`

/**
 * Classes of the search field itself: bare, since its row draws the separation.
 */
export const comboboxInputClasses = `
  flex-1

  h-full
  min-w-0

  bg-transparent

  text-control
  text-foreground

  outline-none

  placeholder:text-muted-foreground
  selection:bg-selection
  selection:text-selection-foreground
`

/**
 * Classes of the scrolling list below the search field.
 */
export const comboboxViewportClasses = `
  max-h-72
  p-1
  scroll-py-1
`

/**
 * Classes of one option. The selected option carries the signal tint instead of a check mark, so
 * a custom template keeps the full row; the highlight, which follows the keyboard and the pointer
 * while focus stays in the search field, is the neutral accent and never hides the tint.
 */
export const comboboxItemClasses = `
  relative
  flex
  items-center
  gap-2

  w-full
  px-2
  py-1.5

  rounded-sm

  text-control

  outline-hidden
  cursor-default
  select-none

  data-highlighted:bg-accent
  data-highlighted:text-accent-foreground
  data-[state=checked]:bg-signal-soft
  data-[state=checked]:text-signal
  data-highlighted:data-[state=checked]:bg-signal-soft
  data-highlighted:data-[state=checked]:text-signal
  data-disabled:pointer-events-none
  data-disabled:opacity-50

  [&_svg]:pointer-events-none
  [&_svg]:shrink-0
  [&_svg:not([class*='size-'])]:size-4
  [&_svg:not([class*='text-'])]:text-muted-foreground
`

/**
 * Classes of the message shown instead of options: no results, a prompt to type, or an error.
 */
export const comboboxMessageClasses = `
  px-2
  py-6

  text-center
  text-control
  text-muted-foreground
`

/**
 * Classes of the selected value inside the trigger, cut to one line.
 */
export const comboboxValueClasses = `
  flex
  items-center
  gap-2

  min-w-0

  truncate
`
