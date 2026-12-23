<script setup lang="ts" generic="T">
/**
 * A table built from a list of columns, whose headings sort it. Give it its rows with `items`, or
 * a `load` function that fetches them; either way the sorting is done here or, with
 * `sort-mode="server"`, by the backend that receives the sort.
 *
 * Presenters are named slots: `cell-<id>` draws the cells of a column and `head-<id>` its heading.
 * Classes and other attributes go to the table.
 *
 * The table has no words of its own: it hands message codes to `translate`, or to the translator
 * given once with `provideUiI18n`.
 */
import { ArrowDownWideNarrow, ArrowUpDown, ArrowUpNarrowWide } from '@lucide/vue';
import { computed, type HTMLAttributes, onMounted, ref, useId, useTemplateRef, watch } from 'vue';

import { MessageError, type Translate, useUiI18n } from '../../lib/i18n';
import { Button } from '../button';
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
  type DataTableSortMode,
  isEmptyValue,
  readColumn,
  readHeader,
  type SortDirection,
  type SortState,
} from './core/model';
import { completeSort, nextSort, readSort } from './core/sort';
import {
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
   * Fetches the rows; called on mount, on `reload()` and when a server sort changes.
   */
  load?: DataTableLoad<T>;
  /**
   * What tells one item from another.
   */
  itemKey: DataTableAccessor<T, PropertyKey>;
  /**
   * Who sorts; `client` for `items` and `server` for `load` when left out.
   */
  sortMode?: DataTableSortMode;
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
   * Rows of the foot, such as totals.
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
}>();

const root = useTemplateRef<HTMLDivElement>('root');
const hintId = useId();
const { translate, locale } = useUiI18n({
  translate: () => props.translate,
  locale: () => props.locale,
});
const mode = computed(() => props.sortMode ?? (props.load ? 'server' : 'client'));

const { rows, status, error, reload } = useDataTableRows<T>({
  items: () => props.items,
  load: () => props.load,
  columns: () => props.columns,
  sort: () => sort.value,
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
const pending = ref('');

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
 * Sorts by a column, together with the ones before it when `additive`.
 */
function toggleSort(column: DataTableColumn<T>, additive: boolean): void {
  const clicked = nextSort(sort.value, column, {
    additive: additive && props.multiSort,
    required: props.requiredSort,
  });
  const next = completeSort(clicked, props.columns);
  sort.value = next;
  pending.value = describeSort(next);
}

/**
 * Speaks once the rows are in their new order, not while they are still on their way.
 */
watch(
  [pending, busy],
  () => {
    if (pending.value && !busy.value) {
      announcement.value = status.value === 'error' ? '' : pending.value;
      pending.value = '';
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
    <p v-if="props.multiSort" :id="hintId" hidden>{{ say('dataTable.multiSortHint') }}</p>
    <p data-slot="data-table-announcement" role="status" class="sr-only">{{ announcement }}</p>
  </div>
</template>
