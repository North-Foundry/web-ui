import {
  type DataTableLoad,
  type DataTableQuery,
  defineColumns,
  readSort,
  type SortRule,
  type SortState,
} from '@north-foundry/web-ui';

export interface Invoice {
  id: string;
  customer: { name: string };
  status: 'Paid' | 'Due' | 'Late';
  due: Date | null;
  amount: number;
}

/**
 * The invoices, in the order they were written.
 */
export const invoices: readonly Invoice[] = [
  { id: 'NF-9', customer: { name: 'Moss Street Press' }, status: 'Due', due: new Date(2026, 11, 18), amount: 342.5 },
  { id: 'NF-10', customer: { name: 'Alder & Finch' }, status: 'Paid', due: new Date(2026, 11, 4), amount: 1280 },
  { id: 'NF-11', customer: { name: 'Harbour Works' }, status: 'Late', due: new Date(2026, 11, 1), amount: 2115 },
  { id: 'NF-12', customer: { name: 'Alder & Finch' }, status: 'Due', due: null, amount: 640 },
  { id: 'NF-13', customer: { name: 'Quill Studio' }, status: 'Paid', due: new Date(2026, 11, 9), amount: 96.4 },
  { id: 'NF-14', customer: { name: 'Élan Atelier' }, status: 'Due', due: new Date(2027, 0, 8), amount: 815 },
];

/**
 * What matters first when invoices are sorted by status.
 */
const urgency = ['Late', 'Due', 'Paid'];

/**
 * The columns: the status sorts by urgency, and the amount starts from the largest. A compact table
 * keeps the customer and the amount in the row.
 */
export const columns = defineColumns<Invoice>([
  { id: 'id', header: 'Invoice', rowHeader: true, sortable: true, compact: 'details' },
  {
    id: 'customer',
    header: 'Customer',
    value: (invoice) => invoice.customer.name,
    sortable: true,
    compact: 'visible',
  },
  {
    id: 'status',
    header: 'Status',
    sortable: { compare: (a, b) => urgency.indexOf(a.status) - urgency.indexOf(b.status) },
  },
  { id: 'due', header: 'Due date', sortable: true },
  {
    id: 'amount',
    header: 'Amount',
    numeric: true,
    sortable: { first: 'desc' },
    compact: 'visible',
  },
]);

const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

/**
 * Writes an amount in euros, always with cents so the figures line up.
 */
export function money(value: number): string {
  return euros.format(value);
}

/**
 * Compares two invoices by one rule, as the pretend backend's database would.
 */
function compareBy({ column, direction }: SortRule, a: Invoice, b: Invoice): number {
  const [left, right] = [a, b].map((invoice) =>
    column === 'customer' ? invoice.customer.name : invoice[column as keyof Invoice],
  );
  const order = Number(left! > right!) - Number(left! < right!);
  return direction === 'asc' ? order : -order;
}

/**
 * Puts some invoices in the order asked for, as the pretend backend's database would.
 */
function query(source: readonly Invoice[], sort: SortState): Invoice[] {
  const rules = readSort(sort);
  return [...source].sort((a, b) => {
    for (const rule of rules) {
      const order = compareBy(rule, a, b);
      if (order !== 0) {
        return order;
      }
    }
    return 0;
  });
}

/**
 * A pretend backend: it takes its time, then answers with the invoices in the order asked for.
 */
export const loadInvoices: DataTableLoad<Invoice> = async ({ sort }, { signal }) => {
  await new Promise((resolve) => setTimeout(resolve, 900));
  signal.throwIfAborted();
  return query(invoices, sort);
};

/**
 * Enough invoices to fill several pages, made from the ones above.
 */
export const manyInvoices: readonly Invoice[] = Array.from({ length: 57 }, (_, index) => {
  const model = invoices[index % invoices.length]!;
  return {
    ...model,
    id: `NF-${101 + index}`,
    due: model.due && new Date(2026, 11, 1 + index),
    amount: model.amount + index * 10,
  };
});

/**
 * The pretend backend a page at a time, with the number of rows on all pages.
 */
export const loadInvoicePage = async (
  { sort, page = { number: 1, size: 10 } }: DataTableQuery,
  { signal }: { signal: AbortSignal },
) => {
  await new Promise((resolve) => setTimeout(resolve, 900));
  signal.throwIfAborted();
  const start = (page.number - 1) * page.size;
  const items = query(manyInvoices, sort).slice(start, start + page.size);
  return { items, total: manyInvoices.length };
};
