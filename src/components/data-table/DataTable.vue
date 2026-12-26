<script setup lang="ts" generic="T">
/**
 * A table built from a list of columns, whose headings sort it. Give it its rows with `items`, or
 * a `load` function that fetches them; either way the filtering, the sorting and the
 * paging are done here or, with `mode="server"`, by the backend that receives them.
 *
 * In a narrow place, with `compact-below`, a row keeps a few columns and opens to list the others.
 *
 * Columns with a `filter` can be filtered, and `searchable` adds a search over all of them.
 *
 * With `bulk-actions` each row has a checkbox, and a bar above the table runs an action on those
 * selected.
 *
 * Presenters are named slots: `cell-<id>` draws the cells of a column and `head-<id>` its heading.
 * Classes and other attributes go to the table.
 *
 * The table has no words of its own: it hands message codes to `translate`, or to the translator
 * given once with `provideUiI18n`.
 */
import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ArrowUpNarrowWide,
  ChevronDown,
  Minus,
  Plus,
  TriangleAlert,
  X
} from '@lucide/vue'
import { useResizeObserver } from '@vueuse/core'
import { SelectTrigger } from 'reka-ui'
import { computed, type HTMLAttributes, onMounted, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'

import { MessageError, type Translate, useUiI18n } from '../../lib/i18n'
import { cn } from '../../lib/utils'
import { Button } from '../button'
import { Checkbox } from '../checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '../dropdown-menu'
import { Pagination } from '../pagination'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel } from '../select'
import { Spinner } from '../spinner'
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
  TableRowHeader
} from '../table'
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip'
import { useDataTableBulk } from './composables/useDataTableBulk'
import { provideDataTableFilters } from './composables/useDataTableFilters'
import { useDataTableRows } from './composables/useDataTableRows'
import { useDataTableSelection } from './composables/useDataTableSelection'
import type {
  DataTableBulkAction,
  DataTableBulkBarScope,
  DataTableBulkScope
} from './core/bulk'
import { splitColumns } from './core/compact'
import { type FilterState, readFilters } from './core/filter'
import { formatValue } from './core/format'
import type { DataTableMessageCode, DataTableMessages } from './core/messages'
import {
  type DataTableAccessor,
  type DataTableCellScope,
  type DataTableColumn,
  type DataTableDetailsScope,
  type DataTableEmptyScope,
  type DataTableExposed,
  type DataTableFilterDisplay,
  type DataTableFilterScope,
  type DataTableFooterScope,
  type DataTableHeadScope,
  type DataTableLoad,
  type DataTableMode,
  type DataTablePaginationScope,
  isEmptyValue,
  type PageState,
  readColumn,
  readHeader,
  type SortDirection,
  type SortState
} from './core/model'
import { resizePage } from './core/page'
import { slide } from './core/slide'
import { completeSort, nextSort, readSort } from './core/sort'
import {
  dataTableBulkActionClasses,
  dataTableBulkActionsClasses,
  dataTableBulkBarClasses,
  dataTableBulkErrorClasses,
  dataTableDetailClasses,
  dataTableDetailsClasses,
  dataTableDetailsRowClasses,
  dataTablePageSizeListClasses,
  dataTableFilterBarClasses,
  dataTableHeadClasses,
  dataTablePaginationClasses,
  dataTableRangeClasses,
  dataTableRowClasses,
  dataTableSelectableDetailsClasses,
  dataTableSelectCellClasses,
  dataTableSelectedClasses,
  dataTableSortActiveClasses,
  dataTableSortClasses,
  dataTableSortedByClasses,
  dataTableSortIdleClasses,
  dataTableSortItemStateClasses,
  dataTableSortPositionClasses,
  dataTableToggleAfterSelectClasses,
  dataTableToggleCellClasses,
  dataTableToggleClasses,
  dataTableToggleIconClasses,
  dataTableToolbarClasses
} from './DataTable'
import DataTableBulkButton from './DataTableBulkButton.vue'
import DataTableFilterControl from './DataTableFilterControl.vue'
import DataTableFilterMenu from './DataTableFilterMenu.vue'
import DataTableSearch from './DataTableSearch.vue'
import DataTableValue from './DataTableValue.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  columns: readonly DataTableColumn<T>[],
  /**
   * The rows. Ignored when there is a `load`.
   */
  items?: readonly T[],
  /**
   * Fetches the rows; called on mount, on `refresh()` and, in `server` mode, whenever the
   * sort, a filter, the search or the page changes.
   */
  load?: DataTableLoad<T>,
  /**
   * What tells one item from another.
   */
  itemKey: DataTableAccessor<T, PropertyKey>,
  /**
   * Who filters, sorts and cuts the pages; `client` for `items` and `server` for `load` when left out.
   */
  mode?: DataTableMode,
  /**
   * How many rows there are on all pages, for a host that fetches `items` a page at a time.
   */
  total?: number,
  /**
   * The page sizes to choose from; no choice when left out.
   */
  pageSizes?: readonly number[],
  /**
   * Lets Shift add a column to the sort instead of replacing it.
   */
  multiSort?: boolean,
  /**
   * Leaves no way back to an unsorted table once it is sorted.
   */
  requiredSort?: boolean,
  /**
   * Where the filters are: behind one button that counts those in use (`menu`), or behind an icon in
   * each heading (`heading`).
   */
  filterDisplay?: DataTableFilterDisplay,
  /**
   * Adds a search over every column, above the table.
   */
  searchable?: boolean,
  /**
   * Marks the table as busy while the host fetches `items` itself.
   */
  loading?: boolean,
  caption?: string,
  /**
   * The width in pixels, of the table and not of the screen, under which it becomes compact: a row
   * keeps its `visible` columns and opens to show the others. `Infinity` keeps it compact; left out,
   * it never is.
   */
  compactBelow?: number,
  /**
   * What can be done to the selected rows. With at least one, every row has a checkbox.
   */
  bulkActions?: readonly DataTableBulkAction[],
  /**
   * Shows the checkboxes even without actions; a function also says which rows can be selected.
   */
  selectable?: boolean | ((item: T) => boolean),
  /**
   * The language that text is sorted, and dates are written, in; the provided one when left out.
   */
  locale?: string,
  /**
   * Writes the table's messages from their codes; the provided translator when left out.
   */
  translate?: Translate,
  class?: HTMLAttributes['class']
}>(), { filterDisplay: 'menu' })

