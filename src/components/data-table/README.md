# DataTable

A table built from a list of columns, whose headings sort it, with filters and a search, one page at
a time or whole. It takes its rows as a list or from a function that fetches them, and filters,
sorts and pages them itself or leaves that to the backend. Live examples are in Storybook under
**Components/DataTable**, with a section each for **Filters** and **Bulk Actions**. For a table
without logic, use [Table](../table/), which this one is made of.

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { DataTable, type DataTableLoad, defineColumns, type SortState } from '@north-foundry/web-ui';

const columns = defineColumns<Invoice>([
  { id: 'id', header: 'Invoice', rowHeader: true, sortable: true },
  { id: 'customer', header: 'Customer', value: (invoice) => invoice.customer.name, sortable: true },
  { id: 'amount', header: 'Amount', numeric: true, sortable: { first: 'desc' } },
]);

const sort = ref<SortState>({ customer: 'asc' });

/**
 * Asks the backend for the invoices in the order of the sort.
 */
const load: DataTableLoad<Invoice> = ({ sort }, { signal }) => api.invoices.list({ sort, signal });
</script>

<template>
  <DataTable
    v-model:sort="sort"
    :columns="columns"
    :load="load"
    item-key="id"
    caption="Invoices"
  >
    <template #cell-amount="{ value }">{{ money(value) }}</template>
  </DataTable>
</template>
```

## Who sorts and pages

| | `mode="client"` | `mode="server"` |
| --- | --- | --- |
| `items` | Default. The table sorts and cuts the list. | The host watches `v-model:sort` and `v-model:page`, and passes the rows to show with their `total`. |
| `load` | Loads once with an empty sort, then sorts and cuts what it got. | Default. Loads again when the sort or the page changes. |

## Sort

The sort is an object with a direction for each column's `id`:

```ts
const sort: SortState = { customer: 'asc', status: 'desc', due: null };
```

`null`, or no key at all, means that the column does not sort. The first column with a direction
matters most, and each later one settles the ties of those before it: here, status only orders the
invoices of the same customer. `v-model:sort` after a click, and `load`, get every sortable column.

The order of the keys carries that importance. It survives JSON, but some backends read an object
without keeping it; `readSort(sort)` gives the same sort as a list of `{ column, direction }`. For
the same reason a column's `id` cannot be a whole number, which JavaScript moves to the front.

The table sorts text by `locale`, figures and dates by size, and keeps missing values last in both
directions. A column's `sortable: { compare }` replaces that order, and only counts when the table
sorts.

A new request aborts the one before it through `signal`. A new `load` function alone does not load
again, so an inline one is safe; call `refresh()` on a template ref instead.

## Filters

A column with a `filter` can be filtered. `searchable` adds a search over every column above the
table.

```ts
{ id: 'customer', header: 'Customer', filter: 'text' },
{ id: 'status', header: 'Status', filter: { type: 'options', options: ['Due', 'Late', 'Paid'] } },
```

`filter-display` says where the filters are:

| `filter-display` | Where |
| --- | --- |
| `menu`, the default | In a list behind one button above the table, which counts those in use |
| `heading` | Behind an icon in the heading of each column, in sight when pointed at or in use |

A compact table has them behind the one button either way, and gives the search a line of its own.

`v-model:filters` holds a value for each column's `id`. A row has to pass all of them, and an empty
one is left out.

| `filter` | Value | Lets through |
| --- | --- | --- |
| `text` | `'finch'` | Text that contains it, whatever the case and the accents |
| `options` | `['Due', 'Late']` | Any of them |
| `number` | `{ from: 500, to: null }` | What is within the range, ends included |
| `date` | `{ from: '2026-12-01' }` | The same, by the day |

- `v-model:search` holds the text searched for. Every word has to be in some column; one with
  `searchable: false` is left out.
- `load` gets the `filters` and the `search` next to the sort and the page. A change goes back to
  page 1 in the same request, and typing waits for a pause. A host that changes them itself sets
  `page` too.
- `options` can be a function, also one that fetches them; it is called each time the filter opens.
  An option is a text, or a `{ value, label }`.
- `match` replaces what a filter lets through, and only counts when the table does the filtering.
- `format` writes the value where the filter is named, such as for options that are fetched and not known yet.
- The `filter-<id>` slot draws a control of your own. Its value can be anything that JSON can write.
- A row that a filter hides stays selected, like one on another page.

## Pages

Pass `page` and the table has pages; without it every row shows. With `page-sizes`, the range
under the table ("21–40 of 312") opens a choice of how many rows a page has.

```vue
<DataTable v-model:page="page" :page-sizes="[5, 10, 20, 50]" … />
```

```ts
const page = ref<PageState>({ number: 1, size: 20 });

