import type { DataTableColumn, DataTableCompact } from './model';

/**
 * The columns of a compact table, by where they go.
 */
export interface CompactColumns<T> {
  /**
   * Those that stay in the row.
   */
  visible: readonly DataTableColumn<T>[];
  /**
   * Those listed under the row once it is opened.
   */
  details: readonly DataTableColumn<T>[];
}

/**
 * Where a column goes when it does not say: the one that names the row stays, the others wait in
 * the details.
 */
function placeOf<T>(column: DataTableColumn<T>): DataTableCompact {
  return column.compact ?? (column.rowHeader ? 'visible' : 'details');
}

/**
 * Splits the columns of a compact table. When none asks to stay visible the first of the details
 * does, since a row must show something.
 */
export function splitColumns<T>(columns: readonly DataTableColumn<T>[]): CompactColumns<T> {
  const visible = columns.filter((column) => placeOf(column) === 'visible');
  const details = columns.filter((column) => placeOf(column) === 'details');
  if (visible.length === 0) {
    return { visible: details.slice(0, 1), details: details.slice(1) };
  }
  return { visible, details };
}