/**
 * A direction for each column, by `id`. A click gives back every sortable column, with `null` for
 * those that do not sort.
 */
const sort = defineModel<SortState>('sort', { default: () => ({}) })

/**
 * A value for each column to filter by, by `id`. The table only keeps those that filter.
 */
const filters = defineModel<FilterState>('filters', { default: () => ({}) })

/**
 * The text searched for in every column, from the field above the table.
 */
const search = defineModel<string>('search', { default: '' })

/**
 * The page to show. Without it the table has no pages and shows every row.
 */
const page = defineModel<PageState>('page')

/**
 * The keys of the rows opened in a compact table. A change of page closes them.
 */
const expanded = defineModel<readonly PropertyKey[]>('expanded', { default: () => [] })

/**
 * The keys of the selected rows, on any page. The table never takes out the key of a row that is
 * gone: an action that deletes rows calls `clear`.
 */
const selected = defineModel<readonly PropertyKey[]>('selected', { default: () => [] })

const slots = defineSlots<{
  /**
   * Presenter of a column's cells.
   */
  [name: `cell-${string}`]: ((scope: DataTableCellScope<T>) => unknown) | undefined,
  /**
   * Presenter of a column's heading, inside its button when the column sorts.
   */
  [name: `head-${string}`]: ((scope: DataTableHeadScope<T>) => unknown) | undefined,
  /**
   * Presenter of the button of an action.
   */
  [name: `bulk-${string}`]: ((scope: DataTableBulkScope) => unknown) | undefined,
  /**
   * Presenter of the whole bar while rows are selected.
   */
  bulk?: (scope: DataTableBulkBarScope) => unknown,
  /**
   * Presenter of the control of a column's filter.
   */
  [name: `filter-${string}`]: ((scope: DataTableFilterScope<T>) => unknown) | undefined,
  /**
   * Rows of the foot, such as totals.
   */
  footer?: (scope: DataTableFooterScope<T>) => unknown,
  /**
   * Presenter of what an opened row of a compact table shows, instead of its `details` columns.
   */
  details?: (scope: DataTableDetailsScope<T>) => unknown,
  /**
   * Shown while the first rows are on their way.
   */
  loading?: () => unknown,
  /**
   * Shown when there are no rows.
   */
  empty?: (scope: DataTableEmptyScope) => unknown,
  /**
   * Shown when `load` failed.
   */
  error?: (scope: { error: unknown, retry: () => void }) => unknown,
  /**
   * Presenter of the bar under a table with pages.
   */
  pagination?: (scope: DataTablePaginationScope) => unknown
}>()

