/**
 * A table built from a list of columns, sorted in the browser or by a backend.
 *
 * @packageDocumentation
 */

export { default as DataTable } from './DataTable.vue';
export { type DataTableMessageCode, type DataTableMessages } from './core/messages';
export {
  type DataTableAccessor,
  type DataTableCellScope,
  type DataTableColumn,
  type DataTableExposed,
  type DataTableHeadScope,
  type DataTableLoad,
  type DataTableQuery,
  type DataTableSorting,
  type DataTableSortMode,
  type DataTableStatus,
  defineColumns,
  type SortDirection,
  type SortRule,
  type SortState,
} from './core/model';
export { completeSort, nextSort, readSort, sortItems } from './core/sort';
