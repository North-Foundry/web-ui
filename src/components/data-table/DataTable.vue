<script setup lang="ts" generic="T">
/**
 * A table built from a list of columns, whose headings sort it. Give it its rows with `items`, or
 * a `load` function that fetches them; either way the sorting and the paging are done here
 * or, with `mode="server"`, by the backend that receives them.
 *
 * Presenters are named slots: `cell-<id>` draws the cells of a column and `head-<id>` its heading.
 * Classes and other attributes go to the table.
 *
 * The table has no words of its own: it hands message codes to `translate`, or to the translator
 * given once with `provideUiI18n`.
 */
import { ArrowDownWideNarrow, ArrowUpDown, ArrowUpNarrowWide, ChevronDown } from '@lucide/vue';
import { SelectTrigger } from 'reka-ui';
import { computed, type HTMLAttributes, onMounted, ref, shallowRef, useId, useTemplateRef, watch } from 'vue';

import { MessageError, type Translate, useUiI18n } from '../../lib/i18n';
import { Button } from '../button';
import { Pagination } from '../pagination';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel } from '../select';
import { Spinner } from '../spinner';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHeader,
} from '../table';
import { useDataTableRows } from './composables/useDataTableRows';
import type { DataTableMessageCode, DataTableMessages } from './core/messages';
import {
  type DataTableAccessor,
  type DataTableCellScope,
  type DataTableColumn,
  type DataTableExposed,
  type DataTableHeadScope,
  type DataTableLoad,
  type DataTableMode,
  type DataTablePaginationScope,
  isEmptyValue,
  type PageState,
  readColumn,
  readHeader,
  type SortDirection,
  type SortState,
} from './core/model';
import { resizePage } from './core/page';
import { completeSort, nextSort, readSort } from './core/sort';
import {
  dataTablePageSizeListClasses,
  dataTableRangeClasses,
  dataTablePaginationClasses,
  dataTableSortActiveClasses,
  dataTableSortClasses,
  dataTableSortIdleClasses,
  dataTableSortPositionClasses,
} from './DataTable';

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  columns: readonly DataTableColumn<T>[];
  /**
   * The rows. Ignored when there is a `load`.
   */
  items?: readonly T[];
  /**
   * Fetches the rows; called on mount, on `reload()` and, in `server` mode, whenever the
   * sort or the page changes.
   */
  load?: DataTableLoad<T>;
  /**
   * What tells one item from another.
   */
  itemKey: DataTableAccessor<T, PropertyKey>;
  /**
   * Who sorts and cuts the pages; `client` for `items` and `server` for `load` when left out.
   */
  mode?: DataTableMode;
  /**
   * How many rows there are on all pages, for a host that fetches `items` a page at a time.
   */
  total?: number;
  /**
   * The page sizes to choose from; no choice when left out.
   */
  pageSizes?: readonly number[];
  /**
   * Lets Shift add a column to the sort instead of replacing it.
   */
  multiSort?: boolean;
  /**
   * Leaves no way back to an unsorted table once it is sorted.
   */
  requiredSort?: boolean;
  /**
   * Marks the table as busy while the host fetches `items` itself.
   */
  loading?: boolean;
  caption?: string;
  /**
   * The language that text is sorted, and dates are written, in; the provided one when left out.
   */
  locale?: string;
  /**
   * Writes the table's messages from their codes; the provided translator when left out.
   */
  translate?: Translate;
  class?: HTMLAttributes['class'];
}>();

/**
 * A direction for each column, by `id`. A click gives back every sortable column, with `null` for
 * those that do not sort.
 */
const sort = defineModel<SortState>('sort', { default: () => ({}) });

/**
 * The page to show. Without it the table has no pages and shows every row.
 */
const page = defineModel<PageState>('page');