const root = useTemplateRef<HTMLDivElement>('root')
const bulkBar = useTemplateRef<HTMLDivElement>('bulkBar')
const hintId = useId()
const sizeId = useId()
const rangeId = useId()
const detailsId = useId()
const { translate, locale } = useUiI18n({
  translate: () => props.translate,
  locale: () => props.locale
})
const mode = computed(() => props.mode ?? (props.load ? 'server' : 'client'))

const {
  rows,
  status,
  error,
  refresh,
  page: askedPage,
  shownPage,
  pageCount,
  total,
  hasNext
} = useDataTableRows<T>({
  items: () => props.items,
  load: () => props.load,
  columns: () => props.columns,
  sort: () => sort.value,
  filters: () => filters.value,
  search: () => search.value,
  page: () => page.value,
  total: () => props.total,
  mode: () => mode.value,
  locale: () => locale.value
})

const busy = computed(() => props.loading || status.value === 'loading')

onMounted(() => {
  if (props.load) {
    void refresh()
  }
})

/**
 * The columns that sort, the most important first.
 */
const rules = computed(() => readSort(sort.value))

/**
 * The columns with what their headings need to know about the sort.
 */
const headings = computed(() =>
  props.columns.map((column) => {
    const position = rules.value.findIndex((rule) => rule.column === column.id)
    const direction = rules.value[position]?.direction
    return {
      column,
      header: readHeader(column),
      direction,
      position: position + 1,
      /**
       * Only one heading at a time may carry `aria-sort`; the others say it in words.
       */
      ariaSort: position === 0 && direction ? (`${direction}ending` as const) : undefined
    }
  })
)

/**
 * The table's width, unknown until it is on a page. A hidden table keeps the last one, so it does
 * not change shape when it comes back.
 */
const width = ref<number>()
useResizeObserver(root, ([entry]) => {
  if (entry && entry.contentRect.width > 0) {
    width.value = entry.contentRect.width
  }
})

const compact = computed(() => {
  const limit = props.compactBelow
  if (limit === undefined) {
    return false
  }
  return limit === Infinity || (width.value !== undefined && width.value < limit)
})

/**
 * The columns in the rows and those in their details; all in the rows unless compact.
 */
const shownColumns = computed(() =>
  compact.value ? splitColumns(props.columns) : { visible: props.columns, details: [] }
)
const shownHeadings = computed(() =>
  headings.value.filter(({ column }) => shownColumns.value.visible.includes(column))
)

/**
 * Whether rows open: something waits in their details, or a presenter draws them.
 */
const hasDetails = computed(
  () => compact.value && (shownColumns.value.details.length > 0 || !!slots.details)
)

/**
 * How many cells a row has.
 */
const span = computed(
  () =>
    shownColumns.value.visible.length + Number(hasDetails.value) + Number(hasSelection.value)
)

const hasSelection = computed(() => !!props.selectable || !!props.bulkActions?.length)

const toggleCellClasses = computed(() =>
  cn(dataTableToggleCellClasses, hasSelection.value && dataTableToggleAfterSelectClasses)
)

const {
  pageState,
  isSelected,
  toggle: toggleSelected,
  togglePage,
  clear: clearSelection
} = useDataTableSelection({
  selected,
  keys: () => rows.value.filter(isSelectable).map(rowKey)
})

const {
  scopes: bulkScopes,
  busy: isBulkBusy,
  error: bulkError
} = useDataTableBulk({
  actions: () => props.bulkActions ?? [],
  selected,
  table: () => table,
  isHeld: () => isHeld.value
})

/**
 * Whether the bar shows: there is something selected to act on.
 */
const hasBulkBar = computed(() => hasSelection.value && selected.value.length > 0)

/**
 * Whether the host said that it is at work on the table.
 */
const isHeld = ref(false)

/**
 * Whether anything is changing the rows: a load, an action or the host.
 */
const isWorking = computed(() => busy.value || isBulkBusy.value)

/**
 * What a template ref and the actions get to work the table with.
 */
const table: DataTableExposed = {
  refresh,
  clearSelection,
  get busy() {
    return isWorking.value
  },
  set busy(value) {
    isHeld.value = value
  }
}

/**
 * The columns of the sort menu. A compact table needs it when a column that sorts has no heading to
 * press, or when several can sort, which takes a Shift key that phones do not have.
 */
