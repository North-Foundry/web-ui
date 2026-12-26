import type { DataTableFilter, DataTableFilterType, FilterState } from './filter'

/**
 * Which end of a column comes first: the smallest value with `asc`, the largest with `desc`.
 */
export type SortDirection = 'asc' | 'desc'

/**
 * How a table is sorted: a direction for each column's `id`, or `null` for a column that does not
 * sort, as in `{ customer: 'asc', status: 'desc', due: null }`. The first column with a direction
 * matters most, and each later one settles the ties of those before it.
 *
 * JavaScript moves keys that are whole numbers to the front, so do not use one as a column's `id`.
 */
export type SortState = Readonly<Record<string, SortDirection | null | undefined>>

/**
 * A column that sorts and its direction, as `readSort` lists them.
 */
export interface SortRule {
  /**
   * The `id` of the column to sort by.
   */
  column: string,
  direction: SortDirection
}

/**
 * The page to show and how many rows a page has.
 */
export interface PageState {
  /**
   * The page, from 1.
   */
  number: number,
  size: number
}

/**
 * Who filters and sorts the rows and cuts them into pages: the table itself, or the backend that the
 * filters, the sort and the page are sent to. It is one choice, since a page can only be cut from
 * rows already filtered and sorted.
 */
export type DataTableMode = 'client' | 'server'

/**
 * Reads a value from an item, as the name of one of its properties or a function of the item.
 */
export type DataTableAccessor<T, R> = (keyof T & string) | ((item: T) => R)

/**
 * How a column sorts, for more than `sortable: true` says.
 */
export interface DataTableSorting<T> {
  /**
   * The direction of the first click; `asc` when left out.
   */
  first?: SortDirection,
  /**
   * Compares two items in ascending order, only when the table does the sorting. Items with no
   * value in the column stay last and never reach it.
   */
  compare?: (a: T, b: T) => number
}

/**
 * A column's place in a compact table: in the row, under it once opened, or nowhere.
 */
export type DataTableCompact = 'visible' | 'details' | 'hidden'

/**
 * A column: its name, where its value comes from and whether people can sort by it.
 */
export interface DataTableColumn<T> {
  /**
   * Names the column in the sort and in the `cell-<id>` and `head-<id>` slots.
   */
  id: string,
  /**
   * The column's name. Pass a function, such as `() => t('invoice.amount')`, to follow a change of
   * language.
   */
  header: string | (() => string),
  /**
   * The value to show and sort by; the property called like the column when left out.
   */
  value?: DataTableAccessor<T, unknown>,
  /**
   * Aligns figures, and their heading, at the end of the column.
   */
  numeric?: boolean,
  /**
   * Marks the column whose cells name their row to screen readers.
   */
  rowHeader?: boolean,
  sortable?: boolean | DataTableSorting<T>,
  /**
   * Lets people filter by the column.
   */
  filter?: DataTableFilterType | DataTableFilter<T>,
  /**
   * Whether the search looks into the column, which it does unless this is `false`. Only counts when
   * the table does the filtering.
   */
  searchable?: boolean,
  /**
   * Where the column goes while the table is compact. Left out, the `rowHeader` column is `visible`
   * and the others are in the `details`.
   */
  compact?: DataTableCompact
}

/**
 * What a table asks for when it loads its rows.
 */
export interface DataTableQuery {
  /**
   * The direction of every sortable column, `null` for those that do not sort. The ones that do
   * come first, by importance. Empty when the table does the sorting.
   */
  sort: SortState,
  /**
   * The filters that a row has to pass, without the empty ones. Empty when the table does the
   * filtering.
   */
  filters: FilterState,
  /**
   * The text searched for, without the spaces around it. Empty when there is none, or when the table
   * does the filtering.
   */
  search: string,
  /**
   * The page to answer with. Left out when the table has no pages, or cuts them itself.
   */
  page?: PageState
}

/**
 * The rows that answer a query. A page of them comes with the `total` of all pages, or with
 * `hasNext` where counting costs too much.
 */
export type DataTableAnswer<T> =
  | readonly T[]
  | { items: readonly T[], total: number }
  | { items: readonly T[], hasNext: boolean }

/**
 * Fetches the rows for a query. Its `AbortSignal` fires when a newer request, or the end of the
 * table, makes this one obsolete. A `MessageError` thrown here is shown in its own words.
 */
