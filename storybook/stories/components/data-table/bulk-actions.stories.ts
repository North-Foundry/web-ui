/**
 * Stories for the bulk actions of the data table: checkboxes that select rows on any page, and a bar
 * that runs an action on the ids of those selected.
 */
import { ChevronDown, Download } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { computed, ref } from 'vue';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  DataTable,
  type DataTableExposed,
  defineBulkAction,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Label,
  MessageError,
  type PageState,
  provideUiI18n,
  type SortState,
  Switch,
} from '@north-foundry/web-ui';

import {
  createInvoiceBackend,
  useDeleteInvoices,
  useMarkInvoicesPaid,
  useQuestion,
} from './invoice-actions';
import { columns, type Invoice, invoices, money } from './invoices';
import { createTranslate } from './messages';

const components = {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  ChevronDown,
  DataTable,
  Download,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Label,
  Switch,
};

/**
 * Gives the table its words, a backend whose invoices change, and two actions made by composables.
 */
function setup() {
  const t = createTranslate(() => 'en');
  provideUiI18n({ translate: t });

  const backend = createInvoiceBackend();
  const question = useQuestion();
  const markPaid = useMarkInvoicesPaid(backend, t);
  const remove = useDeleteInvoices(backend, question.ask, t);

  return {
    actions: [markPaid, remove],
    columns,
    invoices,
    load: backend.load,
    markPaid,
    money,
    page: ref<PageState>({ number: 1, size: 5 }),
    question,
    remove,
    selected: ref<readonly PropertyKey[]>([]),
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
 * The dialog that the delete action asks its question in.
 */
const dialog = `
  <AlertDialog v-model:open="question.isOpen.value">
    <AlertDialogContent @close-auto-focus="question.answer">
      <AlertDialogHeader>
        <AlertDialogTitle>Delete {{ question.count.value }} invoices?</AlertDialogTitle>
        <AlertDialogDescription>They cannot be brought back.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep them</AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="question.confirm">
          Delete
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
`;

/**
 * The attributes of a table whose rows come from the backend, a page at a time.
 */
const paged = `
  v-model:sort="sort"
  v-model:page="page"
  v-model:selected="selected"
  :page-sizes="[5, 10, 20, 50]"
  :compact-below="560"
  :columns="columns"
  :load="load"
  item-key="id"
  aria-label="Invoices"
`;

const meta = {
  title: 'Components/DataTable/Bulk Actions',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Two actions, each made by a composable. The selection holds on to rows of other pages; its ids are
 * below the table. Deleting asks first.
 */
export const Actions: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="flex w-180 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <DataTable ${paged} :bulk-actions="actions">${presenters}</DataTable>
        <pre class="font-mono wrap-anywhere whitespace-pre-wrap rounded-md bg-code p-3 text-caption text-code-foreground">ids: {{ JSON.stringify(selected) }}</pre>
        ${dialog}
      </div>
    `,
  }),
};

/**
 * The same actions with only their icons, for a tight place or a bar with many: the label is in the
 * tooltip and is still what a screen reader says.
 */
export const IconActions: Story = {
  render: () => ({
    components,
    /**
     * Starts with some rows selected.
     */
    setup() {
      const { markPaid, remove, ...rest } = setup();
      const actions = [markPaid, remove].map((action) => ({ ...action, iconOnly: true }));
      return { ...rest, actions, selected: ref(['NF-102', 'NF-104']) };
    },
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable ${paged} :bulk-actions="actions">${presenters}</DataTable>
        ${dialog}
      </div>
    `,
  }),
};

/**
 * A template ref gives the controls that actions get: one button loads the rows again, the other
 * keeps the table busy while it works on something of its own.
 */
export const Refresh: Story = {
  render: () => ({
    components,
    /**
     * Works the table from outside.
     */
    setup() {
      const { load, ...rest } = setup();
      const table = ref<DataTableExposed>();

      /**
       * Pretends to work for a while, with the table busy.
       */
      async function work(): Promise<void> {
        if (!table.value) {
          return;
        }
        table.value.busy = true;
        await new Promise((resolve) => setTimeout(resolve, 1500));
        table.value.busy = false;
      }

      return { ...rest, load, selected: ref(['NF-102']), table, work };
    },
    template: `
      <div class="flex w-180 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <div class="flex flex-wrap items-center gap-3">
          <Button variant="outline" @click="table.refresh()">Refresh</Button>
          <Button variant="outline" @click="work">Work for a while</Button>
          <span class="text-muted-foreground">busy: {{ table?.busy }}</span>
        </div>
        <DataTable ref="table" ${paged} :bulk-actions="actions">${presenters}</DataTable>
        ${dialog}
      </div>
    `,
  }),
};

/**
 * The list of actions is plain reactive state: here an action comes and goes with a permission, and
 * without any the checkboxes go too.
 */