const menuHeadings = computed(() => {
  const sortable = headings.value.filter(({ column }) => column.sortable)
  const isReachable = sortable.every(({ column }) => shownColumns.value.visible.includes(column))
  return compact.value && (props.multiSort || !isReachable) ? sortable : []
})

/**
 * What the button of the sort menu says: the first column of the sort and how many follow it.
 */
const sortedBy = computed(() => {
  const first = headings.value.find(({ position }) => position === 1)
  if (!first) {
    return ''
  }
  const others = rules.value.length - 1
  return others > 0 ? `${first.header} +${others}` : first.header
})

const announcement = ref('')
/**
 * Writes what to announce next, once the rows it is about are there.
 */
const pending = shallowRef<() => string>()

/**
 * Writes one of the table's messages, checking that it gets the parameters it needs.
 */
function say<TCode extends DataTableMessageCode>(
  code: TCode,
  ...[params]: Record<never, never> extends DataTableMessages[TCode]
    ? []
    : [params: DataTableMessages[TCode]]
): string {
  return translate(code, { ...params })
}

/**
 * Says what went wrong with a load or an action: the error's own message when it brings a code.
 */
function describeError(
  reason: unknown,
  fallback: 'dataTable.error' | 'dataTable.bulkError' = 'dataTable.error'
): string {
  if (reason instanceof MessageError) {
    return translate(reason.code, reason.params)
  }
  return say(fallback)
}

/**
 * The icon of a heading: lines that grow, lines that shrink, or a neutral one while the column does
 * not sort.
 */
function sortIcon(direction: SortDirection | undefined) {
  if (!direction) {
    return ArrowUpDown
  }
  return direction === 'asc' ? ArrowUpNarrowWide : ArrowDownWideNarrow
}

/**
 * Says how a table with a given sort is sorted.
 */
function describeSort(state: SortState): string {
  const active = readSort(state)
  if (active.length === 0) {
    return say('dataTable.unsorted')
  }
  const columns = active.map((rule) => {
    const found = props.columns.find(({ id }) => id === rule.column)
    const column = found ? readHeader(found) : rule.column
    return rule.direction === 'asc'
      ? say('dataTable.sortedAscending', { column })
      : say('dataTable.sortedDescending', { column })
  })
  const list = new Intl.ListFormat(locale.value, { type: 'unit' })
  return say('dataTable.sorted', { columns: list.format(columns) })
}

/**
 * Sorts by a column, together with the ones before it when `additive`, and goes back to the first
 * page: the one shown would hold other rows.
 */
function toggleSort(column: DataTableColumn<T>, additive: boolean): void {
  const clicked = nextSort(sort.value, column, {
    additive: additive && props.multiSort,
    required: props.requiredSort
  })
  const next = completeSort(clicked, props.columns)
  sort.value = next
  if (page.value) {
    page.value = { ...page.value, number: 1 }
  }
  pending.value = () => describeSort(next)
}

/**
 * The filters that do something, and how many there are.
 */
const activeFilters = computed(() => readFilters(filters.value))
const activeCount = computed(() => Object.keys(activeFilters.value).length)

/**
 * Whether the filters or the search hold rows back.
 */
const isFiltered = computed(() => activeCount.value > 0 || search.value.trim() !== '')

/**
 * The columns that can be filtered.
 */
const filterHeadings = computed(() => headings.value.filter(({ column }) => column.filter))

const hasFilterBar = computed(
  () =>
    props.searchable ||
    (!compact.value && props.filterDisplay === 'menu' && filterHeadings.value.length > 0)
)

/**
 * Whether a column's heading carries its filter. Those of a compact table are all in one panel.
 */
function hasHeadingFilter(column: DataTableColumn<T>): boolean {
  return !compact.value && props.filterDisplay === 'heading' && !!column.filter
}

/**
 * Says how many rows the filters let through, or which are shown when nobody counted them.
 */
function describeMatches(): string {
  if (rows.value.length === 0) {
    return say('dataTable.noMatches')
  }
  const isWhole = !askedPage.value
  const count = total.value ?? (isWhole ? rows.value.length : undefined)
  return count === undefined ? describeRange() : say('dataTable.filtered', { count })
}

/**
 * Replaces the filters, the search or both, and goes back to the first page, in one request.
 */
function applyFilters(next: FilterState, text = search.value): void {
  filters.value = readFilters(next)
  search.value = text
  if (page.value) {
    page.value = { ...page.value, number: 1 }
  }
  pending.value = describeMatches
}