const slots = defineSlots<{
  /**
   * Presenter of a column's cells.
   */
  [name: `cell-${string}`]: ((scope: DataTableCellScope<T>) => unknown) | undefined;
  /**
   * Presenter of a column's heading, inside its button when the column sorts.
   */
  [name: `head-${string}`]: ((scope: DataTableHeadScope<T>) => unknown) | undefined;
  /**
   * Rows of the foot, such as totals. `items` holds the rows shown, so only those of the page.
   */
  footer?: (scope: { items: readonly T[] }) => unknown;
  /**
   * Shown while the first rows are on their way.
   */
  loading?: () => unknown;
  /**
   * Shown when there are no rows.
   */
  empty?: () => unknown;
  /**
   * Shown when `load` failed.
   */
  error?: (scope: { error: unknown; retry: () => void }) => unknown;
  /**
   * Presenter of the bar under a table with pages.
   */
  pagination?: (scope: DataTablePaginationScope) => unknown;
}>();

const root = useTemplateRef<HTMLDivElement>('root');
const hintId = useId();
const sizeId = useId();
const rangeId = useId();
const { translate, locale } = useUiI18n({
  translate: () => props.translate,
  locale: () => props.locale,
});
const mode = computed(() => props.mode ?? (props.load ? 'server' : 'client'));

const {
  rows,
  status,
  error,
  reload,
  page: askedPage,
  shownPage,
  pageCount,
  total,
  hasNext,
} = useDataTableRows<T>({
  items: () => props.items,
  load: () => props.load,
  columns: () => props.columns,
  sort: () => sort.value,
  page: () => page.value,
  total: () => props.total,
  mode: () => mode.value,
  locale: () => locale.value,
});

const busy = computed(() => props.loading || status.value === 'loading');

onMounted(() => {
  if (props.load) {
    void reload();
  }
});

/**
 * The columns that sort, the most important first.
 */
const rules = computed(() => readSort(sort.value));

/**
 * The columns with what their headings need to know about the sort.
 */
const headings = computed(() =>
  props.columns.map((column) => {
    const position = rules.value.findIndex((rule) => rule.column === column.id);
    const direction = rules.value[position]?.direction;
    return {
      column,
      header: readHeader(column),
      direction,
      position: position + 1,
      /**
       * Only one heading at a time may carry `aria-sort`; the others say it in words.
       */
      ariaSort: position === 0 && direction ? (`${direction}ending` as const) : undefined,
    };
  }),
);

const announcement = ref('');
/**
 * Writes what to announce next, once the rows it is about are there.
 */
const pending = shallowRef<() => string>();

/**
 * Writes one of the table's messages, checking that it gets the parameters it needs.
 */
function say<TCode extends DataTableMessageCode>(
  code: TCode,
  ...[params]: Record<never, never> extends DataTableMessages[TCode]
    ? []
    : [params: DataTableMessages[TCode]]
): string {
  return translate(code, { ...params });
}

/**
 * Says what went wrong with a load: the error's own message when it brings a code.
 */
function describeError(reason: unknown): string {
  if (reason instanceof MessageError) {
    return translate(reason.code, reason.params);
  }
  return say('dataTable.error');
}

/**
 * The icon of a heading: lines that grow, lines that shrink, or a neutral one while the column does
 * not sort.
 */
function sortIcon(direction: SortDirection | undefined) {
  if (!direction) {
    return ArrowUpDown;
  }
  return direction === 'asc' ? ArrowUpNarrowWide : ArrowDownWideNarrow;
}

/**
 * Says how a table with a given sort is sorted.
 */
function describeSort(state: SortState): string {
  const active = readSort(state);
  if (active.length === 0) {
    return say('dataTable.unsorted');
  }
  const columns = active.map((rule) => {
    const found = props.columns.find(({ id }) => id === rule.column);
    const column = found ? readHeader(found) : rule.column;
    return rule.direction === 'asc'
      ? say('dataTable.sortedAscending', { column })
      : say('dataTable.sortedDescending', { column });
  });
  const list = new Intl.ListFormat(locale.value, { type: 'unit' });
  return say('dataTable.sorted', { columns: list.format(columns) });
}

/**
 * Sorts by a column, together with the ones before it when `additive`, and goes back to the first
 * page: the one shown would hold other rows.
 */
function toggleSort(column: DataTableColumn<T>, additive: boolean): void {
  const clicked = nextSort(sort.value, column, {
    additive: additive && props.multiSort,
    required: props.requiredSort,
  });
  const next = completeSort(clicked, props.columns);
  sort.value = next;
  if (page.value) {
    page.value = { ...page.value, number: 1 };
  }
  pending.value = () => describeSort(next);
}