export type DataTableLoad<T> = (
  query: DataTableQuery,
  context: { signal: AbortSignal }
) => Promise<DataTableAnswer<T>>

/**
 * Where loading stands: `idle` for a table that is given its rows.
 */
export type DataTableStatus = 'idle' | 'loading' | 'success' | 'error'

/**
 * What a cell's presenter receives.
 */
export interface DataTableCellScope<T> {
  item: T,
  /**
   * The column's value for the item. Its type depends on the column, so it is not checked.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- its type depends on the column
  value: any,
  column: DataTableColumn<T>,
  /**
   * The row's place among those shown, from 0.
   */
  index: number
}

/**
 * What a heading's presenter receives.
 */
export interface DataTableHeadScope<T> {
  column: DataTableColumn<T>,
  /**
   * The column's name, in the current language.
   */
  header: string,
  /**
   * The column's direction while the table is sorted by it.
   */
  direction: SortDirection | undefined
}

/**
 * Where the filters of a table are: behind one button above it, or behind an icon in each heading.
 */
export type DataTableFilterDisplay = 'menu' | 'heading'

/**
 * What the presenter of a column's filter receives.
 */
export interface DataTableFilterScope<T> {
  column: DataTableColumn<T>,
  header: string,
  /**
   * The filter's value. Its type depends on the column, so it is not checked.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- its type depends on the column
  value: any,
  /**
   * Filters by another value, or by none with `undefined`.
   */
  setValue: (value: unknown) => void
}

/**
 * What the presenter of an empty table receives.
 */
export interface DataTableEmptyScope {
  /**
   * Whether filters are what left no rows.
   */
  filtered: boolean,
  clearFilters: () => void
}

/**
 * What the presenter of the pages receives.
 */
export interface DataTablePaginationScope {
  /**
   * The page asked for. Its rows may still be on their way; `busy` tells.
   */
  page: PageState,
  /**
   * How many pages there are; `undefined` when the backend does not count the rows.
   */
  pageCount: number | undefined,
  total: number | undefined,
  hasNext: boolean,
  busy: boolean,
  /**
   * Goes to a page, from 1.
   */
  setPage: (number: number) => void,
  /**
   * Changes how many rows a page has, staying on the first row now shown.
   */
  setSize: (size: number) => void
}

/**
 * What the presenter of an opened row's details receives.
 */
export interface DataTableDetailsScope<T> {
  item: T,
  /**
   * The columns that are not in the row, for a presenter that lists some of them.
   */
  columns: readonly DataTableColumn<T>[],
  index: number
}

/**
 * What the presenter of the foot receives.
 */
export interface DataTableFooterScope<T> {
  /**
   * The rows shown, so only those of the page.
   */
  items: readonly T[],
  /**
   * Whether the table is compact.
   */
  compact: boolean,
  /**
   * How many cells a row has now, for a foot that spans them.
   */
  span: number
}

/**
 * The controls of a table: what a template ref offers, and what an action gets as `table`.
 */
export interface DataTableExposed {
  /**
   * Loads the rows again, for instance after a change on the backend, and waits for them. Only for
   * a table with `load`: whoever passes `items` changes them instead.
   */
  refresh: () => Promise<void>,
  /**
   * Selects nothing, on any page.
   */
  clearSelection: () => void,
  /**
   * Whether the table is loading or an action is at work. Set it to `true` around work of your own:
   * the rows dim and no action starts until it is `false` again.
   */
  busy: boolean
}

/**
 * Lists columns with their items' type spelled once: `defineColumns<Invoice>([...])`.
 */
export function defineColumns<T>(
  columns: readonly DataTableColumn<T>[]
): readonly DataTableColumn<T>[] {
  return columns
}

/**
 * The value of a column for an item.
 */
export function readColumn<T>(item: T, column: DataTableColumn<T>): unknown {
  if (typeof column.value === 'function') {
    return column.value(item)
  }
  return (item as Record<string, unknown>)[column.value ?? column.id]
}

/**
 * The name of a column, in the current language when it is a function.
 */
export function readHeader<T>(column: DataTableColumn<T>): string {
  return typeof column.header === 'function' ? column.header() : column.header
}

/**
 * Whether there is nothing to show for a value: no value, an empty text, or a number or a date
 * that is not one.
 */
export function isEmptyValue(value: unknown): boolean {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
  }
  return value === null || value === undefined || value === '' || Number.isNaN(value)
}