/**
 * Filters by a column, or stops when the value is empty.
 */
function setFilter(column: string, value: unknown): void {
  applyFilters({ ...filters.value, [column]: value })
}

/**
 * Takes every filter away, and leaves the search unless told otherwise. The button that asked for
 * it goes away with them, so the focus moves to the table rather than being lost.
 */
function clearFilters(text = search.value): void {
  if (root.value?.contains(document.activeElement)) {
    focusTable()
  }
  applyFilters({}, text)
}

/**
 * Moves the focus to the table, when what had it goes away.
 */
function focusTable(): void {
  root.value?.focus({ preventScroll: true })
}

/**
 * Takes away the filters and the search, for a table that they left empty.
 */
function clearAll(): void {
  clearFilters('')
}

provideDataTableFilters({
  headings: filterHeadings,
  values: activeFilters,
  search,
  compact,
  locale,
  translate,
  presenter: (column) => slots[`filter-${column}`],
  setFilter,
  setSearch: (text) => applyFilters(filters.value, text),
  clearFilters: () => clearFilters()
})

/**
 * The rows shown, as their places among all of them; `undefined` when there are none.
 */
const range = computed(() => {
  if (!shownPage.value || rows.value.length === 0) {
    return undefined
  }
  const before = (shownPage.value.number - 1) * shownPage.value.size
  return { from: before + 1, to: before + rows.value.length }
})

/**
 * Says which rows are shown, or nothing when there are none.
 */
function describeRange(): string {
  if (!range.value) {
    return ''
  }
  return total.value === undefined
    ? say('dataTable.pageRangeOpen', range.value)
    : say('dataTable.pageRange', { ...range.value, total: total.value })
}

/**
 * Whether to show the bar: not before the first answer, nor when there is nothing to page.
 */
const hasPagination = computed(
  () => !!askedPage.value && !!shownPage.value && total.value !== 0
)

/**
 * The sizes to choose from, with the current one even when the host did not list it.
 */
const sizes = computed(() => {
  const all = new Set(props.pageSizes)
  if (askedPage.value) {
    all.add(askedPage.value.size)
  }
  return [...all].sort((a, b) => a - b)
})

/**
 * Goes to a page, within those known to exist.
 */
function setPage(number: number): void {
  if (askedPage.value) {
    const last = pageCount.value ?? Infinity
    page.value = { ...askedPage.value, number: Math.min(Math.max(1, number), last) }
    pending.value = describeRange
  }
}

/**
 * Changes how many rows a page has, staying on the first row now shown.
 */
function setSize(size: number): void {
  if (askedPage.value && size !== askedPage.value.size) {
    page.value = resizePage(askedPage.value, size)
    pending.value = describeRange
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
      setPage(pageCount.value!)
    }
  },
  { immediate: true }
)

/**
 * Speaks once the rows are in their new order, not while they are still on their way.
 */
watch(
  [pending, busy],
  () => {
    if (pending.value && !busy.value) {
      announcement.value = status.value === 'error' ? '' : pending.value()
      pending.value = undefined
    }
  },
  { flush: 'post' }
)

/**
 * Tells a row from the others.
 */
function rowKey(item: T): PropertyKey {
  if (typeof props.itemKey === 'function') {
    return props.itemKey(item)
  }
  return item[props.itemKey] as PropertyKey
}

/**
 * Whether a row of a compact table shows its details.
 */
function isOpen(item: T): boolean {
  return hasDetails.value && expanded.value.includes(rowKey(item))
}

/**
 * Opens a row, or closes it, leaving the others as they are.
 */
function toggleRow(item: T): void {
  const key = rowKey(item)
  expanded.value = expanded.value.includes(key)
    ? expanded.value.filter((other) => other !== key)
    : [...expanded.value, key]
}

/**
 * Slides the details of a row open or shut. A table row cannot change height smoothly, so what moves
 * is the box inside its only cell.
 */
function slideDetails(row: Element, towards: 'open' | 'shut', done: () => void): void {
  slide(row.querySelector<HTMLElement>(':scope > td > div')!, towards, done)
}

/**
 * Names a row by the value of its `rowHeader` column, or of the first one.
 */
function describeRow(item: T): string {
  const column = props.columns.find(({ rowHeader }) => rowHeader) ?? props.columns[0]
  const value = column && readColumn(item, column)
  return isEmptyValue(value) ? say('dataTable.noValue') : formatValue(value, locale.value)
}

