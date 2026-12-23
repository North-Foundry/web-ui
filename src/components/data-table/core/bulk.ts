import { type Component, markRaw } from 'vue';

import type { DataTableExposed } from './model';

/**
 * What an action on the selected rows gets to work with.
 */
export interface DataTableBulkContext<TId extends PropertyKey = PropertyKey> {
  /**
   * The keys of the selected rows, in the order they were selected, from every page.
   */
  ids: readonly TId[];
  /**
   * The controls of the table, to call once the rows have changed. The selection stays as it is
   * unless the action clears it.
   */
  table: DataTableExposed;
}

/**
 * Something to do to the selected rows. How it looks and whether it asks first are up to whoever
 * writes it.
 */
export interface DataTableBulkAction<TId extends PropertyKey = PropertyKey> {
  /**
   * Tells it from the others, and names its presenter: `bulk-<id>`.
   */
  id: string;
  /**
   * What its button says. A function follows the language.
   */
  label: string | (() => string);
  /**
   * Drawn before the label.
   */
  icon?: Component;
  /**
   * Leaves only the icon in the button. The label still names it, in a tooltip and to a screen
   * reader.
   */
  iconOnly?: boolean;
  /**
   * Draws its button in place of the default one. It gets a `DataTableBulkScope` as props.
   */
  component?: Component;
  /**
   * Does it. The bar waits for the promise, and shows the error if it fails. Written as a method so
   * that an action on `string` ids fits a table that does not know what its keys are.
   */
  run(context: DataTableBulkContext<TId>): unknown;
}

/**
 * What draws the button of an action receives: the presenter as its scope, the component as props.
 */
export interface DataTableBulkScope {
  id: string;
  label: string;
  icon: Component | undefined;
  iconOnly: boolean;
  ids: readonly PropertyKey[];
  count: number;
  /**
   * Whether any action is at work; none can start meanwhile.
   */
  busy: boolean;
  /**
   * Whether this one is.
   */
  running: boolean;
  run: () => void;
}

/**
 * What the presenter of the whole bar receives.
 */
export interface DataTableBulkBarScope {
  actions: readonly DataTableBulkScope[];
  ids: readonly PropertyKey[];
  count: number;
  busy: boolean;
  /**
   * What the last action failed with, until another starts or the selection changes.
   */
  error: unknown;
  clear: () => void;
}

/**
 * Types an action by the keys it works on, `string` when left out, and keeps Vue from observing it
 * when it sits in reactive state. A composable can return one, ready for any table.
 */
export function defineBulkAction<TId extends PropertyKey = string>(
  action: DataTableBulkAction<TId>,
): DataTableBulkAction<TId> {
  return markRaw(action);
}
