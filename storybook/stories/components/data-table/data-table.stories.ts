/**
 * Stories for the data table: rows sorted in the browser and by a backend, by one column or
 * several, pages cut in the browser and by a backend, rows that open in a narrow place, presenters
 * that draw the cells and headings of a column, and the table's messages in two languages.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { computed, ref } from 'vue';

import {
  Badge,
  Button,
  DataTable,
  type DataTableLoad,
  type DataTableQuery,
  defineColumns,
  MessageError,
  type PageState,
  provideUiI18n,
  type SortState,
  TableCell,
  TableRow,
  TableRowHeader,
} from '@north-foundry/web-ui';

import {
  columns,
  type Invoice,
  invoices,
  loadInvoicePage,
  loadInvoices,
  manyInvoices,
  money,
} from './invoices';
import { createTranslate, type Language } from './messages';

const components = { Badge, Button, DataTable, TableCell, TableRow, TableRowHeader };

/**
 * The badge that goes with each status, beside its words.
 */
const variants = { Paid: 'secondary', Due: 'outline', Late: 'destructive' };

/**
 * Adds up the amounts of some invoices.
 */
function sum(items: readonly Invoice[]): number {
  return items.reduce((total, invoice) => total + invoice.amount, 0);
}

/**
 * Gives the table its words, as an application does once at its root, and exposes the invoices, the
 * sort and the presenters' helpers to a story's template.
 */