/**
 * Whether a row can be selected.
 */
function isSelectable(item: T): boolean {
  return typeof props.selectable !== 'function' || props.selectable(item)
}

/**
 * Selects a row from anywhere in the cell of its checkbox. The press is caught on its way to the
 * checkbox, which cannot tell whether Shift was down.
 */
function pressSelectCell(item: T, event: MouseEvent): void {
  event.stopPropagation()
  if (isSelectable(item) && !isBulkBusy.value) {
    toggleSelected(rowKey(item), event.shiftKey)
  }
}

/**
 * Selects the page from anywhere in the cell of its checkbox.
 */
function pressSelectPage(event: MouseEvent): void {
  event.stopPropagation()
  if (!isBulkBusy.value) {
    togglePage()
  }
}

/**
 * Says how many rows are selected. When there are none the bar goes away, and if the focus was in
 * it, it moves to the table rather than being lost.
 */
watch(
  () => selected.value.length,
  (count) => {
    if (count === 0 && bulkBar.value?.contains(document.activeElement)) {
      root.value?.focus({ preventScroll: true })
    }
    announcement.value =
      count === 0 ? say('dataTable.unselected') : say('dataTable.selected', { count })
  }
)

/**
 * Closes the rows of the page left behind.
 */
watch(
  () => [askedPage.value?.number, askedPage.value?.size].join(),
  () => {
    if (expanded.value.length > 0) {
      expanded.value = []
    }
  }
)

/**
 * Loads again after an error. The control that asked for it goes away with the message, so focus
 * moves to the table rather than being lost.
 */
function retry(): void {
  if (root.value?.contains(document.activeElement)) {
    root.value.focus({ preventScroll: true })
  }
  void refresh()
}

defineExpose<DataTableExposed>(table)
</script>

