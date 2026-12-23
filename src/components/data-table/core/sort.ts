import {
  type DataTableColumn,
  isEmptyValue,
  readColumn,
  type SortDirection,
  type SortRule,
  type SortState,
} from './model';

/**
 * How a click changes the sort.
 */
interface SortStep {
  /**
   * Keeps the other columns' directions, so this one only settles their ties.
   */
  additive?: boolean;
  /**
   * Never leaves the table without a sort.
   */
  required?: boolean;
}

/**
 * The direction a column takes on the first click.
 */
function firstDirection<T>(column: DataTableColumn<T>): SortDirection {
  const { sortable } = column;
  return (typeof sortable === 'object' && sortable.first) || 'asc';
}

/**
 * Lists the columns that sort, the most important first, for code that needs their order spelled
 * out, such as a backend that does not keep the order of keys.
 */
export function readSort(sort: SortState): SortRule[] {
  return Object.entries(sort).flatMap(([column, direction]) =>
    direction ? [{ column, direction }] : [],
  );
}

/**
 * Turns a list of rules back into a sort, in the same order.
 */
function writeSort(rules: readonly SortRule[]): SortState {
  return Object.fromEntries(rules.map(({ column, direction }) => [column, direction]));
}

/**
 * The same sort with every sortable column in it: those that sort first, then the others as
 * `null`.
 */
export function completeSort<T>(
  sort: SortState,
  columns: readonly DataTableColumn<T>[],
): SortState {
  const active = writeSort(readSort(sort));
  const idle = columns.filter(({ id, sortable }) => sortable && !active[id]);
  return { ...active, ...Object.fromEntries(idle.map(({ id }) => [id, null])) };
}

/**
 * The sort after a click on a column: its first direction, then the other one, then none. A
 * column that changes direction keeps its place, and one that starts to sort goes last.
 */
export function nextSort<T>(
  sort: SortState,
  column: DataTableColumn<T>,
  { additive = false, required = false }: SortStep = {},
): SortState {
  const rules = readSort(sort);
  const first = firstDirection(column);
  const current = rules.find((rule) => rule.column === column.id);
  const others = additive ? rules.filter((rule) => rule.column !== column.id) : [];

  if (!current) {
    return writeSort([...others, { column: column.id, direction: first }]);
  }

  const isLast = current.direction !== first;
  if (isLast && !(required && others.length === 0)) {
    return writeSort(others);
  }

  const direction = current.direction === 'asc' ? 'desc' : 'asc';
  const next = { column: column.id, direction } as const;
  return writeSort(
    additive ? rules.map((rule) => (rule.column === column.id ? next : rule)) : [next],
  );
}

/**
 * Compares two values in ascending order: dates and figures by size, the rest as text.
 */
function compareValues(a: unknown, b: unknown, collator: Intl.Collator): number {
  const [left, right] = [a, b].map((value) => (value instanceof Date ? value.getTime() : value));
  const comparable = ['number', 'bigint', 'boolean'];
  if (comparable.includes(typeof left) && comparable.includes(typeof right)) {
    return Number(left! > right!) - Number(left! < right!);
  }
  return collator.compare(String(left), String(right));
}

/**
 * Puts items in the order of the sort, in a new list. Items with no value in a column come last
 * in both directions, and ties keep the order they had. Unknown columns are ignored.
 */
export function sortItems<T>(
  items: readonly T[],
  sort: SortState,
  columns: readonly DataTableColumn<T>[],
  locale?: string,
): readonly T[] {
  const steps = readSort(sort).flatMap((rule) => {
    const column = columns.find((candidate) => candidate.id === rule.column);
    return column ? [{ column, sign: rule.direction === 'asc' ? 1 : -1 }] : [];
  });
  if (steps.length === 0) {
    return items;
  }

  const collator = new Intl.Collator(locale, { numeric: true });
  const rows = items.map((item) => ({
    item,
    values: steps.map(({ column }) => readColumn(item, column)),
  }));

  rows.sort((a, b) => {
    for (const [index, { column, sign }] of steps.entries()) {
      const left = a.values[index];
      const right = b.values[index];
      const gaps = Number(isEmptyValue(left)) - Number(isEmptyValue(right));
      if (gaps !== 0) {
        return gaps;
      } else if (isEmptyValue(left)) {
        continue;
      }

      const compare = typeof column.sortable === 'object' ? column.sortable.compare : undefined;
      const order = compare ? compare(a.item, b.item) : compareValues(left, right, collator);
      if (order !== 0) {
        return order * sign;
      }
    }
    return 0;
  });
  return rows.map(({ item }) => item);
}
