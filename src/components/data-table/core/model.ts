/**
 * Which end of a column comes first: the smallest value with `asc`, the largest with `desc`.
 */
export type SortDirection = 'asc' | 'desc';

/**
 * How a table is sorted: a direction for each column's `id`, or `null` for a column that does not
 * sort, as in `{ customer: 'asc', status: 'desc', due: null }`. The first column with a direction
 * matters most, and each later one settles the ties of those before it.
 *
 * JavaScript moves keys that are whole numbers to the front, so do not use one as a column's `id`.
 */
export type SortState = Readonly<Record<string, SortDirection | null | undefined>>;

/**
 * A column that sorts and its direction, as `readSort` lists them.
 */
export interface SortRule {
  /**
   * The `id` of the column to sort by.
   */
  column: string;
  direction: SortDirection;
}

/**
 * Who puts the rows in order: the table itself, or the backend that the sort is sent to.
 */
export type DataTableSortMode = 'client' | 'server';

/**
 * Reads a value from an item, as the name of one of its properties or a function of the item.
 */
export type DataTableAccessor<T, R> = (keyof T & string) | ((item: T) => R);

/**
 * How a column sorts, for more than `sortable: true` says.
 */
export interface DataTableSorting<T> {
  /**
   * The direction of the first click; `asc` when left out.
   */
  first?: SortDirection;
  /**
   * Compares two items in ascending order, only when the table does the sorting. Items with no
   * value in the column stay last and never reach it.
   */
  compare?: (a: T, b: T) => number;
}

/**
 * A column: its name, where its value comes from and whether people can sort by it.
 */
export interface DataTableColumn<T> {
  /**
   * Names the column in the sort and in the `cell-<id>` and `head-<id>` slots.
   */
  id: string;
  /**
   * The column's name. Pass a function, such as `() => t('invoice.amount')`, to follow a change of
   * language.
   */
  header: string | (() => string);
  /**
   * The value to show and sort by; the property called like the column when left out.
   */
  value?: DataTableAccessor<T, unknown>;
  /**
   * Aligns figures, and their heading, at the end of the column.
   */
  numeric?: boolean;
  /**
   * Marks the column whose cells name their row to screen readers.
   */
  rowHeader?: boolean;
  sortable?: boolean | DataTableSorting<T>;
}

/**
 * What a table asks for when it loads its rows.
 */
export interface DataTableQuery {
  /**
   * The direction of every sortable column, `null` for those that do not sort. The ones that do
   * come first, by importance. Empty when the table does the sorting.
   */
  sort: SortState;
}

/**
 * Fetches the rows for a query. Its `AbortSignal` fires when a newer request, or the end of the
 * table, makes this one obsolete. A `MessageError` thrown here is shown in its own words.
 */
export type DataTableLoad<T> = (
  query: DataTableQuery,
  context: { signal: AbortSignal },
) => Promise<readonly T[]>;

/**
 * Where loading stands: `idle` for a table that is given its rows.
 */
export type DataTableStatus = 'idle' | 'loading' | 'success' | 'error';

/**
 * What a cell's presenter receives.
 */
export interface DataTableCellScope<T> {
  item: T;
  /**
   * The column's value for the item. Its type depends on the column, so it is not checked.
   */
  value: any;
  column: DataTableColumn<T>;
  /**
   * The row's place in the table, from 0.
   */
  index: number;
}

/**
 * What a heading's presenter receives.
 */
export interface DataTableHeadScope<T> {
  column: DataTableColumn<T>;
  /**
   * The column's name, in the current language.
   */
  header: string;
  /**
   * The column's direction while the table is sorted by it.
   */
  direction: SortDirection | undefined;
}

/**
 * What a template ref to the table offers.
 */
export interface DataTableExposed {
  /**
   * Loads the rows again, for instance after a change on the backend.
   */
  reload: () => Promise<void>;
}

/**
 * Lists columns with their items' type spelled once: `defineColumns<Invoice>([...])`.
 */
export function defineColumns<T>(
  columns: readonly DataTableColumn<T>[],
): readonly DataTableColumn<T>[] {
  return columns;
}

/**
 * The value of a column for an item.
 */
export function readColumn<T>(item: T, column: DataTableColumn<T>): unknown {
  if (typeof column.value === 'function') {
    return column.value(item);
  }
  return (item as Record<string, unknown>)[column.value ?? column.id];
}

/**
 * The name of a column, in the current language when it is a function.
 */
export function readHeader<T>(column: DataTableColumn<T>): string {
  return typeof column.header === 'function' ? column.header() : column.header;
}

/**
 * Whether there is nothing to show for a value: no value, an empty text, or a number or a date
 * that is not one.
 */
export function isEmptyValue(value: unknown): boolean {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime());
  }
  return value === null || value === undefined || value === '' || Number.isNaN(value);
}
