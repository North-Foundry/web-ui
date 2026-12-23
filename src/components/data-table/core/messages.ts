/**
 * Every message of the table, by code, with the parameters its sentence can use. The table holds
 * no sentence of its own: the translator writes them.
 */
export interface DataTableMessages {
  /**
   * Names the indicator shown while the first rows are on their way.
   */
  'dataTable.loading': Record<never, never>;
  /**
   * Stands in place of the rows when there are none.
   */
  'dataTable.empty': Record<never, never>;
  /**
   * Says that loading failed, unless the error brings its own code.
   */
  'dataTable.error': Record<never, never>;
  /**
   * The button that loads again after an error.
   */
  'dataTable.retry': Record<never, never>;
  /**
   * Read in place of the dash that stands for a missing value.
   */
  'dataTable.noValue': Record<never, never>;
  /**
   * Announced after a sort. `columns` lists the two messages below, one for each column.
   */
  'dataTable.sorted': { columns: string };
  /**
   * One column of that list, from the smallest value.
   */
  'dataTable.sortedAscending': { column: string };
  /**
   * One column of that list, from the largest value.
   */
  'dataTable.sortedDescending': { column: string };
  /**
   * Announced when the last sort is taken away.
   */
  'dataTable.unsorted': Record<never, never>;
  /**
   * Read on a heading, when several columns sort, with its place among them.
   */
  'dataTable.positionAscending': { position: number };
  /**
   * The same, for a heading sorted from the largest value.
   */
  'dataTable.positionDescending': { position: number };
  /**
   * Describes how to sort by several columns.
   */
  'dataTable.multiSortHint': Record<never, never>;
  /**
   * The rows shown, out of all; also announced after a change of page.
   */
  'dataTable.pageRange': { from: number; to: number; total: number };
  /**
   * The same, when nobody counted the rows.
   */
  'dataTable.pageRangeOpen': { from: number; to: number };
  /**
   * Names the choice of how many rows a page has.
   */
  'dataTable.pageSize': Record<never, never>;
  /**
   * Heads the column of buttons that open the rows of a compact table.
   */
  'dataTable.details': Record<never, never>;
  /**
   * Names one of those buttons after its row.
   */
  'dataTable.detailsOf': { row: string };
  /**
   * The button that lists the columns to sort by in a compact table.
   */
  'dataTable.sort': Record<never, never>;
  /**
   * Names the checkbox that selects a row.
   */
  'dataTable.selectRow': { row: string };
  /**
   * Names the checkbox that selects every row of the page.
   */
  'dataTable.selectPage': Record<never, never>;
  /**
   * How many rows are selected, on all pages; also announced when it changes.
   */
  'dataTable.selected': { count: number };
  /**
   * Announced when the last row is taken out of the selection.
   */
  'dataTable.unselected': Record<never, never>;
  /**
   * The button that selects nothing.
   */
  'dataTable.clearSelection': Record<never, never>;
  /**
   * Names the group of buttons that act on the selected rows.
   */
  'dataTable.bulkActions': Record<never, never>;
  /**
   * Says that an action failed, unless its error brings its own code.
   */
  'dataTable.bulkError': Record<never, never>;
  /**
   * Names the line above the table with the filters and the search.
   */
  'dataTable.filters': Record<never, never>;
  /**
   * Names the panel of a column's filter, and its control.
   */
  'dataTable.filterColumn': { column: string };
  /**
   * Names the search field, and shows in it while it is empty.
   */
  'dataTable.search': Record<never, never>;
  /**
   * The button that empties the search field.
   */
  'dataTable.clearSearch': Record<never, never>;
  /**
   * The button that opens every filter of a compact table.
   */
  'dataTable.filter': Record<never, never>;
  /**
   * The start of a range.
   */
  'dataTable.filterFrom': Record<never, never>;
  /**
   * The end of a range.
   */
  'dataTable.filterTo': Record<never, never>;
  /**
   * Stands in an end of a range that is open.
   */
  'dataTable.filterAny': Record<never, never>;
  /**
   * The button of the calendar that goes to today.
   */
  'dataTable.today': Record<never, never>;
  /**
   * The button that takes a column's filter away.
   */
  'dataTable.clearFilter': Record<never, never>;
  /**
   * The button that takes every filter away.
   */
  'dataTable.clearFilters': Record<never, never>;
  /**
   * Stands in place of the rows when the filters let none through; also announced.
   */
  'dataTable.noMatches': Record<never, never>;
  /**
   * Announced after a filter, with how many rows pass, on all pages.
   */
  'dataTable.filtered': { count: number };
}

/**
 * The code of a message. A catalog typed `Record<DataTableMessageCode, string>` cannot miss one.
 */
export type DataTableMessageCode = keyof DataTableMessages;
