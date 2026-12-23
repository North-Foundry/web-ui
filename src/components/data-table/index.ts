/**
 * A table built from a list of columns, sorted and paged in the browser or by a backend.
 *
 * @packageDocumentation
 */

export { default as DataTable } from './DataTable.vue';
export { type DataTableMessageCode, type DataTableMessages } from './core/messages';
export {
  type DataTableAccessor,
  type DataTableAnswer,
  type DataTableCellScope,
  type DataTableColumn,
  type DataTableCompact,
  type DataTableDetailsScope,
  type DataTableExposed,
  type DataTableFooterScope,
  type DataTableHeadScope,
  type DataTableLoad,
  type DataTableMode,
  type DataTablePaginationScope,
  type DataTableQuery,
  type DataTableSorting,
  type DataTableStatus,
  defineColumns,
  type PageState,
  type SortDirection,
  type SortRule,
  type SortState,
} from './core/model';
export { type CompactColumns, splitColumns } from './core/compact';
export { resizePage } from './core/page';
export { completeSort, nextSort, readSort, sortItems } from './core/sort';
