/**
 * Whether all, some or none of a set of rows are selected, as a tri-state checkbox takes it.
 */
export type SelectionState = boolean | 'indeterminate';

/**
 * Selects some keys, or takes them out, leaving the others as they are and in their order.
 */
export function changeSelection(
  selected: readonly PropertyKey[],
  keys: readonly PropertyKey[],
  isSelected: boolean,
): readonly PropertyKey[] {
  if (isSelected) {
    return [...new Set([...selected, ...keys])];
  }
  const removed = new Set(keys);
  return selected.filter((key) => !removed.has(key));
}

/**
 * The keys from one to another, both included, whichever comes first; only the last one when the
 * first is not in the list.
 */
export function keysBetween(
  keys: readonly PropertyKey[],
  from: PropertyKey | undefined,
  to: PropertyKey,
): readonly PropertyKey[] {
  const start = from === undefined ? -1 : keys.indexOf(from);
  const end = keys.indexOf(to);
  if (start === -1 || end === -1) {
    return [to];
  }
  return keys.slice(Math.min(start, end), Math.max(start, end) + 1);
}

/**
 * How much of a list of keys is selected.
 */
export function readSelection(
  selected: ReadonlySet<PropertyKey>,
  keys: readonly PropertyKey[],
): SelectionState {
  const count = keys.filter((key) => selected.has(key)).length;
  if (count === 0) {
    return false;
  }
  return count === keys.length || 'indeterminate';
}
