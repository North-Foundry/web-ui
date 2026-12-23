import { CircleCheck, Trash2 } from '@lucide/vue';
import { defineComponent, ref } from 'vue';

import {
  DataTableBulkButton,
  type DataTableLoad,
  defineBulkAction,
  sortItems,
  type Translate,
} from '@north-foundry/web-ui';

import { columns, type Invoice, manyInvoices } from './invoices';

/**
 * A pretend backend whose invoices can change. Each story has its own.
 */
export interface InvoiceBackend {
  load: DataTableLoad<Invoice>;
  markPaid: (ids: readonly string[]) => Promise<void>;
  remove: (ids: readonly string[]) => Promise<void>;
}

/**
 * Takes the time a backend would.
 */
function wait(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 700));
}

/**
 * Starts a backend with a copy of the invoices.
 */
export function createInvoiceBackend(): InvoiceBackend {
  let stored = [...manyInvoices];

  return {
    load: async ({ sort, page }, { signal }) => {
      await wait();
      signal.throwIfAborted();
      const sorted = sortItems(stored, sort, columns);
      const { number, size } = page ?? { number: 1, size: sorted.length };
      return { items: sorted.slice((number - 1) * size, number * size), total: sorted.length };
    },
    markPaid: async (ids) => {
      await wait();
      stored = stored.map((invoice) =>
        ids.includes(invoice.id) ? { ...invoice, status: 'Paid' } : invoice,
      );
    },
    remove: async (ids) => {
      await wait();
      stored = stored.filter(({ id }) => !ids.includes(id));
    },
  };
}

/**
 * A question asked in a dialog, for an action that waits for the answer.
 */
export function useQuestion() {
  const count = ref(0);
  const isOpen = ref(false);
  let isConfirmed = false;
  let settle: ((isConfirmed: boolean) => void) | undefined;

  /**
   * Opens the dialog and waits: `true` once confirmed, `false` once closed in any other way.
   */
  function ask(rows: number): Promise<boolean> {
    count.value = rows;
    isConfirmed = false;
    isOpen.value = true;
    return new Promise((resolve) => {
      settle = resolve;
    });
  }

  /**
   * Notes a yes, for when the dialog has closed.
   */
  function confirm(): void {
    isConfirmed = true;
  }

  /**
   * Gives the answer. Called once the dialog is gone and hands the focus back, so the action cannot
   * take away the button that the focus returns to.
   */
  function answer(): void {
    settle?.(isConfirmed);
    settle = undefined;
  }

  return { count, isOpen, ask, confirm, answer };
}

/**
 * The look that the delete action brings along, in every table that uses it.
 */
const DeleteButton = defineComponent({
  components: { DataTableBulkButton },
  template: `<DataTableBulkButton class="[&_svg]:text-destructive" />`,
});

/**
 * Marks the selected invoices as paid, then shows them again.
 */
export function useMarkInvoicesPaid(backend: InvoiceBackend, t: Translate) {
  return defineBulkAction({
    id: 'markPaid',
    label: () => t('invoices.markPaid', {}),
    icon: CircleCheck,
    run: async ({ ids, table }) => {
      await backend.markPaid(ids);
      table.clearSelection();
      await table.refresh();
    },
  });
}

/**
 * Deletes the selected invoices, after asking. When the answer is no they stay selected.
 */
export function useDeleteInvoices(
  backend: InvoiceBackend,
  ask: (count: number) => Promise<boolean>,
  t: Translate,
) {
  return defineBulkAction({
    id: 'delete',
    label: () => t('invoices.delete', {}),
    icon: Trash2,
    component: DeleteButton,
    run: async ({ ids, table }) => {
      if (!(await ask(ids.length))) {
        return;
      }
      await backend.remove(ids);
      table.clearSelection();
      await table.refresh();
    },
  });
}
