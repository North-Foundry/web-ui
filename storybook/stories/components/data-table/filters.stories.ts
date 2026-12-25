/**
 * Stories for the filters of the data table, behind one button or in the headings: by text, by
 * options, by a range of numbers or of days, or by a control of your own, with a search.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Badge,
  Button,
  DataTable,
  type DataTableColumn,
  type DataTableFilterOption,
  type DataTableLoad,
  type DataTableQuery,
  filterItems,
  type FilterState,
  type PageState,
  provideUiI18n,
  searchItems,
  sortItems,
  type SortState,
} from '@north-foundry/web-ui';

import { columns, type Invoice, invoices, manyInvoices, money } from './invoices';
import { createTranslate } from './messages';

const components = {
  Badge,
  Button,
  DataTable,
};

/**
 * The filter of each column of the invoices.
 */
const filterOf: Record<string, DataTableColumn<Invoice>['filter']> = {
  customer: 'text',
  status: { type: 'options', options: ['Late', 'Due', 'Paid'] },
  due: 'date',
  amount: 'number',
};

const filterable = columns.map((column) => ({ ...column, filter: filterOf[column.id] }));

/**
 * Takes the time a backend would.
 */
function wait(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 700));
}

/**
 * A pretend backend that filters, sorts and pages the invoices.
 */
const loadFiltered: DataTableLoad<Invoice> = async (
  { filters, search, sort, page },
  { signal },
) => {
  await wait();
  signal.throwIfAborted();
  const matched = searchItems(filterItems(manyInvoices, filters, filterable), search, filterable);
  const found = sortItems(matched, sort, filterable);
  const { number, size } = page ?? { number: 1, size: found.length };
  return { items: found.slice((number - 1) * size, number * size), total: found.length };
};

/**
 * Gives the table its words and exposes the invoices and an empty set of filters.
 */
function setup() {
  provideUiI18n({ translate: createTranslate(() => 'en') });

  return {
    columns: filterable,
    filters: ref<FilterState>({}),
    invoices,
    load: loadFiltered,
    manyInvoices,
    money,
    page: ref<PageState>({ number: 1, size: 5 }),
    search: ref(''),
    sort: ref<SortState>({ customer: 'asc' }),
    variants: { Paid: 'secondary', Due: 'outline', Late: 'destructive' },
  };
}

/**
 * Presenters of the status and the amount.
 */
const presenters = `
  <template #cell-status="{ value }">
    <Badge :variant="variants[value]">{{ value }}</Badge>
  </template>
  <template #cell-amount="{ value }">{{ money(value) }}</template>
`;

/**
 * The attributes that every table here has.
 */
const shared = `
  v-model:sort="sort"
  v-model:filters="filters"
  v-model:search="search"
  v-model:page="page"
  :page-sizes="[5, 10, 20, 50]"
  :compact-below="560"
  :columns="columns"
  item-key="id"
  aria-label="Invoices"
`;

const meta = {
  title: 'Components/DataTable/Filters',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * One button opens every filter and counts those in use. This is how the filters come.
 */
export const Menu: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="flex w-240 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <DataTable ${shared} searchable :items="manyInvoices">${presenters}</DataTable>
        <pre class="font-mono wrap-anywhere whitespace-pre-wrap rounded-md bg-code p-3 text-caption text-code-foreground">filters: {{ JSON.stringify(filters) }}\nsearch: {{ JSON.stringify(search) }}</pre>
      </div>
    `,
  }),
};

/**
 * Each filter in the heading of its column, out of sight until the headings are pointed at or it
 * filters.
 */
export const Headings: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="flex w-240 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <DataTable ${shared} filter-display="heading" searchable :items="manyInvoices">${presenters}</DataTable>
        <pre class="font-mono wrap-anywhere whitespace-pre-wrap rounded-md bg-code p-3 text-caption text-code-foreground">filters: {{ JSON.stringify(filters) }}\nsearch: {{ JSON.stringify(search) }}</pre>
      </div>
    `,
  }),
};

/**
 * The same filters sent to a backend, with the sort and the page. What it receives, and how many
 * times it is asked, is below the table.
 */
