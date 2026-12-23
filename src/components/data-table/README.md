# DataTable

A table built from a list of columns, whose headings sort it. It takes its rows as a list or from a
function that fetches them, and sorts them itself or leaves that to the backend. Live examples are
in Storybook under **Components/DataTable**. For a table without logic, use
[Table](../table/), which this one is made of.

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

## Who sorts

| | `sort-mode="client"` | `sort-mode="server"` |
| --- | --- | --- |
| `items` | Default. The table sorts the list. | The host watches `v-model:sort` and passes the list in order. |
| `load` | Loads once with an empty sort and sorts what it got. | Default. Loads again when the sort changes. |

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
again, so an inline one is safe; call `reload()` on a template ref instead.

## Presenters

| Slot | Scope | Draws |
| --- | --- | --- |
| `cell-<id>` | `item`, `value`, `column`, `index` | The cells of a column |
| `head-<id>` | `column`, `header`, `direction` | The heading of a column, inside its sort button |
| `footer` | `items` | Rows of the foot |
| `loading`, `empty` | | The message in place of the rows |
| `error` | `error`, `retry` | The message after a failed load |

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

Type a catalog as `Record<DataTableMessageCode, string>` and a missing code is a type error. The
**Translation** story has one in two languages.

A `load` that throws `new MessageError('invoices.forbidden', { name })` shows that code instead of
`dataTable.error`. Column names follow the language when `header` is a function:
`header: () => t('invoice.amount')`.

## Accessibility

- Name the table with `caption`, `aria-label` or `aria-labelledby`, and mark the column that names
  its row with `rowHeader`.
- Headings are buttons. With `multi-sort`, Shift with a click or Enter adds a column to the sort.
- The icon of a heading has lines that grow for `asc` and shrink for `desc`. Only the first column of
  the sort sets `aria-sort`; the other headings say their direction and position.
- The new order is announced once the rows are in it.