<template>
  <div
    ref="root"
    data-slot="data-table"
    tabindex="-1"
    class="w-full outline-none"
  >
    <div
      v-if="hasSelection || menuHeadings.length > 0 || (compact && filterHeadings.length > 0)"
      ref="bulkBar"
      data-slot="data-table-toolbar"
      :data-state="hasBulkBar && !slots.bulk ? 'selected' : undefined"
      :class="cn(dataTableToolbarClasses, hasBulkBar && !slots.bulk && dataTableBulkBarClasses)"
    >
      <slot
        v-if="hasBulkBar"
        name="bulk"
        :actions="bulkScopes.map(({ scope }) => scope)"
        :ids="selected"
        :count="selected.length"
        :busy="isBulkBusy"
        :error="bulkError"
        :clear="clearSelection"
      >
        <div :class="dataTableSelectedClasses">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                data-slot="button"
                :aria-label="say('dataTable.clearSelection')"
                :aria-disabled="isBulkBusy || undefined"
                :class="dataTableBulkActionClasses"
                @click="!isBulkBusy && clearSelection()"
              >
                <X aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{{ say('dataTable.clearSelection') }}</TooltipContent>
          </Tooltip>
          {{ say('dataTable.selected', { count: selected.length }) }}
        </div>
        <div
          v-if="bulkScopes.length > 0"
          role="group"
          :aria-label="say('dataTable.bulkActions')"
          :aria-busy="isBulkBusy || undefined"
          :class="dataTableBulkActionsClasses"
        >
          <template
            v-for="{ component, scope } in bulkScopes"
            :key="scope.id"
          >
            <slot
              :name="`bulk-${scope.id}`"
              v-bind="scope"
            >
              <component
                :is="component"
                v-if="component"
                v-bind="scope"
              />
              <DataTableBulkButton
                v-else
                v-bind="scope"
                :busy-label="say('dataTable.loading')"
              />
            </slot>
          </template>
        </div>
        <p
          v-if="bulkError !== undefined"
          role="alert"
          :class="dataTableBulkErrorClasses"
        >
          <TriangleAlert aria-hidden="true" />
          {{ describeError(bulkError, 'dataTable.bulkError') }}
        </p>
      </slot>
      <div
        v-else
        class="ms-auto flex gap-1"
      >
        <DataTableFilterMenu
          v-if="compact && filterHeadings.length > 0"
          in-toolbar
        />
        <DropdownMenu v-if="menuHeadings.length > 0">
          <DropdownMenuTrigger as-child>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-slot="button"
            >
              <component
                :is="sortIcon(rules[0]?.direction)"
                aria-hidden="true"
              />
              {{ say('dataTable.sort') }}
              <span
                v-if="sortedBy"
                :class="dataTableSortedByClasses"
              >{{ sortedBy }}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              v-for="{ column, header, direction, position } in menuHeadings"
              :key="column.id"
              @select.prevent="toggleSort(column, true)"
            >
              {{ header }}
              <span :class="dataTableSortItemStateClasses">
                <template v-if="direction">
                  <span
                    v-if="rules.length > 1"
                    aria-hidden="true"
                    :class="dataTableSortPositionClasses"
                  >
                    {{ position }}
                  </span>
                  <span class="sr-only">
                    {{
                      direction === 'asc'
                        ? say('dataTable.positionAscending', { position })
                        : say('dataTable.positionDescending', { position })
                    }}
                  </span>
                </template>
                <component
                  :is="sortIcon(direction)"
                  aria-hidden="true"
                  :class="direction ? dataTableSortActiveClasses : dataTableSortIdleClasses"
                />
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
    <div
      v-if="hasFilterBar"
      role="group"
      data-slot="data-table-filters"
      :aria-label="say('dataTable.filters')"
      :class="dataTableFilterBarClasses"
    >
      <DataTableFilterMenu v-if="!compact && props.filterDisplay === 'menu'" />
      <DataTableSearch
        v-if="props.searchable"
        class="ms-auto"
      />
    </div>
    <Table
      v-bind="$attrs"
      :aria-busy="isWorking || undefined"
      :class="props.class"
    >
      <TableCaption v-if="props.caption">{{ props.caption }}</TableCaption>
      <TableHeader>
        <TableRow class="group/headings">
          <TableHead
            v-if="hasSelection"
            :class="dataTableSelectCellClasses"
            @click.capture="pressSelectPage"
          >
            <Checkbox
              :model-value="pageState"
              :disabled="isBulkBusy || !rows.some(isSelectable)"
              :aria-label="say('dataTable.selectPage')"
            />
          </TableHead>
          <TableHead
            v-if="hasDetails"
            :class="toggleCellClasses"
          >
            <span class="sr-only">{{ say('dataTable.details') }}</span>
          </TableHead>
          <TableHead
            v-for="{ column, header, direction, position, ariaSort } in shownHeadings"
            :key="column.id"
            :numeric="column.numeric"
            :aria-sort="ariaSort"
            :aria-label="hasHeadingFilter(column) ? header : undefined"
          >
            <div :class="[dataTableHeadClasses, column.numeric && 'flex-row-reverse']">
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
                  <span
                    aria-hidden="true"
                    :class="dataTableSortPositionClasses"
                  >{{ position }}</span>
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
              <DataTableFilterControl
                v-if="hasHeadingFilter(column)"
                :column="column.id"
              />
            </div>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody :class="isWorking && rows.length > 0 ? 'opacity-60' : undefined">
        <TableEmpty
          v-if="status === 'error'"
          :colspan="span"
        >
          <div role="alert">
            <slot
              name="error"
              :error="error"
              :retry="retry"
            >
              <p>{{ describeError(error) }}</p>
              <Button
                variant="outline"
                size="sm"
                class="mt-3 text-foreground"
                @click="retry"
              >
                {{ say('dataTable.retry') }}
              </Button>
            </slot>
          </div>
        </TableEmpty>
        <TableEmpty
          v-else-if="rows.length === 0"
          :colspan="span"
        >
          <slot
            v-if="busy"
            name="loading"
          >
            <Spinner :label="say('dataTable.loading')" />
          </slot>
          <slot
            v-else
            name="empty"
            :filtered="isFiltered"
            :clear-filters="clearAll"
          >
            <template v-if="isFiltered">
              <p>{{ say('dataTable.noMatches') }}</p>
              <Button
                variant="outline"
                size="sm"
                class="mt-3 text-foreground"
                @click="clearAll"
              >
                {{ say('dataTable.clearFilters') }}
              </Button>
            </template>
            <template v-else>{{ say('dataTable.empty') }}</template>
          </slot>
        </TableEmpty>
        <template v-else>
          <template
            v-for="(item, index) in rows"
            :key="rowKey(item)"
          >
            <TableRow
              :data-state="hasSelection && isSelected(rowKey(item)) ? 'selected' : undefined"
              :class="dataTableRowClasses"
            >
              <TableCell
                v-if="hasSelection"
                :class="dataTableSelectCellClasses"
                @mousedown.shift.prevent
                @click.capture="pressSelectCell(item, $event)"
              >
                <Checkbox
                  :model-value="isSelected(rowKey(item))"
                  :disabled="isBulkBusy || !isSelectable(item)"
                  :aria-label="say('dataTable.selectRow', { row: describeRow(item) })"
                />
              </TableCell>
              <TableCell
                v-if="hasDetails"
                :class="toggleCellClasses"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  :aria-expanded="isOpen(item)"
                  :aria-controls="isOpen(item) ? `${detailsId}-${index}` : undefined"
                  :aria-label="say('dataTable.detailsOf', { row: describeRow(item) })"
                  :class="dataTableToggleClasses"
                  @click="toggleRow(item)"
                >
                  <span
                    aria-hidden="true"
                    data-slot="data-table-toggle-icon"
                    :class="dataTableToggleIconClasses"
                  >
                    <component :is="isOpen(item) ? Minus : Plus" />
                  </span>
                </Button>
              </TableCell>
              <component
                :is="column.rowHeader ? TableRowHeader : TableCell"
                v-for="column in shownColumns.visible"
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
                  <DataTableValue
                    :value="readColumn(item, column)"
                    :locale="locale"
                    :empty-label="say('dataTable.noValue')"
                  />
                </slot>
              </component>
            </TableRow>
            <Transition
              :css="false"
              @enter="(row, done) => slideDetails(row, 'open', done)"
              @leave="(row, done) => (rows.includes(item) ? slideDetails(row, 'shut', done) : done())"
            >
              <TableRow
                v-if="isOpen(item)"
                :id="`${detailsId}-${index}`"
                data-slot="data-table-details"
                :data-state="hasSelection && isSelected(rowKey(item)) ? 'selected' : undefined"
                :class="dataTableDetailsRowClasses"
              >
                <TableCell
                  :colspan="span"
                  class="h-0 p-0"
                >
                  <div>
                    <slot
                      name="details"
                      :item="item"
                      :columns="shownColumns.details"
                      :index="index"
                    >
                      <dl
                        :class="
                          cn(
                            dataTableDetailsClasses,
                            hasSelection && dataTableSelectableDetailsClasses,
                          )
                        "
                      >
                        <div
                          v-for="column in shownColumns.details"
                          :key="column.id"
                          :class="dataTableDetailClasses"
                        >
                          <dt>{{ readHeader(column) }}</dt>
                          <dd :class="column.numeric && 'tabular-nums'">
                            <slot
                              :name="`cell-${column.id}`"
                              :item="item"
                              :value="readColumn(item, column)"
                              :column="column"
                              :index="index"
                            >
                              <DataTableValue
                                :value="readColumn(item, column)"
                                :locale="locale"
                                :empty-label="say('dataTable.noValue')"
                              />
                            </slot>
                          </dd>
                        </div>
                      </dl>
                    </slot>
                  </div>
                </TableCell>
              </TableRow>
            </Transition>
          </template>
        </template>
      </TableBody>
      <TableFooter v-if="slots.footer && rows.length > 0">
        <slot
          name="footer"
          :items="rows"
          :compact="compact"
          :span="span"
        />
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
      <div
        data-slot="data-table-pagination"
        :class="dataTablePaginationClasses"
      >
        <Select
          v-if="props.pageSizes"
          :model-value="askedPage.size"
          @update:model-value="setSize(Number($event))"
        >
          <SelectTrigger
            as-child
            :aria-labelledby="`${rangeId} ${sizeId}`"
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              :class="dataTableRangeClasses"
            >
              <span :id="rangeId">{{ describeRange() }}</span>
              <span
                :id="sizeId"
                class="sr-only"
              >
                {{ say('dataTable.pageSize') }} {{ askedPage.size }}
              </span>
              <ChevronDown aria-hidden="true" />
            </Button>
          </SelectTrigger>
          <SelectContent :class="dataTablePageSizeListClasses">
            <SelectGroup>
              <SelectLabel>{{ say('dataTable.pageSize') }}</SelectLabel>
              <SelectItem
                v-for="size in sizes"
                :key="size"
                :value="size"
              >
                {{ size }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <p
          v-else
          class="whitespace-nowrap"
        >
          {{ describeRange() }}
        </p>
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
    <p
      v-if="props.multiSort"
      :id="hintId"
      hidden
    >
      {{ say('dataTable.multiSortHint') }}
    </p>
    <p
      data-slot="data-table-announcement"
      role="status"
      class="sr-only"
    >
      {{ announcement }}
    </p>
  </div>
</template>