/**
 * The rows shown, as their places among all of them; `undefined` when there are none.
 */
const range = computed(() => {
  if (!shownPage.value || rows.value.length === 0) {
    return undefined;
  }
  const before = (shownPage.value.number - 1) * shownPage.value.size;
  return { from: before + 1, to: before + rows.value.length };
});

/**
 * Says which rows are shown, or nothing when there are none.
 */
function describeRange(): string {
  if (!range.value) {
    return '';
  }
  return total.value === undefined
    ? say('dataTable.pageRangeOpen', range.value)
    : say('dataTable.pageRange', { ...range.value, total: total.value });
}

/**
 * Whether to show the bar: not before the first answer, nor when there is nothing to page.
 */
const hasPagination = computed(
  () => !!askedPage.value && !!shownPage.value && total.value !== 0,
);

/**
 * The sizes to choose from, with the current one even when the host did not list it.
 */
const sizes = computed(() => {
  const all = new Set(props.pageSizes);
  if (askedPage.value) {
    all.add(askedPage.value.size);
  }
  return [...all].sort((a, b) => a - b);
});

/**
 * Goes to a page, within those known to exist.
 */
function setPage(number: number): void {
  if (askedPage.value) {
    const last = pageCount.value ?? Infinity;
    page.value = { ...askedPage.value, number: Math.min(Math.max(1, number), last) };
    pending.value = describeRange;
  }
}

/**
 * Changes how many rows a page has, staying on the first row now shown.
 */
function setSize(size: number): void {
  if (askedPage.value && size !== askedPage.value.size) {
    page.value = resizePage(askedPage.value, size);
    pending.value = describeRange;
  }
}

/**
 * Goes to the last page when the one asked for is past it, for instance after its rows were
 * deleted.
 */
watch(
  () =>
    !busy.value &&
    status.value !== 'error' &&
    !!askedPage.value &&
    askedPage.value.number > (pageCount.value ?? Infinity),
  (isPast) => {
    if (isPast) {
      setPage(pageCount.value!);
    }
  },
  { immediate: true },
);

/**
 * Speaks once the rows are in their new order, not while they are still on their way.
 */
watch(
  [pending, busy],
  () => {
    if (pending.value && !busy.value) {
      announcement.value = status.value === 'error' ? '' : pending.value();
      pending.value = undefined;
    }
  },
  { flush: 'post' },
);

/**
 * Tells a row from the others.
 */
function rowKey(item: T): PropertyKey {
  if (typeof props.itemKey === 'function') {
    return props.itemKey(item);
  }
  return item[props.itemKey] as PropertyKey;
}

/**
 * Writes a value for a column without a presenter.
 */
function formatValue(value: unknown): string {
  if (value instanceof Date) {
    return new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(value);
  }
  return String(value);
}

/**
 * Loads again after an error. The control that asked for it goes away with the message, so focus
 * moves to the table rather than being lost.
 */
function retry(): void {
  if (root.value?.contains(document.activeElement)) {
    root.value.focus({ preventScroll: true });
  }
  void reload();
}

defineExpose<DataTableExposed>({ reload });
</script>

