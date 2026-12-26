import { formatValue } from './format'
import { type DataTableColumn, isEmptyValue, readColumn } from './model'

/**
 * How long to wait after the last key before filtering, in milliseconds.
 */
export const TYPING_PAUSE = 300

/**
 * How a column is filtered: by a piece of text, by some of its values, or by a range of numbers or
 * of days.
 */
export type DataTableFilterType = 'text' | 'options' | 'number' | 'date'

/**
 * A range, both ends included. An end left out, or `null`, is open. Days are written `2026-12-31`.
 */
export interface FilterRange<TValue extends number | string = number | string> {
  from?: TValue | null,
  to?: TValue | null
}

/**
 * The filters of a table: a value for each column's `id`, as in
 * `{ customer: 'finch', status: ['Due', 'Late'], amount: { from: 500 } }`. A row has to pass all of
 * them. The value is a text for `text`, a list for `options`, a `FilterRange` for `number` and
 * `date`, and anything for a filter drawn by a presenter. An empty one does not filter.
 */
export type FilterState = Readonly<Record<string, unknown>>

/**
 * A value to choose in an `options` filter, with its words when they are not the value itself.
 */
export type DataTableFilterOption =
  | string
  | {
    value: string | number | boolean,
    label: string | (() => string)
  }

/**
 * A column's filter, for more than its type says.
 */
export interface DataTableFilter<T> {
  /**
   * The control to draw. Left out, the `filter-<id>` presenter draws one.
   */
  type?: DataTableFilterType,
  /**
   * The values to choose from, or a function that fetches them each time the filter opens.
   */
  options?:
    | readonly DataTableFilterOption[]
    | (() => readonly DataTableFilterOption[] | Promise<readonly DataTableFilterOption[]>),
  /**
   * Whether an item passes, only when the table does the filtering. It is not asked about an empty
   * filter.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- its type depends on the column
  match?: (item: T, value: any) => boolean,
  /**
   * Writes the value on the filter's button, for one that the table cannot put into words.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- its type depends on the column
  format?: (value: any) => string
}

/**
 * The filter of a column with its type spelled out; `undefined` for a column that has none.
 */
export function readFilter<T>(column: DataTableColumn<T>): DataTableFilter<T> | undefined {
  return typeof column.filter === 'string' ? { type: column.filter } : column.filter
}

/**
 * Whether a filter's value lets everything through: nothing, blank text, no options, or a range
 * open at both ends.
 */
export function isEmptyFilter(value: unknown): boolean {
  if (typeof value === 'string') {
    return value.trim() === ''
  }
  else if (Array.isArray(value)) {
    return value.length === 0
  }
  else if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
    return Object.values(value).every(isEmptyValue)
  }
  return isEmptyValue(value)
}

/**
 * The filters that do something, without the empty ones.
 */
export function readFilters(filters: FilterState): FilterState {
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => !isEmptyFilter(value)))
}

/**
 * Text without case or accents, so `elan` finds `Élan`.
 */
function fold(text: unknown): string {
  return String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

/**
 * The day of a date, in the time zone it is shown in, as `2026-12-31`; a text is taken to start
 * with one.
 */
function readDay(value: unknown): string {
  if (!(value instanceof Date)) {
    return String(value).slice(0, 10)
  }
  const [year, month, day] = [value.getFullYear(), value.getMonth() + 1, value.getDate()]
  return [String(year).padStart(4, '0'), ...[month, day].map((part) => String(part).padStart(2, '0'))]
    .join('-')
}

/**
 * Whether a value is within a range, both ends included.
 */
function isWithin<TValue extends number | string>(
  value: TValue,
  { from, to }: FilterRange<TValue>
): boolean {
  return (isEmptyValue(from) || value >= from!) && (isEmptyValue(to) || value <= to!)
}

/**
 * Whether a cell's value passes a filter that is not empty. A missing value passes none.
 */
function passes(value: unknown, type: DataTableFilterType | undefined, filter: unknown): boolean {
  if (!type) {
    return true
  }
  else if (isEmptyValue(value)) {
    return false
  }
  switch (type) {
    case 'text':
      return fold(value).includes(fold(filter))
    case 'options':
      return (filter as readonly unknown[]).includes(value)
    case 'number':
      return isWithin(Number(value), filter as FilterRange<number>)
    case 'date':
      return isWithin(readDay(value), filter as FilterRange<string>)
  }
}

/**
 * The items that pass every filter. Unknown columns, and those without a filter, are ignored.
 */
export function filterItems<T>(
  items: readonly T[],
  filters: FilterState,
  columns: readonly DataTableColumn<T>[]
): readonly T[] {
  const active = readFilters(filters)
  const steps = columns.flatMap((column) => {
    const filter = readFilter(column)
    return filter && column.id in active ? [{ column, filter, value: active[column.id] }] : []
  })
  if (steps.length === 0) {
    return items
  }
  return items.filter((item) =>
    steps.every(({ column, filter, value }) =>
      filter.match ? filter.match(item, value) : passes(readColumn(item, column), filter.type, value)
    )
  )
}

/**
 * The items where every word of the search is in some column, as its value or as it is written.
 */
export function searchItems<T>(
  items: readonly T[],
  search: string,
  columns: readonly DataTableColumn<T>[],
  locale = 'en'
): readonly T[] {
  const words = fold(search).split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return items
  }
  const searched = columns.filter((column) => column.searchable !== false)
  return items.filter((item) => {
    const text = searched
      .map((column) => readColumn(item, column))
      .filter((value) => !isEmptyValue(value))
      .map((value) => fold(formatValue(value, locale)))
      .join('\n')
    return words.every((word) => text.includes(word))
  })
}

/**
 * An option with its words in the current language.
 */
export function readOption(option: DataTableFilterOption): {
  value: string | number | boolean,
  label: string
} {
  if (typeof option === 'string') {
    return { value: option, label: option }
  }
  const { value, label } = option
  return { value, label: typeof label === 'function' ? label() : label }
}

/**
 * Writes one end of a range: a number or a day, in the language given.
 */
function describeEnd(value: number | string, locale: string): string {
  if (typeof value === 'number') {
    return new Intl.NumberFormat(locale).format(value)
  }
  const [year, month, day] = value.split('-').map(Number)
  return formatValue(new Date(year!, month! - 1, day), locale)
}

/**
 * Writes what a filter lets through, short enough for its button. `options` are those fetched, if
 * they were; an option that is not known yet is written as its value.
 */
export function describeFilter<T>(
  column: DataTableColumn<T>,
  value: unknown,
  locale: string,
  options?: readonly DataTableFilterOption[]
): string {
  const filter = readFilter(column)
  if (filter?.format) {
    return filter.format(value)
  }
  else if (filter?.type === 'options') {
    const listed = options ?? (Array.isArray(filter.options) ? filter.options : [])
    const known = new Map(listed.map(readOption).map((option) => [option.value, option.label]))
    const labels = (value as (string | number | boolean)[]).map(
      (chosen) => known.get(chosen) ?? String(chosen)
    )
    return labels.length > 2 ? `${labels[0]} +${labels.length - 1}` : labels.join(', ')
  }
  else if (filter?.type === 'number' || filter?.type === 'date') {
    const { from, to } = value as FilterRange
    const [start, end] = [from, to].map((edge) =>
      isEmptyValue(edge) ? '' : describeEnd(edge!, locale)
    )
    if (start && end) {
      return start === end ? start : `${start} – ${end}`
    }
    return start ? `≥ ${start}` : `≤ ${end}`
  }
  // eslint-disable-next-line @typescript-eslint/no-base-to-string -- objects are taken by `JSON.stringify`
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}