export const ServerFilters: Story = {
  render: () => ({
    components,
    /**
     * Keeps the last query that the backend received.
     */
    setup() {
      const calls = ref(0);
      const received = ref<DataTableQuery>();
      const load: DataTableLoad<Invoice> = (query, context) => {
        calls.value += 1;
        received.value = query;
        return loadFiltered(query, context);
      };
      return { ...setup(), calls, load, received };
    },
    template: `
      <div class="flex w-240 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <DataTable ${shared} searchable :load="load">${presenters}</DataTable>
        <pre class="font-mono wrap-anywhere whitespace-pre-wrap rounded-md bg-code p-3 text-caption text-code-foreground">call {{ calls }}: load({{ JSON.stringify(received, null, 2) }})</pre>
      </div>
    `,
  }),
};

/**
 * Options that a backend lists each time the filter opens.
 */
export const LoadedOptions: Story = {
  render: () => ({
    components,
    /**
     * Fetches the customers for the filter of their column.
     */
    setup() {
      const options = async (): Promise<DataTableFilterOption[]> => {
        await wait();
        return [...new Set(invoices.map(({ customer }) => customer.name))].sort();
      };
      return {
        ...setup(),
        columns: columns.map((column) =>
          column.id === 'customer'
            ? { ...column, filter: { type: 'options' as const, options } }
            : column,
        ),
      };
    },
    template: `
      <div class="w-240 max-w-[calc(100vw-2rem)]">
        <DataTable ${shared} searchable :items="manyInvoices">${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * A slot named after a column draws its filter: here two buttons, whose value the column's `match`
 * understands.
 */
export const FilterPresenter: Story = {
  render: () => ({
    components,
    /**
     * Gives the amount a filter with a value of its own.
     */
    setup() {
      const sizes = { small: 'Under €1,000', large: '€1,000 or more' };
      return {
        ...setup(),
        columns: columns.map((column) =>
          column.id === 'amount'
            ? {
                ...column,
                filter: {
                  format: (value: 'small' | 'large') => sizes[value],
                  match: (invoice: Invoice, value: 'small' | 'large') =>
                    value === 'small' ? invoice.amount < 1000 : invoice.amount >= 1000,
                },
              }
            : column,
        ),
        sizes,
      };
    },
    template: `
      <div class="w-240 max-w-[calc(100vw-2rem)]">
        <DataTable ${shared} :items="manyInvoices">
          ${presenters}
          <template #filter-amount="{ value, setValue }">
            <div class="grid gap-2">
              <Button
                v-for="(label, size) in sizes"
                :key="size"
                size="sm"
                :variant="value === size ? 'default' : 'outline'"
                :aria-pressed="value === size"
                @click="setValue(size)"
              >
                {{ label }}
              </Button>
            </div>
          </template>
        </DataTable>
      </div>
    `,
  }),
};

/**
 * Filters that let no row through, with the way back.
 */
export const NoMatches: Story = {
  render: () => ({
    components,
    /**
     * Starts from a customer that does not exist.
     */
    setup() {
      return { ...setup(), filters: ref<FilterState>({ customer: 'nobody' }) };
    },
    template: `
      <div class="w-240 max-w-[calc(100vw-2rem)]">
        <DataTable ${shared} searchable :items="manyInvoices">${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * In a narrow place one button above the table opens every filter, since not all columns have a
 * heading there.
 */
export const Compact: Story = {
  render: () => ({
    components,
    /**
     * Starts with a filter on a column that has no heading.
     */
    setup() {
      return { ...setup(), filters: ref<FilterState>({ status: ['Due'] }) };
    },
    template: `
      <div class="w-90 max-w-[calc(100vw-2rem)]">
        <DataTable ${shared} searchable :items="manyInvoices">${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * Two filtered columns, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components,
    /**
     * Starts filtered.
     */
    setup() {
      return {
        ...setup(),
        filters: ref<FilterState>({ status: ['Due', 'Late'], amount: { from: 600 } }),
        schemes: ['dark', 'paper'],
      };
    },
    template: `
      <div class="grid min-h-screen xl:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex min-w-0 flex-col gap-10 bg-background p-10 text-foreground"
        >
          <p class="label">.{{ scheme }}</p>
          <DataTable ${shared} searchable :items="manyInvoices">${presenters}</DataTable>
        </section>
      </div>
    `,
  }),
};
