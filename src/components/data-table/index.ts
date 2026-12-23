/**
 * A table built from a list of columns, filtered, sorted and paged in the browser or by a
 * backend, with actions on the rows selected.
 *
 * @packageDocumentation
 */

export { default as DataTable } from './DataTable.vue';
export { default as DataTableBulkButton } from './DataTableBulkButton.vue';
export {
  type DataTableBulkAction,
  type DataTableBulkBarScope,
  type DataTableBulkContext,
  type DataTableBulkScope,
  defineBulkAction,
} from './core/bulk';
export { type DataTableMessageCode, type DataTableMessages } from './core/messages';
export {
  type DataTableFilter,
  type DataTableFilterOption,
  type DataTableFilterType,
  filterItems,
  type FilterRange,
  type FilterState,
  readFilters,
  searchItems,
} from './core/filter';
export {
  type DataTableAccessor,
  type DataTableAnswer,
  type DataTableCellScope,
  type DataTableColumn,
  type DataTableCompact,
  type DataTableDetailsScope,
  type DataTableEmptyScope,
  type DataTableExposed,
  type DataTableFilterDisplay,
  type DataTableFilterScope,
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