function setup() {
  provideUiI18n({ translate: createTranslate(() => 'en') });

  const sort = ref<SortState>({ customer: 'asc' });
  const none = ref<SortState>({});
  const several = ref<SortState>({ customer: 'asc', amount: 'desc' });
  const attempts = ref(0);

  /**
   * Fails the first time with a message code, so the story can show the error in its own words and
   * the way out of it.
   */
  async function loadOnRetry(...query: Parameters<typeof loadInvoices>) {
    attempts.value += 1;
    if (attempts.value === 1) {
      throw new MessageError('invoices.asleep', { seconds: 3 });
    }
    return loadInvoices(...query);
  }

  return {
    columns,
    invoices,
    loadInvoices,
    loadOnRetry,
    money,
    none,
    schemes: ['dark', 'paper'],
    several,
    sort,
    sum,
    variants,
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
 * A foot with the total.
 */
const footer = `
  <template #footer="{ items }">
    <TableRow>
      <TableRowHeader colspan="4">Total</TableRowHeader>
      <TableCell numeric>{{ money(sum(items)) }}</TableCell>
    </TableRow>
  </template>
`;

const meta = {
  title: 'Components/DataTable',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Rows given to the table, which sorts them itself.
 */
export const ClientSort: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable
          v-model:sort="sort"
          :columns="columns"
          :items="invoices"
          item-key="id"
          caption="Invoices, December 2026"
        >${presenters}${footer}</DataTable>
      </div>
    `,
  }),
};

/**
 * Rows fetched by a function, which gets the whole sort and answers in its order. Shift with a click
 * or Enter adds a column, such as customer ascending and then status descending.
 */
export const ServerSort: Story = {
  render: () => ({
    components,
    /**
     * Starts from two columns, so the first request already carries both, and keeps the last sort
     * that the backend received.
     */
    setup() {
      const received = ref<SortState>({});
      const load: DataTableLoad<Invoice> = (query, context) => {
        received.value = query.sort;
        return loadInvoices(query, context);
      };

      return {
        ...setup(),
        load,
        received,
        columnSort: ref<SortState>({ customer: 'asc', status: 'desc' }),
      };
    },
    template: `
      <div class="flex w-180 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <DataTable
          v-model:sort="columnSort"
          multi-sort
          :columns="columns"
          :load="load"
          item-key="id"
          caption="Invoices, sorted by the backend"
        >${presenters}</DataTable>
        <pre class="font-mono wrap-anywhere whitespace-pre-wrap rounded-md bg-code p-3 text-caption text-code-foreground">load({ sort: {{ JSON.stringify(received, null, 2) }} })</pre>
      </div>
    `,
  }),
};

/**
 * Several columns at once: Shift with a click or Enter adds a column to the sort.
 */
export const MultiSort: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable
          v-model:sort="several"
          multi-sort
          :columns="columns"
          :items="invoices"
          item-key="id"
          caption="By customer, then by amount"
        >${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * Pages cut by the table from the rows it was given.
 */
export const ClientPages: Story = {
  render: () => ({
    components,
    /**
     * Starts from the first ten invoices.
     */
    setup() {
      return { ...setup(), manyInvoices, page: ref<PageState>({ number: 1, size: 10 }) };
    },
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable
          v-model:sort="none"
          v-model:page="page"
          :compact-below="560"
          :page-sizes="[5, 10, 20, 50]"
          :columns="columns"
          :items="manyInvoices"
          item-key="id"
          aria-label="Invoices"
        >${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * Pages cut by the backend. Every change of page, of page size or of sort calls the function again
 * with all of them; below the table is what it last received.
 */
export const ServerPages: Story = {
  render: () => ({
    components,
    /**
     * Counts the calls and keeps the last query.
     */
    setup() {
      const calls = ref(0);
      const received = ref<DataTableQuery>();
      const load: DataTableLoad<Invoice> = (query, context) => {
        calls.value += 1;
        received.value = query;
        return loadInvoicePage(query, context);
      };

      return { ...setup(), calls, load, page: ref<PageState>({ number: 1, size: 5 }), received };
    },
    template: `
      <div class="flex w-180 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <DataTable
          v-model:sort="sort"
          v-model:page="page"
          multi-sort
          :compact-below="560"
          :page-sizes="[5, 10, 20, 50]"
          :columns="columns"
          :load="load"
          item-key="id"
          aria-label="Invoices"
        >${presenters}</DataTable>
        <pre class="font-mono wrap-anywhere whitespace-pre-wrap rounded-md bg-code p-3 text-caption text-code-foreground">call {{ calls }}
page: {{ JSON.stringify(received?.page) }}
sort: {{ JSON.stringify(received?.sort) }}</pre>
      </div>
    `,
  }),
};

/**
 * A backend that does not count its rows and only says whether a page follows.
 */
export const OpenEndedPages: Story = {
  render: () => ({
    components,
    /**
     * Drops the total from the backend's answer.
     */
    setup() {
      const load: DataTableLoad<Invoice> = async (query, context) => {
        const { items, total } = await loadInvoicePage(query, context);
        const { number, size } = query.page!;
        return { items, hasNext: number * size < total };
      };

      return { ...setup(), load, page: ref<PageState>({ number: 1, size: 20 }) };
    },
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable
          v-model:sort="none"
          v-model:page="page"
          :columns="columns"
          :load="load"
          item-key="id"
          aria-label="Invoices"
        >${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * The table in a narrow place, such as a phone: a row keeps two columns and its plus lists the
 * others under it. The second table draws its own details, with an action.
 */
export const Compact: Story = {
  render: () => ({
    components,
    /**
     * Starts with the first row open.
     */
    setup() {
      return {
        ...setup(),
        expanded: ref<readonly PropertyKey[]>(['NF-102']),
        manyInvoices,
        page: ref<PageState>({ number: 1, size: 5 }),
      };
    },
    template: `
      <div class="flex w-90 max-w-[calc(100vw-2rem)] flex-col gap-12">
        <DataTable
          v-model:sort="sort"
          v-model:page="page"
          v-model:expanded="expanded"
          multi-sort
          :compact-below="560"
          :page-sizes="[5, 10, 20, 50]"
          :columns="columns"
          :items="manyInvoices"
          item-key="id"
          aria-label="Invoices"
        >${presenters}</DataTable>
        <DataTable
          v-model:sort="none"
          :compact-below="560"
          :columns="columns"
          :items="invoices.slice(0, 3)"
          item-key="id"
          caption="With its own details"
        >
          ${presenters}
          <template #details="{ item }">
            <div class="flex items-center justify-between gap-4 ps-14 pe-3 pb-3">
              Invoice {{ item.id }}
              <Button variant="outline" size="sm" :aria-label="'Open invoice ' + item.id">Open</Button>
            </div>
          </template>
        </DataTable>
      </div>
    `,
  }),
};

/**
 * Presenters: a slot per column draws its cells, and another one its heading.
 */
export const Presenters: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable
          v-model:sort="none"
          :columns="[...columns, { id: 'actions', header: 'Actions' }]"
          :items="invoices"
          item-key="id"
          aria-label="Invoices"
        >
          ${presenters}
          <template #cell-customer="{ item, value }">
            <span class="flex flex-col">
              {{ value }}
              <span class="text-caption text-muted-foreground">Invoice {{ item.id }}</span>
            </span>
          </template>
          <template #head-amount="{ header }">
            {{ header }} <span class="text-muted-foreground">(EUR)</span>
          </template>
          <template #head-actions="{ header }">
            <span class="sr-only">{{ header }}</span>
          </template>
          <template #cell-actions="{ item }">
            <Button variant="ghost" size="sm" :aria-label="'Open invoice ' + item.id">Open</Button>
          </template>
        </DataTable>
      </div>
    `,
  }),
};

