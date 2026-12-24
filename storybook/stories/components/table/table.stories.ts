/**
 * Stories for the table: invoices under a head with their total in the foot, rows to choose, striped
 * rows, and a table with no data.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { computed, ref } from 'vue';

import {
  Badge,
  Checkbox,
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
} from '@north-foundry/web-ui';

const components = {
  Badge,
  Checkbox,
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
};

/** The invoices, with amounts in euros. */
const invoices = [
  { id: 'NF-1042', customer: 'Alder & Finch', status: 'Paid', due: '4 Dec 2026', amount: 1280 },
  { id: 'NF-1043', customer: 'Moss Street Press', status: 'Due', due: '18 Dec 2026', amount: 342.5 },
  { id: 'NF-1044', customer: 'Harbour Works', status: 'Late', due: '1 Dec 2026', amount: 2115 },
  { id: 'NF-1045', customer: 'Quill Studio', status: 'Paid', due: '9 Dec 2026', amount: 96.4 },
];

/** The badge that goes with each status, beside its words. */
const variants = { Paid: 'secondary', Due: 'outline', Late: 'destructive' };

const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);

const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

/**
 * Exposes the invoices, the chosen ones and the amount format to a story's template.
 */
function setup() {
  const selected = ref<string[]>(['NF-1043']);
  const all = computed(() => {
    if (selected.value.length === invoices.length) {
      return true;
    }
    return selected.value.length ? 'indeterminate' : false;
  });

  /**
   * Chooses every invoice, or none.
   */
  function toggleAll(checked: boolean | 'indeterminate') {
    selected.value = checked ? invoices.map((invoice) => invoice.id) : [];
  }

  /**
   * Adds an invoice to the chosen ones, or takes it out.
   */
  function toggle(id: string, checked: boolean | 'indeterminate') {
    const others = selected.value.filter((other) => other !== id);
    selected.value = checked ? [...others, id] : others;
  }

  /**
   * Writes an amount in euros, always with cents so the figures line up.
   */
  function money(value: number): string {
    return euros.format(value);
  }

  return {
    invoices,
    variants,
    total,
    schemes: ['dark', 'paper'],
    selected,
    all,
    toggleAll,
    toggle,
    money,
  };
}

/** The invoices as a table with a head, a body and a foot. */
const table = `
  <Table>
    <TableCaption>Invoices, December 2026</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
        <TableHead>Customer</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Due date</TableHead>
        <TableHead numeric>Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="invoice in invoices" :key="invoice.id">
        <TableRowHeader class="whitespace-nowrap">{{ invoice.id }}</TableRowHeader>
        <TableCell>{{ invoice.customer }}</TableCell>
        <TableCell><Badge :variant="variants[invoice.status]">{{ invoice.status }}</Badge></TableCell>
        <TableCell class="whitespace-nowrap">{{ invoice.due }}</TableCell>
        <TableCell numeric>{{ money(invoice.amount) }}</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableRowHeader colspan="4">Total</TableRowHeader>
        <TableCell numeric>{{ money(total) }}</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
`;

/** Invoices to choose, one by one or all together. */
const selection = `
  <Table>
    <TableCaption>{{ selected.length }} of {{ invoices.length }} invoices selected</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead class="w-px">
          <Checkbox aria-label="Select all invoices" :model-value="all" @update:model-value="toggleAll" />
        </TableHead>
        <TableHead>Invoice</TableHead>
        <TableHead>Customer</TableHead>
        <TableHead numeric>Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow
        v-for="invoice in invoices"
        :key="invoice.id"
        :data-state="selected.includes(invoice.id) ? 'selected' : undefined"
      >
        <TableCell>
          <Checkbox
            :aria-label="'Select invoice ' + invoice.id"
            :model-value="selected.includes(invoice.id)"
            @update:model-value="toggle(invoice.id, $event)"
          />
        </TableCell>
        <TableRowHeader class="whitespace-nowrap">{{ invoice.id }}</TableRowHeader>
        <TableCell>{{ invoice.customer }}</TableCell>
        <TableCell numeric>{{ money(invoice.amount) }}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
`;

/** The table before the first invoice. */
const empty = `
  <Table>
    <TableCaption>Invoices, January 2027</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
        <TableHead>Customer</TableHead>
        <TableHead numeric>Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableEmpty :colspan="3">No invoices yet.</TableEmpty>
    </TableBody>
  </Table>
`;

/** Customers, named by a heading on the page in place of a caption, so the last row ends the table. */
const uncaptioned = `
  <Table striped aria-label="Customers">
    <TableHeader>
      <TableRow>
        <TableHead>Customer</TableHead>
        <TableHead>Due date</TableHead>
        <TableHead numeric>Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="invoice in invoices" :key="invoice.id">
        <TableRowHeader>{{ invoice.customer }}</TableRowHeader>
        <TableCell class="whitespace-nowrap">{{ invoice.due }}</TableCell>
        <TableCell numeric>{{ money(invoice.amount) }}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
`;

/**
 * The same table with its rows striped.
 */
function striped(template: string): string {
  return template.replace('<Table>', '<Table striped>');
}

const meta = {
  title: 'Components/Table',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** The head, the body and the foot together. */
export const Playground: Story = {
  render: () => ({
    components,
    setup,
    template: `<div class="w-160 max-w-full">${table}</div>`,
  }),
};

/** Rows to choose: the head's checkbox takes them all, and shows when only some are. */
export const Selection: Story = {
  render: () => ({
    components,
    setup,
    template: `<div class="w-160 max-w-full">${selection}</div>`,
  }),
};

/**
 * Every other row tinted, in place of the lines between them. Chosen rows keep their own colour.
 */
export const Striped: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="flex w-160 max-w-full flex-col gap-10">
        ${striped(table)}
        ${striped(selection)}
      </div>
    `,
  }),
};

/** No caption or foot: the last row, tinted, is where the table ends. */
export const WithoutCaption: Story = {
  render: () => ({
    components,
    setup,
    template: `<div class="w-160 max-w-full">${uncaptioned}</div>`,
  }),
};

/** No data: a message across every column. */
export const Empty: Story = {
  render: () => ({
    components,
    setup,
    template: `<div class="w-160 max-w-full">${empty}</div>`,
  }),
};

/** Every example on both schemes. */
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
          ${table}
          ${striped(table)}
          ${selection}
          ${striped(selection)}
          ${uncaptioned}
          ${empty}
        </section>
      </div>
    `,
  }),
};
