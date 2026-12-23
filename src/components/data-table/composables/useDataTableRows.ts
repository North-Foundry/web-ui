import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue';

import { filterItems, type FilterState, readFilters, searchItems } from '../core/filter';
import type {
  DataTableColumn,
  DataTableLoad,
  DataTableMode,
  DataTableStatus,
  PageState,
  SortState,
} from '../core/model';
import { countPages, type PageFacts, readAnswer, readPage } from '../core/page';
import { completeSort, readSort, sortItems } from '../core/sort';

/**
 * Where the rows come from and who filters, sorts and pages them, read again at every use.
 */
interface DataTableRowsOptions<T> {
  items: () => readonly T[] | undefined;
  load: () => DataTableLoad<T> | undefined;
  columns: () => readonly DataTableColumn<T>[];
  sort: () => SortState;
  filters: () => FilterState;
  search: () => string;
  /**
   * The page asked for; `undefined` for a table without pages.
   */
  page: () => PageState | undefined;
  /**
   * The rows on all pages, when the host fetches `items` a page at a time.
   */
  total: () => number | undefined;
  mode: () => DataTableMode;
  locale: () => string | undefined;
}

/**
 * The last answer to a load, with the page it was given for.
 */
interface Answer<T> extends PageFacts {
  items: readonly T[];
  page: PageState | undefined;
}

/**
 * The rows to show, given or loaded, filtered, in the order of the sort and cut to the page.
 * Loaded rows are asked for again when that is the backend's job and what it is asked changes;
 * changes made together make one request. The request in flight is then aborted and its answer
 * ignored. The rows of the last answer stay until the next one arrives.
 *
 * The first load is left to the caller, so it runs in the browser and not on a server.
 */
export function useDataTableRows<T>(options: DataTableRowsOptions<T>) {
  const answer = shallowRef<Answer<T>>();
  const status = ref<DataTableStatus>(options.load() ? 'loading' : 'idle');
  const error = shallowRef<unknown>();
  let controller: AbortController | undefined;

  const page = computed(() => {
    const asked = options.page();
    return asked && readPage(asked);
  });

  /**
   * Every row the table has, filtered and sorted when that is its job.
   */
  const sorted = computed(() => {
    const items = options.load() ? (answer.value?.items ?? []) : (options.items() ?? []);
    if (options.mode() === 'server') {
      return items;
    }
    const columns = options.columns();
    const found = filterItems(items, options.filters(), columns);
    const matched = searchItems(found, options.search(), columns, options.locale());
    return sortItems(matched, options.sort(), columns, options.locale());
  });

  const total = computed(() => {
    if (options.mode() === 'client') {
      return sorted.value.length;
    }
    return options.load() ? answer.value?.total : options.total();
  });

  const pageCount = computed(() =>
    page.value && total.value !== undefined ? countPages(total.value, page.value.size) : undefined,
  );

  /**
   * The page that the rows belong to: while the next one is on its way, still the last answered.
   */
  const shownPage = computed(() => {
    if (!page.value || options.mode() === 'client') {
      const last = pageCount.value ?? 1;
      return page.value && { ...page.value, number: Math.min(page.value.number, last) };
    }
    return options.load() ? answer.value?.page : page.value;
  });

  const rows = computed(() => {
    if (!shownPage.value || options.mode() === 'server') {
      return sorted.value;
    }
    const { number, size } = shownPage.value;
    return sorted.value.slice((number - 1) * size, number * size);
  });

  const hasNext = computed(() => {
    if (!page.value) {
      return false;
    } else if (pageCount.value !== undefined) {
      return page.value.number < pageCount.value;
    } else if (options.load()) {
      return status.value === 'success' && !!answer.value?.hasNext;
    }
    return rows.value.length >= page.value.size;
  });

  /**
   * Asks for the rows and keeps the answer unless a newer request superseded it.
   */
  async function refresh(): Promise<void> {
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

    const isServer = options.mode() === 'server';
    const asked = isServer ? page.value : undefined;
    try {
      const sort = isServer ? completeSort(options.sort(), options.columns()) : {};
      const filters = isServer ? readFilters(options.filters()) : {};
      const search = isServer ? options.search().trim() : '';
      const found = await load(
        { sort, filters, search, page: asked && { ...asked } },
        { signal: own.signal },
      );
      if (own.signal.aborted) {
        return;
      }
      answer.value = { ...readAnswer(found, asked), page: asked };
      status.value = 'success';
    } catch (reason) {
      if (own.signal.aborted) {
        return;
      }
      /**
       * The number of rows outlives the error, so there is still a way to the other pages.
       */
      answer.value = answer.value && { ...answer.value, items: [] };
      error.value = reason;
      status.value = 'error';
    }
  }

  /**
   * Compares what a request would carry, so a parent that passes an equal sort, filter or page
   * again, or only adds an empty one, asks for nothing.
   */
  watch(
    () =>
      options.mode() === 'server'
        ? JSON.stringify([
            readSort(options.sort()),
            readFilters(options.filters()),
            options.search().trim(),
            page.value,
          ])
        : '',
    () => {
      if (options.load()) {
        void refresh();
      }
    },
  );

  onScopeDispose(() => controller?.abort());

  return { rows, status, error, refresh, page, shownPage, pageCount, total, hasNext };
}