<template>
  <div ref="root" data-slot="data-table" tabindex="-1" class="w-full outline-none">
    <Table v-bind="$attrs" :aria-busy="busy || undefined" :class="props.class">
      <TableCaption v-if="props.caption">{{ props.caption }}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead
            v-for="{ column, header, direction, position, ariaSort } in headings"
            :key="column.id"
            :numeric="column.numeric"
            :aria-sort="ariaSort"
          >
            <button
              v-if="column.sortable"
              type="button"
              data-slot="data-table-sort"
              :data-direction="direction"
              :aria-describedby="props.multiSort ? hintId : undefined"
              :class="[dataTableSortClasses, column.numeric && 'flex-row-reverse']"
              @click="toggleSort(column, $event.shiftKey)"
              @keydown.enter.shift.prevent="!$event.repeat && toggleSort(column, true)"
            >
              <span>
                <slot
                  :name="`head-${column.id}`"
                  :column="column"
                  :header="header"
                  :direction="direction"
                >
                  {{ header }}
                </slot>
              </span>
              <component
                :is="sortIcon(direction)"
                aria-hidden="true"
                data-slot="data-table-sort-icon"
                :class="direction ? dataTableSortActiveClasses : dataTableSortIdleClasses"
              />
              <template v-if="direction && rules.length > 1">
                <span aria-hidden="true" :class="dataTableSortPositionClasses">{{ position }}</span>
                <span class="sr-only">
                  {{
                    direction === 'asc'
                      ? say('dataTable.positionAscending', { position })
                      : say('dataTable.positionDescending', { position })
                  }}
                </span>
              </template>
            </button>
            <slot
              v-else
              :name="`head-${column.id}`"
              :column="column"
              :header="header"
              :direction="direction"
            >
              {{ header }}
            </slot>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody :class="busy && rows.length > 0 ? 'opacity-60' : undefined">
        <TableEmpty v-if="status === 'error'" :colspan="props.columns.length">
          <div role="alert">
            <slot name="error" :error="error" :retry="retry">
              <p>{{ describeError(error) }}</p>
              <Button variant="outline" size="sm" class="mt-3 text-foreground" @click="retry">
                {{ say('dataTable.retry') }}
              </Button>
            </slot>
          </div>
        </TableEmpty>
        <TableEmpty v-else-if="rows.length === 0" :colspan="props.columns.length">
          <slot v-if="busy" name="loading">
            <Spinner :label="say('dataTable.loading')" />
          </slot>
          <slot v-else name="empty">{{ say('dataTable.empty') }}</slot>
        </TableEmpty>
        <template v-else>
          <TableRow v-for="(item, index) in rows" :key="rowKey(item)">
            <component
              :is="column.rowHeader ? TableRowHeader : TableCell"
              v-for="column in props.columns"
              :key="column.id"
              v-bind="column.rowHeader ? {} : { numeric: column.numeric }"
            >
              <slot
                :name="`cell-${column.id}`"
                :item="item"
                :value="readColumn(item, column)"
                :column="column"
                :index="index"
              >
                <template v-if="isEmptyValue(readColumn(item, column))">
                  <span aria-hidden="true" class="text-muted-foreground">—</span>
                  <span class="sr-only">{{ say('dataTable.noValue') }}</span>
                </template>
                <template v-else>{{ formatValue(readColumn(item, column)) }}</template>
              </slot>
            </component>
          </TableRow>
        </template>
      </TableBody>
      <TableFooter v-if="slots.footer && rows.length > 0">
        <slot name="footer" :items="rows" />
      </TableFooter>
    </Table>
    <slot
      v-if="hasPagination && askedPage"
      name="pagination"
      :page="askedPage"
      :page-count="pageCount"
      :total="total"
      :has-next="hasNext"
      :busy="busy"
      :set-page="setPage"
      :set-size="setSize"
    >
      <div data-slot="data-table-pagination" :class="dataTablePaginationClasses">
        <Select
          v-if="props.pageSizes"
          :model-value="askedPage.size"
          @update:model-value="setSize(Number($event))"
        >
          <SelectTrigger as-child :aria-labelledby="`${rangeId} ${sizeId}`">
            <Button type="button" variant="ghost" size="sm" :class="dataTableRangeClasses">
              <span :id="rangeId">{{ describeRange() }}</span>
              <span :id="sizeId" class="sr-only">
                {{ say('dataTable.pageSize') }} {{ askedPage.size }}
              </span>
              <ChevronDown aria-hidden="true" />
            </Button>
          </SelectTrigger>
          <SelectContent :class="dataTablePageSizeListClasses">
            <SelectGroup>
              <SelectLabel>{{ say('dataTable.pageSize') }}</SelectLabel>
              <SelectItem v-for="size in sizes" :key="size" :value="size">{{ size }}</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <p v-else class="whitespace-nowrap">{{ describeRange() }}</p>
        <Pagination
          class="ms-auto"
          :page="askedPage.number"
          :page-count="pageCount"
          :has-next="hasNext"
          :translate="translate"
          :locale="locale"
          @update:page="setPage"
        />
      </div>
    </slot>
    <p v-if="props.multiSort" :id="hintId" hidden>{{ say('dataTable.multiSortHint') }}</p>
    <p data-slot="data-table-announcement" role="status" class="sr-only">{{ announcement }}</p>
  </div>
</template>
