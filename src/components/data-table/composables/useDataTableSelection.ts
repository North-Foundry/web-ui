import { computed, type Ref } from 'vue';

import { changeSelection, keysBetween, readSelection } from '../core/selection';

/**
 * The selection of a table and the rows it can change, read again at every use.
 */
interface DataTableSelectionOptions {
  selected: Ref<readonly PropertyKey[]>;
  /**
   * The keys of the rows shown that can be selected, in their order.
   */
  keys: () => readonly PropertyKey[];
}

/**
 * Selects the rows of a table, one at a time, a run of them or the whole page. Rows on other pages
 * keep their place in the selection.
 */
export function useDataTableSelection({ selected, keys }: DataTableSelectionOptions) {
  const chosen = computed(() => new Set(selected.value));

  /**
   * How much of the page is selected.
   */
  const pageState = computed(() => readSelection(chosen.value, keys()));

  /**
   * The row a run starts from: the last one changed on its own.
   */
  let anchor: PropertyKey | undefined;

  /**
   * Whether a row is selected.
   */
  function isSelected(key: PropertyKey): boolean {
    return chosen.value.has(key);
  }

  /**
   * Selects a row or takes it out, and with `isRun` does the same to those since the last one.
   */
  function toggle(key: PropertyKey, isRun: boolean): void {
    const changed = isRun ? keysBetween(keys(), anchor, key) : [key];
    selected.value = changeSelection(selected.value, changed, !isSelected(key));
    anchor = key;
  }

  /**
   * Selects the whole page, or takes it out when it is selected already.
   */
  function togglePage(): void {
    selected.value = changeSelection(selected.value, keys(), pageState.value !== true);
    anchor = undefined;
  }

  /**
   * Selects nothing, on any page.
   */
  function clear(): void {
    selected.value = [];
    anchor = undefined;
  }

  return { pageState, isSelected, toggle, togglePage, clear };
}