/**
 * Called again on every change of page, page size or sort, with the current value of each.
 */
const load: DataTableLoad<Invoice> = async ({ sort, page }, { signal }) => {
  const { rows, count } = await api.invoices.list({ sort, page, signal });
  return { items: rows, total: count };
};
```

A backend that does not count its rows answers `{ items, hasNext }`, and the bar then offers only
previous and next. A plain list works too: a full page is taken to have another one after it.

- A click on a heading goes back to page 1, in the same request. A host that changes `sort` itself
  sets `page` too.
- A new page size stays on the first row shown.
- A page past the last one, for instance after its rows were deleted, becomes the last one. This
  takes a `total`.

The current page is a field: type a number over it and press Enter, or leave it, to go there. Escape
puts the current page back.

The `pagination` slot replaces the bar; [Pagination](../pagination/) is the one it is made of.

## Narrow places

With `compact-below`, a table narrower than that many pixels keeps a few columns in each row and adds
a button that opens it, listing the others one under the other. It measures the table, not the
screen, so it also works in a narrow panel.

```vue
<DataTable :compact-below="560" v-model:expanded="expanded" … />
```

Each column says where it goes with `compact`:

| `compact` | In a compact table |
| --- | --- |
| `visible` | Stays in the row. The default of the `rowHeader` column. |
| `details` | Listed once the row is opened. The default of the others. |
| `hidden` | Not shown. |

- The details slide open and shut, at once with reduced motion.
- `expanded` holds the keys of the open rows. Several can be open, and a change of page closes them.
- When a column that sorts is not in the row, or with `multi-sort`, a menu above the table sorts it.
- On a server the width is unknown, so the table is drawn whole. `:compact-below="Infinity"` keeps it
  compact there too.
- A `footer` has to follow the number of cells: its scope has `compact` and `span`.

## Bulk actions

Pass `bulk-actions` and each row gets a checkbox. While rows are selected, a bar above the table has a
button for each action. An action has an `id`, a `label` and a `run` that gets the ids and the table;
what to do with them, and whether to ask first, is up to it. An `icon` goes before the label, and with
`iconOnly` the label moves to a tooltip.

```ts
/**
 * Deletes the selected invoices, after asking.
 */
export function useDeleteInvoices() {
  const { t } = useI18n();

  return defineBulkAction({
    id: 'delete',
    label: () => t('invoices.delete'),
    icon: Trash2,
    run: async ({ ids, table }) => {
      if (!(await askConfirm(ids.length))) {
        return;
      }
      await api.invoices.delete(ids);
      table.clearSelection();
      await table.refresh();
    },
  });
}
```

```vue
<DataTable v-model:selected="selected" :bulk-actions="[markPaid, remove]" … />
```

- `ids` are strings; for other keys name their type, as in `defineBulkAction<number>`.
- The list can be a `computed`: actions, and with the last one the checkboxes, come and go with it.
- `selected` holds the keys of the selected rows, on every page. It outlives a change of page or of
  sort, and only the user, the host or `table.clearSelection()` empties it.
- One action runs at a time. If it fails its error shows in the bar, in its own words when it is a
  `MessageError`, and the rows stay selected.
- `selectable` shows the checkboxes without actions. As a function it says which rows can be selected:
  `:selectable="(invoice) => invoice.status !== 'Paid'"`.
- The checkbox of the heading selects the rows of the page, not those a backend has not sent.

The `table` of an action is also what a template ref to the table gives, for a change made elsewhere:

| | |
| --- | --- |
| `table.refresh()` | Loads the rows again and waits for them. A host that passes `items` changes them itself. |
| `table.clearSelection()` | Selects nothing. |
| `table.busy` | Whether the table is loading or an action is at work, until its `run` is over. Set it to `true` around other work: the rows dim and no action starts. |

A button is drawn by the table's `bulk-<id>` slot, else by the action's own `component`, else by the
table. A `component` gets the scope of that slot as props, and should declare them all or set
`inheritAttrs: false`; it can wrap `DataTableBulkButton`, the table's own, to give it a `variant` or
a `class`. The `bulk` slot replaces the whole bar.

## Presenters

| Slot | Scope | Draws |
| --- | --- | --- |
| `cell-<id>` | `item`, `value`, `column`, `index` | The cells of a column, in the row or in its details |
| `head-<id>` | `column`, `header`, `direction` | The heading of a column, inside its sort button |
| `details` | `item`, `columns`, `index` | An opened row of a compact table, instead of the list |
| `bulk-<id>` | `id`, `label`, `icon`, `iconOnly`, `ids`, `count`, `busy`, `running`, `run` | The button of an action |
| `bulk` | `actions`, `ids`, `count`, `busy`, `error`, `clear` | The bar while rows are selected |
| `footer` | `items`, those of the page, `compact`, `span` | Rows of the foot |
| `filter-<id>` | `column`, `header`, `value`, `setValue` | The control of a column's filter |
| `loading` | | The indicator in place of the first rows |
| `empty` | `filtered`, `clearFilters` | The message in place of no rows |
| `error` | `error`, `retry` | The message after a failed load |
| `pagination` | `page`, `pageCount`, `total`, `hasNext`, `busy`, `setPage`, `setSize` | The bar under a table with pages |

A `head-<id>` presenter of a sortable column must not hold a control, since it is inside a button.

## Translation

The table holds no sentence. It hands a code and its parameters to a translator, whose shape is that
of the `t` of vue-i18n and i18next. Give it once, at the root of the application or in any component
above the tables:

```ts
import { provideUiI18n } from '@north-foundry/web-ui';

