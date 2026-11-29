import { useDebounceFn } from '@vueuse/core';
import { type MaybeRefOrGetter, type Ref, ref, shallowRef, toValue, watch } from 'vue';

import type { ComboboxSearch, ComboboxSearchStatus } from './Combobox';

/**
 * Settings of a remote search: the function to call, how long to wait after the last keystroke
 * and how many characters the query needs before a request goes out.
 */
interface ComboboxSearchOptions<T> {
  search: MaybeRefOrGetter<ComboboxSearch<T> | undefined>;
  query: Ref<string>;
  open: Ref<boolean>;
  debounce: MaybeRefOrGetter<number>;
  minQueryLength: MaybeRefOrGetter<number>;
}

/**
 * Runs a remote search while the list is open. Each keystroke marks the results as loading at
 * once and aborts the request in flight; the request for the latest query goes out after the
 * debounce, and only its answer is kept. Closing the list aborts and clears everything.
 */
export function useComboboxSearch<T>(options: ComboboxSearchOptions<T>) {
  const results = shallowRef<readonly T[]>([]);
  const status = ref<ComboboxSearchStatus>('idle');
  const error = shallowRef<unknown>();
  let controller: AbortController | undefined;

  /**
   * Whether `query` is long enough to send.
   */
  function isSearchable(query: string): boolean {
    return query.trim().length >= toValue(options.minQueryLength);
  }

  /**
   * Sends the request for `query` and keeps its answer unless a newer one superseded it.
   */
  async function run(query: string): Promise<void> {
    const search = toValue(options.search);
    if (!search || !options.open.value || !isSearchable(query)) {
      return;
    }

    controller?.abort();
    const own = new AbortController();
    controller = own;
    status.value = 'loading';
    error.value = undefined;

    try {
      const found = await search(query.trim(), { signal: own.signal });
      if (own.signal.aborted) {
        return;
      }
      results.value = found;
      status.value = 'success';
    } catch (reason) {
      if (own.signal.aborted) {
        return;
      }
      results.value = [];
      error.value = reason;
      status.value = 'error';
    }
  }

  const debouncedRun = useDebounceFn(run, () => toValue(options.debounce));

  /**
   * Aborts the request in flight, if any.
   */
  function abort(): void {
    controller?.abort();
    controller = undefined;
  }

  watch(options.query, (query) => {
    if (!toValue(options.search) || !options.open.value) {
      return;
    }

    abort();
    if (isSearchable(query)) {
      status.value = 'loading';
      void debouncedRun(query);
    } else {
      results.value = [];
      status.value = 'idle';
    }
  });

  watch(options.open, (open) => {
    abort();
    results.value = [];
    error.value = undefined;
    status.value = 'idle';
    if (open && isSearchable(options.query.value)) {
      void run(options.query.value);
    }
  });

  /**
   * Sends the current query again, for instance after an error.
   */
  function retry(): void {
    void run(options.query.value);
  }

  return { results, status, error, retry };
}