export const DynamicActions: Story = {
  render: () => ({
    components,
    /**
     * Puts in the list only the actions that the switches allow.
     */
    setup() {
      const { markPaid, remove, ...rest } = setup();
      const canPay = ref(true);
      const canDelete = ref(false);
      const actions = computed(() => [
        ...(canPay.value ? [markPaid] : []),
        ...(canDelete.value ? [remove] : []),
      ]);
      return { ...rest, actions, canDelete, canPay, selected: ref(['NF-102', 'NF-104']) };
    },
    template: `
      <div class="flex w-180 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <div class="flex flex-wrap gap-6">
          <div class="flex items-center gap-2">
            <Switch id="can-pay" v-model="canPay" /><Label for="can-pay">Can mark as paid</Label>
          </div>
          <div class="flex items-center gap-2">
            <Switch id="can-delete" v-model="canDelete" /><Label for="can-delete">Can delete</Label>
          </div>
        </div>
        <DataTable ${paged} :bulk-actions="actions">${presenters}</DataTable>
        ${dialog}
      </div>
    `,
  }),
};

/**
 * A slot named after an action draws its button for this table only. This one has a count and a
 * limit: it takes at most three invoices.
 */
export const ActionPresenter: Story = {
  render: () => ({
    components,
    /**
     * Adds an action that needs no backend.
     */
    setup() {
      const exported = ref('');
      const download = defineBulkAction({
        id: 'download',
        label: 'Download',
        run: ({ ids }) => {
          exported.value = ids.join(', ');
        },
      });
      return { ...setup(), actions: [download], exported, selected: ref(['NF-9', 'NF-11']) };
    },
    template: `
      <div class="flex w-180 max-w-[calc(100vw-2rem)] flex-col gap-6">
        <DataTable
          v-model:sort="sort"
          v-model:selected="selected"
          :bulk-actions="actions"
          :columns="columns"
          :items="invoices"
          item-key="id"
          aria-label="Invoices"
        >
          ${presenters}
          <template #bulk-download="{ label, count, busy, run }">
            <span v-if="count > 3" class="text-muted-foreground">Three at most</span>
            <Button size="sm" :disabled="busy || count > 3" @click="run">
              <Download aria-hidden="true" /> {{ label }} {{ count }}
            </Button>
          </template>
        </DataTable>
        <p class="text-muted-foreground">Downloaded: {{ exported || 'nothing yet' }}</p>
      </div>
    `,
  }),
};

/**
 * One slot for the whole bar, for a table with many actions: here they are in a menu.
 */
export const CustomBar: Story = {
  render: () => ({
    components,
    /**
     * Starts with some rows selected.
     */
    setup() {
      return { ...setup(), selected: ref(['NF-102', 'NF-104']) };
    },
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable ${paged} :bulk-actions="actions">
          ${presenters}
          <template #bulk="{ actions, count, busy, clear }">
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button variant="outline" size="sm" :disabled="busy">
                  With {{ count }} invoices <ChevronDown aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem v-for="action in actions" :key="action.id" @select="action.run">
                  {{ action.label }}
                </DropdownMenuItem>
                <DropdownMenuItem @select="clear">Clear the selection</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </template>
        </DataTable>
        ${dialog}
      </div>
    `,
  }),
};

/**
 * Rows that cannot be selected, since these invoices are paid already.
 */
export const SomeSelectable: Story = {
  render: () => ({
    components,
    /**
     * Leaves out the paid invoices.
     */
    setup() {
      return {
        ...setup(),
        isOpen: (invoice: Invoice) => invoice.status !== 'Paid',
      };
    },
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable ${paged} :bulk-actions="[markPaid]" :selectable="isOpen">${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * An action that fails: the bar says why, in the words of the error's code, and the rows stay
 * selected for another try.
 */
export const ActionError: Story = {
  render: () => ({
    components,
    /**
     * Adds an action that always fails.
     */
    setup() {
      const lock = defineBulkAction({
        id: 'send',
        label: 'Send again',
        run: async ({ ids }) => {
          await new Promise((resolve) => setTimeout(resolve, 700));
          throw new MessageError('invoices.locked', { count: ids.length });
        },
      });
      return { ...setup(), actions: [lock], selected: ref(['NF-9', 'NF-11']) };
    },
    template: `
      <div class="w-180 max-w-[calc(100vw-2rem)]">
        <DataTable
          v-model:sort="sort"
          v-model:selected="selected"
          :bulk-actions="actions"
          :columns="columns"
          :items="invoices"
          item-key="id"
          aria-label="Invoices"
        >${presenters}</DataTable>
      </div>
    `,
  }),
};

/**
 * In a narrow place the bar takes the line of the sort menu while rows are selected.
 */
export const Compact: Story = {
  render: () => ({
    components,
    /**
     * Starts with a selected row, which is also open.
     */
    setup() {
      return { ...setup(), expanded: ref(['NF-102']), selected: ref(['NF-102']) };
    },
    template: `
      <div class="w-90 max-w-[calc(100vw-2rem)]">
        <DataTable ${paged} v-model:expanded="expanded" :bulk-actions="actions">
          ${presenters}
        </DataTable>
        ${dialog}
      </div>
    `,
  }),
};

/**
 * Some rows selected, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components,
    /**
     * Starts with some rows selected.
     */
    setup() {
      return { ...setup(), schemes: ['dark', 'paper'], selected: ref(['NF-10', 'NF-14']) };
    },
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
            v-model:sort="sort"
            v-model:selected="selected"
            :bulk-actions="actions"
            :columns="columns"
            :items="invoices"
            item-key="id"
            caption="Invoices, December 2026"
          >${presenters}</DataTable>
        </section>
        ${dialog}
      </div>
    `,
  }),
};