const { t, locale } = useI18n();
provideUiI18n({ translate: (code, params) => t(code, params), locale });
```

Outside a component, pass the application: `provideUiI18n({ translate }, app)`. A single table takes
its own with the `translate` and `locale` props. Without a translator the codes themselves show.

| Code | Parameters |
| --- | --- |
| `dataTable.loading`, `dataTable.empty`, `dataTable.error`, `dataTable.retry` | |
| `dataTable.noValue`, `dataTable.unsorted`, `dataTable.multiSortHint` | |
| `dataTable.sorted` | `columns`, a list of the next two |
| `dataTable.sortedAscending`, `dataTable.sortedDescending` | `column` |
| `dataTable.positionAscending`, `dataTable.positionDescending` | `position` |
| `dataTable.pageRange` | `from`, `to`, `total` |
| `dataTable.pageRangeOpen` | `from`, `to` |
| `dataTable.pageSize`, `dataTable.details`, `dataTable.sort` | |
| `dataTable.selectPage`, `dataTable.unselected`, `dataTable.clearSelection` | |
| `dataTable.bulkActions`, `dataTable.bulkError` | |
| `dataTable.filter`, `dataTable.filterFrom`, `dataTable.filterTo` | |
| `dataTable.filterAny`, `dataTable.today` | |
| `dataTable.clearFilter`, `dataTable.clearFilters`, `dataTable.noMatches` | |
| `dataTable.filters`, `dataTable.search`, `dataTable.clearSearch` | |
| `dataTable.filterColumn` | `column` |
| `dataTable.selected`, `dataTable.filtered` | `count` |
| `dataTable.detailsOf`, `dataTable.selectRow` | `row`, the value of its `rowHeader` column |
| `pagination.label`, `pagination.previous`, `pagination.next`, `pagination.page` | |
| `pagination.count` | `pageCount`, already formatted |

Type a catalog as `Record<DataTableMessageCode | PaginationMessageCode, string>` and a missing
code is a type error. The **Translation** story has one in two languages.

A `load` that throws `new MessageError('invoices.forbidden', { name })` shows that code instead of
`dataTable.error`. Column names follow the language when `header` is a function:
`header: () => t('invoice.amount')`.

## Accessibility

- Name the table with `caption`, `aria-label` or `aria-labelledby`, and mark the column that names
  its row with `rowHeader`.
- Headings are buttons. With `multi-sort`, Shift with a click or Enter adds a column to the sort.
- The icon of a heading has lines that grow for `asc` and shrink for `desc`. Only the first column of
  the sort sets `aria-sort`; the other headings say their direction and position.
- The new order, or the rows of the new page, are announced once they are there.
- Each checkbox is named after its row. Shift with a click, or with Space, does the same to the rows
  since the last one. The number of selected rows is announced.
- The focus stays on the button that changed the page, even when it leads no further.
