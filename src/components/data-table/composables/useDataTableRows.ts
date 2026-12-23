import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue';

import type {
  DataTableColumn,
  DataTableLoad,
  DataTableSortMode,
  DataTableStatus,
  SortState,
} from '../core/model';
import { completeSort, readSort, sortItems } from '../core/sort';

/**
 * Where the rows come from and how they are sorted, read again at every use.
 */
interface DataTableRowsOptions<T> {
  items: () => readonly T[] | undefined;
  load: () => DataTableLoad<T> | undefined;
  columns: () => readonly DataTableColumn<T>[];
  sort: () => SortState;
  mode: () => DataTableSortMode;
  locale: () => string | undefined;
}

/**
 * The rows to show, given or loaded, in the order of the sort. Loaded rows are asked for again
 * when the backend does the sorting and the sort changes; the request in flight is then aborted
 * and its answer ignored. The rows of the last answer stay until the next one arrives.
 *
 * The first load is left to the caller, so it runs in the browser and not on a server.
 */
export function useDataTableRows<T>(options: DataTableRowsOptions<T>) {
  const loaded = shallowRef<readonly T[]>([]);
  const status = ref<DataTableStatus>(options.load() ? 'loading' : 'idle');
  const error = shallowRef<unknown>();
  let controller: AbortController | undefined;

  const rows = computed(() => {
    const items = options.load() ? loaded.value : (options.items() ?? []);
    if (options.mode() === 'server') {
      return items;
    }
    return sortItems(items, options.sort(), options.columns(), options.locale());
  });

  /**
   * Asks for the rows and keeps the answer unless a newer request superseded it.
   */
  async function reload(): Promise<void> {
    const load = options.load();
    controller?.abort();
    if (!load) {
      status.value = 'idle';
      return;
    }

    const own = new AbortController();
    controller = own;
    status.value = 'loading';
    error.value = undefined;

    try {
      const sort = options.mode() === 'server' ? completeSort(options.sort(), options.columns()) : {};
      const found = await load({ sort }, { signal: own.signal });
      if (own.signal.aborted) {
        return;
      }
      loaded.value = found;
      status.value = 'success';
    } catch (reason) {
      if (own.signal.aborted) {
        return;
      }
      loaded.value = [];
      error.value = reason;
      status.value = 'error';
    }
  }

  /**
   * Compares the columns that sort, so a parent that passes an equal sort again, or only adds a
   * `null`, asks for nothing.
   */
  watch(
    () =>
      options.mode() === 'server' ? JSON.stringify(readSort(options.sort())) : '',
    () => {
      if (options.load()) {
        void reload();
      }
    },
  );

  onScopeDispose(() => controller?.abort());

  return { rows, status, error, reload };
}