/**
 * A backend that fails once: the message comes with a way to try again.
 */
export const LoadError: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable
          v-model:sort="sort"
          :columns="columns"
          :load="loadOnRetry"
          item-key="id"
          aria-label="Invoices"
        >${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * The table's messages in two languages. The table only knows codes, such as `dataTable.empty`; the
 * story turns them into words, and the columns' names follow the language too.
 */
export const Translation: Story = {
  render: () => ({
    components,
    /**
     * Plugs a translator that follows the picked language, with the locale that dates and sorting
     * use.
     */
    setup() {
      const language = ref<Language>('it');
      const locale = computed(() => (language.value === 'it' ? 'it-IT' : 'en-GB'));
      const translate = createTranslate(() => language.value);
      provideUiI18n({ translate, locale });

      const translated = defineColumns(
        columns.map((column) => ({
          ...column,
          header: () => translate(`invoices.${column.id}`, {}),
        })),
      );

      return {
        columns: translated,
        invoices,
        language,
        languages: { en: 'English', it: 'Italiano' },
        money,
        sort: ref<SortState>({ due: 'asc' }),
        translate,
        variants,
      };
    },
    template: `
      <div class="flex w-180 max-w-[calc(100vw-2rem)] flex-col gap-8" :lang="language">
        <div class="flex gap-2">
          <Button
            v-for="(name, code) in languages"
            :key="code"
            size="sm"
            :lang="code"
            :variant="code === language ? 'default' : 'outline'"
            :aria-pressed="code === language"
            @click="language = code"
          >{{ name }}</Button>
        </div>
        <DataTable
          v-model:sort="sort"
          multi-sort
          :columns="columns"
          :items="invoices"
          item-key="id"
          :caption="translate('invoices.caption', {})"
        >${presenters}</DataTable>
        <DataTable
          :columns="columns"
          :items="[]"
          item-key="id"
          :aria-label="translate('invoices.caption', {})"
        />
      </div>
    `,
  }),
};

/**
 * A sorted table and an empty one, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components,
    setup,
    template: `
      <div class="grid min-h-screen lg:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex min-w-0 flex-col gap-10 bg-background p-10 text-foreground"
        >
          <p class="label">.{{ scheme }}</p>
          <DataTable
            v-model:sort="several"
            multi-sort
            :columns="columns"
            :items="invoices"
            item-key="id"
            caption="Invoices, December 2026"
          >${presenters}${footer}</DataTable>
          <DataTable :columns="columns" :items="[]" item-key="id" caption="Invoices, January 2027" />
        </section>
      </div>
    `,
  }),
};
