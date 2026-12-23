import { computed, type Ref, ref, shallowRef, watch } from 'vue';

import type { DataTableBulkAction, DataTableBulkScope } from '../core/bulk';
import type { DataTableExposed } from '../core/model';

/**
 * The actions and what they work on, read again at every use.
 */
interface DataTableBulkOptions {
  actions: () => readonly DataTableBulkAction[];
  selected: Ref<readonly PropertyKey[]>;
  table: () => DataTableExposed;
  /**
   * Whether the host is at work on the table, so nothing should start.
   */
  isHeld: () => boolean;
}

/**
 * Runs the actions on the selected rows, one at a time: while one is at work the others do not
 * start. An error is kept until another action starts or the selection changes.
 */
export function useDataTableBulk({ actions, selected, table, isHeld }: DataTableBulkOptions) {
  const runningId = ref<string>();
  const error = shallowRef<unknown>();
  const busy = computed(() => runningId.value !== undefined || isHeld());

  /**
   * Runs an action on the rows selected now, whatever happens to the selection meanwhile.
   */
  async function run(action: DataTableBulkAction): Promise<void> {
    if (busy.value || selected.value.length === 0) {
      return;
    }
    runningId.value = action.id;
    error.value = undefined;
    try {
      await action.run({ ids: [...selected.value], table: table() });
    } catch (reason) {
      error.value = reason;
    } finally {
      runningId.value = undefined;
    }
  }

  /**
   * The actions as whatever draws them needs them.
   */
  const scopes = computed(() =>
    actions().map((action) => ({
      component: action.component,
      scope: {
        id: action.id,
        label: typeof action.label === 'function' ? action.label() : action.label,
        icon: action.icon,
        iconOnly: !!action.iconOnly && !!action.icon,
        ids: selected.value,
        count: selected.value.length,
        busy: busy.value,
        running: runningId.value === action.id,
        run: () => void run(action),
      } satisfies DataTableBulkScope,
    })),
  );

  watch(selected, () => {
    error.value = undefined;
  });

  return { scopes, busy, error };
}
